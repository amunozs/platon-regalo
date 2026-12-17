'use strict';
// Una descarga y decodificación por personaje y sesión.
function precargar(nombre){
  const imagen=new Image();
  imagen.src=nombre+'.webp?v=10';
  if(imagen.decode)imagen.decode().catch(()=>{});
  return imagen;
}
const texturas={robot:precargar('robot'),mask:precargar('mask')};
function mostrarRetrato(nombre,error){
  const sala=document.getElementById('sala'),robot=nombre==='robot';
  const lienzo=document.createElement('canvas');
  lienzo.width=robot?530:570;
  lienzo.height=robot?720:660;
  sala.className=nombre;
  sala.appendChild(lienzo);
  sala.hidden=false;
  const stats={mode:'Canvas 2D',side:lienzo.height,fps:0,frames:0,firstMs:null,secondMs:null};
  let raf,inicio=performance.now(),ultimo=inicio-100,corte=inicio,n=0,pulso=-10000;
  const rostro=texturas[nombre];
  let mascara;
  const c=lienzo.getContext('2d');
  function pintar(now){
    if(now-ultimo<31){raf=requestAnimationFrame(pintar);return}
    try{
      if(!rostro.complete){raf=requestAnimationFrame(pintar);return}
      if(!rostro.naturalWidth)throw Error('No se pudo cargar '+nombre);
      if(!stats.frames)corte=now;
      ultimo=now;
      const t=(now-inicio)/1000,edad=(now-pulso)/1000;
      if(robot){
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
        if(!mascara){
          c.scale(lienzo.width/760,lienzo.height/880);
          mascara=retratos.retratoMiedoso(lienzo,rostro);
        }
        mascara(t+.65,0,edad<3.5);
      }
      stats.frames++;n++;
      if(stats.frames===1)stats.firstMs=Math.round(performance.now()-inicio);
      if(stats.frames===2)stats.secondMs=Math.round(performance.now()-inicio);
      if(now-corte>=2000){stats.fps=Math.round(n*1000/(now-corte));n=0;corte=now}
      raf=requestAnimationFrame(pintar);
    }catch(e){error('Error al dibujar · '+e.message)}
  }
  raf=requestAnimationFrame(pintar);
  return {nombre,stats,reaccion(){pulso=performance.now()},cerrar(){
    cancelAnimationFrame(raf);sala.hidden=true;lienzo.remove();
  }};
}
