"use client";

import { MouseEvent as ReactMouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useVelocity,
} from "framer-motion";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/useSiteEnvironment";

interface KineticHeadingProps {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2";
  immediate?: boolean;
}

export function KineticHeading({
  children,
  className = "",
  as = "h2",
  immediate = false,
}: KineticHeadingProps) {
  const reducedMotion = usePrefersReducedMotion();
  const Tag = as === "h1" ? motion.h1 : motion.h2;

  if (reducedMotion) {
    return as === "h1" ? (
      <h1 className={className}>{children}</h1>
    ) : (
      <h2 className={className}>{children}</h2>
    );
  }

  if (immediate) {
    return (
      <Tag
        initial={{
          opacity: 1,
          y: 10,
          clipPath: "inset(0 0 16% 0)",
        }}
        animate={{
          opacity: 1,
          y: 0,
          clipPath: "inset(0 0 0% 0)",
        }}
        transition={{
          duration: 0.65,
          ease: [0.23, 1, 0.32, 1],
        }}
        className={className}
      >
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      initial={{
        opacity: 1,
        y: 12,
        clipPath: "inset(0 0 22% 0)",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        clipPath: "inset(0 0 0% 0)",
      }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.65,
        ease: [0.23, 1, 0.32, 1],
      }}
      className={className}
    >
      {children}
    </Tag>
  );
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className = "",
  strength = 0.28,
}: MagneticButtonProps) {
  const reducedMotion = usePrefersReducedMotion();
  const finePointer = useIsFinePointer();
  const ref = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.6 });

  const handleMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !finePointer || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-12, Math.min(12, dx)));
    rawY.set(Math.max(-8, Math.min(8, dy)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (reducedMotion) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface VelocityMarqueeProps {
  items: readonly string[];
  className?: string;
}

export function VelocityMarquee({ items, className = "" }: VelocityMarqueeProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const dirRef = useRef(1);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 45,
    stiffness: 320,
  });

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useAnimationFrame((_, delta) => {
    if (reducedMotion || paused || tabHidden || !trackRef.current) return;
    const vel = smoothVelocity.get();
    if (Math.abs(vel) > 12) {
      dirRef.current = vel >= 0 ? 1 : -1;
    }

    const boost = Math.min(Math.abs(vel) * 0.045, 5.5);
    const speedPxPerSec = (34 + boost * 16) * dirRef.current;
    offsetRef.current += (speedPxPerSec * Math.min(delta, 50)) / 1000;

    const halfWidth = trackRef.current.scrollWidth / 2;
    if (halfWidth > 0) {
      if (offsetRef.current >= halfWidth) offsetRef.current -= halfWidth;
      if (offsetRef.current < 0) offsetRef.current += halfWidth;
      trackRef.current.style.transform = `translate3d(${-offsetRef.current.toFixed(1)}px, 0, 0)`;
    }
  });

  const repeated = [...items, ...items];

  return (
    <div
      className={`relative border-y border-border/80 bg-card/45 py-3 backdrop-blur-sm ${className}`}
      aria-label="Engineering capabilities ticker"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-6">
        <div className="min-w-0 flex-1 overflow-hidden">
          <div
            ref={trackRef}
            className="flex w-max items-center gap-6 will-change-transform"
          >
            {repeated.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                aria-hidden={idx >= items.length ? "true" : undefined}
                className="inline-flex shrink-0 items-center gap-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground"
              >
                <span className="text-foreground/90">{item}</span>
                <span className="h-1 w-1 rounded-full bg-accent/80" />
              </span>
            ))}
          </div>
        </div>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
            aria-label={paused ? "Play capabilities ticker" : "Pause capabilities ticker"}
          >
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </div>
  );
}
