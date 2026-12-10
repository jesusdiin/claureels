import { useState } from "react";
import { api, type PerfilConId } from "../../api";
import { Alert, Button, Card, Checkbox, Field, Input, PageHeader, Textarea } from "../ui";
import type { ColoresMarca, Perfil } from "../../../../src/template/perfil";
import { MuestraMarca } from "./MuestraMarca";

/** Punto de partida de un perfil nuevo (los mismos valores base que PERFIL_BASE del servidor). */
const NUEVO: Perfil = {
  nombre: "",
  tema: "",
  audiencia: "",
  idioma: "español de México",
  tono: "cálido, directo y claro",
  contenido: "organico",
  cta: "",
  palabrasProhibidas: ["nosotros", "nuestro", "nuestra", "te invitamos", "pide", "ven a", "compra", "descarga", "oferta", "promoción"],
  evitar: [],
  paleta: "armónica y con buen contraste, con un color de acento",
  catalogoCafe: false,
  colores: { tinta: "#1F2937", acento: "#3B82F6", crema: "#F5F5F4", textoClaro: "#F8FAFC", suave: "#94A3B8", brillo: "#BFDBFE", fondo: "#334155", fondoProfundo: "#0F172A" },
  logo: "",
  cierre: { tagline: "", cta: "", fine: "" },
  vozId: "",
};

const COLORES: { k: keyof ColoresMarca; nombre: string; uso: string }[] = [
  { k: "fondo", nombre: "Fondo", uso: "centro del degradado detrás de las imágenes" },
  { k: "fondoProfundo", nombre: "Fondo profundo", uso: "orillas del degradado" },
  { k: "acento", nombre: "Acento", uso: "palabra activa de los subtítulos y números" },
  { k: "textoClaro", nombre: "Texto claro", uso: "subtítulos y texto sobre fondo oscuro" },
  { k: "tinta", nombre: "Tinta", uso: "etiquetas, botón del cierre y texto sobre crema" },
  { k: "crema", nombre: "Cierre", uso: "fondo del cierre y de la pastilla del logo" },
  { k: "brillo", nombre: "Brillo", uso: "valores en tarjetas" },
  { k: "suave", nombre: "Suave", uso: "textos secundarios" },
];

const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
const lineas = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);
const comas = (t: string) => t.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);

/** Crear o editar un perfil de marca, con la vista previa de sus colores al lado. */
export const PerfilForm = ({ inicial, onGuardado }: { inicial: PerfilConId | null; onGuardado: (p: PerfilConId) => void }) => {
  const [id, setId] = useState(inicial?.id ?? "");
  const [p, setP] = useState<Perfil>(inicial ?? NUEVO);
  const [prohibidas, setProhibidas] = useState((inicial ?? NUEVO).palabrasProhibidas.join(", "));
  const [evitar, setEvitar] = useState((inicial ?? NUEVO).evitar.join("\n"));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const idOk = ID.test(id);
  const cambiar = (c: Partial<Perfil>) => setP((x) => ({ ...x, ...c }));

  const subirLogo = (f: File | undefined) => {
    if (!f) return;
    const lector = new FileReader();
    lector.onload = async () => {
      try {
        const r = await api.subirLogo(id, String(lector.result));
        cambiar({ logo: r.logo });
      } catch (e) {
        setError((e as Error).message);
      }
    };
    lector.readAsDataURL(f);
  };

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      onGuardado(await api.guardarPerfil(id, { ...p, palabrasProhibidas: comas(prohibidas), evitar: lineas(evitar) }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={inicial ? p.nombre || inicial.id : "Perfil nuevo"}
        description="Lo que escribas aquí guía a Claude al escribir el guion, describir las escenas y dibujar; los colores y el logo van en el video."
        actions={
          <>
            <a href="#/perfiles" className="text-sm text-text-muted hover:text-text">
              Volver
            </a>
            <Button variant="primary" disabled={!idOk || !p.nombre.trim() || !p.tema.trim()} loading={guardando} onClick={guardar}>
              Guardar perfil
            </Button>
          </>
        }
      />
      {error && <Alert tone="danger" className="whitespace-pre-wrap">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="space-y-6">
          <Card title="Marca">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre" hint="Como aparece en el cierre si no hay logo.">
                <Input value={p.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} placeholder="Librería del Centro" />
              </Field>
              <Field label="Identificador" hint={inicial ? "No se puede cambiar." : "Minúsculas y guiones; nombra la carpeta perfiles/<id>/."} error={id && !idOk ? "Solo minúsculas, números y guiones" : undefined}>
                <Input value={id} disabled={!!inicial} onChange={(e) => setId(e.target.value.toLowerCase())} placeholder="libreria-centro" />
              </Field>
              <Field label="Logo" hint={idOk ? "PNG, SVG, JPG o WebP de hasta 2 MB. Se ve sobre el color de cierre." : "Escribe primero el identificador."}>
                <input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" disabled={!idOk} onChange={(e) => subirLogo(e.target.files?.[0])} className="block w-full text-sm text-text-muted file:mr-3 file:rounded-md file:border-0 file:bg-surface-alt file:px-3 file:py-1.5 file:text-text" />
              </Field>
              <Field label="Voz de ElevenLabs" hint="Id de la voz. Vacío usa la del archivo .env.">
                <Input value={p.vozId} onChange={(e) => cambiar({ vozId: e.target.value.trim() })} />
              </Field>
            </div>
          </Card>

          <Card title="Contenido">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tema" hint="De qué tratan los videos." className="sm:col-span-2">
                <Input value={p.tema} onChange={(e) => cambiar({ tema: e.target.value })} placeholder="libros, lectura y autores latinoamericanos" />
              </Field>
              <Field label="Audiencia" hint="Para quién son, en una frase." className="sm:col-span-2">
                <Input value={p.audiencia} onChange={(e) => cambiar({ audiencia: e.target.value })} placeholder="lectores jóvenes que buscan qué leer" />
              </Field>
              <Field label="Idioma" hint="Idioma y variante en que se escribe.">
                <Input value={p.idioma} onChange={(e) => cambiar({ idioma: e.target.value })} />
              </Field>
              <Field label="Tono">
                <Input value={p.tono} onChange={(e) => cambiar({ tono: e.target.value })} />
              </Field>
            </div>
            <fieldset className="mt-4">
              <legend className="mb-2 text-xs font-medium text-text">Tipo de contenido</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                {(["organico", "promocional"] as const).map((c) => (
                  <label key={c} className="flex items-center gap-2">
                    <input type="radio" name="contenido" checked={p.contenido === c} onChange={() => cambiar({ contenido: c })} />
                    {c === "organico" ? "Orgánico: enseña algo, sin vender" : "Promocional: puede nombrar la marca"}
                  </label>
                ))}
              </div>
            </fieldset>
            {p.contenido === "promocional" && (
              <Field label="Llamado a la acción" hint="La última frase del guion cierra con él." className="mt-4">
                <Input value={p.cta} onChange={(e) => cambiar({ cta: e.target.value })} placeholder="Visítanos en la calle Madero" />
              </Field>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Palabras prohibidas" hint="Separadas por comas. El guion y el título de la portada no pueden usarlas.">
                <Textarea rows={4} value={prohibidas} onChange={(e) => setProhibidas(e.target.value)} />
              </Field>
              <Field label="Qué evitar" hint="Una regla por línea, p. ej. «No menciones precios».">
                <Textarea rows={4} value={evitar} onChange={(e) => setEvitar(e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card title="Aspecto">
            <Field label="Paleta de las ilustraciones" hint="En palabras: así la lee el ilustrador.">
              <Input value={p.paleta} onChange={(e) => cambiar({ paleta: e.target.value })} placeholder="fría: azul tinta, papel crema, verde salvia; acento mostaza" />
            </Field>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {COLORES.map(({ k, nombre, uso }) => (
                <label key={k} className="flex items-center gap-3 text-sm">
                  <input type="color" value={p.colores[k]} onChange={(e) => cambiar({ colores: { ...p.colores, [k]: e.target.value.toUpperCase() } })} className="h-9 w-11 shrink-0 cursor-pointer rounded border border-border bg-transparent" />
                  <span className="min-w-0">
                    <span className="block font-medium text-text">{nombre}</span>
                    <span className="block text-xs text-text-muted">{uso}</span>
                  </span>
                </label>
              ))}
            </div>
            <Checkbox
              className="mt-4"
              checked={p.catalogoCafe}
              onChange={(v) => cambiar({ catalogoCafe: v })}
              label="Usar las escenas del café y la maqueta del POS"
              hint="Solo para Boba & Coffee: la barra ilustrada, sus piezas y la pantalla del punto de venta."
            />
          </Card>

          <Card title="Cierre del video">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Eslogan">
                <Input value={p.cierre.tagline} onChange={(e) => cambiar({ cierre: { ...p.cierre, tagline: e.target.value } })} />
              </Field>
              <Field label="Botón">
                <Input value={p.cierre.cta} onChange={(e) => cambiar({ cierre: { ...p.cierre, cta: e.target.value } })} />
              </Field>
              <Field label="Letra pequeña">
                <Input value={p.cierre.fine} onChange={(e) => cambiar({ cierre: { ...p.cierre, fine: e.target.value } })} />
              </Field>
            </div>
            <p className="mt-2 text-xs text-text-muted">Es el punto de partida de cada reel nuevo; en cada uno se puede cambiar en Diseño.</p>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <p className="mb-2 text-xs font-medium text-text">Vista previa</p>
          <MuestraMarca perfil={p} />
        </aside>
      </div>
    </div>
  );
};
