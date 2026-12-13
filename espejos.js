'use strict';
// Cada plano de vidrio funciona como una ventana vista desde el otro
// lado de la pared. Los tres arcos comparten la misma cámara y textura.
const Espejos=(()=>{
 function crear(M,gpu,software){
  const v=(...p)=>new M.Vector3(...p),lotes=[];
  const vista=new M.Frustum(),vp=new M.Matrix4(),aux=v();
  const virtual=new M.PerspectiveCamera();
  let interiores=[],ocultos=[];
  function vidrio(root,centro,normal,w,h,contornos,nombre){
   const u=v().crossVectors(v(0,1,0),normal);
   const p=[],uv=[],indices=[];
   for(const contorno of contornos){
    const j=p.length/3;
    for(const [x,y] of contorno){
     p.push(centro.x+x*u.x,centro.y+y,centro.z+x*u.z);
     // El eje horizontal de la cámara virtual apunta en sentido contrario.
     uv.push(.5-x/w,.5+y/h)
    }
    for(let i=1;i<contorno.length-1;i++)indices.push(j,j+i,j+i+1)
   }
   const geo=new M.BufferGeometry();
   geo.setAttribute('position',new M.Float32BufferAttribute(p,3));
   geo.setAttribute('uv',new M.Float32BufferAttribute(uv,2));
   geo.setIndex(indices);geo.computeBoundingBox();
   const lado=gpu?448:184;
   const destino=gpu?new M.WebGLRenderTarget(lado,lado,{generateMipmaps:false,minFilter:M.LinearFilter}):null;
   const superficie=new M.Mesh(geo,new M.MeshBasicMaterial({map:destino?.texture||null,color:0xe9f1fb}));
   superficie.name=nombre;root.add(superficie);
   lotes.push({superficie,centro,normal,u,w,h,destino,lado,ultima:v(Infinity,0,0),tiempo:-1})
  }
  function redondo(root,x,y,z,r){
   const circulo=Array.from({length:72},(_,i)=>{
    const a=2*Math.PI*i/72;return [r*Math.cos(a),r*Math.sin(a)]
   });
   vidrio(root,v(x,y,z),v(0,0,1),2*r,2*r,[circulo],'Espejo del pasillo')
  }
  function arcos(root){
   const contornos=[];
   for(const centro of [-.425,0,.425]){
    const puntos=[[centro-.164,-.565],[centro+.164,-.565]];
    for(let i=0;i<=28;i++){
     const a=i*Math.PI/28;
     puntos.push([centro+.164*Math.cos(a),.401+.164*Math.sin(a)])
    }
    contornos.push(puntos)
   }
   vidrio(root,v(2.157,1.691,-2.005),v(-1,0,0),1.178,1.13,contornos,'Espejos del salón')
  }
  function preparar(objetos){
   interiores=[...new Set(objetos)]
  }
  function encuadrar(l,eye,distancia){
   const {centro,normal,u,w,h}=l;
   virtual.position.copy(eye).addScaledVector(normal,-2*distancia);
   virtual.lookAt(aux.copy(virtual.position).add(normal));
   virtual.updateMatrixWorld();
   // Troncopirámide asimétrica: el plano cercano coincide con el vidrio.
   // De esta manera la pared tras el espejo nunca aparece en la imagen.
   const x=aux.subVectors(eye,centro).dot(u),y=centro.y-eye.y;
   virtual.near=distancia+.002;virtual.far=distancia+16;
   const k=virtual.near/distancia;
   virtual.projectionMatrix.makePerspective((x-w/2)*k,(x+w/2)*k,(y+h/2)*k,(y-h/2)*k,virtual.near,virtual.far);
   virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
  }
  function dibujar(mundo,cam,t){
   vista.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const l of lotes){
    const {centro,normal,superficie,destino,lado}=l;
    const d=aux.subVectors(cam.position,centro).dot(normal);
    let padre=superficie.parent;
    while(padre&&padre.visible)padre=padre.parent;
    superficie.visible=d>.01&&!padre&&vista.intersectsBox(superficie.geometry.boundingBox);
    if(!superficie.visible)continue;
    // Si solo gira la cámara, la imagen sobre el vidrio permanece en su sitio.
    // Seguir refrescando los movimientos de los gatos y del ventilador.
    if(t-l.tiempo<(gpu?1/30:1/12)&&l.ultima.distanceToSquared(cam.position)<.000001)continue;
    encuadrar(l,cam.position,d);
    const anterior=gpu?.getRenderTarget();
    try{
     // Reponer muebles y paredes ocultos por la cámara de seguimiento.
     // No dibujar los propios cristales dentro de una reflexión.
     for(const o of interiores)if(!o.visible){ocultos.push(o);o.visible=true}
     for(const otro of lotes){
      otro.antes=otro.superficie.visible;otro.superficie.visible=false
     }
     if(gpu){
      gpu.setRenderTarget(destino);gpu.render(mundo,virtual)
     }else{
      if(!l.cpu){l.cpu=software(null);l.cpu.resize(lado,lado)}
      superficie.userData.espejo=l.cpu.render(mundo,virtual)
     }
     l.ultima.copy(cam.position);l.tiempo=t
    }finally{
     if(gpu)gpu.setRenderTarget(anterior);
     for(const otro of lotes)otro.superficie.visible=otro.antes;
     for(const o of ocultos)o.visible=false;
     ocultos.length=0
    }
   }
  }
  return {redondo,arcos,preparar,dibujar}
 }
 return {crear}
})();
