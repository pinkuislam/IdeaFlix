# VisionScript AI — Architecture Overview

This document describes the base project structure. No features are implemented
yet; this is the scaffolding only.

## Tech stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI:** shadcn/ui-compatible setup (`components.json`, `cn` helper)
- **Linting:** ESLint (`eslint-config-next`)

## Folder structure

```text
src/
├── app/
│   ├── (marketing)/        # Public marketing routes (landing page)
│   │   ├── layout.tsx
│   │   └── page.tsx        # "/"  landing placeholder
│   ├── (dashboard)/        # Authenticated app routes
│   │   ├── layout.tsx
│   │   └── dashboard/
│   │       └── page.tsx    # "/dashboard" placeholder
│   ├── api/                # Route handlers (empty placeholder)
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Tailwind + design tokens
├── components/             # Shared components
│   └── ui/                 # shadcn/ui primitives (generated here)
├── lib/                    # Utilities and integrations
│   ├── prompts/            # AI prompt definitions (placeholder)
│   ├── supabase/           # Supabase clients/helpers (placeholder)
│   └── utils.ts            # cn() class merge helper
└── types/                  # Shared TypeScript types
docs/                       # Project documentation
```

## Route groups

- `(marketing)` and `(dashboard)` are [route groups](https://nextjs.org/docs/app/building-your-application/routing/route-groups).
  They organize routes without affecting the URL path.
- The marketing landing page is served at `/`.
- The dashboard placeholder is served at `/dashboard`.

## Conventions

- Import alias: `@/*` maps to `src/*`.
- Use the `cn()` helper from `@/lib/utils` for conditional class names.
- Add shadcn/ui components into `src/components/ui` via the shadcn CLI.
