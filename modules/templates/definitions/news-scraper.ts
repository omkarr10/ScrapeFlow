import { TRPCError } from "@trpc/server";
import { load } from "cheerio";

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

interface NewsScraperInput {
  keyword: string;
  category:
    | "ALL"
    | "INDIA"
    | "WORLD"
    | "BUSINESS"
    | "SPORTS"
    | "TECH"
    | "ENTERTAINMENT";
  maxResults: "5" | "10" | "15" | "20";
}

interface NewsScraperRow {
  title: string;
  description: string;
  time: string;
  link: string;
  isLive: boolean;
}

interface NewsScraperResult {
  kind: "news-scraper";
  rows: NewsScraperRow[];
  generatedAt: string;
  url: string;
  mode: "keyword" | "latest";
}

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const toAbsoluteLink = (href: string) => {
  if (!href) return "";
  if (href.startsWith("http")) return href;
  if (href.startsWith("/")) return `https://timesofindia.indiatimes.com${href}`;
  return "";
};

const normalizeText = (value: string) => value.replace(/\s+/g, " ").trim();

const normalizeTopicTime = (value: string) => {
  const text = normalizeText(value);
  if (!text) return "Recently posted";
  const parts = text.split("/");
  return normalizeText(parts[parts.length - 1] ?? text);
};

const fetchHtml = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "en-IN,en;q=0.9",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Request failed with status ${response.status}`,
    });
  }

  return response.text();
};

const scrapeTopicMode = ($: ReturnType<typeof load>, limit: number) => {
  const rows: NewsScraperRow[] = [];

  $("div.ioXnX").each((_, element) => {
    if (rows.length >= limit) return false;

    const card = $(element);
    const title = normalizeText(card.find("div.DHywb span").first().text());
    if (!title) return;

    const href = card.find("a").first().attr("href") ?? "";
    const link = toAbsoluteLink(href);
    if (!link) return;

    const description = normalizeText(
      card.find("p.hgawv span").first().text() ?? "",
    );
    const time = normalizeTopicTime(card.find("div.S6hvs").first().text());

    rows.push({ title, description, time, link, isLive: false });
  });

  return rows;
};

const scrapeLatestMode = ($: ReturnType<typeof load>, limit: number) => {
  const rows: NewsScraperRow[] = [];

  $("li.iE8sX").each((_, element) => {
    if (rows.length >= limit) return false;

    const card = $(element);
    const title = normalizeText(card.find("div.Kt6Pm").first().text());
    if (!title) return;

    const href = card.find("a.VXZ9M").first().attr("href") ?? "";
    const link = toAbsoluteLink(href);
    if (!link) return;

    const isLive = card.find("span.HOFsG").length > 0;

    rows.push({
      title,
      description: "",
      time: "Recently posted",
      link,
      isLive,
    });
  });

  return rows;
};

const scrapeWithPuppeteer = async (
  url: string,
  limit: number,
): Promise<{ rows: NewsScraperRow[]; finalUrl: string }> => {
  let browser = null;

  try {
    const isVercel = !!process.env.VERCEL_ENV;

    if (isVercel) {
      const chromium = (await import("@sparticuz/chromium-min")).default;
      const puppeteerCore = await import("puppeteer-core");
      const executablePath = await getChromiumPath();

      browser = await puppeteerCore.launch({
        args: chromium.args,
        executablePath,
        headless: true,
      });
    } else {
      const puppeteer = (await import("puppeteer-extra")).default;
      const StealthPlugin = (await import("puppeteer-extra-plugin-stealth"))
        .default;

      puppeteer.use(StealthPlugin());
      browser = await puppeteer.launch({
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
        ],
      });
    }

    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
    );
    await page.setExtraHTTPHeaders({ "Accept-Language": "en-IN,en;q=0.9" });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });

    // Wait for any known card selector to appear
    await Promise.race([
      page.waitForSelector("div.ioXnX", { timeout: 8000 }).catch(() => null),
      page.waitForSelector("li.iE8sX", { timeout: 8000 }).catch(() => null),
      page.waitForSelector("div.uwU81", { timeout: 8000 }).catch(() => null),
    ]);

    const finalUrl = page.url();
    const html = await page.content();
    const $ = load(html);
    const rows: NewsScraperRow[] = [];

    // Layer 1 — topic page selectors
    $("div.ioXnX").each((_, element) => {
      if (rows.length >= limit) return false;
      const card = $(element);
      const title = normalizeText(card.find("div.DHywb span").first().text());
      if (!title) return;
      const href = card.find("a").first().attr("href") ?? "";
      const link = toAbsoluteLink(href);
      if (!link) return;
      const description = normalizeText(
        card.find("p.hgawv span").first().text() ?? "",
      );
      const time = normalizeTopicTime(card.find("div.S6hvs").first().text());
      rows.push({ title, description, time, link, isLive: false });
    });

    // Layer 2 — latest/live selectors
    if (rows.length === 0) {
      $("li.iE8sX").each((_, element) => {
        if (rows.length >= limit) return false;
        const card = $(element);
        const title = normalizeText(card.find("div.Kt6Pm").first().text());
        if (!title) return;
        const href = card.find("a.VXZ9M").first().attr("href") ?? "";
        const link = toAbsoluteLink(href);
        if (!link) return;
        const isLive = card.find("span.HOFsG").length > 0;
        rows.push({
          title,
          description: "",
          time: "Recently posted",
          link,
          isLive,
        });
      });
    }

    // Layer 3 — generic fallback for redirected section pages
    if (rows.length === 0) {
      $("a[href*='articleshow'], a[href*='liveblog']").each((_, element) => {
        if (rows.length >= limit) return false;
        const anchor = $(element);
        const href = anchor.attr("href") ?? "";
        const link = toAbsoluteLink(href);
        if (!link) return;
        const title = normalizeText(
          anchor
            .find(
              "figcaption, h3, h2, .headline, [class*='title'], [class*='Title']",
            )
            .first()
            .text() ||
            anchor.attr("title") ||
            "",
        );
        if (!title || title.length < 10) return;
        rows.push({
          title,
          description: "",
          time: "Recently posted",
          link,
          isLive: false,
        });
      });
    }

    return { rows, finalUrl };
  } catch (err) {
    console.error("[News Scraper] Puppeteer error:", err);
    return { rows: [], finalUrl: url };
  } finally {
    if (browser) await (browser as any).close();
  }
};

export const executeNewsScraperTemplate = async (
  input: NewsScraperInput,
): Promise<NewsScraperResult> => {
  const keywordSlug = slugify(input.keyword);

  const categoryUrlMap: Record<NewsScraperInput["category"], string> = {
    ALL: "/",
    INDIA: "/topic/india",
    WORLD: "/topic/world",
    BUSINESS: "/topic/business",
    SPORTS: "/topic/sports",
    TECH: "/topic/technology",
    ENTERTAINMENT: "/topic/entertainment",
  };

  const mode: "keyword" | "latest" = keywordSlug ? "keyword" : "latest";
  const targetUrl = keywordSlug
    ? `https://timesofindia.indiatimes.com/topic/${keywordSlug}`
    : `https://timesofindia.indiatimes.com${categoryUrlMap[input.category]}`;

  const limit = Number.parseInt(input.maxResults, 10);

  let rows: NewsScraperRow[] = [];
  let finalUrl = targetUrl;

  if (mode === "keyword") {
    // Always use Puppeteer for keyword — handles redirects automatically
    const result = await scrapeWithPuppeteer(targetUrl, limit);
    rows = result.rows;
    finalUrl = result.finalUrl;
  } else {
    // Latest/category — try plain fetch first (faster), fall back to Puppeteer
    try {
      const html = await fetchHtml(targetUrl);
      const $ = load(html);
      rows = scrapeLatestMode($, limit);
    } catch {
      // plain fetch failed, fall through to Puppeteer
    }

    if (rows.length === 0) {
      const result = await scrapeWithPuppeteer(targetUrl, limit);
      rows = result.rows;
      finalUrl = result.finalUrl;
    }
  }

  // Return empty gracefully — never throw to Next.js
  return {
    kind: "news-scraper",
    rows,
    generatedAt: new Date().toISOString(),
    url: finalUrl,
    mode,
  };
};
