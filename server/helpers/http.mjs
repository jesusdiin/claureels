import { HttpError } from "./errores.mjs";

/** Lee el cuerpo JSON de la petición (vacío → {}). */
export const leerBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new HttpError(400, "JSON no válido"));
      }
    });
    req.on("error", reject);
  });

/** Responde con JSON. */
export const enviar = (res, status, cuerpo) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(cuerpo));
};
