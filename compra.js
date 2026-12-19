'use strict';
// El armario es el del estudio. Los ejes locales de su primer módulo son
// derecha, arriba y hacia la habitación. El carro descansa en la cajonera.
const Compra=(()=>{
 const {sin,cos,PI,min,max,atan}=Math;
 const {frente}=Noche.accesoEstudio;
 // La trasera queda junto al tabique. El carro conserva su tamaño y
 // dispone de holgura tanto para el asa como para las puertas cerradas.
 const fondo=frente-2.316,apoyoInicial=-.242,apoyoFinal=.456;
 const clave='851',encimera=.78,escala=1.09;
 // Tiempo extra para mostrar el carro sobre los cajones y bajarlo al suelo.
 const pausa=1.25,inicioClave=11.94,fin=inicioClave+1.76;
 const mezcla=(a,b,t)=>a+(b-a)*t;
 function suave(a,b,t){
   const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)
 }
 // Los cuadros siguen la tela al arrugarse y al abrirse el cordón.
 // La misma trama da color a los vértices en el renderizador sin texturas.
 function tartan(u,v){
   function hilo(x){
     const d=Math.abs(x-Math.round(x));
     if(d<.106)return .86;
     if(d<.15)return .04;
     if(d<.19)return .55;
     if(d<.43)return .13;
     if(d<.467)return .74;
     return 0
   }
   const a=hilo(u),b=hilo(v),k=(a+b)*.5;
   return [.014+.84*k,.176+.77*k,.191+.70*k]
 }
 function texturaTela(){
   const lienzo=document.createElement('canvas'),n=lienzo.width=lienzo.height=256;
   const c=lienzo.getContext('2d'),im=c.createImageData(n,n);
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const hilo=tartan(i/n,j/n),luz=246+12*sin((i+j)*PI/3)+7*cos((i-j)*PI/2);
     for(let k=0;k<3;k++)im.data[4*(j*n+i)+k]=hilo[k]*luz;
     im.data[4*(j*n+i)+3]=255
   }
   c.putImageData(im,0,0);
   const mapa=new THREE.CanvasTexture(lienzo);
   mapa.wrapS=mapa.wrapT=THREE.RepeatWrapping;mapa.anisotropy=4;
   return mapa
 }
 function saco(Model,group,base,gpu){
   const {exp}=Math,vueltas=2*PI;
   // Una sección redondeada y ancha en la base. El frunce cae hacia la
   // derecha en el frente, dejando ver el forro verde bajo el asa.
   function tela(a,t,abierta){
     const s=sin(a),c=cos(a),frente=max(c,0);
     const borde=suave(.38,1,t),caida=max(0,cos(a-.31))**6;
     const alto=mezcla(.848-.093*(1+c)-.126*caida+
       .015*sin(3*a+.3)+.008*cos(6*a)-abierta*(.102*frente+.01)+.071*frente*(1-abierta),.815+.003*sin(5*a),suave(.31,.89,-c));
     const y=.14+.699*t+(alto-.839)*t*(.68+.32*t)+
       (.013*sin(a*3+9*t)+.014*c*sin(7*t+2*s))*(1-.82*t);
     const fondo=suave(0,.073,t),cintura=exp(-((t-.52)**2)/.022);
     const ancho=.177+.026*sin(PI*(t+.13))-.031*cintura-.023*t;
     const pliegue=.012*sin(6*a+2.7*t)+.008*sin(9*a-3*t)+
       .011*c*sin(21*t+3.1*s)+.006*sin(14*a+sin(7*t));
     const r=(.89+.11*fondo)*(1+.13*sin(2*a)**2);
     const x=s*r*(ancho+pliegue+.027*borde*abierta)
       -.019*t+.014*sin(5*t)+.024*borde*frente;
     const z=c*r*(.143-.019*cintura+pliegue+.027*borde*abierta*frente)
       -.018*t-.048*borde*(1-abierta)*frente+.032*borde*frente;
     return new THREE.Vector3(x,y,mezcla(z,-.135,borde*suave(.46,.93,-c)))
   }
   // Preparar las dos formas una vez. Sólo se interpolan sus posiciones
   // durante el breve tirón que abre la bolsa.
   const cambios=[];
   function superficie(n,h,punto,color,cuadros=false){
     const m=new Model(2),uv=[],fin=[],filas=[];
     for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
       const a=vueltas*(i/n-.5),t=j/h;
       filas.push(punto(a,t,0));fin.push(...punto(a,t,1).toArray())
     }
     for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
       const a=vueltas*(i/n-.5),t=j/h,k=j*(n+1)+i,p=filas[k];
       const da=filas[i<n?k+1:k-n+1].clone().sub(filas[i?k-1:k+n-1]);
       const dt=filas[j<h?k+n+1:k].clone().sub(filas[j?k-n-1:k]);
       const normal=da.cross(dt).normalize();
       const u=i/n*8+.28*t+.078*sin(a*2+5*t);
       const v=6*(p.y-.14)-.28*sin(a+1.6*t)+.12*sin(2*a-5*t);
       const luz=color(a,t,normal),rgb=cuadros&&!gpu?tartan(u,v):[1,1,1];
       m.vert(p.x,p.y,p.z,rgb.map((c,r)=>min(1,c*luz[r])));
       if(cuadros&&gpu)uv.push(u,v);
       if(i&&j)m.face(k-n-2,k-n-1,k,k-1)
     }
     const obj=m.mesh(base),geo=obj.geometry;
     if(uv.length){
       geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
       obj.material=obj.material.clone();obj.material.map=texturaTela()
     }
     const pos=geo.attributes.position;
     cambios.push({pos,desde:pos.array.slice(),hasta:new Float32Array(fin)})
   }
   superficie(gpu?96:176,gpu?48:100,tela,(a,t,n)=>{
     const brillo=.77+.29*n.y+.20*n.z-.13*n.x+.054*sin(7*a-5*t)-.18*(1-suave(0,.13,t));
     return [brillo,brillo,brillo]
   },true);
   // Forro, remate negro de la jareta y fondo profundo.
   superficie(96,18,(a,t,b)=>{
     const p=tela(a,.27+.73*t,b);const ajuste=suave(.86,1,t);
     p.x*=.93+.043*ajuste;p.z*=.90+.064*ajuste;return p
   },(a,t,n)=>{
     const k=(.22+.78*t**2)*(.8-.22*n.x+.15*sin(8*a));
     return [.04*k,.49*k,.47*k]
   });
   new Model(2).ball(0,.166,0,.119,.012,.088,0x052128).mesh(base);
   superficie(144,8,(a,t,b)=>{
     const p=tela(a,1,b),r=(.014+.002*sin(41*a))*cos(vueltas*t)-.004;
     p.x+=sin(a)*r;p.z+=cos(a)*r;p.y+=.015*sin(vueltas*t)+.002*cos(36*a);
     return p
   },(a,t)=>{
     const k=.064+.028*sin(41*a)+.038*sin(vueltas*t);
     return [k,k+.012,k+.018]
   });
   const tirador=group(base),cordon=new Model(0),negro=0x141519;
   for(const s of [-1,1]){
     const x=s*.009,y=s>0?-.193:-.154;
     cordon.rod([x,0,0],[x*.45,-.045,.043],.0035,.0035,negro,8);
     cordon.rod([x*.45,-.045,.043],[x,y,.087],.0035,.0035,negro,8);
     cordon.rod([x,y,.087],[x,y-.024,.088],.005,.009,negro,10)
   }
   cordon.wall(0,-.038,.037,.032,.024,.021,negro,.006);
   cordon.wall(0,-.034,.048,.014,.008,.003,0x434047);
   cordon.mesh(tirador);
   let anterior=0;
   return (abre,balanceo)=>{
     if(anterior!==abre){
       for(const {pos,desde,hasta} of cambios){
         for(let i=0;i<desde.length;i++)pos.array[i]=mezcla(desde[i],hasta[i],abre);
         pos.needsUpdate=true
       }
       anterior=abre
     }
     tirador.position.copy(tela(.31,1,abre));tirador.position.z+=.011;
     tirador.rotation.z=balanceo;tirador.rotation.x=.24*abre
   }
 }
 // El paquete viaja en el chasis. El propio borde de tela oculta la caja
 // hasta que se suelta la jareta y asoma el lazo.
 function regalo(Model,bolsa){
   const m=new Model(0),oro=0xffbb33,filo=0xffe599;
   m.wall(0,.073,0,.202,.146,.146,0xbb0929,.006);
   m.wall(0,.125,0,.208,.007,.152,0x770f23,.002);
   m.wall(0,.14,0,.211,.028,.155,0xe32239,.004);
   // Dos cintas cruzadas de satén con orillos claros.
   m.wall(0,.078,0,.036,.159,.158,oro,.002);
   m.wall(0,.078,0,.214,.158,.031,oro,.002);
   for(const lado of [-1,1]){
     m.wall(lado*.014,.078,0,.002,.16,.159,filo);
     m.wall(0,.078,lado*.011,.215,.159,.002,filo)
   }
   const lazo=new Model(2);
   for(const s of [-1,1]){
     // Estrellas de cuatro puntas en el papel, también en los laterales.
     for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
       const x=.037*i+(j%2?.014:-.004),y=.017+j*.029;
       if(Math.abs(x)<.025)continue;
       for(const frontal of [true,false]){
         if(!frontal&&Math.abs(x)>.062)continue;
         const punto=(a,b)=>frontal?[a,b,s*.0733]:[s*.1013,b,a];
         const r=(i+j)%3?.003:.006;
         const k=lazo.vert(...punto(x,y),[1,.9,.57]);
         for(let l=0;l<8;l++){
           const a=l*PI/4,d=l%2?r*.29:r;
           lazo.vert(...punto(x+d*cos(a)*.74,y+d*sin(a)),[1,.67,.28]);
           lazo.face(k,k+1+l,k+1+(l+1)%8)
         }
       }
     }
     // Dos bucles de cinta que se curvan hacia el nudo. La cara interior
     // queda en sombra. Un pliegue a cada lado recoge el brillo del borde.
     const borde=[-1,-.84,0,.84,1];
     for(let i=0;i<=36;i++){
       const u=i/36,a=u*PI,v=sin(a),pliegue=sin(2*a);
       const brillo=.55+.35*cos(3*a-.7)+.21*cos(7*a+.5);
       for(const l of borde){
         const x=s*(.006+.079*v+.005*l*pliegue);
         const y=.171+(.034+.004*s)*v+.025*pliegue+.014*l*v;
         const z=.019*l*(.7+.51*v)+.008*s*v-.009*pliegue;
         const k=Math.abs(l)===1?.99:brillo+.1*(1-l*l);
         const p=lazo.vert(x,y,z,[min(1,.73+k*.56),.34+k*.56,.045+k*k*.39]);
         if(i&&l!==-1)lazo.face(p-6,p-5,p,p-1)
       }
     }
     for(let i=0;i<=14;i++){
       for(const l of [-1,0,1]){
         const u=(i-(l===0&&i===14?2:0))/14;
         const k=.74+.16*cos(PI*u*3)+.08*l;
         const p=lazo.vert(s*(.012+.06*u+.011*l),.161+.013*sin(PI*u),.065*u-.009*l,[1,k,.19]);
         if(i&&l!==-1)lazo.face(p-4,p-3,p,p-1)
       }
     }
   }
   m.ball(0,.176,0,.022,.018,.02,oro,18,12);
   m.wall(0,.177,0,.023,.037,.041,filo,.008);
   const paquete=m.mesh(bolsa);
   lazo.mesh(paquete);
   return t=>{
     const asoma=suave(9.58,10.36,t),sale=suave(10.68,11.94,t);
     const giro=suave(11.25,12.42,t);
     paquete.position.set(-.014-.026*giro,.187+.116*asoma+.558*sale+.023*sin(PI*giro),
       -.008+.034*sale+.074*giro);
     paquete.rotation.set(.075*giro,.25*giro+.14*sin(PI*giro),-.067*sin(PI*sale),'YXZ')
   }
 }
 function carro(Model,group,hueco,gpu){
   const base=group(hueco),chasis=group(base,0,.097,-.119);
   const bolsa=group(chasis,0,-.097,.119);
   const m=new Model(0),ruedas=[],grafito=0x343737,negro=0x15171b,acero=0x798383;
   // Un único tubo doblado forma el asa. El apoyo delantero también es en U.
   for(const s of [-1,1]){
     const x=s*.117;
     m.rod([x,.093,-.117],[x,1.012,-.218],.012,.011,grafito);
     m.rod([x,.815,-.196],[x,1.012,-.218],.012,.012,0x242424);
     let a=[x,1.012,-.218];
     for(let j=1;j<=8;j++){
       const t=j*PI/16,b=[s*(.071+.046*cos(t)),1.012+.046*sin(t),-.218];
       m.rod(a,b,.012,.012,0x242424);m.ball(...a,.012,.012,.012,0x242424,10,6);a=b
     }
     m.rod([x,.097,-.119],[x,.13,.115],.01,.01,acero);
     m.rod([x,.13,.115],[x,.013,.142],.012,.012,0x535b5c);
     m.ball(x,.013,.142,.012,.012,.012,0x535b5c);
     m.rod([x,.328,-.13],[x,.126,.112],.007,.007,grafito);
     const r=new Model(0);
     const eje=(ancho,radio,c)=>r.rod([-ancho/2,0,0],[ancho/2,0,0],radio,radio,c,28);
     eje(.039,.097,negro);eje(.042,.077,grafito);eje(.045,.065,0x1e2224);
     for(let j=0;j<6;j++){
       const a=j*PI/3;
       r.rod([s*.023,0,0],[s*.022,.069*cos(a),.069*sin(a)],.011,.008,0x404547,6)
     }
     eje(.052,.026,acero);eje(.055,.016,grafito);
     ruedas.push(r.mesh(base,s*.171,.097,-.119))
   }
   m.rod([-.071,1.058,-.218],[.071,1.058,-.218],.012,.012,0x242424,16);
   m.rod([-.117,.013,.142],[.117,.013,.142],.012,.012,0x535b5c);
   m.rod([-.17,.097,-.119],[.17,.097,-.119],.012,.012,acero);
   m.wall(0,.134,0,.324,.022,.254,grafito,.009);
   m.wall(0,.85,-.179,.261,.053,.08,0x0d4042,.017);
   m.mesh(bolsa);
   const moverTela=saco(Model,group,bolsa,gpu),moverRegalo=regalo(Model,bolsa);
   const sombras=new Model(2);
   for(const s of [-1,1])sombras.ball(s*.171,.002,-.119,.032,.002,.048,0x371d1a);
   sombras.ball(0,.002,.142,.135,.002,.019,0x422525);
   const apoyo=sombras.mesh(base);
   // Dos sombras de contacto independientes para la cajonera y el parqué.
   function sombra(y,ancho,fondo){
     if(!gpu)return;
     const pintura=document.createElement('canvas');pintura.width=pintura.height=96;
     const c=pintura.getContext('2d'),s=c.createRadialGradient(48,48,0,48,48,48);
     s.addColorStop(0,'#1c1022ef');s.addColorStop(.51,'#1c10227a');s.addColorStop(1,'#1c102200');
     c.fillStyle=s;c.fillRect(0,0,96,96);
     const o=new THREE.Mesh(new THREE.PlaneGeometry(ancho,fondo),
       new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pintura),transparent:true,depthWrite:false}));
     hueco.add(o);o.position.y=y+.004;o.rotation.x=-PI/2;return o
   }
   const encima=sombra(encimera,.59,.53),suelo=sombra(0,.84,.71);
   const trasera=sombra(0,.72,1.52);
   if(trasera){
     trasera.rotation.x=0;trasera.position.set(-.21,1.23,-fondo+.002)
   }
   base.scale.setScalar(escala);
   let ultimo;
   return t=>{
     moverRegalo(t);
     t=min(8.94+pausa,max(6.91,t));
     if(ultimo===t)return;
     ultimo=t;
     // El eje y las ruedas deben salvar el canto del tablero antes de bajar.
     const salida=suave(6.91,8.66,t),baja=suave(8.02,9.12,t),posa=suave(9.12,9.38,t);
     const abrir=suave(8.04,8.94,t-pausa),sube=sin(PI*suave(7.03,8.31,t));
     base.position.set(-.162*(1-salida),encimera*(1-baja)+.069*sube+.011*sin(PI*posa),
       mezcla(apoyoInicial,apoyoFinal,salida));
     base.rotation.y=.126*(1-salida)-.108*salida;
     chasis.rotation.x=-.113*sube-.057*sin(PI*baja)-.039*sin(PI*posa);
     for(const rueda of ruedas)rueda.rotation.x=salida*(apoyoFinal-apoyoInicial)/(.097*escala);
     moverTela(abrir,.19*sin(2*PI*salida)-.14*sin(2*PI*baja)+.1*sin(2*PI*abrir));
     apoyo.visible=(salida<.04&&sube<.05)||(baja===1&&base.position.y<.004);
     if(gpu){
       encima.position.set(base.position.x,encimera+.004,apoyoInicial);
       encima.material.opacity=1-suave(0,.48,salida);
       trasera.material.opacity=.55*(1-suave(0,.72,salida));
       suelo.position.set(0,.004,apoyoFinal);suelo.material.opacity=.86*baja
     }
   }
 }
 // Veta de roble. La luz se oscurece junto a las juntas y bajo la balda.
 function interior(Model,hueco,hoja,gpu){
   const caja=new Model(0),caras=new Model(2),uv=[];
   const ancho=hoja-.028,balda=2.245;
   function tabla(x,y,z,w,h,tono,horizontal=false,lado=0,tumbada=false){
     const n=24,m=20;
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const u=i/n,v=j/m,a=u-.5,b=v-.5;
       const sombra=tumbada ? (.67+.34*v)*(.81+.19*sin(PI*u)**.45):
         horizontal ? .9+.11*v-.07*a*a:
         (.61+.45*sin(v*PI*.965)**.48-.21*v)*(.74+.26*sin(u*PI)**.42);
       const veta=1+.026*sin(68*(horizontal?v:u)+.44*sin(9*a+3*b));
       const k=sombra*veta*(lado ? .62+.37*u:1);
       const l=caras.vert(x+(lado?0:w*a),y+(tumbada?0:h*b),
         z+(lado?w*a:tumbada?h*b:0),tono.map(c=>c*k));
       if(i&&j)caras.face(l-n-2,l-n-1,l,l-1);
       if(horizontal)uv.push(v*h*2+y,u*w*.7);
       else uv.push(u*w*1.6,v*h*.62+y)
     }
   }

   for(const [bajo,alto] of [[encimera,balda],[balda,3.02]]){
     const y=(alto+bajo)/2,altoHueco=alto-bajo;
     tabla(0,y,-fondo,ancho*2,altoHueco,[.92,.632,.397]);
     for(const s of [-1,1])tabla(s*(ancho-.001),y,-.27,fondo-.031,altoHueco,[.77,.462,.282],false,s)
   }
   for(const s of [-1,1]){
     for(const y of [.205,.96,1.925,2.875]){
       const x=s*(ancho-.006);
       caja.wall(x,y,-.067,.014,.078,.054,0x95969a,.004);
       caja.wall(x-s*.006,y,-.028,.018,.037,.075,0xcac7b5,.004);
       caja.cyl(x-s*.013,y,.006,.009,.05,0x89887b,8);
       for(const dy of [-.028,.028])caja.ball(x-s*.008,y+dy,-.076,.003,.005,.005,0x454451,6,4)
     }
   }
   for(const y of [.093,encimera-.017,balda,3.009]){
     caja.wall(0,y,-.273,2*ancho,.034,fondo-.029,0xc8874b,.005);
     caja.wall(0,y-.012,-.031,2*ancho,.006,.004,0x905028)
   }
   tabla(0,encimera+.001,-.273,2*ancho-.009,fondo-.041,[.82,.53,.317],true,0,true);
   // Los tres frentes quedan retranqueados respecto a las puertas.
   caja.wall(0,.416,-.297,2*ancho,.616,fondo-.087,0x553321);
   for(const s of [-1,1])caja.wall(s*(ancho-.037),.427,-.092,.074,.635,.066,0xaa642f,.003);
   const paso=(encimera-.034-.11)/3;
   for(let j=0;j<3;j++){
     const y=.11+paso*(j+.5),w=2*ancho-.156;
     caja.wall(0,y,-.079,w,paso-.005,.048,0xc17b46,.005);
     tabla(0,y,-.054,w-.009,paso-.013,[.816,.524,.304],true);
     caja.rod([0,y+.031,-.055],[0,y+.031,-.033],.009,.007,0x864524);
     caja.ball(0,y+.031,-.029,.014,.014,.011,0xab622c);
     caja.ball(-.004,y+.036,-.02,.003,.003,.002,0xffdb9c,6,4)
   }
   caja.mesh(hueco);
   const madera=caras.mesh(hueco);
   if(!gpu)return;
   const lienzo=document.createElement('canvas');lienzo.width=256;lienzo.height=512;
   const c=lienzo.getContext('2d'),im=c.createImageData(256,512);
   for(let y=0;y<512;y++)for(let x=0;x<256;x++){
     const a=y*PI/256,b=x*PI/128;
     const veta=b+.034*sin(3*b+sin(a))+.013*sin(9*b+cos(3*a))+.009*cos(2*a-b);
     const k=244+5*sin(15*veta)+4*cos(49*veta+sin(a))-12*max(0,sin(82*veta))**8+3*sin(x*78+y*36);
     const i=4*(y*256+x);
     im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=255
   }
   c.putImageData(im,0,0);
   const mapa=new THREE.CanvasTexture(lienzo);mapa.wrapS=mapa.wrapT=THREE.RepeatWrapping;
   madera.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   madera.material=madera.material.clone();madera.material.map=mapa
 }
 function armario({Model,group,armario,centro,hoja,puertas,gpu}){
   const hueco=group(armario,frente,0,centro);
   hueco.rotation.y=PI/2;
   const casco=new Model(0);
   casco.wall(0,1.525,-fondo-.017,2*hoja,3.05,.03,0x603422);
   casco.wall(0,.044,-.30,2*hoja,.088,fondo-.040,0x945627);
   for(const s of [-1,1])casco.wall(s*(hoja-.014),1.52,-.276,.027,3.04,fondo+.002,0x97562f);
   casco.mesh(hueco);
   const contenido=group(hueco);
   let animar;
   // El interior detallado sólo se crea al visitar la escena. Nunca se
   // incorpora al cálculo de los obstáculos de la cámara de exploración.
   function preparar(){
     interior(Model,contenido,hoja,gpu);
     return carro(Model,group,contenido,gpu)
   }
   // Mantener cerrado el mueble en la exploración, incluidos los reflejos.
   function cerrar(){
     puertas.forEach(p=>p.rotation.y=0);contenido.visible=false
   }
   cerrar();
   function mover(cam,t){
     contenido.visible=t>5.12;
     animar??=preparar();
     puertas.forEach((p,j)=>{
       const u=suave(5.15+j*.19,6.48+j*.19,t);
       p.rotation.y=(j?-1:1)*(1.65*u+.047*sin(PI*suave(6.4+j*.19,6.91+j*.19,t)))
     });
     animar(t);
     camara(cam,t,centro)
   }
   return {mover,cerrar,centro}
 }
 // Puntos de control cada 400 ms. Una B-spline cúbica mantiene continuas
 // la velocidad y la aceleración al enlazar los dos giros del pasillo.
 const salida=[.66,1.41,.77,74,15],llegada=[4.92,1.53,-1.10,269,0];
 const viaje=[
   salida,salida,salida,
   [.14,1.41, -.16, 26, 8],
   [-.47,1.41,-1.38,-19, 1],
   [-1.12,1.42,-2.62, -3, 0],
   [-1.02,1.45,-3.94, 58, 0],
   [ .11,1.46,-3.91, 91,-2],
   [1.50,1.47,-3.89, 90,-3],
   [2.91,1.49,-3.87,119,-3],
   [3.09,1.49,-3.19,164,-4],
   [3.37,1.46,-2.03,168,-4],
   [4.15,1.49,-1.51,211,-4],
   [4.91,1.53,-1.11,259,-1],
   llegada,llegada,llegada
 ];
 const pasoCamara=.4,llegadaEstudio=pasoCamara*(viaje.length-3);
 function pasillo(cam,t){
   const u=t/pasoCamara,i=min(viaje.length-4,Math.floor(u)),f=u-i,g=1-f;
   const a=g*g*g/6,b=(4-6*f*f+3*f*f*f)/6,c=(4-6*g*g+3*g*g*g)/6,d=f*f*f/6;
   const valor=k=>a*viaje[i][k]+b*viaje[i+1][k]+c*viaje[i+2][k]+d*viaje[i+3][k];
   cam.position.set(valor(0),valor(1),valor(2));
   cam.rotation.set(valor(4)*PI/180,-valor(3)*PI/180,0,'YXZ')
 }
 // Ante el armario interesa respetar cada encuadre y los tiempos del carro.
 const recorrido=[
   [llegadaEstudio,...llegada],
   [6.69,4.80,1.53,-1.07,271,  0],
   [7.56,4.69,1.50,-1.01,276, -3],
   [8.02,4.68,1.49, -.94,278, -4],
   [8.62,4.65,1.27, -.82,282,-14],
   [9.28,4.63,1.03, -.71,287,-18],
   [10.5,4.53,1.37, -.76,286,-30],
   [12.5,4.61,1.32, -.68,289,-21]
 ];
 // Hermite con la misma velocidad a ambos lados de cada marca. Sólo se
 // frena por completo en los extremos y al invertir el sentido de un eje.
 function pendiente(i,eje){
   const a=recorrido[i-1],b=recorrido[i],c=recorrido[i+1];
   if(!a||!c)return 0;
   const antes=(b[eje]-a[eje])/(b[0]-a[0]),despues=(c[eje]-b[eje])/(c[0]-b[0]);
   return antes*despues>0?2*antes*despues/(antes+despues):0
 }
 function camara(cam,t,centro){
   const acercar=suave(6.45,10.48,t),estudio=suave(3.35,5.3,t);
   // Asegurar el ancho de las dos puertas en vertical y la altura del asa en horizontal.
   const final=recorrido.at(-1);
   final[3]=centro+.42;
   t=min(t,final[0]);
   const i=Math.max(1,recorrido.findIndex(p=>p[0]>=t));
   const a=recorrido[i-1],b=recorrido[i],dt=b[0]-a[0],u=(t-a[0])/dt;
   function valor(eje){
     const v0=pendiente(i-1,eje),v1=pendiente(i,eje);
     return a[eje]+(b[eje]-a[eje])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*v0-u*v1)
   }
   if(t<llegadaEstudio)pasillo(cam,t);
   else{
     cam.position.set(valor(1),valor(2),valor(3));
     cam.rotation.set(valor(5)*PI/180,-valor(4)*PI/180,0,'YXZ')
   }
   // Acompañar el frente del armario sólo después de cruzar el umbral.
   cam.position.x+=(frente-2.93)*suave(3.65,llegadaEstudio,t);
   const alzar=suave(10.68,12.45,t);
   const alto=max(mezcla(cam.aspect<1?3.44:2.78,1.44+.27*alzar,acercar),mezcla(1.29,.72+.1*alzar,acercar)/cam.aspect);
   const distancia=mezcla(1.91,1.32,acercar);
   cam.fov=mezcla(cam.aspect<1?53:43,360/PI*atan(alto/(2*distancia)),estudio)
 }
 // La luz y las cifras nacen en la boca del carro proyectada por la cámara.
 function revelar(c,W,H,cam,centro,t){
   if(t<9.37)return;
   const boca=new THREE.Vector3(frente+.48,.637*escala,centro).project(cam);
   const x=(1+boca.x)*W/2,y=(1-boca.y)*H/2,d=min(W,H*.59);
   const luz=suave(9.37,10.19,t),destello=sin(PI*suave(9.55,10.78,t));
   // Dejar el último dígito por debajo del botón de sonido en móviles cortos.
   const arriba=W<H?max(H*.168,min(H*.20,66+d*.12)):H*.168;
   const subida=suave(9.6,10.65,t);
   const destapar=suave(11.1,11.94,t);
   const resplandor=luz*(1-.82*subida+.26*destapar);
   function halo(x,y,ancho,alto,color,alpha){
     c.save();c.translate(x,y);c.scale(ancho,alto);c.globalAlpha=alpha;
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(1,color+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   function chispa(x,y,r){
     c.beginPath();c.moveTo(x,y-r);
     for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])c.quadraticCurveTo(x,y,x+a*r*.7,y+b*r);
     c.fill()
   }
   c.save();
   const vineta=c.createRadialGradient(x,y,d*.26,x,y,max(W,H)*.66);
   vineta.addColorStop(0,'#09081909');vineta.addColorStop(1,'#060417e6');
   c.globalAlpha=luz;c.fillStyle=vineta;c.fillRect(0,0,W,H);
   halo(x,arriba,d*.83,d*.27,'#160d20',.88*destapar);
   c.globalCompositeOperation='lighter';
   halo(x,y,.44*d,.24*d,'#ff7608',resplandor*(.5+.25*destello));
   halo(x,y+.13*d,.23*d,.17*d,'#ffb742',.47*destello);
   halo(x,H*.34,d*.27,d*.15,'#ffb64f',.18*destapar);
   const rayo=c.createLinearGradient(x,y,x,arriba-d*.18);
   rayo.addColorStop(0,'#ffcb59');rayo.addColorStop(.4,'#ffab40a0');rayo.addColorStop(1,'#ffbb4800');
   c.fillStyle=rayo;
   for(let i=0;i<28;i++){
     const a=sin(i*651.4)*.43+.06*sin(t*1.7+i),u=x+d*a;
     c.globalAlpha=resplandor*(.05+.045*sin(i*3+t*2)+.07*destello);
     c.beginPath();c.moveTo(x+d*a*.27,y);c.lineTo(u,arriba-d*.18);
     c.lineTo(u+d*(.05+.08*sin(i*32)**2),arriba-d*.18);c.closePath();c.fill()
   }
   for(let i=0;i<81;i++){
     const h=((t-9.25)*(.19+.13*cos(i*24)**2)+i*.618)%1;
     const px=x+d*(.165+.37*h)*sin(i*18.37+.4*t);
     const py=y-h*(y-arriba+d*.28);
     c.globalAlpha=luz*sin(h*PI)*(.6+.4*sin(t*3+i*37));
     c.fillStyle=i%4?'#ffe196':'#fffce0';
     chispa(px,py,d*(i%9?.006:.018))
   }
   c.globalCompositeOperation='source-over';c.textAlign='center';c.textBaseline='alphabetic';
   const tam=d*.31;
   c.font=tam+'px Fra, Georgia, serif';
   const tinta=c.createLinearGradient(0,-tam*.37,0,tam*.38);
   for(const [p,color] of [[0,'#fff0ad'],[.28,'#fffdeb'],[.59,'#ffcc6d'],[.9,'#ffdc84'],[1,'#fffadd']])tinta.addColorStop(p,color);
   for(let i=0;i<clave.length;i++){
     const inicio=inicioClave+i*.47,k=suave(inicio,inicio+.63,t);
     if(!k)continue;
     const a=k*(1+.084*sin(PI*k)),b=mezcla(H*.31,arriba,k)-sin(PI*k)*d*.044;
     c.save();c.translate(x+(i-1)*d*.235*k,b);c.scale(a,a);
     c.globalAlpha=k;c.lineJoin='round';
     const cifra=clave[i],m=c.measureText(cifra);
     const alto=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
     c.shadowColor='#210918';c.shadowBlur=d*.037;c.lineWidth=tam*.058;
     c.strokeStyle='#4c231b';c.strokeText(cifra,0,alto+d*.007);
     c.shadowBlur=0;c.lineWidth=tam*.025;c.strokeStyle='#c68138';c.strokeText(cifra,0,alto);
     c.fillStyle=tinta;c.fillText(cifra,0,alto);
     c.restore()
   }
   c.restore()
 }
 // Crujido del eje, roce de tela y golpe de cada rueda del candado.
 function sonido(antes,t){
   if(!audio||!sound||document.hidden)return;
   const paso=s=>antes<s&&t>=s;
   function roce(duracion,hz,volumen,final){
     const n=Math.floor(duracion*audio.sampleRate),b=audio.createBuffer(1,n,audio.sampleRate);
     const datos=b.getChannelData(0);
     for(let i=0;i<n;i++)datos[i]=(Math.random()*2-1)*sin(PI*i/n)**.4;
     const ruido=audio.createBufferSource(),f=audio.createBiquadFilter(),nivel=audio.createGain();
     ruido.buffer=b;f.type='bandpass';f.Q.value=2;
     f.frequency.setValueAtTime(hz,audio.currentTime);
     f.frequency.exponentialRampToValueAtTime(final,audio.currentTime+duracion);
     nivel.gain.value=volumen;
     ruido.connect(f);f.connect(nivel);nivel.connect(master);ruido.start()
   }
   if(paso(5.15)){roce(.17,680,.66,150);tone(41,.29,.12,0,'triangle')}
   if(paso(5.34)){roce(.69,590,.28,240);tone(56,.59,.041,0,'triangle')}
   if(paso(6.97))roce(1.46,180,.32,380);
   if(paso(7.92+pausa)){roce(.15,470,.63,120);tone(45,.23,.16)}
   if(paso(8.07+pausa)){roce(.53,800,.27,3600);[62,69,76,81].forEach((n,j)=>tone(n,1.83,.08,j*.135))}
   if(paso(10.76))[69,76,81,88].forEach((n,j)=>tone(n,1.65,.067,j*.165));
   for(let i=0;i<clave.length;i++)if(paso(inicioClave+.49+.47*i)){
     roce(.075,7100,.78,1130);
     tone(43,.13,.23,0,'triangle');tone([78,81,86][i],1.39,.14,.012);
     tone([90,93,98][i],.37,.043,.015)
   }
 }
 return {armario,revelar,sonido,clave,fin}
})();

function compra(){
 play.innerHTML=`<section class="scene fill compra">
   <div id="immersive"></div>
   <div class="lectura" role="status"></div>
   <div class="volver" hidden>${circle('discWalk','back','Volver al salón')}</div>
 </section>`;
 const volver=$('.compra .volver'),lectura=$('.compra .lectura');
 const animada=motion&&!g.carroVisto;
 const tiempo=t=>animada?t:Compra.fin;
 let antes=0;
 function frame(c,W,H,cam,mueble,elapsed){
   const t=tiempo(elapsed);
   if(animada&&antes<Compra.fin)Compra.sonido(antes,t);
   Compra.revelar(c,W,H,cam,mueble.centro,t);
   if(t>=Compra.fin&&volver.hidden){
     volver.hidden=false;
     lectura.textContent='Del carro de la compra del armario del estudio sale un regalo. La combinación es '+Compra.clave.split('').join(', ');
     g.carroVisto=true;save()
   }
   antes=t
 }
 registerExit();
 const stop=Casa.start('compra',{frame,tiempo});
 cleanup=()=>{stop();unregisterExit()}
}
