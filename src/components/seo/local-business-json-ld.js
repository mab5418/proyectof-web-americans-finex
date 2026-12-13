import { NEGOCIO } from "@/data/contenido-oficial";
import { SITIO, urlAbsoluta } from "@/lib/seo";

const DIAS_ESQUEMA = [
  "",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Un OpeningHoursSpecification por día abierto (los días cerrados se omiten).
function horariosEsquema(horarios = []) {
  return horarios
    .filter((horario) => !horario.cerrado)
    .map((horario) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DIAS_ESQUEMA[horario.diaSemana]}`,
      opens: horario.horaApertura,
      closes: horario.horaCierre,
    }));
}

// JSON-LD LocalBusiness por sucursal, con dirección, teléfono y horarios
// oficiales. Los datos de sucursales provienen de la base de datos.
export function LocalBusinessJsonLd({ sucursales = [] }) {
  if (sucursales.length === 0) return null;

  const datos = {
    "@context": "https://schema.org",
    "@graph": sucursales.map((sucursal) => ({
      "@type": "LocalBusiness",
      "@id": urlAbsoluta(`/#sucursal-${sucursal.slug}`),
      name: `${NEGOCIO.nombre} – ${sucursal.nombre}`,
      url: SITIO.url,
      telephone: `+${sucursal.whatsapp ?? NEGOCIO.whatsapp}`,
      address: {
        "@type": "PostalAddress",
        streetAddress: sucursal.direccion,
        addressLocality: sucursal.ciudad,
        addressCountry: "BO",
      },
      areaServed: { "@type": "Country", name: NEGOCIO.pais },
      openingHoursSpecification: horariosEsquema(sucursal.horarios),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(datos).replace(/</g, "\\u003c"),
      }}
    />
  );
}
