# TST — Technical Ear Training

Browser ear-training app (private / student use). Upload audio, apply a random process from a fixed pool, guess which one.

## Stack

Vite + React + TypeScript + Web Audio API. Styles live under `src/styles/` (CSS Modules + tokens).

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Layout

```
src/
  audio/          Web Audio engine + process definitions
  game/           Category flags + session / scoring (port of TST_rand)
  ui/             Presentational components
  styles/         Centralized CSS (tokens + modules)
  App.tsx
  main.tsx
```
