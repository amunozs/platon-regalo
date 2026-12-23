'use strict';
// Una sola sesión para toda la partida. Los cambios de escena no sustituyen al emisor.
const Tele=(()=>{
 let ctx,sesion,cargando=false,fallo=false,objetivo='wait',fase='',cara,transicion,detenerCharla;
 let espera=0,seq=0,ultima=0,ultimoEnvio=0,respuesta=0,segundos=0,ms=0,aviso='',inicio=0;
 const pendientes=new Map();
 let tamano=null,ajuste,revision=0,receptorAntiguo=false;
 // El mapa y el correo cubren la escena sin cambiar el objetivo de Cast.
 // Si se pierde el último mensaje, la tele retira el plano por sí sola.
 let consulta=null;
 function terminarPlano(error=''){
   if(!consulta)return;
   const anterior=consulta;
   consulta=null;
   clearInterval(anterior.latido);
   clearTimeout(anterior.limite);
   anterior.mostrar('');
   if(error)toast(error)
 }
 function ocultarPlano(){
   if(!consulta||consulta.cerrando)return;
   consulta.cerrando=true;
   consulta.mostrar('cerrando');
   clearInterval(consulta.latido);
   clearTimeout(consulta.limite);
   if(sesion){
     const cerrar=()=>enviar(consulta.accion+'Off');
     cerrar();
     consulta.latido=setInterval(cerrar,600)
   }
   // Sin confirmación, esperar a que caduque el plano del receptor.
   consulta.limite=setTimeout(()=>terminarPlano(sesion?'Comprueba la conexión de la tele.':''),3500)
 }
 function abrirConsulta(accion,datos,mostrar){
   if(!sesion){panel();return}
   if(consulta||fase)return;
   consulta={accion,mostrar,cerrando:false};
   mostrar('abriendo');
   // Solo el mapa necesita la posición y los estados de las pruebas.
   const mandar=()=>enviar(accion,datos);
   mandar();
   consulta.latido=setInterval(mandar,1100);
   vigilarPlano()
 }
 function abrirPlano(mapa,mostrar){
   if(Oriente.activo||!sesion){Oriente.mapa(mapa);return}
   abrirConsulta('map',{mapa},mostrar)
 }
 function prepararCarta(){if(sesion&&!fase)enviar('prepareLetter')}
 function abrirCarta(mostrar){
   // La misma apertura viaja en todos los pulsos, incluso tras volver al móvil.
   abrirConsulta('letter',{apertura:crypto.getRandomValues(new Uint32Array(2)).join('-')},mostrar)
 }
 function vigilarPlano(){
   clearTimeout(consulta.limite);
   consulta.limite=setTimeout(()=>{
     if(consulta.accion==='letter'&&document.hidden){vigilarPlano();return}
     ocultarPlano()
   },3900)
 }
 function conCielo(){
   return (!Libre.activo||scene==='premio')&&!!g.mensajera&&!g.parrilla&&!T.victoria(g)
 }
 // El globo se mueve por completo en el teléfono. La tele espera en la
 // caravana sin mostrar ni el vídeo ni la respuesta antes del acierto.
 let vuelo=null;
 function prepararVuelo(){
   if(sesion&&scene==='globo'&&T.atlasCompleto(g))enviar('prepareFlight')
 }
 function sonidoVuelo(){
   if(master)master.gain.value=sound&&!vuelo ? .5 : 0;
   if(vuelo?.confirmado)enviar('flightTime',{vuelo:vuelo.id,silencio:!sound})
 }
 function soltarVuelo(){
   if(!vuelo)return;
   cancelAnimationFrame(vuelo.arranque);
   clearTimeout(vuelo.pulso);
   vuelo=null;sonidoVuelo()
 }
 function seguirEnMovil(){
   soltarVuelo();objetivo='wait';
   if(sesion)enviar('wait')
 }
 function relojVuelo(completo){
   if(!sesion||Oriente.activo||fase||scene!=='viaje')return null;
   // Un identificador por pase permite reenviar la primera orden sin que
   // una respuesta perdida vuelva a arrancar el vídeo.
   const v=vuelo={id:crypto.getRandomValues(new Uint32Array(2)).join('-')};
   objetivo='flight';sonidoVuelo();
   const duracion=Desenlace.duracion-(completo?0:Desenlace.puente);
   let t=0,anterior=0,muestra=0,instante=0,corriendo=false,fin=false;
   let ultimoDibujo=0,menorViaje=Infinity,desfase=0;
   let intentos=0,limite=0;
   function renovar(){intentos=0;limite=performance.now()+3200}
   function consultar(){
     if(vuelo!==v||fin)return;
     // Un fotograma lento o una suspensión no son una desconexión. Exigir
     // también varios envíos sin avance antes de pasar al sonido del móvil.
     if(!limite||document.hidden)renovar();
     if(intentos>=4&&performance.now()>limite){seguirEnMovil();return}
     intentos++;
     enviar(v.confirmado?'flightTime':'flight',{vuelo:v.id,completo,silencio:!sound});
     const intervalo=!corriendo||t<.6||duracion-t<1?100:650;
     v.pulso=setTimeout(consultar,v.confirmado?intervalo:450)
   }
   v.recibir=(dato,ahora,idaVuelta)=>{
     if(fin)return;
     if(!dato||dato.id!==v.id||dato.estado==='error'){
       seguirEnMovil();return
     }
     if(dato.estado==='fin'){
       fin=true;clearTimeout(v.pulso);return
     }
     if(!v.confirmado){
       v.confirmado=true;renovar();clearTimeout(v.pulso);
       v.pulso=setTimeout(consultar,40)
     }
     if(!Number.isFinite(dato.segundos)||!Number.isFinite(dato.marca)){seguirEnMovil();return}
     corriendo=dato.estado==='reproduciendo';
     // Solo el avance real del vídeo renueva el plazo. Un Chromecast que
     // contesta pero no reproduce tampoco debe bloquear el desenlace.
     if(dato.segundos>muestra)renovar();
     muestra=dato.segundos;
     // Calibrar ambos relojes con la respuesta de menor latencia. Aunque el
     // teléfono esté ocupado dibujando, la muestra conserva su hora real.
     if(idaVuelta<menorViaje){
       menorViaje=idaVuelta;
       desfase=ahora-idaVuelta/2-dato.marca
     }
     instante=dato.marca+desfase
   };
   // Dar tiempo a dibujar el mapa y compilar los materiales del primer plano.
   v.arranque=requestAnimationFrame(consultar);
   return reloj=>{
     const local=Math.max(0,reloj-anterior);
     anterior=reloj;
     if(vuelo!==v){t+=local;return t}
     if(fin)return duracion+.01;
     const ahora=performance.now(),paso=(ahora-ultimoDibujo)/1000;
     ultimoDibujo=ahora;
     if(!corriendo)return t;
     const estimacion=muestra+Math.max(0,ahora-instante)/1000;
     const error=estimacion-t-paso;
     // Nunca retroceder sobre la textura liberada del mapa. La corrección
     // suave es local, sin saltos ni cambios de velocidad en el Chromecast.
     if(!t||Math.abs(error)>.28)t=Math.max(t,estimacion);
     else t+=paso+Math.max(-paso*.09,Math.min(paso*.09,error*.16));
     t=Math.min(t,duracion-.01);
     return t
   }
 }
 function sincronizar(){
   if(scene!=='viaje')soltarVuelo();
   if(Oriente.activo||scene==='viaje')return;
   if(fase||scene==='reyes'||(scene==='cover'&&objetivo!=='postcard'))return;
   if(test&&!ensayoCielo&&!ensayoMapa&&!ensayoCorreo&&!ensayoCarro&&!ensayoPostal)return;
   const orden=scene==='ending'?'postcard':conCielo()?'sky':'wait';
   if(objetivo!==orden){
     const saliaDelCielo=objetivo==='sky';
     objetivo=orden;
     clearTimeout(ajuste);
     if(sesion)enviar(orden==='wait'&&saliaDelCielo?'star':orden);
     actualizar()
   }
   prepararVuelo()
 }
 // La partida y la preferencia de Cast tienen ciclos de vida independientes.
 const entrada=new URLSearchParams(location.search);
 const claveTV='platon-cast-B1A2DE0A'+(entrada.has('ensayo')&&['baltasar','gaspar','compra'].includes(entrada.get('escena'))?'-gaspar':'');
 let anterior='',buscando=false,solicitada=false,plazo;
 try{anterior=localStorage.getItem(claveTV)||''}catch{}
 function recordar(id){
   anterior=id;
   try{if(id)localStorage.setItem(claveTV,id);else localStorage.removeItem(claveTV)}catch{}
 }
 function desconectar(){
   solicitada=buscando=false;clearTimeout(plazo);recordar('');
   if(sesion)ctx.endCurrentSession(true)
 }
 function dejarTele(){
   solicitada=buscando=false;
   clearTimeout(plazo);clearTimeout(ajuste);
   recordar('');
   const previa=sesion;
   if(previa){
     perder();
     try{ctx.endCurrentSession(true)}catch{}
   }
 }
 function recuperar(){
   if(Oriente.activo)return;
   if(!anterior||sesion||buscando)return;
   buscando=true;
   cargar();
   plazo=setTimeout(()=>{
     buscando=false;
     if(!sesion&&anterior){
       actualizar();
       if(!fase&&!['cover','viaje','ending'].includes(scene))toast('Para recuperar la tele, abre Menú → Tele del salón.')
     }
   },6500)
 }
 function portada(){
   if(Oriente.activo)return;
   const b=$('#volverTV');
   if(!b)return;
   b.onclick=()=>sesion||!ctx?panel():conectar(conCielo()?'sky':'wait');
   b.hidden=!anterior&&!sesion;
   b.textContent=sesion&&respuesta&&!caducada()?'Tele conectada':buscando||sesion?'Conectando…':'Reconectar tele'
 }
 function cargar(){
   if(ctx||cargando)return;
   cargando=true;
   window.__onGCastApiAvailable=ok=>{
     if(ctx)return;
     cargando=false;
     if(!ok){fallo=true;actualizar();return}
     const fw=cast.framework;
     ctx=fw.CastContext.getInstance();
     ctx.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,e=>{
       if(['SESSION_STARTED','SESSION_RESUMED'].includes(e.sessionState))unir(e.session);
       if(e.sessionState==='SESSION_ENDED')perder()
     });
     ctx.setOptions({receiverApplicationId:'B1A2DE0A',autoJoinPolicy:anterior?chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED:chrome.cast.AutoJoinPolicy.PAGE_SCOPED,resumeSavedSession:!!anterior});
     // El QR puede abrir otra pestaña. Buscar la sesión conocida sin abrir el selector.
     const id=anterior;
     if(id)setTimeout(()=>{
       if(!sesion&&!solicitada&&anterior===id)chrome.cast.requestSessionById(id)
     },1200);
     actualizar()
   };
   const sdk=document.createElement('script');
   sdk.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
   sdk.onerror=()=>window.__onGCastApiAvailable(false);
   document.head.append(sdk);
   setTimeout(()=>{if(!ctx)window.__onGCastApiAvailable(false)},12000)
 }
 function enviar(action,datos={}){
   if(!sesion)return;
   const n=++seq;
   ultimoEnvio=performance.now();
   pendientes.set(n,{action,t:ultimoEnvio,revision,objetivo,vuelo:datos.vuelo});
   if(pendientes.size>12)pendientes.delete(pendientes.keys().next().value);
   sesion.sendMessage(channel,{seq:n,action,buzon:CorreoReal.habilitado(),...datos}).catch(()=>{
     if(pendientes.has(n)){aviso='No ha llegado la orden. Comprueba la conexión.';actualizar()}
   })
 }
 function unir(s){
   if(Oriente.activo||!s||s===sesion)return;
   const id=s.getSessionId();
   if(!solicitada&&(!anterior||id!==anterior))return;
   const restaurada=!solicitada;
   clearTimeout(plazo);buscando=solicitada=false;
   recordar(id);
   tamano=null;receptorAntiguo=false;
   sesion=s;inicio=performance.now();respuesta=0;aviso='';segundos=0;
   sesion.addMessageListener(channel,recibir);
   if(restaurada&&fase==='sobre')fase='recuperando';
   enviar(restaurada?'ping':objetivo);prepararVuelo();actualizar()
 }
 async function conectar(orden){
   objetivo=orden;aviso='';
   if(orden==='film'){
     // Descartar respuestas de espera que pudieran llegar después del toque.
     pendientes.clear();fase='envio';inicio=performance.now();respuesta=0
   }
   if(sesion){enviar(orden);actualizar();return}
   if(!ctx)return;
   // El selector necesita el gesto original. La animación ocurre en paralelo.
   solicitada=true;actualizar();
   try{await ctx.requestSession();unir(ctx.getCurrentSession())}
   catch{
     solicitada=false;
     if(!sesion){
       if(fase==='envio')fase='sobre';
       aviso='Puedes volver a elegir la tele.';actualizar()
     }
   }
 }
 function perder(){
   if(!sesion)return;
   sesion.removeMessageListener(channel,recibir);
   clearTimeout(ajuste);tamano=null;sesion=null;pendientes.clear();respuesta=0;
   if(vuelo)seguirEnMovil();
   ocultarPlano();
   if(['envio','video','recuperando'].includes(fase))fase='sobre';
   aviso='Se ha desconectado la tele.';
   if(!Oriente.activo&&!fase&&!dialog.open&&!['viaje','ending'].includes(scene))toast('Tele desconectada. Puedes conectarla desde el menú.');
   actualizar()
 }
 function recibir(ns,raw){
   let m;
   try{m=typeof raw==='string'?JSON.parse(raw):raw}catch{return}
   // El mando nunca participa en la secuencia de respuestas de las escenas.
   if(m?.correo==='pregunta'&&sesion&&CorreoReal.habilitado()){
     sesion.sendMessage(channel,{correo:'estado',turno:m.turno,...CorreoReal.estado(m)}).catch(()=>{});
     return
   }
   const p=pendientes.get(m?.seq);
   if(!p||!sesion||m.seq<=ultima)return;
   pendientes.delete(m.seq);ultima=m.seq;
   respuesta=performance.now();ms=Math.round(respuesta-p.t);segundos=m.uptime;espera=m.scene==='sky'?null:m.waitSeconds;
   if(p.vuelo){
     if(p.vuelo===vuelo?.id)vuelo.recibir(m.vuelo,respuesta,ms);
     return
   }
   if(p.action==='prepareFlight'&&scene==='globo'&&objetivo==='wait'&&m.scene!=='wait'){
     enviar('wait');return
   }
   if(p.action==='palace'&&m.scene!=='wait'&&objetivo==='wait'&&scene==='compra')enviar('wait');
   if(p.action==='ping'&&aviso.startsWith('No ha llegado'))aviso='';
   if(['map','mapOff','letter','letterOff'].includes(p.action)){
     if(!consulta||!p.action.startsWith(consulta.accion))return;
     const mapa=consulta.accion==='map',visible=mapa?m.mapActive:m.letterActive;
     if(consulta.cerrando){
       if(p.action===consulta.accion+'Off'&&!visible)terminarPlano()
     }else if(p.action===consulta.accion){
       if(!mapa&&m.letterState==='fin'){
         consulta.mostrar('fin');terminarPlano()
       }else if(!visible||(!mapa&&!m.letterState)){
         terminarPlano('Desconecta y vuelve a elegir la tele para cargar '+(mapa?'el mapa.':'el mensaje.'))
       }else{
         vigilarPlano();
         const estado=mapa?'visible':m.letterState;
         if(estado!==consulta.estado){consulta.estado=estado;consulta.mostrar(estado)}
       }
     }
     return
   }
   if(m.issue){aviso=m.issue;actualizar();return}
   if(m.uptime===undefined){aviso='Desconecta y vuelve a elegir la tele para cargar la actualización.';actualizar();return}
   if(p.action==='sky'&&m.scene!=='sky'&&objetivo==='sky'){
     receptorAntiguo=true;
     aviso='Desconecta y vuelve a elegir la tele para cargar las constelaciones.';
   }
   if(m.scene==='sky'&&Number.isFinite(m.skySize)&&p.revision===revision){
     receptorAntiguo=false;tamano=m.skySize;
     const barra=$('#tamanoTV');
     if(barra&&document.activeElement!==barra)barra.value=tamano;
     medida();
   }
   if(fase==='recuperando'){
     if(m.scene==='cat'||m.scene==='film')fase='video';
     else fase='sobre';
   }
   if(p.action==='star'&&m.scene==='wait'&&aviso==='Esperando a la tele…')aviso='Estrella enviada · '+ms+' ms';
   if(fase==='envio'&&m.scene==='film'){fase='video';aviso=''}
   if(fase==='envio'&&p.action==='ping'&&m.scene!=='film'&&!aviso){
     aviso='El vídeo no ha arrancado. Desconecta y vuelve a elegir la tele.'
   }
   if(fase==='video'&&m.scene==='cat'){fase='nariz';aviso='';mostrarCara()}
   // Si se perdió el aviso, repetirlo sin volver a activar el gesto de la nariz.
   if(fase==='charla'&&p.action==='ping'&&m.scene==='cat'&&m.phone===false)enviar('phone');
   // Tras una reconexión se restaura el progreso sin reiniciar una animación en curso.
   if(!fase&&p.action==='ping'&&p.objetivo===objetivo&&!document.hidden&&scene!=='cover'&&
       (objetivo==='wait'||objetivo==='sky'||objetivo==='postcard')&&m.scene!==objetivo&&!receptorAntiguo)enviar(objetivo);
   actualizar()
 }
 function caducada(){return sesion&&performance.now()-(respuesta||inicio)>(fase?10000:26000)}
 function actualizar(){
   if(Oriente.activo)return;
   portada();
   if($('#mapaTV')&&!consulta)$('#mapaTV').setAttribute('aria-label',sesion?'Ver el mapa en la tele':'Mapa de la casa');
   const estado=$('#estadoTV'),boton=$('#conectarTV'),salir=$('#salirTV');
   if(!estado||(!fase&&!dialog.open))return;
   const problema=caducada()?'La tele no responde. Desconecta y vuelve a elegirla.':aviso;
   if(fase){
     const enviando=fase==='envio'||fase==='video';
     const esperando=enviando&&(solicitada||!!sesion)&&!problema&&performance.now()-inicio<100000;
     boton.classList.toggle('abriendoTV',esperando);
     boton.classList.toggle('enviadoTV',esperando&&!!sesion);
     const mensaje=esperando?(sesion?'Mira la tele, Ana':'Abriendo el sobre…'):'Abre el sobre para ver el mensaje de los Reyes';
     if(estado.textContent!==mensaje)estado.textContent=mensaje;
     boton.disabled=esperando;
     salir.hidden=!sesion||!problema;
     const volver=$('#omitirTV');
     if(volver)volver.hidden=!problema&&(!enviando||esperando);
     $('#errorTV').textContent=problema;
     return
   }
   boton.disabled=!ctx||!!sesion;
   boton.hidden=!!sesion;
   boton.textContent=ctx?'Conectar a la tele':fallo?'Cast no disponible':'Buscando la tele…';
   salir.hidden=!sesion;
   const tiempo=t=>Math.floor(t/60)+' min '+t%60+' s';
   estado.textContent=!sesion?(fallo?'Cast no está disponible en este navegador.':aviso||(ensayoCielo?'Prueba el cielo y el volante sin cambiar tu partida.':'Puedes conectar la tele sin reiniciar la partida.')):
     caducada()?'Sin respuesta':!respuesta?'Esperando respuesta…':segundos===undefined?'Actualiza la conexión':
     objetivo==='sky'&&tamano!==null?'Constelaciones en la tele':
     'Tele conectada · '+tiempo(segundos)+' · '+ms+' ms'+(espera!=null?' · En espera '+tiempo(espera):'');
   estado.hidden=ensayoCielo&&estado.textContent==='Constelaciones en la tele';
   $('#avisoTV').textContent=sesion?problema:'';
   const mapa=objetivo==='sky';
   $('#estrellaTV').hidden=!sesion||receptorAntiguo;
   $('#estrellaTV').textContent=mapa?'Repetir constelaciones':'Lanzar una estrella';
   $('#escalaTV').hidden=!sesion||!mapa||tamano===null||receptorAntiguo;
 }
 function pulso(forzar=false){
   if(!sesion)return;
   if(forzar||performance.now()-ultimoEnvio>=(fase?900:9900))enviar('ping');
   actualizar()
 }
 setInterval(()=>pulso(),1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulso(true)});
 window.addEventListener('pageshow',()=>pulso(true));
 function mostrarCara(){
   const zona=$('#caraTV');
   zona.hidden=false;
   $('#entradaTV').hidden=true;
   try{cara=portrait(zona.querySelector('canvas'),false)}
   catch{zona.querySelector('canvas').outerHTML='<img src="cast/platon.svg" alt="Platón">'}
   $('#narizTV').onclick=()=>{
     if(fase!=='nariz')return;
     fase='salto';init();cara?.tap();enviar('tap');Surco.play('miau',.9);
     pantallaCompleta();
     $('#narizTV').hidden=true;
     transicion=setTimeout(()=>{
       fase='charla';enviar('phone');
       detenerCharla=Platon.charla(zona,cara,()=>{
         objetivo='wait';enviar('wait');
         if(!test)try{localStorage.setItem(claveCarta,'1')}catch{}
         // Una repetición desde la portada nunca cambia el punto de guardado.
         if(hasSave&&g.page!=='intro'&&g.page!=='explore')go(g.page);
         else go('explore',true)
       })
     },motion?1050:380)
   }
 }
 function abrir(){
   // Una sesión disponible no implica que Ana haya abierto el sobre.
   fase='sobre';aviso='';
   const pliego=`<span class="pliegoTV">${crown}<span>Para Ana</span>${ribbon}</span>`;
   play.innerHTML=`<section class="fill reyesTV">
    <div id="entradaTV">
      <img class="horizonteTV" src="cast/reyes.svg" alt="">
      <div class="textoTV">
        <button id="conectarTV" class="sobreTV" aria-label="Abrir el sobre de los Reyes">${Carta.sobreSellado(pliego)}</button>
        <h1 id="estadoTV" aria-live="polite"></h1>
        <p id="errorTV" role="status"></p>
        <button class="text" id="salirTV" hidden>Desconectar</button>
        ${hasSave?'<button class="text" id="omitirTV" hidden>Volver a la portada</button>':''}
      </div>
    </div>
    <div id="caraTV" hidden><div><canvas></canvas><button id="narizTV" aria-label="Tocar la nariz de Platón"></button></div></div>
   </section>`;
   let limpiarVideo;
   if(ensayoNariz){
     fase='nariz';mostrarCara()
   }else if(Oriente.activo){
     $('#estadoTV').textContent='Abre el sobre para ver el mensaje de los Reyes';
     $('#conectarTV').onclick=()=>{
       if(fase!=='sobre')return;
       fase='video';init();Surco.load('miau');
       limpiarVideo=Oriente.bienvenida(()=>{fase='nariz';mostrarCara()});
       pantallaCompleta()
     }
   }else{
     $('#conectarTV').onclick=()=>{
       if(!ctx){
         if(!fallo){toast('Un momento… Vuelve a tocar el sobre en unos segundos.');return}
         aviso='No se ha podido conectar con la tele.';actualizar();return
       }
       const sello=$('.sobreTV .lacre').getBoundingClientRect();
       sparks(sello.left+sello.width/2,sello.top+sello.height/2,24);
       init();Surco.load('miau');
       // El selector tiene prioridad. Si el gesto caduca, queda el toque en la nariz.
       conectar('film').then(()=>{
         if(sesion&&(fase==='envio'||fase==='video'))pantallaCompleta()
       })
     };
     $('#salirTV').onclick=desconectar;
     if(hasSave)$('#omitirTV').onclick=()=>{desconectar();go('cover')};
     recuperar();cargar();actualizar()
   }
   return ()=>{limpiarVideo?.();clearTimeout(transicion);detenerCharla?.();detenerCharla=null;cara?.dispose();cara=null;fase='';objetivo='wait'}
 }
 function medida(){
   const etiqueta=$('#medidaTV');
   if(etiqueta)etiqueta.textContent=(Number($('#tamanoTV').value)/10).toFixed(1).replace('.',',')+' %';
 }
 function ajustar(valor){
   const barra=$('#tamanoTV');
   barra.value=valor;medida();
   const size=Number(barra.value);
   clearTimeout(ajuste);
   const id=++revision;
   ajuste=setTimeout(()=>{
     if(sesion&&objetivo==='sky'&&id===revision)enviar('sky',{size})
   },75);
 }
 function panel(){
   if(Oriente.activo){
     if(conCielo())Oriente.cielo();
     return
   }
   const orden=conCielo()?'sky':'wait';
   if(objetivo!==orden){objetivo=orden;if(sesion)enviar(orden)}
   modal(ensayoCielo?'Constelaciones en la tele':'La tele del salón',
     `<p id="estadoTV" role="status"></p><p id="avisoTV"></p>
      <section id="escalaTV" hidden>
       <label for="tamanoTV">Lado del cuadrado <output id="medidaTV"></output></label>
       <div><button class="circle" id="menosTV" aria-label="Reducir cuadrado">−</button>
       <input id="tamanoTV" type="range" min="80" max="450" step="1" value="${tamano??Constelaciones.ladoTVInicial}">
       <button class="circle" id="masTV" aria-label="Ampliar cuadrado">+</button></div>
       <p>Haz coincidir las cuatro esquinas con las de la cartulina.</p>
      </section>`,
     '<button class="primary" id="conectarTV">Conectar a la tele</button><button class="primary" id="estrellaTV" hidden>Lanzar una estrella</button><button class="text" id="salirTV" hidden>Desconectar</button>'+btn('close',ensayoCielo&&$('.gp')?.dataset.fase==='volante'?'Al volante':'Seguir jugando','text'));
   medida();
   $('#menosTV').onclick=()=>ajustar(Number($('#tamanoTV').value)-1);
   $('#masTV').onclick=()=>ajustar(Number($('#tamanoTV').value)+1);
   $('#tamanoTV').oninput=e=>ajustar(e.target.value);
   $('#conectarTV').onclick=()=>conectar(objetivo);
   $('#salirTV').onclick=desconectar;
   $('#estrellaTV').onclick=()=>{
     if(objetivo==='sky'){aviso='';enviar('sky',{replay:true})}
     else{aviso='Esperando a la tele…';enviar('star')}
     actualizar()
   };
   aviso='';cargar();pulso(true);actualizar()
 }
 function alVolver(){
   if(hasSave&&!g.completed)recuperar();
   portada()
 }
 function palacio(seconds,paused){
   if(Oriente.activo||!sesion||objetivo!=='wait')return;
   // Una sesión que se cierra durante el envío no debe interrumpir al móvil.
   try{enviar('palace',{seconds,paused})}catch{/* Se recupera en el siguiente pulso. */}
 }
 return {relojVuelo,sonidoVuelo,palacio,abrir,panel,dejarTele,alVolver,sincronizar,conCielo,abrirPlano,prepararCarta,abrirCarta,ocultarPlano,
   get enMensaje(){return Oriente.enMensaje||consulta?.accion==='letter'},get conectada(){return !!sesion},get consultando(){return !!consulta}}
})();
