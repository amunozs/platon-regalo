'use strict';
// Cifras y mapa locales. La tele solo cambia al cambiar de escena.
(()=>{
 const $=q=>document.querySelector(q);
 const destino=[2626,675],boton=$('#conectar'),aviso=$('#aviso'),pie=$('#estado'),tele=$('#teleLocal');
 const ruedas=[],maullido=new Audio('../audio/platon-3.mp3');
 let corto=false,pos,signos,enCurso=false,modo='',escena='',turno=0,perfil,bloqueo,pulsado,repite,transicion;
 let contexto,sesion,media,escucha,intervalo,limite,ultimoEnvio=Promise.resolve();
 const viva=id=>id===turno&&!!modo;
 function pantalla(nombre){
   if(document.body.dataset.vista===nombre)return;
   parar();document.body.dataset.vista=nombre;
   document.querySelectorAll('main section').forEach(n=>n.hidden=n.id!==nombre);
   $('footer').hidden=nombre==='inicio';
   if(nombre==='cara'&&!perfil){
     try{perfil=portrait($('#retrato canvas'),false);perfil.gesto('saludo')}
     catch{$('#retrato canvas').outerHTML='<img src="../cast/platon.svg" alt="Platón">'}
   }
   window.scrollTo(0,0)
 }
 async function mantener(){
   if(!modo||!navigator.wakeLock||document.hidden||bloqueo&&!bloqueo.released)return;
   try{const b=await navigator.wakeLock.request('screen');if(!modo)b.release();else bloqueo=b}catch{}
 }
 function elegir(ultimo){
   corto=ultimo;
   $('#cerca').setAttribute('aria-pressed',String(corto));
   $('#completo').setAttribute('aria-pressed',String(!corto))
 }
 $('#cerca').onclick=()=>elegir(true);
 $('#completo').onclick=()=>elegir(false);
 function limpiar(){
   parar();clearTimeout(transicion);clearInterval(intervalo);clearTimeout(limite);
   if(media&&escucha)media.removeUpdateListener(escucha);
   escucha=null;media=null;
   tele.onplaying=tele.ontimeupdate=tele.onended=tele.onerror=null;
   tele.pause()
 }
 function salir(texto='',cerrar=true){
   ++turno;limpiar();modo='';escena='';enCurso=false;
   const s=sesion;sesion=null;ultimoEnvio=Promise.resolve();
   if(s&&cerrar&&contexto.getCurrentSession()===s)contexto.endCurrentSession(true);
   bloqueo?.release().catch(()=>{});bloqueo=null;
   tele.removeAttribute('src');tele.load();$('#pantalla').hidden=true;
   document.body.classList.remove('local');boton.disabled=false;
   aviso.textContent=texto;pantalla('inicio')
 }
 function empezar(tipo){
   modo=tipo;document.body.classList.toggle('local',tipo==='local');
   $('#pantalla').hidden=tipo!=='local';
   pos=corto?[2626,674]:[1260,-1920];signos=pos.map(x=>x<0);
   mantener();emitir('coordenadas')
 }
 function emitir(nombre){
   const id=++turno;limpiar();escena=nombre;enCurso=false;
   const url=new URL(nombre+'.mp4?v=1',location.href).href;
   pie.textContent=''
   if(nombre==='coordenadas'){
     pantalla('mando');pintar(-1);pie.textContent='Preparando…';$('#ruedas').inert=true
   }else if(nombre==='postal')pantalla('final');
   else pantalla('vuelo');
   let listo=false,mostrado=false;
   const error=()=>{if(viva(id))salir('Se ha interrumpido la reproducción. Vuelve a conectar para repetir el ensayo.')};
   function progreso(t){
     if(!viva(id))return;
     if(!listo){
       listo=true;clearTimeout(limite);
       if(nombre==='coordenadas'){
         enCurso=true;$('#ruedas').inert=false;pie.textContent=modo==='cast'?'Tele conectada':'';
       }
     }
     if(nombre==='saludo'&&t>=3.9&&!mostrado){
       mostrado=true;pantalla('cara')
     }
   }
   function fin(){
     if(!viva(id))return;
     if(nombre==='luz'){emitir('postal');return}
     if(nombre==='saludo'&&mostrado)return;
     // Las vistas de espera terminan en la misma imagen. Si se agotan,
     // conservar los datos introducidos al volver a reproducirlas.
     if(nombre==='coordenadas'&&!enCurso)return;
     if(nombre!=='postal'||modo==='cast')emitir(nombre)
   }
   limite=setTimeout(error,24000);
   if(modo==='local'){
     tele.onplaying=tele.ontimeupdate=()=>{if(!tele.paused&&tele.readyState>=2)progreso(tele.currentTime)};
     tele.onended=fin;tele.onerror=error;tele.src=url;tele.play().catch(error);return
   }
   const s=sesion,api=chrome.cast.media;
   function observar(){
     if(!viva(id))return;
     const m=s.getMediaSession();
     if(m&&m!==media&&m.media?.contentId===url){
       if(media&&escucha)media.removeUpdateListener(escucha);
       media=m;escucha=()=>{if(viva(id)&&m===media)actualizar(m)};
       m.addUpdateListener(escucha)
     }
     if(media)actualizar(media)
   }
   function actualizar(m){
     const estado=m.playerState;
     if(estado==='IDLE'){
       if(m.idleReason==='FINISHED')fin();
       else if(m.idleReason&&listo)error();
       return
     }
     if(estado==='PLAYING'){
       progreso(m.getEstimatedTime());
       if(pie.textContent==='En pausa')pie.textContent=''
     }else if(estado==='PAUSED')pie.textContent='En pausa'
   }
   // Serializar reinicios rápidos para que nunca aparezca una orden antigua.
   ultimoEnvio=ultimoEnvio.catch(()=>{}).then(async()=>{
     if(!viva(id)||s!==sesion)return;
     const info=new api.MediaInfo(url,'video/mp4');
     info.streamType=api.StreamType.BUFFERED;
     info.metadata=new api.GenericMediaMetadata();info.metadata.title='Platón';
     const orden=new api.LoadRequest(info);orden.autoplay=true;
     await s.loadMedia(orden);
     if(!viva(id))return;
     intervalo=setInterval(observar,300);observar()
   }).catch(error)
 }
 function pintar(k){
   pos.forEach((v,j)=>{
     const n=Math.abs(v),letras=j?'EO':'NS';
     [Math.floor(n/60)+'°',String(n%60).padStart(2,'0')+'′',letras[+signos[j]]].forEach((valor,i)=>{
       const indice=3*j+i,{salida,rueda}=ruedas[indice];
       if(salida.textContent!==valor)salida.textContent=valor;
       rueda.classList.toggle('activa',indice===k)
     })
   });
   window.ajustarVisor({a:pos[0],b:pos[1]})
 }
 function ajustar(k,paso){
   if(!enCurso)return;
   const j=Math.floor(k/3),limite=j?180:90,actual=Math.abs(pos[j]);
   let grados=Math.floor(actual/60),minutos=actual%60;
   if(k%3===0)grados=Math.max(0,Math.min(limite,grados+paso));
   if(k%3===1&&grados!==limite)minutos=(minutos+60+paso)%60;
   if(k%3===2)signos[j]=!signos[j];
   pos[j]=Math.min(limite*60,grados*60+minutos)*(signos[j]?-1:1);
   pintar(k);
   if(pos.every((x,i)=>x===destino[i])){
     enCurso=false;parar();$('#ruedas').inert=true;
     const id=turno;
     transicion=setTimeout(()=>{if(viva(id))emitir('saludo')},510)
   }
 }
 function parar(){
   clearTimeout(repite);pulsado?.classList.remove('activo');pulsado=null
 }
 for(const [j,nombre]of ['Latitud','Longitud'].entries()){
   const grupo=document.createElement('fieldset');
   grupo.innerHTML='<legend>'+nombre+'</legend><div class="fila"></div>';
   $('#ruedas').append(grupo);
   for(const [i,t]of ['grados','minutos','hemisferio'].entries()){
     const k=3*j+i,rueda=document.createElement('div'),salida=document.createElement('output');
     rueda.className='rueda';salida.setAttribute('aria-label',t+' de '+nombre.toLowerCase());
     grupo.lastChild.append(rueda);ruedas.push({salida,rueda});
     for(const d of [1,-1]){
       const b=document.createElement('button');
       b.dataset.tecla=k;b.dataset.paso=d;
       b.setAttribute('aria-label',(i===2?'Cambiar ':d===1?'Subir ':'Bajar ')+t+' de '+nombre.toLowerCase());
       b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15L12 8L19 15"/></svg>';
       if(d<0)rueda.append(salida);
       rueda.append(b);
       b.onpointerdown=e=>{
         if(e.button!==0||pulsado||!enCurso)return;
         e.preventDefault();b.setPointerCapture(e.pointerId);pulsado=b;
         b.classList.add('activo');ajustar(k,d);
         if(i!==2&&enCurso){
           const repetir=()=>{
             if(pulsado!==b||!enCurso)return;
             ajustar(k,d);if(enCurso)repite=setTimeout(repetir,100)
           };
           repite=setTimeout(repetir,350)
         }
       };
       b.onlostpointercapture=b.onpointerup=b.onpointercancel=parar;
       b.onclick=e=>{if(!e.detail&&!pulsado)ajustar(k,d)};
       b.oncontextmenu=e=>e.preventDefault()
     }
   }
 }
 $('#salir').onclick=()=>salir();
 $('#reiniciar').onclick=()=>empezar(modo);
 $('#nariz').onclick=()=>{
   if(escena!=='saludo')return;
   perfil?.tap();maullido.currentTime=0;maullido.play().catch(()=>{});emitir('luz')
 };
 $('#repetir').onclick=()=>emitir('luz');
 $('#probar').onclick=()=>empezar('local');
 window.addEventListener('blur',parar);
 window.addEventListener('pagehide',parar);
 document.addEventListener('visibilitychange',()=>{parar();if(!document.hidden)mantener()});
 boton.onclick=async()=>{
   if(!contexto)return;
   boton.disabled=true;$('#probar').disabled=true;aviso.textContent='Elige la tele del salón.';
   try{
     await contexto.requestSession();
     sesion=contexto.getCurrentSession();
     if(!sesion)throw Error();
     aviso.textContent='';empezar('cast')
   }catch{salir('Puedes volver a elegir el Chromecast.',false)}
   finally{$('#probar').disabled=false}
 };
 window.__onGCastApiAvailable=ok=>{
   if(!ok||contexto)return;
   try{
     const fw=cast.framework;
     contexto=fw.CastContext.getInstance();
     contexto.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
       if(e.sessionState==='SESSION_ENDED'&&sesion)salir('Emisión terminada.',false)
     });
     contexto.setOptions({receiverApplicationId:chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:false});
     boton.hidden=false;$('#probar').className='sec'
   }catch{contexto=null}
 };
 const sdk=document.createElement('script');
 sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 document.head.append(sdk)
})();
