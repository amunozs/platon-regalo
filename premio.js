'use strict';
// La escena conserva la maqueta de la balda y la devuelve al salir.
// Sólo se carga el circuito al desbloquear la parrilla.
function premio(){
 const {min,max,PI}=Math;
 const ensayoCoches=test&&rehearsal==='coches';
 const verPremio=ensayoCoches&&new URLSearchParams(location.search).has('telemetria');
 const claveCarrera=clave+'-carrera';
 // Las partidas anteriores guardaban el tiempo en "pole", que también
 // desactiva la entrada automática al acercarse de nuevo a los coches.
 if(g.pole){
   g.mejorTiempoGP=g.pole;
   delete g.pole
 }
 if(ensayoCoches&&!g.mejorTiempoGP){
   try{
     g.mejorTiempoGP=Number(localStorage.getItem(claveCarrera))||undefined;
     g.datosGP=JSON.parse(localStorage.getItem(claveCarrera+'-datos'))
   }catch{}
 }
 const telemetriaDisponible=()=>!!g.mejorTiempoGP||verPremio;
 const abort=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:abort.signal});
 const giro=(s)=>'<svg viewBox="0 0 42 32" width="42" height="32" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" style="transform:scaleX('+s+')"><path d="M37 16H5m13-12L5 16l13 12"/></svg>';
 play.innerHTML=`<section class="fill gp" data-fase="vuelo">
   <div id="immersive"></div>
   <nav class="goSalon">${circle('discWalk','back','Volver al estudio')}</nav>
   <header class="gpNombre"><span class="kicker">Renault · Nº 5</span><h2>Fernando Alonso</h2></header>
   <form id="bajos" hidden autocomplete="off">
    <label for="serie">Código</label>
    <input id="serie" inputmode="numeric" pattern="[0-9]{4}" aria-describedby="gpError" placeholder="····" required type="text" maxlength="4" autocomplete="off">
    <button aria-label="Comprobar código" type="submit">${giro(-1)}</button>
   </form>
   <span id="gpError" role="status"></span>
   <div id="gpMarcador" hidden><div><span>Posición</span><b id="puesto"></b></div><div><span>Vuelta</span><b id="vuelta"></b></div></div>
   <div id="gpMandos" hidden>
    <button data-dir="-1" aria-label="Izquierda">${giro(1)}</button>
    <button data-dir="0">Freno</button>
    <button data-dir="1" aria-label="Derecha">${giro(-1)}</button>
   </div>
   <div id="gpPanel" hidden></div></section>`;
 const root=$('.gp'),form=$('#bajos'),input=$('#serie'),panel=$('#gpPanel'),mandos=$('#gpMandos'),marcador=$('#gpMarcador');
 const puesto=$('#puesto'),vuelta=$('#vuelta'),error=$('#gpError');
 g.juntoACoches=true;save();
 let fase='vuelo',motor,soporte,origen,cam,visor,circuito,pista,p,oscilador,volumen;
 let muestras;
 let tiempo=0,resto=0,cuenta=0,luces=0,avisos=0,ultimo=0;
 const mando=new Map();
 function faseNueva(f){
   fase=root.dataset.fase=f;
   form.hidden=f!=='codigo';
   panel.hidden=!['previa','fin','telemetria'].includes(f);
   marcador.hidden=mandos.hidden=!['luces','carrera'].includes(f);
   error.textContent='';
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
   if(fase==='codigo'||e.repeat)return;
   if((e.key==='Enter'||e.code==='Space')&&(fase==='previa'||fase==='fin')&&e.target===document.body){e.preventDefault();salida();return}
   if(e.code in teclado&&!mandos.hidden){e.preventDefault();pulsar(e.code,teclado[e.code])}
 });
 on(window,'keyup',e=>pulsar(e.code));
 on(window,'blur',soltar);on(document,'visibilitychange',soltar);
 on(document,'click',e=>{if(e.target.closest('[data-a="menu"]'))soltar()});
 on(input,'input',()=>{input.value=input.value.replace(/[^0-9]/g,'');error.textContent='';input.removeAttribute('aria-invalid')});
 on(form,'submit',e=>{
   e.preventDefault();init();
   if(fase!=='codigo')return;
   if(!Parrilla.acepta(input.value)){
     input.setAttribute('aria-invalid','true');input.select();
     error.textContent='El código no coincide';tone(42,.28,.14);
     if(motion)input.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:120,iterations:2});
     return
   }
   input.blur();g.parrilla=true;save();chord();
   previa()
 });
 on(panel,'click',e=>{
   if(e.target.closest('#gpSalir')){init();salida()}
   if(e.target.closest('#gpRepetir')){init();previa()}
   if(e.target.closest('#gpConsultar'))telemetria()
 });
 function iniciar(datos){
   motor=datos;
   const {maqueta,M}=motor;
   soporte=maqueta.parent;
   origen=maqueta.position.clone();
   visor=new M.Scene();cam=new M.PerspectiveCamera(42,1,.005,15);
   if(telemetriaDisponible())telemetria();
   else if(g.parrilla)previa();
   else if(motion){tone(62,.64,.085,.38);tone(69,.8,.075,.63);tone(78,.93,.06,1.08)}
 }
 function ease(a,b,t){const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 function maquetaEnVuelo(w,h,c){
   const {maqueta,scene3}=motor,t=motion?tiempo:4;
   const vertical=h>w*1.07,altura=min(h*.62,w*2.03,675);
   const longitud=vertical?altura:min(w*.85,h*1.49,840);
   cam.aspect=w/h;cam.updateProjectionMatrix();
   const avance=ease(.26,1.3,t),sale=ease(.48,1.32,t),vuelta=ease(2.18,3.38,t);
   const alturaCam=2.28+.27*avance;
   cam.position.set(3.94+.41*avance,alturaCam,origen.z-.66*(1-avance));
   cam.lookAt(origen.x-.56*avance,2.426+.124*avance,origen.z);
   const aislado=t>=1.29;
   if(aislado&&maqueta.parent!==visor)visor.add(maqueta);
   if(!aislado){
     maqueta.position.set(origen.x-.56*sale,origen.y+.115*sale,origen.z);
   }else{
     const ampliacion=ease(1.29,1.92,t);
     const escala=(.102+(longitud/h*2*Math.tan(PI*42/360)*.579/4.47-.102)*ampliacion);
     maqueta.scale.setScalar(escala);
     const a=PI/2*(ease(1.30,1.98,t)*.83-1.83*vuelta);
     const b=vertical?-PI/2*ease(1.3,1.97,t):0;
     maqueta.rotation.set(b,0,a,'XYZ');
     maqueta.position.set(4.929,2.55,origen.z);
     maqueta.translateY(-.33*escala)
   }
   if(t>1.08&&t<1.53){
     c.fillStyle='rgba(12,21,38,'+(t<1.29?ease(1.08,1.29,t):1-ease(1.29,1.53,t))+')';
     c.fillRect(0,0,w,h)
   }
   if(t>=3.37&&fase==='vuelo')faseNueva('codigo');
   return {mundo:aislado?visor:scene3,cam}
 }
 function restaurar(){
   const {maqueta}=motor;
   if(maqueta.parent!==soporte)soporte.add(maqueta);
   maqueta.position.copy(origen);maqueta.scale.setScalar(.102);maqueta.rotation.set(0,0,0)
 }
 function crono(t){
   const n=Math.round(t*100);
   return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
 }
 function registro(){
   return {datos:[],vuelta:0,total:0}
 }
 function medir(log,auto){
   if(!log.vuelta&&auto.vuelta===2)log.vuelta=auto.t;
   if(auto.t>=log.datos.length*.15||auto.meta){
     log.datos.push([Math.round(auto.v*3.6),Math.round(auto.l*100),Math.round(auto.d)])
   }
   if(auto.meta)log.total=auto.t
 }
 // Las victorias antiguas sólo tienen el crono. Generar para ellas una
 // referencia con el motor de carrera, sin adjudicarla a la jugadora.
 function simulacion(){
   const auto=Parrilla.salida(),log=registro();
   let dir=0;
   for(let i=0;!auto.meta&&i<16000;i++){
     if(i%18===0){
       const error=auto.l+auto.vl*.19+pista.giro(auto.d+7,10)*auto.v**2*.0175-3.85*Math.cos(auto.d*.021);
       dir=Math.abs(error)<1?0:-Math.sign(error)
     }
     const curva=Math.abs(pista.giro(auto.d+25,15));
     const frenar=auto.v>Math.max(31,60-850*curva);
     Parrilla.paso(auto,pista,dir,frenar,1/120);
     medir(log,auto)
   }
   return log
 }
 function telemetria(victoria=false){
   faseNueva('telemetria');
   circuito?.dispose();circuito=null;
   pista??=Parrilla.trazado(motor.M);
   const real=g.datosGP?.datos?.length>1;
   const {datos,vuelta,total}=real?g.datosGP:simulacion();
   const ultimo=datos.length-1;
   const puntoMapa=d=>{
     const {x,z}=pista.punto(d);
     return [-x,-z]
   };
   const linea=pista.eje.filter((_,i)=>i%4===0).map(a=>[-a.x.toFixed(1),-a.z.toFixed(1)]).join(' ');
   function canal(col,nombre,unidad,altura){
     const curva=datos.map((v,i)=>`${(i*600/ultimo).toFixed(1)},${altura(v[col]).toFixed(1)}`).join(' ');
     return `<div class="canal canal${col}">
       <div>${nombre}<b><output></output> ${unidad}</b></div>
       <svg viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true">
         <path d="M${600*vuelta/total} 0v100" stroke="#fff9" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
         <polygon points="0,100 ${curva} 600,100" opacity=".1" fill="currentColor"/>
         <polyline points="${curva}" stroke="currentColor" fill="none" stroke-width="1.7" vector-effect="non-scaling-stroke"/>
       </svg></div>`
   }
   panel.innerHTML=`<article class="gpDatos">
     <header><b>05</b><div>ALO <small>Renault</small></div><strong>${victoria?'¡Victoria!':'Telemetría'}</strong></header>
     <div class="gpResumen">
       <svg viewBox="-35 -210 370 420" aria-label="Circuito del Gran Premio de Reyes">
         <polygon points="${linea}" stroke="#c3d6e8" fill="none" stroke-width="10" stroke-linejoin="round"/>
         <path d="M-21 0H21" stroke="#fff" stroke-width="10"/>
         <circle id="gpPunto" r="20" fill="#ffdb42" stroke="#091729" stroke-width="6"/>
       </svg>
       <div class="gpTiempos">
         <span>${real?'Carrera':'Simulación'}<b>${crono(total)}</b></span>
         <span>Vuelta 1<b>${crono(vuelta)}</b></span>
         <span>Vuelta 2<b>${crono(total-vuelta)}</b></span>
       </div>
     </div>
     <div class="gpCanales">
       ${canal(0,'Velocidad','km/h',v=>97-v*.46)}
       ${canal(1,'Desplazamiento lateral','m',l=>50-l/18)}
       <div class="gpEscala"><span>0 s</span><output id="gpInstante"></output><span>${total.toFixed(2)} s</span></div>
       <input type="range" min="0" max="${ultimo}" aria-label="Instante de la carrera" id="gpCursor">
     </div>
     <div class="gpLectura">
       <h3>Velocidad de <em>Magic Alonso</em> en cada instante</h3>
       <div class="gpFormula" role="math" aria-label="v de s igual a dos s por la raíz cuadrada de s, más cuatro por s menos seis entre paréntesis al cuadrado">
         <i>v</i>(<i>s</i>) = 2<i>s</i><span class="gpRaiz">√<i>s</i></span> + 4(<i>s</i> − 6)²
       </div>
     </div>
     <footer>${btn('discWalk','Volver al estudio','primary','back')}
       <button class="text" id="gpRepetir">${ico('reset')}Repetir carrera</button>
     </footer>
   </article>`;
   const cursor=$('#gpCursor'),punto=$('#gpPunto'),instante=$('#gpInstante');
   const [velocidad,lateral]=panel.querySelectorAll('.canal output');
   function seleccionar(){
     const i=cursor.valueAsNumber,[v,l,d]=datos[i];
     const [x,y]=puntoMapa(d);
     punto.setAttribute('cx',x);punto.setAttribute('cy',y);
     velocidad.value=v;lateral.value=(l/100).toFixed(2);
     instante.value=(i===ultimo?total:i*.15).toFixed(2)+' s';
     cursor.setAttribute('aria-valuetext',instante.value);
     cursor.parentElement.style.setProperty('--pos',i*100/ultimo+'%')
   }
   cursor.value=Math.round(ultimo*.38);
   cursor.oninput=seleccionar;seleccionar();
   if(victoria)chord(true)
 }
 function previa(){
   restaurar();
   pista=Parrilla.trazado(motor.M);circuito=Circuito.construir(motor,pista);
   p=Parrilla.salida();faseNueva('previa');
   panel.innerHTML=`<div class="gpCopa">${g.mejorTiempoGP?crown:''}<span class="kicker">${g.mejorTiempoGP?'Mejor tiempo · '+crono(g.mejorTiempoGP):'Fernando Alonso · 05'}</span>
     <h2>Gran Premio de Reyes</h2>
     <p>Sales en quinta posición. Tienes dos vueltas para ponerte en cabeza y ganar.</p>
     <div class="gpGuia">${giro(1)}<span>Mantén pulsado para girar.<br>El coche acelera solo.</span>${giro(-1)}</div>
     <button id="gpSalir" class="primary">${g.mejorTiempoGP?'Volver a correr':'Ir a la parrilla'}</button>
   </div>`
 }
 function salida(){
   muestras=registro();
   p=Parrilla.salida();cuenta=0;luces=0;resto=0;avisos=0;ultimo=0;
   panel.replaceChildren();faseNueva('luces');
   if(sound&&audio&&!oscilador){
     oscilador=audio.createOscillator();oscilador.type='triangle';volumen=audio.createGain();volumen.gain.value=0;
     oscilador.connect(volumen);volumen.connect(master);oscilador.start()
   }
 }
 function fin(){
   if(volumen)volumen.gain.value=0;
   if(p.puesto===1){
     g.datosGP=muestras;
     g.mejorTiempoGP=min(g.mejorTiempoGP||Infinity,p.t);
     if(ensayoCoches)try{localStorage.setItem(claveCarrera,String(g.mejorTiempoGP));localStorage.setItem(claveCarrera+'-datos',JSON.stringify(muestras))}catch{}
     save();
     telemetria(true);return
   }
   faseNueva('fin');
   tone(50,.52,.11);
   panel.innerHTML=`<div class="gpCopa"><span class="kicker">Gran Premio de Reyes</span>
      <h2>${p.puesto}.º puesto</h2>
      <p class="gpTiempo">${crono(p.t)}</p>
      <p>Frena antes de las curvas cerradas y evita los golpes para recuperar posiciones.</p>
      <button id="gpSalir" class="primary">Reintentar</button>
      ${telemetriaDisponible()?'<button class="text" id="gpConsultar">Ver telemetría</button>':btn('discWalk','Volver al estudio','text','back')}</div>`
 }
 function mapa(c,w,h){
   const k=min(.264,w*.00057,h*.00041),x=w-24-k*310,y=h<=550?81:95;
   c.save();c.translate(x,y);c.scale(k,k);c.translate(10,187);
   c.beginPath();
   for(let j=0;j<pista.largo;j+=4){
     const a=pista.eje[j];c.lineTo(-a.x,-a.z)
   }
   c.closePath();c.lineJoin='round';
   for(const [color,r] of [['#10182bce',6],['#fff4d8',2]]){c.lineWidth=r/k;c.strokeStyle=color;c.stroke()}
   for(const r of [...p.rivales,p]){
     const a=pista.punto(r.d);
     c.beginPath();c.arc(-a.x,-a.z,(r===p?5.5:3.3)/k,0,2*PI);
     c.fillStyle=r===p?'#ffd03c':'#ff716c';c.strokeStyle='#10162a';c.lineWidth=1.6/k;c.stroke();c.fill()
   }
   c.restore()
 }
 function hud(c,w,h){
   const valor=(e,v)=>{if(e.textContent!==v)e.textContent=v};
   valor(puesto,p.puesto+' / 5');valor(vuelta,p.vuelta+' / '+Parrilla.vueltas);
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
       c.shadowColor=c.fillStyle=cuenta>=3?'#5effaf':j<luces?'#ff3b4c':'#354056';c.fill()
     }
   }else if(p.golpe>.22||absLateral()||avisos>0){
     const aviso=p.golpe>.22?'¡Contacto!':absLateral()?'Fuera de pista':'Última vuelta';
     c.font='bold 17px Nun, sans-serif';c.fillStyle='#fff5bc';c.fillText(aviso,w*.5,h*.32)
   }
   c.restore()
 }
 function absLateral(){return Math.abs(p.l)>Parrilla.ancho-.35}
 function frame(dt,w,h,c){
   tiempo+=dt;c.clearRect(0,0,w,h);
   if(fase==='codigo'||fase==='vuelo')return maquetaEnVuelo(w,h,c);
   const teclas=[...mando.values()],freno=teclas.includes(0),dir=+teclas.includes(1)-teclas.includes(-1);
   if(fase==='luces'||fase==='carrera'){
     cuenta+=dt;
     if(fase==='luces'){
       if(cuenta>=3){fase=root.dataset.fase='carrera';tone(84,.48,.15)}
       else if(cuenta>=.3+luces*.5&&luces<5){luces++;tone(58,.174,.15)}
     }
     if(fase==='carrera'){
       const antes=p.vuelta;
       resto+=dt;
       while(resto>=1/120&&!p.meta){
         Parrilla.paso(p,pista,dir,freno,1/120);medir(muestras,p);resto-=1/120
       }
       avisos=max(0,avisos-dt);
       if(antes!==p.vuelta){avisos=1.2;tone(79,.22,.11)}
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
   if(fase==='telemetria')return {mundo:visor,cam};
   return circuito.vista(p,w,h,freno)
 }
 function silencio(){if(volumen)volumen.gain.value=0}
 on(document,'visibilitychange',silencio);
 on(document,'click',()=>{if(dialog.open||!sound)silencio()});
 registerExit();
 const stop=Casa.start('premio',{frame,iniciar});
 cleanup=()=>{
   abort.abort();oscilador?.stop();volumen?.disconnect();stop();restaurar();circuito?.dispose();unregisterExit()
 }
}
