# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start development server (Next.js)
npm run build     # Production build
npm run lint      # Run ESLint
```

No test suite is configured. Use `npm run build` to catch TypeScript/compilation errors (note: `ignoreBuildErrors: true` in next.config.mjs suppresses TS errors at build time).

## Architecture

3-step user workflow: **ProductImport → HookSelection → VideoGeneration**, orchestrated in `app/page.tsx` via `currentStep` state passed down to each component.

### API Routes

| Route | Purpose | Key service |
|---|---|---|
| `POST /api/generate-scripts` | Generate 3 viral ad scripts | OpenAI GPT-4o (JSON mode) |
| `POST /api/generate-audio` | Standalone TTS (unused in pipeline) | ElevenLabs |
| `POST /api/generate-video` | Full pipeline, **streams via SSE** | ElevenLabs → Fal.ai → Kling → Creatomate |

### Video Generation Pipeline (`app/api/generate-video/route.ts`)

Sequential 4-step pipeline, streamed to the client via Server-Sent Events:
1. ElevenLabs TTS → ArrayBuffer MP3
2. Upload to Fal.ai storage → public audio URL
3. Fal.ai Kling v1.6 (`fal-ai/kling-video/v1.6/standard/text-to-video`) — 9:16, 5s
4. Creatomate render — Background (Kling video) + Text-to-Speech (ElevenLabs audio) layers

SSE messages use `type: "status"` (step progress), `type: "complete"` (final URL), `type: "error"`.
`maxDuration = 300` — requires Vercel Pro to exceed the 60s default.

### Client SSE Parsing (`components/video-generation.tsx`)

Consumes the SSE stream from `/api/generate-video`. Parses `data:` lines, maps step numbers to the 4 progress indicators, and handles video URL on `complete` event.

## Environment Variables

```
OPENAI_API_KEY
ELEVENLABS_API_KEY
CREATOMATE_API_KEY
CREATOMATE_TEMPLATE_ID   # default: 2154a32c-9b31-4019-9937-a12a40a12dfb
FAL_KEY                  # https://fal.ai/dashboard/keys
```

## Styling Conventions

- Dark mode is forced globally via `html.dark` in `app/layout.tsx` — do not add light-mode variants.
- Color palette uses OKLCH: background `oklch(0.10 0.015 280)`, primary `oklch(0.65 0.25 290)` (violet).
- All CSS variables are defined in `app/globals.css` under `.dark`.
- Use `cn()` from `lib/utils.ts` (clsx + tailwind-merge) for conditional class names.
- UI primitives live in `components/ui/` (shadcn/ui, new-york style).

## Key Conventions

- Package manager: **npm** (not pnpm/yarn).
- Path alias `@/` maps to the project root.
- React Server Components are enabled; API routes are in `app/api/`.
- `next.config.mjs` disables image optimization and suppresses TS build errors.
