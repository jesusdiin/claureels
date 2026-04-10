import { continueRender, delayRender, staticFile } from "remotion";

// Poppins local (public/fonts). Remotion espera a que cargue antes de dibujar cada fotograma.
const weights: [string, string][] = [
  ["400", "Poppins-Regular.ttf"],
  ["500", "Poppins-Medium.ttf"],
  ["700", "Poppins-Bold.ttf"],
];

let started = false;
const load = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  // Con varias pestañas renderizando a la vez (y OffthreadVideo extrayendo frames), una carga
  // puede atorarse en una Mac con poca CPU: damos más tiempo y reintentamos la pestaña.
  const handle = delayRender("Cargando Poppins", { timeoutInMilliseconds: 60000, retries: 2 });
  Promise.all(
    weights.map(([weight, file]) =>
      new FontFace("Poppins", `url(${staticFile(`fonts/${file}`)})`, { weight }).load().then((f) => {
        document.fonts.add(f);
      }),
    ),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
load();

export const useFonts = () => load();
