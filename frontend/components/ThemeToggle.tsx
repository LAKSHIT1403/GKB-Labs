"use client";

import { useApp } from "@/lib/app-context";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useApp();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      className="flex items-center justify-between w-full px-3 py-2 rounded-xs border border-hairline-dark text-caption text-on-primary-mute hover:text-on-primary hover:border-on-primary transition-colors"
    >
      <span className="flex items-center gap-2">
        <span aria-hidden>{isLight ? "☀" : "☾"}</span>
        {isLight ? "Light" : "Dark"}
      </span>
      <span
        className={`relative w-8 h-4.5 rounded-full transition-colors ${isLight ? "bg-accent" : "bg-hairline-dark"}`}
        style={{ height: 18 }}
        aria-hidden
      >
        <span
          className="absolute top-0.5 w-3.5 h-3.5 rounded-full transition-transform"
          style={{ left: 2, background: "#ffffff", transform: isLight ? "translateX(14px)" : "translateX(0)" }}
        />
      </span>
    </button>
  );
}
