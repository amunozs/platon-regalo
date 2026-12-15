'use strict';
// Las estelas son cintas de triángulos en la escena. La profundidad oculta
// cada chispa tras los tejados, los monumentos y el propio Platón.
const Fiesta=(()=>{
 const {sin,cos,PI,min,max,abs,exp,sqrt}=Math;
 function generador(semilla){
   return ()=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296)
 }
 function fuegos({Model,vec,sat},mundo){
   const rnd=generador(6147);
   const paleta=[[1,.71,.18],[1,.35,.29],[.27,.85,1],[1,.58,.21],[1,.52,.78]];
   const chispa=Array.from({length:86},(_,i)=>{
     const y=1-2*(i+.5)/86,a=i*2.39996,l=sqrt(1-y*y),d=.78+rnd()*.29;
     return [l*cos(a)*d,y*d,l*sin(a)*d,.86+rnd()*.39,rnd()]
   });
   const m=new Model(2),n=1200;
   for(let i=0;i<n;i++){
     for(let j=0;j<4;j++)m.vert(0,0,0,0);
     m.face(i*4,i*4+1,i*4+2,i*4+3)
   }
   const red=m.mesh(mundo),geo=red.geometry,P=geo.attributes.position,C=geo.attributes.color;
   red.frustumCulled=false;red.visible=false;
   // El trazado por software también consulta la esfera envolvente.
   geo.computeBoundingSphere();geo.boundingSphere.radius=500;
   let k=0,usados=0;
   const eje=vec(),arriba=vec();
   function cinta(x,y,z,X,Y,Z,w,color,luz,cola=.18){
     if(k>=4*n)return;
     const a=(X-x)*eje.x+(Y-y)*eje.y+(Z-z)*eje.z;
     const b=(X-x)*arriba.x+(Y-y)*arriba.y+(Z-z)*arriba.z;
     const s=w/(Math.hypot(a,b)||1),dx=s*(b*eje.x-a*arriba.x),dy=s*(b*eje.y-a*arriba.y),dz=s*(b*eje.z-a*arriba.z);
     P.setXYZ(k,x+dx,y+dy,z+dz);P.setXYZ(k+1,x-dx,y-dy,z-dz);
     P.setXYZ(k+2,X-dx*cola,Y-dy*cola,Z-dz*cola);P.setXYZ(k+3,X+dx*cola,Y+dy*cola,Z+dz*cola);
     for(let j=0;j<4;j++){
       const q=luz*(j<2?1:.64);
       C.setXYZ(k+j,min(1,q*color[0]),min(1,q*color[1]),min(1,q*color[2]))
     }
     k+=4
   }
   const blanco=[1,.98,.79],oro=[1,.67,.21];
   function lucero(x,y,z,r,color,luz){
     for(const e of [eje,arriba]){
       cinta(x+e.x*r,y+e.y*r,z+e.z*r,x-e.x*r,y-e.y*r,z-e.z*r,r*.29,color,luz,1)
     }
   }
   function cohete(t,x,y,z,r,i,base){
     if(t<-.71||t>1.55)return;
     const color=paleta[i%paleta.length],a=2.39*i;
     if(t<0){
       for(let j=0;j<14;j++){
         const f=1+(t-j*.012)/.71;
         if(f<=0)break;
         const x0=x+r*.17*sin(a)*sin(f*PI),h=base+(y-base)*(1.57*f-.57*f*f);
         const l=1-j/14;
         cinta(x0,h,z,x0,h-r*.078,z,r*.02*l,oro,l+.4);
         if(!j)lucero(x0,h,z,.064*r,blanco,1.3)
       }
       return
     }
     const d=1-exp(-3.2*t),caida=.31*t*t;
     const q=max(0,t-.168+.055*t),prev=1-exp(-3.2*q);
     if(t<.31)lucero(x,y,z,r*.14*(1-t/.31),blanco,1.7);
     for(const [u,v,w,vida,l]of chispa){
       const f=t/(vida*1.22);if(f>=1)continue;
       const s=r*(l<.27?.61:1),b=sat((1-f)*3.1),luz=(.84+.16*cos(16*t+21*l))*b;
       const X=x+s*u*d,Y=y+s*v*d-r*caida,Z=z+s*w*d;
       cinta(X,Y,Z,x+s*u*prev,y+s*v*prev-r*.31*q*q,z+s*w*prev,r*(.009+.011*l)*b,
         l<.22?blanco:color,luz*1.51);
       if(l>.49&&f<.86)lucero(X,Y,Z,r*.029*b*(.62+l),blanco,luz*1.38)
     }
   }
   const colores=['#ffaf34','#ff5e43','#46dafa','#ffbb48','#ff82dd'];
   const punto=vec();
   return function pintar(camera,t,lista,c,w,h){
     // El destello de cada explosión tiñe brevemente el aire a su alrededor.
     c.save();c.globalCompositeOperation='lighter';
     for(const [hora,x,y,z,r,id]of lista){
       const dt=t-hora;
       if(dt<0||dt>1.1)continue;
       punto.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
       if(punto.z>=0)continue;
       const tam=-h*.5*camera.projectionMatrix.elements[5]*r/punto.z;
       punto.applyMatrix4(camera.projectionMatrix);
       const a=.5*w*(1+punto.x),b=.5*h*(1-punto.y);
       if(abs(a-w/2)>w/2+tam*2||abs(b-h/2)>h/2+tam*2)continue;
       const radio=tam*(.48+1.12*(1-exp(-4*dt)));
       const g=c.createRadialGradient(a,b,0,a,b,radio);
       const color=colores[id];
       g.addColorStop(0,dt<.11?'#ffebc5':color);g.addColorStop(.52,color+'80');g.addColorStop(1,color+'00');
       c.globalAlpha=.6*exp(-7*dt)+.24*(1-dt/1.1);
       c.fillStyle=g;c.fillRect(a-radio,b-radio,radio*2,radio*2)
     }
     c.restore();
     k=0;
     eje.setFromMatrixColumn(camera.matrixWorld,0);arriba.setFromMatrixColumn(camera.matrixWorld,1);
     for(const [tiempo,x,y,z,r,id,base=0]of lista)cohete(t-tiempo,x,y,z,r,id,base);
     red.visible=k>0;
     if(!k)return;
     if(k<usados)P.array.fill(0,k*3,usados*3);
     usados=k;geo.setDrawRange(0,k*1.5);P.needsUpdate=C.needsUpdate=true
   }
 }
 // Florencia sólo se construye cuando el atlas entrega un acierto. En planta
 // el Arno cruza la ciudad al sur del Duomo, a los pies de la Signoria.
 function ciudad(entorno,Obra,puente,duomo){
   const {M,Model,group,ease,mix}=entorno;
   const world=new M.Scene(),camera=new M.PerspectiveCamera(42,1,.1,400);
   world.background=new M.Color(0x12162e);
   const rnd=generador(7398),casas=new Model(2),agua=new Model(2),plaza=new Obra();
   const tejas=[0xc1553d,0x96433a,0xd66a48,0xb93830,0x984236,0xc55432];
   const ocres=[0xd29064,0xbf7657,0xffcb88,0xe29b6a,0xb46451];
   const luz=0xffdb82,pared=0xe6a953,rio=0x13476a;
   const raiz=group(world);
   const cauce=x=>8+.22*x+1.6*sin(.138*x);
   const banda=(x1,x2,z1,z2,g,h,c)=>{
     const k=agua.vert(x1,h,z1-g,c);
     agua.vert(x1,h,z1+g,c);agua.vert(x2,h,z2+g,c);agua.vert(x2,h,z2-g,c);
     agua.face(k,k+1,k+2,k+3)
   };
   casas.wall(0,-.8,0,268,.8,284,0x37283b);
   for(let i=-65;i<65;i++){
     const x=i*2,z=cauce(x),Z=cauce(x+2);
     banda(x,x+2,z,Z,6.6,-.33,0x63424a);
     banda(x,x+2,z,Z,5.25,-.28,0x281e35);
     banda(x,x+2,z,Z,5,-.24,rio);
     for(const s of [-1,1]){
       banda(x,x+2,z+5.23*s,Z+5.23*s,.165,-.21,pared);
       banda(x,x+2,z+4.93*s,Z+4.93*s,.085,-.205,0x72a59b);
       casas.wall(x,.04,z+s*5.53,.145,.16,.17,luz)
     }
     for(let j=0;j<10;j++){
       const u=rnd()*2,v=cauce(x+u)+rnd()*9.7-4.85;
       const l=rnd()*.93+.17;
       banda(x+u,x+u+l,v,v+l*.25,.026+rnd()*.057,-.18,
         rnd()<.23?0xdf9d58:rnd()<.42?0x3886a1:0x235975)
     }
   }
   // Plazas, callejones, pequeños jardines y bloques de longitud variable.
   casas.wall(-2,-.37,-7,17,.19,14,0x89584e);
   casas.wall(10,-.37,-.7,12,.19,10.8,0x80504e);
   const parque=(x,z)=>{
     casas.cyl(x,-.21,z,2.1,.2,0x243633,8);
     for(let i=0;i<5;i++){
       const a=2.4*i,r=rnd()*1.7;
       casas.cyl(x+sin(a)*r,1,z+cos(a)*r,.63+rnd()*.23,2.4+rnd()*1.6,
         i%2?0x285244:0x163b39,6,.086)
     }
   };
   const angulo=x=>.1+.2*cos(x*.138);
   for(let j=-19;j<=19;j++){
     let X=-94+rnd()*4;
     while(X<94){
       const b=2.15+rnd()*4.15,d=2.98+rnd()*.89,x=X+b/2;
       X+=b+(rnd()<.17?1.54:.24+rnd()*.27);
       const desvio=1.48*sin(x*.138)+.82*sin(j*.64+.07*x);
       const z=j*4.29+.12*x+desvio-1.6,ang=angulo(x)+.048*cos(j*.64+.07*x);
       if(abs(z)>80||abs(z-cauce(x))<8.24)continue;
       if(x>-11&&x<6&&z>-17&&z<.4||abs(x-10)<6.2&&abs(z-.5)<5.4)continue;
       const cerca=x*x+z*z<2490,h=1.18+rnd()*2.2;
       const tinta=tejas[Math.floor(rnd()*tejas.length)];
       if(!cerca){casas.wall(x,h*.43,z,b,h,d,rnd()<.6?0x4c3241:0x683640,0,-ang);continue}
       if(rnd()<.108){parque(x,z);continue}
       casas.wall(x,h*.5-.24,z,b,h,d,ocres[Math.floor(rnd()*ocres.length)],0,-ang);
       const p=(u,v,t)=>[x+u*cos(ang)-t*sin(ang),h+v-.2,z+t*cos(ang)+u*sin(ang)];
       const a=p(-b/2,0,d/2),q=p(b/2,0,d/2),e=p(b/2,0,-d/2),f=p(-b/2,0,-d/2);
       const A=b<3.41?p(0,.82,d*.33):p(-b*.36,.76,0),B=b<3.41?p(0,.82,-d*.33):p(b*.36,.76,0);
       if(b<3.41){
         plaza.pol([a,f,B,A],tinta,[-.67,.75,0]);plaza.pol([q,e,B,A],tinta,[.6,.8,0]);
         plaza.pol([a,q,A],tinta,[0,.82,.57]);plaza.pol([f,e,B],tinta,[0,.73,-.64])
       }else{
         plaza.pol([a,q,B,A],tinta,[0,.82,.57]);plaza.pol([f,e,B,A],tinta,[0,.73,-.64]);
         plaza.pol([q,e,B],tinta,[1,0,0]);plaza.pol([a,A,f],tinta,[-1,0,0])
       }
       if(rnd()<.43)casas.wall(x-.78,h+.49,z,.33,.79,.32,0xc68464);
       for(let u=.55;u<b-.21;u+=1.1){
         const [X,Y,Z]=p(u-b/2,-.76,d/2+.011);
         casas.wall(X,Y,Z,.31,.52,.062,rnd()<.64?luz:0x462e3f,0,-ang)
       }
       if(rnd()<.65)casas.wall(x+b*.56,.05,z+d*.52,.14,.12,.17,luz)
     }
   }
   const catedral=duomo.clone();raiz.add(catedral);
   catedral.scale.setScalar(.32);catedral.rotation.y=-1.05;catedral.position.set(-6.3,0,-5.95);
   const eje=group(raiz,-1,-.28,cauce(-1));eje.rotation.y=1.22;
   const tiendas=puente.clone();eje.add(tiendas);tiendas.scale.setScalar(.278);tiendas.position.set(0,0,-15*.278);
   for(const x of [-35,-17,16,34]){
     const z=cauce(x),m=new Obra(),e=group(raiz,x,-.18,z);e.rotation.y=1.32;
     m.wall(0,.64,0,12.6,.33,1.97,0xe6b27f);
     for(const s of [-1,1]){
       for(let j=-1;j<=1;j++)m.arco(j*4,.015,s*.93,1.85,.54,.24,0xf5c985,9);
       for(let j=-3;j<=3;j++)m.cyl(j*1.76,.94,s*.76,.086,.2,[1,.85,.39],5)
     }
     m.mesh(e)
   }
   // El almenado y la torre asimétrica del Palazzo Vecchio.
   plaza.wall(9.4,2.21,-.18,6.49,4.92,5.33,0xb5794f);
   plaza.wall(9.4,4.83,-.18,6.84,.5,5.76,0xf7b478);
   plaza.wall(9.4,5.12,-.18,6.26,.21,5.17,0xab4430);
   for(let j=0;j<9;j++){
     plaza.wall(6.4+j*.75,5.28,2.62,.39,.62,.34,0xe5a870);
     for(let l=0;l<3;l++)plaza.plano(6.5+j*.73,1.1+l*1.21,2.51,.3,.56,[1,.79,.39])
   }
   plaza.wall(8.15,7.21,1.62,1.47,5.53,1.58,0xb7744f);
   plaza.wall(8.15,9.73,1.62,1.97,.61,1.95,0xffcd86);
   plaza.disco(8.15,8.52,2.426,.524,0x392946);
   for(const s of [-1,1])for(const q of [-1,1])
     plaza.cyl(8.15+.61*s,10.64,1.62+.6*q,.12,1.53,0xffc97e,6);
   plaza.cyl(8.15,12,1.62,1.24,2.23,0xa04035,4,.06);
   plaza.cyl(8.15,13.43,1.62,.056,.96,luz,6);
   for(let i=0;i<57;i++){
     const x=rnd()*70-35,z=cauce(x)+6.01*(i%2?1:-1);
     casas.cyl(x,.69,z,.36,1.83,0x1e4a42,7,.05)
   }
   agua.mesh(raiz);casas.mesh(raiz);plaza.mesh(raiz);
   const fiesta=fuegos(entorno,world);
   const lista=[[1.27,-12,14,3,9.6,0],[1.68,13,16,9,10.7,1],[2.25,2,14,-12,9.3,2],
     [2.77,-9,15,12,10.8,4],[3.17,15,11,-4,9.4,0],[3.68,7,17,14,10.3,2],[4.05,-14,12,-2,10.2,0],[4.29,1,16,-11,8.4,1]];
   function frame(t,w,h,c){
     const u=motion?ease(0,5,t):.65,ang=mix(1.47,.82,u),giro=mix(-.11,.45,u);
     const largo=mix(64,49,u)*max(1,h/w),d=largo*1.16;
     camera.aspect=w/h;camera.fov=2*Math.atan(.5/1.16)*180/PI;
     camera.position.set(d*cos(ang)*sin(giro),d*sin(ang)+1,d*cos(ang)*cos(giro));
     camera.lookAt(0,1,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();

     const g=c.createRadialGradient(w/2,h*.46,min(w,h)*.15,w/2,h*.46,Math.hypot(w,h)*.55);
     g.addColorStop(0,'#1e163400');g.addColorStop(.6,'#1e112c52');g.addColorStop(1,'#0b102ce6');
     c.fillStyle=g;c.fillRect(0,0,w,h);
     fiesta(camera,t,lista,c,w,h);
     return {world,camera}
   }
   return {frame,world}
 }
 return {ciudad,fuegos}
})();
