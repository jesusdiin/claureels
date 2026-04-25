import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../../pipeline/index.mjs";
import { enviar } from "../helpers/http.mjs";

/** Sirve un archivo de out/ (MP4 o PNG) para previsualizarlo en el portal. */
export const servirOut = (res, name) => {
  const file = path.join(ROOT, "out", name);
  if (!fs.existsSync(file)) return enviar(res, 404, { error: "No existe" });
  const tipo = name.endsWith(".mp4") ? "video/mp4" : name.endsWith(".png") ? "image/png" : "application/octet-stream";
  res.setHeader("Content-Type", tipo);
  fs.createReadStream(file).pipe(res);
};
