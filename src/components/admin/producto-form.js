"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo, CampoArea } from "@/components/ui/campo";
import { api, esErrorApi } from "@/lib/api-client";
import { CloudinaryUploader } from "./cloudinary-uploader";

const DATOS_VACIOS = {
  nombre: "",
  categoriaId: "",
  sku: "",
  descripcion: "",
  unidadMedida: "UNIDAD",
  precioMenor: "",
  precioMayor: "",
  cantidadMinimaMayor: "1",
  activo: true,
};

export function ProductoForm({ categorias = [], producto = null }) {
  const router = useRouter();
  const [datos, setDatos] = useState(() =>
    producto
      ? {
          nombre: producto.nombre,
          categoriaId: producto.categoriaId,
          sku: producto.sku ?? "",
          descripcion: producto.descripcion ?? "",
          unidadMedida: producto.unidadMedida ?? "UNIDAD",
          precioMenor: String(producto.precioMenor),
          precioMayor: String(producto.precioMayor),
          cantidadMinimaMayor: String(producto.cantidadMinimaMayor),
          activo: producto.activo,
        }
      : DATOS_VACIOS,
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  function cambiar(clave, valor) {
    setDatos((actuales) => ({ ...actuales, [clave]: valor }));
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;

    setEnviando(true);
    setError(null);
    setExito(null);

    const cuerpo = {
      nombre: datos.nombre.trim(),
      categoriaId: datos.categoriaId,
      sku: datos.sku.trim() || null,
      descripcion: datos.descripcion.trim() || null,
      unidadMedida: datos.unidadMedida.trim() || "UNIDAD",
      precioMenor: datos.precioMenor.trim(),
      precioMayor: datos.precioMayor.trim(),
      cantidadMinimaMayor: Number(datos.cantidadMinimaMayor) || 1,
      activo: datos.activo,
    };

    try {
      if (producto) {
        await api.actualizar(`/admin/productos/${producto.id}`, cuerpo);
        setExito("Cambios guardados.");
        router.refresh();
      } else {
        const respuesta = await api.crear("/admin/productos", cuerpo);
        router.push(`/admin/productos/${respuesta.data.id}/editar`);
      }
    } catch (err) {
      setError(
        esErrorApi(err)
          ? err
          : { mensaje: "No se pudo guardar el producto.", detalles: null },
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
          {producto ? "Editar producto" : "Nuevo producto"}
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          {producto
            ? "Actualiza los datos, precios e imágenes del producto."
            : "Completa los datos básicos. Las imágenes se añaden después de crearlo."}
        </p>
      </header>

      <form
        onSubmit={alEnviar}
        className="rounded-3xl border border-acero/10 bg-white p-6"
        noValidate
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            etiqueta="Nombre"
            nombre="nombre"
            id="producto-nombre"
            className="sm:col-span-2"
            value={datos.nombre}
            onChange={(evento) => cambiar("nombre", evento.target.value)}
            maxLength={200}
            requerido
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="producto-categoria" className="text-sm font-medium text-acero">
              Categoría
              <span className="text-rojo" aria-hidden="true">
                {" "}
                *
              </span>
            </label>
            <select
              id="producto-categoria"
              value={datos.categoriaId}
              onChange={(evento) => cambiar("categoriaId", evento.target.value)}
              className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          <Campo
            etiqueta="SKU (opcional)"
            nombre="sku"
            id="producto-sku"
            value={datos.sku}
            onChange={(evento) => cambiar("sku", evento.target.value)}
            maxLength={60}
          />

          <Campo
            etiqueta="Unidad de medida"
            nombre="unidadMedida"
            id="producto-unidad"
            value={datos.unidadMedida}
            onChange={(evento) => cambiar("unidadMedida", evento.target.value)}
            maxLength={30}
            ayuda="Por ejemplo: UNIDAD, METRO, CAJA."
          />

          <Campo
            etiqueta="Precio por menor (Bs)"
            nombre="precioMenor"
            id="producto-precio-menor"
            inputMode="decimal"
            value={datos.precioMenor}
            onChange={(evento) => cambiar("precioMenor", evento.target.value)}
            requerido
          />

          <Campo
            etiqueta="Precio por mayor (Bs)"
            nombre="precioMayor"
            id="producto-precio-mayor"
            inputMode="decimal"
            value={datos.precioMayor}
            onChange={(evento) => cambiar("precioMayor", evento.target.value)}
            requerido
          />

          <Campo
            etiqueta="Cantidad mínima para precio mayor"
            nombre="cantidadMinimaMayor"
            id="producto-minimo-mayor"
            tipo="number"
            min="1"
            value={datos.cantidadMinimaMayor}
            onChange={(evento) => cambiar("cantidadMinimaMayor", evento.target.value)}
            requerido
          />
        </div>

        <CampoArea
          className="mt-5"
          etiqueta="Descripción (opcional)"
          nombre="descripcion"
          id="producto-descripcion"
          value={datos.descripcion}
          onChange={(evento) => cambiar("descripcion", evento.target.value)}
          maxLength={4000}
        />

        <label className="mt-5 flex items-center gap-2 text-sm text-acero">
          <input
            type="checkbox"
            checked={datos.activo}
            onChange={(evento) => cambiar("activo", evento.target.checked)}
            className="size-4 accent-[#1664b0]"
          />
          Producto activo (visible en el catálogo)
        </label>

        {error ? (
          <div role="alert" className="mt-5 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
            <p className="font-medium">{error.mensaje}</p>
            {Array.isArray(error.detalles) && error.detalles.length > 0 ? (
              <ul className="mt-1 list-inside list-disc text-xs text-rojo/80">
                {error.detalles.map((detalle, indice) => (
                  <li key={indice}>
                    {detalle.campo ? `${detalle.campo}: ` : ""}
                    {detalle.mensaje}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {exito ? (
          <p role="status" className="mt-5 rounded-2xl bg-verde/5 px-4 py-3 text-sm text-verde">
            {exito}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <Boton type="submit" cargando={enviando}>
            {producto ? "Guardar cambios" : "Crear producto"}
          </Boton>
          <Boton href="/admin/productos" variante="contorno">
            Volver
          </Boton>
        </div>
      </form>

      {producto ? (
        <CloudinaryUploader
          productoId={producto.id}
          imagenesIniciales={producto.imagenes ?? []}
        />
      ) : null}
    </div>
  );
}
