"use client";

import { useSyncExternalStore } from "react";

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  window.addEventListener("storage", callback);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", callback);
  };
}

function getIsLightSnapshot() {
  return document.documentElement.classList.contains("light");
}

function getLightServerSnapshot() {
  return false;
}

export function useIsLightMode(): boolean {
  return useSyncExternalStore(
    subscribeTheme,
    getIsLightSnapshot,
    getLightServerSnapshot
  );
}

function subscribeMediaQuery(query: string) {
  return (callback: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", callback);
    return () => mql.removeEventListener("change", callback);
  };
}

const subscribeReducedMotion = subscribeMediaQuery(
  "(prefers-reduced-motion: reduce)"
);
const subscribeFinePointer = subscribeMediaQuery(
  "(hover: hover) and (pointer: fine)"
);

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export function useIsFinePointer(): boolean {
  return useSyncExternalStore(
    subscribeFinePointer,
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => false
  );
}
