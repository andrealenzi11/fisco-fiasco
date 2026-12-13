import type { NextConfig } from "next";

import { BASE_PATH } from "./src/config/site.ts";

const nextConfig: NextConfig = {
  // Fully static site: `next build` writes plain HTML/CSS/JS to `out/`.
  output: "export",
  // GitHub project page: https://andrealenzi11.github.io/fisco-fiasco/
  basePath: BASE_PATH,
  // `/about` is emitted as `about.html`, which GitHub Pages serves at `/about`.
  trailingSlash: false,
  reactStrictMode: true,
  // Do not let `next dev` generate an AGENTS.md file in the repository.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
