import { ExecutionEnvironment } from "../../types";
import { NavigateToUrl } from "../../tasks/Browser_Actions/NavigateToUrl";

export const NavigateToUrlExecutor = async (
  environment: ExecutionEnvironment<typeof NavigateToUrl>,
) => {
  try {
    const websiteUrl = environment.getInput("Website Url");
    if (!websiteUrl) {
      environment.log.error("Website Url input is missing");
      return false;
    }

    await environment.getPage()?.goto(websiteUrl, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    return true;
  } catch (error) {
    environment.log.error(
      `Error launching browser: ${(error as Error).message}`,
    );

    return false;
  }
};
