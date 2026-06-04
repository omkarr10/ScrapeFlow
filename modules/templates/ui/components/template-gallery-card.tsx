import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowRightIcon,
  BarChart3Icon,
  ImageIcon,
  PackageIcon,
  NewspaperIcon,
} from "lucide-react";
import Link from "next/link";
import { TemplateGetOne } from "../../types";

interface Props {
  template: TemplateGetOne;
}

const TemplateGalleryCard = ({ template }: Props) => {
  const iconKey =
    "icon" in template && typeof template.icon === "string"
      ? template.icon
      : null;

  const Icon =
    iconKey === "bar-chart-3"
      ? BarChart3Icon
      : iconKey === "image"
        ? ImageIcon
        : iconKey === "newspaper"
          ? NewspaperIcon
          : PackageIcon;
  return (
    <Card className="h-full min-w-0 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs w-fit capitalize">
                {template.category}
              </Badge>
              {"badge" in template && template.badge ? (
                <Badge variant="outline" className="text-xs w-fit">
                  {template.badge}
                </Badge>
              ) : null}
            </div>
            <CardTitle className="text-base sm:text-lg leading-snug pt-2 pb-1">
              {template.title}
            </CardTitle>
          </div>
          <div className="rounded-lg bg-primary/10 p-2 shrink-0 text-sm">
            <Icon className="size-4 text-primary" />
          </div>
        </div>
        <CardDescription className="text-xs sm:text-sm line-clamp-2">
          {template.description}
        </CardDescription>
      </CardHeader>

      <CardFooter className="pt-4 mt-auto">
        <Button asChild className="w-full gap-2 group" size="sm">
          <Link href={`/templates/${template.id}`}>
            Open Template
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TemplateGalleryCard;
