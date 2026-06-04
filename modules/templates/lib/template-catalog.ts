export const TEMPLATE_IDS = {
  CRYPTO_STOCK_SNAPSHOT: "crypto-stock-snapshot",
  IMAGE_SCRAPER: "image-scraper",
  JOB_FINDER: "job-finder",
  NEWS_SCRAPER: "news-scraper",
} as const;

const coinOptions = [
  { label: "Bitcoin", value: "bitcoin" },
  { label: "Ethereum", value: "ethereum" },
  { label: "Solana", value: "solana" },
  { label: "XRP", value: "ripple" },
  { label: "Dogecoin", value: "dogecoin" },
  { label: "BNB", value: "binancecoin" },
  { label: "Cardano", value: "cardano" },
  { label: "Avalanche", value: "avalanche-2" },
  { label: "Polkadot", value: "polkadot" },
  { label: "Chainlink", value: "chainlink" },
  { label: "Litecoin", value: "litecoin" },
  { label: "Shiba Inu", value: "shiba-inu" },
  { label: "TRON", value: "tron" },
  { label: "Stellar", value: "stellar" },
  { label: "Uniswap", value: "uniswap" },
  { label: "Monero", value: "monero" },
  { label: "Cosmos", value: "cosmos" },
  { label: "Algorand", value: "algorand" },
  { label: "VeChain", value: "vechain" },
] as const;

const stockOptions = [
  { label: "Reliance Industries", value: "RELIANCE" },
  { label: "Tata Consultancy Services", value: "TCS" },
  { label: "Infosys", value: "INFY" },
  { label: "HDFC Bank", value: "HDFCBANK" },
  { label: "ICICI Bank", value: "ICICIBANK" },
  { label: "Wipro", value: "WIPRO" },
  { label: "HCL Technologies", value: "HCLTECH" },
  { label: "Bajaj Finance", value: "BAJFINANCE" },
  { label: "Kotak Mahindra Bank", value: "KOTAKBANK" },
  { label: "Larsen & Toubro", value: "LT" },
  { label: "Axis Bank", value: "AXISBANK" },
  { label: "State Bank of India", value: "SBIN" },
  { label: "Paytm", value: "PAYTM" },
  { label: "Nykaa", value: "NYKAA" },
  { label: "PolicyBazaar", value: "POLICYBZR" },
  { label: "Delhivery", value: "DELHIVERY" },
  { label: "ITC", value: "ITC" },
  { label: "Hindustan Unilever", value: "HINDUNILVR" },
  { label: "Nestle India", value: "NESTLEIND" },
  { label: "Asian Paints", value: "ASIANPAINT" },
  { label: "Titan", value: "TITAN" },
  { label: "Maruti Suzuki", value: "MARUTI" },
  { label: "Sun Pharma", value: "SUNPHARMA" },
  { label: "Dr Reddy's", value: "DRREDDY" },
] as const;

export const templatesCatalog = [
  {
    id: TEMPLATE_IDS.CRYPTO_STOCK_SNAPSHOT,
    title: "Crypto & Stock Snapshot",
    description:
      "Fetch live INR prices for selected crypto coins from CoinGecko and Indian stocks from NSE.",
    category: "Market Data",
    icon: "bar-chart-3",
    badge: "Finance",
    tags: ["CoinGecko", "NSE India", "INR"],
    form: {
      coins: coinOptions,
      stocks: stockOptions,
    },
  },
  {
    id: TEMPLATE_IDS.IMAGE_SCRAPER,
    title: "Image Scraper",
    description:
      "Search and extract images from any website or search query. Preview, and download individually or all at once.",
    category: "media",
    icon: "image",
    badge: "Visual",
    tags: ["DuckDuckGo", "Puppeteer", "Images"],
    form: {
      input: {
        label: "Search Query or URL",
        placeholder: "Type anything to search, or paste a URL",
      },
      limit: {
        label: "Max Images",
        defaultValue: 30,
        max: 60,
      },
    },
  },
  {
    id: TEMPLATE_IDS.JOB_FINDER,
    title: "Job Finder",
    description:
      "Search internships and jobs on Internshala with filters for location, type, work mode, experience and salary.",
    category: "jobs",
    icon: "💼",
    badge: "Internshala",
    tags: ["Internshala", "Jobs", "Internships"],
    form: {
      role: {
        label: "Role / Keywords",
        placeholder: "e.g. Full Stack Developer, Marketing, Data Analyst",
      },
      listingType: {
        label: "Listing Type",
        defaultValue: "JOBS",
      },
      location: {
        label: "Location",
        placeholder: "e.g. Mumbai, Bangalore — leave blank for all India",
      },
      workMode: {
        label: "Work Mode",
        defaultValue: "ANY",
      },
      jobType: {
        label: "Job Type",
        defaultValue: "ANY",
      },
      experience: {
        label: "Experience",
        defaultValue: "ANY",
      },
      minSalary: {
        label: "Min Salary (LPA)",
        defaultValue: "ANY",
      },
    },
  },
  {
    id: TEMPLATE_IDS.NEWS_SCRAPER,
    title: "News Article Scraper",
    description:
      "Scrape the latest news from Times of India by topic, keyword or category - get titles, descriptions and links instantly.",
    category: "news",
    icon: "newspaper",
    badge: "Times of India",
    tags: ["TOI", "News", "Headlines"],
    form: {
      keyword: {
        label: "Keyword / Topic",
        placeholder: "e.g. IPL, Budget 2026, AI - leave blank for latest news",
      },
      category: {
        label: "Category",
        defaultValue: "ALL",
      },
      maxResults: {
        label: "Max Results",
        defaultValue: "10",
      },
    },
  },
] as const;

export const templatesById = Object.fromEntries(
  templatesCatalog.map((template) => [template.id, template]),
);

export type TemplateCatalogItem = (typeof templatesCatalog)[number];
