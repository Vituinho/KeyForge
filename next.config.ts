import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only the Docker image needs the self-contained server; other hosts keep the default output.
  output: process.env.KEYFORGE_STANDALONE ? "standalone" : undefined,
  // The September arena preview was replaced by the real arena; keep old bookmarks working.
  redirects: async () => [{ source: "/multiplayer/demo", destination: "/multiplayer", permanent: false }],
};

export default nextConfig;
