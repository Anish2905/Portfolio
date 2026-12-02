"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/constants";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { openCommandPalette } from "@/components/ui/CommandPalette";
import { usePrefersReducedMotion } from "@/lib/useSiteEnvironment";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.querySelector(link.href)).filter(
      (el): el is Element => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const topId = visible[0].target.id;
          if (topId) setActiveHref(`#${topId}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <motion.span
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent/85"
      />
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-background/85 via-background/45 to-transparent px-4 pt-4 pb-3">
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto relative mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-full px-4 py-2 transition-all duration-300 ${
            scrolled ? "glass-island" : "glass-island opacity-95"
          }`}
        >
          {/* Brand */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 pl-1 font-sans text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
          >
            <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent))]" />
            <span>{SITE_CONFIG.name}</span>
          </a>

          {/* Desktop Links */}
          <div className="hidden items-center gap-5 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  className={`nav-link inline-flex items-center gap-1.5 ${
                    isActive ? "font-semibold! text-accent!" : ""
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navActiveDot"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="h-1.5 w-1.5 rounded-full bg-accent"
                    />
                  )}
                  <span>{link.label}</span>
                </a>
              );
            })}
          </div>

          {/* Desktop Controls */}
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => openCommandPalette("commands")}
              className="flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
              aria-label="Open command palette"
            >
              <span>Shell</span>
              <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-foreground">
                Cmd+K
              </kbd>
            </button>

            <ThemeToggle />

            <a
              href={SITE_CONFIG.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-4! py-1.5! text-xs!"
            >
              <span>Resume</span>
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 17 17 7M7 7h10v10"
                />
              </svg>
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => openCommandPalette("shell")}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
              aria-label="Open command palette"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m7 9 4 3-4 3m5 0h5M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
                />
              </svg>
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileOpen}
            >
              <span
                className={`absolute h-0.5 w-4 bg-current transition-transform duration-300 ${
                  mobileOpen ? "rotate-45" : "-translate-y-1.5"
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 bg-current transition-opacity duration-200 ${
                  mobileOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 bg-current transition-transform duration-300 ${
                  mobileOpen ? "-rotate-45" : "translate-y-1.5"
                }`}
              />
            </button>
          </div>
        </nav>

        {/* Mobile Drawer + Backdrop Scrim */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                key="mobile-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.05 : 0.16 }}
                aria-hidden="true"
                onClick={() => setMobileOpen(false)}
                className="pointer-events-auto fixed inset-0 -z-10 bg-black/65 backdrop-blur-sm md:hidden"
              />
              <motion.div
                key="mobile-drawer"
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -12, scale: 0.96 }
                }
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -8, scale: 0.97 }
                }
                transition={{ duration: reducedMotion ? 0.05 : 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="pointer-events-auto mx-auto mt-3 max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl md:hidden"
              >
                <div className="flex flex-col gap-2.5">
                  {NAV_LINKS.map((link, idx) => (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: reducedMotion ? 0 : idx * 0.035,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className={`flex min-h-[44px] items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium ${
                        activeHref === link.href
                          ? "border-accent/60 bg-accent/10 text-accent"
                          : "border-border bg-muted/45 text-foreground"
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="font-mono text-xs text-accent">{link.num}</span>
                    </motion.a>
                  ))}
                  <a
                    href={SITE_CONFIG.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary mt-1 min-h-[44px] w-full justify-center"
                  >
                    Open Resume
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
