import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ALIGN",
    short_name: "ALIGN",
    description: "A private offline reality operating system for journaling, planning, and scene writing.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4efe3",
    theme_color: "#5c7457",
    orientation: "portrait",
    categories: ["productivity", "lifestyle"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
