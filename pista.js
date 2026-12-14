'use strict';
// Monoplaza orientado hacia +Z. Un único modelo para la vitrina, el
// primer plano y la carrera, con colores de vértice para ambos motores.
const Circuito=(()=>{
 const {sin,cos,PI,abs,min,max}=Math;
 function coche(Model,azul=0x218edc,oro=0xffcf18,detalle=true){
   const b=new Model(2),carbon=0x1b2030,goma=0x161926,gris=0x44495c,blanco=0xfffaeb;
   const tono=(n,k)=>[(n>>16)*k/255,(n>>8&255)*k/255,(n&255)*k/255].map(v=>min(1,v));
   function panel(c,...p){b.face(...p.map(a=>b.vert(...a,c)))}
   // Secciones del fuselaje. Una banda clara en el borde y otra en sombra.
   function casco(filas,color){
     let previo;
     for(const [z,y,w,h] of filas){
       const aro=[[-1,0],[-1,.61],[-.64,.94],[0,1],[.64,.94],[1,.61],[1,0]].map(([i,j])=>[i*w,y+h*j,z]);
       if(previo)for(let i=0;i<6;i++)panel(tono(color,[.69,.92,1.12,1,.81,.62][i]),previo[i],previo[i+1],aro[i+1],aro[i]);
       previo=aro
     }
   }
   function barra(x,y,z,w,h,d,c,a=0){
     b.wall(x,y,z,w,h,d,c,0,0,a);
     b.wall(x,y+h/2,z,w,.005,d,tono(c,1.27),0,0,a)
   }
   // Suelo de carbono, patín central, quilla y difusor.
   b.wall(0,.115,-.24,1.39,.082,2.38,carbon);
   b.wall(0,.155,.98,.44,.096,1.4,carbon);
   b.wall(0,.112,-1.63,.90,.086,.78,carbon);
   b.wall(0,.068,-.21,.19,.014,3.43,0x927157);
   for(const s of [-1,1]){
     b.wall(s*.672,.068,-.238,.023,.02,2.38,gris);
     for(const x of [.155,.30,.454])b.wall(s*x,.094,-1.795,.022,.11,.62,gris,0,0,.085);
     if(detalle)for(let j=0;j<10;j++){
       b.cyl(s*.574,.067,-1.29+j*.231,.014,.017,0x9b9baa,7);
       b.wall(s*.407,.071,-1.26+j*.229,.215,.012,.008,0x2d3344,0,.28*s)
     }
   }
   casco([[-1.79,.16,.13,.22],[-1.04,.16,.43,.33],[-.44,.16,.652,.39],[.37,.16,.68,.39],[.56,.16,.566,.23],[.62,.16,.19,.21]],azul);
   casco([[-1.72,.28,.09,.13],[-.84,.32,.222,.45],[-.337,.37,.195,.64],[-.24,.39,.166,.491]],azul);
   casco([[-1.56,.374,.047,.061],[-.39,.647,.103,.38],[-.278,.656,.134,.36]],oro);
   casco([[.15,.297,.286,.33],[.674,.273,.255,.267],[1.4,.245,.164,.199],[2.12,.155,.088,.131],[2.195,.191,.047,.038]],azul);
   casco([[.51,.511,.13,.07],[1.42,.368,.119,.099],[2.178,.196,.068,.084]],oro);
   b.ball(0,.907,-.265,.085,.081,.038,goma);
   b.ball(0,.57,.002,.236,.065,.285,carbon);
   b.ball(0,.652,0,.168,.184,.174,(x,y,z)=>z>.42&&abs(y)<.27?0x121a35:y>.48?0x24adff:y>.13?blanco:y>-.27?0xff3926:oro,16,10);
   barra(0,1.059,-.376,.22,.043,.104,0xff4432);
   // Alas y soportes.
   barra(0,.729,-2.015,1.13,.078,.328,azul,-.18);
   barra(0,.882,-2.139,1.17,.085,.159,oro,-.3);
   barra(0,.214,-2.012,1.15,.081,.134,azul);
   barra(0,.116,2.027,1.57,.063,.425,oro,.08);
   barra(0,.19,1.88,1.53,.042,.148,azul,.22);
   b.wall(0,.307,-2.103,.166,.126,.024,0xff3446);
   for(const s of [-1,1]){
     b.wall(.572*s,.591,-2.002,.049,.665,.498,azul);
     b.wall(.596*s,.802,-2.002,.014,.116,.488,oro);
     b.wall(.782*s,.175,2.014,.042,.241,.453,azul);
     b.wall(.113*s,.193,2.02,.022,.11,.135,carbon);
     b.wall(.427*s,.377,.526,.266,.156,.054,goma,0,s*.14);
     b.wall(.652*s,.368,-.032,.051,.172,.84,oro);
     b.wall(.438*s,.538,-.02,.378,.037,.571,oro);
     b.wall(.438*s,.56,-.11,.321,.017,.041,blanco);
     b.rod([s*.221,.457,.336],[s*.39,.644,.393],.014,.012,carbon,6);
     b.wall(s*.392,.646,.396,.125,.076,.073,oro);
     for(const z of [-1.466,1.346]){
       const radio=z>0?.326:.35, n=detalle?32:14;
       for(const y of [.215,.443])for(const offset of [-.336,.327])
         b.rod([.13*s,y,z+offset],[.718*s,.335,z],.021,.028,carbon,6);
       function rueda(x,u,r,c){b.rod([s*x,radio,z],[s*u,radio,z],r,r,c,n)}
       rueda(.574,.948,radio,goma);
       if(detalle)for(let j=0;j<4;j++)rueda(.639+j*.079,.651+j*.079,radio+.004,0x080c16);
       rueda(.95,.957,radio*.91,gris);
       rueda(.958,.962,radio*.84,goma);
       rueda(.963,.97,.211,0xb6b8bf);rueda(.971,.979,.174,carbon);
       rueda(.98,.996,.061,oro);
       if(detalle)for(let j=0;j<9;j++){
         const a=j*PI*2/9;
         b.rod([s*.982,radio,z],[s*.982,radio+.181*cos(a),z+.181*sin(a)],.015,.009,0x9b9fa7,5)
       }
     }
   }
   // Dorsal 5 en ambas placas del alerón y banda española.
   if(detalle)for(const s of [-1,1]){
     for(const y of [.694,.585,.476])b.wall(.60*s,y,-2.01,.012,.036,.16,blanco);
     b.wall(.60*s,.644,-2.07,.012,.104,.04,blanco);
     b.wall(.60*s,.53,-1.95,.012,.104,.04,blanco)
   }
   for(const [i,c] of [0xe3212b,oro,0xe3212b].entries())b.wall(0,.739+i*.039,-2.239,.41,.039,.014,c);
   return b
 }
 function construir({M,Model,vec},pista){
   const mundo=new M.Scene(),cam=new M.PerspectiveCamera(60,1,.15,860);
   const {punto,largo}=pista;
   const blanco=0xfff0cc,rojo=0xf84851,oro=0xffc448,azul=0x1870bd,noche=0x1c2442;
   let semilla=135;
   const azar=()=>((semilla=(1664525*semilla+1013904223)>>>0)/4294967296);
   // Franjas del asfalto, arcenes, pianos, línea de meta y barreras.
   function cinta(m,d,e,l,r,y,h,c,b=c){
     const u=punto(d,l),v=punto(d,r),w=punto(e,r),q=punto(e,l);
     m.face(m.vert(u.x,y,u.z,c),m.vert(v.x,h,v.z,b),m.vert(w.x,h,w.z,b),m.vert(q.x,y,q.z,c))
   }
   for(let d0=0;d0<largo;d0+=60){
     const m=new Model(2);
     for(let d=d0;d<min(largo,d0+60);d+=2){
       const e=min(d+2,largo);
       for(const s of [-1,1]){
         const banda=(l,r,y,h,c,b)=>cinta(m,d,e,l*s,r*s,y,h,c,b);
         banda(0,3.8,0,0,0x514f68,0x44435a);
         banda(3.8,6.6,0,0,0x44435a,0x595773);
         banda(6.6,6.9,0,0,blanco);
         banda(6.9,7.88,.006,.062,d%4?rojo:blanco);
         banda(7.88,10.66,0,0,0x41b3a5,0x207c80);
         banda(10.66,10.66,0,.91,d%16<8?azul:noche,d%16<8?0x289ce4:0x394467);
         banda(10.66,10.66,.91,1.04,oro);
         banda(10.66,10.96,1.04,1.04,blanco);
         if(d%16===0){
           const a=punto(d,11*s);
           m.cyl(a.x,2.24,a.z,.069,4.5,noche,5);
           m.ball(a.x,4.49,a.z,.154,.139,.154,blanco,7,5);
           m.wall(a.x,3.46,a.z,.085,1.34,.77,d%32?azul:oro,0,a.a+.52*s)
         }
         if(d%32===0&&abs(pista.giro(d,10))<.037){
           const a=punto(d,16*s),h=3+azar()*6;
           m.cyl(a.x,h/2,a.z,1.48,h,azar()<.5?0x174354:0x236163,7,.01)
         }
       }
       if(d%12===0)cinta(m,d,e,-.07,.07,.009,.009,0xc3b9ab);
     }
     m.mesh(mundo)
   }
   const entorno=new Model(2);
   entorno.wall(-137,-.21,0,1300,.3,1300,0x234d59);
   for(let j=0;j<20;j++)for(let k=0;k<3;k++)
     cinta(entorno,k*.65,(k+1)*.65,(j-10)*.66,(j-9)*.66,.022,.022,(j+k)%2?blanco:0x13182d);
   for(let i=0;i<5;i++){
     const d=-3-7.75*i,l=i%2?2.3:-2.3;
     cinta(entorno,d+2,d+2.17,l-1.42,l+1.42,.022,.022,blanco);
     for(const s of [-1,1])cinta(entorno,d+1,d+2,l+s*1.28,l+s*1.42,.022,.022,blanco)
   }
   for(const d of [1,327,708,967]){
     const a=punto(d),arco=new Model(2);
     for(const s of [-1,1])arco.wall(10.2*s,3.14,0,.62,6.28,1.2,noche);
     arco.wall(0,6.573,0,21,2.15,1.29,noche);
     arco.wall(0,5.51,0,21,.11,1.38,oro);
     for(let i=-16;i<=16;i++)for(let j=0;j<3;j++){
       if(abs(i)<4)continue;
       arco.wall(i*.603,6+j*.586,-.666,.6,.58,.08,(i+j)%2?blanco:azul)
     }
     for(const s of [-1,0,1]){
       arco.wall(s*1.16,6.59,-.76,.7,.7,.09,oro,0,0,0,PI/4);
       arco.wall(s*1.16,6.59,-.81,.39,.39,.09,blanco,0,0,0,PI/4)
     }
     arco.mesh(mundo,a.x,0,a.z).rotation.y=a.a
   }
   // Gradas en la recta, boxes iluminados y espectadores.
   for(let z=-49;z<80;z+=16){
     const a=punto(z),m=new Model(2);
     m.wall(17,3,0,10,6,16,noche);
     m.wall(16,6.28,0,11,.48,16,azul);
     for(let i=0;i<7;i++){
       m.wall(11.9,3.54,i*2.15-6.5,.23,3.05,1.87,i%3?0xffba70:0xffe6ba);
       m.wall(-12.2-i*.94,1.1+i*.7,0,1.04,.7,16,0x454161);
       for(let j=-9;j<=9;j++)m.wall(-12.2-i*.94,1.68+i*.7,j*.82,.51,.31+azar()*.5,.53,[rojo,blanco,oro,azul,0x8583d6][Math.floor(azar()*5)])
     }
     m.wall(-16,8.34,0,11,.34,16,0x2d3051,0,0,0,-.132);
     m.wall(-10.56,7.62,0,.21,.23,16,blanco);
     m.wall(-19,4.1,0,.34,8.3,.34,noche);
     m.mesh(mundo,a.x,0,a.z).rotation.y=a.a
   }
   entorno.mesh(mundo);
   // Horizonte concéntrico. Las siluetas lejanas se mueven con la cámara.
   const cielo=new Model(2);
   function anillo(r,y,altura,c,b,n){
     let anterior;
     for(let i=0;i<=n;i++){
       const a=2*PI*i/n,x=r*sin(a),z=r*cos(a);
       const h=altura(a);
       const par=[cielo.vert(x,y,z,c),cielo.vert(x,h,z,b)];
       if(i)cielo.face(anterior[0],anterior[1],par[1],par[0]);
       anterior=par
     }
   }
   anillo(560,-20,()=>45,0xffb46a,0xff8578,64);
   anillo(560,45,()=>159,0xff8578,0x805692,64);
   anillo(560,159,()=>360,0x805692,0x202957,64);
   anillo(560,360,()=>1400,0x202957,0x141b43,64);
   for(let i=0;i<160;i++){
     const a=azar()*2*PI,y=99+azar()*375,r=.22+azar()*.63;
     cielo.wall(510*sin(a),y,510*cos(a),r,r,r,blanco)
   }
   cielo.ball(47,64,489,35,35,8,0xffe5a5,32,20);
   for(let i=0;i<2;i++)anillo(440-i*58,-32,a=>32-i*12+sin(11*a+i)*12+cos(23*a)*8+cos(51*a)*3,i?0x41385b:0x875073,i?0x684568:0xbe6478,240);
   const fondo=cielo.mesh(mundo);
   const ciudad=new Model(2);
   for(let j=0;j<98;j++){
     const a=j*2*PI/98,x=sin(a)*307-140,z=cos(a)*307,h=8+azar()*42;
     ciudad.wall(x,h/2,z,12,h,12,azar()<.5?0x353557:0x524268,0,a);
     if(j%4===0)ciudad.cyl(x,h+4,z,.39,8,oro,5);
     for(let i=0;i<h/4-1;i++)if(azar()<.63)ciudad.wall(x,h-2-i*4,z,12.1,.79,12.1,azar()<.4?0xffb373:0x8879a5,0,a)
   }
   ciudad.mesh(mundo);
   const coches=[[0x218edc,0xffcf18],[0xe7283f,blanco],[0xc1cfdf,0x00c5a6],[0xf17e22,noche],[0xa859f3,0xff95ba]].map(([c,b],i)=>{
     const obj=coche(Model,c,b,!i).mesh(mundo);
     const sombra=new Model(2);
     sombra.ball(0,.044,0,1.19,.012,2.34,0x24243a,16,4);
     sombra.mesh(obj);
     if(!i){
       const luz=new Model(2);
       luz.wall(0,.31,-2.131,.22,.134,.02,0xff6247);
       obj.freno=luz.mesh(obj)
     }
     return obj
   });
   function vista(p,w,h,freno){
     const a=cam.aspect=w/h;
     cam.fov=a<1?min(78,60+max(0,.5-a)*65):48;
     cam.updateProjectionMatrix();
     const curva=pista.giro(p.d,9);
     for(let i=0;i<coches.length;i++){
       const o=coches[i],r=i?p.rivales[i-1]:p,v=punto(r.d,r.l);
       o.visible=!i||r.d>p.d-3.2;
       o.position.set(v.x,0,v.z);
       o.rotation.y=v.a-(i?0:p.vl*.009);
       if(!i)o.freno.visible=!!freno
     }
     const v=punto(p.d,p.l*.84),ang=v.a+curva*2.15;
     const distancia=a<1?9.08:8.8;
     cam.position.set(v.x-distancia*sin(ang),(a<1?4.29:3.37)+p.v*.003,v.z-distancia*cos(ang));
     cam.lookAt(v.x+sin(ang)*9,-.45,v.z+cos(ang)*9);
     fondo.position.copy(cam.position);
     return {mundo,cam}
   }
   return {vista,dispose(){mundo.traverse(o=>o.geometry?.dispose())}}
 }
 return {coche,construir}
})();
