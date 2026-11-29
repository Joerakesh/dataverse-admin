import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "DATAVERSE Ops",
    short_name: "DATAVERSE",
    description: "Private event operations and participant management.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#090b12",
    theme_color: "#090b12",
    icons: [
      { src: "/icons/icon-192.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-512.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ]
  };
}
