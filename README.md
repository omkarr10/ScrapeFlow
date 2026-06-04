<div align="center">

# ScrapeFlow

### AI-Powered Visual Web Scraping & Data Workflow Platform

Build, automate, and analyze web scraping pipelines visually — with AI that understands HTML.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql)](https://neon.tech/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

---

## What is ScrapeFlow?

ScrapeFlow is a visual workflow platform that lets you build web scraping and data processing pipelines by connecting nodes on a canvas — no code required. It combines **browser automation**, **AI-powered data extraction**, and **built-in analytics** into a single tool.

Instead of writing brittle scraping scripts, you drag and drop nodes like "Launch Browser", "Extract Data with AI", "Filter Array", and "Export CSV" — then connect them into a pipeline that runs on demand or on a schedule.

**What makes it different:** AI is embedded directly in the pipeline. The platform can extract structured data from any webpage using natural language prompts, summarize results, analyze sentiment, generate charts, and produce full analytical reports — all within the same workflow.

---

## Key Features

### Visual Workflow Editor

- **Drag-and-drop** DAG editor with **37 node types** across 6 categories
- **Typed connections** — handles enforce data type compatibility at design time
- **Undo/redo**, copy/paste, keyboard shortcuts, and helper line snapping
- **Auto crash recovery** — unsaved work recovers from browser crashes via localStorage backups
- **Loop visualization** — visual containers around loop structures
- **Dark/light theme** with minimap and zoom controls

### AI-Powered Capabilities

- **AI Data Extraction** — describe what you want in plain English; the AI reads the HTML and returns structured JSON
- **AI Workflow Generation** — describe a scraping task in natural language and get a complete, ready-to-run workflow
- **AI Summarization** — summarize extracted data with configurable length (short/medium/long)
- **AI Analytical Reports** — generate Markdown reports with statistics and chart recommendations from your data
- **7 LLM providers** — OpenAI, Anthropic, Gemini, Groq, Ollama (local), OpenRouter, or any OpenAI-compatible API
- **Local AI support** — run Ollama for on-premises inference; your data never leaves your network

### Browser Automation

- **Headless Chrome** with stealth plugin for anti-bot evasion
- Navigate, click, fill forms, scroll, wait for elements, handle infinite scroll
- **Session cookie injection** for authenticated scraping
- **Serverless compatible** — runs on Vercel via @sparticuz/chromium-min

### Data Processing & Analytics

- **Structured extraction** — lists, objects, tables (with rowspan/colspan + key-value auto-detection)
- **Filtering** — 12 operators with AND/OR logic and dot-path property access
- **Sentiment analysis** — local AFINN-based (sub-ms, no API calls)
- **Chart generation** — 8 chart types (bar, line, pie, doughnut, scatter, area, radar, polar area)
- **CSV export** with UTF-8 BOM for Excel compatibility

### Flow Control

- **3 loop types** — iterate arrays, repeat N times, or loop until condition met
- **Break / Continue / Stop / Return** flow control signals
- **Conditional branching** — IF/ELSE with boolean or multi-condition evaluation
- **Batch URL visiting** — visit multiple pages and extract data from each
- **Random delays** — rate limiting for polite scraping

### Scheduling & Sharing

- **Cron scheduling** — set any cron expression; workflows run automatically
- **Workflow sharing** — generate a public link; others can view or fork your workflow
- **Webhook delivery** — push results to Slack, Google Sheets, or any HTTP endpoint

---

## Tech Stack

| Layer                  | Technologies                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| **Framework**          | Next.js 16, React 19, TypeScript 5                                    |
| **Visual Editor**      | @xyflow/react 12 (ReactFlow)                                          |
| **API**                | tRPC 11 (end-to-end type safety)                                      |
| **Database**           | Neon PostgreSQL (serverless), Drizzle ORM                             |
| **Auth**               | Better Auth (email/password + GitHub/Google OAuth)                    |
| **Browser Automation** | Puppeteer 24, puppeteer-extra + stealth, @sparticuz/chromium-min      |
| **HTML Parsing**       | Cheerio 1.1                                                           |
| **AI**                 | OpenAI, Anthropic, Gemini, Groq, Ollama, OpenRouter (unified adapter) |
| **State Management**   | TanStack React Query 5                                                |
| **UI Components**      | Radix UI, Tailwind CSS 4, shadcn/ui                                   |
| **Validation**         | Zod 4                                                                 |
| **Charts**             | Chart.js, Recharts                                                    |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     Frontend (React 19)                      │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────────┐   │
│  │ Workflow │  │  Execution   │  │  Dashboard Analytics  │   │
│  │  Editor  │  │   Viewer     │  │  (stats, charts)      │   │
│  └────┬─────┘  └──────┬───────┘  └───────────┬───────────┘   │
├───────┼────────────────┼──────────────────────┼──────────────┤
│       └────────────────┼──────────────────────┘              │
│                   tRPC (type-safe RPC)                       │
├──────────────────────────────────────────────────────────────┤
│                    Backend (Next.js API)                     │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────────┐   │
│  │ Workflow │  │  Credential  │  │   Cron Scheduler      │   │
│  │ Service  │  │  Service     │  │   (/api/cron)         │   │
│  └────┬─────┘  └──────┬───────┘  └───────────┬───────────┘   │
├───────┼────────────────┼──────────────────────┼──────────────┤
│                  Execution Engine                            │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────────┐   │
│  │ Phase    │  │    Loop      │  │   Branch Evaluator    │   │
│  │ Executor │  │   Engine     │  │   (IF/ELSE routing)   │   │
│  └────┬─────┘  └──────┬───────┘  └───────────┬───────────┘   │
│       └────────────────┼──────────────────────┘              │
│              ExecutorRegistry (37 node types)                │
├──────────────────────────────────────────────────────────────┤
│                     AI Layer                                 │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  Unified Provider Adapter (7 LLM providers)          │    │
│  │  → Extraction · Summarization · Report Generation    │    │
│  │  → Workflow Generation · Connection Testing          │    │
│  └──────────────────────────────────────────────────────┘    │
├──────────────────────────────────────────────────────────────┤
│  PostgreSQL (Neon)  │  Puppeteer/Chromium  │  External APIs  │
└─────────────────────┴──────────────────────┴─────────────────┘
```

---

## All 37 Node Types

### Browser Actions (7)

| Node              | Description                                |
| ----------------- | ------------------------------------------ |
| Launch Browser    | Opens Chromium and navigates to URL        |
| Navigate to URL   | Navigates to a different URL               |
| Fill Input        | Types text into a form field               |
| Click Element     | Clicks a DOM element                       |
| Wait for Element  | Waits for element visibility               |
| Scroll to Element | Scrolls viewport to element                |
| Infinite Scroll   | Repeatedly scrolls for lazy-loaded content |

### Data Extraction (6)

| Node                      | Description                                                         |
| ------------------------- | ------------------------------------------------------------------- |
| Page to HTML              | Captures page DOM as HTML string                                    |
| Extract Text from Element | Extracts visible text via CSS selector                              |
| Extract Structured List   | Extracts repeated structures using container + field selectors      |
| Extract Structured Object | Extracts a single structured object                                 |
| Extract Table Data        | Smart table extraction with rowspan/colspan and key-value detection |
| Extract Data with AI      | LLM-powered extraction using natural language prompts               |

### Data Processing (5)

| Node                        | Description                                       |
| --------------------------- | ------------------------------------------------- |
| Read Property from JSON     | Reads a named property from JSON                  |
| Add Property to JSON        | Adds/updates a JSON property                      |
| Filter Array                | Filters arrays with 12 operators and AND/OR logic |
| Transform Arrays to Objects | Converts parallel arrays into object arrays       |
| Convert Fields to Number    | Coerces fields to numeric type                    |

### Flow Control (10)

| Node                         | Description                                        |
| ---------------------------- | -------------------------------------------------- |
| Loop Start (Array)           | Iterates over a JSON array                         |
| Loop Start (Repeat)          | Iterates N times                                   |
| Loop Start (Until Condition) | Loops until condition met or max iterations        |
| Loop End                     | Collects iteration results into aggregated array   |
| Flow Control Action          | Emits Break/Continue/Stop signals                  |
| IF Condition                 | Conditional branching (boolean or multi-condition) |
| Stop Workflow                | Immediately halts execution                        |
| Random Delay                 | Configurable delay for rate limiting               |
| Session Cookies              | Injects browser cookies                            |
| Batch Loop Over              | Visits multiple URLs and extracts from each        |

### Data Analytics (3)

| Node               | Description                                   |
| ------------------ | --------------------------------------------- |
| Sentiment Analyzer | Local AFINN-based sentiment analysis          |
| AI Summarizer      | LLM-powered summarization (short/medium/long) |
| Visualizer         | Chart.js config generation (8 chart types)    |

### Output & Delivery (3)

| Node                       | Description                                  |
| -------------------------- | -------------------------------------------- |
| Export CSV                 | Generates UTF-8 CSV with BOM for Excel       |
| Deliver via Webhook        | HTTP POST to external URL                    |
| Generate Analytical Report | AI-generated Markdown report with statistics |

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **PostgreSQL** database (Neon recommended for serverless)
- At least one **AI provider API key** (OpenAI, Anthropic, Gemini, Groq, or Ollama for local)

### 1. Clone & Install

```bash
git clone https://github.com/your-username/scrapeflow.git
cd scrapeflow
npm install
```

### 2. Environment Variables

Create a `.env` file:

```env
# Database
DATABASE_URL=postgresql://...

# Auth
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your-secret-key

# OAuth (optional)
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Cron (for scheduled workflows)
CRON_SECRET=your-cron-secret
```

### 3. Set Up Database

```bash
npm run db:push
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Add AI Credentials

Navigate to **Credentials** in the sidebar and add your API key for any supported provider. This enables AI extraction, summarization, report generation, and workflow generation features.

---

## Deploying to Vercel

ScrapeFlow is optimized for Vercel deployment with serverless Chromium support.

1. Push to GitHub and connect to Vercel
2. Add all environment variables in Vercel dashboard
3. Set up a [Vercel Cron Job](https://vercel.com/docs/cron-jobs) pointing to `/api/cron/workflows` with your `CRON_SECRET` header for scheduled workflows
4. Deploy — the app auto-detects Vercel and uses `@sparticuz/chromium-min` for browser automation

> **Note:** Set your Vercel plan to Pro for the 5-minute function timeout needed by complex workflows.

---

## Project Structure

```
├── app/                          # Next.js App Router pages & API routes
│   ├── (auth)/                   # Sign in / Sign up pages
│   ├── (dashboard)/              # Dashboard, workflows list, credentials
│   ├── (landing)/                # Landing page
│   ├── api/cron/workflows/       # Cron trigger endpoint
│   └── workflow/
│       ├── (protected)/editor/   # Visual workflow editor
│       ├── (protected)/runs/     # Execution history viewer
│       └── shared/               # Public shared workflow viewer
├── modules/
│   ├── workflows/
│   │   ├── executor/             # 37 node executor implementations
│   │   ├── tasks/                # 37 node type definitions (metadata)
│   │   ├── lib/                  # Execution planner, condition evaluator, AI prompts
│   │   ├── server/               # tRPC procedures & services
│   │   ├── ui/                   # Editor canvas, executor viewer, components
│   │   └── hooks/                # React hooks for workflow operations
│   ├── credentials/              # AI credential management (encrypted storage)
│   └── dashboard/                # Dashboard analytics server procedures
├── lib/
│   ├── ai/                       # Multi-provider AI abstraction layer
│   ├── auth.ts                   # Better Auth server config
│   └── auth-client.ts            # Better Auth client
├── db/
│   ├── schema.ts                 # Drizzle ORM schema (9 tables)
│   └── index.ts                  # Database connection
├── trpc/                         # tRPC initialization & router
└── components/                   # Shared UI components (shadcn/ui)
```

---

## How It Works

### 1. Build Your Workflow

Open the editor and drag nodes from the sidebar onto the canvas. Connect them by dragging from output handles to input handles. Configure each node's parameters (URLs, selectors, prompts).

### 2. Publish

Click **Publish** to validate the workflow. The system generates an execution plan via topological sort and checks that all required inputs are connected.

### 3. Execute

Click **Execute** to run the workflow. The engine processes nodes phase-by-phase: launching browsers, extracting data, processing results, and delivering outputs. Watch progress in real-time in the Execution Viewer.

### 4. Schedule (Optional)

Set a cron expression to run the workflow automatically. Combine with webhook delivery to push fresh data to Slack, Google Sheets, or your own API on a schedule.

### 5. Share (Optional)

Generate a public link to share your workflow. Others can view the DAG and fork it to their own account.

---

## Supported AI Providers

| Provider          | Type  | Notes                                  |
| ----------------- | ----- | -------------------------------------- |
| **OpenAI**        | Cloud | GPT-4o, GPT-4o-mini, etc.              |
| **Anthropic**     | Cloud | Claude Sonnet, Opus, Haiku             |
| **Google Gemini** | Cloud | Gemini 2.0 Flash, Pro                  |
| **Groq**          | Cloud | Llama 3.3 70B (fast inference)         |
| **Ollama**        | Local | Any model — data stays on your machine |
| **OpenRouter**    | Cloud | Access 100+ models via single API      |
| **Custom**        | Any   | Any OpenAI-compatible endpoint         |

All credentials are encrypted at rest with AES-256-GCM.

---

## Scripts

| Command             | Description                        |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start development server           |
| `npm run build`     | Production build                   |
| `npm run start`     | Start production server            |
| `npm run lint`      | Run ESLint                         |
| `npm run db:push`   | Push schema changes to database    |
| `npm run db:studio` | Open Drizzle Studio (database GUI) |

---

## License

MIT
