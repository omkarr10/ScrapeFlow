import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from "@/trpc/init";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  MIN_PAGE_SIZE,
} from "@/constants";
import {
  createCredential,
  getCredentialById,
  getDecryptedCredentialById,
  getManyCredentials,
  getProvidersCredentials,
  removeCredential,
  updateCredential,
  testCredentialConnection,
} from "./credential-queries";
import { CredentialInsertSchema, CredentialUpdateSchema } from "../schema";

export const credentialsRouter = createTRPCRouter({
  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().default(DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(MIN_PAGE_SIZE)
          .max(MAX_PAGE_SIZE)
          .default(DEFAULT_PAGE_SIZE),
      })
    )
    .query(async ({ ctx, input }) =>
      getManyCredentials(input, ctx.auth.user.id)
    ),

  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) =>
      getCredentialById(input.id, ctx.auth.user.id)
    ),

  getDecryptedValue: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => getDecryptedCredentialById(input.id)),

  getAll: protectedProcedure.query(async ({ ctx }) =>
    getProvidersCredentials(ctx.auth.user.id)
  ),

  create: protectedProcedure
    .input(CredentialInsertSchema)
    .mutation(async ({ ctx, input }) =>
      createCredential(input, ctx.auth.user.id)
    ),

  update: protectedProcedure
    .input(CredentialUpdateSchema)
    .mutation(async ({ ctx, input }) =>
      updateCredential(input, ctx.auth.user.id)
    ),

  remove: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) =>
      removeCredential(input.id, ctx.auth.user.id)
    ),

  testConnection: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) =>
      testCredentialConnection(input.id, ctx.auth.user.id)
    ),
});
