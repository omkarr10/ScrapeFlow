import { ExecutionEnvironment } from "../../types";
import * as cheerio from "cheerio";
import { ExtractTextFromElement } from "../../tasks/Data_Extraction/ExtractTextFromElement";

export const ExtractTextFromElementExecutor = async (
  environment: ExecutionEnvironment<typeof ExtractTextFromElement>,
) => {
  try {
    const selector = environment.getInput("Selector");
    if (!selector) {
      environment.log.error("Selector input is missing");
      return false;
    }

    const html = environment.getInput("Html");
    if (!html) {
      environment.log.error("Html input is missing");
      return false;
    }

    const $ = cheerio.load(html);
    const element = $(selector);

    if (!element) {
      environment.log.error("Element not found for the given selector");
      return false;
    }

    const extractedText = $.text(element);
    if (!extractedText) {
      environment.log.error("No text found in the selected element");
      return false;
    }

    environment.setOutput("Extracted text", extractedText);

    return true;
  } catch (error) {
    environment.log.error(`Error extracting text: ${(error as Error).message}`);

    return false;
  }
};
