import { ClickElement } from "../../tasks/Browser_Actions/ClickElement";
import { ExecutionEnvironment } from "../../types";

export const ScrollToElementExecutor = async (
  environment: ExecutionEnvironment<typeof ClickElement>,
) => {
  try {
    const selector = environment.getInput("Selector");
    if (!selector) {
      environment.log.error("Selector input is missing");
      return false;
    }

    await environment.getPage()!.evaluate((selector) => {
      const element = document.querySelector(selector);
      if (!element) {
        throw new Error("Element not found for selector: " + selector);
      }
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }, selector);

    return true;
  } catch (error) {
    environment.log.error(
      `Error scrolling element: ${(error as Error).message}`,
    );

    return false;
  }
};
