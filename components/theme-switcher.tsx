"use client";

import * as React from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const themes = [
  { value: "system", icon: Monitor },
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
] as const;

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1">
        {themes.map(({ value }) => (
          <div key={value} className="size-8 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1">
      {themes.map(({ value, icon: Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex size-8 items-center justify-center rounded-lg transition-all",
            theme === value
              ? "bg-muted text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          aria-label={`Switch to ${value} theme`}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
