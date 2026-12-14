// Generación del comprobante como PDF real en el navegador.
//
// jsPDF se carga dinámicamente solo cuando el vendedor pulsa "Enviar por
// WhatsApp", para no aumentar el bundle inicial del panel.

import { aTexto } from "./dinero.js";
import { formatearFechaHora } from "./fechas.js";

const ETIQUETAS_METODO = { EFECTIVO: "Efectivo", QR: "QR", OTRO: "Otro" };

function nombreArchivo(codigo) {
  return `comprobante-${String(codigo ?? "venta").replace(/[^A-Za-z0-9-]+/g, "-")}.pdf`;
}

// Crea el documento y devuelve { doc, ancho, alto, margen }.
async function crearDocumento() {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a5", orientation: "portrait" });
  return {
    doc,
    ancho: doc.internal.pageSize.getWidth(),
    alto: doc.internal.pageSize.getHeight(),
    margen: 10,
  };
}

function dibujarCabecera(doc, ancho, margen, venta) {
  doc.setFillColor(210, 22, 36);
  doc.rect(0, 0, ancho, 24, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("AMERICANS FINEX", margen, 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text("Herramientas y materiales de construcción", margen, 14.5);

  doc.setFontSize(7);
  doc.text("COMPROBANTE INTERNO", ancho - margen, 8.5, { align: "right" });
  doc.setFont("courier", "bold");
  doc.setFontSize(9);
  doc.text(String(venta.codigo ?? ""), ancho - margen, 14, { align: "right" });
}

function dibujarPie(doc, ancho, alto, margen) {
  doc.setFillColor(210, 22, 36);
  doc.rect(0, alto - 12, ancho, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.text(
    "Comprobante interno de AMERICANS FINEX · No constituye factura fiscal · El Alto y Sucre, Bolivia",
    ancho / 2,
    alto - 5,
    { align: "center" },
  );
  doc.setTextColor(15, 23, 42);
  void margen;
}

export async function generarComprobantePdf(venta) {
  const { doc, ancho, alto, margen } = await crearDocumento();

  dibujarCabecera(doc, ancho, margen, venta);

  const columnas = [margen, ancho / 2 + 2];
  let y = 33;

  const campos = [
    ["Fecha", formatearFechaHora(venta.pagadoYEntregadoEn ?? venta.creadaEn) ?? "—"],
    ["Sucursal", venta.sucursal?.nombre ?? "—"],
    ["Vendedor", venta.vendedor?.nombre ?? "—"],
    ["Método de pago", ETIQUETAS_METODO[venta.metodoPago] ?? venta.metodoPago ?? "—"],
    ["Cliente", venta.clienteNombre ?? "Sin nombre"],
    ["Teléfono", venta.clienteTelefono ?? "—"],
  ];

  doc.setTextColor(15, 23, 42);
  campos.forEach(([etiqueta, valor], indice) => {
    const x = columnas[indice % 2];
    const fila = y + Math.floor(indice / 2) * 11;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(String(etiqueta).toUpperCase(), x, fila);

    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(String(valor), x, fila + 4);
  });

  y += Math.ceil(campos.length / 2) * 11 + 4;

  // Encabezado de la tabla.
  const xCant = ancho - margen - 46;
  const xPrecio = ancho - margen - 24;
  const xSubtotal = ancho - margen;

  function encabezadoTabla() {
    doc.setDrawColor(203, 213, 225);
    doc.line(margen, y, ancho - margen, y);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text("PRODUCTO", margen, y);
    doc.text("CANT.", xCant, y, { align: "right" });
    doc.text("P. UNIT.", xPrecio, y, { align: "right" });
    doc.text("SUBTOTAL", xSubtotal, y, { align: "right" });
    y += 2;
    doc.line(margen, y, ancho - margen, y);
    y += 5;
    doc.setTextColor(15, 23, 42);
  }

  encabezadoTabla();

  for (const item of venta.items ?? []) {
    const lineas = doc.splitTextToSize(String(item.productoNombre ?? ""), 66);
    const altura = Math.max(6, lineas.length * 3.8 + 2);

    if (y + altura > alto - 26) {
      dibujarPie(doc, ancho, alto, margen);
      doc.addPage();
      dibujarCabecera(doc, ancho, margen, venta);
      y = 33;
      encabezadoTabla();
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(lineas, margen, y);

    if (item.sku) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(100, 116, 139);
      doc.text(`Código ${item.sku}`, margen, y + lineas.length * 3.8);
      doc.setTextColor(15, 23, 42);
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(String(item.cantidad), xCant, y, { align: "right" });
    doc.text(aTexto(item.precioUnitario), xPrecio, y, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text(aTexto(item.subtotal), xSubtotal, y, { align: "right" });

    y += altura;
    doc.setDrawColor(241, 245, 249);
    doc.line(margen, y - 2, ancho - margen, y - 2);
  }

  // Total.
  if (y > alto - 34) {
    dibujarPie(doc, ancho, alto, margen);
    doc.addPage();
    dibujarCabecera(doc, ancho, margen, venta);
    y = 33;
  }

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("TOTAL", xPrecio, y, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`Bs ${aTexto(venta.total)}`, xSubtotal, y + 1, { align: "right" });

  dibujarPie(doc, ancho, alto, margen);

  return new File([doc.output("blob")], nombreArchivo(venta.codigo), {
    type: "application/pdf",
  });
}

// Fuerza la descarga del PDF generado.
export function descargarArchivo(archivo) {
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = archivo.name;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  // Se libera después de que el navegador inicie la descarga.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
