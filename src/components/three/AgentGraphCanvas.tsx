"use client";

import { Canvas } from "@react-three/fiber";
import WebGLStageGate from "@/components/three/WebGLStageGate";
import AgentGraphScene from "@/components/three/AgentGraphScene";

interface AgentGraphCanvasProps {
  activePillarId: string;
  isLight: boolean;
  reducedMotion: boolean;
}

function AgentGraphFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center px-6">
      <svg
        viewBox="0 0 360 140"
        className="h-36 w-full max-w-sm text-accent"
        fill="none"
        aria-hidden="true"
      >
        <line x1="50" y1="70" x2="145" y2="32" stroke="currentColor" strokeOpacity="0.4" />
        <line x1="50" y1="70" x2="145" y2="108" stroke="currentColor" strokeOpacity="0.4" />
        <line x1="145" y1="32" x2="235" y2="70" stroke="currentColor" strokeOpacity="0.55" />
        <line x1="145" y1="108" x2="235" y2="70" stroke="currentColor" strokeOpacity="0.55" />
        <line x1="235" y1="70" x2="315" y2="40" stroke="currentColor" strokeOpacity="0.4" />
        <line x1="235" y1="70" x2="315" y2="100" stroke="currentColor" strokeOpacity="0.4" />
        {[
          [50, 70],
          [145, 32],
          [145, 108],
          [235, 70],
          [315, 40],
          [315, 100],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx === 3 ? 8 : 5.5}
            fill="currentColor"
            fillOpacity={idx === 3 ? 0.9 : 0.65}
          />
        ))}
      </svg>
    </div>
  );
}

export default function AgentGraphCanvas({
  activePillarId,
  isLight,
  reducedMotion,
}: AgentGraphCanvasProps) {
  return (
    <WebGLStageGate
      label="Live 3D agent and AST workflow graph"
      className="h-[220px] w-full sm:h-[250px]"
      fallback={<AgentGraphFallback />}
    >
      {(isActive) => (
        <Canvas
          data-testid="agent-graph-canvas"
          frameloop={!isActive ? "never" : reducedMotion ? "demand" : "always"}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.15, 4.35], fov: 40 }}
          fallback={<AgentGraphFallback />}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <AgentGraphScene
            activePillarId={activePillarId}
            isLight={isLight}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      )}
    </WebGLStageGate>
  );
}
