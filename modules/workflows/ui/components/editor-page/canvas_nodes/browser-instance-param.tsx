"use client";

import { ParamProps } from "@/modules/workflows/types";
import React from "react";

const BrowserInstanceParam = ({ input }: ParamProps) => {
  return <p className="text-xs">{input.name}</p>;
};

export default BrowserInstanceParam;
