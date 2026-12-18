'use strict';
// El primer toque es la nariz. El resto de la conversación lo marca Ana.
const Platon=(()=>{
 const frases=[
   ['¿En serio me acabas de tocar la nariz?', 'duda'],
   ['En fin… Buenos días, Ana.', 'saludo'],
   ['Los Reyes me han pedido que te ayude a encontrar tu regalo.', 'atento'],
   ['He aceptado a cambio de una cantidad razonable de Dreamies.', 'premio'],
   ['Pero tenemos un pequeño problema.', 'duda'],
   ['Para resolver algunas de las pruebas, vas a tener que ver el mundo como lo veo yo.', 'cerca'],
   ['Y tú eres demasiado alta.', 'alto'],
   ['Así que… bienvenida a mi mundo.', 'bienvenida']
 ];
 function charla(zona,cara,fin){
   const bocadillo=document.createElement('button');
   bocadillo.className='charla';
   bocadillo.innerHTML=`<span class="papelGato">
     <span class="firmaGato">${ico('paw')} Platón</span>
     <span class="fraseGato" aria-live="polite"></span>
     <span class="pasosGato" aria-hidden="true">${'<i></i>'.repeat(frases.length)}${ico('seguir')}</span>
   </span>`;
   zona.classList.add('hablando');
   zona.appendChild(bocadillo);
   const texto=bocadillo.querySelector('.fraseGato');
   const pasos=bocadillo.querySelectorAll('i');
   let i=0,ultimo=0,raf,ronroneo=false;
   function decir(){
     ultimo=performance.now();
     const [frase,gesto]=frases[i];
     texto.textContent=frase;
     bocadillo.setAttribute('aria-label',frase+' Toca para continuar.');
     pasos.forEach((p,j)=>p.classList.toggle('dicho',j<=i));
     cara?.gesto(gesto);
     if(motion)texto.animate?.([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:225});
   }
   function entrar(now){
     const t=Math.max(0,Math.min(1,(now-ultimo)/(motion?2350:500)));
     if(t>.62&&!ronroneo){ronroneo=true;purr()}
     if(motion)cara?.acercar(t);
     zona.style.opacity=String(Math.min(1,(1-t)/(motion ? .24 : 1)));
     if(t<1)raf=requestAnimationFrame(entrar);
     else fin()
   }
   bocadillo.onclick=()=>{
     if(performance.now()-ultimo<320)return;
     init();
     if(++i<frases.length){decir();return}
     bocadillo.disabled=true;
     if(motion)zona.style.setProperty('--escalaOjo',String(Math.max(innerWidth,innerHeight)/zona.firstElementChild.offsetWidth));
     zona.classList.add('alOjo');
     ultimo=performance.now();
     raf=requestAnimationFrame(entrar)
   };
   decir();
   bocadillo.focus({preventScroll:true});
   return ()=>cancelAnimationFrame(raf)
 }

 // Apartes breves, una sola vez por partida. Nunca interceptan el mando.
 const comentarios={
   salto:'Normalmente esto me sale a la primera.',
   palomas:'Silencio. Estoy trabajando.',
   victoria:'Enhorabuena. Supongo.',
   disco:'Por fin algo de cultura en esta casa.'
 };
 function bocadillo(frase){
   const lugar=play.firstElementChild;
   const voz=document.createElement('aside');
   voz.className='aparteGato';
   voz.setAttribute('role','status');
   voz.innerHTML=`<span class="firmaGato">${ico('paw')} Platón</span>`;
   voz.append(frase);
   lugar.append(voz);
   return voz
 }
 function puerta(insiste){
   $('.aparteGato')?.remove();
   let voz=bocadillo(insiste?'Ana. Las palomas.':'Espera, ahora no.');
   voz.classList.add('umbral');
   return {
     mirar(){
       voz.remove();
       voz=bocadillo('Creo que hay palomas en el balcón.');
       voz.classList.add('umbral');
       (g.comentarios??={}).umbral=true;
       save()
     },
     cerrar(){voz.remove()}
   }
 }
 function comentar(id){
   if(ensayoCast||dialog.open||g.comentarios?.[id])return;
   const lugar=play.firstElementChild;
   if(!lugar||lugar.querySelector('.aparteGato'))return;
   const voz=bocadillo(comentarios[id]);
   (g.comentarios??={})[id]=true;
   save();
   setTimeout(()=>voz.remove(),id==='palomas'?2900:3600)
 }
 function balconVacio(){
   if($('.aparteGato'))return;
   const voz=bocadillo('Ya no hay palomas…');
   setTimeout(()=>voz.remove(),3600)
 }
 return {charla,comentar,puerta,balconVacio}
})();
