import { Suspense } from "react";

import { Footer } from "@/components/layout/footer";
import { NavegacionMovil } from "@/components/layout/navegacion-movil";
import { Sidebar } from "@/components/layout/sidebar";
import { CarritoFlotante } from "@/components/reserva/carrito";
import { ReservaProvider } from "@/components/reserva/reserva-provider";
import { listarCategoriasActivas } from "@/server/services/categorias.service";
import { listarSucursalesActivas } from "@/server/services/sucursales.service";

// Layout del sitio público: sidebar de escritorio, navegación móvil, footer y
// proveedor del carrito. Las consultas a la base de datos viven dentro de
// <Suspense> para que el resto de la ruta se prerrenderice con cacheComponents.
export default function SitioLayout({ children }) {
  return (
    <ReservaProvider>
      <div className="fondo-corporativo flex min-h-dvh flex-col lg:flex-row">
        <Suspense
          fallback={
            <aside
              className="fondo-lateral hidden w-72 shrink-0 lg:block"
              aria-hidden="true"
            />
          }
        >
          <SidebarConCategorias />
        </Suspense>

        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<NavegacionMovil />}>
            <NavegacionConCategorias />
          </Suspense>

          <main className="m-2 flex-1 rounded-3xl bg-arena sm:m-3">{children}</main>

          <Suspense fallback={<Footer />}>
            <FooterConDatos />
          </Suspense>
        </div>

        <CarritoFlotante />
      </div>
    </ReservaProvider>
  );
}

async function SidebarConCategorias() {
  const categorias = await listarCategoriasActivas();
  return <Sidebar categorias={categorias} />;
}

async function NavegacionConCategorias() {
  const categorias = await listarCategoriasActivas();
  return <NavegacionMovil categorias={categorias} />;
}

async function FooterConDatos() {
  const [sucursales, categorias] = await Promise.all([
    listarSucursalesActivas(),
    listarCategoriasActivas(),
  ]);

  return <Footer sucursales={sucursales} categorias={categorias} />;
}
