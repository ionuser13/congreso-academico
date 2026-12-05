// pages/DetalleTrabajoPage.jsx
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Aviso from '../components/comunes/Aviso';
import Boton from '../components/comunes/Boton';
import BannerEtapa from '../components/comunes/BannerEtapa';
import { Cargando, ErrorCarga } from '../components/comunes/EstadoCarga';
import InsigniaEstado from '../components/comunes/InsigniaEstado';
import Migas from '../components/comunes/Migas';
import TarjetaLateral from '../components/comunes/TarjetaLateral';
import DatosTrabajo from '../components/detalle/DatosTrabajo';
import ListaCoautores from '../components/detalle/ListaCoautores';
import ListaVerificacion from '../components/detalle/ListaVerificacion';
import SeguimientoTrabajo from '../components/detalle/SeguimientoTrabajo';
import ResultadoDictamen from '../components/detalle/ResultadoDictamen';
import PuntajesCriterios from '../components/detalle/PuntajesCriterios';
import RetroalimentacionRevisores from '../components/detalle/RetroalimentacionRevisores';
import { useEdicion } from '../context/EdicionContext';
import { useCarga } from '../hooks/useCarga';
import { useRecepcion } from '../hooks/useRecepcion';
import { enviarTrabajo, obtenerDetalle } from '../services/trabajosService';
import { ETAPAS } from '../utils/estadosTrabajo';
import { estaCompleto, listaVerificacion } from '../utils/reglasTrabajo';
import { puntajesPorCriterio, promedioPonderado } from '../utils/dictamen';
import { fechaCorta, fechaHora } from '../utils/formatos';

function NoEncontrado() {
  return (
    <main className="et-pagina">
      <Aviso tono="ambar" titulo="Trabajo no encontrado.">No existe o no tiene permiso para verlo.</Aviso>
      <Boton variante="secundario" to="/mis-trabajos">Ir a mis trabajos</Boton>
    </main>
  );
}

const TEXTO_AVISO = {
  borrador: (en) => `Borrador guardado el ${fechaHora(en)}. Aún no ha sido enviado al comité.`,
  guardado: (en) => `Cambios guardados el ${fechaHora(en)}.`,
  enviado: (en) => `Trabajo enviado al comité el ${fechaHora(en)}.`,
};

function Contenido({ origen, id, datos }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { etapa, fechas } = useRecepcion();
  const { datos: cat, obtenerTipo, obtenerEje, recargar: recargarEdicion } = useEdicion();
  const { trabajo, visible, seguimiento, dictamen, permisos } = datos; // todo lo decide el servidor
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const tipo = obtenerTipo(trabajo.tipoId);
  const eje = obtenerEje(trabajo.ejeId);
  const editable = permisos.puedeEditar;
  const modoBorrador = trabajo.estado === 'borrador' && editable;
  const items = listaVerificacion(trabajo);
  const aviso = state?.aviso;
  const soloLectura = etapa !== ETAPAS.ABIERTA && (visible === 'borrador' || visible === 'enviado');
  const conDictamen = (visible === 'aceptado' || visible === 'rechazado') && !!dictamen;

  let filas = []; let promedio = null;
  if (conDictamen) {
    filas = puntajesPorCriterio(dictamen.revisores, cat.criterios);
    promedio = promedioPonderado(filas);
  }

  const enviar = async () => {
    setError(null); setEnviando(true);
    try {
      await enviarTrabajo(id, trabajo.version);
      navigate(`/mis-trabajos/${id}`, { state: { aviso: { tipo: 'enviado', en: new Date().toISOString() } } });
    } catch (e) {
      setError(e.campos ? Object.values(e.campos).join(' ') : e.message);
      if (e.codigo === 'RECEPCION_CERRADA') recargarEdicion();
    } finally { setEnviando(false); }
  };

  const migas = origen === 'nuevo'
    ? [{ texto: 'Nuevo trabajo', to: '/trabajos/nuevo' }, { texto: id }]
    : [{ texto: 'Mis trabajos', to: '/mis-trabajos' }, { texto: id }];

  const editarUrl = `/trabajos/nuevo/${id}/editar`;
  const versionFinal = fechas.versionFinal; // DEP-HU2-versionFinal

  return (
    <main className="et-pagina">
      {aviso && TEXTO_AVISO[aviso.tipo] && (
        <Aviso tono="exito" icono="✓" accion={<Link to="/mis-trabajos" className="et-enlace">Ir a mis trabajos</Link>}>
          {TEXTO_AVISO[aviso.tipo](aviso.en)}
        </Aviso>
      )}
      {(modoBorrador || (trabajo.estado === 'enviado' && editable)) && <BannerEtapa />}
      {soloLectura && etapa === ETAPAS.CERRADA && (
        <Aviso tono="ambar" icono="!" titulo={`La recepción cerró el ${fechaHora(fechas.cierre)}.`}>
          Este trabajo se muestra en modo lectura y ya no admite cambios. Si necesita corregir un dato, escriba al comité organizador.
        </Aviso>
      )}
      {error && <Aviso tono="error">{error}</Aviso>}

      {!modoBorrador && <Migas items={migas} />}

      <header className="et-cabecera et-cabecera--detalle">
        <div>
          <div className="et-fila">
            <span className="et-codigo">{id}</span>
            <InsigniaEstado estado={visible} />
            {soloLectura && <InsigniaEstado estado="borrador" texto="Solo lectura" />}
          </div>
          <h1 className="et-h1 et-h1--detalle">{trabajo.titulo}</h1>
        </div>
        <div className="et-acciones">
          {modoBorrador ? (
            <>
              <Boton variante="secundario" to={editarUrl}>Seguir editando</Boton>
              <Boton onClick={enviar} deshabilitado={!estaCompleto(trabajo) || enviando}>Enviar al comité</Boton>
            </>
          ) : (
            <>
              {trabajo.enlaceDocumento && <Boton variante="secundario" href={trabajo.enlaceDocumento}>Ver documento</Boton>}
              {visible === 'aceptado' && <Boton to="/mi-presentacion">Ver mi presentación</Boton>}
              {(visible === 'borrador' || visible === 'enviado') &&
                (editable ? <Boton to={editarUrl}>Editar</Boton> : <Boton deshabilitado>Editar (no disponible)</Boton>)}
            </>
          )}
        </div>
      </header>

      <div className="et-grid">
        <div className="et-col">
          {modoBorrador && <DatosTrabajo trabajo={trabajo} tipo={tipo} eje={eje} variante="borrador" />}
          {!modoBorrador && conDictamen && (
            <>
              <ResultadoDictamen dictamen={dictamen} promedio={promedio} />
              <RetroalimentacionRevisores revisores={dictamen.revisores} />
            </>
          )}
          {!modoBorrador && !conDictamen && (
            <>
              <DatosTrabajo
                trabajo={trabajo} tipo={tipo} eje={eje}
                mostrarEnlace={visible === 'borrador' || visible === 'enviado'}
                conHora={visible === 'borrador' || visible === 'enviado'}
              />
              <ListaCoautores trabajo={trabajo} />
            </>
          )}
        </div>

        <div className="et-lateral-col">
          {modoBorrador && (
            <>
              <ListaVerificacion items={items} />
              <TarjetaLateral tono="ambar">
                <p>Los borradores no participan del proceso de revisión. Debe enviarlo antes del cierre de la recepción.</p>
              </TarjetaLateral>
            </>
          )}

          {!modoBorrador && visible === 'en_revision' && (
            <>
              <TarjetaLateral tono="ambar" titulo="Dictamen">
                <h3 className="et-lateral__titulo">En revisión</h3>
                <p>La retroalimentación se mostrará aquí cuando el comité publique la decisión, el {fechaHora(fechas.publicacion)}.</p>
              </TarjetaLateral>
              {seguimiento && (
                <SeguimientoTrabajo trabajo={trabajo} seguimiento={seguimiento} publicacion={fechas.publicacion} />
              )}
            </>
          )}

          {!modoBorrador && conDictamen && (
            <>
              <PuntajesCriterios filas={filas} promedio={promedio} aceptado={visible === 'aceptado'} />
              {visible === 'aceptado' ? (
                <TarjetaLateral titulo="Siguiente paso">
                  <p>Envíe la versión final con las observaciones atendidas{versionFinal ? ` hasta el ${fechaCorta(versionFinal)}.` : '.'}</p>
                  {/* TODO: sin destino diseñado */}
                  <Boton onClick={() => console.log('Subir versión final', id)}>Subir versión final</Boton>
                </TarjetaLateral>
              ) : (
                <TarjetaLateral titulo="¿Tiene dudas?">
                  <p>Puede solicitar una aclaración al comité organizador dentro de los 5 días siguientes a la publicación.</p>
                  {/* TODO: sin destino diseñado */}
                  <Boton variante="secundario" onClick={() => console.log('Escribir al comité', id)}>Escribir al comité</Boton>
                </TarjetaLateral>
              )}
            </>
          )}

          {!modoBorrador && (visible === 'borrador' || visible === 'enviado') && (
            <>
              {!editable && (
                <TarjetaLateral tono="gris" titulo="Campos bloqueados">
                  <p className="et-suave">Título, tipo, eje temático, resumen, palabras clave, coautores y enlace al documento.</p>
                </TarjetaLateral>
              )}
              <TarjetaLateral titulo="Qué sigue">
                {visible === 'borrador' ? (
                  <p>Este trabajo no fue enviado y no participará en la revisión.</p>
                ) : editable ? (
                  <p>Puede editarlo hasta el cierre de la recepción, el {fechaHora(fechas.cierre)}. Después el comité asignará revisores.</p>
                ) : (
                  <p>El comité asignará revisores. Recibirá un correo cuando se publique la decisión, el {fechaHora(fechas.publicacion)}.</p>
                )}
              </TarjetaLateral>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function DetalleTrabajoPage({ origen = 'mis' }) {
  const { id } = useParams();
  const { key } = useLocation();
  // `key` cambia en cada navegación: así se vuelve a pedir el detalle (por ejemplo tras enviar).
  const { cargando, error, datos, recargar } = useCarga(() => obtenerDetalle(id), [id, origen, key]);

  if (cargando) return <Cargando />;
  if (error) return error.status === 404 ? <NoEncontrado /> : <ErrorCarga error={error} onReintentar={recargar} />;
  return <Contenido key={key} origen={origen} id={id} datos={datos} />;
}