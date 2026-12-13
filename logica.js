'use strict';
// Cada pista se activa al acercarse. Ni la altura del salto ni el tiempo cuentan.
const Noche=(()=>{
 const spots={
  M:[-.522,.548,.71,'Mesa baja'],
  R:[-1.86,.836,-1.369,'Rascador'],
  D:[1.48,.905,-1.87,'Mesa redonda']
 };
 function near(x,z){
  const dist=id=>Math.hypot(x-spots[id][0],z-spots[id][2]);
  if(dist('D')<=1.235)return 'D';
  if(dist('R')<=1.02)return 'R';
  if(Math.abs(x+.522)<=.755&&Math.abs(z-.71)<=1.063)return 'M';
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
 function findScrap(g,x,z){
  if(!g.roam||!atRecord(g))return null;
  const id=near(x,z);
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
 function station(x,z){
   if(z>=1.8&&x>=-1.11&&x<=.76)return 'balcon';
   if(z<=-.69&&x>=-.6)return 'found';
   if(x>=.4&&z>-.54&&z<.22)return 'vision';
   if(x>=.4&&z>-.54&&z<1.67)return 'vinyl';
   return null
 }
 function prepare(g){
   g.stage='found';g.unlocked={...g.unlocked,vinyl:true};g.roam=true;
 }
 return {station,prepare,matchesAuthor,abada,atRecord,visitSalon,findScrap,pair,spots,near,next,echoes,onBookmark}
})();
if(typeof module!=='undefined')module.exports=Noche;
