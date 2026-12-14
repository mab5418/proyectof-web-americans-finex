"use client";

import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { WHATSAPP_NUMERO } from "@/lib/constantes";
import { aTexto } from "@/lib/dinero";
import { descargarArchivo, generarComprobantePdf } from "@/lib/comprobante-pdf";

// Número en formato internacional: si es local boliviano (8 dígitos) se
// antepone 591; si ya trae código de país se respeta.
function normalizarTelefono(telefono) {
  const digitos = String(telefono ?? "").replace(/\D/g, "");
  if (!digitos) return null;
  if (digitos.startsWith("591")) return digitos;
  if (digitos.length === 8) return `591${digitos}`;
  return digitos;
}

function mensajeComprobante(venta, { pdfDescargado = false } = {}) {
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

  if (pdfDescargado) {
    lineas.push(
      "",
      "El comprobante en PDF se descargó en tu dispositivo. Adjúntalo en este chat para enviarlo.",
    );
  }

  return lineas.join("\n");
}

function enlaceWhatsapp(telefono, mensaje) {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

// Comprueba si el navegador puede compartir archivos (Web Share API nivel 2).
function puedeCompartirArchivo(archivo) {
  if (typeof navigator === "undefined") return false;
  if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") {
    return false;
  }

  try {
    return navigator.canShare({ files: [archivo] });
  } catch {
    return false;
  }
}

// Envío híbrido del comprobante:
// a) Si el navegador comparte archivos, abre el menú nativo con el PDF real
//    (en móvil se elige WhatsApp y se envía como documento).
// b) Si no, descarga el PDF y abre WhatsApp con el detalle y el aviso de que el
//    archivo quedó listo para adjuntar (wa.me no permite adjuntar solo).
export function ComprobanteWhatsapp({ venta }) {
  const [estado, setEstado] = useState("inactivo");

  const telefono = normalizarTelefono(venta.clienteTelefono) ?? WHATSAPP_NUMERO;

  async function enviar() {
    if (estado === "generando") return;
    setEstado("generando");

    let archivo;
    try {
      archivo = await generarComprobantePdf(venta);
    } catch {
      setEstado("error");
      return;
    }

    if (puedeCompartirArchivo(archivo)) {
      try {
        await navigator.share({
          files: [archivo],
          title: `Comprobante ${venta.codigo}`,
          text: mensajeComprobante(venta),
        });
        setEstado("compartido");
        return;
      } catch (error) {
        if (error?.name === "AbortError") {
          setEstado("inactivo");
          return;
        }
        // Si falla el menú nativo, se continúa con el respaldo.
      }
    }

    // Respaldo: descarga del PDF + WhatsApp con el mensaje estructurado.
    descargarArchivo(archivo);
    const enlace = enlaceWhatsapp(
      telefono,
      mensajeComprobante(venta, { pdfDescargado: true }),
    );
    const ventana = window.open(enlace, "_blank");
    if (ventana) {
      ventana.opener = null;
    } else {
      // Bloqueador de ventanas emergentes: se navega en la misma pestaña.
      window.location.assign(enlace);
    }

    setEstado("descargado");
  }

  return (
    <div className="no-imprimir flex flex-col items-end gap-1">
      <Boton
        variante="whatsapp"
        onClick={enviar}
        cargando={estado === "generando"}
      >
        Enviar por WhatsApp
      </Boton>

      {estado === "descargado" ? (
        <p role="status" className="max-w-64 text-right text-xs text-acero/60">
          El PDF se descargó. Adjúntalo en el chat de WhatsApp que se abrió.
        </p>
      ) : null}

      {estado === "compartido" ? (
        <p role="status" className="max-w-64 text-right text-xs text-acero/60">
          Comprobante listo para compartir desde el menú del sistema.
        </p>
      ) : null}

      {estado === "error" ? (
        <p role="alert" className="max-w-64 text-right text-xs text-rojo">
          No se pudo generar el PDF. Usa “Imprimir / Guardar como PDF”.
        </p>
      ) : null}
    </div>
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
