'use strict';
// Una sola sesión para toda la partida. Los cambios de escena no sustituyen al emisor.
const Tele=(()=>{
 // Acceso temporal para probar la casa. Desactivar antes de Reyes.
 const pruebaMovil=true;
 let ctx,sesion,cargando=false,fallo=false,objetivo='wait',fase='',cara,transicion,detenerCharla;
 let espera=0,seq=0,ultima=0,ultimoEnvio=0,respuesta=0,segundos=0,ms=0,aviso='',inicio=0;
 const pendientes=new Map();
 // La partida y la preferencia de Cast tienen ciclos de vida independientes.
 const claveTV='platon-cast-B1A2DE0A';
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
 function recuperar(){
   if(!anterior||sesion||buscando)return;
   buscando=true;
   cargar();
   plazo=setTimeout(()=>{
     buscando=false;
     if(!sesion&&anterior){
       actualizar();
       if(!fase&&scene!=='cover')toast('Para recuperar la tele, abre Menú → Tele del salón.')
     }
   },6500)
 }
 function portada(){
   const b=$('#volverTV');
   if(!b)return;
   b.onclick=()=>sesion||!ctx?panel():conectar('wait');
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
 function enviar(action){
   if(!sesion)return;
   const n=++seq;
   ultimoEnvio=performance.now();
   pendientes.set(n,{action,t:ultimoEnvio});
   if(pendientes.size>12)pendientes.delete(pendientes.keys().next().value);
   sesion.sendMessage(channel,{seq:n,action}).catch(()=>{
     if(pendientes.has(n)){aviso='No ha llegado la orden. Comprueba la conexión.';actualizar()}
   })
 }
 function unir(s){
   if(!s||s===sesion)return;
   const id=s.getSessionId();
   if(!solicitada&&(!anterior||id!==anterior))return;
   const restaurada=!solicitada;
   clearTimeout(plazo);buscando=solicitada=false;
   recordar(id);
   sesion=s;inicio=performance.now();respuesta=0;aviso='';segundos=0;
   sesion.addMessageListener(channel,recibir);
   if(restaurada&&fase==='sobre')fase='recuperando';
   enviar(restaurada?'ping':objetivo);actualizar()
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
   sesion=null;pendientes.clear();respuesta=0;
   if(['envio','video','recuperando'].includes(fase))fase='sobre';
   aviso='Se ha desconectado la tele.';
   if(!fase&&scene!=='ending')toast('Tele desconectada. Puedes conectarla desde el menú.');
   actualizar()
 }
 function recibir(ns,raw){
   let m;
   try{m=typeof raw==='string'?JSON.parse(raw):raw}catch{return}
   const p=pendientes.get(m?.seq);
   if(!p||!sesion||m.seq<=ultima)return;
   pendientes.delete(m.seq);ultima=m.seq;
   respuesta=performance.now();ms=Math.round(respuesta-p.t);segundos=m.uptime;espera=m.waitSeconds;
   if(p.action==='ping'&&aviso.startsWith('No ha llegado'))aviso='';
   if(m.issue){aviso=m.issue;actualizar();return}
   if(m.uptime===undefined){aviso='Desconecta y vuelve a elegir la tele para cargar la actualización.';actualizar();return}
   if(fase==='recuperando'){
     if(m.scene==='cat'||m.scene==='film')fase='video';
     else fase='sobre';
   }
   if(p.action==='star'&&m.scene==='wait')aviso='Estrella enviada · '+ms+' ms';
   if(fase==='envio'&&m.scene==='film'){fase='video';aviso=''}
   if(fase==='envio'&&p.action==='ping'&&m.scene!=='film'&&!aviso){
     aviso='El vídeo no ha arrancado. Desconecta y vuelve a elegir la tele.'
   }
   if(fase==='video'&&m.scene==='cat'){fase='nariz';aviso='';mostrarCara()}
   // Si se perdió el aviso, repetirlo sin volver a activar el gesto de la nariz.
   if(fase==='charla'&&p.action==='ping'&&m.scene==='cat'&&m.phone===false)enviar('phone');
   if(!fase&&objetivo==='wait'&&m.scene!=='wait'&&p.action==='ping'&&scene!=='cover')enviar('wait');
   actualizar()
 }
 function caducada(){return sesion&&performance.now()-(respuesta||inicio)>(fase?10000:26000)}
 function actualizar(){
   portada();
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
     $('#omitirTV').hidden=(!hasSave&&!pruebaMovil)||(!problema&&(!enviando||esperando));
     $('#errorTV').textContent=problema;
     return
   }
   boton.disabled=!ctx||!!sesion;
   boton.hidden=!!sesion;
   boton.textContent=ctx?'Conectar a la tele':fallo?'Cast no disponible':'Buscando la tele…';
   salir.hidden=!sesion;
   const tiempo=t=>Math.floor(t/60)+' min '+t%60+' s';
   estado.textContent=!sesion?(fallo?'Cast no está disponible en este navegador.':aviso||'Puedes conectar la tele sin reiniciar la partida.'):
     caducada()?'Sin respuesta':!respuesta?'Esperando respuesta…':segundos===undefined?'Actualiza la conexión':
     'Tele conectada · '+tiempo(segundos)+' · '+ms+' ms'+(espera!=null?' · En espera '+tiempo(espera):'');
   $('#avisoTV').textContent=sesion?problema:'';
   $('#estrellaTV').hidden=!sesion;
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
        <button class="text" id="omitirTV" hidden>${hasSave?'Volver a la portada':'Jugar solo en el móvil'}</button>
      </div>
    </div>
    <div id="caraTV" hidden><div><canvas></canvas><button id="narizTV" aria-label="Tocar la nariz de Platón"></button></div></div>
   </section>`;
   if(ensayoNariz){
     fase='nariz';mostrarCara()
   }else{
     $('#conectarTV').onclick=()=>{
       if(!ctx){
         if(!fallo){toast('Un momento… Vuelve a tocar el sobre en unos segundos.');return}
         if(pruebaMovil&&!hasSave){
           aviso='Cast no está disponible en este navegador.';actualizar();return
         }
         go(hasSave?'cover':'carta');return
       }
       const sello=$('.sobreTV .lacre').getBoundingClientRect();
       sparks(sello.left+sello.width/2,sello.top+sello.height/2,24);
       init();Surco.load('miau');conectar('film')
     };
     $('#salirTV').onclick=desconectar;
     $('#omitirTV').onclick=()=>{
       if(!hasSave&&!pruebaMovil)return;
       desconectar();
       if(hasSave){go('cover');return}
       init();
       destinoCarta='cover';
       go('explore')
     };
     recuperar();cargar();actualizar()
   }
   return ()=>{clearTimeout(transicion);detenerCharla?.();detenerCharla=null;cara?.dispose();cara=null;fase='';objetivo='wait'}
 }
 function panel(){
   modal('La tele del salón','<p id="estadoTV" role="status"></p><p id="avisoTV"></p>',
     '<button class="primary" id="conectarTV">Conectar a la tele</button><button class="primary" id="estrellaTV" hidden>Lanzar una estrella</button><button class="text" id="salirTV" hidden>Desconectar</button>'+btn('close','Seguir jugando','text'));
   $('#conectarTV').onclick=()=>conectar('wait');
   $('#salirTV').onclick=desconectar;
   $('#estrellaTV').onclick=()=>{aviso='Esperando a la tele…';enviar('star');actualizar()};
   aviso='';cargar();pulso(true);actualizar()
 }
 function alVolver(){
   if(hasSave&&!g.completed)recuperar();
   portada()
 }
 return {abrir,panel,alVolver}
})();
