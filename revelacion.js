'use strict';
// Del atlas al libro de Dante. Comparte las mallas del viaje, con una
// cámara y bisagras independientes para no alterar los planos del vuelo.
const Revelacion=(()=>{
 const {PI,sin,cos,min,max,abs,pow,hypot}=Math;
 function crear(entorno,Obra,datos,puente,duomo){
   const {M,Model,group,ease,mix,sat}=entorno;
   const ciudad=Fiesta.ciudad(entorno,Obra,puente,duomo);
   const extra=3*8*.174;
   const duracion=9.4+extra,world=new M.Scene(),camera=new M.PerspectiveCamera(48,1,.1,520);
   world.background=new M.Color(0x0b162c);
   const raiz=group(world),hojas=group(raiz),piezas=[];
   const oro=0xf5bd5a,pergamino=0xffe6af,coral=0xad462d;
   let semilla=643;
   function rnd(){return (semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296}
   const cielo=new Model(2);
   for(let j=0;j<=16;j++){
     const a=j*PI/16;
     for(let i=0;i<=36;i++){
       const b=i*PI/18,y=cos(a);
       const m=Math.exp(-((y+.22)**2)*14),n=(1-y)*.5;
       const k=cielo.vert(278*sin(a)*cos(b),278*y,278*sin(a)*sin(b),[.012+.027*n+.21*m,.045+.027*n+.082*m,.12+.06*n+.101*m]);
       if(i&&j)cielo.face(k-38,k-37,k,k-1)
     }
   }
   cielo.mesh(world);
   const enc=new Obra(),rio=new Model(2);
   enc.wall(0,-2.36,0,76,1.14,56,0x762d2d,.36);
   enc.wall(0,-1.92,0,75.2,.19,55.4,oro);
   enc.cyl(0,-2.09,0,1.23,.1,oro);
   for(const s of [-1,1]){
     for(let i=0;i<5;i++)enc.wall(18.64*s,-1.68+.338*i,0,36.98-i*.2,.36,54-i*.13,i%2?0xd89b56:pergamino,.13);
     enc.wall(18.62*s,-.028,0,36.3,.19,53.42,pergamino,.08);
     for(const z of [-25.69,25.69])enc.wall(s*18.62,.08,z,34.41,.03,.12,0xb96832);
     for(const x of [1.46,35.8])enc.wall(s*x,.08,0,.12,.04,51.47,0xb96832);
     for(let i=0;i<58;i++){
       const x=18*s+rnd()*2,len=14+rnd()*15;
       enc.wall(x,.106,-24+i*.84,len,.032,.066,0xb99264)
     }
     enc.wall(27.1*s,.4,15,7.36,.71,20.36,0xb77741);
     for(let j=0;j<7;j++)enc.wall(23.4*s,.49,6.42+j*2.83,.41,.81,2.77,pergamino)
   }
   enc.wall(0,-.12,0,.94,.18,54,0x884022);
   enc.wall(3.21,-.54,28.96,2.62,.18,7.9,coral,0,-.09);
   enc.mesh(hojas);
   rio.wall(0,.14,15.2,46.6,.096,20.3,0x255e74);
   for(let i=0;i<422;i++){
     const x=rnd()*46-23,z=rnd()*20+5.25;
     const l=rnd()*.98+.1;
     const c=rnd()<.42&&abs(x%7)>1?0xf9b565:rnd()<.55?0x5998a2:0x214662;
     const k=rio.vert(x,.196,z,c);
     rio.vert(x+l,.196,z-.023,c);rio.vert(x+l*.23,.196,z+.096,c);rio.face(k,k+1,k+2)
   }
   rio.mesh(hojas);
   // Pliegues de los edificios. Los pies de las fachadas permanecen en la página.
   function pliegue(obj,x,y,z,giro,desde,alto,ancho=1){
     const eje=group(raiz,x,y,z);
     eje.rotation.y=giro;
     const base=group(eje);
     base.add(obj);base.scale.set(ancho,alto,ancho);
     piezas.push({base,desde,alto});
     return base
   }
   const templo=duomo.clone();templo.position.set(0,0,0);
   pliegue(templo,-4.75,.11,3.54,-.54,2.94,1.08,.94);
   const tiendas=puente.clone();tiendas.position.set(0,-.72,-15);
   pliegue(tiendas,0,.2,16.78,0,3.52,1.07,1.1);
   const paleta=[0xe49856,0xf6c776,0xefaf76,0xdc7851,0xf0cd91];
   for(let s of [-1,1]){
     for(let j=0;j<3;j++){
       const m=new Obra();
       for(let i=0;i<3;i++){
         const x=(i-1)*4.35,h=5+rnd()*5+2*j;
         m.wall(x,h/2,0,4.32,h,4.48,paleta[Math.floor(rnd()*paleta.length)]);
         m.tejado(x,h,0,4.7,4.78);
         for(let a=1.1;a<h-.48;a+=2.02)for(const d of [-1,1])
           m.ventana(x+d*.91,a,2.25,.68,.94,rnd()>.49?[1,.86,.49]:0x394454);
         if(i===2)m.cyl(x+1,h+.9,-.41,.31,2,pergamino,6)
       }
       pliegue(m.mesh(raiz),s*(26.17-j*.28),.13,1.27-j*9.5,-s*.14,2.65+j*.17,1)
     }
     const m=new Obra();
     for(let j=0;j<4;j++){
       const y=4.4+rnd()*2.2;
       m.cyl(0,y/2,-j*4,1.1,y,0x23504b,8,.06);
       m.cyl(0,.39,-j*4,.14,.8,0x673d32,6)
     }
     pliegue(m.mesh(raiz),s*32.5,.13,20,0,3.79,1)
   }
   function maqueta(t,w,h){
     const horizontal=w/h>1.28;
     const abrir=ease(2.28,4.56,t),avance=ease(4.4,9.4,t);
     const alto=horizontal?102:Math.max(108,(95-avance*8)*h/w);
     const dist=172;
     const ang=mix(1.34,.40,abrir)-avance*.105;
     const yaw=mix(-.29,.155,ease(2.4,9.7,t));
     camera.position.set(dist*cos(ang)*sin(yaw),dist*sin(ang)+13,dist*cos(ang)*cos(yaw));
     camera.lookAt(0,13,0);
     camera.fov=Math.atan(alto/(2*dist))*360/PI;
     camera.aspect=w/h;
     camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]=horizontal?-.4:0;
     camera.projectionMatrix.elements[9]=horizontal?0:-.01;
     camera.updateMatrixWorld();
     raiz.visible=t>=2.12;
     hojas.scale.y=.25+.75*ease(2.28,3.45,t);
     for(const {base,desde,alto}of piezas){
       const f=ease(desde,desde+1.06,t),rebote=.044*sin(PI*ease(desde+.77,desde+1.39,t));
       base.scale.y=alto*(.003+.997*f+rebote);base.visible=t>desde;
       base.rotation.x=-(1-f)*.94+rebote
     }
   }
   function halo(c,x,y,r,color='#ffcd62'){
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,color);g.addColorStop(1,color+'00');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
   }
   const almohadilla=new Path2D('M-28 18 C-27 10 -19 9 -15 2 C-9 -8 3 -10 12 0 C19 9 29 10 29 20 C29 31 16 32 7 28 C1 25 -2 26 -11 29 C-22 33 -30 28 -28 18Z');
   function huella(c){
     c.fill(almohadilla);
     for(const [x,y,a]of [[-29,-5,-.4],[-12,-22,-.18],[11,-23,.14],[29,-7,.42]]){
       c.beginPath();c.ellipse(x,y,8.15,12.2,a,0,PI*2);c.fill()
     }
   }
   const pata=new Path2D('M-55 850 Q-42 146 -23 43 Q-23 26 -34 15 C-48 5 -42 -20 -27 -21 C-24 -34 -13 -40 -3 -33 C4 -42 21 -34 22 -24 C38 -25 44 -10 40 4 C37 18 27 19 25 37 Q23 82 90 850Z');
   function sello(c,t,x,y,d){
     const baja=ease(.78,1.39,t),sube=ease(1.53,2.03,t),golpe=ease(1.34,1.43,t)-ease(1.43,1.59,t);
     c.save();c.translate(x,y);c.rotate(-.43);
     if(t>1.365){
       const a=ease(1.36,1.61,t);
       c.save();c.scale(d*a,d*a);
       c.shadowColor='#79351a';c.shadowBlur=6;c.fillStyle='#ffcd50';huella(c);
       c.scale(.89,.89);c.shadowBlur=10;c.shadowColor='#ffea86';c.fillStyle='#fff5a9';huella(c);
       c.restore()
     }
     if(t<2.04){
       c.translate(0,(1-baja+sube)*d*615);c.scale(d*(1+golpe*.09),d*(1-golpe*.06));
       c.shadowColor='#29162a89';c.shadowOffsetX=5;c.shadowBlur=19;
       const blanco=c.createLinearGradient(-40,0,38,0);
       blanco.addColorStop(0,'#dfa985');blanco.addColorStop(.4,'#fff8dd');blanco.addColorStop(.72,'#fff7e2');blanco.addColorStop(1,'#b68376');
       c.fillStyle=blanco;c.fill(pata);c.shadowBlur=0;c.shadowOffsetX=0;
       c.clip(pata);
       const pelo=c.createLinearGradient(-33,0,34,0);
       pelo.addColorStop(0,'#1a1323');pelo.addColorStop(.35,'#423342');pelo.addColorStop(.85,'#281e2a');pelo.addColorStop(1,'#130f1b');
       c.fillStyle=pelo;c.beginPath();
       c.moveTo(-49,31);c.bezierCurveTo(-15,36,-16,67,5,60);c.quadraticCurveTo(22,57,38,71);
       c.lineTo(104,860);c.lineTo(-96,860);c.fill();
       c.lineWidth=.84;
       for(let j=0;j<320;j++){
         const x=28*sin(j*91),y=51-x*.44+Math.sin(j*.13)*5+((j*83)%198);
         c.strokeStyle=j%3?'#1a0e1933':'#d9b19524';c.beginPath();
         c.moveTo(x,y);c.lineTo(x*1.09,y+14);c.stroke()
       }
       c.lineWidth=1.45;c.strokeStyle='#bd896d';
       for(const [a,b] of [[-27,-21],[-3,-33],[22,-24]]){
         c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a*.77,b*.76,a*.77,b*.39);c.stroke()
       }
       for(let i=0;i<32;i++){
         c.strokeStyle='rgba(255,244,221,.38)';c.lineWidth=.67;c.beginPath();
         c.moveTo(20*sin(i*8.3),20+cos(i*4.3)*18);c.lineTo(19*sin(i*8.3),29+cos(i*4.3)*18);c.stroke()
       }
     }
     c.restore()
   }
   function mapa(c,t,w,h){
     const [a,b,s,r]=datos.cuadro,x=a*w,y=b*h,unidad=min(w,h);
     c.save();c.globalAlpha=1-ease(2.23,3.15,t);
     c.fillStyle='#09162a';c.fillRect(0,0,w,h);
     const zoom=1+ease(1.31,3.25,t)*1.1;
     c.save();c.translate(x,y);c.scale(zoom,zoom);
     c.drawImage(datos.mapa,-s*w*.5,-r*h*.5,s*w,r*h);
     c.restore();
     if(t<1.46){
       c.save();c.translate(x,y);c.strokeStyle='#fff1a7';c.lineWidth=2;
       c.shadowColor='#512511';c.shadowBlur=4;c.beginPath();c.arc(0,0,14-ease(0,.22,t)*5,0,2*PI);
       for(let i=0;i<4;i++){c.moveTo(8,0);c.lineTo(23,0);c.rotate(PI/2)}
       c.stroke();c.restore()
     }
     if(t>=1.35){
       const abrir=ease(1.36,2.9,t);
       c.save();c.translate(x,y);c.scale(zoom,zoom);
       c.beginPath();c.arc(0,0,unidad*.86*abrir,0,2*PI);c.clip();
       c.globalCompositeOperation='lighter';
       c.shadowColor='#ffb325';c.shadowBlur=8;c.strokeStyle='#ffe483';c.lineWidth=1.36;
       c.lineJoin=c.lineCap='round';
       for(const [j,calle]of datos.calles.entries()){
         c.beginPath();c.lineWidth=j===datos.calles.length-1?3.5:1.55;
         for(const [a,b]of calle)c.lineTo(a*w*s,b*h*r);
         c.stroke()
       }
       for(let j=0;j<90;j++){
         const a=j*2.39,b=unidad*(.055+.56*(j*.714%1));
         c.fillStyle='#ffdc78';c.fillRect(cos(a)*b,sin(a)*b,1.8,1.8)
       }
       c.restore()
     }
     sello(c,t,x,y,unidad/355);
     if(t>2.05){
       c.save();c.globalCompositeOperation='lighter';halo(c,x,y,unidad*1.52*ease(2.05,2.8,t),'#ffe595');c.restore()
     }
     c.restore()
   }
   const estrellas=Array.from({length:138},()=>[rnd(),rnd(),rnd()*1.53+.47,6*rnd()]);
   const fuegos=Array.from({length:74},(_,i)=>[i*2.4,.61+rnd()*.56,rnd(),rnd()*.46]);
   function noche(c,t,w,h){
     const u=min(w,h);c.save();c.globalCompositeOperation='lighter';
     for(const [a,b,r,k] of estrellas){
       const y=(b+.1-(t-3)*k*.003)%1*h;
       if(abs(a-.5)<.44&&y>h*.33&&y<h*.7)continue;
       c.globalAlpha=.44+.32*sin(k+t*2);c.fillStyle='#ffdf83';c.beginPath();c.arc(a*w,y,r,0,PI*2);c.fill()
     }
     const lado=w/h>1.28;
     for(const [i,[inicio,x,y,tam]] of [[4.05,.14,.29,.202],[4.46,.86,.237,.221],[5.3,.55,.104,.167],[6.58,.087,.45,.17],[7.2,.89,.41,.162],[7.77,.27,.15,.13]].entries()){
       const lapso=t-inicio;if(lapso<-.61||lapso>1.85)continue;
       const X=(lado?[.48,.93,.6,.085,.93,.37][i]:x)*w,Y=y*h;
       const avance=ease(-.61,.008,lapso);
       if(lapso<0){
         const a=X+12*sin(avance*PI),b=Y+u*.44*(1-avance);
         c.globalAlpha=avance;
         halo(c,a,b,10);c.fillStyle='#fff9ba';c.fillRect(a-1,b-2,2,6);continue
       }
       c.globalAlpha=.55*pow(1-sat(lapso/.75),2);halo(c,X,Y,tam*u*.88,'#ffb649');
       const radio=tam*u*(1-Math.exp(-3.29*lapso));
       for(const [a,d,n,k]of fuegos){
         const f=lapso/(1.36+k);if(f>=1)continue;
         c.globalAlpha=(1-f)*(.83+.16*cos(n*4+t*19));
         const dx=sin(a)*d*(.66+n*.48),dy=cos(a)*d*(.66+n*.48);
         const x=X+dx*radio,y=Y+dy*radio+u*.063*lapso**2;
         c.strokeStyle=n>.37?'#ffbf57':'#fff8c5';c.lineWidth=1+n;
         c.beginPath();c.moveTo(x,y);c.lineTo(x-dx*14*(1-f),y-dy*14*(1-f)-lapso*2);c.stroke();
         if(n>.7){c.fillStyle='#fff3c8';c.fillRect(x-1,y-1,2.4,2.4)}
       }
     }
     c.restore()
   }
   function letras(c,t,w,h){
     const lado=w/h>1.28,u=min(w,h),X=lado?w*.23:w/2,ancho=lado?.44*w:w;
     const Y=lado?h*.38:h*.231,D=lado?h*.598:h*.792;
     const grande=min(ancho*.178,h*.143),n=min(ancho*.092,h*.091);
     const oro='#ffda82',papel='#fff0c8';
     c.save();c.textAlign='center';c.textBaseline='middle';c.shadowColor='#210d20';c.shadowBlur=6;
     const texto=(cadena,x,y,px,fuente,color)=>{
       c.font=px+'px '+fuente+',Georgia,serif';c.fillStyle=color;c.fillText(cadena,x,y)
     };
     const titulo=ease(4.09,4.87,t);
     if(titulo){
       c.globalAlpha=titulo;
       texto('N O S   V A M O S   A',X,Y-grande*.79,min(17,ancho*.037), 'Nun',oro);
       c.shadowColor='#a05024';c.shadowBlur=20;
       texto('Florencia',X,Y+(1-titulo)*16,grande,'Ital',papel);
       c.shadowColor='#210d20';c.shadowBlur=6;
       for(const s of [-1,1]){
         c.strokeStyle=oro;c.lineWidth=.85;c.beginPath();c.moveTo(X+s*12,Y+grande*.7);
         c.lineTo(X+s*grande*1.56,Y+grande*.7);c.stroke()
       }
       c.fillStyle=oro;c.save();c.translate(X,Y+grande*.70);c.rotate(PI/4);c.fillRect(-3,-3,6,6);c.restore()
     }
     // Los dos números se leen en la longitud y viajan hasta la línea de fechas.
     const recoger=ease(.03,1.3,t),separar=ease(5.36,6.51,t),fecha=ease(6,6.8,t);
     const origen=lado?w*.77:X;
     const fila=lado?h*.78:D;
     c.globalAlpha=1;
     const tam=mix(datos.tam,n,recoger);
     if(t<.42){
       c.globalAlpha=1-ease(0,.42,t);
       for(const [i,nombre]of datos.latitud.entries()){
         const [x,y]=datos.cifras[i];
         texto(nombre,x*w,y*h,datos.tam,'Fra',papel)
       }
     }
     for(const [i,digitos] of datos.numeros.entries()){
       const [x,y]=datos.cifras[i+3];
       const inicio=origen+(i-.5)*n*2.11-n*.34;
       const final=X+(i?1.89:-.7)*n;
       const a=mix(mix(x*w,inicio,recoger),final,separar),b=mix(mix(y*h,fila,recoger),D,separar);
       c.globalAlpha=1;texto(digitos,a,b,tam,'Fra',oro);
       c.globalAlpha=1-separar;
       texto(i?'′':'°',a+tam*.75,b-tam*.14,tam*.82,'Fra',papel)
     }
     c.globalAlpha=recoger*(1-separar);
     texto('E',origen+n*2.03,fila,n*.65,'Fra',papel);
     if(fecha){
       c.globalAlpha=fecha;
       texto('Del',X-n*2.1,D,n*.62,'Ital',papel);
       texto('al',X+n*.57,D,n*.62,'Ital',papel);
       texto('de febrero de 2027',X,D+n*1.08+6*(1-fecha),n*.59,'Fra',papel)
     }
     c.restore()
   }
   function luz(t,w,h,c){
     const u=min(w,h);c.save();
     if(t<0){
       const f=ease(-1.04,-.09,t);
       c.globalCompositeOperation='lighter';
       for(let j=40;j>=0;j--){
         const k=f-j*.006;
         if(k<0)continue;
         const x=w*(.1+.4*k)+u*.21*sin(k*PI*2),y=h*(.93-.43*k);
         c.globalAlpha=(1-j/41)**2*f;halo(c,x,y,u*.042,'#ffcd72')
       }
     }
     const f=t<0?ease(-.46,0,t):1-ease(0,.56,t);
     c.globalCompositeOperation='source-over';c.globalAlpha=f;c.fillStyle='#fff0bd';c.fillRect(0,0,w,h);c.restore()
   }
   const compases=[[50,57,62,66,69,74],
     [47,54,59,62,66,74],[43,50,59,62,67,76],[45,52,61,64,69,73],
     [43,55,59,62,67,71],[47,54,62,66,71,78],[45,52,61,64,69,76],[50,57,62,66,69,81]];
   let previo=-1,pulso=-1;
   function musica(t){
     if(previo<0){tone(65,.18,.18,0,'triangle');tone(101,.22,.11,.015)}
     if(previo<1.38&&t>=1.38){tone(45,.24,.21,0,'triangle');chime(3)}
     previo=t;
     const i=Math.floor((t-2.36)/.174);
     if(i<0||i===pulso||i>=compases.length*8)return;
     pulso=i;
     const acorde=compases[Math.floor(i/8)],paso=i%8;
     if(!paso){
       tone(acorde[0],2.08,.14,0,'triangle');tone(acorde[1],1.7,.095);
       tone(acorde[3],1.49,.077);tone(acorde[5],1.76,.09)
     }
     tone(acorde[[2,3,4,5,4,3,5,4][paso]],1.18,.096);
     if(paso===3)tone(acorde[5]+12,1.52,.045)
   }
   function frame(t,w,h,c){
     c.clearRect(0,0,w,h);musica(t);
     // Los números permanecen en la misma posición entre el atlas y el libro.
     const tiempo=t<2.1?t:max(2.1,t-extra),aerea=t<2.7+extra;
     let vista;
     if(aerea&&t>2.23)vista=ciudad.frame(t-1.96,w,h,c);
     else{maqueta(tiempo,w,h);vista={world,camera}}
     if(t<3.15)mapa(c,t,w,h);else datos.mapa=null;
     if(!aerea)noche(c,tiempo,w,h);
     if(tiempo>2.27&&tiempo<3.32){
       c.save();c.fillStyle='#ffedbe';
       c.globalAlpha=ease(2.27,2.7,tiempo)-ease(2.7,3.32,tiempo);
       c.fillRect(0,0,w,h);c.restore()
     }
     letras(c,tiempo,w,h);
     if(t>duracion-1.04)luz(t-duracion,w,h,c);
     return vista
   }
   function dispose(){
     // El viaje es propietario de las geometrías compartidas.
     const compartidas=new Set([puente.geometry]);
     duomo.traverse(o=>{if(o.geometry)compartidas.add(o.geometry)});
     for(const escena of [world,ciudad.world])escena.traverse(o=>{
       if(o.geometry&&!compartidas.has(o.geometry)){o.geometry.dispose();compartidas.add(o.geometry)}
     })
   }
   return {duracion,frame,luz,dispose}
 }
 return {crear}
})();
