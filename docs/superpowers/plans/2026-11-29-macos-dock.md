# macOS Dock Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the card-fan landing page with a single centered profile (photo, name, title) and a macOS-style magnifying dock of 4 links, plus a light/dark theme toggle.

**Architecture:** One responsive layout in `index.html` (the desktop/mobile duplicate views are deleted). `style.css` holds both themes as CSS custom properties keyed on `html[data-theme]`. `script.js` does two things: theme toggle and pointer-distance dock magnification.

**Tech Stack:** Plain HTML/CSS/JS, no dependencies, no build. Local preview via `.claude/launch.json` (`npx serve` on port 4173).

**Spec:** `docs/superpowers/specs/2026-11-29-macos-dock-design.md`

## Global Constraints

- Dock items, in order: **LinkedIn** `https://www.linkedin.com/in/kaansimsekk` · **GitHub** `https://github.com/kaansimseq` · **App Store** `https://apps.apple.com/us/developer/kaan-simsek/id1811808533` │ separator │ **CV** `images/KaanSimsekCV.pdf`.
- Every dock link: `target="_blank" rel="noopener"` and an `aria-label`.
- Center text: `Kaan Şimşek` / `Software Developer`. `<html lang="tr">` stays.
- Theme: first visit follows `prefers-color-scheme`; choice persisted in `localStorage` key `theme` (`"light"` | `"dark"`). Toggle button top-right.
- No magnification on touch (`(hover: none)`) or with `prefers-reduced-motion: reduce`.
- No new dependencies. Favicon, CNAME, CV untouched. Live clock removed.

## Review Focus

1. Theme flash on load: a dark-mode visitor must not see a white flash. Theme is set by an inline `<script>` in `<head>` before CSS paints (Task 1).
2. `localStorage` unavailable (Safari private mode throws): page must still load and toggle in-memory. Wrap get/set in try/catch (Task 2).
3. Keyboard users: Tab through the dock → focused icon is visibly enlarged and its label shows (`:focus-visible`, Task 1).
4. Narrow phones (320px): dock of 4 icons fits without horizontal scroll (Task 3 check).
5. Pointer leaving the dock fast: all icons return to scale 1, no icon stuck enlarged (`pointerleave` reset, Task 2).

---

### Task 1: Markup, photo, icons and styles (both themes)

**Files:**
- Restore: `images/kaan.jpeg` via `git show fa51202^:images/kaan.jpeg > images/kaan.jpeg`
- Rewrite: `index.html`, `style.css`

**Interfaces:**
- Produces for Task 2: `html[data-theme]` attribute; `button.theme-toggle`; `nav.dock` containing `a.dock-item` elements (each with a `span.dock-label` tooltip) and one `span.dock-sep`; each `a.dock-item` is scaled through the CSS variable `--scale` (default `1`), consumed as `transform: scale(var(--scale))` with `transform-origin: bottom center`.

- [ ] **Step 1:** Restore the photo (command above). Check that `images/kaan.jpeg` exists and is about 14.5 KB.
- [ ] **Step 2:** Rewrite `index.html`:
  - In `<head>`, an inline script that sets `document.documentElement.dataset.theme` from `localStorage.theme`, falling back to `matchMedia('(prefers-color-scheme: dark)')`. Wrap it in try/catch.
  - `main.profile`: `img.avatar` (`alt="Kaan Şimşek"`), `h1` with the name, `p.role` with the title.
  - `nav.dock`: the 4 links with inline brand SVGs inside rounded-square tiles. LinkedIn tile `#0A66C2`, GitHub tile `#181717`, App Store tile with a blue gradient `#1EC8FF→#1170F0`, CV tile neutral with a document glyph.
  - `button.theme-toggle` with `aria-label="Temayı değiştir"`.
  - `<script src="script.js" defer>`.
- [ ] **Step 3:** Rewrite `style.css`:
  - Light theme tokens: bg `#f4f4f5`, text `#18181b`, muted `#71717a`, dock glass `rgba(255,255,255,.6)` + `backdrop-filter: blur(20px)`.
  - Dark theme tokens: bg `#111113`, text `#f4f4f5`, muted `#a1a1aa`, dock glass `rgba(40,40,44,.6)`.
  - Use a full-viewport flex column with the profile centered and the dock fixed bottom-center.
  - Tiles are 56px with radius 14px. Labels appear on `:hover` / `:focus-visible`.
  - `:focus-visible` sets `--scale: 1.4`.
  - Add a `transition: transform .15s` on tiles, disabled under reduced motion.
- [ ] **Step 4: Verify.** `preview_start` with `personal-website` and open `/`. Expected:
  - Photo, name and title are centered.
  - The dock shows 4 tiles plus the separator before CV.
  - Setting `data-theme="dark"` via JS switches the colors.
  - No console errors.
- [ ] **Step 5: Commit**
  ```bash
  git add index.html style.css images/kaan.jpeg docs/
  git commit -m "Redesign landing as centered profile with macOS-style dock"
  ```

### Task 2: Theme toggle and dock magnification

**Files:**
- Rewrite: `script.js` (clock code deleted)

**Interfaces:**
- Consumes: from Task 1, `.theme-toggle`, `.dock`, `.dock-item`, and `--scale`.

- [ ] **Step 1:** Theme toggle. On click, flip `data-theme` between `light` and `dark`, then write `localStorage.theme`. Wrap the write in try/catch.
- [ ] **Step 2:** Magnification. Run it only when `matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches`.
  - On `pointermove` over `.dock`, for each item compute `d = |pointerX − itemCenterX|`.
  - Set `--scale` to `1 + 0.6 * Math.max(0, 1 − d / 140)` (max 1.6 at the cursor, 1 beyond 140px). Use a `requestAnimationFrame` guard.
  - On `pointerleave`, reset every item to `1`.
- [ ] **Step 3: Verify in the browser.**
  - Hover the GitHub tile: it reaches about 1.6 and its neighbors land between 1 and 1.6.
  - Move the pointer off the dock: every `--scale` is back to 1.
  - Click the toggle and reload: the theme persists.
  - Clicking a tile opens a new tab.
- [ ] **Step 4: Commit**
  ```bash
  git add script.js
  git commit -m "Add theme toggle and pointer-distance dock magnification"
  ```

### Task 3: Responsive and accessibility pass

- [ ] **Step 1:** At the mobile preset (375×812) and at 320 width:
  - There is no horizontal scroll.
  - The dock fits.
  - The avatar and text are not overlapped by the dock.
  - Fix any of these with a media query only.
- [ ] **Step 2:** Tab through the page. Each dock tile shows its focus enlargement and label, and the toggle is reachable.
- [ ] **Step 3:** Commit any fixes: `git commit -am "Polish mobile layout and focus states"`.
