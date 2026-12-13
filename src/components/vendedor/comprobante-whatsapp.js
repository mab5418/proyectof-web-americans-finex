"use client";

import { Boton } from "@/components/ui/boton";
import { WHATSAPP_NUMERO } from "@/lib/constantes";
import { aTexto } from "@/lib/dinero";

// Número en formato internacional: si es local boliviano (8 dígitos) se
// antepone 591; si ya trae código de país se respeta.
function normalizarTelefono(telefono) {
  const digitos = String(telefono ?? "").replace(/\D/g, "");
  if (!digitos) return null;
  if (digitos.startsWith("591")) return digitos;
  if (digitos.length === 8) return `591${digitos}`;
  return digitos;
}

function mensajeComprobante(venta) {
  const lineas = [
    "Comprobante AMERICANS FINEX",
    `Código: ${venta.codigo}`,
    `Sucursal: ${venta.sucursal?.nombre ?? ""}`,
    "",
    "Productos:",
  ];

  for (const item of venta.items ?? []) {
    lineas.push(`- ${item.productoNombre} x${item.cantidad} = Bs ${aTexto(item.subtotal)}`);
  }

  lineas.push("", `Total: Bs ${aTexto(venta.total)}`);
  return lineas.join("\n");
}

// Abre WhatsApp con el detalle del comprobante. No afirma que el mensaje haya
// sido enviado: WhatsApp es quien lo envía.
export function ComprobanteWhatsapp({ venta }) {
  const telefono = normalizarTelefono(venta.clienteTelefono) ?? WHATSAPP_NUMERO;
  const enlace = `https://wa.me/${telefono}?text=${encodeURIComponent(mensajeComprobante(venta))}`;

  return (
    <Boton
      href={enlace}
      variante="whatsapp"
      target="_blank"
      rel="noopener noreferrer"
      className="no-imprimir"
    >
      Enviar por WhatsApp
    </Boton>
  );
}

// Diálogo nativo del navegador: Imprimir / Guardar como PDF.
export function BotonImprimir() {
  return (
    <Boton variante="contorno" onClick={() => window.print()} className="no-imprimir">
      Imprimir / Guardar como PDF
    </Boton>
  );
}
