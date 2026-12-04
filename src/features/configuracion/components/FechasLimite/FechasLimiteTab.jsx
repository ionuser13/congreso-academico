import { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { actualizarFechaLimite } from '../../../../services/edicionService';
import '../TablasCompartidas.css';

export default function FechasLimiteTab({ datos, onActualizar }) {
  const [editandoId, setEditandoId] = useState(null);
  const [formFecha, setFormFecha] = useState({ fecha: '', hora: '' });
  const [guardando, setGuardando] = useState(false);

  const iniciarEdicion = (item) => {
    setEditandoId(item.id);
    setFormFecha({
      fecha: item.fecha || '',
      hora: item.hora || '',
    });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setFormFecha({ fecha: '', hora: '' });
  };

  const handleGuardarFecha = async (item) => {
    try {
      setGuardando(true);
      const fechaActualizada = await actualizarFechaLimite(datos.id, item.id, {
        etapa: item.etapa,
        fecha: formFecha.fecha,
        hora: formFecha.hora,
      });

      const nuevasFechas = datos.fechasLimite.map((f) =>
        f.id === item.id ? fechaActualizada : f
      );

      onActualizar({ ...datos, fechasLimite: nuevasFechas });
      setEditandoId(null);
    } catch (error) {
      alert('Error al actualizar fecha límite: ' + error.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="tab-wrapper">
      <header className="tab-header">
        <div>
          <h2 className="tab-titulo">Fechas límite</h2>
          <p className="tab-subtitulo">Las fechas deben ser consecutivas.</p>
        </div>
      </header>

      <div className="fechas-grid">
        {datos.fechasLimite?.map((item) => {
          const estaEditando = editandoId === item.id;

          return (
            <div key={item.id} className="fecha-card">
              <label className="fecha-label">{item.etapa}</label>

              {estaEditando ? (
                <div className="fecha-valores" style={{ alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <input
                    type="date"
                    value={formFecha.fecha}
                    onChange={(e) => setFormFecha({ ...formFecha, fecha: e.target.value })}
                    style={{ padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid var(--color-border)' }}
                  />
                  <input
                    type="time"
                    value={formFecha.hora}
                    onChange={(e) => setFormFecha({ ...formFecha, hora: e.target.value })}
                    style={{ padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid var(--color-border)' }}
                  />
                  <button
                    type="button"
                    className="btn-primario"
                    disabled={guardando}
                    onClick={() => handleGuardarFecha(item)}
                    style={{ padding: '0.4rem 0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <Check size={16} />
                    {guardando ? 'Guardando...' : 'Guardar'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelarEdicion}
                    disabled={guardando}
                    style={{ padding: '0.4rem 0.75rem', borderRadius: '4px', border: '1px solid var(--color-border)', background: 'transparent', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <X size={16} />
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="fecha-valores" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <span className="fecha-texto">{item.fecha}</span>
                    <span className="fecha-hora">{item.hora}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => iniciarEdicion(item)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    title="Editar fecha límite"
                  >
                    <Pencil size={16} />
                    Editar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}