'use strict';

const Calendario=(()=>{
 const x=3.665,y=1.53,z=-2.738;
 const ancho=.335,alto=.418;
 const escala=ancho/alto;
 const llegada=5.7;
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
 // Tiempo, posición, rumbo e inclinación en grados. La mirada anticipa las
 // curvas. El rumbo es continuo, incluso al pasar junto al marco de la puerta.
 const recorrido=[
   [0,     .66,1.41,  .77, 74,15],
   [ .88, -.42,1.41,-1.34,-10, 2],
   [1.50,-1.02,1.43,-2.98, 12, 0],
   [1.84, -.83,1.45,-3.69, 64, 0],
   [2.26,  .23,1.46,-3.88, 88, 0],
   [2.99, 2.45,1.48,-3.84,108, 0],
   [3.36, 3.04,1.49,-3.47,151, 0],
   [3.80, 3.12,1.51,-2.54,139, 0],
   [4.23, 3.24,1.53,-1.77, 77, 0],
   [4.68, 3.49,1.54,-1.42, 16,-.5],
   [5.06, 3.63,1.54,-1.52,  2,-.5],
   [llegada,x,y,z,0,0]
 ];
 // Hermite con la misma velocidad a ambos lados de cada marca. Sólo se
 // frena por completo en los extremos y al invertir el sentido de un eje.
 function pendiente(i,eje){
   const a=recorrido[i-1],b=recorrido[i],c=recorrido[i+1];
   if(!a||!c)return 0;
   const antes=(b[eje]-a[eje])/(b[0]-a[0]),despues=(c[eje]-b[eje])/(c[0]-b[0]);
   return antes*despues>0?2*antes*despues/(antes+despues):0
 }
 function camara(M,cam,t,W,H){
   const alturaPantalla=Math.min(H*.74,W*.87/escala);
   const fov=H>W?53:43;
   const distancia=alto*H/(2*alturaPantalla*Math.tan(fov*Math.PI/360));
   recorrido[recorrido.length-1][3]=z+distancia;
   t=Math.max(0,Math.min(llegada,t));
   const i=Math.max(1,recorrido.findIndex(p=>p[0]>=t));
   const a=recorrido[i-1],b=recorrido[i],dt=b[0]-a[0],u=(t-a[0])/dt;
   function valor(eje){
     const v0=pendiente(i-1,eje),v1=pendiente(i,eje);
     return a[eje]+(b[eje]-a[eje])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*v0-u*v1)
   }
   cam.position.set(valor(1),valor(2),valor(3));
   cam.rotation.set(valor(5)*Math.PI/180,-valor(4)*Math.PI/180,0,'YXZ');
   cam.fov=fov;
 }
 function febrero(c){
   hoja(c,2);
   for(const dia of fechasViaje)anillo(c,dia,1)
 }
 return {hoja,febrero,preparar,mostrar,camara,llegada,fechasViaje,escala}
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
