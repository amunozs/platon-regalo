'use strict';
// Balda del estudio. Los monoplazas de la fila miran hacia -X y las
// vitrinas hacia +Z. El Renault comparte el modelo y los ejes de la carrera.
function crearMaquetas({M,Model,group,vec,papel,letra,trazo},pared,der){
 const {PI,sin,cos,min,max,abs,hypot}=Math,TAU=PI*2;
 const animar=motion&&!window.frameElement?.platon&&new URLSearchParams(location.search).get('coches')!=='quietos';
 const ensayo=scenePreview&&rehearsal==='coches';
 const negro=0x171926,metal=0xa9b8cb,blanco=0xfff6df,oro=0xffbe4c;
 const base=2.119,ancho=1.364,centro=1.506;
 const fijo=new Model(0),marcos=new Model(2);
 const raiz=group(pared);
 raiz.name='Colección de monoplazas';
 // Madera natural, chapa plegada y escuadras triangulares.
 der.wall(5.383,base-.023,centro,.426,.046,ancho,0xd39861,.004);
 fijo.wall(5.382,base-.05,centro,.443,.008,ancho+.025,negro);
 fijo.wall(5.585,2.238,centro,.009,.05,ancho-.053,negro);
 for(const lado of [-1,1]){
   const z=centro+lado*(ancho/2-.009);
   fijo.rod([5.17,base-.045,z],[5.58,2.256,z],.007,.007,negro,6);
   fijo.rod([5.587,2.238,z-lado*.106],[5.572,2.238,z-lado*.106],.006,.006,metal,8);
 }
 for(let i=0;i<9;i++){
   const z=.847+(i*.393)%1.21;
   fijo.wall(5.169,2.078+i*.004,z+.046,.001,.001,.086+.071*(i%3),i%2?0xa87852:0xedb97a)
 }
 // El libro azul conserva la portada legible al acercarse con el miau.
 const libro=1.302;
 fijo.wall(5.54,2.351,libro,.068,.464,.351,0x101f30,.004);
 fijo.wall(5.54,2.581,libro,.059,.004,.341,0xdbcdb1);
 papel(raiz,5.504,2.351,libro,.35,.463,-PI/2,c=>{
   const g=c.createLinearGradient(0,0,75,92);
   g.addColorStop(0,'#1c3744');g.addColorStop(1,'#0c1826');
   c.fillStyle=g;c.fillRect(0,0,100,100);
   const cobre='#ec9265',crema='#ead8bb';
   for(const [i,t] of ['HOW TO','BUILD A','CAR'].entries())letra(c,t,50,27+11*i,11.8,cobre,'sans-serif');
   letra(c,'Adrian Newey',50,60,7.3,crema,'sans-serif');
   c.save();c.scale(1,.756);
   for(const x of [30,70])for(const r of [6.8,5.1,2.8]){
     c.strokeStyle=crema;c.lineWidth=.46;c.beginPath();c.arc(x,94,r,0,TAU);c.stroke()
   }
   for(const linea of [
     [[19,95],[15,86],[23,86],[24,90],[36,88],[48,81],[53,81],[55,88],[64,89],[82,94],[85,97],[76,97]],
     [[35,96],[63,96],[59,90],[41,90],[37,94],[59,94]],[[15,84],[24,84],[24,87],[15,87],[15,84]],
     [[37,100],[64,100]],[[39,88],[50,84],[53,88]],[[55,85],[61,85],[62,90]]
   ])trazo(c,crema,.54,...linea);
   c.restore();
   letra(c,'FORMULA 1',50,87,2.5,cobre,'sans-serif')
 },380);
 // Dos urnas transparentes, con el canto del metacrilato dibujado en 3D.
 // El Renault queda al aire libre, encima de la segunda.
 for(const [i,y] of [2.12,2.257,2.395].entries()){
   fijo.wall(5.481,y-.006,1.75,.232,.014,.535,negro,.002);
   fijo.wall(5.363,y-.008,1.75,.005,.005,.52,0x3e4253);
   if(i===2)continue;
   for(const z of [1.49,2.01]){
     fijo.wall(5.582,y+.069,z,.004,.134,.004,0x616678);
     marcos.wall(5.372,y+.069,z,.003,.134,.003,0xa8adb7);
     marcos.wall(5.375,y+.12,z,.007,.018,.002,0xf9eedc);
     marcos.wall(5.483,y+.128,z,.215,.002,.003,0xb6b8bf)
   }
   fijo.wall(5.583,y+.068,1.75,.005,.125,.51,0x646270)
 }
 for(const [y,t] of [[2.382,'RENAULT  R25   •   FERNANDO ALONSO   •   2005'],[2.244,'FERRARI  312 T   •   NIKI LAUDA   •   1975']]){
   fijo.wall(5.36,y,1.75,.006,.02,.53,negro);
   papel(raiz,5.356,y,1.75,.32,.014,-PI/2,c=>{
     c.fillStyle='#171926';c.fillRect(0,0,100,100);
     c.scale(1,22.85);letra(c,t,50,3.5,3.04,'#ffe9c2','sans-serif')
   },550)
 }
 fijo.mesh(raiz);marcos.mesh(raiz);
 const maqueta=Circuito.coche(Model).mesh(raiz,5.489,2.4,1.75);
 maqueta.name='Renault R25';maqueta.scale.setScalar(.102);
 const origen=maqueta.position.clone();

 // Chasis de las maquetas pequeñas. Las ruedas se apoyan en la balda y
 // comparten eje por parejas. El coche de 1975 lleva la toma alta y el 12.
 function coche(x,y,z,escala,yaw,color,franja,casco,clasico=false){
   const pie=group(raiz,x,y,z),cuerpo=group(pie),ejes=[];
   pie.rotation.y=yaw;pie.scale.setScalar(escala);
   const m=new Model(0),carbon=0x191f2c;
   m.wall(0,.098,-.1,1.32,.08,2.68,carbon);
   m.wall(0,.296,-.312,1.11,.348,1.86,color,.076);
   m.wall(0,.48,-.64,.491,.24,1.62,color,.065);
   m.wall(0,.25,1.27,.271,.185,1.76,color,.015,0,.096);
   m.wall(0,.35,1.27,.076,.018,1.69,franja,0,0,.096);
   m.wall(0,.136,1.96,1.703,.091,.389,clasico?metal:carbon,0,0,.13);
   m.wall(0,.205,1.847,1.606,.037,.19,color,0,0,.17);
   m.wall(0,.805,-1.92,1.41,.117,.415,clasico?metal:color,0,0,-.17);
   m.wall(0,.893,-2.047,1.375,.054,.143,franja,0,0,-.19);
   m.wall(0,.482,-1.9,.095,.601,.121,carbon);
   m.wall(0,.338,-2.029,.13,.097,.022,0xff483a);
   m.wall(0,.58,-.54,.27,clasico?.795:.51,clasico?.36:.52,clasico?blanco:color,.034);
   m.wall(0,clasico?.947:.806,-.54,.276,.042,.32,franja);
   m.ball(0,.578,.02,.256,.077,.29,carbon,10,5);
   m.ball(0,.643,.08,.157,.18,.165,(a,b,c)=>c>.38&&abs(b)<.26?negro:casco,10,6);
   for(const s of [-1,1]){
     m.wall(.548*s,.33,-.28,.062,.107,1.6,franja);
     m.wall(.455*s,.46,-.24,.148,.037,1.46,franja);
     m.wall(.69*s,.718,-1.924,.04,.37,.45,color);
     m.wall(.825*s,.191,1.95,.055,.207,.406,franja);
     m.wall(.324*s,.59,.409,.132,.064,.076,franja);
     if(!clasico){
       m.rod([s*.22,.54,-.22],[s*.23,.754,.21],.03,.026,negro,5);
       m.rod([s*.23,.754,.21],[0,.724,.405],.026,.018,negro,5)
     }
     for(const a of [-1.34,1.24])for(const d of [-1,1])
       m.rod([s*.124,.235,a+d*.308],[s*.724,.334,a],.029,.025,carbon,5)
   }
   m.mesh(cuerpo);
   for(const a of [-1.34,1.24]){
     const r=a<0?.36:.321,b=new Model(0),n=escala>.07?20:11;
     for(const s of [-1,1]){
       const rod=(u,v,k,c)=>b.rod([s*u,0,0],[s*v,0,0],r*k,r*k,c,n);
       rod(.56,.94,1,0x12141e);rod(.94,.949,.887,clasico?0xc7b99b:0x525264);
       rod(.949,.955,.826,0x12141d);rod(.955,.96,.59,metal);rod(.96,.97,.495,negro);
       rod(.97,.982,.186,clasico?oro:franja);
       for(let i=0;i<5;i++){
         const ang=i*TAU/5;
         b.rod([.973*s,0,0],[.973*s,.156*cos(ang),.156*sin(ang)],.017,.012,metal,4)
       }
     }
     ejes.push(b.mesh(pie,0,r,a))
   }
   return {pie,cuerpo,ejes,inicio:pie.position.clone(),yaw,escala}
 }
 const antiguos=[
   coche(5.485,2.127,1.738,.094,0,0xc41c31,0xffb03d,0xc42326),
   coche(5.485,2.26,1.728,.088,0,0xf13529,0xffc246,0xdf2525,true)
 ];
 papel(antiguos[1].cuerpo,-.14,.783,-.535,.32,.27,-PI/2,c=>{
    c.fillStyle='#fff9e9';c.fillRect(0,0,100,100);letra(c,'12',50,81,76,'#201823','sans-serif')
 },70);
 const colores=[[0x273342,0xeccd73],[0xff850c,0x172638],[0xe9e5d6,0x1b2b40],
   [0x07674c,0xd8ea6a],[0xde2625,0xffe6ac],[0x252a35,0x39ccd1]];
 const fila=colores.map(([c,f],i)=>coche(5.293,base,.937+.109*i,.047,-PI/2,c,f,i%2?blanco:oro));
 const perfil=[coche(5.269,base,1.685,.057,0,0xc53532,blanco,0xffbd3d),
   coche(5.269,base,1.969,.057,0,0x246cc1,0xff88c1,0xffd654)];
 // El área del rótulo reproduce la combinación de colores de la miniatura.
 papel(perfil[1].cuerpo,-.587,.319,-.23,1.24,.287,-PI/2,c=>{
   c.fillStyle='#fbadca';c.fillRect(0,0,100,100);letra(c,'BWT',50,81,84,'#193d72','sans-serif')
 },160);
 const modelos=[...fila,...perfil,...antiguos];
 const suavizar=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 // Pequeño puente de salida que sólo se materializa durante el miau.
 const puente=group(raiz,5.24,2.657,1.51),leds=[];
 const panel=new Model(0);
 panel.wall(0,0,0,.047,.131,.538,negro,.023);
 panel.wall(.007,0,0,.033,.141,.546,0xa17743,.022);
 for(let i=0;i<5;i++){
   const z=.101*(i-2),luz=new Model(2);
   for(const y of [-.03,.03]){
     panel.rod([-.02,y,z],[-.031,y,z],.029,.028,0x4c2631,14);
     luz.rod([-.031,y,z],[-.034,y,z],.026,.026,0xff293a,18);
     luz.ball(-.035,y+.006,z-.003,.002,.013,.014,0xff9273,9,5)
   }
   leds.push(luz.mesh(puente))
 }
 panel.mesh(puente);puente.visible=false;
 const papaya=fila[1],p=papaya.inicio;
 // Curva cerrada en el aire por encima de los monitores. La posición se
 // recorre por longitud de arco para que la velocidad no dependa de los nodos.
 const curva=new M.CatmullRomCurve3([p,vec(5.036,2.117,p.z),vec(4.745,1.956,1.18),
   vec(4.55,1.86,1.48),vec(4.486,1.947,1.756),vec(4.526,2.212,1.907),
   vec(4.624,2.486,1.84),vec(4.758,2.593,1.555),vec(4.9,2.497,1.128),
   vec(5.029,2.277,p.z),vec(5.135,2.132,p.z),p]);
 const rumbo=vec(),arriba=vec(0,1,0),eje=vec(),punto=vec();
 const longitud=curva.getLength(),rastro=new Model(2),pasos=32;
 for(let j=0;j<=pasos;j++){
   const t=j/pasos;
   for(const s of [-1,1]){
     const k=rastro.p.length/3;
     for(const c of [0x249dcc,0xcfffff,0xffc15e])rastro.vert(0,0,0,c);
     if(j){rastro.face(k-6,k-5,k+1,k);rastro.face(k-5,k-4,k+2,k+1)}
   }
 }
 const estela=rastro.mesh(raiz),pos=estela.geometry.attributes.position;
 estela.visible=false;
 estela.geometry.boundingSphere=new M.Sphere(vec(4.82,2.25,1.62),1.2);
 function huellas(u,desde){
   estela.visible=u>desde+.033&&u<.991;
   if(!estela.visible)return;
   for(let j=0;j<=pasos;j++){
     const v=j/pasos,w=u-v*min(.24,u-desde-.032,(1-u)*1.78);
     curva.getPointAt(w,punto);curva.getTangentAt(w,rumbo);
     eje.crossVectors(arriba,rumbo).normalize().applyAxisAngle(rumbo,.38*sin(PI*w));
     const ancho=.018*(1-v)*suavizar(.997,.85,u);
     let k=j*6;
     for(const s of [-1,1])for(const a of [-1,0,1]){
       const r=s*(.036+ancho*a);
       pos.setXYZ(k++,punto.x+r*eje.x,punto.y+r*eje.y,punto.z+r*eje.z)
     }
   }
   pos.needsUpdate=true
 }
 function rodar(m,d){
   m.ejes[0].rotation.x=d/(m.escala*.36);
   m.ejes[1].rotation.x=d/(m.escala*.321)
 }
 // Cuando Platón se duerme, los coches se quedan asomados. Empezar
 // desde la posición que tenga el naranja, sin hacerlo retroceder.
 let salida=0,alturaSalida=0,giroSalida=0,inclinacion=0;
 function vuelta(t){
   const u=salida+(1-salida)*suavizar(0,3.67,t),b=papaya.pie;
   curva.getPointAt(u,b.position);
   curva.getTangentAt(u,rumbo);
   b.lookAt(punto.copy(b.position).add(rumbo));
   const peso=1-suavizar(0,.72,t);
   b.position.y+=alturaSalida*peso;
   b.rotateY(giroSalida*peso);
   papaya.cuerpo.rotation.x=inclinacion*peso;
   b.rotateZ(.38*sin(PI*u));
   // Media vuelta al frenar para entrar marcha atrás en el mismo hueco.
   b.rotateY(PI*suavizar(.79,.948,u));rodar(papaya,longitud*u);
   huellas(u,salida)
 }
 // El tono del motor sube y cae al soltar gas. No queda ningún bucle
 // de audio abierto detrás del volante o al dejar la habitación.
 let motor;
 function cortar(){
   if(motor){motor.stop(audio.currentTime);motor=null}
 }
 function acelerar(duracion,nivel){
   if(!audio||!sound||document.hidden||dialog.open)return;
   cortar();
   const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain(),filtro=audio.createBiquadFilter();
   osc.type='sawtooth';filtro.type='lowpass';filtro.frequency.value=780;
   osc.frequency.setValueAtTime(91,t);
   for(const [k,hz] of [[.28,282],[.37,198],[.57,352],[.81,159],[1,74]])
     osc.frequency.exponentialRampToValueAtTime(hz,t+duracion*k);
   gain.gain.setValueAtTime(0,t);
   gain.gain.linearRampToValueAtTime(nivel,t+duracion*.12);
   gain.gain.exponentialRampToValueAtTime(.0001,t+duracion);
   osc.connect(filtro).connect(gain).connect(master);
   osc.start(t);osc.stop(t+duracion+.02);motor=osc;
   osc.onended=()=>{if(motor===osc)motor=null;osc.disconnect();filtro.disconnect();gain.disconnect()}
 }
 let tiempo=0,susto=-Infinity,inicio=-Infinity,espera=ensayo?6:15+Math.random()*14;
 let fuera=false,giro=0,cambio=0,ultimaLuz=0,revoluciones=false;
 const salidas=fila.map(()=>0),foco=vec();
 function aparcar(){
   maqueta.position.copy(origen);maqueta.rotation.set(0,0,0);
   for(const m of modelos){
     m.pie.position.copy(m.inicio);m.pie.rotation.set(0,m.yaw,0,'YXZ');
     m.cuerpo.rotation.x=0;rodar(m,0)
   }
   estela.visible=false
 }
 function reposo(){
   cortar();aparcar();puente.visible=false;salidas.fill(0);
   susto=inicio=-Infinity;ultimaLuz=0;fuera=revoluciones=false;giro=0
 }
 const cerca=s=>s.x>2.32&&Noche.distanciaCoches(s.x,s.z)<2.06;
 function salto(s){
   if(!animar||!cerca(s)||tiempo-susto<.65)return;
   susto=tiempo;acelerar(.44,.044)
 }
 function explorar(dt,s,angulo,cam,normal){
   if(!animar)return;
   tiempo+=dt;
   const alLado=cerca(s);
   if(!alLado&&!fuera&&tiempo-inicio>4&&tiempo-susto>1.4&&!salidas.some(Boolean))return;
   aparcar();
   const dx=5.32-s.x,dz=1.54-s.z;
   const mira=(sin(angulo)*dx+cos(angulo)*dz)/max(.01,hypot(dx,dz));
   const salir=alLado&&mira<(fuera?.78:.54);
   if(salir!==fuera){fuera=salir;cambio=tiempo}
   giro+=(max(-1,min(1,(s.z-1.29)/max(.45,dx)))-giro)*(1-Math.exp(-dt*7));
   const t=tiempo-susto;
   for(const [i,m] of fila.entries()){
     const tarde=m===papaya&&alLado;
     const demora=fuera?.052*i:tarde?.68:.016*i;
     if(tiempo-cambio>=demora)salidas[i]=max(0,min(1,salidas[i]+dt*(fuera?1.98:tarde?-1.98:-4.7)));
     const k=suavizar(0,1,salidas[i]),d=k*(.159+.014*cos(i*4)+.007*sin(tiempo*3+i));
     m.pie.position.x-=d;
     m.pie.position.y+=k*(.069+.011*sin(4*tiempo-i))+.025*sin(PI*k);
     m.pie.rotation.y+=k*(.34*giro+.038*(2.5-i));
     m.cuerpo.rotation.x=k*.17;
     rodar(m,d)
   }
   for(const [i,m] of modelos.entries()){
     const u=(t-.026*i)/(.3+.021*(i%3));
     if(u<=0||u>=1.55)continue;
     const a=u<1?u:(u-1)/.55,altura=i<6?.097:i<8?.052:.018;
     m.pie.position.y+=4*a*(1-a)*altura*(u<1?1:.21);
     m.cuerpo.rotation.x+=.12*sin(TAU*a)*(i<8?1:.16)
   }
   if(t<1.17){
     const u=suavizar(.05,.29,t)*(1-suavizar(.37,1.17,t));
     maqueta.position.z+=u*.026;
     maqueta.position.y+=u*.011;
     maqueta.rotation.x=-.063*u
   }
   if(alLado&&normal){
     espera-=dt;
     if(espera<=0&&t>1.18){
       foco.set(5.24,2.3,1.5).project(cam);
       if(foco.z>0&&foco.z<1&&abs(foco.x)<.72&&abs(foco.y)<.79){
         salida=(p.x-papaya.pie.position.x)/longitud;
         alturaSalida=papaya.pie.position.y-p.y;
         giroSalida=papaya.pie.rotation.y-papaya.yaw;
         inclinacion=papaya.cuerpo.rotation.x;
         inicio=tiempo;espera=64+Math.random()*42;
         acelerar(2.92,.066)
       }
     }
   }
   const v=tiempo-inicio;
   if(v<3.67){salidas[1]=0;vuelta(v)}
 }
 function llamada(t){
   if(!animar)return;
   aparcar();
   const luces=t<1.71?max(0,min(5,1+Math.floor((t-.36)/.219))):0;
   puente.visible=t>.12&&t<1.99;
   puente.scale.setScalar(suavizar(.12,.34,t)*(1-suavizar(1.76,1.99,t)));
   leds.forEach((l,i)=>l.visible=i<luces);
   if(luces>ultimaLuz)tone(56,.17,.072);
   ultimaLuz=luces;
   if(!revoluciones&&t>=1.68){revoluciones=true;acelerar(1.4,.079)}
   const avance=suavizar(1.7,1.94,t)*(1-suavizar(2.26,2.8,t));
   for(const [i,m] of modelos.entries()){
     const d=avance*(i<6?.086:i<8?.03:.014);
     m.pie.position.x-=i<6?d:0;m.pie.position.z+=i<6?0:d;
     m.cuerpo.rotation.x=-.043*avance;
     rodar(m,d)
   }
   maqueta.position.z+=.028*avance
 }
 return {maqueta,explorar,salto,reposo,llamada,animar}
}
