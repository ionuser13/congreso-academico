import { useMemo, useState } from 'react';
import { listarMisTrabajos } from '../services/trabajosService';
import { ORDEN_FILTROS } from '../utils/estadosTrabajo';
import { normalizar } from '../utils/formatos';
import { useCarga } from './useCarga';

const POR_PAGINA = 6;

export function useMisTrabajos() {
  const { cargando, error, datos, recargar } = useCarga(listarMisTrabajos, []);
  const [filtro, setFiltroState] = useState('todos');
  const [busqueda, setBusquedaState] = useState('');
  const [pagina, setPagina] = useState(1);

  // El servidor ya entrega `visible` y `dictamen` (solo lo mínimo para la tarjeta).
  const todos = useMemo(() => [...(datos ?? [])].sort((a, b) => a.id.localeCompare(b.id)), [datos]);

  const conteos = useMemo(() => {
    const c = {};
    todos.forEach((t) => { c[t.visible] = (c[t.visible] || 0) + 1; });
    return c;
  }, [todos]);

  const estadosPresentes = ORDEN_FILTROS.filter((e) => conteos[e]);

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return todos.filter(
      (t) =>
        (filtro === 'todos' || t.visible === filtro) &&
        (!q || normalizar(t.titulo).includes(q) || normalizar(t.id).includes(q)),
    );
  }, [todos, filtro, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const visibles = filtrados.slice((paginaSegura - 1) * POR_PAGINA, paginaSegura * POR_PAGINA);

  return {
    cargando, error, recargar,
    todos, filtrados, visibles, conteos, estadosPresentes, filtro, busqueda,
    setFiltro: (f) => { setFiltroState(f); setPagina(1); },
    setBusqueda: (b) => { setBusquedaState(b); setPagina(1); },
    pagina: paginaSegura, setPagina, totalPaginas,
  };
}