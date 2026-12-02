"use client";

import {
  KeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  useEffect,
  useRef,
} from "react";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/useSiteEnvironment";

interface DoubleBezelProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  specular?: boolean;
  tilt?: boolean;
  holographic?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
}

export default function DoubleBezel({
  children,
  className = "",
  innerClassName = "",
  specular = true,
  tilt = true,
  holographic = false,
  onClick,
  onKeyDown,
}: DoubleBezelProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const finePointer = useIsFinePointer();

  const targetTiltRef = useRef({ rx: 0, ry: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stepTilt = () => {
    const outer = outerRef.current;
    if (!outer) {
      rafRef.current = 0;
      return;
    }

    const cur = currentTiltRef.current;
    const tgt = targetTiltRef.current;
    cur.rx += (tgt.rx - cur.rx) * 0.16;
    cur.ry += (tgt.ry - cur.ry) * 0.16;

    outer.style.setProperty("--rx", `${cur.rx.toFixed(2)}deg`);
    outer.style.setProperty("--ry", `${cur.ry.toFixed(2)}deg`);

    if (
      Math.abs(tgt.rx - cur.rx) > 0.02 ||
      Math.abs(tgt.ry - cur.ry) > 0.02
    ) {
      rafRef.current = requestAnimationFrame(stepTilt);
    } else {
      cur.rx = tgt.rx;
      cur.ry = tgt.ry;
      outer.style.setProperty("--rx", `${cur.rx.toFixed(2)}deg`);
      outer.style.setProperty("--ry", `${cur.ry.toFixed(2)}deg`);
      rafRef.current = 0;
    }
  };

  const handleOuterMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!tilt || reducedMotion || !finePointer) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    targetTiltRef.current = {
      ry: (nx - 0.5) * 3.4,
      rx: (0.5 - ny) * 3.4,
    };

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(stepTilt);
    }
  };

  const handleOuterLeave = () => {
    targetTiltRef.current = { rx: 0, ry: 0 };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(stepTilt);
    }
  };

  const handleInnerMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!specular && !holographic) return;
    const inner = innerRef.current;
    if (!inner) return;
    const rect = inner.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    inner.style.setProperty("--mx", `${x.toFixed(1)}%`);
    inner.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <div
      ref={outerRef}
      className={`bezel-outer ${className}`}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onMouseMove={handleOuterMove}
      onMouseLeave={handleOuterLeave}
    >
      <div
        ref={innerRef}
        onMouseMove={handleInnerMove}
        className={`bezel-inner ${specular ? "specular-surface" : ""} ${
          holographic ? "holographic-foil" : ""
        } ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
