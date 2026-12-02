"use client";

import { Canvas } from "@react-three/fiber";
import WebGLStageGate from "@/components/three/WebGLStageGate";
import HeroPrismScene from "@/components/three/HeroPrismScene";

interface HeroPrismCanvasProps {
  isLight: boolean;
  reducedMotion: boolean;
}

function HeroPrismFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <svg
        viewBox="0 0 240 240"
        className="h-56 w-56 text-accent"
        fill="none"
        aria-hidden="true"
      >
        <polygon
          points="120,24 204,72 204,168 120,216 36,168 36,72"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity="0.55"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <line x1="120" y1="24" x2="120" y2="120" stroke="currentColor" strokeOpacity="0.45" />
        <line x1="204" y1="72" x2="120" y2="120" stroke="currentColor" strokeOpacity="0.45" />
        <line x1="36" y1="72" x2="120" y2="120" stroke="currentColor" strokeOpacity="0.45" />
        <line x1="120" y1="120" x2="120" y2="216" stroke="currentColor" strokeOpacity="0.65" />
        <circle cx="120" cy="120" r="22" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="120" cy="120" r="6" fill="currentColor" />
      </svg>
    </div>
  );
}

export default function HeroPrismCanvas({
  isLight,
  reducedMotion,
}: HeroPrismCanvasProps) {
  return (
    <WebGLStageGate
      label="Interactive 3D mechanical systems prism"
      className="h-[300px] w-full sm:h-[360px] lg:h-[395px]"
      fallback={<HeroPrismFallback />}
    >
      {(isActive) => (
        <div
          className="relative h-full w-full cursor-grab active:cursor-grabbing"
          style={{ touchAction: "pan-y" }}
        >
          <Canvas
            data-testid="hero-prism-canvas"
            frameloop={!isActive ? "never" : reducedMotion ? "demand" : "always"}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.25, 4.9], fov: 36 }}
            fallback={<HeroPrismFallback />}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <HeroPrismScene isLight={isLight} reducedMotion={reducedMotion} />
          </Canvas>
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-border/80 bg-card/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur-sm">
            Drag to orbit · Click to turn
          </span>
        </div>
      )}
    </WebGLStageGate>
  );
}
