import { LaunchBrowserExecutor } from "./Browser_Actions/LaunchBrowserExecutor";
import { NavigateToUrlExecutor } from "./Browser_Actions/NavigateToUrlExecutor";
import { FillInputExecutor } from "./Browser_Actions/FillInputExecutor";
import { ClickElementExecutor } from "./Browser_Actions/ClickElementExecutor";
import { WaitForElementExecutor } from "./Browser_Actions/WaitForElementExecutor";
import { ScrollToElementExecutor } from "./Browser_Actions/ScrollToElementExecutor";
import { InfiniteScrollExecutor } from "./Browser_Actions/InfiniteScrollExecutor";

import { PageToHtmlExecutor } from "./Data_Extraction/PageToHtmlExecutor";
import { ExtractTextFromElementExecutor } from "./Data_Extraction/ExtractTextFromElementExecutor";
import { ExtractStructuredListExecutor } from "./Data_Extraction/ExtractStructuredListExecutor";
import { ExtractStructuredObjectExecutor } from "./Data_Extraction/ExtractStructuredObjectExecutor";
import { ExtractDataWithAIExecutor } from "./Data_Extraction/ExtractDataWithAIExecutor";
import { ExtractTableDataExecutor } from "./Data_Extraction/ExtractTableDataExecutor";

import { ConvertFieldsToNumberExecutor } from "./Data_Processing/ConvertFieldsToNumberExecutor";
import { FilterArrayExecutor } from "./Data_Processing/FilterArrayExecutor";
import { LimitResultsExecutor } from "./Data_Processing/LimitResultsExecutor";
import { TransformArraysToObjectsExecutor } from "./Data_Processing/TransformArraysToObjectsExecutor";
import { ReadPropertyFromJSONExecutor } from "./Data_Processing/ReadPropertyFromJSONExecutor";
import { AddPropertyToJSONExecutor } from "./Data_Processing/AddPropertyToJSONExecutor";

import { LoopStartArrayExecutor } from "./Flow_Control/LoopStartArrayExecutor";
import { LoopStartRepeatExecutor } from "./Flow_Control/LoopStartRepeatExecutor";
import { LoopStartUntilConditionExecutor } from "./Flow_Control/LoopStartUntilConditionExecutor";
import { LoopEndExecutor } from "./Flow_Control/LoopEndExecutor";
import { FlowControlActionExecutor } from "./Flow_Control/FlowControlActionExecutor";
import { IfConditionExecutor } from "./Flow_Control/IfConditionExecutor";
import { StopWorkflowExecutor } from "./Flow_Control/StopWorkflowExecutor";
import { SentimentAnalyzerExecutor } from "./Data_Analytics/SentimentAnalyzerExecutor";
import { AISummarizerExecutor } from "./Data_Analytics/AISummarizerExecutor";
import { VisualizerExecutor } from "./Data_Analytics/VisualizerExecutor";
import { RandomDelayExecutor } from "./Flow_Control/RandomDelayExecutor";
import { SessionExecutor } from "./Flow_Control/SessionExecutor";
import { BatchLoopOverExecutor } from "./Flow_Control/BatchLoopOverExecutor";

import { DeliverViaWebhookExecutor } from "./Output_Delivery/DeliverViaWebhookExecutor";
import { ExportCSVExecutor } from "./Output_Delivery/ExportCSVExecutor";
import { GenerateAnalyticalReportExecutor } from "./Output_Delivery/GenerateAnalyticalReportExecutor";

import { TaskType } from "../types";

type ExecutorFunction = (environment: any) => Promise<boolean>;
type RegistryType = {
  [K in TaskType]: ExecutorFunction;
};

export const ExecutorRegistry: RegistryType = {
  LAUNCH_BROWSER: LaunchBrowserExecutor,
  SESSION_COOKIES: SessionExecutor,
  PAGE_TO_HTML: PageToHtmlExecutor,
  EXTRACT_TEXT_FROM_ELEMENT: ExtractTextFromElementExecutor,
  EXTRACT_STRUCTURED_LIST: ExtractStructuredListExecutor,
  EXTRACT_STRUCTURED_OBJECT: ExtractStructuredObjectExecutor,
  FILL_INPUT: FillInputExecutor,
  CLICK_ELEMENT: ClickElementExecutor,
  WAIT_FOR_ELEMENT: WaitForElementExecutor,
  DELIVER_VIA_WEBHOOK: DeliverViaWebhookExecutor,
  EXTRACT_DATA_WITH_AI: ExtractDataWithAIExecutor,
  READ_PROPERTY_FROM_JSON: ReadPropertyFromJSONExecutor,
  ADD_PROPERTY_TO_JSON: AddPropertyToJSONExecutor,
  TRANSFORM_ARRAYS_TO_OBJECTS: TransformArraysToObjectsExecutor,
  NAVIGATE_TO_URL: NavigateToUrlExecutor,
  SCROLL_TO_ELEMENT: ScrollToElementExecutor,
  FILTER_ARRAY: FilterArrayExecutor,
  LIMIT_RESULTS: LimitResultsExecutor,
  INFINITE_SCROLL: InfiniteScrollExecutor,
  RANDOM_DELAY: RandomDelayExecutor,
  EXPORT_CSV: ExportCSVExecutor,
  EXTRACT_TABLE_DATA: ExtractTableDataExecutor,
  CONVERT_FIELDS_TO_NUMBER: ConvertFieldsToNumberExecutor,
  LOOP_START_ARRAY: LoopStartArrayExecutor,
  LOOP_START_REPEAT: LoopStartRepeatExecutor,
  LOOP_START_UNTIL_CONDITION: LoopStartUntilConditionExecutor,
  LOOP_END: LoopEndExecutor,
  FLOW_CONTROL_ACTION: FlowControlActionExecutor,
  IF_CONDITION: IfConditionExecutor,
  STOP_WORKFLOW: StopWorkflowExecutor,
  SENTIMENT_ANALYZER: SentimentAnalyzerExecutor,
  AI_SUMMARIZER: AISummarizerExecutor,
  VISUALIZER: VisualizerExecutor,
  BATCH_LOOP_OVER: BatchLoopOverExecutor,
  GENERATE_ANALYTICAL_REPORT: GenerateAnalyticalReportExecutor,
};
