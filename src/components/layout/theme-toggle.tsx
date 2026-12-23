"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "白天", icon: Sun },
  { value: "dark", label: "黑夜", icon: Moon },
  { value: "system", label: "系统", icon: Monitor },
] as const;

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className={cn("h-8", compact ? "w-8" : "w-full")} />;
  }

  if (compact) {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={next === "dark" ? "切换到黑夜模式" : "切换到白天模式"}
        onClick={() => setTheme(next)}
      >
        {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </Button>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1 rounded-md bg-muted p-1">
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            className={cn(
              "inline-flex items-center justify-center gap-1 rounded-sm px-2 py-1.5 text-xs transition-colors duration-200",
              active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
