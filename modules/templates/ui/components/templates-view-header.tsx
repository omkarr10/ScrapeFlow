import { Card, CardContent } from "@/components/ui/card";
import { LayoutTemplateIcon } from "lucide-react";

const TemplatesViewHeader = () => {
  return (
    <>
      <div className="flex flex-col">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h1 className="text-lg sm:text-xl font-bold">Templates</h1>
            <p className="text-xs text-muted-foreground">
              Run ready-to-use scrapers instantly
            </p>
          </div>
        </div>
      </div>

    </>
  );
};

export default TemplatesViewHeader;
