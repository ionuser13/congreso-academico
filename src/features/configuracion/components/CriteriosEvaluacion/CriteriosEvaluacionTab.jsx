import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ModalCriterio from './ModalCriterio';
import { crearCriterio, eliminarCriterio } from '../../../../services/edicionService';
import '../TablasCompartidas.css';

export default function CriteriosEvaluacionTab({ datos, onActualizar }) {
  const [modalAbierto, setModalAbierto] = useState(false);

  const criterios = datos.criteriosEvaluacion || [];
  const total = criterios.reduce(
    (sum, c) => sum + Number(c.pesoPorcentaje || 0),
    0
  );
  const sumaOk = total === 100;

  const handleGuardarCriterio = async (nuevoCriterio) => {
    try {
      const criterioGuardado = await crearCriterio(datos.id, {
        nombre: nuevoCriterio.nombre,
        descripcion: nuevoCriterio.descripcion,
        pesoPorcentaje: Number(nuevoCriterio.pesoPorcentaje),
      });

      const nuevosCriterios = [...criterios, criterioGuardado];
      onActualizar({ ...datos, criteriosEvaluacion: nuevosCriterios });
      setModalAbierto(false);
    } catch (error) {
      alert('Error al guardar el criterio: ' + error.message);
    }
  };

  const handleEliminarCriterio = async (criterioId, nombreCriterio) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar el criterio "${nombreCriterio}"?`
    );
    if (!confirmar) return;

    try {
      await eliminarCriterio(datos.id, criterioId);
      const criteriosRestantes = criterios.filter((c) => c.id !== criterioId);
      onActualizar({ ...datos, criteriosEvaluacion: criteriosRestantes });
    } catch (error) {
      alert('Error al eliminar el criterio: ' + error.message);
    }
  };

  return (
    <div className="tab-wrapper">
      <header className="tab-header">
        <div>
          <h2 className="tab-titulo">Criterios de evaluación</h2>
          <p className="tab-subtitulo">Los pesos deben sumar 100.</p>
        </div>
        <button className="btn-primario" onClick={() => setModalAbierto(true)}>
          + Agregar Criterio
        </button>
      </header>

      {sumaOk ? (
        <div className="alerta alerta-exito">
          La suma de criterios es correcta (100%).
        </div>
      ) : (
        <div className="alerta alerta-error">
          La suma actual es {total}%. Debe ser exactamente 100% para guardar.
        </div>
      )}

      <table className="tabla-datos">
        <thead>
          <tr>
            <th>CRITERIO</th>
            <th>DESCRIPCIÓN</th>
            <th>PESO</th>
            <th>ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {criterios.map((criterio) => (
            <tr key={criterio.id}>
              <td className="font-bold">{criterio.nombre}</td>
              <td className="texto-gris">{criterio.descripcion}</td>
              <td className="font-bold">{criterio.pesoPorcentaje}%</td>
              <td>
                <button
                  type="button"
                  onClick={() => handleEliminarCriterio(criterio.id, criterio.nombre)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#dc2626',
                  }}
                  title="Eliminar criterio"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modalAbierto && (
        <ModalCriterio
          onCerrar={() => setModalAbierto(false)}
          onGuardar={handleGuardarCriterio}
          pesoActual={total}
        />
      )}
    </div>
  );
}