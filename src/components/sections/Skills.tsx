"use client";

import { MouseEvent as ReactMouseEvent } from "react";
import { motion } from "framer-motion";
import { SKILLS_DATA } from "@/lib/constants";
import { KineticHeading } from "@/components/ui/KineticPrimitives";

const PRIMARY_GROUPS = [
  {
    key: "frontend",
    num: "01",
    title: "Frontend & UI",
    subtitle: "Multi-tenant EMR interfaces, rich clinical editors, and responsive React/Next.js apps.",
    items: SKILLS_DATA.frontend,
  },
  {
    key: "backend",
    num: "02",
    title: "Backend & Analytics",
    subtitle: "Transactional REST APIs, billing workflows, and Flask/Dash MIS reporting pipelines.",
    items: SKILLS_DATA.backend,
  },
] as const;

const SECONDARY_GROUPS = [
  {
    key: "database",
    num: "03",
    title: "Databases",
    subtitle: "PostgreSQL JSONB snapshots, concurrent row locks, and SQL/NoSQL stores.",
    items: SKILLS_DATA.database,
  },
  {
    key: "devops_cloud",
    num: "04",
    title: "DevSecOps & CI/CD",
    subtitle: "Containerized Jenkins builds, SonarQube, Semgrep, and Trivy security gates.",
    items: SKILLS_DATA.devops_cloud,
  },
  {
    key: "tools",
    num: "05",
    title: "Mobile & QA",
    subtitle: "Cross-platform Flutter apps paired with Playwright, Jest, and Django unittest.",
    items: SKILLS_DATA.tools,
  },
] as const;

export default function Skills() {
  const handleCanvasMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <section id="skills" className="relative py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <span className="section-label">{"02 // Production Stack"}</span>
            <KineticHeading className="font-heading text-4xl font-normal tracking-[-0.02em] text-foreground md:text-5xl">
              Production <em>Toolkit.</em>
            </KineticHeading>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Unified engineering matrix spanning frontend, backend, relational stores, CI/CD, and AI developer harnesses.
          </p>
        </motion.div>

        {/* Single Unified Architectural Matrix (Zero Redundant Box Grids) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          onMouseMove={handleCanvasMove}
          className="arch-canvas specular-surface"
        >
          {/* Row 1: 2-Column Core Stack Split */}
          <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
            {PRIMARY_GROUPS.map((group) => (
              <div key={group.key} className="relative p-7 sm:p-8">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-4 select-none font-heading text-6xl italic text-foreground/[0.06]"
                >
                  {group.num}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  {`Layer ${group.num}`}
                </span>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-foreground">
                  {group.title}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {group.subtitle}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-border bg-muted/45 px-3 py-1 font-mono text-xs text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: 3-Column Infrastructure & Mobile Split */}
          <div className="grid grid-cols-1 divide-y divide-border border-t border-border md:grid-cols-2 md:divide-x lg:grid-cols-3 lg:divide-y-0">
            {SECONDARY_GROUPS.map((group, idx) => (
              <div
                key={group.key}
                className={`relative p-6 sm:p-7 ${
                  idx === 2 ? "md:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {group.title}
                  </h3>
                  <span className="font-mono text-xs text-accent">
                    {group.num}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {group.subtitle}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-border bg-muted/45 px-2.5 py-1 font-mono text-[11px] text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Row 3: AI Tooling & External Context Footer Bar */}
          <div className="flex flex-col justify-between gap-4 border-t border-border bg-muted/25 px-6 py-5 sm:px-8 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-accent">06</span>
              <span className="text-sm font-semibold text-foreground">
                AI Tooling &amp; Agent Harnesses
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SKILLS_DATA.ai_tooling.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-xs font-medium text-accent"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
