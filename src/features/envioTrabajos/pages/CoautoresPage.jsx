// pages/CoautoresPage.jsx
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Boton from '../components/comunes/Boton';
import Aviso from '../components/comunes/Aviso';
import BannerEtapa from '../components/comunes/BannerEtapa';
import { Cargando, ErrorCarga } from '../components/comunes/EstadoCarga';
import PasosTrabajo, { TOTAL_PASOS } from '../components/comunes/PasosTrabajo';
import TarjetaLateral from '../components/comunes/TarjetaLateral';
import TablaCoautores from '../components/coautores/TablaCoautores';
import FormularioCoautor from '../components/coautores/FormularioCoautor';
import { useEdicion } from '../context/EdicionContext';
import { useCarga } from '../hooks/useCarga';
import { useCoautores } from '../hooks/useCoautores';
import { useUsuario } from '../hooks/useUsuario';
import { guardarCoautores, obtenerDetalle } from '../services/trabajosService';

function Contenido({ detalle }) {
  const navigate = useNavigate();
  const usuario = useUsuario();
  const { obtenerTipo, recargar: recargarEdicion } = useEdicion();
  const trabajo = detalle.trabajo;
  const tipo = obtenerTipo(trabajo.tipoId);
  const c = useCoautores(trabajo, tipo);
  const [errores, setErrores] = useState([]);
  const [guardando, setGuardando] = useState(false);

  const total = 1 + c.coautores.length;

  const continuar = async () => {
    setErrores([]);
    try {
      setGuardando(true);
      await guardarCoautores(
        trabajo.id,
        { coautores: c.coautores, correspondencia: c.correspondencia },
        trabajo.version,
      );
      navigate(`/trabajos/nuevo/${trabajo.id}`, {
        state: { aviso: { tipo: trabajo.estado === 'enviado' ? 'guardado' : 'borrador', en: new Date().toISOString() } },
      });
    } catch (e) {
      setErrores(e.campos ? Object.values(e.campos) : [e.message]);
      if (e.codigo === 'RECEPCION_CERRADA') recargarEdicion();
    } finally { setGuardando(false); }
  };

  return (
    <main className="et-pagina">
      <BannerEtapa />
      <header className="et-cabecera">
        <div>
          <h1 className="et-h1">Coautores</h1>
          <p className="et-suave">
            Paso 2 de {TOTAL_PASOS} · {trabajo.id} · {tipo?.nombre}
            {c.admite ? ` (hasta ${c.max} coautores)` : ' (no admite coautores)'}
          </p>
        </div>
        <div className="et-acciones">
          <Boton variante="secundario" to={`/trabajos/nuevo/${trabajo.id}/editar`}>Volver a datos generales</Boton>
          <Boton onClick={continuar} deshabilitado={guardando}>Continuar</Boton>
        </div>
      </header>
      <PasosTrabajo actual={2} />
      {errores.length > 0 && (
        <Aviso tono="error">
          {errores.map((m) => <span key={m}>{m}<br /></span>)}
        </Aviso>
      )}

      <div className="et-grid">
        <section className="et-card">
          <TablaCoautores
            principal={c.principal} coautores={c.coautores} correspondencia={c.correspondencia}
            usuarioCorreo={usuario?.correo} editando={c.editando}
            onMarcar={c.setCorrespondencia} onEditar={c.setEditando}
          />
          {c.admite && (c.puedeAgregar || c.editando !== null) && (
            <FormularioCoautor
              key={c.editando ?? 'nuevo'}
              modo={c.editando !== null ? 'editar' : 'agregar'}
              inicial={c.editando !== null ? c.coautores[c.editando] : undefined}
              onGuardar={c.editando !== null ? c.guardarEdicion : c.agregar}
              onCancelar={() => c.setEditando(null)}
              onQuitar={c.quitar}
            />
          )}
          {c.admite && !c.puedeAgregar && c.editando === null && (
            <p className="et-suave et-coaut-form">Alcanzó el máximo de coautores para este tipo de trabajo.</p>
          )}
          {!c.admite && <p className="et-suave et-coaut-form">Este tipo de trabajo no admite coautores.</p>}
          <div className="et-tabla__pie">
            <span>{total} de {1 + c.max} autores declarados (autor principal + {c.max} coautores como máximo)</span>
            <span>El orden de la lista es el orden de firma.</span>
          </div>
        </section>

        <div className="et-lateral-col">
          <TarjetaLateral titulo="Autor de correspondencia">
            <p>Recibe las notificaciones del comité y es responsable de la comunicación oficial. Debe haber exactamente uno.</p>
          </TarjetaLateral>
          <TarjetaLateral tono="rosa" titulo="Conflicto de revisión">
            <p>Los coautores declarados no podrán ser asignados como revisores de este trabajo.</p>
          </TarjetaLateral>
        </div>
      </div>
    </main>
  );
}

export default function CoautoresPage() {
  const { id } = useParams();
  const { cargando, error, datos } = useCarga(() => obtenerDetalle(id), [id]);

  if (cargando) return <Cargando />;
  if (error) {
    return error.status === 404 ? <Navigate to="/mis-trabajos" replace /> : <ErrorCarga error={error} />;
  }
  if (!datos.permisos.puedeEditar) return <Navigate to={`/mis-trabajos/${id}`} replace />;
  return <Contenido detalle={datos} />;
}