'use strict';
// Plano cenital en las coordenadas del juego. El receptor sólo recibe una
// instantánea, sin respuestas, textos del jugador ni imágenes del móvil.
function crearPlanoTV(contenedor=document.body){
  const capa=document.createElement('div');
  capa.id='cartaCasa';capa.hidden=true;
  const puntos={
    mascara:[157,154,'pasillo','Mask of Fear'],
    found:[514,268,'salon','Estantería'],
    cristo:[651,465,'salon','Cristo'],
    robot:[651,556,'salon','Robot'],
    balcon:[443,711,'salon','Balcón'],
    vinyl:[865,266,'estudio','Tocadiscos'],
    globo:[962,448,'estudio','Bola del mundo'],
    premio:[969,615,'estudio','Coches de F1']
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
  const casa='M106 102H840V204H810V238H1018V722H686V238H718V204H403V238H678V722H238V238H282V204H106Z';
  const estrella='<path d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z"/>';
  const flor='<path d="M0 0Q7-15 23 0Q7 15 0 0M0 0Q16 3 16 16Q3 16 0 0M0 0Q-15 7 0 23Q15 7 0 0" fill="#91522b"/>';
  const adorno=`<path d="M-146 0h120m52 0h120M-22 0l11-5 11 5 11-5 11 5-11 5L0 0l-11 5Z" fill="none" stroke="#985525" stroke-width="1.6"/>${estrella}`;
  function asiento(x,y,a,color){
    return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-21" y="-20" width="42" height="40" rx="8" fill="${color}"/><rect x="-22" y="-23" width="44" height="10" rx="4" fill="#985335"/></g>`
  }
  function planta(x,y,r){
    return `<g transform="translate(${x} ${y}) scale(${r/27})" stroke="#454a32"><circle r="17" fill="#8f512e"/>${repetir(8,i=>`<path transform="rotate(${i*45})" d="M0 0Q-15-14 0-27Q14-14 0 0" fill="${i%2?'#789065':'#4c7458'}"/>`)}<circle r="6" fill="#b5b563"/></g>`
  }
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
    <pattern id="parque" width="92" height="30" patternUnits="userSpaceOnUse"><rect width="92" height="30" fill="#e5b47a"/><path fill="#edc48b" d="M0 0h92v15H0Z"/><path d="M0 0H92M0 15H92M23 0V15M72 15V30" stroke="#9e6843" opacity=".42"/></pattern>
    <pattern id="madera" width="12" height="50" patternUnits="userSpaceOnUse"><rect width="12" height="50" fill="#bd7745"/><path d="M0 0V50" stroke="#704627"/></pattern>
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
   <path d="${casa}" stroke="#472c23" stroke-width="12" fill="url(#parque)" stroke-linejoin="round"/>
   <path d="${casa}" stroke="#986337" stroke-width="4" fill="none"/>
   <g stroke="#663924" stroke-width="2" stroke-linejoin="round">
     <!-- Pasillo y los dos pasos a las habitaciones -->
     <rect x="174" y="122" width="606" height="62" rx="8" fill="#ba6950"/><rect x="181" y="128" width="592" height="50" rx="5" fill="none" stroke="#efbb77" stroke-dasharray="6 4"/>
     <path d="M320 102h86m52 0h81M156 204h90M840 118v68" stroke-width="7" stroke="#dfae69"/>
     <path d="M284 240q105 0 105 85m335-86q0 80 78 80" fill="none" stroke="#ad8053" stroke-dasharray="6 4"/>
     <path d="M284 240v85m520-80v74" stroke-width="7"/>
     <!-- Salón -->
     <rect x="311" y="438" width="264" height="214" rx="7" fill="#b96b4a"/><rect x="321" y="448" width="244" height="194" rx="3" fill="#ce8764" stroke="#ffd28c" stroke-width="3"/>
     <path d="M335 462h216v166H335Z M335 545l108-83 108 83-108 83Z" stroke="#ffe0a6" opacity=".66" fill="none"/>
     <rect x="248" y="417" width="103" height="255" rx="16" fill="#bd885c"/>
     <rect x="249" y="414" width="100" height="253" rx="15" fill="#ffedc5"/>
     ${repetir(3,i=>`<rect x="269" y="${437+i*69}" width="80" height="68" rx="10" fill="#f5d9a8"/>`)}
     <rect x="247" y="419" width="27" height="244" rx="12" fill="#f8e6bf"/>
     <rect x="272" y="448" width="39" height="42" rx="7" transform="rotate(13 292 469)" fill="#58877c"/>
     <rect x="269" y="589" width="40" height="44" rx="7" transform="rotate(-13 289 611)" fill="#b44e37"/>
     <rect x="377" y="464" width="77" height="130" rx="8" fill="url(#madera)"/><rect x="382" y="465" width="67" height="121" rx="5" fill="#fff2d6"/>
     <rect x="421" y="533" width="10" height="32" rx="3" transform="rotate(13 426 549)" fill="#453e40"/>
     <rect x="465" y="248" width="202" height="31" rx="4" fill="#663823"/><path d="M470 252h192v21H470Z" fill="url(#librosPlano)" stroke="none"/>
     ${asiento(598,293,0,'#e7b13e')}${asiento(539,368,-107,'#b95735')}${asiento(618,414,164,'#b95735')}
     <circle cx="596" cy="355" r="54" fill="url(#madera)"/><circle cx="596" cy="352" r="49" fill="#f6ddb3"/>
     ${planta(596,351,22)}${planta(283,376,25)}
     <rect x="626" y="427" width="38" height="172" rx="4" fill="#865737"/><rect x="637" y="447" width="15" height="130" rx="4" fill="#283439"/>
     ${asiento(624,659,90,'#c94435')}
     <path d="M347 722H549M814 722H986" stroke-width="9" stroke="#a3d8d0"/><path d="M347 722H549v23H347Z" fill="#dbb279"/><path d="M350 732H546" stroke-width="6" stroke-dasharray="3 9"/>
     <!-- Estudio -->
     <rect x="698" y="350" width="56" height="358" fill="url(#madera)"/>
     ${repetir(6,i=>`<rect x="700" y="${351+i*59}" width="52" height="58" fill="#e6c594"/><circle cx="743" cy="${379+i*59}" r="2"/>`)}
     <path d="M832 249h174v46H832Z" fill="url(#madera)"/>
     <rect x="846" y="344" width="157" height="213" fill="#788661"/><path d="M855 353h139v195H855Z" fill="none" stroke="#e1ce8b" stroke-width="3" stroke-dasharray="7 3"/>
     <rect x="937" y="324" width="66" height="69" rx="14" fill="#b6734a"/><rect x="939" y="339" width="52" height="40" rx="7" fill="#e9aa67"/>
     <circle cx="964" cy="448" r="34" fill="#97603d"/><circle cx="897" cy="440" r="26" fill="#79a196"/>
     <rect x="855" y="473" width="146" height="59" rx="10" fill="#d5a036"/><path d="M868 478h120v36H868Z" fill="#edc165"/>
     <rect x="924" y="559" width="81" height="134" rx="3" fill="#fff0d1"/>
     <path d="M980 567l9 49m0 9-9 58" stroke="#3b3d3c" stroke-width="8"/><rect x="941" y="591" width="14" height="46" fill="#775747"/>
     ${asiento(873,625,-90,'#4d5261')}${planta(791,683,24)}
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
        const sitios=[[0,-88],[-88,0],[0,88],[88,0],[-71,-71],[-71,71],[71,-71],[71,71]];
        const libre=sitios.find(([dx,dy])=>u+dx>=142&&u+dx<=982&&v+dy>=232&&v+dy<=692&&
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
