import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ModalTipoTrabajo from './ModalTipoTrabajo'; // Asegúrate de que este sea el nombre de tu modal
import { crearTipoTrabajo, eliminarTipoTrabajo } from '../../../../services/edicionService';
import '../TablasCompartidas.css';

export default function TiposTrabajoTab({ datos, onActualizar }) {
  const [modalAbierto, setModalAbierto] = useState(false);

  const handleGuardarTipo = async (nuevoTipo) => {
    try {
      // 1. POST al backend
      const tipoGuardado = await crearTipoTrabajo(datos.id, nuevoTipo);
      
      // 2. Actualizar estado
      const nuevosTipos = [...datos.tiposTrabajo, tipoGuardado];
      onActualizar({ ...datos, tiposTrabajo: nuevosTipos });
      
      // 3. Cerrar modal
      setModalAbierto(false);
    } catch (error) {
      alert("Error al guardar en base de datos: " + error.message);
    }
  };

  const handleEliminarTipo = async (tipoId, nombreTipo) => {
    const confirmar = window.confirm(`¿Estás seguro de eliminar el tipo de trabajo "${nombreTipo}"?`);
    if (!confirmar) return;

    try {
      // 1. DELETE al backend
      await eliminarTipoTrabajo(datos.id, tipoId);
      
      // 2. Quitar de la pantalla
      const tiposRestantes = datos.tiposTrabajo.filter(t => t.id !== tipoId);
      onActualizar({ ...datos, tiposTrabajo: tiposRestantes });
    } catch (error) {
      alert("Error al eliminar: " + error.message);
    }
  };

  return (
    <div className="tab-wrapper">
      <header className="tab-header">
        <div>
          <h2 className="tab-titulo">Tipos de trabajo</h2>
          <p className="tab-subtitulo">{datos.tiposTrabajo?.length || 0} tipos configurados</p>
        </div>
        
        <button className="btn-primario" onClick={() => setModalAbierto(true)}>
          + Nuevo Tipo de Trabajo
        </button>
      </header>

      <table className="tabla-datos">
        <thead>
          <tr>
            <th>NOMBRE</th>
            <th>EXTENSIÓN</th>
            <th>FORMATO</th>
            <th>COAUTORES</th>
            <th>ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {datos.tiposTrabajo?.map((tipo) => (
            <tr key={tipo.id}>
              <td className="font-bold">{tipo.nombre}</td>
              <td>{tipo.extensionMaxima} {tipo.unidadExtension}</td>
              <td className="texto-gris">{tipo.formatoEsperado}</td>
              <td>{tipo.admiteCoautores ? `Sí (máx. ${tipo.maxCoautores})` : 'No'}</td>
              <td>
                <button 
                  onClick={() => handleEliminarTipo(tipo.id, tipo.nombre)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}
                  title="Eliminar tipo"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

          {modalAbierto && (
        <ModalTipoTrabajo 
          onCerrar={() => setModalAbierto(false)} 
          onGuardar={handleGuardarTipo} 
        />
      )}  
    </div>
    
  );
  
  
}