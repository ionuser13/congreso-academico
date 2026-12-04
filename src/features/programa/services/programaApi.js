import { URI } from '../../../api/base';
const base=import.meta.env.VITE_API_URL||URI;
export async function solicitar(ruta,usuario,method='GET',body){const res=await fetch(`${base}${ruta}`,{method,headers:{...(usuario?{'x-usuario-id':String(usuario.id)}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const d=await res.json();if(!res.ok)throw Object.assign(new Error(d.message||d.mensaje||'Error del servidor'),d);return d;}
