'use strict';
function mostrarRetrato(nombre,error){
  const sala=document.getElementById('sala'),robot=nombre==='robot';
  const lienzo=document.createElement('canvas');
  lienzo.width=robot?530:760;
  lienzo.height=robot?720:880;
  sala.className=nombre;
  sala.appendChild(lienzo);
  sala.hidden=false;
  const stats={mode:'Canvas 2D',side:lienzo.height,fps:0,frames:0};
  let raf,inicio=performance.now(),ultimo=inicio-100,corte=inicio,n=0,pulso=-10000;
  let rostro,mascara;
  const c=lienzo.getContext('2d');
  function pintar(now){
    if(now-ultimo<31){raf=requestAnimationFrame(pintar);return}
    try{
      ultimo=now;
      const t=(now-inicio)/1000,edad=(now-pulso)/1000;
      if(robot){
        if(!rostro)rostro=retratos.klee();
        const luz=Math.max(0,1-edad/2);
        c.clearRect(0,0,530,720);
        c.save();
        c.translate(265,370);
        c.rotate(.018*Math.sin(t*1.3)-.075*luz);
        const zoom=.94+.014*Math.sin(t*2)+.04*luz;
        c.scale(zoom,zoom);
        c.translate(-265,-360);
        c.drawImage(rostro,0,0);
        retratos.ojos(c,luz,Math.min(1,.06+Math.abs(Math.sin(t*.86))*10));
        c.restore();
      }else{
        if(!mascara)mascara=retratos.retratoMiedoso(lienzo);
        mascara(t+.65,0,edad<3.5);
      }
      stats.frames++;n++;
      if(now-corte>=2000){stats.fps=Math.round(n*1000/(now-corte));n=0;corte=now}
      raf=requestAnimationFrame(pintar);
    }catch(e){error('Error al dibujar · '+e.message)}
  }
  raf=requestAnimationFrame(pintar);
  return {nombre,stats,reaccion(){pulso=performance.now()},cerrar(){
    cancelAnimationFrame(raf);sala.hidden=true;lienzo.remove();
  }};
}
