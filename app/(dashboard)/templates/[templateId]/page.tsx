import TemplateRunnerView, {
  TemplateRunnerViewError,
  TemplateRunnerViewLoading,
} from "@/modules/templates/ui/views/template-runner-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

interface Props {
  params: Promise<{ templateId: string }>;
}

const TemplateRunnerPage = async ({ params }: Props) => {
  const { templateId } = await params;

  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    trpc.templates.getOne.queryOptions({ templateId }),
  );

  return (
    <div className="flex flex-col h-[82vh]">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<TemplateRunnerViewLoading />}>
          <ErrorBoundary fallback={<TemplateRunnerViewError />}>
            <TemplateRunnerView templateId={templateId} />
          </ErrorBoundary>
        </Suspense>
      </HydrationBoundary>
    </div>
  );
};

export default TemplateRunnerPage;
