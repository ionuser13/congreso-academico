// src/features/envioTrabajos/hooks/useCarga.js
import { useEffect, useState } from 'react';

export function useCarga(fn, deps = []) {
  const [estado, setEstado] = useState({ cargando: true, error: null, datos: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setEstado((p) => ({ ...p, cargando: true, error: null }));
    fn()
      .then((datos) => vigente && setEstado({ cargando: false, error: null, datos }))
      .catch((error) => vigente && setEstado({ cargando: false, error, datos: null }));
    return () => { vigente = false; };
  }, [...deps, intento]);

  return { ...estado, recargar: () => setIntento((n) => n + 1) };
}