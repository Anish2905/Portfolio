"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SITE_CONFIG, SOCIAL_LINKS } from "@/lib/constants";
import { openCommandPalette } from "@/components/ui/CommandPalette";

const icons: Record<string, React.ReactNode> = {
  github: (
    <svg className="h-4 w-4 text-current" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  ),
  linkedin: (
    <svg className="h-4 w-4 text-current" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  instagram: (
    <svg className="h-4 w-4 text-current" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  email: (
    <svg className="h-4 w-4 text-current" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" />
    </svg>
  ),
};

const ICON_LOOKUP = new Map<string, React.ReactNode>(Object.entries(icons));

export default function Hero() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(SITE_CONFIG.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="top" className="relative flex min-h-[100dvh] items-center overflow-hidden pt-28 pb-20">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.32, 0.72, 0, 1] }}
            className="min-w-0 lg:col-span-7"
          >
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className="status-dot">
                Software Developer @ HLTHTek Optimus
              </span>
            </div>

            <h1 className="font-heading text-6xl font-normal leading-[0.94] tracking-[-0.02em] text-foreground sm:text-7xl md:text-[5.5rem]">
              Anish <em>Sharma</em>
              <span className="text-accent">.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Full-Stack Software Engineer building production clinical platforms, operational analytics, and patient companion workflows at HLTHTek Optimus.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn-machined min-h-[44px]">
                <span>Explore Work</span>
                <span className="btn-machined-orb">
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 17 17 7M7 7h10v10"
                    />
                  </svg>
                </span>
              </a>

              <a href="#contact" className="btn-outline min-h-[44px]">
                <span>Get in Touch</span>
              </a>

              <button
                type="button"
                onClick={() => openCommandPalette("shell")}
                className="btn-outline hidden min-h-[44px] font-mono text-xs! sm:inline-flex"
              >
                <span>Open Shell</span>
                <span className="text-accent">Cmd+K</span>
              </button>
            </div>
          </motion.div>

          {/* Right Translucent S5 Spotlight Glass Panel */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="glass-surface specular-surface p-6 sm:p-7">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-accent">{"DOSSIER // EMR + SYSTEMS"}</span>
                <span className="text-muted-foreground">{SITE_CONFIG.location}</span>
              </div>

              {/* Editorial Hero Lockup */}
              <div className="mt-4 border-y border-border py-4">
                <p className="font-heading text-3xl font-normal leading-tight text-foreground sm:text-4xl">
                  Full-stack <em className="pr-1 text-accent">systems</em> &amp;{" "}
                  <span className="whitespace-nowrap">AI-native</span> workflows.
                </p>
              </div>

              <dl className="mt-1 divide-y divide-border text-sm">
                <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <dt className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    AI Tooling
                  </dt>
                  <dd className="font-medium text-foreground sm:text-right">
                    Claude Code · Antigravity · MCP
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <dt className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Core Stack
                  </dt>
                  <dd className="font-medium text-foreground sm:text-right">
                    React · Django · PostgreSQL · Flutter
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <dt className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Recognition
                  </dt>
                  <dd className="font-medium text-accent sm:text-right">
                    Health-a-thon &apos;26 Top 150
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <dt className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Education
                  </dt>
                  <dd className="font-medium text-foreground sm:text-right">
                    B.Tech AIML &apos;26 (7.59 DGPA)
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <div className="flex flex-wrap gap-2">
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.name}
                      href={link.url}
                      target={link.icon === "email" ? undefined : "_blank"}
                      rel={link.icon === "email" ? undefined : "noopener noreferrer"}
                      className="social-icon"
                      aria-label={link.name}
                    >
                      {ICON_LOOKUP.get(link.icon)}
                    </a>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                  className="min-h-[44px] rounded-full border border-border bg-card/60 px-4 py-2 font-mono text-xs text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
                >
                  {copied ? "Email Copied!" : "Copy Email"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
