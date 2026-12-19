<img src="assets/icon.svg" width="64" height="64" alt="">

# FridgeNook

A cozy, illustrated freezer & fridge stock visualizer, recipe book, weekly meal-prep planner (with zero-waste perishable synergy), and smart grocery shopping list — featuring a soft hand-drawn retro fridge and 44 crisp 16-bit pixel-art food sprites.

## Quick Start

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend API (Express + SQLite): `http://localhost:3001`

Or build and run as a single production server:

```bash
npm run build
npm start
```

## Viewing on Your Phone Remotely

Because FridgeNook stores your live fridge stock, weekly plan, and grocery checkoffs in SQLite (`data/fridgenook.db`), running the Node server keeps your laptop and phone synced in real time:

1. **Cloud Deploy (Railway / Fly.io / Render)** — Connect this GitHub repo using the included `Dockerfile` and mount a persistent volume at `/data` (`DATA_DIR=/data`, port `3001`). Bookmark or "Add to Home Screen" on your phone!
2. **Private Home Access with Tailscale (Free)** — Install [Tailscale](https://tailscale.com) on your computer and phone, run `npm run build && npm start`, and open `http://<your-computer-tailscale-name>:3001` on your phone from anywhere.
