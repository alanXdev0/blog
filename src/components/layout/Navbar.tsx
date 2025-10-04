import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import clsx from "clsx";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/constants/navigation";
import { Container } from "./Container";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const primaryLinkClasses = (isActive: boolean) =>
  clsx(
    "text-sm font-medium transition-colors",
    isActive
      ? "text-accent dark:text-accent-soft"
      : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white",
  );

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-neutral-100 bg-white/80 backdrop-blur-xl transition-colors dark:border-neutral-800 dark:bg-neutral-950/80">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center" aria-label="Ir al inicio">
          <img src="/Logo-Light.svg" alt="alananaya.dev" className="h-10 w-auto dark:hidden" />
          <img src="/Logo-Dark.svg" alt="alananaya.dev" className="hidden h-10 w-auto dark:block" />
        </Link>

        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) =>
              item.external ? (
                <a
                  key={item.to}
                  href={item.to}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => primaryLinkClasses(isActive)}>
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <ThemeToggle className="hidden md:inline-flex" />

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white/80 p-2 transition-colors hover:border-neutral-300 hover:bg-neutral-100/80 dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-200 dark:hover:border-neutral-500 dark:hover:bg-neutral-800"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </Container>

      {mobileOpen ? (
        <div className="border-t border-neutral-100 bg-white transition-colors dark:border-neutral-800 dark:bg-neutral-950 md:hidden">
          <Container className="flex flex-col gap-3 py-4">
            {NAV_ITEMS.map((item) =>
              item.external ? (
                <a
                  key={item.to}
                  href={item.to}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    clsx(
                      "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-900 dark:text-white"
                        : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </Container>
        </div>
      ) : null}
    </header>
  );
};
