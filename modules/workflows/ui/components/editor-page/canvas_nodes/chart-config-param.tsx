"use client";
import React, { useEffect, useRef, useState, useId } from "react";
import { ParamProps } from "@/modules/workflows/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ChartConfig {
  chartType: string;
  chartName: string;
  xField: string;
  yField: string;
}

const chartTypes = [
  { label: "Bar Chart", value: "bar" },
  { label: "Line Chart", value: "line" },
  { label: "Pie Chart", value: "pie" },
  { label: "Doughnut Chart", value: "doughnut" },
  { label: "Scatter Plot", value: "scatter" },
  { label: "Area Chart", value: "area" },
  { label: "Radar Chart", value: "radar" },
  { label: "Polar Area Chart", value: "polarArea" },
];

const ChartConfigParam = ({
  input,
  updateNodeParamValue,
  value,
  disabled,
}: ParamProps) => {
  const id = useId();
  const isInitialMount = useRef(true);
  const updateNodeParamValueRef = useRef(updateNodeParamValue);

  const [config, setConfig] = useState<ChartConfig>(() => {
    if (value) {
      try {
        return JSON.parse(value);
      } catch {
        return {
          chartType: "bar",
          chartName: "",
          xField: "",
          yField: "",
        };
      }
    }
    return {
      chartType: "bar",
      chartName: "",
      xField: "",
      yField: "",
    };
  });

  useEffect(() => {
    updateNodeParamValueRef.current = updateNodeParamValue;
  }, [updateNodeParamValue]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    updateNodeParamValueRef.current(JSON.stringify(config));
  }, [config]);

  return (
    <div className="flex flex-col w-full p-1 space-y-2">
      {/* Top Label (Same as Filter Param) */}
      <div className="flex flex-col w-full p-1 space-y-2">
        <Label htmlFor={id}>
          {input.name}
          {input.required && <span className="text-red-500 ml-1">*</span>}
        </Label>

        {input.helperText && (
          <p className="text-xs text-muted-foreground">{input.helperText}</p>
        )}
      </div>

      {/* Config Block (Same visual language as filter condition block) */}
      <div className="flex flex-col gap-2 rounded-lg bg-muted/30">
        <div className="flex-1 flex flex-row gap-2 min-w-0">
          {/* Chart Type */}
          <Select
            value={config.chartType}
            onValueChange={(val) =>
              setConfig((prev) => ({ ...prev, chartType: val }))
            }
            disabled={disabled}
          >
            <SelectTrigger className="w-full bg-background">
              <SelectValue placeholder="Select Chart Type" />
            </SelectTrigger>
            <SelectContent>
              {chartTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Chart Title */}
          <Input
            placeholder="Chart title (e.g., Sales Report)"
            value={config.chartName}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                chartName: e.target.value,
              }))
            }
            disabled={disabled}
            className="bg-background w-full"
          />
        </div>

        <div className="flex-1 flex flex-row gap-2 min-w-0">
          {/* X Field */}
          <Input
            placeholder="X-Axis field (Auto-detect if empty)"
            value={config.xField}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                xField: e.target.value,
              }))
            }
            disabled={disabled}
            className="bg-background w-full"
          />

          {/* Y Field */}
          <Input
            placeholder="Y-Axis field (Auto-detect if empty)"
            value={config.yField}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                yField: e.target.value,
              }))
            }
            disabled={disabled}
            className="bg-background w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default ChartConfigParam;
