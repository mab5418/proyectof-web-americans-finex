import { Poppins } from "next/font/google";
import Script from "next/script";

import "./globals.css";
import { SITIO, urlAbsoluta } from "@/lib/seo";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITIO.url),
  title: {
    default: `${SITIO.nombre} | Herramientas y materiales de construcción`,
    template: `%s | ${SITIO.nombre}`,
  },
  description: SITIO.descripcion,
  applicationName: SITIO.nombre,
  keywords: [
    "herramientas",
    "materiales de construcción",
    "ferretería",
    "venta por mayor",
    "venta por menor",
    "El Alto",
    "Sucre",
    "Bolivia",
  ],
  openGraph: {
    type: "website",
    locale: SITIO.locale,
    siteName: SITIO.nombre,
    title: `${SITIO.nombre} | Herramientas y materiales de construcción`,
    description: SITIO.descripcion,
    url: urlAbsoluta("/"),
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${poppins.variable} h-full antialiased`}
      data-theme="claro"
      data-sidebar-mode="expanded"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <Script
          id="preferencias-interfaz"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var t=localStorage.getItem("af-tema");if(t==="claro"||t==="oscuro")document.documentElement.dataset.theme=t;var m=localStorage.getItem("af-sidebar-mode");if(m==="expanded"||m==="compact")document.documentElement.dataset.sidebarMode=m}catch(e){}})()',
          }}
        />
      </body>
    </html>
  );
}
