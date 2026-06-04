import { AddPropertyToJSON } from "../../tasks/Data_Processing/AddPropertyToJSON";
import { ExecutionEnvironment } from "../../types";

export const AddPropertyToJSONExecutor = async (
  environment: ExecutionEnvironment<typeof AddPropertyToJSON>,
) => {
  try {
    const jsonString = environment.getInput("JSON");
    const propertyName = environment.getInput("Property name");
    const propertyValue = environment.getInput("Property value");

    if (!propertyValue) {
      environment.log.error("Property value is required");
      return false;
    }

    // Parse or initialize JSON object
    let json: Record<string, any> = {};

    if (jsonString && jsonString.trim() !== "") {
      try {
        json = JSON.parse(jsonString);
      } catch {
        environment.log.error("Invalid JSON input");
        return false;
      }
    }

    // Try to parse property value as JSON
    let parsedValue: any = propertyValue;
    let isJsonObject = false;

    try {
      parsedValue = JSON.parse(propertyValue);
      isJsonObject =
        typeof parsedValue === "object" &&
        parsedValue !== null &&
        !Array.isArray(parsedValue);
    } catch {
      parsedValue = propertyValue;
    }

    // Merge object if no property name and value is JSON object
    if (isJsonObject && (!propertyName || !propertyName.trim())) {
      json = { ...json, ...parsedValue };
    }
    // Add property if property name exists
    else if (propertyName && propertyName.trim()) {
      json[propertyName] = parsedValue;
    }
    // Otherwise error
    else {
      environment.log.error(
        "Property name is required when value is not a JSON object",
      );
      return false;
    }

    const updatedJsonString = JSON.stringify(json, null, 2);
    environment.setOutput("Updated JSON", updatedJsonString);

    return true;
  } catch (error: any) {
    environment.log.error(`Error adding property to JSON: ${error.message}`);
    return false;
  }
};
