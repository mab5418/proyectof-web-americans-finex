"use client";

import { useMemo, useState } from "react";

import { Boton } from "@/components/ui/boton";
import { api } from "@/lib/api-client";

function construirFilas(productos) {
  return productos.flatMap((producto) =>
    (producto.inventarios ?? []).map((inventario) => ({ ...inventario, producto })),
  );
}

// Ajuste de stock por producto y sucursal. Cada cambio genera un movimiento
// auditable en el servidor (PATCH /admin/inventario/[id]).
export function InventarioAdmin({ productos = [], sucursales = [] }) {
  const [filas, setFilas] = useState(() => construirFilas(productos));
  const [busqueda, setBusqueda] = useState("");
  const [sucursalId, setSucursalId] = useState("");
  const [editando, setEditando] = useState(null);
  const [formulario, setFormulario] = useState({ stockActual: "", stockMinimo: "", motivo: "" });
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
    setFormulario({
      stockActual: String(fila.stockActual),
      stockMinimo: String(fila.stockMinimo),
      motivo: "",
    });
  }

  async function guardar(fila) {
    setGuardando(true);
    setError(null);

    try {
      const respuesta = await api.actualizar(`/admin/inventario/${fila.id}`, {
        stockActual: Number(formulario.stockActual),
        stockMinimo: Number(formulario.stockMinimo),
        motivo: formulario.motivo.trim() || null,
      });

      setFilas((actuales) =>
        actuales.map((actual) =>
          actual.id === fila.id ? { ...actual, ...respuesta.data } : actual,
        ),
      );
      setEditando(null);
    } catch (err) {
      setError(err?.message ?? "No se pudo ajustar el inventario.");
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
          Stock actual, reservado y mínimo por producto y sucursal.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar por producto o SKU"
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
                  formulario={formulario}
                  onFormulario={setFormulario}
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
  formulario,
  onFormulario,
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
            {fila.producto.sku ? `SKU ${fila.producto.sku}` : "Sin SKU"}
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
            {editando ? "Cerrar" : "Ajustar"}
          </button>
        </td>
      </tr>

      {editando ? (
        <tr className="border-b border-acero/5 bg-arena/20">
          <td colSpan={7} className="px-4 py-4">
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
                Stock actual
                <input
                  type="number"
                  min="0"
                  value={formulario.stockActual}
                  onChange={(evento) =>
                    onFormulario({ ...formulario, stockActual: evento.target.value })
                  }
                  className="h-9 w-28 rounded-xl border border-acero/15 bg-white px-3 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-medium text-acero/60">
                Stock mínimo
                <input
                  type="number"
                  min="0"
                  value={formulario.stockMinimo}
                  onChange={(evento) =>
                    onFormulario({ ...formulario, stockMinimo: evento.target.value })
                  }
                  className="h-9 w-28 rounded-xl border border-acero/15 bg-white px-3 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
                />
              </label>

              <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs font-medium text-acero/60">
                Motivo
                <input
                  value={formulario.motivo}
                  onChange={(evento) =>
                    onFormulario({ ...formulario, motivo: evento.target.value })
                  }
                  maxLength={500}
                  placeholder="Ajuste manual de stock"
                  className="h-9 rounded-xl border border-acero/15 bg-white px-3 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
                />
              </label>

              <Boton tamano="sm" onClick={onGuardar} cargando={guardando}>
                Guardar ajuste
              </Boton>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
