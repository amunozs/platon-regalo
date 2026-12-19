'use strict';
// Coordenadas compartidas con el salón. Todas las superficies se construyen
// al inicio y se agrupan por pared o mueble para reducir las llamadas de dibujo.
const Ampliacion=(()=>{
 const {PI,cos,sin,abs,min,max,hypot}=Math,TAU=PI*2;
 const {recibidor,accesoEstudio:{jamba:marcoX,frente}}=Noche;
 const fachada=Noche.fachada,ez=fachada-.96,banquero=ez-.577,pieZ=-.20;
 // Los límites de la cámara siguen a la lámpara de pie y a la repisa.
 const salientes=[[5.16,5.63,pieZ-.25,pieZ+.25],[5.16,5.63,.8,2.2]];
 function luz(x,y,z){
   if(z< -3.27){
     return .36+1.05/(1+1.16*((x-recibidor.puerta)**2+(y-2.95)**2+(z+3.89)**2))+1.6/(1+.88*((x+.78)**2+(y-2.95)**2+(z+3.83)**2))+
       .9/(1+1.5*((x-2.72)**2+(y-2.96)**2))
   }
   return .13+2.35/(1+1.42*((x-5.3)**2+(z-pieZ)**2+(y-1.73)**2))+
     .79/(1+3*((x-5.12)**2+(z-banquero)**2+(y-1.31)**2))
 }
 function crear({M,Model,group,scene3,block,shadow,glow,occlusion,gpu,vec,espejos,muroFachada}){
   const corredor=group(scene3),estudio=group(scene3),suelo=group(scene3),sueloSalon=group(scene3);
   const norte=group(corredor),entrada=group(corredor),sur=group(corredor),final=group(corredor),fondo=group(corredor);
   const armario=group(estudio),lateral=group(estudio),ventana=group(estudio),discos=group(estudio);
   const techo=group(scene3),lampara=group(estudio);
   const paso=group(corredor),jamba=group(sur),paredTV=group(estudio);
   const yeso=0xf5ebda,crema=0xffebc6,miel=0xc08448,roble=0x9e5733,nogal=0x6a3624,
     caoba=0x753520,oro=0xe7b763,tinta=0x191927,laton=0xcc984b,negro=0x181724;
   let seed=1312;
   function azar(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
   const palo=(m,a,b,r,c,n=8)=>m.rod(a,b,r,r,c,n);
   const bola=(m,x,y,z,r,c,n=8)=>m.ball(x,y,z,r,r,r,c,n,6);
   const mueble=(x,z,w,d,h,base=0)=>{block(x,z,w,d,h,base);shadow(x,z,w*.69,d*.73,.57)};
   // Antes de registrar el estudio, separar los obstáculos del salón.
   const sala=new Set(occlusion.map(caja=>caja[0])),muebles=new Set();
   function registrar(o,x,z,w,d,h){
     occlusion.push([o,x,z,w*.5,d*.5,h]);
     muebles.add(o)
   }
   function plano(m,centro,u,v,col,n=1,k=1){
     const ini=m.p.length/3,normal=vec(...u).cross(vec(...v)).normalize();
     for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
       let a=i/n-.5,b=j/k-.5;
       let p=centro.map((q,r)=>q+u[r]*a+v[r]*b);
       let l=m.vert(...p,typeof col==='function'?col(...p):col,normal.x,normal.y,normal.z);
       if(i&&j)m.face(l-n-2,l-n-1,l,l-1)
     }
   }
   // Sin WebGL conservamos los píxeles de los cuadros para que se distinga
   // incluso la pareja. El resto de papeles usa una malla de menor resolución.
   function papel(root,x,y,z,w,h,ang,dibujo,res=200,tipo='malla'){
     const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
     if(!c)return;
     canvas.width=res;canvas.height=Math.round(res*h/w);
     c.scale(res/100,canvas.height/100);dibujo(c);
     let o;
     if(gpu){
       const tex=new M.CanvasTexture(canvas);
       o=new M.Mesh(new M.PlaneGeometry(w,h),new M.MeshBasicMaterial({map:tex}));
       root.add(o)
     }else if(tipo==='lamina'){
       const pix=c.getImageData(0,0,res,canvas.height);
       o=new M.Mesh(new M.PlaneGeometry(w,h),new M.MeshBasicMaterial());
       o.userData.lamina={buf:new Uint32Array(pix.data.buffer),w:res,h:canvas.height};
       root.add(o)
     }else{
       const f=new Model(2),n=Math.ceil(w*49)+3,k=Math.ceil(h*49)+3;
       const data=c.getImageData(0,0,canvas.width,canvas.height).data;
       for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
         const a=4*(Math.floor(j/k*(canvas.height-1))*res+Math.floor(i/n*(res-1)));
         const l=f.vert(w*(i/n-.5),h*(.5-j/k),0,[data[a]/255,data[a+1]/255,data[a+2]/255]);
         if(i&&j)f.face(l-n-2,l-n-1,l,l-1)
       }
       o=f.mesh(root)
     }
     if(tipo==='dinamico'){
       const color=o.geometry.attributes.color,n=Math.ceil(w*49)+3,k=Math.ceil(h*49)+3;
       o.userData.redibujar=pintar=>{
         c.save();pintar(c);c.restore();
         if(gpu){o.material.map.needsUpdate=true;return}
         const pix=c.getImageData(0,0,res,canvas.height).data;
         for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
           const p=4*(Math.floor(j/k*(canvas.height-1))*res+Math.floor(i/n*(res-1)));
           color.setXYZ(j*(n+1)+i,pix[p]/255,pix[p+1]/255,pix[p+2]/255)
         }
       }
     }
     o.rotation.y=ang;o.position.set(x,y,z);return o
   }
   function trazo(c,color,ancho,...p){
     c.strokeStyle=color;c.lineWidth=ancho;c.beginPath();c.moveTo(...p[0]);
     for(const pt of p.slice(1))c.lineTo(...pt);
     c.stroke()
   }
   function oval(c,x,y,rx,ry,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()
   }
   function letra(c,t,x,y,tam,col='#342021',tipo='serif'){
    c.fillStyle=col;c.font=tam+'px '+tipo;c.textAlign='center';c.fillText(t,x,y)
   }
   function grano(c,n=1600){
     for(let i=0;i<n;i++){
       c.fillStyle=i%2?'#341e201e':'#ffce8b24';
       c.fillRect(100*azar(),100*azar(),azar()*1.7,.1+azar()*.5)
     }
   }
   function mascara(c){
     c.fillStyle='#ddc597';c.fillRect(0,0,100,100);
     c.fillStyle='#384347';c.fillRect(5,6,90,81);
     c.fillStyle='#634737';c.fillRect(5,67,90,20);
     const g=c.createLinearGradient(0,8,0,77);
     g.addColorStop(0,'#c59d69');g.addColorStop(.64,'#daac75');g.addColorStop(1,'#ad7555');
     c.beginPath();c.roundRect(18,10,64,67,[22,22,17,17]);c.fillStyle=g;c.fill();
     const noir='#332426';
     for(let x of [49,62]){
       oval(c,x,34,3.8,2.2,'#825934');oval(c,x,34,3.3,1.9,'#ebdbb3');oval(c,x,34,1.4,1,'#a47b4c')
     }
     for(const x of [53,58])trazo(c,noir,.31,[x,34],[x,67]);
     trazo(c,noir,.32,[18,26],[82,26]);trazo(c,noir,.32,[5,67],[95,67]);
     trazo(c,noir,.45,[53,67],[42,65],[41,61],[44,60],[45,61]);
     for(const x of [28,39,66,74]){
       const u=x+(x<45?-3:3);
       trazo(c,noir,.65,[x,74],[u,84],[u+2,85],[u+5,84.9])
     }
     trazo(c,noir,2,[34,13],[34,8],[31,10],[34,8],[37,10]);
     letra(c,'M A S K   O F   F E A R',24,5,2.3);letra(c,'1 9 3 2',87,5,2.3);
     letra(c,'K L E E',50,97,9);grano(c,4800)
   }
   function cartelCine(c,tipo){
    c.fillStyle='#e7d7bd';c.fillRect(0,0,100,100);
    if(tipo===0){
      c.fillStyle='#121627';c.fillRect(3,10,94,69);
      oval(c,48,53,35,10,'#526686');oval(c,48,49,32,8,'#97a9b5');
      trazo(c,'#d7cfa9',4,[32,65],[55,52],[76,37]);
      for(let i=0;i<37;i++)oval(c,6+azar()*87,15+azar()*22,.41,.42,'#faf1d2');
      letra(c,'2001',40,88,7);letra(c,'a space odyssey',68,88,3.8)
    }else{
      c.fillStyle='#0a0d18';c.fillRect(0,0,100,100);
      oval(c,49,33,26,28,'#242531');
      for(let i=0;i<160;i++)oval(c,25+azar()*41,6+azar()*13,1.6,.79,i%2?'#b8b2a7':'#565662');
      trazo(c,'#adaeb6',4,[63,13],[73,27],[70,42],[60,54]);
      trazo(c,'#b4b1ac',2,[53,28],[69,26],[56,30],[54,39],[58,39]);
      trazo(c,'#737786',2,[19,46],[9,65],[0,71]);oval(c,32,65,21,12,'#b9bdbe');
      oval(c,28,54,9,5,'#dcdfda');oval(c,26,53,1.7,1,'#31313d');
      trazo(c,'#d0cebf',2,[25,55],[14,57])
    }
    grano(c)
   }
   // Los marcos pertenecen a la misma pared que las láminas, también al
   // atenuarla para la cámara. Coordenadas locales hacia la derecha y hacia fuera.
   function colgar(m,grupo,x,y,z,ang,w,h,dibujo,acabado){
     const u=cos(ang),v=sin(ang);
     const punto=(a,b,d)=>[x+a*u+d*v,y+b,z-a*v+d*u];
     const caja=(a,b,d,an,al,f,col)=>m.wall(...punto(a,b,d),an,al,f,col,0,ang);
     const blanco=acabado==='blanco',cristal=acabado==='cristal';
     const base=blanco?0xfff6df:cristal?0xc0ad9a:negro;
     const fondo=cristal?.016:.029;
     caja(0,0,fondo/2,w,h,fondo,base);
     let ancho=w-.008,alto=h-.008;
     if(cristal){
       // Las ocho grapas sujetan directamente el cristal del papiro.
       for(const lado of [-1,1])for(const pos of [-.22,.22]){
         caja(pos*w,lado*(h/2-.003),fondo+.005,.024,.01,.006,0xa48e75);
         caja(lado*(w/2-.003),pos*h,fondo+.005,.01,.024,.006,0xa48e75)
       }
     }else{
       // Perfil escalonado en los dos bordados y filete negro en la boda.
       function moldura(inset,grosor,saliente,color){
         const a=w-2*inset,b=h-2*inset;
         for(const lado of [-1,1]){
           caja(0,lado*(b-grosor)/2,fondo+saliente/2,a,grosor,saliente,color);
           caja(lado*(a-grosor)/2,0,fondo+saliente/2,grosor,b-2*grosor,saliente,color)
         }
       }
       if(blanco){
         moldura(0,.012,.024,0xfffaeb);
         moldura(.012,.019,.012,0xf2e5cf);
         moldura(.031,.01,.018,0xfff9e9);
         ancho=w*.615;alto=h*.68;
         caja(0,0,fondo+.001,ancho+.009,alto+.009,.002,0xbda991)
       }else{
         moldura(0,.014,.017,0x151420);
         ancho=w-.027;alto=h-.027
       }
     }
     const lamina=papel(grupo,...punto(0,0,fondo+.003),ancho,alto,ang,c=>{
       dibujo(c);
       c.globalAlpha=blanco?.65:cristal?.45:.18;
       grano(c)
     },cristal?512:320,'lamina');
     if(gpu&&lamina)lamina.material.map.anisotropy=min(4,gpu.capabilities.getMaxAnisotropy())
   }
   function pared(m,x,z,w,ang,col=yeso){
     const u=cos(ang),v=-sin(ang);
     plano(m,[x,1.56,z],[u*w,0,v*w],[0,3.12,0],col,Math.ceil(w*5),14);
     m.wall(x+sin(ang)*.017,.06,z+cos(ang)*.017,w,.12,.034,miel,0,ang)
   }
   // Eje local u de izquierda a derecha al mirar la puerta, d hacia fuera.
   // La misma hoja se ve de frente en el recibidor y de canto en el estudio.
   function puerta(m,x,z,w,ang=0,marco=true){
     const u=cos(ang),v=sin(ang),alto=2.49;
     const pt=(a,y,d)=>[x+a*u+d*v,y,z-a*v+d*u];
     const caja=(a,y,d,b,h,t,c,r=0)=>m.wall(...pt(a,y,d),b,h,t,c,r,ang);
     const perfil=(a,b,r,c)=>palo(m,pt(...a),pt(...b),r,c);
     const canto=0xae6633,tabla=0xc9894d,luz=0xe6a960,sombra=0x82421f;
     if(marco){
       caja(0,1.256,0,w+.022,2.512,.021,0x552d1c);
       for(const lado of [-1,1]){
         caja(lado*(w/2+.037),1.277,.026,.072,2.554,.086,tabla,.006);
         caja(lado*(w/2+.018),1.26,.072,.014,2.518,.014,luz)
       }
       caja(0,2.533,.026,w+.139,.077,.086,tabla,.006);
       caja(0,2.511,.071,w+.057,.017,.017,luz)
     }
     caja(0,1.25,-.006,w,alto,.049,0xb97840);
     const ancho=w*.60;
     // Veta ondulada de bajo relieve. Se hornea con la luz del pasillo
     // en la propia malla, sin texturas ni llamadas de dibujo adicionales.
     function veta(a,y,b,h,d,n){
       for(let i=0;i<n;i++){
         const fase=i*8.15+b*6,mitad=.0014+.0012*cos(i*13.7);
         const col=i%3?0xb7773e:0xd49758;
         for(let j=0;j<=10;j++){
           const t=j/10,k=sin(PI*t);
           const q=a+((i+.5)/n-.5)*b+k*(.006*sin(8*t+fase)+.004*cos(17*t-fase));
           const l=m.vert(...pt(q-mitad*k,y+(t-.5)*h,d),col,v,0,u);
           m.vert(...pt(q+mitad*k,y+(t-.5)*h,d),col,v,0,u);
           if(j)m.face(l-2,l-1,l+1,l)
         }
       }
     }
     for(const lado of [-1,1]){
       caja(lado*.4*w,1.25,.025,w*.2,alto,.023,tabla);
       veta(lado*.4*w,1.25,w*.19,2.465,.0372,8)
     }
     for(const [a,b] of [[.005,.227],[.59,.712],[2.312,2.495]]){
       caja(0,(a+b)/2,.025,ancho,b-a,.023,tabla);
       for(let j=1;j<=6;j++)caja(0,a+(b-a)*j/7,.0366,ancho,.002,.001,j%2?0xc28148:0xd49250)
     }
     for(const [a,b] of [[.227,.59],[.712,2.312]]){
       const y=(a+b)/2,h=b-a;
       caja(0,y,.017,ancho,h,.009,sombra);
       caja(0,y,.021,ancho-.066,h-.066,.007,0xc28346);
       veta(0,y,ancho-.071,h-.067,.025,26);
       for(const lado of [-1,1]){
         caja(lado*(ancho/2-.012),y,.034,.024,h,.024,lado>0?luz:canto,.004);
         caja(0,y+lado*(h/2-.012),.034,ancho-.046,.024,.024,lado>0?canto:luz,.004);
         caja(lado*(ancho/2-.028),y,.027,.009,h-.048,.014,lado>0?tabla:sombra);
         caja(0,y+lado*(h/2-.028),.027,ancho-.046,.009,.014,lado>0?sombra:tabla)
       }
     }
     for(const y of [.253,1.27,2.268])perfil([w/2,y-.057,.038],[w/2,y+.057,.038],.012,laton);
     const a=-w*.412;
     caja(a,1.097,.047,.067,.286,.018,laton,.008);
     caja(a,1.097,.057,.048,.253,.006,oro);
     for(const y of [.978,1.216])bola(m,...pt(a,y,.063),.008,0x815122);
     perfil([a,1.12,.06],[a,1.12,.088],.032,laton);
     perfil([a,1.12,.087],[a,1.12,.135],.018,oro);
     const mango=[[0,0,.135],[.033,-.006,.145],[.095,.008,.145],[.134,.009,.142],[.157,.003,.13]];
     for(let i=1;i<mango.length;i++){
       const punto=([q,h,d])=>[a+q,1.12+h,d];
       perfil(punto(mango[i-1]),punto(mango[i]),.013,i===2?0xffdb8b:oro)
     }
     if(!marco)caja(a,2.439,.05,.037,.075,.026,0xfff1d9,.012)
   }
   // Recibidor. El espejo queda justo enfrente del hueco del salón.
   const pas=new Model();
   pared(pas,.175,-4.52,7.39,0);
   puerta(pas,.27,-4.49,1.02);
   puerta(pas,recibidor.puerta,-4.49,1.02);
   const mx=-.967;
   const rueda=(z,r,col)=>palo(pas,[mx,1.623,z],[mx,1.623,z+.027],r,col,64);
   rueda(-4.478,.477,miel);rueda(-4.447,.461,0xe5b77b);rueda(-4.417,.443,0x8293a8);
   espejos.redondo(norte,mx,1.623,-4.386,.442);
   pas.wall(mx,.985,-4.39,.596,.023,.228,negro);
   for(let j=0;j<10;j++){
     let x=mx-.29+.058*j;
     for(const t of [0,.058])palo(pas,[x+t,.996,-4.283],[x+.029,1.138,-4.45],.005,tinta,4)
   }
   pas.wall(mx,1.14,-4.45,.608,.012,.014,tinta);
   pas.ball(mx-.076,1.03,-4.372,.159,.05,.077,0xb88a59);
   pas.wall(mx+.094,1.03,-4.35,.181,.05,.117,0x273342,.012,.2);
   // Colgante de nudos, monedas y borla roja.
   const rojo=0xd6251d;
   palo(pas,[1.78,1.13,-4.42],[1.78,2.21,-4.42],.005,rojo);
   for(let j=0;j<3;j++){
     const y=2.03-j*.14;
     pas.wall(1.78,y,-4.42,.091,.091,.03,rojo,.013,0,0,.785);
     bola(pas,1.78,y,-4.393,.028,oro);
   }
   pas.cyl(1.78,1.34,-4.418,.03,.43,rojo,10,.017);
   for(let i=-1;i<=1;i++)palo(pas,[1.78,1.72,-4.42],[1.78+i*.076,1.56,-4.42],.019,rojo);
   pas.mesh(norte);
   const klee=new Model();
   const {oeste,kleeX,kleeZ}=recibidor;
   pared(klee,oeste,-3.905,1.23,PI/2);
   klee.wall(oeste+.037,1.74,kleeZ,.07,1.04,.768,negro);
   klee.wall(oeste+.079,1.74,kleeZ,.025,.995,.719,0xcaa783);
   const cuadro=papel(fondo,kleeX,1.74,kleeZ,.719,.995,PI/2,mascara,350,'dinamico');
   // Sólo se anima la zona pintada. Se conservan el marco y la firma del cartel.
   let figura,pintarFigura,ultimoModo=0,ultimoTrazo=-1;
   function actualizarKlee(t){
     const libre=Noche.libre(g),musica=Disco.sonando;
     const modo=libre?(musica?3:2):musica?1:0;
     if(ultimoModo===modo&&(!modo||!motion||t-ultimoTrazo<1/15))return;
     ultimoModo=modo;ultimoTrazo=t;
     if(!modo){cuadro.userData.redibujar(mascara);return}
     if(!figura){
       figura=document.createElement('canvas');figura.width=380;figura.height=440;
       figura.getContext('2d').scale(.5,.5);pintarFigura=retratoMiedoso(figura)
     }
     pintarFigura(t+1,0,libre);
     cuadro.userData.redibujar(c=>{
       c.beginPath();c.rect(5,6,90,81);c.clip();
       c.fillStyle=libre?'#26454a':'#384347';c.fillRect(5,6,90,81);
       c.fillStyle='#634737';c.fillRect(5,67,90,20);
       const u=motion?sin(t*1.95):0;
       if(musica){
         for(let i=0;i<3;i++){
           const f=(i/3+(motion?t*.39:0))%1;
           letra(c,i===1?'♫':'♪',15+i*34+u*3,67-f*53,11,'#ffd472')
         }
       }
       if(!libre){
         c.translate(88+14*u,77);c.rotate(-.27-.08*u);c.translate(-50,-74)
       }
       c.drawImage(figura,6,7,88,81)
     })
   }
   klee.mesh(fondo);

   // Entrada de la calle, a la derecha del paso al salón al mirar desde el espejo.
   function puertaPrincipal(){
     const m=new Model(),x=recibidor.puerta,z=-3.293;
     const pt=(a,y,d)=>[x-a,y,z-d];
     const caja=(a,y,d,w,h,t,c,r=0)=>m.wall(...pt(a,y,d),w,h,t,c,r);
     const barra=(a,b,r,c)=>palo(m,pt(...a),pt(...b),r,c);
     const disco=(a,y,d,r,c)=>palo(m,pt(a,y,d),pt(a,y,d+.01),r,c,16);
     const marco=0xb77b46,luz=0xd79c62,bronce=0x775331,sombra=0x4e301f,marfil=0xe6d9bd;
     pared(m,-2.716,z,1.608,PI);
     caja(0,1.214,.037,1.083,2.428,.04,sombra);
     caja(0,1.212,.064,1.044,2.395,.025,marco);
     // Veta vertical del roble barnizado, sin incorporar fotografías.
     papel(entrada,x,1.212,z-.078,1.044,2.394,PI,c=>{
       const l=c.createLinearGradient(0,0,0,100);
       l.addColorStop(0,'#c59058');l.addColorStop(.38,'#b67c44');l.addColorStop(1,'#77452b');
       c.fillStyle=l;c.fillRect(0,0,100,100);
       for(let i=0;i<330;i++){
         const a=i/3.27;
         c.strokeStyle=i%3?'#ffc98029':'#401b0c40';
         c.lineWidth=.11+.09*cos(i*3.1);c.beginPath();
         for(let j=0;j<=100;j+=2)c.lineTo(a+.28*sin(.11*j+.25*a)+.13*sin(j*.26+i*.08),j);
         c.stroke()
       }
     },320);
     for(const lado of [-1,1]){
       caja(lado*.574,1.252,.068,.084,2.504,.09,marco,.006);
       caja(lado*.547,1.22,.117,.012,2.44,.012,luz)
     }
     caja(0,2.47,.07,1.231,.098,.092,marco,.006);
     caja(0,2.435,.12,1.106,.013,.012,luz);
     for(const y of [.23,1.16,2.19])barra([.528,y-.064,.104],[.528,y+.064,.104],.014,bronce);
     for(const a of [-.552,-.492])caja(a,2.351,.128,.037,.066,.029,marfil,.011);
     disco(0,1.877,.084,.023,bronce);disco(0,1.877,.095,.013,negro);
     disco(0,1.843,.086,.013,laton);disco(0,.945,.081,.013,bronce);
     caja(-.43,1.115,.091,.063,.331,.023,bronce,.012);
     for(const y of [.948,1.284])disco(-.43,y,.083,.027,bronce);
     disco(-.43,1.058,.107,.009,negro);
     disco(-.43,1.156,.105,.032,laton);
     barra([-.43,1.156,.11],[-.43,1.156,.181],.017,bronce);
     barra([-.43,1.156,.181],[-.284,1.161,.181],.014,laton);
     // Interruptor doble, cuadro eléctrico, timbre y telefonillo.
     caja(-.669,1.184,.032,.136,.092,.055,marfil,.009);
     for(const a of [-.70,-.638])caja(a,1.184,.066,.056,.067,.018,crema,.008);
     caja(-.06,2.675,.058,.536,.305,.083,0xc7ae78,.008);
     caja(-.145,2.673,.102,.292,.107,.012,0x806344);
     caja(.034,2.675,.103,.009,.29,.013,0xa48d64);
     for(let j=0;j<7;j++){
       const a=-.26+j*.037;
       caja(a,2.673,.113,.034,.089,.017,marfil);
       caja(a,2.677,.128,.031,.023,.02,j===6?0x594e47:0xe37535)
     }
     caja(.128,2.673,.11,.056,.083,.012,marfil);
     caja(.128,2.673,.125,.032,.05,.014,negro);
     caja(-.465,2.765,.057,.231,.159,.092,marfil,.015);
     caja(-.465,2.697,.106,.133,.012,.008,sombra);
     const a=.722;
     caja(a,1.598,.042,.127,.37,.069,marfil,.016);
     caja(a,1.607,.101,.098,.349,.078,0xfff3d9,.021);
     let ant=[a-.031,1.424,.064];
     for(let j=1;j<=56;j++){
       const t=j/56;
       const sig=[a-.031+.094*t+.005*sin(j*2.7),1.424-.20*sin(PI*t),.064+.056*t+.006*cos(j*2.7)];
       barra(ant,sig,.009,0x43332a);ant=sig
     }
     m.mesh(entrada)
   }
   puertaPrincipal();
   const otras=new Model();
   // Tramo entre los dos huecos, con marco exterior de la librería y dos láminas.
   pared(otras,.972,-3.293,2.552,PI);
   // El espesor, los tapajuntas y el zócalo de cada extremo pertenecen
   // al mismo tramo que el yeso. El dintel queda sobre el hueco.
   const izqSalon=new Model(),dintel=new Model();
   izqSalon.wall(-2.06,1.56,-3.077,.281,3.12,.364,yeso);
   izqSalon.wall(-1.902,1.26,-3.184,.08,2.52,.25,miel);
   izqSalon.mesh(entrada);
   otras.wall(-.151,1.56,-3.087,.269,3.12,.364,yeso);
   otras.wall(-.314,1.26,-3.184,.061,2.52,.25,miel);
   dintel.wall(-1.11,2.867,-3.11,1.688,.511,.32,yeso);
   dintel.wall(-1.11,2.554,-3.184,1.686,.08,.25,miel);
   dintel.wall(-1.11,2.852,-3.261,1.686,.536,.053,yeso);
   dintel.mesh(corredor);
   // Desde el estudio hacia Klee se pasa primero junto a la boda. Ambos
   // bordes superiores quedan a 2,14 m, algo por debajo del dintel del salón.
   colgar(otras,sur,.62,1.81,-3.293,PI,.75,.66,Laminas.papiro,'cristal');
   colgar(otras,sur,1.56,1.84,-3.293,PI,.55,.60,Laminas.boda,'negro');
   otras.mesh(sur);
   const cierre=new Model();
   pared(cierre,3.87,-3.9,1.26,-PI/2);
   puerta(cierre,3.835,-3.89,1.026,-PI/2);
   cierre.mesh(final);
   // Continuar los laterales fuera de plano cuando la cámara rebasa una esquina.
   // Cada prolongación depende de la pared que queda a la vista.
   const margen=group(corredor),remate=new Model();
   pared(remate,.22,-5.94,10.12,0);
   pared(remate,-4.84,-4.62,2.64,PI/2);
   pared(remate,5.28,-4.62,2.64,-PI/2);
   plano(remate,[.22,3.13,-4.62],[10.12,0,0],[0,0,2.64],yeso,12,4);
   remate.mesh(margen);
   const prolongar=(grupo,x,z,ang)=>{
     const m=new Model();
     pared(m,x,z,1.42,ang);
     return m.mesh(grupo)
   };
   const extremos=[prolongar(norte,-4.23,-4.52,0),prolongar(norte,4.58,-4.52,0)];
   const laterales=[prolongar(fondo,oeste,-5.23,PI/2),prolongar(final,3.87,-5.24,-PI/2)];
   const rincon=prolongar(entrada,-4.23,-3.293,PI);
   const trasEntrada=group(corredor),rellano=new Model();
   pared(rellano,-4.84,-2.62,1.35,PI/2);
   pared(rellano,-2.2,-2.62,1.35,-PI/2);
   pared(rellano,-3.52,-1.95,2.64,PI);
   plano(rellano,[-3.52,3.126,-2.62],[2.64,0,0],[0,0,1.35],yeso);
   rellano.mesh(trasEntrada);
   const luzTecho=new Model(2);
   for(const x of [recibidor.puerta,-.98,.93,2.84]){
     luzTecho.cyl(x,3.074,-3.89,.095,.044,0xb98551);
     luzTecho.cyl(x,3.047,-3.89,.073,.018,0xffedb5);
     glow(x,3.03,-3.89,.329,'#ffb946',.48)
   }
   luzTecho.mesh(techo);
   // Estudio. El armario da la espalda al televisor.
   const acceso=new Model(),izq=new Model(),der=new Model(),paredDiscos=new Model(),lienzo=new Model();
   const tabique=new Model();
   const fondoSala=fachada+2.888,centroZ=fachada-fondoSala/2;
   pared(tabique,2.28,centroZ,fondoSala,PI/2);
   tabique.mesh(paredTV);
   pared(der,5.62,centroZ,fondoSala,-PI/2);
   muroFachada(lienzo,2.2,5.62);
   const portal=new Model(),izquierda=new Model();
   pared(portal,4.59,-2.888,2.06,0);
   pared(izquierda,2.43,-2.888,.30,0);
   pared(izquierda,2.407,-3.293,.318,PI);
   izquierda.wall(2.397,1.56,-3.095,.308,3.12,.382,yeso);
   portal.wall(3.072,2.86,-2.91,1.026,.564,.09,yeso);
   for(const x of [marcoX,3.584]){
     const marco=x<3?izquierda:portal;
     marco.wall(x,1.279,-3.085,.06,2.558,.45,miel);
     for(const z of [-3.32,-2.84])marco.wall(x,1.274,z,.089,2.55,.059,miel,.007)
   }
   portal.wall(3.065,2.568,-3.083,1.112,.082,.55,miel);
   portal.wall(3.065,2.865,-3.083,1.112,.515,.44,yeso);
   portal.wall(3.737,1.563,-3.293,.285,3.126,.05,yeso);
   portal.wall(3.748,.06,-3.335,.244,.12,.034,miel);
   portal.wall(3.735,1.56,-3.087,.28,3.12,.357,yeso);
   portal.mesh(paso);izquierda.mesh(jamba);
   // Hoja abierta contra la pared, con casetones y picaporte.
   puerta(acceso,marcoX-.011,-2.445,1,PI/2,false);
   block(2.42,-2.395,.35,1.01,3.12);
   const caja=new Model(),cajaX=frente-.276,cajaZ=-1.75;
   caja.wall(cajaX,.304,cajaZ,.43,.608,.372,0x24212a,.042);
   caja.wall(cajaX,.625,cajaZ,.435,.048,.383,0x38333b,.021);
   caja.wall(cajaX,.657,cajaZ,.042,.022,.152,negro,.01);
   block(cajaX,cajaZ,.43,.38,.66);
   const puertaAbierta=acceso.mesh(estudio),cajaEntrada=caja.mesh(estudio);
   muebles.add(cajaEntrada);
   const inicio=-1.539,largo=fachada-inicio,medio=inicio+largo/2,hoja=largo/10;
   // Las dos hojas más próximas al pasillo se abren sobre un módulo hueco.
   const centroCompra=inicio+hoja,puertas=[];
   izq.wall(2.548,1.525,medio+hoja,.536,3.05,largo-2*hoja,roble);
   izq.wall(2.564,3.031,medio,.593,.08,largo,miel,.008);
   for(let j=0;j<10;j++){
     const z=inicio+(j+.5)*hoja,tabla=j<2?new Model():izq;
     tabla.wall(frente,1.537,z,.048,2.932,hoja-.009,j%2?0xc7864b:0xc08349,.006);
     bola(tabla,frente+.056,1.333,z+(j%2?-.185:.185),.031,0x85421e);
     for(let i=0;i<11;i++)tabla.wall(frente+.025,1.534,z+(azar()-.5)*(hoja-.036),.002,2.91,.004,i%2?0xc68a54:0xbb7d4a);
     if(j<2){
       if(!j)tabla.wall(frente-.032,1.53,z+hoja*.5,.014,2.95,.029,0x492835);
       const ejeZ=inicio+2*j*hoja;
       const puerta=tabla.mesh(armario,frente,0,ejeZ);
       puerta.geometry.translate(-frente,0,-ejeZ);
       puertas.push(puerta)
     }
   }
   const compra=Compra.armario({Model,group,armario,centro:centroCompra,hoja,puertas,gpu});
   mueble(2.566,medio,.592,largo,3.1);
   izq.mesh(armario);
   // Una pared exterior bañada por la luz de la ventana.
   const cortina=new Model(2);
   lienzo.wall(4.578,1.656,fachada-.045,1.922,2.074,.089,miel);
   lienzo.wall(4.578,1.656,fachada-.098,1.857,2.018,.027,0x46709c);
   palo(lienzo,[3.385,2.828,fachada-.17],[5.562,2.828,fachada-.17],.019,oro);
   for(let i=0;i<60;i++){
     let k=cortina.p.length/3;
     for(let j=0;j<=10;j++)for(let r=0;r<2;r++){
       const a=i+r,v=j/10,s=sin(a*1.72),t=.047*s+.019*cos(a*.41);
       const b=.59+.22*max(0,sin(v*PI*1.07))+.018*cos(a*.29);
       cortina.vert(3.632+a*.032,.276+v*2.503+.014*s,fachada-.13+.031*s-.028*sin(v*PI),[b*1.03+t,b*.95+t,b*.804+t])
       if(j&&r){const l=k+2*j;cortina.face(l-2,l-1,l+1,l)}
     }
     if(i%4===0)lienzo.cyl(3.63+i*.032,2.809,fachada-.165,.014,.07,0xb2a490,6)
   }
   cortina.mesh(ventana);
   // Los bordados comparten marco y paspartú. El primero ocupa la franja
   // libre entre las hojas del armario y el comienzo de la cortina.
   colgar(lienzo,ventana,(frente+3.63)/2,1.94,fachada,PI,.532,.64,Laminas.tresFiguras,'blanco');
   lienzo.mesh(ventana);
   const cx=5.128,cz=-1.46;
   colgar(der,lateral,5.62,1.866,cz,-PI/2,.532,.64,Laminas.flores,'blanco');
   // Dos baldas encastradas con discos, cajas, reloj y los altavoces a los lados.
   const est=paredDiscos,pal=[0x495d72,0xf2deb3,0x3e3739,0xc13e28,0x967447,0xc08757,0xffd697,0x372b36];
   est.wall(3.646,1.42,-2.834,.065,2.84,.086,miel);
   est.wall(4.628,2.845,-2.838,2.044,.074,.09,miel);
   for(const y of [1.737,2.28])est.wall(4.63,y,-2.75,1.964,.039,.266,miel,.006);
   const chaquetas=[
    ['ABBEY ROAD','#435040','#82a0b7'],['SONIC YOUTH','#e5daca','#1c1720'],['','#343642','#938068'],
    ['','#c49378','#603b37'],['','#372537','#97766a']
   ];
   function portada(c,i){
     const [t,col,d]=chaquetas[i];
     c.fillStyle=col;c.fillRect(0,0,100,100);
     if(!i){
       c.fillStyle=d;c.fillRect(32,0,43,51);
       for(let j=0;j<54;j++)oval(c,(j%2?0:69)+32*azar(),45*azar(),8,8,j%2?'#313d33':'#54644d');
       c.fillStyle='#484347';c.fillRect(0,52,100,48);
       for(let k=0;k<6;k++)trazo(c,'#f1e8c7',9,[10+k*15,72],[k*21-5,100]);
       for(let k=0;k<4;k++){
         let x=16+k*21,s=['#f7e3c3','#2e2221','#211c23','#304c65'][k];
         oval(c,x,48,4,5,'#34261b');trazo(c,s,8,[x,53],[x-1,70]);
         for(let q of [-1,1])trazo(c,s,3,[x,68],[x+q*8,82])
       }
     }else if(i===1){
       letra(c,t,50,12,11,d,'sans-serif');
       for(let x of [32,73]){
         oval(c,x,42,21,24,d);oval(c,x+6,47,14,15,col);
         trazo(c,d,8,[x-4,38],[x+21,44]);
         trazo(c,d,10,[x-23,91],[x+7,68],[x+23,87])
       }
     }else if(i===3){
       c.strokeStyle=d;c.lineWidth=1.6;c.strokeRect(6,23,88,71);c.strokeRect(42,32,17,50);
       oval(c,31,76,15,12,'#58697b');oval(c,73,71,7,15,'#413331');oval(c,72,56,6,6,'#30282b');oval(c,50,12,18,6,d)
     }else for(let j=0;j<20;j++)oval(c,95*azar(),20+72*azar(),5+azar()*6,9,j%2?d:'#372934');
     grano(c,600)
   }
   for(const [x,y,i] of [[4.254,2.302,2],[4.833,2.302,0],[4.246,1.758,3],[4.707,1.758,1],[5.16,1.758,4]]){
     est.wall(x,y+.22,-2.824,.438,.44,.037,crema);
     papel(discos,x,y+.22,-2.801,.437,.441,0,c=>portada(c,i))
   }
   for(let x of [3.818,5.44]){
     est.wall(x,2.492,-2.713,.196,.38,.207,negro,.007);
     for(let y of [2.426,2.601])palo(est,[x,y,-2.61],[x,y,-2.599],y>2.5?.036:.069,0x272534,18)
   }
   for(let [x0,y] of [[3.937,2.302],[5.066,2.302],[5.384,1.757]])
    for(let i=0;i<4;i++){
      let h=.26+azar()*.131;est.wall(x0+i*.041,y+h*.5,-2.703,.038,h,.162,pal[i+1])
    }
   est.wall(3.847,1.837,-2.712,.344,.157,.211,roble,.008);
   est.wall(3.847,1.846,-2.599,.038,.045,.009,oro);
   est.wall(4.881,2.4,-2.636,.171,.2,.073,oro,.01);
   palo(est,[4.881,2.409,-2.602],[4.881,2.409,-2.588],.071,crema,24);
   for(let [u,v] of [[.038,.033],[-.021,.038]])palo(est,[4.881,2.409,-2.585],[4.881+u,2.409+v,-2.585],.004,tinta,4);
   est.cyl(4.965,1.894,-2.642,.051,.266,tinta,8);
   est.cyl(4.965,2.066,-2.642,.018,.112,tinta,8);
   est.wall(5.232,1.901,-2.66,.188,.29,.097,0xa5171e);
   // Mueble de discos de madera, botellas detrás del cristal y tocadiscos.
   const lp=new Model(),px=4.04,pz=-2.55;
   lp.wall(px,.62,pz,.631,1.21,.549,nogal,.018);
   for(const y of [.092,.267,.792,1.22])lp.wall(px,y,pz,.682,.05,.598,roble,.01);
   lp.wall(px,.723,-2.264,.539,.887,.031,0x181621);
   for(let i=0;i<43;i++){
     const x=3.789+i*.012,h=.432+azar()*.046;
     lp.wall(x,.294+h*.5,-2.22-azar()*.015,.011,h,.028,pal[Math.floor(azar()*8)])
   }
   for(let i=0;i<5;i++){
     let x=3.84+i*.099,h=.17+.104*azar(),c=[0x6d4424,0x1e483c,0x817761,0x42343c,0x4d2536][i];
     lp.cyl(x,.817+h*.5,-2.225,.044,h,c,9,.041);
     lp.cyl(x,.819+h,-2.225,.034,.048,c,9,.017);
     lp.cyl(x,.858+h,-2.225,.017,.068,c,8);
     lp.cyl(x,.896+h,-2.225,.019,.016,oro,8);
     lp.wall(x,.889,-2.181,.061,.084,.013,i%2?crema:tinta)
   }
   for(const s of [-1,1]){
     lp.wall(px+s*.292,.732,-2.227,.044,.931,.074,roble,.006);
     lp.wall(px+s*.144,.174,-2.25,.262,.111,.052,caoba,.007);
     bola(lp,px+s*.144,.174,-2.208,.024,oro)
   }
   lp.wall(px,1.289,pz,.589,.086,.464,negro,.012);
   lp.wall(px,1.346,pz,.606,.052,.494,miel,.012);
   bola(lp,px,1.294,-2.302,.023,laton);
   for(let s of [-1,1])lp.cyl(px+s*.242,1.375,pz+.183,.043,.009,tinta,16);
   lp.cyl(px-.023,1.393,pz-.024,.201,.039,0x3c3841,48);
   lp.cyl(px-.023,1.416,pz-.024,.193,.008,0x645c55,48);
   lp.cyl(px-.023,1.434,pz-.024,.009,.023,oro,12);
   lp.cyl(px+.223,1.416,pz-.142,.033,.081,negro,12);
   const surcos=new Model(),aguja=new Model();
   surcos.cyl(0,0,0,.194,.008,0x121320,56);
   surcos.cyl(0,.005,0,.082,.004,crema,32);
   surcos.cyl(0,.008,0,.076,.003,tinta,32);
   surcos.wall(0,.011,-.038,.098,.003,.026,0xf32932);
   for(let i=0;i<4;i++)surcos.wall(.044-.022*i,.011,.035,.015,.003,.018,crema);
   for(let i=0;i<3;i++)surcos.wall(.133,.005,i*.009,.091,.002,.004,0x5d5862);
   const equipo=group(estudio);
   const vinilo=surcos.mesh(equipo,px-.023,1.425,pz-.024);
   palo(aguja,[0,0,0],[0,0,.222],.009,0xe4ddca);
   palo(aguja,[0,0,.222],[-.018,-.015,.248],.011,crema);
   aguja.wall(-.018,-.015,.248,.028,.021,.043,tinta,.005,-.37);
   const brazo=aguja.mesh(equipo,px+.223,1.457,pz-.142);
   lp.mesh(equipo);registrar(equipo,px,pz,.696,.729,1.48);mueble(px,pz,.686,.652,1.434);
   // Mesa de marquetería despejada.
   const mesa=new Model(),mx2=4.985;
   mesa.wall(mx2,1.019,pz,1.129,.077,.599,caoba,.009);
   mesa.wall(mx2,1.061,pz,1.036,.01,.524,0x975339);
   for(const s of [-1,1])for(let i=-3;i<=3;i++)
     mesa.wall(mx2+i*.111,1.067,pz,.004,.002,.572,miel,0,.49*s);
   mesa.wall(mx2,.908,pz+.223,1.071,.176,.105,nogal,.018);
   for(const s of [-1,1]){
     for(let d of [-1,1]){
       let x=mx2+s*.478,z=pz+d*.224;
       mesa.rod([x,.93,z],[x+.024*s,.669,z],.081,.047,caoba);
       mesa.rod([x+.024*s,.669,z],[x-.027*s,.067,z],.047,.027,nogal);
       bola(mesa,x-.027*s,.058,z,.045,laton);
       block(x,z,.095,.095,.982)
     }
     for(let j=1;j<=7;j++)bola(mesa,mx2+s*j*.029,.898+.032*sin(j),pz+.283,.023,laton,6)
   }
   registrar(mesa.mesh(estudio),mx2,pz,1.13,.599,1.067);mueble(mx2,pz,1.13,.599,1.067,.81);
   // El comedero se aparta de la vista de la cámara, pero no bloquea el paso.
   const comedero=new Model();
   comedero.cyl(3.604,.29,-2.42,.125,.57,0x282731,16);
   for(let x of [3.505,3.718]){
     est.cyl(x,.049,-2.151,.101,.085,0x918c84,18,.116);
     est.cyl(x,.092,-2.151,.094,.003,x<3.6?0x7197af:0x905638,18)
   }
   const tolva=comedero.mesh(estudio);
   muebles.add(tolva);
   est.mesh(discos);
   // Tejido bicolor. El hilo forma rombos en el centro y espigas en los bordes.
   const alfombra=new Model(2),ac=new Model(),asiento=new Model();
   alfombra.wall(4.762,.007,-.628,1.56,.014,2.575,0x56553f);
   alfombra.mesh(suelo);
   const tejido=papel(suelo,4.762,.016,-.628,1.56,2.575,0,c=>{
     const nx=144,ny=240;
     c.scale(100/nx,100/ny);
     c.fillStyle='#575844';c.fillRect(0,0,nx,ny);
     const tono=['#707662','#7e8067','#838771','#e1d4b8','#efdfc3','#f7e9ce'];
     for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
       const borde=Math.min(i,nx-1-i),fin=Math.min(j,ny-1-j);
       const u=abs((i+8)%16-8),v=abs((j+8)%16-8);
       const trama=borde<25?borde+v:fin<39?u+fin:u+v;
       const hilo=fin<7?0:trama%4<2?3:0;
       const n=(13*i+17*j+i*j)%7;
       c.fillStyle=fin<7?(j%2?'#60604b':'#535846'):tono[hilo+n%3];
       c.fillRect(i,j,1.04,.94);
       c.fillStyle='rgba(255,244,208,.16)';
       c.fillRect(i+.08,j+.09,.81,.21)
     }
   },gpu?720:288);
   if(tejido){
     tejido.rotation.x=-PI/2;
     if(gpu)tejido.material.map.anisotropy=min(4,gpu.capabilities.getMaxAnisotropy())
   }
   for(let x of [-1,1])for(let z of [-1,1])palo(ac,[cx+.28*x,.015,cz+.291*z],[cx+.204*x,.402,cz+.201*z],.034,tinta);
   ac.wall(cx,.402,cz,.73,.302,.73,0xcbbb98,.122);
   ac.wall(cx+.295,.788,cz,.176,.765,.771,0xddc9aa,.081,0,0,-.116);
   for(let j=0;j<16;j++)for(let i=0;i<16;i++){
     let z=cz+(i-7.5)*.043;
     if(j<13)ac.ball(cx-.282+j*.041,.553,z,.014,.002,.014,0x42353a,6,2);
     ac.ball(cx+.206+(j-7.5)*.0046,.527+j*.039,z,.003,.013,.013,0x443738,6,2)
   }
   const butaca=ac.mesh(estudio);
   registrar(butaca,cx+.22,cz,.37,.771,1.16);
   mueble(cx,cz,.72,.722,.551);block(cx+.304,cz,.164,.748,1.16);
   const ox=4.751,oz=ez-1.19,mostaza=0xcf8731;
   asiento.wall(ox,.256,oz,1.563,.487,.735,0xb3742b,.112);
   asiento.wall(ox,.472,oz-.063,1.493,.158,.651,0xe29b39,.075);
   asiento.wall(ox,.633,oz+.286,1.565,.696,.202,mostaza,.096,0,-.062);
   for(let s of [-1,1]){
     const x=ox+.427*s;
     asiento.wall(ox+s*.719,.613,oz,.162,.503,.596,mostaza,.079,0,-.25);
     asiento.wall(x,.746,oz+.068,.457,.411,.163,0xe6d7b8,.071,-s*.145,-.212,s*.09);
     for(const [k,col] of [[-.065,0x788881],[.005,0xb76338],[.075,0xb8a186]])
       asiento.wall(x+k,.746,oz-.009+s*.145*k,.064,.35,.017,col,.006,-s*.145,-.212,s*.09+.137)
   }
   registrar(asiento.mesh(estudio),ox,oz,1.605,.783,.98);mueble(ox,oz,1.547,.717,.551);block(ox,oz+.286,1.548,.211,.979);
   const tv=new Model(),tx=4.398,tz=-.465;
   tv.cyl(tx,.452,tz,.348,.061,tinta,42);
   tv.cyl(tx,.486,tz,.344,.009,0x77ae94,42);
   for(let j=0;j<185;j++){
     const a=TAU*azar(),r=.325*Math.sqrt(azar());
     tv.cyl(tx+r*cos(a),.492,tz+r*sin(a),.004+.011*azar(),.002,[0xf4dfa9,0x2d3f33,0xe0d5b9,0xa9d2b2][j%4],4+j%3)
   }
   for(let i=0;i<3;i++){
     const a=i*TAU/3+.26;
     palo(tv,[tx+.29*cos(a),.017,tz+.29*sin(a)],[tx+.197*cos(a),.44,tz+.197*sin(a)],.021,negro)
   }
   registrar(tv.mesh(estudio),tx,tz,.698,.698,.495);mueble(tx,tz,.611,.603,.493);
   // Globo antiguo con gajos, costas, paralelos y aro de madera.
   const globo=new Model(),gx=5.185,gz=-.387;
   globo.cyl(gx,.115,gz,.381,.057,nogal,36);
   globo.cyl(gx,.149,gz,.327,.013,0xb68b53,36);
   globo.cyl(gx,.868,gz,.434,.047,caoba,48);
   globo.cyl(gx,.898,gz,.408,.013,0x985032,48);
   for(let i=0;i<3;i++){
     let a=TAU*i/3+.23,x=gx+.361*cos(a),z=gz+.361*sin(a);
     globo.cyl(x,.47,z,.026,.827,nogal,9,.044);
     for(const y of [.12,.65,.76])bola(globo,x,y,z,.052,caoba);
   }
   const continentes=[[.08,.51,.47,.29],[.08,.03,.24,.46],[.92,.551,.69,.34],[1.33,.193,.22,.33],[1.84,-.537,.274,.197],[-1.95,.591,.465,.355],[-1.45,-.293,.251,.426]];
   const esfera=new Model();
   esfera.ball(gx,.87,gz,.36,.36,.36,(x,y,z)=>{
     const a=Math.atan2(-z,-x),t=.16*sin(a*22+y*25)+.14*sin(a*10-y*42);
     const tierra=continentes.some(([u,v,r,b])=>((a-u)/r)**2+((y-v)/b)**2<1+t);
     return tierra?(t<-.13?0x834326:0xb55f2f):(t<-.21?0xc3864c:0xedb568)
   },56,32);
   const punto=(a,e,r=.362)=>[gx+r*sin(a)*cos(e),.87+r*sin(e),gz+r*cos(a)*cos(e)];
   for(let i=0;i<18;i++)for(let j=0;j<16;j++)
     palo(esfera,punto(i*TAU/18,(j-8)*PI/16),punto(i*TAU/18,(j-7)*PI/16),.0025,0x744026,4);
   for(let j=-2;j<=2;j++)for(let i=0;i<28;i++)
     palo(esfera,punto(i*TAU/28,j*.418),punto((i+1)*TAU/28,j*.418),.002,0x744026,4);
   globo.cyl(gx,1.251,gz,.015,.096,laton);bola(globo,gx,1.31,gz,.026,oro);
   for(let i=0;i<15;i++)palo(globo,punto(1.75,i*PI/30,.391),punto(1.75,(i+1)*PI/30,.391),.023,caoba);
   const soporteGlobo=globo.mesh(estudio);
   const eje=group(soporteGlobo,gx,.87,gz);
   esfera.mesh(eje,-gx,-.87,-gz);
   registrar(soporteGlobo,gx,gz,.839,.839,1.311);mueble(gx,gz,.727,.727,1.219);
   const pie=new Model(),pantalla=new Model(2);
   pie.cyl(5.48,1.003,pieZ,.014,2,laton);
   pie.cyl(5.48,.036,pieZ,.134,.05,laton);
   pantalla.cyl(5.368,1.913,pieZ,.254,.366,0xffd484,32,.189);
   pantalla.cyl(5.368,1.728,pieZ,.252,.007,0xffefb8,32);
   pie.mesh(lampara);pantalla.mesh(lampara);
   glow(5.368,1.871,pieZ,.754,'#ffb041',.60);
   // Escritorio blanco, patas, dos monitores y teclado mecánico.
   const escritorio=new Model(),ex=5.131;
   escritorio.wall(ex,.841,ez,.924,.072,1.489,roble,.012);
   escritorio.wall(ex,.881,ez,.889,.012,1.456,yeso);
   for(let z of [ez-.71,ez+.71]){
     escritorio.wall(ex,.43,z,.885,.86,.058,miel);
     escritorio.wall(ex,.43,z,.864,.84,.062,crema);
     block(ex,z,.88,.064,.88)
   }
   for(let i=0;i<2;i++){
     const x=i?5.235:5.282,z=ez+(i?.301:-.279),a=-PI/2+(i?.463:-.235);
     escritorio.wall(x-.053,.906,z,.27,.034,.323,0xaca8a0,.009,a);
     escritorio.wall(x-.009,1.035,z,.066,.247,.067,0xaaa79a);
     escritorio.wall(x,1.254,z,.566,.381,.047,tinta,.014,a);
     escritorio.wall(x-.024,1.253,z+cos(a)*.024,.546,.349,.013,0x192333,.005,a);
     escritorio.wall(x-.034,1.082,z+cos(a)*.034,.559,.034,.016,0xb4a89e,0,a);
     if(!i)escritorio.wall(x,1.452,z,.079,.04,.05,negro,.012);
     block(x,z,.174,.548,1.45,.896)
   }
   escritorio.wall(4.936,.91,ez-.104,.164,.039,.423,negro,.009);
   for(let j=0;j<5;j++)for(let i=0;i<13;i++)
     escritorio.wall(4.876+j*.03,.936,ez-.284+i*.03,.026,.017,.026,(!j&&i>2&&i<9)||j===3&&!i?0xe7ae21:0xb3aea0,.002);
   escritorio.ball(4.921,.924,ez+.273,.058,.043,.041,negro);
   // Lámpara de banquero y cadena.
   escritorio.cyl(4.971,.927,banquero,.111,.074,laton,24,.069);
   escritorio.cyl(4.971,1.065,banquero,.022,.261,laton);
   palo(escritorio,[4.971,1.18,banquero],[5.01,1.295,banquero],.015,oro);
   escritorio.ball(4.98,1.34,banquero,.091,.077,.163,0x116346,20,10);
   escritorio.wall(4.98,1.31,banquero,.173,.059,.294,0x13734b,.025);
   escritorio.wall(4.98,1.277,banquero,.157,.007,.264,0xffffae);
   palo(escritorio,[4.97,1.28,banquero-.099],[4.97,1.159,banquero-.099],.003,oro);
   bola(escritorio,4.97,1.149,banquero-.099,.011,oro);
   glow(4.96,1.253,banquero,.179,'#ffe091',.39);
   mueble(ex,ez,.94,1.48,.889,.786);
   registrar(escritorio.mesh(estudio),ex,ez,.924,1.495,1.464);
   const sill=new Model(),bx=4.102,bz=ez-.004,cuero=0x6d3730;
   sill.cyl(bx,.246,bz,.055,.411,tinta);
   for(let j=0;j<5;j++){
     let a=j*TAU/5,x=bx+.39*cos(a),z=bz+.39*sin(a);
     palo(sill,[bx,.149,bz],[x,.089,z],.033,tinta);
     bola(sill,x,.061,z,.056,negro)
   }
   sill.wall(bx,.509,bz,.673,.176,.701,cuero,.081);
   sill.wall(bx-.307,1.038,bz,.188,1.227,.745,cuero,.087,0,0,.106);
   for(let i=0;i<3;i++)sill.wall(bx-.196-.035*i,.752+i*.342,bz,.145,.35,.678,0x834739,.061,0,0,.11);
   for(const v of [-1,1]){
    let z=bz+.369*v;
    palo(sill,[bx+.204,.523,z],[bx+.235,.819,z],.032,tinta);
    sill.wall(bx,.824,z,.58,.057,.068,tinta,.026)
   }
   const silla=sill.mesh(estudio);
   registrar(silla,bx,bz,.805,.8,.86);
   registrar(silla,bx-.308,bz,.204,.758,1.666);
   mueble(bx,bz,.689,.712,.598);block(bx-.318,bz,.211,.743,1.635);
   // Repisa de maquetas y láminas sobre el escritorio.
   const coleccion=crearMaquetas({M,Model,group,vec,papel,letra,trazo},lateral,der);
   const {maqueta}=coleccion;
   // Copa de dos asas, base de mármol y placa del dorsal.
   const trofeo=new Model(0),dorado=0xf5b63b,ribete=0xffe595;
   trofeo.wall(0,.026,0,.118,.052,.145,0x151828,.008);
   trofeo.wall(-.06,.026,0,.003,.032,.085,dorado);
   trofeo.cyl(0,.059,0,.062,.015,ribete,24,.051);
   trofeo.cyl(0,.085,0,.047,.044,dorado,20,.014);
   trofeo.cyl(0,.118,0,.015,.038,ribete);
   trofeo.cyl(0,.143,0,.028,.021,dorado,24,.057);
   trofeo.cyl(0,.188,0,.057,.073,dorado,28,.078);
   trofeo.cyl(0,.227,0,.082,.01,ribete,28);
   trofeo.cyl(0,.233,0,.072,.002,0xb97826,28);
   for(const lado of [-1,1]){
     const asa=t=>[0,.21-.058*t+.023*sin(t*PI*2),lado*(.063+.051*sin(t*PI))];
     for(let i=0;i<16;i++)palo(trofeo,asa(i/16),asa((i+1)/16),.008,ribete)
   }
   const copa=trofeo.mesh(lateral,5.49,2.119,.975);
   copa.visible=false;
   papel(copa,-.063,.026,0,.076,.03,-PI/2,c=>{
     c.fillStyle='#eab750';c.fillRect(0,0,100,100);
     letra(c,'05',50,78,79,'#282032')
   },72);
   for(const [z,y,w,h,t] of [[1.672,1.763,.604,.493,0],[2.494,2.108,.479,.689,1]]){
     der.wall(5.582,y,z,.056,h,w,negro);
     papel(lateral,5.551,y,z,w-.051,h-.049,-PI/2,c=>cartelCine(c,t))
   }
   der.mesh(lateral);
   const ciel=new Model();
   plano(ciel,[3.948,3.112,centroZ],[3.4,0,0],[0,0,fondoSala+.06],yeso,10,16);
   plano(ciel,[.168,3.111,-3.713],[7.44,0,0],[0,0,1.74],yeso,12,4);
   ciel.mesh(techo);
   const aspa=new Model();
   aspa.cyl(0,.188,0,.026,.401,0x91857d);
   aspa.cyl(0,0,0,.169,.16,0x8e8380);
   aspa.ball(0,-.074,0,.14,.091,.14,0xe6d1b3);
   for(let i=0;i<5;i++){
     const a=i*TAU/5;
     aspa.wall(.478*sin(a),.018,.478*cos(a),.134,.025,.767,0x50464a,.012,a,.02,-.147)
   }
   const ventilador=aspa.mesh(estudio,4.27,2.732,centroZ+.15);
   // Tras las cuatro paredes, prolongar el parqué y el yeso para los giros amplios.
   const contorno=group(estudio),borde=new Model();
   pared(borde,1.16,-.69,9.94,PI/2);pared(borde,7.02,-.69,9.94,-PI/2);
   pared(borde,4.09,4.28,5.86,PI);pared(borde,4.09,-5.66,5.86,0);
   plano(borde,[4.09,3.13,-.69],[5.86,0,0],[0,0,9.94],yeso,12,16);
   borde.mesh(contorno);
   // Puntos sobre la cabeza y el tronco animados. La cola, las orejas y
   // las patas pueden pasar por detrás de un mueble sin retirarlo.
   const cabeza=vec(),lomo=vec(),grupa=vec(),lado=vec(),arriba=vec();
   const puntos=Array.from({length:10},()=>vec());
   function seguirGato(gato,sx,sz){
     fotograma++;
     gato.skull.getWorldPosition(cabeza);
     gato.rib.getWorldPosition(lomo);
     grupa.set(0,0,-.17).applyMatrix4(gato.rib.matrixWorld);
     lado.set(sz,0,-sx);
     arriba.set(0,1,0);
     puntos[0].copy(cabeza);
     puntos[1].copy(cabeza).addScaledVector(lado,.103);
     puntos[2].copy(cabeza).addScaledVector(lado,-.103);
     puntos[3].copy(cabeza).addScaledVector(arriba,.088);
     puntos[4].copy(cabeza).addScaledVector(arriba,-.081);
     puntos[5].copy(lomo);
     puntos[6].copy(lomo).addScaledVector(lado,.093);
     puntos[7].copy(lomo).addScaledVector(lado,-.093);
     puntos[8].copy(lomo).addScaledVector(arriba,.09);
     puntos[9].copy(grupa)
   }
   // Los límites de movimiento no describen los huecos de una silla o la
   // altura del asiento. Las piezas se modelan por caras consecutivas. Indexar
   // grupos de 24 triángulos permite descartar casi todos sin probar cada cara.
   const rayo=new M.Ray(),v0=vec(),v1=vec(),v2=vec(),impacto=vec();
   const obstaculos=new Map();
   function registrarVista(objeto){
     const limites=new M.Box3().setFromObject(objeto),partes=[];
     objeto.traverseVisible(n=>{
       if(!n.isMesh)return;
       const pos=n.geometry.attributes.position,indices=n.geometry.index.array,lotes=[];
       for(let inicio=0;inicio<indices.length;inicio+=72){
         const fin=min(inicio+72,indices.length),caja=new M.Box3();
         for(let j=inicio;j<fin;j++)caja.expandByPoint(v0.fromBufferAttribute(pos,indices[j]));
         lotes.push({caja,inicio,fin})
       }
       partes.push({n,pos,indices,lotes,inversa:new M.Matrix4()})
     });
     const tam=limites.getSize(vec());
     obstaculos.set(objeto,{objeto,partes,limites,grande:max(tam.x,tam.y,tam.z)>1.05})
   }
   for(const obj of [...sala,...muebles,armario,puertaAbierta,lampara])registrarVista(obj);
   let fotograma=0;
   function tapaPunto(mueble,p,punto){
     if(mueble.frame!==fotograma){
       mueble.objeto.updateWorldMatrix(true,true);
       for(const pieza of mueble.partes)pieza.inversa.copy(pieza.n.matrixWorld).invert();
       mueble.frame=fotograma
     }
     for(const {n,inversa,pos,indices,lotes} of mueble.partes){
       if(n!==mueble.objeto&&!n.visible)continue;
       rayo.origin.copy(p).applyMatrix4(inversa);
       rayo.direction.copy(punto).applyMatrix4(inversa).sub(rayo.origin);
       const distancia=rayo.direction.length();
       if(distancia<.12)continue;
       rayo.direction.multiplyScalar(1/distancia);
       rayo.recast(.04);
       const hasta=(distancia-.11)**2;
       for(const {caja,inicio,fin} of lotes){
         if(!rayo.intersectsBox(caja)||caja.distanceToPoint(rayo.origin)>distancia)continue;
         for(let i=inicio;i<fin;i+=3){
           v0.fromBufferAttribute(pos,indices[i]);
           v1.fromBufferAttribute(pos,indices[i+1]);
           v2.fromBufferAttribute(pos,indices[i+2]);
           if(rayo.intersectTriangle(v0,v1,v2,false,impacto)&&
              rayo.origin.distanceToSquared(impacto)<hasta)return true
         }
       }
     }
     return false
   }
   function cubre(objeto,p){
     const mueble=obstaculos.get(objeto),limites=mueble.limites;
     // Descartar en bloque los muebles que quedan fuera de la vista del gato.
     const a=limites.min,b=limites.max;
     if(min(p.x,lomo.x-.43)>b.x||max(p.x,lomo.x+.43)<a.x||
        min(p.z,lomo.z-.43)>b.z||max(p.z,lomo.z+.43)<a.z||
        min(p.y,lomo.y-.17)>b.y||max(p.y,lomo.y+.37)<a.y)return 0;
     // Un roce del hocico puede ocultar la cara entera. Sólo cuenta un
     // obstáculo que cubra el centro y casi todo el tronco desde la cámara.
     if(!tapaPunto(mueble,p,puntos[5]))return 0;
     let cuerpo=1,cara=0;
     for(let i=6;i<10;i++)if(tapaPunto(mueble,p,puntos[i]))cuerpo++;
     if(cuerpo<4)return 0;
     for(let i=0;i<5;i++)if(tapaPunto(mueble,p,puntos[i]))cara++;
     return cuerpo+cara>=7?(cuerpo+cara)/10:0
   }
   const prueba=vec();
   // Elipse en píxeles de la vista final, también con el encuadre desplazado.
   const zona=new M.Vector4(),aPantalla=vec(),bPantalla=vec();
   function proyectarZona(cam){
     const a=aPantalla.copy(cabeza).project(cam),b=bPantalla.copy(grupa).project(cam);
     const escala=cam.projectionMatrix.elements[5]/max(.5,cam.position.distanceTo(lomo));
     zona.set(.5+.25*(a.x+b.x),.5+.25*(a.y+b.y),
       .25*abs(a.x-b.x)+.115*escala/cam.aspect,.25*abs(a.y-b.y)+.144*escala)
   }
   const region=new M.Vector4();
   function localizar(shader){
     shader.uniforms.zonaGato={value:region};
     shader.uniforms.bordeGato=this.userData.bordeGato;
     shader.fragmentShader='uniform vec4 zonaGato; uniform float bordeGato;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 radio = (gl_FragCoord.xy-zonaGato.xy)*zonaGato.zw;
       diffuseColor.a = mix(diffuseColor.a, bordeGato, smoothstep(0.82,1.86,length(radio)));
       #include <opaque_fragment>`)
   }
   // En los muros se protege una franja en planta entre el gato y la
   // cámara. Su anchura no depende de la altura: el zócalo, la madera
   // y el yeso se funden juntos. Al otro lado de Platón siguen opacos.
   const franja={lado:new M.Vector4(),fondo:new M.Vector4()};
   function proyectarFranja(cam,s){
     const p=cam.position,d=max(.001,hypot(p.x-s.x,p.z-s.z));
     const ux=(p.x-s.x)/d,uz=(p.z-s.z)/d;
     // Reconstruir las dos distancias en el plano XZ usando la profundidad
     // y las coordenadas normalizadas. Incluye la proyección descentrada.
     const e=cam.matrixWorld.elements,q=cam.projectionMatrix.elements;
     function eje(v,x,z){
       const a=(x*e[0]+z*e[2])/q[0],b=(x*e[4]+z*e[6])/q[5];
       v.set(a,b,a*q[8]+b*q[9]-x*e[8]-z*e[10],x*(p.x-s.x)+z*(p.z-s.z))
     }
     eje(franja.lado,uz,-ux);
     eje(franja.fondo,ux,uz)
   }
   function localizarMuro(shader){
     shader.uniforms.ladoMuro={value:franja.lado};
     shader.uniforms.fondoMuro={value:franja.fondo};
     shader.uniforms.pixelMuro={value:pixelMuro};
     shader.fragmentShader='uniform vec4 ladoMuro, fondoMuro; uniform vec2 pixelMuro;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 rayo = vec3(gl_FragCoord.xy*pixelMuro-1.0,1.0)/gl_FragCoord.w;
       float lateral = abs(dot(ladoMuro.xyz,rayo)+ladoMuro.w);
       float avance = dot(fondoMuro.xyz,rayo)+fondoMuro.w;
       float hueco = (1.0-smoothstep(0.43,0.87,lateral))*smoothstep(-0.31,-0.06,avance);
       diffuseColor.a = mix(1.0,diffuseColor.a,hueco);
       #include <opaque_fragment>`)
   }
   const pixelMuro=new M.Vector2();
   const estados=new WeakMap(),materiales=new WeakMap(),fundidos=[];
   const anterior=vec(),proxima=vec();
   let dtVista=0;
   function estadoDe(objeto){
     let estado=estados.get(objeto);
     if(!estado){
       estado={objeto,confirmacion:0,oculto:false,nivel:1,espacio:1,opacidad:1,borde:1,cruce:0,bloqueo:0,retardo:0};
       estados.set(objeto,estado)
     }
     return estado
   }
   function acercar(valor,destino,duracion){
     const paso=dtVista?min(.4,dtVista/duracion):1;
     return valor+max(-paso,min(paso,destino-valor))
   }
   const suave=t=>t*t*(3-2*t);
   function fundir(estado,destino,exterior,rapido){
     const {objeto}=estado;
     const duracion=rapido ? .15 : .2;
     estado.nivel=acercar(estado.nivel,destino,destino<estado.nivel?duracion:.28);
     estado.borde=acercar(estado.borde,exterior,exterior<estado.borde?duracion:.28);
     estado.opacidad=suave(estado.nivel);
     objeto.visible=estado.borde>0;
     if(objeto.visible&&estado.nivel<1)fundidos.push(estado);
     return estado.nivel<1
   }
   // Los tabiques sólo se retiran cuando el objetivo los cruza. Dos
   // umbrales impiden que vuelvan a aparecer al rozar la misma esquina.
   function atenuar(objeto,espacio){
     const estado=estadoDe(objeto);
     const margen=dtVista&&estado.oculto ? .097 : .048;
     const avance=dtVista&&estado.espacio<1 ? min(.16,max(0,estado.espacio-espacio)*.065/dtVista) : 0;
     estado.espacio=espacio;
     estado.oculto=espacio<margen+avance;
     const nivel=estado.oculto?0:1;
     estado.muro=true;
     return fundir(estado,nivel,1,espacio<.015)
   }
   function atenuarTramo(grupo,distancia){
     const estado=estadoDe(grupo);
     const margen=dtVista&&estado.oculto ? .065 : .032;
     estado.oculto=distancia<margen;
     estado.muro=true;
     return fundir(estado,estado.oculto?0:1,1,true)
   }
   // Los muebles tienen muchas piezas superpuestas. Dibujar sólo la cara
   // más cercana evita sumar transparencias o ver el interior del armario.
   const profundidad=gpu&&new M.MeshBasicMaterial({side:M.DoubleSide,transparent:true,colorWrite:false});
   if(profundidad)profundidad.forceSinglePass=true;
   const piezas=[];
   function aplicarFundidos(){
     if(!fundidos.length)return;
     if(gpu){
       const {width:w,height:h}=gpu.domElement;
       pixelMuro.set(2/w,2/h);
       region.set(zona.x*w,zona.y*h,1/(zona.z*w),1/(zona.w*h))
     }
     for(const {objeto,opacidad,borde,muro} of fundidos)objeto.traverseVisible(n=>{
       if(!n.isMesh)return;
       let par=materiales.get(n);
       if(!par){
         const tenue=n.material.clone();
         tenue.transparent=true;
         tenue.forceSinglePass=true;
         tenue.userData.bordeGato={value:1};
         if(gpu)tenue.onBeforeCompile=muro?localizarMuro:localizar;
         else{
           tenue.userData.zonaGato=zona;
           if(muro)tenue.userData.franja=franja
         }
         const silueta=gpu&&new M.Mesh(n.geometry,profundidad);
         if(silueta)silueta.renderOrder=-1;
         par={n,tenue,silueta,normal:n.material};
         materiales.set(n,par)
       }
       piezas.push(par);
       par.tenue.opacity=opacidad;
       par.tenue.userData.bordeGato.value=suave(borde)
     });
     for(const {n,tenue,silueta} of piezas){
       n.material=tenue;
       if(silueta)n.add(silueta)
     }
   }
   function restaurarFundidos(){
     for(const {n,normal,silueta} of piezas){
       n.material=normal;
       if(silueta)n.remove(silueta)
     }
     piezas.length=0
   }
   function cruzaLente(mueble,pos){
     const {objeto,limites}=mueble;
     if(objeto===armario&&pos.x<frente+.05&&pos.z>=inicio&&pos.z<=fachada)return true;
     if(objeto===puertaAbierta&&pos.x<marcoX+.117&&pos.z> -2.98&&pos.z< -1.88)return true;
     return limites.containsPoint(pos)&&tapaPunto(mueble,pos,prueba.lerpVectors(pos,lomo,.23))
   }
   function despejar(objeto,p,activa){
     const estado=estadoDe(objeto);
     let bloqueo=activa?cubre(objeto,p):0;
     let atraviesa=false;
     if(activa){
       const mueble=obstaculos.get(objeto),{limites}=mueble;
       // Reservar el fundido completo para un cruce de la lente. Estar
       // cerca del volumen o pasar rozando una esquina no basta.
       atraviesa=bloqueo>0&&cruzaLente(mueble,p);
       if(!atraviesa&&p.distanceToSquared(proxima)>.001&&limites.distanceToPoint(p)<.5){
         const cruza=tapaPunto(mueble,p,proxima)||cruzaLente(mueble,proxima);
         atraviesa=cruza&&cubre(objeto,proxima)>0
       }
     }
     if(atraviesa)estado.cruce=.075;
     else estado.cruce=activa&&dtVista?max(0,estado.cruce-dtVista):0;
     if(estado.cruce>0){
       estado.confirmacion=estado.retardo=estado.bloqueo=0;
       return fundir(estado,0,0,true)
     }
     // Ignorar destellos de un solo fotograma. Reaccionar sin espera
     // cuando el obstáculo tapa al gato prácticamente entero.
     estado.confirmacion=bloqueo?min(.065,estado.confirmacion+dtVista):0;
     if(dtVista&&!estado.bloqueo&&bloqueo<.9&&estado.confirmacion<.065)bloqueo=0;
     if(bloqueo)estado.retardo=.075;
     else if(activa&&dtVista&&estado.retardo>0){
       estado.retardo-=dtVista;
       bloqueo=estado.bloqueo
     }
     estado.bloqueo=bloqueo;
     // Tras suavizar, una obstrucción completa deja el centro al 28 %.
     const nivel=bloqueo ? .55-.20*bloqueo : 1;
     const borde=obstaculos.get(objeto).grande?1:nivel;
     return fundir(estado,nivel,borde,bloqueo>=.7)
   }
   function mostrar(cam,s,mapa,tiempo,interior,autoPasillo=false,autoEstudio=false,jugando=false,dt=0,animarKlee=true){
     dtVista=dt;
     fundidos.length=0;
     copa.visible=Noche.victoria(g);
     eje.rotation.y=Noche.atlasCompleto(g)&&motion?tiempo*.38:0;
     vinilo.visible=!!g.vinilo;
     if(Disco.sonando&&motion)vinilo.rotation.y=-tiempo*TAU*33/60;
     brazo.rotation.y=g.vinilo?-.28-.08*(Disco.pista+Disco.avance):0;
     const p=cam.position;
     if(jugando)proyectarZona(cam);
     if(jugando||dt)proyectarFranja(cam,s);
     // Al cruzar un tabique el plano cercano puede ocupar toda la pantalla.
     // Empezar a retirarlo antes de que la cámara entre en él.
     proxima.copy(p).sub(anterior).multiplyScalar(dt ? .09/dt : 0).clampLength(0,.45).add(p);
     anterior.copy(p);
     // Sólo el segmento entre la lente y el centro de Platón puede
     // interponer un tabique. Un roce del hocico no abre la habitación.
     // Recortar el recorrido a la franja del muro antes de comprobar X.
     const pasoInterior=autoPasillo||autoEstudio;
     function cruce(x0,x1,z0=-3.325,z1=-2.815){
       if(!pasoInterior||max(s.z,p.z)<z0-.1||min(s.z,p.z)>z1+.1)return 1;
       const dz=p.z-s.z;
       let a=0,b=1;
       if(abs(dz)>.0001){
         a=max(0,min(1,((dz>0?z0:z1)-s.z)/dz));
         b=max(0,min(1,((dz>0?z1:z0)-s.z)/dz))
       }
       const u=s.x+(p.x-s.x)*a,v=s.x+(p.x-s.x)*b;
       return max(z0-max(p.z,s.z),min(s.z,p.z)-z1,x0-max(u,v),min(u,v)-x1)
     }
     const tabique=cruce(-.34,marcoX+.041),marcoDer=cruce(3.54,5.63);
     const trasMuro=autoPasillo&&s.z<=-3.48&&p.z> -3.325&&
       (min(tabique,marcoDer)<.045||p.z> -2.82&&(p.x< -1.78||p.x>-.41));
     atenuarTramo(sur,tabique);
     atenuarTramo(paso,marcoDer);
     const enPaso=autoPasillo&&s.z< -2.45&&s.x>marcoX+.027;
     // La puerta puede estorbar desde el pasillo sin que el armario lo haga.
     const enEstudio=jugando&&(autoEstudio||enPaso||s.x>2.28&&s.z> -2.87);
     despejar(puertaAbierta,p,enEstudio);
     despejar(armario,p,enEstudio);
     const sinPared=atenuarTramo(paredTV,(autoEstudio||enPaso)&&s.x>2.28?cruce(2.2,2.31,-2.888,fachada):1);
     const sinVentana=atenuar(ventana,autoEstudio?fachada-.18-max(p.z,proxima.z-.10):1);
     const sinLateral=atenuar(lateral,autoEstudio?5.43-max(p.x,proxima.x-.10):1);
     const trasPuerta=autoEstudio&&p.z< -2.85&&min(marcoDer,tabique)<.038;
     atenuarTramo(discos,autoEstudio&&p.z< -2.48?cruce(3.57,5.63,-3.3,-2.56):1);
     despejar(lampara,p,enEstudio);
     contorno.visible=p.z> -2.86&&(sinPared||sinVentana||sinLateral);
     for(const obj of muebles)despejar(obj,p,enEstudio);
     for(const obj of sala)despejar(obj,p,jugando&&s.x<2.2&&s.z> -3.48);

     // Abrir solo el lado que queda entre la cámara y Platón al retroceder.
     // El fondo tiene que estar listo desde el primer fotograma del fundido.
     // En un giro rápido, la lente puede atravesar el muro antes de
     // terminar su fundido. La cara interior no debe velar el plano.
     if(autoPasillo&&p.z< -4.37)estadoDe(norte).nivel=0;
     const sinNorte=atenuar(norte,autoPasillo?min(p.z,proxima.z+.1)+4.315:1);
     const sinFondo=atenuar(fondo,autoPasillo?p.x-oeste-.115:1);
     const sinFinal=atenuar(final,autoPasillo?3.735-max(p.x,proxima.x-.16):1);
     trasEntrada.visible=atenuar(entrada,autoPasillo&&s.x< -1.90&&s.z<=-3.48?-3.49-p.z:1);
     rincon.visible=extremos[0].visible=sinFondo;
     extremos[1].visible=sinFinal;
     laterales[0].visible=laterales[1].visible=sinNorte;
     margen.visible=sinNorte||sinFondo||sinFinal;
     // El tabique común sólo permite descartar la habitación opuesta si
     // tanto Platón como el objetivo están dentro de la misma estancia.
     const dentro=interior&&!mapa&&s.z> -2.79&&p.z> -2.79;
     estudio.visible=suelo.visible=mapa||interior&&!(dentro&&s.x<2.2&&p.x<2.2);
     corredor.visible=interior||p.z> -3.28;
     // Durante el viaje al carro, Klee queda fuera de plano. Preparar su
     // lienzo aquí detendría la cámara justo al pasar ante el espejo.
     if(animarKlee&&corredor.visible&&fondo.visible&&(mapa||s.z< -1.65||p.z< -2.75))actualizarKlee(tiempo);
     techo.visible=p.y<3.07;
     ventilador.visible=p.y<2.53;ventilador.rotation.y=tiempo*.14;
     const verSalon=!trasMuro&&!(enPaso&&p.x<marcoX+.027)&&!trasPuerta&&!(dentro&&s.x>2.28&&(p.x>2.28||autoEstudio));
     sueloSalon.visible=verSalon||trasMuro||enPaso;
     return verSalon
   }
   const interiores=[sueloSalon,corredor,norte,sur,fondo,final,techo,estudio,suelo,ventilador,armario,puertaAbierta,cajaEntrada,paredTV,ventana,lateral,paso,jamba,discos,lampara,tolva,entrada];
   return {suelo,sueloSalon,mostrar,seguirGato,aplicarFundidos,restaurarFundidos,corredor,margen,trasEntrada,contorno,interiores,maqueta,coleccion,compra}
 }
 return {crear,luz,salientes}
})();
