import { z } from "zod";
import { TEMPLATE_IDS } from "./lib/template-catalog";

export const templateIdSchema = z.object({
  templateId: z.string().min(1),
});

const cryptoTemplateRunSchema = z
  .object({
    templateId: z.literal(TEMPLATE_IDS.CRYPTO_STOCK_SNAPSHOT),
    coins: z.array(z.string()).default([]),
    stocks: z.array(z.string()).default([]),
  })
  .refine((value) => value.coins.length > 0 || value.stocks.length > 0, {
    message: "Select at least one coin or stock",
    path: ["coins"],
  });

const imageTemplateRunSchema = z
  .object({
    templateId: z.literal(TEMPLATE_IDS.IMAGE_SCRAPER),
    input: z.string().min(1, "Search query or URL is required"),
    limit: z.number().min(1).max(60).default(30),
  })
  .transform((value) => ({
    ...value,
    input: value.input.trim(),
  }));

const jobFinderTemplateRunSchema = z
  .object({
    templateId: z.literal(TEMPLATE_IDS.JOB_FINDER),
    role: z.string().min(1, "Role / Keywords is required"),
    listingType: z.enum(["JOBS", "INTERNSHIPS"]).default("JOBS"),
    location: z.string().default(""),
    workMode: z.enum(["ANY", "REMOTE", "ONSITE"]).default("ANY"),
    jobType: z.enum(["ANY", "PART_TIME", "FULL_TIME"]).default("ANY"),
    experience: z
      .enum([
        "ANY",
        "experience-fresher",
        "experience-1",
        "experience-2",
        "experience-3",
        "experience-4",
        "experience-5",
        "experience-5plus",
      ])
      .default("ANY"),
    minSalary: z
      .enum([
        "ANY",
        "salary-1",
        "salary-2",
        "salary-3",
        "salary-4",
        "salary-5",
        "salary-6",
        "salary-7",
        "salary-8",
        "salary-9",
        "salary-10",
      ])
      .default("ANY"),
  })
  .transform((value) => ({
    ...value,
    role: value.role.trim(),
    location: value.location.trim(),
  }));

const newsScraperTemplateRunSchema = z
  .object({
    templateId: z.literal(TEMPLATE_IDS.NEWS_SCRAPER),
    keyword: z.string().default(""),
    category: z
      .enum([
        "ALL",
        "INDIA",
        "WORLD",
        "BUSINESS",
        "SPORTS",
        "TECH",
        "ENTERTAINMENT",
      ])
      .default("ALL"),
    maxResults: z.enum(["5", "10", "15", "20"]).default("10"),
  })
  .transform((value) => ({
    ...value,
    keyword: value.keyword.trim(),
  }));

export const templateRunInputSchema = z.discriminatedUnion("templateId", [
  cryptoTemplateRunSchema,
  imageTemplateRunSchema,
  jobFinderTemplateRunSchema,
  newsScraperTemplateRunSchema,
]);
