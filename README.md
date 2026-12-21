# Andres Ortiz — Systems Reel 2026

A brutalist, motion-first portfolio. The page is cut like a motion reel: a
viewfinder HUD (scroll-driven timecode, live FPS, a 128 BPM beat, scene
counter), eleven scenes and one continuous scroll. It also plays like one: press
play and it runs by itself, with a chapter timeline and ← / → between scenes.

And it re-edits itself. **Director's cut** reads a job post and cuts a film of
the work that answers it (below).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

## Director's cut

Paste a job post, or pick a role, and the reel:

1. reads it and lights up every requirement it can answer;
2. plays up to six takes: the requirement set in type, filling the frame, then
   the same points become the project that proves it;
3. ends on a shot list: each requirement with its evidence and source, what the
   post asks for that isn't in the reel, an email ready to send and a link.

The matching is a word search in the visitor's browser (`app/lib/brief.ts`): no
model, no network, same post, same cut. The post is never sent or stored; a
shared link (`/?cut=mcp.rust.aws`) carries only skill ids.

To add or change an answer, edit `director.skills` in `app/lib/content.ts` (both
languages) and its search terms and figure in `RULES` in `app/lib/brief.ts`.
Every `proof` should be something the rest of the site, or a repository, backs up.

## Stack

Next.js 16 (App Router) · React 19 · Three.js via React Three Fiber + drei ·
GSAP ScrollTrigger · Lenis · Tailwind CSS 4 · Archivo (variable width 62–125%)
and JetBrains Mono, self-hosted through Fontsource.

## Scenes

| # | Scene | What moves |
|---|-------|------------|
| 00 | Slate loader | Clapperboard counts to 100 while the statue and fonts load, claps, wipes up |
| 01 | Title | 1-bit Bayer-dithered statue that flies together out of 87,547 triangles and turns to dust as you scroll; text rings, name stretching 125% → 62% |
| 02 | Kinetic type | Seven rows of one word; scroll velocity drives skew and an SVG motion blur |
| 03 | The record | Odometer digits scrubbed by scroll, vertical motion blur |
| 04 | Profile | Halftone portrait shader with an RGB-split lens under the pointer |
| 05 | Selected work | Pinned stage with six procedural 3D figures (khipu, seeded maze, house, apply grid, UI layers, service mesh) |
| 06 | Method | Variable-font width wave on the title |
| 07 | Context | Token bars filling a 200k window, direct vs through the gateway |
| 08 | Lab | Experiment notebook accordion |
| 09 | Lineage | Horizontal edit timeline with a playhead |
| 10 | Harness | RFC-style task packet typed out on scroll |
| 11 | Handshake | Contact, then end credits and "Fin." |

## Languages

English at `/`, Spanish at `/es`, each rendered on the server in its own language.
The EN / ES switch sits in the top-right of the HUD (and in the scene index); it
cuts over behind an acid wipe, updates the address and keeps you at the same
point of the same scene. A visitor's choice is remembered in `localStorage`; on a
first visit to `/`, Spanish-language browsers get Spanish.

All copy lives in `app/lib/content.ts` as two dictionaries; `es` is typed as
`typeof en`, so a missing translation fails the build.

## Pages and SEO

| Route | |
|-------|---|
| `/`, `/es` | the reel |
| `/work/[slug]`, `/es/proyectos/[slug]` | a case file per project, with its own share card |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/llms.txt` | generated from the same content |

Every page has its own title, description, canonical, `hreflang` pair and JSON-LD
(`app/lib/seo.ts`). The public address comes from Vercel's production domain at
build time; set `NEXT_PUBLIC_SITE_URL` to override it.

## Sound

Every sound is synthesised with Web Audio at runtime — no audio files. It is off
until the visitor switches it on (bottom right of the HUD); the choice is
remembered. A click track runs on the same 128 BPM grid as the HUD squares (a kick joins on the downbeat while you
scroll), and scenes add one-shots: the slate clap, hover ticks and clicks,
camcorder beeps between scenes, tape cuts between projects, a thump on each
kinetic-type word, odometer ticks, the overflow alarm and the language wipe.

## Layout

- `app/lib/content.ts` — all copy, in English and Spanish
- `app/lib/i18n.tsx` — the language store (`useT()`, `setLocale()`)
- `app/lib/site.ts`, `seo.ts` — addresses, metadata and structured data
- `app/lib/player.ts` — play / pause for the whole page
- `app/lib/brief.ts` — reads a job post and picks the takes
- `app/lib/sound.ts` — the Web Audio engine (`sound.toggle()`, one-shots, the click track)
- `app/icon.svg`, `favicon.ico`, `apple-icon.png` — the viewfinder + REC mark
- `app/(en)/`, `app/(es)/` — one root layout per language, so `lang` is right in the served HTML
- `app/components/director/` — the director's cut: brief, scan, film, shot list
- `app/lib/reel.ts` — shared scroll/pointer state, the beat clock, one-shot signals
- `app/components/sections/` — one file per scene
- `app/components/case/` — case files
- `app/components/three/` — WebGL: hero, portrait and work canvases, shared dither shaders, and the point stage that turns words into figures (`PointStage.tsx`, `pointClouds.ts`)
- `public/og.png`, `public/figures/` — the share card, and stills of every figure for browsers without WebGL
- `public/statue.glb` — the statue, textures stripped, simplified to ~88k triangles and meshopt-compressed (375 KB)

Every canvas stops rendering when it leaves the viewport or is covered, and drops its resolution if the machine can't hold 40 FPS. `prefers-reduced-motion` turns off smooth scrolling and the scroll-driven type animations, and takes the director's cut straight to its shot list. Without WebGL, stills stand in for the 3D.
