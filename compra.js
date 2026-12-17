'use strict';
// El armario es el del estudio. Los ejes locales de su primer módulo son
// derecha, arriba y hacia la habitación. La tapa y las ruedas tienen su propio eje.
const Compra=(()=>{
 const {sin,cos,PI,min,max,atan}=Math;
 const clave='851',fin=10.6;
 const mezcla=(a,b,t)=>a+(b-a)*t;
 function suave(a,b,t){
   const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)
 }
 function carro(Model,group,hueco,gpu){
   const base=group(hueco),chasis=group(base,0,.112,-.115);
   const bolsa=group(chasis,0,-.112,.115),tapa=group(bolsa,0,.762,-.133);
   const m=new Model(0),f=new Model(0),l=new Model(0),ruedas=[];
   const negro=0x202235,acero=0xc6ced8,goma=0x111422,oro=0xf5bd69,
     grana=0xb62842,vivo=0xe4514b,cuero=0x571e30;
   // Bastidor tubular y asa de espuma con codos redondeados.
   for(const s of [-1,1]){
     const x=s*.127;
     m.rod([x,.111,-.115],[x,1.015,-.17],.012,.011,acero);
     m.rod([x,.787,-.154],[x,1.015,-.17],.015,.015,negro);
     for(const y of [.8,.933])m.cyl(x,y,-.158-(y-.8)*.061,.016,.009,oro);
     m.rod([x,.116,-.113],[x,.13,.125],.013,.013,acero);
     m.rod([x,.132,.125],[x,.018,.133],.012,.012,negro);
     m.wall(x,.015,.133,.046,.026,.046,goma,.012);
     m.rod([x,.34,-.13],[x,.126,.112],.009,.009,negro);
     let a=[x,1.015,-.17];
     for(let j=1;j<=7;j++){
       const t=j*PI/14,b=[s*(.074+.053*cos(t)),1.015+.053*sin(t),-.17];
       m.rod(a,b,.015,.015,negro);a=b
     }
     // Ruedas con llanta, radios y tapacubos, vinculadas al avance del carro.
     const r=new Model(0),x0=s*.201;
     const eje=(ancho,radio,c,dx=0)=>r.rod([dx-ancho/2,0,0],[dx+ancho/2,0,0],radio,radio,c,32);
     eje(.046,.111,goma);eje(.048,.092,0x35384a);eje(.05,.083,acero);
     eje(.052,.073,negro);
     for(let j=0;j<7;j++){
       const a=j*PI*2/7;
       r.rod([s*.027,0,0],[s*.026,.077*cos(a),.077*sin(a)],.011,.006,0xaab7c6,6)
     }
     eje(.068,.028,oro);
     ruedas.push(r.mesh(base,x0,.112,-.115))
   }
   m.rod([-.077,1.068,-.17],[.077,1.068,-.17],.021,.021,goma,18);
   m.rod([-.197,.112,-.115],[.197,.112,-.115],.014,.014,acero);
   m.wall(0,.153,0,.364,.038,.29,negro,.015);
   m.mesh(bolsa);
   // Tejido granate con trama de cuadros, bolsillo con cremallera y parche de huella.
   f.wall(0,.425,0,.343,.524,.27,grana,.029);
   for(const s of [-1,1]){
     f.wall(s*.162,.457,0,.023,.588,.243,cuero,.011);
     f.wall(s*.153,.455,.128,.015,.583,.016,vivo,.007);
     f.wall(0,.714,s*.124,.333,.09,.019,grana,.009);
     f.wall(s*.164,.756,0,.021,.017,.264,negro,.007);
     f.wall(0,.756,s*.128,.335,.017,.016,negro,.007);
     f.wall(s*.175,.38,0,.019,.307,.185,grana,.009);
     f.wall(s*.178,.527,0,.022,.025,.191,negro,.006)
   }
   for(let j=-2;j<=2;j++){
     const x=.061*j;
     f.wall(x,.452,.136,.016,.575,.003,0x822537);
     f.wall(x+.017,.452,.137,.002,.574,.003,0xe68c66)
   }
   for(let j=0;j<9;j++){
     const y=.191+j*.063;
     f.wall(0,y,.138,.3,.012,.003,0x692439);
     f.wall(0,y+.014,.139,.3,.002,.003,0xe68c66)
   }
   f.wall(0,.366,.15,.273,.302,.048,cuero,.021);
   f.wall(0,.368,.155,.264,.288,.049,0x9f233a,.019);
   for(const s of [-1,1])for(let i=0;i<19;i++)
     f.wall(s*.116,.244+i*.013,.179,.002,.007,.002,0xec945b);
   f.wall(0,.474,.18,.246,.01,.006,negro,.003);
   f.wall(-.084,.461,.187,.013,.037,.006,oro,.003,0,0,-.32);
   f.wall(0,.359,.181,.095,.082,.009,0x422339,.004);
   f.ball(0,.35,.187,.021,.015,.003,oro);
   for(const i of [-3,-1,1,3])f.ball(i*.009,.377-.0015*i*i,.187,.006,.008,.003,oro);
   f.mesh(bolsa);
   // La boca de la bolsa queda descubierta al levantar la solapa.
   const fondo=new Model(2).wall(0,.701,0,.313,.008,.234,0xffdb79).mesh(bolsa);
   l.wall(0,.015,.136,.365,.039,.293,cuero,.018);
   l.wall(0,.027,.136,.356,.033,.29,grana,.016);
   l.wall(0,-.036,.281,.354,.128,.03,grana,.015);
   l.wall(0,-.094,.282,.346,.012,.032,negro,.006);
   l.wall(0,-.082,.302,.054,.107,.017,cuero,.008);
   l.rod([0,-.105,.311],[0,-.105,.318],.014,.014,oro,16);
   l.mesh(tapa);
   if(gpu){
     const pintura=document.createElement('canvas');pintura.width=pintura.height=96;
     const c=pintura.getContext('2d'),s=c.createRadialGradient(48,48,0,48,48,48);
     s.addColorStop(0,'#1c1022da');s.addColorStop(.51,'#1c10228a');s.addColorStop(1,'#1c102200');
     c.fillStyle=s;c.fillRect(0,0,96,96);
     const sombra=new THREE.Mesh(new THREE.PlaneGeometry(.76,.6),
       new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pintura),transparent:true,depthWrite:false}));
     base.add(sombra);sombra.position.y=.003;sombra.rotation.x=-PI/2
   }else new Model(2).ball(0,.002,0,.19,.002,.135,0x50302b,24,4).mesh(base);
   return t=>{
     const rodar=suave(6.32,7.99,t),abrir=suave(8.04,8.94,t);
     base.position.z=-.29+.746*rodar;
     chasis.rotation.x=-.114*suave(6.13,6.53,t)*(1-suave(7.46,7.96,t));
     for(const rueda of ruedas)rueda.rotation.x=rodar*.746/.111;
     tapa.rotation.x=-1.52*abrir-.088*sin(PI*suave(8.85,9.24,t));
     fondo.visible=abrir>.21
   }
 }
 function armario({Model,group,armario,centro,hoja,puertas,gpu}){
   const hueco=group(armario,2.93,0,centro);
   hueco.rotation.y=PI/2;
   const caja=new Model(0);
   caja.wall(0,1.525,-.611,2*hoja,3.05,.03,0x492835);
   for(const s of [-1,1]){
     caja.wall(s*(hoja-.014),1.52,-.316,.027,3.04,.596,0x95512e);
     for(const y of [.31,1.4,2.71])caja.wall(s*(hoja-.024),y,-.039,.02,.07,.07,0xbe925e,.005);
   }
   for(const y of [1.64,2.32,3])caja.wall(0,y,-.325,2*hoja,.047,.59,0x995831,.008);
   for(let j=0;j<2;j++)for(const s of [-1,1]){
     const x=.202*s,y=1.83+.68*j;
     caja.wall(x,y,-.33,.364,.311,.46,s===1?0x48576a:0x8e5846,.018);
     caja.wall(x,y+.158,-.33,.382,.04,.48,0xb68962,.009);
     caja.wall(x,y,-.096,.125,.061,.012,0xc79962,.005);
     caja.wall(x,y,-.088,.103,.042,.005,0xf2deb3)
   }
   caja.mesh(hueco);
   const contenido=group(hueco);
   let animar;
   // Mantener cerrado el mueble en la exploración, incluidos los reflejos.
   function cerrar(){
     puertas.forEach(p=>p.rotation.y=0);contenido.visible=false
   }
   cerrar();
   function mover(cam,t){
     contenido.visible=t>5.12;
     animar??=carro(Model,group,contenido,gpu);
     puertas.forEach((p,j)=>{
       const u=suave(5.15+j*.19,6.48+j*.19,t);
       p.rotation.y=(j?-1:1)*(1.79*u+.047*sin(PI*suave(6.4+j*.19,6.91+j*.19,t)))
     });
     animar(t);
     camara(cam,t,centro)
   }
   return {mover,cerrar,centro}
 }
 // Tiempo, posición, rumbo e inclinación en grados. La mirada anticipa las
 // curvas. El rumbo es continuo, incluso al pasar junto al marco de la puerta.
 const recorrido=[
   [0,     .66,1.41,  .77, 74,15],
   [ .88, -.42,1.41,-1.34,-10, 2],
   [1.50,-1.02,1.43,-2.98, 12, 0],
   [1.84, -.83,1.45,-3.69, 64, 0],
   [2.26,  .23,1.46,-3.88, 88, 0],
   [2.99, 2.45,1.48,-3.84,108, 0],
   [3.36, 3.04,1.49,-3.47,151, 0],
   [3.81,3.25,1.46,-2.53,156, -4],
   [4.23,3.81,1.35,-1.77,192, -9],
   [4.68,4.52,1.29,-1.31,238,-10],
   [5.29,4.86,1.24,-1.10,269, -9],
   [6.45,4.82,1.10,-.92,275,-13],
   [7.88,4.63, .99, -.62,290,-17],
   [9.78,4.61,1.07, -.56,294,-19]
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
   const acercar=suave(6.35,9.84,t),estudio=suave(3.35,5.3,t);
   // Asegurar el ancho de las dos puertas en vertical y la altura del asa en horizontal.
   const final=recorrido.at(-1);
   final[3]=centro+.54;
   t=min(t,final[0]);
   const i=Math.max(1,recorrido.findIndex(p=>p[0]>=t));
   const a=recorrido[i-1],b=recorrido[i],dt=b[0]-a[0],u=(t-a[0])/dt;
   function valor(eje){
     const v0=pendiente(i-1,eje),v1=pendiente(i,eje);
     return a[eje]+(b[eje]-a[eje])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*v0-u*v1)
   }
   cam.position.set(valor(1),valor(2),valor(3));
   cam.rotation.set(valor(5)*Math.PI/180,-valor(4)*Math.PI/180,0,'YXZ');
   const alto=max(mezcla(2.45,1.51,acercar),mezcla(1.16,.735,acercar)/cam.aspect);
   const distancia=mezcla(1.94,1.36,acercar);
   cam.fov=mezcla(cam.aspect<1?53:43,360/PI*atan(alto/(2*distancia)),estudio)
 }
 // La luz y las cifras nacen en la boca del carro proyectada por la cámara.
 function revelar(c,W,H,cam,centro,t){
   if(t<8.12)return;
   const boca=new THREE.Vector3(3.395,.76,centro).project(cam);
   const x=(1+boca.x)*W/2,y=(1-boca.y)*H/2,d=min(W,H*.59);
   const luz=suave(8.12,8.94,t),destello=sin(PI*suave(8.56,9.42,t));
   const arriba=max(H*.20,y-min(d*.48,H*.26));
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
   vineta.addColorStop(0,'#09081920');vineta.addColorStop(1,'#060417e6');
   c.globalAlpha=luz;c.fillStyle=vineta;c.fillRect(0,0,W,H);
   halo(x,arriba,d*.83,d*.40,'#160d20',.88*luz);
   c.globalCompositeOperation='lighter';
   halo(x,y,.44*d,.24*d,'#ff7608',luz*(.55+.33*destello));
   halo(x,y,.23*d,.036*d,'#ffdb72',luz);
   halo(x,y,.155*d,.019*d,'#fff6b8',luz);
   const rayo=c.createLinearGradient(x,y,x,arriba-d*.18);
   rayo.addColorStop(0,'#ffcb59');rayo.addColorStop(.4,'#ffab40a0');rayo.addColorStop(1,'#ffbb4800');
   c.fillStyle=rayo;
   for(let i=0;i<28;i++){
     const a=sin(i*651.4)*.43+.06*sin(t*1.7+i),u=x+d*a;
     c.globalAlpha=luz*(.05+.045*sin(i*3+t*2)+.07*destello);
     c.beginPath();c.moveTo(x+d*a*.27,y);c.lineTo(u,arriba-d*.18);
     c.lineTo(u+d*(.05+.08*sin(i*32)**2),arriba-d*.18);c.closePath();c.fill()
   }
   for(let i=0;i<81;i++){
     const h=((t-8)*(.19+.13*cos(i*24)**2)+i*.618)%1;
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
     const inicio=8.84+i*.47,k=suave(inicio,inicio+.63,t);
     if(!k)continue;
     const a=k*(1+.084*sin(PI*k)),b=mezcla(y,arriba,k)-sin(PI*k)*d*.044;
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
   if(paso(6.43))roce(1.34,180,.4,380);
   if(paso(7.92)){roce(.15,470,.63,120);tone(45,.23,.16)}
   if(paso(8.07)){roce(.53,800,.27,3600);[62,69,76,81].forEach((n,j)=>tone(n,1.83,.08,j*.135))}
   for(let i=0;i<clave.length;i++)if(paso(9.33+.47*i)){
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
     lectura.textContent='Carro de la compra en el armario del estudio. '+Compra.clave.split('').join(', ');
     g.carroVisto=true;save()
   }
   antes=t
 }
 registerExit();
 const stop=Casa.start('compra',{frame,tiempo});
 cleanup=()=>{stop();unregisterExit()}
}
