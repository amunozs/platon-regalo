'use strict';
// Emisor auxiliar para el correo de Baltasar y la nota del balcón.
// No carga contenidos en el Chromecast ni finaliza la sesión compartida.
(()=>{
 const canal='urn:x-cast:es.platon.directo';
 const id=nombre=>document.getElementById(nombre);
 const conectar=id('conectar'),salir=id('salir'),enviar=id('enviar');
 const recoger=id('recoger');
 const notas={
   pausa:'Espera a que Ana vuelva a jugar.',
   pendiente:'La nota todavía no ha caído.',
   disponible:'Pulsa cuando Ana recoja la nota en el balcón de casa.',
   recogida:'Al volver al balcón, Platón dirá «Ya no hay palomas…».'
 };
 const avisos={
   inicio:['En espera','Espera a que empiece la exploración.'],
   pendiente:['Pendiente','El aviso llegará cinco segundos después de enviarlo. Si Ana está en una prueba, esperará a que vuelva a explorar.'],
   programado:['Programado','Ya puedes guardar el móvil. El juego se encarga de entregar el mensaje.'],
   espera:['En espera','El mensaje llegará cuando Ana vuelva a explorar la casa.'],
   entregado:['Entregado','Ana ya tiene el sobre. Puede abrirlo cuando quiera.'],
   visto:['Visto en la tele','El sobre sigue disponible hasta que encuentre el disco.'],
   disco:['Cerrado','Ana ya encontró el disco. La pista ya no hace falta.'],
   fin:['Cerrado','La partida ha terminado.']
 };
 let ctx,sesion,turno=0,confirmado=0,ultimo=0,partida='',enviando=false;
 function texto(nombre,valor){
   if(id(nombre).textContent!==valor)id(nombre).textContent=valor
 }
 function situacion(titulo,ayuda,lista=false){
   id('conexion').classList.toggle('listo',lista);
   texto('conexion',titulo);texto('ayuda',ayuda)
 }
 function esperar(titulo,ayuda){
   partida='';enviar.disabled=recoger.disabled=true;
   texto('avisoNota','Esperando la partida…');
   texto('recoger','Nota recogida');
   for(const campo of ['estado','tiempo','disco'])texto(campo,'—');
   texto('enviar','Esperando la partida…');
   situacion(titulo,ayuda)
 }
 function recibir(ns,m){
   if(!sesion)return;
   try{if(typeof m==='string')m=JSON.parse(m)}catch{return}
   if(m?.correo==='sinJuego'){
     esperar('Tele conectada','Abre la partida en el otro móvil y conéctalo a esta tele.');return
   }
   if(m?.correo!=='estado'||!Number.isInteger(m.turno)||m.turno<=confirmado||m.turno>turno||!Object.hasOwn(avisos,m.estado))return;
   ultimo=Date.now();confirmado=m.turno;partida=m.partida;
   const [estado,ayuda]=avisos[m.estado];
   situacion(m.ensayo?'Ensayo conectado':'Partida conectada',ayuda,true);
   const segundos=m.segundos;
   texto('tiempo',String(Math.floor(segundos/60)).padStart(2,'0')+':'+String(segundos%60).padStart(2,'0'));
   texto('disco',m.estado==='disco'?'Encontrado':'Sin encontrar');
   texto('estado',estado);
   const anotada=m.nota==='recogida';
   id('balcon').classList.toggle('hecho',anotada);
   texto('avisoNota',Object.hasOwn(notas,m.nota)?notas[m.nota]:'Vuelve a conectar el juego y la tele para actualizar el mando.');
   texto('recoger',anotada?'✓ Recogida confirmada':'Nota recogida');
   recoger.disabled=m.nota!=='disponible';
   enviar.disabled=m.estado!=='pendiente';
   texto('enviar',({pendiente:'Enviar mensaje de Baltasar',programado:'Envío en '+m.faltan+' s',
      inicio:'Esperando a Ana…',fin:'Partida terminada',disco:'Disco encontrado',espera:'Envío en espera'})[m.estado]||'Mensaje entregado');
   enviando=false
 }
 function consultar(orden='consultar'){
   if(!sesion||document.hidden)return;
   const actual=sesion;
   const n=++turno;
   sesion.sendMessage(canal,{correo:'mando',orden,partida,turno:n}).catch(()=>{
     if(sesion===actual&&confirmado<n)esperar('Sin confirmación','Comprueba que ambos móviles están conectados a la misma tele.')
   })
 }
 function unir(s){
   if(!s||s===sesion)return;
   sesion?.removeMessageListener(canal,recibir);
   sesion=s;ultimo=Date.now();confirmado=turno;
   conectar.hidden=true;enviar.hidden=salir.hidden=id('balcon').hidden=false;
   esperar('Tele conectada','Buscando el juego de Platón…');
   sesion.addMessageListener(canal,recibir);
   consultar()
 }
 function desconectar(){
   sesion?.removeMessageListener(canal,recibir);
   sesion=null;enviando=false;enviar.hidden=salir.hidden=id('balcon').hidden=true;
   conectar.hidden=conectar.disabled=false;
   esperar('Sin conexión','Cuando el juego ya se vea en la tele, elige el mismo Chromecast.')
 }
 function pedir(boton,orden,espera){
   if(!partida||boton.disabled||enviando||!sesion)return;
   // Descartar respuestas pendientes de consultas anteriores al toque.
   confirmado=turno;enviando=enviar.disabled=recoger.disabled=true;
   texto(boton.id,espera);
   consultar(orden)
 }
 enviar.onclick=()=>pedir(enviar,'enviar','Confirmando el envío…');
 recoger.onclick=()=>pedir(recoger,'recoger','Confirmando la recogida…');
 conectar.onclick=async()=>{
   if(!ctx||sesion)return;
   conectar.disabled=true;
   try{await ctx.requestSession();unir(ctx.getCurrentSession())}
   catch{if(!sesion)desconectar()}
   finally{conectar.disabled=false}
 };
 salir.onclick=()=>{if(sesion)ctx.endCurrentSession(false);desconectar()};
 function pulso(){
   if(!sesion||document.hidden)return;
   if(Date.now()-ultimo>6500)esperar('La partida no responde','Comprueba la conexión del otro móvil. Si la tele sigue sin responder, vuelve a conectar el juego y después el mando.');
   consultar()
 }
 setInterval(pulso,1500);
 document.addEventListener('visibilitychange',pulso);
 window.addEventListener('pageshow',pulso);
 window.__onGCastApiAvailable=ok=>{
   if(ctx)return;
   if(!ok){situacion('Cast no disponible','Abre este enlace en Chrome, con el móvil en la misma wifi que el Chromecast.');return}
   const fw=cast.framework;
   ctx=fw.CastContext.getInstance();
   ctx.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
     if(['SESSION_STARTED','SESSION_RESUMED'].includes(e.sessionState))unir(e.session);
     if(e.sessionState==='SESSION_ENDED')desconectar()
   });
   ctx.setOptions({receiverApplicationId:'B1A2DE0A',autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:false});
   if(!sesion)desconectar()
 };
 const sdk=document.createElement('script');
 sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 sdk.onerror=()=>window.__onGCastApiAvailable(false);
 document.head.append(sdk);
 setTimeout(()=>{if(!ctx)window.__onGCastApiAvailable(false)},12000)
})();
