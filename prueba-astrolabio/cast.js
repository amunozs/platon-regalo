'use strict';
// Ensayo independiente con el reproductor multimedia predeterminado.
// El mando elige una vista ya dibujada. Cada minuto de metraje es una
// posición fija y empieza por un fotograma clave. No hay que abrir el
// receptor de la partida ni descargar sus scripts de control.
window.crearConexionEnsayo=({comenzar,respuesta,fallo,terminar})=>{
 const boton=document.querySelector('#conectar'),aviso=document.querySelector('#aviso');
 let contexto,sesion,ultimo,objetivo,emitido,ocupado=false,version=0,espera=0,media,escucha,confirmado=false;
 let inicio=0,fase='',orden=0,corregida=false,fallos=0;
 const ruta=nombre=>new URL(nombre+'.mp4?v=1',location.href).href;
 function limpiar(){
   if(media&&escucha)media.removeUpdateListener(escucha);
   media=escucha=null
 }
 function cerrar(){
   const abierta=sesion;
   sesion=null;version++;limpiar();ultimo=objetivo=emitido=null;ocupado=false;
   clearTimeout(espera);
   if(abierta&&contexto.getCurrentSession()===abierta)contexto.endCurrentSession(true)
 }
 function error(texto){
   cerrar();fallo(texto)
 }
 function confirmar(datos={}){
   if(!ultimo||!sesion)return;
   respuesta({ensayo:'astrolabio',v:ultimo.v,r:ultimo.r,seq:ultimo.seq,envio:orden,fase,...datos})
 }
 function estado(){
   if(!sesion||!media||objetivo!==emitido||ocupado)return;
   const {playerState:estado,idleReason:fin}=media;
   const t=media.getEstimatedTime();
   if(estado==='IDLE'){
     if(fin==='FINISHED'){
       if(fase==='video'){fase='postal';confirmar();poner('postal',0)}
       else if(fase==='postal'||fase==='nariz'||fase==='atlas')poner(objetivo.nombre,objetivo.segundo,true)
     }else if(fin)error('Se ha interrumpido la emisión. Puedes volver a conectar.')
     return
   }
   if(estado!=='PLAYING')return;
   const delta=t-objetivo.segundo;
   if(!Number.isFinite(t))return;
   // Algunos receptores confirman la carga antes de situarse en el punto
   // pedido. Un solo ajuste explícito si arrancan al principio del vídeo.
   if(fase==='atlas'&&!confirmado&&(delta<-.6||delta>14)){
     if(!corregida&&Date.now()-inicio>1200){
       corregida=true;poner(objetivo.nombre,objetivo.segundo)
     }
     return
   }
   if(delta<-.6)return;
   if(fase==='atlas'&&delta>42||fase==='nariz'&&t>75||fase==='postal'&&t>161){
     poner(objetivo.nombre,objetivo.segundo,true);return
   }
   confirmado=true;fallos=0;
   confirmar({lista:fase==='nariz'&&t>=3.9,estable:fase==='atlas'})
 }
 function mostrarActual(){
   if(!sesion||ocupado||objetivo!==emitido)return;
   const m=sesion.getMediaSession();
   if(m&&m.media?.contentId===objetivo.url&&m!==media){
     limpiar();media=m;
     escucha=()=>{if(media===m)estado()};
     m.addUpdateListener(escucha)
   }
   estado()
 }
 function cambiarPosicion(m,segundo){
   const peticion=new chrome.cast.media.SeekRequest();
   peticion.currentTime=segundo;
   return new Promise((ok,mal)=>m.seek(peticion,ok,mal))
 }
 async function procesar(){
   if(!sesion||ocupado||!objetivo||objetivo===emitido)return;
   const proximo=objetivo,s=sesion,token=version;
   ocupado=true;confirmado=false;inicio=Date.now();
   clearTimeout(espera);
   espera=setTimeout(()=>{if(sesion===s&&ocupado&&version===token)error('El Chromecast no responde. Vuelve a elegir la tele.')},18000);
   try{
     if(!proximo.carga&&media&&media.media?.contentId===proximo.url&&media.playerState!=='IDLE'){
       await cambiarPosicion(media,proximo.segundo)
     }else{
       limpiar();
       const api=chrome.cast.media,info=new api.MediaInfo(proximo.url,'video/mp4');
       info.streamType=api.StreamType.BUFFERED;
       info.metadata=new api.GenericMediaMetadata();
       info.metadata.title='Platón';
       const req=new api.LoadRequest(info);
       req.autoplay=true;req.currentTime=proximo.segundo;
       await s.loadMedia(req)
     }
     if(s!==sesion||token!==version)return;
     emitido=proximo;inicio=Date.now()
   }catch{
     if(s!==sesion||token!==version)return;
     if(objetivo===proximo){
       if(++fallos>1){error('No se pudo mostrar la escena en la tele. Vuelve a conectar.');return}
       objetivo={...proximo,carga:true}
     }
   }finally{
     if(s===sesion&&token===version){
       ocupado=false;clearTimeout(espera);
       if(emitido!==objetivo)procesar();
       else mostrarActual()
     }
   }
 }
 function poner(nombre,segundo,carga=false){
   objetivo={nombre,url:ruta(nombre),segundo,carga};procesar()
 }
 function enviar(m){
   if(!sesion)return;
   const nuevo=m.v!==ultimo?.v,cambio=nuevo||m.r!==ultimo?.r;
   ultimo=m;
   if(!cambio){mostrarActual();return}
   corregida=false;
   if(nuevo){orden=0;fallos=0}
   if(m.orden==='ver'){
     fase='video';orden++;poner('luz',0,true);return
   }
   if(m.a===2626&&m.b===675){
     fase='nariz';poner('saludo',0,true);return
   }
   fase='atlas';
   const gr=Math.floor(Math.abs(m.b)/60),pasos={
     0:['norte',Math.floor(m.a/60)],1:['norte',91+m.a%60],
     5:['norte',151+Number(m.b>=0)],
     3:['este',gr],4:['este',181+Math.abs(m.b)%60]
   };
   const [nombre,valor]=pasos[m.i];
   poner(nombre,valor*60+2)
 }
 setInterval(()=>{
   if(!sesion||ocupado||!objetivo)return;
   mostrarActual();
   if(!sesion||ocupado||!objetivo)return;
   if(media?.playerState==='PAUSED'){inicio=Date.now();confirmar({pausa:true});return}
   if(!confirmado&&Date.now()-inicio>6600){
     if(++fallos>1){error('La tele no ha confirmado la reproducción. Prueba de nuevo.');return}
     poner(objetivo.nombre,objetivo.segundo,true);return
   }
 },350);
 boton.onclick=async()=>{
   if(!contexto)return;
   boton.disabled=true;aviso.textContent='Elige la tele del salón.';
   try{
     await contexto.requestSession();
     sesion=contexto.getCurrentSession();
     if(!sesion)throw Error();
     comenzar()
   }catch{boton.disabled=false;aviso.textContent='Puedes volver a elegir el Chromecast.'}
 };
 function sinCast(){
   if(!contexto){
     boton.hidden=true;document.querySelector('#probar').className='principal';
     document.querySelector('#notaCast').hidden=true
   }
 }
 window.__onGCastApiAvailable=ok=>{
   if(contexto)return;
   if(!ok){sinCast();return}
   try{
     const fw=cast.framework;
     contexto=fw.CastContext.getInstance();
     contexto.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
       if(e.sessionState==='SESSION_ENDED'&&sesion){
         sesion=null;cerrar();terminar()
       }
     });
     contexto.setOptions({receiverApplicationId:chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:false});
     boton.hidden=false;boton.disabled=false;document.querySelector('#notaCast').hidden=false;
     document.querySelector('#probar').className='sec'
   }catch{contexto=null;sinCast()}
 };
 const sdk=document.createElement('script');
 sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 sdk.onerror=sinCast;document.head.append(sdk);
 setTimeout(sinCast,10000);
 return {enviar,cerrar}
};
