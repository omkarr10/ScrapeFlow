import { ExecutionEnvironment } from "../../types";
import { LimitResults } from "../../tasks/Data_Processing/LimitResults";

export const LimitResultsExecutor = async (
  environment: ExecutionEnvironment<typeof LimitResults>,
) => {
  try {
    const dataInput = environment.getInput("data");
    const limitInput = environment.getInput("limit");

    if (!dataInput || !limitInput) {
      environment.log.error("Missing required inputs: data and limit");
      return false;
    }

    let data: unknown;
    try {
      data = JSON.parse(dataInput);
    } catch {
      environment.log.error("Invalid data input: expected a JSON array");
      return false;
    }

    if (!Array.isArray(data)) {
      environment.log.error("Invalid data input: expected a JSON array");
      return false;
    }

    const parsedLimit = Number(limitInput);
    if (!Number.isFinite(parsedLimit) || parsedLimit < 0) {
      environment.log.error(
        "Invalid limit input: expected a non-negative number",
      );
      return false;
    }

    const safeLimit = Math.floor(parsedLimit);
    const finalData =
      safeLimit >= data.length ? data : data.slice(0, safeLimit);

    environment.setOutput("finalData", JSON.stringify(finalData, null, 2));

    environment.log.success(
      `Limit Results: returned ${finalData.length} items`,
    );

    return true;
  } catch (error) {
    environment.log.error(
      `Error in Limit Results: ${(error as Error).message}`,
    );
    return false;
  }
};
