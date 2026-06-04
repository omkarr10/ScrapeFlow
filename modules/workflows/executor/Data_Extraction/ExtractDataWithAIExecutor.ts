import { ExtractDataWithAI } from "../../tasks/Data_Extraction/ExtractDataWithAI";
import { ExecutionEnvironment } from "../../types";
import { extractWithAI, AIError } from "@/lib/ai";
import * as cheerio from "cheerio";

export const ExtractDataWithAIExecutor = async (
  environment: ExecutionEnvironment<typeof ExtractDataWithAI>,
) => {
  try {
    const credentialId = environment.getInput("Credentials");
    const prompt = environment.getInput("Prompt");
    let content = environment.getInput("Content");
    const parentSelector = environment.getInput("Parent Container Selector");

    if (!credentialId || !prompt || !content) {
      environment.log.error("Missing required inputs");
      return false;
    }

    if (parentSelector) {
      try {
        const $ = cheerio.load(content);

        const firstContainer = $(parentSelector).first();

        if (firstContainer.length > 0) {
          content = $.html(firstContainer);

          environment.log.success(
            `Trimmed HTML using selector: ${parentSelector}`,
          );
        } else {
          environment.log.error(`Parent container not found. Using full HTML.`);
        }
      } catch (e) {
        environment.log.error(`Failed to trim HTML. Using full content.`);
      }
    }

    const result = await extractWithAI(credentialId, content, prompt);

    environment.log.success(`Text extracted successfully`);
    environment.setOutput("Extracted data", result.content);

    return true;
  } catch (error) {
    if (error instanceof AIError) {
      environment.log.error(`AI error (${error.provider}): ${error.message}`);
    } else {
      environment.log.error(
        `Error extracting text: ${(error as Error).message}`,
      );
    }

    return false;
  }
};
