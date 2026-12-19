'use strict';
// La escena conserva la maqueta de la balda y la devuelve al salir.
// Sólo se carga el circuito al desbloquear la parrilla.
const rutaTemaGP=document.currentScript?.dataset.tema;
function premio(){
 const {min,max,PI}=Math;
 const ensayoCoches=test&&rehearsal==='coches';
 const verPremio=ensayoCoches&&new URLSearchParams(location.search).has('telemetria');
 const claveCarrera=clave+'-carrera-casa';
 const probarParrilla=ensayoCoches&&new URLSearchParams(location.search).has('parrilla');
 const probarVolante=ensayoCoches&&new URLSearchParams(location.search).has('volante');
 // Las partidas anteriores guardaban el tiempo en "pole", que también
 // desactiva la entrada automática al acercarse de nuevo a los coches.
 if(g.pole){
   g.mejorTiempoGP=g.pole;
   delete g.pole
 }
 if(ensayoCoches&&!g.mejorTiempoCasa){
   try{
     g.mejorTiempoCasa=Number(localStorage.getItem(claveCarrera))||undefined;
   }catch{}
 }
 const telemetriaDisponible=()=>T.victoria(g)||verPremio;
 const abort=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:abort.signal});
 const giro=(s)=>'<svg viewBox="0 0 42 32" width="42" height="32" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" style="transform:scaleX('+s+')"><path d="M37 16H5m13-12L5 16l13 12"/></svg>';
 play.innerHTML=`<section class="fill gp" data-fase="vuelo">
   <div id="immersive"></div>
   <div id="gpCartel" aria-hidden="true">
     <div class="gpArte">
       <img src="vallecas.webp" alt="" fetchpriority="high">
       <i class="gpReflejo"></i><i class="gpReflejo"></i>
       <i class="gpChispa"></i><i class="gpChispa"></i>
     </div>
   </div>
   <div id="gpMarca" hidden><img src="f1-logo.webp?v=fa4ffd795c2a" alt="F1"></div>
   <nav class="goSalon">${circle('discWalk','back','Volver al estudio')}</nav>
   <div id="garaje" hidden>
    <article id="gpCabina" aria-label="Volante de Fernando Alonso">
      ${Tele.conCielo()?'<button class="mini" id="gpTele" data-a="tele">'+ico('sparkle')+'Tele</button>':''}
    </article>
   </div>
   <section id="gpEmision" hidden>
     <div class="gpTitulo"><small>Circuito de casa</small><h2>Gran Premio<br>de Vallecas</h2><b>1 vuelta</b></div>
     <div id="gpPiloto">
       <div id="gpNombre" aria-live="polite"></div>
       <div id="gpRadio" role="status" hidden>
         <b><svg aria-hidden="true" viewBox="0 0 28 16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M2 7v2m4-5v8m4-10v12m4-8v4m4-7v10m4-8v6m4-4v2"/></svg>Dirección de carrera</b>
         Hemos revisado el crono. <strong hidden>Funciona.</strong>
       </div>
     </div>
   </section>
   <ol id="gpOrden" aria-label="Clasificación" hidden></ol>
   <div id="gpMarcador" hidden><div><span>Posición</span><b id="puesto"></b></div><div><span>Vuelta</span><b id="vuelta"></b></div></div>
   <div id="gpMandos" hidden>
    <button data-dir="-1" aria-label="Izquierda">${giro(1)}</button>
    <button data-dir="0">Freno</button>
    <button data-dir="1" aria-label="Derecha">${giro(-1)}</button>
   </div>
   <div id="gpPanel" hidden></div></section>`;
 const root=$('.gp'),panel=$('#gpPanel'),mandos=$('#gpMandos'),marcador=$('#gpMarcador');
 const puesto=$('#puesto'),vuelta=$('#vuelta'),marca=$('#gpMarca');
 g.juntoACoches=true;save();
 let fase='vuelo',cabina,motor,soporte,origen,cam,visor,circuito,pista,p,oscilador,volumen;
 let geometriaOriginal,geometriaCabina;
 let tiempo=0,tiempoVuelo=0,celebracion=0,resto=0,cuenta=0,luces=0,ultimo=0;
 const conTema=()=>['previa','parrilla','luces','carrera'].includes(fase);
 const mando=new Map();
 function faseNueva(f){
   fase=root.dataset.fase=f;
   if(f!=='volante'&&cabina){cabina.cerrar();cabina=null}
   emision.hidden=f!=='parrilla';
   marca.hidden=!['previa','parrilla','luces','carrera','fin','telemetria'].includes(f);
   tabla.hidden=!['luces','carrera'].includes(f);
   if(!conTema())tema?.pause();
   panel.hidden=!['previa','fin','telemetria'].includes(f);
   marcador.hidden=mandos.hidden=!['luces','carrera'].includes(f);
   solucionTemporal=f==='telemetria'||f==='victoria'?null:()=>{
     g.parrilla=true;g.ganoGP=true;save();Tele.sincronizar();
     if(volumen)volumen.gain.value=0;
     telemetria(true)
   };
   soltar()
 }
 function soltar(){
   mando.clear();
   for(const b of mandos.children)b.classList.remove('pisado')
 }
 function pulsar(id,d){
   if(d===undefined)mando.delete(id);else mando.set(id,d);
   for(const b of mandos.children)b.classList.toggle('pisado',[...mando.values()].includes(+b.dataset.dir))
 }
 for(const b of mandos.children){
   on(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pulsar(e.pointerId,+b.dataset.dir)});
   for(const k of ['pointerup','pointercancel','lostpointercapture'])on(b,k,e=>pulsar(e.pointerId))
 }
 const teclado={ArrowRight:1,ArrowLeft:-1,KeyA:-1,KeyD:1,Space:0,ArrowDown:0,KeyS:0};
 on(window,'keydown',e=>{
   if(dialog.open)return;
   if(e.key==='Escape'){leavePuzzle();return}
   if(fase==='volante'||e.repeat)return;
   if((e.key==='Enter'||e.code==='Space')&&(fase==='previa'||fase==='fin')&&e.target===document.body){e.preventDefault();salida();return}
   if(e.code in teclado&&!mandos.hidden){e.preventDefault();pulsar(e.code,teclado[e.code])}
 });
 on(window,'keyup',e=>pulsar(e.code));
 on(window,'blur',soltar);on(document,'visibilitychange',soltar);
 on(document,'click',e=>{if(e.target.closest('[data-a="menu"]'))soltar()});
 function volante(){
   prepararCabina();faseNueva('volante');
   cabina=crearCabina({
     atlas:Constelaciones,poco:!motion,
     campana(f,d,v,lag){init();tone(69+12*Math.log2(f/440),d,v*.55,lag)},
     motor(){init();return sound&&audio?{audio,bus:master}:null},
     acierto(){
       // Guardar al pulsar Arrancar, incluso si se cierra durante los semáforos.
       g.parrilla=true;save();Tele.sincronizar()
     },
     final:previa
   });
   cabina.abrir()
 }
 on(panel,'click',e=>{
   if(e.target.closest('#gpSalir')){init();salida()}
   if(e.target.closest('#gpRepetir')){init();previa()}
   if(e.target.closest('#gpConsultar'))telemetria()
 });
 function iniciar(datos){
   motor=datos;
   const {maqueta,M}=motor;
   soporte=maqueta.parent;
   origen=maqueta.position.clone();geometriaOriginal=maqueta.geometry;
   visor=new M.Scene();cam=new M.PerspectiveCamera(42,1,.0018,15);
   faseNueva('vuelo');
   if(probarVolante){if(motion)prepararCabina();else volante()}
   else if(probarParrilla)previa();
   else if(telemetriaDisponible())telemetria();
   else if(g.parrilla)previa();
   else if(ensayoCielo)volante();
   else if(motion){
     prepararCabina();
     if(motor.coleccion.animar)Surco.play('miau',.8);
     else{tone(62,.64,.085,.38);tone(69,.8,.075,.63);tone(78,.93,.06,1.08)}
   }
   else volante();
 }
 function ease(a,b,t){const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 // La cámara recorre el espacio real de la estantería. No se monta el
 // circuito, no se escala el coche y no se abandona la habitación.
 function prepararCabina(){
   const {maqueta,Model}=motor;
   if(!geometriaCabina){
     const interior=Circuito.coche(Model,undefined,undefined,true,undefined,false).mesh(soporte);
     geometriaCabina=interior.geometry;soporte.remove(interior)
   }
   maqueta.geometry=geometriaCabina
 }
 function camaraCabina(w,h,u,balda=0){
   const {M,maqueta,scene3}=motor;
   const a=w/h;
   const desde=new M.Vector3(-15.2,-1.18,-6.47);
   const p1=new M.Vector3(-10.2,2.8,-5.7);
   const p2=new M.Vector3(-.2,4.0,-2.3);
   const ojos=new M.Vector3(0,.845,-.125);
   const posicion=new M.CubicBezierCurve3(desde,p1,p2,ojos).getPoint(u);
   const mirar=new M.Vector3(0,.64,.045).lerp(
     new M.Vector3(0,.5,2.1),ease(.40,1,u));
   // Vista general de la colección antes de bajar a la cabina. Se
   // interpola dentro del mismo travelling y se mantiene el tramo final.
   if(balda){
     posicion.lerp(new M.Vector3(-21.7,.74,-3.84),balda);
     mirar.lerp(new M.Vector3(-1.22,-.88,-2.36),balda)
   }
   maqueta.updateWorldMatrix(true,false);
   cam.position.copy(maqueta.localToWorld(posicion));
   cam.lookAt(maqueta.localToWorld(mirar));
   cam.aspect=a;
   // En vertical se abre el encuadre para que se intuya también el morro.
   const fov=max(54,min(82,2*Math.atan(Math.tan(24*PI/180)/a)*180/PI));
   cam.fov=42+(fov-42)*ease(.40,.98,u);
   cam.fov+=balda*(max(35,min(100,2*Math.atan(.397/a)*180/PI))-cam.fov);
   cam.updateProjectionMatrix();
   return {mundo:scene3,cam}
 }
 function maquetaEnVuelo(w,h,real){
   tiempoVuelo+=real;
   const conLuces=motor.coleccion.animar;
   if(conLuces)motor.coleccion.llamada(tiempoVuelo);
   const u=motion?ease(0,3.35,tiempoVuelo-(conLuces?1.82:0)):1;
   const vista=camaraCabina(w,h,u,conLuces?1-ease(1.47,3.15,tiempoVuelo):0);
   if(u===1&&fase==='vuelo')volante();
   return vista
 }
 function restaurar(){
   const {maqueta}=motor;
   if(maqueta.geometry!==geometriaOriginal)maqueta.geometry=geometriaOriginal;
   if(maqueta.parent!==soporte)soporte.add(maqueta);
   maqueta.position.copy(origen);maqueta.scale.setScalar(.102);maqueta.rotation.set(0,0,0)
 }
 function crono(t){
   const n=Math.round(t*100);
   return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
 }
 function telemetria(victoria=false){
   faseNueva('telemetria');
   restaurar();circuito?.dispose();circuito=null;
   panel.innerHTML=`<article class="gpDatos">
     <header><span>RENAULT</span>${victoria?'¡Victoria!':'Telemetría'}</header>
     <div class="gpLectura">
       <svg class="gpTraza" aria-hidden="true" viewBox="0 0 640 100" preserveAspectRatio="none">
         <path d="M0 85L38 53 60 43 65 47 103 20 130 14 146 75 158 76 189 42 204 34 215 58 234 43 259 24 303 12 328 11 345 86 367 82 390 57 410 42 416 46 453 24 487 15 501 65 518 54 536 31 547 26 560 74 585 49 595 53 620 29 640 21" fill="none" stroke="currentColor" stroke-width="2"/>
       </svg>
       <h3>Velocidad de <em>Magic Alonso</em> en cada instante</h3>
       <div class="gpFormula" role="math" aria-label="v de s igual a dos s por la raíz cuadrada de s, más cuatro por s menos seis entre paréntesis al cuadrado">
         <i>v</i>(<i>s</i>) = 2<i>s</i><span class="gpRaiz">√<i>s</i></span> + 4(<i>s</i> − 6)²
       </div>
     </div>
     <footer>${btn('discWalk','Volver al estudio','primary','back')}
       <button class="text" id="gpRepetir">${ico('reset')}Repetir carrera</button>
     </footer>
   </article>`;
   if(victoria)chord(true)
 }
 function previa(){
   restaurar();
   circuito?.dispose();
   pista=Parrilla.trazado(motor.M);circuito=Circuito.construir(motor,pista);
   celebracion=0;faseNueva('previa');
   panel.innerHTML=`<div class="gpCopa">
     <h2 class="gpLogo"><span>Gran Premio de</span> <span class="gpLocalidad">Vallecas</span>
       <svg aria-hidden="true" viewBox="0 0 736 94">
         <defs>
           <linearGradient id="gpOro" x2="0" y2="1">
             <stop stop-color="#fff5a2"/><stop offset=".18" stop-color="#ffe553"/>
             <stop offset=".66" stop-color="#ffbf13"/><stop offset="1" stop-color="#ff8d11"/>
           </linearGradient>
           <path id="gpLetraA" fill-rule="evenodd" d="M0 84 32 0H69L101 84H72L67 69H32L27 84ZM39 50H60L50 20Z"/>
         </defs>
         <g fill="url(#gpOro)" transform="translate(24 4) skewX(-13)">
           <path d="M0 0H29L49 57 70 0H99L65 84H33Z"/>
           <use href="#gpLetraA" x="72"/>
           <path d="M177 0H204V62H251V84H177ZM257 0H284V62H331V84H257Z"/>
           <path d="M337 0H415V20H364V32H410V51H364V64H415V84H337Z"/>
           <path d="M438 0H510V21H454L449 26V58L454 63H510V84H438L422 68V16Z"/>
           <use href="#gpLetraA" x="513"/>
           <path d="M635 0H707V20H649L645 24V28L649 32H695L708 45V69L693 84H619V64H678L682 60V56L678 52H633L619 38V16Z"/>
         </g>
       </svg>
     </h2>
     <span class="kicker">${g.mejorTiempoCasa?'Mejor tiempo · '+crono(g.mejorTiempoCasa):'Magic Alonso · Nº 5'}</span>
     <button id="gpSalir" class="primary">${g.mejorTiempoCasa?'Volver a correr':'Ir a la parrilla'}
       <svg aria-hidden="true" viewBox="0 0 28 20"><path d="M1 1h7l6 9-6 9H1l6-9zm12 0h7l6 9-6 9h-7l6-9z"/></svg>
     </button>
   </div>`;
   if(tema){tema.currentTime=0;nivelTema(previo)}
   sonidoGP()
 }
 // La música empieza con el cartel y continúa sin cortes hasta la meta.
 const tema=rutaTemaGP?new Audio(rutaTemaGP):null;
 const previo=.45,enPista=.25;
 const nivelTema=tema&&entradaMusical(tema,previo);
 if(tema){tema.loop=true;tema.preload='auto'}
 let presentacion=0,anunciado=-1,orden='',directa=false;
 const emision=$('#gpEmision'),nombre=$('#gpNombre'),tabla=$('#gpOrden');
 const radio=$('#gpRadio'),respuesta=radio.querySelector('strong');
 const color=piloto=>'#'+(piloto.acento??piloto.color).toString(16).padStart(6,'0');
 const bandera=piloto=>`<i class="gpPais ${piloto.bandera}" role="img" aria-label="${piloto.pais}"></i>`;
 const filas=Parrilla.pilotos.map((piloto,i)=>{
   const fila=document.createElement('li');
   fila.style.setProperty('--equipo',color(piloto));
   fila.innerHTML=`<b>${i+1}</b><span>${piloto.sigla}</span><strong>${piloto.apellido}</strong>${bandera(piloto)}`;
   if(piloto===Parrilla.alonso)fila.classList.add('renault');
   if(i<2)fila.classList.add(i===0?'pole':'plata');
   tabla.appendChild(fila);
   return fila
 });
 function sonidoGP(){
   const pausa=dialog.open||document.hidden||!sound;
   if(pausa&&volumen)volumen.gain.value=0;
   if(!tema)return;
   if(pausa||!conTema()){
     tema.pause();return
   }
   if(tema.paused)tema.play().catch(()=>{})
 }
 function prepararMotor(){
   if(!audio||oscilador)return;
   oscilador=audio.createOscillator();oscilador.type='triangle';volumen=audio.createGain();volumen.gain.value=0;
   oscilador.connect(volumen);volumen.connect(master);oscilador.start()
 }
 function mostrarFila(i){
   if(i===anunciado)return;
   anunciado=i;
   tabla.hidden=i<0;
   if(i<0){nombre.replaceChildren();return}
   const piloto=Parrilla.pilotos[i];
   filas.forEach((f,j)=>{
     f.hidden=motion&&j<i;f.classList.toggle('actual',j===i);
     f.querySelector('b').textContent=j+1;
     f.style.order=j
   });
   nombre.style.setProperty('--equipo',color(piloto));
   nombre.innerHTML=`<div class="gpFicha ${i===0?'pole':i===1?'plata':''}">
     <b class="gpPos"><span>P</span>${i+1}</b>
     <div class="gpIdentidad">
       ${i<2?`<span class="gpDistincion">${i===0?'Pole position':'Primera fila'}</span>`:''}
       <small>${bandera(piloto)}${piloto.nombre}</small>
       <strong>${piloto.apellido}</strong>
       <span class="gpEquipo">${piloto.equipo}</span>
     </div></div>`;
   if(i===0){
     tone(43,.48,.19,0,'triangle');tone(67,.42,.09)
   }else tone(55+(filas.length-1-i)*2,.24,.055)
 }
 // Una pausa antes de dar el nombre y un segundo zoom para cerciorarse.
 // Sonido, rótulos y cámara se detienen juntos si se abre el menú.
 const inicioPole=4+2*(filas.length-1),pausaPole=2.6;
 function direccionCarrera(u){
   if(tema&&u<4.6){
     const bajar=ease(-.52,.04,u)-ease(3.55,4.35,u);
     nivelTema(previo*(1-.89*bajar))
   }
   if(u>=1.47&&radio.hidden){
     radio.hidden=false;
     tone(82,.095,.105);tone(87,.105,.09,.085)
   }
   if(u>=2.55&&respuesta.hidden){
     respuesta.hidden=false;
     Surco.play('miau',.94)
   }
 }
 function presentar(dt,w,h,c){
   presentacion+=dt;
   // Mantener el plano frontal durante la radio y retomar el giro original.
   // Con movimiento reducido, un plano fijo de la pole y la tabla completa.
   const pole=motion?presentacion-inicioPole:presentacion+.95;
   const t=motion?presentacion-min(pausaPole,max(0,pole-1.3)):inicioPole+1.3;
   // La ficha y la cámara comparten el mismo cajón, desde el sexto hasta el primero.
   const turno=min(filas.length-1,max(0,(t-4)/2));
   const indice=filas.length-1-Math.floor(turno);
   const espera=motion&&pole>=-.34&&pole<.52;
   nombre.hidden=espera;
   if(espera)filas[1].classList.remove('actual');
   else mostrarFila(t<4?-1:indice);
   if(pole>=-.52)direccionCarrera(pole);
   emision.classList.toggle('aerea',t<4);
   emision.style.opacity=tabla.style.opacity=motion?1-ease(16.2,17.4,t):1;
   const zoom=motion?(.31*ease(.48,.71,pole)+.69*ease(1.13,1.36,pole))*(1-ease(3.48,3.98,pole)):0;
   const toma=circuito.vista(p,w,h,false,tiempo,0,0,{t,indice,avance:turno%1,zoom});
   if(t<4){
     // La línea crece sobre la misma curva tridimensional de la carrera.
     const v=new motor.M.Vector3(),limite=Math.floor(ease(.22,3.55,t)*(pista.eje.length-1));
     c.save();c.lineJoin=c.lineCap='round';c.beginPath();
     for(let j=0;j<=limite;j+=5){
       const punto=pista.eje[j];
       v.set(punto.x,punto.y+.42,punto.z).multiplyScalar(1/pista.escala).project(toma.cam);
       c.lineTo((1+v.x)*w*.5,(1-v.y)*h*.5)
     }
     c.strokeStyle='#101932bf';c.lineWidth=6;c.stroke();
     c.strokeStyle='#ffd453';c.lineWidth=2.8;c.stroke();
     c.beginPath();c.arc((1+v.x)*w*.5,(1-v.y)*h*.5,5,0,PI*2);
     c.fillStyle='white';c.fill();c.restore()
   }
   if(motion&&Math.abs(t-4)<.22){
     c.fillStyle='rgba(6,14,30,'+(1-ease(.025,.22,Math.abs(t-4)))+')';c.fillRect(0,0,w,h)
   }
   if(presentacion>=(motion?18+pausaPole:3.5))semaforo();
   return toma
 }
 function clasificacion(){
   const ordenados=[...p.rivales,p].sort((a,b)=>b.d-a.d);
   const clave=ordenados.map(o=>o.piloto.sigla).join();
   if(clave===orden)return;
   orden=clave;
   ordenados.forEach((o,j)=>{
     const fila=filas[Parrilla.pilotos.indexOf(o.piloto)];
     fila.style.order=j;
     fila.querySelector('b').textContent=j+1
   })
 }
 function salida(){
   directa=fase==='fin';
   p=Parrilla.salida();celebracion=0;cuenta=0;luces=0;resto=0;ultimo=0;
   presentacion=0;orden='';anunciado=-1;
   radio.hidden=respuesta.hidden=true;
   nombre.replaceChildren();
   panel.replaceChildren();
   if(directa){
     if(tema){tema.currentTime=0;nivelTema(enPista)}
     semaforo()
   }
   else{
     tabla.hidden=true;emision.classList.toggle('aerea',motion);
     emision.style.opacity=1;
     faseNueva('parrilla')
   }
   prepararMotor();sonidoGP()
 }
 function semaforo(){
   faseNueva('luces');
   filas.forEach(f=>{f.hidden=false;f.classList.remove('actual')});
   tabla.hidden=false;tabla.style.opacity=1;
   clasificacion()
 }
 function fin(){
   if(volumen)volumen.gain.value=0;
   if(p.puesto===1){
     // Los tiempos del circuito anterior siguen desbloqueando la telemetría.
     g.mejorTiempoCasa=min(g.mejorTiempoCasa||Infinity,p.t);g.ganoGP=true;
     if(ensayoCoches)try{localStorage.setItem(claveCarrera,String(g.mejorTiempoCasa))}catch{}
     save();
     if(!motion){telemetria(true);Platon.comentar('victoria');return}
     celebracion=0;faseNueva('victoria');
     [62,66,69,74,78].forEach((n,j)=>tone(n,1.66,.102,.069*j));
     return
   }
   faseNueva('fin');
   tone(50,.52,.11);
   panel.innerHTML=`<div class="gpCopa"><span class="kicker">Gran Premio de Vallecas</span>
      <h2>${p.puesto}.º puesto</h2>
      <p class="gpTiempo">${crono(p.t)}</p>
      <button id="gpSalir" class="primary">Reintentar</button>
      ${telemetriaDisponible()?'<button class="text" id="gpConsultar">Ver telemetría</button>':btn('discWalk','Volver al estudio','text','back')}</div>`
 }
 function mapa(c,w,h){
   const k=min(114,w*.237,h*.208)/7.6/pista.escala;
   c.save();c.translate(w-19-k*1.6*pista.escala, (h<=550?72:85)+k*2.7*pista.escala);c.scale(k,k);
   c.beginPath();
   for(let j=0;j<pista.eje.length;j+=4){
     const a=pista.eje[j];c.lineTo(-a.x,-a.z)
   }
   c.lineCap=c.lineJoin='round';
   for(const [color,r] of [['#10182bce',6],['#fff4d8',2]]){c.lineWidth=r/k;c.strokeStyle=color;c.stroke()}
   for(const r of [...p.rivales,p]){
     const a=pista.punto(min(pista.largo,r.d));
     c.beginPath();c.arc(-a.x,-a.z,(r===p?5.5:3.3)/k,0,2*PI);
     c.fillStyle=r===p?'#ffd03c':color(r.piloto);c.strokeStyle='#10162a';c.lineWidth=1.6/k;c.stroke();c.fill()
   }
   c.restore()
 }
 function hud(c,w,h){
   const valor=(e,v)=>{if(e.textContent!==v)e.textContent=v};
   clasificacion();
   valor(puesto,p.puesto+' / '+Parrilla.pilotos.length);valor(vuelta,p.vuelta+' / '+Parrilla.vueltas);
   mapa(c,w,h);
   const alto=h<=550;
   c.save();c.textAlign='center';c.shadowColor='#080c22';c.shadowBlur=6;c.fillStyle='#fff7e2';
   c.font='bold '+(alto?17:22)+'px Nun, sans-serif';
   if(alto){c.textAlign='left';c.fillText(Math.round(p.v*3.6)+' km/h',w*.05,h-85);c.textAlign='center'}
   else c.fillText(Math.round(p.v*3.6)+' km/h',w/2,h-122);
   if(cuenta<3.45){
     const radio=min(17,w*.038),y=h*.36;
     c.fillStyle='#0a1429ee';c.beginPath();c.roundRect(w/2-7.5*radio,y-1.64*radio,15*radio,3.28*radio,radio);c.fill();
     for(let j=0;j<5;j++){
       c.beginPath();c.arc(w/2+(j-2)*2.8*radio,y,radio,0,2*PI);
       c.shadowColor=c.fillStyle=cuenta<3&&j<luces?'#ff3b4c':'#354056';c.fill()
     }
   }else if(p.golpe>.22||absLateral()){
     const aviso=p.golpe>.22?'¡Contacto!':'Fuera de pista';
     c.font='bold 17px Nun, sans-serif';c.fillStyle='#fff5bc';c.fillText(aviso,w*.5,h*.32)
   }
   c.restore()
 }
 function absLateral(){return Math.abs(p.l)>Parrilla.ancho-.35}
 function frame(dt,w,h,c,real=dt){
   tiempo+=dt;c.clearRect(0,0,w,h);
   if(fase==='previa')return {mundo:visor,cam};
   if(fase==='volante')return camaraCabina(w,h,1);
   if(fase==='vuelo')return maquetaEnVuelo(w,h,real);
   if(fase==='parrilla')return presentar(dt,w,h,c);
   const teclas=[...mando.values()],freno=teclas.includes(0),dir=+teclas.includes(1)-teclas.includes(-1);
   if(fase==='luces'||fase==='carrera'){
     cuenta+=dt;
     if(tema&&!directa&&fase==='luces')nivelTema(previo+(enPista-previo)*ease(0,1.5,cuenta));
     if(fase==='luces'){
       if(oscilador){
         oscilador.frequency.setTargetAtTime(82+cuenta*58+23*Math.sin(cuenta*13),audio.currentTime,.05);
         volumen.gain.value=sound?.012+.009*cuenta:0
       }
       if(cuenta>=3){fase=root.dataset.fase='carrera';tone(84,.48,.15)}
       else if(cuenta>=.3+luces*.5&&luces<5){luces++;tone(58,.174,.15)}
     }
     if(fase==='carrera'){
       resto+=dt;
       while(resto>=1/120&&!p.meta){
         Parrilla.paso(p,pista,dir,freno,1/120);resto-=1/120
       }
       if(p.golpe>ultimo)tone(29,.13,.14,0,'sawtooth');
       ultimo=p.golpe;
       if(oscilador){
         oscilador.frequency.setTargetAtTime(82+p.v*3.85+(p.v%11)*4,audio.currentTime,.054);
         volumen.gain.value=sound?.036:0
       }
       if(p.meta)fin()
     }
     if(!p.meta)hud(c,w,h)
   }
   if(fase==='victoria'){
     const previo=celebracion;
     celebracion+=dt;
     if(previo<1.53&&celebracion>=1.53)Platon.comentar('victoria');
     if(previo<3.02&&celebracion>=3.02)Surco.play('miau',.83);
     if(previo<3.08&&celebracion>=3.08)tone(70,.38,.1,0,'triangle');
     if(celebracion>4.78)telemetria(true);
     const corte=1-ease(.01,.21,Math.abs(celebracion-1.17));
     c.fillStyle='rgba(12,15,28,'+max(corte,ease(4.41,4.78,celebracion))+')';c.fillRect(0,0,w,h)
   }
   if(fase==='telemetria')return {mundo:visor,cam};
   const zoom=motion&&fase==='luces'&&directa?1-ease(0,1.39,cuenta):0;
   return circuito.vista(p,w,h,freno,tiempo,zoom,celebracion)
 }
 const observarMenu=new MutationObserver(sonidoGP);
 observarMenu.observe(dialog,{attributes:true,attributeFilter:['open']});
 on(document,'visibilitychange',sonidoGP);
 on(document,'click',e=>{
   if(e.target.closest('[data-a="audio"]')){
     if(sound&&['parrilla','luces','carrera'].includes(fase))prepararMotor();
     sonidoGP()
   }
 });
 registerExit();
 const stop=Casa.start('premio',{frame,iniciar});
 cleanup=()=>{
   cabina?.cerrar();observarMenu.disconnect();
   if(tema){tema.pause();tema.removeAttribute('src');tema.load()}
   abort.abort();oscilador?.stop();volumen?.disconnect();stop();restaurar();geometriaCabina?.dispose();circuito?.dispose();unregisterExit()
 }
}
