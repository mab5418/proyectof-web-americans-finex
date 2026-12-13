"use client";

import Image from "next/image";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { api } from "@/lib/api-client";

const CARPETA = "americans-finex/productos";

// Subida firmada a Cloudinary + registro de la imagen en la base de datos.
// La clave secreta nunca llega al navegador: solo cloudName, apiKey, timestamp
// y firma generados por /api/v1/admin/cloudinary/firma.
export function CloudinaryUploader({ productoId, imagenesIniciales = [] }) {
  const [imagenes, setImagenes] = useState(imagenesIniciales);
  const [archivo, setArchivo] = useState(null);
  const [textoAlternativo, setTextoAlternativo] = useState("");
  const [esPrincipal, setEsPrincipal] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [ocupada, setOcupada] = useState(null);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  async function subir(evento) {
    evento.preventDefault();
    if (!archivo || subiendo) return;

    setSubiendo(true);
    setError(null);
    setExito(null);

    try {
      const firmaRespuesta = await api.crear("/admin/cloudinary/firma", { folder: CARPETA });
      const firma = firmaRespuesta.data;

      if (!firma.cloudName || !firma.apiKey) {
        throw new Error("Cloudinary no está configurado en el servidor.");
      }

      const formulario = new FormData();
      formulario.append("file", archivo);
      formulario.append("api_key", firma.apiKey);
      formulario.append("timestamp", String(firma.timestamp));
      formulario.append("signature", firma.firma);
      formulario.append("folder", CARPETA);

      const respuesta = await fetch(
        `https://api.cloudinary.com/v1_1/${firma.cloudName}/image/upload`,
        { method: "POST", body: formulario },
      );

      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.error?.message ?? "Cloudinary rechazó la imagen.");
      }

      const subida = await respuesta.json();

      const guardada = await api.crear(`/admin/productos/${productoId}/imagenes`, {
        cloudinaryPublicId: subida.public_id,
        secureUrl: subida.secure_url,
        ancho: subida.width,
        alto: subida.height,
        formato: subida.format,
        textoAlternativo: textoAlternativo.trim() || null,
        esPrincipal,
      });

      setImagenes((actuales) =>
        esPrincipal
          ? [guardada.data, ...actuales.map((imagen) => ({ ...imagen, esPrincipal: false }))]
          : [...actuales, guardada.data],
      );

      setArchivo(null);
      setTextoAlternativo("");
      setEsPrincipal(false);
      setExito("Imagen subida correctamente.");
      evento.target.reset();
    } catch (err) {
      setError(err?.message ?? "No se pudo subir la imagen.");
    } finally {
      setSubiendo(false);
    }
  }

  async function marcarPrincipal(imagen) {
    setOcupada(imagen.id);
    setError(null);

    try {
      const respuesta = await api.actualizar(
        `/admin/productos/${productoId}/imagenes/${imagen.id}`,
        {},
      );
      setImagenes(respuesta.data.imagenes ?? []);
    } catch (err) {
      setError(err?.message ?? "No se pudo cambiar la imagen principal.");
    } finally {
      setOcupada(null);
    }
  }

  async function eliminar(imagen) {
    if (!window.confirm("¿Eliminar esta imagen del producto?")) return;

    setOcupada(imagen.id);
    setError(null);

    try {
      await api.eliminar(`/admin/productos/${productoId}/imagenes/${imagen.id}`);
      setImagenes((actuales) => actuales.filter((actual) => actual.id !== imagen.id));
    } catch (err) {
      setError(err?.message ?? "No se pudo eliminar la imagen.");
    } finally {
      setOcupada(null);
    }
  }

  return (
    <section className="rounded-3xl border border-acero/10 bg-white p-6">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
        Imágenes
      </h2>

      <form onSubmit={subir} className="mt-4 space-y-3">
        <div>
          <label htmlFor="imagen-archivo" className="text-sm font-medium text-acero">
            Archivo de imagen
          </label>
          <input
            id="imagen-archivo"
            type="file"
            accept="image/*"
            onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-sm text-acero/60 file:mr-3 file:rounded-full file:border-0 file:bg-arena file:px-4 file:py-2 file:text-sm file:font-medium file:text-acero hover:file:bg-arena/70"
          />
        </div>

        <Campo
          etiqueta="Texto alternativo (opcional)"
          nombre="textoAlternativo"
          id="imagen-alt"
          value={textoAlternativo}
          onChange={(evento) => setTextoAlternativo(evento.target.value)}
          maxLength={300}
          ayuda="Describe la imagen para lectores de pantalla."
        />

        <label className="flex items-center gap-2 text-sm text-acero">
          <input
            type="checkbox"
            checked={esPrincipal}
            onChange={(evento) => setEsPrincipal(evento.target.checked)}
            className="size-4 accent-[#1664b0]"
          />
          Usar como imagen principal
        </label>

        {error ? (
          <p role="alert" className="rounded-xl bg-rojo/5 px-3 py-2 text-xs text-rojo">
            {error}
          </p>
        ) : null}
        {exito ? (
          <p role="status" className="rounded-xl bg-verde/5 px-3 py-2 text-xs text-verde">
            {exito}
          </p>
        ) : null}

        <Boton type="submit" tamano="sm" cargando={subiendo} disabled={!archivo}>
          Subir imagen
        </Boton>
      </form>

      {imagenes.length === 0 ? (
        <p className="mt-4 text-sm text-acero/50">Este producto todavía no tiene imágenes.</p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imagenes.map((imagen) => (
            <li
              key={imagen.id}
              className="overflow-hidden rounded-2xl border border-acero/10 bg-white"
            >
              <div className="relative aspect-square bg-arena/50">
                <Image
                  src={imagen.secureUrl}
                  alt={imagen.textoAlternativo || "Imagen del producto"}
                  fill
                  sizes="(min-width: 640px) 200px, 45vw"
                  className="object-cover"
                />
                {imagen.esPrincipal ? (
                  <span className="absolute left-2 top-2 rounded-full bg-azul px-2 py-0.5 text-[10px] font-semibold text-white">
                    Principal
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-1 p-2">
                {!imagen.esPrincipal ? (
                  <button
                    type="button"
                    onClick={() => marcarPrincipal(imagen)}
                    disabled={ocupada === imagen.id}
                    className="rounded-full px-2 py-1 text-[11px] font-medium text-azul hover:bg-azul/5 disabled:opacity-50"
                  >
                    Hacer principal
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => eliminar(imagen)}
                  disabled={ocupada === imagen.id}
                  className="rounded-full px-2 py-1 text-[11px] font-medium text-rojo hover:bg-rojo/5 disabled:opacity-50"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
