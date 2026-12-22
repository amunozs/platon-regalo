'use strict';
// A single scene graph feeds both the GPU and the low-resolution software path.
const Casa = (() => {
const castRoom=window.frameElement?.platon,tele=castRoom?.tv;
const M=THREE,{PI,sin,cos,min,max,abs,sqrt,hypot,atan2,exp}=Math,TAU=PI*2;
const vec=(x=0,y=0,z=0)=>new M.Vector3(x,y,z),sat=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt)),turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u;
let seed=98418;
function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const scene3=new M.Scene(),cam=new M.PerspectiveCamera(54,1,.045,30);
M.ColorManagement.enabled=false;
const mat=new M.MeshBasicMaterial({vertexColors:true,side:M.DoubleSide});
const background=0x182038;
scene3.background=new M.Color(background);
function software(canvas){
 const ctx=canvas?.getContext('2d',{alpha:true}),vp=new M.Matrix4(),mvp=new M.Matrix4();
 let W,H,halfX,halfY,pix,buf,depth,near=.045,textura,reflejo,tela,screen=new Float32Array(500000);
 const pendientes=[],tenues=[];
 let fondo,franja,opacidad=1,exterior=1,centroX,centroY,invX,invY;
 let silueta=false;
 function resize(w,h){
   W=w;H=h;halfX=w/2;halfY=h/2;
   if(canvas){
    canvas.width=w;canvas.height=h;
    pix=ctx.createImageData(w,h);buf=new Uint32Array(pix.data.buffer)
   }else buf=new Uint32Array(w*h);
   depth=new Float32Array(w*h);fondo=null
 }
 // z-buffer and interpolated vertex colours, in reciprocal camera depth
 function tri(ax,ay,az,ar,ag,ab,bx,by,bz,br,bg,bb,cx,cy,cz,cr,cg,cb){
   const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(W-1,Math.floor(max(ax,bx,cx)));
   const y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(H-1,Math.floor(max(ay,by,cy)));
   if(x1<x0||y1<y0)return;
   const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,det=ex*fy-ey*fx;
   if(abs(det)<.001)return;
   const ud=fy/det,vd=-ey/det,uy=-fx/det,vy=ex/det;
   const du=(x0-ax)*ud+(y0-ay)*uy,dv=(x0-ax)*vd+(y0-ay)*vy;
   let muestra,mascara;
   if(tela){
     // Elegir la escala de la trama según el área que ocupa el triángulo.
     const area=abs(((br-ar)*(cg-ag)-(cr-ar)*(bg-ag))/det);
     const nivel=min(tela.niveles.length-1,max(0,Math.floor(.5*Math.log2(area))));
     muestra=tela.niveles[nivel];mascara=(tela.repetida?tela.w:tela.w>>nivel)-1;
     const escala=(mascara+1)/tela.w;
     ar*=escala;ag*=escala;br*=escala;bg*=escala;cr*=escala;cg*=escala
   }
   if(textura){
     // La perspectiva mantiene tanto el reflejo como las láminas
     // en su sitio al mirar los marcos de lado.
     ar*=az;ag*=az;br*=bz;bg*=bz;cr*=cz;cg*=cz
   }
   const rz=bz-az,sz=cz-az,rr=br-ar,sr=cr-ar,rg=bg-ag,sg=cg-ag,rb=bb-ab,sb=cb-ab;
   for(let y=y0,o=y0*W+x0;y<=y1;y++,o+=W){
     let u=du+(y-y0)*uy,v=dv+(y-y0)*vy,index=o;
     for(let x=x0;x<=x1;x++,index++,u+=ud,v+=vd){
       if(u<-.00001||v<-.00001||u+v>1.00001)continue;
       const z=az+u*rz+v*sz;
       if(silueta){
         if(z<depth[index]&&(x+y)%4<2)buf[index]=0xff89d8ff;
         continue
       }
       if(z<depth[index])continue;
       depth[index]=z;
       if(tela){
         const i=Math.floor((ar+u*rr+v*sr)/z)&mascara,j=Math.floor((ag+u*rg+v*sg)/z)&mascara;
         const pixel=muestra[j*(mascara+1)+i],luz=ab+u*rb+v*sb;
         buf[index]=0xff000000|(((pixel>>16&255)*luz)<<16)|(((pixel>>8&255)*luz)<<8)|((pixel&255)*luz)
       }else if(textura){
        const i=sat(Math.floor((ar+u*rr+v*sr)/z),0,textura.w-1);
        const j=sat(Math.floor((ag+u*rg+v*sg)/z),0,textura.h-1);
        const pixel=textura.buf[j*textura.w+i];
        buf[index]=!reflejo?pixel:0xff000000|(((pixel>>16&255)*.984)<<16)|(((pixel>>8&255)*.945)<<8)|((pixel&255)*.914)
       }else buf[index]=0xff000000|((ab+u*rb+v*sb)<<16)|((ag+u*rg+v*sg)<<8)|(ar+u*rr+v*sr)
       if(opacidad<1){
         const a=fondo[index],b=buf[index];
         let k=opacidad;
         if(franja){
           const {lado:l,fondo:f}=franja,u=2*x/W-1,v=1-2*y/H;
           const ancho=abs((l.x*u+l.y*v+l.z)/z+l.w);
           const avance=(f.x*u+f.y*v+f.z)/z+f.w;
           k=mix(1,k,(1-ease(.43,.87,ancho))*ease(-.31,-.06,avance))
         }else if(exterior>opacidad){
           const dx=(x-centroX)*invX,dy=(y-centroY)*invY;
           k=mix(k,exterior,ease(.82,1.86,sqrt(dx*dx+dy*dy)))
         }
         buf[index]=0xff000000|(mix(a>>16&255,b>>16&255,k)<<16)|
           (mix(a>>8&255,b>>8&255,k)<<8)|mix(a&255,b&255,k)
       }
     }
   }
 }
 const frustum=new M.Frustum();
 function clipped(a,b,c){
  const pts=[];
  for(let i=0;i<3;i++){
   const j=i===0?a:i===1?b:c,k=i===0?b:i===1?c:a;
   let z=screen[j+2],z2=screen[k+2];
   if(z>=near)pts.push([screen[j],screen[j+1],z,screen[j+3],screen[j+4],screen[j+5]]);
   if((z>=near)!==(z2>=near)){
    const t=(near-z)/(z2-z),pt=[];
    for(let n=0;n<6;n++)pt.push(mix(screen[j+n],screen[k+n],t));
    pts.push(pt)
   }
  }
  for(const p of pts){p[2]=1/p[2];p[0]=halfX+p[0]*halfX*p[2];p[1]=halfY-p[1]*halfY*p[2]}
  for(let i=2;i<pts.length;i++)tri(...pts[0],...pts[i-1],...pts[i])
 }
 function paint(node){
  if(!node.isMesh||!frustum.intersectsObject(node))return;
  reflejo=node.userData.espejo;
  tela=node.geometry.userData.tela;
  textura=reflejo||node.userData.lamina||tela;
  const geo=node.geometry,P=geo.attributes.position.array,C=geo.attributes.color?.array,I=geo.index.array;
  const uv=textura&&geo.attributes.uv.array;
  const e=mvp.multiplyMatrices(vp,node.matrixWorld).elements;
  if(screen.length<P.length*3)screen=new Float32Array(P.length*3);
  const a=screen;
  for(let i=0,j=0;i<P.length;i+=3,j+=8){
   let x=P[i],y=P[i+1],z=P[i+2];
   const tx=e[0]*x+e[4]*y+e[8]*z+e[12],ty=e[1]*x+e[5]*y+e[9]*z+e[13],tz=e[3]*x+e[7]*y+e[11]*z+e[15];
   a[j]=tx;a[j+1]=ty;a[j+2]=tz;
   if(textura){
    a[j+3]=uv[j/4]*textura.w;a[j+4]=(1-uv[j/4+1])*textura.h;a[j+5]=tela?C[i]:0
   }else{a[j+3]=C[i]*255;a[j+4]=C[i+1]*255;a[j+5]=C[i+2]*255}
   a[j+6]=halfX+halfX*tx/tz;a[j+7]=halfY-halfY*ty/tz
  }
  for(let t=0;t<I.length;t+=3){
   const j=I[t]*8,k=I[t+1]*8,l=I[t+2]*8,z=a[j+2],zz=a[k+2],zzz=a[l+2];
   if(z<near&&zz<near&&zzz<near)continue;
   if(a[j]<-z&&a[k]<-zz&&a[l]<-zzz||a[j]>z&&a[k]>zz&&a[l]>zzz||a[j+1]<-z&&a[k+1]<-zz&&a[l+1]<-zzz||a[j+1]>z&&a[k+1]>zz&&a[l+1]>zzz)continue;
   if(z<near||zz<near||zzz<near){clipped(j,k,l);continue}
   tri(a[j+6],a[j+7],1/z,a[j+3],a[j+4],a[j+5],a[k+6],a[k+7],1/zz,a[k+3],a[k+4],a[k+5],a[l+6],a[l+7],1/zzz,a[l+3],a[l+4],a[l+5])
  }
 }
 return {resize,render(world=scene3,camera=cam){
  near=camera.near;
  depth.fill(0);buf.fill(world.background?0xff382018:0);world.updateMatrixWorld();camera.updateMatrixWorld();
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(vp);
  // Mismo orden que en WebGL. Primero la habitación, luego la marca
  // que queda detrás de un tablero y finalmente las partes visibles.
  world.traverseVisible(o=>{
    if(!o.isMesh||!camera.layers.test(o.layers))return;
    if(o.material.userData.zonaGato)tenues.push(o);
    else if(o.renderOrder===2)pendientes.push(o);
    else {silueta=o.renderOrder===1;paint(o)}
  });
  silueta=false;
  for(const o of pendientes)paint(o);
  pendientes.length=0;
  if(tenues.length){
    // Mezclar la cara más próxima con la habitación ya dibujada una sola vez.
    fondo??=new Uint32Array(buf.length);
    fondo.set(buf);
    for(const o of tenues){
      const {zonaGato:z,bordeGato}=o.material.userData;
      franja=o.material.userData.franja;
      centroX=z.x*W;centroY=(1-z.y)*H;invX=1/(W*z.z);invY=1/(H*z.w);
      opacidad=o.material.opacity;exterior=bordeGato.value;
      paint(o)
    }
    opacidad=1;tenues.length=0
  }
  if(ctx)ctx.putImageData(pix,0,0);else return {buf,w:W,h:H}
 }}
}
const board=document.createElement('canvas'),fx=document.createElement('canvas'),fxc=fx.getContext('2d');
board.id='world3d';fx.id='aurora';
let gpu,fallback,W,H;
function renderer(){
 let gl=board.getContext('webgl2',{alpha:true,antialias:!tele,powerPreference:'high-performance'})||board.getContext('webgl',{alpha:true,antialias:!tele});
 if(gl){
  gpu=new M.WebGLRenderer({canvas:board,context:gl,alpha:true,antialias:!tele});
  gpu.outputColorSpace=M.LinearSRGBColorSpace;
  board.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Recuperando el salón…')})
 }else fallback=software(board)
}
function size(){
 W=innerWidth;H=innerHeight;cam.aspect=W/H;
 let p=min(gpu?min(devicePixelRatio,2):1,sqrt((gpu?(tele?921600:mode==='compra'&&chapter.animada?1050000:1900000):260000)/(W*H)));
 if(gpu)gpu.setSize(Math.round(W*p),Math.round(H*p),false);
 else fallback.resize(Math.round(W*p),Math.round(H*p));
 const s=tele ? .1 : min(1.7,devicePixelRatio,mode==='compra'&&chapter.animada?p:2);fx.width=Math.round(W*s);fx.height=Math.round(H*s);fxc.setTransform(s,0,0,s,0,0)
}
const group=(root,x=0,y=0,z=0)=>{const a=new M.Group();root.add(a);a.position.set(x,y,z);return a};
const hex=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255];
const shade=(c,k)=>hex(c).map(n=>sat(n*k));
let shadows=[];
function warmth(x,y,z){
 if(x>2.25||z< -3.27)return Ampliacion.luz(x,y,z);
 const lamp=(x-1.54)**2+(z-2.37)**2+(y-1.4)**2;
 const led=((x-1.05)*.64)**2+(z+2.84)**2+(y-1.55)**2;
 return 1.26/(1+.63*lamp)+.98/(1+1.23*led)+.16/(1+.5*((x+1.47)**2+z*z))
}
function light(col,x,y,z,nx,ny,nz,bake){
 const rgb=Array.isArray(col)?col:hex(col);
 if(bake===2)return rgb;
 const warm=bake?warmth(x,y,z):.62;
 const k=max(0,ny*.76+nx*.32+nz*.47),rim=max(0,-nx*.55+ny*.24-nz*.78);
 let shade=.53+.145*ny+.245*k+.10*rim;
 if(!bake)shade+=.12;
 const amb=bake?.67+.33*sat(y*1.6):1;
 const factor=amb*(.88+.12*sat(2.8-y));
 return [sat(rgb[0]*factor*(shade*.79+warm*.68)+.033*rim),sat(rgb[1]*factor*(shade*.94+warm*.34)+.046*rim),sat(rgb[2]*factor*(shade*1.17+warm*.072)+.08*rim+.02)]
}
class Model{
 constructor(bake=1){this.p=[];this.c=[];this.i=[];this.bake=bake}
 vert(x,y,z,col,nx=0,ny=1,nz=0){
  this.p.push(x,y,z);const c=light(col,x,y,z,nx,ny,nz,this.bake);this.c.push(...c);return this.p.length/3-1
 }
 face(a,b,c,d){this.i.push(a,b,c);if(d!==undefined)this.i.push(a,c,d)}
 wall(x,y,z,w,h,d,col,round=0,spin=0,lean=0,tilt=0,apoyo=null){
   const sizes=[w*.5,h*.5,d*.5],pos=[x,y,z],r=min(round,...sizes);
   const rm=new M.Matrix4().makeRotationFromEuler(new M.Euler(lean,spin,tilt,'YXZ'));
   for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
    let u=(axis+1)%3,v=(axis+2)%3;
    // Sólo se subdividen las caras que reciben la sombra de los cojines.
    const sombra=apoyo?.cara===side*(axis+1)?apoyo.sombra:null;
    const steps=a=>{
      if(!sombra)return r>0?[-a,-a+r,a-r,a]:[-a,a];
      const n=Math.max(1,Math.ceil(2*(a-r)/.044));
      return [-a,...Array.from({length:n+1},(_,i)=>(a-r)*(i*2/n-1)),a]
    };
    let A=steps(sizes[u]),B=steps(sizes[v]),offset=this.p.length/3;
    for(let j=0;j<B.length;j++)for(let i=0;i<A.length;i++){
     let a=[0,0,0];a[axis]=sizes[axis]*side;a[u]=A[i];a[v]=B[j];
     const core=a.map((m,l)=>sat(m,-sizes[l]+r,sizes[l]-r));
     const n=vec(...a.map((m,l)=>m-core[l]));if(!r)n.setComponent(axis,side);n.normalize();
     const pt=vec(...core).addScaledVector(n,r).applyMatrix4(rm);
     n.transformDirection(rm);
     const ind=this.vert(pt.x+x,pt.y+y,pt.z+z,col,n.x,n.y,n.z);
     if(sombra&&i&&j&&i<A.length-1&&j<B.length-1){
       const luz=1-sombra(pt.x,pt.y,pt.z);
       for(let j=0;j<3;j++)this.c[3*ind+j]*=luz
     }
     let k=offset+j*A.length+i;if(i&&j)this.face(k-A.length-1,k-A.length,k,k-1)
    }
   }
   return this
 }
 ball(x,y,z,rx,ry,rz,col,segments=12,rings=8,slant=0){
  const start=this.p.length/3;
  for(let j=0;j<=rings;j++)for(let i=0;i<segments;i++){
   const t=i*TAU/segments,f=j*PI/rings,px=sin(f)*sin(t),py=cos(f),pz=sin(f)*cos(t);
   const col0=typeof col==='function'?col(px,py,pz):col;
   this.vert(x+rx*px,y+ry*py-slant*pz,z+rz*pz,col0,px,py,pz);
   if(j){let b=start+j*segments+i,c=b+(i===segments-1?1-segments:1);this.face(b-segments,b,c,c-segments)}
  }return this
 }
 rod(a,b,r,s,col,N=12){
  const origin=vec(...a),end=vec(...b),dir=end.clone().sub(origin).normalize();
  const e1=vec().crossVectors(dir,abs(dir.y)<.9?vec(0,1,0):vec(1,0,0)).normalize(),e2=vec().crossVectors(dir,e1);
  const f=this.p.length/3;
  for(let k=0;k<2;k++){
   let center=k?end:origin;
   for(let i=0;i<N;i++){
    let t=i*TAU/N,n=e1.clone().multiplyScalar(cos(t)).addScaledVector(e2,sin(t));
    let p=center.clone().addScaledVector(n,k?s:r);
    this.vert(p.x,p.y,p.z,col,n.x,n.y,n.z)
   }
  }
  for(let i=0;i<N;i++){const j=f+(i+1)%N;this.face(f+i,j,j+N,f+i+N)}
  for(const [center,sign,rad]of [[origin,-1,r],[end,1,s]]){
   const c=this.vert(center.x,center.y,center.z,col,dir.x*sign,dir.y*sign,dir.z*sign);
   for(let i=0;i<N;i++){
    const idx=3*(f+i+(sign===1?N:0));this.vert(this.p[idx],this.p[idx+1],this.p[idx+2],col,dir.x*sign,dir.y*sign,dir.z*sign);
    this.face(c,c+1+i,c+1+(i+1)%N)
   }
  }return this
 }
 cyl(x,y,z,r,h,col,n=20,rt=r){return this.rod([x,y-h*.5,z],[x,y+h*.5,z],r,rt,col,n)}
 mesh(parent=scene3,x=0,y=0,z=0){
   const geo=new M.BufferGeometry();
   geo.setAttribute('position',new M.Float32BufferAttribute(this.p,3));geo.setAttribute('color',new M.Float32BufferAttribute(this.c,3));geo.setIndex(this.i);
   const o=new M.Mesh(geo,mat);parent.add(o);o.position.set(x,y,z);return o
 }
}


// Si se mete debajo de una mesa no hay ángulo libre. El dibujo dorado
// comparte la geometría y los huesos del gato y sólo ocupa los píxeles
// que ya tapan los muebles. La cámara de los espejos no usa esta capa.
function rastro(base){
 const tinta=new M.ShaderMaterial({
   side:M.DoubleSide,depthFunc:M.GreaterDepth,depthWrite:false,
   vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'void main(){if(mod(gl_FragCoord.x-gl_FragCoord.y,6.)>=3.)discard;gl_FragColor=vec4(1.,.85,.54,1.);}'
 });
 const piezas=[];
 base.traverse(o=>{if(o.isMesh)piezas.push(o)});
 for(const o of piezas){
   const marca=new M.Mesh(o.geometry,tinta);
   marca.layers.set(1);marca.renderOrder=1;o.renderOrder=2;
   o.add(marca)
 }
}
const fur=0xfff3df,maskFur=0x392c32,backFur=0x46363a,black=0x201c2b;
function kitten(other=false){
 const base=group(scene3),rib=group(base,0,.319,0),skull=group(rib,0,.144,.247),legs=[],tail=[],eyes=[],earParts=[];
 const coat=(x,y,z)=>y<-.28||z>.81||z>.18&&z<.48?fur:other&&sin(8*z+3*x)>-.2?0xc3672e:z>.4?0x664a41:backFur;
 // Una misma mancha cruza los tres volúmenes del cuerpo. Coordenadas
 // locales del tronco, con +Z hacia la cabeza y +X a su izquierda.
 function pelaje(x,y,z){
   const borde=z+.013*sin(30*x+2)+.007*sin(52*x);
   const centro=.017+.022*sin(18*z);
   const franja=(.035+.023*ease(.04,-.10,z))*ease(-.218,-.145,z);
   const blanco=max(-.053+.022*sin(18*z+3*x)-y,borde-.151,
     y>0&&z>-.218?franja-abs(x-centro):-1,
     x>0&&y>0?.035-abs(z+.071-.16*x):-1,
     z>.01?.014+.47*z-y:-1);
   const tono=hex(0x44312d),hombros=hex(0x896e5d),crema=hex(fur);
   return tono.map((c,i)=>mix(mix(c,hombros[i],ease(-.265,.08,z)),crema[i],ease(-.014,.014,blanco)))
 }
 const body=new Model(0);
 function tramo(y,z,a,b,c,color,n,m){
   body.ball(0,y,z,a,b,c,other?color:(i,j,k)=>pelaje(i*a,y+j*b,z+k*c),other?n:52,other?m:32)
 }
 tramo(0,0,.177,.177,.339,coat,24,20);
 tramo(.026,.188,.161,.191,.144,fur,16,13);
 tramo(.006,-.19,.176,.168,.184,(x,y)=>y<-.43?fur:x>0?0xc3763c:backFur,16,12);
 const torso=body.mesh(rib);
 const head=new Model(0);
 if(other)head.ball(0,0,0,.205,.178,.177,(x,y,z)=>{
  const blaze=abs(x-.024)<.172-y*.408+.019*sin(11*y);
  return y<-.48||z>0&&blaze?fur:x<-.10?0xd5813d:maskFur
 },56,40);
 else{
  // Dos filas de vértices siguen el contorno del blanco de Platón.
  // Así la punta no se escalona ni se despega del hocico al girar.
  const lados=56,filas=41,mitad=(filas-1)/2;
  const oscuro=hex(maskFur),nuca=hex(0x80624d);
  for(let i=0;i<lados;i++){
   // Concentrar los meridianos entre los ojos. La punta cae apenas a un lado.
   const a=i*TAU/lados-PI,t=a-.65*sin(a)-.014*ease(.76,0,abs(a));
   const u=abs(t+.014*ease(.24,0,abs(t)));
   const punta=.515-2.76*(hypot(u,.052)-.052)+.013*sin(t*34);
   const mejilla=-.515+.5*exp(-1.75*(u-.245));
   const borde=Math.acos(mix(punta,mejilla,ease(.138,.255,u)));
   const margen=.016+.017*ease(.42,.12,u);
   for(let j=0;j<filas;j++){
    const blanco=j>mitad;
    const f=blanco?mix(borde+margen,PI,(j-mitad-1)/(mitad-1)):mix(0,borde-margen,j/mitad);
    const x=sin(f)*sin(t),y=cos(f),z=sin(f)*cos(t);
    const tono=blanco?fur:z<-.5?oscuro.map((c,k)=>mix(c,nuca[k],ease(-.56,-.93,z))):maskFur;
    // Fundir el puente de la nariz con la luz del hocico.
    const puente=ease(.85,.99,z)*ease(.45,-.08,y);
    const b=head.vert(.205*x,.178*y,.177*z+.007*puente*ease(.26,.08,abs(x)),tono,x,y+.475*puente,z);
    if(j){
     const c=b+(i===lados-1?1-lados:1)*filas;
     head.face(b-1,b,c,c-1)
    }
   }
  }
 }
 for(let side of [-1,1]){
  const ear=group(skull,.123*side,.089,-.015);earParts.push(ear);
  const piece=new Model(0);
  piece.rod([0,0,0],[.063*side,.176,-.04],.085,.009,other&&side<0?0x99512f:maskFur,10);
  piece.ball(.063*side,.175,-.04,.01,.012,.01,maskFur,7,5);
  const a=piece.vert(-.027*side,.042,.075,0x985e5f,0,0,1),b=piece.vert(.056*side,.147,.002,0xe29e89,0,0,1),d=piece.vert(.067*side,.016,.083,0xcc8878,0,0,1);
  piece.face(a,b,d);piece.mesh(ear);
  head.ball(.048*side,-.068,.143,.078,.06,.052,fur,14,9);
  const eye=group(skull,.086*side,.012,.148);
  eye.rotation.y=.34*side;eye.rotation.z=.08*side;
  const iris=new Model(2);
  iris.ball(0,0,0,.052,.056,.025,0x171421,17,11);
  iris.ball(0,-.002,.007,.047,.049,.024,(x,y)=>other?(y<0?0xffce73:0x958149):y<-.43?0x80e0ff:y<0?0x3997da:y<.45?0x2266a7:0x163979,19,14);
  iris.ball(-side*.003,.004,.021,.027,.039,.013,0x070d21,13,9);
  iris.ball(-.016,.025,.034,.011,.011,.005,0xfffcf5,8,6);
  iris.ball(.014,.009,.035,.005,.005,.003,0xaedaff,7,5);
  iris.mesh(eye);eyes.push(eye);
  for(let n=0;n<3;n++){
   head.rod([.091*side,-.058-n*.013,.181],[side*(.274-.007*n),-.034-.035*n,.186-.02*n],.0018,.00065,0xfff1cf,4)
  }
  head.rod([0,-.08,.196],[.028*side,-.094,.193],.0025,.0012,0x5d363c,5)
 }
 head.rod([0,-.07,.192],[0,-.041,.19],.005,.028,0xef948d,10);
 head.ball(0,-.043,.193,.026,.009,.022,0xf5ada2,10,6);
 head.ball(0,-.11,.132,.066,.032,.04,fur).mesh(skull);
 const boca=new Model(0);
 boca.ball(0,-.104,.181,.028,.026,.008,0x391e29,18,10);
 boca.ball(0,-.116,.188,.018,.009,.004,0xe68c8f,14,7);
 const miau=boca.mesh(skull);miau.visible=false;

 for(let side of [-1,1])for(let front of [-1,1]){
  const pivot=group(base,.095*side,.288,front*.195),shin=group(pivot,0,-.116,front>0?-.008:.015);
  const upper=new Model(0),lower=new Model(0);
  if(front>0)upper.ball(0,-.028,0,.068,.126,.069,fur);
  else upper.ball(.016*side,.003,0,.082,.14,.12,(x,y,z)=>y<-.39?fur:other?0xb75c2f:backFur);
  upper.mesh(pivot);
  lower.rod([0,.045,0],[0,-.135,0],.059,.039,fur,10);
  lower.ball(0,-.131,.019,.053,.041,.08,fur);
  for(let a=-1;a<=1;a++)lower.ball(.024*a,-.14,.074,.021,.026,.031,0xf8e8d4,7,5);
  lower.mesh(shin);
  legs.push({pivot,shin,side,front})
 }
 let link=group(rib,0,.035,-.299);
 for(let i=0;i<10;i++){
   const r=.043-.0017*i,c=other&&i%4<2?0xb35427:maskFur;
   new Model(0).ball(0,0,-.029,r,r,.055,c,9,7).mesh(link);
   tail.push(link);link=group(link,0,0,-.054)
 }
 const parpados=[];
 if(!other)for(const ojo of eyes){
   const linea=new Model(2);
   const p=i=>[i*.01,.0011*i*i-.009,.021-.0005*i*i];
   for(let i=-4;i<4;i++)linea.rod(p(i),p(i+1),.005,.005,0x0b0913,6);
   const cerrado=linea.mesh(skull);
   cerrado.position.copy(ojo.position);cerrado.rotation.copy(ojo.rotation);
   cerrado.visible=false;parpados.push(cerrado)
 }
 // La lengua sólo asoma al acercar el dorso de la pata al hocico.
 const lengua=other?null:new Model(0).ball(0,0,0,.019,.027,.009,0xf39096,10,7).mesh(skull,0,-.116,.189);
 if(lengua)lengua.visible=false;
 let phase=0,enReposo=false;
 function dePie(){
   torso.scale.set(1,1,1);skull.position.set(0,.144,.247);
   lengua.visible=false;
   for(const [i,p]of parpados.entries()){p.visible=false;eyes[i].visible=true}
   tail[0].position.set(0,.035,-.299);
   for(const hueso of tail)hueso.rotation.order='XYZ';
   for(const {pivot,side,front} of legs){
     pivot.position.set(.095*side,.288,.195*front);
     pivot.rotation.z=0
   }
   for(const e of earParts)e.rotation.z=0;
   enReposo=false
 }
 function animate(time,dt,speed,air,mode,call){
  if(enReposo)dePie();
  miau.visible=false;skull.rotation.order='XYZ';
  const k=sat(speed/1.5),jump=sat(abs(air)*.32);
  phase+=speed*dt*9.5;
  let breathe=sin(time*2.7)*.006,step=sin(phase*2)*.012*k;
  rib.position.y=.32+breathe+step;
  rib.rotation.x=-sat(air*.061,-.26,.26)+sin(phase*2)*.024*k;
  rib.rotation.z=cos(phase)*.034*k;
  skull.rotation.y=mode?-.645+.075*sin(time*1.35):.18*sin(time*1.8)*(1-k);
  skull.rotation.x=(mode?-.092:-.024)+sin(time*2.2)*.055-.27*call;
  skull.rotation.z=mode?.065*sin(time*1.4):-.04*sin(phase)*k;
  const blink=time%4.5;
  for(let eye of eyes)eye.scale.y=1-.96*max(0,1-abs(blink-3.8)/.12);
  for(let [i,e]of earParts.entries())e.rotation.x=.06+.35*max(0,sin(time*3+i)-.83)*5;
  for(let {pivot,shin,side,front} of legs){
    const phi=phase+(side===1?PI:0)+(front<0?PI+.38:0);
    const lift=max(0,sin(phi));
    pivot.rotation.x=-cos(phi)*.58*k-front*.74*jump;
    pivot.position.y=.288+lift*.057*k+jump*.042;
    shin.rotation.x=sin(phi)*.22*k-.27*jump*front
  }
  for(let i=0;i<tail.length;i++){
    tail[i].rotation.x=(i===0?(.88-.57*k):i<4?.142:-.118)+.04*sin(time*2.8-i*.33);
    tail[i].rotation.y=(i===0?-.25:0)+.10*sin(time*1.98-i*.23)+.09*(1-k);
  }
 }
 function descansar(t,peso){
   if(!peso||other)return;
   enReposo=true;
   // Sentarse, lamer la pata tres veces, pasarla por la oreja y recogerla.
   const sentado=ease(0,.82,t)*peso;
   const dormir=ease(8.7,10.35,t)*peso,acurrucarse=ease(9.18,10.91,t)*peso;
   const erguido=sentado-dormir;
   if(motion)base.rotation.y+=.32*acurrucarse;
   const pata=(ease(.78,1.42,t)-ease(6.6,7.35,t))*peso;
   const ciclo=max(0,t-1.42)%2.61;
   const lavado=ease(1.34,1.87,ciclo)*(1-ease(1.98,2.52,ciclo))*pata;
   const lamer=(.5-.5*cos(ciclo*PI*4))*pata*(1-ease(1.34,1.63,ciclo));
   const respirar=motion?sin(2.36*t):0;
   rib.position.y=mix(rib.position.y,.278+.004*respirar,sentado)-.096*dormir;
   rib.rotation.x-=.425*erguido;
   rib.rotation.z+=.044*pata-.055*acurrucarse;
   torso.scale.set(1+.24*dormir,1+.019*dormir*respirar,1-.28*dormir);
   skull.position.set(-.13*acurrucarse-.026*pata,.144-.037*pata-.125*dormir,.247-.065*acurrucarse);
   skull.rotation.order='YXZ';
   skull.rotation.x=mix(skull.rotation.x,.36+.025*respirar,sentado)+.19*pata+.122*lamer-.2*lavado-.49*dormir;
   skull.rotation.y=mix(skull.rotation.y,-.11,sentado)-.35*pata+.23*lavado-1.27*acurrucarse;
   skull.rotation.z+=.27*lavado+.29*acurrucarse;
   const cerrado=max(.8*lamer,lavado,ease(7.62,9.42,t)*peso);
   for(const [i,ojo]of eyes.entries()){
     ojo.scale.y=mix(ojo.scale.y,.048,cerrado);
     parpados[i].visible=cerrado>.87;ojo.visible=!parpados[i].visible
   }
   for(const [i,e]of earParts.entries()){
     e.rotation.x=mix(e.rotation.x,.19,acurrucarse);
     e.rotation.z=(i?-1:1)*(.38*dormir+(!i?.47*lavado:0))
   }
   lengua.visible=lamer>.06;lengua.scale.y=lamer;lengua.position.y=-.104-.021*lamer;
   for(const {pivot,shin,front,side} of legs){
     const mano=front>0&&side<0;
     if(front<0){
       pivot.position.y-=.107*sentado+.031*dormir;
       pivot.position.z+=.047*dormir;
       pivot.rotation.x-=1.29*sentado+.23*dormir;
       shin.rotation.x+=1.18*sentado+.52*dormir
     }else{
       pivot.position.y-=.132*dormir;
       pivot.position.z-=.084*dormir;
       pivot.rotation.x+=1.17*dormir;
       shin.rotation.x-=2.49*dormir;
       if(mano){
         pivot.position.y+=-.032*pata+.133*lavado;
         pivot.rotation.x-=.59*pata+.93*lavado;
         shin.rotation.x-=1.87*pata-.27*lavado;
         pivot.rotation.z=-.42*lavado
       }
     }
   }
   // Los diez eslabones rodean los cuartos traseros y descansan junto al hocico.
   tail[0].position.set(0,.035*(1-sentado),-.299+.076*dormir);
   for(const [i,hueso]of tail.entries()){
     const punta=i===9&&motion?.12*sin(2.1*t):0;
     hueso.rotation.order='YXZ';
     hueso.rotation.x=mix(hueso.rotation.x,i===0?-.735:i<5?.055:-.06-.065*erguido,sentado);
     hueso.rotation.y=mix(hueso.rotation.y,(i===0?1.19:.235)+punta,sentado)
   }
 }
 function chase(k,t){
   skull.rotation.y+=k*1.72;skull.rotation.x+=.43*k;
   for(const {pivot,front,side} of legs)pivot.rotation.x+=k*(front===1?-.86+.58*sin(t*12+side*2):.31);
   tail.forEach((g,i)=>{g.rotation.y-=k*(i===0?1.32:.218);g.rotation.x-=k*(i===0?.52:.05)})
 }
 function reactToName(hit,look,turn){
  // La mirada se adelanta al giro del cuerpo.
  skull.rotation.x=mix(skull.rotation.x,-.4,look)+.29*hit;
  skull.rotation.y=mix(skull.rotation.y,-1.26+.92*turn,look);
  skull.rotation.z*=1-look;
  earParts.forEach((ear,i)=>{ear.rotation.x+=look*(i?.09:-.19)});
  for(const l of legs)if(l.front===1&&l.side===-1){
    l.pivot.rotation.x-=.93*hit;l.shin.rotation.x+=.32*hit
  }
  rib.rotation.x+=hit*.16
 }
 function escuchar(t,lado){
   // La oreja más próxima reacciona antes de que gire la cabeza.
   const alerta=ease(0,.15,t)*(1-ease(.78,1.34,t));
   skull.rotation.y+=lado*.93*alerta*(1-ease(.23,.82,t));
   skull.rotation.x-=.19*alerta;
   for(const [i,oreja] of earParts.entries()){
     const u=t-((i?1:-1)===lado?0:.08);
     oreja.rotation.x+=.43*ease(0,.12,u)*(1-ease(.13,.41,u))-.19*alerta
   }
 }
 function atender(lado,altura,peso){
   // La mirada y las orejas señalan el objeto sin girar las patas.
   const mirar=peso*ease(2.38,1.36,abs(lado));
   skull.rotation.y=mix(skull.rotation.y,sat(lado,-.84,.84),mirar);
   skull.rotation.x-=mirar*sat(altura*.57,0,.42);
   skull.rotation.z-=mirar*.09;
   for(const e of earParts)e.rotation.x=mix(e.rotation.x,-.22,peso)
 }
 function vigilar(x,y,salto,t,sacudida=0){
   skull.rotation.y=x;
   skull.rotation.x=y;
   skull.rotation.z=sin(t*2.7)*.043+sacudida;
   rib.rotation.x-=.37*salto;
   for(const {pivot,shin,front,side} of legs)if(front>0){
     pivot.rotation.x-=salto*(1.65+.19*side);
     shin.rotation.x+=salto*.18;
   }
   tail.forEach((p,i)=>{p.rotation.x*=.14;p.rotation.y=(i===0?.85:.19)+.05*sin(t*4-i*.64)})
 }
 // Mirar primero el papel y luego el objetivo de la cámara. El cuello
 // acompaña al giro de los hombros y la pata más cercana toca el vidrio.
 function pedir(ojo,nota,mirar,toque,inclinacion,voz){
   const origen=skull.getWorldPosition(vec());
   function angulos(destino){
     const v=destino.clone().sub(origen);
     return [atan2(-v.x,-v.z)+PI-base.rotation.y,-atan2(v.y,hypot(v.x,v.z))]
   }
   const [a,b]=angulos(nota),[c,d]=angulos(ojo);
   // Limitar el giro hacia el marco cuando la nota le queda de lado.
   const yaw=mix(max(.095+PI-base.rotation.y,a),c,mirar),pitch=mix(min(.81,b),d,mirar);
   skull.rotation.set(pitch-.065*voz,yaw,inclinacion,'YXZ');
   if(toque>0){
     const pata=legs.find(l=>l.front>0&&l.side===1);
     pata.pivot.rotation.x=-1.05*toque;
     pata.shin.rotation.x=-.52*toque+.52*sin(PI*toque)
   }
   miau.visible=voz>.02;
   miau.scale.y=voz;miau.position.y=-.088*(1-voz)
 }
 function planear(t,k,mirar){
   // Estira primero las patas delanteras y deja que las de atrás sigan el impulso.
   for(const {pivot,shin,front,side} of legs){
     const ola=sin(4.4*t+side*1.3+front);
     pivot.rotation.x=mix(pivot.rotation.x,-front*(1.34+.09*ola),k);
     pivot.rotation.z=side*k*(.19+.04*ola);
     shin.rotation.x=mix(shin.rotation.x,-front*.19+.08*ola,k)
   }
   skull.rotation.y=mirar;
   skull.rotation.x=-.14+.047*sin(2.6*t);
   tail.forEach((p,i)=>{
     p.rotation.x=mix(p.rotation.x,(i===0?-.24:.035)+.052*sin(4*t-i*.55),k);
     p.rotation.y=mix(p.rotation.y,.056*sin(3.2*t-i*.43),k)
   })
 }
 // Mira el coche, recoge la pata y estira el antebrazo antes de tocarlo.
 function atrapar(t,mirada,alzar,estirar,lado,bajar){
   skull.rotation.y=mirada;
   skull.rotation.x=.24+.57*bajar+.036*sin(t*4);
   skull.rotation.z=-.064*lado*alzar;
   rib.position.y-=.107*bajar;
   rib.rotation.x=.24*bajar;
   for(const {pivot,shin,front,side} of legs){
     const mano=front>0&&side===lado;
     pivot.position.y-=bajar*(front>0?.151:.061);
     pivot.rotation.x=-bajar*(front>0?.77:-.54);
     if(mano){
       pivot.rotation.x-=1.62*alzar+.37*estirar;
       shin.rotation.x=.79*alzar+.06*estirar;
       pivot.rotation.z=lado*(.39*alzar+.09*estirar)
     }else pivot.rotation.z=0
   }
   for(const [j,g]of tail.entries()){
     g.rotation.x=(j?-.043:.56)+.055*cos(6*t-j*.38);
     g.rotation.y=(j?.11:.75)+.107*sin(5*t-j*.34)
   }
 }
 return {legs,earParts,tail,eyes,parpados,miau,lengua,dePie,base,rib,skull,animate,descansar,chase,reactToName,escuchar,atender,vigilar,pedir,planear,atrapar}
}
const {recibidor,accesoEstudio:{jamba:marcoX,frente:frenteArmario}}=Noche;
const X=2.2,Z=Noche.fachada,obstacles=[],walls=[],sparks3=[],floating=[],balls=[],glows=[],occlusion=[];
const block=(x,z,a,b,h,bottom=0)=>obstacles.push({x,z,a:a*.5,b:b*.5,h,bottom});
function shadow(x,z,width,depth,alpha=.55){shadows.push([x,z,width,depth,alpha])}
function glow(x,y,z,r,color='#ffb747',strength=.72){glows.push({p:vec(x,y,z),r,color,strength})}
function floor(){
 // El taco oscuro ocupa tres treceavos. Los cuatro grupos de tres tablillas se encajan en molinete.
 let f=new Model(2),grain=[];
 const step=.220,unit=step/13;
 function tile(x,z,dx,dz,col,v,axis){
  let k=f.p.length/3;
  const phase=rnd()*103;
  for(let [a,b]of [[0,0],[dx,0],[dx,dz],[0,dz]]){
   const u=x+a,q=z+b;
   let ao=1;
   for(let [cx,cz,w,d,opacity]of shadows){
    const dist=((u-cx)/w)**2+((q-cz)/d)**2;
    if(dist<1.6)ao*=1-opacity*sat(1.45-dist)
   }
   const sun=warmth(u,.02,q)+.32*exp(-((u-1.42)**2*2+(q-1.9)**2*.67))+.15*exp(-((u-.34)**2*3+(q+2)**2));
   const sky=u>2.25?sat((q-Z+2.27)*.49)*sat(1-abs(u-4.64)*.52):sat((q-.11)*.4)*sat(1-abs(u+.16)*.79);
   const edge=q< -2.86?min(q+4.52,3.87-u,u-recibidor.oeste):u>2.25?min(5.62-u,u-2.2,Z-q):min(X-abs(u),Z-q);
   const p=(.77+v)*ao*(.71+.29*sat(edge*2.75));
   const rgb=hex(col);
   f.vert(u,0,q,[sat((rgb[0]*(.89+sun*.47)+.10*sky)*p),sat((rgb[1]*(.92+sun*.425)+.13*sky)*p),sat((rgb[2]*(1.11+sun*.28)+.20*sky+.021)*p)]);
   grain.push(axis?b:a,(axis?a:b)+phase,axis?dx:dz)
  }f.face(k,k+1,k+2,k+3)
 }
 // El parqué del salón sigue hasta el recibidor, con la misma fase.
 function baldosa(i,j){
  const x=i*step,z=j*step;
  tile(x+5*unit,z+5*unit,3*unit,3*unit,0x382025,rnd()*.075,0);
  for(let t=0;t<3;t++){
   const h=5*unit/3,k=h*t,r=8*unit;
   const piece=(a,b,vert)=>tile(x+a,z+b,vert?h:r,vert?r:h,0xc28b5e,rnd()*.19+(rnd()<.055?.105:0),vert);
   piece(5*unit,k,0);piece(0,8*unit+k,0);
   piece(k,0,1);piece(8*unit+k,5*unit,1)
  }
 }
 for(const tramo of [false,true]){
 for(let i=tramo?-16:-10;i<(tramo?18:10);i++)for(let j=tramo?-21:-13;j<(tramo?-13:14);j++){
  if(j>=-15&&(i< -10||i===10))continue;
  baldosa(i,j)
 }
 acabar(tramo?anexo.corredor:anexo.sueloSalon);
 f=new Model(2);grain=[]
 }
 // En el estudio cada módulo se entrelaza en bloques de cinco por tres.
 // El hueco central se completa con dos tablillas cortas.
 // Misma cuadrícula a ambos lados del umbral, sin solapes ni tapajuntas.
 const modulo=step,h=modulo/8;
 function tarima(x,z,finX,finZ){
   const pieza=(a,b,n,v)=>{
     const u=x+h*a,q=z+h*b;
     if(u<finX&&q<finZ)tile(u,q,min(finX-u,v?h:n*h),min(finZ-q,v?n*h:h),0xc28b5e,rnd()*.21,v)
   };
   for(let k=0;k<3;k++){
     pieza(0,k,5,0);pieza(5+k,0,5,1);
     pieza(3,5+k,5,0);pieza(k,3,5,1)
   }
   for(let k=0;k<2;k++)pieza(3+k,3,2,1)
 }
 for(let i=0;i*modulo<5.62-2.2;i++)for(let j=0;j*modulo<Z+2.86;j++)
   tarima(2.2+i*modulo,-2.86+j*modulo,5.62,Z);
 acabar(anexo.suelo);
 // Continuar el parqué hasta los márgenes de los giros en formato apaisado.
 const semilla=seed;
 // Parqué bajo la jamba que se aparta en el giro de entrada al estudio.
 f=new Model(2);grain=[];
 baldosa(10,-15);baldosa(10,-14);acabar(anexo.corredor);
 seed=semilla;
 f=new Model(2);grain=[];
 for(let i=-22;i<24;i++)for(let j=-27;j< -15;j++){
   if(j< -21||i< -16||i>=18)baldosa(i,j)
 }
 acabar(anexo.margen);
 f=new Model(2);grain=[];
 for(let i=-22;i< -10;i++)for(let j=-15;j< -8;j++)baldosa(i,j);
 acabar(anexo.trasEntrada);
 // Sólo se dibujan las franjas exteriores cuando el objetivo rebasa una pared.
 f=new Model(2);grain=[];
 function franja(x0,x1,z0,z1){
   for(let x=x0;x<x1-.001;x+=modulo)for(let z=z0;z<z1-.001;z+=modulo)tarima(x,z,x1,z1)
 }
 franja(1.16,2.2,-2.86,Z);franja(5.62,7.02,-2.86,Z);
 franja(1.16,7.02,Z,Z+1.4);franja(1.16,7.02,-5.66,-2.86);
 acabar(anexo.contorno);
 seed=semilla;
 function acabar(root){
 const planks=f.mesh(root);
 if(gpu&&(gpu.capabilities.isWebGL2||gpu.extensions.has("OES_standard_derivatives"))){
  planks.geometry.setAttribute('grain',new M.Float32BufferAttribute(grain,3));
  planks.material=mat.clone();
  planks.material.extensions={derivatives:true};
  planks.material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec3 grain; varying vec3 vBoard;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBoard=grain;');
   shader.fragmentShader='varying vec3 vBoard;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float shake=sin(49.*vBoard.x+vBoard.y*5.)+.52*sin(vBoard.x*128.+vBoard.y*33.);
    float k=vBoard.y*1530.+shake;
    float fade=1.-smoothstep(.0012,.006,fwidth(vBoard.y));
    diffuseColor.rgb*=1.+fade*(.031*sin(k)+.016*sin(1.83*k)+.042*sin(.51*k));
    `)
  }
 }
}
}
let anexo,salon,espejos;
const trayX=1.48,trayZ=-1.87,trayY=.96;
let trayVase,dishMesh,lowMesh,postMesh,fan,ceiling;

// El lomo mira al salón. Ambas mitades y las hojas comparten el eje de encuadernación.
let tome,spine,leaves=[];
function makeTome(y){
 const pivot=group(scene3,.09,y+.184,-3.003);
 tome={pivot,home:pivot.position.clone(),slot:Noche.abada,delay:1.55};
 libraryAir.push(tome);
 spine=group(pivot,0,0,.12);spine.rotation.y=PI/2;
 const paper=new Model(2);
 paper.wall(.004,0,0,.014,.366,.079,0xeee7d9,.006);
 paper.wall(-.003,.064,0,.001,.003,.055,0x493436);
 paper.wall(-.003,-.147,0,.001,.009,.009,0x422924);
 paper.mesh(spine);
 for(const side of [1,-1]){
   const leaf=group(spine);leaves.push(leaf);
   const p=new Model(2);
   p.wall(.126,0,side*.037,.25,.366,.005,0xf3ebdb,.002);
   p.wall(.125,0,side*.019,.24,.355,.031,0xe6c894,.003);
   for(let i=0;i<5;i++)p.wall(.245,0,side*(.006+i*.006),.001,.354,.001,0xb28964);
   p.wall(.126,0,side*.003,.244,.356,.002,0xffedc9);
   p.mesh(leaf);
 }
 for(let i=0;i<6;i++){
   const sheet=group(spine);leaves.push(sheet);
   const p=new Model(2);
   p.wall(.126,0,0,.243,.355,.0007,i%2?0xf9dfaf:0xfff1d2);
   for(let j=0;j<20;j++){
     p.wall(.122,.114-j*.012,0,.166-.013*(j%3),.002,.0016,0xb29a78)
   }
   p.mesh(sheet)
 }
 resetTome()
}
function resetTome(){
 for(let [i,l] of leaves.entries()){l.rotation.y=0;l.visible=i<2}
}
function openTome(t){
 const pull=ease(1.27,2.26,t),face=ease(1.95,3.09,t),open=ease(3.13,4.27,t);
 const b=tome.pivot;
 b.position.set(.09+.26*face+.12*open,2.403-.12*face,-3.003+.515*pull+.248*face);
 b.rotation.y=-PI*.5*face;
 leaves[0].rotation.y=-PI*open;
 for(let i=2;i<leaves.length;i++){
   const turn=ease(3.39+.114*(i-2),4.26+.114*(i-2),t);
   leaves[i].visible=turn>0&&turn<1;
   leaves[i].rotation.y=-PI*turn
 }
 if(t>=4.96)finishBook()
}
function tomeCamera(t){
 const follow=ease(.02,1.14,t),face=ease(1.56,3.38,t),open=ease(3.13,4.35,t);
 const reach=mix(W/H<.81?2.30:2.827,1.81,follow)-1.008*face;
 const x=mix(.538,.252,follow)+.098*face,y=mix(1.67,2.38,follow)-.097*face;
 const z=-2.987+.52*ease(1.27,2.26,t)+.227*face;
 cam.position.set(x,y,z+reach);
 cam.lookAt(x+.182*(1-follow),y,z);
 cam.fov=mix(W/H<.81?65:49,48,follow);
 const band=H<510?H*.37:H*.44;
 const width=min(W*.91,band*1.41,654);
 const desired=mix(min(W*.52,H*.34),width,open);
 const fit=desired*2*reach*Math.tan(cam.fov*PI/360)/(.51*H);
 cam.zoom=mix(1,max(.4,fit),face);
 const aimY=H<510?H*.39:Math.min(H*.438,(H-202+58)/2);
 return (2*aimY/H-1)*face
}
function bookInk(c,project){
 const b=tome.pivot,t=fastBook?6:elapsed;
 function plane(root,p0,p1,p2,draw){
  const pt=p=>project(root.localToWorld(vec(...p)));
  const [x,y,a]=pt(p0),[u,v,d]=pt(p1),[m,n,f]=pt(p2);
  if(!a||!d||!f||(u-x)*(n-y)-(v-y)*(m-x)<10)return;
  c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.transform((u-x)/240,(v-y)/240,(m-x)/350,(n-y)/350,x,y);
  c.textAlign='center';c.textBaseline='middle';
  const write=(s,y,size,font='Fra',color='#39222a')=>{
    c.fillStyle=color;c.font=size+'px '+font+',serif';c.fillText(s,120,y,216)
  };
  draw(write);c.restore()
 }
 if(t<2.58){
  plane(b,[-.04,.18,.124],[.04,.18,.124],[-.04,-.18,.124],write=>{
    write('DANTE',87,17);write('La divina',103,19);write('comedia',121,22);write('ABADA',298,15)
  })
 }
 if(t>2&&t<3.7){
   plane(leaves[0],[.006,.178,.04],[.246,.178,.04],[.006,-.178,.04],write=>{
    write('DANTE ALIGHIERI',59,17);write('La divina',129,34);write('comedia',164,36);
    write('✦',216,21);write('ABADA',308,14)
   })
 }
 if(t>=4.74){
  const loc=x=>[x,.176,.0001];
  for(let i=0;i<2;i++){
   const x=i?.006:-.246;
   plane(spine,loc(x),loc(x+.24),[x,-.176,.0001],write=>{
     c.globalAlpha=ease(4.74,5.08,t);
     let shade=c.createLinearGradient(0,0,240,0);
     shade.addColorStop(i?0:1,'#75361e52');shade.addColorStop(i?.19:.81,'#75361e00');
     c.fillStyle=shade;c.fillRect(0,0,240,350);
     c.strokeStyle='#b78450';c.lineWidth=1.4;c.strokeRect(15,16,210,318);
     const ink='#853e2d';
     if(i===0){
       write('DANTE',68,22,'Fra',ink);write('La divina',152,35);write('comedia',193,36);
       write('✧',255,44,'Fra',ink);write('ABADA',302,16)
     }else{
       if(g.coordenadas){
         write('Latitud',95,25,'Fra',ink);write(Atlas.destino[0],143,34);
         write('✦',188,20,'Fra',ink);
         write('Longitud',232,25,'Fra',ink);write(Atlas.destino[1],280,34)
       }else{
         write('Paraíso',93,35);write('Canto XV',159,37,'Fra',ink);
         write('✦',204,22,'Fra',ink);write('Versos',247,26);write('97 – 99',289,38)
       }
     }
   })
  }
 }
}

const pintura=0xebe4da;
function plain(m,x,y,z,w,h,d){
 const n=Math.ceil(Math.max(w,d)/.39);
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){
  const l=(i+.5)/n-.5;
  m.wall(x+(w>d?w*l:0),y+h*((j+.5)/4-.5),z+(w<d?d*l:0),w>d?w/n:w,h/4,w<d?d/n:d,pintura)
 }
}
// Los dos tramos se dibujan por separado para poder descartar una sala,
// pero tienen el mismo plano interior, espesor, altura y rodapié.
function muroFachada(m,inicio,fin){
 const centro=(inicio+fin)/2,ancho=fin-inicio;
 plain(m,centro,1.56,Z+.04,ancho,3.12,.08);
 m.wall(centro,.056,Z-.018,ancho,.112,.035,0xc28b55)
}
let juzgon,estanteria;
const gruposBaldas=[];

// La pared del sofá se ve de frente mirando hacia -X. Todas las piezas
// cuelgan de ella y se ocultan juntas cuando la cámara cruza el muro.
function decorarSofa(pared){
 const m=new Model(),marfil=0xfffaeb,negro=0x1e1c29;
 const palo=(a,b,r,col)=>m.rod(a,b,r,r,col,8);
 function lamina(d,y,z,w,h,dibujo,res){
   Laminas.colocar(M,gpu,pared,d-X,y,z,w,h,PI/2,dibujo,res)
 }
 // Sombra suave de apoyo sobre el yeso, calculada al construir la casa.
 // La sombra de los cuadros acaba en la balda, sin solapar la de esta.
 function sombra(z,w,base,tope,borde,abajo=borde,arriba=borde){
   const h=w/2,zz=[z-h-borde,z-h,z+h,z+h+borde];
   const yy=[base-abajo,base,tope,tope+arriba];
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const interior=i>0&&i<3&&j>0&&j<3;
     const k=m.vert(.001-X,yy[j],zz[i],interior?0xbfb1ad:pintura,1,0,0);
     if(i&&j)m.face(k-5,k-4,k,k-1)
   }
 }
 // Rollo de tela sujeto por un cordón y dos varillas de madera.
 const zRollo=2.208;
 sombra(zRollo-.009,.426,1.474,2.416,.036);
 m.wall(.012-X,1.96,zRollo,.012,.95,.43,0xc0a37c);
 lamina(.019,1.96,zRollo,.43,.95,Laminas.caballo,256);
 for(const y of [1.483,2.437])palo([.019-X,y,zRollo-.229],[.019-X,y,zRollo+.229],.009,0x793f2a);
 for(const lado of [-1,1])palo([.015-X,2.44,zRollo+.084*lado],[.017-X,2.48,zRollo],.003,0xe4b464);
 m.ball(.017-X,2.48,zRollo,.009,.009,.009,0xb58443,8,4);
 // Dos repisas con un pequeño labio delantero.
 const alta=2.05,baja=1.711;
 for(const [y,z] of [[alta,1.445],[baja,.36]]){
   sombra(z-.02,.782,y-.061,y-.031,.055,.055,.012);
   m.wall(.089-X,y-.019,z,.178,.038,.798,marfil,.004);
   m.wall(.174-X,y,z,.01,.025,.798,marfil,.003)
 }
 // Lienzo rojo, libro verde un poco por detrás y taza de esmalte.
 sombra(1.475,.436,alta+.007,alta+.383,.036,.023);
 m.wall(.052-X,alta+.205,1.494,.043,.41,.445,0xa72336);
 lamina(.075,alta+.205,1.494,.445,.41,Laminas.nina,320);
 m.wall(.023-X,alta+.118,1.18,.032,.236,.227,0x4c5136);
 lamina(.041,alta+.118,1.18,.227,.236,Laminas.lector,160);
 const xTaza=.106-X,zTaza=1.776;
 m.cyl(xTaza,alta+.052,zTaza,.049,.104,0xe4c883,16,.054);
 m.cyl(xTaza,alta+.105,zTaza,.056,.006,0x4c382e,16);
 m.cyl(xTaza,alta+.109,zTaza,.05,.003,0x886a4e,16);
 m.ball(xTaza+.05,alta+.052,zTaza,.007,.033,.033,0x526653);
 m.ball(xTaza+.056,alta+.052,zTaza,.006,.02,.02,0xffdc92);
 const asa=t=>[xTaza,alta+.056+.034*cos(t*PI/8),zTaza-.046-.037*sin(t*PI/8)];
 for(let i=0;i<8;i++)palo(asa(i),asa(i+1),.006,0xf1d492);
 // Marco negro con paspartú y una paloma de perfil en el extremo libre.
 const zCine=.431;
 sombra(zCine-.018,.436,baja+.009,baja+.527,.05,.024);
 m.wall(.032-X,baja+.277,zCine,.055,.554,.44,negro,.006);
 lamina(.061,baja+.277,zCine,.391,.507,Laminas.metropolis,320);
 for(const lado of [-1,1]){
   m.wall(.063-X,baja+.277+lado*.264,zCine,.015,.026,.44,negro,.003);
   m.wall(.063-X,baja+.277,zCine+lado*.207,.015,.508,.026,negro,.003)
 }
 const x=.099-X,z=.106;
 for(const lado of [-1,1]){
   const pie=x+lado*.026;
   palo([pie,baja+.007,z],[pie,baja+.055,z+.014],.004,0xb85642);
   palo([pie,baja+.006,z-.014],[pie,baja+.006,z+.025],.004,0xb85642)
 }
 m.rod([x,baja+.071,z-.055],[x,baja+.113,z-.146],.036,.016,0x303144,7);
 m.ball(x,baja+.082,z,.049,.049,.098,0x9194a2,14,9,.016);
 m.ball(x,baja+.103,z+.064,.035,.054,.039,0x375661,12,8,-.012);
 m.ball(x,baja+.141,z+.082,.031,.031,.034,0x464e65);
 m.rod([x,baja+.14,z+.107],[x,baja+.13,z+.143],.012,.002,negro,7);
 for(const lado of [-1,1]){
   m.ball(x+lado*.029,baja+.147,z+.091,.005,.006,.006,0xffaf54,8,5);
   m.ball(x+lado*.033,baja+.147,z+.091,.003,.004,.004,negro,8,5);
   m.ball(x+lado*.037,baja+.092,z-.03,.016,.034,.077,
     (u,v,w)=>w<-.63||abs(w+.27+v*.25)<.127?0x2d2b3a:0x989eb1,20,10,.019)
 }
 m.mesh(pared)
}

function architecture(tapiceria){
 const wood=0x87513d,oak=0xc28b55,brass=0xc89551,ivory=0xfff8e6,black=0x211c28,rust=0xb34b31;
 let body=new Model(),bright=new Model(2);const back=-Z;
 const wall=(...a)=>body.wall(...a);
 const rod=(a,b,r,c,n=8)=>body.rod(a,b,r,r,c,n);
 const ball=(x,y,z,r,c)=>body.ball(x,y,z,r,r,r,c,10,7);
 function arch(parent,axis,side){
  const o=parent.mesh();walls.push([o,axis,side,Math.sign(side)]);return o
 }
 // El hueco y el fondo del recibidor son dos planos distintos.
 plain(body,-2.059,1.56,back,.29,3.12,.08);
 plain(body,-.14,1.56,back,.327,3.12,.08);
 const dintel=new Model();
 plain(dintel,-1.099,2.823,back,1.652,.595,.08);
 plain(body,1.125,2.96,back,2.25,.34,.086);
 for(const x of [-1.903,-.304]){
  wall(x,1.283,-2.837,.067,2.566,.074,oak,.004);
  wall(x,1.267,-2.976,.037,2.534,.219,wood)
 }
 dintel.wall(-1.102,2.553,-2.836,1.668,.072,.077,oak);
 dintel.wall(-1.102,2.54,-2.983,1.64,.045,.243,oak);
 wall(-.14,.058,-2.822,.331,.115,.044,oak);
 wall(-.151,2.395,-2.816,.113,.316,.018,0xf6d580);
 for(let j=0;j<7;j++){
   wall(-.151,2.505-.036*j,-2.803,.048,.009,.005,0x503221,0,0,0,j%2?.2:-.26);
   wall(-.156+j%2*.01,2.5-.036*j,-2.803,.008,.023,.004,0x503221)
 }
 body.cyl(-.15,2.085,-2.813,.005,.35,0xc42219,6);
 for(let y of [2.157,2.099])ball(-.15,y,-2.808,.025,0xd12219);
 body.cyl(-.15,1.994,-2.804,.023,.188,0xc71b0b,9,.012);
 for(let y of [1.315,1.746]){
  wall(-.145,y,-2.823,.118,.128,.027,ivory,.009);
  wall(-.145,y,-2.805,.078,.082,.014,0xd9d3c7)
 }
 // Cinco niveles con iluminación indirecta, agrupaciones y objetos de la foto.
 const pearl=0xf5dfb1,pal=[0x903939,0x384986,0x247676,0x948153,0xdb9252,0x702d3e,0xdcd2bf,0x263552,0xb57c40,0x5d8285];
 const levels=[.128,.639,1.152,1.688,2.219,2.774];
 const box=(x,y,w,h,c,z=-3.021,d=.263)=>wall(x,y,z,w,h,d,c);
 box(1.108,1.428,2.21,2.86,0xd2c7af,-3.24,.052);
 for(let x of [.013,2.21])box(x,1.386,.067,2.772,pintura,-3.045,.438);
 box(.013,1.424,.082,2.83,oak,-2.81,.049);
 box(1.11,.062,2.19,.124,oak,-3.026,.437);
 for(let y of levels){
  box(1.121,y-.022,2.153,.047,ivory,-3.016,.402);
  box(1.121,y-.049,2.153,.009,0xc6b7a3,-3.031,.422)
 }
 box(1.087,2.811,2.243,.084,oak,-3.019,.442);
 // La tira y su luz indirecta son geometría para que el tabique las oculte.
 bright.wall(1.098,1.626,-2.852,2.106,.02,.036,0xfff7cc);
 for(let i=0;i<8;i++){
   let f=bright.p.length/3;
   for(const [x,k]of [[.045,0],[2.198,0],[2.198,1],[.045,1]]){
    const t=(i+k)/8;bright.vert(x,1.15+t*.483,-3.187,[.62+.38*t,.47+.51*t,.33+.42*t*t])
   }
   bright.face(f,f+1,f+2,f+3);
 }
 // En el ensayo se puede comparar la misma visita con la estantería anterior.
 const animar=motion&&!castRoom&&typeof crearEstanteria==='function'&&
   new URLSearchParams(location.search).get('estanteria')!=='quieta';
 // Modelar los ejemplares móviles una sola vez. Las letras y los adornos
 // conservan la iluminación de la balda y giran con la cubierta.
 function volume(x,y,z,slot,delay,draw){
  if(slot===null){draw();return}
  const wallBody=body,wallBright=bright;
  body=new Model();bright=new Model(2);
  draw();
  if(!body.p.length&&!bright.p.length){body=wallBody;bright=wallBright;return}
  const pivot=group(scene3,x,y,z);
  for(const part of [body,bright])if(part.p.length){
    const mesh=part.mesh(pivot);
    mesh.geometry.translate(-x,-y,-z)
  }
  body=wallBody;bright=wallBright;
  const lista=typeof slot==='number'?libraryAir:gruposBaldas;
  lista.push({pivot,home:vec(x,y,z),slot,delay})
 }
 // Una malla por fila o pila para los que se quedan en la estantería.
 // Los que salen por su cuenta conservan su propio eje dentro del lote.
 function conjunto(x,y,w,h,dibujar){
  if(!animar)return dibujar();
  volume(x+w/2,y+h/2,-3,'grupo',0,dibujar)
 }
 function stack(x,y,w,h,n,inks){
  conjunto(x,y,w,h,()=>apilar(x,y,w,h,n,inks))
 }
 function apilar(x,y,w,h,n,inks){
  for(let j=0;j<n;j++){
   const u=x+w/2+rnd()*.017-.009,t=y+h*(j+.5)/n,z=-3.01+rnd()*.021,ink=inks[j%inks.length];
   const k=n-1-j,span=w-.015*rnd(),th=h/n-.002;
   const slot=x===.066&&k<3?8-k:x===.383&&k<2?10-k:null;
   volume(u,t,z,slot,(x===.066?.48:1.04)+k*.245,()=>{
    box(u,t,span,th,ink,z,.262);
    box(u-.025,t,w*.52,.005,j%3===0?0xf9cb74:0xe9ded2,z+.133,.005);
    box(u+w*.4,t,.011,h/n*.57,ink===ivory?black:pearl,z+.133,.005);
    if(slot!==null){
     box(u,t,span+.002,th-.009,0xf5dfb9,z-.004,.257);
     box(u,t+th/2+.001,span*.55,.002,pearl,z,.012)
    }
   })
  }
 }
 function row(x,y,w,h,n,inks,variation=.044){
  conjunto(x,y,w,h,()=>alinear(x,y,w,h,n,inks,variation))
 }
 function alinear(x,y,w,h,n,inks,variation){
  for(let i=0;i<n;i++){
   const u=x+w*(i+.5)/n,v=h-rnd()*variation,c=inks[i%inks.length],z=-2.987-.032*rnd();
   const slot=x===.474&&i<3?(i===2?13:5-i):x===.132&&i>=3?15-i:x===1.484&&i<2?2-i:
     animar&&x===.396&&i===1?'curioso':null;
   const delay=x===.474?.58+.201*i:x===.132?1.32+.17*(i-3):1.23+.238*i;
   volume(u,y+v/2,z,slot,delay,()=>{
    const width=w/n-.0034;
    box(u,y+v/2,width,v,c,z,.242);
    const trim=c===pearl||c===ivory?black:0xf7cd80;
    box(u,y+.041,w/n*.72,.009,trim,z+.124,.005);
    box(u,y+v*.697,.004,v*.38,trim,z+.124,.005);
    if(slot!==null){
     box(u,y+v/2,width-.008,v+.002,0xf8e3bf,z-.005,.234);
     for(const side of [-1,1]){
      const a=u+side*(width*.5+.001);
      box(a,y+v*.71,.002,.013,trim,z,.138);
      box(a,y+v*.62,.002,.005,trim,z,.086);
      body.ball(a,y+v*.32,z,.002,.017,.017,trim,8,4)
     }
    }
   })
  }
 }
 function frame(x,y,w,h,c,z=-3.103){
  box(x,y+h/2,w,h,0xa0773c,z,.039);
  box(x,y+h/2,w-.019,h-.019,c,z+.021,.009)
 }
 function bust(x,y,k){
  body.cyl(x,y+.048*k,-2.991,.075*k,.096*k,0x678e84,15,.054*k);
  body.ball(x,y+.223*k,-2.991,.103*k,.162*k,.106*k,0x668986);
  body.ball(x,y+.163*k,-2.937,.066*k,.091*k,.065*k,0x80a69e);
  for(let s of [-1,1])body.ball(x+s*.033*k,y+.22*k,-2.873,.024*k,.012*k,.011,0x384f52,7,5);
  body.ball(x,y+.171*k,-2.868,.014,.028,.02,0x93afa1);
  body.ball(x-.047*k,y+.299*k,-2.907,.023*k,.021*k,.013,0xc0e2d7,7,5)
 }
 function figurine(x,y,dir){
  body.ball(x,y+.075,-2.961,.052,.082,.043,black);
  body.ball(x+.009*dir,y+.071,-2.931,.034,.064,.021,ivory);
  ball(x+.015*dir,y+.175,-2.952,.045,black);
  for(let s of [-1,1]){
   body.cyl(x+.015*dir+.025*s,y+.211,-2.954,.019,.046,black,5,.002);
   ball(x+.015*dir+.015*s,y+.178,-2.911,.007,0xf5bd4a)
  }
  rod([x-.028*dir,y+.029,-2.957],[x-.087*dir,y+.136,-2.956],.008,black,6)
 }
 const glyphs={U:'0004143420',L:'000434',I:'1014',S:'300002323404',E:'30000434 0232',M:'0400123034',T:'0030 1014',R:'0400303202 1234',O:'0030340400',P:'0400303202'};
 function title(word,x,y,width,h,color,z){
  const dx=width/(word.length*4);
  for(const [i,l]of [...word].entries())for(const seg of glyphs[l].split(' ')){
   const pos=j=>[x+dx*(i*4+Number(seg[j])),y-h*Number(seg[j+1])*.25,z];
   for(let j=2;j<seg.length;j+=2)bright.rod(pos(j-2),pos(j),.002,.002,color,4)
  }
 }
 let y=levels[4];
 makeTome(y);
 row(.132,y,.242,.382,5,[black,ivory,0xc2a27d,0x772533,0x253556]);
 stack(.383,y,.305,.459,7,[0x18303a,black,rust,ivory,0x622b38,0xc0b291,ivory]);bust(.79,y,1.09);
 frame(1.087,y,.533,.449,0xcfb992);frame(1.007,y,.236,.153,ivory,-2.961);
 body.ball(1.001,y+.076,-2.927,.075,.025,.014,0x757880);box(1.078,y+.076,.035,.034,0x697683,-2.925,.014);
 figurine(1.191,y,-1);figurine(1.39,y,1);
 row(1.5,y,.164,.338,4,[black,0x363e2e]);stack(1.668,y,.322,.389,7,[pearl,black,rust,black,0x152624,0x273431,rust]);
 row(2.003,y,.144,.364,2,[0xd3a040,0xc89547]);
 y=levels[3];stack(.066,y,.226,.414,10,[0x84212d,0x72243f,0x682434]);bust(.399,y,1.04);
 frame(.757,y,.295,.391,0x221f23);
 title('METROPOLIS',.628,y+.339,.258,.04,0xffecc8,-3.055);
 body.ball(.754,y+.155,-3.039,.081,.099,.018,0xc7904e);
 for(let s of [-1,1])body.ball(.754+s*.033,y+.155,-3.014,.026,.008,.009,black,6,4);
 body.ball(.825,y+.058,-2.9,.05,.058,.035,0xf3ddaf);
 for(let s of [-1,1])ball(.825+s*.019,y+.065,-2.866,.008,black);
 stack(.914,y,.249,.246,5,[0x9e4347,0xb7863d,pearl]);frame(1.042,y+.246,.167,.195,0xcf9530);
 row(1.188,y,.319,.289,11,[pearl,0xefe7c3],.019);stack(1.204,y+.289,.283,.135,6,[0xb19d73,0x9e7534,pearl]);
 frame(1.645,y,.193,.244,ivory,-3.018);box(1.645,y+.118,.12,.166,0x7d746a,-2.984,.016);
 row(1.821,y,.324,.298,7,[0x3c3934,pearl,0xc78f36,0x3d342d,black]);
 y=levels[2];
 row(.056,y,.176,.282,6,[0x26415d,0x75333d,0x34565c,0xba7a38,0x20486a,0x51384b],.003);
 ball(.15,y+.357,-3,.075,0xe29b40);
 stack(.246,y,.218,.323,10,[0xddd4bc,ivory,0xbfc6bf]);row(.474,y,.318,.293,9,[rust,0x372d29,0x693851,0x3a6074,ivory]);
 volume(.932,y+.205,-2.994,0,.24,()=>{
 box(.932,y+.205,.259,.407,ivory,-2.994,.092);
 box(.933,y+.13,.066,.187,black,-2.939,.012);
 body.ball(.931,y+.31,-2.928,.041,.05,.012,black);box(.931,y+.337,.116,.016,black,-2.917,.012);
 for(let s of [-1,1])box(.934+s*.022,y+.04,.012,.08,black,-2.926,.016);
 bright.wall(.94,y+.241,-2.907,.237,.065,.003,0xe8d8ba);
 title('ULISES',.843,y+.262,.207,.04,0x32232b,-2.899);
   box(.932,y+.205,.254,.398,0xdec89f,-2.994,.076);
   box(1.062,y+.205,.003,.388,0xf6e2b9,-2.994,.069)
 });
 box(1.159,y+.064,.148,.072,ivory,-2.986,.101);
 for(let x of [1.109,1.207])box(x,y+.023,.016,.047,ivory,-2.982,.021);
 ball(1.138,y+.141,-2.976,.038,0x486039);ball(1.207,y+.117,-2.98,.031,0x72933b);
 frame(1.319,y,.144,.189,0x90b4a1);box(1.411,y+.181,.108,.361,0xc49666);
 row(1.484,y,.228,.273,4,[rust,ivory,0x5c667a,0x294582]);
 row(1.72,y,.384,.243,13,[0x385d87,0x18424e,0x277875,0x853040,0xd24032,0xd69840],.018);
 stack(1.735,y+.246,.283,.069,3,[ivory,pearl]);
 y=levels[1];stack(.069,y,.314,.427,11,pal);row(.396,y,.288,.384,6,[black,0x9f4b39,ivory,0xc49584]);
 stack(.703,y,.217,.39,7,[black,rust,0x68534f,ivory,ivory,ivory,ivory]);
 frame(1.271,y,.554,.408,0x79322c);frame(1.201,y,.498,.286,0x31425e,-2.974);
 stack(1.608,y,.531,.409,8,pal);
 y=levels[0]; box(.223,y+.206,.309,.405,0x283c62);stack(.402,y,.342,.374,8,pal);
 stack(.772,y,.224,.375,9,[black,ivory,0xc7bfa9]);body.ball(1.256,y+.154,-3,.238,.142,.144,0x696363);
 row(1.583,y,.541,.366,11,[0xc6946b,0x8e5525,0xa87549]);
 if(animar)estanteria=crearEstanteria({M,Model,group,vec,ease,damp,sat},libraryAir,gruposBaldas,levels,
    scenePreview&&rehearsal==='libros');
 arch(dintel,'z',-Z).userData.dintel=true;
 arch(body,'z',-Z);arch(bright,'z',-Z);shadow(1.1,-2.85,1.37,.42);
 // Laterales y ventanal con estor.
 for(let s of [-1,1]){
  const m=new Model(),x=s*X;
  plain(m,x+s*.04,1.56,0,.08,3.12,2*Z);
  m.wall(x-s*.015,.056,0,.039,.112,2*Z,oak);
  if(s>0){
   // Marcos finos de latón. Los tres cristales van en un mismo plano.
   for(const z of [-2.43,-2.005,-1.58]){
    m.wall(2.177,1.602,z,.026,.978,.352,brass);
    m.rod([2.164,2.091,z],[2.19,2.091,z],.176,.176,brass,56);
    m.wall(2.17,1.602,z,.011,.957,.329,0x84919b);
    m.rod([2.163,2.09,z],[2.17,2.09,z],.164,.164,0x84919b,56)
   }
   for(let [z,w,h,y]of [[.664,.643,.97,2.061],[.027,.307,.456,1.817]]){
    m.wall(2.167,y,z,.054,h,w,black);
    m.wall(2.132,y,z,.021,h-.05,w-.047,ivory)
   }
   if(typeof Aparicion!=='undefined'){
     // Las mismas ilustraciones viven en los marcos y en la visión.
     for(const [imagen,z,y,w,h,cara] of Aparicion.marcos(motion&&!castRoom)){
       if(cara){
         const marco=group(scene3,2.118,y,z);
         marco.rotation.y=-PI/2;walls.push([marco,'x',X,1]);
         juzgon=crearJuzgon({M,Model,group,vec,ease,damp,mix,sat,gpu},marco,cara)
       }
       if(gpu){
         const tex=new M.CanvasTexture(imagen);
         const o=new M.Mesh(new M.PlaneGeometry(w,h),new M.MeshBasicMaterial({map:tex}));
         o.rotation.y=-PI/2;o.position.set(2.118,y,z);
         scene3.add(o);walls.push([o,'x',X,1])
       }else{
         const nx=Math.ceil(w*90),ny=Math.ceil(h*90);
         const mini=document.createElement('canvas');mini.width=nx+1;mini.height=ny+1;
         const c=mini.getContext('2d');c.drawImage(imagen,0,0,nx+1,ny+1);
         const pix=c.getImageData(0,0,nx+1,ny+1).data;
         for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
           const p=4*(j*(nx+1)+i);
           const k=m.vert(2.118,y+h*(.5-j/ny),z+w*(i/nx-.5),0);
           for(let d=0;d<3;d++)m.c[3*k+d]=pix[p+d]/255;
           if(i&&j)m.face(k-nx-2,k-nx-1,k,k-1)
         }
       }
     }
   }
  }
  const lado=arch(m,'x',x);
  if(s>0)espejos.arcos(lado);else decorarSofa(lado)
 }
 const shade=new Model();
 muroFachada(shade,-X,X);
 // El estor termina antes del split, sobre la parte acristalada del balcón.
 const blind=new Model(2);
 for(let i=0;i<48;i++){
  const x=-.81+i*.036;
  for(let k=0;k<12;k++){
   let f=blind.p.length/3;
   for(const [a,b]of [[0,0],[1,0],[1,1],[0,1]]){
    const t=(k+b)/12,q=i+a,L=.018*cos(q*2.9)+.013*sin(q)-.032*(q%15===0)+.057*sin(PI*t);
    const luz=ease(.03,.25,t)*ease(.84,.72,t)*ease(2,7,q)*ease(46,41,q);
    blind.vert(x+a*.036,.079+t*2.88,2.806+.004*cos(q*2.9),[.825+L+.068*t-.12*luz,.768+L+.06*t-.042*luz,.667+L+.052*t+.116*luz])
   }
   blind.face(f,f+1,f+2,f+3)
  }
 }
 shade.wall(.054,2.979,2.78,1.797,.064,.092,0xcac1b2,.012);
 shade.wall(.054,.078,2.776,1.735,.025,.048,0xcac1ba);
 for(let x of [-.875,-.835])shade.wall(x,2.394,2.763,.005,1.148,.005,0xa2947a);
 shade.ball(-.855,1.822,2.763,.022,.028,.009,ivory,8,6);
 const split=-1.52;
 shade.wall(-2.163,1.55,2.85,.039,3.10,.046,wood);
 shade.wall(split,2.64,2.70,1.218,.378,.325,0xf2e9db,.041);
 shade.wall(split,2.595,2.533,1.192,.008,.01,0xbfb1a1);
 for(let j=0;j<3;j++)shade.wall(split,2.65+j*.012,2.534,1.074,.005,.01,0x9e9285);
 shade.wall(split,2.496,2.532,1.092,.039,.011,0x65594f);
 shade.wall(split,2.512,2.521,1.076,.027,.02,0xe1d6c6,.004,0,.24);
 for(let j=0;j<4;j++)shade.wall(split+j*.029,2.564,2.533,.016,.009,.012,j===1?0x77c8a9:0x887968);
 for(let j=0;j<13;j++)shade.wall(.996+j*.069,.567,2.743,.059,.795,.142,ivory,.012);
 for(let y of [.209,.91])shade.wall(1.41,y,2.719,.917,.033,.146,ivory);
 arch(shade,'z',Z);arch(blind,'z',Z);
 const B=new Model(),L=new Model(2);
 B.cyl(1.53,.036,2.42,.212,.049,black);
 B.cyl(1.53,.951,2.42,.016,1.881,brass);
 for(let i=0;i<3;i++){
  let h=1.102+i*.312,x=i===1?1.751:1.329;
  B.rod([1.53,h,2.42],[x,h,2.418],.029,.042,brass,12);
  L.ball(x,h,2.41,.117,.117,.117,0xffefd0);
  glow(x,h,2.4,.522,'#ffb83b',.65)
 }
 B.mesh();L.mesh();block(1.53,2.42,.095,.095,1.904);
 const roof=new Model();
 for(let i=0;i<8;i++)for(let j=0;j<12;j++){
  roof.wall(-1.986+i*.567,3.126,-3.784+j*.586,.568,.035,.587,0xeee7d7)
 }
 ceiling=roof.mesh();
 const fanBody=new Model();
 fanBody.cyl(0,.11,0,.165,.197,black);fanBody.cyl(0,.092,0,.169,.02,oak);fanBody.cyl(0,.01,0,.134,.016,ivory);
 fanBody.cyl(0,.296,0,.023,.264,black);
 for(let i=0;i<3;i++)fanBody.wall(.467*sin(i*TAU/3),.121,.467*cos(i*TAU/3),.142,.018,.71,black,.009,i*TAU/3);
 fan=fanBody.mesh(scene3,-.094,2.716,.592);
 // Silla de director. El respaldo va paralelo a la pared de los cuadros.
 const seat=new Model(),ax=1.84,az=1.959,alturaAsiento=.547,grosor=.042;
 seat.wall(ax,alturaAsiento-grosor/2,az,.521,grosor,.569,0xb13436);
 seat.wall(ax+.26,.826,az,.037,.299,.589,0xc03432);
 seat.wall(ax+.239,.958,az,.009,.014,.565,0x952027);
 for(let s of [-1,1]){
  const z=az+s*.297;
  seat.wall(ax,.739,z,.572,.034,.036,wood,.007);
  seat.wall(ax+.252,.713,z,.043,.644,.03,wood);
  for(let u of [-1,1])seat.rod([ax+.256*u,.024,z],[ax-.227*u,.734,z],.019,.024,wood,6);
  seat.ball(ax,.401,z+s*.023,.018,.018,.012,brass,8,6)
 }
 occlusion.push([seat.mesh(),ax,az,.282,.312,1.01,alturaAsiento]);
 block(ax,az,.492,.564,alturaAsiento);shadow(ax,az,.35,.416,.45);
 // Sofá claro, cojín geométrico y manta de punto.
 const sofa=new Model(),linen=0xe7d8bd;
 sofa.wall(-1.643,.219,.808,1.111,.373,3.065,linen,.066);
 sofa.wall(-1.992,.604,.808,.399,1.057,3.038,linen,.101,0,0,0,tapiceria.respaldoSalon);
 sofa.wall(-1.507,.441,.808,.87,.222,2.701,0xead8bf,.109,0,0,0,tapiceria.baseSalon);
 for(let z of [-.599,2.215])sofa.wall(-1.655,.518,z,1.148,.594,.295,linen,.094);
 for(let i=0;i<115;i++){
  let z=-.502+i*.023;
  sofa.wall(-1.082,.302,z,.008,.29,.007,0xd5c0a4);
  sofa.wall(-1.794,.853,z,.006,.42,.004,0xf6e8d0)
 }
 sofa.wall(-1.68,.843,1.756,.263,.668,.637,0xca492a,.103,.08,-.105,-.269);
 sofa.wall(-1.731,.744,.84,.184,.441,.661,0x74a7a5,.086,.14,.12,-.225);
 sofa.wall(-1.394,.608,.21,.56,.132,.451,ivory,.064,.18);
 for(let k=0;k<9;k++)sofa.wall(-1.157,.566,.003+k*.044,.102,.008,.015,ivory,0,0,0,-.893);
 // Nunca retirar la superficie que sostiene a Platón al tapar el respaldo la cámara.
 const tapizado=sofa.mesh();tapizado.name='sofa';
 tapiceria.salon(tapizado);
 occlusion.push([tapizado,-1.649,.806,.551,1.55,1.13,.551]);
 block(-1.649,.806,1.102,3.064,.551);block(-1.997,.805,.403,3.037,1.132);
 for(let z of [-.599,2.215])block(-1.655,z,1.148,.286,.811);
 shadow(-1.624,.818,.778,1.846,.65);
 // La mesa baja de mármol con travesaños finos y mando.
 const low=new Model(),lx=-.522,lz=.71;
 low.wall(lx,.501,lz,.784,.057,1.572,0xcc9b65,.009);
 low.wall(lx,.536,lz,.747,.018,1.534,0xfdf6e8,.006);
 for(let x of [-.896,-.147])for(let z of [-.057,1.477]){
  low.wall(x,.239,z,.031,.478,.031,0xc39561);
  block(x,z,.025,.024,.493);shadow(x,z,.073,.082,.39)
 }
 for(let z of [-.058,1.475])low.wall(lx,.053,z,.768,.024,.019,brass);
 for(let [x,z]of [[-.215,-.04],[-.83,1.467]])for(let k=0;k<16;k++){
  const u=t=>[x-.059*sin(t*.4)+.011*cos(t*4.76),.5454,z+(x<-.7?-1:1)*.025*t];
  low.rod(u(k),u(k+1),.0025,.0018,0xb6b5b3,4)
 }
 low.wall(-.722,.559,1.277,.074,.022,.224,black,.01,-.16);
 for(let j=0;j<6;j++)for(let i=0;i<3;i++)low.wall(-.746+.019*i+.004*j,.572,1.345-.026*j,.011,.004,.014,i===0&&j===0?0xd92c14:0x85848a);
 block(lx,lz,.784,1.57,.548,.469);shadow(lx,lz,.528,.976,.33);
 lowMesh=low.mesh();occlusion.push([lowMesh,lx,lz,.392,.786,.548]);
 // Rascador al lado del brazo del sofá, junto al hueco.
 const scratch=new Model(),sx=-1.945,sz=-1.369;
 scratch.wall(sx,.033,sz,.497,.063,.569,0xaf9270,.011);
 scratch.cyl(sx,1.105,sz,.062,2.187,0xd7b88c);
 for(let i=.1;i<1.18;i+=.04)scratch.cyl(sx,i,sz,.063,.009,0xe7ce9e,9);
 block(sx,sz,.122,.122,2.19);
 for(let y of [.816,1.264,1.638,2.174]){
  scratch.wall(sx,y,sz,.505,.039,.517,0xcdab84,.014);block(sx,sz,.505,.505,y+.02,y-.02)
 }
 scratch.cyl(sx,1.449,sz,.235,.346,0xddd0b4,20,.212);
 scratch.ball(sx+.205,1.452,sz+.038,.044,.112,.119,0x30222b);
 scratch.rod([sx+.198,.823,sz+.162],[sx+.191,.52,sz+.142],.009,.008,0xe9cf9f);
 scratch.ball(sx+.191,.492,sz+.142,.052,.054,.052,0xc04b31);
 shadow(sx,sz,.463,.488);
 postMesh=scratch.mesh();occlusion.push([postMesh,sx,sz,.264,.259,2.193,.836]);
 // Comedor. Dos sillas color teja y una mostaza.
 const dining=new Model(),cx=trayX,cz=trayZ,walnut=0x73402b;
 for(const [r,h,y,k] of [[.643,.069,.869,.636],[.595,.047,.813,.573],[.199,.142,.716,.295],[.107,.354,.476,.084],[.143,.165,.183,.092]])
  dining.cyl(cx,y,cz,r,h,walnut,44,k);
 dining.ball(cx,.556,cz,.146,.165,.146,walnut);
 for(let i=0;i<4;i++){
  const a=PI*.5*i+.42,point=(r,h)=>[cx+r*cos(a),h,cz+r*sin(a)];
  dining.rod(point(.028,.356),point(.199,.149),.079,.054,walnut,9);
  dining.rod(point(.199,.149),point(.418,.037),.054,.031,walnut,9)
 }
 block(cx,cz,1.176,1.18,.905,.788);block(cx,cz,.257,.256,.792);shadow(cx,cz,.77,.772,.49);
 dishMesh=dining.mesh();occlusion.push([dishMesh,cx,cz,.61,.618,.917]);
 const tray=new Model();
 tray.cyl(cx,.925,cz,.338,.036,0xeaca9b,64,.378);
 tray.cyl(cx,.945,cz,.375,.013,0xffefd7,64);
 tray.cyl(cx,.955,cz,.354,.008,0xe1bf8a,64);
 tray.cyl(cx,.96,cz,.342,.006,0xffe6c6,64);
 for(let i=0;i<48;i++){
  const a=i*TAU/48;
  tray.wall(cx+.319*sin(a),.964,cz-.319*cos(a),.008,.002,.025,brass,0,-a)
 }
 tray.mesh(dishMesh);
 const vase=new Model();
 vase.ball(0,.122,0,.082,.135,.082,0x65132c,18,11);
 vase.cyl(0,.271,0,.053,.213,0x7d1c32,20,.02);
 vase.cyl(0,.399,0,.022,.079,0x63132c,18,.024);
 vase.ball(-.035,.134,.072,.009,.038,.007,0xd18d81,8,5);
 trayVase=vase.mesh(dishMesh,cx,trayY+.006,cz);
 const chairs=[[.666,-1.842,1.5,0xb45337],[1.468,-2.576,0,0x9b472f],[1.588,-1.067,PI+.26,0xc79933]];
 for(let [x,z,r,col]of chairs){
  const a=new Model();
  a.wall(x,.513,z,.523,.104,.486,col,.047,r);
  a.wall(x-.231*sin(r),.782,z-.231*cos(r),.51,.549,.092,col,.044,r,-.154);
  a.wall(x-.259*sin(r),1.008,z-.259*cos(r),.41,.138,.086,col,.042,r,-.154);
  for(let u of [-1,1])for(let v of [-1,1])a.rod([x+u*.224,.01,z+v*.214],[x+u*.161,.489,z+v*.157],.013,.018,black,7);
  block(x,z,.481,.473,.571);shadow(x,z,.326,.344,.41);
  occlusion.push([a.mesh(),x,z,.258,.25,1.04,.571])
 }
 const tv=new Model(),tx=1.932,tz=.513;
 tv.wall(tx,.554,tz,.515,.073,1.781,oak,.016);
 tv.wall(tx,.169,tz,.509,.058,1.78,wood,.012);
 for(let s of [-1,1]){
  const z=tz+s*.59;
  for(let x of [1.761,2.104])tv.rod([x,.015,z+.106*s],[x,.196,z+.064*s],.026,.036,wood,9);
  tv.wall(tx,.353,z,.49,.332,.591,0xb7984f,.022);
  for(let j=-1;j<2;j++)for(let y of [.274,.426])tv.ball(1.686,y,z+.168*j,.017,.068,.071,0xcaad62,10,6);
  tv.ball(1.649,.339,z-.228*s,.022,.023,.023,black,7,5)
 }
 tv.wall(2.15,.347,tz,.045,.346,.645,black);tv.wall(tx,.356,tz,.485,.031,.586,wood);
 for(let i=0;i<3;i++)tv.wall(1.899,.225+i*.044,tz,.309,.044,.327,pal[i+3]);
 for(let z of [.181,.849])tv.rod([1.745,.588,z+.12*Math.sign(z-tz)],[1.962,.688,z],.011,.016,0xb6b9b1,7);
 tv.wall(1.997,1.093,tz,.066,.879,1.489,0xeee7d7,.018);
 tv.wall(1.954,1.111,tz,.023,.784,1.428,0x13182a);
 tv.wall(1.94,.681,tz,.01,.014,.107,0x4b4441);
 tv.cyl(1.913,.054,-.553,.18,.1,0x544e4c);
 block(tx,tz,.505,1.748,.594);block(1.992,tz,.083,1.484,1.536);
 shadow(tx,tz,.413,1.176,.58);occlusion.push([tv.mesh(),tx,tz,.256,.878,1.56,.594])
}


let cat,friend,ballShadow,friendShadow,arc,skyLights,magicT=0,magicAge=10,ringCenter=vec();
function props(){
 const foil=[0xc8333c,0x346460,0x394377,0xba7440,0x952740];
 for(const [x,z,r,i,a] of [[-.41,2.497,.33,0,.24],[-.929,2.5,.378,2,-.18],[-.69,2.26,.24,1,.04],[-1.53,-1.96,.28,3,1],[.82,1.93,.36,0,-.34],[.54,2.39,.27,1,.15],[1.028,2.38,.327,4,.83],[-.12,-2.36,.231,0,.4]]){
  const b=new Model(0),v=r*.85;
  b.wall(0,v*.45,0,r,v*.9,r*.9,foil[i],.015);b.wall(0,v*.94,0,r+.018,.062,r*.924,foil[i],.01);
  b.wall(0,v*.5,0,.056,v+.035,r*.93,0xffcb68);b.wall(0,v*.5,0,r+.024,v+.038,.051,0xffce6f);
  for(let n of [-1,1])b.ball(.056*n,v+.048,0,.076,.031,.042,0xffc64d,8,6);
  const piece=b.mesh(scene3,x,0,z);piece.rotation.y=a;
  floating.push({piece,x,z,a,alt:.86+rnd()*1.08,idx:floating.length});
  shadow(x,z,r*.72,r*.71,.46)
 }
 for(let [x,z,c]of [[.67,.62,0xd95132],[-.8,-1.11,0xd79c3f],[1.16,1.28,0x478b99]]){
   const b=new Model(0).ball(0,0,0,.091,.091,.091,c,13,9);
   b.cyl(0,0,0,.092,.019,0xfed681,15);
   const m=b.mesh(scene3,x,.093,z);balls.push({m,vx:0,vz:0})
 }
 // Un cordón fino de luces de Reyes sobre el estor.
 const thread=new Model(),points=new Model(2);
 let prev;
 for(let j=0;j<=32;j++){
  const x=-1.978+3.954*j/32,h=2.19-.181*abs(sin(j*PI/8)),z=2.698;
  if(prev)thread.rod(prev,[x,h,z],.005,.005,0xa89366,4);
  prev=[x,h,z];points.ball(x,h-.026,z,.019,.02,.019,0xffdda1,6,4);glow(x,h-.026,z,.138);
 }
 walls.push([thread.mesh(),'z',2.705,1],[points.mesh(),'z',2.705,1]);
 function smudge(s){
   const m=new Model(2);m.ball(0,0,0,.188*s,.006,.326*s,0x472c32,18,4);
   m.ball(0,.003,0,.146*s,.007,.255*s,0x2b2533,14,4);return m.mesh()
 }
 ballShadow=smudge(1);friendShadow=smudge(.78);
 for(let i=0;i<56;i++)sparks3.push({x:rnd()*6-3,y:rnd()*2.9,z:rnd()*4.6-2.3,t:rnd()*TAU})
}
const sites=Noche.spots;
const anchors=Object.keys(sites);
let guiding=null;
function setMap(on){
 wide=on;
 reiniciarSeguimiento();
 mostrarCamara();
}
function guide(place){
 if(!place||mode!=='play')return;
 const [x,y,z]=place==='balcon'?[Palomar.punto.x,0,Palomar.punto.z]:place==='found'?[.24,0,-1.19]:place==='vision'?[.85,0,-.12]:place==='premio'?[Noche.coches.x,0,Noche.coches.z]:place==='vinyl'?[Noche.disco.x,0,Noche.disco.z]:[.622,0,-1.109];
 const puntos=Noche.ruta(state.x,state.z,x,z);
 guiding={place,puntos};
 siguienteTramo();focus=null;
 magicT=1.6;magicAge=0;ringCenter.set(state.x,state.y+.04,state.z);setMap(true)
}
function siguienteTramo(){
 const a=guiding,s=state,[x,z]=a.puntos.shift(),len=hypot(x-s.x,z-s.z);
 const alto=a.place&&a.puntos.length&&s.z< -2.25?.14:len>1.5?1.27:.66;
 Object.assign(a,{x,z,t:0,len,start:s.x,from:s.z,height:s.y,alto});
 s.angle=atan2(x-s.x,z-s.z)
}
function guideStep(dt){
 const a=guiding,s=state;
 a.t+=dt;
 const k=sat(a.t/(.27+a.len*.33)),l=k*k*(3-2*k);
 s.x=mix(a.start,a.x,l);s.z=mix(a.from,a.z,l);
 s.y=a.height*(1-l)+sin(k*PI)*a.alto;
 s.vy=2*cos(k*PI);s.vx=1.25;s.vz=0;s.ground=false;
 if(k===1){
   if(a.puntos.length){siguienteTramo();return}
   if(a.place){
     s.yaw=a.place==='balcon'?PI:a.place==='vision'?-1.38:a.place==='premio'?Noche.coches.yaw:a.place==='vinyl'?Noche.disco.yaw:-.31;
     s.pitch=a.place==='vision'?.16:a.place==='premio'?Noche.coches.pitch:a.place==='vinyl'?Noche.disco.pitch:.42;
     s.angle=s.yaw+PI;
   }
   setMap(false);guiding=null;s.vx=0;s.y=support();s.vy=0;s.ground=true;landing=1;stash()}
}
// El rótulo y el botón mantienen el mismo destino un instante al salir
// del alcance. Al entrar en otra zona se ofrece el nuevo objeto sin demora.
let margenMiau=0,estanciaMiau=null,atencion=0;
function accionesCercanas(dt){
 if(guiding||advancing)return;
 const estancia=Noche.zona(state.x,state.z);
 const zona=Noche.interaction(g,state.x,state.z,nearStation);
 if(zona){
   estanciaMiau=estancia;
   margenMiau=.4
 }else if(estancia===estanciaMiau&&margenMiau>0){
   margenMiau=max(0,margenMiau-dt);
   if(margenMiau>0)return
 }
 if(zona!==nearStation)atencion=0;
 approachStation(zona)
}
function mirarObjeto(dt,rapidez){
 const punto=intereses[objetivoMiau()];
 if(!punto||wide||!motion||avisoSalida||guiding||!state.ground)return;
 atencion+=dt;
 const peso=ease(0,.35,atencion)*ease(2.4,1.35,atencion)*(1-.68*ease(.1,1.7,rapidez));
 if(!peso)return;
 const dx=punto[0]-state.x,dz=punto[2]-state.z;
 const lado=turn(state.angle,atan2(dx,dz),1)-state.angle;
 const altura=atan2(punto[1]-state.y-.4,hypot(dx,dz));
 cat.atender(lado,altura,peso)
}
function trailOverlay(c,project){
 c.save();
 c.globalAlpha=1;c.globalCompositeOperation='source-over';c.textAlign='center';c.textBaseline='middle';
  if(nearStation==='mascara'&&!Noche.resuelto(g,'mascara')&&!wide&&cam.position.x>recibidor.kleeX){
    const [x,y,r]=project(vec(recibidor.kleeX+.022,1.58,recibidor.kleeZ));
    if(r<=0||x<40||x>W-40||y<0||y>H){c.restore();return}
    const px=sat(x,60,W-60);
    const py=sat(y+r*.38,100,H*.47);
    const drift=motion?2.3*sin(3.4*clock):0;
    c.save();
    c.translate(px,py+drift);
    c.fillStyle='#141b29ed';
    c.strokeStyle='#ffdc96';
    c.lineWidth=1.2;
    c.beginPath();
    c.roundRect(-48,-20,96,40,18);
    c.fill();c.stroke();
    c.beginPath();c.moveTo(-7,-19);c.lineTo(1,-30);c.lineTo(5,-19);
    c.fill();c.stroke();
    c.font='21px Ital, Georgia, serif';
    c.fillStyle='#ffeab8';
    c.fillText('Pssst…',0,1);
    c.restore()
  }
 c.restore()
}
const state={x:.34,y:0,z:1.707,yaw:0,angle:0,pitch:.23,vy:0,vx:0,vz:0,ground:true};
let roaming=false,clock=0,previous=0,frameId=0,mode='off',chapter=0,elapsed=0,wide=false,petting=0,phase=0,focus=null,enabled=true,landing=0,flourish=0,saveT=0,coverT=0,userLook=false;
let npc={x:.91,z:-1.54,a:0,t:0};
const axes={x:0,y:0},keys=new Set();
// El reloj de reposo pertenece sólo a la exploración. Girar la cámara no
// despierta a Platón. El primer toque de salto o miau conserva su efecto.
const teclasMovimiento=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
let quieto=0,tiempoReposo=0,giroReposo=0,pesoReposo=0;
function reposo(dt,velocidad){
 const activo=!state.ground||velocidad>.05||hypot(axes.x,axes.y)>.06||
   teclasMovimiento.some(k=>keys.has(k))||
   guiding||advancing||petting||coverT||magicT>0;
 if(activo)quieto=0;
 else quieto+=dt;
 if(quieto>6){
   if(!pesoReposo){
     const angulo=state.yaw+.65-state.angle;
     giroReposo=motion?atan2(sin(angulo),cos(angulo)):0
   }
   tiempoReposo=motion?quieto-6:quieto<15?1.64:11;
   pesoReposo=1
 }else pesoReposo=motion?max(0,pesoReposo-dt*5.5):0;
 if(!pesoReposo)return;
 cat.base.rotation.y+=giroReposo*ease(0,1.08,tiempoReposo)*pesoReposo;
 cat.descansar(max(0,tiempoReposo-.58),pesoReposo)
}
function reset(){
 quieto=tiempoReposo=giroReposo=pesoReposo=0;
 Object.assign(state,{x:.34,y:0,z:1.707,yaw:0,angle:0,pitch:.23,vy:0,vx:0,vz:0,ground:true});
 wide=false;focus=null;magicT=0;userLook=false
}
function nearBox(o,x,z,r=0){return abs(x-o.x)<o.a+r&&abs(z-o.z)<o.b+r}
function floorAt(x,y,z,r=0){
 let level=0;
 for(const o of obstacles)if(o.h<=y+.045&&o.h>level&&nearBox(o,x,z,r))level=o.h;
 return level
}
function support(){
 const s=state;return floorAt(s.x,s.y,s.z,.052)
}
const escalaPlaton=.85, radioPaso=.114*escalaPlaton;
// La pista usa el mismo reloj que la marcha. Se pausa con el menú y
// no puede reaparecer por mantener el joystick hacia el pasillo.
let avisoSalida=null,retenido=false;
function detenerSalida(){
 const s=state;
 s.vx=s.vz=0;focus=null;
 if(retenido)return;
 retenido=true;
 if(avisoSalida)return;
 const insiste=!!g.comentarios?.umbral;
 const destino=atan2(Palomar.punto.x-s.x,Palomar.punto.z-s.z);
 avisoSalida={t:0,insiste,voz:Platon.puerta(insiste),inicio:s.angle,
   giro:turn(s.angle,destino,1)-s.angle,sonido:insiste?.1:.77};
 stash()
}
function esperarPalomas(dt){
 const a=avisoSalida;
 if(!a)return false;
 const antes=a.t;
 a.t+=dt;
 if(antes<a.sonido&&a.t>=a.sonido)aleteoPalomas();
 if(!a.insiste&&antes<1.6&&a.t>=1.6)a.voz.mirar();
 if(a.t>=(a.insiste?2.45:4.85)){
   a.voz.cerrar();avisoSalida=null;return false
 }
 const giro=a.t-a.sonido;
 if(giro<.96){
   state.angle=a.inicio+a.giro*(motion?ease(.18,.94,giro):Number(giro>=.3));
   return true
 }
 return false
}
// Ayuda solo en la dirección del paso. El hueco y el bloqueo de las
// palomas siguen siendo los mismos que con el mando libre.
function alinearPuerta(x,z,vx,vz){
 const haciaSala=vz>0;
 // La caja junto a la hoja del estudio sobresale del marco. Mantener
 // libre el paso de salida hasta rebasar su esquina si se sigue avanzando.
 const paso=frenteArmario+.24;
 if(haciaSala&&x>marcoX+.027&&x<paso&&z> -2.95&&z< -1.32&&vz>abs(vx)*.82){
   const fuerza=ease(-2.95,-2.49,z)*ease(-1.32,-1.78,z)*ease(paso,paso-.10,x);
   return mix(vx,max(vx,min((paso-x)*7,vz*.87)),fuerza)
 }
 const distancia=haciaSala?-3.48-z:z-Noche.umbral;
 if(distancia<-.81||distancia>.53||abs(vz)<.1||abs(vz)<abs(vx)*.82)return vx;
 const puerta=Noche.puertas[x>1?1:0];
 const limite=haciaSala?.32:.27;
 if(x<puerta.min-limite||x>puerta.max+limite)return vx;
 const margen=.11;
 const interior=sat(x,puerta.min+margen,puerta.max-margen);
 const correccion=interior-x;
 // Conservar la trayectoria en el centro y cuando ya se está corrigiendo.
 if(!correccion||vx*correccion>0&&abs(vx)>=abs(correccion)*6)return vx;
 const radio=hypot(vx,vz);
 const fuerza=ease(.53,.12,distancia)*ease(-.69,-.45,distancia)*ease(0,.1,abs(correccion));
 return mix(vx,sat(correccion*7,-radio*.72,radio*.72),fuerza)
}
function obstaculoEn(x,z,eje){
 const s=state;
 for(const o of obstacles){
   if(s.y>=o.h-.039||s.y+.57*escalaPlaton<o.bottom||!nearBox(o,x,z,radioPaso))continue;
   if(nearBox(o,s.x,s.z,radioPaso)&&abs((eje==='x'?x:z)-o[eje])>=abs(s[eje]-o[eje]))continue;
   return o
 }
 return null
}
function avanzarEje(eje,delta){
 const s=state,x=s.x+(eje==='x'?delta:0),z=s.z+(eje==='z'?delta:0);
 if(!Noche.transitable(x,z)||!roaming&&z< -Z+.21)return null;
 const o=obstaculoEn(x,z,eje);
 if(o)return o;
 if(esperarEnSalon&&!g.mensajera&&Noche.saleDelSalon(x,s.z,z)){
   detenerSalida();return null
 }
 s[eje]+=delta;
 return null
}
function walk(dx,dz){
 const s=state;
 const bloqueX=avanzarEje('x',dx),bloqueZ=avanzarEje('z',dz);
 // Redondear el canto cercano, sin elegir un lado por el jugador en el
 // centro de un mueble. Comprobar también la colisión del paso lateral.
 if(!roaming||!s.ground||focus||retenido||seguimiento.entrada===null||!!bloqueX===!!bloqueZ)return;
 const o=bloqueX||bloqueZ,eje=bloqueX?'z':'x';
 const resto=bloqueX?dz:dx,frente=abs(bloqueX?dx:dz);
 const centro=s[eje]-o[eje],borde=(bloqueX?o.b:o.a)+radioPaso-abs(centro);
 if(borde>.18||abs(centro)<.04||centro*resto<0||abs(resto)>=frente*.61)return;
 avanzarEje(eje,Math.sign(centro)*(frente*.61-abs(resto))*ease(.18,.06,borde))
}
function jump(){
 if(retenido||!enabled||mode!=='play'||dialog.open||guiding||advancing)return;
 const s=state;
 if(!s.ground&&!(roaming&&s.vy<.8&&s.y<1.38))return;
 if(!despertar){estanteria?.salto(s);anexo.coleccion.salto(s)}
 s.vy=4.47;s.ground=false;landing=0;tone(71,.245,.09);tone(78,.28,.05,.079);
 const choose=anchors.map(id=>sites[id]).filter(([x,y,z])=>y>s.y+.08&&hypot(x-s.x,z-s.z)<1.29).sort(([x,y,z],[a,b,c])=>hypot(x-s.x,z-s.z)-hypot(a-s.x,c-s.z))[0];
 if(choose)focus={x:choose[0],z:choose[2],time:.666};
 else if(hypot(axes.x,axes.y)<.13&&hypot(s.vx,s.vz)<.12){
   let vx=sin(s.angle),vz=cos(s.angle);
   for(let o of obstacles)if(o.h>s.y+.08&&o.h<s.y+1&&nearBox(o,s.x+vx*.44,s.z+vz*.44)){
     focus={x:s.x+vx*.46,z:s.z+vz*.46,time:.53};break
   }
 }
}
function meow(){
 if(!enabled||mode!=='play'||dialog.open||guiding||advancing)return;
 // El aviso y la acción comparten el objetivo del último fotograma visible.
 const objetivo=objetivoMiau();
 if(objetivo){callStation(objetivo);return}
 if(petting>.5)return;
 petting=1;magicT=3.55;magicAge=0;ringCenter.set(state.x,state.y+.027,state.z);
 init();Surco.play('miau',.9);
 for(let i=0;i<6;i++)tone([67,71,74,79,83,86][i],1.3,.069,.18+i*.068)
}
function stash(){
 if(mode!=='play'||guiding)return;
 g.avatar={x:state.x,z:state.z,y:state.y,yaw:state.yaw,angle:state.angle,pitch:state.pitch};
 save()
}
function movement(dt){
 Disco.distancia(state.x,state.z);
 if(guiding){guideStep(dt);return}
 const s=state;
 const key=(a,b)=>+(keys.has(a)||keys.has(b));
 let x=axes.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),z=axes.y+key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
 let norm=hypot(x,z);
 if(norm>1){x/=norm;z/=norm}
 if(!enabled||dialog.open||advancing){x=z=0;norm=0}
 const giroTeclas=Number(keys.has('KeyQ'))-Number(keys.has('KeyE'));
 if(giroTeclas&&!wide&&enabled&&!advancing)girarVista(giroTeclas*dt*2,0);
 // El eje del mando es siempre el de la vista, también a mitad de un gesto.
 const referencia=wide?0:s.yaw;
 seguimiento.entrada=norm>.09?atan2(-x,-z):null;
 const cy=cos(referencia),sy=sin(referencia),rate=keys.has('ShiftLeft')?3.56:1.93;
 let ax=(x*cy+z*sy)*rate,az=(z*cy-x*sy)*rate;
 if(az>=-.08||abs(ax)>-az)retenido=false;
 if(esperarPalomas(dt)||retenido){ax=az=0;focus=null}
 if(focus){
  const f=focus;f.time-=dt;
  const vx=f.x-s.x,vz=f.z-s.z;
  if(f.time<0||ax*vx+az*vz<-.4)focus=null;
  else{ax=sat(vx*7,-2.77,2.77);az=sat(vz*7,-2.77,2.77)}
 }
 if(roaming&&s.ground&&!focus&&abs(az)>.1){
   const limite=hypot(ax,az);
   ax=alinearPuerta(s.x,s.z,ax,az);
   az=Math.sign(az)*min(abs(az),sqrt(max(0,limite*limite-ax*ax)))
 }
 const freno=norm||focus?13:32;
 s.vx=damp(s.vx,ax,freno,dt);s.vz=damp(s.vz,az,freno,dt);
 if(hypot(ax,az)>.12)s.angle=turn(s.angle,atan2(ax,az),1-exp(-15*dt));
 const last=s.y;
 s.vy-=10.1*dt;s.y+=s.vy*dt;
 const anteriorX=s.x,anteriorZ=s.z;
 walk(s.vx*dt,s.vz*dt);
 if(norm>.09&&g.gestos&&!g.gestos.pasos&&(s.x!==anteriorX||s.z!==anteriorZ))aprender('pasos');
 // Medir después de las colisiones. Contra la pared sólo cuenta el
 // desplazamiento paralelo a ella, aunque el mando siga inclinado.
 if(dt>0){
   const f=seguimiento;
   f.vx=damp(f.vx,(s.x-anteriorX)/dt,25,dt);
   f.vz=damp(f.vz,(s.z-anteriorZ)/dt,25,dt)
 }
 const m=seguimiento.manual;
 if(m&&!userLook&&!giroTeclas&&norm>.09){
   m.avance+=min(1.93*dt,hypot(s.x-anteriorX,s.z-anteriorZ));
   m.peso=1-ease(.18,1.68,m.avance);
   if(m.peso===0)seguimiento.manual=null
 }
 let ground=floorAt(s.x,max(last,s.y),s.z,.064);
 if(s.vy<=0&&s.y<=ground){
  if(!s.ground&&s.vy< -1.5){landing=1;tone(42,.16,.122);tone(52,.09,.078,.042)}
  s.y=ground;s.vy=0;s.ground=true;focus=null
 }else s.ground=false;
 if(s.y>2.32){s.y=2.32;s.vy=min(0,s.vy)}
 if(enabled&&clock-saveT>1){saveT=clock;stash()}
}


// Primero se deslizan rectos hasta despejar el canto de la balda.
const libraryAir=[];
let librosVisibles;
let petTime=0;
function ease(a,b,t){const p=sat((t-a)/(b-a));return p*p*(3-2*p)}
function recognition(t){
 return afterFlight==='folio'&&returnAt!==null?t-returnAt:0
}
function levity(){
 if(shortFilm&&elapsed<7.8&&returnAt===null){elapsed=7.8;petTime=7.79}
 const t=elapsed,u=flightTime(t),up=ease(1.3,4.13,u),spin=ease(4.65,6.69,t),down=ease(6.54,8.52,u);
 const lift=up*(1-down),s=state;
 s.x=.222-.19*(1-up)+.066*spin*(1-down)*sin(2*TAU*spin);
 s.z=-1.108+.736*up;
 s.y=lift*(1.445+.041*sin(t*4));
 s.angle=.583+2*TAU*spin-3.34*ease(.22,1.34,recognition(t));
 s.vy=-.91*sin(PI*down);
 if(estanteria&&petTime<.49&&t>=.49&&returnAt===null)estanteria.llamada();
 if(petTime<.44&&t>=.44)[50,57,62,69,76,81,86].forEach((n,j)=>tone(n,4.7,.148,j*.28));
 if(petTime<4.68&&t>=4.68)tone(88,1.3,.118);
 petTime=t;interludeStep(t,u)
}
function libroDescubierto(){
 return !!(g.misterio?.won||g.chosen||g.coordenadas)
}
function adelantoLibro(){return libroDescubierto()?.115:0}
function shelve(){
 resetTome();
 for(const {pivot,home} of libraryAir){pivot.position.copy(home);pivot.rotation.set(0,0,0);pivot.scale.setScalar(1)}
}
function arcana(){
 if(mode!=='found')return;
 const u=flightTime(elapsed),t=orbitTime(elapsed);
 // Sólo se redistribuye el primer instante del vuelo. La órbita, el
 // formulario, la vuelta y el salto de escena conservan sus tiempos.
 const avance=estanteria?estanteria.despertar(u):0;
 const salida=estanteria?u-.67*(1-ease(.91,2.83,u)):u;
 for(const {pivot:b,home,slot:j,delay:d} of libraryAir){
  // La vuelta invierte el orden. Ulises, el primero en salir, entra el último.
  const out=ease(d,d+.79,salida)*(1-ease(8.15-d*.63,9.21-d*.63,u));
  const p=ease(d+.74,3.54+d*.385,salida)*(1-ease(6.39-d*.24,8.12-d*.63,u));
  const a=TAU*j/libraryAir.length+.93*(t-4.2)+.32*sin(t*.92);
  const x=.222+.907*cos(a),y=1.756+.847*sin(a)+.035*sin(2*t+j);
  const z=-.959+.235*cos(2*a+.73*t);
  b.position.set(mix(home.x,x,p),mix(home.y,y,p)+.124*sin(p*PI),mix(home.z+avance+(.48-avance)*out,z,p));
  const flat=j>=6&&j<=10,front=j===0;
  b.rotation.set(p*(.27*sin(a*2.7)+(flat?1.32:0)),p*((front||flat?0:1.28)+.65*cos(a+t)),p*(.52*cos(a*1.6)+.25*sin(t*2+j)),'YXZ')
 }
 const lift=ease(2.42,4.43,u)*(1-ease(5.15,6.99,elapsed))*(1-ease(6.38,7.88,u));
 for(let {piece,x,z,a,alt,idx} of floating){
  const k=idx*1.64+t*.686;piece.visible=true;
  piece.position.set(mix(x,.222+1.34*sin(k),lift),lift*(alt+.126*cos(2*t+idx)),mix(z,-1.04+.61*cos(k),lift));
  piece.rotation.set(lift*.43*sin(k),a+lift*1.48,lift*.44*cos(k))
 }
 const a=ease(4.28,5.34,elapsed)*(1-ease(6.54,7,elapsed));
 cat.chase(a,elapsed);
 const hit=ease(0,.27,elapsed-swat)*(1-ease(.33,.7,elapsed-swat));
 const since=recognition(elapsed);
 cat.reactToName(hit,ease(0,.42,since),ease(.22,1.34,since));
 cat.base.rotation.x=.114*sin(t*4)*a;
 cat.base.rotation.z=a*.146*sin(t*5);
}
function haloK(c,project,star){
 const t=orbitTime(elapsed),u=flightTime(elapsed),p=ease(2.15,3.97,u)*(1-ease(6.54,7.77,u));
 const [x,y,size]=project(vec(state.x,state.y+.382,state.z));
 if(!size||!p)return;
 const radius=size*.535;
 c.save();c.globalAlpha=p;c.globalCompositeOperation='source-over';
 const d=c.createRadialGradient(x,y,.23*size,x,y,radius*1.68);
 d.addColorStop(0,'#0a0c2400');d.addColorStop(.33,'#17133220');d.addColorStop(1,'#080d2493');
 c.fillStyle=d;c.fillRect(0,0,W,H);
 c.translate(x,y);c.rotate(t*.135);
 c.globalCompositeOperation='lighter';
 const gold=c.createRadialGradient(0,0,radius*.7,0,0,radius*1.55);
 gold.addColorStop(0,'#ffb43200');gold.addColorStop(.33,'#ffbc375d');gold.addColorStop(.41,'#ffe79276');gold.addColorStop(1,'#ffba2400');
 c.fillStyle=gold;c.fillRect(-radius*1.6,-radius*1.6,radius*3.2,radius*3.2);
 c.lineWidth=1.36;c.strokeStyle='#ffdc96';c.fillStyle='#ffcf79';
 for(const r of [.954,1,1.218]){
  c.beginPath();c.arc(0,0,r*radius,0,TAU);c.stroke()
 }
 for(let j=0;j<84;j++){
  c.rotate(TAU/84);
  const a=radius*(j%7?1.103:1.324);
  c.fillRect(-.63,radius*1.03,1.26,a-radius*1.03);
  if(j%7===0)star(0,1.386*radius,4)
 }
 c.rotate(-t*.55);
 for(let j=0;j<53;j++){
  c.rotate(TAU/53);
  star(0,radius*(1.48+.65*sin(17*j+t*.6)**2),2.24+.88*sin(2*t+j))
 }
 c.restore()
}

let focoMascara=0,focoDisco=0,focoArte=0,chaseY=0,lastPosition=vec(),introYaw=0;
// Límites interiores (x mín., x máx., z mín., z máx.). Los dos huecos
// son transitables también para la cámara, incluso al mirar hacia atrás.
const tabiques=[
 [recibidor.oeste-1,recibidor.oeste+.06,-5,-3.27,'oeste'],[-2.23,-2.14,-2.91,4],[2.12,2.34,-2.91,3],[5.53,6,-3,3],
 [-3,5.8,Z-.11,Z+.6],[3.58,5.67,Z-.23,Z],
 [-4.7,4,-5,-4.41,'norte'],[3.78,4.2,-4.61,-3.27,'este'],
 [-3.6,-2.18,-3.44,-2.79,'calle'],[-2.18,-1.85,-3.36,-2.79],[-.35,marcoX+.057,-3.36,-2.79],[3.53,5.7,-3.36,-2.78],
 // Estantes, lámparas y bandeja del espejo.
 [-2.25,-1.99,-.06,1.59],[-1.28,-.65,-4.55,-4.26,'norte'],
 [1.207,1.87,2.284,2.563],
 // Hoja abierta, armario y baldas altas del estudio.
 [2.28,marcoX+.067,-2.91,-1.94,'armario'],[2.28,frenteArmario+.05,-1.562,Z,'armario'],[3.65,5.6,-2.84,-2.59]
];
function ajustarVista(s,p,anticipar=false,pasillo=0,estudio=0){
 const dx=p.x-s.x,dz=p.z-s.z,d=hypot(dx,dz);
 if(d<.001)return 0;
 const ux=dx/d,uz=dz/d;
 // El margen crece gradualmente antes de rozar una esquina. Así al
 // girar junto al marco el brazo se recoge sin saltar de una pared a otra.
 // En diagonal, dejar más margen antes de alcanzar la esquina.
 const factor=anticipar?5:9;
 // En el pasillo la cámara puede retroceder un poco detrás de un muro exterior.
 // El giro sigue limitado por las jambas y el tabique entre ambas puertas.
 const extensionX=pasillo*ease(.48,.91,abs(ux))*.76;
 const recibo=pasillo*ease(-1.85,-2.44,s.x);
 const extensionZ=pasillo*ease(.1,.77,-uz)*(.78+.51*recibo);
 const paralelo=max(pasillo*ease(.58,.94,abs(ux)),estudio*ease(.72,.97,abs(ux)));
 // También en vista libre, un desplazamiento paralelo al armario puede
 // aprovechar el ancho del hueco sin acercar la cámara al lomo.
 const accesoLibre=!automatica&&s.x>2.42?
   ease(-3.84,-3.42,s.z)*ease(3.92,3.55,s.x)*ease(.94,.995,abs(uz)):0;
 const centrado=max(pasillo*ease(.76,.97,abs(uz)),estudio*ease(.72,.97,abs(uz)));
 let largo=d;
 for(let i=1;i<=32;i++){
   const r=(d+.11)*i/32;
   if(r>largo+.16)break;
   const x=s.x+r*ux,z=s.z+r*uz;
   for(const [x0,x1,z0,z1,lado] of tabiques){
     let gx=max(x0-x,x-x1),gz=max(z0-z,z-z1);
     if(estudio&&lado==='armario')gx=max(x0-x,x-mix(x1,2.34,estudio));
     if(pasillo){
       if(lado==='calle'&&s.z<=-3.48)gz=z0-z+recibo*ease(.1,.77,uz)*1.25;
       if(lado==='norte')gz=z-z1+extensionZ+max(0,z1-s.z+.12)*paralelo;
       if(lado==='oeste')gx=x-x1+extensionX*ease(3.32,3.54,-z);
       if(lado==='este')gx=x0-x+extensionX
     }
     // En paralelo al muro se puede mantener la distancia aunque quede cerca.
     // En las esquinas de las jambas importa la distancia al vértice.
     const borde=max(gx,gz);
     const gap=pasillo&&gx>0&&gz>0?mix(borde,sqrt(gx*gx+gz*gz),pasillo):borde;
     const holgura=accesoLibre?d*accesoLibre*ease(.03,.095,gx):
       centrado||paralelo?d*max(centrado*ease(.02,.2,gx),paralelo*ease(.02,.2,gz)):0;
     if(anticipar||gap<.30)largo=min(largo,max(.015,r-.155+factor*max(0,gap-.045)+holgura))
   }
 }
 // Para salvar un respaldo o una mesa, calcular el ángulo mínimo desde
 // el lomo de Platón. Si no queda altura libre se acorta también el brazo.
 const lomo=s.y+.34*escalaPlaton;
 let pendiente=0;
 if(estudio<1)for(const [,x,z,a,b,h] of occlusion){
   if(h+.13<=lomo)continue;
   const margen=max(abs(s.x-x)-a,abs(s.z-z)-b);
   if(margen<=0)continue;
   const borde=ease(0,.085,margen);
   for(let j=1;j<=24;j++){
     const r=(largo+.07)*j/24;
     const gap=max(abs(s.x+r*ux-x)-a,abs(s.z+r*uz-z)-b);
     if(gap>.2||gap>=margen)continue;
     const frente=borde*ease(0,.07,margen-gap);
     pendiente=max(pendiente,(h+.13-lomo)*frente*ease(.2,.015,gap)/max(.09,r-.045))
   }
 }
 // Al elevarse sigue por debajo del dintel, los ventiladores y el
 // aire acondicionado. Sólo un salto desde un mueble alto supera esa cota.
 // Si hay un mueble alto en primer plano, atenuarlo antes de elevar la vista.
 pendiente*=1-estudio;
 if(anticipar)pendiente=min(pendiente,.78);
 const aire=(1-ease(.78,1.66,abs(s.x+1.52)))*ease(-.18,.79,s.z);
 const alto=min(2.96,max(2.396-.14*aire,lomo+mix(1.02,.76,aire)));
 p.y=min(alto,max(p.y,lomo+.94*ease(1.56,.24,largo),lomo+min(1.91,pendiente*largo)));
 if(pendiente>0)largo=min(largo,(p.y-lomo)/pendiente);
 p.x=s.x+ux*largo;p.z=s.z+uz*largo;
 return ease(1.75,.12,largo)
}
let automatica=true;
const seguimiento={
 entrada:null, recorrido:0, correccion:false, vx:0, vz:0, lateral:0, tramo:0, corredor:0, rumbo:0, marcha:0, reposo:0,
 manual:null, centrado:null, anguloVista:null, azimut:null,
 objeto:null, punto:null, permanencia:0, giro:0, distancia:null, altura:null, inclinacion:null
};
const intereses={
 found:[1.08,1.56,-2.87], vision:[2.08,2.06,.41], balcon:[-.19,1.26,2.82],
 mascara:[recibidor.kleeX+.025,1.58,recibidor.kleeZ], vinyl:[4.04,1.48,-2.55],
 globo:[5.185,.9,-.387], premio:[5.46,2.35,1.75],
};
function reiniciarSeguimiento(){
 const f=seguimiento;
 f.entrada=null;f.recorrido=0;f.correccion=false;
 f.manual=f.centrado=f.anguloVista=f.azimut=null;
 f.rumbo=state.yaw;
 f.vx=f.vz=f.lateral=f.tramo=0;
 f.marcha=f.reposo=f.permanencia=f.giro=f.corredor=0;
 f.objeto=f.distancia=f.altura=f.inclinacion=f.punto=null
}
function mostrarCamara(){
 $('#centrar').hidden=wide;
 const boton=$('#vistaAlta');
 boton.querySelector('span').textContent=wide?'Bajar':'Desde arriba';
 boton.setAttribute('aria-label',wide?'Bajar la cámara':'Ver desde arriba');
 $('#orbit').classList.toggle('sinGiro',wide)
}
function cambiarCamara(tipo){
 if(mode!=='play'||guiding||advancing||Tele.consultando)return;
 if(tipo!=='arriba')automatica=tipo==='auto';
 setMap(tipo==='arriba');
 mostrarGesto();
 try{localStorage.setItem(clave+'-camara',tipo)}catch{}
}
// El arrastre parte del encuadre actual y comparte el mismo brazo de cámara.
// Al soltar, sólo el desplazamiento real de Platón devuelve el control al seguimiento.
function girarVista(dx,dy){
 aprender('camara');
 const f=seguimiento;
 f.centrado=null;
 if(automatica){
   let m=f.manual;
   if(!m)m=f.manual={avance:0,peso:1,vertical:0};
   if(m.avance||m.ajuste===undefined)m.ajuste=turn(state.yaw,f.azimut??state.yaw,1)-state.yaw;
   const actual=atan2((f.altura??chaseY+1.6)-chaseY-.35,f.distancia??2);
   m.vertical=sat(m.vertical*m.peso+dy,min(.015-actual,0),max(1.27-actual,0));
   m.margen=f.inclinacion;
   m.avance=0;m.peso=1;
   f.giro=f.tramo=f.corredor=0;coverT=0
 }else state.pitch=sat(state.pitch+dy,-.08,.996);
 state.yaw+=dx
}
// Fijar el rumbo una sola vez. Seguir el ángulo del gato durante el
// gesto haría girar también el objetivo si el joystick sigue pulsado.
function centrarVista(){
 aprender('centrar');
 const s=state,f=seguimiento;
 f.centrado={desde:s.yaw,hasta:turn(s.yaw,s.angle+PI,1),pitch:s.pitch,t:0,
   ajuste:turn(s.yaw,f.azimut??s.yaw,1)-s.yaw};
 f.manual=null;f.correccion=false;
 f.marcha=f.reposo=f.giro=f.tramo=f.corredor=coverT=0
}
function avanzarCentrado(dt){
 const f=seguimiento,c=f.centrado;
 if(!c||wide||guiding||advancing)return;
 c.t+=dt;
 const u=motion?ease(0,.24,c.t):1;
 state.yaw=mix(c.desde,c.hasta,u);
 if(!automatica)state.pitch=mix(c.pitch,.23,u);
 f.rumbo=c.hasta;
 if(u===1&&(!automatica||f.entrada!==null))f.centrado=null
}
// El pasillo tiene dos ejes de paso. Elegir uno sólo cuando Platón
// empieza a recorrerlo. Una puerta que se deja atrás no atrae la vista.
function ejeDePaso(puerta){
 const s=state,f=seguimiento;
 const pasillo=roaming&&s.z<=-3.48;
 if(!pasillo)f.corredor=0;
 if(abs(f.entrada)>2.35)return null;
 const enEstudio=s.z> -3.5&&s.x>2.42&&cos(s.yaw)<-.35;
 const entrando=puerta&&f.vz>.16&&(f.vz>abs(f.vx)*1.22||enEstudio)&&cos(s.yaw)<.45;
 if(entrando)return PI;
 if(pasillo){
   if(abs(f.vx)>.16&&abs(f.vx)>abs(f.vz)*.82)f.corredor=-Math.sign(f.vx);
   // Mostrar la entrada del estudio antes del fondo del pasillo.
   if(f.corredor===-1&&f.vx>0&&abs(f.entrada)<.78)
     return -PI/2-.38*ease(1.62,3.15,s.x);
   if(f.corredor)return f.corredor*PI/2;
   if(abs(cos(s.yaw))<.45)return Math.sign(sin(s.yaw))*PI/2
 }
 if(puerta&&cos(s.yaw)>-.45&&f.vz<-.12)return 0;
 // Prolongar el encuadre del umbral unos pasos en la habitación.
 if(roaming&&s.z< -1.88&&f.vz>0&&cos(s.yaw)<-.68&&Noche.transitable(s.x,-3.15))return PI;
 return null
}
function giroEnMarcha(puerta,velocidad,dt){
 const s=state,f=seguimiento;
 const paso=ease(.06,.27,f.marcha)*ease(.05,1.66,velocidad);
 const eje=ejeDePaso(puerta);
 if(eje!==null){
   // Mantener espacio para andar de lado. Al llevar el pulgar al frente,
   // completar el giro hasta que se vea el fondo del siguiente tramo.
   const error=turn(s.yaw,eje,1)-s.yaw;
   // En el hueco más estrecho, dar más tiempo para pasar la jamba.
   // Al entrar al estudio, adelantar el giro para que la lente pase
   // por el hueco antes de que el tabique tape a Platón.
   const enMarco=eje===PI&&s.z< -2.05&&s.x>2.42;
   const margen=(enMarco?.58:eje===PI?1.12:.88)*ease(.48,PI/2,abs(f.entrada));
   const giro=Math.sign(error)*max(0,abs(error)-margen);
   const rapidez=enMarco?3.4:2.62;
   return paso*sat(giro*(enMarco?9:5.7),-rapidez,rapidez)
 }
 // El ángulo entre la vista y el desplazamiento marca cuánto acompañar.
 // Atenuar con la distancia recorrida en un mismo gesto evita que un
 // movimiento lateral sostenido ponga la cámara a orbitar indefinidamente.
 const lateral=sin(f.entrada);
 if(abs(f.entrada)<.11||f.lateral*lateral<0)f.tramo=0;
 f.lateral=lateral;
 const angulo=f.correccion?0:turn(s.yaw,f.rumbo,1)-s.yaw;
 const ayuda=exp(-f.tramo/1.34)*ease(.10,.48,abs(f.entrada))*ease(2.84,1.84,abs(f.entrada));
 f.tramo+=velocidad*dt*ease(.10,.48,abs(f.entrada));
 return paso*ayuda*1.17*sin(angulo)
}
function giroEnReposo(puerta,antePuertas,punto){
 const s=state,f=seguimiento,objeto=f.objeto;
 // Junto a la pared del pasillo, mirar a lo largo del corredor.
 const lateral=sin(f.rumbo);
 const corredor=ease(3.22,3.49,-s.z)*ease(.48,.78,abs(lateral));
 const paralelo=Math.sign(lateral)*PI/2;
 let objetivo=turn(f.rumbo,paralelo,corredor);
 // Si no hay puerta delante, mantener la vista a lo largo del pasillo.
 if(roaming&&s.z<=-3.48&&!puerta&&!antePuertas&&abs(lateral)<.78){
   const lado=abs(lateral)>.23?lateral:sin(s.yaw);
   objetivo=lado<0?-PI/2:PI/2
 }
 if(punto){
   const dx=s.x-punto[0],dz=s.z-punto[2];
   const hacia=atan2(dx,dz);
   const frontal=cos(hacia-f.rumbo);
   if(hypot(dx,dz)>.16&&frontal>(objeto==='mascara'?-.14:-.45)){
     // Encuadrar el objeto sólo al detenerse. Pasar de largo no desvía el paseo.
     const despejado=objeto==='mascara'?ease(3.36,3.66,-s.z)*ease(.08,.47,dx)*ease(.68,.22,abs(dz)):1;
     const peso=despejado*ease(.16,.54,f.reposo);
     objetivo=turn(objetivo,hacia,peso*ease(.32,.68,f.permanencia))
   }
 }
 let giro=turn(s.yaw,objetivo,1)-s.yaw;
 // En una media vuelta, elegir el lado con más espacio para el giro.
 if(s.z<=-3.48&&!puerta&&abs(giro)>2.58&&cos(s.yaw+giro*.5)>0)giro-=Math.sign(giro)*TAU;
 // Tras soltar el mando, dejar tiempo para corregir antes de recentrar.
 return ease(.20,.46,f.reposo)*sat(giro*3.6,-1.85,1.85)
}
function seguirRumbo(dt){
 const s=state,f=seguimiento;
 if(wide||guiding||f.centrado){
   if(!f.centrado)f.rumbo=s.yaw;
   f.giro=0;
   return null
 }
 // El mando decide cuándo acaba el gesto, incluso si hay inercia o una pared.
 const andando=f.entrada!==null;
 const velocidad=hypot(f.vx,f.vz);
 if(andando&&!f.marcha){
   f.giro=f.tramo=f.corredor=f.recorrido=0;
   f.correccion=true
 }
 if(andando)f.recorrido+=velocidad*dt;
 f.marcha=andando?f.marcha+dt:0;
 f.reposo=andando||focus?0:f.reposo+dt;
 const objeto=roaming?nearStation:null;
 if(objeto!==f.objeto){
   f.objeto=objeto;
   f.permanencia=0
 }
 f.permanencia+=dt;
 // Los toques breves sirven para colocar a Platón sin provocar un giro completo.
 const puerta=roaming&&s.z< -2.55&&Noche.transitable(s.x,-3.15);
 // Para una media vuelta exigir desplazamiento real además de tiempo.
 // Una corrección breve se puede repetir sin que cambie el encuadre.
 if(andando&&!focus&&velocidad>.12){
   const rumbo=atan2(-f.vx,-f.vz);
   const atras=ease(1.8,2.7,abs(turn(s.yaw,rumbo,1)-s.yaw));
   if(f.recorrido>mix(.32,.68,atras)&&f.marcha>mix(.16,.42,atras)){
     f.rumbo=rumbo;f.correccion=false
   }
 }
 // Al mirar de frente a una de las dos puertas, respetar el giro del jugador.
 const antePuertas=s.x< -1.90&&s.z<=-3.48;
 const punto=!f.correccion&&f.reposo>.20&&f.permanencia>.32&&!f.manual&&
   !(antePuertas&&abs(cos(f.rumbo))>.8)?intereses[objeto]:null;
 const velocidadObjetivo=andando?giroEnMarcha(puerta,velocidad,dt):f.correccion?0:giroEnReposo(puerta,antePuertas,punto);
 const ayuda=f.manual?(andando?1-f.manual.peso:0):1;
 f.giro=damp(f.giro,ayuda*velocidadObjetivo,andando&&velocidad<.22?23:13,dt);
 s.yaw+=f.giro*dt;
 if(objeto==='mascara'&&(s.z> -3.36||sin(s.yaw)<.06))return null;
 return punto
}
// En los pasos estrechos orientar el brazo de la cámara hacia el hueco.
// Conservar su longitud evita cambios de escala al entrar y salir.
function orientarBrazo(ojo,radio,sx,sz,pasillo,dt){
 const s=state,f=seguimiento;
 let lateral=0;
 if(roaming&&s.x>=2.28&&s.z> -2.86&&abs(sz)>.58){
   // Dejar sitio a los tiradores del armario.
   const paso=ease(-2.86,-2.16,s.z)*ease(.58,.88,abs(sz))*ease(2.15,2.52,ojo.x);
   lateral=paso*min(.46,max(0,frenteArmario+.29-ojo.x)/abs(sz))*Math.sign(sz)
 }
 if(pasillo&&!wide){
   const paralelo=ease(.54,.91,abs(sx))*ease(3.24,3.62,-s.z);
   const centro=ease(.81,.985,abs(sx))*.58;
   const z=mix(sat(ojo.z,-4.18,-3.56),-3.91,centro);
   const puerta=Noche.puertas[s.x>1?1:0];
   const paso=ease(.26,.83,abs(sz))*ease(1.37,2.35,-s.z)*
     ease(3.82,3.18,-s.z)*ease(.41,.02,max(puerta.min-s.x,s.x-puerta.max));
   const x=sat(ojo.x,puerta.min,puerta.max);
   lateral+=(paralelo?(ojo.z-z)*paralelo/sx:0)+(paso?(x-ojo.x-lateral*sz)*paso/sz:0)
 }
 // El encuadre se obtiene con un giro real, nunca desplazando la proyección
 // horizontal. Limitar la velocidad al pasar de un eje del pasillo al otro.
 const m=f.manual;
 const ayuda=sat(atan2(lateral,radio),-.435,.435);
 const c=f.centrado;
 const ajuste=c?c.ajuste*(motion?1-ease(0,.24,c.t):0):m?mix(ayuda,m.ajuste,m.peso):ayuda;
 const rumbo=s.yaw+ajuste;
 if(f.azimut===null||c||m&&!m.avance||!motion)f.azimut=rumbo;
 else{
   const giro=turn(f.azimut,rumbo,1)-f.azimut;
   f.azimut+=sat(giro*(1-exp(-21*dt)),-4.1*dt,4.1*dt)
 }
 ojo.x=s.x+sin(f.azimut)*radio;
 ojo.z=s.z+cos(f.azimut)*radio
}
// En exploración, la focal sólo depende del formato de la pantalla.
function campoDeVision(small){return small?70:60}
function camaraAutomatica(dt,small){
 const s=state,f=seguimiento;
 const punto=f.punto;
 const sx=sin(s.yaw),sz=cos(s.yaw);
 const umbral=ease(.77,1.94,-s.z)*ease(.76,.24,min(abs(s.x-3.095),abs(s.x+1.08)));
 const pasillo=roaming?max(ease(1.74,3.15,-s.z),umbral*.68):0;
 const estudio=roaming?ease(2.26,2.78,s.x)*ease(-2.87,-2.51,s.z):0;
 const interior=max(estudio,pasillo);
 // Recoger el brazo antes de alcanzar la jamba de salida.
 const salida=pasillo*ease(2.74,3.82,-s.z)*ease(.06,.52,sz);
 const largo=mix(mix(small?2.22:2.48,small?2.44:2.55,pasillo),1.81,salida);
 const ojo=cam.position;
 const altura=chaseY+mix(mix(1.93,1.51,estudio),1.42,pasillo);
 ojo.set(s.x+sx*largo,altura,s.z+sz*largo);
 ajustarVista(s,ojo,true,pasillo,estudio);
 // Recoger el brazo al encontrar una pared y extenderlo gradualmente al salir.
 // Reservar sitio para mirar por encima del lomo incluso pegado al armario.
 const fisico=hypot(ojo.x-s.x,ojo.z-s.z);
 // Reservar distancia horizontal para ver el siguiente tramo del pasillo.
 const hueco=s.z<=-2.67||Noche.transitable(s.x,-3.15)||(s.x>marcoX+.047&&s.x<3.55);
 // Al entrar a una habitación aprovechar el espacio tras el pasillo.
 // Respetar el rellano de la entrada y el contorno exterior del estudio.
 const haciaDentro=ease(.27,-.23,sz)*ease(1.48,2.36,-s.z);
 const radioPasillo=mix(1.74*ease(2.1,2.84,-s.z),largo,haciaDentro);
 const margenEstudio=min(s.x-1.22,4.2-s.z,6.96-s.x);
 const margenPasillo=min(5.77+s.z,(s.x+4.69)/max(.01,-sx),(5.13-s.x)/max(.01,sx));
 // Frente a la repisa, dejar sitio para los coches por encima de la silla.
 const repisa=ease(.25,.85,-sx)*ease(.24,1.12,s.z);
 const minimo=max(min(mix(1.85,2.52,repisa),margenEstudio)*estudio,hueco?min(radioPasillo,margenPasillo):0);
 const limite=max(fisico,minimo);
 let libre=limite;
 // Anticipar el cruce del marco para acercarse antes de doblar la esquina.
 if(!wide&&(abs(f.giro)>.1||pasillo&&abs(f.vz)>.1)){
   for(const t of (pasillo?[.075,.15,.23]:[.09,.18])){
     const futuro={x:s.x+f.vx*t,y:s.y,z:s.z+f.vz*t};
     const yaw=s.yaw+f.giro*t;
     const prueba=vec(futuro.x+largo*sin(yaw),ojo.y,futuro.z+largo*cos(yaw));
     ajustarVista(futuro,prueba,true,pasillo,estudio);
     const espacio=hypot(prueba.x-futuro.x,prueba.z-futuro.z);
     libre=min(libre,max(espacio,minimo)+(3-pasillo)*t)
   }
 }
 const rapidez=libre<f.distancia?mix(15,17,pasillo):5.6;
 // El contorno prolongado del estudio da margen para suavizar el paso por las jambas.
 const extra=estudio*sat(margenEstudio-minimo,0,.32);
 f.distancia=min(limite+extra,damp(f.distancia??libre,libre,rapidez,dt));
 const cercaMarco=interior*ease(2.3,.74,f.distancia);
 const puertas=pasillo*ease(-1.85,-2.40,s.x)*ease(.76,.985,abs(sz));
 const alturaDeseada=ojo.y-.31*cercaMarco*(1-puertas);
 const alturaMaxima=chaseY+.38+.71*f.distancia;
 f.altura=damp(f.altura??alturaDeseada,alturaDeseada,7+3*pasillo,dt);
 const alSubir=mix(max(f.altura,alturaDeseada),f.altura,f.manual?.peso??0);
 f.altura=mix(alSubir,min(f.altura,alturaMaxima),interior);
 ojo.set(s.x+sx*f.distancia,f.altura,s.z+sz*f.distancia);
 const apertura=campoDeVision(small);
 const alGato=atan2(ojo.y-chaseY-.35,f.distancia);
 // Con la focal fija, acotar la posición del lomo al mirar hacia arriba.
 // La curva del monoplaza necesita algo más de margen sobre la balda.
 // Conservar la focal y dejar libre el giro manual junto al escritorio.
 const juntoABalda=f.objeto==='premio'&&!f.manual;
 const margenAlto=mix(small?.47:.36,juntoABalda?(small?.43:.555):(small?.39:.32),interior);
 const maxMargen=Math.atan(mix(margenAlto,.19,ease(2.12,1.42,f.distancia))*Math.tan(apertura*PI/360));
 let margen=mix(small?.216:.155,small?.174:.14,interior)-.024*cercaMarco;
 const objetivo=juntoABalda?intereses.premio:punto;
 if(objetivo){
   const dx=ojo.x-objetivo[0],dz=ojo.z-objetivo[2];
   const frente=dx*sx+dz*sz;
   const lateral=abs(dx*sz-dz*sx);
   const delante=mix(1,ease(-.15,.28,frente-f.distancia),estudio);
   const visible=delante*ease(.55,.14,lateral/max(.1,frente))*ease(.32,.73,f.permanencia);
   const alObjeto=atan2(ojo.y-objetivo[1],frente);
   // Al mirar una repisa alta, reservar la parte inferior para las patas.
   const amplitud=max(0,alGato-alObjeto);
   margen=mix(margen,max(.13,amplitud*.49),visible)
 }
 // Mirar hacia el dintel sin perder a Platón en la parte inferior.
 if(puertas){
   const fondo=sz>0?s.z+4.41:-3.41-s.z;
   const dintel=atan2(ojo.y-2.8,f.distancia+fondo);
   const pies=atan2(ojo.y-chaseY,f.distancia);
   margen=mix(margen,alGato-(dintel+pies)*.5,puertas);
 }
 margen=min(margen,maxMargen);
 if(f.manual)margen=mix(margen,f.manual.margen??margen,f.manual.peso);
 f.inclinacion=damp(f.inclinacion??margen,margen,6,dt);
 let inclinacion=alGato-f.inclinacion;
 const m=f.manual;
 if(m){
   // La altura y la distancia recorren un arco alrededor del lomo.
   const delta=m.vertical*m.peso;
   const radio=hypot(f.distancia,ojo.y-chaseY-.35);
   const angulo=sat(alGato+delta,min(.015,alGato),max(1.27,alGato));
   const brazo=max(.015,min(f.distancia,radio*cos(angulo)));
   ojo.set(s.x+sx*brazo,min(2.96,chaseY+.35+brazo*Math.tan(angulo)),s.z+sz*brazo);
   inclinacion=atan2(ojo.y-chaseY-.35,brazo)-f.inclinacion
 }
 const radio=hypot(ojo.x-s.x,ojo.z-s.z);
 const alLomo=atan2(ojo.y-chaseY-.35,radio);
 orientarBrazo(ojo,radio,sx,sz,pasillo,dt);
 // Limitar el cabeceo al recuperar el seguimiento junto a un obstáculo.
 if(f.anguloVista!==null&&(!m||m.avance>0)){
   const cambio=inclinacion-f.anguloVista;
   const paso=1.65*dt;
   inclinacion-=sat(cambio-sat(cambio,-paso,paso),-.17,.17)
 }
 f.anguloVista=inclinacion;
 // Conservar las verticales en el pasillo y el estudio. En un picado
 // pronunciado se recupera progresivamente la perspectiva normal.
 const nivel=ease(.12,.85,pasillo+estudio)*ease(.76,.44,abs(inclinacion));
 const angulo=inclinacion*(1-nivel);
 const ux=sin(f.azimut),uz=cos(f.azimut);
 const vista=vec(ojo.x-2*ux*cos(angulo),ojo.y-2*sin(angulo),ojo.z-2*uz*cos(angulo));
 // Corregir sólo la altura en pantalla al nivelar la cámara.
 proyectarCasa(vista,apertura);
 return (Math.tan(alLomo-inclinacion)-Math.tan(alLomo-angulo))/Math.tan(cam.fov*PI/360)
}

function proyectarCasa(vista,apertura){
 cam.lookAt(vista);
 cam.fov=apertura
}
// El norte de la casa siempre queda arriba. El eje +X de la casa se
// proyecta a la derecha y el mando usa la misma referencia al caminar.
function vistaAlta(s){
 const alto=sat(2.42/cam.aspect,2.86,5.55);
 const distancia=6.6;
 cam.position.set(s.x,distancia+.26,s.z+.54);
 cam.lookAt(s.x,.26,s.z);
 cam.fov=360/PI*Math.atan(alto/(2*distancia))
}
// El mismo plano acaba exactamente en la cámara de juego, también en modo libre.
let apertura=null,despertar=false,tiempoOjos=0;
function abrirOjos(dt){
 const s=state;
 tiempoOjos+=min(.1,dt);
 const t=tiempoOjos;
 const salon=chapter==='sofa',finPlano=salon?5.55:4.55;
 const avance=motion?ease(salon?2.75:1.55,finPlano,t):1;
 const abrir=motion?ease(.18,1.22,t)-sin(PI*sat((t-1.25)/.43)):ease(0,.35,t);
 document.body.style.setProperty('--apertura',max(.001,abrir*74)+'dvh');
 if(t<1.38&&motion)board.style.filter='blur('+(4*(1-ease(.42,1.35,t)))+'px)';
 else if(board.style.filter)board.style.filter='';
 const fin=cam.quaternion.clone();
 const ojos=vec(s.x-.21*sin(s.yaw),s.y+.414,s.z-.21*cos(s.yaw));
 const destino=cam.position.clone();
 cam.position.copy(ojos);
 if(salon)cam.lookAt(1.10,1.56,-2.87);
 else cam.lookAt(s.x-2.45*sin(s.yaw),s.y+.71,s.z-2.45*cos(s.yaw));
 cam.quaternion.slerp(fin,avance);
 cam.position.lerp(destino,avance);
 cam.position.y+=.21*sin(PI*avance);
 const angular=salon?sat(360/PI*Math.atan(.253/cam.aspect),46,88):W<H?81:69;
 cam.fov=mix(angular,cam.fov,avance);
 // La cámara sale por encima de las orejas antes de mostrar al gato.
 cat.base.visible=ballShadow.visible=avance>.22;
 if(t>=(motion?finPlano:.35)){
   despertar=false;
   document.body.classList.remove('despertando');
   document.body.style.removeProperty('--apertura');
   controls()
 }
 return avance
}
function positionCamera(dt){
 const s=state,small=W/H<.81;
 const menu=mode==='menu'||mode==='eyes';
 const hero=mode==='eyes',a=hero?0:small?.034:.166;
 const dist=hero?1.01:small?1.994:1.702;

 let offsetX=0,offsetY=0;
 const intro=mode==='play'&&coverT>0;
 if(mode==='play'&&!intro)anexo.seguirGato(cat,wide?0:sin(s.yaw),wide?1:cos(s.yaw));
 const display=mode==='shelf'||mode==='room'||mode==='tray';
 if(tele){
   // Vista elevada desde el salón. En el pasillo miramos a lo largo del corredor.
   const paso=ease(2.42,3.54,-s.z);
   cam.fov=52;
   cam.position.set(s.x+mix(1.42,-2.5,paso),3.62+s.y*.38,s.z+mix(2.46,.3,paso));
   cam.lookAt(s.x,s.y+.32,s.z)
 }else if(mode==='vision'){
   const k=ease(.03,1.52,elapsed);
   const length=1.53;
   cam.position.set(mix(-.83,2.118-length,k),mix(.76,2.02,k),mix(.21,.41,k));
   cam.lookAt(2.118,mix(1.47,2.067,k),.41);
   const extent=mix(max(2.97,1.76/cam.aspect),max(1.22,1.29/cam.aspect),k);
   cam.fov=360/PI*Math.atan(extent/(2*(2.118-cam.position.x)))
 }else if(mode==='compra'){
   anexo.compra.mover(cam,chapter.tiempo(elapsed))
 }else if(mode==='found'){
   const t=orbitTime(elapsed),u=flightTime(elapsed);
   // De tres cuartos se ve cuánto sobresalen los lomos. Mantener el plano
   // durante la llamada y enlazar con el mismo encuadre del vuelo y la vuelta.
   const inicio=estanteria?1-ease(.9,2.88,u):0;
   const wideShot=ease(.31,3.53,u)*(1-ease(6.61,9.25,u))*(1-inicio);
   const cx=.222+.154*sin(t*.739);
   cam.position.set(mix(.538-1.42*inicio,cx,wideShot),mix(1.67+.1*inicio,1.59,wideShot),mix(small?-.687+.97*inicio:-.16,small?2.36:2.68,wideShot));
   cam.lookAt(mix(.72+.26*inicio,.222,wideShot),mix(1.677,.43+state.y*.917,wideShot),mix(-2.987,-.362,wideShot));
   cam.fov=small?65:49
 }else if(mode==='folio'){
   // Se ajusta el zoom al tamaño de las páginas más abajo.
 }else if(mode==='tray'){
   // Las doce posiciones se proyectan sobre la bandeja de la escena.
   const ratio=min(.926*cam.aspect,.541),dist=1.6;
   cam.position.set(trayX,trayY+dist,trayZ+.0001);
   cam.lookAt(trayX,trayY,trayZ);
   cam.fov=360/PI*Math.atan(.378/(dist*ratio))
 }else if(mode==='carta'){
   // Los tres planos comparten el salón y dejan libre el tercio inferior.
   const t=motion?ease(0,chapter===0?3.9:8,elapsed):.5;
   if(chapter===0){
     cam.position.set(.66-.55*t,1.52-.26*t,-1.62+1.18*t);
     cam.lookAt(-.25,.98,2.52);cam.fov=small?68:49
   }else if(chapter===1){
     cam.position.set(-.22+.56*t,1.54-.25*t,1.55-.5*t);
     cam.lookAt(.32,small?.66:1.04,-2.61);cam.fov=small?68:46
   }else{
     cam.position.set(.67-.36*t,1.18,.88+.08*t);
     cam.lookAt(-1.16,small?.69:.79,.66);cam.fov=small?49:42
   }
 }else if(display){
   const view=mode==='room'?chapter:0,amp=sin(elapsed*.42);
   let pos,aim,extent;
   if(view===0){
    pos=[-.29+amp*.082,1.62,small?2.45:1.14];
    aim=[-.013,small?.799:1.31,-2.818];extent=4.88
   }else if(view===1){
    pos=[-1.136+amp*.08,1.665,1.668];aim=[1.196,.96,-1.983];extent=3.62
   }else if(view===2){
    pos=[.264+amp*.03,1.642,-2.632];aim=[.017,.976,2.374];extent=5.164
   }else{
    pos=[.859+amp*.104,2.54,2.243];aim=[-.827,.12,.038];extent=2.932
   }
   cam.position.set(...pos);cam.lookAt(...aim);
   const length=vec(...pos).distanceTo(vec(...aim));
   cam.fov=max(view===3?65:49,min(97,360/PI*Math.atan(extent/(2*length*cam.aspect))))
 }else if(menu||intro){
    const shift=hero?.137:small?.113:-min(.312,.21*cam.aspect);
    const relative=hip();
    const tx=relative.x+shift,ty=hero?.343:small?.594:.405,tz=relative.z+.19;
    const t=menu?0:1-coverT;
    const eye=vec(tx+sin(a)*dist,hero?.539:small?.684:.54,tz+cos(a)*dist);
    const aim=vec(tx,ty,tz);
    if(!intro){
      aim.x-=sin(clock*.35)*.034;
      eye.x+=sin(clock*.35)*.045;
    }
    if(intro){
      const blend=t*t*(3-2*t);
      eye.lerp(vec(s.x,s.y+1.344,s.z+2.172),blend);
      aim.lerp(vec(s.x,s.y+.563,s.z-.295),blend)
    }
    cam.position.copy(eye);cam.lookAt(aim);cam.fov=hero?50:small?51:45
 }else if(mode==='play'&&wide){
    chaseY=s.y;vistaAlta(s)
 }else if(mode==='play'&&automatica){
    chaseY=damp(chaseY,s.y,6,dt);
    offsetY=camaraAutomatica(dt,small)
 }else{
    chaseY=damp(chaseY,s.y,6,dt);
    const fuera=roaming?max(ease(2.12,2.95,s.x),ease(2.26,3.54,-s.z)):0;
    const enPaso=roaming?ease(2.56,3.56,-s.z):0;
    const angle=s.pitch,distance=mix(small?2.36:2.09,small?2.36:2.17,fuera);
    const len=distance*cos(angle),height=distance*sin(angle);
    const cy=cos(s.yaw),sy=sin(s.yaw);
    const tgt=vec(s.x,chaseY+.49,s.z),delta=vec(sy*len,height,cy*len);
    const exposed=sat(max(abs(tgt.x+delta.x)-X,abs(tgt.z+delta.z)-Z)*1.38)*(1-fuera);
    if(exposed>0){delta.y+=exposed*.86;delta.x*=1-exposed*.23;delta.z*=1-exposed*.23}
    const overSofa=(1-ease(-1.28,-.48,tgt.x+delta.x))*(1-ease(1.48,2.25,abs(tgt.z+delta.z-.808)));
    const nearSeat=(1-ease(-1.15,-.61,s.x))*(1-ease(1.57,1.9,abs(s.z-.808)));
    const rise=max(overSofa,nearSeat*.76);
    delta.y=mix(delta.y,max(delta.y,1.93),rise);
    delta.x*=1-rise*.29;delta.z*=1-rise*.29;
    // En el pasillo nos acercamos al girar de lado. En el estudio se
    // eleva el brazo de cámara por encima de los respaldos y las mesas.
    const paso=enPaso*abs(cy);
    delta.x*=1-.18*paso;delta.z*=1-.24*paso;
    delta.y+=.36*paso+fuera*.22;
    if(fuera>0&&s.x>2.2){
      const cerca=ease(3.43,4.52,s.x+delta.x)*(1-ease(1.56,2.78,abs(s.z+delta.z)));
      const nivel=ease(-3.65,-2.62,s.z)*max(cerca,.86*ease(3.77,4.38,s.x)*(1-ease(1.2,1.92,abs(s.z))));
      delta.y=mix(delta.y,max(delta.y,1.87),nivel);
      delta.x*=1-nivel*.15;delta.z*=1-nivel*.15
    }
    cam.position.copy(tgt).add(delta);
    const orientado=nearStation==='vision'&&!wide&&!userLook?ease(.6,.95,-sy)*(1-ease(.5,.91,s.pitch)):0;
    focoArte=damp(focoArte,orientado,7,dt);
    const encuadre=focoArte;
    cam.position.lerp(vec(-.94,1.05,-.4),encuadre);
    // Al volver al pasillo, soltar el tocadiscos antes de cruzar el marco.
    const antePuerta=ease(3.76,3.41,s.x)*ease(-1.88,-2.62,s.z);
    const haciaDisco=nearStation==='vinyl'&&!wide&&!userLook?
      ease(.54,.91,cy)*(1-ease(.4,.71,s.pitch))*ease(4.79,4.35,s.x):0;
    focoDisco=damp(focoDisco,haciaDisco,6,dt);
    const encuadreDisco=focoDisco*(1-antePuerta);
    const mirarDisco=encuadreDisco*ease(-.05,.5,cy);
    const vista=tgt.clone().add(vec(-sy*.52,.31-.23*ease(.24,.74,s.pitch),-cy*.52)).lerp(vec(.85,1.11,.02),encuadre);
    if(fuera){
      vista.y+=fuera*(.17-.12*ease(.24,.74,s.pitch));
      vista.x-=sy*.16*fuera;vista.z-=cy*.16*fuera
    }
    if(fuera>0){
      cam.position.lerp(vec(3.35,1.987,.493),mirarDisco);
      vista.lerp(vec(3.969,1.063,-2.071),mirarDisco)
    }
    const miraMascara=nearStation==='mascara'&&!wide&&!userLook?
      ease(.69,.975,sy)*(1-ease(.42,.85,s.pitch)):0;
    focoMascara=damp(focoMascara,miraMascara,6,dt);
    const retrato=focoMascara;
    cam.position.lerp(vec(-.74,.94,-3.87),retrato);
    vista.lerp(vec(recibidor.kleeX+.505,1.1,recibidor.kleeZ),retrato);
    const cerca=ajustarVista(s,cam.position);
    // Reservar sitio en pantalla para las patas si la cámara está cerca.
    vista.lerp(tgt.clone().add(vec(-sy*.23,.17,-cy*.23)),cerca*(1-encuadre)*(1-encuadreDisco)*.52);
    if(small)vista.y-=.065*fuera*(1-encuadreDisco);
    if(W<H)offsetY=-.233*mirarDisco;
    proyectarCasa(vista,campoDeVision(small))
 }
 if(despertar)offsetY*=abrirOjos(dt);
 function hip(){return vec(.34,0,1.707)}
 cam.zoom=1;
 if(mode==='folio')offsetY=tomeCamera(fastBook?6:elapsed);
 if(mode==='found'){
   const k=panelBlend(elapsed);
   if(k>0){
     const {x,y,diameter}=flightWindow;
     const scale=diameter*2.7*Math.tan(cam.fov*PI/360)/H;
     cam.zoom=mix(1,scale,k);
     offsetX=k*(1-2*x/W);offsetY=k*(2*y/H-1)
   }
 }
 cam.updateProjectionMatrix();
 if(offsetX||offsetY){
  cam.projectionMatrix.elements[8]=offsetX;cam.projectionMatrix.elements[9]=offsetY;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 }
 cam.updateMatrixWorld();
 const interior=(mode==='play'&&!intro)||mode==='compra',mapa=mode==='play'&&wide&&!tele;
 if(mapa||interior&&obstacles.some(o=>o.bottom>s.y+.57*escalaPlaton&&nearBox(o,s.x,s.z,.27)))cam.layers.enable(1);
 else cam.layers.disable(1);
 const autoPasillo=mode==='play'&&automatica&&roaming&&s.z< -1.74&&cam.position.y<3.12;
 const autoEstudio=mode==='play'&&automatica&&roaming&&s.x>2.28&&s.z> -2.87&&cam.position.y<3.12;
 // Al cargar una escena se aplica directamente su visibilidad inicial.
 const jugando=mode==='play'&&!intro;
 const dtVista=jugando&&elapsed>dt&&!despertar?dt:0;
 salon.visible=anexo.mostrar(cam,mode==='compra'?cam.position:s,mapa,clock,interior,autoPasillo,autoEstudio,jugando,dtVista,mode!=='compra');
 for(const [object,k,limit,sign]of walls){
  // Los objetos que sobresalen de la pared también pueden tapar la cámara.
  const airConditioner=limit===Z&&cam.position.y>2.31&&abs(cam.position.x+1.52)<.87;
  const clearance=airConditioner?.54:limit===-X?.25:limit===-Z?.24:.052;
  object.visible=!(mapa&&object.userData.dintel)&&(interior||(cam.position[k]-limit)*sign< -clearance);
  if(limit===-Z)for(const {pivot} of librosVisibles)pivot.visible=object.visible||mode==='found'||mode==='folio'
 }
 ceiling.visible=cam.position.y<3.08;
 fan.visible=cam.position.y<2.64&&mode!=='tray'&&mode!=='found';
 fan.rotation.y=clock*.268;
 trayVase.visible=mode!=='tray';
}
function tickToys(dt){
 const s=state;
 for(let {piece,x,z,a,alt,idx} of floating){
  piece.visible=mode==='play'||z<2||x>1.0;
  const u=clock*.85+idx*1.63,dist=hypot(s.x-x,s.z-z);
  let k=sat((magicAge-dist*.061)*2.65)*sat(magicT*.97);
  k=k*k*(3-2*k);
  piece.position.set(x+k*.195*sin(u),k*(alt+.124*sin(1.63*u)),z+.178*k*cos(u));
  piece.rotation.set(k*.48*sin(u),a+k*(.8+sin(u)),k*.246*cos(u));
  if(!k&&dist<.37&&s.y<.34){let dx=x-s.x,dz=z-s.z;piece.position.x+=dx/max(.01,dist)*(.37-dist);piece.position.z+=dz/max(.01,dist)*(.37-dist)}
 }
 for(let o of balls){
  let b=o.m.position,dx=b.x-s.x,dz=b.z-s.z,len=max(.02,hypot(dx,dz));
  if((len<.304&&s.y<.23||magicAge<.12&&len<2.6)&&mode==='play'){
   o.vx=2.7*dx/len;o.vz=2.7*dz/len
  }
  let x=b.x+o.vx*dt,z=b.z+o.vz*dt;
  if(abs(x)>X-.115||obstacles.some(i=>i.bottom<.16&&nearBox(i,x,b.z,.078)))o.vx*=-.75;else b.x=x;
  if(abs(z)>Z-.115||obstacles.some(i=>i.bottom<.16&&nearBox(i,b.x,z,.078)))o.vz*=-.75;else b.z=z;
  o.m.rotation.x+=dt*o.vz*10;o.m.rotation.z-=dt*o.vx*10;o.vx*=exp(-1.37*dt);o.vz*=exp(-1.37*dt)
 }
 const npcLine=[[.169,-1.472],[.665,.08],[1.178,1.296],[.345,1.727],[.393,.537],[-.693,-.941],[-.111,-1.821]];
 let t=npc.t,id=Math.floor(t)%npcLine.length,T=t%1,l=sat(T/.76);
 const p=npcLine[id],q=npcLine[(id+1)%npcLine.length];
 npc.t+=dt*.32;
 npc.x=mix(p[0],q[0],l);npc.z=mix(p[1],q[1],l);
 npc.a=turn(npc.a,atan2(q[0]-p[0],q[1]-p[1]),sat(dt*6));
 // Dejar sitio a Platón en la zona de paso junto al televisor.
 const rodeo=mode==='play'&&s.x>.3&&s.z<.24&&s.z>-.55?
   .59*(1-ease(.24,.73,hypot(s.x-npc.x,s.z-npc.z))):0;
 friend.base.position.set(npc.x,0,npc.z+rodeo);friend.base.rotation.y=npc.a;
 friend.animate(clock+.76,dt,l>=1?0:.78,0,false,0);
 friendShadow.position.set(npc.x,.008,npc.z+rodeo);friendShadow.rotation.y=npc.a
}
// La huella conserva un tamaño legible aunque cambie la distancia a la cámara.
function huellaResuelta(c,x,y,radio){
 c.save();c.translate(x,y);c.scale(radio/20,radio/20);
 c.globalAlpha=1;
 c.beginPath();c.arc(0,0,19,0,TAU);
 c.fillStyle='#111b2e';c.fill();
 c.lineWidth=3.5;c.strokeStyle='#251a1acc';c.stroke();
 const oro=c.createLinearGradient(0,-18,0,18);
 oro.addColorStop(0,'#fff6c4');oro.addColorStop(.65,'#ffd477');oro.addColorStop(1,'#eaa34b');
 c.lineWidth=1.6;c.strokeStyle=oro;c.stroke();
 c.fillStyle=oro;
 for(const lado of [-1,1]){
   c.beginPath();
   c.ellipse(lado*10.4,-3.6,2.9,4.1,lado*.42,0,TAU);
   c.ellipse(lado*3.9,-9.6,3,4.4,lado*.17,0,TAU);
   c.fill()
 }
 c.beginPath();c.moveTo(0,-3);
 c.bezierCurveTo(-4,-3,-10,5,-10,8);
 c.bezierCurveTo(-10,15,-4,11,0,11);
 c.bezierCurveTo(4,11,10,15,10,8);
 c.bezierCurveTo(10,5,4,-3,0,-3);c.fill();
 c.strokeStyle='#151d30';c.lineWidth=2.5;
 c.beginPath();c.moveTo(-4.3,5.6);c.lineTo(-1.3,8.4);c.lineTo(4.4,2.4);c.stroke();
 c.restore()
}
// Cada trazo se proyecta desde el objeto, incluso al girar la cámara a mano.
function iluminarObjetivo(c,project,halo,star,W,H){
 const id=despertar?'found':objetivoMiau();
 if(!id||guiding||advancing||dialog.open)return;
 const hecho=!despertar&&Noche.resuelto(g,id);
 const t=motion?(despertar?tiempoOjos:clock):0;
 const pulso=.5+.5*cos(t*3.7);
 const fuerza=despertar?ease(1.46,1.71,t)*(1-ease(3.2,4.59,t)):.82+.18*pulso;
 if(!fuerza)return;
 let visible=false;
 const punto=xyz=>project(vec(...xyz));
 function dentro(x,y,r){
   if(!r||x<0||x>W||y<0||y>H)return false;
   visible=true;return true
 }
 c.save();c.lineJoin=c.lineCap='round';c.globalCompositeOperation='source-over';
 function sello(p,lado=0){
   const [u,v,r]=punto(p);
   if(!dentro(u,v,r))return;
   const radio=sat(r*.115,18,23);
   const x=sat(u+lado*radio,radio+3,W-radio-3),y=sat(v,radio+3,H-radio-3);
   halo(x,y,radio*1.95,'#ffb537',.56);
   huellaResuelta(c,x,y,radio)
 }
 function luz(p,radio,alpha,destello=0){
   const [x,y,r]=punto(p);
   if(!dentro(x,y,r))return;
   const a=sat(r*radio,9,min(W,H)*.34);
   halo(x,y,a,'#0074ff',alpha*fuerza);
   if(destello>0){
     halo(x,y,16*destello,'#40dfff',.96*fuerza);
     c.globalAlpha=fuerza;c.fillStyle='#f1ffff';star(x,y,destello*sat(a*.112,3,7))
   }
 }
 function filo(linea,alpha=1,grosor=1){
   c.beginPath();let previo=false;
   for(const p of linea){
     const [x,y,r]=punto(p);
     if(!r||abs(x)>3*W||abs(y)>3*H){previo=false;continue}
     dentro(x,y,r);
     if(previo)c.lineTo(x,y);else c.moveTo(x,y);
     previo=true
   }
   for(const [color,width,k]of [['#005cff',9,.26],['#008cff',4,.82],['#bcfaff',1.45,1]]){
     c.strokeStyle=color;c.lineWidth=grosor*width;c.globalAlpha=alpha*fuerza*k;c.stroke()
   }
 }
 function aro(fn,alpha=1){
   filo(Array.from({length:41},(_,i)=>fn(i*TAU/40)),alpha,.83)
 }
 function marco(x,y,z,w,h){
   const esquina=i=>[x,y+(i>=2?-1:1)*h/2,z+(i===1||i===2?1:-1)*w/2];
   const vertices=[0,1,2,3,0].map(esquina);
   filo(vertices,.94);
   for(let i=0;i<4;i++){
     const a=vertices[i],b=vertices[i+1];
     luz(a,w*.23,.68,.75+.3*sin(t*4+i));
     luz(a.map((v,j)=>mix(v,b[j],(t*.38+.21*i)%1)),w*.18,.7,.9)
   }
 }
 if(id==='vision'){
   // Cada sello pertenece a su cuadro, incluso cuando sólo se ha abierto uno.
   c.save();juzgon?.recortar(c,cam,W,H);
   if(Noche.resuelto(g,'cristo'))sello([2.115,2.18,-.045],-1);
   else marco(2.115,2.148,.027,.154,.217);
   if(Noche.resuelto(g,'robot'))sello([2.115,1.63,.664]);
   else marco(2.115,2.061,.664,.643,.97)
   c.restore()
 }else if(hecho){
   if(id==='premio')sello([5.38,2.03,1.75]);
   else if(id==='vinyl')sello([4.017,1.62,-2.574]);
   else if(id==='mascara')sello([recibidor.kleeX+.004,1.29,recibidor.kleeZ]);
   else sello(intereses[id])
 }else if(id==='found'&&gpu&&c===fxc){
   // La luz se ha dibujado en la propia estantería. Aquí solo queda la
   // indicación lateral para cuando la cámara manual apunta a otro lado.
   for(const x of [.05,1.1,2.16])for(const y of [.13,1.4,2.65])dentro(...punto([x,y,-2.8]))
 }else if(id==='found'){
   // Una única ola en la primera mirada. Al maullar cerca, cada balda
   // conserva su reflejo y los destellos recorren los lomos sin señalar uno.
   const onda=(t-1.48)*1.13;
   for(const [i,y] of [.128,.639,1.152,1.688,2.219].entries()){
     const borde=despertar?sat(onda-.042*i)*2.12+.05:2.17;
     if(borde<=.05)continue;
     filo([[.05,y,-2.81],[borde,y,-2.81]],.72,.88);
     for(let j=0;j<10;j++){
       const x=.14+.214*j;
       if(x>borde)break;
       const k=sin(j*3.9+i*4.3+t*2.35);
       luz([x,y+.16+.046*k,-2.85],.34,.49+.14*k);
       if(j%3===i%3)luz([x,y+.29+.10*k,-2.78],.082,.82,.77+.33*k)
     }
     const x=despertar?borde:.07+2.06*((t*.31+i*.397)%1);
     if(!despertar||borde<2.17){
       luz([x,y+.2,-2.83],.42,.96,1.34);
       filo([[x-.09,y+.002,-2.8],[x,y+.003,-2.8]],1,1.6)
     }
   }
 }else if(id==='mascara'){
   const x=recibidor.kleeX+.004,z=recibidor.kleeZ;
   marco(x,1.74,z,.768,1.04);
   if(!Noche.libre(g)&&!Disco.sonando)for(const dz of [.007,-.086])luz([x,1.899,z+dz],.066,.97,.72+.26*pulso)
 }else if(id==='vinyl'){
   const disco=(u,r)=>[4.017+r*cos(u),1.458+(.204-r)*.64-.23*r*sin(u),-2.574+r*sin(u)];
   luz(disco(0,0),.43,.64);
   for(const r of [.112,.164,.203])aro(a=>disco(a,r),r>.2?1:.6);
   for(let i=0;i<4;i++)luz(disco(i*PI/2+t*1.85,.204),.095,.92,1.22)
 }else if(id==='globo'){
   const esfera=(a,b)=>[5.185-.365*cos(a)*cos(b),.87+.365*sin(b),-.387+.365*sin(a)*cos(b)];
   for(const b of [-.61,0,.61])aro(a=>esfera(a,b),.62);
   for(let i=0;i<3;i++)aro(a=>esfera(i*PI/3+t*.21,a),.52);
   for(let i=0;i<7;i++)luz(esfera(i*2.4+t*.21,.98*sin(i*3.4)),.138,.65,.79+.23*sin(4*t+i))
 }else if(id==='premio'){
   // La luz sigue el canto de la balda y deja las carrocerías a la vista.
   filo([[5.157,2.079,.832],[5.157,2.079,2.182]],.87,1.26);
   const paso=(t*.51)%1;
   luz([5.15,2.082,.844+1.314*paso],.235,.87,1.25);
   for(const [i,y] of [2.396,2.257,2.119].entries()){
     const u=(paso+.24*i)%1;
     luz([5.354,y,1.50+.50*u],.125,.49,i?.65:.93)
   }
 }else if(id==='balcon'){
   for(let i=0;i<36;i++){
     const a=(i*.618+t*.12)%1;
     const x=.04+.77*sin(7.43*i+t*.72),y=.21+a*2.25;
     luz([x,y,2.66+.084*cos(5*i+t)],.18,.72,(.75+.48*sin(t*3+i))*sin(PI*a))
   }
 }
 if(!visible&&!despertar){
   // Con la cámara manual puede quedar a espaldas del jugador.
   const [x,y,z]=intereses[id],p=vec(x,y,z).applyMatrix4(cam.matrixWorldInverse);
   const dx=p.x,dy=p.z>0?.05:-p.y;
   const ang=atan2(dy,dx),a=cos(ang),b=sin(ang);
   const d=min((W*.5-29)/max(abs(a),.001),(H*.5-80)/max(abs(b),.001));
   c.globalAlpha=1;c.globalCompositeOperation='source-over';
   c.translate(W/2+a*d,H/2+b*d);
   if(hecho){
     huellaResuelta(c,0,0,16);
     c.restore();return
   }
   c.rotate(ang);
   c.fillStyle='#072532e6';c.strokeStyle='#8deaff';c.lineWidth=1.5;
   c.beginPath();c.arc(0,0,15,0,TAU);c.fill();c.stroke();
   c.fillStyle='#77dfff';c.translate(2*pulso-1,0);
   c.beginPath();c.moveTo(9,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.lineTo(-5,7);c.fill()
 }
 c.restore()
}
// Con profundidad, el azul queda detrás de las sillas y de Platón.
let iluminacion;
function actualizarBaldas(){
 if(!gpu)return;
 const activa=mode==='play'&&!castRoom&&(despertar?chapter==='sofa'&&motion:
   objetivoMiau()==='found'&&!Noche.resuelto(g,'found'));
 if(activa&&!iluminacion){
   const lienzo=document.createElement('canvas');
   lienzo.width=400;lienzo.height=512;
   const map=new M.CanvasTexture(lienzo);
   map.generateMipmaps=false;map.minFilter=M.LinearFilter;
   const plano=new M.Mesh(new M.PlaneGeometry(2.2,2.816),new M.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
   plano.position.set(1.11,1.408,-2.776);
   salon.add(plano);
   iluminacion={plano,map,ctx:lienzo.getContext('2d'),ultimo:-1}
 }
 if(!iluminacion)return;
 iluminacion.plano.visible=activa;
 if(!activa){iluminacion.ultimo=-1;return}
 if(clock-iluminacion.ultimo<1/30)return;
 iluminacion.ultimo=clock;
 drawEffects(iluminacion.ctx);
 iluminacion.map.needsUpdate=true
}
function drawEffects(baldas=null){
 const c=baldas||fxc,ancho=baldas?c.canvas.width:W,alto=baldas?c.canvas.height:H;
 c.clearRect(0,0,ancho,alto);const s=state,playing=mode==='play';
 const v=vec(),pv=new M.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 function project(p){
   if(baldas)return [(p.x-.01)*ancho/2.2,alto-p.y*alto/2.816,ancho/2.2];
   v.copy(p).applyMatrix4(pv);return [(v.x+1)*W*.5,(1-v.y)*H*.5,v.z>1||v.z< -1?0:H*.5*cam.projectionMatrix.elements[5]/max(.5,cam.position.distanceTo(p))]
 }
 function halo(x,y,r,color,alpha){
   if(r<1||x< -r||x>ancho+r||y< -r||y>alto+r)return;
   const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(.31,color+'6e');grad.addColorStop(1,color+'00');
   c.globalAlpha=alpha;c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x,y,r){
  c.beginPath();c.moveTo(x,y-r*1.35);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.35);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.35);c.fill()
 }
 c.globalCompositeOperation='lighter';
 if(baldas){iluminarObjetivo(c,project,halo,star,ancho,alto);return}
 const lugar=Noche.zona(s.x,s.z);
 for(let l of glows){
   if(Noche.zona(l.p.x,l.p.z)!==lugar&&!wide)continue;
   const [x,y,size]=project(l.p);
   if(size>0)halo(x,y,l.r*size,l.color,l.strength*(.74+.18*sin(2*clock+l.p.x*3)))
 }
 c.fillStyle='#ffdc85';
 for(let p of sparks3){
   if(lugar!=='El salón')break;
   const [x,y,size]=project(vec(p.x+.074*sin(clock+p.t),p.y+.137*cos(clock*1.46+p.t),p.z));
   if(!size)continue;
   c.globalAlpha=.38+.25*sin(p.t+clock*2);
   star(x,y,sat(.011*size,1.06,5))
 }
 if(mode==='found')haloK(c,project,star);
 if(mode==='folio')bookInk(c,project);
 if(playing){
   if(despertar){
     if(chapter==='sofa'&&motion&&!gpu)iluminarObjetivo(c,project,halo,star,W,H);
     return
   }
   if(libroDescubierto()&&lugar==='El salón'&&tome.pivot.visible&&cam.position.z> -2.7){
     const p=tome.pivot.position;
     const [x,y,r]=project(vec(p.x,p.y,p.z+.135));
     if(r){
       const t=motion?clock:0;
       c.save();
       for(const y0 of [-.105,0,.105]){
         halo(x,y+y0*r,.215*r,'#ffb023',.56+.09*sin(t*2.7))
       }
       for(let j=0;j<7;j++){
         const a=j*2.4+t*.81;
         c.fillStyle='#ffe2a3';c.globalAlpha=.7+.3*sin(j*4+t*3);
         star(x+cos(a)*r*.087,y+sin(a)*r*.186,sat(.021*r,2,7))
       }
       c.restore()
     }
   }
   if(magicT>0){
    const t=sat(magicAge*3)*sat(magicT*1.4);
    c.globalCompositeOperation='source-over';c.globalAlpha=.68*t;
    const gradient=c.createRadialGradient(W/2,H*.54,H*.12,W/2,H*.54,Math.max(W,H)*.65);
    gradient.addColorStop(0,'#1c2a5400');gradient.addColorStop(.58,'#1342789c');gradient.addColorStop(1,'#090d41');
    c.fillStyle=gradient;c.fillRect(0,0,W,H);c.globalCompositeOperation='lighter';
    for(let i=0;i<42;i++){
     let a=TAU*i/42+magicAge*1.9,rad=.46+i%5*.19;
     const [u,vv,R]=project(vec(s.x+rad*cos(a),s.y+(.01+((i*.59+magicAge*.56)%1.6)),s.z+rad*sin(a)));
     if(R){
      c.globalAlpha=.55*t;c.fillStyle=i%3?'#7debff':'#ffcd79';star(u,vv,min(9,R*.018))
     }
    }
   }
   if(magicAge<1.46){
    c.globalAlpha=.79*sat(1-magicAge/1.46);
    for(let i=0;i<68;i++){
     let a=TAU*i/68+magicAge*.47,rad=.08+magicAge*(i%2===0?2.18:2.33);
     let [x,y,r]=project(vec(ringCenter.x+sin(a)*rad,ringCenter.y+.075+.34*magicAge+.074*sin(a*7),ringCenter.z+cos(a)*rad));
     c.fillStyle=i%2?'#ffcd7a':'#abedff';if(r)star(x,y,min(11,.033*r))
    }
   }
   iluminarObjetivo(c,project,halo,star,W,H);
   if(g.coordenadas&&!nearStation&&lugar==='El estudio'&&!wide&&cam.position.z> -2.86){
     const [x,y,r]=project(vec(5.185,1.42,-.387));
     if(r>0){
       c.globalAlpha=.72+.27*sin(clock*3);c.fillStyle='#ffdc87';
       star(x,y+sin(clock*2)*4,sat(r*.055,5,14));c.globalAlpha=1
     }
   }
   if(Disco.sonando&&lugar==='El estudio'&&!wide&&cam.position.z> -2.86){
     const [x,y,r]=project(vec(4.017,1.51,-2.574));
     if(r>0)ruidoPunk(c,x,y,sat(r*.58,70,260),clock);
   }
   trailOverlay(c,project)
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
}
let ventana=null,firmamento=null;
function render(now){
 frameId=requestAnimationFrame(render);
 if(document.hidden||dialog.open||Tele.consultando){previous=now;return}
 // La física limita los pasos largos. Las cinemáticas siguen el reloj
 // de la escena incluso si el render tarda más de un paso de simulación.
 const frameTime=max(0,(now-previous)/1000);
 let dt=min(mode==='found'?.25:gpu?.082:.15,frameTime);
 if(mode==='balcon'){
   // No saltar un cruce si el teléfono pierde un fotograma.
   if(dt<(gpu?.015:.026))return;
   dt=min(dt,.055)
 }else if(mode==='premio'){
   if(dt<(gpu?.012:.026))return
 }else if(mode==='compra'){
   // El palacio usa dos cámaras y un reflejo. Limitarlo a unos 30 fps
   // deja margen para las transiciones incluso en pantallas de 90 Hz.
   if(dt<(chapter.enPalacio? .029:gpu? .0095:.026))return
 }else if(mode==='viaje'){
   if(dt<(gpu?.011:.026))return
 }else if(!gpu&&dt<.026||mode!=='play'&&dt<.033)return;
 if(mode==='vision')dt=min(dt,.083);
 // Si se pierde un fotograma al cargar una textura, evitar un salto
 // de la cámara. El carro, la luz y los sonidos comparten este reloj.
 const sceneDt=mode==='compra'?min(frameTime,.085):mode==='viaje'?frameTime:dt;
 previous=now;clock+=dt;elapsed+=sceneDt;
 if(apertura){
   if(apertura.frame(now,W,H))return;
   apertura.cerrar();apertura=null;
   despertar=false;clock=Despertar.duracion;elapsed=0;
   fxc.clearRect(0,0,W,H);document.body.classList.remove('despertando');
   controls()
 }
 if(mode==='compra'&&chapter.proyectar(fxc,now))return;
 if(mode==='viaje'){
   const {world,camera}=vuelo.frame(elapsed,dt,W,H,fxc);
   if(gpu)gpu.render(world,camera);else fallback.render(world,camera);
   return
 }
 if(mode==='premio'){
   const v=chapter.frame(dt,W,H,fxc,frameTime);
   if(v.mundo===scene3){
     salon.visible=anexo.mostrar(v.cam,v.cam.position,!!v.aerea,clock,true);
     for(const [o]of walls)o.visible=true;
     ceiling.visible=!v.aerea;fan.visible=v.cam.position.y<2.53
   }
   if(gpu)gpu.render(v.mundo,v.cam);else fallback.render(v.mundo,v.cam);
   return
 }
 if(mode==='vision'){
   const v=chapter.frame(fxc,W,H,elapsed,clock);
   if(v){
     if(!firmamento){
       firmamento=new M.Scene();firmamento.add(cat.base);board.style.zIndex='1'
     }
     // La cámara apunta a las patas. El desplazamiento de la proyección
     // mantiene el apoyo sobre el astrolabio al subir y bajar la mirada.
     cat.base.visible=true;
     cat.base.position.set(0,0,0);cat.base.rotation.y=PI+v.turn;
     cat.animate(clock,dt,0,0,false,0);
     cat.vigilar(v.gaze,-.64+.035*sin(clock*1.6)-.16*v.reach,v.reach,clock);
     const distancia=3.45;
     cam.position.set(0,distancia*sin(v.pitch),distancia*cos(v.pitch));cam.lookAt(0,0,0);
     cam.fov=360/PI*Math.atan(.79*H/(2*distancia*v.height));cam.zoom=1;
     cam.updateProjectionMatrix();cam.projectionMatrix.elements[9]=2*v.feet/H-1;
     cam.updateMatrixWorld();
     if(gpu)gpu.render(firmamento,cam);else fallback.render(firmamento);
     return
   }
   Object.assign(state,{x:.85,y:0,z:.12,angle:1.5})
 }
 if(mode==='balcon'){
   ventana.frame(dt,clock,W,H);
   if(gpu)gpu.render(ventana.world,cam);else fallback.render(ventana.world);
   return
 }
 petting=max(0,petting-dt*1.55);magicAge+=sceneDt;magicT=max(0,magicT-sceneDt);landing=max(0,landing-dt*6);flourish=max(0,flourish-dt);
 const s=state;
 if(mode==='play'){
   if(coverT>0)coverT=max(0,coverT-dt*.96);
   if((hypot(axes.x,axes.y)>.06||keys.size)&&coverT>0)coverT=0;
   if(despertar)fxc.clearRect(0,0,W,H);
   else if(tele)petting=castRoom.follow(s,frameTime);
   else{
     // El giro afecta al siguiente paso del joystick. Integrarlos juntos
     // evita que la trayectoria en una esquina dependa de los FPS del móvil.
     const steps=Math.ceil(dt*100);
     for(let n=0;n<steps;n++){
       const paso=dt/steps;
       movement(paso);
       avanzarCentrado(paso);
       if(automatica&&!wide)seguimiento.punto=seguirRumbo(paso)
     }
   }
 }
 if(mode==='found')levity();
 if(mode==='folio')openTome(fastBook?6:elapsed);

 cat.base.visible=ballShadow.visible=!['folio','compra'].includes(mode);
 if(mode==='play'&&!castRoom&&!despertar){
   if(g.gestos)avanzarGesto(min(.2,frameTime));
   accionesCercanas(sceneDt)
 }
 const exhibit=mode==='shelf'||mode==='room'||mode==='carta';
 if(exhibit){
   if(mode==='carta'){s.x=-1.297;s.y=.561;s.z=.643;s.angle=1.419}
   else if(mode==='room'&&chapter>=2){s.x=-1.297;s.y=.561;s.z=chapter===2?1.104:.643;s.angle=chapter===2?PI+.17:1.419}
   else{s.x=.616;s.y=.574;s.z=-1.789;s.angle=.61}
 }
 if(mode==='tray'){s.x=.722;s.z=-1.864;s.y=.571}
 const realSpeed=hypot(s.vx,s.vz),title=mode==='menu'||mode==='eyes';
 cat.base.position.set(s.x,s.y-.024*landing,s.z);cat.base.rotation.y=title?.57:mix(s.angle,.57,coverT);
 const escucha=avisoSalida?avisoSalida.t-avisoSalida.sonido:-1;
 const pasos=motion&&escucha>.18&&escucha<.94?1.06*sin(PI*(escucha-.18)/.76):0;
 cat.animate(clock,dt,title?0:max(realSpeed,pasos),s.vy,title||exhibit||mode==='found'||coverT>.68,petting);
 if(motion&&escucha>=0&&escucha<1.34)cat.escuchar(escucha,Math.sign(avisoSalida.giro));
 if(mode==='play'&&!despertar){
   if(!castRoom)mirarObjeto(dt,realSpeed);
   reposo(min(.25,frameTime),realSpeed);
 }
 ballShadow.position.set(cat.base.position.x,support()+.009,cat.base.position.z);friend.base.visible=friendShadow.visible=mode==='play';ballShadow.rotation.y=cat.base.rotation.y;ballShadow.scale.setScalar(cat.base.scale.x*(1.11-.27*sat(s.y-support())));
 if(mode==='carta'&&chapter===2){
   // Baja la cola y levanta la mirada hacia quien está leyendo.
   const mira=motion?ease(.6,1.7,elapsed):1;
   cat.vigilar(mix(-.59,.01,mira),mix(.11,-.14,mira),0,clock)
 }
 if(mode==='vision')cat.vigilar(-.1,-.84,0,clock);
 tickToys(dt);arcana();
 positionCamera(sceneDt);
 if(juzgon){
   const salonActivo=mode==='play'&&!despertar&&Noche.zona(s.x,s.z)==='El salón';
   const seleccionado=salonActivo&&!wide&&!guiding&&!advancing&&objetivoMiau()==='vision';
   juzgon.actualizar(dt,clock,cam,s,salonActivo,seleccionado,Noche.resuelto(g,'robot'),mode==='vision')
 }
 if(estanteria&&mode==='play'&&!despertar&&!guiding){
   estanteria.explorar(dt,s,cat.base.rotation.y+cat.skull.rotation.y,cam,!wide,adelantoLibro())
 }
 if(mode==='play'&&!despertar&&!guiding){
   anexo.coleccion.explorar(dt,s,cat.base.rotation.y+cat.skull.rotation.y,cam,!wide)
 }
 actualizarBaldas();
 if(!tele)espejos.dibujar(scene3,cam,clock);
 // La transparencia sólo afecta a la cámara de juego, nunca a los espejos.
 anexo.aplicarFundidos();
 try{if(gpu)gpu.render(scene3,cam);else fallback.render()}
 finally{anexo.restaurarFundidos()}
 if(castRoom)castRoom.draw(now,s,petting,gpu,board);
 if(tele)return;
 if(mode==='compra'){
   fxc.clearRect(0,0,W,H);chapter.frame(fxc,W,H,cam,anexo.compra,elapsed)
 }else drawEffects()
}


let loaded=false,unbind=null;
function controls(){
 const pad=$('#joy'),knob=$('#knob'),view=$('#orbit');
 mostrarGesto();
 const abort=new AbortController(),on=(node,event,callback)=>node.addEventListener(event,callback,{signal:abort.signal});
 let drive=null,look=null,px=0,py=0,inicioToque=0,toque=null;
 // Guardar el centro al apoyar el dedo. Un toque sobre una flecha
 // sigue dando toda la velocidad. Cerca del centro se tolera el desvío.
 let origenX,origenY,radio;
 function moveStick(e){
   if(e.pointerId!==drive)return;
   const dx=e.clientX-origenX,dy=e.clientY-origenY,d=hypot(dx,dy);
   const u=sat((d/radio-.18)/.82),velocidad=u*(.68+.32*u);
   axes.x=d?dx/d*velocidad:0;axes.y=d?dy/d*velocidad:0;
   const escala=velocidad?radio*u/d:0;
   knob.style.transform=`translate(${dx*escala}px,${dy*escala}px)`
 }
 function clearPad(){
   drive=null;axes.x=axes.y=0;
   knob.style.transform=pad.style.transform=''
 }
 on(pad,'pointerdown',e=>{
   if(drive!==null||e.button!==0||!enabled||guiding||advancing)return;
   e.preventDefault();drive=e.pointerId;pad.setPointerCapture(drive);
   const r=pad.getBoundingClientRect();
   const x=r.left+r.width/2,y=r.top+r.height/2;
   const dx=e.clientX-x,dy=e.clientY-y,d=hypot(dx,dy);
   radio=r.width*.312;
   // En el margen invisible, empezar un arrastre desde el punto de contacto.
   const k=d>r.width*.5?1:.6*ease(.7,.19,d/radio);
   origenX=x+dx*k;origenY=y+dy*k;
   pad.style.transform=`translate(${sat(dx*k,-12,16)}px,${sat(dy*k,-19,12)}px)`;
   moveStick(e);init()
 });
 on(pad,'pointermove',moveStick);
 for(let n of ['pointerup','pointercancel','lostpointercapture'])on(pad,n,e=>{if(e.pointerId===drive)clearPad()});
 on(view,'pointerdown',e=>{
   if(wide||look!==null||guiding||advancing||!enabled||e.button!==0)return;
   inicioToque=e.timeStamp;
   px=e.clientX;py=e.clientY;look=e.pointerId;
   view.setPointerCapture(look);init()
 });
 on(view,'pointermove',e=>{
   if(e.pointerId!==look||wide||guiding||advancing||!enabled)return;
   const dx=e.clientX-px,dy=e.clientY-py;
   if(!userLook&&hypot(dx,dy)<(e.pointerType==='touch'?7:3))return;
   userLook=true;
   girarVista(-dx*4.4/min(780,W),dy*2.5/H);
   px=e.clientX;py=e.clientY
 });
 // Sólo dos toques breves y próximos en la escena. El joystick puede
 // seguir pulsado con el otro dedo. Un arrastre o cancelación rompe la serie.
 function soltarVista(e){
   const previo=toque;
   toque=null;
   if(e?.type==='pointerup'&&!userLook&&!wide&&enabled&&!guiding&&!advancing&&
      !despertar&&!dialog.open&&!Tele.consultando&&e.timeStamp-inicioToque<230&&
      hypot(e.clientX-px,e.clientY-py)<10){
     if(previo&&inicioToque-previo.t<320&&previo.tipo===e.pointerType&&hypot(px-previo.x,py-previo.y)<40){
       centrarVista()
     }else toque={x:px,y:py,t:e.timeStamp,tipo:e.pointerType}
   }
   look=null;userLook=false
 }
 for(const n of ['pointerup','pointercancel','lostpointercapture']){
   on(view,n,e=>{if(e.pointerId===look)soltarVista(e)})
 }
 // El mapa se consulta con un toque. Pausar la marcha y la cámara
 // hasta que la tele confirme el cierre o se pierda la conexión.
 const mapa=$('#mapaTV'),aviso=$('#consultaTV'),cerrar=$('#cerrarMapa');
 // Tras arrastrar la vista o con el otro pulgar en el mando, Android
 // puede entregar ambos eventos de puntero y omitir el click. Dar
 // prioridad al click nativo y recuperar solo un toque en el mismo botón.
 for(const boton of [$('#centrar'),$('#vistaAlta'),$('#miaow'),$('#tools [data-a=menu]'),mapa,cerrar]){
   if(!boton)continue;
   let inicio=null,pendiente;
   on(boton,'pointerdown',e=>{
     if(e.pointerType==='touch')inicio={id:e.pointerId,x:e.clientX,y:e.clientY}
   });
   on(boton,'pointercancel',()=>{inicio=null});
   on(boton,'pointerup',e=>{
     if(inicio?.id!==e.pointerId)return;
     const {x,y}=inicio;
     inicio=null;
     if(hypot(e.clientX-x,e.clientY-y)>12||!boton.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
     clearTimeout(pendiente);
     pendiente=setTimeout(()=>{
       if(!abort.signal.aborted&&!dialog.open&&!document.hidden&&boton.isConnected&&
          boton.contains(document.elementFromPoint(x,y)))boton.click()
     },100)
   });
   on(boton,'click',()=>clearTimeout(pendiente))
 }
 const bloqueables=[$('#centrar'),$('#vistaAlta'),$('#tools'),pad,view,$('.moves')];
 function estadoPlano(fase){
   if(!mapa.isConnected)return;
   aviso.hidden=!fase;
   document.body.classList.toggle('conPlano',!!fase);
   for(const el of bloqueables)el.inert=!!fase;
   mapa.setAttribute('aria-pressed',String(!!fase&&fase!=='cerrando'));
   mapa.setAttribute('aria-label',fase?'Cerrar el mapa':Oriente.activo||!Tele.conectada?'Mapa de la casa':'Ver el mapa en la tele');
   if(!fase){previous=performance.now();return}
   const texto=fase==='visible'?'Mostrando el mapa en la tele':fase==='cerrando'?'Volviendo con Platón…':'Abriendo el mapa en la tele…';
   const h=aviso.querySelector('h2');
   if(h.textContent!==texto)h.textContent=texto;
   cerrar.hidden=fase==='cerrando'
 }
 on(mapa,'click',()=>{
   if(Tele.consultando){Tele.ocultarPlano();return}
   if(dialog.open||despertar||guiding||advancing||!enabled)return;
   keys.clear();clearPad();soltarVista();
   state.vx=state.vz=0;
   Tele.abrirPlano(Noche.plano(g,state.x,state.z),estadoPlano)
 });
 on(cerrar,'click',Tele.ocultarPlano);
 // Un bloqueo de pantalla no debe interrumpir el vídeo en la tele.
 const ocultarMapa=()=>{if(!Tele.enMensaje)Tele.ocultarPlano()};
 on(window,'blur',ocultarMapa);
 on(window,'pagehide',Tele.ocultarPlano);
 on(document,'visibilitychange',()=>{if(document.hidden)ocultarMapa()});
 function alternarAltura(){
   if(guiding||advancing||!enabled||Tele.consultando)return;
   soltarVista();clearPad();
   cambiarCamara(wide?(automatica?'auto':'libre'):'arriba')
 }
 on($('#vistaAlta'),'click',alternarAltura);
 on($('#centrar'),'click',()=>{
   if(wide||guiding||advancing||!enabled||Tele.consultando)return;
   soltarVista();centrarVista()
 });
 // Cambiar de escena al soltar para no pulsar un control de la siguiente.
 on($('#miaow'),'click',()=>{init();meow()});
 const salto=$('#leap');
 on(salto,'pointerdown',e=>{e.preventDefault();init();jump()});
 on(salto,'click',e=>{if(e.detail===0)jump()});
 on(window,'keydown',e=>{
   if(Tele.consultando){
     if(e.code==='Escape'){e.preventDefault();Tele.ocultarPlano()}
     return
   }
   if(e.target.closest?.('button')&&(e.code==='Space'||e.code==='Enter'))return;
   if(dialog.open||!enabled)return;
   if(['Space','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.code))e.preventDefault();
   keys.add(e.code);if(!e.repeat){if(e.code==='Space')jump();if(e.code==='KeyM')meow();if(e.code==='KeyV')alternarAltura()}
 });
 on(window,'keyup',e=>keys.delete(e.code));
 on(window,'blur',()=>{keys.clear();clearPad();soltarVista()});
 on(document,'visibilitychange',()=>{keys.clear();clearPad();soltarVista();stash()});
 unbind=()=>{
   Tele.ocultarPlano();estadoPlano('');
   abort.abort();keys.clear();clearPad();userLook=false
 }
}
function montarCasa(){
 espejos=Espejos.crear(M,gpu,software);
 const tapiceria=Tapiceria.crear(M,gpu);
 architecture(tapiceria);props();
 librosVisibles=libraryAir.concat(gruposBaldas);
 salon=new M.Group();
 for(const obj of [...scene3.children])if(obj!==ballShadow)salon.add(obj);
 scene3.add(salon);
 anexo=Ampliacion.crear({M,Model,tapiceria,group,scene3,block,shadow,glow,occlusion,gpu,vec,espejos,muroFachada});
 tabiques.push(...Ampliacion.salientes);
 floor();
 espejos.preparar([salon,ceiling,fan,...walls.map(w=>w[0]),...librosVisibles.map(l=>l.pivot),
    ...occlusion.map(o=>o[0]),...anexo.interiores])
}
let vuelo;
function start(kind,num=0,desdeArriba=false){
 if(!loaded){
  renderer();montarCasa();cat=kitten();rastro(cat.base);friend=kitten(true);friend.base.scale.setScalar(.78);salon.add(friend.base);loaded=true
 }
 cam.layers.disable(1);
 tome.pivot.position.z=tome.home.z+(kind==='play'?adelantoLibro():0);
 petTime=0;cat.base.rotation.set(0,0,0);mode=kind;guiding=null;chapter=num;roaming=mode==='play'&&!!g.roam;elapsed=0;enabled=true;flourish=0;petting=0;reset();coverT=0;
 if(kind!=='vision')juzgon?.reposo();
 cat.base.scale.setScalar(mode==='play'||mode==='vision'||mode==='compra'?escalaPlaton:1);
 margenMiau=atencion=0;estanciaMiau=null;
 if(mode==='premio')chapter.iniciar({M,Model,vec,scene3,maqueta:anexo.maqueta,coleccion:anexo.coleccion,kitten,
   apartar(){
     // El circuito utiliza los mismos muebles que la exploración. Sólo se
     // despeja el suelo durante la carrera y se recupera al desmontarla.
     const objetos=[anexo.maqueta,cat.base,ballShadow,friend.base,friendShadow,
       ...balls.map(b=>b.m),...floating.map(b=>b.piece)];
     const antes=objetos.map(o=>o.visible);
     for(const o of objetos)o.visible=false;
     const sofa=scene3.getObjectByName('sofa'),altura=sofa.position.y;
     sofa.position.y+=.117;
     return ()=>{sofa.position.y=altura;objetos.forEach((o,i)=>o.visible=antes[i])}
   }});
 const stage=$('#immersive');stage.append(board,fx);size();
 if(mode==='compra'&&admitePalacio()&&chapter.animada){
   chapter.iniciar({gpu,Model,group,casa:scene3,salon,anexo,ceiling,fan,walls,lowMesh,balls,
     ocultar:[friend.base,friendShadow,ballShadow],paseo:cat,kitten,mat})
 }
 if(mode==='viaje'){
   const entorno={M,Model,group,vec,ease,mix,sat};
   vuelo=Florencia.crear(entorno,cat,num);
 }
 if(mode==='balcon'){
   fxc.clearRect(0,0,W,H);
   ventana=Ventana.crear({M,Model,group,vec,cam,cat,ease,mix,sat,sofa:scene3.getObjectByName('sofa')},num)
 }
 if(mode==='play'){

   if(g.avatar){
     Object.assign(state,g.avatar);
     // Partidas anteriores a la ampliación del armario.
     if(state.z>1.26&&state.x>2.28&&state.x<frenteArmario+.032+radioPaso)state.x=frenteArmario+.19;
     state.y=floorAt(state.x,state.y,state.z,.06);
   }else{state.yaw=.59;state.angle=state.yaw+PI}
   let tipo='auto';
   if(!castRoom)try{tipo=localStorage.getItem(clave+'-camara')||tipo}catch{}
   automatica=tipo!=='libre';
   setMap(desdeArriba||tipo==='arriba');
   focoMascara=Noche.station(state.x,state.z)==='mascara'&&roaming?ease(.69,.975,sin(state.yaw)):0;
   focoDisco=Noche.station(state.x,state.z)==='vinyl'&&roaming?ease(.54,.91,cos(state.yaw))*ease(4.79,4.35,state.x):0;
   focoArte=Noche.station(state.x,state.z)==='vision'&&roaming?ease(.6,.95,-sin(state.yaw)):0;
   despertar=num==='despertar'||num==='universo';tiempoOjos=0;
   chaseY=state.y;
   if(num==='universo'&&!castRoom){
     // El mismo encuadre que al soltar la cámara manual sobre el respaldo.
     // Se suaviza al caminar sin cambiar la preferencia del jugador.
     if(automatica&&!wide)seguimiento.manual={avance:0,peso:1,vertical:-.125,margen:W/H<.81?.263:.198,ajuste:0};
     npc.t=0;npc.a=.32;
     if(motion){
       cat.base.position.set(state.x,state.y,state.z);
       cat.base.rotation.y=state.angle;
       cat.animate(0,0,0,0,false,0);
       despertar=false;positionCamera(0);despertar=true;
       const final=cam.clone();
       function prepararFondo(){
         despertar=false;positionCamera(0);despertar=true;
         cat.animate(Despertar.duracion,0,0,0,false,0);
         ballShadow.position.set(state.x,state.y+.009,state.z);
         ballShadow.rotation.y=state.angle;ballShadow.scale.setScalar(.94);
         friend.base.visible=friendShadow.visible=false;
         espejos.dibujar(scene3,cam,Despertar.duracion);
         if(gpu)gpu.render(scene3,cam);else fallback.render()
       }
       apertura=Despertar.reproducir({gpu,cam,final,scene3,salon,anexo,cat,state,ballShadow,
         friend,friendShadow,fxc,Model,group,mat,librosVisibles,libraryAir,ceiling,fan,walls,
         lowMesh,espejos,vec,prepararFondo})
     }
   }
   if(!tele&&!despertar)controls();

 }
 const syncClock=()=>{previous=performance.now()};
 document.addEventListener('visibilitychange',syncClock);
 resizeWorld=size;previous=performance.now()-50;render(performance.now());
 return ()=>{
   document.removeEventListener('visibilitychange',syncClock);
   cancelAnimationFrame(frameId);
   if(despertar){
     apertura?.cerrar();apertura=null;
     despertar=false;board.style.filter='';
     document.body.classList.remove('despertando');
     document.body.style.removeProperty('--apertura')
   }
   avisoSalida?.voz.cerrar();avisoSalida=null;retenido=false;
   if(unbind){unbind();unbind=null}
   if(mode==='viaje'){
     scene3.add(cat.base);cat.base.scale.setScalar(1);cat.base.rotation.set(0,0,0,'XYZ');
     cat.planear(0,0,0);vuelo.dispose();vuelo=null
   }
   if(mode==='vision'){scene3.add(cat.base);firmamento=null;board.style.zIndex=''}
   if(mode==='balcon'){
     scene3.add(cat.base);cat.base.scale.setScalar(1);
     ventana.dispose();ventana=null
   }
   if(mode==='compra')anexo.compra.cerrar();
   if(mode==='play'||mode==='premio')anexo.coleccion.reposo();
   if(mode==='play'||mode==='found')estanteria?.guardar();
   if(mode==='found'||mode==='folio')shelve();
   if(iluminacion)iluminacion.plano.visible=false;
   mode='off';board.remove();fx.remove();resizeWorld=null
 }
}
function caress(){petting=1;purr()}
function admitePalacio(){
 return motion&&typeof Palacio!=='undefined'&&!!gpu&&(gpu.capabilities.isWebGL2||gpu.extensions.has('ANGLE_instanced_arrays'))
}
return {get admitePalacio(){return admitePalacio()},start,caress,stash,guide,cambiarCamara,get paseando(){return mode==='play'&&!despertar&&!guiding&&!avisoSalida&&enabled},get automatica(){return automatica},get cenital(){return wide}}
})();
