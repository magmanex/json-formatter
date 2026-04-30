# JSON Formatter

A fast, browser-based JSON formatter that handles malformed input gracefully — it always returns something useful, even when the JSON is broken.

## Features

- **Smart formatting** — tries multiple repair strategies before giving up
- **Real-time output** — formats as you type (300ms debounce)
- **Syntax highlighting** — keys, strings, numbers, and booleans colored distinctly
- **Line numbers** — on both input and output panes
- **Warnings banner** — shows exactly what was auto-fixed
- **Copy to clipboard** — one click to copy the formatted result
- **Never crashes** — always returns output, even for completely invalid input

## Formatting Strategies

The formatter tries each strategy in order, falling back if the previous one fails:

| Strategy | Badge | When used |
|---|---|---|
| **Strict** | 🟢 green | Valid JSON — parsed and re-serialized cleanly |
| **Lenient** | 🟡 yellow | JSON with fixable issues (see below) |
| **Heuristic** | 🟠 orange | Unparseable — indented by bracket depth |
| **Raw** | 🔴 red | Completely unrecognizable input |

### Auto-fixes applied in Lenient mode

- Trailing commas — `,}` / `,]`
- Single-quoted strings — `'foo'` → `"foo"`
- Unquoted keys — `{ foo: 1 }` → `{ "foo": 1 }`
- JavaScript comments — `//` and `/* */`

## Tech Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Other Commands

```bash
npm run build       # production build
npm run type-check  # TypeScript check
npm run lint        # ESLint
```

## Project Structure

```
├── app/
│   ├── layout.tsx        # Root layout + metadata
│   ├── page.tsx          # Entry point
│   └── globals.css       # Tailwind directives
├── components/
│   ├── FormatterPage.tsx # Main client component, state + debounce
│   ├── JsonEditor.tsx    # Input pane with line numbers
│   ├── JsonOutput.tsx    # Output pane with syntax highlighting
│   └── Toolbar.tsx       # Format / Copy / Clear + strategy badge
└── lib/
    └── formatter.ts      # Core formatting logic (no React dependencies)
```

## Design Decisions

- `lib/formatter.ts` is pure TypeScript with no React imports — independently testable
- No external JSON repair libraries — native `JSON.parse` + custom repair logic only
- Server Components for layout; Client Components only where interactivity is needed
