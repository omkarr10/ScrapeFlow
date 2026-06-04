import { db } from "@/db";
import { credential } from "@/db/schema";
import { and, count, desc, eq, getTableColumns } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { CredentialType, CredentialTypeConfig } from "../types";
import { decryptCredential, encryptCredential } from "../lib/encryption";
import { testProviderConnection } from "@/lib/ai";

export async function getManyCredentials(
  input: { page: number; pageSize: number },
  userId: string,
) {
  const { page, pageSize } = input;

  const data = await db
    .select(getTableColumns(credential))
    .from(credential)
    .where(eq(credential.userId, userId))
    .orderBy(desc(credential.createdAt), desc(credential.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [total] = await db
    .select({ count: count() })
    .from(credential)
    .where(eq(credential.userId, userId));

  const totalPages = Math.ceil(total.count / pageSize);

  return {
    items: data,
    total: total.count,
    totalPages,
  };
}

export async function getCredentialById(id: string, userId: string) {
  const [cred] = await db
    .select({
      id: credential.id,
      name: credential.name,
      type: credential.type,
      metadata: credential.metadata,
      createdAt: credential.createdAt,
    })
    .from(credential)
    .where(and(eq(credential.id, id), eq(credential.userId, userId)));

  if (!cred) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Credential not found",
    });
  }

  return cred;
}
export async function removeCredential(id: string, userId: string) {
  const [removedCredential] = await db
    .delete(credential)
    .where(and(eq(credential.id, id), eq(credential.userId, userId)))
    .returning();

  if (!removedCredential) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Credential not found",
    });
  }

  return removedCredential;
}

export async function getProvidersCredentials(userId: string) {
  const credentials = await db
    .select({
      id: credential.id,
      name: credential.name,
      type: credential.type,
    })
    .from(credential)
    .where(eq(credential.userId, userId))
    .orderBy(credential.name);

  return credentials;
}

export async function createCredential(
  input: {
    name: string;
    type: CredentialType;
    value: string;
    metadata?: {
      baseUrl?: string;
      model?: string;
      description?: string;
    };
  },
  userId: string,
) {
  const encryptedValue = encryptCredential(input.value);

  const [newCredential] = await db
    .insert(credential)
    .values({
      userId,
      name: input.name,
      type: input.type,
      value: encryptedValue,
      metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    })
    .returning({
      id: credential.id,
      name: credential.name,
      type: credential.type,
    });

  if (!newCredential) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to create credential",
    });
  }

  return newCredential;
}

export async function updateCredential(
  input: { id: string; [key: string]: any },
  userId: string,
) {
  const updateData: Record<string, any> = {};

  if (input.name !== undefined) {
    updateData.name = input.name;
  }

  if (input.value !== undefined) {
    updateData.value = encryptCredential(input.value);
  }

  if (input.metadata !== undefined) {
    updateData.metadata = JSON.stringify(input.metadata);
  }

  // Guard: nothing to update
  if (Object.keys(updateData).length === 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "No fields provided to update",
    });
  }

  const [updated] = await db
    .update(credential)
    .set(updateData)
    .where(and(eq(credential.id, input.id), eq(credential.userId, userId)))
    .returning({
      id: credential.id,
      name: credential.name,
      type: credential.type,
    });

  if (!updated) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Credential not found",
    });
  }

  return updated;
}

export async function getDecryptedCredentialById(id: string) {
  const [cred] = await db
    .select()
    .from(credential)
    .where(eq(credential.id, id));

  if (!cred) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Credential not found",
    });
  }

  return {
    id: cred.id,
    name: cred.name,
    type: cred.type,
    value: decryptCredential(cred.value),
    metadata: cred.metadata ? JSON.parse(cred.metadata) : null,
    createdAt: cred.createdAt,
    updatedAt: cred.updatedAt,
  };
}

export async function testCredentialConnection(id: string, userId: string) {
  const [cred] = await db
    .select()
    .from(credential)
    .where(and(eq(credential.id, id), eq(credential.userId, userId)));

  if (!cred) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Credential not found",
    });
  }

  const decryptedValue = decryptCredential(cred.value);
  const metadata = cred.metadata ? JSON.parse(cred.metadata) : null;
  const config = CredentialTypeConfig[cred.type as CredentialType];

  // Build provider config for testing
  const providerConfig = {
    type: cred.type as CredentialType,
    apiKey: decryptedValue,
    baseUrl: metadata?.baseUrl || config?.defaultBaseUrl || "",
    model: metadata?.model || config?.defaultModel || "",
  };

  // Use centralized test function
  return testProviderConnection(providerConfig);
}
