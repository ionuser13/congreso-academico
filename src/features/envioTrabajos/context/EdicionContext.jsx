// src/features/envioTrabajos/context/EdicionContext.jsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { obtenerCatalogos } from '../services/trabajosService.js';

const EdicionContext = createContext(null);

export function EdicionProvider({ children }) {
  const [estado, setEstado] = useState({ cargando: true, error: null, datos: null });

  const cargar = useCallback(async () => {
    setEstado((p) => (p.datos ? p : { ...p, cargando: true, error: null }));
    try {
      setEstado({ cargando: false, error: null, datos: await obtenerCatalogos() });
    } catch (error) {
      setEstado((p) => ({ ...p, cargando: false, error }));
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const valor = useMemo(() => {
    const d = estado.datos;
    return {
      ...estado,
      recargar: cargar,
      obtenerTipo: (id) => d?.tipos.find((t) => t.id === Number(id)) ?? null,
      obtenerEje: (id) => d?.ejes.find((e) => e.id === Number(id)) ?? null,
    };
  }, [estado, cargar]);

  return <EdicionContext.Provider value={valor}>{children}</EdicionContext.Provider>;
}

export function useEdicion() {
  const ctx = useContext(EdicionContext);
  if (!ctx) throw new Error('useEdicion debe usarse dentro de <EdicionProvider>.');
  return ctx;
}