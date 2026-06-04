import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ExternalLinkIcon,
  BriefcaseIcon,
  MapPinIcon,
  BanknoteIcon,
  ClockIcon,
} from "lucide-react";
import { useMemo } from "react";
import { JobFinderRow } from "../../types";

interface Props {
  rows: JobFinderRow[];
}

const toCsv = (rows: JobFinderRow[]) => {
  const headers = [
    "title",
    "company",
    "location",
    "type",
    "source",
    "salary",
    "experience",
    "posted",
    "link",
  ];
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const lines = rows.map((row) =>
    [
      row.title,
      row.company,
      row.location,
      row.type,
      row.source,
      row.salary,
      row.experience,
      row.posted,
      row.link,
    ]
      .map(escapeCell)
      .join(","),
  );
  return [headers.join(","), ...lines].join("\n");
};

export const JobFinderExportButton = ({
  rows,
  fileName,
}: {
  rows: JobFinderRow[];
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

const JobCard = ({ row }: { row: JobFinderRow }) => (
  <div className="rounded-lg border bg-card p-4 flex flex-col gap-3 hover:shadow-sm transition-shadow">
    {/* Top row: title + apply button */}
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 min-w-0">
        <a
          href={row.link}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-sm text-foreground hover:text-primary hover:underline leading-snug line-clamp-1"
        >
          {row.title}
        </a>
        <p className="text-sm text-muted-foreground mt-0.5 truncate">
          {row.company}
        </p>
      </div>
      <Button
        asChild
        size="sm"
        variant="outline"
        className="shrink-0 gap-1.5 h-8"
      >
        <a href={row.link} target="_blank" rel="noreferrer">
          <ExternalLinkIcon className="size-3" />
          Apply
        </a>
      </Button>
    </div>

    <div className="flex flex-col gap-3 text-xs text-muted-foreground">
      {/* Middle row: metadata chips */}
      {/* <div className="flex flex-wrap gap-2 text-xs text-muted-foreground"> */}

      <div className="flex flex-row justify-between">
        {/* Location */}
        <span className="flex items-center gap-1">
          <MapPinIcon className="size-3 shrink-0" />
          <span className="truncate max-w-[120px]">{row.location}</span>
        </span>

        {/* Salary */}
        <span
          className={cn(
            "flex items-center gap-1 min-w-0",
            row.salary !== "Not disclosed"
              ? "text-green-700 dark:text-green-400 font-medium"
              : "text-muted-foreground",
          )}
        >
          <BanknoteIcon className="size-3 shrink-0" />
          <span className="truncate">{row.salary}</span>
        </span>
      </div>

      <div className="flex flex-row justify-between">
        {/* Experience */}
        {row.experience && (
          <span className="flex items-center gap-1">
            <BriefcaseIcon className="size-3 shrink-0" />
            {row.experience}
          </span>
        )}

        {/* Posted */}
        {row.posted && (
          <span className="flex items-center gap-1">
            <ClockIcon className="size-3 shrink-0" />
            {row.posted}
          </span>
        )}
      </div>
    </div>
    {/* </div> */}

    {/* Bottom row: type + source badges */}
    <div className="flex items-center justify-between gap-2">
      <Badge
        variant="outline"
        className={cn(
          "text-xs",
          row.type === "Job"
            ? "bg-blue-500/15 text-blue-700 border-blue-300/30 dark:bg-blue-500/30 dark:text-blue-200"
            : "bg-purple-500/15 text-purple-700 border-purple-300/30 dark:bg-purple-500/30 dark:text-purple-200",
        )}
      >
        {row.type}
      </Badge>

      <Badge
        variant="outline"
        className={cn(
          "text-xs",
          row.source === "Internshala"
            ? "bg-emerald-500/15 text-emerald-700 border-emerald-300/30 dark:bg-emerald-500/30 dark:text-emerald-200"
            : "bg-orange-500/15 text-orange-700 border-orange-300/30 dark:bg-orange-500/30 dark:text-orange-200",
        )}
      >
        {row.source}
      </Badge>
    </div>
  </div>
);

const JobFinderResults = ({ rows }: Props) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
      {rows.map((row, i) => (
        <JobCard key={`${row.link}-${i}`} row={row} />
      ))}
    </div>
  );
};

export default JobFinderResults;
