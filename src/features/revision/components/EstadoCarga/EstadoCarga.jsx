import './EstadoCarga.css'

// Mensaje de "cargando" o de error (con botón para reintentar) que usan las
// tres pantallas de HU-5 mientras esperan al API.
function EstadoCarga({ error, onReintentar, texto = 'Cargando…' }) {
  return (
    <main className="rv-estado-page">
      <section className="rv-estado" role={error ? 'alert' : 'status'}>
        {error ? (
          <>
            <h2>No se pudieron cargar los datos</h2>
            <p>{error}</p>
            <button type="button" onClick={onReintentar}>
              Reintentar
            </button>
          </>
        ) : (
          <p>{texto}</p>
        )}
      </section>
    </main>
  )
}

export default EstadoCarga
