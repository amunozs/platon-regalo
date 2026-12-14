'use strict';
// La escena conserva la maqueta de la balda y la devuelve al salir.
// Sólo se carga el circuito al desbloquear la parrilla.
function premio(){
 const {min,max,PI}=Math;
 // La recompensa se podrá leer también al volver tras ganar.
 const pistaGanada='';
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
 let tiempo=0,resto=0,cuenta=0,luces=0,avisos=0,ultimo=0;
 const mando=new Map();
 function faseNueva(f){
   fase=root.dataset.fase=f;
   form.hidden=f!=='codigo';
   panel.hidden=!['previa','fin'].includes(f);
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
   if((e.key==='Enter'||e.code==='Space')&&!panel.hidden&&e.target===document.body){e.preventDefault();salida();return}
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
 on(panel,'click',e=>{if(e.target.closest('#gpSalir')){init();salida()}});
 function iniciar(datos){
   motor=datos;
   const {maqueta,M}=motor;
   soporte=maqueta.parent;
   origen=maqueta.position.clone();
   visor=new M.Scene();cam=new M.PerspectiveCamera(42,1,.005,15);
   if(g.parrilla)previa();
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
 function previa(){
   restaurar();
   pista=Parrilla.trazado(motor.M);circuito=Circuito.construir(motor,pista);
   p=Parrilla.salida();faseNueva('previa');
   panel.innerHTML=`<div class="gpCopa">${g.pole?crown:''}<span class="kicker">${g.pole?'Mejor tiempo · '+crono(g.pole):'Fernando Alonso · 05'}</span>
     <h2>Gran Premio de Reyes</h2>
     ${g.pole&&pistaGanada?'<p>'+pistaGanada+'</p>':''}
     <p>Sales en quinta posición. Tienes dos vueltas para ponerte en cabeza y ganar.</p>
     <div class="gpGuia">${giro(1)}<span>Mantén pulsado para girar.<br>El coche acelera solo.</span>${giro(-1)}</div>
     <button id="gpSalir" class="primary">${g.pole?'Volver a correr':'Ir a la parrilla'}</button>
   </div>`
 }
 function salida(){
   p=Parrilla.salida();cuenta=0;luces=0;resto=0;avisos=0;ultimo=0;
   panel.replaceChildren();faseNueva('luces');
   if(sound&&audio&&!oscilador){
     oscilador=audio.createOscillator();oscilador.type='triangle';volumen=audio.createGain();volumen.gain.value=0;
     oscilador.connect(volumen);volumen.connect(master);oscilador.start()
   }
 }
 function fin(){
   faseNueva('fin');
   if(volumen)volumen.gain.value=0;
   const victoria=p.puesto===1;
   if(victoria){g.pole=min(g.pole||Infinity,p.t);save();chord(true)}
   else tone(50,.52,.11);
   panel.innerHTML=`<div class="gpCopa"><span class="kicker">Gran Premio de Reyes</span>
      ${victoria?crown:''}<h2>${victoria?'¡Victoria!':p.puesto+'.º puesto'}</h2>
      <p class="gpTiempo">${crono(p.t)}</p>
      ${victoria?'<div class="gpPremio">'+ico('paw')+'<span>'+(pistaGanada||'Gran Premio superado')+'</span></div>':'<p>Frena antes de las curvas cerradas y evita los golpes para recuperar posiciones.</p>'}
      <button id="gpSalir" class="${victoria?'text':'primary'}">${victoria?'Volver a correr':'Reintentar'}</button>
      ${btn('discWalk','Volver al estudio',victoria?'primary':'text','back')}</div>`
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
         Parrilla.paso(p,pista,dir,freno,1/120);resto-=1/120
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
