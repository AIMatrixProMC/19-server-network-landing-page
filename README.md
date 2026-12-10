# Server Network Landing Page + Live Status

> **Status:** working implementation with tests where applicable. Notes: [IMPLEMENTATION.md](IMPLEMENTATION.md).

> **One-liner:** A conversion-focused homepage for a Minecraft server network that shows live IPs, player counts, and MOTDs — turning visitors into joins in under five seconds.
> **Tier:** Websites
> **Difficulty:** ★★☆☆☆ (2/5 — straightforward web work, but live data + caching discipline separates good from great)
> **Est. time:** 3 weeks part-time
> **Stack:** Next.js App Router + React Server Components + Tailwind CSS + Framer Motion + Node status-protocol backend (mcstatus.io-style ping service) + Redis cache, deployed on Vercel.

## Why this project
A server network's homepage is the single highest-traffic surface most Minecraft servers own, and almost all of them fail at it: static screenshots, a dead IP string you have to copy manually, and no proof the server is actually alive right now. The owner's core pain is conversion — a player who lands on the page must know the IP, the version, whether the server is online, and how many people are playing *before* they scroll. Every second of ambiguity costs joins, and joins are the only metric a network owner really cares about.

For a big server — thousands of concurrent players, an economy and PvP scene to defend — the landing page is also the front door for the constant influx of new players who fuel the economy and the fights. It has to survive launch-day traffic spikes when a YouTuber drops a link, which means ISR/cached shells with a fast client-side status refresh, not a page that hammers the backend on every hit. It also needs to handle multiple backend servers (lobby, survival, practice) without making the visitor think about which one they're joining.

What this project proves is different from a Java plugin: **server owners actually see this one.** Anyone you DM a link to can open it in ten seconds and judge your work directly — the animation quality, the copy-button UX, the live numbers ticking up. It demonstrates front-end craft, API design, caching strategy (stale-while-revalidate, TTLs, graceful degradation when a backend is down), and an understanding of how players actually behave on a server's homepage.

## Features
- [ ] Animated hero with Framer Motion entrance, live player-count ticker, and a prominent "Join Now" CTA
- [ ] Copy-to-clipboard IP buttons (click → icon flips to ✓, clipboard write, auto-reset after 2s) for each server in the network
- [ ] Live status cards per backend: online/offline state, ping in ms, player count / max, server version, MOTD parsed from the status protocol
- [ ] Server picker (lobby, survival, practice) that swaps the active IP + status without a page reload
- [ ] "Join now" flow: pick edition (Java/Bedrock), copy IP, optional one-click `minecraft://` deep link
- [ ] Server list page rendering `servers.json` with live pings, sorted by player count
- [ ] Status API route with 30s Redis TTL + stale-while-revalidate so a dead backend never shows a spinner
- [ ] Error/offline state: if a server is down, show a degraded banner with last-known status instead of breaking the page
- [ ] SEO basics: metadata API, Open Graph card with live player count, sitemap, JSON-LD `VideoGameServer` schema
- [ ] Mobile-first sticky bottom bar with the active server IP + copy button (most players browse on a phone)
- [ ] Dark/light theme toggle persisted in localStorage, honoring `prefers-color-motion` (skip animations for reduced motion)
- [ ] Accessible copy buttons: keyboard focusable, `aria-live` announcement of "IP copied"
- [ ] Lighthouse-friendly shell: RSC-rendered hero, no client JS on non-interactive sections
- [ ] Admin-editable content: server list and MOTD overrides from a single `servers.json` / env config, no rebuild needed for IP changes

## Architecture
```mermaid
flowchart TD
    A[Visitor browser] -->|HTTPS| B[Vercel Edge Network]
    B --> C[Next.js App Router page - RSC hero + server list]
    C --> D["/api/status route (ISR revalidate 30s)"]
    D --> E[Redis cache - TTL 30s + stale-while-revalidate]
    E -->|cache miss| F[Status aggregator - Node ping service]
    F -->|"Minecraft server list ping (TCP 25565)"| G[Lobby / Survival / Practice backends]
    F -->|fallback| H[mcstatus.io public API]
    C --> I[Framer Motion client components - hero, copy buttons]
```

## Tech stack
| Layer | Choice | Why this one |
|---|---|---|
| Framework | Next.js 15 (App Router, RSC) | Server components keep the hero fast; route handlers give us a cacheable status API on the same deploy |
| Styling | Tailwind CSS v4 | Rapid iteration on a marketing page; utility classes beat a component library for one-off landing layouts |
| Animation | Framer Motion | Declarative entrance/exit animation for the hero and copy-button micro-interactions without keyframe soup |
| Status protocol | `mcstatus.io` npm client (or raw TCP `server_list_ping`) | Speaks the Minecraft handshake/status JSON natively — no Minecraft server dependency needed |
| Caching | Redis (Upstash, free tier) with SWR | Vercel serverless is stateless; a shared cache lets all lambdas reuse one ping per 30s regardless of traffic |
| Deploy | Vercel | Instant preview deploys per PR, edge CDN, and the status API co-located with the page |
| Content | `servers.json` + Zod validation | Server owners change IPs often; a validated JSON file is simpler than a CMS and fails loudly on typos |

## Repository structure
```text
server-network-landing/
├── app/
│   ├── layout.tsx                 # metadata API, fonts, theme provider
│   ├── page.tsx                   # RSC homepage: hero, status grid, join flow
│   ├── servers/page.tsx           # full server list, ISR revalidated 60s
│   ├── api/
│   │   └── status/route.ts        # GET /api/status → cached JSON, 30s SWR
│   └── sitemap.ts
├── components/
│   ├── Hero.tsx                   # Framer Motion entrance + live ticker
│   ├── ServerCard.tsx             # status, MOTD, ping, player bar
│   ├── CopyIpButton.tsx           # clipboard + ✓ feedback
│   ├── JoinFlow.tsx               # Java/Bedrock picker, minecraft:// link
│   └── ThemeToggle.tsx
├── lib/
│   ├── ping.ts                    # status protocol client + normalization
│   ├── cache.ts                   # Upstash Redis get/set with SWR helper
│   ├── servers.ts                 # Zod schema + servers.json loader
│   ├── rate-limit.ts              # per-IP cap on status route hammering
│   └── format.ts                  # player count abbreviations, ms colors
├── public/fonts/                  # self-hosted display font for the hero
├── config/servers.json            # IPs, ports, display names, MOTD overrides
├── public/og-card.png
├── tests/status.test.ts           # mocked ping responses, offline fallback
├── tests/copy-button.test.tsx     # clipboard interaction + aria-live feedback
├── e2e/join-flow.spec.ts          # Playwright: copy IP → switch server → deep link
├── .github/workflows/ci.yml       # lint + typecheck + Lighthouse CI on PR
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── README.md
```

## Milestones
- [ ] Week 1: Scaffold Next.js + Tailwind, build the static hero and server cards from `servers.json` with Zod validation; ship the copy-IP button with clipboard feedback.
- [ ] Week 2: Implement the status-protocol ping service, `/api/status` route, Redis SWR cache, and offline fallback; wire server cards to live data with a client-side 30s refresh.
- [ ] Week 3: Framer Motion hero animation, join-now flow with `minecraft://` deep link, theme toggle, reduced-motion support; run Lighthouse and fix the audit.
- [ ] Week 4: SEO/OG metadata with live player count, sitemap, deploy to Vercel, write the case-study README with screenshots and a 60-second demo video.

## Benchmarks & metrics
| Metric | Target | How to measure |
|---|---|---|
| Lighthouse Performance (mobile) | ≥ 95 | Lighthouse CI on every PR, median of 3 runs |
| TTFB (cached homepage) | < 200 ms p95 | Vercel Analytics / `curl -w '%{time_starttransfer}'` from 3 regions |
| `/api/status` latency | < 150 ms p95 (cache hit), < 1.5 s (cold ping) | OpenTelemetry timing in the route handler, 7-day p95 in logs |
| Status freshness | ≤ 35 s old | Cache TTL + `age` header checked in an integration test |
| Uptime of status endpoint | ≥ 99.9% | BetterStack uptime monitor hitting `/api/status` every 60s |
| Homepage conversion proxy (IP copy clicks) | ≥ 15% of sessions | PostHog/Simple Analytics custom event on `CopyIpButton` |
| Largest Contentful Paint (mobile) | < 1.8 s p75 | Lighthouse field data via Vercel Web Analytics |
| Cumulative Layout Shift | < 0.05 | Lighthouse CI — hero must not shift as status loads |

- [ ] Week 5 (optional stretch): i18n-ready strings for a Spanish/Portuguese player base, plus a "server restart in progress" banner driven by the status payload.

## Demo & write-up plan
- Demo video (60–90s): open the page cold → hero animates → live player counts tick → click copy IP (✓ feedback) → switch backend server → show the status API JSON in a second tab.
- Live demo URL strategy: deploy to `landing.<yourdomain>.dev` on Vercel with a free `.dev` domain; include the link *above the fold* in the README and in every DM you send.
- Beat the backend honesty: show a 10-second clip of killing the Redis cache and the page still rendering from stale data (graceful degradation).
- Bonus beat: Lighthouse run recording the 95+ score next to a competitor's homepage that scores in the 40s.

**Blog post title:** *"Your Minecraft homepage is lying: building a landing page with live server status in 3 weeks"*

## Hiring pitch
> Your landing page is the only thing every prospective player sees, and right now it's static screenshots and a copy-paste IP. I build Next.js homepages with live player counts, one-click IP copy, and status that stays up when your backends don't — deployable on Vercel in an afternoon. Want me to ship one for your network?
