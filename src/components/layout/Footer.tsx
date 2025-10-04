import { Container } from "./Container";

const footerLinks = [
  { label: "GitHub", href: "https://github.com/alanxdev0" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/alanxdev" },
  { label: "X", href: "https://x.com/alanxdev_" },
];

export const Footer = () => (
  <footer className="mt-20 border-t border-neutral-100 bg-neutral-50 transition-colors dark:border-neutral-800 dark:bg-neutral-950">
    <Container className="flex flex-col items-center justify-between gap-6 py-12 md:flex-row">
      <div className="space-y-3 text-center md:text-left">
        <div className="flex justify-center md:justify-start">
          <img src="/Logo-Light.svg" alt="alananaya.dev" className="h-10 w-auto dark:hidden" />
          <img src="/Logo-Dark.svg" alt="alananaya.dev" className="hidden h-10 w-auto dark:block" />
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {"\u00A9"} {new Date().getFullYear()} Alan Anaya. Building great software.
        </p>
      </div>
      <nav className="flex gap-6 text-sm text-neutral-500 dark:text-neutral-400">
        {footerLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-neutral-900 dark:hover:text-white"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </Container>
  </footer>
);
