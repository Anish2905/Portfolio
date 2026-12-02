"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SITE_CONFIG } from "@/lib/constants";
import { KineticHeading, MagneticButton } from "@/components/ui/KineticPrimitives";

const ArrowRightIcon = () => (
  <svg
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

const CHANNELS = [
  {
    label: "Direct Email",
    value: SITE_CONFIG.email,
    href: `mailto:${SITE_CONFIG.email}`,
    external: false,
  },
  {
    label: "GitHub",
    value: "github.com/Anish2905",
    href: SITE_CONFIG.github,
    external: true,
  },
  {
    label: "LinkedIn",
    value: "in/anishsharma-tech",
    href: SITE_CONFIG.linkedin,
    external: true,
  },
  {
    label: "Resume Document",
    value: "Open Google Doc",
    href: SITE_CONFIG.resume,
    external: true,
  },
] as const;

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(SITE_CONFIG.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        >
          <div className="arch-canvas specular-surface relative p-7 sm:p-11">
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-3 font-mono text-xs text-muted-foreground/40">+</span>
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-3 font-mono text-xs text-muted-foreground/40">+</span>

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="section-label">{"05 // Connect"}</span>

                <KineticHeading className="mt-2 font-heading text-4xl font-normal tracking-[-0.02em] text-foreground md:text-5xl">
                  Let&apos;s Build Something <em>Reliable.</em>
                </KineticHeading>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Full-Stack Software Engineer shipping production Hospital EMR workflows and full-stack web systems — open to engineering conversations and impactful product teams.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <MagneticButton>
                    <a href={`mailto:${SITE_CONFIG.email}`} className="btn-machined min-h-[44px]">
                      <span>Say Hello</span>
                      <span className="btn-machined-orb">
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
                            d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"
                          />
                        </svg>
                      </span>
                    </a>
                  </MagneticButton>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-live="polite"
                    className="btn-outline min-h-[44px]"
                  >
                    <span>{copied ? "Email Copied!" : "Copy Email"}</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-border border-t border-border lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8">
                {CHANNELS.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    className="group flex min-h-[44px] items-center justify-between gap-3 py-4 transition-colors first:pt-2 last:pb-2"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {ch.label}
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                        {ch.value}
                      </span>
                    </div>
                    <span className="text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-accent">
                      <ArrowRightIcon />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
