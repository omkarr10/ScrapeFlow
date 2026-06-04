"use client";

import ErrorState from "@/components/error-state";
import LoadingState from "@/components/loading-state";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import TemplatesGallery from "../TemplatesGallery";

const TemplatesView = () => {
  const trpc = useTRPC();

  const { data } = useSuspenseQuery(trpc.templates.getMany.queryOptions());

  return (
    <div className="flex-1 py-4 flex flex-col gap-y-4">
      <TemplatesGallery templates={data} />
    </div>
  );
};

export default TemplatesView;

export const TemplatesViewLoading = () => {
  return (
    <LoadingState
      title="Loading Templates"
      description="This may take few seconds"
    />
  );
};

export const TemplatesViewError = () => {
  return (
    <ErrorState
      title="Error loading Templates"
      description="Something went wrong"
    />
  );
};
