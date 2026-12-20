'use strict';
// Monoplaza orientado hacia +Z. Un único modelo para la vitrina, el
// primer plano y la carrera, con colores de vértice para ambos motores.
const Circuito=(()=>{
 const {sin,cos,PI,abs,min,max}=Math;
 function coche(Model,azul=0x218edc,oro=0xffcf18,detalle=true,cascoPiloto=0x24adff,piloto=true){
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
   if(piloto){
     b.ball(0,.652,0,.168,.184,.174,(x,y,z)=>z>.42&&abs(y)<.27?0x121a35:y>.48?cascoPiloto:y>.13?blanco:y>-.27?(detalle?0xff3926:azul):oro,16,10);
   }else{
     // Cabina vacía: la cámara ocupa el lugar del piloto. El morro y
     // los retrovisores siguen siendo los de la misma maqueta.
     b.ball(0,.59,-.085,.146,.11,.142,0x101521,16,10);
     for(const lado of [-1,1]){
       b.rod([lado*.218,.595,-.17],[lado*.22,.59,.22],.025,.018,carbon,8);
       b.rod([lado*.22,.59,.22],[lado*.13,.617,.38],.018,.012,carbon,8);
     }
   }
   barra(0,1.059,-.376,.22,.043,.104,0xff4432);
   // Alas y soportes.
   barra(0,.729,-2.015,1.13,.078,.328,azul,-.18);
   barra(0,.882,-2.139,1.17,.085,.159,oro,-.3);
   barra(0,.214,-2.012,1.15,.081,.134,azul);
   barra(0,.116,2.027,1.57,.063,.425,oro,.08);
   barra(0,.19,1.88,1.53,.042,.148,azul,.22);
   // Remate del morro y perfiles superpuestos del alerón delantero.
   b.ball(0,.218,2.15,.079,.049,.062,azul,12,6);
   barra(0,.087,2.241,1.6,.019,.018,carbon);
   b.wall(0,.307,-2.103,.166,.126,.024,0xff3446);
   for(const s of [-1,1]){
     b.wall(.572*s,.591,-2.002,.049,.665,.498,azul);
     b.wall(.596*s,.802,-2.002,.014,.116,.488,oro);
     b.wall(.782*s,.175,2.014,.042,.241,.453,azul);
     barra(.538*s,.224,1.94,.449,.024,.151,oro,.26);
     b.wall(.777*s,.109,2.251,.09,.028,.022,blanco);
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
       if(detalle||z>0)for(let j=0;j<4;j++)rueda(.639+j*.079,.651+j*.079,radio+.004,0x080c16);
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
     b.wall(.60*s,.644,-2.01+.06*s,.012,.104,.04,blanco);
     b.wall(.60*s,.53,-2.01-.06*s,.012,.104,.04,blanco)
   }
   if(detalle)for(const [i,c] of [0xe3212b,oro,0xe3212b].entries())b.wall(0,.739+i*.039,-2.239,.41,.039,.014,c);
   return b
 }
 function construir({M,Model,vec,scene3,kitten,apartar},pista){
   const {punto,largo,hitos:h,escala:K}=pista;
   const mundo=scene3,cam=new M.PerspectiveCamera(60,1,.0025,14);
   const raiz=new M.Group(),via=new M.Group();
   mundo.add(raiz);raiz.scale.setScalar(1/K);raiz.add(via);
   const restaurar=apartar(),platon=kitten();
   raiz.add(platon.base);
   const blanco=0xfff0cc,rojo=0xef3840,oro=0xffc448,azul=0x1870bd,noche=0x1c2442;
   const sat=t=>min(1,max(0,t)),mix=(a,b,u)=>a+(b-a)*u;
   function ease(a,b,t){const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
   function poner(obj,d,l=0,y=0){
     const v=punto(d,l);
     obj.position.set(v.x,v.y+y,v.z);obj.rotation.set(v.inclinacion,v.a,0,'YXZ');
     return obj
   }
   // Los tramos de plástico encajan a lo largo de la curva. Los cantos y las
   // juntas, además de los pianos, sirven de referencia para medir la velocidad.
   function cinta(m,d,e,l,r,y,z,c,b=c){
     const u=punto(d,l),v=punto(d,r),w=punto(e,r),q=punto(e,l);
     m.face(m.vert(u.x,u.y+y,u.z,c),m.vert(v.x,v.y+z,v.z,b),
       m.vert(w.x,w.y+z,w.z,b),m.vert(q.x,q.y+y,q.z,c))
   }
   const tunel=h.sofa,finTunel=h.ventana;
   for(let d0=-54;d0<largo+24;d0+=72){
     const m=new Model(2);
     for(let d=d0;d<min(largo+24,d0+72);d+=2){
       const e=d+2,oscuro=d>=tunel&&d<=finTunel;
       const pavimento=oscuro?0x282941:0x434658;
       for(const s of [-1,1]){
         const banda=(l,r,y,z,c,b)=>cinta(m,d,e,l*s,r*s,y,z,c,b);
         banda(0,4.76,0,0,pavimento,oscuro?0x21233b:0x35384b);
         banda(4.76,6.6,0,0,oscuro?0x21233b:0x35384b,oscuro?0x383757:0x505369);
         banda(6.6,6.9,0,0,blanco);
         banda(6.9,8.52,0,.085,d%4?rojo:blanco,d%4?0xbb2334:0xd9d4c8);
         banda(8.52,9.52,.085,.085,0x151729,oscuro?0x275674:0x151729);
         banda(9.52,9.52,.085,1.04,oscuro?0x174b72:0x92202d);
         banda(9.52,9.94,1.04,1.04,oscuro?0x66e8f4:0xffbc41);
         banda(9.94,9.94,1.04,-.35,oscuro?azul:rojo);
         banda(3.21,3.35,.014,.014,0x1e2333);
         banda(3.35,3.414,.014,.014,0x9494a0);
         if(d%12===0)banda(5.85,6.31,.026,.026,oro);
         if(d%22===0)banda(9.49,9.49,.18,.91,oscuro?0xa9ffff:0xfff3cf)
       }
       if(d%18===0)cinta(m,d,d+.061,-6.6,6.6,.02,.02,0x181e30);
       if(d%12===0)cinta(m,d,e,-.064,.064,.021,.021,0xc3b9ab);
       if(d<h.estudio)for(const l of [-1,1])cinta(m,d,e,0,l*9.94,-.35,-.35,0x4c2639);
       if(oscuro&&d%10===0){
         cinta(m,d,d+.12,-6.6,6.6,.025,.025,0x597390);
         // Tubos de luz bajo el sofá. El reflejo se atenúa a ambos lados.
         if(d%20===0){
           for(const [a,b,c0,c1] of [[-2,-.53,noche,0x24639a],[-.53,-.34,0x3889c1,0x68eaff],[-.34,.34,0xe3ffff,0xe3ffff],[.34,.53,0x68eaff,0x3889c1],[.53,2,0x24639a,noche]]){
             for(const s of [-1,1]){
               const i=punto(d+a),j=punto(d+a,9.91*s),k=punto(d+b,9.91*s),l=punto(d+b);
               const luz=(p,c)=>m.vert(p.x,p.y+9.27,p.z,c);
               m.face(luz(i,c0),luz(j,c0),luz(k,c1),luz(l,c1))
             }
           }
         }
         for(let s of [-1,1]){
           const q=punto(d,9.9*s);
           m.cyl(q.x,q.y+4.72,q.z,.141,9.45,0x327abb,7);
           for(let j=0;j<3;j++)m.ball(q.x,q.y+1.6+3.46*j,q.z,.27,.25,.27,j===1?oro:0xc2ffff,7,5)
         }
       }
     }
     m.mesh(via)
   }
   const marcas=new Model(2);
   for(const l of [0,largo])for(let j=0;j<20;j++)for(let k=0;k<3;k++)
     cinta(marcas,l+k*.65,l+(k+1)*.65,(j-10)*.66,(j-9)*.66,.044,.044,(j+k)%2?blanco:0x13182d);
   for(const {d,l} of Parrilla.cajones){
     cinta(marcas,d+2,d+2.17,l-1.42,l+1.42,.053,.053,blanco);
     for(const s of [-1,1])cinta(marcas,d+1,d+2,l+s*1.28,l+s*1.42,.053,.053,blanco)
   }
   marcas.mesh(via);
   // Pórticos de piezas de construcción, con botones redondos en la hilera superior.
   function portico(d){
     const m=new Model(2);
     for(const s of [-1,1]){
       for(let j=0;j<5;j++)m.wall(10.24*s,.92+1.84*j,0,1.44,1.8,1.71,j%2?azul:noche);
       m.wall(10.24*s,1.12,0,1.56,2,2.1,oro)
     }
     m.wall(0,10.22,0,22.17,2.45,1.94,noche);
     for(let j=-12;j<=12;j++){
       for(let k=-1;k<=1;k++)
         m.wall(j*.876,10.24+.74*k,-.989,.876,.74,.052,(j+k)%2?blanco:0x1b2440);
       if(j%2===0)m.cyl(j*.876,11.578,0,.47,.29,oro,10)
     }
     m.wall(0,9,0,22.26,.19,2,oro);
     poner(m.mesh(via),d)
   }
   portico(1);portico(largo);
   // El cierre de la recta queda detrás del último cajón, frente a la cortina.
   const fondo=new Model(2);
   fondo.wall(0,4.7,0,20,9.4,.4,noche);
   for(let j=-12;j<=12;j++){
     for(let k=0;k<2;k++)
       fondo.wall(j*.8,7.8+.8*k,.23,.8,.8,.05,(j+k)%2?blanco:0x10182f);
     fondo.wall(j*.8,6.45,.24,.68,.26,.12,0xffefbf);
     fondo.wall(j*.8,1.28,.24,.73,.081,.12,0x56bfff)
   }
   fondo.wall(0,7.2,.23,20,.14,.08,oro);
   fondo.wall(0,4,.21,20,3.8,.04,0x101932);
   for(const lado of [-1,1])for(let n=0;n<3;n++){
     const x=3.82+1.54*n;
     const punta=(u,v)=>fondo.vert(lado*(x+u),4+v,.26,n===1?oro:azul);
     for(const giro of [-1,1])
       fondo.face(punta(0,0),punta(.68,0),punta(1.74,1.5*giro),punta(1.06,1.5*giro))
   }
   poner(fondo.mesh(via),-46);
   const colores=[0x963b30,0x147378,0x653456,0xd78b30,0x2a466d,0x608675];
   // Los libros forman una escalera bajo la rampa y dejan ver el canto de las hojas.
   function libro(m,y,l,a,b,c){
     m.wall(0,y+a*.5,0,b-.4,a-.24,l-.3,0xecc890);
     for(const z of [.074,a-.074])m.wall(0,y+z,0,b,.155,l,c);
     m.wall(-b/2+.24,y+a*.5,0,.57,a,l,c);
     for(const z of [-1,1]){
       m.wall(-b/2-.08,y+a*.5,z*l*.39,.115,a,.42,oro);
       m.wall(-b/2-.08,y+a*.5,z*l*.34,.115,a,.115,oro)
     }
     m.wall(-b/2-.08,y+a*.55,0,.115,a*.26,l*.34,0xedc17c);
     m.wall(b*.5-.16,y+a*.43,0,.05,.058,l-.6,0x95623c)
   }
   for(const [ini,fin]of [[h.libros-22,h.mesa-12],[h.bajada-7,h.estudio-16]]){
     for(let d=ini;d<fin;d+=22){
       const v=punto(d),tope=min(v.y,punto(d+18).y)-.68;
       const m=new Model(2);
       const suelo=d<h.mesa?max(tope-17,1):0;
       const altura=tope-suelo;
       if(altura<=.8)continue;
       const n=Math.ceil(altura/3.6),a=altura/n;
       for(let j=0;j<n;j++)libro(m,suelo+a*j,21,a,24+2*sin(j*3),colores[(j+d)%6]);
       if(suelo>0){
         for(const lado of [-1,1])m.wall(7*lado,suelo*.5,0,1.22,suelo,1.25,azul);
         m.wall(0,suelo-.6,0,18,1.2,16,oro)
       }
       const o=m.mesh(via,v.x,0,v.z);o.rotation.y=v.a+.064*sin(d)
     }
   }
   // Libros a los lados del descenso, vistos desde el asiento del piloto.
   for(const [d,ancho,n] of [[140,15,4],[174,16,6],[213,15,5],[251,16,3],[489,16,4],[517,17,5],[550,16,3]]){
     const u=punto(d),v=punto(d,d<h.mesa?21:-21);
     const m=new Model(2);
     const alto=u.y-8;
     m.wall(0,alto/2,0,9,alto,13,0x283962);
     for(let j=0;j<n;j++)libro(m,alto+j*3.48,22,3.48,ancho+.88*sin(6.7*j),colores[(j+d)%6]);
     const o=m.mesh(via,v.x,0,v.z);o.rotation.y=v.a+(d<h.mesa?PI:0)+.086*sin(d)
   }
   // La balda se prolonga hasta la parrilla de miniaturas.
   const balda=new Model(0);
   balda.wall(5.303,2.386,2.094,.53,.038,1.24,0xc78558,.007);
   balda.wall(5.04,2.379,2.094,.018,.018,1.24,0x955339);
   for(let z of [1.54,2.45])balda.rod([5.56,2.115,z],[5.087,2.375,z],.02,.022,0xd1915b,6);
   // Dos lápices a la altura de los coches, junto al ratón del escritorio.
   for(const [z,c,giro] of [[2.343,0xeab33c,.12],[2.415,0x216d93,-.105]]){
     const x=4.904,y=.899;
     const puntoLapiz=t=>[x+t,y,z+giro*t];
     for(const [a,b,r,s,color] of [[0,.013,.0007,.003,0x292234],[.013,.044,.003,.012,0xf1c197],[.044,.316,.012,.012,c],[.316,.34,.012,.012,0xb7afb5],[.34,.365,.011,.011,0xe6737a]])
       balda.rod(puntoLapiz(a),puntoLapiz(b),r,s,color,6)
   }
   // Elevar el sofá sobre cuatro pies crea el túnel de la última curva.
   for(let x of [-1.71,-2.047])for(let z of [-.58,2.15])balda.cyl(x,.083,z,.055,.166,0x61352c,9);
   balda.mesh(via).scale.setScalar(K);
   const coches=[Parrilla.alonso,...Parrilla.pilotos.slice(0,-1)].map(({color,franja,casco},i)=>{
     const modelo=coche(Model,color,franja,!i,casco);
     if(i===1||i===2){
       // Visera curva con borde y reflejo nítidos en el primer plano de la primera fila.
       const vidrio=(a,y)=>modelo.vert(.173*sin(a),.652+y,.181*cos(a),
         y>.048?0x0c1323:y>.039?0xa9d6ff:y>.012?0x335077:0x0c142a);
       let anterior;
       for(let j=-8;j<=8;j++){
         const borde=[.063,.049,.043,.039,.014,-.023].map(y=>vidrio(j*.15,y));
         if(anterior)for(let k=1;k<borde.length;k++)
           modelo.face(anterior[k-1],anterior[k],borde[k],borde[k-1]);
         anterior=borde
       }
     }
     const obj=modelo.mesh(raiz);
     const sombra=new Model(2);
     sombra.ball(0,.039,0,1.19,.012,2.34,0x24243a,16,4);
     sombra.mesh(obj);
     if(!i){
       const luz=new Model(2);
       luz.wall(0,.31,-2.131,.22,.134,.02,0xff6247);
       obj.freno=luz.mesh(obj)
     }
     return obj
   });
   const sombra=new Model(2).ball(0,0,0,.154,.002,.297,0x493634,26,4).mesh(raiz);
   const ultima=Parrilla.cajones.at(-1),salida=punto(ultima.d,ultima.l);
   function gato(x,z,y,ang,escala,t,bajar,alzar,estirar,lado,mirar){
     const base=platon.base;
     base.position.set(x*K,y*K,z*K);base.rotation.y=ang;
     base.scale.setScalar(K*escala);
     sombra.position.set(x*K,(y+.003)*K,z*K);sombra.rotation.y=ang;sombra.scale.setScalar(K*escala);
     platon.animate(t,0,0,0,false,0);
     platon.atrapar(t,mirar,alzar,estirar,lado,bajar)
   }
   function enfocar(w,h,fov,desde,hacia){
     cam.aspect=w/h;cam.fov=fov;
     cam.position.copy(desde).multiplyScalar(1/K);
     cam.lookAt(hacia.multiplyScalar(1/K));
     cam.updateProjectionMatrix();cam.updateMatrixWorld();
     return {mundo,cam}
   }
   // Las estelas comparten la profundidad de la pista. Los dos primeros
   // cohetes enmarcan el zoom y la segunda salva se abre con el plano.
   const bengalas=new M.Group();
   mundo.add(bengalas);
   let pintarFuegos,salvas,aspecto;
   const frontal=(a,v,zoom)=>max(1.09,1.14/a)/(3.45*(1+(1.45+1.05*v)*zoom));
   function prepararSalvas(a){
     const v=sat((1.36-a)/.76),primero=Parrilla.cajones[0];
     const fondo=2.46,distancia=5.14+fondo;
     function disparo(inicio,x,y,r,color,cerca=false){
       const alto=distancia*frontal(a,v,cerca?.70:0),ancho=alto*a;
       const pos=punto(primero.d-fondo,primero.l+x*ancho);
       const centro=cerca?.54:.04+.27*v;
       return [inicio,pos.x/K,(pos.y+centro+y*alto)/K,pos.z/K,
         r*min(ancho,alto)/K,color,pos.y/K]
     }
     return [
       disparo(1.04,-.60,.45,.43,0,true),disparo(1.17,.59,.53,.46,3,true),
       disparo(2.06,.64,.40,.42,3),disparo(2.21,-.59,.48,.46,0),
       disparo(2.44,.05,.49+.13*v,.49,0),
       disparo(2.61,-.77,.27,.31,1),disparo(2.69,.75,.30,.34,1)
     ]
   }
   function fuegosPole(t,c,w,h){
     if(!pintarFuegos)pintarFuegos=Fiesta.fuegos({Model,vec,sat},bengalas);
     if(aspecto!==w/h){aspecto=w/h;salvas=prepararSalvas(aspecto)}
     bengalas.visible=true;
     pintarFuegos(cam,t,salvas,c,w,h)
   }
   function vista(p,w,h,freno,reloj,parrilla=0,final=0,plano=null){
     const a=w/h,vertical=sat((1.36-a)/.76);
     const post=final>1.17;
     bengalas.visible=false;
     via.visible=!post;
     if(post)return jugando(p,w,h,final-1.17,vertical);
     const arrastre=12*(1-Math.exp(-4.3*final));
     const d=p.d+arrastre;
     for(let i=0;i<coches.length;i++){
       const o=coches[i],r=i?p.rivales[i-1]:p;
       o.visible=!i||r.d>p.d-3.3&&r.d<largo+18;
       poner(o,r.d+arrastre,r.l,.035);
       o.rotation.y-=i?0:p.vl*.009;
       if(!i)o.freno.visible=!!freno
     }
     // La pata se mueve sólo después de la bandera. No modifica la simulación.
     const acercar=ease(largo-114,largo,d);
     const golpe=ease(.17,.41,final)-ease(.54,.91,final);
     const alzar=ease(largo-46,largo,d)-ease(.18,.49,final);
     const ajuste=p.l/K*acercar;
     gato(.729+ajuste,-.329,.004,0,.841,reloj,.42+.48*acercar,alzar,1.08*golpe,-1,-.12);
     platon.base.visible=sombra.visible=d>finTunel;
     const curva=pista.giro(d,9),u=punto(d,p.l*.84);
     const atras=punto(d-9.85,p.l*.83);
     const sentido=u.a+curva*2.35,distancia=9.25+.83*vertical;
     const alto=3.78+1.11*vertical+.002*p.v;
     const ojo=vec(u.x-distancia*sin(sentido),atras.y+alto,u.z-distancia*cos(sentido));
     const mirar=vec(u.x+sin(sentido)*8,u.y-.25+sin(-u.inclinacion)*8,u.z+cos(sentido)*8);
     let fov=mix(51,64,vertical);
     const presentacion=plano?.t;
     if(plano&&presentacion<4){
       // Cenital sin techo. El mismo trazado que recorren los coches.
       const k=ease(0,4,presentacion),ang=.21-.31*k;
       const ancho=mix(11.45,10.15,k),alto=max(10.27,ancho/a);
       cam.far=48;
       const altoCam=10.4-1.42*k;
       const vista=enfocar(w,h,360/PI*Math.atan(alto/(2*(altoCam-1.35))),
         vec(1.63+sin(ang)*.76,altoCam,-.65+cos(ang)*.76).multiplyScalar(K),
         vec(1.63,.65,-.65).multiplyScalar(K));
       return {...vista,aerea:true}
     }
     cam.far=14;
     if(plano){
       const i=plano.indice,r=Parrilla.cajones[i],s=Parrilla.cajones[max(0,i-1)];
       const {paso,giro,zoom}=plano,tramo=mix(r.d,s.d,paso);
       const coche=punto(tramo,mix(r.l,s.l,paso));
       // A la altura del casco, con el alerón delantero en primer plano.
       const tiempo=presentacion-4;
       const acercar=ease(0,1.3,i===0?presentacion-14:tiempo%2)*(1-paso);
       const barrido=4*paso*(1-paso);
       // Rodear el Audi por el lado libre y volver hasta el Renault.
       const abrir=ease(16.22,18,presentacion);
       const angulo=coche.a+PI*giro+.084*cos(tiempo*PI/2)*(1-giro)*(1-zoom);
       const distancia=5.62-.48*acercar+1.15*barrido+2.6*giro+2.45*vertical*sin(PI*giro);
       const altoCam=1.12-.32*acercar+2.1*barrido+3.1*giro;
       const origen=vec(coche.x+distancia*sin(angulo),coche.y+altoCam,coche.z+distancia*cos(angulo));
       const blanco=vec(coche.x,coche.y+mix(.28+.18*vertical,.62,zoom),coche.z);
       ojo.lerp(origen,1-abrir);
       ojo.y+=3.8*sin(PI*abrir);
       mirar.lerp(blanco,1-abrir*abrir);
       // Teleobjetivo sobre la maqueta sin desplazarla de su cajón.
       fov=mix(360/PI*Math.atan(frontal(a,vertical,zoom)),fov,giro);
     }else if(parrilla>0){
       const k=ease(0,1,parrilla),cerca=sat(parrilla-1);
       ojo.lerp(vec(salida.x-8.8+3.9*cerca,salida.y+5.68-4.19*cerca,salida.z+6.85-4.17*cerca),k);
       mirar.lerp(vec(salida.x,salida.y-1.12+1.49*cerca,salida.z-.13),k);
       fov=mix(fov,46+14*vertical-10*cerca,k)
     }else if(final>0){
       const f=ease(0,.84,final);
       ojo.lerp(vec(u.x-5.8,u.y+2.3,u.z+6.6),f);
       mirar.lerp(vec(u.x,u.y+1.12,u.z),f)
     }
     return enfocar(w,h,fov,ojo,mirar)
   }
   // Plano de salida. A partir del mismo Renault, abrimos hasta descubrir
   // los seis juguetes en la alfombra y a Platón empujándolos con la pata.
   function jugando(p,w,h,t,vertical){
     // La pata baja hasta el casco antes de que el coche empiece a deslizarse.
     const abrir=ease(.05,2.38,t),jugar=ease(1.09,1.49,t)-ease(1.49,2.03,t);
     const toque=ease(1.45,1.6,t),mover=1-Math.exp(-3.85*max(0,t-1.86));
     const x=4.32,z=-1.116;
     // La pista está a 1:K. Las seis maquetas de la alfombra están a 1:43.
     const escala=K/43;
     const modelos=[[x-.117-.109*mover,z+.053+.095*mover,-1.28-.49*mover],
       [4.506,-1.006,.58],[4.12,-1.29,-1.9],[4.494,-1.14,2.39],[4.359,-.936,-2.9],[4.21,-.862,.72]];
     for(const [i,o]of coches.entries()){
       const [X,Z,a]=modelos[i];
       o.visible=true;o.scale.setScalar(escala);
       o.position.set(X*K,.018*K,Z*K);o.rotation.set(0,a,0);
       if(o.freno)o.freno.visible=false
     }
     platon.base.visible=sombra.visible=true;
     gato(x,z-.311,.018,0,.81,t,.61+.24*toque,jugar,toque*ease(2.28,1.68,t),-1,-.34-.38*mover);
     const centro=coches[0].position.clone();
     const desde=centro.clone().addScaledVector(vec(-4.6,2.45,6.41),escala*(1+.45*vertical));
     desde.lerp(vec(3.525*K,(.56+.217*vertical)*K,-.461*K),abrir);
     centro.y+=.74*escala;
     centro.lerp(vec((4.324+.055*vertical)*K,.17*K,(-1.323+.068*vertical)*K),abrir);
     return enfocar(w,h,mix(48,44+14*vertical,abrir),desde,centro)
   }
   return {vista,fuegosPole,dispose(){
     mundo.remove(raiz,bengalas);
     bengalas.traverse(o=>o.geometry?.dispose());
     raiz.traverse(o=>o.geometry?.dispose());
     restaurar()
   }}
 }
 return {coche,construir}
})();
