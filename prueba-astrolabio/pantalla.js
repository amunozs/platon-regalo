'use strict';
// Todas las posiciones llegan en minutos de arco enteros. Cada orden
// contiene los dos ejes para poder recuperar una pulsación perdida.
(()=>{
 const $=s=>document.querySelector(s), mapa=$('#atlas'), saludo=$('#saludo'), postal=$('#postal'), pelicula=$('#luz');
 const visor=$('#visor');
 const cifras=Array.from(document.querySelectorAll('.lectura span'));
 const orbe=$('#orbe'),detalle=$('#detalle'),c=detalle.getContext('2d');
 const rad=Math.PI/180,cos=Math.cos,sin=Math.sin,lat0=2626/60*rad,lon0=11.25*rad;
 const corto=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const paso=[0,2.1,6.3,18.9,56.7,170.1,510.3];
 const placas=paso.map((_,i)=>{const a=new Image();a.onload=()=>{if(fase==='atlas')dibujar()};a.src='placa'+i+'.webp';return a});
 if(!visor){
 const paisaje=new Image();paisaje.src='../receiver/postal.webp';
 const e=$('#estrellas').getContext('2d');
 for(let i=1;i<290;i++){
   const x=(i*483.781)%1280,y=(i*i*8.351)%720;
   e.fillStyle=i%6?'#88c7fe80':'#ffe6b7b0';
   e.beginPath();e.arc(x,y,.5+i%7*.12,0,Math.PI*2);e.fill();
   if(i%13===0){e.fillRect(x-4,y-.35,8,.7);e.fillRect(x-.35,y-4,.7,8)}
 }
 }
 let fase='atlas',problema='',n=0,actual=[21,-32,1],origen,meta,comienzo,cuanto,anima=0,previo=-1,globo,gato;
 let vuelta=-1,revision=-1,resuelto=0,tiempoGato=0,envio=0,espera;
 const ok=img=>img.complete&&img.naturalWidth;
 function construir(){
   // Una sola esfera de baja resolución. Los mapas locales son láminas 2D.
   const gl=orbe.getContext('webgl',{antialias:false,alpha:false});
   if(!gl)return false;
   const renderer=new THREE.WebGLRenderer({canvas:orbe,context:gl});
   renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
   const escena=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
   const textura=new THREE.Texture(placas[0]);textura.needsUpdate=true;
   escena.add(new THREE.Mesh(new THREE.SphereGeometry(1,64,40),new THREE.MeshBasicMaterial({map:textura})));
   return (a,b,z)=>{
     cam.zoom=z*1.01;cam.updateProjectionMatrix();
     cam.position.set(3*cos(a)*cos(b),3*sin(a),-3*cos(a)*sin(b));
     cam.up.set(-sin(a)*cos(b),cos(a),sin(a)*sin(b));
     cam.lookAt(0,0,0);renderer.render(escena,cam)
   }
 }
 function dibujar(){
   if(fase!=='atlas')return;
   const [lat,lon,z]=actual,a=lat*rad,b=lon*rad,d=b-lon0;
   const dx=cos(a)*sin(d),dy=sin(lat0)*cos(a)*cos(d)-cos(lat0)*sin(a);
   // Usar solo una lámina que cubra la ventana completa, incluido el borde.
   let k=0;
   if(z>3.7)for(let i=1;i<paso.length;i++){
     if(ok(placas[i])&&(Math.max(Math.abs(dx),Math.abs(dy))+1/z)*paso[i]*.937<.996)k=i
   }
   if(k){
     const u=480*paso[k],r=u/z;
     c.drawImage(placas[k],512+u*dx-r,512+u*dy-r,2*r,2*r,0,0,624,624);
     detalle.hidden=false;orbe.hidden=true;return
   }
   if(!ok(placas[0]))return;
   if(globo===undefined)try{globo=construir()}catch{globo=false}
   if(globo){
     orbe.hidden=false;detalle.hidden=true;globo(a,b,Math.min(4.8,z));return
   }
   // En equipos sin WebGL se recorta una carta plana sin interrumpir el juego.
   orbe.hidden=true;detalle.hidden=false;
   const w=1490*Math.min(z,4.8),x=312-w*(.5+lon/360),y=Math.max(624-w/2,Math.min(0,312-w*(.25-lat/360)));
   for(const i of [-1,0,1])c.drawImage(placas[0],x+i*w,y,w,w/2)
 }
 function seguir(t){
   anima=0;if(fase!=='atlas')return;
   if(t-previo<30){anima=requestAnimationFrame(seguir);return}
   previo=t;
   const f=Math.max(0,Math.min(1,(t-comienzo)/cuanto)),s=f*f*(3-2*f);
   const salto=Math.log(meta[2]/origen[2]),p=Math.abs(salto)<.001?s:Math.expm1(-s*salto)/Math.expm1(-salto);
   actual=[origen[0]+(meta[0]-origen[0])*p,origen[1]+(meta[1]-origen[1])*p,origen[2]*Math.exp(salto*s)];
   dibujar();if(f<1)anima=requestAnimationFrame(seguir)
 }
 function mover(m){
   const {a,b,i}=m,lat=a/60,lon=b/60;
   const piezas=(x,neg,signos)=>[Math.floor(Math.abs(x)/60)+'°',String(Math.abs(x)%60).padStart(2,'0')+'′',signos[Number(x<0||(!x&&neg))]];
   if(!visor)[...piezas(a,m.s,'NS'),...piezas(b,m.o,'EO')].forEach((v,j)=>{
     if(cifras[j].textContent!==v)cifras[j].textContent=v;
     cifras[j].classList.toggle('activo',i===j)
   });
   const d=Math.acos(Math.min(1,Math.max(-1,sin(lat0)*sin(lat*rad)+cos(lat0)*cos(lat*rad)*cos(lon*rad-lon0))));
   const z=Math.min(1440,Math.max(1,.73/Math.max(.0005,d)));
   origen=actual;meta=[lat,lon,z];comienzo=performance.now();
   cuanto=corto?1:Math.min(1080,180+245*Math.abs(Math.log(z/actual[2])));
   cancelAnimationFrame(anima);anima=requestAnimationFrame(seguir);
   clearTimeout(resuelto);
   if(!visor&&a===2626&&b===675)resuelto=setTimeout(mostrarGato,cuanto+720)
 }
 // El mando de la segunda prueba reutiliza solo el visor.
 if(visor){window.ajustarVisor=mover;return}
 function mostrarGato(){
   if(fase!=='atlas')return;
   fase='nariz';tiempoGato=performance.now();mapa.hidden=true;saludo.hidden=false;
   try{if(!gato)gato=portrait($('#gato canvas'),true);gato.gesto('saludo')}
   catch{$('#gato').innerHTML='<img src="../cast/platon.svg" alt="Platón">'}
 }
 function fallo(){
   if(fase!=='video'&&fase!=='cargando')return;
   clearTimeout(espera);pelicula.pause();pelicula.hidden=true;saludo.hidden=false;
   problema='video';fase='nariz'
 }
 function empezar(){
   if(fase!=='nariz'&&fase!=='postal')return;
   if(problema||pelicula.error)pelicula.load();
   problema='';fase='cargando';envio++;
   gato?.tap();clearTimeout(espera);
   espera=setTimeout(fallo,15000);
   pelicula.currentTime=0;
   pelicula.play().catch(fallo)
 }
 pelicula.onplaying=()=>{
   if(!['cargando','video'].includes(fase))return;
   clearTimeout(espera);fase='video';pelicula.hidden=false;saludo.hidden=postal.hidden=true;
 };
 pelicula.onerror=fallo;
 pelicula.onwaiting=()=>{if(fase==='video'){clearTimeout(espera);espera=setTimeout(fallo,16000)}};
 pelicula.onended=()=>{
   if(fase!=='video')return;
   clearTimeout(espera);fase='postal';pelicula.hidden=true;postal.hidden=false
 };
 function inicio(){
   clearTimeout(resuelto);clearTimeout(espera);cancelAnimationFrame(anima);
   pelicula.pause();saludo.hidden=postal.hidden=pelicula.hidden=true;mapa.hidden=false;
   fase='atlas';problema='';revision=-1;actual=[21,-32,1];envio=0
 }
 window.recibirAtlas=m=>{
   if(m.v>vuelta){inicio();vuelta=m.v}
   if(m.v===vuelta&&m.r>revision){
     revision=m.r;
     if(m.orden==='mapa'&&fase==='atlas')mover(m);
     if(m.orden==='ver'&&m.intento===envio)empezar()
   }
   return {fase,problema,envio,v:vuelta,r:revision,lista:fase==='nariz'&&performance.now()-tiempoGato>(corto?0:2100),
     cargado:pelicula.readyState>=2,tiempo:Math.round(pelicula.currentTime),seq:m.seq,ensayo:'astrolabio'}
 };
 window.cerrarAtlas=()=>{inicio();gato?.dispose()};
})();
