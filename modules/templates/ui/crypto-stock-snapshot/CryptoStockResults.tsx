import { Button } from "@/components/ui/button";
import { LogsDataTable } from "@/components/logs-data-table";
import { DownloadIcon } from "lucide-react";
import { useMemo } from "react";
import { CryptoSnapshotRow } from "../../types";
import { templateResultsColumns } from "./template-results-columns";

interface Props {
  rows: CryptoSnapshotRow[];
}

const toCsv = (rows: CryptoSnapshotRow[]) => {
  const headers = [
    "assetType",
    "symbol",
    "name",
    "priceInr",
    "change24h",
    "marketCapInr",
    "high24h",
    "low24h",
  ];

  const escapeCell = (value: string | number | null) => {
    const raw = value === null ? "" : String(value);
    return `"${raw.replace(/"/g, '""')}"`;
  };

  const lines = rows.map((row) =>
    [
      row.assetType,
      row.symbol,
      row.name,
      row.priceInr,
      row.change24h,
      row.marketCapInr,
      row.high24h,
      row.low24h,
    ]
      .map(escapeCell)
      .join(","),
  );

  return [headers.join(","), ...lines].join("\n");
};

export const CryptoStockExportButton = ({
  rows,
  templateId,
}: {
  rows: CryptoSnapshotRow[];
  templateId: string;
}) => {
  const csv = useMemo(() => toCsv(rows), [rows]);

  const handleExportCsv = () => {
    if (rows.length === 0) {
      return;
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${templateId}-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      variant="outline"
      onClick={handleExportCsv}
      disabled={rows.length === 0}
      size="sm"
    >
      <DownloadIcon className="size-4" />
      Export CSV
    </Button>
  );
};

const CryptoStockResults = ({ rows }: Props) => {
  return <LogsDataTable columns={templateResultsColumns} data={rows} />;
};

export default CryptoStockResults;
