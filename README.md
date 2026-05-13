# One design system, two apps

A reference repo exploring **how to define a design system once on the web and have a native (Expo) app pick up the same tokens automatically** — no manual duplication, no two-source drift.

It is built as a Twitter-clone monorepo so the design system has something real to skin. The clone itself is not the point; the **web → native token pipeline** is.

> Status: exploration / reference. Not intended for production. Useful as a starting point or as a worked example of one specific approach.

---

## TL;DR

- **Single source of truth** lives in the web app: `packages/ui/src/styles/globals.css` (Tailwind v4 `@theme` + CSS variables in `:root` / `.dark`).
- **A generator** (`scripts/generate-theme.mjs`) parses that CSS and writes typed TS + NativeWind config + a CSS-vars file into the Expo app's `src/generated/` directory.
- **Tokens are shared. Components are not.** Each platform has its own component layer because web (DOM + Base UI / shadcn) and native (RN primitives + `@rn-primitives/*`) can't realistically share implementations without a heavy abstraction.
- **Tailwind utility names line up across platforms.** `bg-muted`, `text-foreground`, `rounded-lg` mean the same thing on web and in NativeWind because the generator preserves CSS variable names.

```
┌──────────────────────────────────────────┐
│ packages/ui/src/styles/globals.css       │  ← edit here (the only place)
│   :root { --primary: oklch(...) }        │
│   :root { --spacing-three: 1rem }        │
│   .dark { --primary: oklch(...) }        │
└────────────────┬─────────────────────────┘
                 │  pnpm generate:theme
                 ▼
┌──────────────────────────────────────────┐
│ apps/app/src/generated/                  │
│   colors.ts            (hex, typed)      │
│   tokens.ts            (Spacing, Radius) │
│   tailwind-colors.js   (NativeWind)      │
│   theme-variables.css  (inlined into     │
│                         src/global.css)  │
└──────────────────────────────────────────┘
```

---

## Repo layout

```
apps/
  web/      Next.js 16 + Tailwind v4 + shadcn/ui + Base UI
  app/      Expo (React Native 0.83) + NativeWind 4 + @rn-primitives/*
packages/
  ui/             Web design system (shadcn-style components, globals.css)
  shared/         Cross-platform: types, dummy data, framework-agnostic utils
  eslint-config/  Shared ESLint config
  typescript-config/  Shared tsconfigs
scripts/
  generate-theme.mjs       The token generator (web globals.css → Expo files)
  pre-commit-theme.sh      Re-runs the generator when globals.css changes
```

- **What's shared via `@workspace/shared`:** `User` / `Post` types, dummy feed/user data, pure utility functions (`formatRelativeTime`, `formatNumber`). Both apps re-export from here so the feed never diverges.
- **What's shared via the generator (one-way, web → native):** all color, spacing, and radius tokens.
- **What's NOT shared:** component implementations. Each app has its own `Button`, `Avatar`, `Tabs`, etc., styled with the same token names.

---

## How the token pipeline works

`scripts/generate-theme.mjs` is intentionally small and readable (~400 lines, no deps). It does five things:

1. **Parses `globals.css`** — pulls every `--var: value` declaration from `:root` and `.dark`.
2. **Converts oklch → hex** for React Native, with proper OKLab → linear-sRGB conversion and binary-search chroma reduction when a color falls outside the sRGB gamut. This matches what the browser actually paints.
3. **Auto-discovers token groups** from variable prefixes. `--spacing-foo` becomes `Spacing.foo` in `tokens.ts`. Add a new prefix (`--shadow-*`, `--motion-*`) in globals.css and a new `Shadow` / `Motion` export materialises automatically — no generator changes needed.
4. **Emits a NativeWind tailwind config** that maps utility names to `var(--name)` so writing `className="bg-primary"` in React Native works the same as on the web.
5. **Patches `apps/app/src/global.css`** with `:root` and `@media (prefers-color-scheme: dark)` blocks below an `/* AUTO-GENERATED */` marker — everything above the marker stays user-editable.

Config lives at `apps/app/theme.config.json`. You can blocklist prefixes (the demo skips `--chart-*` and `--sidebar-*`) or specific variables.

Generated files are **committed**, not gitignored — the Expo build is self-contained and doesn't reach into the web app's source at build time.

---

## Day-to-day workflow

```bash
pnpm install                  # one-time
pnpm dev                      # runs web + Expo concurrently (turbo)
pnpm dev:web                  # just Next.js
pnpm dev:app                  # just Expo

pnpm generate:theme           # re-run the generator after editing globals.css
```

To change a color, spacing token, or radius scale:

1. Edit `packages/ui/src/styles/globals.css`.
2. Run `pnpm generate:theme` (or let the pre-commit hook do it).
3. Web hot-reloads via Tailwind. Expo picks up the new generated files on next reload.

**Install the pre-commit hook once** so generation stays automatic:

```bash
ln -sf ../../scripts/pre-commit-theme.sh .git/hooks/pre-commit
```

**Never edit `apps/app/src/generated/*` directly.** The header on each file is a reminder; the hook will overwrite you anyway.

---

## Findings

What this repo actually taught us. These are the parts worth absorbing before deciding to copy the approach.

### What worked

- **CSS variables as the source format is a good fit.** Designers and devs both understand `--primary: oklch(...)`. Tailwind v4's `@theme` block makes the same file the Tailwind config too, so there's no second config to keep in sync.
- **Auto-discovery beats manual mapping.** Earlier sketches had a manual token map. The current "scan `:root`, group by prefix" approach means adding a new token category never touches the generator — you just declare it in CSS and a new typed export appears.
- **Preserving variable names across platforms removes mental translation.** `bg-muted` means the same thing on web and Expo. Designers writing class names on a Figma reference can hand them straight to either codebase.
- **Generated files in git, hook-driven regeneration.** This avoids the classic "works on my machine because I forgot to run the codegen" trap. CI/Expo never needs Node-side codegen at build time.
- **Splitting `@workspace/shared` (types/data/utils) from `@workspace/ui` (web components)** keeps the shareable stuff actually shareable. Pure functions and types cross the platform boundary cleanly; DOM-bound components don't.

### What didn't work (or we deliberately walked away from)

- **Sharing component implementations.** We tried, briefly. Base UI / shadcn components are DOM-first: they assume `button`, `div`, `:hover`, `aria-*`, focus rings, etc. React Native primitives are `Pressable` / `View` / `Text` with no hover, different event names, and a different layout engine. Bridging this needs either Tamagui-style universal components or a heavy custom abstraction. We chose to duplicate components and only share the tokens. Two small component libraries that look the same is cheaper than one shared library full of platform forks.
- **oklch directly in React Native.** RN doesn't parse oklch. Naively stripping it to a fallback hex loses dark-mode fidelity. The generator does the proper conversion (with gamut mapping) so the hex you get is what Chrome would actually render.
- **One-directional flow.** Web → native works. There is no story yet for a native-first design decision propagating back. For this exploration we accepted that web is the design source.

### Limitations to be honest about

- **Component duplication scales linearly with component count.** Fine here (~10 components per side); painful past a certain size.
- **Only colors, spacing, and radius are crossed over.** Typography (font families, sizes, weights, line heights), shadows, and motion tokens are NOT yet generated. The generator already scaffolds arbitrary numeric prefix-groups, so extending typography would be mechanical — just hasn't been done.
- **No visual regression testing.** Generation correctness is eyeballed. Adding Chromatic / a screenshot diff would close this gap.
- **The pre-commit hook is opt-in** (manual `ln -sf` once per checkout). Easy to forget on a fresh clone. CI could enforce by re-running the generator and failing if the diff is non-empty.
- **No design-tool integration.** Tokens are authored as CSS. A natural next step is generating `globals.css` itself from Figma variables / Token Studio, making CSS an intermediate format rather than the source.

### When this approach is the right fit

- Small/medium design system where you can afford two component implementations.
- Web is the primary platform and native is a follower.
- You want zero runtime / build-time coupling between the two apps.

### When to reach for something heavier instead

- Many components, or many platforms (web + iOS + Android + tvOS …) → look at Tamagui / Unistyles / a true universal component layer.
- Native is the primary platform → invert the source-of-truth direction, or author tokens in a design-tool-first format and generate both web CSS and native TS from it.

---

## Try it

```bash
pnpm install
pnpm dev:web      # http://localhost:3000  (Cmd/Ctrl+D toggles dark mode)
pnpm dev:app      # Expo dev server; open in iOS sim, Android, or Expo Go
```

Then edit `packages/ui/src/styles/globals.css` — change `--primary` to something obviously different (e.g. `oklch(0.7 0.2 30)`), run `pnpm generate:theme`, and watch both apps pick it up.
