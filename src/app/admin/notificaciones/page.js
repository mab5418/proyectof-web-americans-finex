import { PanelNotificaciones } from "@/components/admin/panel-notificaciones";
import { metadatosPagina } from "@/lib/seo";
import { requerirAdminEnPagina } from "@/server/auth/permisos";
import { listarNotificaciones } from "@/server/services/notificaciones.service";

export const metadata = metadatosPagina({
  titulo: "Notificaciones",
  ruta: "/admin/notificaciones",
  noindex: true,
});

export default async function AdminNotificacionesPage({ searchParams }) {
  const usuario = await requerirAdminEnPagina();

  const parametros = (await searchParams) ?? {};
  const soloActivas = parametros.activas === "true";

  const resultado = await listarNotificaciones({
    usuarioId: usuario.id,
    soloActivas,
    limite: 50,
  });

  return (
    <section>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
          Notificaciones
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          Alertas de stock y nuevas reservas. Cada administrador marca sus propias lecturas.
        </p>
      </div>

      <form
        action="/admin/notificaciones"
        method="get"
        className="mt-4 flex flex-wrap items-center gap-3"
      >
        <label className="flex items-center gap-2 text-sm text-acero/70">
          <input
            type="checkbox"
            name="activas"
            value="true"
            defaultChecked={soloActivas}
            className="size-4 accent-[#1664b0]"
          />
          Solo sin resolver
        </label>
        <button
          type="submit"
          className="inline-flex h-9 items-center rounded-full border border-acero/15 px-4 text-sm font-medium text-acero transition-colors hover:border-azul hover:text-azul"
        >
          Filtrar
        </button>
      </form>

      <div className="mt-6">
        <PanelNotificaciones iniciales={resultado.data} />
      </div>
    </section>
  );
}
