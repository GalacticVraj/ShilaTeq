import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { legalDocs } from "@/content/legal";

/** Every page of the site. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/stonex-erp",
    "/stonevision",
    "/showroom",
    ...legalDocs.map((d) => `/legal/${d.slug}`),
  ].map((path) => ({ url: `${site.url}${path}`, priority: path === "/" ? 1 : 0.7 }));
}
