import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2Icon } from "lucide-react";
import { ReactNode } from "react";

interface Props {
  isLoading: boolean;
  loadingText: string;
  hasResults: boolean;
  actionButton?: ReactNode;
  emptyState: ReactNode;
  children: ReactNode;
}

const TemplateResultsCard = ({
  isLoading,
  loadingText,
  hasResults,
  actionButton,
  emptyState,
  children,
}: Props) => {
  return (
    <Card className="h-full min-h-0 gap-2 flex flex-col overflow-hidden">
      <CardHeader className="pb-2 shrink-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base sm:text-lg">Results</CardTitle>
          {hasResults ? actionButton : null}
        </div>
      </CardHeader>

      <CardContent className="flex-1 min-h-0 overflow-hidden">
        {isLoading ? (
          <div className="h-full min-h-[320px] rounded-lg border bg-background flex flex-col items-center justify-center gap-3 text-center px-6">
            <Loader2Icon className="size-6 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground">{loadingText}</p>
          </div>
        ) : hasResults ? (
          <div className="h-full min-h-0 overflow-y-auto no-scrollbar">
            {children}
          </div>
        ) : (
          emptyState
        )}
      </CardContent>
    </Card>
  );
};

export default TemplateResultsCard;
