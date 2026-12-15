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
 // Carta cilíndrica dibujada una vez, sin peticiones a servicios de mapas.
 const W=2160,H=W/2;
 function carta(){
   const base=document.createElement('canvas');base.width=W;base.height=H;
   const c=base.getContext('2d');
   const color=(a,b,d)=>{const t=c.createLinearGradient(0,0,0,H);t.addColorStop(0,a);t.addColorStop(.52,b);t.addColorStop(1,d);return t};
   c.fillStyle=color('#15394f','#227581','#123349');c.fillRect(0,0,W,H);
   const p=new Path2D();
   for(const pol of Costas)for(const ring of pol){
     for(let j=0;j<ring.length;j+=2){
       const x=ring[j]*.06+W/2,y=H/2-ring[j+1]*.06;
       if(j)p.lineTo(x,y);else p.moveTo(x,y)
     }
     p.closePath()
   }
   c.lineJoin='round';
   for(const [w,ink] of [[15,'#a8ece51f'],[7,'#c7fcde57'],[3,'#57392b']]){
     c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)
   }
   c.fillStyle=color('#e1b779','#e5bd7b','#c29260');c.fill(p,'evenodd');
   c.save();c.clip(p,'evenodd');c.strokeStyle='#ffebb6';c.lineWidth=5;c.stroke(p);
   c.strokeStyle='#92572c35';c.lineWidth=1;
   for(let j=-H;j<W;j+=6){c.beginPath();c.moveTo(j,0);c.lineTo(j+H,H);c.stroke()}
   c.restore();
   for(let axis=0;axis<2;axis++){
     const max=axis?H:W;
     for(let n=0;n<=max;n+=90){
       c.fillStyle='#061b298f';c.fillRect(axis?0:n-1,axis?n-1:0,axis?W:2,axis?2:H);
       c.fillStyle=n===max/2?'#fff5bfc9':'#f2e1b57a';c.fillRect(axis?0:n,axis?n:0,axis?W:1,axis?1:H)
     }
   }
   const pixels=c.getImageData(0,0,W,H).data;
   let seed=314;
   for(let j=0;j<pixels.length;j+=4){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const v=(seed>>>27)-15;
     pixels[j]+=v;pixels[j+1]+=v;pixels[j+2]+=v
   }
   return new Uint32Array(pixels.buffer)
 }
 // Proyección ortográfica inversa. La intersección central siempre es la posición leída.
 function proyector(lienzo){
   const mapa=carta(),ctx=lienzo.getContext('2d'),rad=Math.PI/10800;
   function disco(d){
     const imagen=ctx.createImageData(d,d),out=new Uint32Array(imagen.data.buffer);
     const z=new Float32Array(d*d);
     for(let j=0,k=0;j<d;j++)for(let i=0;i<d;i++,k++){
       const x=(2*i+1)/d-1,y=1-(2*j+1)/d;
       z[k]=Math.sqrt(Math.max(0,1-x*x-y*y))
     }
     return (lat,lon)=>{
       const a=Math.sin(lat*rad),b=Math.cos(lat*rad),meridiano=W*1.5+lon/10,escala=H/Math.PI;
       for(let j=0,k=0;j<d;j++){
         const y=1-(2*j+1)/d;
         for(let i=0;i<d;i++,k++){
           if(!z[k])continue;
           const u=Math.floor(meridiano+Math.atan2((2*i+1)/d-1,z[k]*b-y*a)*escala)%W;
           const v=Math.floor(H/2-Math.asin(Math.max(-1,Math.min(1,y*b+z[k]*a)))*escala);
           out[k]=mapa[Math.min(H-1,v)*W+u]
         }
       }
       if(lienzo.width!==d)lienzo.width=lienzo.height=d;
       ctx.putImageData(imagen,0,0)
     }
   }
   const mover=disco(281),reposo=disco(601);
   return (p,rapido)=>(rapido?mover:reposo)(...p)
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
 function iniciar(){
   const listo=!!g.coordenadas;
   play.innerHTML=`<section class="scene fill atlas">${exitNav()}
     <div class="geoMarco"><div class="geoEsfera">
       <canvas aria-label="Bola del mundo" tabindex="0"></canvas>
       <div class="geoLuz"></div>
       <svg class="geoMira" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="13"/><path d="M26 2V18M26 34V50M2 26H18M34 26H50"/><circle fill="#be4521" cx="26" cy="26" r="3"/></svg>
     </div><span>N</span><span>E</span><span>S</span><span>O</span></div>
     <div class="geoPanel"><div class="geoDatos">${mandos('Latitud',0)}${mandos('Longitud',1)}</div>
     ${listo?`<div class="geoBotones"><button class="mini geoLibro">${ico('page')}Marcapáginas</button><button class="primary geoConfirmar">Confirmar</button></div>`:''}</div>
   </section>`;
   registerExit();
   const atlas=$('.atlas'),canvas=$('.geoEsfera canvas'),dibujar=proyector(canvas);
   const cifras=[...atlas.querySelectorAll('.geoEje b')];
   let pos=g.atlas?.slice()||[21*60,-32*60],arrastre,raf,espera,repite,pulsado;
   const signo=n=>n<0||Object.is(n,-0)?-1:1;
   function guardar(){g.atlas=pos.slice();save()}
   function pintar(rapido=false){
     cancelAnimationFrame(raf);
     raf=requestAnimationFrame(()=>dibujar(pos,rapido));
     pos.forEach((v,i)=>partes(v,i).forEach((s,j)=>cifras[i*3+j].textContent=s));
     canvas.setAttribute('aria-label','Bola del mundo. '+pos.map(partes).map(a=>a.join(' ')).join(', '));
     atlas.classList.remove('fallo')
   }
   function girar(lat,lon){
     pos=[Math.round(Math.max(-5400,Math.min(5400,lat))),Math.round(lon)];
     while(pos[1]>10800)pos[1]-=21600;
     while(pos[1]<-10800)pos[1]+=21600;
     pintar(true)
   }
   canvas.onpointerdown=e=>{
     if(advancing||arrastre||pulsado||e.button!==0)return;
     canvas.setPointerCapture(e.pointerId);
     arrastre={x:e.clientX,y:e.clientY,id:e.pointerId,inicio:pos,escala:7200/canvas.getBoundingClientRect().width}
   };
   canvas.onpointermove=e=>{
     if(arrastre?.id!==e.pointerId||advancing)return;
     const {x,y,inicio,escala}=arrastre;
     girar(inicio[0]+(e.clientY-y)*escala,inicio[1]-(e.clientX-x)*escala)
   };
   canvas.onlostpointercapture=e=>{
     if(arrastre?.id!==e.pointerId)return;
     arrastre=null;pintar();guardar()
   };
   canvas.onkeydown=e=>{
     const paso={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]}[e.key];
     if(!paso||advancing)return;
     e.preventDefault();const n=e.shiftKey?1:60;
     girar(pos[0]+paso[0]*n,pos[1]+paso[1]*n);pintar();guardar()
   };
   function ajustar(b){
     const {eje,rueda,paso}=b.dataset,i=+eje,n=pos[i],v=Math.abs(n);
     if(rueda==='2')pos[i]=-n;
     else if(rueda==='0')pos[i]=signo(n)*Math.min(limites[i],Math.max(0,Math.floor(v/60)+Number(paso))*60+v%60);
     else if(v<limites[i])pos[i]=signo(n)*(v-v%60+(v%60+Number(paso)+60)%60);
     pintar(true)
   }
   function soltar(){
     if(!pulsado)return;
     clearTimeout(espera);clearInterval(repite);pulsado=null;pintar();guardar()
   }
   for(const b of atlas.querySelectorAll('[data-rueda]')){
     b.onpointerdown=e=>{
       if(advancing||pulsado||arrastre||e.button!==0)return;
       pulsado=b;b.setPointerCapture(e.pointerId);ajustar(b);
       if(b.dataset.rueda!=='2')espera=setTimeout(()=>{repite=setInterval(()=>ajustar(b),75)},360)
     };
     b.onlostpointercapture=soltar;
     b.onclick=e=>{if(!e.detail&&!advancing){ajustar(b);pintar();guardar()}}
   }
   function confirmar(){
     if(advancing||!g.coordenadas||arrastre||pulsado)return;
     init();
     if(!meta.every((n,i)=>pos[i]===n)){
       atlas.classList.remove('fallo');void atlas.offsetWidth;atlas.classList.add('fallo');
       tone(48,.38,.09);toast('El punto no coincide con el marcapáginas.',1800);return
     }
     advancing=true;solucionTemporal=null;$('#live').className='';
     atlas.classList.add('acierto');chime(3);const r=canvas.getBoundingClientRect();
     sparks(r.x+r.width/2,r.y+r.height/2,46);
     delay=setTimeout(()=>go(motion?'viaje':'ending'),motion?1050:150)
   }
   if(listo){
     $('.geoLibro').onclick=()=>{if(!advancing)modal('La divina comedia',pista(),btn('close','Volver a la bola'))};
     $('.geoConfirmar').onclick=confirmar;
     if(test)solucionTemporal=()=>{pos=meta.slice();pintar();confirmar()}
   }
   pintar();
   cleanup=()=>{clearTimeout(espera);clearInterval(repite);cancelAnimationFrame(raf);unregisterExit()}
 }
 return {destino,pista,iniciar}
})();
function globo(){Atlas.iniciar()}
