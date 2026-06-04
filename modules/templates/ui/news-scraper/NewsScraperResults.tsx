import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClockIcon, ExternalLinkIcon, NewspaperIcon } from "lucide-react";
import { useMemo } from "react";
import { NewsScraperRow } from "../../types";

interface Props {
  rows: NewsScraperRow[];
}

const toCsv = (rows: NewsScraperRow[]) => {
  const headers = ["title", "description", "time", "link", "isLive"];
  const escapeCell = (value: string | boolean) =>
    `"${String(value).replace(/"/g, '""')}"`;
  const lines = rows.map((row) =>
    [row.title, row.description, row.time, row.link, row.isLive]
      .map(escapeCell)
      .join(","),
  );
  return [headers.join(","), ...lines].join("\n");
};

export const NewsScraperExportButton = ({
  rows,
  fileName,
}: {
  rows: NewsScraperRow[];
  fileName: string;
}) => {
  const csv = useMemo(() => toCsv(rows), [rows]);

  const handleExport = () => {
    if (!rows.length) return;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={!rows.length}
      size="sm"
    >
      Export CSV
    </Button>
  );
};

const NewsArticleCard = ({ row }: { row: NewsScraperRow }) => {
  return (
    <div className="rounded-lg border bg-card p-4 flex flex-col gap-3 hover:shadow-sm transition-shadow">
      {/* Top row: title + read button */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <a
            href={row.link}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-sm text-foreground hover:text-primary hover:underline leading-snug line-clamp-2"
          >
            {row.title}
          </a>
          {row.description ? (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
              {row.description}
            </p>
          ) : null}
        </div>
        <Button
          asChild
          size="sm"
          variant="outline"
          className="shrink-0 gap-1.5 h-8"
        >
          <a href={row.link} target="_blank" rel="noreferrer">
            <ExternalLinkIcon className="size-3" />
            Read
          </a>
        </Button>
      </div>

      {/* Meta row: time */}
      <div className="flex flex-row justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <ClockIcon className="size-3 shrink-0" />
          {row.time}
        </span>
        <span className="flex items-center gap-1">
          <NewspaperIcon className="size-3 shrink-0" />
          Times of India
        </span>
      </div>

      {/* Bottom row: live badge */}
      <div className="flex items-center justify-between gap-2">
        {row.isLive ? (
          <Badge
            variant="outline"
            className="text-xs bg-red-500/15 text-red-600 border-red-300/30 dark:bg-red-500/30 dark:text-red-300"
          >
            <span className="mr-1.5 inline-block size-1.5 rounded-full bg-red-500 animate-pulse" />
            LIVE
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className={cn(
              "text-xs bg-blue-500/15 text-blue-700 border-blue-300/30",
              "dark:bg-blue-500/30 dark:text-blue-200",
            )}
          >
            Article
          </Badge>
        )}

        <Badge
          variant="outline"
          className={cn(
            "text-xs bg-orange-500/15 text-orange-700 border-orange-300/30",
            "dark:bg-orange-500/30 dark:text-orange-200",
          )}
        >
          TOI
        </Badge>
      </div>
    </div>
  );
};

const NewsScraperResults = ({ rows }: Props) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
      {rows.map((row, index) => (
        <NewsArticleCard key={`${row.link}-${index}`} row={row} />
      ))}
    </div>
  );
};

export default NewsScraperResults;
