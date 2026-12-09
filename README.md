# Sushiro — Good Times Rolling

An original, offline-first front-end redesign for a casual conveyor-belt sushi experience. It is a dependency-free single-page app with hash routes, no backend, no remote images, and all UI/data rendered locally.

## Run locally

```bash
npm run dev
```

Open the local address printed by the server. For a production check:

```bash
npm run build
npm run preview
```

No package installation is required: the small local server and interface use only standard Node and browser APIs.

## What is included

- Responsive home page with a draggable, hover-pausable CSS 3D conveyor belt and clickable plate details.
- Menu filtering by category, price, allergen exclusion, and sorting; `src/data/content.js` is the single sample-data source.
- Store keyword search and takeout filter. All addresses, availability and opening hours are **sample data**, deliberately labelled in the UI.
- News page and a local-only reservation confirmation form.
- A playable Canvas 2D sushi counter game: WASD/arrow movement, E/Space interact, 1–5 ingredient shortcuts, R discard, touch-friendly ingredient controls, pause, score/combo/goal, increasing recipe complexity, and high-score persistence via `localStorage`.

## Structure

```text
src/data/         sample menu, stores, news and game recipe data
src/components/   reusable plates, menu and store rendering
src/game/         Canvas game state, rendering and controls
src/styles/       responsive design system and page styling
```

## Deploy to GitHub Pages

This project intentionally does not change any existing repository. To deploy it to a repository such as `Ctrl-AI/MSMK7025C.github.io`, copy these files into a clean branch of that repository, then add a GitHub Actions workflow that runs `npm run build` and publishes the project root (excluding source-control files) to Pages. If the repository is configured for the `main` branch `/docs` folder instead, copy this project's files into `docs/`.

Because links use hash routes and assets use relative paths, no project-path setting is needed for GitHub Pages.
