'use strict';
// El cielo y el paisaje comparten un reloj. El puzle conserva su propio lienzo.
function crearAmbienteTV(cubierto=()=>false){
  const cielo=document.getElementById('estelas'),arena=document.getElementById('viento');
  const c=cielo.getContext('2d'),d=arena.getContext('2d');
  if(!c||!d)return {mostrar(){},ocultar(){},telefono(){}};
  const {min,max,sin,cos,PI}=Math,quieto=matchMedia('(prefers-reduced-motion: reduce)');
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
    if(!quieto.matches&&!viajeReal)fugaz(t);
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
  // La aurora se superpone al mismo cielo. La caravana conserva su
  // posición al frenar y reanudar, aunque la señal llegue a medio viaje.
  let viajeReal=null,cintas,aurora,hilos,camino=0,anterior=null;
  function palacio(segundos,pausa){
    if(!Number.isFinite(segundos)||segundos<0||lado||quieto.matches)return;
    viajeReal=segundos>=33.5?null:{t:segundos-6,pausa,desde:performance.now()/1000};
    ultimoCielo=-Infinity
  }
  function S(a,b,x){const v=limitar((x-a)/(b-a));return v*v*(3-2*v)}
  function velo(t,lado){
    const col=lado?'#22e0cb':'#ffb647';
    const g=aurora.createLinearGradient(0,-242,0,12);
    g.addColorStop(0,col+'00');g.addColorStop(.55,col+'43');g.addColorStop(.89,col+'bc');
    g.addColorStop(.968,lado?'#96fff8':'#ffecb3');g.addColorStop(1,col+'00');
    aurora.save();aurora.globalCompositeOperation='lighter';
    if(lado){aurora.translate(800,0);aurora.scale(-1,1)}
    for(let i=0;i<350;i++){
     const u=i/349;
     const onda=sin(u*8.6+.5*t+lado)+.29*sin(22*u-.74*t)+.18*cos(u*34+1.7*t);
     const x=i*1.56+10*onda,y=160+lado*62+52*sin(u*6.2+t*.46+lado)+25*onda+16*u;
     const h=(.46+.33*hilos[i]+.41*sin(u*6.2+t*.22)**2)*(.72+.68*u);
     aurora.save();aurora.translate(x,y);aurora.transform(1,0,.18*cos(6*u+t*.36)-.36,h,0,0);
     aurora.globalAlpha=(.086+.28*hilos[i])*(1-S(.58,1,u));aurora.fillStyle=g;
     aurora.fillRect(-2.3,-245,5.1,258);aurora.restore()
    }
    aurora.restore()
  }
  function boreal(t){
    const brillo=S(1.95,5.62,t)-S(19.2,25.9,t);
    if(brillo<=0)return;
    if(!cintas){
      cintas=document.createElement('canvas');cintas.width=800;cintas.height=336;
      aurora=cintas.getContext('2d');hilos=Array.from({length:350},azar)
    }
    if(!aurora)return;
    aurora.clearRect(0,0,800,336);velo(t,0);velo(t,1);
    c.save();c.globalCompositeOperation='lighter';
    c.globalAlpha=brillo*(.77+.12*sin(t*1.7));c.drawImage(cintas,0,0,cielo.width,alto*.747);
    const k=S(17.2,18.75,t)-S(18.9,21.85,t);
    lucero(cielo.width/2,alto*.36,alto*(.074+k*.062),false,brillo*(.64+.35*k));
    c.restore()
  }
  function pintar(reloj,forzar=false){
    const t=quieto.matches?0:(pausa??reloj)-desfase;
    const r=lado/2000+.022,h=247.5;
    // Si el móvil desaparece, la animación se retira por sí sola.
    if(viajeReal&&(reloj-viajeReal.desde> (viajeReal.pausa?45:7)||quieto.matches))viajeReal=null;
    const fase=viajeReal?viajeReal.t+(viajeReal.pausa?0:reloj-viajeReal.desde):-6;
    const velocidad=viajeReal?.pausa ? 0:1-S(-.1,.9,fase)+S(23.4,24.4,fase);
    const avance=anterior===null?t:max(0,t-anterior)*velocidad;
    camino+=avance;anterior=t;
    // El brillo varía lentamente. Durante el paso de la estrella fugaz
    // el cielo recupera la frecuencia de la caravana, incluida la salida.
    if(forzar||t-ultimoCielo>=(viajeReal ? .062 : .095)||(!viajeReal&&(t+9)%14<1.95)){
      ultimoCielo=t;
      firmamento(t,r);
      if(viajeReal)boreal(fase);
      if(lado)c.clearRect(cielo.width/2-alto*r,alto*(.36-r),2*r*alto,2*r*alto)
    }
    if(forzar||avance>0||!viajeReal)caravana(camino,reloj);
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
    telefono,palacio,
    mostrar(tamano){
      const anterior=lado;lado=tamano;viajeReal=null;
      if(!encendido){encendido=true;reiniciar()}
      else if(anterior!==lado)pintar(quieto.matches?0:performance.now()/1000,true)
    },
    ocultar(){viajeReal=null;encendido=false;pausa=null;cancelAnimationFrame(raf)}
  }
}
