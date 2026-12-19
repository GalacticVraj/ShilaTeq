import type { MetadataRoute } from "next";

/**
 * Web app manifest (M7): installability + rich home-screen presence, in the
 * site's obsidian. Icons: the ShilaTeq mark (app/icon.png, app/apple-icon.png).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ShilaTeq — ERP and StoneVision for stone and tile businesses",
    short_name: "ShilaTeq",
    description:
      "Run your whole stone yard from one phone — every block, every rupee, every worker, every customer.",
    start_url: "/",
    display: "standalone",
    background_color: "#111715",
    theme_color: "#111715",
    lang: "en",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
