'use strict';
let filmDone=false,sampler=null,shortFilm=false;
const recordLine='Si tienes buena vista, sabrás encontrar cuál es.';
let returnAt=null,afterFlight='',lastFrame=0,flightWindow={},portalOpen=false;
function flightTime(t){
 if(returnAt===null)return Math.min(5.85,t);
 if(returnAt<5.85)return Math.max(0,returnAt-(t-returnAt)*1.76);
 // Primero Platón reconoce el nombre y mira hacia la balda.
 const pause=afterFlight==='folio'?1.1:0;
 return Math.min(9.55,5.85+Math.max(0,t-returnAt-pause)*1.25)
}
function orbitTime(t){return Math.min(6,t)+Math.max(0,t-6)*.37}
function panelBlend(t){
 if(!filmDone)return 0;
 const k=motion?Math.min(1,Math.max(0,(t-6.92)/.72)):1;
 const fade=returnAt===null?1:Math.max(0,1-(t-returnAt)/.6);
 return k*k*(3-2*k)*fade
}
// Las escenas comparten la vuelta al mismo punto de la casa.
let nearStation,fastBook=false,swat=-10;
let estancia='El salón';
function pistaLugar(){
 if(estancia==='El pasillo')return g.dante?'El salón está frente al espejo.':'El estudio está frente al colgante rojo.';
 if(estancia==='El estudio')return g.dante?'Los libros están en el salón.':'Busca el tocadiscos junto a la puerta.';
 return g.dante?'Puedes seguir explorando.':'El disco está en el estudio.'
}
function approachStation(next,lugar){
 if(nearStation===next&&estancia===lugar)return;
 estancia=lugar;
 nearStation=next;
 const quest=$('#quest');
 if(next==='mascara'){
   quest.replaceChildren();
   $('#field').replaceChildren();
   $('#miaow').classList.add('call');
   susurrar();
   return
 }
 quest.innerHTML='<b>'+(next==='balcon'?'El balcón':next==='found'?'La estantería':next==='vision'?'Los cuadros':next==='vinyl'?'El disco':next==='premio'?'Los monoplazas':estancia)+'</b>';
 // Dejar libre la parte superior del espejo al entrar en el pasillo.
 if(lugar==='El pasillo')quest.firstElementChild.animate([{opacity:1},{opacity:0}],{delay:1400,duration:motion?280:0,fill:'forwards'});
 $('#miaow').classList.toggle('call',!!next);
 if(!next&&nearbyScrap){const id=nearbyScrap;nearbyScrap=null;approachScrap(id);return}
 if(!next){$('#field').innerHTML='<div>'+pistaLugar()+'</div>';return}
 $('#field').innerHTML='<div>'+(next==='premio'?'Miau · Ver la maqueta':next==='balcon'?(g.mensajera?'Miau · Volver a ver la caída':'Pulsa Miau junto al estor.') : next==='vision'?'Pulsa Miau bajo los cuadros.':next==='found'?'Pulsa Miau para llamar a los libros.':g.dante?'Miau · Recordar la pista del disco':'Pulsa Miau para poner el disco.')+'</div>'
}
function callStation(next){
 if(scene!=='explore'||g.stage!=='found'||advancing)return;
 Casa.stash();go(next==='vinyl'&&g.dante?'author':next)
}
function registerExit(){
 try{if(!history.state?.platonFlight)history.pushState({platonFlight:true},'');portalOpen=true}catch{}
}
function unregisterExit(){
 if(portalOpen&&history.state?.platonFlight){portalOpen=false;history.back()}
 portalOpen=false
}
function leavePuzzle(){
 if(scene==='found'){endFlight('explore');return}
 if(['author','vinyl','folio','balcon','vision','premio','mascara'].includes(scene)){if(scene!=='premio')T.visitSalon(g);go('explore')}
}
function measureFlight(){
 const panel=$('#authorForm');
 if(!panel)return;
 const viewport=window.visualViewport;
 const inset=viewport?Math.max(0,innerHeight-viewport.height-viewport.offsetTop):0;
 panel.parentElement.style.setProperty('--inset',inset+'px');
 panel.classList.toggle('compact',(viewport?.height??innerHeight)<460);
 const box=panel.getBoundingClientRect(),side=matchMedia('(min-aspect-ratio: 11/10)').matches;
 const usableW=side?box.left:innerWidth,usableH=side?innerHeight-inset:box.top;
 const pad=Math.min(62,usableH*.21);
 flightWindow={x:usableW*.5,y:(usableH+pad)*.5,diameter:Math.max(108,Math.min(usableW*.834,(usableH-pad)*.843))}
}
const exitNav=()=>`<nav class="goSalon">${btn('discWalk','Atrás','mini','back')}</nav>`;
function found(){
 filmDone=false;shortFilm=!motion;returnAt=null;lastFrame=0;afterFlight='';swat=-10;
 play.innerHTML=`<section class="scene fill descent"><div id="immersive"></div>
 ${exitNav()}
 <div id="reel"><div class="foot landingCopy"><p>El libro que buscas describe lo que acabas de presenciar.</p>
 ${textbtn('skipFilm','Saltar escena')}</div></div></section>`;
 registerExit();
 const stop=Casa.start('found');
 Surco.play('miau',.8);
 cleanup=target=>{
   stop();removeEventListener('resize',measureFlight);
   window.visualViewport?.removeEventListener('resize',measureFlight);
   window.visualViewport?.removeEventListener('scroll',measureFlight);
   if(target!=='folio')unregisterExit()
 }
}
function endFlight(target){
 if(returnAt!==null||scene!=='found')return;
 if(dialog.open)dialog.close();
 returnAt=lastFrame;afterFlight=target;advancing=true;
 $('#authorName')?.blur();Surco.stop();$('.descent').classList.add('landing');
 $('#tools').innerHTML='';
 if(target==='explore')T.visitSalon(g);
 g.page=target;save();
 if(motion)[78,72,65,57,43].forEach((n,j)=>tone(n,.39,.066,j*.112+(target==='folio'?1.1:0)));
 if(target!=='folio')unregisterExit()
}
addEventListener('popstate',()=>{
 if(!portalOpen||returnAt!==null&&scene==='found')return;
 portalOpen=false;
 if(dialog.open)dialog.close();
 leavePuzzle()
});
function interludeStep(t,u){
 lastFrame=t;
 if(returnAt!==null){
   if(!motion||u>=9.36||u<=0){
    const target=afterFlight;
    if(target)queueMicrotask(()=>{if(scene==='found'&&afterFlight===target)go(target)})
   }
   return
 }
 if(t<6.92||filmDone)return;
 filmDone=true;askAuthor();measureFlight();
 addEventListener('resize',measureFlight);
 window.visualViewport?.addEventListener('resize',measureFlight);
 window.visualViewport?.addEventListener('scroll',measureFlight)
}
function askAuthor(){
 const reel=$('#reel');
 reel.className='reading';
 reel.innerHTML=`<form id="authorForm" autocomplete="off">
 <p class="verse">El libro que buscas describe lo que acabas de presenciar.</p>
 <label for="authorName">¿Quién lo escribió?</label>
 <div class="inkLine">
 <svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 24 20 8M7 21C6 13 14 4 25 3c0 3-1 6-3 9l-5 1 3 1c-4 5-9 7-13 7Z"/></svg>
 <input id="authorName" type="text" enterkeyhint="send" autocapitalize="words" autocorrect="off" autocomplete="off" spellcheck="false" aria-describedby="bookPrompt" placeholder="Nombre del autor">
 </div>
 <p id="bookPrompt" role="status"></p>
 <div class="pickActions"><button type="submit" class="primary">${ico('paw')}Responder</button>${btn('booksHint','Una pista','mini')}</div></form>`;
 const form=$('#authorForm'),input=$('#authorName'),feedback=$('#bookPrompt');
 input.oninput=()=>{input.removeAttribute('aria-invalid');feedback.textContent='';measureFlight()};
 form.onsubmit=e=>{
   e.preventDefault();
   if(scene!=='found'||dialog.open||advancing||returnAt!==null)return;
   init();
   if(!T.matchesAuthor(input.value)){
     const empty=!input.value.trim();
     feedback.textContent=empty?'Escribe el nombre del autor.':'Los libros siguen girando. Prueba otra vez.';
     input.setAttribute('aria-invalid','true');
     if(!empty){swat=lastFrame;tone(45,.32,.085)}
     input.focus({preventScroll:true});input.select();measureFlight();return
   }
   input.readOnly=true;
   g.chosen=true;purr();endFlight('folio')
 }
}
function booksHint(){
 modal('Los libros de Platón',g.dante?'<p>Recuerda qué quedó en pantalla cuando desaparecieron los títulos de las canciones.</p>':'<p>Hay un tocadiscos en el estudio, junto a la puerta. El balcón esconde una pista sobre el disco. Pulsa Atrás para explorarlo con Platón.</p>',btn('close','Seguir'))
}
function folio(){
 fastBook=!motion;
 play.innerHTML=`<section class="scene fill readingBook"><div id="immersive"></div>${exitNav()}
 <div id="volumeFoot" class="foot"><p>Primero por la izquierda, arriba del todo.</p>${textbtn('skipBook','Saltar escena')}</div></section>`;
 registerExit();const stop=Casa.start('folio');
 cleanup=()=>{stop();unregisterExit()}
}
function finishBook(){
 const foot=$('#volumeFoot');
 if(!foot||foot.classList.contains('ready'))return;
 foot.classList.add('ready');
 foot.innerHTML=`<div class="kicker" aria-label="Edición de Abada. Paraíso, canto XV, versos 97 a 99.">Edición de Abada</div><h2>La divina comedia</h2>
 <p>Busca el marcapáginas en el libro de casa. Lee el verso central en italiano.</p>
 <div class="actions">${btn('book',test?'Ir a la bandeja':'Tengo el marcapáginas','primary','page')}
 ${textbtn('note',test?'Ver el marcapáginas':'No lo encuentro')}</div>`;
 chime(2)
}
function lpHint(){
 modal('Buena vista','<p>Hay un disco en casa que empieza así. Busca dentro de la funda del vinilo de <i>Buena Vista Social Club</i>.</p>',btn('close','Seguir')+(test?textbtn('insert','Ver el encarte de ensayo'):''))
}
function insert(){
 modal('Cara C',`<section class="liner"><header>PLATÓN <i>Social Club</i></header>
 <div>En directo desde el estudio</div><ol>${CaraC.tracks.map(([title,len],i)=>`<li><b>0${i+1}</b><span>${title}</span><small>${len}</small></li>`).join('')}</ol>
 <footer>6 DE ENERO · EJEMPLAR 1 DE 1</footer></section>`,btn('close','Volver'))
}
// Las pistas dejan huella en la partida, pero ninguna bloquea el disco.
let nearbyScrap=null;
const scraps={
 M:{action:'Mirar bajo el sobre',title:'Un trozo de funda',story:'Bajo el sobre asoma una esquina de cartón. Alguien le ha hincado los dientes.',type:'33 ⅓ RPM',print:'… Social Club',note:'La otra mitad del nombre está en la pista de «buena vista». Busca dentro de la funda de vuestro vinilo.'},
 R:{action:'Examinar el rascador',title:'Entre las cuerdas',story:'Hay una tira de papel enganchada al sisal. Conserva el número y el título de un corte.',type:'CARA C  ·  3:42',print:'01   Noche de cascabeles',note:'Cuando suene el tintineo, marca el 1. El número pertenece al título, aunque suene en otra posición.'}
};
function approachScrap(id){
 if(id===nearbyScrap)return;
 nearbyScrap=id;
 if(!nearStation)$('#field').innerHTML=id?btn('inspectScrap',g.scraps?.[id]?'Volver a leer':scraps[id].action,'mini','eye'):'<div>'+pistaLugar()+'</div>'
}
function paperClue(id){
 const clue=scraps[id];
 return `<div class="torn"><small>${clue.type}</small><b>${clue.print}</b></div><p>${clue.note}</p>`
}
function inspectScrap(){
 if(!nearbyScrap||scene!=='explore'||!T.atRecord(g))return;
 const id=nearbyScrap,clue=scraps[id];Casa.stash();
 g.scraps={...g.scraps,[id]:true};save();
 $('#field button').innerHTML=ico('eye')+'Volver a leer';
 modal(clue.title,'<p>'+clue.story+'</p>'+paperClue(id),
 btn('close','Seguir explorando')+(id==='R'&&sound?textbtn('ringSample','Escuchar el tintineo'):''));
 if(id==='R')Surco.play('cascabeles',1.25)
}
function readScraps(){
 modal('Lo que encontró Platón',Object.keys(scraps).filter(id=>g.scraps?.[id]).map(paperClue).join(''),btn('close','Seguir'))
}
function musicTip(){
 const notes=g.scraps?.M||g.scraps?.R;
 modal('El orden de las pistas','<p>Cada sonido corresponde a un título. Marca los números del encarte en el orden en que suenan.</p><p>Puedes tocar cada casilla para repetir su sonido o activar los subtítulos.</p>',
 btn('close','Seguir')+(notes?textbtn('readScraps','Leer las pistas del salón'):'')+textbtn('lpHint','¿Qué disco busco?')+textbtn('insert',test?'Ver el encarte':'No encuentro el encarte'))
}
const discArt=`<div class="record" aria-hidden="true"><div class="label"><strong>PLATÓN</strong><em>Social Club</em><b></b><small>CARA C</small></div></div><div class="arm" aria-hidden="true"><i></i></div>`;
function vinyl(){
 registerExit();
 play.innerHTML=`<section class="scene fill music gramophone">${exitNav()}<div id="reel"></div></section>`;
 cleanup=target=>{sampler?.dispose();if(target!=='author')unregisterExit()};

 const {cuts,tracks}=CaraC;
 let picks=Array.isArray(g.order)?g.order.slice(0,4):[],captions=!!g.discCC||!sound||!audio,playing=false,stopped=false,serial=0;
 const timers=new Set();
 const reel=$('#reel');reel.className='playerArea';
 reel.innerHTML=`<div class="deck">
 <div class="lpHead"><div class="kicker">Cara C</div><h2>${recordLine}</h2></div>
 <button class="player" aria-label="Escuchar la secuencia">${discArt}</button>
 <div class="playrow"><button id="listenAll" class="mini">${ico('play')}Escuchar</button><button id="cc" class="mini" aria-pressed="${captions}">Subtítulos</button></div>
 <p class="cue" role="status"></p>
 <div class="order">${cuts.map((t,i)=>`<button data-index="${i}" aria-label="Repetir sonido ${i+1}"><b></b><i></i></button>`).join('')}</div>
 <div class="choices">${tracks.map((_,i)=>`<button data-track="${i+1}" aria-label="Pista ${i+1}">${i+1}</button>`).join('')}</div>
 <div class="adjust"><button id="backone">${ico('undo')}Borrar</button>${test?textbtn('insert','Encarte'):''}${textbtn('lpHelp','Una pista')}</div></div>`;
 const grid=Array.from(document.querySelectorAll('.order button')),keys=Array.from(document.querySelectorAll('.choices button'));
 const status=$('.cue'),toggle=$('#listenAll'),player=$('.player'),cc=$('#cc'),undo=$('#backone');
 let index=-1;
 function later(f,time){let tid=setTimeout(()=>{timers.delete(tid);if(!stopped)f()},time);timers.add(tid)}
 function drawGrid(){
   grid.forEach((b,j)=>{
    b.querySelector('b').textContent=picks[j]||'';
    b.classList.toggle('filled',!!picks[j]);b.classList.toggle('next',picks.length===j);
    b.setAttribute('aria-label','Repetir sonido '+(j+1)+(picks[j]?' · pista elegida '+picks[j]:''))
   });
   keys.forEach((b,j)=>b.disabled=picks.includes(j+1));
   undo.disabled=!picks.length||picks.length===5;
   g.order=picks.slice();save()
 }
 function paint(i){
   index=i;
   grid.forEach((b,j)=>b.classList.toggle('heard',j===i));
   status.textContent=i<0?'Marca los números del encarte en el orden en que suenan.':(i+1)+' / 5  ·  '+(captions||!sound?cuts[i][3]:'Escuchando…')
 }
 function halt(){
  ++serial;timers.forEach(clearTimeout);timers.clear();Surco.stop();
  playing=false;player.classList.remove('spinning');player.setAttribute('aria-label','Escuchar la secuencia');
  toggle.innerHTML=ico('play')+'Repetir';paint(-1)
 }
 function showCC(value){captions=value;cc.setAttribute('aria-pressed',String(value));paint(index)}
 async function listen(one=-1){
  if(advancing||stopped)return;
  halt();init();const gen=serial;
  playing=true;player.classList.add('spinning');toggle.innerHTML=ico('stop')+'Parar';player.setAttribute('aria-label','Parar');
  const ids=one<0?[0,1,2,3,4]:[one];
  if(sound&&audio){
   await Promise.race([Promise.all(ids.map(i=>Surco.load(cuts[i][2]))),new Promise(res=>setTimeout(res,1200))]);
   if(gen!==serial||stopped)return;
   if(ids.some(i=>!Surco.ready(cuts[i][2]))||audio.state!=='running')showCC(true)
  }else showCC(true);
  if(one<0&&sound)Surco.play('aguja',.5);
  ids.forEach((id,j)=>{
    let at=one<0?460+j*1950:0;
    later(()=>{paint(id);if(Surco.ready(cuts[id][2]))Surco.play(cuts[id][2],1.29)},at)
  });
  later(halt,one<0?10200:1850)
 }
 function choose(k){
  if(advancing||picks.includes(k))return;
  picks.push(k);drawGrid();
  if(picks.length!==5)return;
  halt();advancing=true;
  if(CaraC.correct(picks)){
   $('.order').classList.add('ok');status.textContent='Ahora sí. Sube el volumen.';if(!sound)status.textContent='Ahora sí. Fíjate en los títulos.';
   g.dante=true;g.page='author';save();later(()=>go('author'),850)
  }else{
   const first=picks.findIndex((v,i)=>v!==CaraC.order[i]);
   $('.order').classList.add('bad');status.textContent='La aguja ha saltado. Revisa el sonido '+(first+1)+'.';
   Surco.play('aguja',.64);picks=picks.slice(0,first);g.order=picks.slice();save();
   later(()=>{advancing=false;$('.order').classList.remove('bad');drawGrid();listen(first)},1650)
  }
 }
 undo.onclick=()=>{if(!advancing){picks.pop();drawGrid()}};
 grid.forEach((b,i)=>b.onclick=()=>listen(i));
 keys.forEach((b,i)=>b.onclick=()=>choose(i+1));
 player.onclick=toggle.onclick=()=>{if(!advancing)playing?halt():listen()};
 cc.onclick=()=>{showCC(!captions);g.discCC=captions;save()};
 drawGrid();paint(-1);
 sampler={halt:()=>{if(!advancing)halt()},mute:()=>{if(!sound)showCC(true)},dispose(){stopped=true;halt();sampler=null}};
 Surco.play('miau',.58);later(()=>{if(!playing)listen()},630)
}
function author(){
 registerExit();
 const lines=CaraC.cuts.map(([t],i)=>`<li style="--j:${i}"><strong>${t[0]}</strong><span>${t.slice(1)}</span></li>`).join('');
 play.innerHTML=`<section class="fill music imprint">${exitNav()}<div class="reveal">
 <div class="kicker">Platón Social Club</div>
 <div class="grooves" aria-hidden="true"></div>
 <ul aria-label="Títulos en orden de reproducción">${lines}</ul>
 <div class="refrain" role="status"></div>
 </div></section>`;
 Surco.play('son',.93);quietUntil=performance.now()+19800;
 const list=$('.imprint ul'),parent=$('.reveal');
 function discover(){
  g.seenDante=true;save();list.setAttribute('aria-hidden','true');parent.classList.add('known');
  $('.refrain').innerHTML=`<div class="kicker">Las cinco iniciales</div><h2>Dante</h2>
   ${btn('discWalk','Seguir con Platón','primary','paw')}`
 }
 const a=setTimeout(()=>parent.classList.add('spelling'),motion?3400:1500);
 const b=setTimeout(discover,g.seenDante?0:motion?6550:2800);
 cleanup=target=>{clearTimeout(a);clearTimeout(b);if(target!=='vinyl')unregisterExit()}
}
