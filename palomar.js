'use strict';
// Los índices siempre se leen desde el salón, de izquierda a derecha.
const Palomar=(()=>{
 const puestos=[-.68,-.34,0,.34,.68];
 const punto={x:-.19,y:0,z:2.16,yaw:Math.PI,angle:0,pitch:.36};
 const mover=(i,lado)=>i+(lado==='izq'?-1:1);
 function ronda(numero,inicio,azar=Math.random){
   let indice=inicio;
   const tramos=[];
   const paso=(tipo,segundos,lado=null)=>{
     tramos.push({tipo,segundos,lado,indice});
   };
   paso('ocultar',.66);
   for(let i=0;i<numero;i++){
     paso('paseo',i===0?1.86:1.28);
     // Solo se puede ir una de las de los extremos. La mensajera se queda.
     const lado=indice===4||indice>0&&azar()<.5?'izq':'der';
     paso('salir',.83,lado);
     paso('hueco',.78,lado);
     paso('entrar',.89,lado);
     indice=mover(indice,lado);
   }
   paso('paseo',1.45);
   paso('parar',.34);
   return {inicio,numero,tramos,fin:indice}
 }
 // Dos caminantes iguales que rebotan equivalen a trayectorias que se
 // atraviesan y se reordenan. Sumamos el ancho de cada ave al reconstruirlas.
 function caminar(t,ritmo){
   const margen=.27,ancho=.68-2*margen;
   const rayos=puestos.map((x,i)=>{
     const v=x-(i-2)*margen+(i%2===0?1:-1)*t*ritmo*(1+.14*i);
     const f=(v+ancho)/(2*ancho);
     return ancho*(1-2*Math.abs(f-2*Math.floor(f/2)-1))
   });
   return rayos.sort((a,b)=>a-b).map((x,i)=>x+(i-2)*margen)
 }
 return {puestos,punto,ronda,caminar}
})();
if(typeof module!=='undefined')module.exports=Palomar;
