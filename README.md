# Anish Sharma — Portfolio

Personal engineering portfolio built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and a custom **WebGL GLSL (`Iridescent Silk`)** canvas.

## Highlights

- **Full-Page `Iridescent Silk` WebGL Shader** — Custom domain-folded thin-film interference shader across Dark & Light modes (`ThemeToggle`).
- **Editorial Typography & Architectural Surfaces** — `Instrument Serif`, `Plus Jakarta Sans`, and `JetBrains Mono` paired with `DoubleBezel`, glass spotlight cards, and active scroll-spy navigation.
- **Interactive `Cmd+K` Spotlight & Zsh Shell** — Keyboard-first palette supporting section jumps, theme toggle, email copy, and terminal inspection commands (`whoami`, `ai`, `graphify`, `skills`, `exp`, `projects`, `honors`).
- **AI-Native Engineering Showcase** — Highlights multi-agent workflows (`Claude Code`, `Antigravity CLI`, `OpenAI Codex`), `Graphify` AST codebase graphs, reusable `SKILL.md` harnesses, and MCP integrations.
- **Featured Builds** — `HTLIFE` (`Health-a-thon '26 Top 150` interactive case study), live `Sochi` PWA (`Shuffle Deck` preview), `CodeRAG`, `CareerFlow`, `Nebula Player`, and `PCOSVision`.

## Running Locally

Requires Node.js `>=20.9.0`.

```bash
npm install
npm run dev
```

## Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
npx playwright test
```
