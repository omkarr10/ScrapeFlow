"use client";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ParamProps } from "@/modules/workflows/types";
import React, { useId, useState, useEffect, useRef, useCallback } from "react";
import { Trash2, Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FilterCondition {
  property: string;
  operator: string;
  value: string;
}

interface FilterConditionsConfig {
  logicOperator: "AND" | "OR";
  conditions: FilterCondition[];
}

const OPERATORS = [
  { value: "contains", label: "Contains" },
  { value: "not_contains", label: "Not Contains" },
  { value: "equals", label: "Equals" },
  { value: "not_equals", label: "Not Equals" },
  { value: "greater_than", label: "Greater Than" },
  { value: "less_than", label: "Less Than" },
  { value: "greater_than_or_equal", label: "Greater Than or Equal" },
  { value: "less_than_or_equal", label: "Less Than or Equal" },
  { value: "starts_with", label: "Starts With" },
  { value: "ends_with", label: "Ends With" },
  { value: "matches_regex", label: "Matches Regex" },
  { value: "is_empty", label: "Is Empty" },
  { value: "is_not_empty", label: "Is Not Empty" },
];

const FilterConditionsParam = ({
  input,
  updateNodeParamValue,
  value,
  disabled,
}: ParamProps) => {
  const id = useId();
  const isInitialMount = useRef(true);

  // Parse the value or use default
  const [config, setConfig] = useState<FilterConditionsConfig>(() => {
    if (value) {
      try {
        const parsed = JSON.parse(value);
        return parsed;
      } catch {
        return {
          logicOperator: "AND" as const,
          conditions: [{ property: "", operator: "contains", value: "" }],
        };
      }
    }
    return {
      logicOperator: "AND" as const,
      conditions: [{ property: "", operator: "contains", value: "" }],
    };
  });

  const updateNodeParamValueRef = useRef(updateNodeParamValue);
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

  const addCondition = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      conditions: [
        ...prev.conditions,
        { property: "", operator: "contains", value: "" },
      ],
    }));
  }, []);

  const updateCondition = useCallback(
    (index: number, updates: Partial<FilterCondition>) => {
      setConfig((prev) => {
        const newConditions = [...prev.conditions];
        newConditions[index] = { ...newConditions[index], ...updates };
        return { ...prev, conditions: newConditions };
      });
    },
    [],
  );

  const removeCondition = useCallback((index: number) => {
    setConfig((prev) => ({
      ...prev,
      conditions: prev.conditions.filter((_, i) => i !== index),
    }));
  }, []);

  const updateLogicOperator = useCallback((newOperator: "AND" | "OR") => {
    setConfig((prev) => ({ ...prev, logicOperator: newOperator }));
  }, []);

  return (
    <div className="flex flex-col w-full p-1 space-y-2">
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-col w-full p-1 space-y-2">
          <Label htmlFor={id}>
            {input.name}
            {input.required && <span className="text-red-500 ml-1">*</span>}
          </Label>

          {input.helperText && (
            <p className="text-xs text-muted-foreground">{input.helperText}</p>
          )}
        </div>

        <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
          <Label className="text-xs font-medium">Match:</Label>
          <Select
            value={config.logicOperator}
            onValueChange={(value) =>
              updateLogicOperator(value as "AND" | "OR")
            }
            disabled={disabled}
          >
            <SelectTrigger className="flex-1 min-w-0 bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="AND">ALL</SelectItem>
                <SelectItem value="OR">ANY</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Conditions */}
      {config.conditions.map((condition, index) => (
        <div
          key={index}
          className="flex gap-2 items-start rounded-lg bg-muted/30 pb-4"
        >
          <div className="flex-1 space-y-2 min-w-0">
            {/* Row 1: Property Name */}
            <Input
              type="text"
              placeholder="Property name (e.g., name, price)"
              value={condition.property}
              onChange={(e) =>
                updateCondition(index, { property: e.target.value })
              }
              disabled={disabled}
              className="bg-background flex-1 min-w-0"
            />

            {/* Row 2: Operator Selection */}
            <div className="flex gap-2 items-center">
              <Select
                value={condition.operator}
                onValueChange={(value) =>
                  updateCondition(index, { operator: value })
                }
                disabled={disabled}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Operator</SelectLabel>
                    {OPERATORS.map((op) => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              {/* Value Input - Only show for operators that need it */}
              {condition.operator !== "is_empty" &&
                condition.operator !== "is_not_empty" && (
                  <Input
                    type="text"
                    placeholder="Compare value"
                    value={condition.value}
                    onChange={(e) =>
                      updateCondition(index, { value: e.target.value })
                    }
                    disabled={disabled}
                    className="flex-1 min-w-0 bg-background"
                  />
                )}
            </div>
          </div>

          {/* Delete Button - Always visible */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeCondition(index)}
            disabled={disabled}
            className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0 mt-1"
          >
            <Trash2 size={18} />
          </Button>
        </div>
      ))}

      {/* Add Condition Button */}
      <Button
        variant="outline"
        onClick={addCondition}
        disabled={disabled}
        className="w-full border-dashed"
      >
        <Plus size={18} className="mr-2" />
        Add Condition
      </Button>

      {/* Empty State */}
      {config.conditions.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-4">
          Click "Add Condition" to start filtering
        </p>
      )}
    </div>
  );
};

export default FilterConditionsParam;
