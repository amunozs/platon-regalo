'use strict';
// Los patrones indican a qué puesto vuela cada paloma de izquierda a derecha.
// Un dígito sigue a la misma ave hasta que termina el cruce.
const Palomar=(()=>{
 const puestos=[-.68,-.34,0,.34,.68];
 const punto={x:-.19,y:0,z:2.16,yaw:Math.PI,angle:0,pitch:.36};
 const parejas=['10234','02134','01324','01243'];
 const dobles=['10324','02143','10243'];
 const relevos=['12034','20134','02314','03124','01342','01423'];
 const cinco=['12043','20143','10342','10423'];
 const barridos=['23401','34012','12340','40123'];
 const niveles=[
   {saltos:8,ritmo:.56},
   {saltos:11,ritmo:.425},
   {saltos:6,ritmo:.367,cruces:7},
   {saltos:6,ritmo:.367,cruces:11}
 ];
 const total=niveles.length;
 const suave=p=>p*p*(3-2*p);
 const limite=p=>Math.max(0,Math.min(p,1));

 function ronda(numero,inicio,azar=Math.random){
   const {saltos,ritmo,cruces:minCruces}=niveles[numero-1];
   const ultima=numero===total;
   const elegir=lista=>lista[Math.floor(azar()*lista.length)];
   const tramos=[];
   let fila=puestos.map((_,i)=>i),quieta=false,anterior='';
   function paso(tipo,segundos,patron='01234',amago=null){
     const desde=fila,hasta=desde.map(x=>+patron[x]);
     const sentido=azar()<.5?1:-1;
     const altas=desde.flatMap((x,id)=>(hasta[id]-x)*sentido>0?[id]:[]);
     tramos.push({tipo,segundos,desde,hasta,altas,amago});
     anterior=patron;quieta=desde[inicio]===hasta[inicio];fila=hasta
   }
   function mezclar(tipo,j,grupo,base,finta=false,factor=1){
     const x=fila[inicio];
     let opciones=grupo.filter(c=>c!==anterior&&(!quieta||+c[x]!==x));
     if(!opciones.length)opciones=grupo.filter(c=>c!==anterior);
     const patron=elegir(opciones);
     // El mismo impulso de despegue puede terminar en un cambio de puesto
     // o en dos aves que se acercan y vuelven a su sitio.
     const amago=finta?patron.indexOf('01')===0?0:3:null;
     const largo=Math.max(...puestos.map((_,i)=>Math.abs(+patron[i]-i)));
     const segundos=base+(largo-1)*.067+azar()*.075-(j%3)*.022;
     paso(tipo,segundos*factor,patron,amago)
   }
   paso('ocultar',.66);
   const enganio=1+Math.floor(azar()*(saltos-2));
   for(let j=0;j<saltos;j++){
     const finta=j===enganio||numero===2&&j===(enganio+5)%10;
     let grupo;
     if(finta)grupo=['01324','02134','12034','20134','01342','01423'];
     else if(numero===1)grupo=j<2?parejas:j%3===0?relevos:dobles;
     else grupo=j%4===0?dobles:j%4===2?barridos:cinco;
     mezclar('salto',j,grupo,ritmo,finta,ultima ? .73 : 1)
   }
   if(minCruces){
     paso('subir',ultima ? .52 : .72);
     const cruces=minCruces+Math.floor(azar()*2);
     for(let j=0;j<cruces;j++){
       const finta=j===2||j===5||ultima&&j===8;
       const barrido=j===1||j===cruces-1||(ultima&&j===6);
       let grupo=cinco;
       if(finta)grupo=['12034','20134','01342','01423'];
       else if(barrido)grupo=barridos;
       else if(!ultima&&j%2)grupo=dobles;
       // En el último vuelo cambian las cinco a la vez entre amagos.
       // El remate acelera sin recortar los arcos de las trayectorias.
       const factor=ultima ? (j>=cruces-4 ? .64 : .73) : 1;
       mezclar('cruce',j,grupo,.337,finta,factor)
     }
     paso('bajar',ultima ? .53 : .74)
   }
   paso('parar',.4);
   return {inicio,numero,tramos,fin:fila[inicio]}
 }

 function vuelo(etapa,id,p){
   const {tipo,desde,hasta,altas,amago}=etapa;
   const a=desde[id],b=hasta[id];
   const alto=altas.includes(id);
   const finta=amago!==null&&(a===amago||a===amago+1);
   const grupo=tipo==='subir'||tipo==='cruce'||tipo==='bajar';
   const q=limite(p);
   const desfase=.055*Math.abs(a-2);
   const u=tipo==='subir'?limite((q-desfase)/(1-desfase)):tipo==='bajar'?limite(q/(1-desfase)):q;
   const aire=tipo==='subir'?suave(u):tipo==='bajar'?1-suave(u):tipo==='cruce'?1:0;
   // Dos alturas de vuelo. Los arcos se aplanan en los cruces más largos
   // para dejar ya espacio al llegar a la primera de las demás palomas.
   const onda=Math.sin(Math.PI*u);
   const arco=a!==b?onda**.82:0;
   const avance=suave(limite((u-.048)/.904));
   const picado=finta?(a===amago?1:-1)*onda**2:0;
   const x=(puestos[a]+(puestos[b]-puestos[a])*avance+.074*picado)*(1+.23*aire);
   const y=(grupo?.73*aire+arco*(alto?.30:-.25)+.045*aire*Math.sin(2*Math.PI*u):
      arco*(alto?.57:.105))+(picado>0?.32:grupo?-.156:.042)*Math.abs(picado);
   const z=-.93*aire+arco*(alto?-.34:.151)-.16*picado;
   const ala=grupo?Math.min(1,aire*3):Math.min(1,arco*2.7+Math.abs(picado))*(alto?.89:.53);
   return {x,y,z,ala,giro:Math.sign(b-a)*arco*1.25+picado,aire}
 }
 return {puestos,punto,ronda,vuelo,total}
})();
if(typeof module!=='undefined')module.exports=Palomar;
