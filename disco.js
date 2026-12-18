'use strict';
const CaraA={
  artist:'Los Gatarrakos',
  tracks:[
    {title:'Dreamies por la mañana',recordings:[{src:'audio/gatarrakos/_dame_dreamies_ya.mp3'}]},
    {title:'Estoy harto de los humanos',recordings:[{src:'audio/gatarrakos/harto_de_humanos.mp3'}]},
    {title:'No soy tu peluche',recordings:[{src:'audio/gatarrakos/no_soy_tu_peluche.mp3'}]},
    {title:'Todo el día durmiendo',recordings:[{src:'audio/gatarrakos/no_me_pienso_levantar.mp3'}]},
    {title:'Arañazos en el sofá',recordings:[{src:'audio/gatarrakos/gomaespuma_en_el_sal_n.mp3'}]}
  ]
};
const Surco=(()=>{
 // Felis silvestris catus meows, Tobias Puderer. Recortes, filtro y normalización.
 // https://commons.wikimedia.org/wiki/File:Felis_silvestris_catus_meows.ogg
 // Audio adaptado bajo CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/
 const voces='audio/maullidos.mp3';
 let anterior=-1,vozActiva=null;
 const turnos=[];
 function siguienteVoz(){
  if(!turnos.length){
   turnos.push(0,1,2,3,4);
   for(let i=4;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [turnos[i],turnos[j]]=[turnos[j],turnos[i]];
   }
   if(turnos[4]===anterior)[turnos[4],turnos[0]]=[turnos[0],turnos[4]];
  }
  anterior=turnos.pop();
  return anterior;
 }
 const buffers=new Map(),pending=new Map(),sources=new Set();
 const names=['miau','cascabeles'];
 let generation=0;
 function load(id){
  if(!audio)return Promise.resolve(null);
  if(buffers.has(id))return Promise.resolve(buffers.get(id));
  if(!pending.has(id)){
   const task=fetch(id==='miau'?voces:'audio/'+id+'.wav').then(res=>{if(!res.ok)throw Error(id);return res.arrayBuffer()})
    .then(data=>audio.decodeAudioData(data)).then(value=>{buffers.set(id,value);return value})
    .catch(()=>null).finally(()=>pending.delete(id));
   pending.set(id,task)
  }
  return pending.get(id)
 }
 function warm(){if(audio)names.forEach(load)}
 function stop(){vozActiva=null;generation++;for(let node of sources){try{node.stop()}catch{}}sources.clear()}
 function play(id,level=1,timeout=0){
  if(!audio||!sound)return;
  const gen=generation;
  const use=buffer=>{
   if(!buffer||generation!==gen||!sound)return;
   const node=audio.createBufferSource(),gain=audio.createGain();
   node.buffer=buffer;gain.gain.value=level;node.connect(gain);gain.connect(master);
   sources.add(node);node.onended=()=>{sources.delete(node);node.disconnect();gain.disconnect()};
   const inicio=audio.currentTime+timeout;
   if(id==='miau'){
    if(vozActiva && vozActiva.fin>inicio){
     vozActiva.gain.gain.setTargetAtTime(0,inicio,.006);
     vozActiva.node.stop(inicio+.03);
    }
    vozActiva={node,gain,fin:inicio+1.45};
    node.start(inicio,siguienteVoz()*1.5,1.45);
   }else node.start(inicio)
  };
  if(buffers.has(id))use(buffers.get(id));else load(id).then(use)
 }
 return {load,warm,stop,play,ready:id=>buffers.has(id)}
})();


// El fundido comienza cuando el audio ya tiene datos. El volumen de destino
// puede cambiar durante la entrada (p. ej. al pasar del cartel al semáforo).
function entradaMusical(media,nivel){
  let factor=0,cuadro;
  const aplicar=()=>{media.volume=nivel*factor};
  function silenciar(){
    cancelAnimationFrame(cuadro);
    factor=0;aplicar()
  }
  silenciar();
  media.addEventListener('pause',silenciar);
  media.addEventListener('emptied',silenciar);
  media.addEventListener('playing',()=>{
    if(factor===1||media.paused)return;
    cancelAnimationFrame(cuadro);
    const inicio=performance.now()-factor*800;
    function subir(){
      factor=Math.min(1,(performance.now()-inicio)/800);
      aplicar();
      if(factor<1)cuadro=requestAnimationFrame(subir)
    }
    subir()
  });
  return valor=>{nivel=valor;aplicar()}
}

// Un reproductor para toda la casa.
const Disco=(()=>{
  const media=new Audio(),temas=CaraA.tracks;
  const maximo=.60,ajustar=entradaMusical(media,maximo);
  let pista=0,version=0,activo=false,inicio=0,segundos=0,anterior=0;
  let volumen=maximo,cambio=0,temporizador,fuente=null,ganancia=null;
  const grabacion=()=>temas[pista].recordings[pista===0?version:0];
  const tiempo=()=>grabacion().src?media.currentTime:segundos+(activo&&!document.hidden?(performance.now()-inicio)/1000:0);
  const duracion=()=>grabacion().src?media.duration:180;
  function volumenActual(){
    media.muted=!sound||volumen===0;
    if(ganancia)ganancia.gain.setTargetAtTime(volumen,audio.currentTime,.12);
    else ajustar(volumen);
  }
  function preparar(){
    init();
    if(audio&&!fuente){
      fuente=audio.createMediaElementSource(media);
      ganancia=audio.createGain();
      fuente.connect(ganancia).connect(audio.destination);
      ganancia.gain.value=volumen;
      ajustar(1);
    }
    volumenActual();
  }
  function pausa(){
    if(activo&&!grabacion().src)segundos+=(performance.now()-inicio)/1000;
    activo=false;
    cambio++;
    clearTimeout(temporizador);
    media.pause();
  }
  function fallo(){
    pausa();
    toast('Pulsa reproducir para volver a intentar escuchar la canción.');
  }
  function seguir(){
    if(activo||!g.vinilo||document.hidden)return;
    preparar();
    activo=true;
    inicio=performance.now();
    const id=++cambio;
    if(grabacion().src){
      if(!media.hasAttribute('src')||media.error)media.src=grabacion().src;
      media.play().catch(()=>{if(cambio===id)fallo()});
    }else{
      temporizador=setTimeout(siguiente,Math.max(0,180-segundos)*1000);
    }
  }
  function elegir(i,v=version,reproducir=true){
    pausa();
    pista=(i+temas.length)%temas.length;
    version=v;
    segundos=0;
    const src=grabacion().src;
    if(src&&reproducir)media.src=src;
    else if(media.hasAttribute('src')){media.removeAttribute('src');media.load()}
    if(reproducir)seguir();
  }
  function siguiente(){if(activo)elegir(pista+1)}
  media.onended=()=>{if(media.ended)siguiente()};
  media.onerror=()=>{if(activo&&media.error&&grabacion().src)fallo()};
  function escena(nombre){
    if(['cover','intro','carta','viaje','ending','room'].includes(nombre))pausa();
    volumen=nombre==='vision'||nombre==='compra'||nombre==='premio'?0:nombre==='vinyl'?maximo:nombre==='mascara'?.21:nombre==='explore'?.35:.09;
    volumenActual();
  }
  function distancia(x,z){
    if(!activo||scene!=='explore')return;
    const nuevo=maximo/(1+.066*Math.hypot(x-4.04,z+2.55)**2);
    if(Math.abs(volumen-nuevo)>.008){volumen=nuevo;volumenActual()}
  }
  function visibilidad(){
    if(document.hidden){anterior=activo;pausa()}
    else if(anterior){anterior=false;seguir()}
  }
  function reiniciar(){anterior=false;elegir(0,0,false)}
  return {elegir,pausa,seguir,escena,distancia,preparar,visibilidad,reiniciar,silenciar:volumenActual,
    get sonando(){return activo},
    get pista(){return pista},
    get version(){return version},
    get avance(){return Math.min(1,tiempo()/duracion()||0)}
  };
})();

// El vídeo se procesa en el dispositivo. Se comprueba también que la
// petición siga vigente cuando el usuario responde al permiso de cámara.
function lectorDisco(root,aceptar){
  const video=root.querySelector('video'),aviso=root.querySelector('p');
  const lienzo=document.createElement('canvas'),ctx=lienzo.getContext('2d',{willReadFrequently:true});
  lienzo.width=lienzo.height=512;
  let stream,timer,intento=0;
  function detener(){
    intento++;
    clearTimeout(timer);
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;
    video.srcObject=null;
  }
  function error(mensaje){
    detener();
    aviso.textContent=mensaje;
    root.querySelector('.reintentar').hidden=false;
  }
  function leer(){
    if(!stream)return;
    const w=video.videoWidth,h=video.videoHeight,d=Math.min(w,h);
    if(d&&video.readyState>=2){
      ctx.drawImage(video,(w-d)/2,(h-d)/2,d,d,0,0,512,512);
      const qr=jsQR(ctx.getImageData(0,0,512,512).data,512,512,{inversionAttempts:'dontInvert'});
      if(qr?.data==='MIAU-33-A7F4C9'){
        detener();
        aceptar();
        return;
      }
      if(qr)aviso.textContent='Ese QR pertenece a otra cosa. Busca el del disco.';
    }
    timer=setTimeout(leer,150);
  }
  async function iniciar(){
    detener();
    const id=intento;
    root.querySelector('.reintentar').hidden=true;
    aviso.textContent='Abriendo la cámara…';
    try{
      const camara=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
      if(id!==intento){camara.getTracks().forEach(track=>track.stop());return}
      stream=camara;
      video.srcObject=stream;
      await video.play();
      if(id!==intento)return;
      if(!window.jsQR)await import('./vendor/jsQR.js').catch(()=>{});
      if(id!==intento)return;
      if(!window.jsQR){error('No se pudo cargar el lector. Vuelve a intentarlo.');return}
      aviso.textContent='Encuadra el QR del disco.';
      leer();
    }catch(e){
      if(id===intento)error(e.name==='NotAllowedError'?'Permite el acceso a la cámara y vuelve a intentarlo.':'No se pudo abrir la cámara. Vuelve a intentarlo.');
    }
  }
  root.querySelector('.reintentar').onclick=iniciar;
  iniciar();
  return detener;
}

// Misma tinta y estallidos en el primer plano y en el estudio.
function ruidoPunk(c,x,y,ancho,t){
  const nota=new Path2D('M-3 5L-3 -14L13 -20L13 1C13 10 0 11 1 4Q2 0 8 0L8 -10L2 -8L2 8C1 17 -13 17 -12 10Q-11 5 -3 5Z');
  const rayo=new Path2D('M2 -19L14 -19L4 -4L13 -6L-9 19L-4 3L-13 6Z');
  c.save();
  c.globalCompositeOperation='source-over';
  c.translate(x,y);
  c.scale(ancho/300,ancho/300);
  for(let i=0;i<8;i++){
    const u=((motion?t:1)*.84+i*.375)%1;
    const lado=i%2?1:-1;
    const forma=i%3?rayo:nota;
    c.save();
    c.globalAlpha=Math.min(1,8*u,5*(1-u));
    c.translate(lado*(89+(i%4<2?126:63)*Math.sqrt(u)), -12-u*(i%4<2?128:220));
    c.rotate(lado*(.19+u*.36+.09*Math.sin(28*u)));
    const k=(i%3?1.18:1.55)*(1+.18*Math.sin(u*19));
    c.scale(k,k);
    c.lineJoin='round';
    c.lineWidth=7;c.strokeStyle='#130e17';c.stroke(forma);
    c.lineWidth=3;c.strokeStyle='#fff5da';c.stroke(forma);
    c.fillStyle=i%3?'#ffc413':'#ed1d28';c.fill(forma);
    c.restore();
  }
  c.restore();
}

function vinyl(){
  registerExit();
  play.innerHTML=`<section class="scene fill music gramophone">${exitNav()}
    <div class="tocadiscos">
      <div class="mueble">
        <div class="plato"></div>
        <div class="brazo"><i></i><b></b></div>
        <div class="marca">33 <small>RPM</small></div>
      </div>
      <div class="mandos"></div>
    </div>
  </section>`;
  const ui=$('.gramophone'),mueble=$('.mueble'),plato=$('.plato'),mandos=$('.mandos');
  let cerrarCamara,raf,animacion;
  function vacio(){
    cancelAnimationFrame(raf);
    plato.replaceChildren();
    $('.brazo').outerHTML='<div class="brazo"><i></i><b></b></div>';
    mueble.classList.remove('activo','cargado');
    mandos.innerHTML=`<button class="primary" id="poner">${ico('disc')}Poner un disco</button>`;
    $('#poner').onclick=escanear;

    // Solo para pruebas. Eliminar este bloque antes del día de Reyes.
    if(scenePreview&&(rehearsal==='disco'||ensayoGaspar)){
      const saltar=document.createElement('button');
      saltar.type='button';
      saltar.className='text';
      saltar.textContent='Saltar QR';
      saltar.onclick=()=>{
        Disco.preparar();
        insertar();
      };
      mandos.append(saltar);
    }
  }
  function escanear(){
    Disco.preparar();
    for(const imagen of ['portada','reverso','vinilo']){
      const img=new Image();
      img.src='gatarrakos-'+imagen+'.webp';
    }
    const lector=document.createElement('div');
    lector.className='lectorLP';
    lector.innerHTML=`<div class="marcoQR"><video playsinline muted></video></div>
      <p role="status"></p><div><button class="mini reintentar" hidden>Reintentar</button>
      <button class="text cancelar">Cancelar</button></div>`;
    ui.append(lector);
    mandos.inert=true;
    cerrarCamara=()=>{
      parar();lector.remove();cerrarCamara=null;mandos.inert=false;
    };
    lector.querySelector('.cancelar').onclick=cerrarCamara;
    const parar=lectorDisco(lector,()=>{
      cerrarCamara();
      insertar();
    });
  }
  function insertar(){
    const capa=document.createElement('div');
    capa.className='insercion';
    capa.innerHTML=`<div class="paquete">
      <div class="funda">
        <img alt="Los Gatarrakos" src="gatarrakos-portada.webp">
        <img alt="Contraportada" src="gatarrakos-reverso.webp">
      </div>
      <div class="extraido"><img alt="" src="gatarrakos-vinilo.webp">
        <div class="patita"><i></i><i></i><i></i></div>
      </div>
    </div>`;
    ui.append(capa);
    mandos.style.visibility='hidden';
    prepararMandos();
    mandos.querySelector('h2').textContent=CaraA.tracks[0].title;
    const destino=plato.getBoundingClientRect();
    const caja=capa.querySelector('.paquete').getBoundingClientRect();
    capa.style.setProperty('--dx',(destino.left+destino.width/2-innerWidth/2)+'px');
    capa.style.setProperty('--dy',(destino.top+destino.height/2-innerHeight/2)+'px');
    capa.style.setProperty('--escala',destino.width/(caja.width*.97));
    animacion=setTimeout(()=>{
      capa.remove();mandos.style.visibility='';
      g.vinilo=true;g.discoLeido=true;Gaspar.escena();
      save();
      Disco.elegir(0,0);
      cargado();
      Platon.comentar('disco');
    },motion?4450:200);
  }
  function prepararMandos(){
    mandos.innerHTML=`<div class="kicker">${CaraA.artist}</div>
      <h2 aria-live="polite"></h2>
      <div class="pistas">${CaraA.tracks.map(({title},i)=>`<button aria-label="${i+1}. ${title}">${i+1}</button>`).join('')}</div>
      <div class="transporte">
        <button class="mini" id="anterior" aria-label="Anterior">${ico('back')}</button>
        <button class="primary" id="tocar"></button>
        <button class="mini" id="siguiente" aria-label="Siguiente">${ico('back')}</button>
      </div>
      <div class="extras"><button class="text" id="version"></button>
      <button class="text" id="quitar">Quitar disco</button></div>`;
  }
  function cargado(){
    mueble.classList.add('cargado');
    plato.innerHTML=`<img class="record lpArtwork" src="gatarrakos-vinilo.webp" alt="Vinilo de Los Gatarrakos" draggable="false">
      <canvas class="golpes" width="600" height="600" aria-hidden="true"></canvas>`;
    prepararMandos();
    const botones=[...mandos.querySelectorAll('.pistas button')],titulo=mandos.querySelector('h2');
    const tocar=$('#tocar'),version=$('#version'),ctx=$('.golpes').getContext('2d');
    botones.forEach((b,i)=>b.onclick=()=>Disco.elegir(i));
    $('#anterior').onclick=()=>Disco.elegir(Disco.pista-1);
    $('#siguiente').onclick=()=>Disco.elegir(Disco.pista+1);
    tocar.onclick=()=>Disco.sonando?Disco.pausa():Disco.seguir();
    version.onclick=()=>Disco.elegir(0,1-Disco.version);
    $('#quitar').onclick=()=>{
      Disco.reiniciar();
      g.vinilo=false;save();vacio();
    };
    const brazo=$('.brazo');
    let arrastre=null;
    brazo.setAttribute('role','slider');
    brazo.setAttribute('aria-label','Aguja · Cambiar canción');
    brazo.setAttribute('aria-valuemin','1');
    brazo.setAttribute('aria-valuemax','5');
    brazo.tabIndex=0;
    brazo.onkeydown=e=>{
      if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      Disco.elegir(Disco.pista+(['ArrowLeft','ArrowUp'].includes(e.key)?1:-1));
    };
    brazo.onpointerdown=e=>{
      if(arrastre||!e.isPrimary)return;
      e.preventDefault();
      brazo.setPointerCapture(e.pointerId);
      arrastre={id:e.pointerId,x:e.clientX,origen:Disco.pista,pista:Disco.pista};
      brazo.classList.add('moviendo');
    };
    brazo.onpointermove=e=>{
      if(arrastre?.id!==e.pointerId)return;
      const distancia=(arrastre.x-e.clientX)/Math.max(17,plato.clientWidth*.071);
      arrastre.pista=Math.max(0,Math.min(4,arrastre.origen+Math.round(distancia)));
    };
    brazo.onlostpointercapture=brazo.onpointercancel=brazo.onpointerup=e=>{
      if(arrastre?.id!==e.pointerId)return;
      if(e.type==='pointerup')Disco.elegir(arrastre.pista);
      arrastre=null;
      brazo.classList.remove('moviendo');
    };
    let previo='',ultimo=-100;
    function actualizar(t){
      const n=arrastre?.pista??Disco.pista;
      const clave=[n,Disco.sonando,Disco.version].join('-');
      if(clave!==previo){
        previo=clave;
        titulo.textContent=CaraA.tracks[n].title;
        botones.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
        brazo.setAttribute('aria-valuenow',n+1);
        mueble.classList.toggle('activo',Disco.sonando);
        tocar.innerHTML=Disco.sonando?'Ⅱ &nbsp; Pausa':ico('play')+'Reproducir';
        version.hidden=n!==0||!CaraA.tracks[0].recordings[1-Disco.version]?.src;
        version.textContent=CaraA.tracks[0].recordings[1-Disco.version]?.label||'';
      }
      if(t-ultimo>42||arrastre){
        const posicion=n+(arrastre?0:Disco.avance);
        brazo.style.setProperty('--angulo',(19+3.6*posicion)+'deg');
        ctx.clearRect(0,0,600,600);
        if(Disco.sonando)ruidoPunk(ctx,300,330,268,t/1000);
        ultimo=t;
      }
      raf=requestAnimationFrame(actualizar);
    }
    actualizar(performance.now());
  }
  function suspender(){if(document.hidden)cerrarCamara?.()}
  document.addEventListener('visibilitychange',suspender);
  cleanup=()=>{
    document.removeEventListener('visibilitychange',suspender);
    cerrarCamara?.();clearTimeout(animacion);cancelAnimationFrame(raf);unregisterExit();
  };
  if(g.vinilo)cargado();else vacio();
}
