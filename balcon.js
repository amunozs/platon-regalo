'use strict';
// La cámara mira al exterior. El lado derecho en pantalla es el del sofá.
const gesto={toques:[7.38,8.04],miau:13.12,espera:14.36};
const Ventana=(()=>{
 const {sin,cos,PI,abs,max,min}=Math;
 const {puestos}=Palomar;
 function crear({M,Model,group,vec,cam,cat,ease,mix,sat,sofa},juego){
   const world=new M.Scene();
   world.background=new M.Color(0x121832);
   let semilla=43;
   const rand=()=>((semilla=(1664525*semilla+1013904223)>>>0)/4294967296);
   // Últimas luces en los pisos de enfrente.
   const cielo=new Model(2);
   const franjas=[[-10,0x29304e],[-1,0xf3a07e],[.15,0xac7792],[1.6,0x495487],[4.3,0x1b2c57],[9,0x101931],[17,0x0c142a]];
   franjas.forEach(([y,col],i)=>{
     const k=cielo.vert(-18,y,-10,col);
     cielo.vert(18,y,-10,col);
     if(i)cielo.face(k-2,k-1,k+1,k)
   });
   for(let i=0;i<195;i++){
     const x=rand()*13-6.5,y=rand()*9+.35,r=.004+rand()**3*.021;
     cielo.ball(x,y,-9,r,r,.006,rand()>.5?0xffe6ae:0xc2cef6,6,3)
   }
   cielo.mesh(world);
   const luna=new Model(2);
   luna.ball(0,0,0,.51,.51,.025,0xffe7b5,48,20);
   for(const [x,y,r] of [[-.19,.18,.093],[-.29,.04,.05],[.21,-.18,.117],[.07,-.29,.061]])
     luna.ball(x,y,.023,r,r,.003,0xffdbac,16,6);
   const moon=luna.mesh(world,1.9,2.1,-8);
   const casas=new Model(2);
   for(let fila=0;fila<3;fila++){
     const z=-7+fila*2.17;
     for(let x=-10;x<10;){
       const w=.85+rand()*1.28,top=(-.22-.62*fila)+.69*(rand()-.54),cx=x+w/2;
       const tinta=[0x49517b,0x313961,0x1e2846][fila];
       casas.wall(cx,top-3,z,w,6,.21,tinta);
       casas.wall(cx,top,z+.11,w+.016,.055,.085,[0x656389,0x4b4c70,0x383c5b][fila]);
       const ch=x+w*.74;
       casas.wall(ch,top+.102,z,.154,.21,.151,tinta);
       casas.wall(ch,top+.218,z,.188,.041,.164,tinta);
       if(rand()>.49){
         casas.wall(cx,top+.22,z,.012,.48,.012,tinta);
         for(let j=0;j<3;j++)casas.wall(cx+.031*j,top+.42-j*.05,z,.24-.05*j,.012,.012,tinta)
       }
       for(let u=x+.17;u<x+w-.115;u+=.294)for(let y=top-.209;y> -3;y-=.39){
         const luz=rand();
         casas.wall(u,y,z+.113,.126,.189,.014,luz>.87?0xffcf88:luz>.71?0xb78679:luz>.61?0xf8a96d:0x1a2342);
         if(luz>.61)casas.wall(u,y,z+.122,.012,.189,.009,0x584564);
         if(fila>0&&luz>.65)casas.wall(u,y-.102,z+.123,.165,.02,.034,tinta)
       }
       x+=w
     }
   }
   casas.mesh(world);
   const hierro=0x20243a,laton=0xd09654;
   const marco=new Model(0),baranda=new Model(0);
   // Cerámica, umbral y barandilla del balcón.
   marco.wall(0,-1.02,.66,4,.09,2.35,0x39263a);
   for(let fila=0;fila<3;fila++)for(let i=-3;i<=3;i++)
     marco.wall(i*.304,-.994,.067+fila*.298,.30,.087,.294,[0xb46248,0xb86c50,0xc57754,0xb3624b][Math.floor(rand()*4)],.004);
   marco.wall(0,-.971,1.36,4,.09,1.2,0xa87555);
   for(let i=0;i<3;i++)marco.wall(0,-.92+i*.008,.803+i*.033,2.05,.066,.032,0xe6cfb2,.004);
   for(const d of [-1,1]){
     marco.wall(d*1.05,.47,.389,.15,3.05,.85,0xb7a69d);
     marco.wall(d*.966,-.894,.395,.034,.11,.828,0x8c4d3e,.005);
     marco.wall(d*3.35,.5,.84,4.81,3.52,.092,0x88797a);
     marco.wall(d*.976,.53,.84,.079,3.08,.14,0xe6c6a4,.013);
     marco.wall(d*.931,.53,.84,.02,3.08,.081,0x543d3a);
     baranda.wall(.953*d,-.47,0,.052,.96,.066,hierro,.009);
   }
   baranda.wall(0,-.028,0,1.94,.056,.098,hierro,.012);
   baranda.wall(0,-.012,.045,1.94,.006,.012,laton);
   for(const y of [-.106,-.777,-.847])baranda.wall(0,y,0,1.94,.019,.032,hierro,.005);
   for(let i=-6;i<=6;i++){
     const x=i*.152;
     baranda.cyl(x,-.45,0,.009,.82,hierro,7);
     for(const y of [-.738,-.151])baranda.cyl(x,y,0,.018,.024,0x9b6742,8);
     for(const d of [-1,1]){
       const p=[x,-.319,0],q=[x+d*.076,-.454,0],r=[x,-.59,0];
       baranda.rod(p,q,.006,.006,hierro,6).rod(q,r,.006,.006,hierro,6)
     }
     baranda.ball(x,-.454,0,.018,.028,.018,laton,8,6)
   }
   baranda.mesh(world);
   for(let j=0;j<marco.p.length;j+=3){
     const x=abs(marco.p[j]),y=marco.p[j+1],z=marco.p[j+2];
     const luz=.66+.25*ease(-.15,.85,z)+.12*ease(-.91,.73,y);
     const borde=1-.28*(ease(.86,.97,x))*(1-ease(-.96,-.73,y));
     marco.c[j]*=luz*borde;marco.c[j+1]*=luz*borde;marco.c[j+2]*=borde
   }
   marco.mesh(world);
   // El contraplano se asoma al rincón del salón junto al sofá.
   const dentro=group(world);
   if(sofa){
     const copia=sofa.clone();
     // Al cerrar el balcón se liberan sólo las geometrías de esta toma.
     copia.traverse(o=>{if(o.isMesh)o.geometry=o.geometry.clone()});
     copia.visible=true;copia.position.set(-.19,-.925,3.575);copia.rotation.y=PI;
     dentro.add(copia)
   }
   const interior=new Model(0);
   interior.wall(2.07,.6,2.4,.09,3.1,3.14,0xb8a195);
   interior.wall(2,-.87,2.4,.07,.109,3.14,0x825342);
   interior.wall(.48,.52,3.88,3.1,3.1,.07,0x736376);
   const paso=.22/13;
   for(let i=-4;i<9;i++)for(let j=0;j<12;j++){
     const x=.22*i,z=.895+.22*j;
     const tabla=(a,b,w,d,color)=>{
       const k=interior.vert(x+a*paso,-.925,z+b*paso,color);
       interior.vert(x+(a+w)*paso,-.925,z+b*paso,color);
       interior.vert(x+(a+w)*paso,-.925,z+(b+d)*paso,color);
       interior.vert(x+a*paso,-.925,z+(b+d)*paso,color);interior.face(k,k+1,k+2,k+3)
     };
     const tono=()=>[0xad7650,0x935e40,0xb57b56,0xaa7044][Math.floor(rand()*4)];
     tabla(5,5,3,3,0x41232b);
     for(let k=0;k<3;k++){
       const h=5/3,u=k*h;
       tabla(5,u,8,h,tono());tabla(0,8+u,8,h,tono());
       tabla(u,0,h,8,tono());tabla(8+u,5,h,8,tono())
     }
   }
   interior.mesh(dentro);
   const bombillas=[];
   const guirnalda=new Model(2);
   let prev;
   for(let i=-14;i<=14;i++){
     const x=i*.068,y=.944-.13*abs(cos(i*.25));
     if(prev)guirnalda.rod(prev,[x,y,.9],.003,.003,0x744932,5);
     prev=[x,y,.9];
     if(i%2===0){
       guirnalda.cyl(x,y-.009,.9,.008,.02,0xc18a58);
       guirnalda.ball(x,y-.026,.9,.012,.015,.012,0xfff0b5,8,5);
       bombillas.push(vec(x,y-.026,.9))
     }
   }
   const luces=guirnalda.mesh(world);
   const tela=new Model(2);
   for(let i=0;i<50;i++)tela.wall((i-24.5)*.039,1,.758,.039,2,.014,[0x606d94,0x7787a9,0x6a779d][i%3]);
   tela.wall(0,.01,.77,1.96,.028,.031,0xc7b6ac);
   const estor=tela.mesh(world);
   // En la despedida se reutiliza el mismo balcón, sin preparar el palomar.
   if(juego.salida){
     estor.visible=false;
     return {world,moon,bombillas}
   }
   // Cada ala tiene una parte plegada y una hilera de rémiges que se abre en vuelo.
   function paloma(id){
     const root=group(world),torso=group(root),cabeza=group(torso,0,.216,.066);
     root.scale.setScalar(1.12);
     const plumas=new Model(0),alas=[],patas=[];
     plumas.ball(0,.137,0,.088,.084,.144,(x,y,z)=>y<.18?0xd4d8ea:0x9ca9c9,21,14,-.024);
     plumas.ball(0,.172,.07,.081,.094,.084,(x,y,z)=>y<-.49?0xc7c8de:y<-.19?0x655484:y<.38?0x347980:0x41486a,24,18);
     for(let i=-2;i<=2;i++)
       plumas.wall(i*.019,.104,-.136,.032,.016,.133,0x45496a,.007,-i*.077,-.19);
     plumas.mesh(torso);
     const cara=new Model(0);
     cara.ball(0,.047,.01,.062,.066,.068,0x535f83,22,16);
     cara.rod([0,.034,.061],[0,.018,.119],.021,.003,0x252034);
     cara.ball(0,.044,.08,.019,.012,.019,0xeee9d9);
     for(const d of [-1,1]){
       cara.ball(d*.049,.055,.05,.016,.017,.016,0xf5a33d);
       cara.ball(d*.053,.055,.055,.012,.013,.013,0x13182b);
       cara.ball(d*.057,.062,.064,.005,.005,.005,0xfff7cd,8,5);
       const ala=group(torso,d*.066,.171,.035);
       const plegada=new Model(0);
       plegada.ball(d*.005,-.022,-.055,.028,.058,.127,(x,y,z)=>z<-.65?0x474866:z<-.45||z<-.08&&z>-.23?0x343753:0xa8b5d4,18,14,-.03);
       plegada.mesh(ala);
       const vuelo=group(ala);
       const remo=new Model(0);
       remo.ball(d*.072,0,-.031,.109,.021,.076,0xa1adcc);
       for(let i=0;i<8;i++){
         const a=i/7;
         remo.rod([d*.063,0,-.09+a*.09],[d*(.105+.185*a),.008,-.187+.18*a],.022,.008,i%2?0x596884:0x657595,7)
       }
       remo.mesh(vuelo);alas.push({d,ala,vuelo});
       const pata=group(root,d*.033,.071,.038);
       const pie=new Model(0);
       pie.rod([0,0,0],[0,-.062,-.017],.006,.005,0xcd5855,8);
       for(let j=-1;j<=1;j++)pie.rod([0,-.062,-.017],[j*.018,-.068,.022],.005,.003,0xf18065,6);
       pie.mesh(pata);patas.push(pata)
     }
     cara.mesh(cabeza);
     const sombra=new Model(2).ball(0,0,0,.098,.002,.04,0x141627,16,5).mesh(world);
     let last=0,giro=0;
     function poner(x,y,z,vuelo,alzar,replegar,t,dt,mirar=0,extension=1){
       root.visible=sombra.visible=true;
       const dx=sat((x-last)/dt,-1,1);last=x;
       const paso=abs(dx)*replegar*(1-vuelo),ritmo=sin(t*22+id*1.8);
       giro=mix(giro,mirar||dx*1.01,1-Math.exp(-dt*12));
       root.position.set(x,y,z);root.rotation.y=giro;
       sombra.position.set(x,.002,0);sombra.scale.setScalar(max(0,1-y*6));
       torso.position.y=-(.052-.024*paso)*replegar+.023*alzar+.003*sin(t*3+id)+.006*paso*abs(ritmo);
       torso.rotation.x=-.14*alzar+.104*vuelo;
       cabeza.rotation.y=.57*sin(t*1.87+id*5.29)+.15*sin(t*4.3+id);
       cabeza.rotation.x=.14*sin(2.4*t+id)-.12*alzar;
       cabeza.position.z=.066+.014*paso*ritmo;
       for(const {ala,d,vuelo:alaAbierta} of alas){
         ala.rotation.z=d*(vuelo*(.17+.92*sin(22*t+id*.41))+.09*alzar);
         alaAbierta.visible=vuelo>.02;alaAbierta.scale.x=max(.001,vuelo*extension);alaAbierta.scale.z=max(.001,vuelo)
       }
       patas.forEach((p,i)=>{
         p.rotation.x=-(i===1?1.26*alzar:0)+paso*.4*ritmo*(i===0?1:-1)+vuelo*.51;
         p.visible=replegar<.98||paso>.12
       })
     }
     return {root,sombra,poner,pata:patas[1]}
   }
   const aves=puestos.map((_,i)=>paloma(i));
   const papel=group(world);
   const rollo=new Model(0);
   rollo.rod([-.068,0,0],[.068,0,0],.021,.021,0xffdf9a,24);
   for(const d of [-1,1]){
     rollo.rod([d*.068,0,0],[d*.069,0,0],.015,.015,0x8b5133,22);
     rollo.rod([d*.069,0,0],[d*.07,0,0],.012,.012,0xffde9d,22);
     rollo.rod([d*.07,0,0],[d*.071,0,0],.009,.009,0x573021,22);
     const a=d*.055;
     rollo.rod([a,0,0],[a+.002,0,0],.0213,.0213,0xc28844,20)
   }
   rollo.mesh(papel);
   const rojo=0xf42731,lazo=new Model(2);
   lazo.rod([-.007,0,0],[.007,0,0],.022,.022,0xd7162e,20);
   for(const d of [-1,1]){
     let p=[0,.013,.018];
     for(let i=1;i<=16;i++){
       const a=PI*i/8,q=[d*.022*(1-cos(a)),.013+.011*sin(a)+.008*(1-cos(a)),.018];
       lazo.rod(p,q,.003,.003,rojo,6);p=q
     }
   }
   lazo.ball(0,.013,.018,.009,.008,.007,0xb71129);
   lazo.mesh(papel);
   let hilo=group(papel,.001,.012,.021);
   const flecos=[];
   for(let i=0;i<9;i++){
     flecos.push(hilo);
     new Model(2).rod([0,0,0],[0,-.017,0],.003,.0027,rojo,6).mesh(hilo);
     hilo=group(hilo,0,-.016,0)
   }
   const sombraPapel=new Model(2).ball(0,0,0,.089,.001,.029,0x713534).mesh(world);
   world.add(cat.base);cat.base.visible=true;cat.base.rotation.y=PI;
   const marca=new Model(2).ball(0,0,0,.20,.001,.30,0x6b473e).mesh(world,0,-.922,1.35);
   const ctx=$('#aurora').getContext('2d');
   function glow(point,r,alpha,W,H,color='255,187,78'){
     const v=point.clone().project(cam);
     const x=(v.x+1)*W/2,y=(1-v.y)*H/2;
     if(v.z>1||x<-r||y<-r||x>W+r||y>H+r)return;
     const gr=ctx.createRadialGradient(x,y,0,x,y,r);
     gr.addColorStop(0,'rgba('+color+','+alpha+')');
     gr.addColorStop(1,'rgba('+color+',0)');
     ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,r*2,r*2)
   }
   // El reflejo se limita al paño de cristal entre el carril y el marco.
   // Tanto la huella como el brillo de contacto se proyectan sobre ese plano.
   function reflejo(W,H,u,tiempo){
     const proy=(x,y)=>{
       const v=vec(x,y,.842).project(cam);
       return [(v.x+1)*W/2,(1-v.y)*H/2]
     };
     const esquina=proy(.919,-.873),base=proy(.25,-.873),alto=proy(.919,.65);
     const borde=(x)=>esquina[1]+(x-esquina[0])*(base[1]-esquina[1])/(base[0]-esquina[0]);
     const lateral=y=>esquina[0]+(y-esquina[1])*(alto[0]-esquina[0])/(alto[1]-esquina[1]);
     const contacto=proy(.602,-.69);
     const r=abs(contacto[1]-proy(.602,-.59)[1]);
     ctx.save();ctx.globalAlpha=u;
     ctx.beginPath();ctx.moveTo(-2,-2);ctx.lineTo(lateral(-2),-2);
     ctx.lineTo(...esquina);ctx.lineTo(-2,borde(-2));ctx.closePath();ctx.clip();
     const tinte=ctx.createLinearGradient(0,0,esquina[0],0);
     tinte.addColorStop(0,'#69caff11');tinte.addColorStop(.63,'#7ec8fa33');
     tinte.addColorStop(.95,'#8bd3ff27');tinte.addColorStop(1,'#e2ffff10');
     ctx.fillStyle=tinte;ctx.fillRect(0,0,W,H);
     const x=contacto[0],y=contacto[1];
     const luz=ctx.createLinearGradient(x-3*r,y-r,x+.5*r,y-2.55*r);
     for(const [k,c] of [[0,0],[.28,.03],[.281,.19],[.48,.08],[.481,0],[.54,0],[.542,.26],[.59,.18],[.591,.015],[1,0]])
       luz.addColorStop(k,'rgba(194,234,255,'+c+')');
     ctx.fillStyle=luz;ctx.fillRect(0,0,W,H);
     ctx.strokeStyle='#c2edff91';ctx.lineWidth=1.5;
     ctx.beginPath();ctx.moveTo(...esquina);ctx.lineTo(0,borde(0));ctx.stroke();
     // Breve vaho de la almohadilla tras los dos toques.
     for(const instante of gesto.toques){
       const desde=tiempo-instante;
       if(desde<0||desde>2.65)continue;
       const pulso=1-ease(0,.37,desde);
       ctx.globalAlpha=u;
       glow(vec(.602,-.69,.842),r*1.72,.38*pulso,W,H,'191,227,255');
       ctx.globalAlpha=u*.54*(1-ease(.26,2.65,desde));
       ctx.fillStyle='#d5f4ff';
       ctx.save();ctx.translate(x,y);ctx.transform(.52,-.12,0,1,0,0);
       for(const [dx,dy,w,h] of [[0,.09,.36,.25],[-.38,-.16,.11,.15],[-.13,-.34,.116,.18],[.13,-.34,.116,.18],[.38,-.16,.11,.15]]){
         ctx.beginPath();ctx.ellipse(dx*r,dy*r,w*r,h*r,dx*.8,0,2*PI);ctx.fill()
       }
       ctx.restore()
     }
     ctx.restore()
   }
   let giro=0;
   function frame(dt,reloj,W,H){
     const {fase,t,p,etapa,indice,numero,elegida,fila}=juego.avanzar(dt);
     const entrando=fase==='llegada',buscando=fase==='vuelo',fallo=fase==='fallo';
     const final=fase==='caida'||fase==='suelo';
     const tiempo=fase==='suelo'?gesto.espera+t:final?t:0;
     const abrirEncuadre=ease(5.18,6.98,tiempo);
     const abrir=entrando&&motion?ease(0,1.34,t):1;
     const vuelos=buscando?aves.map((_,id)=>Palomar.vuelo(etapa,id,p)):null;
     const aire=vuelos?vuelos.reduce((sum,v)=>sum+v.aire,0)/aves.length:0;
     const abrirPlano=!buscando?0:etapa.tipo==='ocultar'?ease(0,1,p):etapa.tipo==='parar'?1-ease(0,1,p):1;
     const luzY=.362*abrirPlano;
     luces.position.y=luzY;
     estor.position.y=mix(-.92,1.09,abrir)+luzY;
     const foco=entrando&&motion&&numero===1?ease(.8,2.01,t)*(1-ease(2.94,4.14,t)):0;
     const suelta=tiempo>=1.15;
     const n=indice;
     const mostrar=entrando?ease(1.47,1.94,t):fase==='lista'?1:fallo?ease(.42,.66,t):final?1:
       fase==='acierto'?ease(0,.3,t):etapa?.tipo==='ocultar'?1-ease(0,.8,p):0;
     const ocultar=buscando||fase==='elegir'||fallo||fase==='acierto'||final;
     // Platón sigue el aleteo más alto. Al pedir una respuesta la mirada
     // vuelve al centro, independientemente de dónde haya quedado la nota.
     let mirada=fase==='elegir'||buscando?0:puestos[n],altura=0;
     if(fallo){
       mirada=mix(puestos[elegida],puestos[n],ease(.4,.8,t));
       altura=1.36*ease(.76,1.6,t)
     }else if(buscando){
       const seguir=etapa.altas[0];
       if(seguir!==undefined){
         mirada=vuelos[seguir].x;
         altura=vuelos[seguir].y
       }else altura=aire*.78
     }
     aves.forEach(({root,sombra,poner},id)=>{
       const i=fila?.[id]??id;
       let x=puestos[i],y=0,z=0,ala=0,orientacion=0;
       root.visible=sombra.visible=false;
       const levantar=fallo&&i===elegida?ease(0,.2,t)*(1-ease(.38,.62,t)):i===n?mostrar:0;
       if(entrando){
         const inicio=i===indice?.58:(numero===1?3.02:1.04)+[.28,.85,.58,.04,1.17][i];
         if(t<inicio)return;
         const a=1-sat((t-inicio)/.99);
         x+=(i%2===0?-1:1)*.86*a*a;y=.97*a**1.45;z=-.67*a;
         ala=ease(0,.33,a);
         if(t<2.8)mirada=x
       }else if(buscando){
         ({x,y,z,ala,giro:orientacion}=vuelos[id])
       }else if(fallo){
         // La elegida arranca primero. Las demás la siguen en abanico.
         const a=sat((t-.58-.069*abs(elegida-i))/1.28);
         if(a===1)return;
         const lado=i===2 ? .32 : (i-2)*.49;
         ala=ease(0,.13,a);
         x+=lado*1.94*a*a;
         y=3.64*a**1.52;
         z=-1.42*a;
         orientacion=(lado<0?-1:1)*(PI-.7*abs(lado))*ease(0,.35,a)
       }else if(final){
         const a=sat((tiempo-1.02-abs(n-i)*.066)/1.01);
         if(a===1)return;
         ala=ease(0,.18,a);x+=(i-2)*.49*a*a;
         y=1.57*a**1.26;z=-.78*a;orientacion=(i-2)*a
       }
       // Al salir en formación pliegan las puntas hasta tener espacio.
       let extension=1;
       if(buscando)for(const otro of vuelos){
         if(otro===vuelos[id])continue;
         const espacio=Math.hypot(x-otro.x,1.66*(y-otro.y),z-otro.z);
         extension=min(extension,.32+.68*ease(.34,.72,espacio))
       }
       poner(x,y,z,ala,levantar,ocultar?1-levantar:0,reloj,dt,orientacion,extension)
     });
     // Hasta el salto, la posición del rollo sale del hueso de la pata.
     const portadora=aves[fila?fila.indexOf(n):n];
     papel.visible=suelta||(mostrar>.13&&portadora.root.visible);
     const suelo=ease(2.46,2.75,tiempo);
     const rodar=1-(1-sat((tiempo-2.42)/1.85))**2;
     if(!suelta){
       const atada=portadora.pata;
       papel.position.copy(atada.localToWorld(vec(.011,-.062,.019)));
       papel.rotation.set(0,0,-.18+.06*sin(reloj*3));
       papel.scale.setScalar(mostrar)
     }else{
       const u=sat((tiempo-1.15)/1.27);
       const rebote=tiempo-2.42;
       const h=rebote>0?.068*abs(sin(rebote*10))*Math.exp(-rebote*3.6):0;
       papel.position.set(mix(puestos[n]+.04,.56,u)+.293*rodar,mix(.09,-.928,u*u)+h,.117+.215*u+.363*rodar);
       papel.rotation.set(u*PI*4+rodar*(PI*6-.89),.68*rodar,-.18*(1-u)+.81*sin(u*PI*2),'YXZ');
       papel.scale.setScalar(1);mirada=papel.position.x
     }
     if(fase==='suelo'&&g.notaRecogida)papel.visible=false;
     sombraPapel.visible=suelta&&papel.visible;
     sombraPapel.position.set(papel.position.x,-.949,papel.position.z);
     sombraPapel.rotation.y=papel.rotation.y;
     sombraPapel.scale.setScalar(max(0,1-(papel.position.y+.928)*2));
     flecos.forEach((f,i)=>{
       const ondeo=(i===0?.81:.066)*sin(reloj*4.6-.41*i)+.092;
       f.rotation.z=mix(ondeo,i===0?-1.17:-.043,suelo);
       f.rotation.x=i===0?.18*suelo:0
     });
     const salto=ease(.63,1.06,tiempo)*(1-ease(1.13,1.68,tiempo));
     const seguir=ease(1.38,3.8,tiempo);
     // Durante el plano detalle, Platón se acerca al lado derecho del estor.
     const acercar=ease(3.35,5.24,tiempo),pasos=ease(5.24,6.98,tiempo);
     const mirar=ease(8.92,9.73,tiempo)-ease(10.98,11.49,tiempo)+ease(12.29,12.95,tiempo);
     const espera=fase==='suelo'&&motion?(t+2)%8.6:0;
     const ojos=mirar-ease(6,6.62,espera)+ease(7.51,8.19,espera);
     const voz=ease(gesto.miau,gesto.miau+.18,tiempo)*(1-ease(gesto.miau+.62,gesto.miau+1,tiempo));
     const inclinar=ojos*(.036*sin(reloj*1.63)-.15*ease(9.63,10.05,tiempo)+.22*ease(11.93,12.92,tiempo));
     const pata=gesto.toques.reduce((total,t0)=>total+ease(t0-.27,t0,tiempo)*(1-ease(t0+.11,t0+.38,tiempo)),0);
     const girar=ease(9.03,9.81,tiempo);
     const andar=.44*sin(PI*pasos)+.28*sin(PI*girar);
     cat.base.position.set(mix(-.046+.175*seguir,.697,acercar),-.924+.264*salto,1.36-.064*salto+.46*acercar-.514*pasos+.074*girar);
     marca.position.x=cat.base.position.x;marca.position.z=cat.base.position.z;
     cat.base.rotation.y=PI+mix(-.1-.32*seguir,0,acercar)+.46*girar;
     marca.rotation.y=cat.base.rotation.y;
     cat.animate(reloj,dt,andar,0,false,0);
     giro=mix(giro,-sat(mirada,-.9,.9)*.78,1-Math.exp(-7*dt));
     cat.vigilar(giro,-.36-.29*altura+.99*seguir,salto,reloj,
       etapa?.tipo==='parar'&&motion?sin(p*PI*3)*sin(p*PI)*.22:0);
     // El encuadre se define en metros de barandilla, también en horizontal.
     const proporcion=W/H;
     const baja=ease(1.25,2.67,tiempo),cerca=ease(2.28,4.52,tiempo);
     const distancia=mix(3.21,1.39,foco);
     const finX=.62,finZ=.981;
     const alto=max(1.67+.46*abrirPlano,(1.94+.10*abrirPlano)/proporcion);
     const ancho=mix(alto*proporcion,max(.74,.82*proporcion),foco);
     const paneo=motion?(.31*abrirPlano+.18*aire):.28*abrirPlano;
     const centro=mix(-min(.12,alto*.051)+paneo,.136,foco);
     const punto=vec(foco*puestos[indice],centro,0);
     const ojo=vec(foco*puestos[indice],mix(.19,.14,foco),distancia);
     const giroCam=ease(.89,2.13,tiempo);
     ojo.lerp(vec(-.54,.56,1.42),giroCam);
     punto.lerp(vec(mix(puestos[indice],.56,sat((tiempo-1.15)/1.27)),papel.position.y,papel.position.z),giroCam);
     ojo.lerp(vec(finX,-.43,finZ),cerca);
     ojo.z-=.258*sin(cerca*PI);
     punto.lerp(vec(.826,-.918,.697),cerca);
     const primerPlano=motion?(ease(8.78,9.98,tiempo)-ease(10.67,11.66,tiempo)):0;
     ojo.lerp(vec(-.51+.23*primerPlano,-.35-.063*primerPlano,1.21),abrirEncuadre);
     punto.lerp(vec(.684-.124*primerPlano,-.601+.151*primerPlano,1.008+.021*girar+.107*primerPlano),abrirEncuadre);
     const conjunto=max(.945,1.01*proporcion),retrato=max(.663,.76*proporcion);
     const campo=mix(mix(mix(ancho,max(1.72,1.32*proporcion),baja),max(.51,.42*proporcion),cerca),
       mix(conjunto,retrato,primerPlano),abrirEncuadre);
     if(abrirEncuadre>0)cat.pedir(ojo,papel.position,ojos,pata,inclinar,voz);
     cam.position.copy(ojo);cam.lookAt(punto);cam.zoom=1;
     cam.fov=360/PI*Math.atan(campo/(2*ojo.distanceTo(punto)*proporcion));
     cam.updateProjectionMatrix();cam.updateMatrixWorld();
     moon.position.set(2.06,max(1.58,max(1.67,1.94/proporcion)*.59),-8);
     ctx.clearRect(0,0,W,H);
     ctx.globalCompositeOperation='lighter';
     if(abrir>.93&&tiempo<1.6)glow(moon.position,min(W,H)*.24,.15*ease(.93,1,abrir)*(1-ease(1,1.6,tiempo)),W,H,'255,199,136');
     if(tiempo<1.28)for(const bulb of bombillas)glow(vec(bulb.x,bulb.y+luzY,bulb.z),min(W,H)*.093,.39,W,H);
     if(papel.visible){
       const calidez=abrirEncuadre*(1-ojos);
       glow(papel.position,min(W,H)*(.092+.17*cerca-.118*abrirEncuadre),.14+.11*calidez+.047*sin(reloj*4),W,H)
     }
     ctx.globalCompositeOperation='source-over';
     if(abrirEncuadre>.78)reflejo(W,H,ease(.78,1,abrirEncuadre),tiempo);
     if(fase==='elegir'){
       for(const [i,x] of puestos.entries()){
         const at=vec(x,.115,0).project(cam);
         const b=juego.botones[i];
         b.style.left=(1+at.x)*50+'%';b.style.top=(1-at.y)*50+'%';
         b.style.width=(.337*W/ancho)+'px';b.style.height=(.368*W/ancho)+'px'
       }
     }
   }
   function dispose(){world.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
   return {world,frame,dispose}
 }
 return {crear}
})();

function aleteoPalomas(){
  if(!audio||!sound)return;
  const len=Math.floor(audio.sampleRate*.48),pulso=audio.createBuffer(1,len,audio.sampleRate);
  const v=pulso.getChannelData(0);let r=0;
  for(let j=0;j<len;j++){
    const x=j/len;r=.83*r+.17*(2*Math.random()-1);
    v[j]=r*.36*Math.sin(Math.PI*x)*Math.sin(3*Math.PI*x)**4
  }
  const fuente=audio.createBufferSource();fuente.buffer=pulso;fuente.connect(master);fuente.start()
}

function balcon(){
 const {total}=Palomar;
 play.innerHTML=`<section class="scene fill balcony"><nav class="goSalon">${circle('discWalk','back','Volver al salón')}</nav>
 <div id="immersive"></div><div class="nightEdge"></div>
 <div class="constelacion" role="status">${ico('sparkle').repeat(total)}</div>
 <div id="perchas">${Palomar.puestos.map((_,i)=>`<button aria-label="Paloma ${i+1} desde la izquierda" hidden></button>`).join('')}</div>
 <footer class="actions"></footer></section>`;
 const ui=$('.balcony'),botones=[...ui.querySelectorAll('#perchas button')];
 const acciones=ui.querySelector('footer'),estrellas=ui.querySelector('.constelacion');
 let numero=g.mensajera?total:g.palomar?.numero||1,indice=g.palomar?.indice??2,elegida=-1;
 let plan=Palomar.ronda(numero,indice);
 let fase,t=0,k=0,fila=null;
 const paso=()=>plan.tramos[k];
 // La escena se queda en silencio. Un toque recupera la navegación.
 let timerMandos;
 function mandos(activar){
   clearTimeout(timerMandos);
   document.body.classList.toggle('verMandos',activar);
   if(activar)timerMandos=setTimeout(()=>mandos(false),4200)
 }
 ui.addEventListener('click',e=>{
   if(!e.target.closest('button')&&(fase==='caida'||fase==='suelo'))
     mandos(!document.body.classList.contains('verMandos'))
 });
 function teclado(e){
   if(e.key==='Tab'&&(fase==='caida'||fase==='suelo'))mandos(true)
 }
 document.addEventListener('keydown',teclado);
 function mando(etiqueta,icono,fn){
   const b=document.createElement('button');b.className='circle';b.setAttribute('aria-label',etiqueta);
   b.innerHTML=ico(icono);b.onclick=()=>{if(!dialog.open){init();fn()}};acciones.appendChild(b)
 }
 function pasar(nueva){
   fase=nueva;t=0;
   document.body.classList.toggle('mirada',fase==='caida'||fase==='suelo');
   if(fase!=='suelo')mandos(false);
   ui.dataset.fase=fase;acciones.replaceChildren();
   const ganadas=numero-1+Number(['acierto','caida','suelo'].includes(fase));
   [...estrellas.children].forEach((el,i)=>{
     el.classList.toggle('llena',i<ganadas);
     el.classList.toggle('actual',i===numero-1)
   });
   solucionTemporal=['llegada','lista','vuelo','elegir','acierto'].includes(fase)?()=>{numero=total;pasar('caida')}:null;
   estrellas.setAttribute('aria-label',fase==='elegir'?'Elige la paloma del hilo rojo':
      fase==='fallo'?'Las palomas se van. Vuelves al salón':fase==='suelo'?'Platón mira la nota al otro lado del cristal y vuelve a mirarte':ganadas===total?'La nota cae al balcón':'Ronda '+numero+' de '+total);
   botones.forEach(b=>b.hidden=fase!=='elegir');
   if(fase==='llegada')Surco.play('miau',.55);
   if(fase==='lista'){k=0;fila=null}
   if(fase==='elegir')tone(81,.4,.055);
   if(fase==='fallo'){
     // Guardar al tocar, incluso si se cierra la pestaña durante la huida.
     // Perder una repetición voluntaria no borra una victoria anterior.
     if(!g.mensajera)delete g.palomar;
     g.page='explore';save();
     tone(56,.63,.11)
   }
   if(fase==='acierto'||fase==='caida')chime(1);
   if(fase==='caida'){
     g.mensajera=true;g.palomar={numero,indice};g.caidaPendiente=true;save()
   }
   if(fase==='suelo'){
     if(g.caidaPendiente){delete g.caidaPendiente;save()}
     Oriente.balcon();
     acciones.innerHTML=volverSalon();
     if(!Libre.activo&&!test){mandos(true);return}
     mando('Ver la caída','play',()=>pasar('caida'));
     mando('Volver a jugar','reset',()=>{
       numero=1;indice=2;fila=null;
       plan=Palomar.ronda(numero,indice);pasar('llegada')
     })
   }
 }
 botones.forEach((b,i)=>b.onclick=()=>{
   if(fase!=='elegir'||dialog.open)return;
   init();elegida=i;
   if(i===indice)pasar(numero===total?'caida':'acierto');else pasar('fallo')
 });
 function avanzar(dt){
   const antes=t;
   t+=dt*(fase==='vuelo'&&!motion?.72:1);
   const al=s=>antes<s&&t>=s;
   if(fase==='llegada'){
     if(al(.83)||al(3.35)||al(4.02))aleteoPalomas();
     if(t>=(numero===1?5.28:3.34)||!motion)pasar('lista')
   }else if(fase==='lista'){
     if(t>=1.48)pasar('vuelo')
   }else if(fase==='vuelo'){
     if(t>=paso().segundos){
       // Conservar la fracción de fotograma sobrante para que el ritmo
       // sea el mismo en pantallas de 30, 60 o 120 Hz.
       t-=paso().segundos;fila=paso().hasta;indice=fila[plan.inicio];k++;
       if(!paso())pasar('elegir');
       else if(paso().tipo!=='parar')aleteoPalomas()
     }
   }else if(fase==='fallo'){
     if(al(.57)||al(.82)||al(1.14))aleteoPalomas();
     if(al(2.35))queueMicrotask(()=>{if(ui.isConnected)leavePuzzle()})
   }else if(fase==='acierto'&&t>=.82){
     numero++;
     if(!g.mensajera){g.palomar={numero,indice};save()}
     plan=Palomar.ronda(numero,indice);pasar('lista')
   }else if(fase==='caida'){
     if(al(.94)){aleteoPalomas();tone(35,.33,.23);tone(48,.17,.12)}
     if(al(1.34))aleteoPalomas();
     if(al(2.42))tone(68,.42,.085);
     if(al(4.32)){chime(1);Tele.sincronizar()}
     if(gesto.toques.some(al)){tone(97,.112,.12);tone(78,.096,.073,0,'triangle')}
     if(al(gesto.miau))Surco.play('miau',.95);
     if(t>=gesto.espera)pasar('suelo')
   }
   // Si Ana recoge la nota con la escena aún abierta, dejar acabar el plano
   // y mantener la salida a la vista sin volver a ofrecer la repetición.
   if(fase==='suelo'&&g.notaRecogida&&document.body.classList.contains('mirada')){
     acciones.querySelectorAll('.circle').forEach(b=>b.remove());
     estrellas.setAttribute('aria-label','El balcón está vacío');
     mandos(false);
     document.body.classList.remove('mirada')
   }
   const etapa=fase==='vuelo'?paso():null;
   return {fase,t,p:etapa?t/etapa.segundos:0,etapa,indice,numero,elegida,fila}
 }
 // Volver al rincón enseña la nota. Si se interrumpió la caída, terminarla.
 pasar(!g.mensajera?'llegada':g.caidaPendiente||test?'caida':'suelo');
 registerExit();
 const stop=Casa.start('balcon',{avanzar,botones});
 if(!g.mensajera&&numero===1)Platon.comentar('palomas');
 cleanup=()=>{
   mandos(false);document.body.classList.remove('mirada');
   document.removeEventListener('keydown',teclado);
   stop();unregisterExit()
 }
}
