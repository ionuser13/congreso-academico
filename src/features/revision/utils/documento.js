// Abre el documento del autor en otra pestaña.
export function abrirDocumento(enlace) {
  if (!enlace) {
    window.alert('El autor no adjuntó un enlace al documento.')
    return
  }
  window.open(enlace, '_blank', 'noopener,noreferrer')
}
