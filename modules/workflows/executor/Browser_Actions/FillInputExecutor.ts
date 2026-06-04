import { FillInput } from "../../tasks/Browser_Actions/FillInput";
import { ExecutionEnvironment } from "../../types";

export const FillInputExecutor = async (
  environment: ExecutionEnvironment<typeof FillInput>,
) => {
  try {
    const selector = environment.getInput("Selector");
    if (!selector) {
      environment.log.error("Selector input is missing");
      return false;
    }

    const value = environment.getInput("Value");
    if (!value) {
      environment.log.error("Value input is missing");
      return false;
    }

    await environment.getPage()!.type(selector, value);

    return true;
  } catch (error) {
    environment.log.error(
      `Error converting page to HTML: ${(error as Error).message}`,
    );

    return false;
  }
};
