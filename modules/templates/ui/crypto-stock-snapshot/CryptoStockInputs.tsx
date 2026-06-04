import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CheckedState } from "@radix-ui/react-checkbox";

interface OptionItem {
  label: string;
  value: string;
}

interface Props {
  coins: string[];
  stocks: string[];
  coinOptions: readonly OptionItem[];
  stockOptions: readonly OptionItem[];
  onChange: (coins: string[], stocks: string[]) => void;
}

const ChipToggleGroup = ({
  title,
  selected,
  options,
  onChange,
}: {
  title: string;
  selected: string[];
  options: readonly OptionItem[];
  onChange: (next: string[]) => void;
}) => {
  const allSelected = selected.length === options.length && options.length > 0;
  const indeterminate = selected.length > 0 && !allSelected;

  const handleToggleAll = (checked: CheckedState) => {
    onChange(checked === true ? options.map((option) => option.value) : []);
  };

  const handleToggleOne = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
      return;
    }

    onChange([...selected, value]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <h3 className="text-sm font-medium">{title}</h3>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox
              checked={
                allSelected ? true : indeterminate ? "indeterminate" : false
              }
              onCheckedChange={handleToggleAll}
            />
            Select All
          </label>
        </div>
        <Badge variant="outline" className="text-xs shrink-0">
          {selected.length} selected
        </Badge>
      </div>

      <div className="rounded-lg border bg-background/80">
        <div className="max-h-35 overflow-y-auto overflow-x-hidden p-3 no-scrollbar">
          <div className="flex flex-wrap gap-2">
            {options.map((option) => {
              const isSelected = selected.includes(option.value);

              return (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  className={cn(
                    "rounded-full px-3 h-8 text-xs",
                    isSelected && "shadow-none",
                  )}
                  onClick={() => handleToggleOne(option.value)}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const CryptoStockInputs = ({
  coins,
  stocks,
  coinOptions,
  stockOptions,
  onChange,
}: Props) => {
  return (
    <div className="space-y-5">
      <ChipToggleGroup
        title="Coins"
        selected={coins}
        options={coinOptions}
        onChange={(nextCoins) => onChange(nextCoins, stocks)}
      />

      <ChipToggleGroup
        title="Stocks (NSE)"
        selected={stocks}
        options={stockOptions}
        onChange={(nextStocks) => onChange(coins, nextStocks)}
      />
    </div>
  );
};

export default CryptoStockInputs;
