import { useEdicion } from '../context/EdicionContext';
import { ETAPAS } from '../utils/estadosTrabajo';

export function useRecepcion() {
  const { datos } = useEdicion();
  return { etapa: datos.etapa, fechas: datos.fechas, abierta: datos.etapa === ETAPAS.ABIERTA };
}