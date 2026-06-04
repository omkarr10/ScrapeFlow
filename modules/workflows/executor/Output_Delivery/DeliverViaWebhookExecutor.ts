import { ExecutionEnvironment } from "../../types";
import { DeliverViaWebhook } from "../../tasks/Output_Delivery/DeliverViaWebhook";

export const DeliverViaWebhookExecutor = async (
  environment: ExecutionEnvironment<typeof DeliverViaWebhook>,
) => {
  try {
    const targetURL = environment.getInput("Target URL");
    if (!targetURL) {
      environment.log.error("Target URL input is missing");
      return false;
    }

    const body = environment.getInput("Body");
    if (!body) {
      environment.log.error("Body input is missing");
      return false;
    }

    const response = await fetch(targetURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: body }),
    });
    if (!response.ok) {
      environment.log.error(
        `Failed to deliver via webhook. Status: ${response.status}`,
      );
      return false;
    }

    environment.setOutput("Response", JSON.stringify(response.status));
    environment.log.success(`Delivered via webhook successfully`);

    return true;
  } catch (error) {
    environment.log.error(
      `Error delivering via webhook: ${(error as Error).message}`,
    );

    return false;
  }
};
