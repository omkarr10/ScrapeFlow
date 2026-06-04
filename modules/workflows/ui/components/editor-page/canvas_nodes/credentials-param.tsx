"use client";
import { Label } from "@/components/ui/label";
import { ParamProps } from "@/modules/workflows/types";
import React, { useId } from "react";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const CredentialsParam = ({
  input,
  updateNodeParamValue,
  value,
}: ParamProps) => {
  const id = useId();
  const trpc = useTRPC();
  const { data: credentials, isLoading } = useQuery(
    trpc.credentials.getAll.queryOptions(),
  );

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
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <SelectValue placeholder="Select a credential" />
          )}
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Credentials</SelectLabel>
            {credentials?.length === 0 && (
              <div className="text-sm text-muted-foreground px-2 py-1.5">
                No credentials found
              </div>
            )}
            {credentials?.map((credential) => (
              <SelectItem key={credential.id} value={credential.id}>
                {credential.name} ({credential.type})
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export default CredentialsParam;
