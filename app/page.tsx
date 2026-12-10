"use client";

import { useEffect, useMemo, useState } from "react";
import type { ServerStatus } from "@/lib/servers";
import { NETWORK } from "@/lib/servers";

type StatusResponse = {
  network: string;
  updatedAt: string;
  servers: ServerStatus[];
};

export default function HomePage() {
  const [servers, setServers] = useState<ServerStatus[] | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/status", { cache: "no-store" });
        if (!res.ok) throw new Error("status request failed");
        const data: StatusResponse = await res.json();
        if (!active) return;
        setServers(data.servers);
        setUpdatedAt(data.updatedAt);
        setError(false);
      } catch {
        if (active) setError(true);
      }
    }

    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const totalPlayers = useMemo(
    () => (servers ? servers.reduce((sum, s) => sum + s.players, 0) : 0),
    [servers],
  );

  async function copyIp(ip: string) {
    try {
      await navigator.clipboard.writeText(ip);
      setCopied(ip);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="page">
      <nav className="nav">
        <div className="brand">
          <span className="brand-mark">A</span>
          {NETWORK.name}
        </div>
        <div className="nav-links">
          <a href="#servers">Servers</a>
          <a href="/api/status">Status API</a>
          <a href={NETWORK.discord} target="_blank" rel="noreferrer">
            Discord
          </a>
        </div>
      </nav>

      <header className="hero">
        <div>
          <span className="eyebrow">
            <span className="dot" /> Season 4 is live
          </span>
          <h1>
            One network.
            <br />
            <span>Three ways to play.</span>
          </h1>
          <p>
            {NETWORK.tagline} Join {totalPlayers || "hundreds of"} players right
            now on Java or Bedrock. No mods required.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href={`minecraft://${NETWORK.ip}`}>
              Join Now
            </a>
            <a className="btn btn-ghost" href="#servers">
              Browse servers
            </a>
          </div>
        </div>

        <aside className="ip-box">
          <h2>Java server IP</h2>
          <div className="ip-row">
            <code className="ip-text">{NETWORK.ip}</code>
            <button
              type="button"
              className={`copy-btn ${copied === NETWORK.ip ? "copied" : ""}`}
              onClick={() => copyIp(NETWORK.ip)}
              aria-live="polite"
            >
              {copied === NETWORK.ip ? "Copied" : "Copy IP"}
            </button>
          </div>
          <div className="ip-meta">
            <span>Bedrock port: {NETWORK.bedrockPort}</span>
            <span>Version 1.21.x</span>
          </div>
        </aside>
      </header>

      <section id="servers">
        <div className="section-head">
          <h2>Live server status</h2>
          <span className="live-pill">
            <span className={`dot ${error ? "offline" : ""}`} />
            {error
              ? "Status unavailable"
              : updatedAt
                ? `Updated ${new Date(updatedAt).toLocaleTimeString()}`
                : "Connecting..."}
          </span>
        </div>

        <div className="cards">
          {servers
            ? servers.map((server) => {
                const pct = Math.min(100, (server.players / server.maxPlayers) * 100);
                return (
                  <article className="card" key={server.id}>
                    <div className="card-top">
                      <div>
                        <h3>{server.name}</h3>
                        <div
                          className="live-pill"
                          style={{ marginTop: 6, fontSize: 12 }}
                        >
                          <span
                            className={`dot ${server.online ? "" : "offline"}`}
                          />
                          {server.online ? "Online" : "Offline"}
                        </div>
                      </div>
                      <span className="region">{server.region}</span>
                    </div>

                    <p className="motd">{server.motd}</p>

                    <div>
                      <div className="player-row">
                        <span className="player-count">
                          {server.players}{" "}
                          <small>/ {server.maxPlayers}</small>
                        </span>
                        <span className="skeleton">{server.pingMs} ms</span>
                      </div>
                      <div className="bar" style={{ marginTop: 8 }}>
                        <span style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className="card-foot">
                      <span>
                        {server.version} &middot;{" "}
                        <strong>{server.ip}</strong>
                      </span>
                      <button
                        type="button"
                        className={`copy-btn ${
                          copied === server.ip ? "copied" : ""
                        }`}
                        style={{ padding: "8px 11px" }}
                        onClick={() => copyIp(server.ip)}
                        aria-live="polite"
                      >
                        {copied === server.ip ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </article>
                );
              })
            : [0, 1, 2].map((i) => (
                <article className="card" key={i}>
                  <div className="skeleton">Loading live status...</div>
                </article>
              ))}
        </div>
      </section>

      <section className="feature-strip">
        <div className="feature">
          <h4>Vanilla-friendly</h4>
          <p>Java and Bedrock clients can join with no mods or resource packs.</p>
        </div>
        <div className="feature">
          <h4>Player-run economy</h4>
          <p>Shops, auctions, and a balanced currency with no pay-to-win perks.</p>
        </div>
        <div className="feature">
          <h4>Active moderation</h4>
          <p>Staff online around the clock, with an appeal system that has receipts.</p>
        </div>
      </section>

      <footer className="footer">
        <span>
          {NETWORK.name} &middot; not affiliated with Mojang or Microsoft
        </span>
        <span>
          <a href="/api/status">/api/status</a> &middot;{" "}
          <a href={NETWORK.discord}>Discord</a>
        </span>
      </footer>
    </div>
  );
}
