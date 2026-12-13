import { urlAbsoluta } from "@/lib/seo";

// Landing y catálogo. Las URLs de productos activos se incorporarán cuando el
// catálogo público exista (Fase 3), para no anunciar rutas inexistentes.
export default function sitemap() {
  return [
    { url: urlAbsoluta("/"), changeFrequency: "weekly", priority: 1 },
    { url: urlAbsoluta("/productos"), changeFrequency: "daily", priority: 0.8 },
  ];
}
