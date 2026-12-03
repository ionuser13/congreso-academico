import { useState } from 'react';
import { Trash2 } from 'lucide-react'; // <-- Importamos el ícono de basura
import ModalEjeTematico from './ModalEjeTematico';
import { crearEje, eliminarEje } from '../../../../services/edicionService';
import '../TablasCompartidas.css';

export default function EjesTematicosTab({ datos, onActualizar }) {
  const [modalAbierto, setModalAbierto] = useState(false);

  const handleGuardarEje = async (nuevoEje) => {
    try {
      const ejeGuardado = await crearEje(datos.id, nuevoEje);
      const nuevosEjes = [...datos.ejesTematicos, ejeGuardado];
      onActualizar({ ...datos, ejesTematicos: nuevosEjes });
      setModalAbierto(false);
    } catch (error) {
      alert("Error al guardar en base de datos: " + error.message);
    }
  };

  // NUEVA FUNCIÓN PARA ELIMINAR
  const handleEliminarEje = async (ejeId, nombreEje) => {
    // 1. Confirmación (Rúbrica)
    const confirmar = window.confirm(`¿Estás seguro de eliminar el eje "${nombreEje}"?`);
    if (!confirmar) return;

    try {
      // 2. Llamada al backend
      await eliminarEje(datos.id, ejeId);
      
      // 3. Actualizar pantalla quitando el eliminado
      const ejesRestantes = datos.ejesTematicos.filter(e => e.id !== ejeId);
      onActualizar({ ...datos, ejesTematicos: ejesRestantes });
    } catch (error) {
      alert("Error al eliminar: " + error.message);
    }
  };

  return (
    <div className="tab-wrapper">
      <header className="tab-header">
        <div>
          <h2 className="tab-titulo">Ejes temáticos</h2>
          <p className="tab-subtitulo">{datos.ejesTematicos?.length || 0} ejes configurados</p>
        </div>
        
        <button className="btn-primario" onClick={() => setModalAbierto(true)}>
          + Nuevo Eje Temático
        </button>
      </header>

      <table className="tabla-datos">
        <thead>
          <tr>
            <th>NOMBRE</th>
            <th>DESCRIPCIÓN</th>
            <th>RESPONSABLE</th>
            <th>TRABAJOS</th>
            <th>ACCIONES</th> {/* <-- Nueva columna */}
          </tr>
        </thead>
        <tbody>
          {datos.ejesTematicos?.map((eje) => (
            <tr key={eje.id}>
              <td className="font-bold">{eje.nombre}</td>
              <td className="texto-gris">{eje.descripcion}</td>
              <td>{eje.responsable}</td>
              <td>{eje.trabajosAsociados || 0}</td>
              <td>
                {/* Botón de eliminar */}
                <button 
                  onClick={() => handleEliminarEje(eje.id, eje.nombre)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}
                  title="Eliminar eje"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modalAbierto && (
        <ModalEjeTematico 
          onCerrar={() => setModalAbierto(false)} 
          onGuardar={handleGuardarEje} 
        />
      )}
    </div>
  );
}