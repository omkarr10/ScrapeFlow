import { ReadPropertyFromJSON } from "../../tasks/Data_Processing/ReadPropertyFromJSON";
import { ExecutionEnvironment } from "../../types";

export const ReadPropertyFromJSONExecutor = async (
  environment: ExecutionEnvironment<typeof ReadPropertyFromJSON>,
) => {
  try {
    const jsonString = environment.getInput("JSON");
    if (!jsonString) {
      environment.log.error("JSON input is missing");
      return false;
    }

    const propertyName = environment.getInput("Property name");
    if (!propertyName) {
      environment.log.error("Property name input is missing");
      return false;
    }
    const json = JSON.parse(jsonString);
    const propertyValue = json[propertyName];
    if (!propertyValue) {
      environment.log.error(`Property "${propertyName}" not found in JSON`);
      return false;
    }
    environment.setOutput("Property value", propertyValue);

    return true;
  } catch (error) {
    environment.log.error(
      `Error reading property from JSON: ${(error as Error).message}`,
    );

    return false;
  }
};
