<p align="center">
  <img src="docs/assets/banner.svg" alt="Lumina Atelier Booth — Rusdi &amp; Risa Wedding Digital Photo Booth" width="100%" />
</p>

<p align="center">
  <img alt="Runtime Bun" src="https://img.shields.io/badge/Bun-1.3.6-1B1815?style=flat-square&logo=bun&logoColor=FDFBF7" />
  <img alt="Vite 8 Rolldown" src="https://img.shields.io/badge/Vite-8.4_Rolldown-7A5C30?style=flat-square&logo=vite&logoColor=FDFBF7" />
  <img alt="React 19.3" src="https://img.shields.io/badge/React-19.3-1B1815?style=flat-square&logo=react&logoColor=D4B47A" />
  <img alt="TypeScript 7.1" src="https://img.shields.io/badge/TypeScript-7.1_Strict-7A5C30?style=flat-square&logo=typescript&logoColor=FDFBF7" />
  <img alt="Tailwind CSS v4.3" src="https://img.shields.io/badge/Tailwind_CSS-4.3_Oxide-1B1815?style=flat-square&logo=tailwindcss&logoColor=D4B47A" />
  <img alt="Biome 2.6" src="https://img.shields.io/badge/Biome-2.6-7A5C30?style=flat-square&logo=biome&logoColor=FDFBF7" />
  <img alt="Vitest 5.1" src="https://img.shields.io/badge/Vitest-37_Passed-3D543E?style=flat-square&logo=vitest&logoColor=FDFBF7" />
  <img alt="PWA Offline-First" src="https://img.shields.io/badge/PWA-Offline_First-1B1815?style=flat-square&logo=pwa&logoColor=D4B47A" />
</p>

<p align="center">
  <strong>Offline-first, 60 FPS, 300 DPI editorial wedding digital photo booth system for Rusdi &amp; Risa.</strong><br />
  Engineered with Hybrid Feature-Sliced Design (FSD), Atomic Design, 3-Tier Design Tokens, WebGL2 shaders, and dedicated Web Workers.
</p>

---

## Overview

**Lumina Atelier Booth (R&amp;R Edition)** is a kiosk-first Progressive Web App designed to behave like a bespoke gallery portrait station rather than a generic web utility. It supports portrait kiosks (`1080×1920`), landscape kiosks / iPad Pro (`1920×1080`), and 4K ballroom projectors (`3840×2160`).

### Design Philosophy & Craft Principles

- **Dual-Mode Venue Calibration** — Switch live between `ivory-atelier` (daylight akad / garden) and `ballroom-nocturne` (evening reception) without reloading.
- **Darkroom Viewport Isolation** — Capture screens (`04–05`) lock chrome to neutral obsidian (`#11100E`) regardless of venue theme to avoid color cast on guests' faces.
- **3-Tier Design Tokens** — Single source of truth flowing from `primitive.tokens.json` to `semantic.tokens.json` to `component.tokens.json`, verified against **WCAG 2.2 AA/AAA** (`16.4:1` light, `16.8:1` dark primary ink contrast).
- **Tactile Material Grounds & Taste-FX** — Cotton rag paper grain, obsidian linen weave, architectural fluted glass veil (`FX-01`), ambient WebGL2 champagne silk folds (`FX-02`), and top-edge countdown spotlight (`FX-06`) with automatic GPU tier degradation.
- **Offline-First & Zero Data Loss** — Every captured raw slot and rendered 300 DPI composite persists immediately to `IndexedDB` (`Dexie v4`) prior to delivery.
- **Strict Modularity** — `218` focused source files across FSD layers; the largest file is `239` lines with zero monolithic modules.

---

## System Architecture

```mermaid
flowchart LR
  subgraph Kiosk["Primary Kiosk PWA (React 19.3 + TanStack Router)"]
    FSM["XState v5 Session FSM\n(11 deterministic states)"]
    CAM["Camera Engine\n(WebRTC + Demo Studio Fallback)"]
    GL["WebGL2 Pipeline\n(10 Real-Time Filters + Taste-FX)"]
    STUDIO["Creative Studio\n(React-Konva + perfect-freehand)"]
  end

  subgraph Workers["Off-Main-Thread Workers (Comlink)"]
    W1["canvasRender.worker.ts\n(OffscreenCanvas 300 DPI)"]
    W2["gifEncoder.worker.ts\n(modern-gif Boomerang)"]
    W3["zipArchive.worker.ts\n(fflate Emergency ZIP)"]
  end

  subgraph Local["Local-First Vault & Outputs"]
    DB[("IndexedDB\n(Dexie v4)")]
    WALL["Live Wedding Wall\n(/live-wall • 4K Masonry)"]
    BRIDGE["Local Print Bridge\n(ws://127.0.0.1:4820)"]
  end

  FSM --> CAM --> GL --> STUDIO
  STUDIO --> W1 --> DB
  CAM --> W2 --> DB
  DB --> W3
  DB --> WALL
  W1 --> BRIDGE
```

---

## Application Routes & Core Capabilities

| Route | View | Description |
| :--- | :--- | :--- |
| **`/`** | Guest Kiosk (`01`–`09`) | Complete zero-friction portrait flow: Attract Mirror, Mode Selection, 16-Template Fanned/Grid Gallery, Live WebGL2 Capture, Selective Single-Slot Retake, Lazy-Loaded Konva Creative Studio, 300 DPI Render, Silent Print + Monogram QR (`uqr` ECC-H), and Silk-Fold Farewell with full ObjectURL revocation. |
| **`/live-wall`** | Live Wedding Wall (`4K`) | Ballroom projector display with `SilkFoldsBackdrop`, real-time `BroadcastChannel` ingestion, editorial masonry grid, and auto-rotating featured guest wish spotlight. |
| **`/admin`** | Operator / WO Console | Hidden behind a **5-tap** activation on the `R&R` monogram crest and rate-limited PIN pad (default demo PIN: `2912`, 30s lockout after 5 failed attempts). Includes 5 tabs: **Health**, **Printer & Paper**, **Theme & Frames**, **Session Gallery** (reprint + wall moderation), and **Sync & Export** (one-click Emergency `.ZIP`). |

### Capture Modes

- **Classic Strip `2×6`** — 3 or 4 vertical poses, automatically duplicated side-by-side onto a `1200×1800 px` 4R sheet for dye-sub auto-cut printers.
- **Signature `4R`** — Portrait (`1200×1800 px`) and landscape (`1800×1200 px`) editorial, newspaper, Polaroid, heritage, and guestbook keepsake formats.
- **Boomerang GIF** — Burst capture encoded into a ping-pong animated GIF via `gifEncoder.worker.ts`.
- **15s Video Greeting** — Digital guestbook recording via `MediaRecorder` for the couple's private archive.

---

## Official 16-Template Collection (300 DPI)

All 16 templates are declarative TypeScript presets validated at load time by **Zod v4** and an automated **36px safe-zone print audit**.

| Category | Templates | Format & Highlights |
| :--- | :--- | :--- |
| **Classic Luxury** | `Ivory & Gold Atelier` • `Nocturne Ballroom Luxe` • `Silk Ribbon Monogram` | Double champagne brass hairline frames, arch slots, 2×6 & 4R |
| **Editorial Print** | `The Rusdi & Risa Times` • `Atelier Vogue Cover` • `Minimalist Swiss Gallery` | Broadsheet masthead + halftone, full-bleed cover scrim + barcode, 2×2 Swiss grid |
| **Heritage & Botanical** | `Botanical Sage Garden` • `Nusantara Modern Heritage` • `Archway Terrace Floral` | Eucalyptus sprigs, procedural `14%` batik kawung motif, terrace arch |
| **Analog & Instant** | `Polaroid Instant Memory` • `35mm Analog Film Roll` • `Sepia Heirloom Postcard` | Classic chin signature zone, sprocket holes + light leak, vintage postage stamp |
| **Modern Fun & Keepsake** | `Romantic Scrapbook Collage` • `Y2K Chrome & Sparkle` • `Duotone Pop Editorial` • `Guestbook Signature Card` | Tilted washi-tape layout, metallic sparkles, 4-quadrant duotone, 6-line ruled wish card |

---

## Directory Structure (`frontend/src/`)

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── manifest.webmanifest
├── src/
│   ├── app/          (18 files)  Bootstrap, 6 Providers, TanStack Router, KioskOrchestrator, Styles
│   ├── pages/        (27 files)  Screens 01–09, LiveWallPage, 5-tab AdminConsolePage
│   ├── widgets/      (14 files)  KioskHeader, CameraStage, TemplateGallery, KonvaStudio, PrintShare, Masonry, HealthMatrix
│   ├── features/     (41 files)  session-fsm, camera-engine, webgl-filters, taste-fx-overlays, sticker-props,
│   │                             signature-guestbook, slot-retake, boomerang-recorder, video-greeting,
│   │                             highres-exporter, print-dispatcher, qr-delivery, offline-sync-queue, admin-diagnostics
│   ├── entities/     (39 files)  photobooth-template (16 presets + 300 DPI renderer), wedding-event,
│   │                             photo-session, photo-asset, print-job, guest-wish
│   ├── shared/       (75 files)  design-system (3-tier tokens + WCAG auditor), ui (atoms/molecules/organisms/templates),
│   │                             fx (GLSL shaders + tactile grounds), copy (ID/EN), contracts (Zod v4), lib (Dexie, Audio, Bus, GC)
│   └── workers/      ( 4 files)  canvasRender.worker.ts, gifEncoder.worker.ts, zipArchive.worker.ts
└── tests/            (20 files)  Unit, component, and end-to-end orchestrator integration suites
```

---

## Runtime & Toolchain

| Layer | Technology | Version | Role |
| :--- | :--- | :--- | :--- |
| **Runtime & Package Manager** | **Bun** | `1.3.6` | Ultra-fast dependency install and script runner |
| **Build & Bundler** | **Vite (Rolldown)** | `8.4.6` | Rust-powered bundling, HMR, and ES module workers |
| **UI Library** | **React + React DOM** | `19.3.1` | Concurrent UI, lazy routes, zero-bloat component tree |
| **Language** | **TypeScript** | `7.1.2` | Strict static typing with `#/*` FSD subpath imports |
| **CSS Engine** | **Tailwind CSS (Oxide)** | `4.3.5` | CSS-first `@theme` token bridge with zero runtime overhead |
| **Linter & Formatter** | **Biome** | `2.6.12` | Rust formatter/linter (`246` files checked in `~75 ms`) |
| **State & Routing** | **XState • Zustand • TanStack Router/Query** | `5.33` / `5.1` / `1.172` | Deterministic FSM, ephemeral slices, typed routes |
| **Graphics & Media** | **WebGL2 • Konva • perfect-freehand • modern-gif** | Native / `10.14` / `1.2` / `2.1` | 60 FPS live filters, interactive studio, vector signatures, GIF |
| **Data & Offline** | **Dexie • Zod • fflate • uqr** | `4.4` / `4.6` / `0.8` / `0.1` | Relational IndexedDB, schema validation, ZIP export, QR SVG |
| **Testing** | **Vitest • Testing Library** | `5.1.2` / `16.3` | Unit, component, and integration verification |

---

## Quick Start

```powershell
# Navigate to frontend directory
cd frontend

# Install dependencies with Bun
bun install

# Start development server (accessible on LAN)
bun run dev
```

### Available Scripts

| Command | Purpose |
| :--- | :--- |
| `bun run dev` | Start Vite 8 dev server with `--host` for tablet/kiosk LAN testing |
| `bun run typecheck` | Run strict TypeScript 7 type checking (`tsc --noEmit`) |
| `bun run lint` | Check formatting, imports, and A11y rules via Biome |
| `bun run lint:fix` | Auto-format and fix safe Biome issues |
| `bun run test` | Execute all `20` Vitest test suites (`37` tests) |
| `bun run check` | Run `typecheck`, `lint`, and `test` sequentially |
| `bun run build` | Type-check and compile production bundle + PWA service worker |
| `bun run preview` | Preview the production build locally |

---

## Verification & Production Bundle Metrics

- **TypeScript (`tsc --noEmit`):** Exit `0` (strict mode, zero errors)
- **Biome (`biome check .`):** Exit `0` (`246` files scanned in `75 ms`, zero errors, zero warnings)
- **Vitest (`bun run test`):** `20 / 20` test files passed (`37 / 37` tests)
- **Vite 8 Production Build:** `1.77 s` • zero chunk-size warnings
  - Core shell (`index.js`): `38.09 kB` gzip
  - Lazy routes: `live-wall` (`1.82 kB` gzip) • `creative-studio` (`3.99 kB` gzip) • `admin-console` (`10.35 kB` gzip)
  - Dedicated workers: `zipArchive.worker` (`13.56 kB`) • `gifEncoder.worker` (`29.23 kB`) • `canvasRender.worker` (`230.95 kB`)
  - PWA Service Worker: `35` precached entries (`2100.86 KiB`)

---

<p align="center">
  <sub>Lumina Atelier Booth — Crafted for the wedding celebration of <strong>Rusdi &amp; Risa</strong> (29 December 2026 • Jakarta • <code>#RusdiRisaForever</code>).</sub>
</p>
