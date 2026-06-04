import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2Icon, PlayIcon } from "lucide-react";
import { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  badge: string;
  isLoading: boolean;
  isRunDisabled?: boolean;
  onRun: () => void;
  children: ReactNode;
}

const TemplateInputCard = ({
  title,
  description,
  badge,
  isLoading,
  isRunDisabled,
  onRun,
  children,
}: Props) => {
  return (
    <Card className="h-full min-h-0 gap-2 flex flex-col overflow-hidden">
      <CardHeader className="pb-3 shrink-0">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className="text-base sm:text-lg">{title}</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                {description}
              </p>
            </div>
            <Badge variant="secondary" className="w-fit capitalize">
              {badge}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 min-h-0 overflow-y-auto space-y-5">
        {children}
      </CardContent>

      <CardFooter className="shrink-0 pt-3">
        <Button
          onClick={onRun}
          disabled={isLoading || Boolean(isRunDisabled)}
          className="w-full"
        >
          {isLoading ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <PlayIcon className="size-4" />
          )}
          Run
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TemplateInputCard;
