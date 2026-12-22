function reinoDelGato({Model,group}){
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
   d.fillStyle=degradado(d.createLinearGradient(0,0,0,h),'#03091e','#0f1741','#1a4c73','#0f0d27');d.fillRect(0,0,w,h);
   d.globalCompositeOperation='lighter';
   for(let i=0;i<850;i++){
    const x=rand()*w,y=h*(.316+.135*sin(2*TAU*x/w)+.06*cos(5*TAU*x/w)+.26*(rand()-.5));
    const r=28+105*rand();halo(d,x,y,r*1.35,r,i%3?'#32499b':'#850c47',.055)
   }
   for(let i=0;i<6400;i++){
    let x=rand()*w,y=rand()*h,r=rand()**5*1.15+.28;
    d.globalAlpha=rand()*.65+.16;d.fillStyle=i%4?'#fce5cc':'#96efff';d.beginPath();d.arc(x,y,r,0,TAU);d.fill();
    if(i%24===0){halo(d,x,y,10*r,10*r,'#77cbee',.5);d.fillRect(x-.4,y-4*r,.8,8*r);d.fillRect(x-3*r,y-.38,6*r,.76)}
   }
  });
  const a=tex(cn);a.wrapS=T.RepeatWrapping;
  const sky=nuevo(fondo,new T.SphereGeometry(102,72,48,0,TAU,0,PI),mate(0xffffff,a,{fog:false,depthWrite:false,side:T.BackSide}));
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
 // Patio octogonal detrás de la pared del salón. Desde el asiento, la
 // librería sigue en su sitio y sus dos extremos se pierden entre las nubes.
 const R=5.8, lados=8, paso=TAU/lados, giro=2.16;
 const techo=new Model(2),r0=R*cos(paso/2),radio=R*sin(paso/2);
 const luces=[];
 // Dos grandes columnas nacen a ambos lados de la librería real.
 for(const x of [-.61,1.99]){
   columna(x,-2.93,0,0,.235,.414,.235);
   for(const side of [-1,1]){
     const q=luz(nave,x+.098*side,4.27,-2.68,.78,1.19,0xffac37,.73);
     luces.push(q)
   }
   cortina(x+(x>0?.48:-.48),1.2,-2.97,x>0?0:1,0,.99,3.54,x>0?1:-1);
 }
 arcoMayor(.69,-2.92,0,0,1.3/4.85,.414,.28);
 for(let i=0;i<lados;i++){
   const a=giro+i*paso,b=a+paso*.5;
   const x=R*sin(a),z=R*cos(a);
   columna(x,z,a,-.14,.44,.54,.44);
   arcoMayor(r0*sin(b),r0*cos(b),b,0,radio/4.85,.525,.52);
   if(i%2===0)for(let s of [-1,1]){
     const u=(radio-.51)*s;
     cortina(sin(b)*r0+cos(b)*u,.75,cos(b)*r0-sin(b)*u,i%4?1:0,b,1.34,4.93,s);
   }
   for(let j=0;j<4;j++){
     let ang=a+j*paso/4;
     const r=11.6;
     minarete(sin(ang)*(r+rand()*2),cos(ang)*(r+rand()*2),ang,-1.7,.54,.28+rand()*.45,.54);
     if(j%2===0){
       columna(sin(ang)*9.4,cos(ang)*9.4,ang,0,.39,.39,.39);
       galeria(sin(ang+paso/4)*9.22,cos(ang+paso/4)*9.22,ang+paso/4,0,.62,.39,.4);
     }
   }
   luces.push(luz(nave,x*.92,5.48,z*.92,1.9,1.9,0xf7a030,.9));
   luces.push(luz(nave,x*.97,.73,z*.97,2.1,2.8,0xffac4d,.87));
   // Las nervaduras se abren al cielo.
   for(let j=0;j<28;j++){
     const v=q=>{const h=q/28*1.48,r=R*cos(h);return [r*sin(a),5.87+4.18*sin(h),r*cos(a)]};
     varilla(techo,v(j),v(j+1),.033,oro,6);
     if(j%3===0)techo.ball(...v(j),.068,.068,.068,sol,6,4)
   }
 }

 // A cielo abierto se ven los nervios de oro y un sol de filigrana.
 // En el giro, el segundo arco remata la pared de los dos cuadros.
 for(const z of [-1.87,2.48]){
   columna(2.51,z,Math.PI*.5,0,.341,.358,.341);
   luces.push(luz(nave,2.333,3.682,z,1.22,1.5,0xffac37,.73))
 }
 arcoMayor(2.51,.305,Math.PI*.5,0,2.175/4.85,.358,.361);
 for(const v of piezas)v();
 const nervios=techo.mesh(nave);nervios.name='nervios';
 const diadema=new Model(2);
 for(let i=0;i<32;i++){
   const a=i*TAU/32;
   const o=(r,ang=a)=>[.69+r*sin(ang),6.14+r*cos(ang),-2.85];
   const k=i%2?.28:.49;
   varilla(diadema,o(.113),o(k),.009,sol);
   varilla(diadema,o(.215),o(.215,a+TAU/32),.012,oro);
   if(i%2===0)diadema.ball(...o(k),.023,.023,.023,sol,6,5)
 }
 diadema.ball(.69,6.14,-2.85,.106,.106,.106,sol,15,12);diadema.mesh(nave);
 const emblema=group(nave,2.89,5.619,.305);
 emblema.rotation.y=PI/2;diadema.mesh(emblema,-.69,-6.14,2.85);
 luces.push(luz(nave,2.73,5.619,.305,1.93,1.93,0xffbf4b));
 luces.push(luz(nave,.69,6.14,-2.716,1.58,1.58,0xffaf3c));
 const alas=[];
 for(const [x,z,giro] of [[-1.35,-3.69,-.04],[3.07,-2.82,-1.27],[-2.65,-1.14,1.57],[3.8,2.14,-1.57]]){
   const fondo=group(nave,x,0,z);fondo.rotation.y=giro;
   // Una biblioteca de lomos de tela con nervios de oro y baldas en voladizo.
   const biblioteca=new Model(2),ancho=1.28;
   biblioteca.wall(0,3.54,-.22,ancho,7.08,.1,0x21172c);
   for(const lado of [-1,1]){
     biblioteca.wall(lado*.655,3.54,0,.083,7.08,.46,0x6e3332);
     biblioteca.wall(lado*.655,3.54,.236,.018,7.08,.02,oro);
   }
   const tintas=[0x752942,0x3b405f,0x357776,0xbe793f,0x663747,0x1c4f61,0xb74239,0x82464a,0xd99756];
   for(let j=0;j<15;j++){
     const y=.44*j+.137;
     biblioteca.wall(0,y,-.021,1.49,.065,.66,0x834139);
     biblioteca.wall(0,y,.309,1.48,.018,.02,oro);
     for(let q=-.601;q<.52;){
       const w=.051+rand()*.083,h=.221+rand()*.173,k=tintas[~~(rand()*tintas.length)],z=.132+rand()*.05;
       biblioteca.wall(q+w/2,y+.03+h/2,z-.07,w-.006,h,.15,k);
       if(rand()>.36)biblioteca.wall(q+w/2,y+h-.014,z+.006,w-.011,.016,.004,oro);
       q+=w
     }
   }
   biblioteca.wall(0,6.81,0,1.66,.19,.64,0x562538);
   biblioteca.wall(0,6.92,0,1.69,.035,.68,oro);
   biblioteca.mesh(fondo);alas.push(fondo);
 }
 // Las hojas del salón se convierten en un dosel. Los foliolos reciben
 // distintos reflejos por debajo para que la copa siga viva a contraluz.
 const selva=[];
 for(const [x,z] of [[2.62,-1.26],[-2.5,-3.66],[2.31,2.13],[-3.97,1.34]]){
   const obj=group(nave,x,0,z),m=new Model(2);
   for(let j=0;j<11;j++){
     const a=rand()*TAU,h=2.1+rand()*2.9,w=.37+rand()*.72;
     const pos=q=>[w*q*q*sin(a),h*(q-.146*q*q),w*q*q*cos(a)];
     for(let i=0;i<8;i++)varilla(m,pos(i/8),pos((i+1)/8),.016,0x507655,5);
     const punta=pos(1);
     for(let k=0;k<8;k++){
       let v=k*TAU/8,alto=.65+rand()*.74,ancho=.23+.33*rand();
       const col=[0x229286,0x205d70,0x2b8880,0x477f68,0x338389][k%5];
       let previo=null;
       for(let i=0;i<9;i++){
         const q=i/8,r=alto*q,b=.5*ancho*Math.pow(sin(PI*q),.64);
         const [X,Y,Z]=punta;
         let medio=[X+sin(v)*r,Y+alto*(q*.78-q*q*.93),Z+cos(v)*r];
         const row=[-1,0,1].map(s=>m.vert(medio[0]+s*b*cos(v),medio[1]-.34*abs(s)*b,medio[2]-s*b*sin(v),vcol(col,(.7+.61*q)*[.75,1.22,.84][s+1])));
         if(previo)for(let n=0;n<2;n++)m.face(row[n],row[n+1],previo[n+1],previo[n]);
         previo=row
       }
     }
   }
   m.mesh(obj);selva.push(obj)
 }
 return {nave,cielo,luces,selva,alas,cortinas,luz,brillo}
}
