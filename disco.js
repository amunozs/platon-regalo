'use strict';
// Dos órdenes deliberadamente distintos. El encarte enumera los cortes del disco.
const CaraC=(()=>{
 const tracks=[
  ['Noche de cascabeles','3:42','cascabeles','Tintinean dos cascabeles'],
  ['El último maullido','2:56','miau','Un maullido'],
  ['Agua para dos','4:12','agua','Se vierte agua'],
  ['Dúo de copas','3:18','copas','Chocan dos copas'],
  ['Tambor de cartón','2:47','caja','Golpes en una caja de cartón']
 ];
 const order=[4,3,1,5,2],cuts=order.map(n=>tracks[n-1]);
 function correct(list){return list.length===order.length&&order.every((n,i)=>n===list[i])}
 return {tracks,order,cuts,correct}
})();
if(typeof module!=='undefined')module.exports=CaraC;
const Surco=(()=>{
 const buffers=new Map(),pending=new Map(),sources=new Set();
 const names=['aguja','son',...CaraC.tracks.map(t=>t[2])];
 let generation=0;
 function load(id){
  if(!audio)return Promise.resolve(null);
  if(buffers.has(id))return Promise.resolve(buffers.get(id));
  if(!pending.has(id)){
   const task=fetch('audio/'+id+(id==='son'?'.mp3':'.wav')).then(res=>{if(!res.ok)throw Error(id);return res.arrayBuffer()})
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

