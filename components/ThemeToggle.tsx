"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-black/5 text-black dark:border-white/10 dark:bg-white/10 dark:text-white transition-all duration-200">
        <span className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="group flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-black/5 text-black dark:border-white/10 dark:bg-white/10 dark:text-white transition-all duration-200 hover:bg-black/10 dark:hover:bg-white/20"
      aria-label="Toggle theme"
    >
      {resolvedTheme === "dark" ? (
        <Sun className="h-4 w-4 transition-transform group-hover:scale-110" />
      ) : (
        <Moon className="h-4 w-4 transition-transform group-hover:scale-110" />
      )}
    </button>
  );
}
