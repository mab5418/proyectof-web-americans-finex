"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { api, esErrorApi } from "@/lib/api-client";
import { formatearFechaHora } from "@/lib/fechas";

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function erroresDeServidor(err) {
  if (!esErrorApi(err) || !Array.isArray(err.detalles)) return {};
  return Object.fromEntries(
    err.detalles
      .filter((detalle) => detalle?.campo)
      .map((detalle) => [String(detalle.campo).split(".")[0], detalle.mensaje]),
  );
}

// Gestión de vendedores e invitaciones. El rol y la sucursal del registro
// salen de la invitación, nunca de datos manipulables del navegador.
export function VendedoresAdmin({ vendedores = [], sucursales = [], invitaciones = [] }) {
  const router = useRouter();
  const [invitacion, setInvitacion] = useState({ email: "", sucursalId: "" });
  const [generando, setGenerando] = useState(false);
  const [creada, setCreada] = useState(null);
  const [error, setError] = useState(null);
  const [erroresInvitacion, setErroresInvitacion] = useState({});
  const [errorSucursalVendedor, setErrorSucursalVendedor] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [ocupado, setOcupado] = useState(null);

  function construirEnlace(token) {
    const base =
      process.env.NEXT_PUBLIC_APP_URL ||
      (typeof window !== "undefined" ? window.location.origin : "");
    return `${base.replace(/\/$/, "")}/login?invitacion=${token}`;
  }

  const enlaceRegistro = creada
    ? (creada.enlace ?? construirEnlace(creada.token))
    : null;

  async function crearInvitacion(evento) {
    evento.preventDefault();
    if (generando) return;

    const nuevos = {};
    const correo = invitacion.email.trim();
    if (!correo) nuevos.email = "Escribe el correo del vendedor.";
    else if (!PATRON_CORREO.test(correo)) {
      nuevos.email = "Escribe un correo válido (ejemplo@dominio.com).";
    }
    if (!invitacion.sucursalId) nuevos.sucursalId = "Selecciona la sucursal del vendedor.";

    setErroresInvitacion(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setGenerando(true);
    setError(null);
    setCreada(null);
    setCopiado(false);

    try {
      const respuesta = await api.crear("/admin/vendedores/invitaciones", {
        email: correo,
        rol: "VENDEDOR",
        sucursalId: invitacion.sucursalId,
      });
      setCreada(respuesta.data);
      setInvitacion({ email: "", sucursalId: "" });
      router.refresh();
    } catch (err) {
      setErroresInvitacion(erroresDeServidor(err));
      setError(esErrorApi(err) ? err.mensaje : "No se pudo crear la invitación.");
    } finally {
      setGenerando(false);
    }
  }

  async function actualizar(vendedor, cambios) {
    if (cambios.sucursalId !== undefined && !cambios.sucursalId) {
      setErrorSucursalVendedor("Selecciona una sucursal para el vendedor.");
      return;
    }

    setErrorSucursalVendedor(null);
    setOcupado(vendedor.id);
    setError(null);

    try {
      await api.actualizar(`/admin/vendedores/${vendedor.id}`, cambios);
      router.refresh();
    } catch (err) {
      setError(esErrorApi(err) ? err.mensaje : "No se pudo actualizar el vendedor.");
    } finally {
      setOcupado(null);
    }
  }

  async function copiarEnlace() {
    if (!enlaceRegistro) return;
    try {
      await navigator.clipboard.writeText(enlaceRegistro);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
          Vendedores
        </h1>
        <p className="mt-1 text-sm text-acero/60">
          Personal de ventas, sucursales asignadas e invitaciones de registro.
        </p>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
            Equipo de ventas
          </h2>

          {vendedores.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-acero/15 bg-arena/30 px-4 py-8 text-center text-sm text-acero/50">
              Todavía no hay vendedores registrados.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {vendedores.map((vendedor) => (
                <li
                  key={vendedor.id}
                  className="rounded-2xl border border-acero/10 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-acero">{vendedor.nombre}</p>
                      <p className="truncate text-xs text-acero/50">{vendedor.email}</p>
                      {vendedor.telefono ? (
                        <p className="text-xs text-acero/50">{vendedor.telefono}</p>
                      ) : null}
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                        vendedor.estado === "ACTIVO"
                          ? "bg-verde/10 text-verde"
                          : "bg-acero/10 text-acero/60"
                      }`}
                    >
                      {vendedor.estado === "ACTIVO" ? "Activo" : "Desactivado"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={`sucursal-${vendedor.id}`}
                      className="text-xs font-medium text-acero/60"
                    >
                      Sucursal
                    </label>
                    <select
                      id={`sucursal-${vendedor.id}`}
                      value={vendedor.sucursalId ?? ""}
                      disabled={ocupado === vendedor.id}
                      onChange={(evento) =>
                        actualizar(vendedor, { sucursalId: evento.target.value })
                      }
                      aria-invalid={errorSucursalVendedor ? true : undefined}
                      aria-describedby={
                        errorSucursalVendedor ? `sucursal-${vendedor.id}-error` : undefined
                      }
                      className="h-8 rounded-full border border-acero/15 bg-white px-3 text-xs text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 disabled:opacity-50 aria-[invalid=true]:border-rojo"
                    >
                      <option value="">Sin sucursal</option>
                      {sucursales.map((sucursal) => (
                        <option key={sucursal.id} value={sucursal.id}>
                          {sucursal.nombre}
                        </option>
                      ))}
                    </select>
                    {errorSucursalVendedor ? (
                      <p
                        id={`sucursal-${vendedor.id}-error`}
                        role="alert"
                        className="w-full text-xs font-medium text-rojo"
                      >
                        {errorSucursalVendedor}
                      </p>
                    ) : null}

                    <Boton
                      tamano="sm"
                      variante="fantasma"
                      className={
                        vendedor.estado === "ACTIVO"
                          ? "text-rojo hover:bg-rojo/5"
                          : "text-verde hover:bg-verde/5"
                      }
                      onClick={() =>
                        actualizar(vendedor, {
                          estado: vendedor.estado === "ACTIVO" ? "DESACTIVADO" : "ACTIVO",
                        })
                      }
                      cargando={ocupado === vendedor.id}
                    >
                      {vendedor.estado === "ACTIVO" ? "Desactivar" : "Activar"}
                    </Boton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
            Invitar vendedor
          </h2>

          <form
            onSubmit={crearInvitacion}
            className="mt-3 space-y-4 rounded-2xl border border-acero/10 bg-white p-4"
            noValidate
          >
            <Campo
              etiqueta="Correo del vendedor"
              nombre="email"
              id="invitacion-email"
              tipo="email"
              value={invitacion.email}
              onChange={(evento) => {
                setInvitacion({ ...invitacion, email: evento.target.value });
                setErroresInvitacion((actuales) => ({ ...actuales, email: undefined }));
              }}
              error={erroresInvitacion.email}
              requerido
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="invitacion-sucursal"
                className="text-sm font-medium text-acero"
              >
                Sucursal
              </label>
              <select
                id="invitacion-sucursal"
                value={invitacion.sucursalId}
                onChange={(evento) => {
                  setInvitacion({ ...invitacion, sucursalId: evento.target.value });
                  setErroresInvitacion((actuales) => ({ ...actuales, sucursalId: undefined }));
                }}
                aria-invalid={erroresInvitacion.sucursalId ? true : undefined}
                aria-describedby={
                  erroresInvitacion.sucursalId ? "invitacion-sucursal-error" : undefined
                }
                className="h-11 rounded-2xl border border-acero/15 bg-white px-4 text-sm text-acero focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/20 aria-[invalid=true]:border-rojo"
              >
                <option value="">Selecciona una sucursal</option>
                {sucursales.map((sucursal) => (
                  <option key={sucursal.id} value={sucursal.id}>
                    {sucursal.nombre}
                  </option>
                ))}
              </select>
              {erroresInvitacion.sucursalId ? (
                <p
                  id="invitacion-sucursal-error"
                  role="alert"
                  className="text-xs font-medium text-rojo"
                >
                  {erroresInvitacion.sucursalId}
                </p>
              ) : null}
            </div>

            <Boton type="submit" cargando={generando} className="w-full">
              Generar invitación
            </Boton>
          </form>

          {enlaceRegistro ? (
            <div className="mt-4 rounded-2xl border border-verde/20 bg-verde/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-verde">
                Enlace de registro (se muestra una sola vez)
              </p>
              {creada.correo?.enviado ? (
                <p role="status" className="mt-2 text-xs font-medium text-verde">
                  Invitación enviada por correo a {creada.email}.
                </p>
              ) : (
                <p role="alert" className="mt-2 text-xs font-medium text-amber-700">
                  {creada.correo?.aviso ??
                    "No se pudo enviar el correo. Copia el enlace manualmente."}
                </p>
              )}
              <p className="mt-2 break-all rounded-xl bg-white px-3 py-2 font-mono text-xs text-acero">
                {enlaceRegistro}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Boton tamano="sm" variante="secundario" onClick={copiarEnlace}>
                  {copiado ? "Copiado" : "Copiar enlace"}
                </Boton>
                <span className="text-xs text-acero/50">
                  Vence {formatearFechaHora(creada.expiraEn)} (24 horas)
                </span>
              </div>
            </div>
          ) : null}

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-acero/40">
            Invitaciones recientes
          </h3>
          {invitaciones.length === 0 ? (
            <p className="mt-2 text-sm text-acero/50">Sin invitaciones generadas.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {invitaciones.slice(0, 8).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-acero/10 bg-white px-3 py-2 text-xs"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-acero">
                      {item.email}
                    </span>
                    <span className="text-acero/45">
                      {item.sucursal?.nombre ?? "Sin sucursal"} ·{" "}
                      {item.usadaEn
                        ? "Usada"
                        : item.expirada
                          ? "Expirada"
                          : `Vence ${formatearFechaHora(item.expiraEn)}`}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      item.usadaEn
                        ? "bg-acero/10 text-acero/60"
                        : item.expirada
                          ? "bg-rojo/10 text-rojo"
                          : "bg-azul/10 text-azul"
                    }`}
                  >
                    {item.usadaEn ? "Usada" : item.expirada ? "Expirada" : "Vigente"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
