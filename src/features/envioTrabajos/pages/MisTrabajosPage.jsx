// pages/MisTrabajosPage.jsx
import BannerEtapa from '../components/comunes/BannerEtapa';
import Boton from '../components/comunes/Boton';
import { Cargando, ErrorCarga } from '../components/comunes/EstadoCarga';
import TarjetaTrabajo from '../components/lista/TarjetaTrabajo';
import FiltrosTrabajos from '../components/lista/FiltrosTrabajos';
import PaginacionTrabajos from '../components/lista/PaginacionTrabajos';
import EstadoVacio from '../components/lista/EstadoVacio';
import { useUsuario } from '../hooks/useUsuario';
import { useRecepcion } from '../hooks/useRecepcion';
import { useMisTrabajos } from '../hooks/useMisTrabajos';

export default function MisTrabajosPage() {
  const usuario = useUsuario();
  const { etapa, abierta, fechas } = useRecepcion();
  const m = useMisTrabajos();

  if (m.cargando) return <Cargando />;
  if (m.error) return <ErrorCarga error={m.error} onReintentar={m.recargar} />;

  const vacio = m.todos.length === 0;

  return (
    <main className="et-pagina">
      <BannerEtapa />
      <header className="et-cabecera">
        <div>
          <h1 className="et-h1">Mis trabajos</h1>
          <p className="et-suave">
            {vacio
              ? 'Aún no registra trabajos en esta edición'
              : `${m.todos.length} ${m.todos.length === 1 ? 'trabajo registrado' : 'trabajos registrados'} como autor o coautor`}
          </p>
        </div>
        {abierta
          ? <Boton to="/trabajos/nuevo">Nuevo trabajo</Boton>
          : !vacio && <Boton deshabilitado>Nuevo trabajo (recepción cerrada)</Boton>}
      </header>

      {vacio ? (
        <EstadoVacio abierta={abierta} cierre={fechas.cierre} />
      ) : (
        <>
          <FiltrosTrabajos
            filtro={m.filtro} total={m.todos.length} conteos={m.conteos} estados={m.estadosPresentes}
            busqueda={m.busqueda} onFiltro={m.setFiltro} onBusqueda={m.setBusqueda}
          />
          {m.filtrados.length === 0 ? (
            <p className="et-suave">Ningún trabajo coincide con el filtro o la búsqueda.</p>
          ) : (
            <div className="et-lista">
              {m.visibles.map((t) => <TarjetaTrabajo key={t.id} trabajo={t} usuario={usuario} etapa={etapa} />)}
            </div>
          )}
          <PaginacionTrabajos
            mostrando={m.visibles.length} total={m.filtrados.length}
            pagina={m.pagina} totalPaginas={m.totalPaginas} onPagina={m.setPagina}
          />
        </>
      )}
    </main>
  );
}