// Mapa de Google embebido sin API key. El iframe usa loading="lazy", por lo
// que el navegador no descarga el mapa hasta acercarse al viewport, y se monta
// desde sucursales.js mediante next/dynamic con un fallback estable.
export function MapaSucursal({ nombre, consulta }) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(consulta)}&output=embed`;

  return (
    <div className="h-full w-full bg-arena/60">
      <iframe
        title={`Mapa de la sucursal ${nombre}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-full w-full border-0"
      />
    </div>
  );
}
