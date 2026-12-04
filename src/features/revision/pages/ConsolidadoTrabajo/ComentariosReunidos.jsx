import './ConsolidadoTrabajo.css'

// Comentarios al autor de cada revisor, reunidos en una sola sección.
function ComentariosReunidos({ revisiones }) {
  return (
    <section className="co-comentarios">
      <h2>Comentarios al autor reunidos</h2>
      <div className="co-comentarios-grid">
        {revisiones.map((revision) => (
          <article key={revision.revisionId} className="co-comentario">
            <span>{revision.etiqueta.toUpperCase()}</span>
            <p>{revision.comentarioAutor || '—'}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default ComentariosReunidos
