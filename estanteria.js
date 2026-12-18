'use strict';
// Los movimientos de exploración sólo viven en la escena. El progreso,
// las posiciones de partida y el orden del vuelo pertenecen al puzle.
function crearEstanteria({M,Model,group,vec,ease,damp,sat},voladores,grupos,baldas,ensayo){
 const {sin,cos,hypot,PI,max,min,abs,exp}=Math;
 const todos=[...voladores,...grupos],centro=vec();
 const porTurno=n=>todos.find(l=>l.slot===n);
 const curiosos=[2,12,'curioso',0].map((n,i)=>({
   libro:porTurno(n),retraso:[.07,.23,.36,.15][i],avance:0,giro:0
 }));
 const escapista=porTurno(13),rojo=porTurno(5).pivot,tomo=porTurno(Noche.abada).pivot;
 const abrir=encuadernar(escapista);
 let tiempo=0,mirando=false,asoman=false,desde=0,espera=0,susto=-Infinity;
 let proximo=ensayo?9:18+Math.random()*17,vuelo=-1;
 const duracion=4.8;
 // Cada pila aterriza como una unidad, incluso las que luego se separan.
 const caja=new M.Box3();
 const saltos=todos.map(({home,pivot})=>{
   const tramo=Math.floor(home.x*4),nivel=baldas.findIndex(y=>y>home.y)-1;
   const v=1+sin(2.4*tramo+4.1*nivel);
   // Descontar la madera de la balda superior y su remate inferior.
   const hueco=baldas[nivel+1]-.057-caja.setFromObject(pivot).max.y;
   const impulso=(nivel===4?.021:.045)*(1+.44*v);
   return {retardo:.015+.065*v,alto:max(0,min(hueco,impulso)),duracion:.23+.067*v}
 });
 function base({pivot,home}){
   pivot.position.copy(home);
   pivot.rotation.set(0,0,0,'YXZ')
 }
 function guardar(){
   for(const libro of todos)base(libro);
   abrir(0,0);vuelo=-1;asoman=mirando=false;
   susto=-Infinity;espera=0;
   for(const c of curiosos)c.avance=c.giro=0
 }
 const distancia=s=>hypot(s.x-sat(s.x,.08,2.13),s.z+2.81);
 function salto(s){
   if(Noche.zona(s.x,s.z)!=='El salón'||distancia(s)>2.18||tiempo-susto<.65)return;
   susto=tiempo
 }
 function sobresalto(t){
   for(const [i,libro] of todos.entries()){
     if(libro===escapista&&vuelo>=0)continue;
     const {alto,retardo,duracion}=saltos[i],u=(t-retardo)/duracion;
     if(u<=0||u>=1.43)continue;
     const k=u<1?u:(u-1)/.43;
     libro.pivot.position.y+=alto*(u<1?1:.14)*4*k*(1-k);
   }
   // Uno de los rojos se queda torcido y vuelve a encajarse despacio.
   const k=ease(.07,.27,t)*(1-ease(.68,1.56,t));
   rojo.position.z+=.196*k;
   rojo.rotation.x+=.37*k;
   rojo.position.y+=.036*k
 }
 function observar(dt,s,angulo,cerca){
   const dx=1.09-s.x,dz=-2.83-s.z;
   const frente=(sin(angulo)*dx+cos(angulo)*dz)/max(.01,hypot(dx,dz));
   // Dos umbrales para que una oscilación de cabeza no repita el gesto.
   mirando=cos(angulo)<-.21&&frente>(mirando?.56:.78);
   const salir=cerca&&!mirando;
   if(salir!==asoman){
     asoman=salir;desde=tiempo;
     espera=cerca&&mirando&&curiosos[3].avance>.45?.79:0
   }
   for(const [i,c] of curiosos.entries()){
     const {pivot:b,home}=c.libro,tarde=i===3;
     const t=tiempo-desde,antes=c.avance;
     if(asoman&&t>=c.retraso)c.avance=min(1,antes+dt/(.64+.055*i));
     if(!asoman&&(!tarde||!cerca||t>=espera))c.avance=max(0,antes-dt/(tarde&&espera?.68:.21));
     if(!c.avance)continue;
     const lado=sat((s.x-home.x)/max(.48,s.z+2.8),-1,1);
     c.giro=damp(c.giro,lado,6,dt);
     const u=c.avance,k=ease(.59,1,u),mirada=c.giro;
     const duda=tarde&&!asoman&&espera?sin(12*t)*ease(0,.18,t)*(1-ease(.27,.58,t)):0;
     const sesgo=tarde?.11:i===0?-.19:.17;
     b.position.z+=(tarde?.32:.304)*ease(0,.82,u)+k*(.023+.008*sin(3*tiempo+i));
     b.position.y+=k*((tarde?.031:.045)+.006*cos(4*tiempo+i));
     b.rotation.set(k*(.25+.072*sin(3*tiempo+i)),k*(mirada*.69+sesgo+.15*duda),
       k*(sesgo-mirada*.26+.16*duda),'YXZ')
   }
 }
 function explorar(dt,s,angulo,cam,normal,adelanto){
   tiempo+=dt;
   const salon=Noche.zona(s.x,s.z)==='El salón';
   const cerca=salon&&distancia(s)<(asoman?2.91:2.66);
   // No escribir sobre la posición de consulta de un libro ya resuelto.
   for(const l of todos)base(l);
   tomo.position.z+=adelanto;
   observar(dt,s,angulo,cerca);
   const t=tiempo-susto;
   if(t>=0&&t<1.6){
     if(t>=.28&&t-dt<.28)papel(.85,true);
     sobresalto(t)
   }
   if(salon&&normal){
     proximo-=dt;
     if(proximo<=0&&t>1.8){
       centro.set(.69,1.69,-2.61).project(cam);
       if(centro.z>0&&centro.z<1&&abs(centro.x)<.84&&abs(centro.y)<.82){
         vuelo=0;proximo=68+Math.random()*46
       }
     }
   }
   if(vuelo>=0){
     vuelo+=dt;
     if(vuelo>=duracion){abrir(0,0);vuelo=-1}
     else revolotear(vuelo)
   }
 }
 function despertar(t){
   const salida=.237*ease(.39,.60,t)-.03*ease(.60,.74,t);
   const z=salida*(1-ease(1.13,1.77,t));
   for(const {pivot,home} of grupos)pivot.position.z=home.z+z;
   return salida*(1-ease(2.17,2.95,t))
 }
 // El libro se extrae de su hueco con las tapas cerradas. Después vira
 // en el aire, rodea el espacio libre sobre las sillas y vuelve de canto.
 function revolotear(t){
   const b=escapista.pivot;
   const sale=ease(.04,.57,t)*(1-ease(4.23,4.76,t));
   const u=sat((t-.44)/3.92),a=2*PI*u;
   const abre=ease(.49,1.03,t)*(1-ease(3.77,4.31,t));
   const fase=2*PI*(2.45*t+.126*sin(4*t));
   b.position.x+=abre*(.074-.242*cos(a)-.248*sin(a));
   b.position.y+=abre*(.62-.27*cos(a)+.12*sin(a)+.035*sin(fase-.8));
   b.position.z+=sale*.55+abre*(.32-.26*cos(a)-.135*sin(a));
   b.rotation.set(abre*(PI/2+.39+.18*sin(a)+.094*sin(fase)),abre*(-.61*cos(a)+.53*sin(a)),
      abre*(.38*sin(a+.7)+.07*sin(fase)),'YZX');
   abrir(abre,fase)
 }
 function encuadernar({pivot}){
   const cerrado=pivot.children.slice(),lomo=group(pivot,0,0,.121),alas=[];
   lomo.visible=false;
   const canto=new Model(0);
   canto.wall(0,0,0,.032,.29,.012,0x74324b,.005);
   for(const y of [-.116,.114])canto.wall(0,y,0,.034,.007,.014,0xffcb70);
   canto.mesh(lomo);
   for(const lado of [-1,1]){
     const tapa=group(lomo,lado*.005),p=new Model(0);
     p.wall(lado*.01,0,-.121,.005,.29,.243,0x853454,.002);
     for(const y of [-.125,.125])p.wall(lado*.013,y,-.119,.001,.005,.20,0xffd789);
     for(const z of [-.02,-.218])p.wall(lado*.013,0,z,.001,.25,.005,0xffd789);
     p.wall(lado*.006,0,-.12,.006,.28,.234,0xe6b984);
     p.mesh(tapa);
     const hojas=[];
     for(let j=0;j<3;j++){
       const hoja=group(lomo,lado*(.003-j*.001)),h=new Model(0);
       h.wall(0,0,-.118,.001,.277,.228,[0xf7cb8f,0xffe6b5,0xfff1d8][j]);
       if(j===2){
         for(let l=0;l<12;l++){
           const z=-.043-.013*l;
           h.wall(-lado*.001,.015,z,.001,.177-(l%4)*.009,.003,0xa98365)
         }
       }
       h.mesh(hoja);hojas.push(hoja)
     }
     alas.push({lado,tapa,hojas})
   }
   return (k,fase)=>{
     for(const m of cerrado)m.visible=!k;
     lomo.visible=!!k;
     if(!k)return;
     // Las hojas siguen con algo de retraso sin atravesar la cubierta.
     for(const {lado,tapa,hojas} of alas){
       const a=1.22+.61*sin(fase+lado*.07);
       tapa.rotation.y=-lado*k*a;
       hojas.forEach((hoja,j)=>{
         hoja.rotation.y=-lado*k*(a-(j+1)*(.105+.065*cos(fase-.22*j)))
       })
     }
   }
 }
 // Fricción breve de las hojas y dos golpes de tapa sobre madera.
 // El efecto pasa por el mismo volumen y silencio que el maullido.
 function papel(nivel,caida){
   if(!audio||!sound||document.hidden)return;
   const hz=audio.sampleRate,b=audio.createBuffer(1,Math.ceil(hz*.31),hz);
   const datos=b.getChannelData(0);
   let grave=0,agudo=0;
   for(let i=0;i<datos.length;i++){
     const t=i/hz,ruido=Math.random()*2-1;
     grave+=.12*(ruido-grave);agudo+=.59*(ruido-agudo);
     let muestra=(agudo-grave)*.048*sin(PI*t/.31)**2*(.68+.32*cos(139*t));
     for(const r of [0,.047,.118]){
       const u=t-r;
       if(u>=0)muestra+=(.17*grave+.084*sin(2*PI*(caida?177:245)*u))*exp(-u*48)
     }
     datos[i]=muestra*nivel
   }
   const fuente=audio.createBufferSource();
   fuente.buffer=b;fuente.connect(master);fuente.start()
 }
 return {explorar,salto,despertar,guardar,llamada:()=>papel(.64,false)}
}
