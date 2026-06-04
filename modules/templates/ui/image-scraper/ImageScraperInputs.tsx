import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  input: string;
  limit: number;
  max: number;
  onChange: (input: string, limit: number) => void;
}

const ImageScraperInputs = ({ input, limit, max, onChange }: Props) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-sm font-medium">Search Query or URL</Label>
        <Input
          value={input}
          onChange={(event) => onChange(event.target.value, limit)}
          placeholder="Type anything to search, or paste a URL"
        />
        <p className="text-xs text-muted-foreground">
          Auto-detects URL mode for values starting with http:// or https://
        </p>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Max Images</Label>
        <Input
          type="number"
          min={1}
          max={max}
          value={limit}
          onChange={(event) => onChange(input, Number(event.target.value))}
        />
      </div>
    </div>
  );
};

export default ImageScraperInputs;
