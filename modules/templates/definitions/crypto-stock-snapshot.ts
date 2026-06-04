import { TRPCError } from "@trpc/server";

interface RunTemplateInput {
  coins: string[];
  stocks: string[];
}

interface SnapshotRow {
  assetType: "CRYPTO" | "STOCK";
  symbol: string;
  name: string;
  priceInr: number | null;
  change24h: number | null;
  marketCapInr: number | null;
  high24h: number | null;
  low24h: number | null;
}

interface RunTemplateResult {
  kind: "crypto-stock-snapshot";
  rows: SnapshotRow[];
  generatedAt: string;
  failures: string[];
}

interface CoinGeckoMarket {
  id: string;
  symbol: string;
  name: string;
  current_price: number | null;
  price_change_percentage_24h: number | null;
  market_cap: number | null;
  high_24h: number | null;
  low_24h: number | null;
}

interface NseQuoteResponse {
  info?: {
    symbol?: string;
    companyName?: string;
  };
  priceInfo?: {
    lastPrice?: number;
    pChange?: number;
    intraDayHighLow?: {
      max?: number;
      min?: number;
    };
  };
  securityInfo?: {
    issuedCap?: number;
  };
}

const NSE_BASE_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  accept: "application/json, text/plain, */*",
  "accept-language": "en-US,en;q=0.9",
  referer: "https://www.nseindia.com/",
};

const parseNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/,/g, "").trim();
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const fetchCoinSnapshot = async (coins: string[]): Promise<SnapshotRow[]> => {
  if (coins.length === 0) {
    return [];
  }

  const search = new URLSearchParams({
    vs_currency: "inr",
    ids: coins.join(","),
    price_change_percentage: "24h",
  });

  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/markets?${search.toString()}`,
    {
      cache: "no-store",
      headers: {
        accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Unable to fetch market data from CoinGecko",
    });
  }

  const payload = (await response.json()) as CoinGeckoMarket[];

  return payload.map((item) => ({
    assetType: "CRYPTO",
    symbol: item.symbol.toUpperCase(),
    name: item.name,
    priceInr: parseNumber(item.current_price),
    change24h: parseNumber(item.price_change_percentage_24h),
    marketCapInr: parseNumber(item.market_cap),
    high24h: parseNumber(item.high_24h),
    low24h: parseNumber(item.low_24h),
  }));
};

const fetchStockSnapshot = async (
  symbols: string[],
): Promise<{ rows: SnapshotRow[]; failures: string[] }> => {
  if (symbols.length === 0) {
    return { rows: [], failures: [] };
  }

  const rows: SnapshotRow[] = [];
  const failures: string[] = [];

  for (const symbol of symbols) {
    try {
      const response = await fetch(
        `https://www.nseindia.com/api/quote-equity?symbol=${encodeURIComponent(symbol)}`,
        {
          cache: "no-store",
          headers: NSE_BASE_HEADERS,
        },
      );

      if (!response.ok) {
        failures.push(`${symbol}: NSE returned ${response.status}`);
        continue;
      }

      const payload = (await response.json()) as NseQuoteResponse;
      const lastPrice = parseNumber(payload.priceInfo?.lastPrice);
      const marketCap =
        parseNumber(payload.securityInfo?.issuedCap) && lastPrice
          ? parseNumber(payload.securityInfo?.issuedCap)! * lastPrice
          : null;

      rows.push({
        assetType: "STOCK",
        symbol,
        name: payload.info?.companyName || payload.info?.symbol || symbol,
        priceInr: lastPrice,
        change24h: parseNumber(payload.priceInfo?.pChange),
        marketCapInr: marketCap,
        high24h: parseNumber(payload.priceInfo?.intraDayHighLow?.max),
        low24h: parseNumber(payload.priceInfo?.intraDayHighLow?.min),
      });
    } catch {
      failures.push(`${symbol}: failed to fetch NSE data`);
    }
  }

  return { rows, failures };
};

export const executeCryptoStockSnapshotTemplate = async (
  input: RunTemplateInput,
): Promise<RunTemplateResult> => {
  const [cryptoRows, stockResult] = await Promise.all([
    fetchCoinSnapshot(input.coins),
    fetchStockSnapshot(input.stocks),
  ]);

  const rows = [...cryptoRows, ...stockResult.rows];

  if (rows.length === 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message:
        "No results returned. Try different symbols or run again in a few seconds.",
    });
  }

  return {
    kind: "crypto-stock-snapshot",
    rows,
    generatedAt: new Date().toISOString(),
    failures: stockResult.failures,
  };
};
