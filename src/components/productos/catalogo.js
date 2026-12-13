import Link from "next/link";

import { Boton } from "@/components/ui/boton";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { Paginacion } from "@/components/ui/paginacion";
import { NEGOCIO } from "@/data/contenido-oficial";
import { BuscadorProductos } from "./buscador-productos";
import { FiltroCategorias } from "./filtro-categorias";
import { InterruptorPrecios } from "./interruptor-precios";
import { ProductoCard } from "./producto-card";

// Construye una URL de /productos conservando los filtros activos.
// Los valores por defecto (página 1, vista menor) se omiten.
function hrefCon(filtros, cambios = {}) {
  const combinado = { ...filtros, ...cambios };
  const parametros = new URLSearchParams();

  if (combinado.q) parametros.set("q", combinado.q);
  if (combinado.categoria) parametros.set("categoria", combinado.categoria);
  if (combinado.sucursal) parametros.set("sucursal", combinado.sucursal);
  if (combinado.vista === "mayor") parametros.set("vista", "mayor");
  if (Number(combinado.pagina) > 1) parametros.set("pagina", String(combinado.pagina));

  const texto = parametros.toString();
  return texto ? `/productos?${texto}` : "/productos";
}

export function Catalogo({
  productos = [],
  meta = { pagina: 1, limite: 12, total: 0 },
  categorias = [],
  sucursales = [],
  filtros,
}) {
  const totalPaginas = Math.max(1, Math.ceil((meta.total ?? 0) / (meta.limite || 12)));
  const hayFiltros = Boolean(filtros.q || filtros.categoria || filtros.sucursal);

  const opcionesCategoria = [
    {
      clave: "todas",
      etiqueta: "Todas",
      href: hrefCon(filtros, { categoria: undefined, pagina: 1 }),
      activa: !filtros.categoria,
    },
    ...categorias.map((categoria) => ({
      clave: categoria.slug,
      etiqueta: categoria.nombre,
      href: hrefCon(filtros, { categoria: categoria.slug, pagina: 1 }),
      activa: filtros.categoria === categoria.slug,
    })),
  ];

  const opcionesSucursal = [
    {
      clave: "todas",
      etiqueta: "Todas",
      href: hrefCon(filtros, { sucursal: undefined, pagina: 1 }),
      activa: !filtros.sucursal,
    },
    ...sucursales.map((sucursal) => ({
      clave: sucursal.slug,
      etiqueta: sucursal.nombre,
      href: hrefCon(filtros, { sucursal: sucursal.slug, pagina: 1 }),
      activa: filtros.sucursal === sucursal.slug,
    })),
  ];

  return (
    <section className="contenedor py-10 sm:py-14" aria-labelledby="catalogo-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            id="catalogo-titulo"
            className="text-3xl font-semibold tracking-tight text-acero sm:text-4xl"
          >
            Productos
          </h1>
          <p className="mt-2 text-sm text-acero/60">
            {meta.total} {meta.total === 1 ? "producto" : "productos"}
            {hayFiltros ? " con los filtros aplicados" : ""}
          </p>
        </div>

        <InterruptorPrecios
          vista={filtros.vista}
          hrefMenor={hrefCon(filtros, { vista: "menor", pagina: 1 })}
          hrefMayor={hrefCon(filtros, { vista: "mayor", pagina: 1 })}
        />
      </div>

      <div className="mt-6">
        <BuscadorProductos valor={filtros.q} filtros={filtros} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <FiltroCategorias etiqueta="Categorías" opciones={opcionesCategoria} />
        <FiltroCategorias etiqueta="Sucursal" opciones={opcionesSucursal} />
      </div>

      {hayFiltros ? (
        <div className="mt-4">
          <Link href="/productos" className="text-sm font-medium text-azul hover:underline">
            Limpiar filtros
          </Link>
        </div>
      ) : null}

      <div className="mt-8">
        {productos.length > 0 ? (
          <>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {productos.map((producto) => (
                <li key={producto.id}>
                  <ProductoCard producto={producto} vista={filtros.vista} />
                </li>
              ))}
            </ul>

            <Paginacion
              className="mt-8"
              pagina={meta.pagina}
              totalPaginas={totalPaginas}
              hrefPagina={(pagina) => hrefCon(filtros, { pagina })}
            />
          </>
        ) : (
          <EstadoVacio
            titulo={
              hayFiltros
                ? "No encontramos productos con esos filtros"
                : "El catálogo estará disponible pronto"
            }
            descripcion={
              hayFiltros
                ? "Prueba con otra búsqueda o quita los filtros."
                : "Estamos cargando nuestros productos. Mientras tanto, puedes escribirnos por WhatsApp."
            }
            accion={
              hayFiltros ? (
                <Boton href="/productos" variante="contorno" tamano="sm">
                  Ver todo el catálogo
                </Boton>
              ) : (
                <Boton
                  href={NEGOCIO.whatsappEnlace}
                  variante="whatsapp"
                  tamano="sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Escribir por WhatsApp
                </Boton>
              )
            }
          />
        )}
      </div>
    </section>
  );
}
