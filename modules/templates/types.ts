import { AppRouter } from "@/trpc/routers/_app";
import { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

export type TemplatesGetMany =
  inferRouterOutputs<AppRouter>["templates"]["getMany"];
export type TemplateGetOne =
  inferRouterOutputs<AppRouter>["templates"]["getOne"];
export type TemplateRunOutput =
  inferRouterOutputs<AppRouter>["templates"]["run"];
export type TemplateRunInput = inferRouterInputs<AppRouter>["templates"]["run"];

export interface CryptoSnapshotRow {
  assetType: "CRYPTO" | "STOCK";
  symbol: string;
  name: string;
  priceInr: number | null;
  change24h: number | null;
  marketCapInr: number | null;
  high24h: number | null;
  low24h: number | null;
}

export interface ImageScrapedItem {
  imageUrl: string;
  alt: string;
  width: number | null;
  height: number | null;
  sourcePageUrl: string | null;
}

export interface CryptoTemplateResult {
  kind: "crypto-stock-snapshot";
  rows: CryptoSnapshotRow[];
  generatedAt: string;
  failures: string[];
}

export interface ImageTemplateResult {
  kind: "image-scraper";
  images: ImageScrapedItem[];
  generatedAt: string;
}

export interface JobFinderRow {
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

export interface JobFinderTemplateResult {
  kind: "job-finder";
  rows: JobFinderRow[];
  generatedAt: string;
  url: string;
}

export interface JobFinderInputValues {
  role: string;
  listingType: "JOBS" | "INTERNSHIPS";
  location: string;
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

export interface NewsScraperInputValues {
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

export interface NewsScraperRow {
  title: string;
  description: string;
  time: string;
  link: string;
  isLive: boolean;
}

export interface NewsScraperTemplateResult {
  kind: "news-scraper";
  rows: NewsScraperRow[];
  generatedAt: string;
  url: string;
  mode: "keyword" | "latest";
}
