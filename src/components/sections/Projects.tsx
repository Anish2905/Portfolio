"use client";

import {
  MouseEvent as ReactMouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import DoubleBezel from "@/components/ui/DoubleBezel";
import { KineticHeading } from "@/components/ui/KineticPrimitives";
import { useLenisInstance } from "@/components/providers/SmoothScrollProvider";
import { usePrefersReducedMotion } from "@/lib/useSiteEnvironment";
import SochiPhysicsDeck from "@/components/sections/SochiPhysicsDeck";
import HtlifeCaseStudyModal from "@/components/sections/HtlifeCaseStudyModal";
import {
  PROJECTS_DATA,
  ProjectCategory,
  ProjectItem,
} from "@/lib/constants";

gsap.registerPlugin(ScrollTrigger);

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

function HtlifeArchitecturePreview({
  onOpenCaseStudy,
}: {
  onOpenCaseStudy: () => void;
}) {
  return (
    <div className="mt-2.5 border-t border-border pt-2">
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

function ProjectCardInner({
  project,
  isHeroPair,
  onOpenCaseStudy,
}: {
  project: ProjectItem;
  isHeroPair: boolean;
  onOpenCaseStudy: () => void;
}) {
  return (
    <div className="relative flex h-full flex-col justify-between">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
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
          <h3 className="font-heading text-2xl font-normal tracking-[-0.015em] text-foreground sm:text-[1.65rem]">
            {project.title}
          </h3>
        ) : (
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            {project.title}
          </h3>
        )}

        <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
          {project.description}
        </p>

        {project.id === 1 && (
          <HtlifeArchitecturePreview onOpenCaseStudy={onOpenCaseStudy} />
        )}
        {project.id === 2 && <SochiPhysicsDeck />}

        <div className="mt-2 flex flex-wrap gap-1.5">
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
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-2">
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
}

export default function Projects() {
  const [filter, setFilter] = useState<ProjectCategory>("all");
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);
  const [activeReelIdx, setActiveReelIdx] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const pendingFilterResetRef = useRef(false);

  const lenis = useLenisInstance();
  const lenisRef = useRef(lenis);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const visibleProjects =
    filter === "all"
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category === filter);

  const handleFilterChange = (nextFilter: ProjectCategory) => {
    if (filter === "all" && nextFilter !== "all") {
      pendingFilterResetRef.current = true;
    }
    setFilter(nextFilter);
    setActiveReelIdx(0);
  };

  useEffect(() => {
    const pinStage = pinStageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!pinStage || !viewport || !track) return;

    scrollTriggerRef.current = null;
    if (filter !== "all" || reducedMotion) {
      gsap.set(track, { clearProps: "transform" });
      ScrollTrigger.refresh();
      const activeLenis = lenisRef.current;
      activeLenis?.resize();
      if (pendingFilterResetRef.current) {
        pendingFilterResetRef.current = false;
        const section = sectionRef.current;
        if (section) {
          const targetTop = Math.max(
            0,
            section.getBoundingClientRect().top + window.scrollY - 80
          );
          if (activeLenis) {
            activeLenis.scrollTo(targetTop, { immediate: true, force: true });
          } else {
            window.scrollTo({ top: targetTop, behavior: "auto" });
          }
        }
      }
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const ctx = gsap.context(() => {
        const getDistance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);

        if (getDistance() <= 0) return;

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: pinStage,
            start: "top top+=78",
            end: () => `+=${Math.max(520, getDistance())}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(
                  4
                )})`;
              }
              const nextIdx = Math.min(
                PROJECTS_DATA.length - 1,
                Math.floor(self.progress * (PROJECTS_DATA.length - 0.01))
              );
              setActiveReelIdx((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          },
        });

        scrollTriggerRef.current = tween.scrollTrigger ?? null;
      }, sectionRef);

      return () => {
        scrollTriggerRef.current = null;
        ctx.revert();
      };
    });

    return () => {
      scrollTriggerRef.current = null;
      mm.revert();
    };
  }, [filter, reducedMotion]);

  const handleFoilMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  const scrollToReelIndex = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(PROJECTS_DATA.length - 1, targetIdx));
    const st = scrollTriggerRef.current;
    if (!st) {
      setActiveReelIdx(clamped);
      return;
    }

    const ratio =
      PROJECTS_DATA.length > 1 ? clamped / (PROJECTS_DATA.length - 1) : 0;
    const targetY = st.start + (st.end - st.start) * ratio;

    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.35 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section id="projects" ref={sectionRef} className="relative pt-2 pb-16">
      <div ref={pinStageRef} className="mx-auto max-w-6xl px-6">
        <div className="mb-2 flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <span className="section-label">{"04 // Selected Builds"}</span>
            <KineticHeading className="font-heading text-4xl font-normal tracking-[-0.02em] text-foreground md:text-5xl">
              Featured <em>Projects.</em>
            </KineticHeading>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Clinical platforms, zero-install web apps, hybrid AI search, and full-stack systems.
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={filter === tab.key}
                onClick={() => handleFilterChange(tab.key)}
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
        </div>

        {/* Desktop Cinema Controls (All Builds + non-reduced-motion) */}
        {filter === "all" && !reducedMotion && (
          <div className="mb-2 hidden items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card/60 px-4 py-1 backdrop-blur-sm lg:flex">
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-accent">
                {`CINEMA REEL // 0${activeReelIdx + 1} / 0${PROJECTS_DATA.length}`}
              </span>
              <span className="text-muted-foreground">
                Scroll or step across builds
              </span>
            </div>

            <div className="mx-4 h-1 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                ref={progressBarRef}
                className="h-full origin-left bg-accent"
                style={{ transform: "scaleX(0)" }}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToReelIndex(activeReelIdx - 1)}
                disabled={activeReelIdx === 0}
                className="min-h-[34px] rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-accent/60 disabled:opacity-40"
                aria-label="Previous project in reel"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => scrollToReelIndex(activeReelIdx + 1)}
                disabled={activeReelIdx >= PROJECTS_DATA.length - 1}
                className="min-h-[34px] rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-accent/60 disabled:opacity-40"
                aria-label="Next project in reel"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Horizontal Cinema Reel on Desktop All-Builds; Responsive Grid on Tablet/Mobile/Filtered */}
        <div ref={viewportRef} className="projects-cinema-viewport">
          <div
            ref={trackRef}
            className={
              filter === "all" && !reducedMotion
                ? "projects-cinema-track grid grid-cols-1 gap-5 md:grid-cols-2 lg:flex lg:w-max lg:flex-nowrap lg:items-stretch lg:gap-6"
                : "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6"
            }
          >
            {visibleProjects.map((project, index) => {
              const isHeroPair = filter === "all" && index < 2;
              const spanClass =
                filter === "all"
                  ? reducedMotion
                    ? "lg:col-span-3"
                    : "lg:w-[31rem] xl:w-[32.5rem] lg:shrink-0"
                  : index === visibleProjects.length - 1 &&
                    visibleProjects.length % 2 === 1
                  ? "md:col-span-2 lg:col-span-2"
                  : "lg:col-span-2";

              return (
                <div
                  key={project.id}
                  onFocus={(e) => {
                    if (filter !== "all" || reducedMotion) return;
                    if (
                      !(e.target instanceof Element) ||
                      !e.target.matches(":focus-visible")
                    ) {
                      return;
                    }
                    const vp = viewportRef.current;
                    if (!vp) return;
                    const cardRect = e.currentTarget.getBoundingClientRect();
                    const vpRect = vp.getBoundingClientRect();
                    if (
                      cardRect.left < vpRect.left - 8 ||
                      cardRect.right > vpRect.right + 8
                    ) {
                      scrollToReelIndex(index);
                    }
                  }}
                  className={`min-w-0 h-full ${spanClass}`}
                >
                  {isHeroPair ? (
                    <DoubleBezel
                      holographic
                      className="h-full"
                      innerClassName="project-card p-4! sm:p-5!"
                    >
                      <ProjectCardInner
                        project={project}
                        isHeroPair
                        onOpenCaseStudy={() => setCaseStudyOpen(true)}
                      />
                    </DoubleBezel>
                  ) : (
                    <div
                      onMouseMove={handleFoilMove}
                      className="arch-canvas specular-surface holographic-foil project-card h-full p-5 sm:p-6"
                    >
                      <ProjectCardInner
                        project={project}
                        isHeroPair={false}
                        onOpenCaseStudy={() => setCaseStudyOpen(true)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-6xl px-6 text-center">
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

      <HtlifeCaseStudyModal
        open={caseStudyOpen}
        onClose={() => setCaseStudyOpen(false)}
      />
    </section>
  );
}
