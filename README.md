# VisionScript AI

A Next.js App Router SaaS starter for **VisionScript AI**. This repository
contains only the base project structure — landing page placeholder, dashboard
placeholder, and a shadcn/ui-compatible setup. No product features are
implemented yet.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [ESLint](https://eslint.org/)
- [shadcn/ui](https://ui.shadcn.com/)-compatible configuration

## Requirements

- Node.js 18.18+ (Node 20+ recommended)
- npm (this project uses `package-lock.json`)

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page.
The dashboard placeholder is available at
[http://localhost:3000/dashboard](http://localhost:3000/dashboard).

## Available scripts

| Script          | Description                       |
| --------------- | --------------------------------- |
| `npm run dev`   | Start the development server      |
| `npm run build` | Create a production build         |
| `npm run start` | Run the production build          |
| `npm run lint`  | Run ESLint                        |

## Adding shadcn/ui components

The project is preconfigured (`components.json`, `cn()` helper, design tokens).
Generated components are placed in `src/components/ui`:

```bash
npx shadcn@latest add button
```

## Project structure

```text
src/
├── app/
│   ├── (marketing)/        # Public routes — landing page ("/")
│   ├── (dashboard)/        # App routes — dashboard ("/dashboard")
│   ├── api/                # Route handlers (placeholder)
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Tailwind + design tokens
├── components/
│   └── ui/                 # shadcn/ui primitives
├── lib/
│   ├── prompts/            # AI prompt definitions (placeholder)
│   ├── supabase/           # Supabase helpers (placeholder)
│   └── utils.ts            # cn() helper
└── types/                  # Shared TypeScript types
docs/                       # Project documentation
```

See [`docs/architecture.md`](./docs/architecture.md) for more detail.
