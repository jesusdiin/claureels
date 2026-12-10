import { useCallback, useEffect, useState } from "react";
import { api, type PerfilConId } from "../api";

/** Lista de perfiles de marca del servidor, con recarga. */
export const usePerfiles = () => {
  const [perfiles, setPerfiles] = useState<PerfilConId[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recargar = useCallback(
    () =>
      api
        .perfiles()
        .then((r) => setPerfiles(r.perfiles))
        .catch((e) => setError((e as Error).message)),
    [],
  );
  useEffect(() => {
    recargar();
  }, [recargar]);
  return { perfiles, error, recargar };
};
