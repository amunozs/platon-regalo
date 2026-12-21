'use strict';
// La presentación cambia de pantalla sin crear otra partida.
const Oriente=(()=>{
 let activo=false,emision=false;
 const preferencia=()=>clave+'-oriente';
 function iniciar(){
   try{activo=localStorage.getItem(preferencia())==='1'}catch{}
   let anterior,veces=0,desde=0;
   document.addEventListener('click',e=>{
     const destino=e.target.closest('#estadoTV,.heroCopy h1,#modalHeading');
     if(!destino||destino.id==='modalHeading'&&!dialog.querySelector('[data-a="home"],#estrellaTV')){
       veces=0;return
     }
     const ahora=performance.now();
     if(!veces||destino!==anterior||ahora-desde>5000){
       desde=ahora;veces=0;anterior=destino
     }
     if(++veces===7){veces=0;sello()}
   })
 }
 function sello(){
   modal('Sello real',`<form id="selloReal" autocomplete="off">
    <input inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required aria-label="Código del sello" autocomplete="off">
    <button class="primary">Confirmar</button></form>`,'');
   const form=$('#selloReal'),campo=form.querySelector('input');
   campo.focus();
   form.onsubmit=async e=>{
     e.preventDefault();
     const datos=new TextEncoder().encode(campo.value);
     campo.value='';
     const huella=new Uint8Array(await crypto.subtle.digest('SHA-256',datos));
     if(!dialog.open||!form.isConnected)return;
     if(Array.from(huella,x=>x.toString(16).padStart(2,'0')).join('')!=='2636389909f27aa15afff120fce0ae534aa4d22a2723812966a731550564f0f7'){
       dialog.close();return
     }
     if(!activo){cambiar(true);return}
     modal('Correo de Oriente','',
       (CorreoReal.habilitado()&&!['reyes','cover'].includes(scene)&&!g.completed&&!g.correo?.entrega&&!g.correo?.recibido&&!T.resuelto(g,'vinyl')?
          '<button class="primary" id="adelantarCorreo">Enviar mensaje de Baltasar</button>':'')+
       '<button class="mini" id="regresarTV">Volver a usar la tele</button>'+btn('close','Cerrar','text'));
     const envio=$('#adelantarCorreo');
     if(envio)envio.onclick=()=>{if(CorreoReal.programar())dialog.close()};
     $('#regresarTV').onclick=()=>cambiar(false)
   }
 }
 function recordar(valor){
   activo=valor;
   try{
     if(valor)localStorage.setItem(preferencia(),'1');
     else localStorage.removeItem(preferencia())
   }catch{}
 }
 function cambiar(valor){
   recordar(valor);
   if(activo)Tele.dejarTele();
   dialog.close();
   if(scene==='reyes'||scene==='cover')go(scene);
   else{
     escena();
     if(!activo)Tele.panel()
   }
   navigator.vibrate?.(45)
 }
 function reiniciar(){
   recordar(false);foto=null;marcas.clear()
 }
 function escena(){
   const titulo=$('[data-a="reyes"]');
   if(titulo&&activo)titulo.textContent='Mensaje de los Reyes';
   const mapa=$('#mapaTV'),gp=$('#gpTele');
   if(mapa)mapa.setAttribute('aria-label',activo||!Tele.conectada?'Mapa de la casa':'Ver el mapa en la tele');
   if(gp){
     const movil=activo||Libre.activo&&!Tele.conectada;
     gp.innerHTML=ico('sparkle')+(movil?'Cielo':'Tele');
     gp.dataset.a=movil?'cielo':'tele'
   }
   $('#cieloOriente')?.remove();
   if(mapa&&activo&&Tele.conCielo()){
     mapa.insertAdjacentHTML('afterend','<button class="mini" id="cieloOriente" aria-label="Cielo de los Reyes">'+ico('sparkle')+'Cielo</button>');
     $('#cieloOriente').onclick=()=>{if(!dialog.open&&!advancing)cielo()}
   }
   balcon()
 }
 function balcon(){
   const pie=$('.balcony[data-fase="suelo"] footer');
   if(!pie)return;
   $('#notaReal')?.remove();
   if(!activo||Libre.activo||g.notaRecogida)return;
   pie.insertAdjacentHTML('afterbegin','<button class="mini" id="notaReal">Ya tengo la nota</button>');
   $('#notaReal').onclick=()=>{
     CorreoReal.recoger();
     leavePuzzle();
     if(Tele.conCielo())cielo()
   }
 }

 // Los dos vídeos se reproducen con sonido a partir del toque de Ana.
 // Si la descarga se interrumpe, la carta conserva la pista y el mismo destino.
 function reproducir(zona,correo,fin){
   const titulo=correo?'Mensaje de Baltasar':'Una carta de Oriente';
   const texto=correo?
     '<p>¡Ana, perdona! Se me ha olvidado darte una pista.</p><p>A Platón ni mu, que le da vergüenza. Cuando era pequeño estuvo en un grupo de música. ¡Hasta grabaron un disco!</p><p>Si tienes <em>buena vista</em>, lo encontrarás.</p><strong>Baltasar</strong>':
     '<p>Buenos días, Ana.</p><p>Esta noche hemos convertido vuestra casa en un escape room. Platón conoce todos los rincones y ha aceptado echarte una pata.</p><p>Con el móvil verás la casa a través de sus ojos. Cuando algo le llame la atención, mira a tu alrededor.</p><strong>Melchor, Gaspar y Baltasar</strong>';
   zona.innerHTML=`<video playsinline preload="auto" aria-label="${titulo}"></video>
     <div class="esperaReal">${crown}<h2>${titulo}</h2></div>
     <button class="reanudarReal mini" hidden>${ico('play')}Continuar</button>
     <article hidden>${crown}<h2>${titulo}</h2>${texto}
      <div class="actions"><button class="primary">Seguir</button><button class="text">Reintentar vídeo</button></div>
     </article>`;
   const video=zona.querySelector('video'),espera=zona.querySelector('.esperaReal');
   const carta=zona.querySelector('article'),seguir=zona.querySelector('.reanudarReal');
   let limite,terminado=false,ultimo=0;
   const retraso=()=>{
     clearTimeout(limite);
     if(!document.hidden)limite=setTimeout(fallo,13000)
   };
   function fallo(){
     if(terminado||!carta.hidden)return;
     clearTimeout(limite);carta.hidden=false;
     video.pause();video.hidden=espera.hidden=seguir.hidden=true
   }
   function pausar(){
     clearTimeout(limite);
     if(!terminado&&carta.hidden&&!video.ended){
       espera.hidden=true;seguir.hidden=false
     }
   }
   function continuar(){
     seguir.hidden=true;retraso();
     video.play().catch(e=>{
       if(e.name==='NotAllowedError'||e.name==='AbortError')pausar();
       else fallo()
     })
   }
   function cargar(){
     carta.hidden=true;video.hidden=espera.hidden=false;
     ultimo=0;video.src=correo?'cast/baltasar.mp4?v=b86b17eb3c98':'cast/reyes.mp4?v=c7cf2383728b';
     continuar()
   }
   function visibilidad(){if(document.hidden){video.pause();pausar()}}
   function limpiar(){
     if(terminado)return;
     terminado=true;clearTimeout(limite);
     document.removeEventListener('visibilitychange',visibilidad);
     video.onplaying=video.ontimeupdate=video.onerror=video.onpause=video.onended=null;
     video.pause();video.removeAttribute('src');video.load();zona.remove()
   }
   function completar(){if(!terminado){limpiar();fin()}}
   video.onplaying=()=>{espera.hidden=seguir.hidden=true;retraso()};
   video.ontimeupdate=()=>{
     if(video.currentTime>ultimo&&!video.paused){ultimo=video.currentTime;retraso()}
   };
   video.onpause=pausar;
   video.onended=completar;
   video.onerror=fallo;
   video.onclick=()=>video.paused?continuar():video.pause();
   seguir.onclick=continuar;
   carta.querySelector('.primary').onclick=completar;
   carta.querySelector('.text').onclick=cargar;
   document.addEventListener('visibilitychange',visibilidad);
   cargar();
   return limpiar
 }
 function bienvenida(fin){
   const zona=document.createElement('div');
   zona.className='cineReal';
   $('.reyesTV').append(zona);
   $('#entradaTV').hidden=true;
   return reproducir(zona,false,fin)
 }
 function mensaje(visto){
   modal('Mensaje de Baltasar','<div class="cineReal"></div>','');
   emision=true;
   const limpiar=reproducir(dialog.querySelector('.cineReal'),true,()=>{
     visto();emision=false;dialog.close()
   });
   dialog.addEventListener('close',()=>{limpiar();emision=false},{once:true})
 }

 function mapa(datos){
   const estados=['Sin descubrir','Descubierto','Iniciado','Resuelto'];
   modal('La casa de Platón',`<div id="planoOriente"></div>
     <div class="leyendaReal">${estados.map(s=>'<span>'+s+'</span>').join('')}</div>
     <p id="aquiReal"></p>`,btn('close','Volver a Platón','mini','paw'));
   const plano=$('#planoOriente');
   crearPlanoTV(plano).mostrar(datos);
   // Ampliar la casa y pasar la leyenda lateral del pergamino debajo del plano.
   plano.querySelector('svg').setAttribute('viewBox','78 84 966 730');
   $('#aquiReal').textContent=plano.querySelector('#dondePlano').textContent+' · '+plano.querySelector('#resueltosPlano').textContent
 }

 // Una foto cuadrada solo vive en esta pestaña. Las 25 posiciones comparten
 // el atlas del receptor. No se comprueba la respuesta hasta arrancar el coche.
 let foto=null;
 const marcas=new Set();
 function cielo(){
   if(!(activo||Libre.activo)||!Tele.conCielo())return;
   modal('El cielo de los Reyes',`<section class="atlasReal">
     <canvas class="viajeros" width="880" height="300" aria-hidden="true"></canvas>
     <div class="cartaEstelar">
       <div class="marcoOro"></div><div class="lunaReal" aria-hidden="true">☾</div>
       <video muted playsinline hidden></video>
       <div class="astros"></div>
     </div>
     <div class="lecturaReal">
       <p role="status"></p><div class="accionesReal">
        <button id="alinearReal" class="mini"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/></svg>Superponer cartulinas</button>
        <button id="fijarReal" class="primary" hidden>Fijar imagen</button>
        <button id="quitarReal" class="text" hidden>Quitar imagen</button>
       </div>
     </div>
   </section>`,btn('close',scene==='premio'?'Al volante':'Volver a Platón','mini','back'));
   const atlas=$('.atlasReal'),marco=atlas.querySelector('.cartaEstelar'),video=atlas.querySelector('video');
   const puntos=atlas.querySelector('.astros'),aviso=atlas.querySelector('p');
   const alinear=$('#alinearReal'),fijar=$('#fijarReal'),quitar=$('#quitarReal');
   const canvas=atlas.querySelector('.viajeros'),ctx=canvas.getContext('2d');
   ctx.scale(2,2);
   const reyes=crearCaravanaTV(ctx);
   let raf,antes=0,intento=0;
   function pintar(t){
     if(!dialog.open||!atlas.isConnected)return;
     if(!antes||t-antes>45){
       ctx.clearRect(0,0,440,150);reyes.pintar(t/1000);antes=t
     }
     if(motion)raf=requestAnimationFrame(pintar)
   }
   pintar(0);
   const instruccion=()=>foto?'Toca las ventanas para encender las estrellas.':'Toca una constelación para marcarla.';
   function dibujar(){
     puntos.replaceChildren();
     marco.classList.toggle('conPapel',!!foto);
     if(foto)marco.prepend(foto);
     Constelaciones.tabla.forEach((fila,y)=>[...fila].forEach((id,x)=>{
       const b=document.createElement('button'),n=y*5+x;
       b.type='button';b.setAttribute('aria-pressed',String(marcas.has(n)));
       b.setAttribute('aria-label',Constelaciones.nombre(id)+', fila '+(y+1)+', columna '+(x+1));
       b.style.left=(50+(x-2)*Constelaciones.paso*100)+'%';
       b.style.top=(50+(y-2)*Constelaciones.paso*100)+'%';
       b.style.setProperty('--espera',((n*17)%25)*26+'ms');
       b.innerHTML='<img alt="" src="'+Constelaciones.icono(id)+'">';
       b.onclick=()=>{
         if(marcas.has(n))marcas.delete(n);else marcas.add(n);
         b.setAttribute('aria-pressed',String(marcas.has(n)));
         aviso.textContent=marcas.has(n)?Constelaciones.nombre(id):instruccion();
         init();tone(69+x+y*2,.55,.09)
       };
       puntos.append(b)
     }));
     aviso.textContent=instruccion();
     quitar.hidden=!foto;
     alinear.lastChild.nodeValue=foto?'Repetir foto':'Superponer cartulinas'
   }
   function detener(){
     intento++;
     video.srcObject?.getTracks().forEach(p=>p.stop());
     video.srcObject=null;video.hidden=fijar.hidden=true;
     puntos.hidden=alinear.hidden=false;
     marco.classList.remove('enfocando');
     quitar.hidden=!foto;quitar.textContent='Quitar imagen';
     aviso.textContent=instruccion()
   }
   alinear.onclick=async()=>{
     const turno=++intento;
     alinear.hidden=true;quitar.hidden=false;quitar.textContent='Cancelar';
     aviso.textContent='Abriendo la cámara…';
     try{
       const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
       if(turno!==intento||!atlas.isConnected||!dialog.open){
         stream.getTracks().forEach(p=>p.stop());return
       }
       video.srcObject=stream;video.hidden=false;puntos.hidden=true;
       marco.classList.add('enfocando');
       await video.play();
       if(turno!==intento)return;
       aviso.textContent='Encuadra las cartulinas con la luna arriba. Haz coincidir las cuatro esquinas.';
       fijar.hidden=false
     }catch{
       if(turno!==intento)return;
       detener();aviso.textContent='Compara las ventanas de las cartulinas con el cielo y marca las que coincidan.'
     }
   };
   fijar.onclick=()=>{
     const w=video.videoWidth,h=video.videoHeight,l=Math.min(w,h);
     if(!l)return;
     foto?.remove();foto=document.createElement('canvas');
     foto.width=foto.height=Math.min(1080,l);
     foto.getContext('2d').drawImage(video,(w-l)/2,(h-l)/2,l,l,0,0,foto.width,foto.height);
     detener();marcas.clear();dibujar()
   };
   quitar.onclick=()=>{
     if(alinear.hidden){detener();return}
     foto?.remove();foto=null;dibujar()
   };
   function oculto(){if(document.hidden)detener()}
   document.addEventListener('visibilitychange',oculto);
   dialog.addEventListener('close',()=>{
     detener();cancelAnimationFrame(raf);
     document.removeEventListener('visibilitychange',oculto);
     atlas.remove()
   },{once:true});
   dibujar()
 }
 return {iniciar,escena,reiniciar,bienvenida,mensaje,mapa,cielo,balcon,
   get activo(){return activo},get enMensaje(){return emision}}
})();
