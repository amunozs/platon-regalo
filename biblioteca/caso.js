'use strict';
// Escena de la partida. El cuaderno y sus diálogos comparten el guardado,
// el sonido y el historial de la casa. Los estilos de papel se limitan al caso.
function misterio(){
 const host=document.createElement('div');
 host.className='fill';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<link rel="stylesheet" href="${document.getElementById('estiloMisterio').href}">
   <div class="balcony"><div id="dust" aria-hidden="true"></div><div id="stage"></div>
   <dialog id="modal" aria-labelledby="modalName"></dialog><div class="sr" id="status" role="status"></div></div>`;
 play.replaceChildren(host);
 registerExit();
 cleanup=target=>{if(target!=='folio')unregisterExit()};
 abrirCaso(root,host,g)
}
function abrirCaso(root,host,partida){
 const $=s=>root.querySelector(s),stage=$('#stage'),dlg=$('#modal');
 const g=partida.misterio,hard=partida.dificil===true;
 const {Books,CaseColors,Hours}=Biblioteca,caso=Biblioteca.caso(hard);
 $('.balcony').classList.toggle('easy',!hard);
 const drawings={
  back:'M20 12H4m7-7-7 7 7 7',menu:'M4 6h16M4 12h16M4 18h16',
  Luna:'M20 15a9.3 9.3 0 0 1-11-12A9.5 9.5 0 1 0 20 15Z M17 2v7M13.5 5.5h7',
  Llave:'M12 9a5.1 5.1 0 1 1-10.2 0A5.1 5.1 0 0 1 12 9ZM10 13l9 9 3-3m-6 0 3-3M5.2 8a1 1 0 1 1 2 0 1 1 0 1 1-2 0',
  Corona:'M3 7l5 4 4-7 4 7 5-4-2 10H5ZM5 20h14M12 12v2',
  Pluma:'M3 22 17 7M7 18Q6 1 21 3q.2 5-2 9l-5 1 3 1q-3 4-10 4Z',
  Sol:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  Torre:'M6 3h3v3h2V3h2v3h2V3h3v6l-2 2 1 8 2 2H5l2-2 1-8-2-2ZM8 10h8m-5 11v-5q1-2 2 0v5',
  Ojo:'M1.5 12q10.5-14 21 0-10.5 14-21 0ZM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM12 2v2m0 16v2M5 4l1 2m12 12 1 2M5 20l1-2M18 6l1-2',
  Pez:'M2 12q7-11 16-2l4-3v10l-4-3Q9 23 2 12ZM9 7q-3 5 0 10M5.5 12h.2M12 7l-2-4 6 5',
  Rosa:'M12 4Q16 0 18 5q6 0 3 6 3 5-3 6-1 6-6 2-5 4-6-2-6-1-3-6-3-6 3-6 2-5 6-1ZM6 8q5 1 6 7 1-6 6-7-6 14-12 0ZM9.5 8q2.5-4 5 0L12 11Z',
  glass:'M17 10a7.3 7.3 0 1 1-14.6 0 7.3 7.3 0 0 1 14.6 0ZM15 15l7 7M6 10q0-3 3-4',
  hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M10 9l2 2 2-2m-2 2v6',
  close:'M5 5l14 14M19 5 5 19',yes:'M4 12l5 5 11-11',restart:'M3 9a9 9 0 1 1 0 5M3 3v6h6',
  photo:'M3 4h18v16H3ZM3 17l6-6 4 4 2-2 6 5M17 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  file:'M4 3h6l3 3h8v14H3V3ZM7 11h10M7 15h7',
  talk:'M20 3H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3v4l6-4h7a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM7 9h10M7 13h6',
  robot:'M6 6h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3ZM12 2v4M10 2h4M6 11l3 1m6 0 3-1M9 16h6M1 11v4m22-4v4',
  cross:'M9.8 2h4.4v5H20v4h-5.8v11H9.8V11H4V7h5.8Z',
  ghost:'M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3ZM9 10v2m6-2v2',
  wave:'M2 10v4M5.3 7v10M8.6 3v18M12 8v8M15.4 5v14M18.7 8v8M22 10v4',
 };
 const ico=(name,c='')=>`<svg aria-hidden="true" class="icon ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${drawings[name]}"/></svg>`;
 const paw=`<svg class="paw" viewBox="0 0 52 50" fill="currentColor" aria-hidden="true"><ellipse cx="9" cy="21" rx="5.6" ry="8" transform="rotate(-29 9 21)"/><ellipse cx="20" cy="11" rx="5.7" ry="8.3" transform="rotate(-10 20 11)"/><ellipse cx="33" cy="11" rx="5.7" ry="8.3" transform="rotate(10 33 11)"/><ellipse cx="44" cy="21" rx="5.6" ry="8" transform="rotate(29 44 21)"/><path d="M25 21c-6 0-8 4-12 9-5 7-5 15 3 15 4 0 6-2 10-2s7 2 11 2c8 0 9-8 2-16-5-5-6-8-14-8Z"/></svg>`;
 drawings.dove='M2 19l5-6Q6 2 14 4q3 .4 4 3l4 2-4 1q-1 8-8 8l-1 3m5-4 1 4M2 19l6-1M7 13l7-1q-2 5-7 4M14.2 7.6h.15M8 9q4 2 8 1';
 const title='El libro caído';
 function note(frequency,duration=.24,delay=0,level=.042,type='sine'){
  init();tone(69+12*Math.log2(frequency/440),duration,2*level,delay,type)
 }
 function chime(){[523.25,659,784,1046,1318,1568].forEach((f,i)=>{note(f,1.56,i*.128);note(2.01*f,.56,i*.128,.012)})}
 function noise(){note(141,.22,0,.044,'triangle');note(89,.28,.1)}
 function say(t){$('#status').textContent=t}
 function btn(act,text,cls='',attrs=''){return `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${text}</button>`}
 const tool=(act,icon,label,extra='')=>btn(act,ico(icon),'round '+extra,`aria-label="${label}" title="${label}"`);
 function drawDialog(title,content,tag=''){
  dlg.innerHTML=`<div class="paper">${tool('dismiss','close','Cerrar','close') }${tag?`<div class="eyebrow">${tag}</div>`:''}<h2 id="modalName">${title}</h2>${content}</div>`;
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
 }
 function bar(){
  return `<header>${tool('back','back','Volver al salón')}<h1>${title}</h1>${tool('menu','menu','Menú de la partida')}</header>`
 }
 function footer(){return `<div class="footer">${btn('restart',ico('restart')+'Borrar','quiet')}${btn('rules',ico('file')+'Encargo','quiet')}${btn('hint',ico('hint')+'Pista','quiet')}</div>`}
 function paint(){
  stage.innerHTML=`<section class="frame">${bar()}${g.won?mysteryEnding():caseGame()}${g.won?'':footer()}</section>`;
  save();
 }
 function rules(start=false){
  const intro=`<p>Ana, ¿me echas una mano? Esta madrugada Platón tiró un libro de la estantería. Gaspar, por encubrir al gato, volvió a dejarlo en su sitio.</p>
  <p>¿Y sabes qué me ha contestado cuando le he preguntado cuál era? «¿Qué libro?»</p>
  <p>Tenemos que averiguarlo, Ana. En ese libro está la pista para encontrar tu regalo más importante.</p>
  <p>Te he dejado mi informe en el carro. Platón ha querido añadir una nota.</p>
  <blockquote>«Técnicamente, lo tiró la gravedad.${hard?' Y esa paloma me tiene manía.':''}»</blockquote>
  <div class="tip">De los ${hard?'cuatro':'tres'} testigos, solo uno miente. ¿Quién es? ¿Qué libro cayó y a qué hora?</div>`;
  drawDialog(title,intro+btn('begin',start?'Investigar':'Continuar','primary wide'),'Un mensaje de Melchor')
 }
 const hints=hard?[
  'Las dos huellas solo te permiten ordenar dos saltos. El de abajo podría ir antes de los dos, entre ellos o después. Prueba a escribir los tres órdenes posibles.',
  'Relee lo que cuenta el perito sobre los libros que quedaron. Después, piensa qué tendría que haber pasado si el Cristo de las derivadas dijera la verdad y el libro hubiera caído en el último salto.',
  'El último salto no pudo ser arriba. Si el libro cayó abajo en ese salto, mentiría la paloma y necesitarías un libro blanco que no estuviera a la derecha. Si cayó en el centro, con la Pluma nadie mentiría y con la Torre mentirían dos. ¿Qué orden encaja si el Cristo de las derivadas miente?'
 ]:[ 'Si con cada salto quedaba menos leche en la pata, ¿en qué balda dejó la huella con más leche? Ordena las tres y asígnales una hora.',
  'Compara la foto con lo que dice el perito sobre los dos libros que quedaron en la balda. Si quitas el del centro sin mover los otros dos, ¿qué verías?',
  'Supón que el Cristo de las derivadas dice la verdad. A las tres y cuarto, Platón saltó a la balda central. El Sol habría dejado un hueco. Con la Pluma dirían la verdad los tres y con la Torre mentirían dos. ¿Qué libro encaja con lo que dicen el Robot y Mask of Fear?'
 ];
 function mysteryEnding(){
  const symbol=Books[g.book];
  return `<div class="ending solvedCase">
   <div class="eyebrow">Caso cerrado</div>
   <div class="bookScene">
    <div class="whiteVolume">
     <div class="spine marfil volumeSpine" aria-hidden="true">${ico(symbol)}<b>${symbol}</b><small>blanco</small></div>
     <div class="whiteCover">
      <span class="moonSeal">${ico(symbol)}</span>
      <span class="author">Dante Alighieri</span>
      <strong>La divina<br>comedia</strong>
      <span class="imprint">Abada</span>
     </div>
    </div>
   </div>
   <h2>La ${symbol} · ${Hours[g.time]}</h2>
   <p>El Cristo de las derivadas mintió.</p>
   <blockquote>«Una cosa es perdonarle y otra encubrirle. Hoy he hecho las dos.»</blockquote>
   <details class="deduction"><summary>Cómo se resuelve</summary>
    <p>El perito encontró los otros dos libros juntos y en su sitio. Si se hubiera caído el del centro, habría quedado un hueco.</p>
    ${hard?`<p>La huella de arriba tenía más leche que la del centro. Platón saltó arriba antes que al centro, así que el último salto tuvo que ser al centro o abajo.</p>
    <p>Si el Cristo de las derivadas dijera la verdad, el libro habría caído en ese último salto. Si fue abajo, la paloma mentiría. El Robot y Mask of Fear tendrían que decir la verdad, pero el único libro blanco de abajo está a la derecha.</p>
    <p>Si fue al centro, la paloma diría la verdad. Con la Pluma los cuatro dirían la verdad y con la Torre mentirían dos. El Sol habría dejado un hueco. Por tanto, mintió el Cristo de las derivadas.</p>
    <p>El libro era blanco y estaba a la izquierda. Quedan la Luna y la Pluma. Si fuera la Pluma, el salto al centro vendría después de los otros dos, por las huellas y por lo que vio la paloma. Sería el último, justo lo que acabamos de descartar.</p>
    <p>Fue la Luna. La paloma sitúa el salto de abajo antes de la caída y las huellas sitúan el del centro después.</p>
    <ol class="timeline"><li>03:05 <b>Abajo</b></li><li>03:10 <b>Arriba</b></li><li>03:15 <b>Centro</b></li></ol>`:`<p>A las 03:15, Platón dejó la huella con menos leche en la balda central. Si hubiera caído la Pluma, los tres cuadros dirían la verdad. Si hubiera caído la Torre, mentirían dos. Así que el Cristo de las derivadas mintió sobre la hora.</p>
    <p>El Robot y Mask of Fear dicen la verdad. De las otras dos baldas, solo la Luna tiene el lomo blanco y está a la izquierda. La huella con más leche corresponde al primer salto, a las 03:05.</p>
    <ol class="timeline"><li>03:05 <b>Arriba</b></li><li>03:10 <b>Abajo</b></li><li>03:15 <b>Centro</b></li></ol>`}
   </details>
   ${btn('review',ico('file')+'Revisar las pruebas','reviewButton wide')}${btn('open','Abrir el libro','primary wide')}
  </div>`
 }
 function win(){
  g.won=true;solucionTemporal=null;dlg.close();chime();paint();host.scrollTop=0;
  if(motion)$('.bookScene').classList.add('unveil');
  say('El Cristo de las derivadas mintió. Has encontrado La divina comedia de Dante Alighieri.')
 }
 // La foto se conserva intacta al revisar el expediente cerrado.
 function shelf(readOnly=false){
  const tones={'marfil':'blanco','rubí':'rojo','jade':'verde','zafiro':'azul'};
  const sizes=[[.94,.93],[.96,.91],[1.13,.97],[1.07,.94],[.9,1],[1,.9],[.9,.92],[.97,.97],[1.08,1]];
  return `<div class="shelf">${[0,1,2].map(row=>`<div class="plank">${[0,1,2].map(col=>{
   const i=row*3+col,off=!readOnly&&g.out.includes(i);
   const color=tones[CaseColors[i]], [w,h]=sizes[i];
   const body=`${ico(Books[i])}<b>${Books[i]}</b><small>${color}</small>`;
   const attrs=`style="--thick:${w};--tall:${h}"`,cls='book spine '+CaseColors[i];
   if(readOnly)return `<span class="${cls}" ${attrs}>${body}</span>`;
   const label=`Tachar ${Books[i]}, lomo ${color}`;
   return btn('book:'+i,body+(off?ico('close','cross'):''),
    cls+(off?' off':''),`${attrs} aria-label="${label}" aria-pressed="${off}"`)
  }).join('')}</div>`).join('')}</div>`;
 }
 function photo(){
  return `<div class="photo">
  <div class="eyebrow">Salón · 02:56 · Antes de la caída</div>
  ${shelf()}
  <p class="caption">Toca un libro para tacharlo o recuperarlo.<br>Responde en <b>«Mi teoría»</b>.</p></div>`
 }
 function files(){
  return `<div class="evidence">
  <article class="sheet"><h3>${ico('wave')}Sonidos del salón</h3>
  <p>Alexa detectó tres golpes en la estantería, uno por cada salto de Platón.</p>
  <div class="hours">${Hours.map(h=>`<b>${h}</b>`).join('')}</div>
  </article>
  <article class="sheet prints milk"><h3>${paw}La pata de leche</h3>
  <p>Platón metió la pata en la leche de los camellos y dejó una huella en cada balda de la estantería. Con cada salto dejó menos leche.</p>
  <div class="stamps">
   <span class="stamp">${paw}Balda de arriba<small>Más leche</small></span>
   <span class="stamp">${paw}Balda del medio<small>Menos leche</small></span>
   ${hard?`<span class="stamp swept"><svg class="paw" viewBox="0 0 52 50" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path stroke-width="4" d="M7 18Q24 19 39 10M5 26Q25 25 46 17M10 31Q25 29 40 24M16 37L34 32"/><path stroke-width="2" d="M7 12L25 9M6 38l4-1M29 40l13-4"/></svg>Balda de abajo<small>Huella borrada</small></span>`:`<span class="stamp">${paw}Balda de abajo<small>Cantidad intermedia</small></span>`}
  </div>${hard?'<p class="comparison">Un coletazo borró la huella de abajo. Solo se pueden comparar las otras dos.</p>':''}</article>
  ${btn('report',`<span class="reportHead">${insurer}</span><span class="reportName">Informe pericial</span><span class="reportLink">Leer informe <span aria-hidden="true">→</span></span>`,'reportCard')}</div>`;
 }
 const claimData={
  "marca":"Seguros Reales de Oriente",
  "titulo":"Informe pericial de siniestro doméstico",
  "hechos":"El animal saltó una vez a cada una de las tres baldas. En uno de los aterrizajes provocó la caída de un ejemplar de esa misma balda.",
  "secciones":[
   ["Datos del siniestro",[
    ["Fecha del siniestro","6 de enero de 2027"],
    ["Localización","Salón de la vivienda"],
    ["Objeto afectado","Libro de tapa dura"],
    ["Naturaleza del siniestro","Caída en altura"]
   ]],
   ["Inspección y daños",[
    ["Daños materiales","Abolladura en la esquina inferior del ejemplar."],
    ["Estado de la estantería","Los dos ejemplares restantes de la balda conservaban su posición original, sin que se apreciase hueco alguno entre ambos."]
   ]],
   ["Responsabilidad y cobertura",[
    ["Presunto responsable","Platón"],
    ["Antecedentes","Numerosos"],
    ["Declaración del presunto responsable","Miau"],
    ["Cobertura por daños felinos","Pendiente de revisión"]
   ]]
  ],
  "observaciones":"La inspección tuvo que interrumpirse en dos ocasiones al sentarse el presunto responsable sobre el presente informe.",
  "perito":"Melchor de Oriente"
 };
 const insurer=`<svg viewBox="-2 -4 54 54" aria-hidden="true"><path fill="#102d4c" d="M2 14 L15 24 L25 10 L35 24 L48 14 L44 35 L6 35 Z M7 39 H43 L25 47 Z"/><g fill="#b57723">${['translate(4 8) scale(.75)','translate(25 3)','translate(46 8) scale(.75)'].map(t=>`<path transform="${t}" d="M0 -5 L1.45 -1.5 L5 0 L1.45 1.5 L0 5 L-1.45 1.5 L-5 0 L-1.45 -1.5 Z"/>`).join('')}</g></svg><span>Seguros Reales <small>de Oriente</small></span>`;
 function openReport(){
  const data=claimData;
  const sections=data.secciones.map(([title,rows])=>`${title.startsWith('Inspección')?`<section><h3>Hechos probados</h3><p>${data.hechos}</p></section>`:''}<section><h3>${title}</h3>
  <dl>${rows.map(([term,value])=>`<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl></section>`).join('');
  drawDialog(`<span class="reportHead">${insurer}</span>${data.titulo}`,`<div class="claim">
  ${sections}
  <section><h3>Observaciones del perito</h3><p>${data.observaciones}</p></section>
  <div class="claimSignature"><div>Firma del perito<svg viewBox="0 -6 184 54" aria-hidden="true"><path fill="none" stroke="#153d70" stroke-width="1.5" d="M2 36 Q13 34 31 3 Q23 28 16 42 Q48 -13 45 4 Q43 20 33 37 Q68 -6 63 8 C55 31 36 51 79 25 C88 16 84 14 78 21 C62 43 94 32 105 3 C107 -6 101 5 92 20 C78 46 122 9 113 22 Q97 38 116 27 Q132 20 140 7 C146 -2 139 -3 131 15 L121 34 C140 16 131 35 144 25 Q154 15 147 23 C140 36 155 32 156 23 Q156 19 150 23 Q158 29 166 20 L161 30 Q174 15 180 22 M16 43 Q96 30 182 27 Q71 37 74 40 L99 41"/></svg><strong>${data.perito}</strong></div>${paw}</div>
  ${btn(g.won?'review':'dismiss','Volver a las pruebas','primary wide')}</div>`)
 }
 function reviewCase(){
  drawDialog('Pruebas del caso',`<div class="reexam">${files()}${btn('oldphoto',ico('photo')+'Ver foto de las 02:56','quiet wide')}</div>${btn('dismiss','Volver al desenlace','primary wide')}`)
 }
 function reviewPhoto(){
  drawDialog('Salón · 02:56',`<div class="reexam photo">${shelf(true)}</div>${btn('review','Volver a las pruebas','primary wide')}`,'Antes de la caída')
 }
 function witnesses(){
  const cards=caso.witnesses.map((w,i)=>`<article class="voice v${i}"><h3><span class="cameo">${ico(w.icon)}</span>${w.name}</h3><p>«${w.line}»</p></article>`);
  return `<div class="testimony"><p>${hard?'Tres':'Dos'} dicen la verdad. <b>Solo uno miente.</b></p>${cards.join('')}</div>`
 }
 function caseGame(){
  return `<div class="play investigation"><nav class="tabs">${['Foto','Pruebas','Testigos'].map((v,i)=>btn('tab:'+i,ico(['photo','file','talk'][i])+v+(!g.seen[i]?'<span class="unseen" aria-label="Sin leer">✦</span>':''),'tab '+(g.tab===i?'active':''),`aria-pressed="${g.tab===i}"`)).join('')}</nav>
  <div class="fileBody">${[photo,files,witnesses][g.tab]()}</div>
  <div class="actions">${btn('theory',ico('glass')+'Mi teoría','primary wide')}</div></div>`
 }
 function theory(){
  const options=(label,id,items)=>`<fieldset><legend>${label}</legend><div class="grid">${items.map((item,k)=>btn(id+':'+k,(id==='pick'?ico(item):'')+item,'option '+(g[id==='pick'?'book':id]===k?'on':''),`aria-pressed="${g[id==='pick'?'book':id]===k}"`)).join('')}</div></fieldset>`;
  drawDialog('Mi teoría',`${options('¿Qué libro cayó?','pick',Books)}${options('¿A qué hora?','time',Hours)}${options('¿Quién miente?','liar',caso.witnesses.map(w=>w.short))}
  <p id="feedback" aria-live="polite"></p>${btn('check','Comprobar','primary wide',[g.book,g.liar,g.time].includes(-1)?'disabled':'')}${btn('dismiss','Volver a investigar','quiet wide')}`)
 }
 function mysteryAction(act,i){
  if(act==='tab'){g.seen[i]=true;g.tab=i}
  // La foto es un borrador independiente de la respuesta en «Mi teoría».
  if(act==='book'){
   const keepFocus=root.activeElement?.dataset?.act==='book:'+i;
   g.out=g.out.includes(i)?g.out.filter(n=>n!==i):[...g.out,i];
   paint();
   if(keepFocus)$('[data-act="book:'+i+'"]').focus({preventScroll:true});
   return
  }
  if(['time','liar','pick'].includes(act)){
   if(act==='pick')g.book=i;
   else g[act]=i;
   paint();theory();return
  }
  if(act==='theory'){theory();return}
  if(act==='check'){
   if(caso.solve(g.book,g.time,g.liar)){win();return}
   noise();const msg=caso.feedback(g.book,g.time);
   $('#feedback').textContent=msg;$('#feedback').scrollIntoView({block:'nearest'});return
  }
  paint()
 }
 function reset(){
  if(dlg.open)dlg.close();
  say('');
  Object.assign(g,Biblioteca.nueva(),{started:true});paint();host.scrollTop=0
 }
 root.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');if(!button)return;
  const [act,num]=button.dataset.act.split(':'),i=Number(num);
  note(475,.085,0,.015,'triangle');
  if(act==='menu')return menu();
  if(act==='back')return leavePuzzle();
  if(act==='open'&&g.won){partida.chosen=true;purr();go('folio');return}
  if(act==='dismiss'||act==='begin'){g.started=true;save();dlg.close();return}
  if(act==='review')return reviewCase();
  if(act==='report')return openReport();
  if(act==='oldphoto')return reviewPhoto();
  if(act==='rules')return rules();
  if(act==='hint')return showHints(g,hints);
  if(act==='new')return reset();
  if(act==='restart')return drawDialog('¿Borrar tus anotaciones?',`<p>Se borrarán tus tachones y tu teoría. Conservarás los regalos que ya has encontrado.</p>${btn('new','Borrar','primary wide')}${btn('dismiss','Seguir jugando','quiet wide')}`);
  mysteryAction(act,i)
 });
 dlg.addEventListener('close',()=>{if(!g.started){g.started=true;save()}});
 $('#dust').innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*10}s;animation-duration:${4+Math.random()*9}s"></i>`).join('');
 paint();
 if(!g.started)rules(true);
 if(!g.won)solucionTemporal=()=>{
  Object.assign(g,{book:0,time:hard?1:0,liar:1});
  win()
 };

 // Cada partida guarda el número de la pista que quedó a la vista.
 function showHints(progress, clues, extra=''){
  const previous='<button type="button" class="hintStep" data-step="-1">Pista anterior</button>';
  const next='<button type="button" class="hintStep" data-step="1">Pista siguiente</button>';
  const limit=n=>Math.min(clues.length,Math.max(1,n));
  const counter=()=>`Pista ${progress.hint} de ${clues.length}`;
  progress.hint=limit(Number.isInteger(progress.hint)?progress.hint:1);
  save();
  drawDialog('Una pista de Platón',`
   <p class="hintText" aria-live="polite" aria-atomic="true"></p>${extra}
   <nav class="hintSteps" aria-label="Recorrer pistas">${previous}${next}</nav>
   ${btn('dismiss','Ya lo tengo','primary wide')}`,counter());
  const label=dlg.querySelector('.eyebrow'),text=dlg.querySelector('.hintText');
  const steps=dlg.querySelectorAll('.hintStep');
  function renderHint(){
   label.textContent=counter();
   text.textContent=clues[progress.hint-1];
   for(const step of steps){
    step.disabled=limit(progress.hint+Number(step.dataset.step))===progress.hint;
   }
   dlg.scrollTop=0;
  }
  for(const step of steps)step.addEventListener('click',()=>{
   progress.hint=limit(progress.hint+Number(step.dataset.step));
   save();note(475,.085,0,.015,'triangle');renderHint();
   if(step.disabled)dlg.querySelector('[data-act="dismiss"].primary').focus({preventScroll:true});
  });
  renderHint();
 }
}
