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

interface ExtractionField {
  key: string;
  selector: string;
  type: "text" | "attribute";
  attribute?: string;
}

interface ExtractionFieldsConfig {
  baseUrl?: string;
  fields: ExtractionField[];
}

const COMMON_ATTRIBUTES = [
  { value: "src", label: "src (images, videos)", needsBaseUrl: true },
  { value: "href", label: "href (links)", needsBaseUrl: true },
  { value: "alt", label: "alt (image alt text)", needsBaseUrl: false },
  { value: "title", label: "title", needsBaseUrl: false },
  { value: "data-id", label: "data-id", needsBaseUrl: false },
  { value: "class", label: "class", needsBaseUrl: false },
  { value: "id", label: "id", needsBaseUrl: false },
  { value: "value", label: "value (inputs)", needsBaseUrl: false },
  { value: "placeholder", label: "placeholder", needsBaseUrl: false },
];

const ExtractionFieldsParam = ({
  input,
  updateNodeParamValue,
  value,
  disabled,
}: ParamProps) => {
  const id = useId();
  const isInitialMount = useRef(true);

  // Parse the value or use default
  const [config, setConfig] = useState<ExtractionFieldsConfig>(() => {
    if (value) {
      try {
        const parsed = JSON.parse(value);
        // Handle both old format (array) and new format (object with baseUrl)
        if (Array.isArray(parsed)) {
          return { fields: parsed, baseUrl: "" };
        }
        return parsed;
      } catch {
        return { fields: input.defaultValue || [], baseUrl: "" };
      }
    }
    return { fields: input.defaultValue || [], baseUrl: "" };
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

  // Check if any field needs base URL
  const needsBaseUrl = config.fields.some(
    (field) =>
      field.type === "attribute" &&
      (field.attribute === "href" || field.attribute === "src")
  );

  const addField = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      fields: [...prev.fields, { key: "", selector: "", type: "text" as const }],
    }));
  }, []);

  const updateField = useCallback(
    (index: number, updates: Partial<ExtractionField>) => {
      setConfig((prev) => {
        const newFields = [...prev.fields];
        newFields[index] = { ...newFields[index], ...updates };

        if (updates.type === "text") {
          delete newFields[index].attribute;
        }

        return { ...prev, fields: newFields };
      });
    },
    []
  );

  const removeField = useCallback((index: number) => {
    setConfig((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }));
  }, []);

  const updateBaseUrl = useCallback((newBaseUrl: string) => {
    setConfig((prev) => ({ ...prev, baseUrl: newBaseUrl }));
  }, []);

  return (
    <div className="flex flex-col w-full p-1 space-y-2">
      <Label htmlFor={id}>
        {input.name}
        {input.required && <span className="text-red-500 ml-1">*</span>}
      </Label>

      {input.helperText && (
        <p className="text-xs text-muted-foreground">{input.helperText}</p>
      )}

      <div className="space-y-3">
        {/* Base URL Input - Only shown when needed */}
        {needsBaseUrl && (
          <div className="p-3 border rounded-lg bg-blue-50/50 dark:bg-blue-950/20">
            <Label className="text-xs font-medium mb-2 block">
              Base URL
              <span className="text-muted-foreground ml-1">(for href/src)</span>
            </Label>
            <Input
              type="text"
              placeholder="https://example.com"
              value={config.baseUrl || ""}
              onChange={(e) => updateBaseUrl(e.target.value)}
              disabled={disabled}
              className="bg-background"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Relative URLs will be resolved using this base URL
            </p>
          </div>
        )}

        {/* Fields */}
        {config.fields.map((field, index) => (
          <div
            key={index}
            className="flex gap-2 items-start rounded-lg bg-muted/30 pb-4"
          >
            <div className="flex-1 space-y-2 min-w-0">
              {/* Row 1: Field Name and Selector */}
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Field name"
                  value={field.key}
                  onChange={(e) => updateField(index, { key: e.target.value })}
                  disabled={disabled}
                  className="bg-background flex-1 min-w-0"
                />
                <Input
                  type="text"
                  placeholder="CSS selector"
                  value={field.selector}
                  onChange={(e) =>
                    updateField(index, { selector: e.target.value })
                  }
                  disabled={disabled}
                  className="bg-background flex-1 min-w-0"
                />
              </div>

              {/* Row 2: Type Selection */}
              <div className="flex gap-2 items-center">
                <Select
                  value={field.type}
                  onValueChange={(value) =>
                    updateField(index, {
                      type: value as "text" | "attribute",
                    })
                  }
                  disabled={disabled}
                >
                  <SelectTrigger className="w-[160px] bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Extraction Type</SelectLabel>
                      <SelectItem value="text">Extract Text</SelectItem>
                      <SelectItem value="attribute">
                        Extract Attribute
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>

                {/* Attribute Selection */}
                {field.type === "attribute" && (
                  <Select
                    value={field.attribute || "src"}
                    onValueChange={(value) =>
                      updateField(index, { attribute: value })
                    }
                    disabled={disabled}
                  >
                    <SelectTrigger className="flex-1 min-w-0 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Attribute</SelectLabel>
                        {COMMON_ATTRIBUTES.map((attr) => (
                          <SelectItem key={attr.value} value={attr.value}>
                            {attr.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            {/* Remove Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeField(index)}
              disabled={disabled}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
            >
              <Trash2 size={18} />
            </Button>
          </div>
        ))}

        {/* Add Field Button */}
        <Button
          variant="outline"
          onClick={addField}
          disabled={disabled}
          className="w-full border-dashed"
        >
          <Plus size={18} className="mr-2" />
          Add Field
        </Button>

        {/* Empty State */}
        {config.fields.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">
            Click &quot;Add Field&quot; to start defining extraction fields
          </p>
        )}
      </div>
    </div>
  );
};

export default ExtractionFieldsParam;