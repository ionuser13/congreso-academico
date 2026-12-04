import {useEffect,useState,useRef} from 'react';
import {useLocation} from 'react-router-dom';
import {useAuth} from '../../auth/hooks/useAuth';
import {ProgramaContext} from './programaContext';
import {solicitar} from '../services/programaApi';
const vacio={programa:{publicado:false,sesiones:[]},trabajos:[],ejes:[]};
export function ProgramaProvider({children}){
 const {usuario}=useAuth(), {pathname}=useLocation();const modo=pathname.startsWith('/comite/')?'comite':pathname==='/mi-presentacion'?'autor':'publico';
 const [ediciones,setEdiciones]=useState([]),[id,setId]=useState(''),[datos,setDatos]=useState(vacio),[presentaciones,setPresentaciones]=useState([]),[aviso,setAviso]=useState(null),[cargando,setCargando]=useState(true),[error,setError]=useState(''),[ocupado,setOcupado]=useState(false),[reintento,setReintento]=useState(0);const lock=useRef(false);
 const notificar=(texto,tipo='exito')=>setAviso({texto,tipo,clave:Date.now()});
 useEffect(()=>{if(!aviso)return;const t=setTimeout(()=>setAviso(null),4000);return()=>clearTimeout(t);},[aviso]);
 useEffect(()=>{let activo=true;solicitar('/ediciones').then(r=>{if(!activo)return;const lista=Array.isArray(r)?r:r.data??r.ediciones;if(!Array.isArray(lista))throw Error('Formato de ediciones no reconocido.');setEdiciones(lista);setId(old=>old||String(lista[0]?.id||''));if(!lista.length)setCargando(false);}).catch(e=>{if(activo){setError(e.message);setCargando(false);}});return()=>{activo=false;};},[reintento]);
 useEffect(()=>{if(!id)return;let activo=true;setCargando(true);setError('');setDatos(vacio);setPresentaciones([]);const sufijo=modo==='comite'?'':modo==='autor'?'/mi-presentacion':'/publico';solicitar(`/programa/${id}${sufijo}`,modo==='publico'?null:usuario).then(d=>{if(activo){if(modo==='autor')setPresentaciones(d);else setDatos(d);}}).catch(e=>{if(activo)setError(e.message);}).finally(()=>{if(activo)setCargando(false);});return()=>{activo=false;};},[id,modo,usuario?.id,reintento]);
 async function escribir(ruta,method,body){if(lock.current)return {ok:false,errores:{general:'Espere la operación anterior.'}};lock.current=true;setOcupado(true);try{const d=await solicitar(`/programa/${id}${ruta}`,usuario,method,body);setDatos(d);notificar('Cambios guardados correctamente.');return {ok:true};}catch(e){notificar(e.message,'error');return {ok:false,errores:e.errores||{general:e.message}};}finally{lock.current=false;setOcupado(false);}}
 const orden=(sid,fn)=>{const s=datos.programa.sesiones.find(x=>x.id===sid);if(s)return escribir(`/sesiones/${sid}/trabajos`,'PUT',{ordenAnterior:s.trabajoIds,trabajoIds:fn([...s.trabajoIds])});};
 const valor={...datos,presentaciones,aviso,notificar,cargando,error,ocupado,ediciones,id,setId,reintentar:()=>setReintento(x=>x+1),guardarSesion:(d,sid)=>escribir(sid?`/sesiones/${sid}`:'/sesiones',sid?'PUT':'POST',d),agregarTrabajo:(sid,tid)=>orden(sid,a=>[...a,tid]),quitarTrabajo:(sid,tid)=>orden(sid,a=>a.filter(x=>x!==tid)),moverTrabajo:(sid,i,delta)=>orden(sid,a=>{const j=i+delta;if(j>=0&&j<a.length)[a[i],a[j]]=[a[j],a[i]];return a;}),eliminarSesion:sid=>escribir(`/sesiones/${sid}`,'DELETE'),publicarPrograma:()=>escribir('/publicar','POST',{})};
 return <ProgramaContext.Provider value={valor}>{children}</ProgramaContext.Provider>;
}
