# JSON Formatter Web App

## Project Overview

A Next.js web application that formats and prettifies JSON input. The app attempts to make JSON readable even when the input is malformed or partially invalid — gracefully handling edge cases rather than throwing errors.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Package Manager**: npm

## Project Structure

```
json-formatter/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main page (formatter UI)
│   └── globals.css         # Global styles
├── components/
│   ├── JsonEditor.tsx      # Input textarea with line numbers
│   ├── JsonOutput.tsx      # Formatted output with syntax highlighting
│   └── Toolbar.tsx         # Format / Copy / Clear buttons
├── lib/
│   └── formatter.ts        # Core formatting logic (handles malformed JSON)
├── public/
├── CLAUDE.md
├── package.json
└── tsconfig.json
```

## Core Feature: Smart JSON Formatter (`lib/formatter.ts`)

The formatter should try multiple strategies in order:

1. **Strict parse** — `JSON.parse()` → re-serialize with `JSON.stringify(obj, null, 2)`
2. **Lenient parse** — attempt to fix common issues before parsing:
   - Trailing commas (`,}` / `,]`)
   - Single quotes → double quotes
   - Unquoted keys
   - JavaScript-style comments (`//`, `/* */`)
3. **Best-effort indent** — if all parse attempts fail, apply indentation heuristics based on `{`, `}`, `[`, `]` bracket depth without parsing
4. Return result with a `{ formatted: string, strategy: 'strict' | 'lenient' | 'heuristic' | 'raw', warnings: string[] }` shape

## UI Behavior

- **Split-pane layout**: Input on the left, formatted output on the right
- **Real-time formatting**: Format on input change (debounced ~300ms) OR on button click
- **Status indicator**: Show which strategy was used (strict / lenient / heuristic)
- **Warnings banner**: Display any auto-fix warnings (e.g., "removed 3 trailing commas")
- **Copy button**: Copy formatted output to clipboard
- **Line numbers**: Both panes show line numbers
- **Error state**: If even heuristic formatting fails, show the original input with a clear error message — never crash

## Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Type check
npm run type-check

# Lint
npm run lint
```

## Key Design Decisions

- **Never show a blank output** — always return something, even if it's the raw input
- **Transparency** — always tell the user which formatting strategy was used
- **No external JSON libraries required** — use native `JSON.parse` + custom repair logic
- **Accessible** — keyboard navigable, screen-reader friendly labels on all controls

## Development Notes

- App Router is used (not Pages Router)
- Server Components for layout; Client Components (`"use client"`) for interactive editor
- Tailwind for styling — no CSS-in-JS
- Keep `lib/formatter.ts` pure (no React dependencies) so it's independently testable
