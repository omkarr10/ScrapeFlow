import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { templateIdSchema, templateRunInputSchema } from "../schema";
import { templatesById, templatesCatalog } from "../lib/template-catalog";
import { executeCryptoStockSnapshotTemplate } from "../definitions/crypto-stock-snapshot";
import { executeImageScraperTemplate } from "../definitions/image-scraper";
import { executeJobFinderTemplate } from "../definitions/job-finder";
import { executeNewsScraperTemplate } from "../definitions/news-scraper";
import { TRPCError } from "@trpc/server";
import { TEMPLATE_IDS } from "../lib/template-catalog";

const runTemplate = async (input: z.infer<typeof templateRunInputSchema>) => {
  if (input.templateId === TEMPLATE_IDS.CRYPTO_STOCK_SNAPSHOT) {
    return executeCryptoStockSnapshotTemplate(input);
  }

  if (input.templateId === TEMPLATE_IDS.IMAGE_SCRAPER) {
    return executeImageScraperTemplate(input);
  }

  if (input.templateId === TEMPLATE_IDS.JOB_FINDER) {
    return executeJobFinderTemplate(input);
  }

  if (input.templateId === TEMPLATE_IDS.NEWS_SCRAPER) {
    return executeNewsScraperTemplate(input);
  }

  throw new TRPCError({
    code: "NOT_FOUND",
    message: "Template not found",
  });
};

export const templatesRouter = createTRPCRouter({
  getMany: protectedProcedure.query(async () => templatesCatalog),

  getOne: protectedProcedure
    .input(templateIdSchema)
    .query(async ({ input }) => {
      const template = templatesById[input.templateId];

      if (!template) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Template not found",
        });
      }

      return template;
    }),

  run: protectedProcedure
    .input(templateRunInputSchema)
    .mutation(async ({ input }) => runTemplate(input)),
});
