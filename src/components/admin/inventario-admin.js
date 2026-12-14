"use client";

import { useMemo, useState } from "react";

import { Boton } from "@/components/ui/boton";
import { api } from "@/lib/api-client";

function construirFilas(productos) {
  return productos.flatMap((producto) =>
    (producto.inventarios ?? []).map((inventario) => ({ ...inventario, producto })),
  );
}

// Inventario por producto y sucursal. El stock actual solo cambia por
// movimientos (entradas, reservas y ventas); aquí únicamente se edita el
// stock mínimo, con validación visible por campo.
export function InventarioAdmin({ productos = [], sucursales = [] }) {
  const [filas, setFilas] = useState(() => construirFilas(productos));
  const [busqueda, setBusqueda] = useState("");
  const [sucursalId, setSucursalId] = useState("");
  const [editando, setEditando] = useState(null);
  const [stockMinimo, setStockMinimo] = useState("");
  const [errorCampo, setErrorCampo] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return filas.filter((fila) => {
      if (sucursalId && fila.sucursalId !== sucursalId) return false;
      if (!texto) return true;
      return (
        fila.producto.nombre.toLowerCase().includes(texto) ||
        (fila.producto.sku ?? "").toLowerCase().includes(texto)
      );
    });
  }, [filas, busqueda, sucursalId]);

  function abrirEdicion(fila) {
    setEditando(fila.id);
    setError(null);
    setErrorCampo(null);
    setStockMinimo(String(fila.stockMinimo));
  }

  function cambiarStockMinimo(valor) {
    setStockMinimo(valor);
    if (valor === "") setErrorCampo("Escribe el stock mínimo.");
    else if (!/^\d+$/.test(valor)) setErrorCampo("Solo números enteros.");
    else setErrorCampo(null);
  }

  async function guardar(fila) {
    if (guardando) return;

    if (stockMinimo === "") {
      setErrorCampo("Escribe el stock mínimo.");
      return;
    }
    if (!/^\d+$/.test(stockMinimo)) {
      setErrorCampo("Solo números enteros.");
      return;
    }

    setGuardando(true);
    setError(null);

    try {
      const respuesta = await api.actualizar(`/admin/inventario/${fila.id}`, {
        stockMinimo: Number(stockMinimo),
      });

      setFilas((actuales) =>
        actuales.map((actual) =>
          actual.id === fila.id ? { ...actual, ...respuesta.data } : actual,
        ),
      );
      setEditando(null);
    } catch (err) {
      setError(err?.message ?? "No se pudo actualizar el stock mínimo.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
          Inventario
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          Stock actual, reservado y mínimo por producto y sucursal. Solo el stock mínimo se
          edita manualmente.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar por producto o código"
          aria-label="Buscar en inventario"
          className="h-10 flex-1 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        />

        <select
          value={sucursalId}
          onChange={(evento) => setSucursalId(evento.target.value)}
          aria-label="Filtrar por sucursal"
          className="h-10 rounded-full border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
        >
          <option value="">Todas las sucursales</option>
          {sucursales.map((sucursal) => (
            <option key={sucursal.id} value={sucursal.id}>
              {sucursal.nombre}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
          {error}
        </p>
      ) : null}

      {filtradas.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-acero/15 bg-arena/30 px-6 py-10 text-center text-sm text-acero/60">
          No hay registros de inventario que coincidan.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-acero/10 bg-white shadow-sm">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead>
              <tr className="border-b border-acero/10 text-xs uppercase tracking-wide text-acero/40">
                <th className="px-4 py-3 font-medium">Producto</th>
                <th className="px-4 py-3 font-medium">Sucursal</th>
                <th className="px-4 py-3 text-right font-medium">Actual</th>
                <th className="px-4 py-3 text-right font-medium">Reservado</th>
                <th className="px-4 py-3 text-right font-medium">Disponible</th>
                <th className="px-4 py-3 text-right font-medium">Mínimo</th>
                <th className="px-4 py-3 text-right font-medium">Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((fila) => (
                <FilaInventario
                  key={fila.id}
                  fila={fila}
                  editando={editando === fila.id}
                  stockMinimo={stockMinimo}
                  errorCampo={editando === fila.id ? errorCampo : null}
                  onStockMinimo={cambiarStockMinimo}
                  onAbrir={() => abrirEdicion(fila)}
                  onCerrar={() => setEditando(null)}
                  onGuardar={() => guardar(fila)}
                  guardando={guardando}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function FilaInventario({
  fila,
  editando,
  stockMinimo,
  errorCampo,
  onStockMinimo,
  onAbrir,
  onCerrar,
  onGuardar,
  guardando,
}) {
  const disponible = fila.stockActual - fila.stockReservado;

  return (
    <>
      <tr className="border-b border-acero/5 last:border-0">
        <td className="px-4 py-3">
          <span className="block font-medium text-acero">{fila.producto.nombre}</span>
          <span className="text-xs text-acero/45">
            {fila.producto.sku ? `Código ${fila.producto.sku}` : "Sin código"}
          </span>
        </td>
        <td className="px-4 py-3 text-acero/70">{fila.sucursal?.nombre ?? "—"}</td>
        <td className="px-4 py-3 text-right text-acero">{fila.stockActual}</td>
        <td className="px-4 py-3 text-right text-acero/60">{fila.stockReservado}</td>
        <td
          className={`px-4 py-3 text-right font-medium ${
            disponible <= 0 ? "text-rojo" : "text-acero"
          }`}
        >
          {disponible}
        </td>
        <td className="px-4 py-3 text-right text-acero/60">{fila.stockMinimo}</td>
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            onClick={editando ? onCerrar : onAbrir}
            className="rounded-full px-3 py-1 text-xs font-medium text-azul transition-colors hover:bg-azul/5"
          >
            {editando ? "Cerrar" : "Editar mínimo"}
          </button>
        </td>
      </tr>

      {editando ? (
        <tr className="border-b border-acero/5 bg-arena/20">
          <td colSpan={7} className="px-4 py-4">
            <div className="flex flex-wrap items-start gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
                Stock mínimo
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={stockMinimo}
                  onChange={(evento) => onStockMinimo(evento.target.value)}
                  aria-invalid={errorCampo ? true : undefined}
                  aria-describedby={errorCampo ? `minimo-${fila.id}-error` : undefined}
                  className="h-9 w-28 rounded-xl border border-acero/15 bg-white px-3 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo"
                />
                {errorCampo ? (
                  <span
                    id={`minimo-${fila.id}-error`}
                    role="alert"
                    className="text-xs font-medium text-rojo"
                  >
                    {errorCampo}
                  </span>
                ) : null}
              </label>

              <Boton tamano="sm" onClick={onGuardar} cargando={guardando}>
                Guardar mínimo
              </Boton>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
