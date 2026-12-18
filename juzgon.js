'use strict';
// Ejes del cuadro: X hacia la derecha del papel, Y arriba y Z hacia el salón.
function crearJuzgon({M,Model,group,vec,ease,damp,mix,sat,gpu},marco,original){
 const {sin,cos,abs,min,max,atan2}=Math;
 const cabeza=group(marco),centro=vec(.067,.138,.008);
 cabeza.name='Robot juzgón';
 // Silueta de la ilustración, en los 530 × 720 píxeles de la obra original.
 const borde=[[79,131],[103,85],[129,44],[153,24],[188,14],[226,10],[260,9],
   [314,11],[356,18],[381,28],[400,46],[427,78],[446,111],[450,140],
   [446,461],[439,490],[425,511],[399,522],[295,526],[194,525],[119,520],
   [94,512],[81,502],[74,476]];
 const dx=.6*.87/590,dy=.921*.9/835;
 const X=x=>(x-262)*dx,Y=y=>(267-y)*dy;
 const contorno=[];
 // Las anillas crean el bisel y el dorso. La pintura solo cubre la cara delantera.
 const casco=new Model(2),n=borde.length;
 function anilla(r,z,color){
   const b=casco.p.length/3;
   for(let i=0;i<n;i++){
     const [x,y]=borde[i],luz=.83+.36*Y(y)+.36*X(x);
     const v=vec(X(x)*r,Y(y)*r,z);
     if(z===.102||z===-.059||z===-.098)contorno.push(v);
     casco.vert(v.x,v.y,z,[color>>16,color>>8&255,color&255].map(t=>t*luz/255));
     if(b){
       const j=b+i,k=b+(i+1)%n;
       casco.face(j-n,k-n,k,j)
     }
   }
 }
 anilla(.975,.102,0x38202a);
 anilla(1,.093,0x643433);
 anilla(1,.081,0xffcf85);
 anilla(.99,.074,0x713b33);
 anilla(.99,-.036,0xb26d51);
 anilla(.98,-.041,0x3c2431);
 anilla(.98,-.053,0x603837);
 anilla(.99,-.059,0xe6a16b);
 anilla(.91,-.098,0x78483f);
 anilla(0,-.099,0x523033);
 for(const lado of [-1,1]){
   const eje=(a,b,r,col)=>casco.rod([lado*a,.004,0],[lado*b,.004,0],r,r,col,20);
   eje(.154,.173,.055,0x512d31);eje(.173,.179,.044,0xe7a164);
   eje(.179,.181,.031,0x713d31);eje(.181,.184,.017,0xffcf8d)
 }
 casco.mesh(cabeza);
 // La ruta sin WebGL interpola el color del dibujo en una malla más densa.
 const cara=new Model(2),uv=[],pasos=gpu?3:31;
 let pixel;
 const perfil=[];
 if(!gpu){
   const mini=document.createElement('canvas');mini.width=106;mini.height=144;
   const ctx=mini.getContext('2d');ctx.drawImage(original,0,0,106,144);
   pixel=ctx.getImageData(0,0,106,144).data
 }
 for(let i=0;i<n;i++){
   const [x,y]=borde[i],[a,b]=borde[(i+1)%n];
   const cantidad=gpu?1:Math.ceil(Math.hypot(a-x,b-y)/13);
   for(let j=0;j<cantidad;j++)perfil.push([mix(x,a,j/cantidad),mix(y,b,j/cantidad)])
 }
 const m=perfil.length;
 for(let j=0;j<=pasos;j++){
   const k=j/pasos;
   for(let i=0;i<m;i++){
     const x=mix(262,perfil[i][0],k),y=mix(267,perfil[i][1],k);
     const p=4*(Math.floor(y/5)*106+Math.floor(x/5));
     const luz=1-.12*k**4;
     const color=[0,1,2].map(d=>luz*(gpu?1:pixel[p+d]/255));
     const a=cara.vert(X(x)*.976,Y(y)*.976,.108-.006*k*k,color);
     uv.push(x/530,1-y/720);
     const b=j*m+(i+1)%m;
     if(j)cara.face(a-m,b-m,b,a)
   }
 }
 const frente=cara.mesh(cabeza);
 if(gpu){
   frente.geometry.setAttribute('uv',new M.Float32BufferAttribute(uv,2));
   frente.material=new M.MeshBasicMaterial({map:new M.CanvasTexture(original),vertexColors:true,side:M.DoubleSide})
 }
 // El cuello se apoya en el busto impreso y gira sobre la articulación de la nuca.
 const cuello=group(marco,.063,-.167,.002),nuca=vec();
 const tubo=new Model(0);
 const tramo=(a,b,r,s,color)=>tubo.rod([0,0,a],[0,0,b],r,s,color,20);
 tramo(0,1,.057,.066,0xb77b4c);
 for(let i=0;i<5;i++){
   const a=.06+i*.18;
   tramo(a,a+.044,.071,.071,0x543039);
   tramo(a+.044,a+.067,.071,.069,0xffcf86)
 }
 tubo.mesh(cuello);
 // Dos proyecciones de la misma sombra: el póster está por delante del muro.
 function degradado(tinta){
   const c=document.createElement('canvas');c.width=c.height=128;
   const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,tinta);g.addColorStop(.52,tinta+'9c');g.addColorStop(1,tinta+'00');
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
   return new M.CanvasTexture(c)
 }
 function plano(padre,w,h,z,map,aditivo=false){
   const m=new M.MeshBasicMaterial({map,transparent:true,depthWrite:false,
     blending:aditivo?M.AdditiveBlending:M.NormalBlending});
   const o=new M.Mesh(new M.PlaneGeometry(w,h),m);
   padre.add(o);o.position.z=z;return o
 }
 const sombras=[];
 if(gpu){
   const mapa=degradado('#1f1220');
   sombras.push(plano(marco,.6,.921,.001,mapa),plano(marco,1.8,1.7,-.078,mapa.clone()))
 }
 const brillo=gpu&&degradado('#16fbee');
 function ojo(x,y,claro){
   const base=group(cabeza,X(x),Y(y),.107);
   const iris=new Model(2);
   iris.ball(0,0,0,.014,.025,.004,0x291e28,14,8);
   iris.ball(0,0,.003,.010,.021,.004,claro?0xffe6aa:0x172334,14,8);
   const pupila=new Model(2).ball(0,0,0,.006,.009,.003,claro?0x221b2c:0x372b36,12,6)
     .ball(.001,.003,.003,.0022,.0027,.001,0xfffcdd,8,4).mesh(base);
   const lente=iris.mesh(base).geometry.attributes.color;
   const tinta=lente.array.slice(),mitad=tinta.length/2;
   const halo=gpu&&plano(base,.14,.14,.006,brillo,true);
   const colores=[.67,1,1],orla=[.025,.22,.27];
   let anterior=-1;
   return (k,abierto,lateral,alto,gesto)=>{
     base.scale.set(1+.35*k,abierto,1);
     base.rotation.z=(claro?-1:1)*gesto*.29;
     pupila.position.set(lateral*.004,alto*.010,.010);
     if(halo){halo.visible=k>.01;halo.material.opacity=.58*k}
     if(k===anterior)return;
     for(let i=0;i<tinta.length;i++)lente.array[i]=mix(tinta[i],(i<mitad?orla:colores)[i%3],k);
     lente.needsUpdate=true;anterior=k
   }
 }
 const izq=ojo(177,176,true),der=ojo(351,180,false);
 const punto=vec(),arriba=vec(0,0,1);
 let tiempo,fuera,avance,encendido,rumbo,elevacion,gesto,vistazo,saludo;
 function posar(u,inclinacion,giro,ladeo,vaiven){
   const escala=1+.8*u;
   cabeza.scale.set(escala,escala,.04+1.62*u);
   cabeza.rotation.set(inclinacion,giro,ladeo,'YXZ');
   // Al asentir se adelanta la barbilla para que el cuello quede tras la cara.
   cabeza.position.set(centro.x+(.212*sin(rumbo)-.046)*u,
     centro.y-.263*u-.061*saludo-vaiven,centro.z+.54*u+.092*saludo);
   nuca.set(0,-.068,-.073).multiply(cabeza.scale).applyQuaternion(cabeza.quaternion)
     .add(cabeza.position).sub(cuello.position);
   const radio=ease(0,.48,u);
   cuello.visible=radio>.01;
   cuello.scale.set(radio,radio,nuca.length());
   cuello.quaternion.setFromUnitVectors(arriba,nuca.normalize());
   for(const o of sombras){
     o.visible=u>.005;
     const m=o.material,{width,height}=o.geometry.parameters;
     m.opacity=.58*ease(0,.35,u);
     const x=cabeza.position.x-.112*u,y=cabeza.position.y-.147*u;
     const w=.5+.61*u,h=.74+.48*u;
     m.map.repeat.set(width/w,height/h);
     m.map.offset.set(.5-(width*.5+x)/w,.5-(height*.5+y)/h)
   }
 }
 function reposo(){
   tiempo=fuera=avance=encendido=rumbo=elevacion=gesto=vistazo=saludo=0;
   posar(0,0,0,0,0);izq(0,1,0,-.3,0);der(0,1,0,-.3,0)
 }
 function actualizar(dt,t,cam,gato,activo,seleccionado,resuelto,entrando){
   if(!activo&&!entrando){if(avance||tiempo||rumbo)reposo();return}
   // Mirar el cuadro requiere que esté en pantalla, también al girar a mano.
   punto.copy(centro).applyQuaternion(marco.quaternion).add(marco.position).project(cam);
   const ve=seleccionado&&abs(punto.x)<(tiempo?.99:.88)&&abs(punto.y)<.94&&abs(punto.z)<1;
   fuera=ve?0:fuera+dt;
   if(ve)tiempo+=dt;
   else if(fuera>.15||entrando)tiempo=0;
   const mirar=tiempo>.21;
   avance=sat(avance+dt*(mirar?1.04:entrando?-1.65:-.78));
   const salida=ease(0,1,avance);
   encendido=damp(encendido,tiempo>.05&&!resuelto?1:0,mirar?11:6,dt);
   if(encendido<.001)encendido=0;
   if(encendido>.999)encendido=1;
   // Los ojos se anticipan al giro y siguen la altura real de los saltos.
   const lado=gato.z-marco.position.z-centro.x,frente=max(.12,marco.position.x-gato.x);
   const hacia=atan2(lado,frente),abajo=atan2(marco.position.y+centro.y-gato.y-.38,Math.hypot(lado,frente));
   rumbo=damp(rumbo,hacia,5,dt);elevacion=damp(elevacion,abajo,8,dt);
   saludo=damp(saludo,resuelto?ease(.46,.93,tiempo)*(1-ease(1.05,1.62,tiempo)):0,14,dt);
   const duda=resuelto?0:ease(1.78,2.38,tiempo)*(1-ease(3.82,4.51,tiempo));
   const vecino=resuelto?0:ease(2.94,3.1,tiempo)*(1-ease(3.72,3.91,tiempo));
   gesto=damp(gesto,duda,11,dt);vistazo=damp(vistazo,vecino,9,dt);
   const u=salida*(resuelto?.18:1);
   const distraido=ease(.77,.97,sin(t*.92))*sin(1.41*t);
   const giro=mix(.021*rumbo+.027*distraido,sat(.86*rumbo,-.99,.99),u);
   const cabeceo=(.11+.42*elevacion+.018*sin(t*2.7))*u+.26*saludo;
   const ladeo=.018*distraido+(resuelto?0:.14*sin(Math.PI*avance))+.048*u-.25*gesto;
   posar(u,mix(cabeceo,-.083,vistazo),mix(giro,-1.13,vistazo),ladeo,.012*u*sin(t*2.13));
   const parpadeo=ease(.009,.083,abs(sin(t*.76+.21*sin(t*1.27)+.56)));
   const pupila=mix(sat(hacia*1.34,-1,1),-1,vecino);
   const altura=mix(sat(.25-abajo+gato.vy*.14,-.94,.85),.32,vecino);
   const abre=max(.04,parpadeo*(1-.53*gesto-.63*saludo));
   izq(encendido,abre,pupila,altura,gesto);
   der(encendido,abre*(1-.18*gesto),pupila,altura,gesto)
 }
 // El azul es una capa 2D. Recortar su trazo por la silueta proyectada de la
 // cabeza, incluyendo el lateral que se ve al girarse hacia el otro cuadro.
 const bordeCuello=[];
 for(const z of [.06,.56])for(let i=0;i<8;i++){
   const ang=i*Math.PI/4;
   bordeCuello.push(vec(.069*cos(ang),.069*sin(ang),z))
 }
 const puntos=contorno.map(()=>vec()),apoyo=bordeCuello.map(()=>vec());
 const cruz=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
 function recortar(c,cam,w,h){
   if(avance<.015||!marco.visible)return;
   quitar(cabeza,contorno,puntos,c,cam,w,h);
   if(cuello.visible)quitar(cuello,bordeCuello,apoyo,c,cam,w,h)
 }
 function quitar(objeto,vertices,puntos,c,cam,w,h){
   for(let i=0;i<puntos.length;i++){
     const p=puntos[i].copy(vertices[i]).applyMatrix4(objeto.matrixWorld).project(cam);
     if(abs(p.z)>1)return;
     p.set((1+p.x)*w*.5,(1-p.y)*h*.5,0)
   }
   puntos.sort((a,b)=>a.x-b.x||a.y-b.y);
   c.beginPath();c.rect(0,0,w,h);
   for(const lado of [1,-1]){
     const mitad=[];
     for(let i=0;i<puntos.length;i++){
       const p=puntos[lado>0?i:puntos.length-1-i];
       while(mitad.length>1&&cruz(mitad[mitad.length-2],mitad[mitad.length-1],p)<=0)mitad.pop();
       mitad.push(p)
     }
     if(lado===1)c.moveTo(mitad[0].x,mitad[0].y);
     for(const p of mitad)c.lineTo(p.x,p.y)
   }
   c.closePath();c.clip('evenodd')
 }
 reposo();
 return {actualizar,recortar,reposo}
}
