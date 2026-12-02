"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useSiteEnvironment";

const SOCHI_DECKS = [
  {
    name: "Truth or Dare",
    tag: "Party Engine",
    line: "Social dares & honest prompts built for gatherings.",
  },
  {
    name: "Never Have I Ever",
    tag: "Group Rounds",
    line: "Instant group rounds right in any mobile browser.",
  },
  {
    name: "Most Likely To",
    tag: "Zero Friction",
    line: "Zero login friction — works offline as an installable PWA.",
  },
] as const;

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

function DraggableDeckCard({
  deck,
  reducedMotion,
  onFlick,
}: {
  deck: (typeof SOCHI_DECKS)[number];
  reducedMotion: boolean;
  onFlick: (direction: 1 | -1) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const onFlickRef = useRef(onFlick);
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-160, 0, 160], [-11, 0, 11]);
  const opacity = useTransform(dragX, [-200, 0, 200], [0.55, 1, 0.55]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    onFlickRef.current = onFlick;
  }, [onFlick]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || reducedMotion) return;

    let active = false;
    let startX = 0;
    let lastX = 0;
    let lastTime = 0;
    let velX = 0;

    const onWindowMove = (ev: PointerEvent) => {
      if (!active) return;
      const evNow = performance.now();
      const dt = Math.max(8, evNow - lastTime);
      velX = (ev.clientX - lastX) / dt;
      lastX = ev.clientX;
      lastTime = evNow;
      dragX.set((ev.clientX - startX) * 0.72);
    };

    const finishDrag = (ev: PointerEvent) => {
      if (!active) return;
      active = false;
      setDragging(false);
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);

      const totalDx = ev.clientX - startX;
      if (Math.abs(totalDx) > 54 || Math.abs(velX) > 0.3) {
        onFlickRef.current(totalDx < 0 ? 1 : -1);
      } else {
        animate(dragX, 0, { type: "spring", stiffness: 360, damping: 28 });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      active = true;
      startX = e.clientX;
      lastX = e.clientX;
      lastTime = performance.now();
      velX = 0;
      setDragging(true);
      window.addEventListener("pointermove", onWindowMove, { passive: true });
      window.addEventListener("pointerup", finishDrag);
      window.addEventListener("pointercancel", finishDrag);
    };

    card.addEventListener("pointerdown", onPointerDown);
    return () => {
      active = false;
      card.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, [reducedMotion, dragX]);

  return (
    <div
      ref={cardRef}
      data-testid="sochi-draggable-card"
      style={{ touchAction: "pan-y" }}
      className="relative cursor-grab select-none active:cursor-grabbing"
    >
      <motion.div
        style={reducedMotion ? undefined : { x: dragX, rotate, opacity }}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.95 }}
        animate={
          reducedMotion
            ? { opacity: 1 }
            : { opacity: 1, y: 0, scale: dragging ? 1.02 : 1 }
        }
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.94 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="rounded-xl border border-border bg-card/95 px-3.5 py-2 shadow-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">{deck.name}</p>
          <span className="rounded-full border border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-[10px] text-accent">
            {deck.tag}
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <p className="text-xs text-muted-foreground">{deck.line}</p>
          {!reducedMotion && (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
              Flick ↔
            </span>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function SochiPhysicsDeck() {
  const [deckIndex, setDeckIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const activeDeck = SOCHI_DECKS.at(deckIndex) ?? SOCHI_DECKS[0];
  const nextDeck =
    SOCHI_DECKS.at((deckIndex + 1) % SOCHI_DECKS.length) ?? SOCHI_DECKS[1];

  const cycleDeck = (dir: 1 | -1 = 1) => {
    setDeckIndex((prev) => (prev + dir + SOCHI_DECKS.length) % SOCHI_DECKS.length);
  };

  return (
    <div className="mt-2 border-t border-border pt-2">
      <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>{`Playable Deck // ${deckIndex + 1} of 3`}</span>
        <button
          type="button"
          onClick={() => cycleDeck(1)}
          className="inline-flex min-h-[32px] items-center gap-1.5 text-accent transition-transform hover:underline active:scale-95"
        >
          <span>Shuffle Deck</span>
          <ArrowRightIcon />
        </button>
      </div>

      <div className="relative pt-1.5 pb-1">
        {/* Background stacked depth cards */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-0 bottom-2 translate-y-1 -rotate-2 rounded-xl border border-border/55 bg-muted/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-2 top-0.5 bottom-1.5 translate-y-0.5 rotate-1 rounded-xl border border-border/80 bg-muted/45 px-3.5 py-1.5"
        >
          <span className="font-mono text-[10px] text-muted-foreground/50">
            {nextDeck.name}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <DraggableDeckCard
            key={activeDeck.name}
            deck={activeDeck}
            reducedMotion={reducedMotion}
            onFlick={cycleDeck}
          />
        </AnimatePresence>
      </div>
    </div>
  );
}
