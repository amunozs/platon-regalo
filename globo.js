'use strict';
const Atlas=(()=>{
 // Minutos de arco enteros. El libro, el visor y la comprobación comparten la misma referencia.
 const meta=[43*60+46,11*60+15],limites=[90*60,180*60];
 const partes=(n,i)=>[Math.floor(Math.abs(n)/60)+'°',String(Math.abs(n)%60).padStart(2,'0')+'′',
   (i?'EO':'NS')[n<0||Object.is(n,-0)?1:0]];
 const destino=meta.map((n,i)=>partes(n,i).join(' '));
 function pista(){
   return '<div class="geoPista">'+destino.map((texto,i)=>'<div><small>'+(i?'Longitud':'Latitud')+'</small>'+texto+'</div>').join('')+'</div>'
 }
 function mandos(nombre,eje){
   const rueda=(n,label)=>{
     function flecha(sentido){
       const texto=n===2?'Cambiar hemisferio':(sentido>0?'Aumentar ':'Reducir ')+label;
       return `<button data-eje="${eje}" data-rueda="${n}" data-paso="${sentido}" aria-label="${texto} de ${nombre.toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15L12 8L19 15"/></svg></button>`
     }
     return `<div>${flecha(1)}<b></b>${flecha(-1)}</div>`
   };
   return `<div class="geoEje" role="group" aria-label="${nombre}"><small>${nombre}</small>${rueda(0,'grados')}${rueda(1,'minutos')}${rueda(2)}</div>`
 }
 // La escala depende de la distancia de círculo máximo, sin modificar la mira.
 // Todos los niveles intermedios se interpolan en escala logarítmica.
 const niveles=[[0,1440],[2,860],[5,400],[15,114],[40,56],[90,32],[150,19],
   [400,8.4],[900,3.8],[1600,2.4],[3000,1.45],[3750,1]];
 function escala(pos){
   const r=Math.PI/10800;
   const h=Math.sin((pos[0]-meta[0])*r/2)**2+
     Math.cos(pos[0]*r)*Math.cos(meta[0]*r)*Math.sin((pos[1]-meta[1])*r/2)**2;
   const d=12742*Math.asin(Math.sqrt(Math.min(1,h)));
   for(let j=1;j<niveles.length;j++){
     const [a,z]=niveles[j-1],[b,q]=niveles[j];
     if(d<=b)return z*(q/z)**((d-a)/(b-a))
   }
   return 1
 }
 let hallazgo;
 function recoger(){const copia=hallazgo;hallazgo=null;return copia}
 function iniciar(){
   const listo=!!g.coordenadas;
   play.innerHTML='<section class="scene fill atlas">'+exitNav()+
    '<div class="geoEsfera"><canvas aria-label="Bola del mundo" tabindex="0"></canvas>'+
    '<svg class="geoMira" viewBox="-30 -30 60 60" aria-hidden="true"><circle r="15"/><path d="M0 -27V-9M0 9V27M-27 0H-9M9 0H27"/><circle r="3" fill="#b64126"/></svg></div>'+
    '<div class="geoPanel"><div class="geoBarra">'+
     (listo?'<button class="mini geoLibro">'+ico('page')+'Marcapáginas</button>':'')+
     '<div class="geoZoom"><button aria-label="Alejar">−</button><button aria-label="Restablecer zoom"></button><button aria-label="Acercar">+</button></div></div>'+
     '<div class="geoDatos">'+mandos('Latitud',0)+mandos('Longitud',1)+'</div></div></section>';
   registerExit();
   const atlas=$('.atlas'),canvas=$('.geoEsfera canvas'),dibujar=Cartografo.crear(canvas,listo,pedir);
   const cifras=[...atlas.querySelectorAll('.geoEje b')],zoomBotones=atlas.querySelectorAll('.geoZoom button');
   const pos=g.atlas?.slice()||[21*60,-32*60],dedos=new Map(),eventos=new AbortController();
   let raf=0,espera,repite,pulsado,ultimo=0,fin,preciso=false,cerrado=false;
   const signo=n=>n<0||Object.is(n,-0)?-1:1;
   const limitar=(x,a,b)=>Math.max(a,Math.min(x,b));
   let deseado=listo?escala(pos):1,z=1,manual=false,fraccion=pos.slice(),pinza;
   // Las ruedas y el guardado usan minutos enteros. Sólo la cámara recorre
   // los valores intermedios, manteniendo su velocidad entre pulsaciones.
   const vista=[...pos,1],guia=vista.slice();
   function seguir(camara,objetivo,paso,tope){
     const salto=Math.log(objetivo[2]/camara[2]);
     const avance=limitar(salto*paso,-tope,tope);
     // Al alejarse, desplazar el centro sobre todo cuando se ve más terreno.
     // Al acercarse hacer el recorrido inverso, con la misma velocidad visual.
     const t=Math.abs(salto)<1e-6?paso:Math.expm1(-avance)/Math.expm1(-salto);
     camara[0]+=(objetivo[0]-camara[0])*t;
     const dl=objetivo[1]-camara[1];
     camara[1]+=(dl>10800?dl-21600:dl< -10800?dl+21600:dl)*t;
     if(camara[1]>10800)camara[1]-=21600;
     if(camara[1]< -10800)camara[1]+=21600;
     camara[2]*=Math.exp(avance)
   }
   function moverCamara(dt){
     const arrastre=dedos.size===1;
     const [lat,lon]=arrastre?fraccion:pos;
     const objetivo=[lat,lon,arrastre&&listo&&!manual?escala(fraccion):deseado];
     if(motion){
       const k=dedos.size?38:13;
       const medio=-Math.expm1(-k*dt/2);
       seguir(vista,guia,medio,Infinity);
       seguir(guia,objetivo,-Math.expm1(-k*dt),dt*(dedos.size?6:3.1));
       seguir(vista,guia,medio,Infinity);
       const dl=Math.abs(vista[1]-lon);
       const distancia=Math.hypot(vista[0]-lat,Math.min(dl,21600-dl));
       if(Math.abs(Math.log(vista[2]/objetivo[2]))>.00065||distancia*vista[2]>.85)return true
     }
     for(let i=0;i<3;i++)vista[i]=guia[i]=objetivo[i];
     return false
   }
   function guardar(){g.atlas=pos.slice();save()}
   const acierto=()=>listo&&pos.every((v,i)=>v===meta[i]);
   function revelar(){
     if(cerrado||advancing||!acierto()||dedos.size||pulsado||dialog.open||document.hidden)return;
     guardar();advancing=true;solucionTemporal=null;$('#live').className='';
     Disco.pausa();init();
     if(!motion){chime(3);go('ending');return}
     const rect=o=>{
       const b=o.getBoundingClientRect();
       return [(b.x+b.width/2)/innerWidth,(b.y+b.height/2)/innerHeight,b.width/innerWidth,b.height/innerHeight]
     };
     const mapa=document.createElement('canvas');
     mapa.width=canvas.width;mapa.height=canvas.height;mapa.getContext('2d').drawImage(canvas,0,0);
     hallazgo={mapa,calles:dibujar.calles,cuadro:rect(canvas),cifras:cifras.map(rect),tam:parseFloat(getComputedStyle(cifras[3]).fontSize),latitud:partes(meta[0],0),
       numeros:partes(meta[1],1).slice(0,2).map(n=>n.slice(0,-1))};
     go('viaje')
   }
   function pedir(){
     if(!raf&&!cerrado)raf=requestAnimationFrame(frame)
   }
   function frame(ahora){
     raf=0;
     const dt=ultimo?limitar((ahora-ultimo)/1000,.003,.032):1/60;
     const enCurso=moverCamara(dt);
     ultimo=enCurso?ahora:0;
     z=vista[2];
     const moviendo=!!(dedos.size||pulsado||enCurso);
     dibujar(vista,z,moviendo);
     const texto=(z<10?Number(z.toFixed(1)).toLocaleString('es-ES'):Math.round(z))+'×';
     if(zoomBotones[1].textContent!==texto)zoomBotones[1].textContent=texto;
     zoomBotones[0].disabled=deseado<=1;
     zoomBotones[2].disabled=deseado>=1600;
     if(enCurso)pedir();
     if(!moviendo&&acierto()&&!preciso&&!document.hidden){
       preciso=true;fin=setTimeout(()=>{preciso=false;revelar()},motion?290:0)
     }
   }
   function actualizar(){
     clearTimeout(fin);preciso=false;
     pos.forEach((v,i)=>partes(v,i).forEach((s,j)=>cifras[i*3+j].textContent=s));
     canvas.setAttribute('aria-label','Bola del mundo. '+pos.map(partes).map(a=>a.join(' ')).join(', '));
     if(listo){
       if(!manual||acierto())deseado=escala(pos)
     }
     pedir()
   }
   function girar(lat,lon){
     fraccion=[limitar(lat,-5400,5400),lon];
     if(lon>10800||lon< -10800)fraccion[1]=((lon+10800)%21600+21600)%21600-10800;
     const p=fraccion.map(Math.round);
     if(p[0]===pos[0]&&p[1]===pos[1]){pedir();return}
     pos[0]=p[0];pos[1]=p[1];manual=false;actualizar()
   }
   function ampliar(valor){
     if(advancing||pulsado||acierto())return;
     manual=true;deseado=limitar(valor,1,1600);pedir()
   }
   zoomBotones[0].onclick=()=>ampliar(deseado/1.65);
   zoomBotones[1].onclick=()=>{manual=false;deseado=listo?escala(pos):1;pedir()};
   zoomBotones[2].onclick=()=>ampliar(deseado*1.65);
   canvas.onwheel=e=>{e.preventDefault();ampliar(deseado*Math.exp(limitar(-e.deltaY*.0025,-.65,.65)))};
   function distancia(){
     const [a,b]=dedos.values();return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))
   }
   canvas.onpointerdown=e=>{
     if(advancing||pulsado||e.button!==0||dedos.size>=2)return;
     clearTimeout(fin);preciso=false;
     init();canvas.setPointerCapture(e.pointerId);
     dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
     if(dedos.size===2)pinza={d:distancia(),z};
     else fraccion=pos.slice()
   };
   canvas.onpointermove=e=>{
     const p=dedos.get(e.pointerId);if(!p||advancing)return;
     const dx=e.clientX-p.x,dy=e.clientY-p.y;
     p.x=e.clientX;p.y=e.clientY;
     if(dedos.size===2){ampliar(pinza.z*distancia()/pinza.d);return}
     const radio=.4685*Math.min(canvas.clientWidth,canvas.clientHeight)*z;
     const paso=10800/(Math.PI*radio);
     girar(fraccion[0]+dy*paso,fraccion[1]-dx*paso/Math.max(.15,Math.cos(pos[0]*Math.PI/10800)))
   };
   // Tras una pinza, algunos navegadores móviles envían la pulsación
   // completa, pero suprimen el primer click. Respetar el click nativo
   // cuando llega y recuperar sólo un toque corto en el mismo botón.
   let toque,pendiente;
   const escucha={signal:eventos.signal,capture:true};
   document.addEventListener('pointerdown',e=>{
     const b=e.target.closest('.atlas button:not([data-rueda]),#tools button');
     toque=b&&e.pointerType==='touch'&&!dedos.size?{b,x:e.clientX,y:e.clientY,id:e.pointerId}:null
   },escucha);
   document.addEventListener('pointerup',e=>{
     if(!toque||e.pointerId!==toque.id)return;
     const {b,x,y}=toque;toque=null;
     if(Math.hypot(e.clientX-x,e.clientY-y)>10||!b.contains(e.target))return;
     clearTimeout(pendiente);
     pendiente=setTimeout(()=>{
       if(!cerrado&&!dialog.open&&b.isConnected&&b.contains(document.elementFromPoint(x,y)))b.click()
     },140)
   },escucha);
   document.addEventListener('click',()=>clearTimeout(pendiente),escucha);
   function soltarDedo(e){
     if(!dedos.delete(e.pointerId))return;
     fraccion=pos.slice();
     if(!dedos.size){guardar();pedir()}
   }
   canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=soltarDedo;
   canvas.onkeydown=e=>{
     if(advancing||dedos.size||pulsado)return;
     if(['+','=','-'].includes(e.key)){e.preventDefault();ampliar(deseado*(e.key==='-'?1/1.65:1.65));return}
     const paso={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]}[e.key];
     if(!paso)return;
     e.preventDefault();const n=e.shiftKey?1:60;
     girar(pos[0]+paso[0]*n,pos[1]+paso[1]*n);guardar()
   };
   function ajustar(b){
     const {eje,rueda,paso}=b.dataset,i=+eje,n=pos[i],v=Math.abs(n);
     if(rueda==='2')pos[i]=-n;
     else if(rueda==='0')pos[i]=signo(n)*Math.min(limites[i],Math.max(0,Math.floor(v/60)+Number(paso))*60+v%60);
     else if(v<limites[i])pos[i]=signo(n)*(v-v%60+(v%60+Number(paso)+60)%60);
     manual=false;actualizar()
   }
   function soltar(){
     if(!pulsado)return;
     clearTimeout(espera);clearInterval(repite);pulsado=null;guardar();pedir()
   }
   for(const b of atlas.querySelectorAll('[data-rueda]')){
     b.onpointerdown=e=>{
       if(advancing||pulsado||dedos.size||e.button!==0)return;
       init();pulsado=b;b.setPointerCapture(e.pointerId);ajustar(b);
       if(b.dataset.rueda!=='2'&&!acierto())espera=setTimeout(()=>{
         repite=setInterval(()=>{ajustar(b);if(acierto())clearInterval(repite)},86)
       },350)
     };
     b.onlostpointercapture=b.onpointerup=b.onpointercancel=soltar;
     b.onclick=e=>{if(!e.detail&&!advancing&&!pulsado&&!dedos.size){init();ajustar(b);guardar()}}
   }
   if(listo){
     $('.geoLibro').onclick=()=>{if(!advancing)modal('La divina comedia',pista(),btn('close','Volver a la bola'))};
     if(test)solucionTemporal=()=>{soltar();dedos.clear();pos.splice(0,2,...meta);manual=false;actualizar()}
   }
   dialog.addEventListener('close',pedir,{signal:eventos.signal});
   window.addEventListener('blur',soltar,{signal:eventos.signal});
   document.addEventListener('visibilitychange',()=>{if(document.hidden){dedos.clear();soltar();guardar()}else{ultimo=0;pedir()}},{signal:eventos.signal});
   resizeWorld=pedir;
   actualizar();
   cleanup=()=>{
     cerrado=true;eventos.abort();clearTimeout(pendiente);clearTimeout(fin);clearTimeout(espera);clearInterval(repite);
     cancelAnimationFrame(raf);dibujar.cerrar?.();unregisterExit()
   }
 }
 return {destino,pista,iniciar,recoger}
})();
function globo(){Atlas.iniciar()}
