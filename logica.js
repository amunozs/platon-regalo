'use strict';
// Cada pista se activa al acercarse. Ni la altura del salto ni el tiempo cuentan.
const Noche=(()=>{
 const spots={
  M:[-.522,.548,.71,'Mesa baja'],
  R:[-1.86,.836,-1.369,'Rascador'],
  D:[1.48,.905,-1.87,'Mesa redonda']
 };
 function near(x,z,m=0){
  const dist=id=>Math.hypot(x-spots[id][0],z-spots[id][2]);
  if(dist('D')<=1.235)return 'D';
  if(dist('R')<=1.02+m)return 'R';
  if(Math.abs(x+.522)<=.755+m&&Math.abs(z-.71)<=1.063+m)return 'M';
  return null
 }
 const echoes={R:1,D:2},onBookmark=2;
 function next(stage,where,roam=false){
  if(roam)return stage;
  if(stage==='ribbon'&&where==='M')return 'listen';
  if(stage==='listen'&&where==='meow')return 'search';
  if(stage==='search'&&echoes[where]===onBookmark)return 'found';
  return stage
 }
 function pair(a,b){return (a===3&&b===9)||(a===9&&b===3)}
 // El capítulo y el lugar donde está Platón se guardan por separado.
 function atRecord(g){return g.stage==='found'&&g.unlocked?.vinyl===true}
 function visitSalon(g){
  if(!atRecord(g))return false;
  g.roam=true;
  if(!g.discWalk){
    g.discWalk=true;
    g.avatar??={x:.222,y:0,z:-.372,yaw:2.55,angle:-.5916,pitch:.52}
  }
  return true
 }
 function findScrap(g,x,z,m=0){
  if(!g.roam||!atRecord(g))return null;
  const id=near(x,z,m);
  return id==='M'||id==='R'?id:null
 }
 // El libro y el disco se pueden visitar en cualquier orden.
 const abada=3;
 function matchesAuthor(input){
  if(typeof input!=='string')return false;
  const name=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[.,;:¡!¿?«»"'“”]/g,' ').trim().replace(/\s+/g,' ');
  return ['dante','dante alighieri','alighieri','alighieri dante'].includes(name)
 }
 // Eje X hacia el estudio, Z hacia las ventanas. Los dos umbrales
 // prolongan el pasillo hasta las habitaciones sin cambiar de escena.
 // La salida al balcón y la ventana del estudio comparten fachada.
 const fachada=2.88;
 const estudio={x:3.26,y:0,z:-2.48,yaw:3.588,angle:.446,pitch:.24};
 const coches={x:4.04,y:0,z:fachada-1.55,yaw:-1.94,angle:Math.PI-1.94,pitch:.16};
 const globo={x:3.90,y:0,z:-.85,yaw:-1.917,angle:1.225,pitch:.20};
 const disco={x:3.81,y:0,z:-1.48,yaw:-.21,angle:Math.PI-.21,pitch:.25};
 // La puerta de la calle queda enfrente de la cocina. El Klee cierra el pasillo.
 const recibidor={oeste:-3.52,puerta:-2.68,kleeX:-3.425,kleeZ:-3.88};
 const pasillo={x:-1.04,y:0,z:-3.89,yaw:-Math.PI/2,angle:Math.PI/2,pitch:.17};
 function zona(x,z){
   return z< -2.88?'El pasillo':x>2.2?'El estudio':'El salón'
 }
 function transitable(x,z){
   if(z>=-2.67){
     return z<=fachada-.21&&((x>=-1.99&&x<=1.99)||(x>=2.49&&x<=5.41))
   }
   if(z> -3.48)return (x>=-1.68&&x<=-.51)||(x>=2.83&&x<=3.41);
   return z>=-4.32&&x>=recibidor.oeste+.22&&x<=3.65
 }
 function ruta(x,z,finX,finZ){
   const puntos=[],lado=(x,z)=>z<=-3.48?0:x>2.2?1:-1;
   const inicio=lado(x,z),fin=lado(finX,finZ);
   function umbral(l){
     const a=l>0?3.16:-1.07;
     return [[a,-2.36],[a,-3.89]]
   }
   if(inicio!==fin){
     if(inicio)puntos.push(...umbral(inicio).slice(z< -2.67?1:0));
     if(fin)puntos.push(...umbral(fin).reverse())
   }else if(inicio&&z< -2.67)puntos.push(umbral(inicio)[0]);
   puntos.push([finX,finZ]);
   return puntos
 }
 function distanciaCoches(x,z){return Math.hypot(x-5.31,z-(fachada-1.22))}
 // El margen de salida evita perder la acción al rozar el límite de una zona.
 function station(x,z,m=0){
   if(z< -2.88){
     return z< -3.09+m && Math.hypot(x-recibidor.kleeX,z-recibidor.kleeZ)<1.62+m ? 'mascara' : null;
   }
   if(x>2.2){
     if(distanciaCoches(x,z)<1.67+m)return 'premio';
     const radio=Math.hypot(x-5.185,z+.387),tocadiscos=Math.hypot(x-4.04,z+2.55);
     if(radio<1.48+m&&radio<tocadiscos)return 'globo';
     return x>3.18-m&&tocadiscos<1.47+m?'vinyl':null
   }
   if(z>=1.69-m&&x>=-1.18-m&&x<=.87+m)return 'balcon';
   if(z<=-.61+m&&x>=-.72-m)return 'found';
   if(x>=.34-m&&z>-.61-m&&z<1.74+m)return 'vision';
   return null
 }
 function interaction(g,x,z,previous=null){
   if(!g.roam||!atRecord(g))return null;
   // Permitir llamar desde el lado de la silla sin adelantar la entrada automática.
   const target=station(x,z)||findScrap(g,x,z);
   if(target||!previous)return target;
   const m=.16;
   const held=previous==='M'||previous==='R'?findScrap(g,x,z,m):station(x,z,m);
   return held===previous?previous:null
 }
 function prepare(g){
   g.stage='found';g.unlocked={...g.unlocked,vinyl:true};g.roam=true;
 }
 // Las partidas anteriores al circuito de casa guardaban la victoria con otros nombres.
 const victoria=g=>!!(g.ganoGP||g.mejorTiempoCasa||g.mejorTiempoGP||g.pole);
 const libre=g=>!!(g.juicioVisto||g.sellos?.[1]);
 const atlasCompleto=g=>!!(g.coordenadas&&g.calendarioVisto);
 return {victoria,libre,atlasCompleto,recibidor,station,interaction,distanciaCoches,fachada,coches,estudio,disco,globo,pasillo,zona,transitable,ruta,prepare,matchesAuthor,abada,atRecord,visitSalon,findScrap,pair,spots,near,next,echoes,onBookmark}
})();
if(typeof module!=='undefined')module.exports=Noche;
