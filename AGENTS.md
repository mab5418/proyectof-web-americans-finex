<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Repository map

- Single JavaScript App Router application. The `/` route is `src/app/page.js`; root metadata and Geist fonts live in `src/app/layout.js`; global styles and Tailwind theme tokens live in `src/app/globals.css`. The README's `app/page.js` path is boilerplate—the actual path includes `src/`.
- `@/*` imports resolve to `./src/*` via `jsconfig.json`.

## Commands

- Use npm (`package-lock.json` is the only lockfile): `npm ci` for a clean install and `npm run dev` for development.
- Lint with `npm run lint` (ESLint directly, not `next lint`). For a focused check: `npm run lint -- src/app/page.js` or replace that path with the files changed.
- Verify production output with `npm run build`. There is no test runner or standalone typecheck script configured.

## Next.js and styling constraints

- `cacheComponents` and `partialPrefetching` are both enabled in `next.config.mjs`. With Cache Components, data is dynamic by default and caching is explicit with `use cache`; do not add legacy `dynamic`, `revalidate`, `fetchCache`, `dynamicParams`, or `runtime` route exports. Follow `node_modules/next/dist/docs/app/guides/migrating-to-cache-components.md`, including its Suspense guidance for request-time data.
- Partial Prefetching changes `<Link prefetch>` behavior. Consult `node_modules/next/dist/docs/app/guides/adopting-partial-prefetching.md` before changing prefetch props or moving URL-dependent data across Suspense boundaries.
- Tailwind CSS 4 is wired through both `@import "tailwindcss"` in `globals.css` and the `@tailwindcss/turbopack` CSS rule in `next.config.mjs`; keep them together. Colors and fonts are mapped in `@theme inline`, and the current dark palette follows `prefers-color-scheme`, not a class-based theme toggle.
