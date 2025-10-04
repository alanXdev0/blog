import clsx from "clsx";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle = ({ className }: ThemeToggleProps) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = `Switch to ${isDark ? "light" : "dark"} theme`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={clsx(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white/80 text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100/80 dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-200 dark:hover:border-neutral-500 dark:hover:bg-neutral-800",
        className,
      )}
      aria-label={label}
      title={label}
    >
      <Sun
        aria-hidden
        className="h-5 w-5 transition-transform duration-300 dark:-rotate-90 dark:scale-0"
      />
      <Moon
        aria-hidden
        className="absolute h-5 w-5 rotate-90 scale-0 transition-transform duration-300 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 dark:rotate-0 dark:scale-100"
      />
    </button>
  );
};

