"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Boton } from "@/components/ui/boton";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { api, esErrorApi } from "@/lib/api-client";
import { aTexto } from "@/lib/dinero";

function stockTotal(producto) {
  return (producto.inventarios ?? []).reduce((suma, inv) => suma + inv.stockActual, 0);
}

export function ProductosAdmin({ productos = [] }) {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const [desactivando, setDesactivando] = useState(null);
  const [error, setError] = useState(null);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return productos;
    return productos.filter(
      (producto) =>
        producto.nombre.toLowerCase().includes(texto) ||
        (producto.sku ?? "").toLowerCase().includes(texto),
    );
  }, [productos, busqueda]);

  async function desactivar(producto) {
    const confirmado = window.confirm(
      `¿Desactivar "${producto.nombre}"? Dejará de mostrarse en el catálogo público.`,
    );
    if (!confirmado) return;

    setDesactivando(producto.id);
    setError(null);

    try {
      await api.eliminar(`/admin/productos/${producto.id}`);
      router.refresh();
    } catch (err) {
      setError(esErrorApi(err) ? err.mensaje : "No se pudo desactivar el producto.");
    } finally {
      setDesactivando(null);
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
            Productos
          </h1>
          <p className="mt-1 text-sm text-acero/60">{productos.length} productos registrados</p>
        </div>

        <Boton href="/admin/productos/nuevo">Nuevo producto</Boton>
      </div>

      <div className="mt-5">
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar por nombre o SKU"
          aria-label="Buscar productos"
          className="h-10 w-full max-w-sm rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        />
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
          {error}
        </p>
      ) : null}

      {filtrados.length === 0 ? (
        <EstadoVacio
          className="mt-6"
          titulo="No hay productos"
          descripcion="Crea el primer producto para que aparezca en el catálogo."
          accion={
            <Boton href="/admin/productos/nuevo" tamano="sm">
              Nuevo producto
            </Boton>
          }
        />
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((producto) => (
            <li
              key={producto.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-acero/10 bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-arena/60">
                {producto.imagenPrincipal?.secureUrl ? (
                  <Image
                    src={producto.imagenPrincipal.secureUrl}
                    alt={
                      producto.imagenPrincipal.textoAlternativo || producto.nombre
                    }
                    fill
                    sizes="(min-width: 1280px) 380px, (min-width: 640px) 45vw, 92vw"
                    className="object-cover"
                  />
                ) : (
                  <div
                    className="grid h-full place-items-center text-azul/40"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 48 48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-12"
                    >
                      <path d="m21 7-13 13 14 14a2.5 2.5 0 0 0 3.5 0l9.5-9.5a2.5 2.5 0 0 0 0-3.5L21 7Z" />
                      <circle cx="14" cy="13" r="2" />
                    </svg>
                  </div>
                )}

                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                    producto.activo
                      ? "bg-verde text-white"
                      : "bg-acero/70 text-white"
                  }`}
                >
                  {producto.activo ? "Activo" : "Inactivo"}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-azul">
                  {producto.categoria?.nombre ?? "Sin categoría"}
                </p>
                <h2 className="mt-1 text-sm font-semibold leading-snug text-acero">
                  {producto.nombre}
                </h2>
                <p className="mt-1 text-xs text-acero/50">
                  {producto.sku ? `SKU ${producto.sku} · ` : ""}Stock total: {stockTotal(producto)}
                </p>
                <p className="mt-2 text-sm font-semibold text-acero">
                  Bs {aTexto(producto.precioMenor)}{" "}
                  <span className="text-xs font-normal text-acero/50">/ menor</span>
                </p>
                <p className="text-sm font-semibold text-acero">
                  Bs {aTexto(producto.precioMayor)}{" "}
                  <span className="text-xs font-normal text-acero/50">
                    / mayor desde {producto.cantidadMinimaMayor}
                  </span>
                </p>

                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Boton
                    href={`/admin/productos/${producto.id}/editar`}
                    tamano="sm"
                    variante="secundario"
                  >
                    Editar
                  </Boton>
                  {producto.activo ? (
                    <Boton
                      tamano="sm"
                      variante="fantasma"
                      className="text-rojo hover:bg-rojo/5"
                      onClick={() => desactivar(producto)}
                      cargando={desactivando === producto.id}
                    >
                      Desactivar
                    </Boton>
                  ) : null}
                  <Link
                    href={`/productos/${producto.slug}`}
                    className="inline-flex h-9 items-center px-3 text-sm font-medium text-azul hover:underline"
                  >
                    Ver en el sitio
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
