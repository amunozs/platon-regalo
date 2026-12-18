'use strict';
// Ensayo independiente. Sin SDK de Cast, datos de partida ni acceso al código de la carrera.
(() => {
  const $=id=>document.getElementById(id);
  const atlas=$('garaje')?Constelaciones:null;
  const lienzo=$('cielo'),escena=Firmamento.montar(lienzo,$('reyes'),atlas);
  const poco=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cuerpo=document.body;
  const ahora=()=>performance.now()/1000;
  let fase,origen,partida,orden=0,giro=0,gesto,animacion,anterior=0;
  let m,superpuestas;
  const vistas={
    numeros:['En la tele','El cielo de los Reyes'],
    papel:['Del regalo de la Luna','Las constelaciones'],
    receta:['Del libro de Arguiñano','Pollo al chilindrón'],
    juntas:['Las dos cartulinas','El orden de las estrellas']
  };
  const sonido=new Audio('../audio/miau.wav');
  let audio,bus,silencio=false;

  function activarAudio(){
    if(silencio)return;
    try{
      if(!audio){
        audio=new AudioContext();bus=audio.createGain();bus.gain.value=.29;bus.connect(audio.destination);
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function campana(f,duracion=.6,intensidad=.24,espera=0){
    if(!audio||!bus||silencio)return;
    const t=audio.currentTime+espera;
    for(const [armonico,vol] of [[1,1],[2.005,.24],[3.01,.07]]){
      const o=audio.createOscillator(),g=audio.createGain();
      o.frequency.value=f*armonico;o.connect(g);g.connect(bus);
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(intensidad*vol,t+.018);
      g.gain.exponentialRampToValueAtTime(.0001,t+duracion);
      o.start(t);o.stop(t+duracion+.01);
    }
  }
  function icono(id,icono,descripcion){
    const boton=$(id);boton.querySelector('use').setAttribute('href','#'+icono);
    boton.setAttribute('aria-label',descripcion);boton.title=descripcion;
  }
  $('audio').onclick=()=>{
    silencio=!silencio;activarAudio();sonido.muted=silencio;
    if(bus)bus.gain.value=silencio?0:.29;
    if(silencio)icono('audio','silencio','Activar sonido');
    else{icono('audio','sonido','Silenciar');campana(659)}
  };
  $('pantalla').hidden=!document.fullscreenEnabled;
  $('pantalla').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{$('pantalla').hidden=true}
  };
  document.addEventListener('fullscreenchange',()=>document.fullscreenElement?
    icono('pantalla','reducir','Salir de pantalla completa'):icono('pantalla','ampliar','Pantalla completa'));

  const cabina=atlas && crearCabina({
    poco,atlas,campana,final:()=>{cambiar('premio')},
    motor:()=>{activarAudio();return silencio?null:{audio,bus}}
  });

  function describir(){
    const luna=['arriba','a la derecha','abajo','a la izquierda'][Firmamento.suma(giro)];
    let frase='';
    if(fase==='inicio')frase='Los Reyes cruzan las dunas bajo el cielo estrellado.';
    if(fase==='vuelo')frase='Las estrellas se reúnen sobre los Reyes.';
    if(fase==='sofa')frase='Las estrellas forman un cuadrado.';
    if(fase==='numeros')frase=atlas?'Veinticinco constelaciones en cinco filas.':'Veinticinco cifras doradas en cinco filas.';
    if(atlas&&['papel','receta','juntas'].includes(fase)){
      frase=Cartulinas.describir(fase,atlas);
    }else if(fase==='papel'){
      frase='Luna '+luna+'. De arriba abajo, '+Firmamento.visibles(giro).split('').join(', ')+'.';
    }
    if(fase==='premio')frase='Gran Premio de Vallecas desbloqueado.';
    $('estado').textContent=frase;
    lienzo.setAttribute('aria-label',frase||'Cielo estrellado');
  }
  function mandosCartas(f){
    const luna=f==='papel',ambas=f==='juntas',receta=f==='receta';
    const rotulo=$('rotulo');
    rotulo.hidden=!vistas[f];
    if(!vistas[f])return;
    rotulo.querySelector('span').textContent=vistas[f][0];
    rotulo.querySelector('h2').textContent=vistas[f][1];
    $('poner').hidden=f!=='numeros';
    $('unir').hidden=!receta;
    $('descubrir').hidden=!luna||superpuestas;
    $('verLuna').hidden=!receta;
    $('quitar').hidden=f==='numeros';
    $('alternar').hidden=!(ambas||luna&&superpuestas);
    $('alternar').querySelector('span').textContent=ambas?'Solo la azul':'Superponer';
    $('alternar').querySelector('use').setAttribute('href',ambas?'#luna':'#capas');
    $('probar').hidden=!(luna||ambas);
    $('probar').className=superpuestas?'oro':'oscuro';
    $('receta').hidden=receta||luna&&!superpuestas;
    $('receta').querySelector('span').textContent=f==='numeros'?'Pollo al chilindrón':'Ver receta';
  }
  function cambiar(f){
    fase=f;gesto=null;
    const cerca=!!vistas[f];
    cuerpo.dataset.fase=f;
    cuerpo.classList.toggle('cercano',cerca);
    cuerpo.classList.toggle('oculto',f==='vuelo'||f==='premio'||f==='fin'||f==='zoom');
    $('inicio').hidden=f!=='inicio';$('sofa').hidden=f!=='sofa';$('mesa').hidden=!cerca;
    if(atlas)mandosCartas(f);
    else{
      $('acciones').hidden=$('quitar').hidden=f!=='papel';
      $('poner').hidden=f!=='numeros';
    }
    $('premio').hidden=f!=='premio';
    $('lejos').hidden=!cerca;
    $('reiniciar').hidden=f==='inicio'||f==='premio';
    lienzo.classList.toggle('mano',f==='papel'||f==='juntas'||f==='receta');
    describir();
  }
  function interpolar(d,hasta,alFinal){
    const desde={...m},t0=ahora();
    animacion=t=>{
      let p=poco?1:Math.min(1,Math.max(0,(t-t0)/d));
      const q=p*p*(3-2*p);
      for(const k in hasta)m[k]=desde[k]+(hasta[k]-desde[k])*q;
      if(p===1){animacion=null;alFinal?.()}
    };
    animacion(t0);
  }
  function reiniciar(){
    giro=0;orden=0;superpuestas=false;animacion=null;origen=partida=ahora();
    m={tiempo:-1,zoom:0,papel:0,receta:0,giro:0,fin:0,ahora:0};
    sonido.pause();
    if(cabina)cabina.reiniciar();
    else{$('codigo').value='';limpiar()}
    cambiar('inicio');escena.pintar(m);
  }
  $('reiniciar').onclick=$('repetir').onclick=reiniciar;
  $('nota').onclick=()=>{
    activarAudio();partida=ahora();
    if(!silencio){sonido.currentTime=0;sonido.volume=.45;sonido.play().catch(()=>{})}
    orden=0;cambiar('vuelo');
  };
  $('cerca').onclick=()=>{
    cambiar('zoom');interpolar(.98,{zoom:1},()=>cambiar('numeros'));
  };
  $('lejos').onclick=()=>{
    cambiar('zoom');interpolar(.88,{zoom:0,papel:0,receta:0,giro:giro},()=>cambiar('sofa'));
  };
  function colocar(f,duracion=.57){
    const luna=f==='papel'||f==='juntas',receta=f==='receta'||f==='juntas';
    if(f==='juntas')superpuestas=true;
    activarAudio();
    if(luna||receta)campana(receta?494:392,.42,.15);
    cambiar(f);
    interpolar(duracion,{papel:luna?1:0,receta:receta?1:0,giro},()=>{
      if(f==='juntas'){campana(740,.45,.12);campana(988,.58,.085,.075);navigator.vibrate?.(12)}
    });
  }
  $('poner').onclick=()=>colocar('papel');
  $('quitar').onclick=()=>colocar('numeros',.38);
  function alternar(){
    if(fase==='receta')colocar('juntas');
    else if(!superpuestas)colocar('receta');
    else colocar(fase==='juntas'?'papel':'juntas',.41);
  }
  if(atlas){
    $('descubrir').onclick=$('receta').onclick=()=>colocar('receta');
    $('verLuna').onclick=()=>colocar('papel');
    $('unir').onclick=$('alternar').onclick=alternar;
  }else{
    $('receta').onclick=()=>$('pista').showModal();
    $('girar').onclick=()=>girar(giro+1);
  }
  function girar(g){
    if(fase!=='papel')return;
    gesto=null;giro=g;activarAudio();
    interpolar(.31,{giro:g,papel:1},()=>{
      campana(570,.15,.1);describir();
      navigator.vibrate?.(9);
    });
  }
  // Evitar que el navegador se quede esperando un desplazamiento al soltar el papel.
  lienzo.addEventListener('touchstart',e=>{
    if(lienzo.classList.contains('mano')&&e.cancelable)e.preventDefault();
  },{passive:false});
  lienzo.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||animacion)return;
    const [x,y]=escena.coordenadas(e.clientX,e.clientY);
    if(Math.max(Math.abs(x),Math.abs(y))>.55)return;
    if(fase==='sofa')return $('cerca').click();
    if(fase==='numeros')return $('poner').click();
    if(atlas){
      if(fase==='receta'||fase==='papel'&&!superpuestas)return alternar();
      if(fase!=='papel'&&fase!=='juntas')return;
      lienzo.setPointerCapture(e.pointerId);
      gesto={id:e.pointerId,x:e.clientX,base:m.receta};
      return;
    }
    if(fase!=='papel')return;
    lienzo.setPointerCapture(e.pointerId);
    gesto={id:e.pointerId,x,y,angulo:Math.atan2(y,x),base:giro,centro:Math.hypot(x,y)<.13};
  });
  lienzo.addEventListener('pointermove',e=>{
    if(!gesto||e.pointerId!==gesto.id)return;
    if(atlas){
      // La cartulina perforada se queda quieta, el recetario entra por la derecha.
      m.receta=Math.max(0,Math.min(1,gesto.base+(gesto.x-e.clientX)/escena.recorrido()));
      return;
    }
    const [x,y]=escena.coordenadas(e.clientX,e.clientY);
    const angulo=Math.atan2(y,x),delta=angulo-gesto.angulo;
    if(gesto.centro)m.giro=gesto.base+2.7*(x-gesto.x);
    else if(Math.hypot(x,y)>.09){
      m.giro+=Math.atan2(Math.sin(delta),Math.cos(delta))*2/Math.PI;
      gesto.angulo=angulo;
    }
  });
  function soltar(e){
    if(!gesto||e.pointerId!==gesto.id)return;
    if(atlas){
      const delta=e.clientX-gesto.x;
      const destino=Math.abs(delta)<8?1-gesto.base:Math.abs(delta)<24?gesto.base:delta<0?1:0;
      const fin=e.type==='pointerup'?destino:gesto.base;
      colocar(fin?'juntas':'papel',.12+.29*Math.abs(fin-m.receta));return;
    }
    const d=m.giro-gesto.base;
    const vueltas=Math.abs(d)<.055?1:Math.sign(d)*Math.max(1,Math.round(Math.abs(d)));
    girar(gesto.base+(e.type==='pointerup'?vueltas:0));
  }
  for(const evento of ['pointerup','pointercancel','lostpointercapture'])lienzo.addEventListener(evento,soltar);
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]'))return;
    if(atlas){
      if((fase==='papel'||fase==='juntas')&&superpuestas&&['ArrowLeft','ArrowRight'].includes(e.key))
        colocar(e.key==='ArrowLeft'?'juntas':'papel',.41);
      return;
    }
    if(fase!=='papel')return;
    if(e.key==='ArrowRight')girar(giro+1);
    if(e.key==='ArrowLeft')girar(giro-1);
  });
  for(const id of cabina?[]:['pista','f1']){
    const d=$(id);
    d.querySelector('.cerrar').onclick=()=>d.close();
    d.onclick=e=>{if(e.target===d)d.close()};
  }
  function limpiar(){
    $('error').textContent='';$('codigo').removeAttribute('aria-invalid');
  }
  if(cabina){
    $('probar').onclick=()=>{
      if(gesto)colocar(fase);
      activarAudio();cabina.abrir();
    };
  }else{
    $('probar').onclick=()=>{
      if(gesto)girar(Math.round(m.giro));
      limpiar();$('codigo').value='';$('f1').showModal();$('codigo').focus();
    };
    $('codigo').oninput=e=>{limpiar();e.target.value=e.target.value.replace(/\D/g,'').slice(0,4)};
    $('f1').querySelector('form').onsubmit=e=>{
      e.preventDefault();activarAudio();
      const campo=$('codigo');
      // La clave de ensayo procede de la posición indicada en la receta.
      if(campo.value!==Firmamento.visibles(1)){
        campo.setAttribute('aria-invalid','true');campo.select();
        $('error').textContent=campo.value.length===4?'El código no coincide.':'Faltan cifras.';
        campana(130,.4,.22);return;
      }
      campo.blur();$('f1').close();cambiar('fin');partida=ahora();
      interpolar(.34,{papel:0,giro:giro});
      [293.66,440,587.33,739.99,880].forEach((f,i)=>campana(f,1.58,.22,i*.11));
    };
  }
  const acentos=[[.68,294],[1.35,440],[1.89,587],[2.31,740],[2.72,880],[3.09,1175],[3.67,1479],[3.8,880]];
  function pintar(ms){
    requestAnimationFrame(pintar);
    const t=ms/1000;
    if(fase==='premio'||(cabina?.abierta()&&!animacion)||(!animacion&&!gesto&&fase!=='vuelo'&&fase!=='fin'&&t-anterior<.032))return;
    anterior=t;m.ahora=poco?0:t-origen;
    if(fase==='vuelo'){
      m.tiempo=poco?5:t-partida;
      while(orden<acentos.length&&m.tiempo>=acentos[orden][0]){
        const [instante,f]=acentos[orden++];
        if(m.tiempo-instante<.2)campana(f,1.7,.19);
      }
      if(m.tiempo>=4.63)cambiar('sofa');
    }
    if(fase==='fin'){
      m.fin=Math.max(0,t-partida-.27);
      if(poco||m.fin>1.17)cambiar('premio');
    }
    animacion?.(t);escena.pintar(m);
  }
  reiniciar();
  if(atlas&&new URLSearchParams(location.search).has('juntas')){
    Object.assign(m,{tiempo:5,zoom:1,papel:1,receta:1});
    superpuestas=true;
    cambiar('juntas');escena.pintar(m);
  }
  requestAnimationFrame(pintar);
})();
