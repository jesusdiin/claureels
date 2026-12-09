import { useEffect, useState } from "react";
import { urlOut } from "../../api";
import { Button, Input, LogPanel } from "../../components/ui";
import { useJob } from "../../hooks/useJob";
import { useEditor } from "../contexto";
import { Seccion } from "../Inspector";

/** Panel Exportar: portada (miniatura), fotograma de control y video final. */
export const PanelExportar = () => {
  const { slug, detalle, sucio, json, setJson, refrescar, reloj, fps } = useEditor();
  const portada = useJob();
  const foto = useJob();
  const render = useJob();
  const [versiones, setVersiones] = useState({ portada: 0, foto: 0, video: 0 });
  const [segFoto, setSegFoto] = useState<number | null>(null);

  const alTerminar = (estado: string, clave: keyof typeof versiones) => {
    if (estado === "ok") {
      setVersiones((v) => ({ ...v, [clave]: Date.now() }));
      refrescar();
    }
  };
  useEffect(() => alTerminar(portada.estado, "portada"), [portada.estado]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => alTerminar(foto.estado, "foto"), [foto.estado]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => alTerminar(render.estado, "video"), [render.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const ocupado = portada.ocupado || foto.ocupado || render.ocupado;
  const guarda = sucio ? "Guarda los cambios antes" : undefined;
  const conIlustracion = !!json.portada?.ilustracion;
  const hayPortada = detalle.tienePortada || versiones.portada > 0;
  const vozDesfasada = !!json.voice && detalle.vozEstado !== "ok";

  const generarFoto = () => {
    // el fotograma de control es el momento donde está el playhead
    const s = Math.round((reloj.get() / fps) * 10) / 10;
    setSegFoto(s);
    foto.lanzar(slug, "still", s);
  };

  return (
    <div>
      <Seccion titulo="Portada">
        <p className="mb-2.5 text-xs leading-relaxed text-text-muted">La miniatura del reel: Claude elige el título y la escena a partir del guion, la dibuja y la compone con el logo.</p>
        {hayPortada && (
          <a href={`${urlOut(`portada-${slug}.png`)}?v=${versiones.portada}`} download={`portada-${slug}.png`} className="mb-3 block w-32" title="Descargar la portada (PNG)">
            <img
              src={`${urlOut(`portada-${slug}.png`)}?v=${versiones.portada}`}
              alt={`Portada: ${json.portada?.titulo ?? slug}`}
              className="aspect-[9/16] w-32 rounded-md border border-border object-cover"
            />
          </a>
        )}
        <label className="block text-xs text-text-muted">
          <span className="mb-1 block">Título de la portada</span>
          <Input
            value={json.portada?.titulo ?? ""}
            disabled={!json.portada}
            placeholder="Se escribe al generar la portada"
            onChange={(e) => json.portada && setJson({ ...json, portada: { ...json.portada, titulo: e.target.value } })}
          />
        </label>
        <div className="mt-2.5 grid gap-1.5">
          <Button size="sm" disabled={!!guarda || ocupado} loading={portada.ocupado && portada.etapa === "portada"} title={guarda} onClick={() => portada.lanzar(slug, "portada")}>
            {json.portada ? "Generar otra portada con Claude" : "Generar la portada con Claude"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={!!guarda || ocupado || !conIlustracion}
            title={guarda ?? (!conIlustracion ? "Primero genera la portada con Claude" : "Vuelve a componer la portada con el título guardado")}
            onClick={() => portada.lanzar(slug, "portada-texto")}
          >
            Actualizar el texto
          </Button>
          {hayPortada && (
            <a href={`${urlOut(`portada-${slug}.png`)}?v=${versiones.portada}`} download={`portada-${slug}.png`} className="text-center text-xs text-accent hover:underline">
              Descargar PNG
            </a>
          )}
        </div>
        {portada.error && <p className="mt-2 text-xs text-danger">{portada.error}</p>}
        <LogPanel lineas={portada.lineas} />
      </Seccion>

      <Seccion titulo="Fotograma de control">
        <p className="mb-2.5 text-xs text-text-muted">Renderiza el momento donde está el playhead, igual que saldrá en el video.</p>
        <Button size="sm" className="w-full" disabled={!!guarda || ocupado} loading={foto.ocupado} title={guarda} onClick={generarFoto}>
          Renderizar este fotograma
        </Button>
        {segFoto !== null && versiones.foto > 0 && (
          <img src={`${urlOut(`still-${slug}-${segFoto}s.png`)}?v=${versiones.foto}`} alt={`Fotograma del segundo ${segFoto}`} className="mt-3 w-40 rounded-md border border-border" />
        )}
        {foto.error && <p className="mt-2 text-xs text-danger">{foto.error}</p>}
        <LogPanel lineas={foto.lineas} />
      </Seccion>

      <Seccion titulo="Video final">
        {vozDesfasada && <p className="mb-2 text-xs text-warning">La voz no está al día con el guion. Genérala de nuevo en Audio antes de renderizar.</p>}
        <Button size="sm" variant="primary" className="w-full" disabled={!!guarda || ocupado} loading={render.ocupado} title={guarda} onClick={() => render.lanzar(slug, "render")}>
          {render.ocupado ? "Renderizando… (varios minutos)" : "Renderizar MP4 · 1080×1920"}
        </Button>
        {(detalle.tieneRender || versiones.video > 0) && (
          <>
            <video key={versiones.video} controls className="mt-3 w-full rounded-md border border-border" src={`${urlOut(`boba-reel-${slug}.mp4`)}?v=${versiones.video}`} />
            <a href={`${urlOut(`boba-reel-${slug}.mp4`)}?v=${versiones.video}`} download={`boba-reel-${slug}.mp4`} className="mt-2 block text-center text-xs text-accent hover:underline">
              Descargar MP4
            </a>
          </>
        )}
        {render.error && <p className="mt-2 text-xs text-danger">{render.error}</p>}
        <LogPanel lineas={render.lineas} />
      </Seccion>
    </div>
  );
};
