// Generado con node receiver/modelo.mjs a partir de mundo.js
function createCat(){
const M=THREE,{PI,sin,cos,min,max,abs,sqrt,hypot,atan2,exp}=Math,TAU=PI*2;
const vec=(x=0,y=0,z=0)=>new M.Vector3(x,y,z),sat=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt)),turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u;
let seed=98418;
function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const scene3=new M.Scene(),cam=new M.PerspectiveCamera(54,1,.045,30);
M.ColorManagement.enabled=false;
const mat=new M.MeshBasicMaterial({vertexColors:true,side:M.DoubleSide});
const background=0x000000;
scene3.background=new M.Color(background);
function software(canvas){
 const ctx=canvas?.getContext('2d',{alpha:true}),vp=new M.Matrix4(),mvp=new M.Matrix4();
 let W,H,halfX,halfY,pix,buf,depth,near=.045,vidrio,screen=new Float32Array(500000);
 const pendientes=[];
 let silueta=false;
 function resize(w,h){
   W=w;H=h;halfX=w/2;halfY=h/2;
   if(canvas){
    canvas.width=w;canvas.height=h;
    pix=ctx.createImageData(w,h);buf=new Uint32Array(pix.data.buffer)
   }else buf=new Uint32Array(w*h);
   depth=new Float32Array(w*h)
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
   if(vidrio){
     // En el cristal interpolamos u/z y v/z. La corrección de perspectiva
     // mantiene el reflejo estable al mirar de lado o acercarse al marco.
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
       if(vidrio){
        const i=sat(Math.floor((ar+u*rr+v*sr)/z),0,vidrio.w-1);
        const j=sat(Math.floor((ag+u*rg+v*sg)/z),0,vidrio.h-1);
        const pixel=vidrio.buf[j*vidrio.w+i];
        buf[index]=0xff000000|(((pixel>>16&255)*.984)<<16)|(((pixel>>8&255)*.945)<<8)|((pixel&255)*.914)
       }else buf[index]=0xff000000|((ab+u*rb+v*sb)<<16)|((ag+u*rg+v*sg)<<8)|(ar+u*rr+v*sr)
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
  vidrio=node.userData.espejo;
  const geo=node.geometry,P=geo.attributes.position.array,C=geo.attributes.color?.array,I=geo.index.array;
  const uv=vidrio&&geo.attributes.uv.array;
  const e=mvp.multiplyMatrices(vp,node.matrixWorld).elements;
  if(screen.length<P.length*3)screen=new Float32Array(P.length*3);
  const a=screen;
  for(let i=0,j=0;i<P.length;i+=3,j+=8){
   let x=P[i],y=P[i+1],z=P[i+2];
   const tx=e[0]*x+e[4]*y+e[8]*z+e[12],ty=e[1]*x+e[5]*y+e[9]*z+e[13],tz=e[3]*x+e[7]*y+e[11]*z+e[15];
   a[j]=tx;a[j+1]=ty;a[j+2]=tz;
   if(vidrio){
    a[j+3]=uv[j/4]*vidrio.w;a[j+4]=(1-uv[j/4+1])*vidrio.h;a[j+5]=0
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
  depth.fill(0);buf.fill(world.background?0xff000000:0);world.updateMatrixWorld();camera.updateMatrixWorld();
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(vp);
  // Mismo orden que en WebGL. Primero la habitación, luego la marca
  // que queda detrás de un tablero y finalmente las partes visibles.
  world.traverseVisible(o=>{
    if(!o.isMesh||!camera.layers.test(o.layers))return;
    if(o.renderOrder===2)pendientes.push(o);
    else {silueta=o.renderOrder===1;paint(o)}
  });
  silueta=false;
  for(const o of pendientes)paint(o);
  pendientes.length=0;
  if(ctx)ctx.putImageData(pix,0,0);else return {buf,w:W,h:H}
 }}
}

const group=(root,x=0,y=0,z=0)=>{const a=new M.Group();root.add(a);a.position.set(x,y,z);return a};
const hex=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255];

function light(col,x,y,z,nx,ny,nz,bake){
 const rgb=Array.isArray(col)?col:hex(col);
 if(bake===2)return rgb;
 const warm=.62;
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



const fur=0xfff3df,maskFur=0x392c32,backFur=0x46363a,black=0x201c2b;
function kitten(other=false){
 const base=group(scene3),rib=group(base,0,.319,0),skull=group(rib,0,.144,.247),legs=[],tail=[],eyes=[],earParts=[];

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

 const parpados=[];
 if(!other)for(const ojo of eyes){
   const linea=new Model(2);
   const p=i=>[i*.01,.0011*i*i-.009,.021-.0005*i*i];
   for(let i=-4;i<4;i++)linea.rod(p(i),p(i+1),.005,.005,0x0b0913,6);
   const cerrado=linea.mesh(skull);
   cerrado.position.copy(ojo.position);cerrado.rotation.copy(ojo.rotation);
   cerrado.visible=false;parpados.push(cerrado)
 }

 return {skull,eyes,earParts,parpados};}
function ease(a,b,t){const p=sat((t-a)/(b-a));return p*p*(3-2*p)}

return {scene3,cam,software,k:kitten()};}