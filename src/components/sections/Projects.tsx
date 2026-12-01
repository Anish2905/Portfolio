"use client";

import { useState, useEffect, useRef, KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DoubleBezel from "@/components/ui/DoubleBezel";
import {
  HTLIFE_CASE_STUDY,
  PROJECTS_DATA,
  ProjectCategory,
} from "@/lib/constants";

const GithubIcon = () => (
  <svg className="h-4 w-4 text-current" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const ExternalIcon = () => (
  <svg className="h-4 w-4 text-current" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
  </svg>
);

const ArrowRightIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

const FILTER_TABS: readonly { key: ProjectCategory; label: string }[] = [
  { key: "all", label: "All Builds" },
  { key: "healthcare-ai", label: "AI & Healthcare" },
  { key: "web-systems", label: "Web & Apps" },
];

const SOCHI_DECKS = [
  { name: "Truth or Dare", line: "Social dares & honest prompts built for gatherings." },
  { name: "Never Have I Ever", line: "Instant group rounds right in any mobile browser." },
  { name: "Most Likely To", line: "Zero login friction — works offline as an installable PWA." },
] as const;

function SochiDeckPreview() {
  const [deckIndex, setDeckIndex] = useState(0);
  const activeDeck = SOCHI_DECKS.at(deckIndex) ?? SOCHI_DECKS[0];

  return (
    <div className="mt-5 border-t border-border pt-4">
      <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>{`Playable Deck // ${deckIndex + 1} of 3`}</span>
        <button
          type="button"
          onClick={() => setDeckIndex((prev) => (prev + 1) % SOCHI_DECKS.length)}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-accent transition-transform hover:underline active:scale-95"
        >
          <span>Shuffle Deck</span>
          <ArrowRightIcon />
        </button>
      </div>
      <div className="relative pt-1">
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-0 bottom-2 translate-y-1 rotate-1 rounded-xl border border-border/70 bg-muted/40"
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDeck.name}
            initial={{ opacity: 0, y: 8, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -8, rotate: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative rounded-xl border border-border bg-muted/35 px-4 py-3"
          >
            <p className="text-sm font-semibold text-foreground">{activeDeck.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{activeDeck.line}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function HtlifeArchitecturePreview({ onOpenCaseStudy }: { onOpenCaseStudy: () => void }) {
  return (
    <div className="mt-5 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-foreground">
            HTMATE EMR
          </span>
          <ArrowRightIcon className="h-3 w-3 text-accent" />
          <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-foreground">
            JSONB Regimen
          </span>
          <ArrowRightIcon className="h-3 w-3 text-accent" />
          <span className="rounded-md border border-accent/35 bg-accent/10 px-2 py-0.5 text-accent">
            Flutter Loop
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenCaseStudy}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs font-semibold text-accent transition-transform hover:underline active:scale-95"
        >
          <span>Case Study</span>
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<ProjectCategory>("all");
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!caseStudyOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCaseStudyOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [caseStudyOpen]);

  const handleModalKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !modalRef.current) return;
    const focusables = Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const visibleProjects =
    filter === "all"
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category === filter);

  return (
    <section id="projects" className="relative py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <span className="section-label">{"04 // Selected Builds"}</span>
            <h2 className="font-heading text-4xl font-normal tracking-[-0.02em] text-foreground md:text-5xl">
              Featured <em>Projects.</em>
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Clinical platforms, zero-install web apps, hybrid AI search, and full-stack systems.
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={filter === tab.key}
                onClick={() => setFilter(tab.key)}
                className={`relative min-h-[38px] rounded-full px-4 py-1.5 font-mono text-xs transition-colors ${
                  filter === tab.key
                    ? "font-semibold text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {filter === tab.key && (
                  <motion.span
                    layoutId="projectFilterPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {visibleProjects.map((project, index) => {
            const isHeroPair = filter === "all" && index < 2;
            const spanClass =
              filter === "all"
                ? "lg:col-span-3"
                : index === visibleProjects.length - 1 && visibleProjects.length % 2 === 1
                ? "md:col-span-2 lg:col-span-2"
                : "lg:col-span-2";

            const cardContent = (
              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    {project.badge ? (
                      <span className="rounded-full border border-accent/40 bg-accent/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                        {project.badge}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground">
                        {String(project.id).padStart(2, "0")}
                      </span>
                    )}

                    <span className="font-mono text-xs text-muted-foreground">
                      {project.date}
                    </span>
                  </div>

                  {isHeroPair ? (
                    <h3 className="font-heading text-2xl font-normal tracking-[-0.015em] text-foreground sm:text-3xl">
                      {project.title}
                    </h3>
                  ) : (
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {project.title}
                    </h3>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  {project.id === 1 && (
                    <HtlifeArchitecturePreview onOpenCaseStudy={() => setCaseStudyOpen(true)} />
                  )}
                  {project.id === 2 && <SochiDeckPreview />}

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-muted/45 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {(project.github || project.external || project.statusNote) && (
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                    <div className="flex flex-wrap items-center gap-5">
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-2 font-mono text-xs font-semibold text-muted-foreground transition-colors hover:text-accent"
                        >
                          <GithubIcon />
                          <span>Repository</span>
                        </a>
                      )}
                      {project.external && (
                        <a
                          href={project.external}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs font-semibold text-accent transition-opacity hover:opacity-80"
                        >
                          <ExternalIcon />
                          <span>Live Demo</span>
                        </a>
                      )}
                      {!project.github && !project.external && project.statusNote && (
                        <span className="font-mono text-xs text-muted-foreground">
                          {project.statusNote}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );

            return (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.32, 0.72, 0, 1],
                }}
                className={`min-w-0 h-full ${spanClass}`}
              >
                {isHeroPair ? (
                  <DoubleBezel
                    className="h-full"
                    innerClassName="project-card p-6! sm:p-8!"
                  >
                    {cardContent}
                  </DoubleBezel>
                ) : (
                  <div className="arch-canvas project-card h-full p-6 sm:p-7">
                    {cardContent}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <a
            href="https://github.com/Anish2905"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline inline-flex min-h-[44px] items-center gap-2 font-mono text-xs!"
          >
            <GithubIcon />
            <span>Explore More on GitHub</span>
          </a>
        </div>
      </div>

      {/* HTLIFE Case Study Modal */}
      {caseStudyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setCaseStudyOpen(false)}
          onKeyDown={handleModalKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label={HTLIFE_CASE_STUDY.title}
        >
          <div
            ref={modalRef}
            className="arch-canvas relative w-full max-w-2xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  {HTLIFE_CASE_STUDY.subtitle}
                </span>
                <h3 className="mt-1 font-heading text-2xl font-normal text-foreground sm:text-3xl">
                  {HTLIFE_CASE_STUDY.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {HTLIFE_CASE_STUDY.track}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setCaseStudyOpen(false)}
                className="min-h-[36px] shrink-0 rounded-lg border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground hover:border-accent hover:text-foreground"
              >
                Close (Esc)
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-sm leading-relaxed text-foreground">
                <strong className="font-semibold text-accent">Role: </strong>
                {HTLIFE_CASE_STUDY.role}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <strong className="font-semibold text-foreground">Clinical Gap: </strong>
                {HTLIFE_CASE_STUDY.problem}
              </p>

              <div className="border-t border-border pt-4">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-accent">
                  System Architecture
                </p>
                <ul className="divide-y divide-border">
                  {HTLIFE_CASE_STUDY.architecture.map((point, idx) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 py-3 text-sm leading-relaxed text-foreground/90"
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-xs text-accent">
                        {`0${idx + 1}`}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
