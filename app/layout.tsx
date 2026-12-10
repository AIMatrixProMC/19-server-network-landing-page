import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AetherSMP - Java & Bedrock Minecraft Network",
  description:
    "Join AetherSMP: survival, economy, and practice servers with live player counts. Java and Bedrock supported.",
  openGraph: {
    title: "AetherSMP - Live Minecraft Network",
    description: "Season 4 is live. Copy the IP and jump in.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
