export type ServerStatus = {
  id: string;
  name: string;
  ip: string;
  port: number;
  version: string;
  motd: string;
  online: boolean;
  players: number;
  maxPlayers: number;
  pingMs: number;
  region: string;
};

export const NETWORK = {
  name: "AetherSMP",
  tagline: "Season 4 - survival, economy, and no pay-to-win.",
  ip: "play.aethersmp.dev",
  bedrockPort: 19132,
  discord: "https://discord.gg/aethersmp",
};

// Seed config. In the full build this is config/servers.json validated with Zod.
const BASE_SERVERS: ServerStatus[] = [
  {
    id: "lobby",
    name: "Lobby",
    ip: "play.aethersmp.dev",
    port: 25565,
    version: "1.21.4",
    motd: "Welcome to AetherSMP - the front door to the network.",
    online: true,
    players: 118,
    maxPlayers: 300,
    pingMs: 21,
    region: "EU",
  },
  {
    id: "survival",
    name: "Survival",
    ip: "survival.aethersmp.dev",
    port: 25565,
    version: "1.21.4",
    motd: "Season 4: land claims, player shops, no resets.",
    online: true,
    players: 246,
    maxPlayers: 400,
    pingMs: 28,
    region: "EU",
  },
  {
    id: "practice",
    name: "Practice",
    ip: "practice.aethersmp.dev",
    port: 25565,
    version: "1.21.4",
    motd: "Ranked duels, bridging, and 1v1 arenas.",
    online: true,
    players: 73,
    maxPlayers: 200,
    pingMs: 34,
    region: "NA",
  },
];

/**
 * Returns the current mock status. The small wave makes the live counter move
 * on refresh without needing a real Minecraft backend.
 */
export function getStatus(): ServerStatus[] {
  const now = Date.now();
  return BASE_SERVERS.map((server, index) => {
    const playerWave = Math.sin(now / 45000 + index * 1.7);
    const pingWave = Math.cos(now / 30000 + index * 0.9);
    return {
      ...server,
      players: Math.max(
        0,
        Math.min(server.maxPlayers, server.players + Math.round(playerWave * 4)),
      ),
      pingMs: Math.max(8, server.pingMs + Math.round(pingWave * 3)),
    };
  });
}
