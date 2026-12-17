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
  let raf;
  function draw(now){
    raf=requestAnimationFrame(draw);
    if(!canvas.offsetWidth){start=now;frames=0;return;}
    const t=now/1000, d=(now-touch)/1000;
    const bell=x=>Math.exp(-x*x);
    const jump=bell((d-.18)/.13);
    k.skull.position.y=.144+.006*Math.sin(1.6*t)+.023*jump;
    k.skull.position.z=.247+.09*jump;
    k.skull.rotation.set(.02*Math.sin(t)-.14*jump,.1*Math.sin(.82*t),.055*Math.sin(.56*t)+.39*bell((d-.65)/.29));
    const blink=1-Math.max(bell((t%5-3)/.1),bell((d-.21)/.14));
    k.eyes.forEach((eye,i)=>{
      eye.scale.y=Math.max(.01,blink);
      eye.visible=blink>.2;
      k.parpados[i].visible=!eye.visible;
      k.earParts[i].rotation.z=(2*i-1)*(.35*bell((t%9-2-4*i)/.15)+.25*jump);
    });
    renderer.render(scene3,cam);
    if(!start)start=now;
    if(++frames && now-start>=2000){
      stats.fps=Math.round(1000*frames/(now-start));
      frames=0;start=now;
    }
  }
  raf=requestAnimationFrame(draw);
  return {stats,dispose(){
    cancelAnimationFrame(raf);
    if(renderer.dispose){renderer.dispose();renderer.forceContextLoss?.()}
  },tap(){touch=performance.now()}};
}
