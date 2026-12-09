import { useEffect, useRef, useState } from "react";
import { api, urlEventos, type Etapa } from "../api";

export type EstadoJob = "inactivo" | "ejecutando" | "ok" | "error";

/** Lanza una etapa del pipeline en el servidor y recibe sus logs en vivo (SSE). */
export const useJob = () => {
  const [lineas, setLineas] = useState<string[]>([]);
  const [estado, setEstado] = useState<EstadoJob>("inactivo");
  const [error, setError] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<Etapa | null>(null);
  const fuente = useRef<EventSource | null>(null);

  useEffect(() => () => fuente.current?.close(), []);

  const lanzar = async (slug: string, etapa: Etapa, seg?: number) => {
    setError(null);
    setLineas([]);
    setEtapa(etapa);
    setEstado("ejecutando");
    try {
      const { jobId } = await api.lanzar(slug, etapa, seg);
      const es = new EventSource(urlEventos(jobId));
      fuente.current = es;
      es.onmessage = (m) => setLineas((prev) => [...prev, JSON.parse(m.data)]);
      es.addEventListener("done", (m) => {
        const { status } = JSON.parse((m as MessageEvent).data);
        es.close();
        setEstado(status === "ok" ? "ok" : "error");
      });
      es.onerror = () => {
        es.close();
        setEstado((s) => (s === "ejecutando" ? "error" : s));
      };
    } catch (e) {
      setError((e as Error).message);
      setEstado("error");
    }
  };

  return { lineas, estado, error, etapa, lanzar, ocupado: estado === "ejecutando" };
};
