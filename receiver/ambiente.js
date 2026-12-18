'use strict';
// Dos capas ligeras, una detrás del paisaje y otra delante. Las coordenadas
// de la caravana son las del dibujo original, con independencia del zoom de la TV.
function crearAmbienteTV(){
  const cielo=document.getElementById('estelas'),arena=document.getElementById('viento');
  const c=cielo.getContext('2d'),d=arena.getContext('2d');
  if(!c||!d)return {mostrar(){},ocultar(){}};
  const {min,max,sin,PI}=Math,quieto=matchMedia('(prefers-reduced-motion: reduce)');
  let encendido=false,raf=0,previo=-Infinity,alto=0,lado=0;
  const limitar=n=>min(1,max(0,n));
  let semilla=531;
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
  const estrellas=Array.from({length:195},(_,i)=>({
    x:azar(),y:azar()*.72,ritmo:.75+azar()*1.7,fase:azar()*2*PI,
    radio:i<22?2.3+azar()*2.2:.55+azar()*.95,fria:azar()<.47
  }));
  const arenaFina=Array.from({length:56},()=>({
    x:azar(),vel:.012+azar()*.025,fase:azar()*2*PI,altura:azar()*16,radio:.22+azar()*.4
  }));
  // Las luces difusas se calculan una sola vez. No hay filtros por fotograma.
  function luz(rgb){
    const a=document.createElement('canvas');a.width=a.height=64;
    const g=a.getContext('2d'),b=g.createRadialGradient(32,32,0,32,32,32);
    b.addColorStop(0,'rgba('+rgb+',1)');b.addColorStop(.24,'rgba('+rgb+',.42)');
    b.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=b;g.fillRect(0,0,64,64);return a
  }
  const ambar=luz('255,182,89'),azul=luz('125,180,255');
  const destello=new Path2D('M0 -1Q.1 -.1 .79 0Q.1 .1 0 1Q-.1 .1 -.79 0Q-.1 -.1 0 -1');
  function medir(){
    cielo.width=min(960,innerWidth);
    alto=cielo.width*innerHeight/innerWidth;
    cielo.height=Math.round(alto*.72);
    const k=min(3,Math.max(1,Math.round(innerWidth/440)));
    arena.width=440*k;arena.height=150*k;d.setTransform(k,0,0,k,0,0);
  }
  function lucero(x,y,r,fria,intensidad){
    c.globalAlpha=intensidad*.49;
    c.drawImage(fria?azul:ambar,x-r*3,y-r*3,r*6,r*6);
    c.globalAlpha=intensidad;c.fillStyle=fria?'#ebf6ff':'#ffebbb';
    c.save();c.translate(x,y);c.scale(r,r);c.fill(destello);c.restore();
  }
  // Recorridos cortos en los flancos. El centro queda para el puzle y
  // la estrella grande que cruza la pantalla al acertar el volante.
  function fugaz(t){
    const ciclo=Math.floor((t+9)/14),p=((t+9)%14)/1.85;
    if(p>=1)return;
    const w=cielo.width,h=alto,izquierda=ciclo%2===0;
    const x=w*(izquierda?.035+.28*p:.965-.27*p);
    const y=h*(.04+(ciclo*7%5)*.043+.205*p);
    const a=sin(p*PI),cola=min(.31,p),u=x+(izquierda?-.28:.27)*w*cola,v=y-.205*h*cola;
    if(cola<=0)return;
    const colaLuz=c.createLinearGradient(x,y,u,v);
    colaLuz.addColorStop(0,'#ffecbc');colaLuz.addColorStop(1,'rgba(255,173,77,0)');
    c.globalAlpha=a*.85;c.strokeStyle=colaLuz;c.lineWidth=1.45;
    c.beginPath();c.moveTo(u,v);c.lineTo(x,y);c.stroke();
    lucero(x,y,5,false,a);
  }
  function firmamento(t,r){
    const w=cielo.width,h=alto;
    c.clearRect(0,0,w,cielo.height);
    for(const s of estrellas){
      const x=w*s.x,y=h*s.y;
      // Disipar las estrellas enteras junto al marco, incluidos sus halos.
      const distancia=max(Math.abs(x-w*.5),Math.abs(y-h*.36))/h;
      const visible=lado?limitar((distancia-r-.016)/.036):1;
      if(!visible)continue;
      const brillo=visible*(.54+.30*sin(t*s.ritmo+s.fase)+.16*sin(t*.71+s.fase*3));
      if(s.radio>2)lucero(x,y,s.radio*(.52+brillo*.74),s.fria,brillo);
      else{
        c.globalAlpha=brillo*.91;c.fillStyle=s.fria?'#cee0ff':'#ffe3b4';
        c.fillRect(x,y,s.radio,s.radio)
      }
    }
    if(!quieto.matches)fugaz(t);
    c.globalAlpha=1;
  }
  // La tela queda sujeta al hombro. La onda del viento tarda más en
  // llegar al extremo y tiene allí mayor amplitud que junto al broche.
  function capa(x,y,k,grados,t,color,sombra,limite){
    const visible=limitar((y+8*k-limite)/5);
    if(!visible)return;
    d.save();d.translate(x,y);d.rotate(grados*PI/180);d.scale(k,k);
    d.globalAlpha=visible;
    const ondear=sin(t*2.7),viento=sin(t*1.14);
    const u=-14+1.6*ondear,v=23+4*sin(2.7*t-2)+2*viento;
    const a=19+2.6*ondear,b=32+3*sin(2.7*t-1);
    d.beginPath();d.moveTo(31,13);
    d.bezierCurveTo(15,13,16,a,6,a+2);
    d.bezierCurveTo(-3,a+5,-6,v-3,u,v);
    d.lineTo(u+5,v+5);d.lineTo(u+2,v+10);
    d.bezierCurveTo(0,v+5,9,b+4,18,26);
    d.quadraticCurveTo(22,21,31,15);d.closePath();
    d.fillStyle=sombra;d.fill();
    d.beginPath();d.moveTo(31,13);
    d.bezierCurveTo(16,12,16,a,6,a+2);
    d.bezierCurveTo(-3,a+5,-6,v-3,u,v);
    d.lineTo(u+5,v+5);
    d.bezierCurveTo(-1,v+2,6,b+1,19,22);
    d.quadraticCurveTo(24,18,31,15);d.fillStyle=color;d.fill();
    d.beginPath();d.moveTo(u+3,v+1);d.lineTo(u+7,v+5);d.lineTo(u+5,v+9);
    d.moveTo(31,13);d.bezierCurveTo(16,13,16,a,6,a+2);
    d.strokeStyle='#edb36f';d.lineWidth=.85;d.stroke();
    d.beginPath();d.arc(30,14,1.55,0,2*PI);d.fillStyle='#ffdc96';d.fill();
    d.restore()
  }
  function caravana(t,limite){
    d.clearRect(0,0,440,150);
    capa(112,57,.56,-5,t,'#865176','#4d3458',limite);
    capa(183,39,.66,-8,t+.82,'#317579','#163e51',limite);
    capa(262,24,.72,-5,t+1.61,'#b15142','#692f3e',limite);
    // Una ráfaga de arena dorada recorre la cresta de la duna.
    d.fillStyle='#ffd494';
    for(const s of arenaFina){
      const p=(s.x+1-(t*s.vel)%1)%1;
      const x=440*(1-p),y=100+14*sin(.0146*x+.72)-s.altura*(.55+.45*sin(t*1.3+s.fase));
      d.globalAlpha=.72*sin(p*PI)*(.55+.45*sin(2*t+s.fase));
      d.beginPath();d.ellipse(x,y,s.radio*1.9,s.radio,-.12,0,2*PI);d.fill()
    }
    d.globalAlpha=1
  }
  function pintar(t){
    const r=lado/2000+.022,h=440*innerHeight/innerWidth;
    firmamento(t,r);caravana(t,lado?150-h*(.65-r):0);
    if(!lado)return;
    // Ambas capas quedan transparentes en la zona de lectura, incluidas
    // las marcas externas de calibración. El tapiz conserva su resolución.
    c.clearRect(cielo.width/2-alto*r,alto*(.36-r),2*r*alto,2*r*alto);
    d.clearRect(220-h*r,150-h*(.65+r),2*r*h,2*r*h);
  }
  function paso(ahora){
    if(ahora-previo>=48){previo=ahora;pintar(ahora/1000)}
    raf=requestAnimationFrame(paso)
  }
  function reiniciar(){
    cancelAnimationFrame(raf);
    if(!encendido||document.hidden)return;
    medir();previo=performance.now();
    pintar(quieto.matches?0:previo/1000);
    if(!quieto.matches)raf=requestAnimationFrame(paso)
  }
  window.addEventListener('resize',reiniciar);
  document.addEventListener('visibilitychange',reiniciar);
  quieto.addListener(reiniciar);
  return {
    mostrar(tamano){
      const anterior=lado;lado=tamano;
      if(!encendido){encendido=true;reiniciar()}
      else if(anterior!==lado)pintar(quieto.matches?0:performance.now()/1000)
    },
    ocultar(){encendido=false;cancelAnimationFrame(raf)}
  }
}
