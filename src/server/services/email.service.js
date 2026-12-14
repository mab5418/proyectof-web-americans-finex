// Envío de correos transaccionales mediante Resend.
//
// Se usa la API HTTP de Resend con fetch (sin dependencias adicionales). Si la
// variable RESEND_API_KEY no está configurada, el sistema no falla: devuelve un
// aviso claro y el administrador puede copiar el enlace manualmente.

const URL_RESEND = "https://api.resend.com/emails";

function remitente() {
  return process.env.RESEND_FROM || "AMERICANS FINEX <onboarding@resend.dev>";
}

function htmlInvitacion({ enlace, expiraEn }) {
  const expira = new Intl.DateTimeFormat("es-BO", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/La_Paz",
  }).format(new Date(expiraEn));

  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0F172A">
    <h1 style="font-size:20px;color:#1664B0">Invitación a AMERICANS FINEX</h1>
    <p>Recibiste una invitación para activar tu cuenta de vendedor.</p>
    <p style="margin:24px 0">
      <a href="${enlace}" style="background:#1664B0;color:#fff;padding:12px 20px;border-radius:9999px;text-decoration:none">
        Crear mi cuenta
      </a>
    </p>
    <p style="font-size:13px;color:#475569">El enlace vence el ${expira} (hora de Bolivia) y solo puede usarse una vez.</p>
    <p style="font-size:13px;color:#475569">Si no esperabas esta invitación, puedes ignorar este correo.</p>
    <p style="font-size:12px;color:#94a3b8;word-break:break-all">${enlace}</p>
  </div>`;
}

// Devuelve { enviado, aviso } y nunca lanza por falta de configuración.
export async function enviarCorreoInvitacion({ para, enlace, expiraEn }) {
  const clave = process.env.RESEND_API_KEY;

  if (!clave) {
    return {
      enviado: false,
      aviso:
        "El correo no se envió porque RESEND_API_KEY no está configurada. Copia el enlace de activación y compártelo manualmente.",
    };
  }

  try {
    const respuesta = await fetch(URL_RESEND, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: remitente(),
        to: [para],
        subject: "Activa tu cuenta de vendedor · AMERICANS FINEX",
        html: htmlInvitacion({ enlace, expiraEn }),
      }),
    });

    if (!respuesta.ok) {
      const detalle = await respuesta.text().catch(() => "");
      console.error("[Resend] Error al enviar la invitación:", respuesta.status, detalle);
      return {
        enviado: false,
        aviso:
          "No se pudo enviar el correo con Resend. Verifica RESEND_API_KEY y RESEND_FROM, o copia el enlace manualmente.",
      };
    }

    return { enviado: true, aviso: null };
  } catch (error) {
    console.error("[Resend] Error de red:", error);
    return {
      enviado: false,
      aviso: "No se pudo conectar con Resend. Copia el enlace de activación manualmente.",
    };
  }
}
