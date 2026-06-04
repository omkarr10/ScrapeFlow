import { ExecutionEnvironment } from "../../types";
import { LaunchBrowserTask } from "../../tasks/Browser_Actions/LaunchBrowser";

// URL to the Chromium binary package for Vercel serverless environments.
// Host your own chromium-pack.tar in /public for production, or use the fallback.
const CHROMIUM_PACK_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/chromium-pack.tar`
  : "https://github.com/gabenunez/puppeteer-on-vercel/raw/refs/heads/main/example/chromium-dont-use-in-prod.tar";

// Cache the Chromium executable path to avoid re-downloading on subsequent requests
let cachedExecutablePath: string | null = null;
let downloadPromise: Promise<string> | null = null;

async function getChromiumPath(): Promise<string> {
  if (cachedExecutablePath) return cachedExecutablePath;

  if (!downloadPromise) {
    const chromium = (await import("@sparticuz/chromium-min")).default;
    downloadPromise = chromium
      .executablePath(CHROMIUM_PACK_URL)
      .then((path: string) => {
        cachedExecutablePath = path;
        console.log("Chromium path resolved:", path);
        return path;
      })
      .catch((error: unknown) => {
        console.error("Failed to get Chromium path:", error);
        downloadPromise = null;
        throw error;
      });
  }

  return downloadPromise;
}

interface Cookie {
  name: string;
  value: string;
  domain: string;
  path?: string;
  expires?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "Strict" | "Lax" | "None";
}

export const LaunchBrowserExecutor = async (
  environment: ExecutionEnvironment<typeof LaunchBrowserTask>,
) => {
  try {
    const websiteUrl = environment.getInput("Website Url");
    const sessionJson = environment.getInput("Session");

    const isVercel = !!process.env.VERCEL_ENV;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let browser: any;

    if (isVercel) {
      // Vercel: Use puppeteer-core with a downloaded Chromium binary
      const chromium = (await import("@sparticuz/chromium-min")).default;
      const puppeteerCore = await import("puppeteer-core");
      const executablePath = await getChromiumPath();
      browser = await puppeteerCore.launch({
        args: chromium.args,
        executablePath,
        headless: true, // always headless on Vercel
      });
    } else {
      // Local: Use puppeteer-extra with stealth plugin and bundled Chromium
      const puppeteer = (await import("puppeteer-extra")).default;
      const StealthPlugin = (await import("puppeteer-extra-plugin-stealth"))
        .default;
      puppeteer.use(StealthPlugin());
      const headless = environment.getNodeData().headless ?? false;
      browser = await puppeteer.launch({ headless });
    }

    environment.setBrowser(browser);

    const page = await browser.newPage();

    if (sessionJson) {
      try {
        const cookies: Cookie[] = JSON.parse(sessionJson);
        if (Array.isArray(cookies)) {
          await page.browserContext().setCookie(...cookies);
        } else {
          environment.log.error(
            "Session JSON format was incorrect (not an array).",
          );
        }
      } catch (e) {
        environment.log.error(
          "Failed to parse Session JSON. Launching as guest.",
        );
      }
    }

    await page.goto(websiteUrl, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    environment.setPage(page);
    environment.log.success("Browser launched and navigated successfully");
    return true;
  } catch (error) {
    environment.log.error(
      `Error launching browser: ${(error as Error).message}`,
    );
    return false;
  }
};
