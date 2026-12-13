import { SITIO } from "@/lib/seo";

// Excluye APIs y áreas privadas del rastreo (PLAN.md §6, SEO).
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/vendedor", "/login", "/reserva", "/rastreo"],
      },
    ],
    sitemap: new URL("/sitemap.xml", SITIO.url).toString(),
    host: SITIO.url,
  };
}
