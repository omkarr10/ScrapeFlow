"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { CryptoSnapshotRow } from "../../types";

const typeColorMap = {
  CRYPTO:
    "bg-blue-500/20 text-blue-800 border-blue-800/10 dark:bg-blue-500/40 dark:text-blue-200 dark:border-blue-400/30",
  STOCK:
    "bg-emerald-500/20 text-emerald-800 border-emerald-800/10 dark:bg-emerald-500/40 dark:text-emerald-200 dark:border-emerald-400/30",
};

const formatCurrency = (value: number | null) => {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

const formatNumber = (value: number | null) => {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value);
};

const formatMarketCap = (value: number | null) => {
  if (value === null) {
    return "—";
  }

  const croreValue = value / 10000000;

  if (croreValue >= 100000) {
    return `₹${(croreValue / 100000).toFixed(1)}L Cr`;
  }

  if (croreValue >= 1000) {
    return `₹${(croreValue / 1000).toFixed(1)}K Cr`;
  }

  return `₹${formatNumber(croreValue)} Cr`;
};

export const templateResultsColumns: ColumnDef<CryptoSnapshotRow>[] = [
  {
    accessorKey: "name",
    header: "Asset",
    size: 150,
    minSize: 150,
    maxSize: 150,
    cell: ({ row }) => {
      return (
        <div className="flex flex-col gap-1 max-w-[200px]">
          <span className="font-semibold text-sm lg:text-base truncate">
            {row.original.name}
          </span>
          <div className="flex items-center gap-2 min-w-0">
            <Badge
              variant="outline"
              className={cn(
                "text-[11px] py-0.5 px-1.5",
                typeColorMap[row.original.assetType],
              )}
            >
              {row.original.assetType}
            </Badge>
            <Badge
              variant="outline"
              className="text-[11px] py-0.5 px-1.5 max-w-[108px] truncate text-muted-foreground"
            >
              {row.original.symbol}
            </Badge>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "priceInr",
    header: "Price",
    cell: ({ row }) => formatCurrency(row.original.priceInr),
  },
  {
    accessorKey: "change24h",
    header: "24h Change %",
    cell: ({ row }) => {
      const value = row.original.change24h;

      if (value === null) {
        return "—";
      }

      if (value > 0) {
        return (
          <span className="font-medium text-emerald-600">
            ▲ {formatNumber(value)}%
          </span>
        );
      }

      if (value < 0) {
        return (
          <span className="font-medium text-red-600">
            ▼ {formatNumber(Math.abs(value))}%
          </span>
        );
      }

      return (
        <span className="font-medium text-muted-foreground">
          {formatNumber(value)}%
        </span>
      );
    },
  },
  {
    accessorKey: "marketCapInr",
    header: "Market Cap",
    cell: ({ row }) => formatMarketCap(row.original.marketCapInr),
  },
  {
    accessorKey: "high24h",
    header: "24h High",
    cell: ({ row }) => formatCurrency(row.original.high24h),
  },
  {
    accessorKey: "low24h",
    header: "24h Low",
    cell: ({ row }) => formatCurrency(row.original.low24h),
  },
];
