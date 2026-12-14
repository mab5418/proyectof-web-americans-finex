"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo, CampoArea } from "@/components/ui/campo";
import { api, esErrorApi } from "@/lib/api-client";
import { UNIDADES_PRODUCTO } from "@/lib/constantes";
import { CloudinaryUploader } from "./cloudinary-uploader";

const ETIQUETAS_CAMPO = {
  nombre: "Nombre",
  categoriaId: "Categoría",
  sku: "Código",
  slug: "Nombre del producto",
  procedencia: "Procedencia",
  unidadMedida: "Unidad",
  precio: "Precio",
  stockInicial: "Cantidad",
  sucursalEntradaId: "Sucursal de entrada",
  descripcion: "Descripción",
};

function datosIniciales(producto) {
  if (!producto) {
    return {
      nombre: "",
      categoriaId: "",
      sku: "",
      procedencia: "",
      descripcion: "",
      unidadMedida: "unidad",
      precio: "",
      stockInicial: "0",
      sucursalEntradaId: "",
      activo: true,
    };
  }

  return {
    nombre: producto.nombre,
    categoriaId: producto.categoriaId,
    sku: producto.sku ?? "",
    procedencia: producto.procedencia ?? "",
    descripcion: producto.descripcion ?? "",
    unidadMedida: producto.unidadMedida ?? "unidad",
    precio: String(producto.precio),
    stockInicial: "0",
    sucursalEntradaId: "",
    activo: producto.activo,
  };
}

function validar(datos, esNuevo) {
  const errores = {};

  if (datos.nombre.trim().length < 2) {
    errores.nombre = "Escribe el nombre del producto (mínimo 2 caracteres).";
  }
  if (!datos.categoriaId) errores.categoriaId = "Selecciona una categoría.";
  if (!datos.sku.trim()) errores.sku = "Escribe el código del producto.";
  if (datos.procedencia.trim().length < 2) {
    errores.procedencia = "Escribe la procedencia (mínimo 2 caracteres).";
  }
  if (!UNIDADES_PRODUCTO.includes(datos.unidadMedida)) {
    errores.unidadMedida = "Selecciona una unidad.";
  }

  const precio = String(datos.precio).trim().replace(",", ".");
  if (!precio) errores.precio = "Escribe el precio.";
  else if (!/^\d+(\.\d{1,2})?$/.test(precio)) {
    errores.precio = "Solo números en el precio (máximo 2 decimales).";
  }

  if (esNuevo) {
    if (!/^\d+$/.test(String(datos.stockInicial).trim())) {
      errores.stockInicial = "Solo números enteros en la cantidad.";
    }
    if (Number(datos.stockInicial) > 0 && !datos.sucursalEntradaId) {
      errores.sucursalEntradaId = "Selecciona la sucursal de entrada.";
    }
  }

  return errores;
}

function erroresDeServidor(err) {
  if (!esErrorApi(err) || !Array.isArray(err.detalles)) return {};
  return Object.fromEntries(
    err.detalles
      .filter((detalle) => detalle?.campo)
      .map((detalle) => {
        const campo = String(detalle.campo).split(".")[0];
        return [campo, detalle.mensaje];
      }),
  );
}

// Envoltorio con `key`: cada producto (o el alta de uno nuevo) monta un
// formulario distinto. Así no se reutiliza el estado del registro anterior
// cuando Next.js navega entre /admin/productos/nuevo y /admin/productos/[id]/editar.
// La generación extra fuerza un remontaje si el navegador restaura la página
// desde su caché de retroceso/avance (bfcache).
export function ProductoForm(props) {
  const [generacion, setGeneracion] = useState(0);

  useEffect(() => {
    function alMostrar(evento) {
      if (evento.persisted) setGeneracion((actual) => actual + 1);
    }

    window.addEventListener("pageshow", alMostrar);
    return () => window.removeEventListener("pageshow", alMostrar);
  }, []);

  return (
    <FormularioProducto
      key={`${props.producto?.id ?? "nuevo"}-${generacion}`}
      {...props}
    />
  );
}

function FormularioProducto({ categorias: categoriasIniciales = [], sucursales = [], producto = null }) {
  const router = useRouter();
  const [datos, setDatos] = useState(() => datosIniciales(producto));
  const [categorias, setCategorias] = useState(categoriasIniciales);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Creación rápida de categorías.
  const [nuevaCategoria, setNuevaCategoria] = useState("");
  const [creandoCategoria, setCreandoCategoria] = useState(false);
  const [errorCategoria, setErrorCategoria] = useState(null);

  const esNuevo = !producto;

  function cambiar(clave, valor) {
    setDatos((actuales) => ({ ...actuales, [clave]: valor }));
    setErrores((actuales) => ({ ...actuales, [clave]: undefined }));
  }

  function cambiarNumerico(clave, valor) {
    setDatos((actuales) => ({ ...actuales, [clave]: valor }));

    let mensaje;
    if (valor !== "" && !/^\d*([.,]\d{0,2})?$/.test(valor)) {
      mensaje = clave === "precio" ? "Solo números en el precio." : "Solo números enteros.";
    }
    setErrores((actuales) => ({ ...actuales, [clave]: mensaje }));
  }

  async function crearCategoria() {
    const nombre = nuevaCategoria.trim();
    if (!nombre || creandoCategoria) {
      if (!nombre) setErrorCategoria("Escribe el nombre de la categoría.");
      return;
    }

    setCreandoCategoria(true);
    setErrorCategoria(null);

    try {
      const respuesta = await api.crear("/categorias", { nombre });
      const categoria = respuesta.data;
      setCategorias((actuales) => [...actuales, categoria]);
      cambiar("categoriaId", categoria.id);
      setNuevaCategoria("");
    } catch (err) {
      setErrorCategoria(
        esErrorApi(err) ? err.mensaje : "No se pudo crear la categoría.",
      );
    } finally {
      setCreandoCategoria(false);
    }
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;

    const encontrados = validar(datos, esNuevo);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    setError(null);
    setExito(null);

    const cuerpo = {
      nombre: datos.nombre.trim(),
      categoriaId: datos.categoriaId,
      sku: datos.sku.trim(),
      procedencia: datos.procedencia.trim(),
      descripcion: datos.descripcion.trim() || null,
      unidadMedida: datos.unidadMedida,
      precio: datos.precio.trim(),
      activo: datos.activo,
      ...(esNuevo
        ? {
            stockInicial: Number(datos.stockInicial) || 0,
            sucursalEntradaId: datos.sucursalEntradaId || null,
          }
        : {}),
    };

    try {
      if (producto) {
        await api.actualizar(`/admin/productos/${producto.id}`, cuerpo);
        setExito("Cambios guardados.");
        router.refresh();
      } else {
        const respuesta = await api.crear("/admin/productos", cuerpo);
        // Limpia el formulario antes de salir para que un nuevo alta nunca
        // herede los valores del producto recién creado.
        setDatos(datosIniciales(null));
        setErrores({});
        setError(null);
        setNuevaCategoria("");
        router.push(`/admin/productos/${respuesta.data.id}/editar`);
      }
    } catch (err) {
      setErrores(erroresDeServidor(err));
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
            ? "Actualiza los datos, el precio y las imágenes del producto."
            : "Completa los datos. La foto se añade después de crear el producto."}
        </p>
      </header>

      <form
        onSubmit={alEnviar}
        className="rounded-3xl border border-acero/10 bg-white p-6"
        noValidate
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            etiqueta="Código"
            nombre="sku"
            id="producto-sku"
            value={datos.sku}
            onChange={(evento) => cambiar("sku", evento.target.value)}
            error={errores.sku}
            ayuda="Identificador único del producto (código)."
            maxLength={60}
            requerido
          />

          <Campo
            etiqueta="Nombre"
            nombre="nombre"
            id="producto-nombre"
            value={datos.nombre}
            onChange={(evento) => cambiar("nombre", evento.target.value)}
            error={errores.nombre}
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
              aria-invalid={errores.categoriaId ? true : undefined}
              aria-describedby={errores.categoriaId ? "producto-categoria-error" : undefined}
              className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo"
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
            {errores.categoriaId ? (
              <p id="producto-categoria-error" role="alert" className="text-xs font-medium text-rojo">
                {errores.categoriaId}
              </p>
            ) : null}

            <div className="mt-1 rounded-2xl border border-dashed border-acero/15 bg-arena/20 p-3">
              <label htmlFor="nueva-categoria" className="text-xs font-medium text-acero/70">
                Crear categoría nueva
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="nueva-categoria"
                  value={nuevaCategoria}
                  onChange={(evento) => {
                    setNuevaCategoria(evento.target.value);
                    setErrorCategoria(null);
                  }}
                  placeholder="Ej. Herramientas eléctricas"
                  maxLength={80}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-acero/15 bg-white px-3 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20"
                />
                <Boton
                  tamano="sm"
                  variante="secundario"
                  onClick={crearCategoria}
                  cargando={creandoCategoria}
                >
                  Crear
                </Boton>
              </div>
              {errorCategoria ? (
                <p role="alert" className="mt-1 text-xs font-medium text-rojo">
                  {errorCategoria}
                </p>
              ) : null}
            </div>
          </div>

          <Campo
            etiqueta="Procedencia"
            nombre="procedencia"
            id="producto-procedencia"
            value={datos.procedencia}
            onChange={(evento) => cambiar("procedencia", evento.target.value)}
            error={errores.procedencia}
            ayuda="País, ciudad o proveedor de origen."
            maxLength={120}
            requerido
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="producto-unidad" className="text-sm font-medium text-acero">
              Unidad
              <span className="text-rojo" aria-hidden="true">
                {" "}
                *
              </span>
            </label>
            <select
              id="producto-unidad"
              value={datos.unidadMedida}
              onChange={(evento) => cambiar("unidadMedida", evento.target.value)}
              aria-invalid={errores.unidadMedida ? true : undefined}
              className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo"
            >
              {UNIDADES_PRODUCTO.map((unidad) => (
                <option key={unidad} value={unidad}>
                  {unidad}
                </option>
              ))}
            </select>
            {errores.unidadMedida ? (
              <p role="alert" className="text-xs font-medium text-rojo">
                {errores.unidadMedida}
              </p>
            ) : null}
          </div>

          <Campo
            etiqueta="Precio (Bs)"
            nombre="precio"
            id="producto-precio"
            inputMode="decimal"
            value={datos.precio}
            onChange={(evento) => cambiarNumerico("precio", evento.target.value)}
            error={errores.precio}
            requerido
          />

          {esNuevo ? (
            <>
              <Campo
                etiqueta="Cantidad"
                nombre="stockInicial"
                id="producto-cantidad"
                inputMode="numeric"
                value={datos.stockInicial}
                onChange={(evento) => cambiarNumerico("stockInicial", evento.target.value)}
                error={errores.stockInicial}
                ayuda="Stock que ingresará a la sucursal de entrada."
                requerido
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="producto-sucursal-entrada" className="text-sm font-medium text-acero">
                  Sucursal de entrada
                </label>
                <select
                  id="producto-sucursal-entrada"
                  value={datos.sucursalEntradaId}
                  onChange={(evento) => cambiar("sucursalEntradaId", evento.target.value)}
                  aria-invalid={errores.sucursalEntradaId ? true : undefined}
                  aria-describedby={
                    errores.sucursalEntradaId ? "producto-sucursal-entrada-error" : undefined
                  }
                  className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo"
                >
                  <option value="">Selecciona una sucursal</option>
                  {sucursales
                    .filter((sucursal) => sucursal.activo !== false)
                    .map((sucursal) => (
                      <option key={sucursal.id} value={sucursal.id}>
                        {sucursal.nombre}
                      </option>
                    ))}
                </select>
                {errores.sucursalEntradaId ? (
                  <p
                    id="producto-sucursal-entrada-error"
                    role="alert"
                    className="text-xs font-medium text-rojo"
                  >
                    {errores.sucursalEntradaId}
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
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
                    {detalle.campo
                      ? `${ETIQUETAS_CAMPO[String(detalle.campo).split(".")[0]] ?? "Campo"}: `
                      : ""}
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
      ) : (
        <p className="rounded-2xl border border-dashed border-acero/15 bg-arena/20 px-4 py-3 text-sm text-acero/55">
          La foto del producto se podrá subir desde la pantalla de edición, una vez creado.
        </p>
      )}
    </div>
  );
}
