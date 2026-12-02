"use client";

import { MouseEvent as ReactMouseEvent, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KineticHeading } from "@/components/ui/KineticPrimitives";
import { usePrefersReducedMotion } from "@/lib/useSiteEnvironment";
import {
  CERTIFICATIONS,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  HONORS_DATA,
} from "@/lib/constants";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const timeline = timelineRef.current;
    const spine = spineRef.current;
    if (!timeline || !spine || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spine,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timeline,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.7,
          },
        }
      );
    }, timelineRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCardMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <section id="experience" className="relative overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="section-label">{"03 // Experience & Honors"}</span>
            <KineticHeading className="font-heading text-4xl font-normal tracking-[-0.02em] text-foreground md:text-5xl">
              Career <em>Timeline.</em>
            </KineticHeading>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            From healthcare RCM SQL auditing to owning multi-tenant EMR modules and CI/CD pipelines.
          </p>
        </div>

        {/* Open Scannable Timeline with Scrubbed Luminous Spine */}
        <div
          ref={timelineRef}
          className="relative space-y-6 border-l border-border pl-5 sm:pl-7"
        >
          <span
            ref={spineRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 -left-[1px] w-[2px] origin-top rounded-full bg-gradient-to-b from-accent via-accent to-accent/30"
            style={reducedMotion ? { transform: "scaleY(1)" } : { transform: "scaleY(0)" }}
          />

          {EXPERIENCE_DATA.map((job, idx) => {
            const isCurrent = job.period.toLowerCase().includes("present");
            return (
              <motion.article
                key={`${job.company}-${job.title}`}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.15) }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[25px] top-7 z-10 h-2.5 w-2.5 rounded-full border-2 sm:-left-[33px] ${
                    isCurrent
                      ? "border-accent bg-accent shadow-[0_0_10px_hsl(var(--accent))]"
                      : "border-accent/70 bg-background"
                  }`}
                />
                <div
                  onMouseMove={handleCardMove}
                  className="arch-canvas specular-surface p-6 sm:p-8"
                >
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-4 lg:border-r lg:border-border lg:pr-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs text-accent">
                          {`0${idx + 1} // ${job.period}`}
                        </span>
                        {isCurrent && (
                          <span className="shrink-0 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                            Active
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-foreground">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-muted-foreground">
                        {job.company}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {job.location}
                      </p>
                    </div>

                    <ul className="divide-y divide-border lg:col-span-8">
                      {job.highlights.map((point, pointIdx) => (
                        <li
                          key={point}
                          className="flex items-start gap-4 py-3 first:pt-0 last:pb-0 text-sm leading-relaxed text-foreground/90"
                        >
                          <span className="mt-0.5 shrink-0 font-mono text-xs text-accent">
                            {`0${pointIdx + 1}`}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Open Editorial Honors & Credentials Row */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-border pt-12 lg:grid-cols-3">
          {HONORS_DATA.map((honor, idx) => (
            <div key={honor.title} className="border-l-2 border-accent/60 pl-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-heading text-3xl italic text-accent">
                  {idx === 0 ? "Top 150 Teams" : "WCA Delegate"}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {honor.period}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
                {honor.title}
              </h3>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                {honor.issuer}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {honor.summary}
              </p>
            </div>
          ))}

          <div className="border-l-2 border-accent/60 pl-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-3xl italic text-accent">
                B.Tech AIML
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {`${EDUCATION_DATA.graduated} · DGPA ${EDUCATION_DATA.gpa}`}
              </span>
            </div>
            <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
              {EDUCATION_DATA.degree}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              {EDUCATION_DATA.university}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {CERTIFICATIONS.map((cert) => (
                <span
                  key={cert}
                  className="rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
