import { ClickElement } from "./Browser_Actions/ClickElement";
import { FillInput } from "./Browser_Actions/FillInput";
import { InfiniteScroll } from "./Browser_Actions/InfiniteScroll";
import { LaunchBrowserTask } from "./Browser_Actions/LaunchBrowser";
import { NavigateToUrl } from "./Browser_Actions/NavigateToUrl";
import { ScrollToElement } from "./Browser_Actions/ScrollToElement";
import { WaitForElement } from "./Browser_Actions/WaitForElement";
import { ExtractDataWithAI } from "./Data_Extraction/ExtractDataWithAI";
import { ExtractStructuredListTask } from "./Data_Extraction/ExtractStructuredListTask";
import { ExtractStructuredObjectTask } from "./Data_Extraction/ExtractStructuredObjectTask";
import { ExtractTableData } from "./Data_Extraction/ExtractTableData";
import { ExtractTextFromElement } from "./Data_Extraction/ExtractTextFromElement";
import { PageToHtmlTask } from "./Data_Extraction/PageToHtml";
import { AddPropertyToJSON } from "./Data_Processing/AddPropertyToJSON";
import { ConvertFieldsToNumber } from "./Data_Processing/ConvertFieldsToNumberTask";
import { FilterArray } from "./Data_Processing/FilterArray";
import { LimitResults } from "./Data_Processing/LimitResults";
import { ReadPropertyFromJSON } from "./Data_Processing/ReadPropertyFromJSON";
import { TransformArraysToObjects } from "./Data_Processing/TransformArraysToObjects";
import { LoopEnd } from "./Flow_Control/LoopEnd";
import { LoopStartArray } from "./Flow_Control/LoopStartArray";
import { LoopStartRepeat } from "./Flow_Control/LoopStartRepeat";
import { LoopStartUntilCondition } from "./Flow_Control/LoopStartUntilCondition";
import { FlowControlAction } from "./Flow_Control/FlowControlAction";
import { IfCondition } from "./Flow_Control/IfCondition";
import { StopWorkflow } from "./Flow_Control/StopWorkflow";
import { SentimentAnalyzer } from "./Data_Analytics/SentimentAnalyzer";
import { AISummarizer } from "./Data_Analytics/AISummarizer";
import { Visualizer } from "./Data_Analytics/Visualizer";
import { RandomDelay } from "./Flow_Control/RandomDelay";
import { SessionTask } from "./Flow_Control/Session";
import { BatchLoopOverTask } from "./Flow_Control/BatchLoopOver";
import { DeliverViaWebhook } from "./Output_Delivery/DeliverViaWebhook";
import { ExportCSV } from "./Output_Delivery/ExportCSV";
import { GenerateAnalyticalReport } from "./Output_Delivery/GenerateAnalyticalReport";

export const TaskRegistry = {
  LAUNCH_BROWSER: LaunchBrowserTask,
  SESSION_COOKIES: SessionTask,
  PAGE_TO_HTML: PageToHtmlTask,
  EXTRACT_TEXT_FROM_ELEMENT: ExtractTextFromElement,
  EXTRACT_STRUCTURED_LIST: ExtractStructuredListTask,
  EXTRACT_STRUCTURED_OBJECT: ExtractStructuredObjectTask,
  FILL_INPUT: FillInput,
  CLICK_ELEMENT: ClickElement,
  WAIT_FOR_ELEMENT: WaitForElement,
  DELIVER_VIA_WEBHOOK: DeliverViaWebhook,
  EXTRACT_DATA_WITH_AI: ExtractDataWithAI,
  READ_PROPERTY_FROM_JSON: ReadPropertyFromJSON,
  ADD_PROPERTY_TO_JSON: AddPropertyToJSON,
  TRANSFORM_ARRAYS_TO_OBJECTS: TransformArraysToObjects,
  NAVIGATE_TO_URL: NavigateToUrl,
  SCROLL_TO_ELEMENT: ScrollToElement,
  FILTER_ARRAY: FilterArray,
  LIMIT_RESULTS: LimitResults,
  INFINITE_SCROLL: InfiniteScroll,
  RANDOM_DELAY: RandomDelay,
  EXPORT_CSV: ExportCSV,
  EXTRACT_TABLE_DATA: ExtractTableData,
  CONVERT_FIELDS_TO_NUMBER: ConvertFieldsToNumber,
  LOOP_START_ARRAY: LoopStartArray,
  LOOP_START_REPEAT: LoopStartRepeat,
  LOOP_START_UNTIL_CONDITION: LoopStartUntilCondition,
  LOOP_END: LoopEnd,
  FLOW_CONTROL_ACTION: FlowControlAction,
  IF_CONDITION: IfCondition,
  STOP_WORKFLOW: StopWorkflow,
  SENTIMENT_ANALYZER: SentimentAnalyzer,
  AI_SUMMARIZER: AISummarizer,
  VISUALIZER: Visualizer,
  BATCH_LOOP_OVER: BatchLoopOverTask,
  GENERATE_ANALYTICAL_REPORT: GenerateAnalyticalReport,
};
