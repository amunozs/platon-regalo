'use strict';
// Antes de mostrar la casa, una carta de Sus Majestades.
const Carta=(()=>{
 const estrella='<path d="M0-15 1.8-3.1 8-8 3.1-1.8 13 0 3.1 1.8 8 8 1.8 3.1 0 15-1.8 3.1-8 8-3.1 1.8-13 0-3.1-1.8-8-8-1.8-3.1Z"/>';
 const firmamento=`<svg class="estrellaOriente" viewBox="0 0 280 84" fill="#ffdfa1" aria-hidden="true">
   <path d="M5 72Q55 28 136 34 71 33 5 72M40 43Q82 27 125 32 80 28 40 43" opacity=".8"/>
   <g transform="translate(141 35) scale(2.16)">${estrella}</g>
   <g transform="translate(204 49) scale(.43)">${estrella}</g>
   <g transform="translate(90 17) scale(.32)">${estrella}</g>
   <g fill="none" stroke="#ffdfa1" opacity=".7" stroke-width=".6"><circle cx="141" cy="35" r="13"/><circle cx="141" cy="35" r="21" stroke-dasharray="1 3"/></g>
 </svg>`;

 // Una pequeña cabalgata recortada contra las dunas.
 const caravana=`<svg class="caravana" viewBox="0 0 440 150" fill="#090f22" aria-hidden="true">
   <defs>
     <g id="camello">
      <path d="M9 49Q8 38 14 35Q17 33 20 34Q25 23 32 24Q39 23 45 34C51 32 55 42 61 39C65 36 61 25 66 20L65 16L69 18Q74 16 77 21L82 23Q83 28 78 27L72 26Q70 28 71 40Q71 52 59 51L51 49Q49 59 47 64L54 81L58 83L52 84L43 65L45 51L41 51L41 65L36 81L38 84L31 84L37 64L36 52L24 51L20 62L27 80L31 82L25 84L15 63L16 53L8 65L3 81L6 83L0 83L4 64L12 47L12 40Q8 44 8 55L5 59Q4 54 9 49Z"/>
      <path d="M31 13C23 13 24 6 26 5L24 0L28 2 31-2 34 2 38 0 36 5Q38 11 33 13L38 15L46 24 54 22L55 25L45 28 38 24L45 44Q31 48 10 39L20 26Q20 15 31 13Z"/>
      <path d="M50 24Q67 32 74 25M48 26Q65 37 74 25" stroke="#090f22" stroke-width="1" fill="none"/>
      <path d="M21 32Q28 37 41 35L32 41Z" fill="#eaa766"/><path d="M25 5H36M32 13L33 22 40 30" fill="none" stroke="#eaa766" stroke-width="1.3"/>
     </g>
   </defs>
   <path fill="#685171" d="M0 53Q48 46 125 75C199 112 260 65 330 53Q416 35 440 45V150H0Z"/>
   <path fill="#362f54" d="M0 90Q78 35 211 81T440 67V150H0Z"/>
   <path fill="#1e213d" d="M0 67Q71 82 110 101T312 65Q392 39 440 69V150H0Z"/>
   <path d="M0 102Q85 118 226 92T440 95V150H0Z"/>
   <path stroke="#e6ab6f" stroke-width=".8" d="M0 102Q85 118 226 92T440 95" fill="none"/>
   <use href="#camello" transform="translate(112 57) scale(.56) rotate(-5)"/>
   <use href="#camello" transform="translate(183 39) scale(.66) rotate(-8)"/>
   <use href="#camello" transform="translate(262 24) scale(.72) rotate(-5)"/>
   <path d="M157 66Q166 82 196 60M235 48Q245 71 278 46" stroke="#090f22" stroke-width="1" fill="none"/>
   <path d="M56 126Q211 114 319 91Q268 105 56 126M285 110Q353 91 434 103Q351 94 285 110" fill="#cd9047" opacity=".52"/>
 </svg>`;
 const sobre=`<svg class="filigrana" viewBox="0 0 360 224" aria-hidden="true">
  <defs>
   <linearGradient id="papelCarta" x2=".28" y2="1"><stop stop-color="#f0cd8f"/><stop offset="1" stop-color="#fff5db"/></linearGradient>
   <linearGradient id="bolsilloCarta" x1="0" x2="1" y1="0" y2=".3"><stop stop-color="#edd4a1"/><stop offset=".54" stop-color="#fff2cd"/><stop offset="1" stop-color="#eac789"/></linearGradient>
  </defs>
  <rect x="1" y="1" width="358" height="222" rx="6" fill="url(#bolsilloCarta)"/>
  <rect x="9" y="9" width="342" height="206" fill="none" stroke="#bf8e44"/>
  <path d="M1 2 180 167 359 2Z" fill="#884416" opacity=".22"/>
  <path d="M1 220 159 99Q180 80 201 99L359 220Z" fill="#a96c30" opacity=".3"/>
  <path d="M2 220 164 100Q180 90 196 100L358 220Q358 224 352 224H8Q2 224 2 220Z" fill="url(#papelCarta)" stroke="#fff1d2" stroke-width="1"/>
  <path d="M18 215 174 103H186L342 215Z" fill="none" stroke="#cb9c56"/>
  <g fill="#b98942" transform="translate(180 191) scale(.6)">${estrella}</g>
  <path fill="none" stroke="#b98942" stroke-width="1" d="M122 191H165M195 191H238M105 191H114M246 191H255"/>
  <g fill="#b98942"><circle cx="117" cy="191" r="1.5"/><circle cx="243" cy="191" r="1.5"/></g>
 </svg>
 <svg class="solapa" viewBox="0 0 360 160" aria-hidden="true">
   <defs><linearGradient id="tapaCarta" x2=".2" y2="1"><stop stop-color="#fff7df"/><stop offset="1" stop-color="#f4d296"/></linearGradient></defs>
   <path fill="url(#tapaCarta)" d="M1 5Q1 0 8 0H352Q359 0 359 5L192 149Q180 160 168 149Z"/>
   <path stroke="#cd9b4a" stroke-width="1.4" fill="none" d="M16 8H344L180 148Z"/>
   <path stroke="#cd9b4a" stroke-width=".7" fill="none" d="M25 12H335L180 140Z"/>
   <path stroke="#cd9b4a" stroke-width="1.4" fill="none" d="M39 12Q58 22 44 25M321 12Q302 22 316 25"/>
 </svg>`;

 function estrellas(){
   // El cielo permanece quieto al pasar de una página a la siguiente.
   let cielo='';
   for(let i=1;i<=128;i++){
     const x=(i*.618034%1)*100,y=(i*i*.33107%1)*98;
     cielo+=`<i style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;width:${i%9?1+i%2:9+i%5}px;animation-delay:-${i%41/10}s">${i%9?'':ico('sparkle')}</i>`
   }
   return cielo
 }
 function noche(){
   return `<div class="arena" aria-hidden="true"><div class="cieloReyes">${estrellas()}</div>${caravana}</div>`
 }
 function sobreSellado(interior=''){
   return `<span class="sobreReyes" aria-hidden="true">${sobre}${interior}<span class="lacre">${crown}</span></span>`
 }
 function envio(){
   return `<div class="envio">
    <div class="tituloCarta">${firmamento}<h1>Una carta<br><i>de Oriente</i></h1></div>
    <button class="abrirCarta" aria-label="Abrir la carta de los Reyes Magos">
     ${sobreSellado()}
     <span class="toque">Toca el sello para abrir</span>
    </button>
   </div>`
 }
 const mensaje=`<div class="fecha">6 de enero</div>
   <p>Anoche, cuando entramos por el balcón, Platón estaba en el sofá, mirando fijamente a la estantería.</p>
   <p>Miramos nosotros también.</p>
   <p>Nada.</p>
   <p>Y entonces <em>maulló.</em></p>`;
 const encargo=`<h2>Ahora jugáis los dos.</h2>
   <p>En el móvil verás vuestra casa tal y como la ve Platón.</p>
   <p>Cuando algo le llame la atención, mira a tu alrededor.</p>
   <p>Puede que te toque levantarte del sofá e ir a buscarlo tú.</p>
   <div class="firma">Melchor, Gaspar y Baltasar</div>`;

 function pasar(texto){
   return `<button type="button" class="pasarCarta">${texto}<svg viewBox="0 0 28 18" aria-hidden="true"><path d="M1 9H26M18 2L26 9 18 16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg></button>`
 }
 function papel(texto,accion){
   return `<div class="leerReyes"><article class="hojaReyes">${crown}${texto}${pasar(accion)}</article></div>`
 }
 const ojos=`<div class="ojosReyes" role="img" aria-label="En la oscuridad se abren dos ojos azules. Se oye un maullido.">
   <span></span><span></span>
 </div>`;
 const planos=[
   '',
   '<p>Que conste que nosotros solo hemos preparado las pruebas y escondido las pistas.</p>',
   '<p>Todo lo demás…</p><p><i>ya estaba así cuando llegamos.</i></p>'
 ];

 // La melodía empieza con el toque que abre el sobre. Se calla durante los pasos.
 function cajaDeMusica(){
   const compases=[
     [50,69,74,0,76,78],[47,74,71,0,69,0],
     [43,67,71,74,0,78],[45,76,73,69,0,0],
     [50,69,74,81,0,78],[47,76,74,71,0,0],
     [43,67,71,0,73,76],[50,74,0,0,0,0]
   ];
   let pulso=0;
   function tocar(){
     if(document.hidden)return;
     const i=pulso%6,n=compases[Math.floor(pulso/6)%compases.length][i];
     if(n){
       tone(n,i?1.82:3,i?.083:.064);
       if(i)tone(n+12,.93,.018,.01);
       else tone(n+7,2.4,.035,.16)
     }
     pulso++
   }
   tocar();
   return setInterval(tocar,415)
 }

 function abrir(fin){
   play.innerHTML=`<section class="cartaReyes fill"><div class="secuencia" aria-live="polite"></div></section>`;
   const pagina=$('.secuencia');
   pagina.innerHTML=noche()+envio();
   let musica,detenerCasa,pendiente;
   // Una sola transición pendiente. El tiempo de lectura lo decide quien juega.
   function despues(ms,accion){pendiente=setTimeout(accion,ms)}
   function alTocar(selector,accion){
     const b=pagina.querySelector(selector);
     b.addEventListener('click',()=>{
       init();b.disabled=true;accion(b)
     },{once:true})
   }
   function fundir(accion){
     pagina.classList.add('fundido');
     despues(motion?490:0,()=>{
       detenerCasa?.();detenerCasa=null;
       pagina.replaceChildren();
       pagina.classList.remove('fundido');
       accion()
     })
   }
   function plano(n){
     pagina.innerHTML=`<div class="planoReyes"><div id="immersive"></div>${n?`<div class="vozReyes">${planos[n]}${pasar('Seguir')}</div>`:''}</div>`;
     detenerCasa=Casa.start('carta',n);
     if(!n){
       musica=cajaDeMusica();
       despues(motion?3350:1700,()=>fundir(()=>plano(1)))
     }else alTocar('.pasarCarta',()=>{
       tone(81,1.3,.07);
       fundir(n===1?()=>plano(2):despedida)
     })
   }
   function despedida(){
     pagina.innerHTML=noche()+papel(encargo,'Cerrar la carta');
     alTocar('.pasarCarta',()=>{clearInterval(musica);chime(2);fundir(fin)})
   }
   function oscuridad(){
     pagina.innerHTML=ojos;
     // Las pisadas se acercan antes de que asomen los ojos.
     [0,.24,.64,.91,1.28,1.54].forEach((t,i)=>{
       tone(43+i%2*4,.14,.044+i*.018,t,'triangle');
       tone(57,.09,.028,t+.044)
     });
     Surco.play('miau',.9,2.47);
     despues(3650,()=>fundir(()=>plano(0)))
   }
   alTocar('.abrirCarta',b=>{
     Surco.load('miau');
     const r=b.querySelector('.lacre').getBoundingClientRect();
     sparks(r.left+r.width/2,r.top+r.height/2,24);
     chime(2);musica=cajaDeMusica();
     const entrada=b.closest('.envio');
     entrada.classList.add('abierto');
     despues(motion?970:0,()=>{
       entrada.outerHTML=papel(mensaje,'Seguir');
       alTocar('.pasarCarta',()=>{clearInterval(musica);fundir(oscuridad)})
     })
   });
   return ()=>{clearTimeout(pendiente);clearInterval(musica);detenerCasa?.()}
 }
 return {abrir,sobreSellado}
})();
