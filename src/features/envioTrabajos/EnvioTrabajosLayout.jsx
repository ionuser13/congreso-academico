// src/features/envioTrabajos/EnvioTrabajosLayout.jsx
import { Outlet } from 'react-router-dom';
import { useUsuario } from './hooks/useUsuario';
import { fijarUsuario } from './services/clienteApi';
import { EdicionProvider, useEdicion } from './context/EdicionContext';
import { Cargando, ErrorCarga } from './components/comunes/EstadoCarga';

// Las páginas solo se montan cuando los catálogos ya llegaron.
function Compuerta() {
  const { datos, cargando, error, recargar } = useEdicion();
  if (!datos) return cargando ? <Cargando /> : <ErrorCarga error={error} onReintentar={recargar} />;
  return <Outlet />;
}

export default function EnvioTrabajosLayout() {
  const usuario = useUsuario();
  if (!usuario?.id) {
    return <ErrorCarga mensaje="No se pudo identificar su sesión. Cierre sesión e ingrese de nuevo." />;
  }
  fijarUsuario(usuario.id); // en el render, antes de que los hijos pidan datos
  return (
    <EdicionProvider key={usuario.id}>
      <Compuerta />
    </EdicionProvider>
  );
}