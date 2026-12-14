"use client";

import { useState } from "react";

import { Boton } from "@/components/ui/boton";
import { Campo, CampoArea } from "@/components/ui/campo";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { api, esErrorApi } from "@/lib/api-client";
import { formatearFechaDia } from "@/lib/fechas";
import {
  MENSAJE_COMENTARIO_OFENSIVO,
  detectarLenguajeOfensivo,
} from "@/lib/filtro-contenido";
import { errorNombre } from "@/lib/validaciones";

const MINIMO_COMENTARIO = 10;
const MAXIMO_COMENTARIO = 500;

function errorNombreCliente(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return "Escribe tu nombre.";
  return errorNombre(texto);
}

function errorComentarioTexto(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return "Escribe tu comentario.";
  if (detectarLenguajeOfensivo(texto)) return MENSAJE_COMENTARIO_OFENSIVO;
  if (texto.length < MINIMO_COMENTARIO) {
    return `El comentario debe tener al menos ${MINIMO_COMENTARIO} caracteres.`;
  }
  if (texto.length > MAXIMO_COMENTARIO) {
    return `El comentario no puede superar los ${MAXIMO_COMENTARIO} caracteres.`;
  }
  return null;
}

function Estrella({ llena = false, className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={llena ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    </svg>
  );
}

function EstrellasPromedio({ valor }) {
  const llenas = Math.round(valor);
  return (
    <span
      className="flex gap-0.5"
      role="img"
      aria-label={`Promedio de ${valor.toFixed(1)} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((numero) => (
        <Estrella
          key={numero}
          llena={numero <= llenas}
          className={`size-5 ${numero <= llenas ? "text-white" : "text-white/30"}`}
        />
      ))}
    </span>
  );
}

function ResumenCalificaciones({ promedio, total }) {
  return (
    <div className="rounded-3xl bg-azul p-6 text-white shadow-sm sm:p-8">
      <div className="flex items-end gap-2">
        <p className="text-5xl font-semibold leading-none">{promedio.toFixed(1)}</p>
        <p className="pb-1 text-sm font-medium text-white/75">de 5</p>
      </div>
      <div className="mt-3">
        <EstrellasPromedio valor={promedio} />
      </div>
      <p className="mt-3 text-sm text-white/80">
        {total === 1 ? "1 calificación" : `${total} calificaciones`}
      </p>
    </div>
  );
}

function TarjetaCalificacion({ calificacion }) {
  return (
    <li className="rounded-3xl border border-acero/10 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-arena text-sm font-semibold text-azul"
          >
            {calificacion.nombreCliente.charAt(0).toUpperCase()}
          </span>
          <span>
            <span className="block text-sm font-semibold text-acero">
              {calificacion.nombreCliente}
            </span>
            <span className="block text-xs text-acero/50">
              {formatearFechaDia(calificacion.creadaEn)}
            </span>
          </span>
        </div>

        <span
          className="flex gap-0.5"
          role="img"
          aria-label={`${calificacion.estrellas} de 5 estrellas`}
        >
          {[1, 2, 3, 4, 5].map((numero) => (
            <Estrella
              key={numero}
              llena={numero <= calificacion.estrellas}
              className={`size-4 ${
                numero <= calificacion.estrellas ? "text-azul" : "text-acero/20"
              }`}
            />
          ))}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-acero/75">{calificacion.comentario}</p>
    </li>
  );
}

export function Calificaciones({ calificaciones = [], promedio = 0, total = 0 }) {
  const [lista, setLista] = useState(calificaciones);
  const [promedioActual, setPromedioActual] = useState(promedio);
  const [totalActual, setTotalActual] = useState(total);

  const [nombre, setNombre] = useState("");
  const [estrellas, setEstrellas] = useState(0);
  const [estrellasHover, setEstrellasHover] = useState(0);
  const [comentario, setComentario] = useState("");
  const [tocados, setTocados] = useState({});
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const errorNombreCampo = errorNombreCliente(nombre);
  const errorEstrellasCampo =
    estrellas >= 1 && estrellas <= 5
      ? null
      : "Elige una calificación de 1 a 5 estrellas.";
  const errorComentarioCampo = errorComentarioTexto(comentario);

  const errorNombreVisible =
    erroresServidor.nombreCliente ??
    (intentoEnvio || tocados.nombre || nombre.trim() ? errorNombreCampo : null);
  const errorEstrellasVisible =
    erroresServidor.estrellas ??
    (intentoEnvio || tocados.estrellas ? errorEstrellasCampo : null);
  const errorComentarioVisible =
    erroresServidor.comentario ??
    (intentoEnvio || tocados.comentario || comentario.trim() ? errorComentarioCampo : null);

  function limpiarErrorServidor(campo) {
    setErroresServidor((actuales) => {
      if (!actuales[campo]) return actuales;
      const siguientes = { ...actuales };
      delete siguientes[campo];
      return siguientes;
    });
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;

    setIntentoEnvio(true);
    setMensaje(null);
    setErroresServidor({});

    if (errorNombreCampo || errorEstrellasCampo || errorComentarioCampo) return;

    setEnviando(true);
    try {
      const respuesta = await api.crear("/calificaciones", {
        nombreCliente: nombre.trim(),
        estrellas,
        comentario: comentario.trim(),
      });

      const nueva = respuesta?.data;
      if (nueva) {
        setLista((actuales) => [nueva, ...actuales]);
        setPromedioActual(
          Math.round(((promedioActual * totalActual + nueva.estrellas) / (totalActual + 1)) * 10) / 10,
        );
        setTotalActual((actual) => actual + 1);
      }

      setNombre("");
      setEstrellas(0);
      setEstrellasHover(0);
      setComentario("");
      setTocados({});
      setIntentoEnvio(false);
      setMensaje({ tipo: "exito", texto: "¡Gracias por calificarnos!" });

      // Reconciliación con la base de datos sin bloquear la confirmación.
      api
        .obtener("/calificaciones")
        .then((datos) => {
          if (!datos) return;
          setLista(datos.data ?? []);
          setPromedioActual(datos.meta?.promedio ?? 0);
          setTotalActual(datos.meta?.total ?? 0);
        })
        .catch(() => {});
    } catch (err) {
      if (esErrorApi(err) && Array.isArray(err.detalles)) {
        const campos = {};
        for (const detalle of err.detalles) {
          const campo = String(detalle?.campo ?? "").split(".")[0];
          if (campo && !campos[campo]) campos[campo] = detalle.mensaje;
        }
        setErroresServidor(campos);
      }
      setMensaje({
        tipo: "error",
        texto: esErrorApi(err) ? err.mensaje : "No se pudo guardar tu calificación.",
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section
      id="calificaciones"
      className="contenedor py-16"
      aria-labelledby="calificaciones-titulo"
    >
      <h2
        id="calificaciones-titulo"
        className="text-2xl font-semibold tracking-tight text-acero sm:text-3xl"
      >
        Calificaciones
      </h2>

      <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col gap-6">
          <ResumenCalificaciones promedio={promedioActual} total={totalActual} />

          <form
            onSubmit={alEnviar}
            noValidate
            className="rounded-3xl border border-acero/10 bg-white p-6 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-acero">Déjanos tu calificación</h3>

            <div className="mt-5 space-y-4">
              <Campo
                etiqueta="Nombre"
                nombre="nombreCliente"
                id="calificacion-nombre"
                autoComplete="name"
                maxLength={120}
                value={nombre}
                onChange={(evento) => {
                  setNombre(evento.target.value);
                  limpiarErrorServidor("nombreCliente");
                  setMensaje(null);
                }}
                onBlur={() => setTocados((actuales) => ({ ...actuales, nombre: true }))}
                error={errorNombreVisible}
                requerido
              />

              <fieldset
                aria-describedby={
                  errorEstrellasVisible ? "calificacion-estrellas-error" : undefined
                }
                onBlur={() => setTocados((actuales) => ({ ...actuales, estrellas: true }))}
              >
                <legend className="text-sm font-medium text-acero">
                  Tu calificación
                  <span className="text-rojo" aria-hidden="true">
                    {" "}
                    *
                  </span>
                </legend>

                <div
                  className="mt-1.5 flex items-center gap-1"
                  onMouseLeave={() => setEstrellasHover(0)}
                >
                  {[1, 2, 3, 4, 5].map((numero) => {
                    const activa = numero <= (estrellasHover || estrellas);
                    return (
                      <label
                        key={numero}
                        onMouseEnter={() => setEstrellasHover(numero)}
                        className="cursor-pointer rounded-full p-0.5"
                      >
                        <input
                          type="radio"
                          name="estrellas"
                          value={numero}
                          checked={estrellas === numero}
                          onChange={() => {
                            setEstrellas(numero);
                            limpiarErrorServidor("estrellas");
                            setMensaje(null);
                          }}
                          className="peer sr-only"
                        />
                        <span className="sr-only">
                          {numero} {numero === 1 ? "estrella" : "estrellas"}
                        </span>
                        <Estrella
                          llena={activa}
                          className={`size-8 rounded-full transition-transform duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azul motion-reduce:transition-none ${
                            activa ? "text-azul" : "text-acero/25"
                          } hover:scale-110 motion-reduce:hover:scale-100`}
                        />
                      </label>
                    );
                  })}

                  <span aria-hidden="true" className="ml-2 text-sm font-medium text-acero/55">
                    {estrellas ? `${estrellas}/5` : "1 a 5"}
                  </span>
                </div>

                {errorEstrellasVisible ? (
                  <p
                    id="calificacion-estrellas-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-rojo"
                  >
                    {errorEstrellasVisible}
                  </p>
                ) : null}
              </fieldset>

              <CampoArea
                etiqueta="Comentario"
                nombre="comentario"
                id="calificacion-comentario"
                filas={4}
                maxLength={MAXIMO_COMENTARIO}
                value={comentario}
                onChange={(evento) => {
                  setComentario(evento.target.value);
                  limpiarErrorServidor("comentario");
                  setMensaje(null);
                }}
                onBlur={() => setTocados((actuales) => ({ ...actuales, comentario: true }))}
                error={errorComentarioVisible}
                requerido
              />

              {mensaje ? (
                <p
                  role={mensaje.tipo === "error" ? "alert" : "status"}
                  className={`rounded-2xl px-4 py-3 text-sm ${
                    mensaje.tipo === "error"
                      ? "bg-rojo/5 text-rojo"
                      : "bg-verde/10 text-verde"
                  }`}
                >
                  {mensaje.texto}
                </p>
              ) : null}

              <Boton type="submit" cargando={enviando} className="w-full">
                Enviar calificación
              </Boton>
            </div>
          </form>
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-acero">Calificaciones recientes</h3>

          {lista.length === 0 ? (
            <EstadoVacio
              className="mt-4"
              titulo="Aún no hay calificaciones"
              icono={
                <span className="grid size-12 place-items-center rounded-full bg-arena text-azul">
                  <Estrella />
                </span>
              }
            />
          ) : (
            <ul className="mt-4 max-h-[38rem] space-y-4 overflow-y-auto pr-1">
              {lista.map((calificacion) => (
                <TarjetaCalificacion key={calificacion.id} calificacion={calificacion} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
