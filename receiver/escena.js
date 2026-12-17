'use strict';
const channel='urn:x-cast:es.platon.directo';
function portrait(canvas, tv){
  const {scene3,cam,software,k}=createCat();
  let renderer,mode,side;
  try {
    const gl=canvas.getContext('webgl2') || canvas.getContext('webgl');
    if(!gl) throw Error('Sin WebGL');
    renderer=new THREE.WebGLRenderer({canvas,context:gl});
    renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
    mode=renderer.capabilities.isWebGL2?'WebGL 2':'WebGL 1';
    side=tv?720:480;
    renderer.setSize(side,side,false);
  } catch(e) {
    const replacement=canvas.cloneNode(false);
    canvas.parentNode.replaceChild(replacement,canvas);
    canvas=replacement;
    renderer=software(canvas);
    mode='CPU';
    side=tv?320:288;
    renderer.resize(side,side);
  }
  cam.position.set(0,.51,1.43);
  cam.fov=34;
  cam.updateProjectionMatrix();
  const stats={mode,side,fps:0};
  let touch=-5000,start=0,frames=0;
  let raf,gesto='',desde=0,viaje=0;
  let cejas=1,inclinacion=0,giro=0,cercania=0,anterior=0;
  const ojo=new THREE.Vector3();
  const suavizar=(a,b,k)=>a+(b-a)*k;
  function draw(now){
    raf=requestAnimationFrame(draw);
    if(!canvas.offsetWidth){start=now;frames=0;return;}
    const t=now/1000, d=(now-touch)/1000;
    const bell=x=>Math.exp(-x*x);
    const jump=bell((d-.18)/.13);
    k.skull.position.y=.144+.006*Math.sin(1.6*t)+.023*jump;
    k.skull.position.z=.247+.09*jump;
    k.skull.rotation.set(.02*Math.sin(t)-.14*jump,.1*Math.sin(.82*t),.055*Math.sin(.56*t)+.39*bell((d-.65)/.29));
    const paso=1-Math.exp(-.008*Math.max(0,now-anterior));anterior=now;
    const edad=(now-desde)/1000;
    const avance=viaje*viaje*(3-2*viaje);
    const vivo=1-Math.min(1,viaje*2);
    cejas=suavizar(cejas,gesto==='duda' ? .53:gesto==='alto' ? .81:1,paso);
    giro=suavizar(giro,gesto==='duda' ? .14:gesto==='saludo'?-.11:gesto==='premio' ? .09:0,paso);
    inclinacion=suavizar(inclinacion,gesto==='abajo' ? .31:gesto==='alto'?-.22:0,paso);
    cercania=suavizar(cercania,(gesto==='cerca'||gesto==='alto') ? .086:gesto==='bienvenida' ? .13:0,paso);
    const asentir=(gesto==='saludo'||gesto==='premio') ? .12*bell((edad-.26)/.16):0;
    k.skull.rotation.x=(k.skull.rotation.x+inclinacion+asentir)*vivo;
    k.skull.rotation.y*=vivo;
    k.skull.rotation.z=(k.skull.rotation.z+giro)*vivo;
    k.skull.position.z+=cercania;
    if(viaje){
      // Avanzar con la cámara por el eje de la pupila, siguiendo el ojo en el espacio.
      ojo.set(-.003,.004,.034);
      k.eyes[1].localToWorld(ojo);
      cam.near=.009;
      cam.position.set(ojo.x*avance,suavizar(.51,ojo.y,avance),ojo.z+.03+(1.4-ojo.z)*Math.pow(1-avance,1.35));
      cam.updateProjectionMatrix()
    }
    const blink=1-Math.max(bell((t%5-3)/.1),bell((d-.21)/.14));
    k.eyes.forEach((eye,i)=>{
      eye.scale.y=Math.max(.01,1-(1-blink*cejas)*vivo);
      eye.visible=eye.scale.y>.15;
      k.parpados[i].visible=!eye.visible;
      k.earParts[i].rotation.z=(2*i-1)*(.35*bell((t%9-2-4*i)/.15)+.25*jump+(gesto ? .21*bell((edad-.15-.19*i)/.09):0));
    });
    renderer.render(scene3,cam);
    if(!start)start=now;
    if(++frames && now-start>=2000){
      stats.fps=Math.round(1000*frames/(now-start));
      frames=0;start=now;
    }
  }
  raf=requestAnimationFrame(draw);
  return {stats,gesto(nombre){gesto=nombre;desde=performance.now()},acercar(t){viaje=t},dispose(){
    cancelAnimationFrame(raf);
    if(renderer.dispose){renderer.dispose();renderer.forceContextLoss?.()}
  },tap(){touch=performance.now()}};
}
