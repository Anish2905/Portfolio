"use client";

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { SITE_CONFIG, TERMINAL_COMMANDS } from "@/lib/constants";

type PaletteTab = "commands" | "shell";

interface CommandAction {
  id: string;
  label: string;
  group: string;
  hint: string;
  run: () => void;
}

interface ShellHistoryItem {
  command: string;
  output: string;
}

const TERMINAL_MAP = new Map<string, string>(Object.entries(TERMINAL_COMMANDS));

export function openCommandPalette(initialTab: PaletteTab = "commands") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("open-command-palette", { detail: { tab: initialTab } })
  );
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PaletteTab>("commands");
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Embedded Zsh shell state
  const [shellInput, setShellInput] = useState("");
  const [shellHistory, setShellHistory] = useState<ShellHistoryItem[]>([
    {
      command: "",
      output: '  Type "help" to inspect credentials, systems, honors, and stack.\n',
    },
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const searchRef = useRef<HTMLInputElement>(null);
  const shellRef = useRef<HTMLInputElement>(null);
  const shellBodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const jump = (hash: string) => {
      setOpen(false);
      const target = document.querySelector(hash);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    };

    return [
      {
        id: "jump-ai",
        label: "Jump to AI Workflow, MCP & Graphify",
        group: "Navigate",
        hint: "#ai-workflow",
        run: () => jump("#ai-workflow"),
      },
      {
        id: "jump-skills",
        label: "Jump to Technical Stack",
        group: "Navigate",
        hint: "#skills",
        run: () => jump("#skills"),
      },
      {
        id: "jump-exp",
        label: "Jump to Experience & Honors",
        group: "Navigate",
        hint: "#experience",
        run: () => jump("#experience"),
      },
      {
        id: "jump-projects",
        label: "Jump to Projects (HTLIFE, Sochi, CodeRAG)",
        group: "Navigate",
        hint: "#projects",
        run: () => jump("#projects"),
      },
      {
        id: "jump-contact",
        label: "Jump to Contact",
        group: "Navigate",
        hint: "#contact",
        run: () => jump("#contact"),
      },
      {
        id: "open-shell",
        label: "Open Interactive Zsh Shell Drawer",
        group: "Tools",
        hint: "whoami / exp",
        run: () => setTab("shell"),
      },
      {
        id: "toggle-theme",
        label: "Toggle Dark / Light Theme",
        group: "Preferences",
        hint: "Theme",
        run: () => {
          const isCurrentlyLight = document.documentElement.classList.contains("light");
          const nextLight = !isCurrentlyLight;
          document.documentElement.classList.toggle("light", nextLight);
          localStorage.setItem("theme", nextLight ? "light" : "dark");
          const meta = document.querySelector('meta[name="theme-color"]');
          if (meta) meta.setAttribute("content", nextLight ? "#f7f6f2" : "#050608");
          setOpen(false);
        },
      },
      {
        id: "copy-email",
        label: copiedEmail ? "Email Copied to Clipboard" : `Copy Email (${SITE_CONFIG.email})`,
        group: "Actions",
        hint: "Copy",
        run: () => {
          navigator.clipboard?.writeText(SITE_CONFIG.email);
          setCopiedEmail(true);
          setTimeout(() => setCopiedEmail(false), 1800);
        },
      },
      {
        id: "open-resume",
        label: "Open Resume (Google Docs)",
        group: "Links",
        hint: "External",
        run: () => {
          window.open(SITE_CONFIG.resume, "_blank", "noopener,noreferrer");
          setOpen(false);
        },
      },
      {
        id: "open-github",
        label: "Open GitHub Profile (Anish2905)",
        group: "Links",
        hint: "External",
        run: () => {
          window.open(SITE_CONFIG.github, "_blank", "noopener,noreferrer");
          setOpen(false);
        },
      },
    ];
  }, [copiedEmail]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSelectedIdx(0);
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onCustomOpen = (e: Event) => {
      const custom = e as CustomEvent<{ tab?: PaletteTab }>;
      setTab(custom.detail?.tab || "commands");
      setSelectedIdx(0);
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (tab === "commands") {
      searchRef.current?.focus();
    } else {
      shellRef.current?.focus();
    }
  }, [open, tab]);

  useEffect(() => {
    if (shellBodyRef.current) {
      shellBodyRef.current.scrollTop = shellBodyRef.current.scrollHeight;
    }
  }, [shellHistory]);

  const handlePaletteKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) =>
        filteredActions.length ? (i + 1) % filteredActions.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) =>
        filteredActions.length
          ? (i - 1 + filteredActions.length) % filteredActions.length
          : 0
      );
    } else if (e.key === "Enter") {
      const target = filteredActions.at(selectedIdx);
      if (target) {
        e.preventDefault();
        target.run();
      }
    }
  };

  const runShellCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    setCmdHistory((prev) => [...prev, trimmed]);
    setHistoryIdx(-1);

    if (lower === "clear") {
      setShellHistory([]);
      return;
    }

    const output =
      TERMINAL_MAP.get(lower) ??
      `  command not found: ${trimmed}. Type "help" for valid commands.\n`;
    setShellHistory((prev) => [...prev, { command: trimmed, output }]);
  };

  const handleShellKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      runShellCommand(shellInput);
      setShellInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length > 0 && historyIdx < cmdHistory.length - 1) {
        const next = historyIdx + 1;
        setHistoryIdx(next);
        setShellInput(cmdHistory.at(cmdHistory.length - 1 - next) ?? "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx > 0) {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setShellInput(cmdHistory.at(cmdHistory.length - 1 - next) ?? "");
      } else {
        setHistoryIdx(-1);
        setShellInput("");
      }
    }
  };

  const handleDialogKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  const activeOptionId = filteredActions.at(selectedIdx)?.id
    ? `palette-opt-${filteredActions.at(selectedIdx)?.id}`
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[11vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette and interactive shell"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      onKeyDown={handleDialogKeyDown}
    >
      <div ref={dialogRef} className="bezel-outer w-full max-w-2xl shadow-2xl">
        <div className="bezel-inner p-0!">
          {/* Header Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2" role="tablist" aria-label="Palette mode">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "commands"}
                onClick={() => setTab("commands")}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  tab === "commands"
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                Spotlight
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "shell"}
                onClick={() => setTab("shell")}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  tab === "shell"
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                Zsh Shell
              </button>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
              <span className="hidden sm:inline">Esc to close</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-border px-2.5 py-1 hover:text-foreground"
                aria-label="Close palette"
              >
                ×
              </button>
            </div>
          </div>

          {tab === "commands" ? (
            <div>
              <div className="border-b border-border px-4 py-3">
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIdx(0);
                  }}
                  onKeyDown={handlePaletteKey}
                  aria-label="Search spotlight commands"
                  aria-activedescendant={activeOptionId}
                  placeholder="Jump to section, toggle theme, open shell..."
                  className="w-full bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>

              <div
                role="listbox"
                aria-label="Spotlight commands"
                className="max-h-[340px] overflow-y-auto p-2"
              >
                {filteredActions.length === 0 ? (
                  <p className="px-3 py-6 text-center font-mono text-xs text-muted-foreground">
                    No matching commands. Switch to Zsh Shell to run terminal queries.
                  </p>
                ) : (
                  filteredActions.map((act, idx) => (
                    <button
                      key={act.id}
                      id={`palette-opt-${act.id}`}
                      role="option"
                      aria-selected={idx === selectedIdx}
                      type="button"
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={act.run}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        idx === selectedIdx
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="min-w-0 truncate font-medium">
                        {act.label}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-accent">
                        {act.hint}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap gap-1.5 border-b border-border bg-muted/40 px-4 py-2.5">
                {["whoami", "ai", "graphify", "skills", "exp", "projects", "honors", "certs", "clear"].map(
                  (cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => runShellCommand(cmd)}
                      className="min-h-[32px] rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:border-accent/60 hover:text-foreground"
                    >
                      {cmd}
                    </button>
                  )
                )}
              </div>

              <div
                ref={shellBodyRef}
                onClick={() => shellRef.current?.focus()}
                className="max-h-[320px] min-h-[250px] cursor-text overflow-y-auto p-4 font-mono text-xs"
              >
                {shellHistory.map((item, idx) => (
                  <div key={idx} className="mb-2">
                    {item.command && (
                      <div className="mb-1 flex items-center gap-2 text-foreground">
                        <span className="font-bold text-accent">&gt;</span>
                        <span className="font-semibold">{item.command}</span>
                      </div>
                    )}
                    <pre className="terminal-output">{item.output}</pre>
                  </div>
                ))}

                <div className="mt-2 flex items-center gap-2">
                  <span className="font-bold text-accent">&gt;</span>
                  <input
                    ref={shellRef}
                    type="text"
                    value={shellInput}
                    onChange={(e) => setShellInput(e.target.value)}
                    onKeyDown={handleShellKey}
                    aria-label="Zsh shell command input"
                    className="terminal-input"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="type 'help' or click a command pill..."
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
