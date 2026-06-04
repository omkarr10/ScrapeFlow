import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { getQueryClient, trpc } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import { SearchParams } from "nuqs/server";
import { loadSearchParams } from "@/modules/workflows/params";
import CredentialsViews, {
  CredentialsViewError,
  CredentialsViewLoading,
} from "@/modules/credentials/ui/views/credentials-views";
import CredentialsViewHeader from "@/modules/credentials/ui/components/credentials-view-header";

interface Props {
  searchParams: Promise<SearchParams>;
}

const Workflow = async ({ searchParams }: Props) => {
  const filters = await loadSearchParams(searchParams);
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    trpc.credentials.getMany.queryOptions({ ...filters }),
  );

  return (
    <div className="flex flex-col h-full">
      <CredentialsViewHeader />
      <div className="flex-1 flex flex-col">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<CredentialsViewLoading />}>
            <ErrorBoundary fallback={<CredentialsViewError />}>
              <CredentialsViews />
            </ErrorBoundary>
          </Suspense>
        </HydrationBoundary>
      </div>
    </div>
  );
};

export default Workflow;
