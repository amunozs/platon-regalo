'use strict';
// Plano cenital en las coordenadas del juego. El receptor sólo recibe una
// instantánea, sin respuestas, textos del jugador ni imágenes del móvil.
function crearPlanoTV(contenedor=document.body){
  const capa=document.createElement('div');
  capa.id='cartaCasa';capa.hidden=true;
  const puntos={
    mascara:[151,154,'pasillo','Mask of Fear'],
    found:[557,235,'salon','Estantería'],
    cristo:[651,477,'salon','Cristo'],
    robot:[651,560,'salon','Robot'],
    balcon:[459,713,'salon','Balcón'],
    vinyl:[862,267,'estudio','Tocadiscos'],
    globo:[976,448,'estudio','Bola del mundo'],
    premio:[980,628,'estudio','Coches de F1']
  };
  // Símbolos de los objetos descubiertos, dibujados en una caja de 48 unidades.
  const objetos={
    mascara:'<path d="M-15-14Q0-25 15-14V4L8 16H-8L-15 4Z M-8-4h3m10 0h3M0-3v7h-3M-4 10Q0 6 4 10"/>',
    found:'<path d="M0-10Q-9-16-18-13V12Q-9 9 0 15Q9 9 18 12V-13Q9-16 0-10V15 M-13-6l7 1m-7 6 7 1M13-6 6-5m7 6-7 1"/>',
    cristo:'<path d="M-4-18h8v9h11v8H4v19h-8V-1h-11v-8h11Z"/>',
    robot:'<rect x="-16" y="-10" width="32" height="25" rx="6"/><path d="M0-10v-7m-2 0h4M-8-1v3M8-1v3M-5 9H5M-20-2v8m40-8v8"/>',
    balcon:'<path d="M-19 14Q-7 10-10 0L-14-14Q-2-9 2 0Q7-16 16-8L20-5 15-3Q11 12-4 12Z M-9 3Q-3 6 1 4"/>',
    vinyl:'<circle r="17"/><circle r="6"/><path d="M-11-3Q-9-10-3-11M11 3Q9 10 3 11"/>',
    globo:'<circle r="16"/><ellipse rx="7" ry="16"/><path d="M-16 0h32M-13-9Q0-5 13-9M-13 9Q0 5 13 9"/>',
    premio:'<path d="M-13 18v-34Q-6-20 1-15T16-15V5Q8 10 1 5T-13 5"/><path fill="currentColor" stroke="none" d="M-13-16q5-2 10 0v9q-5-2-10 0ZM6-12q5 1 10-3v10Q11-2 6-3ZM-3-7l9 4V7L-3 3Z"/>'
  };
  const colores=['#525668','#7427a2','#085fa6','#ffd26d'];
  const simbolos=[
    '<path d="M-6-5Q-6-11 0-11C8-11 9-3 3 0Q0 1 0 4M0 10v.4" stroke-width="4"/>',
    '<path d="M-14 0Q0-18 14 0Q0 18-14 0Z"/><circle r="4" fill="currentColor" stroke="none"/>',
    '<path d="M0-15Q2-2 14 0Q2 2 0 15Q-2 2-14 0Q-2-2 0-15Z" fill="currentColor" stroke="none"/>',
    '<g fill="currentColor" stroke="none"><ellipse cx="-10" cy="-3" rx="3" ry="4"/><ellipse cx="-4" cy="-8.5" rx="3" ry="4.3"/><ellipse cx="4" cy="-8.5" rx="3" ry="4.3"/><ellipse cx="10" cy="-3" rx="3" ry="4"/><path d="M0-3C-5-3-12 8-8 11Q-6 13 0 11Q6 13 8 11C12 8 5-3 0-3"/></g><path stroke="#ffda82" d="M-4 6l3 3 5-6" stroke-width="2.4"/>'
  ];
  function circulo(x,y,n,r){
    return `<g transform="translate(${x} ${y}) scale(${r/20})" stroke-linecap="round" stroke-linejoin="round">
      <circle r="20" fill="${colores[n]}" stroke="${n===3?'#69421d':'#fff3ce'}" stroke-width="1.8"/>
      <g color="${n===3?'#392515':'#fff'}" stroke="currentColor" stroke-width="2.5" fill="none">${simbolos[n]}</g></g>`
  }
  function repetir(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
  // La proyección de la casa usa 100 puntos por metro en X y 84 en Z.
  // El salón se abre al recibidor y la librería ocupa el fondo del tabique.
  const casa='M106 100H845V204H816V238H1020V722H686V238H713V204H428V238H458V210H678V722H238V238H268V204H106Z';
  function asiento(x,y,a,color){
    return `<g transform="translate(${x} ${y}) rotate(${a})">
      <rect x="-25" y="-19" width="50" height="44" rx="8" fill="#613522" opacity=".32" stroke="none"/>
      <rect x="-25" y="-20" width="50" height="40" rx="8" fill="${color}"/>
      <path d="M-19 9V-10H16" stroke="#ffdcaa" opacity=".52" fill="none"/>
      <rect x="-25" y="-23" width="50" height="10" rx="5" fill="${color}"/>
    </g>`
  }
  // Mismo módulo de 22 cm que en mundo.js. Las cuatro ternas rodean
  // un taco oscuro de 3/13 del ancho. En el estudio el centro es de madera.
  function parquet(estudio){
    const u=estudio?8:13, largo=estudio?5:8, ancho=(u-largo)/3;
    const tonos=['#d39b6c','#c78d60','#d7a274','#cc9165','#daa475','#c99268','#d19a6c'];
    return `<pattern id="${estudio?'tarima':'parque'}" x="458" y="${estudio?239.76:480}" width="44" height="36.96" patternUnits="userSpaceOnUse" viewBox="0 0 ${2*u} ${2*u}" preserveAspectRatio="none">
      <rect width="${2*u}" height="${2*u}" fill="#b47b53"/>
      ${repetir(4,i=>`<g transform="translate(${u*(i%2+.5)} ${u*(Math.floor(i/2)+.5)})">
        ${repetir(4,j=>`<g transform="rotate(${j*90}) translate(${u/2-largo} ${-u/2})">
          ${repetir(3,k=>`<rect y="${k*ancho}" width="${largo}" height="${ancho}" fill="${tonos[(i*3+j*2+k*5)%7]}"/>`)}
        </g>`)}
        ${estudio?'<path d="M-1-1H1V1H-1Z" fill="#cf996e"/><path d="M0-1V1" stroke="#bb8156" stroke-width=".2"/>':'<rect x="-1.5" y="-1.5" width="3" height="3" fill="#704336"/>'}
      </g>`)}
    </pattern>`
  }
  function regalos(){
    // Posiciones de reposo de los paquetes que levanta el maullido.
    const cajas=[[-.41,2.497,.33,0,.24],[-.929,2.5,.378,2,-.18],[-.69,2.26,.24,1,.04],[-1.53,-1.96,.28,3,1],
      [.82,1.93,.36,0,-.34],[.54,2.39,.27,1,.15],[1.028,2.38,.327,4,.83],[-.12,-2.36,.231,0,.4]];
    return cajas.map(([x,z,r,i,a])=>`<g transform="translate(${458+x*100} ${480+z*84}) rotate(${-a*180/Math.PI}) scale(${r/.33})">
      <rect x="-16" y="-9" width="34" height="27" rx="3" fill="#69381d" opacity=".33" stroke="none"/>
      <rect x="-17" y="-13" width="34" height="26" rx="2" fill="${['#bd4140','#36786a','#495786','#c27337','#933454'][i]}" stroke-width="1.7"/>
      <path d="M-16 0H16M0-12V12" stroke="#ffcf71" stroke-width="5"/>
      <path d="M0 0Q-11-9-9-1Q-8 3 0 0Q12-8 9-1Q7 3 0 0" fill="#ffe4a0" stroke="#bd7733" stroke-width="1.4"/>
    </g>`).join('')
  }
  const estrella='<path d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z"/>';
  const flor='<path d="M0 0Q7-15 23 0Q7 15 0 0M0 0Q16 3 16 16Q3 16 0 0M0 0Q-15 7 0 23Q15 7 0 0" fill="#91522b"/>';
  const adorno=`<path d="M-146 0h120m52 0h120M-22 0l11-5 11 5 11-5 11 5-11 5L0 0l-11 5Z" fill="none" stroke="#985525" stroke-width="1.6"/>${estrella}`;
  function gato(x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round">
      <circle r="34" cy="3" fill="#592907" opacity=".39"/><circle r="34" fill="#fffae7" stroke="#7d462b" stroke-width="2"/>
      <path d="M-23-8L-24-29L-10-19Q0-22 10-19L24-29L23-8C36 33-36 33-23-8Z" fill="#302b32" stroke="#211823" stroke-width="2"/>
      <path d="M-20-15l-1-8 7 6M20-15l1-8-7 6" fill="#f3a899"/>
      <path d="M0-9Q-6 7-20 9C-15 26 15 26 20 9Q6 7 0-9" fill="#fffdf2"/>
      ${[-1,1].map(d=>`<g transform="scale(${d} 1)"><ellipse cx="11" cy="0" rx="5.6" ry="5" fill="#65dfff"/><ellipse cx="11" ry="4.6" rx="2.4" fill="#18152b"/><circle cx="10" cy="-2" r="1.6" fill="white"/><path d="M14 9l12-2M14 12l11 1" stroke="#fff9dc" stroke-width="1.7" stroke-linecap="round"/></g>`).join('')}
      <path d="M0 10v3q-3 4-6 0m6 0q3 4 6 0" stroke="#452322" fill="none" stroke-width="1.7"/><path d="M-4 7Q0 5 4 7L0 11Z" fill="#cf6f65"/></g>`
  }
  capa.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" role="img" aria-label="Mapa de la casa de Platón">
   <defs>
    <radialGradient id="papel"><stop stop-color="#fff5d5"/><stop offset=".76" stop-color="#f8dfa9"/><stop offset="1" stop-color="#e4b774"/></radialGradient>
    <linearGradient id="rollo"><stop stop-color="#874725"/><stop offset=".12" stop-color="#d89a50"/><stop offset=".42" stop-color="#fff1bc"/><stop offset=".73" stop-color="#e9b367"/><stop offset="1" stop-color="#955126"/></linearGradient>
    ${parquet(false)}${parquet(true)}
    <linearGradient id="linoPlano" x2="1" y2=".28"><stop stop-color="#e1c49f"/><stop offset=".38" stop-color="#f8e6cc"/><stop offset=".95" stop-color="#fff3de"/><stop offset="1" stop-color="#e8cba9"/></linearGradient>
    <linearGradient id="bordePlano" x2="0" y2="1"><stop stop-color="#522811" stop-opacity=".25"/><stop offset=".26" stop-color="#522811" stop-opacity="0"/><stop offset=".76" stop-color="#ffce87" stop-opacity="0"/><stop offset="1" stop-color="#ffce87" stop-opacity=".23"/></linearGradient>
    <pattern id="mostazaPlano" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="18" height="10" fill="#d89c45"/><path d="M-1 8L4 2h3l5 6h3l5-6" fill="none" stroke="#fff1d2" stroke-width="3.2"/></pattern>
    <pattern id="lunaresPlano" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#3b3541"/><rect x=".6" y=".6" width="7.8" height="7.8" rx="2.7" fill="#fff3da"/><circle cx="4.5" cy="4.5" r="1.65" fill="#342e39"/></pattern>
    <pattern id="tejidoPlano" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#7e8267"/><path d="M0 8L8 0l8 8-8 8Z M5 8l3-3 3 3-3 3Z" stroke="#e6dab9" stroke-width="1.9" fill="none"/></pattern>
    <pattern id="retalesPlano" width="42" height="32" patternUnits="userSpaceOnUse"><rect width="42" height="32" fill="#ffead2"/><path d="M0 0H25L15 17 0 11M0 16l25 3-4 13H0" fill="#92918a"/><circle cx="42" cy="18" r="16" fill="#9dc6b4"/><path d="M25 0h6l-3 31h-5Z" fill="#c57252"/></pattern>
    <pattern id="grano" width="127" height="131" patternUnits="userSpaceOnUse">${repetir(100,i=>`<ellipse cx="${i*347%127}" cy="${(i*i*127+i*5)%131}" rx="${.6+i%3*.55}" ry=".64" fill="#9e562b" opacity=".12"/>`)}</pattern>
    <pattern id="librosPlano" width="52" height="23" patternUnits="userSpaceOnUse">${['#954431','#dd9237','#885334','#506b5c','#5d3b34','#964434'].map((c,i)=>`<rect x="${8.6*i}" y="0" width="7.5" height="23" fill="${c}"/>`).join('')}</pattern>
   </defs>
   <rect x="64" y="69" width="1472" height="786" rx="20" fill="#090a15" opacity=".55"/>
   <rect x="65" y="55" width="1470" height="790" fill="url(#papel)"/>
   <rect x="65" y="55" width="1470" height="790" fill="url(#grano)"/>
   <path d="M70 74H1530M70 826H1530M1050 107V793" stroke="#9f6030" stroke-width="2"/>
   <path d="M70 82H1530M70 818H1530M1057 127V773" stroke="#b37a41"/>
   ${[1,-1].map(d=>`<g transform="translate(${d===1?0:1600} 0) scale(${d} 1)" stroke="#754122">
     <rect x="48" y="33" width="24" height="834" rx="10" fill="url(#rollo)" stroke-width="3"/><rect x="35" y="49" width="50" height="802" rx="7" fill="url(#rollo)" stroke-width="3"/>
     <path d="M36 63H84M36 837H84" stroke-width="4"/>
     <g transform="translate(101 93) scale(.8)">${flor}</g><g transform="translate(101 807) scale(.8 -.8)">${flor}</g>
   </g>`).join('')}
   <path d="${casa}" transform="translate(0 7)" fill="#67391c" stroke="#67391c" stroke-width="10"/>
   <rect x="427" y="204" width="286" height="34" fill="#9d6841"/>
   <path d="${casa}" fill="url(#parque)"/>
   <path d="M686 238H1020V722H686Z M713 238V204H816V238Z" fill="url(#tarima)"/>
   <path d="${casa}" fill="url(#bordePlano)" stroke="#472c23" stroke-width="12" stroke-linejoin="round"/>
   <path d="${casa}" stroke="#986337" stroke-width="4" fill="none"/>
   <g stroke="#633921" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
     <!-- Recibidor, entrada y espejo frente al paso abierto del salón. -->
     <path d="M139 100H231M439 100H531M137 204H233M845 113V190" stroke-width="9" stroke="#eba963"/>
     <path d="M142 102H228M442 102H528M140 202H230M843 116V187" stroke="#f8d9a1" stroke-width="3"/>
     <path d="M109 124V185" stroke="#432e31" stroke-width="7"/>
     <rect x="332" y="106" width="60" height="16" rx="4" fill="#534137"/>
     <rect x="319" y="104" width="86" height="8" rx="4" fill="#b9ddda" stroke="#995b34"/>
     <path d="M268 202V239M428 202V239M713 202V239M816 202V239" stroke-width="7" stroke="#8c5231"/>
     <path d="M513 198H553M593 198H634" stroke="#543326" stroke-width="5"/>
     <!-- Librería blanca encastrada en el muro. -->
     <rect x="460" y="211" width="214" height="32" rx="3" fill="#fff3d4"/>
     <rect x="466" y="215" width="202" height="23" fill="url(#librosPlano)" stroke="#97613a" stroke-width="1.5"/>
     <path d="M469 221H665M469 233H665" stroke="#ffe0a2" stroke-width="1" opacity=".8"/>
     <path d="M469 240H665" stroke="#fffae9" stroke-width="3"/>
     <!-- Comedor de nogal con bandeja, jarrón y tres sillas. -->
     ${asiento(605,266,0,'#a74632')}${asiento(525,325,-86,'#b9573c')}${asiento(617,390,165,'#d4a036')}
     <ellipse cx="606" cy="331" rx="65" ry="55" fill="#613522" stroke="none" opacity=".31"/>
     <ellipse cx="606" cy="323" rx="64" ry="54" fill="#8d4e34"/>
     <ellipse cx="606" cy="322" rx="59" ry="49" fill="#80432e" stroke="#b1744a"/>
     <ellipse cx="606" cy="322" rx="38" ry="32" fill="#ffedc9"/>
     <ellipse cx="606" cy="322" rx="32" ry="27" fill="none" stroke="#bc8243" stroke-dasharray="1 5"/>
     <ellipse cx="606" cy="322" rx="9" ry="8" fill="#832e3b" stroke="#541e2d"/>
     <circle cx="606" cy="322" r="3" fill="#451727" stroke="#bd695f" stroke-width="1.5"/>
     <!-- Rascador de cuerda y pelota colgante junto al brazo del sofá. -->
     <rect x="245" y="343" width="44" height="48" rx="4" fill="#b78958"/>
     <ellipse cx="267" cy="368" rx="20" ry="17" fill="#f3d9ae"/>
     <ellipse cx="278" cy="369" rx="8" ry="10" fill="#493437"/>
     <circle cx="261" cy="358" r="8" fill="#ffe0a4"/>
     <path d="M255 358h11m-9-4h8m-8 8h7M287 360q15 5 12 20" fill="none" stroke="#a06c43" stroke-width="1.6"/>
     <circle cx="299" cy="382" r="6" fill="#c75338"/>
     <!-- Sofá de lino, cojines del salón y manta doblada con flecos. -->
     <g id="sofaPlano" transform="translate(244 678) scale(1.1 1.08) translate(-244 -678)">
       <rect x="247" y="423" width="111" height="260" rx="16" fill="#512816" opacity=".31" stroke="none"/>
       <rect x="244" y="418" width="108" height="260" rx="13" fill="#c9a175"/>
       <rect x="269" y="435" width="83" height="225" rx="11" fill="url(#linoPlano)"/>
       <path d="M345 451V643" fill="none" stroke="#d8b792" stroke-dasharray="2 5"/>
       <rect x="247" y="418" width="105" height="24" rx="9" fill="#fff1d7"/>
       <rect x="247" y="654" width="105" height="23" rx="9" fill="#f4ddbc"/>
       <rect x="244" y="418" width="32" height="259" rx="11" fill="url(#linoPlano)"/>
       <path d="M251 430V662" stroke="#fff9e5" stroke-width="3"/>
       <g transform="translate(318 499) rotate(-10)">
         <path d="M17-15h9m-9 5h9m-9 5h9M17 0h9m-9 5h9m-9 5h9m-9 5h9" stroke="#ba9064"/>
         <rect x="-26" y="-19" width="47" height="38" rx="5" fill="#fffbec" stroke="#aa805a"/>
         <path d="M-19-17v34m6-34v34m6-34v34m6-34v34m6-34v34m6-34v34m4-34v34" stroke="#e5d7bd" stroke-width="1.5"/>
       </g>
       <g transform="translate(295 466) rotate(7)"><rect x="-17" y="-24" width="34" height="48" rx="8" fill="url(#mostazaPlano)"/></g>
       <rect x="277" y="526" width="29" height="50" rx="8" transform="rotate(-8 291 551)" fill="#6ba6a2"/>
       <rect x="279" y="602" width="37" height="52" rx="9" transform="rotate(7 297 628)" fill="#c95231"/>
     </g>
     <!-- Mesa baja de mármol con borde dorado y mando. -->
     <g id="mesaBajaPlano" transform="translate(417 540) scale(1.1) translate(-406 -540)">
       <rect x="369" y="480" width="81" height="133" rx="6" fill="#542c1b" stroke="none" opacity=".29"/>
       <rect x="367" y="474" width="78" height="132" rx="4" fill="#e2b065"/>
       <rect x="371" y="477" width="70" height="125" rx="2" fill="#fff9ed" stroke="#ba8954" stroke-width="1.1"/>
       <path d="M431 478l-8 9 2 6-7 11 3 6m5-25-7 3M379 601l10-17-1-9 5-6" fill="none" stroke="#cbc5b7" stroke-width="1.5"/>
       <g transform="translate(386 586) rotate(9)">
         <rect x="-5" y="-12" width="10" height="24" rx="2" fill="#2c2931" stroke="#3b2a25"/>
         <circle cx="-2" cy="-8" r="1.4" fill="#ef6256" stroke="none"/>
         <path d="M-2-3V8M2-3V8" stroke="#d2c8bc" stroke-dasharray="1 3" stroke-width="1.4"/>
       </g>
     </g>
     <!-- Mueble de la tele, silla de director y lámpara junto al estor. -->
     <circle cx="649" cy="433" r="15" fill="#524847"/>
     <rect x="625" y="448" width="47" height="150" rx="4" fill="#bd8352"/>
     <rect x="628" y="451" width="41" height="143" rx="3" fill="#d39a61" stroke="#ffd99b" stroke-width="1.5"/>
     <path d="M634 484l22 10m-22 70 22-10" fill="none" stroke="#75543c" stroke-width="4"/>
     <rect x="650" y="460" width="10" height="126" rx="3" fill="#242333" stroke="#332534"/>
     <path d="M659 464V581" stroke="#fff6e2" stroke-width="3"/>
     <rect x="616" y="622" width="53" height="49" rx="3" fill="#70371d" stroke="none" opacity=".4"/>
     <rect x="616" y="620" width="52" height="48" fill="#bf3536"/>
     <path d="M622 624v39" stroke="#f08c63" stroke-dasharray="3 4"/>
     <rect x="662" y="620" width="8" height="48" rx="3" fill="#d54941"/>
     <path d="M614 620h58M614 669h58" stroke-width="5"/>
     <rect x="555" y="705" width="87" height="10" rx="2" fill="#ffeccc"/>
     <path d="${repetir(12,i=>'M'+(560+7*i)+' 707v6')}" stroke="#c29771"/>
     <ellipse cx="611" cy="685" rx="20" ry="16" fill="#302b36"/>
     <path d="M590 683h43" stroke="#e6bb75" stroke-width="5"/>
     <circle cx="591" cy="682" r="11" fill="#fff0bd"/><circle cx="633" cy="682" r="11" fill="#fff0bd"/>
     <rect x="246" y="693" width="116" height="22" rx="6" fill="#fff0d6"/>
     <path d="M255 707H352" stroke="#665142" stroke-width="4"/>
     <path d="M377 722H550" stroke-width="10" stroke="#a3d8d0"/>
     <path d="M377 723H550V744H377Z" fill="#d5aa76"/>
     <path d="M380 733H547" stroke-width="7" stroke-dasharray="2 9"/>
     <path d="M378 714H549" stroke-width="6" stroke="#f4dfb8"/>
     ${regalos()}
     <!-- Estudio. Hoja abierta a la izquierda y diez puertas de armario. -->
     <path d="M809 241q0 79-94 79" fill="none" stroke="#99643d" stroke-dasharray="5 6"/>
     <path d="M714 241v79" stroke-width="8" stroke="#754126"/>
     <path d="M716 243v75" stroke-width="4" stroke="#dd9c55"/>
     <circle cx="723" cy="307" r="3" fill="#ffdb7c"/>
     <rect x="693" y="350" width="52" height="366" fill="#a6643c"/>
     ${repetir(10,i=>`<g transform="translate(695 ${352+i*36.2})">
       <rect width="47" height="36" rx="1.5" fill="${i%2?'#cf8e54':'#d99c60'}" stroke-width="1.6"/>
       <path d="M5 31V5H42" fill="none" stroke="#efb87a" stroke-width="1.4"/>
       <circle cx="40" cy="${i%2?5:31}" r="2.5" fill="#724327" stroke-width="1"/>
     </g>`)}
     <!-- Equipo de música y mesa de marquetería. -->
     <rect x="830" y="245" width="66" height="50" rx="3" fill="#774129"/>
     <rect x="836" y="249" width="54" height="40" rx="2" fill="#b8794e"/>
     <ellipse cx="857" cy="269" rx="17" ry="15" fill="#42383c"/>
     <circle cx="857" cy="269" r="3.5" fill="#d3ba88"/>
     <path d="M881 257v14l-7 9" stroke="#e9c590" fill="none" stroke-width="3"/>
     <rect x="902" y="245" width="110" height="50" rx="2" fill="#864531"/>
     <rect x="908" y="250" width="98" height="40" fill="#9d593c" stroke="#d89c65"/>
     ${repetir(4,i=>`<path d="M${909+24*i} 270l12-18 12 18-12 18Z" stroke="#d09764" stroke-width="1.5" fill="none"/>`)}
     <ellipse cx="817" cy="277" rx="10" ry="9" fill="#37313b"/>
     <ellipse cx="809" cy="300" rx="9" ry="8" fill="#709eac"/>
     <ellipse cx="830" cy="300" rx="9" ry="8" fill="#91522e"/>
     <!-- Rincón de lectura con alfombra, butaca, mesita, globo y diván. -->
     <path d="M857 320H1011V535H857Z" fill="#77785b"/>
     <rect x="860" y="326" width="148" height="203" fill="url(#tejidoPlano)" stroke="#eee0bf"/>
     <path d="M870 338H998V516H870Z" stroke="#77785b" stroke-width="5" fill="none"/>
     <rect x="935" y="328" width="70" height="61" rx="11" fill="url(#lunaresPlano)"/>
     <rect x="989" y="326" width="16" height="64" rx="6" fill="url(#lunaresPlano)"/>
     <ellipse cx="898" cy="441" rx="34" ry="29" fill="#82ac94"/>
     <ellipse cx="898" cy="441" rx="29" ry="24" fill="none" stroke="#c5dac0" stroke-width="3" stroke-dasharray="1 6"/>
     <ellipse cx="977" cy="448" rx="40" ry="35" fill="#8f4a31"/>
     <circle cx="977" cy="448" r="30" fill="#d79c58"/>
     <path d="M950 435q27 10 54 0M948 452q30 10 58 0M977 418q-23 32 0 60m0-60q23 32 0 60" fill="none" stroke-width="1.6" stroke="#ab663d"/>
     <path d="M946 466l62-36" stroke="#7d412e" stroke-width="4"/>
     <circle cx="996" cy="464" r="16" fill="#ffdf91" stroke="#b57b3d"/>
     <rect x="855" y="512" width="157" height="63" rx="12" fill="#ae6324"/>
     <rect x="864" y="511" width="139" height="53" rx="8" fill="#edaa49"/>
     <rect x="859" y="559" width="149" height="17" rx="7" fill="#d99138"/>
     ${[856,995].map(x=>`<rect x="${x}" y="513" width="15" height="50" rx="6" fill="#e69a36"/>`).join('')}
     ${[896,971].map((x,i)=>`<g transform="translate(${x} 546) rotate(${i?170:9})"><rect x="-21" y="-15" width="42" height="30" rx="8" fill="url(#retalesPlano)"/></g>`).join('')}
     <!-- Escritorio, lámpara verde y silla de cuero. -->
     <rect x="925" y="578" width="88" height="125" rx="3" fill="#fff3dc"/>
     <path d="M983 588l9 48m-1 7-19 42" stroke="#35323b" stroke-width="7"/>
     <rect x="943" y="615" width="15" height="36" rx="2" fill="#51434a"/>
     <path d="M947 620v26m6-26v26" stroke="#e8c588" stroke-width="3" stroke-dasharray="1 4"/>
     <ellipse cx="950" cy="666" rx="5" ry="6" fill="#42373a"/>
     <rect x="947" y="584" width="17" height="25" rx="7" fill="#226858"/>
     <rect x="833" y="612" width="66" height="59" rx="12" fill="#843d30"/>
     <rect x="831" y="610" width="17" height="63" rx="7" fill="#723428"/>
     <path d="M855 611h34m-34 60h34" stroke="#392b31" stroke-width="6"/>
     <path d="M820 722H1010" stroke-width="8" stroke="#a3d8d0"/>
     <path d="M818 712H1010" stroke-width="6" stroke="#ffe8be" stroke-dasharray="3 5"/>
   </g>
   <g id="lugaresPlano"></g>
   <g text-anchor="middle" transform="translate(1285 0)">
     <g transform="translate(0 155)" stroke="#874822" stroke-width="3" fill="#d99b42" stroke-linejoin="round">
       <path d="M-37-15l19 11 18-23L18-4l19-11-8 30h-58Z M-27 21h54"/><circle cx="-38" cy="-17" r="4"/><circle cx="38" cy="-17" r="4"/><circle cy="-29" r="4"/>
     </g>
     <text class="titulo" font-size="54" y="242">El mapa de</text>
     <text class="caligrafia" font-size="81" y="324">Platón</text>
     <text id="resueltosPlano" font-size="27" y="377"></text>
     <g transform="translate(0 411)">${adorno}</g>
     <g text-anchor="start">
       ${['Sin descubrir','Descubierto','Iniciado','Resuelto'].map((nombre,n)=>`<g transform="translate(-124 ${464+63*n})">${circulo(0,0,n,21)}<text x="44" y="9" font-size="28">${nombre}</text></g>`).join('')}
       <path d="M-150 697H150" stroke="#995527" opacity=".62"/>
       ${gato(-124,748,.82)}<text x="-80" y="757" font-size="28" id="dondePlano"></text>
     </g>
   </g>
  </svg>`;
  contenedor.append(capa);
  // El emblema se aparta dentro de su propia estancia. En el extremo
  // del pasillo sólo se puede desplazar a la derecha del gato.
  const limites={pasillo:[142,804,138,169],salon:[278,644,275,687],estudio:[724,982,275,687]};
  const sitios=[[0,-88],[-88,0],[0,88],[88,0],[-71,-71],[-71,71],[71,-71],[71,71],
    [-100,-32],[100,-32],[-100,48],[100,48],[-162,0],[162,0],[0,-162],[0,162]];
  function dibujar(mapa){
    const {x,z,estados}=mapa;
    const px=458+100*x,py=480+84*z;
    const faltan={pasillo:0,salon:0,estudio:0};
    let resueltos=0,marcas='';
    const ocupados=[[px,py]];
    for(const [id,[u,v,zona,nombre]] of Object.entries(puntos)){
      const n=estados[id];
      if(!n){faltan[zona]++;continue}
      if(n===3)resueltos++;
      // Separar las insignias del gato y unirlas al punto real con un trazo.
      let a=u,b=v;
      if(Math.hypot(u-px,v-py)<77){
        const [x0,x1,y0,y1]=limites[zona];
        const libre=sitios.find(([dx,dy])=>u+dx>=x0&&u+dx<=x1&&v+dy>=y0&&v+dy<=y1&&
          ocupados.every(([x,y])=>Math.hypot(x-u-dx,y-v-dy)>80)&&
          Object.values(puntos).every(([x,y])=>Math.hypot(x-u-dx,y-v-dy)>79));
        if(libre){
          a+=libre[0];b+=libre[1];
          marcas+=`<path d="M${u} ${v}L${a} ${b}" stroke="#512f1f" stroke-width="4" stroke-dasharray="6 4"/>`
        }
      }
      ocupados.push([a,b]);
      const tinta=n===3?'#3c271c':'#fff9e6';
      marcas+=`<g transform="translate(${a} ${b})"><title>${nombre}</title>
        <circle cy="3" r="32" fill="#573421" opacity=".47"/>
        <circle r="31" stroke="#43281c" stroke-width="2.5" fill="${colores[n]}"/>
        <circle r="28" fill="none" stroke="#fff1c8" stroke-width="2"/>
        <g stroke="${tinta}" color="${tinta}" fill="none" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">${objetos[id]}</g>
        ${circulo(23,18,n,16)}</g>`
    }
    function rotulo(x,y,nombre,n){
      const offset=nombre==='Estudio'?10:0;
      return `<g transform="translate(${x} ${y})">
       <text y="10" x="${n?-53+offset:0}" class="titulo" font-size="29" text-anchor="${n?'end':'middle'}">${nombre}</text>
       ${n?circulo(-24+offset,0,0,15)+`<text x="${offset}" y="7" font-size="20">${n} por descubrir</text>`:''}</g>`
    }
    const enPasillo=z< -2.88;
    // El rótulo se aparta de Platón al cruzar el pasillo.
    const pendientes=faltan.pasillo;
    const izquierda=enPasillo&&px>470;
    const centro=!enPasillo?547:pendientes?(izquierda?284:656):(izquierda?344:604);
    const radio=pendientes?174:94;
    capa.querySelector('#lugaresPlano').innerHTML=
      `<g transform="translate(${centro} 153) scale(${enPasillo&&pendientes ? .82 : 1})">
       <rect x="${-radio}" y="-30" width="${2*radio}" height="60" rx="8" fill="#f3d9a5" stroke="#733f28" stroke-width="2"/>
       ${rotulo(0,0,'Pasillo',pendientes)}</g>`+rotulo(451,781,'Salón',faltan.salon)+
      rotulo(851,781,'Estudio',faltan.estudio)+marcas+gato(px,py,1);
    capa.querySelector('#dondePlano').textContent=enPasillo?'En el pasillo':x>2.2?'En el estudio':'En el salón';
    capa.querySelector('#resueltosPlano').textContent=resueltos+' de '+Object.keys(puntos).length+' resueltos'
  }
  let limite,ultimo='';
  function ocultar(){
    clearTimeout(limite);
    capa.hidden=true
  }
  function mostrar(m){
    if(!m||!m.estados||!Number.isFinite(m.x)||!Number.isFinite(m.z)||
       !Object.keys(puntos).every(id=>[0,1,2,3].includes(m.estados[id])))return;
    const clave=JSON.stringify(m);
    if(ultimo!==clave){dibujar(m);ultimo=clave}
    capa.hidden=false;
    clearTimeout(limite);
    // Solo la tele necesita caducar el plano si desaparece el emisor.
    if(contenedor===document.body)limite=setTimeout(ocultar,3100)
  }
  return {mostrar,ocultar,get visible(){return !capa.hidden}}
}
