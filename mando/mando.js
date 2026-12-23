'use strict';
// Emisor auxiliar para las pistas y la dificultad del libro.
// No carga contenidos en el Chromecast ni finaliza la sesión compartida.
(()=>{
 const canal='urn:x-cast:es.platon.directo';
 const id=nombre=>document.getElementById(nombre);
 const conectar=id('conectar'),salir=id('salir'),enviar=id('enviar');
 const reconectar=id('reconectar'),claveSesion='platon-mando-sesion-v1';
 // El mando recuerda solo la sesión de Cast. Cada enlace exige un nuevo
 // intercambio con la partida antes de permitir órdenes.
 let guardada='',buscando=false,selector=false,plazo;
 try{guardada=localStorage.getItem(claveSesion)||''}catch{}
 function recordar(valor){
   guardada=valor;
   try{if(valor)localStorage.setItem(claveSesion,valor);else localStorage.removeItem(claveSesion)}catch{}
 }
 const recoger=id('recoger'),niveles=[id('facil'),id('dificil')];
 function nivel(m){
   const elegido=niveles.find(b=>b.id===m?.dificultad);
   for(const b of niveles){
     b.disabled=!elegido||m.biblioteca!=='disponible'||b===elegido;
     b.setAttribute('aria-pressed',String(b===elegido))
   }
   texto('avisoLibro',!m?'Esperando la partida…':
     !elegido?'Vuelve a conectar el juego y la tele para actualizar el mando.':
     m.biblioteca==='iniciado'?'El caso ya ha empezado. La dificultad queda fija.':
     m.biblioteca==='pausa'?'Espera a que Ana vuelva a jugar.':
     'Nivel '+elegido.textContent.toLowerCase()+' confirmado. Puedes cambiarlo hasta que Ana pulse «Ya he abierto el regalo».')
 }
 const notas={
   pausa:'Espera a que Ana vuelva a jugar.',
   pendiente:'La nota todavía no ha caído.',
   disponible:'Pulsa cuando Ana recoja la nota en el balcón de casa.',
   recogida:'Al volver al balcón, Platón dirá «Ya no hay palomas…».'
 };
 const avisos={
   inicio:['En espera','Espera a que empiece la exploración.'],
   pendiente:['Pendiente','El aviso tarda 5 s y espera a que Ana vuelva a explorar. Deja el mando abierto. A partir del minuto 15, Baltasar solo lo enviará por su cuenta si lleva un minuto sin recibir respuesta.'],
   programado:['Programado','Ya puedes guardar el móvil. El juego se encarga de entregar el mensaje.'],
   espera:['En espera','El mensaje llegará cuando Ana vuelva a explorar la casa.'],
   entregado:['Entregado','Ana ya tiene el sobre. Puede abrirlo cuando quiera.'],
   visto:['Visto en la tele','El sobre sigue disponible hasta que encuentre el disco.'],
   disco:['Cerrado','Ana ya encontró el disco. La pista ya no hace falta.'],
   fin:['Cerrado','La partida ha terminado.']
 };
 let ctx,sesion,turno=0,confirmado=0,ultimo=0,partida='',enviando='';
 // Evitar que el teléfono deje de responder por el apagado automático.
 // La espera del mando puede durar toda la partida, incluso sin sesión de Cast.
 let pantalla=null,solicitando=false,paginaActiva=true,reintento;
 const visible=()=>paginaActiva&&!document.hidden;
 function reintentar(ms){
   clearTimeout(reintento);
   if(visible())reintento=setTimeout(mantenerPantalla,ms)
 }
 async function mantenerPantalla(){
   if(!navigator.wakeLock)return;
   clearTimeout(reintento);
   if(!visible()){
     const anterior=pantalla; pantalla=null;
     if(anterior)try{await anterior.release()}catch{}
     return
   }
   if(solicitando||pantalla&&!pantalla.released)return;
   solicitando=true;
   try{
     const permiso=await navigator.wakeLock.request('screen');
     if(!visible()){await permiso.release();return}
     pantalla=permiso;
     permiso.addEventListener('release',()=>{
       if(pantalla!==permiso)return;
       pantalla=null;
       reintentar(1500)
     },{once:true})
   }catch{reintentar(15000)}
   finally{solicitando=false}
 }
 document.addEventListener('visibilitychange',mantenerPantalla);
 window.addEventListener('pagehide',()=>{paginaActiva=false;mantenerPantalla()});
 window.addEventListener('pageshow',()=>{paginaActiva=true;mantenerPantalla()});
 window.addEventListener('pointerdown',mantenerPantalla,{passive:true});
 mantenerPantalla();
 function texto(nombre,valor){
   if(id(nombre).textContent!==valor)id(nombre).textContent=valor
 }
 function situacion(titulo,ayuda,lista=false){
   id('conexion').classList.toggle('listo',lista);
   texto('conexion',titulo);texto('ayuda',ayuda)
 }
 function esperar(titulo,ayuda){
   partida='';enviando='';enviar.disabled=recoger.disabled=true;
   nivel();id('enviar').closest('section').classList.remove('cerrado');
   texto('avisoNota','Esperando la partida…');
   texto('recoger','Nota recogida');
   for(const campo of ['estado','tiempo','disco'])texto(campo,'—');
   texto('enviar','Esperando la partida…');
   situacion(titulo,ayuda)
 }
 function finBusqueda(){
   clearTimeout(plazo);buscando=false;reconectar.disabled=false
 }
 function sinRespuesta(titulo='La partida no responde'){
   finBusqueda();
   reconectar.hidden=false;
   esperar(titulo,'Deja el juego abierto en el otro móvil y pulsa «Reconectar mando». Se buscará la misma sesión sin cambiar la emisión.')
 }
 function recibir(ns,m){
   if(!sesion)return;
   try{if(typeof m==='string')m=JSON.parse(m)}catch{return}
   if(m?.correo==='sinJuego'){
     if(!buscando)sinRespuesta('Tele conectada, sin partida');return
   }
   if(m?.correo!=='estado'||!Number.isInteger(m.turno)||m.turno<=confirmado||m.turno>turno||!Object.hasOwn(avisos,m.estado))return;
   ultimo=Date.now();confirmado=m.turno;
   if(m.sincronizado===false){
     esperar('Sincronizando…','Comprobando la comunicación con el móvil de Ana.');
     partida=m.partida;
     return
   }
   finBusqueda();
   reconectar.hidden=true;
   partida=m.partida;
   const [estado,ayuda]=avisos[m.estado];
   situacion(m.ensayo?'Ensayo conectado':'Partida conectada',ayuda,true);
   const segundos=m.segundos;
   texto('tiempo',String(Math.floor(segundos/60)).padStart(2,'0')+':'+String(segundos%60).padStart(2,'0'));
   texto('disco',m.estado==='disco'?'Encontrado':'Sin encontrar');
   texto('estado',estado);
   nivel(m);
   id('enviar').closest('section').classList.toggle('cerrado',m.estado==='disco'||m.estado==='fin');
   const anotada=m.nota==='recogida';
   id('balcon').classList.toggle('hecho',anotada);
   texto('avisoNota',Object.hasOwn(notas,m.nota)?notas[m.nota]:'Vuelve a conectar el juego y la tele para actualizar el mando.');
   texto('recoger',anotada?'✓ Recogida confirmada':'Nota recogida');
   recoger.disabled=m.nota!=='disponible';
   enviar.disabled=m.estado!=='pendiente';
   texto('enviar',({pendiente:'Enviar mensaje de Baltasar',programado:'Envío en '+m.faltan+' s',
      inicio:'Esperando a Ana…',fin:'Partida terminada',disco:'Disco encontrado',espera:'Envío en espera'})[m.estado]||'Mensaje entregado');
   enviando=''
 }
 function consultar(orden='consultar'){
   if(!sesion||!visible())return;
   const actual=sesion;
   const n=++turno;
   function fallo(){
     if(sesion===actual&&confirmado<n&&!buscando)sinRespuesta('Sin confirmación')
   }
   try{actual.sendMessage(canal,{correo:'mando',orden,partida,turno:n}).catch(fallo)}
   catch{fallo()}
 }
 function soltar(){
   try{sesion?.removeMessageListener(canal,recibir)}catch{}
   sesion=null;confirmado=turno
 }
 function unir(s){
   if(!s||s===sesion)return;
   const clave=s.getSessionId();
   if(!selector&&clave!==guardada)return;
   soltar();
   recordar(clave);
   sesion=s;ultimo=Date.now();
   conectar.hidden=true;enviar.hidden=salir.hidden=id('biblioteca').hidden=id('balcon').hidden=false;
   esperar('Tele conectada','Buscando el juego de Platón…');
   try{sesion.addMessageListener(canal,recibir)}catch{sinRespuesta();return}
   consultar()
 }
 function desconectar(){
   soltar();finBusqueda();
   enviar.hidden=salir.hidden=id('biblioteca').hidden=id('balcon').hidden=true;
   reconectar.hidden=!guardada;
   conectar.hidden=conectar.disabled=false;
   texto('conectarTexto',guardada?'Elegir otra sesión':'Conectar a la tele');
   if(guardada)esperar('Mando desconectado','Pulsa «Reconectar mando» para recuperar la partida. Elige otra sesión solo si has iniciado una emisión nueva desde el juego.');
   else esperar('Sin conexión','Cuando el juego ya se vea en la tele, elige el mismo Chromecast.')
 }
 function recuperar(){
   if(!ctx||!guardada||buscando||selector||!visible())return;
   buscando=true;
   reconectar.hidden=false;reconectar.disabled=true;conectar.hidden=true;
   esperar('Reconectando…','Buscando la partida en la misma tele.');
   // Reenlazar también si Chrome conserva el objeto pero perdió su listener.
   // No abrir el selector ni terminar la sesión compartida para recuperarlo.
   soltar();
   plazo=setTimeout(()=>{
     if(sesion)sinRespuesta();else desconectar()
   },6500);
   const actual=ctx.getCurrentSession();
   if(actual?.getSessionId()===guardada)unir(actual);
   function buscarSesion(){
     try{chrome.cast.requestSessionById(guardada)}catch{}
   }
   buscarSesion();
   // Tras una recarga, Cast puede tardar en completar su inicialización.
   setTimeout(()=>{if(buscando&&!sesion)buscarSesion()},1400)
 }
 reconectar.onclick=recuperar;
 function pedir(boton,orden,espera){
   if(!partida||boton.disabled||enviando||!sesion)return;
   // Descartar respuestas pendientes de consultas anteriores al toque.
   confirmado=turno;enviando=orden;enviar.disabled=recoger.disabled=true;
   for(const b of niveles)b.disabled=true;
   texto(niveles.includes(boton)?'avisoLibro':boton.id,espera);
   consultar(orden)
 }
 for(const b of niveles)b.onclick=()=>pedir(b,b.id,'Confirmando la dificultad…');
 enviar.onclick=()=>pedir(enviar,'enviar','Confirmando el envío…');
 recoger.onclick=()=>pedir(recoger,'recoger','Confirmando la recogida…');
 conectar.onclick=async()=>{
   if(!ctx||sesion||buscando||selector)return;
   selector=true;reconectar.disabled=conectar.disabled=true;
   try{await ctx.requestSession();unir(ctx.getCurrentSession())}
   catch{if(!sesion)desconectar()}
   finally{selector=false;reconectar.disabled=conectar.disabled=false}
 };
 salir.onclick=()=>{
   const conectado=!!sesion;
   recordar('');desconectar();
   if(conectado)ctx.endCurrentSession(false)
 };
 function pulso(){
   if(!sesion||!visible())return;
   if(!buscando&&Date.now()-ultimo>6500)sinRespuesta();
   // Reintentar una orden perdida hasta la confirmación o la pérdida del enlace.
   // Las órdenes son idempotentes en el móvil de juego.
   consultar(enviando||'consultar')
 }
 setInterval(pulso,1500);
 function alVolver(){
   if(!visible())return;
   if(!sesion||Date.now()-ultimo>6500)recuperar();
   else pulso()
 }
 document.addEventListener('visibilitychange',alVolver);
 window.addEventListener('pageshow',e=>{if(e.persisted)alVolver()});
 window.__onGCastApiAvailable=ok=>{
   if(ctx)return;
   if(!ok){situacion('Cast no disponible','Abre este enlace en Chrome, con el móvil en la misma wifi que el Chromecast.');return}
   const fw=cast.framework;
   ctx=fw.CastContext.getInstance();
   ctx.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
     if(['SESSION_STARTED','SESSION_RESUMED'].includes(e.sessionState))unir(e.session);
     if(e.sessionState==='SESSION_ENDED'&&sesion&&(!e.session||e.session===sesion))desconectar()
   });
   ctx.setOptions({receiverApplicationId:'B1A2DE0A',autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:false});
   if(!sesion){
     desconectar();
     if(guardada)recuperar()
   }
 };
 const sdk=document.createElement('script');
 sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 sdk.onerror=()=>window.__onGCastApiAvailable(false);
 document.head.append(sdk);
 setTimeout(()=>{if(!ctx)window.__onGCastApiAvailable(false)},12000)
})();
