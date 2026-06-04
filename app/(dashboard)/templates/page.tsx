import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import TemplatesView, {
  TemplatesViewError,
  TemplatesViewLoading,
} from "@/modules/templates/ui/views/templates-view";
import TemplatesViewHeader from "@/modules/templates/ui/components/templates-view-header";

const TemplatesPage = async () => {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery(trpc.templates.getMany.queryOptions());

  return (
    <div className="flex flex-col h-full">
      <TemplatesViewHeader />
      <div className="flex-1 flex flex-col">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<TemplatesViewLoading />}>
            <ErrorBoundary fallback={<TemplatesViewError />}>
              <TemplatesView />
            </ErrorBoundary>
          </Suspense>
        </HydrationBoundary>
      </div>
    </div>
  );
};

export default TemplatesPage;
