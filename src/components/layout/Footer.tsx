"use client";

import { SITE_CONFIG } from "@/lib/constants";
import { openCommandPalette } from "@/components/ui/CommandPalette";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-border bg-card/50 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <p className="font-mono text-xs text-muted-foreground">
          &copy; {currentYear} {SITE_CONFIG.name} · {SITE_CONFIG.location}
        </p>

        <button
          type="button"
          onClick={() => openCommandPalette("shell")}
          className="font-mono text-xs text-muted-foreground transition-colors hover:text-accent"
        >
          Interactive Shell
        </button>

        <a
          href="#top"
          className="rounded-full border border-border bg-card px-3.5 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
