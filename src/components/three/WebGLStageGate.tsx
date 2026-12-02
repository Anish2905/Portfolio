"use client";

import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

interface BoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

let cachedWebGLSupport: boolean | null = null;

function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const ctx =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    if (ctx && "getExtension" in ctx && typeof ctx.getExtension === "function") {
      ctx.getExtension("WEBGL_lose_context")?.loseContext();
    }
    cachedWebGLSupport = Boolean(ctx);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

function subscribeNoop() {
  return () => {};
}

export function useHasWebGL(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    detectWebGLSupport,
    () => false
  );
}

interface WebGLStageGateProps {
  children: (isActive: boolean) => ReactNode;
  fallback: ReactNode;
  className?: string;
  label: string;
}

export default function WebGLStageGate({
  children,
  fallback,
  className = "",
  label,
}: WebGLStageGateProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasWebGL = useHasWebGL();
  const [runtimeLost, setRuntimeLost] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasWebGL) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "180px 0px" }
    );
    io.observe(el);

    const onVisibility = () => {
      setTabVisible(!document.hidden);
    };
    const handleWebGLFailure = (e: Event) => {
      if (e.cancelable) e.preventDefault();
      setRuntimeLost(true);
    };

    document.addEventListener("visibilitychange", onVisibility);
    el.addEventListener("webglcontextlost", handleWebGLFailure, { capture: true });
    el.addEventListener("webglcontextcreationerror", handleWebGLFailure, {
      capture: true,
    });

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("webglcontextlost", handleWebGLFailure, {
        capture: true,
      });
      el.removeEventListener("webglcontextcreationerror", handleWebGLFailure, {
        capture: true,
      });
    };
  }, [hasWebGL]);

  const canRenderWebGL = hasWebGL && !runtimeLost;
  const isActive = canRenderWebGL && inView && tabVisible;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={label}
      className={`relative overflow-hidden ${className}`}
    >
      {canRenderWebGL ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>{children(isActive)}</Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
