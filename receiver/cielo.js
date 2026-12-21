'use strict';
// Composición local del receptor. Al asentarse las estrellas queda una imagen fija.
// El lado es una fracción de la altura de la tele, en milésimas, independiente del móvil.
function crearCieloTV(canvas){
  const clave='platon-lado-cielo-v1';
  const validar=n=>Math.min(450,Math.max(80,Math.round(n)));
  let lado=Constelaciones.ladoTVInicial,activo=false,raf=0,inicio=0;
  try{
    const guardado=Number(localStorage.getItem(clave));
    if(guardado)lado=validar(guardado);
  }catch{}
  const c=canvas.getContext('2d');
  const casillas=[];
  for(let i=0;i<25;i++){
    const fila=Math.floor(i/5),col=i%5;
    casillas.push({id:Constelaciones.tabla[fila][col],x:col-2,y:fila-2,
      u:.06+.88*((i*.618034+.18)%1),v:.05+.61*((i*.324718+.07)%1),retardo:(i*17%25)*32});
  }
  function medir(){
    canvas.width=Math.min(1920,Math.round(window.innerWidth*(window.devicePixelRatio||1)));
    canvas.height=Math.round(canvas.width*window.innerHeight/window.innerWidth);
  }
  function posicion(q,p,w,h,x,y,l){
    const k=1-p*p*(3-2*p),r=Constelaciones.paso*l;
    const dx=w*q.u-x,dy=h*q.v-y,arco=.32*Math.sin(Math.PI*p);
    return [x+k*dx+(1-k)*r*q.x-arco*dy,y+k*dy+(1-k)*r*q.y+arco*dx];
  }
  function pintar(t){
    const w=canvas.width,h=canvas.height,l=h*lado/1000,x=w*.5,y=h*.36;
    c.clearRect(0,0,w,h);
    const revelar=Math.max(0,Math.min(1,(t-2410)/690));
    if(revelar){
      c.save();c.translate(x,y);
      const aura=c.createRadialGradient(0,0,l*.2,0,0,l*1.16);
      aura.addColorStop(0,'rgba(49,93,167,'+revelar*.5+')');
      aura.addColorStop(1,'rgba(20,62,138,0)');
      c.fillStyle=aura;c.fillRect(-l*1.2,-l*1.2,l*2.4,l*2.4);
      c.fillStyle='rgba(6,13,39,'+revelar*.55+')';
      c.fillRect(-l/2,-l/2,l,l);
      c.lineWidth=Math.max(1,h*.0012);c.globalAlpha=.46*revelar;c.strokeStyle='#ffdc94';
      c.strokeRect(-l/2,-l/2,l,l);
      // El vértice, no el extremo de la floritura, marca el borde del papel.
      c.globalAlpha=revelar;c.lineWidth=Math.max(1.6,h*.0021);
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        c.beginPath();c.moveTo(-l*.39,-l*.5);c.lineTo(-l*.5,-l*.5);c.lineTo(-l*.5,-l*.39);c.stroke();
        c.beginPath();c.moveTo(-l*.5-h*.017,-l*.5);c.lineTo(-l*.5-h*.005,-l*.5);
        c.moveTo(-l*.5,-l*.5-h*.017);c.lineTo(-l*.5,-l*.5-h*.005);c.stroke();
      }
      c.restore();
    }
    for(const q of casillas){
      const p=Math.min(1,Math.max(0,(t-q.retardo)/1830));
      const [a,b]=posicion(q,p,w,h,x,y,l);
      if(p>0&&p<1){
        const cola=posicion(q,Math.max(0,p-.13),w,h,x,y,l);
        const luz=c.createLinearGradient(a,b,...cola);
        luz.addColorStop(0,'#ffecaf');luz.addColorStop(1,'rgba(255,154,42,0)');
        c.strokeStyle=luz;c.lineWidth=h*.002;c.globalAlpha=.78*Math.sin(p*Math.PI);
        c.beginPath();c.moveTo(a,b);
        for(let i=1;i<=7;i++)c.lineTo(...posicion(q,Math.max(0,p-.13*i/7),w,h,x,y,l));
        c.stroke();
      }
      if(revelar){
        c.globalAlpha=revelar;
        c.imageSmoothingQuality='high';
        Constelaciones.dibujarTV(c,q.id,a,b,l*.12);
      }
      if(revelar<1){
        c.globalAlpha=(1-revelar)*Math.min(1,t/400);
        const r=h*(.006+.004*Math.sin(Math.PI*p));
        c.save();c.translate(a,b);
        c.shadowBlur=r*1.5;c.shadowColor='#ffb940';c.fillStyle='#ffefb9';
        c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(0,0,r,0);c.quadraticCurveTo(0,0,0,r);
        c.quadraticCurveTo(0,0,-r,0);c.quadraticCurveTo(0,0,0,-r);c.fill();
        c.restore();
      }
    }
    c.globalAlpha=1;
  }
  function mostrar(m){
    const ajustar=Number.isFinite(m.size);
    if(ajustar){
      lado=validar(m.size);
      try{localStorage.setItem(clave,String(lado))}catch{}
    }
    if(activo&&!m.replay&&!ajustar)return;
    cancelAnimationFrame(raf);
    canvas.hidden=false;
    if(!activo)medir();
    activo=true;
    if(ajustar||m.animate===false){pintar(3200);return}
    inicio=performance.now();
    let previo=-100;
    function paso(now){
      const t=Math.max(0,now-inicio);
      if(t-previo>=39||t>=3100){pintar(t);previo=t}
      if(t<3100)raf=requestAnimationFrame(paso);
    }
    raf=requestAnimationFrame(paso);
  }
  function ocultar(){
    cancelAnimationFrame(raf);
    canvas.hidden=true;activo=false;
  }
  window.addEventListener('resize',()=>{if(activo){medir();pintar(3200)}});
  return {mostrar,ocultar,get lado(){return lado},get activo(){return activo}};
}
