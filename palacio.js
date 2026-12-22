'use strict';
// El palacio comparte el contexto WebGL de la casa. El instante cero
// de la coreografía es la reverencia, tras seis segundos de diálogo.
function montarPalacio({gpu,Model,group,casa,salon,anexo,ceiling,fan,walls,lowMesh,balls,ocultar,paseo,kitten,mat}){
 const T=THREE,{PI,sin,cos,min,max,sqrt,abs,pow,exp,atan,tan,hypot}=Math,TAU=2*PI;
 const clamp=x=>max(0,min(1,x)),L=(a,b,k)=>a+(b-a)*k;
 function S(a,b,x){const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const pulse=(a,b,c,d,x)=>S(a,b,x)-S(c,d,x);
 let seed=341,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const cam=new T.PerspectiveCamera(54,1,.045,124);
 const mundo=new T.Scene(),nave=group(mundo),santuario=group(mundo),fondo=group(mundo);
 const azul=0x172b48,oro=0xf3b65e,sol=0xffe6a3,bronce=0xab552d,sombra=0x462235,teal=0x48ded7;
 const point=(o,x=0,y=0,z=0)=>{o.position.set(x,y,z);return o};
 const nuevo=(pad,g,m,...p)=>{const a=point(new T.Mesh(g,m),...p);pad.add(a);return a};
 const plano=(pad,w,h,m,...p)=>nuevo(pad,new T.PlaneGeometry(w,h),m,...p);
 const mate=(color,map,extra)=>new T.MeshBasicMaterial({color,map:map||null,side:T.DoubleSide,...extra});
 function hoja(w,h,pintar){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const d=c.getContext('2d');pintar?.(d,w,h);return c
 }
 function tex(canvas){const m=new T.CanvasTexture(canvas);m.anisotropy=2;return m}
 function degradado(g,...cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 function halo(c,x,y,rx,ry,col,l=1){
  if(l<=.001||rx<=0||ry<=0)return;
  c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=min(1,l);
  const a=c.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,col);a.addColorStop(.24,col+'9c');a.addColorStop(.56,col+'32');a.addColorStop(1,col+'00');
  c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore()
 }
 const brillo=tex(hoja(192,192,c=>halo(c,96,96,96,96,'#ffffff')));
 function luz(p,x,y,z,w,h,color,alpha=1,map=brillo){
  const a=point(new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false,fog:false})),x,y,z);
  a.scale.set(w,h,1);p.add(a);return a
 }
 const noche=0x070e22;mundo.background=new T.Color(noche);
 mundo.fog=new T.FogExp2(0x12304e,.022);
 function tela(k,c1,c2){
   const pal=hoja(512,1024,(c,w,h)=>{
     const g=degradado(c.createLinearGradient(0,0,0,h),c1,c2,c1,'#180f23');
     c.fillStyle=g;c.fillRect(0,0,w,h);
     c.globalCompositeOperation='multiply';
     for(let i=0;i<w;i++){
       let v=.38+.25*cos(i*.075)+.11*sin(i*.158)+.24*sin(i*.011)+.07*rand();
       c.fillStyle='rgba(25,6,40,'+clamp(.19+v*.85)+')';c.fillRect(i,0,1,h)
     }
     c.globalCompositeOperation='source-over';
     c.strokeStyle='#ffdc8d';c.fillStyle='#ffbd60';
     for(const i of [9,20,w-18,w-10])c.fillRect(i,0,2,h);
     for(const v of [10,23,69])c.fillRect(0,h-v,w,4);
     for(let x=0;x<w;x+=32){
       c.beginPath();c.moveTo(x,h-25);c.lineTo(x+16,h-65);c.lineTo(x+32,h-25);c.stroke();
       c.fillRect(x+14,h-48,4,21)
     }
   });
   const geom=new T.PlaneGeometry(1,1,44,12),p=geom.attributes.position;
   for(let i=0;i<p.count;i++){
    const u=p.getX(i)+.5,v=p.getY(i)+.5,k=sin(u*37+v*.53);
    p.setXYZ(i,(u-.5)*(1-.59*sin(PI*pow(v,.7)))+.17*sin(PI*v),v+.043*(1-v)*(k*.29+sin(u*3.1)),.06*k+.025*cos(u*18)+.035*sin(v*8))
   }
   const o=new T.Mesh(geom,mate(0xffffff,tex(pal)));
   return o
 }
 // Bóveda abierta. La Vía Láctea y el cielo son continuos al girar.
 function firmamento(){
  const cn=hoja(3072,1024,(d,w,h)=>{
   d.fillStyle=degradado(d.createLinearGradient(0,0,0,h),'#03091e','#0f1741','#155983','#df8876');d.fillRect(0,0,w,h);
   d.globalCompositeOperation='lighter';
   for(let i=0;i<850;i++){
    const x=rand()*w,y=h*(.48+.18*sin(2*TAU*x/w)+.06*cos(5*TAU*x/w)+.26*(rand()-.5));
    const r=28+105*rand();halo(d,x,y,r*1.35,r,i%3?'#32499b':'#850c47',.055)
   }
   for(let i=0;i<6400;i++){
    let x=rand()*w,y=rand()*h,r=rand()**5*1.15+.28;
    d.globalAlpha=rand()*.65+.16;d.fillStyle=i%4?'#fce5cc':'#96efff';d.beginPath();d.arc(x,y,r,0,TAU);d.fill();
    if(i%24===0){halo(d,x,y,10*r,10*r,'#77cbee',.5);d.fillRect(x-.4,y-4*r,.8,8*r);d.fillRect(x-3*r,y-.38,6*r,.76)}
   }
  });
  const a=tex(cn);a.wrapS=T.RepeatWrapping;
  const sky=nuevo(fondo,new T.SphereGeometry(102,72,48,0,TAU,0,PI*.62),mate(0xffffff,a,{fog:false,depthWrite:false,side:T.BackSide}));
  sky.renderOrder=-300;
  return sky
 }
 const cielo=firmamento();
 function vcol(col,k){return [min(1,(col>>16)*k/255),min(1,((col>>8)&255)*k/255),min(1,(col&255)*k/255)]}
 // Piedras de sección variable con luz cálida reflejada en el bisel.
 function torno(m,x,z,secc,n=32,acanalado=false){
  for(let j=0;j<secc.length;j++){
    const [y,r,col,s=1]=secc[j];
    for(let i=0;i<n;i++){
      const a=i*TAU/n,w=r*(acanalado&&(i%4===0)?.957:1);
      const k=(.62+.21*cos(a+.53)+.43*pow(abs(sin(a+.81)),10)+.14*cos(3*a+.26))*(acanalado?.81+.19*cos(a*n/4+.77):1);
      let h=m.vert(x+w*sin(a),y,z+w*cos(a),vcol(col,s*k)),b=i===n-1?h+1-n:h+1;
      if(j)m.face(h-n,b-n,b,h)
    }
  }
 }
 function varilla(m,p,q,r,col,n=5){m.rod(p,q,r,r,col,n)}
 function monolito(){
   const a=new Model(2);
   for(const [y,h,r,col]of [[.17,.34,.97,0x20314d],[.37,.065,.982,oro],[.55,.29,.813,0x395069],[.74,.07,.87,sol]])a.wall(0,y,0,r*2,h,r*2,col,.024);
   torno(a,0,0,[[.75,.91,bronce],[.91,.88,oro],[.97,.71,sol],[1.06,.69,bronce],[1.16,.71,sol],[1.23,.56,oro],
    [1.32,.56,0x8c7371],[3.1,.55,0xf5c794],[6.5,.51,0x8c8390],[9.6,.47,0x849fbb],[10.45,.52,0xc3b599]],64,true);
   torno(a,0,0,[[1.31,.58,bronce],[1.37,.61,sol],[1.48,.57,oro],[1.65,.59,0x6c3a28],[1.72,.59,sol],[1.77,.57,oro]],40);
   torno(a,0,0,[[9.22,.51,bronce],[9.28,.54,sol],[9.37,.54,oro],[9.44,.52,sombra],[9.48,.53,oro],[9.8,.62,bronce],[10.28,.87,oro],[10.34,.9,sol],[10.48,.85,bronce],[10.56,.94,sol]],32);
   for(let i=0;i<14;i++){
    const r=i*TAU/14,s=sin(r),c=cos(r);
    a.rod([s*.53,9.43,c*.53],[s*.89,10.22,c*.89],.116,.038,i%2?oro:sol,6)
   }
   for(const [y,x,c] of [[10.61,1,bronce],[10.73,1.04,oro],[10.84,1.02,sol],[10.96,.85,0x4c475b]])a.wall(0,y,0,2*x,.12,2*x,c);
   return a
 }
 // Arcos apuntados. Cada dovela conserva sus caras interiores al pasar por debajo.
 function arco(r,h){
   const m=new Model(2);
   for(let s of [-1,1]){
    let prev=null;
    for(let i=0;i<=30;i++){
     const v=i/30,a=v*1.2,x=s*r*(1-(1-cos(a))/(1-cos(1.2))),y=h+r*1.36*sin(a)/sin(1.2);
     let row=[];
     for(let [dr,z,col]of [[0,-.52,0x855446],[0,.52,0xcc8742],[.035,.585,sol],[.115,.58,bronce],[.165,.57,oro],[.19,.47,0x233d5b],[.43,.47,0x2d3f61],[.495,.54,sol],[.59,.48,bronce],[.66,.48,0x252f47],[1.08,.48,0x151d3a],[1.08,-.48,0x252f47]]){
      const X=x+dr*s*cos(a*1.307),Y=y+dr*sin(a*1.307);
      const id=m.vert(X,Y,z,vcol(col,.84+.16*sin(a*12)+.12*(i%2)));
      const j=row.length;if(j&&prev)m.face(prev[j-1],prev[j],id,id-1);row.push(id)
     }
     if(i%3===0)m.ball(x+.31*s*cos(a*1.307),y+.31*sin(a*1.307),.505,.057,.091,.053,oro,5,4);
     prev=row
    }
   }
   return m
 }
 const piezas=[];
 function serie(model){
   const tmp=model.mesh(new T.Group()),lista=[];
   piezas.push(()=>{
    const lote=new T.InstancedMesh(tmp.geometry,tmp.material,lista.length);
    lista.forEach((mat,i)=>lote.setMatrixAt(i,mat));lote.computeBoundingSphere();nave.add(lote)
   });
   return (x,z,rot=0,y=0,a=1,b=1,c=1)=>{
    const ob=new T.Object3D();ob.position.set(x,y,z);ob.rotation.y=rot;ob.scale.set(a,b,c);ob.updateMatrix();lista.push(ob.matrix)
   }
 }
 const columna=serie(monolito()),arcoMayor=serie(arco(4.85,10.76)),galeria=serie(arco(2.94,10.76));
 const cortinas=[],sedas=[tela(1,'#721336','#ce3548'),tela(2,'#113758','#16a6a4')];
 function cortina(x,y,z,k,a,ancho,alto,lado){
  const o=sedas[k].clone();point(o,x,y,z);o.rotation.y=a;o.scale.set(ancho*lado,alto,ancho);nave.add(o);cortinas.push([o,a,lado])
 }
 const copa=new Model(2);
 torno(copa,0,0,[[0,.44,0x352235],[.21,.43,oro],[.24,.32,sol],[.32,.23,bronce],[.44,.18,oro],[1.27,.12,0x974524],[1.33,.23,sol],[1.48,.27,bronce],[1.56,.21,oro],[1.81,.61,0xe06f28],[1.87,.63,sol],[1.94,.58,bronce],[2,.62,sol]],16);
 for(let i=0;i<8;i++){const a=i*PI/4;copa.rod([.52*sin(a),1.87,.52*cos(a)],[.67*sin(a),2.27,.67*cos(a)],.074,.008,oro,5)}
 const brasero=serie(copa),fuegos=[];
 const llamaTex=tex(hoja(128,200,(d,w,h)=>{
  d.globalCompositeOperation='lighter';
  for(let j=0;j<16;j++){
   const x=29+rand()*70,y=4+rand()*85;
   d.fillStyle=degradado(d.createLinearGradient(x,y,x,h-5),'#ff560300','#ff5e205e','#ffbe3cb5','#ffebb1');
   d.beginPath();d.moveTo(x,194);d.bezierCurveTo(x-40,132,x+10,84,x+rand()*43-23,y);d.bezierCurveTo(x-4,120,x+43,131,x,194);d.fill()
  }
 }));
 function fuego(x,z,t){
  brasero(x,z);
  const llama=luz(nave,x,2.77,z,1.28,1.9,0xffffff,1,llamaTex);
  const a=luz(nave,x,2.43,z,5.3,6.6,0xff5609,.74),b=luz(nave,x,2.12,z,2.1,2.2,0xffb837,.9);
  const suelo=luz(nave,x,.23,z,3.8,.52,0xff922c,.5);
  fuegos.push({llama,a,b,suelo,t,x,z})
 }
 function tramo(x,z,ang,n,t0,t1,pasillo=0){
  const dx=sin(ang),dz=-cos(ang),pt=(u,v)=>[x+dx*v-dz*u,z+dz*v+dx*u];
  for(let j=0;j<n;j++){
   const v=j*5.88,rot=-ang;
   arcoMayor(...pt(0,v),rot);
   for(const s of [-1,1]){
    columna(...pt(4.85*s,v),rot);
    if(j<n-1){
     const [a,b]=pt(4.85*s,v+2.94);
     galeria(a,b,rot+PI/2);
     cortina(...[a,0,b],+(s>0),rot+PI/2,3.6,12.34,s);
     const [e,f]=pt(8.13*s,v+2.94);
     columna(e,f,rot,-.1,.72,1.7,.72);
    }
    const imp=t0+(t1-t0)*j/max(1,n-1);
    fuego(...pt(3.47*s,v+.2),imp)
   }
  }
 }
 tramo(0,1.5,0,5,4.2,9.4);
 tramo(6,-26,PI*.5,5,10.65,13.2);
 tramo(36,-20,PI,5,13.1,15.1);
 tramo(30,10,PI*1.5,3,14.7,16.3);
 // Esquinas abiertas hacia un segundo orden de columnas.
 for(const [x,z]of [[-4.85,-30.85],[40.85,-30.85],[40.85,14.85]]){
  columna(x,z);fuego(x>0?x-1:x+1,z>0?z-1:z+1,x<0?9.8:z<0?12.7:14.5)
 }
 for(let j=0;j<10;j++){
   const x=j*6-8,z=j*6-39;
   for(const a of [-13,49])columna(a,z,0,0,1,1.5+rand(),1);
   for(const b of [-39,24])columna(x,b,0,0,1,1.6+rand(),1)
 }
 // Pabellones exteriores con cúpulas de cobre a lo lejos.
 const torre=new Model(2);
 torno(torre,0,0,[[0,2.35,0x151c37],[8.6,2.23,0x24294b],[8.65,2.5,oro],[8.98,2.5,0xab7247],[9.1,2.23,sol],[11.54,2.23,0x313758],[11.68,2.65,bronce],[11.79,2.65,oro],[11.97,2.25,sol],[12.22,2.04,0x227e8c],[12.87,1.81,0x319396],[13.62,1.2,0x195775],[14.09,.39,0x375177],[14.44,.14,oro],[16.4,.007,sol]],16);
 for(let i=0;i<16;i++){
   const k=i*PI/8;
   const o=(r,y)=>[sin(k)*r,y,cos(k)*r];
   varilla(torre,o(2.29,9.19),o(2.29,11.61),.106,oro,6);
   varilla(torre,o(2.08,12.2),o(1.82,12.88),.034,oro,4);
   varilla(torre,o(1.82,12.88),o(1.21,13.63),.034,oro,4);
   varilla(torre,o(1.21,13.63),o(.39,14.1),.033,sol,4);
   for(const y of [2.4,6.6,10.3])torre.wall(...o(2.31,y),.34,1.47,.085,i%3?0xffc774:0xf38f47,0,k);
 }
 const minarete=serie(torre);
 for(let j=0;j<14;j++){
   const x=j*5.7-15,z=j*5.7-48;
   for(const a of [-20,57])minarete(a,z,0,0,1,.47+rand()*1.08,1);
   for(const b of [-47,29])minarete(x,b,0,0,1,.53+rand()*1.06,1)
 }
 piezas.forEach(f=>f());
 // Aberturas de terciopelo y oro a ambos lados de los guardianes.
 // El gesto nace en el cuello, sin girar el cuadro entero.
 function guardian(i){
  const root=group(santuario),lado=i?1:-1,color=i?0x49fffe:0xffae3a;
  const nimbo=luz(root,0,.16,-.45,2.1,2.28,color,.62);
  const c=hoja(640,960,(d,w,h)=>{
   const x=w/2,y=h*.36;d.translate(x,y);
   d.globalCompositeOperation='lighter';
   for(let j=0;j<93;j++){
    const a=rand()*TAU,r=120+rand()*360,k=.003+rand()*.028;
    d.save();d.rotate(a);d.fillStyle=degradado(d.createLinearGradient(0,0,r,0),i?'#86feffdf':'#ffecadf9',i?'#409cdf45':'#ffb04e5d','#0d153000');
    d.beginPath();d.moveTo(0,0);d.lineTo(r,r*k);d.lineTo(r,-r*k);d.fill();d.restore()
   }
  });
  const rayos=plano(root,1.94,2.94,mate(0xffffff,tex(c),{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,-.18,-.34);
  const pintar=(q,h=1,w=.666)=>plano(root,w,h,mate(0xffffff,tex(q),{transparent:true,alphaTest:.02}),0,0,0);
  let cuerpo,cabeza,ojos,pivote;
  if(!i){
    cuerpo=pintar(Aparicion.cristo(1));
    cabeza=pintar(Aparicion.cristo(2));
    ojos=pintar(hoja(600,900,d=>Aparicion.mirar(d,1,0)));
    pivote=group(root,-.01,.278,.01);
    pivote.add(cabeza,ojos);point(cabeza,.01,-.278,.009);point(ojos,.01,-.278,.019)
  }else{
    const r=Aparicion.klee();
    cuerpo=pintar(hoja(530,720,d=>d.drawImage(r,0,530,530,190,0,465,530,255)),1,.736);
    cabeza=pintar(hoja(530,720,d=>d.drawImage(r,0,0,530,532,0,0,530,532)),1,.736);
    ojos=pintar(hoja(530,720,d=>Aparicion.ojos(d,1,1)),1,.736);
    pivote=group(root,0,-.22,.012);
    pivote.add(cabeza,ojos);point(cabeza,0,.22,.006);point(ojos,0,.22,.015);
  }
  cuerpo.renderOrder=10;cabeza.renderOrder=11;ojos.renderOrder=12;
  const glow=luz(root,0,.26,.06,.65,.78,color,.21);
  const pedestal=group(root),base=new Model(2);
  torno(base,0,0,[[0,.40,bronce],[.026,.42,oro],[.039,.415,sol],[.045,.36,sombra],[.09,.29,0x366373],[.23,.27,azul],[.29,.35,oro],[.305,.37,sol],[.322,.33,oro]],32);
  torno(base,0,0,[[.064,.359,oro],[.078,.36,bronce],[.094,.33,sol],[.119,.32,bronce],[.16,.31,0x19526a],[.217,.297,azul],[.23,.31,oro],[.241,.33,bronce],[.25,.331,sol]],32,true);base.mesh(pedestal);pedestal.scale.x=pedestal.scale.z=.813;pedestal.position.y=-.856;
  const pie=luz(root,0,-.51,0,1.05,.55,color,.86);
  return (t,H,x,y,z,yaw,activo,ascenso)=>{
   const r=S(.25+i*.27,1.4+i*.27,t)-S(5.58,7.5,t);
   const gesto=i?pulse(-3.71,-3.22,-2.86,-2.37,t):0;
   const hablar=1-activo,oscurecer=1-.59*hablar;
   root.visible=t<9.5;
   root.position.set(lado*x,y+.018*H*sin(1.63*t+i),z);root.scale.setScalar(H);
   root.rotation.set(.28*(1-ascenso),-lado*yaw,-lado*.012*r,'YXZ');
   pivote.rotation.x=r*(i?.745:.99)+gesto*.26;
   pivote.rotation.z=(i?-.045:.39)*r;
   pivote.position.y=(i?-.22:.278)-(i?.073:.033)*r-.022*gesto;
   for(const a of [cabeza,cuerpo])a.material.color.setScalar(oscurecer*(a===cabeza?1-.1*r:1));
   ojos.material.opacity=(1-.93*r)*(.35+.65*activo);
   glow.material.opacity=(.07+.15*activo)*(1-r);glow.position.y=.26-r*.14;
   nimbo.material.opacity=(.26+.34*activo)*(.97+.08*cos(t*3));
   rayos.material.opacity=(.23+.53*activo)*(1-.59*ascenso);rayos.rotation.z=.065*sin(t*.71);
   pedestal.visible=ascenso>.1;pedestal.scale.y=min(1.35,max(.01,(y/H-.54)/.316));pedestal.position.y=-y/H;
   pie.material.opacity=.58*ascenso
  }
 }
 const custodios=[guardian(0),guardian(1)];
 // La imagen vista por el espejo es otra cámara de la casa original.
 const vidrio=new T.WebGLRenderTarget(496,496,{samples:0}),refCam=new T.PerspectiveCamera(54,1,.04,14);
 const espejo=group(nave,0,4.14,-31.37),marco=new Model(2);
 for(let [r,d,z,col]of [[4.29,.21,-.19,bronce],[4.19,.075,0,oro],[4.08,.063,.044,sol],[3.96,.081,0,bronce],[3.91,.042,.063,sol]]){
  for(let i=0;i<88;i++){
   const p=a=>[r*cos(a*TAU/88),r*sin(a*TAU/88),z];
   varilla(marco,p(i),p(i+1),d,col,6)
  }
 }
 marco.mesh(espejo);
 const cristal=nuevo(espejo,new T.CircleGeometry(3.91,96),mate(0xffffff,vidrio.texture),0,0,.015);
 cristal.scale.x=-1;
 const aura=luz(espejo,0,0,-.56,16,16,0x59d6fa,.54);
 const velo=luz(espejo,0,0,.28,13,12,0xffcb76,1);
 const cristalNiebla=nuevo(espejo,new T.CircleGeometry(3.92,96),mate(0xffc575,null,{transparent:true,opacity:.8,depthWrite:false}),0,0,.054);
 // El roble tiene veta y pan de oro. Ornamentos simétricos sin cifras ni inscripciones.
 function madera(){
  const cn=hoja(768,2048,(d,w,h)=>{
   d.fillStyle=degradado(d.createLinearGradient(0,0,w,0),'#1c1020','#5b2525','#2a161a','#61231d','#290e14');d.fillRect(0,0,w,h);
   for(let j=0;j<2650;j++){
    const x=rand()*w,p=rand()*22;d.beginPath();d.moveTo(x,0);
    for(let i=1;i<=38;i++)d.lineTo(x+sin(i*.28+p)*3+sin(i*.73+p)*2,h*i/38);
    d.strokeStyle=j%3?'#1a061320':'#ffad611b';d.stroke()
   }
   const metal=degradado(d.createLinearGradient(50,0,700,h),'#69321f','#e59638','#fff4a8','#995320','#ffe09c','#b05c27','#ffe492','#9e5d28');
   d.lineJoin='round';d.lineCap='round';
   function trazo(path,k){
    d.strokeStyle='#1f0911';d.lineWidth=k+7;d.stroke(path);d.strokeStyle=metal;d.lineWidth=k;d.stroke(path)
   }
   for(let m of [22,44,55,102,124])trazo(new Path2D('M'+m+' '+(h-m)+'V'+(m+296)+'Q'+m+' '+(m+114)+' 384 '+m+' Q'+(w-m)+' '+(m+114)+' '+(w-m)+' '+(m+296)+'V'+(h-m)+'Z'),m===44?16:6);
   for(let i=0;i<2;i++){
    d.save();if(i){d.translate(w,0);d.scale(-1,1)}
    for(let y=367;y<1978;y+=76){d.save();d.translate(79,y);d.rotate(PI/4);d.fillStyle=metal;d.fillRect(-10,-10,20,20);d.restore()}
    trazo(new Path2D('M384 1892 C372 1755 111 1642 185 1444 C234 1334 330 1449 266 1480 C224 1500 231 1450 250 1454 M384 1838 C449 1588 270 1330 183 1202 C109 1084 235 975 290 1070 C348 1179 208 1173 241 1100 M384 1558 C461 1340 129 1113 186 878 C212 756 323 834 294 899 C264 960 207 872 257 867 M384 1194 C472 860 143 832 172 549 Q206 335 384 219 M384 975 C409 726 211 689 284 519 Q312 454 383 379'),14);
    for(const [x,y,a,l] of [[315,1750,-.92,1],[259,1650,-1.23,.8],[308,1396,-.61,1.15],[209,1251,-.28,.6],[324,1040,-.25,1.24],[237,767,-.74,.9],[338,703,-.04,.93],[292,446,.21,.9],[256,529,-.39,.7]]){
     d.save();d.translate(x,y);d.rotate(a);d.scale(l,l);d.fillStyle=metal;
     d.fill(new Path2D('M0 0 Q-54 -99 -11 -179 Q29 -115 0 0 M-5 -14 Q-83 -94 -84 -118 Q-25 -108 -5 -14 M6 -12 Q53 -87 40 -139 Q8 -95 6 -12'));d.restore()
    }
    d.restore()
   }
   d.fillStyle=metal;d.fillRect(379,333,10,1534);
  });
  return tex(cn)
 }
 const porton=group(nave,10,0,10);porton.rotation.y=PI/2;
 const hojas=[],tablas=madera(),muro=new Model(2);
 for(let s of [-1,1]){
  const pivot=group(porton,5*s,0,0);
  const o=group(pivot,-s*2.5,10,0),b=new Model(2);
  b.wall(0,0,-.28,5,20,.54,0x3c1419);
  for(const x of [-2.49,2.48]){
    b.wall(x,0,.045,.082,20,.15,oro);b.wall(x,0,.126,.024,20,.02,sol);
    for(let j=0;j<16;j++)b.ball(x,j*1.25-9.4,.136,.083,.086,.07,0xf2ab59,7,5)
  }
  for(const y of [-9.92,-7.42,7.36,9.91])b.wall(0,y,.046,4.96,.114,.11,oro);
  b.mesh(o);hojas.push([pivot,s]);
  plano(o,5,20,mate(0xffffff,tablas),0,0,.007);
  muro.wall(s*10.8,11,-.52,11.56,22,1,0x0d1529);
  for(let j=0;j<3;j++){
   const x=s*(5.23+j*.5);
   muro.wall(x,10,.31-j*.21,.48,20.42,.51,[bronce,0x592f30,oro][j]);
   muro.wall(x+.17,10,.58-j*.21,.07,20.48,.06,sol)
  }
  cortina(11.62,0,10-s*8.46,+(s===1),PI/2,5.06,22,s);
 }
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)muro.wall(s*(.55+j*1.25),21,0,.82,1.62,1.02,0xc28146,.018,0,0,PI/4);
  muro.wall(0,22.07,.23,13.55,.21,.53,oro)
 }
 muro.wall(0,21,0,13.2,2,.56,0x744235);muro.wall(0,20.2,.43,13.2,.23,.47,oro);muro.mesh(porton);
 plano(porton,10.05,20,mate(0xfffce4,null,{fog:false}),0,10,-.58);
 const junta=plano(porton,.04,20,mate(0xfff6af,null,{transparent:true,depthWrite:false,fog:false}),0,10,.143);
 const rendija=luz(porton,0,8,.47,5,32,0xffcb70,1);
 const umbral=luz(porton,0,1,.62,5,2,0xffd566,1);
 // La reflexión usa una segunda cámara, con menos píxeles y la aberración de la piedra.
 const ref=new T.WebGLRenderTarget(2,2),contracam=new T.PerspectiveCamera();
 const piedra=tex(hoja(512,512,(c,w,h)=>{
  const im=c.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=i/w*TAU,y=j/h*TAU;
   const k=x*2+y*3+sin(x*3-y)+.81*cos(x-5*y)+.21*cos(14*y+5*x)+.14*sin(23*x-y*12)+.042*sin(79*y+x*45)+.037*rand();
   const v=58+sin(k)*28+sin(7*x+sin(9*y))*14+rand()*14+135*pow(abs(cos(k)),156);
   const l=(i+j*w)*4;im.data[l]=v;im.data[l+1]=v;im.data[l+2]=v;im.data[l+3]=255
  }
  c.putImageData(im,0,0)
 }));
 piedra.wrapT=piedra.wrapS=T.RepeatWrapping;
 const marmol=new T.ShaderMaterial({
  uniforms:{reflejo:{value:ref.texture},marmol:{value:piedra},tam:{value:new T.Vector2()},onda:{value:0},vida:{value:0}},
  vertexShader:`varying vec3 P;
  void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fragmentShader:`varying vec3 P;uniform sampler2D reflejo; uniform sampler2D marmol;uniform vec2 tam;uniform float onda,vida;
   void main(){
    vec2 uv=gl_FragCoord.xy/tam;
    float d=distance(P.xz,cameraPosition.xz);
    float v=texture2D(marmol,P.xz*.243).r;
    vec2 f=abs(fract(P.xz*.48+.5)-.5);
    float mask=1.-smoothstep(.0,.012,abs(.5-max(f.x,f.y)));
    vec2 r=vec2(uv.x,1.-uv.y)+(v-.27)*vec2(.004,.011);
    vec3 col=texture2D(reflejo,r).rgb;
    float env=clamp(d*.072,0.,1.);
    vec3 stone=vec3(.014,.019,.053)+v*vec3(.109,.119,.14);
    vec3 color=stone+col*(.25+.36*env)*(.87+v*.45);
    color=mix(color,vec3(.99,.74,.34),mask*.35*(1.-smoothstep(6.,19.,d))*vida);
    float wave=length(P.xz)-onda;
    color+=vec3(1.,.51,.10)*exp(-wave*wave*2.5)*smoothstep(.0,.6,onda);
    color=mix(color,vec3(.07,.17,.29),smoothstep(12.,65.,d));
    color*=.35+.65*smoothstep(.04,.44,length(P.xz*vec2(1.45,.82)));
    gl_FragColor=vec4(color,1.);
   }`
 });
 const suelo=plano(mundo,170,170,marmol);suelo.rotation.x=-PI/2;
 // Travelling norte, este, sur y al fondo del estudio. Las tangentes son compartidas.
 const rail=[
 // segundo, X, altura, Z, acimut, elevación, balanceo, fov vertical, fov horizontal mínimo
 [-6,0,.81,1.58,0,12,0,55,50],[-.1,0,.73,1.47,0,13,0,54,49],
 [1.65,0,.284,1.15,0,18,0,57,51],[2.65,0,.26,1.09,0,18,0,56,50],
 [3.04,0,.77,1.65,0,13,0,68,57],[3.62,0,.82,1.87,0,14,0,69,57],
 [4.34,0,.72,2.77,0,17,0,69,57],[5.36,0,1.05,4.72,0,19,0,68,56],
 [6.9,0,1.48,7.2,0,18.3,0,62,54],[7.42,0,1.54,7.35,0,16.3,0,62,54],
 [8.14,0,1.82,3.8,0,10,0,67,55],[9.2,0,2.75,-10.65,0,6,0,74,58],
 [10.33,0,3.47,-20,0,4,0,68,51],[10.78,.09,3.4,-21.95,2,4,1,65,48],
 [11.22,.55,3.06,-23.92,23,3,5,69,54],[11.68,3.67,2.12,-25.66,72,5,7,76,59],
 [12.26,11.83,1.33,-26,90,8,1,73,55],[12.9,24.51,1.45,-26,91,9,0,75,59],
 [13.5,33.11,2.25,-24.86,136,9,7,75,62],[14,35.88,2.83,-18,177,6,3,75,60],
 [14.62,36,2.35,-5.7,180,4,0,74,57],[15.1,35.8,1.67,3.8,196,7,3,74,57],
 [15.62,32.96,1.18,9.23,253,11,6,73,55],[16.27,28,1.09,10,270,18,0,67,48],
 [17.36,24.22,1.38,10,270,30,0,65,46],[17.86,23,1.63,10,270,29,0,65,44],
 [18.39,19.5,2.14,10,270,17,0,67,47],[18.86,11.54,2.93,10,270,4,0,72,50]
 ];
 function viaje(t){
  let j=1;while(j<rail.length-1&&t>rail[j][0])j++;
  const b=rail[j-1],c=rail[j],p=rail[j-2]||b,q=rail[j+1]||c,dt=c[0]-b[0],u=clamp((t-b[0])/dt);
  const deriv=(l,k,r,i)=>{
    if(l===k||k===r)return 0;
    const a=(k[i]-l[i])/(k[0]-l[0]),b=(r[i]-k[i])/(r[0]-k[0]);
    return a*b<=0?0:2*a*b/(a+b)
  };
  return b.map((val,i)=>L(val,c[i],u*u*(3-2*u))+dt*u*(1-u)*((1-u)*deriv(p,b,c,i)-u*deriv(b,c,q,i)))
 }
 // Ceniza dorada en el aire, en coordenadas del mundo.
 const polvo=new T.BufferGeometry(),chispas=[],colores=[];
 for(let j=0;j<3200;j++){
  const a=rand(),b=rand();
  chispas.push(j<640?(rand()-.5)*12:rand()*46-5,rand()*(j<640?10:17),j<640?rand()*24-14:rand()*45-31);
  colores.push(a<.24?.42:1,.67+.32*b,a<.24?1:.25+.4*b)
 }
 polvo.setAttribute('position',new T.Float32BufferAttribute(chispas,3));polvo.setAttribute('color',new T.Float32BufferAttribute(colores,3));
 const polvoMat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexColors:true,
   uniforms:{t:{value:0},k:{value:0}},vertexShader:`uniform float t,k; varying vec3 luz;
   void main(){vec3 p=position;p.y=mod(p.y+t*(.24+.44*color.b),14.);p.x+=.38*sin(p.z+t*.77);
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   float f=.68+.32*sin(t*4.+p.x*4.+p.y);gl_PointSize=clamp(k*f/max(1.,-v.z),1.,16.);
   luz=color*f*(1.-smoothstep(8.,25.,-v.z))*smoothstep(.15,.83,-v.z);}`,
   fragmentShader:`varying vec3 luz;void main(){float d=length(gl_PointCoord-vec2(.5));gl_FragColor=vec4(luz,1.-smoothstep(.08,.51,d));}`});
 const cenizas=new T.Points(polvo,polvoMat);mundo.add(cenizas);
 const apoyoGato=plano(mundo,.64,.84,mate(0x110813,brillo,{transparent:true,opacity:.93,depthWrite:false}),0,.015,0);
 apoyoGato.rotation.x=-PI/2;
 // Sólo se animan copias de las transformaciones. Geometrías y texturas
 // siguen perteneciendo a la casa, también al salir en mitad del fundido.
 const sala=group(mundo);sala.rotation.y=PI/2;sala.position.set(-.42,0,.65);
 const fuera=new Set([lowMesh,...ocultar,...balls.map(b=>b.m)]);
 const materiales=[];
 const casaObjetos=salon.children.map(original=>{
   const o=original.clone();
   const pared=walls.find(w=>w[0]===original);
   const frontal=pared&&pared[1]==='x'&&pared[2]>0;
   if(pared||original===ceiling||original===fan)o.visible=true;
   if(fuera.has(original)||original.name==='sofa')o.visible=false;
   if(frontal&&o.material?.map){
     o.material=o.material.clone();o.material.transparent=true;materiales.push(o.material)
   }
   sala.add(o);
   return {o,p:o.position.clone(),q:o.quaternion.clone(),r:rand(),g:rand()-.5,
     alto:original===ceiling||original===fan,pared,frontal}
 });
 const sueloReal=anexo.sueloSalon.clone();sueloReal.visible=true;sala.add(sueloReal);
 const reflejado=group(casa);reflejado.visible=false;
 const mancha=plano(reflejado,.59,.78,mate(0x2d0b1c,brillo,{transparent:true,opacity:.94,depthWrite:false}),0,.01,0);mancha.rotation.x=-PI/2;
 let anterior=0;
 function dibujarEspejo(t){
  const u=S(8.16,12.31,t);
  reflejado.visible=true;reflejado.position.set(-1.09+1.77*u,0,-3.84-.04*sin(u*PI));
  paseo.base.visible=true;paseo.base.position.copy(reflejado.position);
  paseo.base.scale.setScalar(.91);paseo.base.rotation.y=PI/2+.11*sin(t*2.7);
  paseo.animate(t,1.77*(u-anterior)/.93,.93,0,false,0);anterior=u;paseo.skull.rotation.y=.23+.37*sin(t*2);
  refCam.position.set(1.76+.15*u,.56,-3.66);refCam.lookAt(-.22+.61*u,.41,-3.9);
  refCam.fov=45;refCam.updateProjectionMatrix();
  salon.visible=anexo.mostrar(refCam,refCam.position,false,t,true,false,false,false,0,false);
  for(const [pared]of walls)pared.visible=true;
  gpu.setRenderTarget(vidrio);gpu.render(casa,refCam);gpu.setRenderTarget(null);
 }
 const reflexColor=mundo.fog.color;
 const gradOscuro=luz(mundo,0,.37,-.92,2.86,2.76,0xffb03c,.9);
 const estela=luz(mundo,0,.03,-.52,2.34,.59,0xff8f49,.9);
 const beams=Array.from({length:42},(_,i)=>[rand(),rand(),rand()]);
 const motas=Array.from({length:115},()=>[rand(),rand(),rand()]);
 let W,H;
 function size(w,h){
  if(w===W&&h===H)return;
  W=w;H=h;cam.aspect=w/h;
  ref.setSize(Math.ceil(w*.456),Math.ceil(h*.456));marmol.uniforms.tam.value.set(w,h)
 }
 function view(t,enCasa=false){
  const [_,x,y,z,dir,el,bank,fovy,fovx]=viaje(t),r=PI/180,A=cam.aspect;
  const fov=max(fovy,2*atan(tan(fovx*r*.5)/A)/r),estrecha=S(1.25,.53,A);
  const intro=1-S(2.62,2.95,t),scale=S(3.43,5.63,t);
  const mov=pulse(3.28,3.89,4.17,5.63,t)+pulse(17.33,17.74,18.15,18.68,t)*.62;
  cam.far=124;cam.fov=fov;
  const introCam=1-S(2.4,2.88,t);
  const pausa=s=>pulse(2.71,2.88,4.31,4.75,t)*s;
  cam.position.set(x+sin(t*57)*mov*.013,y+.009*mov*sin(t*64)-introCam*(1-estrecha)*.14,z+introCam*(.59+.69*(1-estrecha))-pausa(max(0,z-1.94)));
  cam.rotation.set(r*(el-3.8*(1-estrecha)*introCam-3.8*estrecha*S(4.44,6,t)*(1-S(7,8.35,t))+.1*mov*cos(t*46)),-r*dir,r*bank,'YXZ');
  cam.updateProjectionMatrix();cam.updateMatrixWorld();

  sala.visible=enCasa;nave.visible=!enCasa&&t>3.35;santuario.visible=!enCasa&&t<9.5;
  cielo.position.copy(cam.position);cielo.material.color.setScalar(.42+.58*S(3,5,t));
  reflexColor.setHex(t<3?0x0d1437:0x142444);
  if(enCasa){
    const explota=S(3.98,5.08,t),leve=S(3.1,4.16,t);
    for(const {o,p,q,r,g,alto,pared,frontal}of casaObjetos){
     o.position.copy(p);o.quaternion.copy(q);
     o.position.y+=(alto?25:12+4*r)*explota + (alto?.082:.045)*leve;
     if(o.name==='sofa'){o.visible=false;continue}
     if(alto)o.position.y+=S(3.16,4.55,t)*6;
     if(frontal){
       const alzar=.92*S(3.44,4.63,t);o.scale.y=1+alzar;
       o.position.y=p.y*(1+alzar)+5.4*explota+.013*leve;
       o.position.z=p.z;o.rotation.z=0;
       if(o.material?.map){o.material.transparent=true;o.material.opacity=1-S(3.32,3.93,t)}
     }
     o.position.z+=explota*g*2.7;
     if(!pared)o.rotation.z+=g*(.027*leve+.29*explota)
    }
    sueloReal.position.y=-.018-.55*explota;suelo.visible=false;
  }else suelo.visible=true;
  const brilla=S(4.02,5.68,t),asoma=S(3.63,5.28,t),rb=S(.08,1.9,t);
  const profundidad=5.3,screen=2*profundidad*tan(r*fov/2);
  const fila=L(.265,.374,1-estrecha)+.058*rb;
  const H1=screen*L(.51,.255,estrecha)*(1+rb*.08);
  const ang=cam.rotation.x,up=screen*(.5-fila);
  const alturaRetrato=cam.position.y+profundidad*sin(ang)+up*cos(ang);
  const zRetrato=cam.position.z-profundidad*cos(ang)+up*sin(ang);
  const turno=pulse(-4.11,-3.67,-2.36,-1.92,t);
  for(let i=0;i<2;i++){
    const u=i?turno:1-turno;
    const activo=L(.19+.81*u,1,S(-.17,.35,t));
    const altura=L(H1,(i?6.1:6.62)*(.16+.84*asoma),scale);
    const altoIntro=alturaRetrato;
    const h=L(altoIntro,altura*.856,scale);
    custodios[i](t,altura,L(screen*A*L(.292,.242,estrecha),3.01,scale),h,L(zRetrato,-5.24,scale),.09+.18*asoma,activo,asoma);
  }
  apoyoGato.visible=gato.base.visible=t<8.65;
  gato.base.position.set(0,.001,0);gato.base.scale.setScalar(.98);
  gato.base.rotation.y=PI+.065*sin(t*1.35);
  gato.animate(t,0,0,0,false,0);gato.descansar(7.84+.23*sin(t*2.8),1);
  const llamado=pulse(1.54,2.2,2.68,3.48,t);
  gato.skull.rotation.x=.06-.38*llamado-.15*scale;
  gato.skull.rotation.y=(.46-.92*turno)*(1-rb)+.13*sin(t*1.72);
  gato.skull.rotation.z=.074*sin(t)*rb;
  const golpe=pulse(2.34,2.97,3.31,4.63,t);
  gradOscuro.material.opacity=.29+golpe*.94+scale*.25;estela.material.opacity=.21+golpe*.73+scale*.16;
  if(t>7.2&&t<11.94)dibujarEspejo(t);
  cristal.material.color.setScalar(.12+.88*S(7.43,8.91,t));
  aura.material.opacity=.66;velo.material.opacity=1-S(7.43,8.91,t);cristalNiebla.material.opacity=.94*(1-S(7.31,8.91,t));
  for(const [o,a,l]of cortinas){o.rotation.y=a+.085*l*sin(1.68*t+o.position.z);o.position.y=8.71*(1-S(4,5.67,t))}
  nave.position.y=-8*(1-S(3.71,5.59,t));
  polvoMat.uniforms.t.value=t+6;polvoMat.uniforms.k.value=H*.058;
  for(const {llama,a,b,suelo,t:inicio,x,z}of fuegos){
   const f=S(inicio,inicio+.42,t),d=hypot(cam.position.x-x,cam.position.z-z);
   const v=d<31&&f>0;
   llama.visible=a.visible=b.visible=suelo.visible=v;
   if(v){
    const onda=sin(t*12+x)+.63*sin(t*19+z);
    llama.scale.y=(1.87+.28*onda+1.23*sin(f*PI))*f;
    llama.position.y=1.89+llama.scale.y*.46;llama.position.x=x+.09*onda;llama.material.rotation=.084*onda;
    a.material.opacity=f*(.58+.053*onda)+.37*sin(PI*f);b.material.opacity=f*.69;suelo.material.opacity=.53*f
   }
  }
  const abrir=S(17.69,19.81,t),enciende=S(17.01,17.87,t);
  for(const [o,s]of hojas)o.rotation.y=-s*1.36*abrir;
  junta.scale.x=.22+enciende*3;junta.material.opacity=enciende*(1-S(17.79,18.05,t));
  rendija.scale.x=1.6+abrir*24;rendija.material.opacity=enciende;umbral.material.opacity=enciende;
  marmol.uniforms.onda.value=8*max(0,t-4.15);marmol.uniforms.vida.value=brilla;
  if(suelo.visible){
   contracam.copy(cam);contracam.position.y*=-1;contracam.rotation.x*=-1;contracam.rotation.z*=-1;contracam.updateMatrixWorld();
   suelo.visible=false;cenizas.visible=false;apoyoGato.visible=false;
   gpu.setRenderTarget(ref);gpu.render(mundo,contracam);gpu.setRenderTarget(null);
   suelo.visible=true;cenizas.visible=true;apoyoGato.visible=gato.base.visible
  }
  gpu.render(mundo,cam)
 }
 const gato=kitten();
 mundo.add(gato.base);
 for(const o of ocultar)o.visible=false;
 function titulo(c,t){
   const D=min(W,1.02*H),u=1-S(-.15,.048,t);
   if(u<=.001)return;
   const quien=t< -3.93?0:t< -2.04?1:2;
   const color=quien===1?'#8bfff6':'#ffce87';
   const firma=quien===1?'El Robot juzgón':'El Cristo de las derivadas';
   const texto=dialogosCuadros.acuerdo[quien][1];
   const alto=H*L(.48,.545,S(1.13,.7,W/H));
   c.save();c.textAlign='center';c.globalAlpha=u;
   c.fillStyle=degradado(c.createLinearGradient(0,alto-D*.19,0,alto+D*.18),'#04081c00','#030617ed','#040819f2','#04081c00');
   if(W>H){
    c.globalAlpha=u;
    halo(c,W*.5,alto+D*.006,W*.31,D*.176,'#020613',1)
   }else c.fillRect(0,alto-D*.19,W,D*.37);
   c.font='500 '+D*.032+'px system-ui';c.fillStyle=color;c.fillText(firma.toUpperCase(),W*.5,alto-.035*D);
   c.font=D*.054+'px Fra,Georgia,serif';c.fillStyle='#fffaec';c.fillText(texto,W*.5,alto+.052*D,W*(W>H?.359:.94));
   c.restore()
 }
 function resplandor(c,t){
   let a=.49*pulse(2.36,2.74,2.78,3.31,t),b=.65*pulse(3.75,4.34,4.4,5.05,t),d=pulse(17.93,18.68,18.80,19.57,t);
   const r=t>16?d:t>3.6?b:a;
   if(r>0){
    c.save();c.globalCompositeOperation='lighter';
    const x=W/2,y=H*(t>16?.47:.59);
    halo(c,x,y,W*1.4,H*1.1,'#ffb84c',r);
    c.globalAlpha=t<6?.68*r**2:r**2;c.fillStyle='#fff7e2';c.fillRect(0,0,W,H);c.restore();
   }
   if(t>2&&t<7.7||t>16.9&&t<18.85){
     const x=W*.5,y=H*(t>16?.55:.6);
     c.save();c.globalCompositeOperation='lighter';c.translate(x,y);
     const luz=(.68*pulse(2.22,2.84,2.92,3.57,t)+.92*pulse(3.45,4.31,4.6,6.35,t)+pulse(17.03,18.42,18.73,18.86,t));
     for(const [a,b,k]of beams){
       c.rotate(1.95+a);
       const R=H*(.39+k);
       c.fillStyle=degradado(c.createLinearGradient(0,0,R,0),'#ffdf8a','#ffbe5400');
       c.globalAlpha=luz*(.08+.22*b);
       c.beginPath();c.moveTo(0,0);c.lineTo(R,R*.046*b);c.lineTo(R,-R*.044*b);c.fill()
     }
     c.restore()
   }
 }
 function ver(c,t){
  const lienzo=gpu.domElement;
  size(lienzo.width,lienzo.height);
  c.save();
  try{
   c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
   c.clearRect(0,0,W,H);
   const paso=pulse(2.4,2.94,3.92,4.73,t);
   // WebGL va directamente a la pantalla. Sólo se copia un fotograma
   // durante las dos transiciones entre el salón y el palacio.
   if(paso<1)view(t);
   if(paso>0){
    if(paso<1){
      c.globalAlpha=1-paso;c.drawImage(lienzo,0,0,W,H);c.globalAlpha=1
    }
    view(t,true);
    // Una ola rasante atraviesa el parqué desde las patas.
    const avance=S(3.07,4.24,t);
    if(avance>0&&avance<1){
      const radio=W*.85*avance;
      c.save();c.globalCompositeOperation='lighter';
      c.globalAlpha=sin(PI*avance)*.84;c.translate(W*.5,H*(.83-.07*S(1,.52,W/H)));
      c.scale(1,.32);const g=c.createRadialGradient(0,0,.03,0,0,radio||1);
      g.addColorStop(0,'#ffb93700');g.addColorStop(.7,'#ffab352e');g.addColorStop(.88,'#ffba51a6');
      g.addColorStop(.9,'#ffefaee6');g.addColorStop(1,'#ffb26000');
      c.fillStyle=g;c.fillRect(-radio,-radio,2*radio,2*radio);c.restore()
    }
   }
   const v=c.createRadialGradient(W/2,H*.45,min(W,H)*.14,W/2,H*.5,hypot(W,H)*.56);
   v.addColorStop(0,'#00081700');v.addColorStop(.64,'#09072016');v.addColorStop(1,'#010315c7');c.fillStyle=v;c.fillRect(0,0,W,H);
   titulo(c,t);resplandor(c,t)
  }finally{gpu.setRenderTarget(null);c.restore()}
 }
 function cerrar(){
   sala.clear();
   paseo.base.scale.setScalar(1);paseo.base.rotation.y=0;
   reflejado.removeFromParent();mundo.add(reflejado);
   const recursos=new Set([vidrio,ref,piedra,...materiales]);
   mundo.traverse(o=>{
     if(o.isInstancedMesh)recursos.add(o);
     if(o.geometry&&!o.isSprite)recursos.add(o.geometry);
     if(o.material&&o.material!==mat){
       recursos.add(o.material);
       if(o.material.map&&!o.material.map.isRenderTargetTexture)recursos.add(o.material.map)
     }
   });
   for(const r of recursos)r.dispose()
 }
 return {ver,cerrar,resplandor}
}

// El sonido puede llegar más tarde que la imagen o estar silenciado.
// Las dos pantallas y el armario avanzan incluso sin conexión de audio.
const Palacio=(()=>{
 let pendiente;
 function preparar(){
   if(!audio||!sound||pendiente)return;
   pendiente=fetch('audio/palacio.mp3?v=ac7e5c7ed47f')
     .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
     .then(bytes=>audio.decodeAudioData(bytes))
     .catch(()=>null)
 }
 function iniciar(entorno){
   preparar();
   let sala=montarPalacio(entorno),fuente,buffer,solicitud;
   let segundos=0,previo=null,fin=false,pausa=true,ultimaTV=-10,maullido=false,vozSuelta=false;
   const duracion=33.5,corte=24.73;
   function parar(){
     if(fuente){fuente.stop();fuente.disconnect();fuente=null}
   }
   function musica(){
     if(!sound){parar();return}
     if(!maullido&&segundos>=8){
       maullido=true;
       if(!buffer&&segundos<8.5){vozSuelta=true;Surco.play('miau',.8)}
     }
     if(!buffer){
       preparar();
       if(pendiente&&pendiente!==solicitud){
         solicitud=pendiente;
         solicitud.then(b=>{if(!fin)buffer=b})
       }
       return
     }
     if(vozSuelta&&segundos<8.7)return;
     if(fuente||audio.state!=='running'||segundos>=buffer.duration)return;
     fuente=audio.createBufferSource();
     fuente.buffer=buffer;
     const nivel=audio.createGain();nivel.gain.value=1.8;
     fuente.connect(nivel).connect(master);fuente.start(0,segundos)
   }
   function suspender(){
     if(fin||pausa||!(document.hidden||dialog.open||Tele.consultando))return;
     previo=null;pausa=true;parar();
     Tele.palacio(segundos,true)
   }
   const monitor=new MutationObserver(suspender);
   monitor.observe(dialog,{attributes:true,attributeFilter:['open']});
   document.addEventListener('visibilitychange',suspender);
   function cerrar(){
     if(fin)return;
     fin=true;monitor.disconnect();document.removeEventListener('visibilitychange',suspender);
     parar();buffer=solicitud=pendiente=null;
     Tele.palacio(duracion,true);
     sala?.cerrar();sala=null
   }
   function proyectar(c,ahora){
     if(fin)return false;
     if(previo!==null)segundos+=Math.max(0,ahora-previo)/1000;
     if(segundos>=duracion){cerrar();return false}
     if(pausa||segundos-ultimaTV>=2){
       Tele.palacio(segundos,false);ultimaTV=segundos
     }
     pausa=false;
     if(segundos<corte)sala.ver(c,segundos-6);
     else if(segundos>25.65&&sala){sala.cerrar();sala=null}
     // Excluir el primer montaje de los sombreadores del tiempo de la película.
     previo=previo===null?performance.now():ahora;
     musica();
     return segundos<corte
   }
   function fundir(c){
     if(!sala||segundos<corte)return;
     c.save();
     try{
       c.setTransform(c.canvas.width/entorno.gpu.domElement.width,0,0,c.canvas.height/entorno.gpu.domElement.height,0,0);
       sala.resplandor(c,segundos-6)
     }finally{c.restore()}
   }
   return {proyectar,fundir,cerrar,get tiempo(){return 5.44+(segundos-corte)*1.1}}
 }
 return {preparar,iniciar}
})();
