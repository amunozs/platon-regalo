'use strict';
// Esta escena toma prestados el sofá, el parqué y el esqueleto jugable de Platón.
// Toda la coreografía depende del mismo tiempo que la partitura.
function amasar(env) {
 const {gpu,board,cam,final,scene3,salon,anexo,cat,state,ballShadow,friend,friendShadow,fxc,Model,group,mat,librosVisibles,libraryAir,ceiling,fan,walls,lowMesh,espejos,vec}=env;
 const M=THREE,{PI,sin,cos,min,max,sqrt,abs,pow,exp,atan,tan,hypot}=Math,TAU=2*PI;
 const clamp=x=>max(0,min(1,x)),L=(a,b,k)=>a+(b-a)*k;
 function S(a,b,x){const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const pulse=(a,b,c,d,x)=>S(a,b,x)-S(c,d,x);
 let seed=9426,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const X=-1.245,Y=.551,Z=1.005,a=PI-.56,cen=vec(X,Y,Z),eje=vec(0,1,0);
 const pie=(x,z)=>cen.clone().add(vec(x*.85,.005,z*.85).applyAxisAngle(eje,a));
 const original=scene3.background,sofa=scene3.getObjectByName('sofa'),piso=anexo.sueloSalon;
 const fondo=new M.Color(0);
 scene3.background=fondo;
 const vis=new Map(),restaurar=new Map(),devolver=new Set(),equipos=new Map(),tipo=new Map();
 scene3.traverse(o=>vis.set(o,o.visible));
 cam.far=155;cam.near=.023;cam.layers.disable(1);
 const reino=reinoDelGato({Model,group});
 const {nave,cielo,luces,selva,alas,cortinas,luz,brillo}=reino;
 const efectos=group(scene3);efectos.add(nave,cielo);
 const efimero=o=>{devolver.add(o);return o};
 ballShadow.material=efimero(mat.clone());restaurar.set(ballShadow,mat);ballShadow.material.transparent=true;ballShadow.material.side=M.FrontSide;
 const eT={value:0},eC={value:1};
 const uniformes='uniform float minuto; uniform float regreso; varying vec3 vPosU; varying vec3 vNormalU; varying vec3 vOjoU;\n';
 function encantar(obj,k){
    if(!obj.isMesh||obj.layers.mask===2)return;
    const base=obj.material;
    if(base.isShaderMaterial||Array.isArray(base))return;
    if(k===1&&!obj.geometry.getAttribute('normal'))obj.geometry.computeVertexNormals();
    const id=base.uuid+'-'+k;
    if(!equipos.has(id)){
      const m=efimero(base.clone());
      if(k===2){m.transparent=true;m.depthWrite=true}
      const key=base.customProgramCacheKey();
      m.customProgramCacheKey=()=>key+'universo4-'+k;
      m.onBeforeCompile=(shader,renderer)=>{
        base.onBeforeCompile(shader,renderer);
        shader.uniforms.minuto=eT;shader.uniforms.regreso=eC;
        shader.vertexShader=uniformes+(k===4?'attribute float nacer; varying float junta;\n':'')+shader.vertexShader.replace('#include <project_vertex>',`
          vPosU=(modelMatrix*vec4(transformed,1.)).xyz;
          vOjoU=cameraPosition-vPosU;
          vNormalU=mat3(modelMatrix)*normal;
          ${k===4?`
          junta=clamp((minuto-nacer)*2.56,0.,1.);
          transformed.y-=.53*(1.-junta)*(1.-junta);
          `:''}
          #include <project_vertex>`);
        const efecto=[
          '',
          // Reflejo de terciopelo y luz de perfil sobre el pelo.
          `vec3 nn=normalize(vNormalU+vec3(.00001));
           float borde=pow(1.-clamp(abs(dot(nn,normalize(vOjoU))),0.,1.),3.);
           vec3 ambiente=mix(vec3(.58,.65,.82),vec3(1.,.945,.84),smoothstep(.59,1.14,vPosU.y));
           float cresta=clamp(nn.y*.66+.47,0.,1.);
           float oro=.21+.71*exp(-abs(minuto-3.42)*2.)+.82*exp(-abs(minuto-4.45)*2.);
           vec3 pelaje=outgoingLight*ambiente+vec3(.078,.052,.025)*cresta;
           pelaje+=borde*mix(vec3(.24,.54,1.),vec3(1.,.69,.36),cresta)*(.6+.42*oro);
           pelaje+=vec3(.61,.33,.083)*oro*clamp(1.-(vPosU.y-.55)*4.,0.,1.);
           outgoingLight=mix(pelaje,outgoingLight,regreso);`,
          `float l=clamp((vPosU.y-.117)*2.33,0.,1.);
           outgoingLight=outgoingLight*vec3(.37,.45,.65)*l*l; diffuseColor.a=1.-smoothstep(4.23,4.65,minuto);`,
          // La costura parte justo de la pata y sigue la curva del cojín.
          `vec3 v=vPosU-vec3(-1.162,.55,.80);
           float r=length(v*vec3(1.,1.61,.91))+.019*sin(v.z*30.+v.x*12.);
           float ola=(minuto-4.33)*1.116-r;
           if(ola<0.) discard;
           float linea=exp(-19.*ola);
           vec3 col=outgoingLight;
           col*=mix(vec3(.42,.31,.52),vec3(.74,.67,.77),clamp(ola,0.,1.));
           float costura=min(length(vPosU.xy-vec2(-1.083,.478)),length(vPosU.xy-vec2(-1.123,.54)));
           float guirnalda=exp(-42.*costura)*(1.-smoothstep(5.56,7.44,minuto));
           col+=vec3(1.,.52,.087)*(linea*1.95+guirnalda*1.6)+vec3(1.,.9,.46)*exp(-97.*ola);
           outgoingLight=mix(col,outgoingLight,regreso);`,
          `if(junta<.001)discard;
           float orilla=pow(1.-junta,1.7);
           float l=clamp((minuto-5.73)*2.6-length(vPosU.xz-vec2(-1.06,.8)),0.,2.);
           vec3 col=outgoingLight*vec3(.68,.56,.67)+vec3(1.,.51,.12)*(orilla*1.7+.51*exp(-l*3.1));
           outgoingLight=mix(col,outgoingLight,regreso);`,
          // El resto de la casa aparece al pasar la onda, de abajo arriba.
          `float d=length(vPosU.xz-vec2(-1.16,.85));
           float caraSofa=1.-smoothstep(-2.,-1.6,vPosU.x);
           float tiempo=minuto-6.44-d*.316-vPosU.y*.486+1.54*caraSofa;
           if(tiempo<0.)discard;
           float linea=exp(-13.*tiempo);
           float oro=exp(-58.*tiempo);
           vec3 col=outgoingLight*vec3(.63,.565,.73)+vec3(.014,.019,.042);
           col+=vec3(1.,.48,.087)*linea*1.49+vec3(1.,.86,.42)*oro;
           outgoingLight=mix(col,outgoingLight,regreso);`,
          `vec3 col=outgoingLight*vec3(.92,.8,.84);
           float l=exp(-1.23*abs(minuto-9.83));
           outgoingLight=mix(col+vec3(.34,.18,.04)*l,outgoingLight,regreso);`,
          `float m=12.*(regreso-.037)-length(vPosU.xz-vec2(-.45,.65))-vPosU.y*.72;
           if(m<0.)discard;
           outgoingLight+=vec3(1.,.51,.12)*exp(-2.87*m);`,
          `float d=length(vPosU.xz-vec2(-1.16,.85));
           float caraSofa=1.-smoothstep(-2.,-1.6,vPosU.x);
           float tiempo=minuto-6.44-d*.316-vPosU.y*.486+1.54*caraSofa;
           float fuga=9.291-minuto-.082*vPosU.z-.021*vPosU.y;
           if(tiempo<0. || (minuto<13.0 && fuga<0.))discard;
           if(minuto<13.)tiempo=min(tiempo,fuga);
           float linea=exp(-13.*tiempo);
           float oro=exp(-58.*tiempo);
           vec3 col=outgoingLight*vec3(.63,.565,.73)+vec3(.014,.019,.042);
           col+=vec3(1.,.48,.087)*linea*1.49+vec3(1.,.86,.42)*oro;
           outgoingLight=mix(col,outgoingLight,regreso);`,
        ][k];
        shader.fragmentShader=uniformes+(k===4?'varying float junta;\n':'')+shader.fragmentShader.replace('#include <opaque_fragment>',efecto+'\n#include <opaque_fragment>');
      };
      equipos.set(id,m)
    }
    restaurar.set(obj,base);obj.material=equipos.get(id)
 }
 cat.base.traverse(o=>tipo.set(o,1));
 const libros=new Set();
 for(const {pivot} of librosVisibles)pivot.traverse(o=>{libros.add(o);tipo.set(o,6)});
 for(const o of [ceiling,fan])o.traverse(ch=>tipo.set(ch,7));
 for(const [m,k,d] of walls)if(k==='x'&&d<0)m.traverse(o=>tipo.set(o,8));
 sofa.traverse(o=>tipo.set(o,3));
 piso.traverse(o=>{
   if(!o.isMesh)return;
   tipo.set(o,4);
   const p=o.geometry.getAttribute('position'),q=new Float32Array(p.count);
   for(let i=0;i<q.length;i+=4){
     const x=p.getX(i)+1.08,z=p.getZ(i)-.78,v=5.56+hypot(x,z)*.465+.132*rand()+.037*sin(x*9.);
     q.fill(v,i,i+4)
   }
   o.geometry.setAttribute('nacer',new M.BufferAttribute(q,1))
 });
 const espejo=group(efectos,0,2*Y,0);
 espejo.scale.y=-1;
 const reflejo=cat.base.clone();espejo.add(reflejo);
 const clon=[],orig=[];
 reflejo.traverse(o=>{clon.push(o);encantar(o,2)});
 cat.base.traverse(o=>orig.push(o));
 for(const raiz of [cat.base,salon,piso])raiz.traverse(o=>encantar(o,tipo.get(o)||5));
 const fuera=Array.from(vis.keys()).filter(q=>q.parent===scene3&&q!==salon&&q!==cat.base&&q!==piso&&q!==ballShadow);
 const sueloRef=new M.Mesh(efimero(new M.PlaneGeometry(6,6)),efimero(new M.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{minuto:eT},
  vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float minuto;
   float surco(vec2 pos,float t){
     if(t<=0.)return 0.;
     float d=length(pos);
     float k=abs(d-t*.69-.009*sin(atan(pos.y,pos.x)*8.+t*9.));
     return (.97*exp(-300.*k)+.43*exp(-44.*k)+.17*exp(-10.*k))*(1.-smoothstep(.53,1.83,t));
   }
   void main(){
     float d=length(p);
     float luz=surco(p-vec2(.187,.168),minuto-3.26)+surco(p-vec2(.187,.168),minuto-3.54)*.59;
     luz+=surco(p-vec2(.069,.258),minuto-4.35)*1.21+surco(p-vec2(.069,.258),minuto-4.49);
     vec3 col=vec3(.06,.099,.19)*exp(-2.6*d)+luz*vec3(1.7,.85,.21);
     gl_FragColor=vec4(col,1.-smoothstep(4.47,5.41,minuto));
   }`,blending:M.AdditiveBlending})));
 sueloRef.rotation.x=-PI/2;sueloRef.position.copy(cen);efectos.add(sueloRef);
 const zona=group(efectos),patas=[pie(-.095,.353),pie(.095,.353)];
 const pulsos=patas.map(p=>luz(zona,p.x,p.y+.026,p.z,.47,.42,0xffb345));
 const sombras=patas.map(p=>luz(zona,p.x,p.y,p.z,.99,.204,0xff8a30));
 const hilos=[];
 for(const side of [-1,1]){
  const curso=[[-1.126,.559,.794],[-1.093,.515,.788],[-1.084,.499,.78+side*.37],[-1.084,.49,.78+side*1.18],[-1.079,.404,.78+side*1.22],[-1.08,.104,.78+side*1.22],[-1.044,.022,.78+side*1.17],[-.37,.022,.78+side*1.17],[.74,.022,.78+side*1.19],[1.76,.022,.78+side*.98]].map(p=>vec(...p));
  const curva=new M.CatmullRomCurve3(curso,false,'catmullrom',.3);
  const linea=new M.Mesh(efimero(new M.TubeGeometry(curva,120,.005,5,false)),efimero(new M.MeshBasicMaterial({color:0xffdf85,transparent:true,blending:M.AdditiveBlending,depthWrite:false})));
  zona.add(linea);hilos.push([curva,linea,luz(zona,0,0,0,.49,.51,0xffb536)])
 }
 const destellos=[];
 for(let i=0;i<1750;i++){
   const tt=rand(),u=rand(),v=rand(),w=rand(),q=rand(),b=rand();
   destellos.push({tt,u,v,w,q,b})
 }
 // Los cristales del salón retienen el color del cielo hasta que vuelve el mundo real.
 const cristal=scene3.getObjectByName('Espejos del salón');
 const cristalNormal=cristal?.material;
 const ventana=efimero(new M.MeshBasicMaterial({map:cielo.material.map,color:0xabc8ff,side:M.DoubleSide}));
 const lucesCasa=[];
 for(const p of [[1.21,1.56,-2.62],[.2,2.39,-2.68],[1.56,1.36,2.46],[-1.17,2.42,-2.81],[.14,.919,-2.75],[-1.11,1.26,.79]]){
   const o=luz(zona,...p,.84,.84,0xffb452);lucesCasa.push(o)
 }
 const niebla=luz(zona,-1.05,1.42,.51,2.4,2.6,0x809cff);
 const luna=luz(zona,3.8,5.6,-7.42,8,7.4,0xa0ddff);
 // Curva cúbica de velocidad continua. El último punto es el encuadre jugable real.
 function curva(k,t){
   let i=0;while(i+2<k.length&&k[i+1][0]<t)i++;
   const p=k[max(0,i-1)],b=k[i],c=k[i+1],d=k[min(i+2,k.length-1)];
   const dt=c[0]-b[0],x=clamp((t-b[0])/dt),s=x*x*(3-2*x);
   return b.slice(1).map((y,j)=>{
     let n=j+1;return L(y,c[n],s)+x*(1-x)*dt*((1-x)*(c[n]-p[n])/(c[0]-p[0])-x*(d[n]-b[n])/(d[0]-b[0]))
   })
 }
 // Órbita continua. El radio se abre cuando aparecen los muebles. En la
 // última curva el centro acompaña el salto y coincide con el eje de marcha.
 function brinco(t){
   const f=clamp((t-13.965)/.576);
   const v=f+.033*sin((f-.5)*PI)*sin(f*PI);
   return {f,v,h:4*f*(1-f)*.412}
 }
 function camara(t,w,h){
   cam.aspect=w/h;
   const [az,r,y,dx,dy,dz,ang]=curva([
   // segundo, azimut continuo, radio, altura, punto de interés, campo de visión
   [0,3.54,1.52,.47,.069,.343,-.147,49],
   [1.48,2.565,1.555,.462,.069,.296,-.143,51],
   [2.67,2.02,1.63,.362,.066,.243,-.156,53],
   [3.36,1.76,1.72,.283,.078,.197,-.18,54],
   [4.51,1.542,1.99,.524,.096,.224,-.17,58],
   [5.66,1.433,2.55,1.34,.049,.309,-.078,66],
   [6.68,1.231,3.07,1.743,.07,.45,-.092,72],
   [7.6,.81,3.315,2.44,.32,.187,-.34,75],
   [8.44,.288,3.145,2.68,.735,.114,-.71,79],
   [9.44,-.223,2.283,1.68,.932,.722,-1.37,85],
   [10.33,-.591,1.83,1.57,1.041,1.45,-1.39,94],
   [11.21,-.981,1.962,1.876,1.217,1.64,-.931,96],
   [12.26,-1.527,2.336,2.29,1.49,1.76,-.222,93],
   [13.32,-2.083,2.389,2.297,1.011,1.01,.224,84],
   [14.14,-2.403,2.307,1.751,.365,.574,.071,75],
   [14.77,-2.621,1.863,1.119,.043,.392,-.048,63],
   [15.59,-2.854,1.532,.94,.037,.373,-.113,55],
   [16.28,-2.929,1.739,1.218,.044,.366,.076,60],
   [17.27,-2.961,2.128,1.664,.153,.603,.728,68],
   [18,-2.963,2.238,1.89,.205,.706,1.04,70]],t);
   const vertical=S(1.11,.48,w/h);
   const apertura=ang*(.77+.23*vertical+.052*(1-vertical)*pulse(6.43,9.17,12.61,13.98,t));
   const ajuste=(w/h<.48?.48/(w/h):1);
   const extra=1+.1*(1-vertical)*(1-S(4.6,7.3,t));
   const sigue=S(13.45,14.955,t);
   const cx=L(X,state.x,sigue),cz=L(Z,state.z,sigue);
   cam.position.set(cx+sin(az)*r*ajuste*extra,Y+y,cz+cos(az)*r*ajuste*extra);
   cam.lookAt(cx+dx,Y+dy-.11*(1-vertical)*pulse(8.33,10.36,13.47,14.68,t)+.13*brinco(t).h,cz+dz);
   // La cámara permite que el ave cruce la tela. Su arco final conserva
   // a Platón en el eje y se acopla al mismo plano que usa el mando.
   const recoger=S(16.37,17.92,t),reposo=S(16.79,19.325,t);
   const centro=vec(state.x,0,state.z);
   const ejeEstor=Math.atan2(Palomar.punto.x-state.x,Palomar.punto.z-state.z)-PI;
   const vuelo=ejeEstor+(state.yaw-ejeEstor)*reposo;
   const radio=hypot(final.position.x-state.x,final.position.z-state.z);
   // Al pasar ante el rascador se recoge el brazo, sin tocar las repisas.
   const separacion=L(w/h<.81?2.22:2.48,radio,S(16.74,18.103,t));
   const orbita=vec(centro.x+separacion*sin(vuelo),L(2.32,final.position.y,S(16.74,18.103,t)),centro.z+separacion*cos(vuelo));
   const apuntar=vec(centro.x-.48*sin(vuelo),1.164-.095*(1-vertical),centro.z-.48*cos(vuelo));
   cam.position.lerp(orbita,recoger);
   const rotacion=cam.quaternion.clone();
   cam.lookAt(apuntar);
   // Sólo se adelanta unos grados la mirada. Girar también el cuaternión
   // final mantiene el lomo de Platón dentro del encuadre en móviles altos.
   const anticipacion=.073*sin(reposo*PI);
   const orientar=new M.Quaternion().setFromAxisAngle(eje,vuelo-state.yaw+anticipacion);
   cam.quaternion.slerp(orientar.multiply(final.quaternion),reposo);
   cam.quaternion.slerp(rotacion,1-recoger);
   cam.fov=L(apertura,final.fov,recoger);
   cam.updateProjectionMatrix();cam.updateMatrixWorld();
 }

 function pose(t){
   cat.dePie();cat.animate(t,0,0,0,false,0);
   const {base,rib,skull,eyes,miau,lengua,legs,earParts,tail,parpados}=cat;
   const bostezo=pulse(1.19,1.67,1.86,2.38,t),estirar=pulse(1.12,2.38,4.52,5.63,t);
   const amasar1=pulse(2.49,2.97,3.019,3.26,t),amasar2=pulse(3.49,3.98,4.082,4.35,t);
   const apoyar=pulse(3.114,3.3,3.39,3.74,t)-pulse(4.21,4.39,4.55,4.92,t);
   const mirar=pulse(5.08,6.99,13.4,14.18,t),arriba=pulse(8.35,10.87,13.36,13.94,t);
   // Carga primero los cuartos traseros, llega con las manos y gira el
   // cuerpo sólo después de apoyar las cuatro patas en la mesa.
   const {f,v,h}=brinco(t),impulso=pulse(13.56,13.867,13.89,14.015,t);
   const aterriza=pulse(14.39,14.548,14.57,14.81,t);
   const vuelta=S(16.135,17.21,t),seguir=S(16.975,18.555,t),cabeza=pulse(14.3,15.04,16.005,16.902,t);
   const llamada=pulse(15.09,15.19,15.41,15.84,t);
   const entre=sin(vuelta*PI)+.57*sin(seguir*PI),paso=sin(PI*f);
   const guiño=pulse(15.77,15.92,16.01,16.19,t);
   const ajusteGato=S(13.37,13.98,t);
   const direccion=Math.atan2(state.x-X,state.z-Z);
   const orientacion=L(a,direccion,ajusteGato)+.046*paso;
   const avance=L(orientacion,2.43,S(14.5,15.09,t));
   base.position.set(L(X,state.x,v),L(Y,state.y,v)+h,L(Z,state.z,v));
   // La mirada llega antes que las patas. Se asoma al estor y acompaña
   // el aleteo hacia el televisor sin girar el cuerpo dos veces del todo.
   base.rotation.y=L(L(avance,.814,vuelta),state.angle,seguir);
   rib.rotation.x=.355*estirar+.029*abs(apoyar)-.045*mirar-.318*sin(f*TAU)*paso+.074*impulso+.112*aterriza;
   rib.rotation.z=.094*apoyar+.086*(amasar1-amasar2)+.052*entre*sin(12*t);
   rib.position.y-=.069*estirar+.016*abs(apoyar)-.026*entre+.102*impulso+.079*aterriza;
   skull.rotation.order='YXZ';
   const avisa=pulse(15.98,16.47,16.81,17.78,t);
   skull.rotation.x+=-.286*bostezo-.13*estirar+.125*abs(apoyar)-.145*mirar-.34*arriba-.525*cabeza-.126*llamada-.19*avisa+.155*impulso+.13*sin(f*TAU)*paso;
   const cuello=L(.21*cos(t*1.6)+.174*apoyar, .32*sin(t*1.67),mirar);
   const mirarAna=(TAU-2.81-avance)-.08*(t-15);
   const oido=pulse(16.03,16.624,17.34,18.61,t);
   const mirada=L(-.051,1.58,S(16.54,17.982,t));
   const girar=max(-1.26,min(1.22,mirada-base.rotation.y));
   skull.rotation.y=L(L(cuello,mirarAna,cabeza)-.42*avisa,girar,oido);
   skull.rotation.z=-.131*bostezo+.09*apoyar+.136*arriba-.146*cabeza-.123*avisa;
   skull.position.y+=.018*bostezo+.013*mirar+.006*llamada;

   miau.visible=bostezo+llamada>.01;
   const yy=bostezo+.54*llamada;
   miau.scale.set(1+.27*yy,1+.41*yy,1);
   miau.position.set(0,.104*.41*yy-.004*yy,.012*yy);
   lengua.visible=false;lengua.scale.set(1,.79*bostezo,1);lengua.position.set(0,-.127,.192);
   const dormir=max(pulse(1.08,1.52,1.92,2.38,t),guiño,.75*pulse(2.61,3.29,4.08,4.85,t));
   for(const [i,o] of eyes.entries()){
     o.scale.y*=1-.98*dormir;
     o.visible=o.scale.y>.13;parpados[i].visible=!o.visible;
     const q=earParts[i],tic=t-13.53-i*.067;
     const eco=t-16.084-.085*i;
     const av=(tic<0?0:sin(tic*27)*exp(-tic*6))+(eco<0?0:sin(eco*26)*exp(-eco*5));
     q.rotation.z=(2*i-1)*(.21*bostezo+.12*abs(apoyar)+.64*av);
     q.rotation.x+=.45*av-.1*arriba
   }
   for(const {pivot,shin,side,front} of legs){
     if(front>0){
       const lava=side<0?amasar1:amasar2;
       pivot.rotation.x=-1.05*estirar+.09*apoyar*side+.38*lava;
       shin.rotation.x=.45*estirar+.74*lava;
       pivot.position.y-=.095*estirar+.008*abs(apoyar);
       pivot.position.y+=.056*lava;
       pivot.position.z+=.028*estirar;
       pivot.position.x+=side*(.014*estirar+.011*abs(apoyar))
     }else{
       pivot.rotation.x=.18*estirar;shin.rotation.x=-.26*estirar
     }
     const encoger=impulso+.79*aterriza;
     const mano=front>0;
     const flexion=mano?-1:1;
     pivot.position.y-=encoger*(mano?.095:.081);
     pivot.rotation.x+=flexion*(encoger*.76+paso*(mano?.85:.78));
     shin.rotation.x-=flexion*(encoger*1.107+paso*(mano?.377:.288));
     pivot.position.y+=paso*(mano?.005:.054);
     pivot.rotation.x+=entre*.35*cos(t*15.3+side*PI*.5+front*1.48);
     pivot.position.y+=.054*entre*max(0,sin(t*15.3+side*PI*.5+front*1.48));
   }
   tail[0].rotation.y+=.6*estirar-.54*entre-.23*paso;
   tail[0].rotation.x-=.4*estirar+.21*mirar+.82*paso;

   for(let i=1;i<tail.length;i++)tail[i].rotation.y+=.048*sin(3*t-.24*i)*estirar;
   espejo.visible=t<4.64;sueloRef.visible=t<5.38;
   if(espejo.visible)for(let i=0;i<clon.length;i++){
     const x=orig[i],q=clon[i];q.position.copy(x.position);q.quaternion.copy(x.quaternion);
     q.scale.copy(x.scale);q.visible=x.visible
   }
 }
 // Una sola paloma pasa entre el estor y la luz de la calle. Se proyecta
 // sobre la tela y desaparece antes de devolverle el mando a Ana.
 const persiana=document.createElement('canvas');
 persiana.width=512;persiana.height=384;
 const sombra=persiana.getContext('2d'),velo=efimero(new M.CanvasTexture(persiana));
 velo.generateMipmaps=false;velo.minFilter=M.LinearFilter;
 const vuelo=new M.Mesh(efimero(new M.PlaneGeometry(1.7,1.275)),
   efimero(new M.MeshBasicMaterial({map:velo,transparent:true,opacity:.35,depthWrite:false})));
 vuelo.position.set(.054,1.285,2.795);vuelo.rotation.y=PI;
 // El ave cruza hacia la izquierda, hacia la pared de la tele.
 velo.repeat.x=-1;velo.offset.x=1;
 efectos.add(vuelo);
 function sombraPaloma(t){
   vuelo.visible=t>16.09&&t<17.35;
   if(!vuelo.visible)return;
   const v=clamp((t-16.09)/1.26),fase=TAU*(4.15*v+.16*v*v-.074);
   const batir=cos(fase);
   const x=-98+713*v,y=209+14*v+3*sin(PI*v)-5*sin(fase);
   const c=sombra;
   c.clearRect(0,0,512,384);
   c.save();c.translate(x,y);c.rotate(.155-.295*v);
   const tam=.875+.22*sin(PI*v);
   c.scale(tam,tam);c.fillStyle='#192042';
   c.filter='blur(4.5px)';
   function ala(offset,ang,factor){
     c.save();c.translate(offset,-9);
     c.scale(factor,ang);
     c.beginPath();c.moveTo(-33,4);
     c.bezierCurveTo(-62,-22,-73,-69,-79,-111);
     c.lineTo(-67,-102);c.lineTo(-67,-108);c.lineTo(-56,-96);c.lineTo(-55,-101);
     c.bezierCurveTo(-21,-74,-22,-60,2,-48);c.quadraticCurveTo(22,-37,22,6);
     c.closePath();c.fill();c.restore()
   }
   ala(20,.64*cos(fase-.37)+.19,.67);
   c.beginPath();c.moveTo(-96,-12);c.lineTo(-36,-9);
   c.bezierCurveTo(-18,-24,14,-16,34,-23);
   c.bezierCurveTo(45,-38,65,-34,69,-23);
   c.lineTo(85,-17);c.lineTo(68,-14);
   c.bezierCurveTo(52,-8,58,14,32,18);
   c.bezierCurveTo(8,24,-16,13,-39,8);
   c.lineTo(-91,20);c.quadraticCurveTo(-99,5,-96,-12);c.closePath();c.fill();
   ala(2,.884*batir+.127,1);
   c.restore();velo.needsUpdate=true;
   vuelo.material.opacity=.39*pulse(.036,.246,.713,.933,v);
 }


 function despertarCasa(t){
   sombraPaloma(t);
   const volver=S(13.78,15.12,t),latido=pulse(6.11,9.71,13.76,14.91,t);
   eT.value=t;eC.value=volver;
   fondo.setRGB(.009*latido,.019*latido,.05*latido).lerp(original,volver);
   salon.visible=t>=4.27;piso.visible=t>5.46;
   for(const raiz of fuera)raiz.visible=volver>.63&&vis.get(raiz);
   friend.base.visible=friendShadow.visible=false;
   for(const [n,k,lim,sign]of walls)n.visible=t>5.09&&(cam.position[k]-lim)*sign<(lim<0&&k==='x'?-.28:-.103)&&vis.get(n);
   // Las repisas y las plantas exteriores permanecen detrás de la cámara.
   alas[2].visible=false;selva[3].visible=false;
   selva[1].visible=t<13.64;
   nave.getObjectByName('nervios').visible=t>9.505&&t<14.014;
   ceiling.visible=fan.visible=t>13.82;
   fan.rotation.y=t*.268;
   ballShadow.visible=t>4.56;ballShadow.material.opacity=.29+volver*.71;
   const {v,h}=brinco(t);
   ballShadow.position.set(cat.base.position.x,L(Y,state.y,v)+.009,cat.base.position.z);
   ballShadow.rotation.y=cat.base.rotation.y;ballShadow.material.opacity*=1-clamp(h*2.7);
   ballShadow.scale.setScalar(.94*S(4.56,5.07,t));
   // Se mantiene la manta por debajo de las almohadillas al revelar las patas.
   for(const [i,u]of librosVisibles.entries()){
     const {pivot,home}=u;
     const solo=libraryAir.includes(u);
     const z=i*.893;
     const ini=solo?7.34+.87*abs(cos(z*1.76)):7.91+.64*abs(cos(z));
     const v=S(ini,ini+(solo?2.49:1.75),t);
     pivot.visible=v>.005;
     const m=1-v;
     pivot.position.copy(home);
     pivot.position.x+=m*(solo?1.39*sin(z+t*.92)-1.04:.56*sin(z));
     pivot.position.y+=m*(solo?1.62+1.01*sin(t*1.33+z):1.66+.48*cos(z));
     pivot.position.z+=m*(solo?3.12+1.34*sin(z):1.45);
     pivot.rotation.set(.524*m*cos(z+t),m*(solo?z%6.28:.34),m*(solo?1.5:.27)*sin(t*2.7+z));
     pivot.scale.setScalar(S(0,.29,v)*(1+(solo?1.21:.22)*sin(v*PI)))
   }
   const cieloN=pulse(4.35,9.9,13.62,14.94,t);
   cielo.visible=cieloN>.002;
   cielo.material.color.setRGB(.69*cieloN,.81*cieloN,cieloN);
   cielo.rotation.y=.27+t*.017;
   const nacer=pulse(7.15,10.68,13.74,14.72,t);
   nave.visible=nacer>.001;nave.scale.y=max(.00001,nacer);
   nave.position.y=-6.93*(1-nacer);
   // Los pabellones surgen por detrás del salón, nunca de debajo del parqué.
   nave.children.filter(o=>o.isInstancedMesh).at(-1).position.y=-18*(1-nacer);
   for(const [i,obj]of selva.entries()){
     const u=pulse(7.75+i*.233,10.9+.38*i,13.79,14.86,t);
     const anchura=(i===0||i===2)?.66:1;
     obj.scale.set((.36+.64*u)*anchura,(.28+.72*u)*(i===2?.78:.93),(.36+.64*u)*anchura);
     obj.rotation.y=.081*sin(.94*t+i)
   }
   for(const [i,obj]of alas.entries())obj.scale.y=.25+.75*pulse(7.68+.21*i,10.6+.24*i,13.85,14.98,t);
   for(const [i,[q,b,side]]of cortinas.entries()){
     const v=pulse(9.12+i*.069,11.67,13.41,14.42,t);
     q.rotation.y=b+.069*sin(i+1.6*t);q.scale.y=(i<2?3.41:4.93)*v;
     q.position.y=(i<2?4.38:5.68)-q.scale.y;q.visible=v>.002
   }
   for(const [i,q]of luces.entries())q.material.opacity=nacer*(.66+.141*cos(i*71+t*2));
   for(const [i,p]of pulsos.entries()){
     const k=t-(i?4.35:3.26),br=pulse(-.083,.037,.106,.73,k);
     p.material.opacity=1.27*br;p.scale.x=p.scale.y=.32+.63*clamp(k/.53);
     sombras[i].material.opacity=br*.97;
   }
   for(const [j,[c,q,p]]of hilos.entries()){
     const ini=4.51+j*.08,u=S(ini,6.92,t);
     q.visible=u>0&&t<7.64;
     const head=~~(120*u),fin=~~(120*S(5.4,7.58,t));
     q.geometry.setDrawRange(fin*30,30*(head-fin));
     q.material.opacity=pulse(ini,ini+.17,6.2,7.58,t);
     p.position.copy(c.getPoint(u));p.material.opacity=pulse(ini,ini+.21,6.75,7.29,t)
   }
   for(const o of lucesCasa)o.material.opacity=.52*latido;
   niebla.material.opacity=.17*pulse(.01,1.24,2.78,5.35,t);
   luna.material.opacity=latido*.66;
 }
 const buf=vec(),bruma=document.createElement('canvas');
 bruma.width=bruma.height=64;
 const bm=bruma.getContext('2d'),g=bm.createRadialGradient(32,32,0,32,32,32);
 for(const [f,c]of [[0,'#fffbe8'],[.076,'#fff7b4'],[.19,'#ffb945b8'],[.47,'#ffa52633'],[1,'#ff841200']])g.addColorStop(f,c);
 bm.fillStyle=g;bm.fillRect(0,0,64,64);
 function luzPantalla(t,w,h){
   const c=fxc;
   c.clearRect(0,0,w,h);c.save();c.globalCompositeOperation='lighter';
   const alto=min(h,w*1.64);
   const b=S(3.1,5.5,t),magia=pulse(4.33,9.54,13.73,15.59,t),cima=pulse(9.78,11.21,13.39,14.17,t);
   const v=l=>clamp(l);
   function estrella(x,y,z,r,alpha,cruz){
     if(alpha<.025||r<.3)return;
     buf.set(x,y,z).project(cam);
     if(abs(buf.z)>1||abs(buf.x)>1.11||abs(buf.y)>1.11)return;
     const ix=w*(1+buf.x)*.5,iy=h*(1-buf.y)*.5;
     c.globalAlpha=v(alpha);
     c.drawImage(bruma,ix-r,iy-r,r*2,r*2);
     if(cruz){
       c.fillStyle='#ffefb5';c.fillRect(ix-.45,iy-r*.63,.9,r*1.26);c.fillRect(ix-.41*r,iy-.45,r*.82,.9)
     }
   }
   for(let i=0;i<destellos.length;i++){
     const {tt,u,v,w:q,q:e,b:f}=destellos[i];
     const parp=.64+.36*sin(4*t+u*99),r=alto*(.0038+.0119*tt**4);
     if(i<370){
       const inicio=i<108?3.26:4.35,p=patas[i<108?0:1],k=clamp((t-inicio-.098*u)/(1.11+1.44*q)),a=TAU*e;
       const d=(i<108?.57:.95)*(1-(1-k)**2)*v;
       estrella(p.x+d*cos(a),p.y+(.043+f*(i<108?.52:1.18))*sin(k*PI)*(.94-.57*k),p.z+d*sin(a),r*(1.12-.69*k),sin(PI*k)**.51*parp,i%15===0)
     }else if(i<530){
       const fi=pulse(.28,1.82,4.72,7.6,t);
       estrella(X+(e-.5)*2.78,Y-.1+1.89*v+.04*sin(t+f*7),Z+(u-.5)*2.53,r*.72,fi*parp*.54,false)
     }else if(i<990){
       const k=clamp((t-5.62-e*2.51)/(1.79+q)),a=TAU*u,d=1.6*v+e*2.76;
       estrella(X+d*cos(a),.04+(1.97*f+.176)*k,Z+d*sin(a),r*.9,sin(k*PI)*parp,i%23===0)
     }else if(i<1480){
       const a=TAU*u-.28*t,d=1.46+q*3.1,k=(v+.068*t)%1;
       estrella(.35+d*cos(a),.11+6.85*k,d*sin(a),r*(.58+.46*tt),magia*parp*(.84+.16*e),i%13===0)
     }else {
       const k=clamp((t-13.67-v*.97)/(1.29+1.64*tt)),a=u*TAU,d=.4+q*2.03;
       estrella(X+d*cos(a+.42*k),Y+.041+3.32*f*(1-k),Z+d*sin(a+.42*k),r,parp*sin(PI*k)**.68,i%18===0)
     }
   }
   const estela=pulse(9.71,11.48,13.33,14.25,t);
   if(estela>.01){
     // Dos remolinos cruzan las galerías a distintas profundidades.
     for(let j=0;j<2;j++)for(let i=0;i<148;i++){
       const k=i/147,a=.92*(t-8.13)+j*2.53-k*3.85,r=2.24+.446*sin(k*7.16)+.44*j;
       estrella(r*sin(a),1.81+(1-k)*1.84+.66*sin(2.1*a+j),r*cos(a),alto*.009*(1.15-k*.74),estela*(1-k)*.9,i%24===0)
     }
   }
   if(cima>.01){
      const pico=exp(-2.51*abs(t-11.74));
      const X=2.89,Y=5.619,Z=.305;
      estrella(X,Y,Z,alto*(.069+.085*pico),cima,true);
      for(let j=0;j<288;j++){
        const {tt,u,v,w,q,b}=destellos[j];
        const k=clamp((t-11.57-.29*tt)/(1.31+.64*w)),a=q*TAU;
        const d=(1-(1-k)**2)*(1+1.85*b);
        estrella(X+(u-.45)*d,Y+d*sin(a)-3.64*k*k,Z+d*cos(a),alto*(.004+.0108*v),cima*(1-k)*S(0,.1,k),j%9===0)
      }
   }
   const flash=.19*exp(-abs(t-4.39)*10)+.14*exp(-abs(t-10.95)*4)+.47*exp(-abs(t-14.33)*6.37);
   if(flash>.004){c.globalAlpha=flash;c.fillStyle='#ffcd89';c.fillRect(0,0,w,h)}
   c.globalAlpha=1;c.globalCompositeOperation='source-over';
   const k=1-S(14.86,17.73,t);
   if(k>.001){
     const shade=c.createRadialGradient(0,0,.37,0,0,1.25);
     shade.addColorStop(0,'#00000000');shade.addColorStop(.79,'#01041643');shade.addColorStop(1,'#010417b0');
     c.save();c.translate(w/2,h/2);c.scale(w*.56,h*.56);
     c.globalAlpha=k;c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
   }
   if(t<1.17){c.globalAlpha=1-S(.16,1.17,t);c.fillStyle='#000';c.fillRect(0,0,w,h)}
   c.restore()
 }
 function ver(t,w,h){
   camara(t,w,h);pose(t);despertarCasa(t);
   if(cristal){
     cristal.visible=t>8.85;
     cristal.material=t>14.36?cristalNormal:ventana;
     ventana.color.setScalar(.81*S(8.85,9.17,t))
   }
   if(t>14.36)espejos.dibujar(scene3,cam,t);
   gpu.render(scene3,cam);
   luzPantalla(t,w,h)
 }
 function cerrar(){
    efectos.removeFromParent();
    for(const [o,m]of restaurar)o.material=m;
    for(const [o,v]of vis)o.visible=v;
    for(const {pivot,home}of librosVisibles){pivot.position.copy(home);pivot.rotation.set(0,0,0);pivot.scale.setScalar(1)}
    for(const q of devolver)q.dispose();
    const recursos=new Set();
    for(const parte of [nave,cielo,zona])parte.traverse(o=>{
      if(!o.isMesh&&!o.isSprite)return;
      if(!o.isSprite)recursos.add(o.geometry);
      if(o.material!==mat)recursos.add(o.material);
      if(o.material.map)recursos.add(o.material.map)
    });
    for(const q of recursos)q.dispose();
    piso.traverse(o=>{if(o.isMesh)o.geometry.deleteAttribute('nacer')});
    scene3.background=original;cam.copy(final);
    cat.dePie();cat.miau.position.set(0,0,0);cat.miau.scale.setScalar(1);cat.earParts.forEach(o=>o.rotation.z=0)
 }
 return {ver,cerrar}
}
