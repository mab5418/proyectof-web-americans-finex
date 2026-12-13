"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { api, esErrorApi } from "@/lib/api-client";
import { aTexto, multiplicar, sumar } from "@/lib/dinero";
import { MetodoPago } from "@/lib/constantes";
import { precioAplicable } from "@/lib/precios";

const METODOS = [
  { valor: MetodoPago.EFECTIVO, etiqueta: "Efectivo" },
  { valor: MetodoPago.QR, etiqueta: "QR" },
  { valor: MetodoPago.OTRO, etiqueta: "Otro" },
];

function stockEnSucursal(producto, sucursalId) {
  const inventario = (producto.inventarios ?? []).find((i) => i.sucursalId === sucursalId);
  return inventario?.stockDisponible ?? 0;
}

// Venta directa de mostrador: descuenta stockActual de forma transaccional en
// el servidor. Aquí solo se arma la venta y se envían productoId + cantidad.
export function VentaMostrador({ productos = [], sucursal }) {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const [lineas, setLineas] = useState([]);
  const [metodoPago, setMetodoPago] = useState(MetodoPago.EFECTIVO);
  const [cliente, setCliente] = useState({ nombre: "", telefono: "" });
  const [enviando, setEnviando] = useState(false);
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

  const lineasCalculadas = useMemo(
    () =>
      lineas.map((linea) => {
        const { tipoPrecio, precioUnitario } = precioAplicable(linea);
        return {
          ...linea,
          tipoPrecio,
          precioUnitario,
          subtotal: multiplicar(precioUnitario, linea.cantidad),
        };
      }),
    [lineas],
  );

  const total = useMemo(
    () => sumar(...lineasCalculadas.map((linea) => linea.subtotal)),
    [lineasCalculadas],
  );

  function agregar(producto) {
    const stock = stockEnSucursal(producto, sucursal.id);

    setLineas((actuales) => {
      const existente = actuales.find((linea) => linea.productoId === producto.id);

      if (existente) {
        return actuales.map((linea) =>
          linea.productoId === producto.id
            ? { ...linea, cantidad: Math.min(stock, linea.cantidad + 1) }
            : linea,
        );
      }

      if (stock < 1) return actuales;

      return [
        ...actuales,
        {
          productoId: producto.id,
          nombre: producto.nombre,
          sku: producto.sku,
          precioMenor: producto.precioMenor,
          precioMayor: producto.precioMayor,
          cantidadMinimaMayor: producto.cantidadMinimaMayor,
          cantidad: 1,
          stock,
        },
      ];
    });
  }

  function cambiarCantidad(productoId, cantidad) {
    setLineas((actuales) =>
      actuales.map((linea) =>
        linea.productoId === productoId
          ? {
              ...linea,
              cantidad: Math.min(linea.stock, Math.max(1, Math.trunc(Number(cantidad) || 1))),
            }
          : linea,
      ),
    );
  }

  function quitar(productoId) {
    setLineas((actuales) => actuales.filter((linea) => linea.productoId !== productoId));
  }

  async function registrarVenta() {
    if (enviando || lineas.length === 0) return;

    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.crear("/vendedor/ventas", {
        clienteNombre: cliente.nombre.trim() || undefined,
        clienteTelefono: cliente.telefono.trim() || undefined,
        metodoPago,
        items: lineas.map((linea) => ({
          productoId: linea.productoId,
          cantidad: linea.cantidad,
        })),
      });

      router.push(`/vendedor/ventas/${respuesta.data.id}/comprobante`);
    } catch (err) {
      setError(esErrorApi(err) ? err.mensaje : "No se pudo registrar la venta.");
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
      <section aria-labelledby="catalogo-mostrador">
        <h1
          id="catalogo-mostrador"
          className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
        >
          Venta de mostrador
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          Sucursal {sucursal.nombre} · el stock se descuenta al registrar la venta
        </p>

        <div className="mt-5">
          <Campo
            etiqueta="Buscar producto"
            nombre="busqueda"
            id="busqueda-mostrador"
            tipo="search"
            placeholder="Nombre o SKU"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </div>

        {filtrados.length === 0 ? (
          <EstadoVacio
            className="mt-5"
            titulo="Sin productos disponibles"
            descripcion="No hay productos con stock en esta sucursal o la búsqueda no coincide."
          />
        ) : (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {filtrados.map((producto) => {
              const stock = stockEnSucursal(producto, sucursal.id);

              return (
                <li
                  key={producto.id}
                  className="flex flex-col rounded-2xl border border-acero/10 bg-white p-4"
                >
                  <p className="text-sm font-semibold leading-snug text-acero">
                    {producto.nombre}
                  </p>
                  <p className="mt-0.5 text-xs text-acero/50">
                    {producto.sku ? `SKU ${producto.sku} · ` : ""}
                    Stock disponible: {stock}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="text-sm font-semibold text-acero">
                      Bs {aTexto(producto.precioMenor)}
                    </span>
                    <Boton
                      tamano="sm"
                      variante="secundario"
                      onClick={() => agregar(producto)}
                      disabled={stock < 1}
                    >
                      Agregar
                    </Boton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside className="h-fit rounded-3xl border border-acero/10 bg-white p-5 shadow-sm xl:sticky xl:top-24">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
          Venta
        </h2>

        {lineasCalculadas.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-acero/15 bg-arena/30 px-4 py-6 text-center text-sm text-acero/50">
            Agrega productos para comenzar.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {lineasCalculadas.map((linea) => (
              <li key={linea.productoId} className="rounded-2xl bg-arena/30 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate text-sm font-medium text-acero">
                    {linea.nombre}
                  </p>
                  <button
                    type="button"
                    onClick={() => quitar(linea.productoId)}
                    aria-label={`Quitar ${linea.nombre}`}
                    className="text-xs font-medium text-rojo hover:underline"
                  >
                    Quitar
                  </button>
                </div>
                <p className="text-xs text-acero/55">
                  Bs {aTexto(linea.precioUnitario)} c/u
                  {linea.tipoPrecio === "MAYOR" ? " · mayorista" : ""}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="inline-flex h-8 items-center rounded-full border border-acero/15 bg-white">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(linea.productoId, linea.cantidad - 1)}
                      disabled={linea.cantidad <= 1}
                      aria-label={`Quitar una unidad de ${linea.nombre}`}
                      className="grid h-full w-8 place-items-center rounded-l-full text-acero disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-xs text-acero">{linea.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(linea.productoId, linea.cantidad + 1)}
                      disabled={linea.cantidad >= linea.stock}
                      aria-label={`Añadir una unidad de ${linea.nombre}`}
                      className="grid h-full w-8 place-items-center rounded-r-full text-acero disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm font-semibold text-acero">
                    Bs {aTexto(linea.subtotal)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-acero/10 pt-3 text-base font-semibold text-acero">
          <span>Total</span>
          <span>Bs {aTexto(total)}</span>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="metodo-pago" className="text-sm font-medium text-acero">
              Método de pago
            </label>
            <select
              id="metodo-pago"
              value={metodoPago}
              onChange={(evento) => setMetodoPago(evento.target.value)}
              className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
            >
              {METODOS.map((metodo) => (
                <option key={metodo.valor} value={metodo.valor}>
                  {metodo.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <Campo
            etiqueta="Cliente (opcional)"
            nombre="clienteNombre"
            id="venta-cliente"
            value={cliente.nombre}
            onChange={(evento) => setCliente({ ...cliente, nombre: evento.target.value })}
            maxLength={120}
          />

          <Campo
            etiqueta="Teléfono del cliente (opcional)"
            nombre="clienteTelefono"
            id="venta-telefono"
            tipo="tel"
            inputMode="tel"
            value={cliente.telefono}
            onChange={(evento) => setCliente({ ...cliente, telefono: evento.target.value })}
            maxLength={30}
          />
        </div>

        {error ? (
          <p role="alert" className="mt-4 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
            {error}
          </p>
        ) : null}

        <Boton
          className="mt-4 w-full"
          onClick={registrarVenta}
          cargando={enviando}
          disabled={lineas.length === 0}
        >
          Registrar venta
        </Boton>
      </aside>
    </div>
  );
}
