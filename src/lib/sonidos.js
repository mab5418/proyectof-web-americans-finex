// Efectos de sonido interactivos con la Web Audio API.
//
// No usa archivos externos: genera tonos suaves en el navegador. El AudioContext
// se crea (o reanuda) dentro de un gesto del usuario para respetar las políticas
// de reproducción automática. Si el navegador no lo permite, se ignora en
// silencio y nunca rompe la acción principal.

const CLAVE_SILENCIO = "americans-finex:sonido-silenciado";

// Oyentes de la preferencia de silencio (para useSyncExternalStore).
const oyentes = new Set();

let contexto = null;
let silenciado = false;
let inicializado = false;

function cargarPreferencia() {
  if (inicializado || typeof window === "undefined") return;
  inicializado = true;
  try {
    silenciado = window.localStorage.getItem(CLAVE_SILENCIO) === "1";
  } catch {
    silenciado = false;
  }
}

export function estaSilenciado() {
  cargarPreferencia();
  return silenciado;
}

export function configurarSilencio(valor) {
  silenciado = Boolean(valor);
  inicializado = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLAVE_SILENCIO, silenciado ? "1" : "0");
    } catch {
      // Almacenamiento no disponible: se mantiene solo en memoria.
    }
  }
  for (const oyente of oyentes) oyente();
}

// Pequeña tienda externa para que la interfaz refleje el estado del sonido
// sin efectos ni estados duplicados (useSyncExternalStore).
export function suscribirEstadoSonido(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

export function leerEstadoSonido() {
  return estaSilenciado();
}

export function leerEstadoSonidoServidor() {
  return false;
}

function obtenerContexto() {
  if (typeof window === "undefined") return null;
  const AudioContexto = window.AudioContext || window.webkitAudioContext;
  if (!AudioContexto) return null;
  if (!contexto) contexto = new AudioContexto();
  if (contexto.state === "suspended") contexto.resume().catch(() => {});
  return contexto;
}

function tono(audio, { frecuencia, inicio, duracion, volumen = 0.08, tipo = "sine" }) {
  const oscilador = audio.createOscillator();
  const ganancia = audio.createGain();

  oscilador.type = tipo;
  oscilador.frequency.setValueAtTime(frecuencia, audio.currentTime + inicio);

  ganancia.gain.setValueAtTime(0, audio.currentTime + inicio);
  ganancia.gain.linearRampToValueAtTime(volumen, audio.currentTime + inicio + 0.015);
  ganancia.gain.exponentialRampToValueAtTime(
    0.0001,
    audio.currentTime + inicio + duracion,
  );

  oscilador.connect(ganancia);
  ganancia.connect(audio.destination);
  oscilador.start(audio.currentTime + inicio);
  oscilador.stop(audio.currentTime + inicio + duracion + 0.02);
}

const SECUENCIAS = {
  // Aviso suave para notificaciones del administrador.
  alerta: [
    { frecuencia: 880, inicio: 0, duracion: 0.16, volumen: 0.06 },
    { frecuencia: 660, inicio: 0.18, duracion: 0.22, volumen: 0.06 },
  ],
  // Confirmación breve ("check") para acciones del vendedor.
  confirmacion: [
    { frecuencia: 740, inicio: 0, duracion: 0.09, volumen: 0.05 },
    { frecuencia: 988, inicio: 0.09, duracion: 0.12, volumen: 0.05 },
  ],
  // Éxito al completar una reserva o una venta.
  exito: [
    { frecuencia: 523.25, inicio: 0, duracion: 0.14, volumen: 0.07 },
    { frecuencia: 659.25, inicio: 0.13, duracion: 0.14, volumen: 0.07 },
    { frecuencia: 783.99, inicio: 0.26, duracion: 0.22, volumen: 0.07 },
  ],
  // Doble tono breve para indicar una validación o acción no completada.
  error: [
    { frecuencia: 330, inicio: 0, duracion: 0.12, volumen: 0.045 },
    { frecuencia: 247, inicio: 0.13, duracion: 0.17, volumen: 0.045 },
  ],
};

// Prepara el AudioContext dentro de un gesto del usuario (clic). Debe llamarse
// al inicio del manejador para que los tonos posteriores (tras un fetch) no
// sean bloqueados por el navegador.
export function prepararAudioSonido() {
  if (estaSilenciado()) return;
  try {
    const audio = obtenerContexto();
    if (audio?.state === "suspended") audio.resume().catch(() => {});
  } catch {
    // Navegador sin Web Audio: se ignora.
  }
}

// Reproduce "alerta", "confirmacion", "exito" o "error". No lanza errores.
export function reproducirSonido(tipo = "confirmacion") {
  if (estaSilenciado()) return;
  const secuencia = SECUENCIAS[tipo];
  if (!secuencia) return;

  try {
    const audio = obtenerContexto();
    if (!audio) return;
    for (const nota of secuencia) tono(audio, nota);
  } catch {
    // Navegador sin Web Audio o bloqueado: la acción continúa sin sonido.
  }
}
