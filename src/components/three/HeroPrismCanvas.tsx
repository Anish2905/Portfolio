"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

interface HeroPrismCanvasProps {
  isLight: boolean;
  reducedMotion: boolean;
}

let cachedCanvas2DSupport: boolean | null = null;

function detectCanvas2DSupport(): boolean {
  if (cachedCanvas2DSupport !== null) return cachedCanvas2DSupport;
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    cachedCanvas2DSupport = Boolean(canvas.getContext("2d"));
  } catch {
    cachedCanvas2DSupport = false;
  }
  return cachedCanvas2DSupport;
}

function subscribeNoop() {
  return () => {};
}

function useHasCanvas2D(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    detectCanvas2DSupport,
    () => false
  );
}

const MATRIX_GLYPHS = ["·", ":", "-", "+", "/", "#", "0", "1", "Σ", "λ"] as const;

function HeroMatrixFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <svg
        viewBox="0 0 280 220"
        className="h-full w-full max-w-[320px] text-accent"
        fill="currentColor"
        aria-hidden="true"
      >
        {Array.from({ length: 8 }, (_, row) =>
          Array.from({ length: 12 }, (_, col) => {
            const idx = (row * 5 + col * 3) % MATRIX_GLYPHS.length;
            const highlight = (row + col) % 4 === 0;
            return (
              <text
                key={`${row}-${col}`}
                x={20 + col * 22}
                y={26 + row * 24}
                fontSize="12"
                fontFamily="monospace"
                textAnchor="middle"
                opacity={highlight ? 0.85 : 0.35}
              >
                {MATRIX_GLYPHS.at(idx) ?? "·"}
              </text>
            );
          })
        )}
      </svg>
    </div>
  );
}

export default function HeroPrismCanvas({
  isLight,
  reducedMotion,
}: HeroPrismCanvasProps) {
  const regionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasSupported = useHasCanvas2D();

  const isLightRef = useRef(isLight);
  const reducedMotionRef = useRef(reducedMotion);

  const stateRef = useRef({
    inView: true,
    tabVisible: true,
    hovering: false,
    tiltX: 0,
    tiltY: 0,
    targetX: 0,
    targetY: 0,
    pulse: 0,
    simTime: 1.4,
    fontFamily: "ui-monospace, Consolas, monospace",
  });

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw <= 0 || ch <= 0) return;

    const st = stateRef.current;
    const light = isLightRef.current;
    const cols = cw < 520 ? 24 : 34;
    const rows = cw < 520 ? 16 : 20;
    const cellW = cw / cols;
    const cellH = ch / rows;

    const palette = light
      ? {
          accent: "#0d7a6c",
          cyan: "#1d4ed8",
          muted: "rgba(15, 23, 42, 0.45)",
        }
      : {
          accent: "#17d4b8",
          cyan: "#38bdf8",
          muted: "rgba(226, 232, 240, 0.42)",
        };

    const mx = (st.tiltX * 0.5 + 0.5) * cw;
    const my = (st.tiltY * 0.5 + 0.5) * ch;
    const fontPx = Math.max(12, Math.floor(cellH * 0.62));
    const t = st.simTime;
    const pulse = st.pulse;

    ctx.clearRect(0, 0, cw, ch);
    ctx.font = `600 ${fontPx}px ${st.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let r = 0; r < rows; r++) {
      for (let colIdx = 0; colIdx < cols; colIdx++) {
        const x = (colIdx + 0.5) * cellW;
        const y = (r + 0.5) * cellH;
        const dx = (x - mx) / cw;
        const dy = (y - my) / ch;
        const dist = Math.hypot(dx, dy);

        const wave =
          0.5 +
          0.5 *
            Math.sin(dist * 18.0 - t * 2.8 + pulse * 8.0) *
            Math.exp(-dist * 2.2) +
          0.35 *
            Math.sin(colIdx * 0.35 + t * 1.1) *
            Math.cos(r * 0.4 - t * 0.8);

        const v = Math.max(0, Math.min(0.99, wave));
        const charIdx = Math.floor(v * MATRIX_GLYPHS.length);
        const glyph = MATRIX_GLYPHS.at(charIdx) ?? "·";

        ctx.fillStyle =
          v > 0.72 ? palette.accent : v > 0.52 ? palette.cyan : palette.muted;
        ctx.globalAlpha = 0.2 + v * 0.78;
        ctx.fillText(glyph, x, y);
      }
    }

    ctx.globalAlpha = 1;
  }, []);

  useEffect(() => {
    if (!canvasSupported) return;
    const region = regionRef.current;
    const canvas = canvasRef.current;
    if (!region || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const st = stateRef.current;
    const resolvedFont = getComputedStyle(canvas).fontFamily;
    if (resolvedFont) st.fontFamily = resolvedFont;

    const syncSize = () => {
      const rect = region.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextW = Math.max(1, Math.floor(rect.width * dpr));
      const nextH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      drawFrame();
    };

    syncSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(region);
    } else {
      window.addEventListener("resize", syncSize);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) st.inView = entry.isIntersecting;
      },
      { rootMargin: "180px 0px" }
    );
    io.observe(region);

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (st.inView && st.tabVisible && !reducedMotionRef.current) {
        st.simTime += dt;
        if (!st.hovering) {
          st.targetX = Math.sin(st.simTime * 0.45) * 0.28;
          st.targetY = Math.cos(st.simTime * 0.38) * 0.22;
        }
        st.tiltX += (st.targetX - st.tiltX) * 0.1;
        st.tiltY += (st.targetY - st.tiltY) * 0.1;
        st.pulse *= 0.94;
        if (st.pulse < 0.004) st.pulse = 0;
        drawFrame();
      }

      if (!reducedMotionRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      st.tabVisible = !document.hidden;
      if (st.tabVisible) {
        lastTs = performance.now();
        drawFrame();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);

    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      const updatedFont = getComputedStyle(canvas).fontFamily;
      if (updatedFont) st.fontFamily = updatedFont;
      drawFrame();
    });

    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", syncSize);
      }
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [canvasSupported, drawFrame, reducedMotion]);

  useEffect(() => {
    isLightRef.current = isLight;
    reducedMotionRef.current = reducedMotion;
    drawFrame();
  }, [isLight, reducedMotion, drawFrame]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = regionRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const st = stateRef.current;
    st.hovering = true;
    st.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    st.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (reducedMotionRef.current) {
      st.tiltX = st.targetX;
      st.tiltY = st.targetY;
      drawFrame();
    }
  };

  const handlePointerLeave = () => {
    stateRef.current.hovering = false;
  };

  const handleClick = () => {
    const st = stateRef.current;
    st.pulse = 1.0;
    if (reducedMotionRef.current) {
      drawFrame();
    }
  };

  return (
    <div
      ref={regionRef}
      role="region"
      aria-label="Interactive kinetic glyph matrix field"
      className="relative h-[300px] w-full overflow-hidden sm:h-[360px] lg:h-[395px]"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
    >
      {canvasSupported ? (
        <div
          data-testid="hero-prism-canvas"
          className="relative h-full w-full cursor-crosshair select-none"
          style={{ touchAction: "pan-y" }}
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full font-mono"
            aria-hidden="true"
          />
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-border/80 bg-card/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur-sm">
            Move cursor to perturb · Click to pulse
          </span>
        </div>
      ) : (
        <HeroMatrixFallback />
      )}
    </div>
  );
}
