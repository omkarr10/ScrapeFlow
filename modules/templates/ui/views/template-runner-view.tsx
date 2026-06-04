"use client";

import LoadingState from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { useTRPC } from "@/trpc/client";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  BarChart3Icon,
  BriefcaseBusinessIcon,
  NewspaperIcon,
  ImageIcon,
  RefreshCwIcon,
} from "lucide-react";
import { ReactNode, useState } from "react";
import { toast } from "sonner";
import { TEMPLATE_IDS } from "../../lib/template-catalog";
import {
  CryptoTemplateResult,
  ImageTemplateResult,
  JobFinderInputValues,
  JobFinderTemplateResult,
  NewsScraperInputValues,
  NewsScraperTemplateResult,
  TemplateRunOutput,
} from "../../types";
import CryptoStockInputs from "../crypto-stock-snapshot/CryptoStockInputs";
import CryptoStockResults, {
  CryptoStockExportButton,
} from "../crypto-stock-snapshot/CryptoStockResults";
import ImageScraperInputs from "../image-scraper/ImageScraperInputs";
import ImageScraperResults, {
  ImageScraperDownloadAllButton,
} from "../image-scraper/ImageScraperResults";
import JobFinderInputs from "../job-finder/JobFinderInputs";
import JobFinderResults, {
  JobFinderExportButton,
} from "../job-finder/JobFinderResults";
import NewsScraperInputs from "../news-scraper/NewsScraperInputs";
import NewsScraperResults, {
  NewsScraperExportButton,
} from "../news-scraper/NewsScraperResults";
import TemplateInputCard from "../shared/TemplateInputCard";
import TemplateResultsCard from "../shared/TemplateResultsCard";
import TemplateRunnerLayout from "../shared/TemplateRunnerLayout";

interface Props {
  templateId: string;
}

const TemplateRunnerView = ({ templateId }: Props) => {
  const trpc = useTRPC();

  const { data: template } = useSuspenseQuery(
    trpc.templates.getOne.queryOptions({ templateId }),
  );

  const isCryptoTemplate = template.id === TEMPLATE_IDS.CRYPTO_STOCK_SNAPSHOT;
  const isImageTemplate = template.id === TEMPLATE_IDS.IMAGE_SCRAPER;
  const isJobTemplate = template.id === TEMPLATE_IDS.JOB_FINDER;
  const isNewsTemplate = template.id === TEMPLATE_IDS.NEWS_SCRAPER;

  const [selectedCoins, setSelectedCoins] = useState<string[]>(
    isCryptoTemplate
      ? template.form.coins.slice(0, 5).map((coin) => coin.value)
      : [],
  );
  const [selectedStocks, setSelectedStocks] = useState<string[]>(
    isCryptoTemplate
      ? template.form.stocks.slice(0, 5).map((stock) => stock.value)
      : [],
  );

  const [imageInput, setImageInput] = useState("");
  const [imageLimit, setImageLimit] = useState<number>(
    isImageTemplate ? template.form.limit.defaultValue : 30,
  );

  const [jobInputs, setJobInputs] = useState<JobFinderInputValues>({
    role: "",
    listingType: "JOBS",
    location: "",
    workMode: "ANY",
    jobType: "ANY",
    experience: "ANY",
    minSalary: "ANY",
  });

  const [newsInputs, setNewsInputs] = useState<NewsScraperInputValues>({
    keyword: "",
    category: "ALL",
    maxResults: "10",
  });

  const [runResult, setRunResult] = useState<TemplateRunOutput | null>(null);
  const [hasRun, setHasRun] = useState(false);

  const runTemplateMutation = useMutation(
    trpc.templates.run.mutationOptions({
      onSuccess: (data) => {
        setRunResult(data);

        if (data.kind === "crypto-stock-snapshot" && data.failures.length > 0) {
          toast.warning(
            `Loaded ${data.rows.length} rows with ${data.failures.length} partial failures`,
            { id: "run-template" },
          );
          return;
        }

        if (data.kind === "crypto-stock-snapshot") {
          toast.success(`Loaded ${data.rows.length} rows`, {
            id: "run-template",
          });
        } else if (data.kind === "job-finder") {
          toast.success(`Loaded ${data.rows.length} listings`, {
            id: "run-template",
          });
        } else if (data.kind === "news-scraper") {
          toast.success(`Loaded ${data.rows.length} articles`, {
            id: "run-template",
          });
        } else {
          toast.success(`Loaded ${data.images.length} images`, {
            id: "run-template",
          });
        }
      },

      onError: (error) => {
        toast.error(error.message, {
          id: "run-template",
        });
      },
    }),
  );

  const canRun = isCryptoTemplate
    ? selectedCoins.length > 0 || selectedStocks.length > 0
    : isImageTemplate
      ? imageInput.trim().length > 0
      : isJobTemplate
        ? jobInputs.role.trim().length > 0
        : true;

  const cryptoForm = isCryptoTemplate
    ? (template.form as {
        coins: readonly { label: string; value: string }[];
        stocks: readonly { label: string; value: string }[];
      })
    : null;

  const imageForm = isImageTemplate
    ? (template.form as {
        input: { label: string; placeholder: string };
        limit: { label: string; defaultValue: number; max: number };
      })
    : null;

  const jobResult =
    runResult && runResult.kind === "job-finder"
      ? (runResult as JobFinderTemplateResult)
      : null;

  const cryptoResult =
    runResult && runResult.kind === "crypto-stock-snapshot"
      ? (runResult as CryptoTemplateResult)
      : null;

  const imageResult =
    runResult && runResult.kind === "image-scraper"
      ? (runResult as ImageTemplateResult)
      : null;

  const newsResult =
    runResult && runResult.kind === "news-scraper"
      ? (runResult as NewsScraperTemplateResult)
      : null;

  const handleRun = async () => {
    if (!canRun) {
      toast.error("Please provide valid inputs");
      return;
    }

    setHasRun(true);

    if (isCryptoTemplate) {
      await runTemplateMutation.mutateAsync({
        templateId: template.id,
        coins: selectedCoins,
        stocks: selectedStocks,
      });
      return;
    }

    if (isImageTemplate) {
      await runTemplateMutation.mutateAsync({
        templateId: template.id,
        input: imageInput,
        limit: Math.min(Math.max(imageLimit, 1), 60),
      });
      return;
    }

    if (isNewsTemplate) {
      await runTemplateMutation.mutateAsync({
        templateId: template.id,
        keyword: newsInputs.keyword,
        category: newsInputs.category,
        maxResults: newsInputs.maxResults,
      });
      return;
    }

    await runTemplateMutation.mutateAsync({
      templateId: template.id,
      role: jobInputs.role,
      listingType: jobInputs.listingType,
      location: jobInputs.location,
      workMode: jobInputs.workMode,
      jobType: jobInputs.jobType,
      experience: jobInputs.experience,
      minSalary: jobInputs.minSalary,
    });
  };

  const handleRetryRun = async () => {
    await handleRun();
  };

  const inputError = runTemplateMutation.isError ? (
    <div className="rounded-lg border border-red-300/30 bg-red-500/5 p-3 space-y-2">
      <div className="flex items-center gap-2 text-sm text-red-600">
        <AlertCircleIcon className="size-4" />
        Failed to fetch data
      </div>
      <p className="text-xs text-muted-foreground">
        {runTemplateMutation.error.message}
      </p>
      <Button
        size="sm"
        variant="outline"
        onClick={handleRetryRun}
        disabled={runTemplateMutation.isPending}
      >
        <RefreshCwIcon className="size-3.5" />
        Retry
      </Button>
    </div>
  ) : null;

  interface TemplateRendererConfig {
    inputContent: ReactNode;
    resultsContent: ReactNode;
    hasResults: boolean;
    loadingText: string;
    actionButton?: ReactNode;
    emptyState: ReactNode;
  }

  const templateRenderers: Partial<Record<string, TemplateRendererConfig>> = {
    [TEMPLATE_IDS.CRYPTO_STOCK_SNAPSHOT]: {
      inputContent: (
        <CryptoStockInputs
          coins={selectedCoins}
          stocks={selectedStocks}
          coinOptions={cryptoForm?.coins ?? []}
          stockOptions={cryptoForm?.stocks ?? []}
          onChange={(coins, stocks) => {
            setSelectedCoins(coins);
            setSelectedStocks(stocks);
          }}
        />
      ),
      resultsContent: <CryptoStockResults rows={cryptoResult?.rows ?? []} />,
      hasResults: hasRun && (cryptoResult?.rows.length ?? 0) > 0,
      loadingText: "Fetching live market data...",
      actionButton: (
        <CryptoStockExportButton
          rows={cryptoResult?.rows ?? []}
          templateId={template.id}
        />
      ),
      emptyState: !hasRun ? (
        <div className="h-full min-h-[320px] rounded-lg border bg-background flex flex-col items-center justify-center gap-3 text-center px-6">
          <div className="rounded-full p-3 bg-primary/10">
            <BarChart3Icon className="size-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Select assets above and click Run to see live prices
          </p>
        </div>
      ) : (
        <div className="h-full min-h-[320px] rounded-lg border bg-background flex items-center justify-center px-6 text-center">
          <p className="text-sm text-muted-foreground">
            No results available for the selected assets.
          </p>
        </div>
      ),
    },
    [TEMPLATE_IDS.IMAGE_SCRAPER]: {
      inputContent: (
        <ImageScraperInputs
          input={imageInput}
          limit={imageLimit}
          max={imageForm?.limit.max ?? 60}
          onChange={(nextInput, nextLimit) => {
            setImageInput(nextInput);
            setImageLimit(nextLimit);
          }}
        />
      ),
      resultsContent: (
        <ImageScraperResults images={imageResult?.images ?? []} />
      ),
      hasResults: hasRun,
      loadingText: "Scraping images...",
      actionButton: (
        <ImageScraperDownloadAllButton images={imageResult?.images ?? []} />
      ),
      emptyState: (
        <div className="h-full min-h-[320px] rounded-lg border bg-background flex flex-col items-center justify-center gap-3 text-center px-6">
          <div className="rounded-full p-3 bg-primary/10">
            <ImageIcon className="size-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Enter a search query or URL, then click Run to scrape images
          </p>
        </div>
      ),
    },
    [TEMPLATE_IDS.JOB_FINDER]: {
      inputContent: (
        <JobFinderInputs values={jobInputs} onChange={setJobInputs} />
      ),
      resultsContent: <JobFinderResults rows={jobResult?.rows ?? []} />,
      hasResults: hasRun && (jobResult?.rows.length ?? 0) > 0,
      loadingText: "Searching for jobs...",
      actionButton: (
        <JobFinderExportButton rows={jobResult?.rows ?? []} fileName="jobs" />
      ),
      emptyState: (
        <div className="h-full min-h-[320px] rounded-lg border bg-background flex flex-col items-center justify-center gap-3 text-center px-6">
          <div className="rounded-full p-3 bg-primary/10">
            <BriefcaseBusinessIcon className="size-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Fill in your preferences and click Run to find jobs
          </p>
        </div>
      ),
    },
    [TEMPLATE_IDS.NEWS_SCRAPER]: {
      inputContent: (
        <NewsScraperInputs values={newsInputs} onChange={setNewsInputs} />
      ),
      resultsContent: <NewsScraperResults rows={newsResult?.rows ?? []} />,
      hasResults: hasRun && (newsResult?.rows.length ?? 0) > 0,
      loadingText: "Scraping latest articles...",
      actionButton: (
        <NewsScraperExportButton
          rows={newsResult?.rows ?? []}
          fileName="news-articles"
        />
      ),
      emptyState: (
        <div className="h-full min-h-[320px] rounded-lg border bg-background flex flex-col items-center justify-center gap-3 text-center px-6">
          <div className="rounded-full p-3 bg-primary/10">
            <NewspaperIcon className="size-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Add a topic or pick a category and click Run to fetch news
          </p>
        </div>
      ),
    },
  };

  const currentRenderer = templateRenderers[template.id];

  if (!currentRenderer) {
    return (
      <div className="py-4 px-8 flex h-full items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-y-4 bg-background rounded-lg p-8 shadow-sm border text-center max-w-md">
          <AlertCircleIcon className="size-6 text-red-500" />
          <div className="flex flex-col gap-y-2 text-center">
            <h1 className="text-lg font-medium">Template not supported</h1>
            <p className="text-sm text-muted-foreground">
              This template is not available in the runner.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TemplateRunnerLayout
      inputCard={
        <TemplateInputCard
          title={template.title}
          description={template.description}
          badge={template.category}
          isLoading={runTemplateMutation.isPending}
          isRunDisabled={!canRun}
          onRun={handleRun}
        >
          {currentRenderer.inputContent}
          {inputError}
        </TemplateInputCard>
      }
      resultsCard={
        <TemplateResultsCard
          isLoading={runTemplateMutation.isPending}
          loadingText={currentRenderer.loadingText}
          hasResults={currentRenderer.hasResults}
          actionButton={currentRenderer.actionButton}
          emptyState={currentRenderer.emptyState}
        >
          {currentRenderer.resultsContent}
        </TemplateResultsCard>
      }
    />
  );
};

export default TemplateRunnerView;

export const TemplateRunnerViewLoading = () => {
  return (
    <LoadingState
      title="Loading Template"
      description="This may take few seconds"
    />
  );
};

export const TemplateRunnerViewError = () => {
  return (
    <div className="py-4 px-8 flex h-full items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-y-4 bg-background rounded-lg p-8 shadow-sm border text-center max-w-md">
        <AlertCircleIcon className="size-6 text-red-500" />
        <div className="flex flex-col gap-y-2 text-center">
          <h1 className="text-lg font-medium">Error loading Template</h1>
          <p className="text-sm text-muted-foreground">
            Something went wrong while loading this template. Please refresh and
            try again.
          </p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <RefreshCwIcon className="size-4" />
          Retry
        </Button>
      </div>
    </div>
  );
};
