'use strict';
// El mando entra en la sesión existente. Nunca inicia la película, ni envía
// escenas, ni escribe en la partida. Solo el móvil de juego confirma la entrega.
const CorreoTV=(()=>{
 let jugador,mando,plazo;
 function responder(id,datos){
   if(!id)return;
   try{receiver.sendCustomMessage(channel,id,datos)}catch{/* El siguiente pulso reintenta. */}
 }
 function recibir(id,m){
   if(m.correo==='mando'&&id!==jugador){
     mando=id;
     if(!jugador){responder(id,{correo:'sinJuego'});return}
     responder(jugador,{correo:'pregunta',turno:m.turno,
       orden:['enviar','recoger'].includes(m.orden)?m.orden:'consultar',partida:m.partida,balcon:true})
   }else if(m.correo==='estado'&&id===jugador){
     responder(mando,m)
   }
 }
 const carta=document.querySelector('#correoReal');
 function ocultar(){
   clearTimeout(plazo);carta.hidden=true
 }
 function mostrar(){
   // Caduca si el emisor desaparece, sin cambiar la escala ni la escena de fondo.
   carta.hidden=false;
   clearTimeout(plazo);plazo=setTimeout(ocultar,3000)
 }
 return {recibir,registrar(id){jugador=id},mostrar,ocultar,get visible(){return !carta.hidden}}
})();
