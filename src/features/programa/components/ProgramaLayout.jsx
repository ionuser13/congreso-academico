import { Outlet } from 'react-router-dom';
import { ProgramaProvider } from '../context/ProgramaProvider';
import { usePrograma } from '../hooks/usePrograma';
import '../programa.css';

// Muestra el aviso (toast) de resultado de cualquier operación.
function AvisoGlobal() {
  const { aviso } = usePrograma();
  if (!aviso) return null;
  return (
    <div key={aviso.clave} className={`prg-aviso prg-aviso--${aviso.tipo}`} role="status">
      {aviso.texto}
    </div>
  );
}

// Envuelve las 4 pantallas de H6 para que compartan el mismo estado.
function Contenido(){const {cargando,error,ediciones,id,setId,reintentar,ocupado}=usePrograma();return <><label>Edición <select value={id} disabled={ocupado} onChange={e=>setId(e.target.value)}>{ediciones.map(x=><option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>{cargando?<p role="status">Cargando programa…</p>:error?<div role="alert">{error} <button onClick={reintentar}>Reintentar</button></div>:!id?<p>No hay ediciones disponibles.</p>:<Outlet/>}</>;}
export default function ProgramaLayout() {
  return (
    <ProgramaProvider>
      <main className="prg">
        <Contenido />
      </main>
      <AvisoGlobal />
    </ProgramaProvider>
  );
}
