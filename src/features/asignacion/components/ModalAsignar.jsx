import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  CONFLICTO,
  ETIQUETA_CONFLICTO,
  MAX_REVISORES,
  MIN_REVISORES,
  candidatosPara,
  fechaLimiteRevision,
  obtenerTrabajo,
  asignarRevisores,
} from '../services/asignacionService';
import Aviso from './Aviso';

// 4.2 — Modal de asignación de revisores.
//
// Sirve para un trabajo o para varios (asignación en lote). Los mockups solo
// dibujan el caso de un trabajo; para el lote se mantiene la misma estructura
// y se evalúa el conflicto contra TODOS los trabajos seleccionados: si un
// revisor es coautor de alguno, queda bloqueado para toda la operación.
export default function ModalAsignar({ trabajoIds, onCerrar, onAsignado }) {
  const enLote = trabajoIds.length > 1;
  const trabajos = useMemo(
    () => trabajoIds.map(obtenerTrabajo).filter(Boolean),
    [trabajoIds],
  );

  const [seleccionados, setSeleccionados] = useState([]);
  const [fechaLimite, setFechaLimite] = useState(fechaLimiteRevision());
  const [justificar, setJustificar] = useState(false);
  const [justificacion, setJustificacion] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [candidatos, setCandidatos] = useState([]);
  const [cargandoCandidatos, setCargandoCandidatos] = useState(true);
  const [errorCandidatos, setErrorCandidatos] = useState(null);
  // false cuando el API no pudo verificar el conflicto por faltar HU-3
  // y la lista se calculó en el navegador.
  const [verificadoEnServidor, setVerificadoEnServidor] = useState(true);
  const [enviando, setEnviando] = useState(false);

  // Los candidatos y su conflicto los calcula el API (HU-4), que consulta
  // los autores del trabajo. Para el lote se pide trabajo por trabajo y se
  // conserva el peor conflicto de cada revisor.
  useEffect(() => {
    let vigente = true;
    setCargandoCandidatos(true);
    setErrorCandidatos(null);

    Promise.all(trabajoIds.map((id) => candidatosPara(id)))
      .then((respuestas) => {
        if (!vigente) return;
        setVerificadoEnServidor(respuestas.every((r) => r.desdeServidor));

        const orden = { ninguno: 0, institucion: 1, coautoria: 2 };
        const porId = new Map();
        respuestas.forEach(({ candidatos: lista }) => {
          lista.forEach((r) => {
            const previo = porId.get(r.id);
            if (!previo) { porId.set(r.id, { ...r }); return; }
            // se queda el conflicto más grave entre los trabajos del lote
            if (orden[r.conflicto] > orden[previo.conflicto]) {
              porId.set(r.id, { ...previo, conflicto: r.conflicto, etiquetaConflicto: r.etiquetaConflicto });
            }
          });
        });

        setCandidatos(
          [...porId.values()].sort((a, b) =>
            a.conflicto !== b.conflicto
              ? orden[a.conflicto] - orden[b.conflicto]
              : a.pendientes - b.pendientes),
        );
      })
      .catch((error) => { if (vigente) setErrorCandidatos(error.message); })
      .finally(() => { if (vigente) setCargandoCandidatos(false); });

    return () => { vigente = false; };
  }, [trabajoIds]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return candidatos;
    return candidatos.filter(
      (r) =>
        r.nombreCompleto.toLowerCase().includes(q) ||
        r.institucion.toLowerCase().includes(q) ||
        r.lineasNombres.join(' ').toLowerCase().includes(q),
    );
  }, [candidatos, busqueda]);

  const hayCoautoria = candidatos.some((r) => r.conflicto === CONFLICTO.COAUTORIA);
  const hayInstitucion = candidatos.some((r) => r.conflicto === CONFLICTO.INSTITUCION);

  const elegidos = candidatos.filter((r) => seleccionados.includes(r.id));
  const elegidosConInstitucion = elegidos.filter((r) => r.conflicto === CONFLICTO.INSTITUCION);
  const requiereJustificacion = elegidosConInstitucion.length > 0;

  function alternar(revisor) {
    if (revisor.conflicto === CONFLICTO.COAUTORIA) return; // bloqueado
    setSeleccionados((prev) =>
      prev.includes(revisor.id)
        ? prev.filter((x) => x !== revisor.id)
        : prev.length >= MAX_REVISORES
          ? prev
          : [...prev, revisor.id],
    );
  }

  // Validación del botón: mínimo de revisores y justificación si hace falta.
  let motivoBloqueo = null;
  if (seleccionados.length < MIN_REVISORES) {
    motivoBloqueo = `Seleccione al menos ${MIN_REVISORES} revisores sin conflicto`;
  } else if (requiereJustificacion && !justificar) {
    motivoBloqueo = 'Confirme la asignación del revisor de la misma institución';
  } else if (requiereJustificacion && justificar && justificacion.trim().length < 10) {
    motivoBloqueo = 'Escriba la justificación del comité (mínimo 10 caracteres)';
  } else if (!fechaLimite) {
    motivoBloqueo = 'Indique la fecha límite de la revisión';
  }

  async function confirmar() {
    setEnviando(true);
    try {
      const resultado = await asignarRevisores({
        trabajoIds,
        revisorIds: seleccionados,
        fechaLimite,
        justificacion: requiereJustificacion ? justificacion.trim() : null,
      });
      onAsignado(resultado);
    } catch (error) {
      setErrorCandidatos(error.message);
    } finally {
      setEnviando(false);
    }
  }

  const subtitulo = enLote
    ? `${trabajos.length} trabajos seleccionados · ${trabajos.map((t) => t.codigo).join(', ')}`
    : trabajos[0]
      ? `${trabajos[0].codigo} · ${trabajos[0].titulo} · ${trabajos[0].ejeNombre}`
      : '';

  return (
    <div className="hu4-capa" role="dialog" aria-modal="true" aria-label="Asignar revisores">
      <div className="hu4-modal">
        <div className="hu4-modal__cabecera">
          <div>
            <h2 className="hu4-modal__titulo">Asignar revisores</h2>
            <p className="hu4-modal__sub">{subtitulo}</p>
          </div>
          <button className="hu4-modal__cerrar" onClick={onCerrar} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="hu4-modal__cuerpo">
          {errorCandidatos && (
            <Aviso tipo="peligro">{errorCandidatos}</Aviso>
          )}

          {!verificadoEnServidor && !errorCandidatos && (
            <Aviso tipo="alerta">
              El servidor todavía no puede verificar la coautoría (la tabla de trabajos es de
              HU-3). El conflicto que se muestra se calculó con los datos locales: revíselo antes
              de confirmar.
            </Aviso>
          )}

          {(hayCoautoria || hayInstitucion) && (
            <Aviso tipo={hayCoautoria ? 'peligro' : 'alerta'}>
              <strong>Conflicto detectado:</strong>{' '}
              {hayCoautoria && 'hay revisores que son coautores del trabajo. '}
              {hayInstitucion &&
                'hay revisores de la misma institución que el autor; se pueden asignar con justificación del comité. '}
              {hayCoautoria && 'No es posible asignar a un coautor.'}
            </Aviso>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14, flexWrap: 'wrap' }}>
            <input
              className="hu4-campo"
              style={{ flex: 1, minWidth: 240 }}
              type="search"
              placeholder="Buscar revisor por nombre, institución o línea de interés…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <span className="hu4__auxiliar" style={{ margin: 0, whiteSpace: 'nowrap' }}>
              Mínimo {MIN_REVISORES} · máximo {MAX_REVISORES} revisores
            </span>
          </div>

          <div className="hu4-tabla-caja">
            <table className="hu4-tabla">
              <thead>
                <tr>
                  <th style={{ width: 32 }} aria-label="Selección" />
                  <th>Revisor</th>
                  <th style={{ width: 220 }}>Líneas de interés</th>
                  <th style={{ width: 120 }}>Carga actual</th>
                  <th style={{ width: 150 }}>Conflicto</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((r) => {
                  const marcado = seleccionados.includes(r.id);
                  const bloqueado = r.conflicto === CONFLICTO.COAUTORIA;
                  const topeAlcanzado = !marcado && seleccionados.length >= MAX_REVISORES;
                  return (
                    <tr
                      key={r.id}
                      className={
                        marcado
                          ? 'seleccionada'
                          : r.conflicto !== CONFLICTO.NINGUNO
                            ? `hu4-fila-conflicto--${r.conflicto}`
                            : ''
                      }
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={marcado}
                          disabled={bloqueado || topeAlcanzado}
                          onChange={() => alternar(r)}
                          aria-label={`Seleccionar a ${r.nombreCompleto}`}
                        />
                      </td>
                      <td className="hu4-tabla__titulo">{r.nombreCompleto}</td>
                      <td>{r.lineasNombres.join(' · ') || '—'}</td>
                      <td>
                        {r.pendientes} pendiente{r.pendientes === 1 ? '' : 's'}
                        <span className="hu4__auxiliar"> · {r.asignadas} en total</span>
                      </td>
                      <td
                        className={
                          r.conflicto === CONFLICTO.COAUTORIA
                            ? 'hu4-error'
                            : r.conflicto === CONFLICTO.INSTITUCION
                              ? 'hu4-alerta'
                              : 'hu4-ok'
                        }
                      >
                        {ETIQUETA_CONFLICTO[r.conflicto]}
                      </td>
                    </tr>
                  );
                })}
                {visibles.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                      {cargandoCandidatos
                        ? 'Consultando revisores disponibles…'
                        : 'Ningún revisor coincide con la búsqueda.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="hu4-campo-bloque">
            <span className="hu4__etiqueta">Fecha límite de la revisión</span>
            <input
              className="hu4-campo"
              type="date"
              value={fechaLimite}
              onChange={(e) => setFechaLimite(e.target.value)}
              style={{ width: 200 }}
            />
          </div>

          {requiereJustificacion && (
            <>
              <label className="hu4-casilla">
                <input
                  type="checkbox"
                  checked={justificar}
                  onChange={(e) => setJustificar(e.target.checked)}
                />
                <span>
                  Asignar de todos modos a{' '}
                  {elegidosConInstitucion.map((r) => r.nombreCompleto).join(', ')} pese a pertenecer
                  a la misma institución (requiere justificación del comité).
                </span>
              </label>
              {justificar && (
                <div className="hu4-campo-bloque">
                  <span className="hu4__etiqueta">Justificación del comité</span>
                  <textarea
                    className="hu4-textarea"
                    value={justificacion}
                    onChange={(e) => setJustificacion(e.target.value)}
                    placeholder="Explique por qué se acepta este revisor pese al conflicto de institución."
                  />
                </div>
              )}
            </>
          )}
        </div>

        <div className="hu4-modal__pie">
          <span className={motivoBloqueo ? 'hu4-error' : 'hu4__auxiliar'} style={{ margin: 0 }}>
            {motivoBloqueo ?? `${seleccionados.length} revisores seleccionados`}
          </span>
          <div className="hu4__acciones">
            <button className="hu4-btn hu4-btn--secundario" onClick={onCerrar} disabled={enviando}>
              Cancelar
            </button>
            <button
              className="hu4-btn hu4-btn--primario"
              disabled={Boolean(motivoBloqueo) || enviando}
              onClick={confirmar}
            >
              {enviando ? 'Asignando…' : 'Asignar y notificar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
