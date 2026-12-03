# ⚠️ Repository Notice

This project was developed as a teaching and learning aid in a university context, using university time and resources. Consequently, the copyright and intellectual property may belong to the university rather than the author.

The repository is public for practical reasons, primarily to facilitate access and use within the course. It is not intended as a general open-source project or as an invitation for external contributions.

Pull requests may be reviewed infrequently, and I reserve the right to accept or reject contributions at my discretion. Please don't expect active maintenance or support outside the course context.

Thanks for understanding! 

# Technical Ear Training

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
