// components/lista/TarjetaTrabajo.jsx
import { Link } from 'react-router-dom';
import InsigniaEstado from '../comunes/InsigniaEstado';
import Chip from '../comunes/Chip';
import { useEdicion } from '../../context/EdicionContext';
import { fechaCorta, nombreCorto } from '../../utils/formatos';
import { nombresAutores, puedeEditar } from '../../utils/reglasTrabajo';
import { ETAPAS } from '../../utils/estadosTrabajo';

export default function TarjetaTrabajo({ trabajo, usuario, etapa }) {
  const { obtenerEje, obtenerTipo } = useEdicion();
  const { id, visible, dictamen } = trabajo;
  const eje = obtenerEje(trabajo.ejeId);
  const tipo = obtenerTipo(trabajo.tipoId);
  let pie; let enlace; let destino = `/mis-trabajos/${id}`; let alerta = false;

  if ((visible === 'aceptado' || visible === 'rechazado') && dictamen) {
    pie = `Dictamen publicado el ${fechaCorta(dictamen.publicadoEn)}`; enlace = 'Ver dictamen';
  } else if (visible === 'borrador') {
    if (etapa === ETAPAS.ABIERTA && puedeEditar(trabajo, usuario, etapa)) {
      pie = 'Borrador · aún sin enviar'; enlace = 'Continuar'; destino = `/trabajos/nuevo/${id}`;
    } else { pie = 'No enviado · la recepción ya cerró'; enlace = 'Ver en modo lectura'; alerta = true; }
  } else { pie = `Enviado el ${fechaCorta(trabajo.enviadoEn)}`; enlace = 'Ver detalle'; }

  return (
    <article className="et-tarjeta">
      <div className="et-tarjeta__cab">
        <span className="et-codigo">{id}</span>
        <InsigniaEstado estado={visible} />
      </div>
      <h3 className="et-tarjeta__titulo">{trabajo.titulo}</h3>
      <p className="et-tarjeta__autores">{nombresAutores(trabajo).map(nombreCorto).join(', ')}</p>
      <div className="et-tarjeta__chips">
        {eje && <Chip>{eje.nombre}</Chip>}
        {tipo && <Chip tono="neutro">{tipo.nombre}</Chip>}
      </div>
      <div className="et-tarjeta__pie">
        <span className={alerta ? 'et-texto-rojo' : 'et-suave'}>{pie}</span>
        <Link to={destino} className="et-enlace et-enlace--fuerte">{enlace}</Link>
      </div>
    </article>
  );
}