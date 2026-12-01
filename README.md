# Sano Sansar

Website for **Sano Sansar**, a non-profit organization.

## Tech stack

- [Next.js](https://nextjs.org) (App Router, `src/` directory) with TypeScript in strict mode
- [Tailwind CSS v4](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) (default tokens)
- [GSAP](https://gsap.com) with `@gsap/react` and ScrollTrigger
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [Lucide React](https://lucide.dev) icons
- ESLint and Prettier
- [Bun](https://bun.sh) as the package manager

## Getting started

Requirements: Bun 1.2 or newer and Node.js 20.9 or newer.

```bash
bun install
bun run dev
```

Open http://localhost:3000.

Optional environment variable (used for `metadataBase`, canonical URLs and Open Graph):

```bash
# .env.local
NEXT_PUBLIC_SITE_URL=https://example.org
```

## Scripts

| Command                | Description                                  |
| ---------------------- | -------------------------------------------- |
| `bun run dev`          | Start the development server                 |
| `bun run build`        | Create a production build                    |
| `bun run start`        | Serve the production build                   |
| `bun run lint`         | Run ESLint                                   |
| `bun run lint:fix`     | Run ESLint and apply automatic fixes         |
| `bun run typecheck`    | Generate route types and run `tsc --noEmit`  |
| `bun run format`       | Format all files with Prettier               |
| `bun run format:check` | Check formatting without writing changes     |
| `bun run check`        | Run lint, type checking and the format check |

## Project structure

```text
public/
  images/{brand,hero}/   Static images
  icons/                 Static icons
  fonts/                 Self-hosted font files
src/
  app/                   Routes, root layout, global CSS
  components/
    ui/                  shadcn/ui components (added on demand)
    layout/              Site-wide layout pieces (header, ...)
    shared/              Reusable components used across features
    animations/          Reusable animation components
  features/<feature>/    Feature-specific components and logic
  providers/             Client-side context providers
  hooks/                 Reusable React hooks
  config/site.ts         Central site configuration
  constants/             Shared constants
  lib/                   Utilities (`cn`, GSAP setup)
  types/                 Shared TypeScript types
```

## Conventions

- Components are **Server Components** by default. Add `"use client"` only when a component needs state, effects, browser APIs or animation.
- Import GSAP, plugins and `useGSAP` **only from `@/lib/gsap`**, which registers plugins once. Use `useGSAP` with a `scope` ref for scoped animations that clean up automatically.
- Smooth scrolling is provided by `SmoothScrollProvider` in the root layout. Use `useLenis()` to get the Lenis instance (for example `lenis?.scrollTo(...)`). It returns `null` when the user prefers reduced motion.
- Add shadcn/ui components only when needed: `bunx --bun shadcn@latest add <component>`.
- Use `bun` for every install and script.
