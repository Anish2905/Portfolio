"use client";

import { HTLIFE_CASE_STUDY } from "@/lib/constants";
import { usePrefersReducedMotion } from "@/lib/useSiteEnvironment";
import {
  KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

interface HtlifeCaseStudyModalProps {
  open: boolean;
  onClose: () => void;
}

function subscribeNoop() {
  return () => {};
}

const PIPELINE_NODES = [
  {
    id: "emr",
    label: "HTMATE EMR",
    summary: "Clinician oncology prescribing & regimen versioning in React + Django DRF.",
    matchIndices: [0, 1] as readonly number[],
  },
  {
    id: "jsonb",
    label: "JSONB Regimen",
    summary: "Safety-capped dose checks + immutable PostgreSQL JSONB cycle snapshots.",
    matchIndices: [1, 2] as readonly number[],
  },
  {
    id: "flutter",
    label: "Flutter Loop",
    summary: "Offline adherence queue, reminders, and toxicity escalation sync.",
    matchIndices: [3] as readonly number[],
  },
] as const;

export default function HtlifeCaseStudyModal({
  open,
  onClose,
}: HtlifeCaseStudyModalProps) {
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.documentElement.setAttribute("data-scroll-lock", "true");

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 10);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const preventBackdropScroll = (e: WheelEvent | TouchEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest("[data-scroll-region]")) {
        return;
      }
      if (e.cancelable) e.preventDefault();
    };

    const backdropEl = backdropRef.current;
    window.addEventListener("keydown", onKey);
    backdropEl?.addEventListener("wheel", preventBackdropScroll, { passive: false });
    backdropEl?.addEventListener("touchmove", preventBackdropScroll, { passive: false });

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      backdropEl?.removeEventListener("wheel", preventBackdropScroll);
      backdropEl?.removeEventListener("touchmove", preventBackdropScroll);
      document.documentElement.removeAttribute("data-scroll-lock");
      previousFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const handleModalKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !modalRef.current) return;
    const focusables = Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables.at(0);
    const last = focusables.at(focusables.length - 1);
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const activeNode = PIPELINE_NODES.at(activeNodeIdx) ?? PIPELINE_NODES[0];

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={backdropRef}
          key="htlife-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.06 : 0.16, ease: "easeOut" }}
          className="modal-scroll-contain fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
          onKeyDown={handleModalKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label={HTLIFE_CASE_STUDY.title}
        >
          <motion.div
            ref={modalRef}
            data-lenis-prevent=""
            data-scroll-region=""
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 16, filter: "blur(3px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 8, filter: "blur(2px)" }
            }
            transition={{
              type: "spring",
              stiffness: 360,
              damping: 30,
              mass: 0.85,
            }}
            className="arch-canvas modal-scroll-contain relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  {HTLIFE_CASE_STUDY.subtitle}
                </span>
                <h3 className="mt-1 font-heading text-2xl font-normal text-foreground sm:text-3xl">
                  {HTLIFE_CASE_STUDY.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {HTLIFE_CASE_STUDY.track}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="min-h-[36px] shrink-0 rounded-lg border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground active:scale-95"
              >
                Close (Esc)
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-sm leading-relaxed text-foreground">
                <strong className="font-semibold text-accent">Role: </strong>
                {HTLIFE_CASE_STUDY.role}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <strong className="font-semibold text-foreground">Clinical Gap: </strong>
                {HTLIFE_CASE_STUDY.problem}
              </p>

              {/* Interactive Clinical Flow Pipeline */}
              <div className="rounded-2xl border border-border bg-muted/25 p-4">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-accent">
                  Interactive Continuity Pipeline (Select Stage)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {PIPELINE_NODES.map((node, idx) => {
                    const selected = idx === activeNodeIdx;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setActiveNodeIdx(idx)}
                        className={`relative rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? "border-accent/65 bg-accent/12 text-foreground"
                            : "border-border bg-card/60 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="htlifePipelineGlow"
                            transition={{ type: "spring", stiffness: 360, damping: 30 }}
                            className="absolute inset-x-3 top-0 h-[2px] rounded-full bg-accent"
                          />
                        )}
                        <span className="block font-mono text-[10px] text-accent">
                          {`STAGE 0${idx + 1}`}
                        </span>
                        <span className="mt-0.5 block font-mono text-xs font-semibold">
                          {node.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  <strong className="font-mono text-foreground">{activeNode.label}: </strong>
                  {activeNode.summary}
                </p>
              </div>

              <div className="border-t border-border pt-4">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-accent">
                  System Architecture
                </p>
                <ul className="divide-y divide-border">
                  {HTLIFE_CASE_STUDY.architecture.map((point, idx) => {
                    const highlighted = activeNode.matchIndices.includes(idx);
                    return (
                      <li
                        key={point}
                        className={`flex items-start gap-3 rounded-lg px-2 py-3 text-sm leading-relaxed transition-colors ${
                          highlighted
                            ? "bg-accent/8 text-foreground"
                            : "text-foreground/90"
                        }`}
                      >
                        <span className="mt-0.5 shrink-0 font-mono text-xs text-accent">
                          {`0${idx + 1}`}
                        </span>
                        <span>{point}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
