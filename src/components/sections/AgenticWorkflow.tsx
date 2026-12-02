"use client";

import { useState, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { AI_WORKFLOW_DATA } from "@/lib/constants";
import { KineticHeading } from "@/components/ui/KineticPrimitives";
import {
  useIsLightMode,
  usePrefersReducedMotion,
} from "@/lib/useSiteEnvironment";

const AgentGraphCanvas = dynamic(
  () => import("@/components/three/AgentGraphCanvas"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="flex h-[220px] w-full items-center justify-center sm:h-[250px]"
      >
        <div className="h-24 w-48 animate-pulse rounded-xl border border-accent/25 bg-accent/5" />
      </div>
    ),
  }
);

const ArrowRightIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

export default function AgenticWorkflow() {
  const [activeIdx, setActiveIdx] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const isLight = useIsLightMode();
  const reducedMotion = usePrefersReducedMotion();
  const current = AI_WORKFLOW_DATA.at(activeIdx) ?? AI_WORKFLOW_DATA[0];

  const handleSelectPillar = (idx: number) => {
    setActiveIdx(idx);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <section id="ai-workflow" className="relative py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <span className="section-label">{"01 // Agentic Engineering"}</span>
            <KineticHeading className="font-heading text-4xl font-normal tracking-[-0.02em] text-foreground md:text-5xl">
              AI Systems &amp; <em>Workflows.</em>
            </KineticHeading>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Building production software with modern coding agents, codebase knowledge graphs, reusable skills, and MCP integrations.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Open Floating Pillar Selector */}
          <div
            role="tablist"
            aria-label="AI engineering workflow pillars"
            className="divide-y divide-border border-y border-border lg:col-span-5"
          >
            {AI_WORKFLOW_DATA.map((pillar, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={pillar.id}
                  id={`ai-tab-${pillar.id}`}
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="ai-pillar-panel"
                  type="button"
                  onClick={() => handleSelectPillar(idx)}
                  className="group relative flex w-full items-start justify-between gap-4 py-5 pl-4 text-left transition-colors"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="aiPillarRail"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute left-0 top-3 bottom-3 w-[2.5px] rounded-full bg-accent"
                    />
                  )}
                  <div className="min-w-0">
                    <span
                      className={`font-mono text-[11px] uppercase tracking-wider ${
                        isSelected ? "text-accent" : "text-muted-foreground"
                      }`}
                    >
                      {`${pillar.num} // ${pillar.tagline}`}
                    </span>
                    <p
                      className={`mt-1 text-base font-semibold tracking-tight transition-colors ${
                        isSelected
                          ? "text-foreground"
                          : "text-foreground/75 group-hover:text-foreground"
                      }`}
                    >
                      {pillar.title}
                    </p>
                  </div>
                  <span
                    className={`mt-1 shrink-0 transition-transform ${
                      isSelected
                        ? "translate-x-0.5 text-accent"
                        : "text-muted-foreground group-hover:translate-x-0.5"
                    }`}
                  >
                    <ArrowRightIcon />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Live 3D Topology Visualizer + Clean Summary Plate */}
          <div
            ref={panelRef}
            id="ai-pillar-panel"
            role="tabpanel"
            aria-labelledby={`ai-tab-${current.id}`}
            className="min-w-0 lg:col-span-7"
          >
            <div className="arch-canvas relative overflow-hidden">
              <div className="relative border-b border-border bg-muted/20">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-6 py-2.5 font-mono text-[10px] uppercase tracking-wider">
                  <span className="text-accent">
                    {`TOPOLOGY // ${current.headlineMetric}`}
                  </span>
                  <span className="text-muted-foreground">
                    24 Nodes · 32 Signal Edges
                  </span>
                </div>
                <AgentGraphCanvas
                  activePillarId={current.id}
                  isLight={isLight}
                  reducedMotion={reducedMotion}
                />
              </div>

              <div className="relative p-7 sm:p-8">
                <span aria-hidden="true" className="pointer-events-none absolute left-4 top-3 font-mono text-xs text-muted-foreground/40">+</span>
                <span aria-hidden="true" className="pointer-events-none absolute right-4 top-3 font-mono text-xs text-muted-foreground/40">+</span>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-4 right-1 select-none font-heading text-7xl italic text-foreground/[0.06] sm:text-8xl"
                  >
                    {current.num}
                  </span>

                  <div className="border-b border-border pb-6">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                      {current.headlineLabel}
                    </span>
                    <div className="mt-2 font-heading text-4xl font-normal tracking-[-0.02em] text-foreground sm:text-5xl">
                      {current.headlineMetric}
                    </div>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {current.description}
                    </p>
                  </div>

                  <ul className="mt-2 divide-y divide-border">
                    {current.workflow.map((line, i) => (
                      <li
                        key={line}
                        className="flex items-start gap-4 py-4 text-sm leading-relaxed text-foreground/90"
                      >
                        <span className="mt-0.5 shrink-0 font-mono text-xs text-accent">
                          {`0${i + 1}`}
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
                    {current.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-muted/45 px-3 py-1 font-mono text-[11px] text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
