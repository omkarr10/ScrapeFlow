import { ClickElement } from "../../tasks/Browser_Actions/ClickElement";
import { ExecutionEnvironment } from "../../types";

export const ClickElementExecutor = async (
  environment: ExecutionEnvironment<typeof ClickElement>,
) => {
  try {
    const selector = environment.getInput("Selector");
    if (!selector) {
      environment.log.error("Selector input is missing");
      return false;
    }

    await environment.getPage()!.click(selector);

    return true;
  } catch (error) {
    environment.log.error(
      `Error clicking element: ${(error as Error).message}`,
    );

    return false;
  }
};
