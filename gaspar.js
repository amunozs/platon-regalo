'use strict';
// El móvil de juego valida las órdenes del mando y confirma el estado de cada pista.
// El plazo de cinco segundos vive aquí aunque el otro móvil se bloquee.
const Gaspar=(()=>{
 const habilitado=()=>!test||ensayoGaspar;
 const jugando=()=>!['cover','reyes','carta','room','ending','viaje'].includes(scene)&&!g.completed;
 const disco=()=>T.resuelto(g,'vinyl');
 const buzon=()=>g.correo??={ms:0};
 let partida,clavePartida,anterior=performance.now();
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
 function abrir(){
   if(dialog.open||Tele.consultando||advancing||disco())return;
   const b=buzon();
   b.abierto=true;
   save();pintar();
   modal('Mensaje de Gaspar','<p>Se nos olvidaba una cosa…</p>',
     '<button class="primary" id="verGaspar">'+ico('play')+'Ver mensaje en la tele</button>'+btn('close','Ahora no','text'));
   $('#verGaspar').onclick=()=>{
     if(!Tele.conectada){Tele.panel();return}
     modal('Mensaje de Gaspar','<p id="lecturaGaspar" role="status">Abriendo el mensaje…</p>',btn('close','Volver a Platón'));
     const texto=$('#lecturaGaspar');
     const cerrar=()=>Tele.ocultarPlano();
     dialog.addEventListener('close',cerrar,{once:true});
     Tele.abrirCarta(fase=>{
       if(fase==='visible'&&!b.visto){b.visto=true;save()}
       if(!texto.isConnected)return;
       if(fase==='visible')texto.textContent='Mira la tele, Ana';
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
   let aviso=$('#correoGaspar');
   if(!b?.recibido||disco()||!['explore','vinyl'].includes(scene)){
     aviso?.remove();return
   }
   if(!aviso){
     aviso=document.createElement('button');
     aviso.id='correoGaspar';
     aviso.type='button';
     aviso.setAttribute('aria-label','Mensaje de Gaspar. Se nos olvidaba una cosa…');
     aviso.innerHTML=`<svg viewBox="0 0 42 36" aria-hidden="true"><rect x="2" y="6" width="38" height="27" rx="3" fill="#ffdd9e"/>
       <path d="M3 32 19 18h4l16 14" stroke="#b87738" fill="#ffd889"/>
       <path d="M2 8l17 13q2 1.5 4 0L40 8" stroke="#ab6726" fill="#fff0c8"/>
       <circle cx="21" cy="21" r="6.5" fill="#a43727"/><path d="m17 19 2 1 2-2 2 2 2-1-1 4h-6Z" fill="#ffdb92"/></svg>
       <span><b>Gaspar</b>Se nos olvidaba una cosa…</span>`;
     aviso.onclick=abrir;
     play.append(aviso)
   }
   aviso.classList.toggle('recogido',!!b.abierto);
   aviso.classList.toggle('leido',!!b.visto)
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
   if(!b.entrega||b.recibido||b.entrega>Date.now())return;
   if(scene!=='explore'||!Casa.paseando||$('.aparteGato')||$('#live.show'))return;
   b.recibido=true;
   save();pintar();
   tone(81,.52,.16);tone(88,.78,.12,.14);
   if(sound)navigator.vibrate?.([32,45,24])
 }
 function escena(){
   anterior=performance.now();
   if(habilitado())pintar()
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
