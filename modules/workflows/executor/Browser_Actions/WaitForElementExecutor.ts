import { WaitForElement } from "../../tasks/Browser_Actions/WaitForElement";
import { ExecutionEnvironment } from "../../types";

export const WaitForElementExecutor = async (
  environment: ExecutionEnvironment<typeof WaitForElement>,
) => {
  try {
    const selector = environment.getInput("Selector");
    if (!selector) {
      environment.log.error("Selector input is missing");
      return false;
    }

    const visible = environment.getInput("Visibility");
    if (!visible) {
      environment.log.error("Visible input is missing");
      return false;
    }

    await environment.getPage()!.waitForSelector(selector, {
      visible: visible === "visible",
      hidden: visible === "hidden",
    });

    return true;
  } catch (error) {
    environment.log.error(
      `Error clicking element: ${(error as Error).message}`,
    );

    return false;
  }
};
