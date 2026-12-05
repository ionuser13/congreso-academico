// pages/DatosGeneralesPage.jsx
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Boton from '../components/comunes/Boton';
import Aviso from '../components/comunes/Aviso';
import BannerEtapa from '../components/comunes/BannerEtapa';
import { Cargando, ErrorCarga } from '../components/comunes/EstadoCarga';
import PasosTrabajo, { TOTAL_PASOS } from '../components/comunes/PasosTrabajo';
import TarjetaLateral from '../components/comunes/TarjetaLateral';
import FormularioDatosGenerales from '../components/formulario/FormularioDatosGenerales';
import { useEdicion } from '../context/EdicionContext';
import { useCarga } from '../hooks/useCarga';
import { useRecepcion } from '../hooks/useRecepcion';
import { useTrabajoForm } from '../hooks/useTrabajoForm';
import { actualizarTrabajo, crearTrabajo, obtenerDetalle } from '../services/trabajosService';
import { textoRequisitos } from '../utils/reglasTrabajo';
import { erroresDeServidor, textoResumenErrores } from '../utils/validacionesTrabajo';

function Contenido({ id, detalle }) {
  const navigate = useNavigate();
  const { datos: cat, obtenerTipo, recargar: recargarEdicion } = useEdicion();
  const trabajo = detalle?.trabajo ?? null;
  const form = useTrabajoForm(trabajo);
  const [errorServicio, setErrorServicio] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const esEnviado = trabajo?.estado === 'enviado';
  const tipo = obtenerTipo(form.valores.tipoId);
  const nErrores = Object.keys(form.errores).length;

  const persistir = () =>
    id ? actualizarTrabajo(id, form.valores, trabajo.version) : crearTrabajo(form.valores);

  const manejarError = (err) => {
    if (err.campos) { form.setErrores(erroresDeServidor(err.campos)); setErrorServicio(null); }
    else setErrorServicio(err.message);
    if (err.codigo === 'RECEPCION_CERRADA') recargarEdicion();
  };

  const guardarBorrador = async () => {
    setErrorServicio(null);
    if (esEnviado) {
      if (Object.keys(form.validar()).length) return;
    } else if (!form.valores.titulo.trim()) {
      form.setErrores({ titulo: { mensaje: 'Ingrese al menos el título para guardar el borrador.', resumen: 'falta el título' } });
      return;
    }
    try {
      setGuardando(true);
      const r = await persistir();
      navigate(`/trabajos/nuevo/${r.trabajo.id}`, {
        state: { aviso: { tipo: esEnviado ? 'guardado' : 'borrador', en: new Date().toISOString() } },
      });
    } catch (err) { manejarError(err); } finally { setGuardando(false); }
  };

  const continuar = async () => {
    setErrorServicio(null);
    if (Object.keys(form.validar()).length) return;
    try {
      setGuardando(true);
      const r = await persistir();
      navigate(`/trabajos/nuevo/${r.trabajo.id}/coautores`);
    } catch (err) { manejarError(err); } finally { setGuardando(false); }
  };

  return (
    <main className="et-pagina">
      <BannerEtapa />
      <header className="et-cabecera">
        <div>
          <h1 className="et-h1">{id ? 'Editar trabajo' : 'Nuevo trabajo'}</h1>
          <p className="et-suave">Paso 1 de {TOTAL_PASOS} · Datos generales</p>
        </div>
        <div className="et-acciones">
          <button type="button" className="et-enlace et-enlace--fuerte" onClick={guardarBorrador} disabled={guardando}>
            {esEnviado ? 'Guardar cambios' : 'Guardar como borrador'}
          </button>
          <Boton onClick={continuar} deshabilitado={guardando}>Continuar a coautores</Boton>
        </div>
      </header>

      <PasosTrabajo actual={1} />

      {nErrores > 0 && (
        <Aviso tono="error" titulo={`No se pudo continuar: revise ${nErrores} ${nErrores === 1 ? 'campo' : 'campos'}`}>
          <br />{textoResumenErrores(form.errores)}
        </Aviso>
      )}
      {errorServicio && <Aviso tono="error">{errorServicio}</Aviso>}

      <div className="et-grid">
        <FormularioDatosGenerales
          valores={form.valores} errores={form.errores}
          tipos={cat.tipos} ejes={cat.ejes}
          onCambio={form.cambiar} onAgregarPalabra={form.agregarPalabra} onQuitarPalabra={form.quitarPalabra}
        />
        <div className="et-lateral-col">
          <TarjetaLateral titulo="Requisitos del tipo elegido">
            <p>{textoRequisitos(tipo)}</p>
            <p className="et-suave">Puede cambiar el tipo mientras el trabajo esté en borrador.</p>
          </TarjetaLateral>
          <TarjetaLateral titulo="Antes de enviar">
            <p className="et-suave">Verifique que el documento no contenga los nombres de los autores: la revisión es ciega.</p>
            <p className="et-suave">Podrá editar el trabajo hasta el cierre de la recepción.</p>
          </TarjetaLateral>
          {nErrores > 0 && (
            <TarjetaLateral tono="ambar" titulo="Sus cambios no se han guardado">
              <p>Puede guardar el trabajo como borrador y corregir los campos más tarde, antes del cierre de la recepción.</p>
            </TarjetaLateral>
          )}
        </div>
      </div>
      <p><Link to="/mis-trabajos" className="et-enlace">Cancelar y volver a mis trabajos</Link></p>
    </main>
  );
}

export default function DatosGeneralesPage() {
  const { id } = useParams();
  const { abierta } = useRecepcion();
  const { cargando, error, datos } = useCarga(() => (id ? obtenerDetalle(id) : Promise.resolve(null)), [id]);

  if (id && cargando) return <Cargando />;
  if (id && error) {
    return error.status === 404 ? <Navigate to="/mis-trabajos" replace /> : <ErrorCarga error={error} />;
  }
  if (id && datos && !datos.permisos.puedeEditar) return <Navigate to={`/mis-trabajos/${id}`} replace />;
  if (!id && !abierta) {
    return (
      <main className="et-pagina">
        <Aviso tono="ambar" titulo="La recepción ya cerró.">No es posible registrar nuevos trabajos.</Aviso>
        <Boton variante="secundario" to="/mis-trabajos">Ir a mis trabajos</Boton>
      </main>
    );
  }
  return <Contenido key={id ?? 'nuevo'} id={id} detalle={datos} />;
}