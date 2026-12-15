'use strict';
let filmDone=false,shortFilm=false;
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
function approachStation(next){
 if(nearStation===next)return;
 nearStation=next;
 drawHUD();
 if(next==='mascara'&&!g.juicioVisto)susurrar()
}
function callStation(next){
 if(scene!=='explore'||g.stage!=='found'||advancing)return;
 Casa.stash();go(next==='found'&&g.coordenadas?'folio':next)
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
 if(['globo','tray','vinyl','folio','balcon','vision','premio','mascara','calendario'].includes(scene)){if(scene!=='premio')T.visitSalon(g);go('explore')}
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
 solucionTemporal=()=>{g.chosen=true;go('folio')};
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
 <div class="pickActions"><button type="submit" class="primary">${ico('paw')}Responder</button></div></form>`;
 const form=$('#authorForm'),input=$('#authorName'),feedback=$('#bookPrompt');
 solucionTemporal=()=>{input.value='Dante';form.requestSubmit()};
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
function folio(){
 fastBook=!motion||!!g.coordenadas;
 play.innerHTML=`<section class="scene fill readingBook"><div id="immersive"></div>${exitNav()}
 <div id="volumeFoot" class="foot">${textbtn('skipBook','Saltar escena')}</div></section>`;
 if(!g.coordenadas)solucionTemporal=()=>go('tray');
 registerExit();const stop=Casa.start('folio');
 cleanup=target=>{stop();if(target!=='tray')unregisterExit()}
}
function finishBook(){
 const foot=$('#volumeFoot');
 if(!foot||foot.classList.contains('ready'))return;
 foot.classList.add('ready');
 if(g.coordenadas){
   foot.innerHTML=`<div class="kicker">La divina comedia</div>
    ${Atlas.pista()}<div class="actions">${btn('discWalk','Volver con Platón','primary','back')}</div>`;
   chime(2);return
 }
 foot.innerHTML=`<div class="kicker" aria-label="Edición de Abada. Paraíso, canto XV, versos 97 a 99.">Edición de Abada</div><h2>La divina comedia</h2>
 <div class="actions">${btn('book',test?'Ir a la bandeja':'Tengo el marcapáginas','primary','page')}
</div>`;
 chime(2)
}
// Las pistas dejan huella en la partida, pero ninguna bloquea el disco.
const scraps={
 M:{title:'Un trozo de funda',story:'Bajo el sobre asoma una esquina de cartón. Alguien le ha hincado los dientes.',type:'33 RPM',print:CaraA.artist},
 R:{title:'Entre las cuerdas',story:'Hay una tira de papel enganchada al sisal. Conserva el número y el título de un corte.',type:'CARA A',print:'03   '+CaraA.tracks[2].title}
};
function paperClue(id){
 const clue=scraps[id];
 return `<div class="torn"><small>${clue.type}</small><b>${clue.print}</b></div>`
}
function inspectScrap(id){
 if(!scraps[id]||scene!=='explore'||!T.atRecord(g))return;
 const clue=scraps[id];Casa.stash();
 g.scraps={...g.scraps,[id]:true};save();
 modal(clue.title,'<p>'+clue.story+'</p>'+paperClue(id),
 btn('close','Seguir explorando'));
 if(id==='R')Surco.play('cascabeles',1.25)
}
