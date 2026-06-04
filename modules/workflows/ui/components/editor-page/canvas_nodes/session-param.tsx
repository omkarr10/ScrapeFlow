"use client";

import { ParamProps } from "@/modules/workflows/types";
import React from "react";

const SessionParam = ({ input }: ParamProps) => {
  return <p className="text-xs">{input.name}</p>;
};

export default SessionParam;
