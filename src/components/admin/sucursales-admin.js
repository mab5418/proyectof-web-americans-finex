"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import { api } from "@/lib/api-client";
import { resumirHorarios } from "@/lib/fechas";

const DIAS = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

// Horario general oficial: Lun–Vie 08:30–18:30, Sáb 08:30–16:00, Dom cerrado.
const HORARIO_BASE = [
  { diaSemana: 1, horaApertura: "08:30", horaCierre: "18:30", cerrado: false },
  { diaSemana: 2, horaApertura: "08:30", horaCierre: "18:30", cerrado: false },
  { diaSemana: 3, horaApertura: "08:30", horaCierre: "18:30", cerrado: false },
  { diaSemana: 4, horaApertura: "08:30", horaCierre: "18:30", cerrado: false },
  { diaSemana: 5, horaApertura: "08:30", horaCierre: "18:30", cerrado: false },
  { diaSemana: 6, horaApertura: "08:30", horaCierre: "16:00", cerrado: false },
  { diaSemana: 7, horaApertura: "00:00", horaCierre: "00:00", cerrado: true },
];

function horariosIniciales(sucursal) {
  return HORARIO_BASE.map((base) => {
    const existente = sucursal?.horarios?.find((horario) => horario.diaSemana === base.diaSemana);
    return existente ? { ...base, ...existente } : { ...base };
  });
}

function formularioInicial(sucursal) {
  return {
    nombre: sucursal?.nombre ?? "",
    direccion: sucursal?.direccion ?? "",
    ciudad: sucursal?.ciudad ?? "",
    telefono: sucursal?.telefono ?? "",
    whatsapp: sucursal?.whatsapp ?? "",
    mapsUrl: sucursal?.mapsUrl ?? "",
    activo: sucursal?.activo ?? true,
    horarios: horariosIniciales(sucursal),
  };
}

export function SucursalesAdmin({ sucursales = [] }) {
  const router = useRouter();
  const [editando, setEditando] = useState(null); // null | "nueva" | id
  const [formulario, setFormulario] = useState(formularioInicial());
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const esNueva = editando === "nueva";

  function abrir(sucursal) {
    setError(null);
    setFormulario(formularioInicial(sucursal));
    setEditando(sucursal?.id ?? "nueva");
  }

  function actualizarHorario(diaSemana, cambios) {
    setFormulario((actual) => ({
      ...actual,
      horarios: actual.horarios.map((horario) =>
        horario.diaSemana === diaSemana ? { ...horario, ...cambios } : horario,
      ),
    }));
  }

  async function guardar(evento) {
    evento.preventDefault();
    if (guardando) return;

    setGuardando(true);
    setError(null);

    const cuerpo = {
      nombre: formulario.nombre.trim(),
      direccion: formulario.direccion.trim(),
      ciudad: formulario.ciudad.trim(),
      telefono: formulario.telefono.trim(),
      whatsapp: formulario.whatsapp.trim() || formulario.telefono.trim(),
      mapsUrl:
        formulario.mapsUrl.trim() ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${formulario.direccion}, ${formulario.ciudad}, Bolivia`,
        )}`,
      ...(esNueva ? {} : { activo: formulario.activo }),
      horarios: formulario.horarios.map((horario) => ({
        diaSemana: horario.diaSemana,
        horaApertura: horario.cerrado ? "00:00" : horario.horaApertura,
        horaCierre: horario.cerrado ? "00:00" : horario.horaCierre,
        cerrado: horario.cerrado,
      })),
    };

    try {
      if (esNueva) {
        await api.crear("/admin/sucursales", cuerpo);
      } else {
        await api.actualizar(`/admin/sucursales/${editando}`, cuerpo);
      }
      setEditando(null);
      router.refresh();
    } catch (err) {
      setError(err?.message ?? "No se pudo guardar la sucursal.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl">
            Sucursales
          </h1>
          <p className="mt-1 text-sm text-acero/60">
            Direcciones, contacto y horarios de atención.
          </p>
        </div>

        <Boton onClick={() => abrir(null)}>Nueva sucursal</Boton>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl bg-rojo/5 px-4 py-3 text-sm text-rojo">
          {error}
        </p>
      ) : null}

      {editando ? (
        <form
          onSubmit={guardar}
          className="mt-6 rounded-3xl border border-acero/10 bg-white p-6"
          noValidate
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-acero/50">
              {esNueva ? "Nueva sucursal" : "Editar sucursal"}
            </h2>
            <button
              type="button"
              onClick={() => setEditando(null)}
              className="text-xs font-medium text-acero/50 hover:text-rojo"
            >
              Cancelar
            </button>
          </div>

          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Campo
              etiqueta="Nombre"
              nombre="nombre"
              id="sucursal-nombre"
              value={formulario.nombre}
              onChange={(evento) =>
                setFormulario({ ...formulario, nombre: evento.target.value })
              }
              requerido
            />
            <Campo
              etiqueta="Ciudad"
              nombre="ciudad"
              id="sucursal-ciudad"
              value={formulario.ciudad}
              onChange={(evento) =>
                setFormulario({ ...formulario, ciudad: evento.target.value })
              }
              requerido
            />
            <Campo
              etiqueta="Dirección"
              nombre="direccion"
              id="sucursal-direccion"
              className="sm:col-span-2"
              value={formulario.direccion}
              onChange={(evento) =>
                setFormulario({ ...formulario, direccion: evento.target.value })
              }
              requerido
            />
            <Campo
              etiqueta="Teléfono"
              nombre="telefono"
              id="sucursal-telefono"
              tipo="tel"
              value={formulario.telefono}
              onChange={(evento) =>
                setFormulario({ ...formulario, telefono: evento.target.value })
              }
              requerido
            />
            <Campo
              etiqueta="WhatsApp"
              nombre="whatsapp"
              id="sucursal-whatsapp"
              tipo="tel"
              value={formulario.whatsapp}
              onChange={(evento) =>
                setFormulario({ ...formulario, whatsapp: evento.target.value })
              }
              ayuda="Si se deja vacío se usa el teléfono."
            />
            <Campo
              etiqueta="Enlace de Google Maps"
              nombre="mapsUrl"
              id="sucursal-maps"
              className="sm:col-span-2"
              value={formulario.mapsUrl}
              onChange={(evento) =>
                setFormulario({ ...formulario, mapsUrl: evento.target.value })
              }
              ayuda="Si se deja vacío se genera a partir de la dirección."
            />
          </div>

          {!esNueva ? (
            <label className="mt-5 flex items-center gap-2 text-sm text-acero">
              <input
                type="checkbox"
                checked={formulario.activo}
                onChange={(evento) =>
                  setFormulario({ ...formulario, activo: evento.target.checked })
                }
                className="size-4 accent-[#1664b0]"
              />
              Sucursal activa
            </label>
          ) : null}

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-acero">Horarios de atención</legend>
            <div className="mt-3 space-y-2">
              {formulario.horarios.map((horario) => (
                <div
                  key={horario.diaSemana}
                  className="grid grid-cols-[5.5rem_1fr_1fr_auto] items-center gap-2"
                >
                  <span className="text-xs font-medium text-acero/60">
                    {DIAS[horario.diaSemana]}
                  </span>
                  <input
                    type="time"
                    value={horario.horaApertura}
                    disabled={horario.cerrado}
                    aria-label={`Apertura ${DIAS[horario.diaSemana]}`}
                    onChange={(evento) =>
                      actualizarHorario(horario.diaSemana, {
                        horaApertura: evento.target.value,
                      })
                    }
                    className="h-9 rounded-xl border border-acero/15 bg-white px-2 text-xs text-acero focus:border-azul focus:outline-none disabled:opacity-40"
                  />
                  <input
                    type="time"
                    value={horario.horaCierre}
                    disabled={horario.cerrado}
                    aria-label={`Cierre ${DIAS[horario.diaSemana]}`}
                    onChange={(evento) =>
                      actualizarHorario(horario.diaSemana, {
                        horaCierre: evento.target.value,
                      })
                    }
                    className="h-9 rounded-xl border border-acero/15 bg-white px-2 text-xs text-acero focus:border-azul focus:outline-none disabled:opacity-40"
                  />
                  <label className="flex items-center gap-1 text-[11px] text-acero/60">
                    <input
                      type="checkbox"
                      checked={horario.cerrado}
                      onChange={(evento) =>
                        actualizarHorario(horario.diaSemana, {
                          cerrado: evento.target.checked,
                        })
                      }
                      className="size-3.5 accent-[#1664b0]"
                    />
                    Cerrado
                  </label>
                </div>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex flex-wrap gap-3">
            <Boton type="submit" cargando={guardando}>
              {esNueva ? "Crear sucursal" : "Guardar cambios"}
            </Boton>
            <Boton variante="contorno" onClick={() => setEditando(null)}>
              Descartar
            </Boton>
          </div>
        </form>
      ) : null}

      <ul className="mt-6 grid gap-4 lg:grid-cols-2">
        {sucursales.map((sucursal) => (
          <li
            key={sucursal.id}
            className="rounded-3xl border border-acero/10 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-acero">{sucursal.nombre}</h2>
                <p className="text-xs text-acero/50">
                  {sucursal.ciudad} · {sucursal.telefono}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                  sucursal.activo ? "bg-verde/10 text-verde" : "bg-acero/10 text-acero/60"
                }`}
              >
                {sucursal.activo ? "Activa" : "Inactiva"}
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-acero/65">{sucursal.direccion}</p>

            <ul className="mt-3 space-y-0.5 text-xs text-acero/50">
              {resumirHorarios(sucursal.horarios).map((linea) => (
                <li key={linea}>{linea}</li>
              ))}
            </ul>

            <div className="mt-4">
              <Boton tamano="sm" variante="secundario" onClick={() => abrir(sucursal)}>
                Editar
              </Boton>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
