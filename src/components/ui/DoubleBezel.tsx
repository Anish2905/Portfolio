"use client";

import { KeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from "react";

interface DoubleBezelProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  specular?: boolean;
  tilt?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
}

export default function DoubleBezel({
  children,
  className = "",
  innerClassName = "",
  specular = true,
  tilt = true,
  onClick,
  onKeyDown,
}: DoubleBezelProps) {
  const handleOuterMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (tilt && typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches) {
      const ry = (nx - 0.5) * 1.6;
      const rx = (0.5 - ny) * 1.6;
      e.currentTarget.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      e.currentTarget.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    }
  };

  const handleOuterLeave = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  const handleInnerMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!specular) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <div
      className={`bezel-outer ${className}`}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onMouseMove={handleOuterMove}
      onMouseLeave={handleOuterLeave}
    >
      <div
        onMouseMove={handleInnerMove}
        className={`bezel-inner ${specular ? "specular-surface" : ""} ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
