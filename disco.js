'use strict';
// Las marcas de la aguja pertenecen al acertijo. Las grabaciones del álbum
// tienen su propia entrada para poder ofrecer varias versiones de una pista.
const CaraA=(()=>{
 const artist='Los Gatarrakos';
 const tracks=[
  {
   title:'Dreamies por la mañana',mark:'copas',caption:'Chocan dos copas',
   recordings:[
    {label:'Versión original',src:null},
    {label:'Pronunciación en inglés',src:null}
   ]
  },
  {title:'Estoy harto de los humanos',mark:'miau',caption:'Un maullido',recordings:[{src:null}]},
  {title:'No soy tu peluche',mark:'cascabeles',caption:'Tintinean dos cascabeles',recordings:[{src:null}]},
  {title:'Todo el día durmiendo',mark:'caja',caption:'Golpes en una caja de cartón',recordings:[{src:null}]},
  {title:'Arañazos en el sofá',mark:'agua',caption:'Se vierte agua',recordings:[{src:null}]}
 ];
 const order=[1,5,3,4,2],cuts=order.map(n=>tracks[n-1]);
 function correct(list){return list.length===order.length&&order.every((n,i)=>n===list[i])}
 function cargadas(partida){
  if(!Array.isArray(partida.order))return [];
  // Los números antiguos identificaban las mismas marcas con otros títulos.
  const anteriores=[3,2,5,1,4];
  const guardadas=partida.discoGatarrakos?partida.order:partida.order.map(n=>anteriores[n-1]);
  return [...new Set(guardadas.filter(n=>Number.isInteger(n)&&n>=1&&n<=tracks.length))].slice(0,tracks.length-1)
 }
 return {artist,tracks,order,cuts,correct,cargadas}
})();
if(typeof module!=='undefined')module.exports=CaraA;
const Surco=(()=>{
 const buffers=new Map(),pending=new Map(),sources=new Set();
 const names=['aguja',...CaraA.tracks.map(t=>t.mark)];
 let generation=0;
 function load(id){
  if(!audio)return Promise.resolve(null);
  if(buffers.has(id))return Promise.resolve(buffers.get(id));
  if(!pending.has(id)){
   const task=fetch('audio/'+id+'.wav').then(res=>{if(!res.ok)throw Error(id);return res.arrayBuffer()})
    .then(data=>audio.decodeAudioData(data)).then(value=>{buffers.set(id,value);return value})
    .catch(()=>null).finally(()=>pending.delete(id));
   pending.set(id,task)
  }
  return pending.get(id)
 }
 function warm(){if(audio)names.forEach(load)}
 function stop(){generation++;for(let node of sources){try{node.stop()}catch{}}sources.clear()}
 function play(id,level=1,timeout=0){
  if(!audio||!sound)return;
  const gen=generation;
  const use=buffer=>{
   if(!buffer||generation!==gen||!sound)return;
   const node=audio.createBufferSource(),gain=audio.createGain();
   node.buffer=buffer;gain.gain.value=level;node.connect(gain);gain.connect(master);
   sources.add(node);node.onended=()=>{sources.delete(node);node.disconnect();gain.disconnect()};
   node.start(audio.currentTime+timeout)
  };
  if(buffers.has(id))use(buffers.get(id));else load(id).then(use)
 }
 return {load,warm,stop,play,ready:id=>buffers.has(id)}
})();

