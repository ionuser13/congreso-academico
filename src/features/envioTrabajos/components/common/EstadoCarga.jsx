import Aviso from './Aviso';
import Boton from './Boton';

export function Cargando() {
  return (
    <main className="et-pagina">
      <p className="et-cargando" role="status">Cargando…</p>
    </main>
  );
}

export function ErrorCarga({ error, mensaje, onReintentar }) {
  return (
    <main className="et-pagina">
      <Aviso tono="error" titulo="No se pudo cargar la información.">
        {mensaje ?? error?.message ?? 'Intente de nuevo.'}
      </Aviso>
      <div className="et-acciones">
        {onReintentar && <Boton onClick={onReintentar}>Reintentar</Boton>}
        <Boton variante="secundario" to="/mis-trabajos">Ir a mis trabajos</Boton>
      </div>
    </main>
  );
}