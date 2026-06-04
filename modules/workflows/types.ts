import { inferRouterOutputs } from "@trpc/server";
import { Edge, Node } from "@xyflow/react";
import type { AppRouter } from "@/trpc/routers/_app";
import { Browser, Page } from "puppeteer";
import { LucideProps } from "lucide-react";

export type WorkflowGetOne =
  inferRouterOutputs<AppRouter>["workflows"]["getOne"];

export type WorkflowGetExecution =
  inferRouterOutputs<AppRouter>["workflows"]["getExecution"];

export type WorkflowGetMany =
  inferRouterOutputs<AppRouter>["workflows"]["getMany"]["items"];

export type WorkflowExecution =
  inferRouterOutputs<AppRouter>["workflows"]["getExecutionHistory"];

export enum TaskType {
  LAUNCH_BROWSER = "LAUNCH_BROWSER",
  SESSION_COOKIES = "SESSION_COOKIES",
  PAGE_TO_HTML = "PAGE_TO_HTML",
  EXTRACT_TEXT_FROM_ELEMENT = "EXTRACT_TEXT_FROM_ELEMENT",
  EXTRACT_STRUCTURED_LIST = "EXTRACT_STRUCTURED_LIST",
  EXTRACT_STRUCTURED_OBJECT = "EXTRACT_STRUCTURED_OBJECT",
  FILL_INPUT = "FILL_INPUT",
  CLICK_ELEMENT = "CLICK_ELEMENT",
  WAIT_FOR_ELEMENT = "WAIT_FOR_ELEMENT",
  DELIVER_VIA_WEBHOOK = "DELIVER_VIA_WEBHOOK",
  EXTRACT_DATA_WITH_AI = "EXTRACT_DATA_WITH_AI",
  READ_PROPERTY_FROM_JSON = "READ_PROPERTY_FROM_JSON",
  ADD_PROPERTY_TO_JSON = "ADD_PROPERTY_TO_JSON",
  TRANSFORM_ARRAYS_TO_OBJECTS = "TRANSFORM_ARRAYS_TO_OBJECTS",
  LIMIT_RESULTS = "LIMIT_RESULTS",
  NAVIGATE_TO_URL = "NAVIGATE_TO_URL",
  SCROLL_TO_ELEMENT = "SCROLL_TO_ELEMENT",
  FILTER_ARRAY = "FILTER_ARRAY",
  INFINITE_SCROLL = "INFINITE_SCROLL",
  RANDOM_DELAY = "RANDOM_DELAY",
  EXPORT_CSV = "EXPORT_CSV",
  EXTRACT_TABLE_DATA = "EXTRACT_TABLE_DATA",
  CONVERT_FIELDS_TO_NUMBER = "CONVERT_FIELDS_TO_NUMBER",
  // Loop System
  LOOP_START_ARRAY = "LOOP_START_ARRAY",
  LOOP_START_REPEAT = "LOOP_START_REPEAT",
  LOOP_START_UNTIL_CONDITION = "LOOP_START_UNTIL_CONDITION",
  LOOP_END = "LOOP_END",
  // Flow Control Signals
  FLOW_CONTROL_ACTION = "FLOW_CONTROL_ACTION",
  // Branching & Control
  IF_CONDITION = "IF_CONDITION",
  STOP_WORKFLOW = "STOP_WORKFLOW",
  // AI / Data Intelligence
  SENTIMENT_ANALYZER = "SENTIMENT_ANALYZER",
  AI_SUMMARIZER = "AI_SUMMARIZER",
  VISUALIZER = "VISUALIZER",
  // Batch Operations
  BATCH_LOOP_OVER = "BATCH_LOOP_OVER",
  // Output & Delivery
  GENERATE_ANALYTICAL_REPORT = "GENERATE_ANALYTICAL_REPORT",
}

export enum TaskTypesParams {
  STRING = "STRING",
  BROWSER_INSTANCE = "BROWSER_INSTANCE",
  SESSION_PARAM = "SESSION_PARAM",
  SELECT = "SELECT",
  CREDENTIAL = "CREDENTIAL",
  EXTRACTION_FIELDS = "EXTRACTION_FIELDS",
  FILTER_CONDITIONS = "FILTER_CONDITIONS",
  CHART_CONFIG = "CHART_CONFIG",
}

export enum WorkflowStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export enum WorkflowExecutionStatus {
  PENDING = "PENDING",
  RUNNING = "RUNNING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum ExecutionPhaseStatus {
  CREATED = "CREATED",
  PENDING = "PENDING",
  RUNNING = "RUNNING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  SKIPPED = "SKIPPED",
}

// Edge types for conditional branching
export type AppEdgeType = "default" | "true" | "false";

export interface AppEdge extends Edge {
  data?: {
    edgeType?: AppEdgeType;
  };
}

export enum ExecutionTrigger {
  MANUAL = "MANUAL",
  SCHEDULED = "CRON",
}

export const ColorForHandle: Record<TaskTypesParams, string> = {
  STRING: "!bg-amber-400",
  BROWSER_INSTANCE: "!bg-sky-400",
  SELECT: "!bg-rose-400",
  CREDENTIAL: "!bg-green-400",
  EXTRACTION_FIELDS: "!bg-emerald-400",
  SESSION_PARAM: "!bg-orange-400",
  FILTER_CONDITIONS: "!bg-purple-400",
  CHART_CONFIG: "!bg-yellow-400",
};

export const TaskGroupColors = {
  // 1. Browser Actions - Blue
  [TaskType.NAVIGATE_TO_URL]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",
  [TaskType.FILL_INPUT]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",
  [TaskType.CLICK_ELEMENT]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",
  [TaskType.WAIT_FOR_ELEMENT]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",
  [TaskType.SCROLL_TO_ELEMENT]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",
  [TaskType.INFINITE_SCROLL]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",
  [TaskType.LAUNCH_BROWSER]:
    "bg-blue-100 dark:bg-blue-900 border-blue-200 dark:border-blue-700/50",

  // 2. Data Extraction - Green
  [TaskType.PAGE_TO_HTML]:
    "bg-lime-100 dark:bg-lime-900 border-lime-200 dark:border-lime-700/50",
  [TaskType.EXTRACT_TEXT_FROM_ELEMENT]:
    "bg-lime-100 dark:bg-lime-900 border-lime-200 dark:border-lime-700/50",
  [TaskType.EXTRACT_STRUCTURED_LIST]:
    "bg-lime-100 dark:bg-lime-900 border-lime-200 dark:border-lime-700/50",
  [TaskType.EXTRACT_STRUCTURED_OBJECT]:
    "bg-lime-100 dark:bg-lime-900 border-lime-200 dark:border-lime-700/50",
  [TaskType.EXTRACT_TABLE_DATA]:
    "bg-lime-100 dark:bg-lime-900 border-lime-200 dark:border-lime-700/50",
  [TaskType.EXTRACT_DATA_WITH_AI]:
    "bg-lime-100 dark:bg-lime-900 border-lime-200 dark:border-lime-700/50",

  // 3. Data Processing - Purple
  [TaskType.CONVERT_FIELDS_TO_NUMBER]:
    "bg-purple-100 dark:bg-purple-900 border-purple-200 dark:border-purple-700/50",
  [TaskType.FILTER_ARRAY]:
    "bg-purple-100 dark:bg-purple-900 border-purple-200 dark:border-purple-700/50",
  [TaskType.TRANSFORM_ARRAYS_TO_OBJECTS]:
    "bg-purple-100 dark:bg-purple-900 border-purple-200 dark:border-purple-700/50",
  [TaskType.READ_PROPERTY_FROM_JSON]:
    "bg-purple-100 dark:bg-purple-900 border-purple-200 dark:border-purple-700/50",
  [TaskType.ADD_PROPERTY_TO_JSON]:
    "bg-purple-100 dark:bg-purple-900 border-purple-200 dark:border-purple-700/50",
  [TaskType.LIMIT_RESULTS]:
    "bg-purple-100 dark:bg-purple-900 border-purple-200 dark:border-purple-700/50",

  // 4. Flow Control - Orange
  [TaskType.LOOP_START_ARRAY]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.LOOP_START_REPEAT]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.LOOP_START_UNTIL_CONDITION]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.LOOP_END]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.FLOW_CONTROL_ACTION]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.IF_CONDITION]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.STOP_WORKFLOW]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.RANDOM_DELAY]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.SESSION_COOKIES]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",
  [TaskType.BATCH_LOOP_OVER]:
    "bg-orange-100 dark:bg-orange-900 border-orange-200 dark:border-orange-700/50",

  // 5. Output & Delivery - Teal
  [TaskType.DELIVER_VIA_WEBHOOK]:
    "bg-teal-100 dark:bg-teal-900 border-teal-200 dark:border-teal-700/50",
  [TaskType.EXPORT_CSV]:
    "bg-teal-100 dark:bg-teal-900 border-teal-200 dark:border-teal-700/50",
  [TaskType.GENERATE_ANALYTICAL_REPORT]:
    "bg-teal-100 dark:bg-teal-900 border-teal-200 dark:border-teal-700/50",

  // 6. Data Analytics - Yellow
  [TaskType.SENTIMENT_ANALYZER]:
    "bg-yellow-100 dark:bg-yellow-900 border-yellow-200 dark:border-yellow-700/50",
  [TaskType.AI_SUMMARIZER]:
    "bg-yellow-100 dark:bg-yellow-900 border-yellow-200 dark:border-yellow-700/50",
  [TaskType.VISUALIZER]:
    "bg-yellow-100 dark:bg-yellow-900 border-yellow-200 dark:border-yellow-700/50",
};

export const getTaskColor = (taskType: TaskType): string => {
  return TaskGroupColors[taskType] || "bg-background border-muted";
};

const TaskGroupHoverColors = {
  // 1. Browser Actions - Blue
  [TaskType.NAVIGATE_TO_URL]: "hover:bg-blue-200 dark:hover:bg-blue-800",
  [TaskType.FILL_INPUT]: "hover:bg-blue-200 dark:hover:bg-blue-800",
  [TaskType.CLICK_ELEMENT]: "hover:bg-blue-200 dark:hover:bg-blue-800",
  [TaskType.WAIT_FOR_ELEMENT]: "hover:bg-blue-200 dark:hover:bg-blue-800",
  [TaskType.SCROLL_TO_ELEMENT]: "hover:bg-blue-200 dark:hover:bg-blue-800",
  [TaskType.INFINITE_SCROLL]: "hover:bg-blue-200 dark:hover:bg-blue-800",
  [TaskType.LAUNCH_BROWSER]: "hover:bg-blue-200 dark:hover:bg-blue-800",

  // 2. Data Extraction - Emerald
  [TaskType.PAGE_TO_HTML]: "hover:bg-lime-200 dark:hover:bg-lime-800",
  [TaskType.EXTRACT_TEXT_FROM_ELEMENT]:
    "hover:bg-lime-200 dark:hover:bg-lime-800",
  [TaskType.EXTRACT_STRUCTURED_LIST]:
    "hover:bg-lime-200 dark:hover:bg-lime-800",
  [TaskType.EXTRACT_STRUCTURED_OBJECT]:
    "hover:bg-lime-200 dark:hover:bg-lime-800",
  [TaskType.EXTRACT_TABLE_DATA]: "hover:bg-lime-200 dark:hover:bg-lime-800",
  [TaskType.EXTRACT_DATA_WITH_AI]: "hover:bg-lime-200 dark:hover:bg-lime-800",

  // 3. Data Processing - Purple
  [TaskType.CONVERT_FIELDS_TO_NUMBER]:
    "hover:bg-purple-200 dark:hover:bg-purple-800",
  [TaskType.FILTER_ARRAY]: "hover:bg-purple-200 dark:hover:bg-purple-800",
  [TaskType.TRANSFORM_ARRAYS_TO_OBJECTS]:
    "hover:bg-purple-200 dark:hover:bg-purple-800",
  [TaskType.READ_PROPERTY_FROM_JSON]:
    "hover:bg-purple-200 dark:hover:bg-purple-800",
  [TaskType.ADD_PROPERTY_TO_JSON]:
    "hover:bg-purple-200 dark:hover:bg-purple-800",
  [TaskType.LIMIT_RESULTS]: "hover:bg-purple-200 dark:hover:bg-purple-800",

  // 4. Flow Control - Orange
  [TaskType.LOOP_START_ARRAY]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.LOOP_START_REPEAT]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.LOOP_START_UNTIL_CONDITION]:
    "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.LOOP_END]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.FLOW_CONTROL_ACTION]:
    "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.IF_CONDITION]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.STOP_WORKFLOW]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.RANDOM_DELAY]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.SESSION_COOKIES]: "hover:bg-orange-200 dark:hover:bg-orange-800",
  [TaskType.BATCH_LOOP_OVER]: "hover:bg-orange-200 dark:hover:bg-orange-800",

  // 5. Output & Delivery - Teal
  [TaskType.DELIVER_VIA_WEBHOOK]: "hover:bg-teal-200 dark:hover:bg-teal-800",
  [TaskType.EXPORT_CSV]: "hover:bg-teal-200 dark:hover:bg-teal-800",
  [TaskType.GENERATE_ANALYTICAL_REPORT]:
    "hover:bg-teal-200 dark:hover:bg-teal-800",

  // 6. Data Analytics - Yellow
  [TaskType.SENTIMENT_ANALYZER]: "hover:bg-yellow-200 dark:hover:bg-yellow-800",
  [TaskType.AI_SUMMARIZER]: "hover:bg-yellow-200 dark:hover:bg-yellow-800",
  [TaskType.VISUALIZER]: "hover:bg-yellow-200 dark:hover:bg-yellow-800",
};

export const getButtonHoverColor = (taskType: TaskType): string => {
  return TaskGroupHoverColors[taskType] || "hover:bg-muted/50";
};

export const MINIMAP_NODE_COLORS = {
  light: {
    BROWSER: "#8ec5ff", // blue-300
    EXTRACTION: "#bbf451", // lime-300
    PROCESSING: "#dab2ff", // purple-300
    CONTROL: "#ffb86a", // orange-300
    OUTPUT: "#46ecd5", // teal-300
    DATA_ANALYTICS: "#ffdf20", // yellow-300
    DEFAULT: "#e5e7eb", // gray-200
  },
  dark: {
    BROWSER: "#2b7fff", // blue-500
    EXTRACTION: "#7ccf00", // lime-500
    PROCESSING: "#ad46ff", // purple-500
    CONTROL: "#ff6900", // orange-500
    OUTPUT: "#00bba7", // teal-500
    DATA_ANALYTICS: "#fe9a00", // yellow-500
    DEFAULT: "#4a5565", // gray-600
  },
} as const;

// Task group classification
export const TASK_GROUPS: Record<
  TaskType,
  keyof typeof MINIMAP_NODE_COLORS.light
> = {
  // Browser Actions
  [TaskType.NAVIGATE_TO_URL]: "BROWSER",
  [TaskType.FILL_INPUT]: "BROWSER",
  [TaskType.CLICK_ELEMENT]: "BROWSER",
  [TaskType.WAIT_FOR_ELEMENT]: "BROWSER",
  [TaskType.SCROLL_TO_ELEMENT]: "BROWSER",
  [TaskType.INFINITE_SCROLL]: "BROWSER",
  [TaskType.LAUNCH_BROWSER]: "BROWSER",

  // Data Extraction
  [TaskType.PAGE_TO_HTML]: "EXTRACTION",
  [TaskType.EXTRACT_TEXT_FROM_ELEMENT]: "EXTRACTION",
  [TaskType.EXTRACT_STRUCTURED_LIST]: "EXTRACTION",
  [TaskType.EXTRACT_STRUCTURED_OBJECT]: "EXTRACTION",
  [TaskType.EXTRACT_TABLE_DATA]: "EXTRACTION",
  [TaskType.EXTRACT_DATA_WITH_AI]: "EXTRACTION",

  // Data Processing
  [TaskType.CONVERT_FIELDS_TO_NUMBER]: "PROCESSING",
  [TaskType.FILTER_ARRAY]: "PROCESSING",
  [TaskType.TRANSFORM_ARRAYS_TO_OBJECTS]: "PROCESSING",
  [TaskType.READ_PROPERTY_FROM_JSON]: "PROCESSING",
  [TaskType.ADD_PROPERTY_TO_JSON]: "PROCESSING",
  [TaskType.LIMIT_RESULTS]: "PROCESSING",

  // Flow Control
  [TaskType.LOOP_START_ARRAY]: "CONTROL",
  [TaskType.LOOP_START_REPEAT]: "CONTROL",
  [TaskType.LOOP_START_UNTIL_CONDITION]: "CONTROL",
  [TaskType.LOOP_END]: "CONTROL",
  [TaskType.FLOW_CONTROL_ACTION]: "CONTROL",
  [TaskType.IF_CONDITION]: "CONTROL",
  [TaskType.STOP_WORKFLOW]: "CONTROL",
  [TaskType.RANDOM_DELAY]: "CONTROL",
  [TaskType.SESSION_COOKIES]: "CONTROL",
  [TaskType.BATCH_LOOP_OVER]: "CONTROL",

  // Output & Delivery
  [TaskType.DELIVER_VIA_WEBHOOK]: "OUTPUT",
  [TaskType.EXPORT_CSV]: "OUTPUT",
  [TaskType.GENERATE_ANALYTICAL_REPORT]: "OUTPUT",

  // AI / Data Intelligence
  [TaskType.SENTIMENT_ANALYZER]: "DATA_ANALYTICS",
  [TaskType.AI_SUMMARIZER]: "DATA_ANALYTICS",
  [TaskType.VISUALIZER]: "DATA_ANALYTICS",
} as const;

// Helper function - exported from types
export const getMinimapNodeColor = (
  node: any,
  isDarkMode: boolean = false,
): string => {
  const taskType = node.data?.type as TaskType;
  const group = TASK_GROUPS[taskType] || "DEFAULT";
  const colors = isDarkMode
    ? MINIMAP_NODE_COLORS.dark
    : MINIMAP_NODE_COLORS.light;
  return colors[group];
};

export interface TaskParam {
  name: string;
  type: TaskTypesParams;
  helperText?: string;
  required?: boolean;
  hideHandler?: boolean;
  hideInput?: boolean;
  [key: string]: any;
}

export interface ParamProps {
  input: TaskParam;
  value: string;
  updateNodeParamValue: (newValue: string) => void;
  disabled?: boolean;
}

export type WorkflowTask = {
  label: string;
  icon: React.FC<LucideProps>;
  type: TaskType;
  isEntryPoint?: boolean;
  inputs: readonly TaskParam[];
  outputs: readonly TaskParam[];
};

export interface AppNode extends Node {
  data: AppNodeData;
}

export interface AppNodeData {
  type: TaskType;
  inputs: Record<string, string>;
  [key: string]: any;
}

export type WorkflowDefinition = {
  nodes: AppNode[];
  edges: Edge[];
};

export type WorkflowExecutionPlanPhase = {
  phase: number;
  nodes: AppNode[];
  // Loop metadata
  loopInfo?: {
    loopStartNodeId: string;
    loopEndNodeId: string;
    isLoopBody: boolean;
  };
};

export type WorkflowExecutionPlan = WorkflowExecutionPlanPhase[];

export type AppNodeMissingInputs = {
  nodeId: string;
  inputs: string[];
};

export enum FlowToExecutionValidationError {
  "NO_ENTRY_POINT",
  "INVALID_INPUTS",
}

export type Environment = {
  browser?: Browser;
  page?: Page;
  phases: Record<
    string,
    {
      inputs: Record<string, string>;
      outputs: Record<string, string>;
    }
  >;
};

export type ExecutionEnvironment<T extends WorkflowTask> = {
  getInput(name: T["inputs"][number]["name"]): string;
  setOutput(name: T["outputs"][number]["name"], value: string): void;
  getBrowser(): Browser | undefined;
  setBrowser(browser: Browser): void;
  getPage(): Page | undefined;
  setPage(page: Page): void;
  getNodeData(): AppNodeData;

  log: LogCollector;
};

export const LogLevels = ["info", "success", "error"] as const;
export type LogLevel = (typeof LogLevels)[number];

export type Log = {
  timestamp: Date;
  level: LogLevel;
  message: string;
};

export type LogCollector = {
  getAll(): Log[];
} & {
  [K in Log["level"]]: LogFunction;
};

export type LogFunction = (message: string) => void;

export type PhaseLog = {
  id: string;
  logLevel: LogLevel;
  message: string;
  timestamp: string;
  executionPhaseId: string;
};

export type WorkFlowPhaseType = {
  number: number;
  id: string;
  name: string;
  userId: string;
  status:
    | "PENDING"
    | "RUNNING"
    | "COMPLETED"
    | "FAILED"
    | "CREATED"
    | "SKIPPED";
  startedAt: string | null;
  completedAt: string | null;
  workflowExecutionId: string;
  node: string;
  inputs: string | null;
  outputs: string | null;
  logs: {
    id: string;
    logLevel: string;
    message: string;
    timestamp: string;
    executionPhaseId: string;
  }[];
};
