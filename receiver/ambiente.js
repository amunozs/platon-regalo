'use strict';
// El cielo y el paisaje comparten un reloj. El puzle conserva su propio lienzo.
function crearAmbienteTV(cubierto=()=>false){
  const cielo=document.getElementById('estelas'),arena=document.getElementById('viento');
  const c=cielo.getContext('2d'),d=arena.getContext('2d');
  if(!c||!d)return {mostrar(){},ocultar(){},telefono(){}};
  const {min,max,sin,PI}=Math,quieto=matchMedia('(prefers-reduced-motion: reduce)');
  let encendido=false,raf=0,previo=-Infinity,alto=0,lado=0;
  let ultimoCielo=-Infinity,pausa=null,desfase=0;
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
    // Las primeras 32 unidades del desierto siempre son transparentes.
    const recorte=32;
    arena.width=440*k;arena.height=(150-recorte)*k;
    arena.style.height=(150-recorte)/247.5*100+'vh';
    d.setTransform(k,0,0,k,0,-recorte*k);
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
  const viaje=typeof crearCaravanaTV==='function'?crearCaravanaTV(d):null;
  const fondo=document.querySelector('#noche img');
  // El móvil se ve en la caravana antes del aviso y vuelve al bolsillo al cerrar.
  let desde=-Infinity,hasta=-Infinity;
  function telefono(activo,trasVideo=false){
    const t=performance.now()/1000;
    if(activo){
      if(t>=hasta)desde=t;
      hasta=t+15
    }else if(trasVideo){
      desde=t-1;hasta=t+.95
    }else if(t<hasta){
      hasta=t+Math.min(.95,t-desde)
    }
    if(quieto.matches&&encendido)pintar(0)
  }
  function caravana(t,reloj){
    if(!viaje)return;
    d.clearRect(0,0,440,150);
    const gesto=quieto.matches?0:limitar(min(reloj-desde,hasta-reloj)/.95);
    viaje.pintar(t,gesto*gesto*(3-2*gesto));
    if(!fondo.hidden)fondo.hidden=true;
    // Una ráfaga de arena dorada recorre la cresta de la duna.
    d.fillStyle='#ffd494';
    for(const s of arenaFina){
      const p=(s.x+1-(t*s.vel)%1)%1;
      const x=440*(1-p),y=viaje.suelo(x)-s.altura*(.55+.45*sin(t*1.3+s.fase));
      d.globalAlpha=.72*sin(p*PI)*(.55+.45*sin(2*t+s.fase));
      d.beginPath();d.ellipse(x,y,s.radio*1.9,s.radio,-.12,0,2*PI);d.fill()
    }
    d.globalAlpha=1
  }
  function pintar(reloj,forzar=false){
    const t=quieto.matches?0:(pausa??reloj)-desfase;
    const r=lado/2000+.022,h=247.5;
    // El brillo varía lentamente. Durante el paso de la estrella fugaz
    // el cielo recupera la frecuencia de la caravana, incluida la salida.
    if(forzar||t-ultimoCielo>=.095||(t+9)%14<1.95){
      ultimoCielo=t;
      firmamento(t,r);
      if(lado)c.clearRect(cielo.width/2-alto*r,alto*(.36-r),2*r*alto,2*r*alto)
    }
    caravana(t,reloj);
    // Dejar libres el cuadrado de las cartulinas y las marcas de ajuste.
    if(lado)d.clearRect(220-h*r,150-h*(.65+r),2*r*h,2*r*h)
  }
  function paso(ahora){
    raf=requestAnimationFrame(paso);
    // Bajo el mapa se conserva el último fotograma. Reanudar en la
    // misma duna incluso si el plano caduca al perder el móvil.
    if(cubierto()){
      if(pausa===null)pausa=previo/1000;
      return
    }
    if(pausa!==null){desfase+=ahora/1000-pausa;pausa=null}
    // A 30 Hz un umbral de 48 ms descartaba uno de cada dos fotogramas.
    // Tolerar pequeñas variaciones del refresco sin doblar el trabajo a 60 Hz.
    if(ahora-previo>=1000/30-5){previo=ahora;pintar(ahora/1000)}
  }
  function reiniciar(){
    cancelAnimationFrame(raf);
    if(!encendido||document.hidden)return;
    medir();previo=performance.now();
    pintar(quieto.matches?0:previo/1000,true);
    if(!quieto.matches)raf=requestAnimationFrame(paso)
  }
  window.addEventListener('resize',reiniciar);
  document.addEventListener('visibilitychange',reiniciar);
  quieto.addListener(reiniciar);
  return {
    telefono,
    mostrar(tamano){
      const anterior=lado;lado=tamano;
      if(!encendido){encendido=true;reiniciar()}
      else if(anterior!==lado)pintar(quieto.matches?0:performance.now()/1000,true)
    },
    ocultar(){encendido=false;pausa=null;cancelAnimationFrame(raf)}
  }
}
