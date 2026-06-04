import { ReactNode } from "react";

interface Props {
  inputCard: ReactNode;
  resultsCard: ReactNode;
}

const TemplateRunnerLayout = ({ inputCard, resultsCard }: Props) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full min-h-0">
      <div className="lg:col-span-4 h-full min-h-0">{inputCard}</div>
      <div className="lg:col-span-8 h-full min-h-0">{resultsCard}</div>
    </div>
  );
};

export default TemplateRunnerLayout;
