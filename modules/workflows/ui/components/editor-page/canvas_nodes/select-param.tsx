"use client";
import { Label } from "@/components/ui/label";
import { ParamProps } from "@/modules/workflows/types";
import React, { useId } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type OptionType = {
  label: string;
  value: string;
};

const SelectParam = ({ input, updateNodeParamValue, value }: ParamProps) => {
  const id = useId();
  return (
    <div className="flex flex-col w-full p-1 space-y-1">
      <Label htmlFor={id}>
        {input.name}
        {input.required && <span className="text-red-500">*</span>}
      </Label>
      <Select
        onValueChange={(value) => updateNodeParamValue(value)}
        value={value}
      >
        <SelectTrigger className="w-full bg-background text-foreground">
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Options</SelectLabel>
            {input.options.map((option: OptionType) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export default SelectParam;
