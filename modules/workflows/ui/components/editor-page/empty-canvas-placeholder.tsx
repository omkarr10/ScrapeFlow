"use client";

import React from "react";

const EmptyCanvasPlaceholder = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
      <div className="flex flex-col items-center gap-6 select-none">
        {/* Hand-drawn doodle SVG */}
        <svg
          width="200"
          height="160"
          viewBox="0 0 200 160"
          fill="none"
          className="opacity-50"
        >
          {/* Doodle node 1 */}
          <rect
            x="10"
            y="20"
            width="70"
            height="40"
            rx="8"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 3"
            className="text-foreground"
          />
          <circle
            cx="45"
            cy="40"
            r="6"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-foreground"
          />

          {/* Doodle node 2 */}
          <rect
            x="120"
            y="60"
            width="70"
            height="40"
            rx="8"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 3"
            className="text-foreground"
          />
          <circle
            cx="155"
            cy="80"
            r="6"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-foreground"
          />

          {/* Doodle node 3 */}
          <rect
            x="50"
            y="110"
            width="70"
            height="40"
            rx="8"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 3"
            className="text-foreground"
          />
          <circle
            cx="85"
            cy="130"
            r="6"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-foreground"
          />

          {/* Connecting lines (hand-drawn style) */}
          <path
            d="M 80 40 Q 100 35 120 65"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            className="text-foreground"
            fill="none"
          />
          <path
            d="M 120 95 Q 105 110 120 120"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            className="text-foreground"
            fill="none"
          />

          {/* Arrow tip */}
          <path
            d="M 117 61 L 120 65 L 116 65"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-foreground"
            fill="none"
          />

          {/* Cursor doodle */}
          <path
            d="M 160 15 L 160 35 L 168 29 L 175 40"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-foreground"
          />
        </svg>

        <div className="flex flex-col items-center gap-2">
          <p
            className="text-lg font-medium text-foreground/50 tracking-wide"
            style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}
          >
            Drag nodes from the sidebar to get started
          </p>
          <p className="text-sm text-foreground/50">
            Build your workflow by connecting nodes together
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmptyCanvasPlaceholder;
