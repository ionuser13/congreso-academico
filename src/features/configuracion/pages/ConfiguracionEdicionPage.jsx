import { useState, useEffect } from 'react';
import { Settings, Layers, FileText, Calendar, CheckSquare, Save, Loader2 } from 'lucide-react';

import { obtenerEdicion, actualizarEdicion } from '../../../services/edicionService';

import EdicionTab from '../components/Edicion/EdicionTab';
import EjesTematicosTab from '../components/EjesTematicos/EjesTematicosTab';
import TiposTrabajoTab from '../components/TiposTrabajo/TiposTrabajoTab';
import FechasLimiteTab from '../components/FechasLimite/FechasLimiteTab';
import CriteriosEvaluacionTab from '../components/CriteriosEvaluacion/CriteriosEvaluacionTab';

import './ConfiguracionEdicionPage.css';

const TABS = [
  { id: 'edicion',    label: 'Edición',                icon: Settings   },
  { id: 'ejes',       label: 'Ejes temáticos',         icon: Layers     },
  { id: 'tipos',      label: 'Tipos de trabajo',       icon: FileText   },
  { id: 'fechas',     label: 'Fechas límite',          icon: Calendar   },
  { id: 'criterios',  label: 'Criterios de evaluación',icon: CheckSquare},
];

export default function ConfiguracionEdicionPage() {
  // 1. Estados para los datos dinámicos
  const [edicion, setEdicion] = useState(null);
  const [tabActiva, setTabActiva] = useState('edicion');
  
  // Estados de UI
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [mostrarExito, setMostrarExito] = useState(false);

  // 2. useEffect para consumir el API al montar el componente
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        // Asumimos que la edición principal tiene el ID 1
        const data = await obtenerEdicion(1);
        setEdicion(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  // 3. Función para guardar los cambios en el backend
  const handleGuardar = async () => {
    try {
      setGuardando(true);
      await actualizarEdicion(edicion.id, {
        nombre: edicion.nombre,
        año: edicion.año,
        sede: edicion.sede,
        descripcion: edicion.descripcion,
        fechaCierreRecepcion: edicion.fechaCierreRecepcion
      });
      
      setMostrarExito(true);
      setTimeout(() => setMostrarExito(false), 3000);
    } catch (err) {
      alert("Error al guardar: " + err.message);
    } finally {
      setGuardando(false);
    }
  };

  // 4. Manejo de estados de carga y error
  if (cargando) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Loader2 className="animate-spin" size={48} />
        <p style={{ marginLeft: '10px' }}>Cargando datos del servidor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container" style={{ padding: '20px', color: 'red' }}>
        <h2>Error al cargar la configuración</h2>
        <p>{error}</p>
        <p>¿El backend está encendido en http://localhost:3005?</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      
      <header className="page-header">
        <div>
          <h1 className="page-title">Configuración de la edición</h1>
          <p className="page-subtitle">Defina la edición vigente antes de abrir la recepción de trabajos.</p>
        </div>
        
        <button className="btn-primario" onClick={handleGuardar} disabled={guardando}>
          <Save size={18} />
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </header>

      {mostrarExito && (
        <div className="mensaje-exito">
          Cambios guardados correctamente en la base de datos.
        </div>
      )}

      <nav className="tabs-nav">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const esActiva = tabActiva === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setTabActiva(tab.id)}
              className={`tab-button ${esActiva ? 'tab-active' : 'tab-inactive'}`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <main className="content-card">
        {tabActiva === 'edicion' && <EdicionTab datos={edicion} onActualizar={setEdicion} />}
        {tabActiva === 'ejes' && <EjesTematicosTab datos={edicion} onActualizar={setEdicion} />}
        {tabActiva === 'tipos' && <TiposTrabajoTab datos={edicion} onActualizar={setEdicion} />}
        {tabActiva === 'fechas' && <FechasLimiteTab datos={edicion} onActualizar={setEdicion} />}
        {tabActiva === 'criterios' && <CriteriosEvaluacionTab datos={edicion} onActualizar={setEdicion} />}
      </main>
      
    </div>
  );
}