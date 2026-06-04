import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NewsScraperInputValues } from "../../types";

interface Props {
  values: NewsScraperInputValues;
  onChange: (values: NewsScraperInputValues) => void;
}

const NewsScraperInputs = ({ values, onChange }: Props) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-sm font-medium">Keyword / Topic</Label>
        <Input
          value={values.keyword}
          onChange={(event) =>
            onChange({
              ...values,
              keyword: event.target.value,
            })
          }
          placeholder="e.g. IPL, Budget 2026, AI - leave blank for latest news"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Category</Label>
          <Select
            value={values.category}
            onValueChange={(category: NewsScraperInputValues["category"]) =>
              onChange({ ...values, category })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Topics</SelectItem>
              <SelectItem value="INDIA">India</SelectItem>
              <SelectItem value="WORLD">World</SelectItem>
              <SelectItem value="BUSINESS">Business</SelectItem>
              <SelectItem value="SPORTS">Sports</SelectItem>
              <SelectItem value="TECH">Technology</SelectItem>
              <SelectItem value="ENTERTAINMENT">Entertainment</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Ignored when a keyword is entered
          </p>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Max Results</Label>
          <Select
            value={values.maxResults}
            onValueChange={(maxResults: NewsScraperInputValues["maxResults"]) =>
              onChange({ ...values, maxResults })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="15">15</SelectItem>
              <SelectItem value="20">20</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default NewsScraperInputs;
