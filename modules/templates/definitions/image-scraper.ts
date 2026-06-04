import { TRPCError } from "@trpc/server";

interface ImageScraperInput {
  input: string;
  limit: number;
}

interface ScrapedImage {
  imageUrl: string;
  alt: string;
  width: number | null;
  height: number | null;
  sourcePageUrl: string | null;
}

interface ImageScraperResult {
  kind: "image-scraper";
  images: ScrapedImage[];
  generatedAt: string;
}

const CHROMIUM_PACK_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/chromium-pack.tar`
  : "https://github.com/gabenunez/puppeteer-on-vercel/raw/refs/heads/main/example/chromium-dont-use-in-prod.tar";

let cachedExecutablePath: string | null = null;
let downloadPromise: Promise<string> | null = null;

const getChromiumPath = async (): Promise<string> => {
  if (cachedExecutablePath) {
    return cachedExecutablePath;
  }

  if (!downloadPromise) {
    const chromium = (await import("@sparticuz/chromium-min")).default;
    downloadPromise = chromium
      .executablePath(CHROMIUM_PACK_URL)
      .then((path: string) => {
        cachedExecutablePath = path;
        return path;
      })
      .catch((error: unknown) => {
        downloadPromise = null;
        throw error;
      });
  }

  return downloadPromise;
};

const createBrowser = async () => {
  const isVercel = !!process.env.VERCEL_ENV;

  if (isVercel) {
    const chromium = (await import("@sparticuz/chromium-min")).default;
    const puppeteerCore = await import("puppeteer-core");
    const executablePath = await getChromiumPath();

    return puppeteerCore.launch({
      args: chromium.args,
      executablePath,
      headless: true,
    });
  }

  const puppeteer = (await import("puppeteer-extra")).default;
  const StealthPlugin = (await import("puppeteer-extra-plugin-stealth"))
    .default;
  puppeteer.use(StealthPlugin());

  return puppeteer.launch({ headless: true });
};

const toAbsoluteUrl = (value: string, baseUrl: string): string | null => {
  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return null;
  }
};

const isBlockedImage = (imageUrl: string): boolean => {
  const lower = imageUrl.toLowerCase();

  if (lower.startsWith("data:")) return true;
  if (lower.includes(".svg") || lower.includes("image/svg+xml")) return true;

  const blockedPatterns = [
    "favicon",
    "sprite",
    "icon",
    "pixel",
    "tracking",
    "analytics",
    "logo",
  ];

  return blockedPatterns.some((pattern) => lower.includes(pattern));
};

const dedupeAndLimit = (
  images: ScrapedImage[],
  limit: number,
): ScrapedImage[] => {
  const finalLimit = Math.max(1, limit);
  const seen = new Set<string>();
  const result: ScrapedImage[] = [];

  for (const image of images) {
    if (!image.imageUrl || seen.has(image.imageUrl)) {
      continue;
    }

    seen.add(image.imageUrl);
    result.push(image);

    if (result.length >= finalLimit) {
      break;
    }
  }

  return result;
};

const scrapeDuckDuckGoImages = async (
  page: any,
  query: string,
  limit: number,
): Promise<ScrapedImage[]> => {
  const searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=images&ia=images`;

  // Go to the page and wait for it to load
  await page.goto(searchUrl, {
    waitUntil: "networkidle2", // Waits until the page stops loading new things
    timeout: 45000,
  });

  // Give it an extra 2 seconds just to be safe
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Scroll down a bit to force images to load
  await page.evaluate(async () => {
    window.scrollBy({ top: 800, behavior: "smooth" });
    await new Promise((resolve) => setTimeout(resolve, 1000));
  });

  // Grab EVERY image on the page
  const raw = (await page.evaluate(() => {
    // Find all 'img' tags
    const imgs = Array.from(document.querySelectorAll("img"));

    return imgs.map((img) => {
      const sourceAnchor = img.closest("a"); // Try to find the link it belongs to
      const rawSrc = img.src || img.getAttribute("data-src") || "";

      return {
        imageUrl: rawSrc,
        alt: img.alt || "",
        width: img.naturalWidth || null,
        height: img.naturalHeight || null,
        sourcePageUrl: sourceAnchor ? sourceAnchor.href : null,
      };
    });
  })) as ScrapedImage[];

  // Clean up the results
  const normalized = raw
    .map((item) => {
      const rawSrc = item.imageUrl?.trim() || "";
      
      // Skip bad or tiny images
      if (!rawSrc || rawSrc.length < 10 || rawSrc.startsWith("data:")) {
        return null;
      }

      const imageUrl = toAbsoluteUrl(rawSrc, searchUrl);

      // Skip blocked or broken links
      if (
        !imageUrl ||
        !(imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) ||
        isBlockedImage(imageUrl)
      ) {
        return null;
      }

      return {
        imageUrl,
        alt: item.alt || "No description",
        width: item.width,
        height: item.height,
        sourcePageUrl: item.sourcePageUrl,
      } as ScrapedImage;
    })
    .filter((item): item is ScrapedImage => Boolean(item));

  return dedupeAndLimit(normalized, limit);
};

const scrapePageImages = async (
  page: any,
  targetUrl: string,
  limit: number,
): Promise<ScrapedImage[]> => {
  await page.goto(targetUrl, {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });

  await page.waitForSelector("img", { timeout: 12000 });

  await page.evaluate(async () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    await new Promise((resolve) => setTimeout(resolve, 600));
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  });

  const raw = (await page.evaluate(() => {
    return Array.from(document.images).map((img) => ({
      imageUrl: img.currentSrc || img.src || "",
      alt: img.alt || "",
      width: img.naturalWidth || null,
      height: img.naturalHeight || null,
      sourcePageUrl: window.location.href,
    }));
  })) as ScrapedImage[];

  const filtered = raw
    .map((item) => {
      const absoluteUrl = item.imageUrl
        ? toAbsoluteUrl(item.imageUrl, targetUrl)
        : null;

      if (!absoluteUrl || isBlockedImage(absoluteUrl)) {
        return null;
      }

      const width = item.width ?? 0;
      const height = item.height ?? 0;
      if (width < 100 || height < 100) {
        return null;
      }

      return {
        imageUrl: absoluteUrl,
        alt: item.alt || "No description",
        width: item.width,
        height: item.height,
        sourcePageUrl: item.sourcePageUrl,
      } as ScrapedImage;
    })
    .filter((item): item is ScrapedImage => Boolean(item));

  return dedupeAndLimit(filtered, limit);
};

export const executeImageScraperTemplate = async (
  input: ImageScraperInput,
): Promise<ImageScraperResult> => {
  let browser: any = null;

  try {
    browser = await createBrowser();
    const page = await browser.newPage();
    const normalizedInput = input.input.trim();
    const isUrlInput =
      normalizedInput.startsWith("http://") ||
      normalizedInput.startsWith("https://");

    const images = isUrlInput
      ? await scrapePageImages(page, normalizedInput, input.limit)
      : await scrapeDuckDuckGoImages(page, normalizedInput, input.limit);

    return {
      kind: "image-scraper",
      images,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message:
        (error as Error).message ||
        "Failed to scrape images. Try a different query or URL.",
    });
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};
