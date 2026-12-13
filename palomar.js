'use strict';
// Cada modelo conserva su identidad durante toda la ronda. Las filas contienen
// el puesto de cada ave, de modo que incluso las dos parejas pueden cruzarse.
const Palomar=(()=>{
 const puestos=[-.68,-.34,0,.34,.68];
 const punto={x:-.19,y:0,z:2.16,yaw:Math.PI,angle:0,pitch:.36};
 const individuales=[[0,1],[1,2],[2,3],[3,4],[0,2],[1,3],[2,4]];
 const dobles=[[[0,1],[2,3]],[[1,2],[3,4]],[[0,1],[3,4]],[[0,2],[3,4]],[[0,1],[2,4]]];
 const suave=p=>p*p*(3-2*p);
 const limite=p=>Math.max(0,Math.min(p,1));
 function ronda(numero,inicio,azar=Math.random){
   const elegir=lista=>lista[Math.floor(azar()*lista.length)];
   const tramos=[];
   let fila=puestos.map((_,i)=>i),anterior=[];
   function paso(tipo,segundos,pares=[]){
     const desde=fila,altas=[];
     const hasta=desde.slice();
     for(const [a,b] of pares){
       const i=desde.indexOf(a),j=desde.indexOf(b);
       hasta[i]=b;hasta[j]=a;
       altas.push(azar()<.5?i:j)
     }
     tramos.push({tipo,segundos,desde,hasta,altas});
     anterior=pares;fila=hasta
   }
   paso('ocultar',.74);
   // Las parejas simultáneas ocupan intervalos distintos. Evitar deshacer
   // el movimiento anterior o dejar a la mensajera quieta demasiado tiempo.
   const cambios=[0,5,6,5][numero];
   let pausa=0;
   for(let j=0;j<cambios;j++){
     const x=fila[inicio];
     const participa=par=>par.includes(x);
     const obligar=j===0||pausa>0||j===cambios-1&&x===inicio;
     const diferente=par=>!anterior.some(([a,b])=>par[0]===a&&par[1]===b);
     const opciones=individuales.filter(par=>diferente(par)&&(!obligar||participa(par)));
     let pares;
     if(numero>1&&j!==2){
       const grupos=dobles.filter(grupo=>grupo.every(diferente)&&(!obligar||grupo.some(participa)));
       if(grupos.length)pares=elegir(grupos)
     }
     if(!pares){
       const cortas=opciones.filter(([a,b])=>b-a===1);
       pares=[elegir(numero===1&&j<2&&cortas.length?cortas:opciones)]
     }
     pausa=pares.some(participa)?0:pausa+1;
     const duracion=[0,1.14,.91,.76][numero]-.035*j;
     paso('salto',duracion+(pares.some(([a,b])=>b-a===2)?.13:0),pares)
   }
   if(numero===3){
     // Una única salida en bandada. Cambian de sitio en el aire antes de
     // bajar juntas. Cada pasada deja libre un extremo diferente.
     const ala=azar()<.5?0:1;
     paso('subir',.92);
     const pasadas=azar()<.5?2:4;
     for(let i=0;i<pasadas;i++){
       const a=(i+ala)%2;
       paso('cruce',.77,[[a,a+1],[a+2,a+3]])
     }
     paso('bajar',1.03)
   }
   paso('parar',.49);
   return {inicio,numero,tramos,fin:fila[inicio]}
 }
 // En los saltos bajos las aves avanzan a ras de la barandilla. Las otras
 // dibujan un arco por detrás. Cada cruce se separa en altura y profundidad.
 function vuelo(etapa,id,p){
   const {tipo,desde,hasta,altas}=etapa;
   const a=desde[id],b=hasta[id];
   const alto=altas.includes(id),signo=Math.sign(b-a);
   const grupo=tipo==='subir'||tipo==='cruce'||tipo==='bajar';
   const q=limite(p);
   const desfase=.055*Math.abs(a-2);
   const u=tipo==='subir'?limite((q-desfase)/(1-desfase)):tipo==='bajar'?limite(q/(1-desfase)):q;
   const aire=tipo==='subir'?suave(u):tipo==='bajar'?1-suave(u):tipo==='cruce'?1:0;
   const f=signo?suave(limite((u-.053)/.894)):0;
   const arco=signo?Math.sin(u*Math.PI)**1.22:0;
   const x=(puestos[a]+(puestos[b]-puestos[a])*f)*(1+.23*aire);
   const y=grupo?.73*aire+arco*(alto?.295:-.234)+.07*aire*Math.sin(2*Math.PI*u):
      arco*(Math.abs(b-a)===2?(alto?.795:.355):(alto?.51:.106));
   const z=-.93*aire+arco*(alto?-.34:.151);
   const ala=grupo?Math.min(1,aire*3):Math.min(1,arco*2.7)*(alto?.91:.49);
   return {x,y,z,ala,giro:signo*arco*1.25,aire}
 }
 return {puestos,punto,ronda,vuelo}
})();
if(typeof module!=='undefined')module.exports=Palomar;
