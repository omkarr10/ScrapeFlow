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

interface JobFinderInput {
  role: string;
  listingType: "JOBS" | "INTERNSHIPS";
  location?: string;
  workMode: "ANY" | "REMOTE" | "ONSITE";
  jobType: "ANY" | "PART_TIME" | "FULL_TIME";
  experience:
    | "ANY"
    | "experience-fresher"
    | "experience-1"
    | "experience-2"
    | "experience-3"
    | "experience-4"
    | "experience-5"
    | "experience-5plus";
  minSalary:
    | "ANY"
    | "salary-1"
    | "salary-2"
    | "salary-3"
    | "salary-4"
    | "salary-5"
    | "salary-6"
    | "salary-7"
    | "salary-8"
    | "salary-9"
    | "salary-10";
}

interface JobFinderRow {
  title: string;
  company: string;
  location: string;
  salary: string;
  experience: string;
  posted: string;
  type: "Job" | "Internship";
  source: "Internshala" | "Naukri";
  link: string;
}

interface JobFinderResult {
  kind: "job-finder";
  rows: JobFinderRow[];
  generatedAt: string;
  url: string;
}

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const buildInternshalaUrl = (input: JobFinderInput): string => {
  const roleSlug = slugify(input.role);

  if (!roleSlug) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Role / Keywords is required",
    });
  }

  let path =
    input.listingType === "INTERNSHIPS"
      ? `/internships/${roleSlug}-internship/`
      : `/jobs/${roleSlug}-jobs/`;

  if (input.listingType === "JOBS" && input.jobType === "PART_TIME") {
    path = `/jobs/part-time-${roleSlug}-jobs/`;
  }

  const locationSlug = slugify(input.location ?? "");
  if (locationSlug) {
    path = `${path.replace(/\/$/, "")}-in-${locationSlug}/`;
  }

  if (input.workMode === "REMOTE") {
    path = `${path}work-from-home/`;
  }

  if (input.experience !== "ANY") {
    path = `${path}${input.experience}/`;
  }

  if (input.minSalary !== "ANY") {
    path = `${path}${input.minSalary}/`;
  }

  return `https://internshala.com${path}`;
};

const normalizeText = (value: string) => value.replace(/\s+/g, " ").trim();

const normalizeSalary = (raw: string): string => {
  if (!raw || raw.trim() === "" || raw.trim() === "undefined")
    return "Not disclosed";

  const lower = raw.toLowerCase();
  if (
    lower.includes("not") ||
    lower.includes("competitive") ||
    lower.trim() === "-"
  ) {
    return "Not disclosed";
  }

  // Naukri: "4-7.5 Lacs PA", "20-25 Lacs PA", "50,000-1.5 Lacs PA"
  if (lower.includes("lac") || lower.includes("lpa")) {
    return raw
      .replace(/Lacs PA/gi, "LPA")
      .replace(/Lac PA/gi, "LPA")
      .replace(/Lacs/gi, "LPA")
      .trim();
  }

  // Internshala: "₹ 4,50,000 - 6,00,000"
  const cleaned = raw.replace(/₹/g, "").replace(/,/g, "").trim();
  const numbers = cleaned.match(/\d+(\.\d+)?/g);
  if (numbers && numbers.length >= 1) {
    const toLPA = (n: number) => {
      const lpa = n / 100000;
      return lpa % 1 === 0 ? `${lpa}` : `${parseFloat(lpa.toFixed(2))}`;
    };
    if (numbers.length === 2) {
      return `${toLPA(parseFloat(numbers[0]))} - ${toLPA(parseFloat(numbers[1]))} LPA`;
    }
    return `${toLPA(parseFloat(numbers[0]))} LPA`;
  }

  return raw.trim() || "Not disclosed";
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

const NAUKRI_SALARY_MAP: Record<JobFinderInput["minSalary"], string | null> = {
  ANY: null,
  "salary-1": "0to3",
  "salary-2": "0to3",
  "salary-3": "3to6",
  "salary-4": "3to6",
  "salary-5": "3to6",
  "salary-6": "6to10",
  "salary-7": "6to10",
  "salary-8": "6to10",
  "salary-9": "10to15",
  "salary-10": "10to15",
};

const NAUKRI_EXPERIENCE_MAP: Record<
  JobFinderInput["experience"],
  number | null
> = {
  ANY: null,
  "experience-fresher": 0,
  "experience-1": 1,
  "experience-2": 2,
  "experience-3": 3,
  "experience-4": 4,
  "experience-5": 5,
  "experience-5plus": 6,
};

const buildNaukriUrl = (input: JobFinderInput): string => {
  const roleSlug = slugify(input.role);

  if (!roleSlug) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Role / Keywords is required",
    });
  }

  const locationSlug = slugify(input.location ?? "");
  const basePath = locationSlug
    ? `https://www.naukri.com/${roleSlug}-jobs-in-${locationSlug}`
    : `https://www.naukri.com/${roleSlug}-jobs`;

  const query = new URLSearchParams();
  query.set("k", input.role.trim());

  if (input.location?.trim()) {
    query.set("l", input.location.trim());
  }

  const mappedExperience = NAUKRI_EXPERIENCE_MAP[input.experience];
  if (mappedExperience !== null) {
    query.set("experience", String(mappedExperience));
  }

  const mappedSalary = NAUKRI_SALARY_MAP[input.minSalary];
  if (mappedSalary) {
    query.set("ctcFilter", mappedSalary);
  }

  if (input.workMode === "REMOTE") {
    query.set("wfhType", "1");
  }

  return `${basePath}?${query.toString()}`;
};

const scrapeInternshala = async (input: JobFinderInput) => {
  const url = buildInternshalaUrl(input);
  const html = await fetchHtml(url);
  const $ = load(html);

  const rows: JobFinderRow[] = [];

  $("div.container-fluid.individual_internship")
    .slice(0, 30)
    .each((_, element) => {
      const card = $(element);
      const title = normalizeText(
        card.find(".job-internship-name a.job-title-href").first().text(),
      );

      if (!title) {
        return;
      }

      const rawLink = card.find("a.job-title-href").first().attr("href") ?? "";
      const link = rawLink.startsWith("http")
        ? rawLink
        : `https://internshala.com${rawLink}`;

      const company =
        normalizeText(card.find("p.company-name").first().text()) ||
        "Unknown company";

      const locationList = card
        .find(".locations span a")
        .map((__, node) => normalizeText($(node).text()))
        .get()
        .filter(Boolean);

      const location =
        locationList.length > 0 ? locationList.join(", ") : "Work from Home";

      const salary = normalizeSalary(
        normalizeText(
          card.find(".row-1-item:has(.ic-16-money) .desktop").first().text(),
        ),
      );

      const experience =
        normalizeText(
          card.find(".row-1-item:has(.ic-16-briefcase) span").first().text(),
        ) || "Not specified";

      const posted =
        normalizeText(card.find(".status-inactive span").first().text()) ||
        "Recently posted";

      const typeRaw =
        card.attr("employment_type")?.trim().toLowerCase() ?? "job";
      const type: "Job" | "Internship" =
        typeRaw === "internship" ? "Internship" : "Job";

      rows.push({
        title,
        company,
        location,
        salary,
        experience,
        posted,
        type,
        source: "Internshala",
        link,
      });
    });

  return { rows, url };
};

const scrapeNaukri = async (
  input: JobFinderInput,
): Promise<{ rows: JobFinderRow[]; url: string }> => {
  const url = buildNaukriUrl(input);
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
    await page.waitForSelector("div.srp-jobtuple-wrapper", { timeout: 10000 });

    const html = await page.content();
    const $ = load(html);
    const rows: JobFinderRow[] = [];

    $("div.srp-jobtuple-wrapper")
      .slice(0, 25)
      .each((_, element) => {
        const card = $(element);
        const anchor = card.find("h2 a.title").first();
        const title = normalizeText(anchor.text());
        if (!title) return;

        const link = anchor.attr("href")?.trim() || "";
        const company =
          normalizeText(card.find("a.comp-name").first().text()) ||
          "Unknown company";
        const location =
          normalizeText(card.find("span.locWdth").first().text()) ||
          "Not specified";
        const experience =
          normalizeText(card.find("span.expwdth").first().text()) ||
          "Not specified";
        const salaryRaw =
          card.find(".sal-wrap span span").first().attr("title")?.trim() ??
          card.find(".sal-wrap span span").first().text().trim() ??
          "";
        const salary = normalizeSalary(salaryRaw);
        const posted =
          normalizeText(card.find("span.job-post-day").first().text()) ||
          "Recently posted";

        rows.push({
          title,
          company,
          location,
          salary,
          experience,
          posted,
          type: "Job",
          source: "Naukri",
          link,
        });
      });

    return { rows, url };
  } catch (err) {
    console.error("[Job Finder] Naukri scrape failed:", err);
    return { rows: [], url };
  } finally {
    if (browser) await browser.close();
  }
};

const interleaveRows = (
  a: JobFinderRow[],
  b: JobFinderRow[],
): JobFinderRow[] => {
  const mixed: JobFinderRow[] = [];
  const maxLength = Math.max(a.length, b.length);

  for (let i = 0; i < maxLength; i += 1) {
    if (a[i]) {
      mixed.push(a[i]);
    }
    if (b[i]) {
      mixed.push(b[i]);
    }
  }

  return mixed;
};

export const executeJobFinderTemplate = async (
  input: JobFinderInput,
): Promise<JobFinderResult> => {
  if (input.listingType === "INTERNSHIPS") {
    const internshala = await scrapeInternshala(input);

    return {
      kind: "job-finder",
      rows: internshala.rows,
      generatedAt: new Date().toISOString(),
      url: internshala.url,
    };
  }

  const [internshalaResult, naukriResult] = await Promise.allSettled([
    scrapeInternshala(input),
    scrapeNaukri(input),
  ]);

  const internshalaRows =
    internshalaResult.status === "fulfilled"
      ? internshalaResult.value.rows
      : [];
  const naukriRows =
    naukriResult.status === "fulfilled" ? naukriResult.value.rows : [];

  const rows = interleaveRows(internshalaRows, naukriRows);

  if (rows.length === 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "No job listings found from Internshala or Naukri.",
    });
  }

  const urls = [
    internshalaResult.status === "fulfilled"
      ? internshalaResult.value.url
      : null,
    naukriResult.status === "fulfilled" ? naukriResult.value.url : null,
  ].filter((value): value is string => Boolean(value));

  return {
    kind: "job-finder",
    rows,
    generatedAt: new Date().toISOString(),
    url: urls.join(" | "),
  };
};
