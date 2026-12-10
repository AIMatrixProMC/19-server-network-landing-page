# Implementation

Scaffold for **Server Network Landing Page + Live Status** (project 19).

## What works now

- Next.js 15 App Router + TypeScript + plain CSS dark theme.
- Conversion-focused landing page: hero, primary "Join Now" CTA, Java IP panel with copy-to-clipboard (2s reset), live player ticker.
- Three server cards (Lobby / Survival / Practice) with online state, MOTD, player count + capacity bar, ping, version, region, and per-server copy buttons.
- `GET /api/status` returns mock JSON for all three servers (with a small time-based wave so counts move) and cache headers.
- The page polls `/api/status` every 15 seconds, shows a connecting state, and degrades to "Status unavailable" if the route fails.
- Mock data only - no real Minecraft ping, Redis, or external services.

## Next 5 steps (from the README)

1. Move the server list into `config/servers.json` and validate it with Zod at startup.
2. Implement the real status-protocol client (`lib/ping.ts`) and Redis-backed 30s TTL + stale-while-revalidate cache behind `/api/status`.
3. Add the Java/Bedrock join flow with a server picker, `minecraft://` deep link, and a mobile sticky bottom IP bar.
4. Add the offline/degraded banner with last-known status, plus per-IP rate limiting on the status route.
5. Add SEO/OG metadata with live player counts, a sitemap, and a `/servers` list page sorted by population.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production: `npm run build && npm start`.
