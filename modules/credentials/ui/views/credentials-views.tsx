"use client";

import React, { useState } from "react";
import LoadingState from "@/components/loading-state";
import ErrorState from "@/components/error-state";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import EmptyState from "@/components/empty-state";
import { DataTable } from "@/components/data-table";
import { columns } from "../components/columns";
import { DataPagination } from "@/components/data-pagination";
import { useCredentialsFilters } from "../../hooks/use-credentials-filter";

const CredentialsViews = () => {
  const [filters, setFilters] = useCredentialsFilters();
  const trpc = useTRPC();

  const { data } = useSuspenseQuery(
    trpc.credentials.getMany.queryOptions({ ...filters })
  );

  return (
    <div className="flex-1 py-4 flex flex-col gap-y-4">
      <DataTable data={data.items} columns={columns} />

      <DataPagination
        page={filters.page}
        totalPages={data.totalPages}
        onPageChange={(page) => setFilters({ page })}
      />

      {data.items.length === 0 && (
        <EmptyState
          title="No Credentials Found"
          description="Add API keys for AI providers like OpenAI, Claude, Groq, or your local Ollama instance."
        />
      )}
    </div>
  );
};

export default CredentialsViews;

export const CredentialsViewLoading = () => {
  return (
    <LoadingState
      title="Loading Credentials"
      description="This may take few seconds"
    />
  );
};

export const CredentialsViewError = () => {
  return (
    <ErrorState
      title="Error loading Credentials"
      description="Something went wrong"
    />
  );
};
