// Constantes y ayudantes de SEO compartidos.
//
// `metadataBase` en src/app/layout.js resuelve las rutas relativas contra la
// URL pública del sitio (NEXT_PUBLIC_APP_URL).

import { NEGOCIO } from "@/data/contenido-oficial";

export const SITIO = {
  nombre: NEGOCIO.nombre,
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  descripcion:
    "Herramientas y materiales de construcción al por mayor y menor en El Alto y Sucre, Bolivia.",
  locale: "es_BO",
};

export function urlAbsoluta(ruta = "/") {
  return new URL(ruta, SITIO.url).toString();
}

// Metadata uniforme para las páginas del sitio.
export function metadatosPagina({ titulo, descripcion = SITIO.descripcion, ruta = "/", noindex = false } = {}) {
  return {
    ...(titulo ? { title: titulo } : {}),
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      type: "website",
      locale: SITIO.locale,
      url: urlAbsoluta(ruta),
      siteName: SITIO.nombre,
      title: titulo ?? SITIO.nombre,
      description: descripcion,
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
