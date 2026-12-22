'use strict';
// Exclusivo de este ensayo. El receptor del QR no participa en la prueba.
(()=>{
 if(!scenePreview||rehearsal!=='globo'||ensayoPostal)return;
 const portada=$('#prueba'),conectar=$('#conectar'),movil=$('#movil'),aviso=$('#aviso');
 const ruta=nombre=>new URL(nombre+'.mp4?v=1',location.href).href;
 const duracion=42.375; // 1017 fotogramas a 24 fps en luz.mp4
 let contexto,actual,ocupado=false,sdkAgotado=false;
 function volumen(local){
   if(master)master.gain.value=local&&sound ? .5 : 0
 }
 function estado(texto){
   if(scene==='globo'){
     tools.innerHTML='<span class="mini conexion" role="status">'+(actual?ico('tv'):'')+texto+'</span>'
   }
 }
 function soltar(p){
   clearInterval(p.sondeo);clearTimeout(p.limite);
   if(p.media&&p.cambio)p.media.removeUpdateListener(p.cambio);
   p.cambio=null
 }
 function desconectar(p,cerrar=true){
   if(!p||p!==actual)return;
   actual=null;soltar(p);volumen(true);
   if(cerrar&&contexto.getCurrentSession()===p.sesion)contexto.endCurrentSession(true);
   estado('Solo móvil');
   if(scene==='viaje')tools.replaceChildren()
 }
 function orden(nombre,autoplay){
   const api=chrome.cast.media,info=new api.MediaInfo(ruta(nombre),'video/mp4');
   info.streamType=api.StreamType.BUFFERED;
   info.metadata=new api.GenericMediaMetadata();info.metadata.title='Platón';
   const carga=new api.LoadRequest(info);
   carga.autoplay=autoplay;
   return carga
 }
 function postal(p){
   if(p!==actual||p.final)return;
   p.final=true;soltar(p);
   p.sesion.loadMedia(orden('postal',true)).catch(()=>desconectar(p))
 }
 function plazo(p,ms){
   clearTimeout(p.limite);
   p.limite=setTimeout(()=>desconectar(p),ms)
 }
 function reproducir(p){
   if(p!==actual||p.enviado||!p.listo||!p.dibujado)return;
   p.enviado=true;
   // Una única orden al acertar. Ni las ruedas ni el zoom envían mensajes.
   p.media.play(null,()=>observar(p),()=>desconectar(p))
 }
 function observar(p){
   if(p!==actual||p.final)return;
   const m=p.media;
   if(m.playerState==='IDLE'){
     if(p.enviado&&m.idleReason==='FINISHED')postal(p);
     else if(m.idleReason)desconectar(p,m.idleReason!=='INTERRUPTED');
     return
   }
   if(!p.enviado){
     // No permitir que el mando físico adelante el desenlace.
     if(m.playerState==='PLAYING'){desconectar(p);return}
     if(m.playerState==='PAUSED'&&!p.listo){
       p.listo=true;
       if(scene==='globo'){clearTimeout(p.limite);estado('Tele preparada')}
       reproducir(p)
     }
     return
   }
   if(m.playerState===p.estado)return;
   p.estado=m.playerState;
   p.activo=p.estado==='PLAYING';
   if(p.activo){
     p.arranco=true;clearTimeout(p.limite);tools.replaceChildren()
   }else if(p.arranco){
     clearTimeout(p.limite);tools.replaceChildren();
     if(m.playerState==='PAUSED'){
       tools.innerHTML='<button class="mini" id="seguir">Reanudar</button>';
       $('#seguir').onclick=()=>{
         plazo(p,3200);
         m.play(null,()=>observar(p),()=>desconectar(p))
       }
     }else plazo(p,3000)
   }
 }
 async function preparar(sesion){
   if(actual)soltar(actual);
   const p=actual={sesion};
   estado('Preparando la tele…');plazo(p,15000);
   try{
     await sesion.loadMedia(orden('luz',false));
     if(p!==actual)return;
     // El objeto Media puede aparecer un poco después de resolverse loadMedia.
     function buscar(){
       if(p!==actual)return;
       const m=sesion.getMediaSession();
       if(!m||m.media?.contentId!==ruta('luz'))return;
       clearInterval(p.sondeo);
       p.media=m;p.cambio=viva=>{
         if(viva===false&&m.playerState!=='IDLE')desconectar(p,false);
         else observar(p)
       };
       m.addUpdateListener(p.cambio);observar(p);
       if(p!==actual||p.final)return;
       // Renovar la estimación ocasionalmente, nunca hacer seek en la tele.
       p.sondeo=setInterval(()=>{
         if(!p.activo||p.consultando)return;
         p.consultando=true;
         m.getStatus(null,()=>{p.consultando=false;observar(p)},()=>{
           p.consultando=false;
           if(contexto.getCurrentSession()!==sesion)desconectar(p,false)
         })
       },4000)
     }
     p.sondeo=setInterval(buscar,120);buscar()
   }catch{desconectar(p)}
 }
 // La escena móvil conserva su mapa, sus medidas de pantalla y sus modelos.
 // En Cast solo sustituimos su reloj. El primer dibujo calienta WebGL antes
 // de arrancar la tele y deja visible el mismo encuadre del último toque.
 const crear=Florencia.crear;
 Florencia.crear=(...args)=>{
   const vuelo=crear(...args),p=actual;
   if(!p)return vuelo;
   volumen(false);
   const dibujar=vuelo.frame;
   let t=0,anterior=0,arranque=true;
   vuelo.frame=(reloj,dt,...resto)=>{
     const paso=Math.max(0,reloj-anterior);
     anterior=reloj;
     if(actual!==p)t+=paso;
     else if(p.final)t=duracion+.01;
     else if(!p.dibujado){
       p.dibujado=true;plazo(p,3200);
       requestAnimationFrame(()=>reproducir(p))
     }else if(p.activo){
       const tele=p.media.getEstimatedTime();
       if(!Number.isFinite(tele)){desconectar(p);t+=paso}
       else{
         // Amortiguar pequeñas correcciones de la estimación. No retroceder
         // al recuperar una pausa o tras descartar la textura del mapa.
         const error=tele-(t+paso);
         if(arranque||Math.abs(error)>.28)t=Math.max(t,tele);
         else t+=paso+Math.max(-paso*.09,Math.min(paso*.09,error*.16));
         arranque=false
       }
     }
     return dibujar(t,dt,...resto)
   };
   return vuelo
 };
 function empezar(sesion){
   portada.hidden=true;
   Disco.reiniciar();g=fresh();
   Object.assign(g,{chosen:true,coordenadas:true,atlas:[43*60+46,11*60+14]});
   go('globo');
   if(sesion)preparar(sesion);
   else estado('Solo móvil')
 }
 const fin=ending;
 ending=()=>{
   volumen(true);fin();
   const p=actual;
   // El último fotograma del móvil y el FINISHED pueden cruzarse.
   if(p&&!p.final){
     clearTimeout(p.limite);
     p.limite=setTimeout(()=>postal(p),800)
   }
   const acciones=$('.end .actions');
   acciones.innerHTML='<button class="mini" id="otra">'+ico('play')+'Repetir ensayo</button><button class="text" id="salir">Salir</button>';
   $('#otra').onclick=()=>{init();empezar(actual?.sesion)};
   $('#salir').onclick=salir
 };
 function salir(){
   desconectar(actual);
   go('cover')
 }
 leavePuzzle=salir;
 toolBar=()=>tools.replaceChildren();
 // Portada y controles del ensayo. La partida y las preferencias del QR
 // quedan fuera de esta página, incluido el selector del receptor habitual.
 cover=()=>{
   play.replaceChildren();tools.replaceChildren();portada.hidden=false;
   document.title='Platón · Ensayo del desenlace';
   aviso.textContent=contexto?'':'Buscando Chromecast…';
   if(sdkAgotado)sinCast()
 };
 go('cover');
 movil.onclick=()=>{init();pantallaCompleta();empezar()};
 conectar.onclick=async()=>{
   if(!contexto||ocupado)return;
   ocupado=true;conectar.disabled=movil.disabled=true;
   aviso.textContent='Elige la tele del salón.';init();
   try{
     await contexto.requestSession();
     const sesion=contexto.getCurrentSession();
     if(!sesion)throw Error();
     empezar(sesion)
   }catch{aviso.textContent='No se ha conectado la tele. Puedes volver a intentarlo.'}
   finally{ocupado=false;conectar.disabled=movil.disabled=false}
 };
 function sinCast(){
   sdkAgotado=true;
   if(!contexto)aviso.textContent='Para conectar la tele, abre este enlace en Chrome para Android.'
 }
 window.__onGCastApiAvailable=ok=>{
   if(!ok){sinCast();return}
   if(contexto)return;
   try{
     const fw=cast.framework;
     contexto=fw.CastContext.getInstance();
     contexto.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
       if(e.sessionState==='SESSION_ENDED')desconectar(actual,false)
     });
     contexto.setOptions({receiverApplicationId:chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
       autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:false});
     conectar.disabled=false;aviso.textContent=''
   }catch{contexto=null;sinCast()}
 };
 const sdk=document.createElement('script');
 sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 sdk.onerror=sinCast;document.head.append(sdk);setTimeout(sinCast,6500);
 addEventListener('pagehide',()=>desconectar(actual))
})();
