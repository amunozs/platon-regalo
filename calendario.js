'use strict';

const Calendario=(()=>{
 const x=3.665,y=1.53,z=-2.738;
 const ancho=.335,alto=.418;
 const escala=ancho/alto;
 const llegada=6.9;
 const fechasViaje=[11,12,13,14,15];
 const meses=['Diciembre','Enero','Febrero'];
 const empezar=[Date.UTC(2026,11,1),Date.UTC(2027,0,1),Date.UTC(2027,1,1)];
 const diasMes=[31,31,28];
 const dias=['L','M','X','J','V','S','D'];
 const limite=t=>Math.max(0,Math.min(1,t));
 const suave=t=>{const a=limite(t);return a*a*(3-2*a)};
 const inicio=mes=>(new Date(empezar[mes]).getUTCDay()+6)%7;
 function casilla(mes,dia){
   const indice=inicio(mes)+dia-1;
   return [11+(indice%7)*13,56+Math.floor(indice/7)*7.2]
 }
 function hoja(c,mes){
   c.fillStyle='#f6ead1';c.fillRect(0,0,100,100);
   const cielo=c.createLinearGradient(0,6,0,37);
   cielo.addColorStop(0,['#442d46','#415168','#39585b'][mes]);
   cielo.addColorStop(1,['#bd774f','#b18a75','#9a8f69'][mes]);
   c.fillStyle=cielo;c.fillRect(4,6,92,32);
   c.fillStyle='#f3d9a3';c.beginPath();c.arc(72,16,5.1,0,2*Math.PI);c.fill();
   for(let capa=0;capa<3;capa++){
     c.fillStyle=['#35404c','#263742','#1c2a34'][capa];
     c.beginPath();c.moveTo(4,38);c.lineTo(4,28+capa*2.7);
     for(let i=0;i<=23;i++){
       const p=i/23;
       c.lineTo(4+92*p,28+capa*2.7+Math.sin(11*p+2*capa)*2.1+Math.cos(29*p+capa)*1.1)
     }
     c.lineTo(96,38);c.closePath();c.fill();
   }
   c.strokeStyle='#eeddbe';c.lineWidth=.25;c.lineCap='round';
   for(const [x,y,a] of [[22,17,3.8],[34,21,2.1],[28,14,1.9]]){
     c.beginPath();c.moveTo(x-a,y);c.quadraticCurveTo(x-a*.5,y-a*.6,x,y+.55);
     c.quadraticCurveTo(x+a*.5,y-a*.6,x+a,y);c.stroke()
   }
   c.fillStyle='#342d2a';c.textAlign='center';c.textBaseline='middle';
   c.font='bold 6px Georgia, serif';c.fillText(meses[mes].toUpperCase(),50,43.9);
   c.font='2.9px sans-serif';c.fillText(String(mes===0?2026:2027),50,49);
   c.fillStyle='#73614f';c.font='2.9px sans-serif';
   dias.forEach((dia,i)=>c.fillText(dia,11+i*13,54));
   c.strokeStyle='#c2ab8b';c.lineWidth=.12;
   for(let i=0;i<6;i++){
     c.beginPath();c.moveTo(4.5,56+i*7.2);c.lineTo(95.5,56+i*7.2);c.stroke()
   }
   c.font='4.4px Georgia, serif';
   for(let dia=1;dia<=diasMes[mes];dia++){
     const [x,y]=casilla(mes,dia);
     c.fillStyle=(inicio(mes)+dia-1)%7>4?'#8f4736':'#362e28';
     c.fillText(String(dia),x,y+3.6)
   }
   c.fillStyle='#a18b71';
   for(let i=0;i<15;i++)c.fillRect(15+i*5,1.5,.57,2.6);
 }
 function preparar(){
   return meses.map((_,mes)=>{
     const papel=document.createElement('canvas');
     papel.width=560;papel.height=Math.round(papel.width/escala);
     const c=papel.getContext('2d');c.scale(papel.width/100,papel.height/100);hoja(c,mes);
     return papel
   })
 }
 function anillo(c,dia,progreso){
   const [x,y]=casilla(2,dia);
   const t=limite(progreso),n=Math.ceil(38*t);
   const trazo=(paso)=>{
     const a=paso*6.66-.82;
     const r=1+.027*Math.sin(a*5+dia)+.021*Math.cos(a*11);
     return [x+4.43*r*Math.cos(a)+.21*Math.sin(a),y+3.61+2.92*r*Math.sin(a)]
   };
   c.strokeStyle='#233f82';c.lineWidth=.44;c.lineJoin='round';c.lineCap='round';
   c.beginPath();c.moveTo(...trazo(0));
   for(let j=1;j<=n;j++)c.lineTo(...trazo(Math.min(t,j/38)));
   c.stroke();
   return trazo(t)
 }
 function boli(c,x,y,angulo){
   c.save();c.translate(x,y);c.rotate(angulo);
   c.fillStyle='#2e303c3d';c.beginPath();c.ellipse(17,2.1,14,1.1,-.04,0,Math.PI*2);c.fill();
   c.fillStyle='#d5cec2';
   c.beginPath();c.moveTo(0,0);c.lineTo(5,-1.34);c.lineTo(5,1.32);c.closePath();c.fill();
   const cuerpo=c.createLinearGradient(0,-1.42,0,1.42);
   cuerpo.addColorStop(0,'#274c86');cuerpo.addColorStop(.24,'#5989be');cuerpo.addColorStop(.68,'#254a88');cuerpo.addColorStop(1,'#193052');
   c.fillStyle=cuerpo;c.beginPath();c.roundRect(5,-1.41,31,2.82,[0,1,1,0]);c.fill();
   c.fillStyle='#8fd2fa';c.fillRect(28,-1.12,6.6,.37);
   c.restore()
 }
 function mostrar(c,paginas,tiempo){
   c.clearRect(0,0,100,100);
   const vuelta=tiempo<.24?0:tiempo<1.37?1:2;
   const paso=vuelta===1?suave((tiempo-.24)/.78):vuelta===2?suave((tiempo-1.37)/.78):1;
   c.drawImage(paginas[vuelta],0,0,100,100);
   if(paso<1){
     const imagen=paginas[vuelta-1];
     const altura=100*(1-paso)**1.39;
     c.save();
     c.shadowColor='#25203977';c.shadowBlur=13;c.shadowOffsetY=11;
     c.drawImage(imagen,0,0,100,altura);
     c.restore();
     const curva=c.createLinearGradient(0,altura*.58,0,altura);
     curva.addColorStop(0,'#754a1700');curva.addColorStop(1,'#5e422669');
     c.fillStyle=curva;c.fillRect(0,0,100,altura)
   }
   let punta=null;
   for(const [i,dia] of fechasViaje.entries()){
     const trazo=(tiempo-2.52-i*.68)/.49;
     if(trazo<0)break;
     const punto=anillo(c,dia,trazo);
     if(trazo<1)punta=punto;
     else if(trazo<1.37&&i<fechasViaje.length-1){
       const [nx,ny]=casilla(2,fechasViaje[i+1]);
       const u=suave((trazo-1)/.37);
       punta=[punto[0]+(nx+3.0-punto[0])*u,punto[1]+(ny+.94-punto[1])*u-2*Math.sin(Math.PI*u)]
     }
   }
   if(punta)boli(c,...punta,-.61+.055*Math.sin(tiempo*5));
 }
 function camara(M,cam,t,W,H){
   const alturaPantalla=Math.min(H*.74,W*.87/escala);
   const fov=H>W?53:43;
   const distancia=alto*H/(2*alturaPantalla*Math.tan(fov*Math.PI/360));
   const recorrido=[
     [0,[.66,1.41,.77],[2.12,1.81,.34]],
     [1.32,[-.54,1.41,-1.68],[-1.07,1.41,-3.69]],
     [2.28,[-1.07,1.43,-2.61],[-.92,1.42,-3.96]],
     [3.19,[-1.07,1.46,-3.88],[.67,1.47,-3.81]],
     [4.57,[2.90,1.48,-3.88],[3.16,1.49,-2.44]],
     [5.50,[3.16,1.53,-2.46],[3.53,1.51,-1.87]],
     [6.19,[3.48,1.54,-1.48],[x,y,z]],
     [llegada,[x,y,z+distancia],[x,y,z]]
   ];
   let i=recorrido.findIndex(([seg])=>seg>=t);
   if(i<0)i=recorrido.length-1;
   const [a,p,q]=recorrido[Math.max(0,i-1)], [b,r,s]=recorrido[i];
   const k=b===a?0:suave((t-a)/(b-a));
   cam.position.set(...p).lerp(new M.Vector3(...r),k);
   cam.lookAt(new M.Vector3(...q).lerp(new M.Vector3(...s),k));
   cam.fov=fov;
 }
 return {hoja,preparar,mostrar,camara,llegada,fechasViaje,escala}
})();

function calendario(){
 play.innerHTML=`<section class="scene fill calendario">
   <div id="immersive"></div>
   <canvas id="hojaViaje" width="560" height="699" hidden aria-hidden="true"></canvas>
   <div class="vueltaCalendario" hidden>
     <p class="srCalendario" role="status">Del 11 al 15 de febrero de 2027</p>
     ${circle('discWalk','back','Volver al salón')}
   </div>
 </section>`;
 const paginas=Calendario.preparar();
 const hoja=$('#hojaViaje'),c=hoja.getContext('2d'),vuelta=$('.vueltaCalendario');
 c.scale(hoja.width/100,hoja.height/100);
 let anterior=-1;
 function frame(t){
   const paso=t-Calendario.llegada;
   if(paso<0)return;
   hoja.hidden=false;
   if(anterior<0||anterior<6.05)Calendario.mostrar(c,paginas,Math.min(6.07,paso));
   if(motion){
     for(const [umbral,i] of [[.28,0],[1.40,1],[2.52,2],[5.75,3]]){
       if(anterior<umbral&&paso>=umbral)tone([49,53,64,76][i],i<2?.37:1.75,i<2?.045:.079)
     }
   }
   if(paso>=6.05&&vuelta.hidden){
     vuelta.hidden=false;
     g.calendarioVisto=true;save()
   }
   anterior=paso;
 }
 registerExit();
 const stop=Casa.start('calendario',{frame});
 cleanup=()=>{stop();unregisterExit()}
}
