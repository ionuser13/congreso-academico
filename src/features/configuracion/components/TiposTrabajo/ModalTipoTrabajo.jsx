import { useState } from 'react';

export default function ModalTipoTrabajo({ onCerrar, onGuardar }) {
  const [formData, setFormData] = useState({
    nombre: '',
    extensionMaxima: 10,
    unidadExtension: 'páginas',
    formatoEsperado: 'PDF',
    admiteCoautores: true,
    maxCoautores: 3
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Enviamos los datos al componente padre
    onGuardar(formData);
  };

  // Estilos rápidos para el modal (puedes cambiarlos por tus clases CSS si tienes)
  const modalStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
  };
  const boxStyle = {
    background: 'white', padding: '20px', borderRadius: '8px', width: '400px', display: 'flex', flexDirection: 'column', gap: '10px'
  };

  return (
    <div style={modalStyle}>
      <div style={boxStyle}>
        <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#741d2d' }}>Nuevo Tipo de Trabajo</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          
          <label>Nombre:</label>
          <input required name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Ej. Artículo completo" />

          <label>Extensión Máxima:</label>
          <input required type="number" name="extensionMaxima" value={formData.extensionMaxima} onChange={handleChange} min="1" />

          <label>Unidad:</label>
          <input required name="unidadExtension" value={formData.unidadExtension} onChange={handleChange} placeholder="Ej. páginas" />

          <label>Formato Esperado:</label>
          <input required name="formatoEsperado" value={formData.formatoEsperado} onChange={handleChange} placeholder="Ej. PDF (IEEE)" />

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '5px' }}>
            <input type="checkbox" name="admiteCoautores" checked={formData.admiteCoautores} onChange={handleChange} />
            ¿Admite coautores?
          </label>

          {formData.admiteCoautores && (
            <>
              <label>Máximo de Coautores:</label>
              <input required type="number" name="maxCoautores" value={formData.maxCoautores} onChange={handleChange} min="1" />
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '15px' }}>
            <button type="button" onClick={onCerrar} style={{ padding: '8px 16px', cursor: 'pointer' }}>Cancelar</button>
            <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#741d2d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
}