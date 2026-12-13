// Servicio de Cloudinary: firma de subidas desde el servidor.
//
// La clave secreta de Cloudinary nunca llega al navegador. Aquí se genera la
// firma de la subida; el cliente usa cloudName, apiKey, timestamp y firma.

import { createHash } from "node:crypto";

// Firma de Cloudinary: SHA-1 de la cadena ordenada de parámetros + api_secret.
export function firmarCloudinary(params) {
  const apiSecret = process.env.CLOUDINARY_API_SECRET ?? "";
  const cadena = Object.keys(params)
    .sort()
    .map((clave) => `${clave}=${params[clave]}`)
    .join("&");

  return createHash("sha1").update(cadena + apiSecret).digest("hex");
}

// Genera los datos necesarios para firmar una subida en el cliente.
export function firmarSubida(params = {}) {
  const timestamp = Math.floor(Date.now() / 1000);
  const firma = firmarCloudinary({ ...params, timestamp });

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    apiKey: process.env.CLOUDINARY_API_KEY ?? "",
    timestamp,
    firma,
  };
}
