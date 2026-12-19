'use strict';
// El móvil de juego valida las órdenes del mando y confirma el estado de cada pista.
// El plazo de cinco segundos vive aquí aunque el otro móvil se bloquee.
const CorreoReal=(()=>{
 const habilitado=()=>!test||ensayoCorreo;
 const jugando=()=>!['cover','reyes','carta','room','ending','viaje'].includes(scene)&&!g.completed;
 const disco=()=>T.resuelto(g,'vinyl');
 const buzon=()=>g.correo??={ms:0};
 let partida,clavePartida,preaviso,anterior=performance.now();
 function estado(m){
   if(partida!==g){
     partida=g;
     clavePartida=crypto.getRandomValues(new Uint32Array(3)).join('-')
   }
   const b=buzon();
   // Conservar la elección manual al dormir el mando o recargar el juego.
   if(!b.manual&&!disco()&&!g.completed){
     b.manual=true;
     if(jugando())save()
   }
   if(m.partida===clavePartida&&jugando()){
     if(m.orden==='enviar'&&!disco()&&!b.entrega){
       b.entrega=Date.now()+5000;
       save()
     }
     // El hallazgo real es opcional e independiente del disco y del paso al pasillo.
     if(m.orden==='recoger'&&g.mensajera&&!g.notaRecogida){
       g.notaRecogida=true;
       if(g.page==='balcon')g.page='explore';
       save()
     }
   }
   const faltan=Math.max(0,Math.ceil((b.entrega-Date.now())/1000)||0);
   return {partida:clavePartida,segundos:Math.floor(b.ms/1000),faltan,ensayo:test,
     nota:!m.balcon?undefined:g.notaRecogida?'recogida':!jugando()?'pausa':g.mensajera?'disponible':'pendiente',
     estado:disco()?'disco':g.completed?'fin':!jugando()?'inicio':
       b.visto?'visto':b.recibido?'entregado':faltan?'programado':b.entrega?'espera':'pendiente'}
 }
 const perfil='baltasar-perfil.webp?v=d8a720b6658f',fotograma='baltasar.webp',asunto='Se me olvidaba una cosa…';
 const sobre=`<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
   <rect x="1.5" y="2.5" width="21" height="15" rx="3"/><path d="m2 5 9 6.2q1 .7 2 0L22 5"/></svg>`;
 const retrato=`<span class="retratoReal" aria-hidden="true"><span class="fotoReal" style="--perfil:url(${perfil})">B</span>
   <span class="insigniaReal"><svg viewBox="0 0 24 24" fill="currentColor">
     <path d="m3 7 5.2 3.2L12 4l3.8 6.2L21 7l-2.2 9H5.2Z"/><path d="M6 19h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
   </svg></span></span>`;
 const remitente=`<span class="remiteReal">${retrato}<span>Baltasar<small>Para Ana</small></span></span>`;
 const tele=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
   <path d="M2 8V5q0-1 1-1h18q1 0 1 1v13q0 1-1 1h-7M2 11a9 9 0 0 1 9 9M2 15a5 5 0 0 1 5 5"/>
   <circle cx="2.7" cy="19.3" r="1.3" fill="currentColor" stroke="none"/></svg>`;
 let desplegado=0,imagenes;
 function abrir(){
   if(dialog.open||Tele.consultando||advancing||disco())return;
   const b=buzon();
   b.abierto=true;
   desplegado=0;
   save();pintar();
   modal(remitente,`<div class="cuerpoReal"><h3>${asunto}</h3>
     <p>Te he grabado esto de camino a Oriente. A Platón, ni mu.</p></div>`,
     `<button type="button" id="verMensaje">
       <span class="adjuntoReal" aria-hidden="true"><img src="${fotograma}" alt="">${ico('play')}<small>0:40</small></span>
       <span class="enviarReal">${tele}${b.visto?'Volver a ver en la tele':'Ver mensaje en la tele'}</span>
     </button>`+btn('close','Ahora no','text'));
   $('#verMensaje img').onerror=e=>e.target.hidden=true;
   $('#verMensaje').onclick=()=>{
     if(!Tele.conectada){Tele.panel();return}
     modal(remitente,`<div class="emisionReal">${tele}<p id="lecturaTV" role="status">Abriendo el mensaje…</p></div>`,btn('close','Volver a Platón'));
     const texto=$('#lecturaTV');
     const cerrar=()=>Tele.ocultarPlano();
     dialog.addEventListener('close',cerrar,{once:true});
     Tele.abrirCarta(fase=>{
       if((fase==='fin'||fase==='texto')&&!b.visto){b.visto=true;save();pintar()}
       if(!texto.isConnected)return;
       if(fase==='video')texto.textContent='Mira la tele, Ana';
       if(fase==='texto')texto.textContent='No se ha podido reproducir el vídeo. Puedes leer el mensaje en la tele o volver a abrir el correo.';
       if(fase==='cerrando')texto.textContent='Cerrando el mensaje…';
       if(!fase){
         dialog.removeEventListener('close',cerrar);
         if(dialog.open)dialog.close()
       }
     })
   }
 }
 function pintar(){
   const b=g.correo;
   let aviso=$('#correoReal');
   if(!b?.recibido||disco()||!['explore','vinyl'].includes(scene)){
     aviso?.remove();return
   }
   if(!aviso){
     aviso=document.createElement('button');
     aviso.id='correoReal';
     aviso.type='button';
     aviso.setAttribute('aria-haspopup','dialog');
     aviso.innerHTML=`<span class="cabeceraReal">${sobre}Correo Real<small>ahora</small></span>
       ${retrato}
       <span class="resumenReal"><b>Baltasar</b>${asunto}</span>
       <svg class="flechaReal" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
       <span class="miniSobre" aria-hidden="true">${sobre}</span>`;
     aviso.onclick=abrir;
     play.append(aviso)
   }
   aviso.setAttribute('aria-label',(b.visto?'Volver a ver el vídeo de ':b.abierto?'Vídeo pendiente de ':'Nuevo correo de ')+'Baltasar. '+asunto);
   aviso.classList.toggle('recogido',!desplegado);
   aviso.classList.toggle('leido',!!b.visto)
 }
 function entregar(b){
   b.recibido=true;
   desplegado=9000;
   save();pintar();
   const anuncio=$('#anuncioReal');
   if(anuncio)anuncio.textContent='Nuevo correo de Baltasar. '+asunto;
   quietUntil=performance.now()+1200;
   for(const [nota,t] of [[76,0],[83,.115],[88,.285]]){
     tone(nota,.88,.15,t);tone(nota+12,.35,.025,t+.01)
   }
   if(sound)navigator.vibrate?.([32,45,24])
 }
 function pulso(){
   const ahora=performance.now(),dt=Math.max(0,Math.min(ahora-anterior,1500));
   anterior=ahora;
   if(!jugando()||document.hidden||dialog.open||Tele.consultando||advancing)return;
   const b=buzon();
   if(!document.body.classList.contains('despertando'))b.ms+=dt;
   if(disco())return;
   // El respaldo solo actúa en partidas que nunca han tenido mando.
   if(!b.manual&&!b.entrega&&b.ms>=600000)b.entrega=Date.now();
   if(scene!=='explore'||!Casa.paseando||$('.aparteGato')||$('#live.show'))return;
   // Contar sólo el tiempo visible, y no retirar la tarjeta bajo el dedo.
   if(b.recibido){
     if(desplegado&&!$('#correoReal:active')){
       desplegado=Math.max(0,desplegado-dt);
       if(!desplegado)pintar()
     }
     return
   }
   const faltan=b.entrega?b.entrega-Date.now():b.manual?Infinity:600000-b.ms;
   if(faltan<=2200){
     imagenes??=[perfil,fotograma].map(src=>Object.assign(new Image(),{src}));
     if(preaviso!==b&&Tele.conectada){preaviso=b;Tele.prepararCarta()}
   }
   if(faltan<=0)entregar(b)
 }
 function escena(){
   anterior=performance.now();
   if(!habilitado())return;
   desplegado=0;
   if(scene==='explore'&&!disco()&&!g.correo?.recibido){
     const anuncio=document.createElement('span');
     anuncio.id='anuncioReal';
     anuncio.setAttribute('role','status');
     play.append(anuncio)
   }
   pintar()
 }
 function pausa(){
   anterior=performance.now();
   if(document.hidden&&jugando()&&g.correo)save()
 }
 function iniciar(){
   if(!habilitado())return;
   document.addEventListener('visibilitychange',pausa);
   setInterval(pulso,400)
 }
 return {habilitado,estado,escena,iniciar}
})();
