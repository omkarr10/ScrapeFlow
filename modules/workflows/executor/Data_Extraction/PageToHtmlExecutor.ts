import { PageToHtmlTask } from "../../tasks/Data_Extraction/PageToHtml";
import { ExecutionEnvironment } from "../../types";

export const PageToHtmlExecutor = async (
  environment: ExecutionEnvironment<typeof PageToHtmlTask>,
) => {
  try {
    const html = await environment.getPage()!.content();
    environment.setOutput("Html", html);

    return true;
  } catch (error) {
    environment.log.error(
      `Error converting page to HTML: ${(error as Error).message}`,
    );

    return false;
  }
};
