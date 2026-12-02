"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/lib/useSiteEnvironment";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);

function subscribeDesktopViewport(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getIsDesktopViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(min-width: 768px)").matches;
}

export function useLenisInstance(): Lenis | null {
  return useContext(LenisContext);
}

export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop = useSyncExternalStore(
    subscribeDesktopViewport,
    getIsDesktopViewport,
    () => false
  );
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (reducedMotion || !isDesktop) {
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      allowNestedScroll: true,
      prevent: (node) =>
        Boolean(node instanceof Element && node.closest("[data-lenis-prevent]")),
    });
    lenisRef.current = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");

    const syncScrollLock = () => {
      const locked =
        document.documentElement.hasAttribute("data-scroll-lock") ||
        document.body.style.overflow === "hidden";
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const lockObserver = new MutationObserver(syncScrollLock);
    lockObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-scroll-lock"],
    });
    lockObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || !href.startsWith("#") || href.length <= 1) return;
      const section = document.querySelector<HTMLElement>(href);
      if (!section) return;
      e.preventDefault();
      lenis.scrollTo(section, {
        duration: 0.24,
      });
    };
    document.addEventListener("click", onAnchorClick);

    const mountTimer = window.setTimeout(() => {
      setLenisInstance(lenis);
      ScrollTrigger.refresh();
    }, 0);

    return () => {
      window.clearTimeout(mountTimer);
      document.removeEventListener("click", onAnchorClick);
      lockObserver.disconnect();
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      setLenisInstance(null);
    };
  }, [reducedMotion, isDesktop]);

  return (
    <LenisContext.Provider value={lenisInstance}>
      {children}
    </LenisContext.Provider>
  );
}
