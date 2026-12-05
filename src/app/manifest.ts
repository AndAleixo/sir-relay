import type { MetadataRoute } from "next";

/** Installable web app shell (P3-14). Icons from brand mark (SVG). No SW / push yet. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SRelay",
    short_name: "SRelay",
    description:
      "Organize solo and team activities in one place — with Ask AI on the web and MCP agents in your editor when you want help.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F7F4E9",
    theme_color: "#F7F4E9",
    icons: [
      {
        src: "/brand/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
