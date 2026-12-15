'use strict';
// Dos planos entre el patio de los Uffizi y Santa Croce.
const Interiores=(()=>{
 const {sin,cos,PI,abs,max,min,atan2}=Math,TAU=PI*2;
 const duracion=6.4;
 // Botticelli, La nascita di Venere. Reproducción de dominio público.
 // https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg
 const venus=new Image();
 function crear({M,Model,group,vec,ease,mix,sat},Obra,cat,cam){
  const mundo=new M.Scene(),sala=group(mundo),local=group(mundo);
  mundo.background=new M.Color(0x513039);
  const oro=0xe6a13b,miel=0xffce65,marfil=0xfff0cc,roble=0x663124,
    sombra=0x321f28,oliva=0x35513f,tomate=0xc32c21,vino=0x8c1f33,
    blanco=[1,.94,.79],fuego=[1,.81,.41],pasta=[1,.78,.28];
  if(!venus.src)venus.src='venus.jpg';
  let semilla=453;
  const rand=()=>((semilla=semilla*16807%2147483647)/2147483647);
  const animaciones=[],luces=[],petalos=[];
  const esfera=(m,x,y,z,r,c)=>m.ball(x,y,z,r,r,r,c,9,6);
  // Pequeñas cintas de sección triangular para los nidos de pasta.
  function hilo(m,forma,n,g,c){
    for(let i=0;i<=n;i++){
      const [x,y,z]=forma(i/n),k=m.vert(x-g,y,z,c);
      m.vert(x+g,y,z,c);m.vert(x,y+g,z-g,c);
      if(i)for(let j=0;j<3;j++){
        const a=k+j,b=k+(j+1)%3;m.face(a-3,b-3,b,a)
      }
    }
  }
  function botella(m,x,y,z){
    m.cyl(x,y+.12,z,.057,.24,oliva,9);
    m.cyl(x,y+.265,z,.057,.06,oliva,9,.022);
    m.cyl(x,y+.35,z,.022,.12,oliva,8);
    m.cyl(x,y+.409,z,.025,.042,vino,8);
    m.cyl(x,y+.13,z,.059,.11,marfil,9);
    m.cyl(x,y+.125,z,.06,.04,tomate,9)
  }
  function ambiente(){
    const m=new Obra();
    for(let i=-14;i<=14;i++)for(let j=-5;j<7;j++)
      m.wall(i*.63,-.04,.63*j,.621,.08,.622,(i+j)%2?0xa35b40:0xebb474);
    m.wall(0,2.52,-2.61,18,5.08,.24,0xe29d62);
    m.wall(0,.61,-2.43,18,1.22,.13,roble);
    for(const y of [.12,1.17,3.54,3.67])m.wall(0,y,-2.28,18,.092,.23,oro);
    for(let j=-2;j<=2;j++){
      const x=j*3.35;
      m.wall(x,3.92,.1,.18,.28,5.5,roble);
      if(j%2===0){
        m.plano(x,1.78,-2.32,1.79,1.43,0x354064);
        m.disco(x,2.45,-2.32,.895,0x354064);
        m.arco(x,2.45,-2.24,.90,.90,.165,roble);
        m.arco(x,2.45,-2.21,1.06,1.06,.065,miel);
        m.disco(x+.37,2.57,-2.28,.177,blanco);
        for(let i=-3;i<=3;i++){
          const a=x+i*.25,y=1.36+rand()*.45;
          m.plano(a,y-.4,-2.29,.251,.8,0x754760);
          for(let k=0;k<2;k++)m.plano(a+.05,y-.14-.2*k,-2.27,.064,.11,fuego)
        }
        for(const s of [-1,1]){
          m.wall(x+.983*s,1.79,-2.26,.162,1.4,.15,roble);
          m.wall(x+.34*s,2.17,-2.22,.037,2.05,.05,oro)
        }
        m.wall(x,2.45,-2.22,1.92,.05,.06,oro);
        m.wall(x,1.19,-2.18,2.28,.15,.45,marfil)
      }else{
        m.wall(x,2.25,-2.34,2.16,2.17,.23,roble);
        for(let i=0;i<3;i++){
          const y=1.36+i*.645;
          m.wall(x,y,-2.03,2.28,.086,.36,0xb76a34);
          for(let k=-3;k<=3;k++)botella(m,x+k*.274,y+.043,-2.08)
        }
      }
      for(const s of [-1,1]){
        const u=x+s*1.1;
        m.cyl(u,3.49,-.51,.014,1.03,sombra,6);
        m.cyl(u,2.96,-.51,.083,.15,oro,10);
        m.cyl(u,2.8,-.51,.28,.23,j%2?oliva:tomate,16,.077);
        m.cyl(u,2.684,-.51,.287,.03,miel,16);
        esfera(m,u,2.65,-.51,.109,blanco);
        luces.push(vec(u,2.62,-.51))
      }
    }
    for(let i=0;i<92;i++){
      const x=i*.165-7.5,y=3.35-.41*abs(sin(x*.94));
      m.ball(x,y,-1.69,.122,.069,.08,i%2?oliva:0x618140,6,4,.063*cos(i));
      if(i%3===0)esfera(m,x,y-.09,-1.69,.041,fuego)
    }
    for(const s of [-1,1]){
      const x=5.44*s;
      m.cyl(x,.31,-.62,.236,.62,0xc55f31,14,.32);
      m.cyl(x,.598,-.62,.34,.094,0xe68c47,14);
      for(let j=0;j<21;j++){
        const a=j*2.39,y=1.09+rand()*1.23,r=.17+.38*rand();
        const b=[x+r*cos(a),y,-.62+r*sin(a)];
        m.rod([x,.58,-.62],b,.015,.008,oliva,5);
        m.ball(...b,.124,.27,.12,j%3?0x487743:0x79a759,7,5,.11*cos(a))
      }
    }
    m.mesh(local)
  }
  function mesa(x,z){
    const root=group(local,x,0,z),m=new Obra();
    for(const s of [-1,1])for(const u of [-1,1])
      m.wall(.92*s,.4,.44*u,.076,.8,.076,roble);
    m.wall(0,.74,0,2.28,.12,1.15,roble);
    const color=(i,j)=>i%2&&j%2?0xac1e26:i%2||j%2?0xed7770:marfil;
    for(let i=0;i<20;i++)for(let j=0;j<14;j++){
      const a=i*.114-1.14,b=j*.114-.57;
      if(j>=10)m.plano(a+.057,.75-(j-10)*.114,.583,.114,.114,color(i,j));
      else m.pol([[a,.807,b],[a+.114,.807,b],[a+.114,.807,b+.114],[a,.807,b+.114]],color(i,j),[0,1,0])
    }
    botella(m,0,.81,-.24);
    for(const s of [-1,1]){
      const a=s*.542;
      m.cyl(a,.836,-.099,.213,.063,marfil,24,.29);
      m.cyl(a,.874,-.099,.288,.023,blanco,24);
      m.cyl(a,.886,-.099,.213,.012,0xc55a28,24);
      m.ball(a,.918,-.099,.19,.076,.163,oro);
      for(let j=0;j<10;j++){
        const r=.186-.009*j;
        hilo(m,t=>{
          const b=TAU*t+j*.9;
          return [a+r*cos(b),.912+.012*j+.012*cos(b*3+j),-.099+r*.84*sin(b)]
        },20,.011,j%3?pasta:[.99,.63,.1])
      }
      for(let j=0;j<6;j++)esfera(m,a+.11*cos(j*2.39),1.01-.014*(j%3),-.099+.1*sin(j*2.39),.035,tomate);
      for(const u of [-1,1])m.ball(a+.024*u,1.05,-.09,.053,.019,.02,oliva,6,4,.022*u);
      const b=s*.965;
      m.cyl(b,.818,-.1,.078,.016,blanco,10);
      m.cyl(b,.902,-.1,.012,.16,marfil,6);
      m.cyl(b,1.024,-.1,.047,.124,vino,12,.092);
      m.cyl(b,1.09,-.1,.095,.013,marfil,12);
      m.wall(s*.61,.66,-.91,.54,1.28,.1,roble,.03)
    }
    m.cyl(0,.9,.13,.073,.19,marfil,9,.048);
    for(let j=0;j<4;j++){
      const a=.1*cos(j*1.57),b=1.1+rand()*.18;
      m.rod([0,.98,.13],[a,b,.13],.006,.007,oliva,5);
      esfera(m,a,b,.13,.044,j%2?tomate:marfil)
    }
    m.mesh(root);return root
  }
  function comensal(root,s,j){
    const c=group(root,s*.59,0,-.7),rostro=group(c,0,1.56,0);
    c.rotation.y=-s*.139;
    const piel=[0xe9a476,0xffcb99,0xca8056,0xffb58d][(j+(s===1?1:0))%4];
    const pelo=[0x4c2626,0x231e2a,0xc96a31,0x53342e][(j+1+(s===1?1:0))%4];
    const tela=[0x2a766d,0xc94229,0x435786,0xdf812e,0x7660a7,0x327da4][2*j+(s===1?1:0)];
    const m=new Model(0),f=new Model(0);
    m.cyl(0,1.003,0,.196,.48,tela,12,.247);
    m.ball(0,1.201,0,.282,.112,.214,tela);
    m.cyl(0,1.334,0,.084,.2,piel);
    m.ball(0,1.261,.026,.172,.074,.202,marfil);
    m.rod([-.187*s,1.17,.029],[-.264*s,.917,.22],.096,.074,tela,9);
    m.rod([-.264*s,.917,.22],[-.225*s,.895,.451],.069,.046,piel,9);
    esfera(m,-.225*s,.895,.454,.058,piel);m.mesh(c);
    f.ball(0,0,0,.229,.263,.206,piel,18,14);
    f.ball(0,.122,-.048,.25,.203,.212,pelo,16,10);
    for(const a of [-1,1]){
      esfera(f,a*.218,-.014,0,.049,piel);
      f.ball(a*.087,.006,.187,.041,.046,.026,marfil);
      f.ball(a*.079,-.002,.207,.022,.03,.016,sombra);
      esfera(f,a*.079+.007,.011,.221,.008,blanco);
      f.rod([a*.055,.08,.19],[a*.123,.073,.164],.011,.013,pelo,6);
      f.ball(a*.13,-.055,.16,.037,.016,.014,0xe68c71,8,5);
      f.ball(a*.201,.092,.026,.046,.093,.092,pelo,8,6)
    }
    esfera(f,0,-.032,.204,.031,piel);
    f.ball(0,-.106,.196,.039,.025,.014,0x6a2a27);
    if(s>0){
      f.ball(0,.283,-.143,.136,.14,.133,pelo);
      f.ball(0,.206,-.183,.14,.028,.106,oro);
      for(const a of [-1,1])esfera(f,a*.232,-.091,.02,.023,miel);
      f.ball(-.097,.162,.125,.129,.072,.077,pelo)
    }else{
      for(let i=0;i<5;i++)esfera(f,.146-.072*i,.18+.026*sin(i),.123,.081,pelo);
      for(const a of [-1,1])f.ball(a*.046,-.074,.211,.054,.023,.023,pelo)
    }
    f.mesh(rostro);
    // El tenedor y la mano comparten pivote. Cada brazo articula dos tramos.
    const tenedor=group(c),metal=[.92,.91,.85],u=new Model(0);
    u.rod([0,0,0],[s*.388,.062,.016],.009,.015,metal,7);
    for(let i=-1;i<=1;i++)u.rod([s*.09,.016,.017*i],[0,0,.017*i],.006,.004,metal,5);
    for(let i=0;i<5;i++)u.ball(s*(.012+i*.015),.006,0,.016,.041,.04,pasta,8,6);
    u.ball(s*.282,.042,0,.066,.059,.065,piel);
    u.mesh(tenedor);
    function tramo(r,color){
      const o=new Model(0).cyl(0,0,0,r,1,color,8,r*.8).mesh(c);
      const eje=vec(0,1,0),dir=vec();
      return (p,q)=>{
        dir.subVectors(q,p);o.scale.y=dir.length();
        o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(eje,dir.normalize())
      }
    }
    const brazo=tramo(.095,tela),antebrazo=tramo(.066,piel),hombro=vec(s*.207,1.2,.018);
    const fideos=Array.from({length:3},()=>Array.from({length:7},()=>tramo(.007,pasta)));
    animaciones.push(t=>{
      const fase=t*3.48+1.49*j+s*.89,k=.5+.5*sin(fase);
      const alzar=ease(.03,.93,k),bocado=ease(.73,.996,k);
      rostro.rotation.x=.16*(1-alzar);rostro.rotation.y=.14*sin(2*t+j)-s*.06;
      rostro.position.y=1.521+.039*alzar;
      const p=tenedor.position.set(s*.034*sin(fase*2),1.054+.397*alzar,.601-.379*alzar);
      const codo=vec(s*(.391+.042*alzar),.942+.167*alzar,.22);
      brazo(hombro,codo);antebrazo(codo,vec(p.x+s*.282,p.y+.042,p.z));
      for(let j=0;j<3;j++){
        let a=vec(p.x+(j-1)*.025,p.y,p.z+.011*j);
        for(let l=0;l<7;l++){
          const v=(l+1)/7;
          const b=vec(p.x+(j-1)*.025+.015*sin(v*8+j+fase),mix(p.y,1.009,v*(1-bocado*.94)),mix(p.z,.595+j*.026,v*v*(1-bocado))+.028*sin(v*PI));
          fideos[j][l](a,b);a=b
        }
      }
    })
  }
  ambiente();
  for(let i=-1;i<=1;i++){
    const root=mesa(i*3.18,i?-.19:0);
    for(const s of [-1,1])comensal(root,s,i+1)
  }
  const tela=new M.PlaneGeometry(4.76,2.99);
  const textura=new M.Texture(venus),material=new M.MeshBasicMaterial({map:textura});
  const lienzo=new M.Mesh(tela,material);
  lienzo.position.set(0,2.72,.211);lienzo.visible=false;sala.add(lienzo);
  function colgar(){
    textura.needsUpdate=true;
    // Copia para el renderizador de móviles sin WebGL.
    const superficie=document.createElement('canvas');
    superficie.width=venus.naturalWidth;superficie.height=venus.naturalHeight;
    const c=superficie.getContext('2d');
    c.drawImage(venus,0,0);
    const {width:w,height:h}=superficie;
    lienzo.userData.espejo={w,h,buf:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)};
    lienzo.visible=true
  }
  if(venus.complete&&venus.naturalWidth)colgar();
  else venus.addEventListener('load',colgar,{once:true});
  function museo(){
    const m=new Obra(),azul=0x185255,oscuro=0x1b343e;
    m.wall(0,3,-.24,29,6.1,.42,azul);
    m.wall(0,6.12,3,29,.26,9,0x603336);
    for(let i=-9;i<=9;i++){
      m.wall(1.33*i,6,3,.13,.22,9,oro);
      m.wall(0,6,1.33*i,26,.22,.11,oro)
    }
    for(let i=-11;i<11;i++)for(let j=0;j<8;j++){
      const x=1.09*i,z=1.09*j;
      m.pol([[x,0,z],[x+1.09,0,z],[x+1.09,0,z+1.09],[x,0,z+1.09]],(i+j)%2?0x755259:0xe4c3a3,[0,1,0])
    }
    m.wall(0,.542,0,28,1.084,.111,oscuro);
    for(const y of [.09,.98,1.07,5.14,5.26,5.47,5.83])
      m.wall(0,y,.048,28,.067,.21,y===5.47?marfil:oro);
    for(let i=-9;i<=9;i++)m.wall(i*1.25,.515,.075,.026,.87,.03,oro);
    for(const s of [-1,1]){
      const x=3.41*s;
      m.cyl(x,2.67,.24,.209,4.78,marfil,16,.174);
      for(const y of [.131,.38,4.99,5.16])m.wall(x,y,.23,.64,.19,.65,marfil);
      for(const y of [.52,4.89])m.cyl(x,y,.23,.241,.148,oro,14);
      const u=5.24*s;
      m.plano(u,2.05,.11,2.34,2.48,[.99,.64,.41]);
      m.disco(u,3.29,.115,1.17,[.99,.64,.41]);
      m.arco(u,3.29,.122,1.17,1.17,.155,marfil,22);
      for(let j=-4;j<=4;j++){
        const a=u+j*.256,y=1.67+.41*rand();
        m.plano(a,y-.38,.14,.263,.93,0xb05d48);
        m.pol([[a-.15,y+.06,.15],[a+.15,y+.06,.15],[a,y+.25,.15]],0x92382b);
        m.plano(a,y-.19,.151,.078,.152,oscuro)
      }
      m.wall(u,1.12,.18,2.58,.23,.31,marfil);
      for(const j of [-1,1])m.wall(u+j*1.24,2.18,.19,.16,2.34,.29,marfil);
      m.wall(u,3.29,.19,2.33,.063,.071,roble);
      for(const j of [-1,0,1])m.wall(u+.54*j,2.74,.19,.045,2.99,.079,roble)
    }
    m.wall(0,2.696,.074,5.28,3.51,.163,0x442123);
    for(const [w,h,d,col] of [[5.19,3.41,.18,oro],[5.1,3.32,.19,0x88451b],
      [5.04,3.26,.196,miel],[4.92,3.14,.2,0xb36525],[4.84,3.07,.205,miel]]){
      m.plano(0,2.72,d,w,h,col)
    }
    for(const s of [-1,1]){
      for(let i=-31;i<=31;i++)esfera(m,i*.08,2.72+s*1.628,.216,.031,miel);
      for(let i=-19;i<=19;i++)esfera(m,s*2.519,2.72+i*.08,.216,.031,miel);
      for(const j of [-1,1])esfera(m,j*2.512,2.72+s*1.618,.224,.103,oro)
    }
    m.plano(2.897,1.62,.109,.385,.243,marfil);
    for(let i=0;i<4;i++)m.plano(2.881,1.693-i*.037,.111,.28-.026*i,.014,oscuro);
    for(let i=-2;i<=2;i++){
      const x=i*1.93;
      m.cyl(x,.389,1.05,.034,.778,oro,10);
      m.cyl(x,.045,1.05,.161,.09,oro,12,.089);
      esfera(m,x,.81,1.05,.078,miel);
      if(i<2){
        const p=k=>[x+1.93*k,.776-.28*sin(PI*k),1.05];
        for(let l=0;l<12;l++)m.rod(p(l/12),p((l+1)/12),.024,.024,vino,6)
      }
    }
    m.mesh(sala);
    for(let i=0;i<13;i++){
      const o=new Model(0).ball(0,0,0,.042,.068,.018,i%3?0xff9597:marfil,6,4).mesh(sala);
      petalos.push(o)
    }
  }
  museo();
  function trayectoria(t,arte,v){
    const u=t/1.6-1;
    return arte?vec(3.35*u+2.42*u*u*u,1.12+.6*u*u-.13*sin(3.7*t)-.34*v*(1-u*u),1.87+v*1.41+.36*cos(3.24*t)):
      vec(2.42*u+1.79*u*u*u,.692+.19*sin(4*t-1.6)+.61*u*u,1.11+.17*cos(3.65*t))
  }
  function frame(t,dt,w,h,ctx,brillo){
    const arte=t>=duracion/2,v=sat((1.26-w/h)/.79);
    if(arte)t-=duracion/2;
    const u=t/1.6-1,p=trayectoria(t,arte,v),d=trayectoria(t+.05,arte,v).sub(trayectoria(t-.05,arte,v));
    sala.visible=arte;local.visible=!arte;
    if(cat.base.parent!==mundo)mundo.add(cat.base);
    cat.base.position.copy(p);cat.base.visible=true;
    cat.base.scale.setScalar(arte?1.13+.33*v:.721);
    cat.animate(t,dt,0,0,false,0);
    cat.base.rotation.set(-atan2(d.y,d.x)*.59,atan2(d.x,d.z),.14*sin(t*4.3),'YXZ');
    cat.planear(t,1,(arte?.38:.47)*sin(t*PI/3.2)+.18*cos(t*4.3));
    cam.aspect=w/h;
    if(arte){
      cam.fov=53+15*v;
      const distancia=max(5.15,5.92/(2*cam.aspect*Math.tan(cam.fov*PI/360)));
      cam.position.set(p.x*1.29,2.25+.46*u,distancia+.88*u*u);
      cam.lookAt(p.x*.62,2.15+.13*v+.17*u*u,.23);
      petalos.forEach((o,i)=>{
        const k=(i*.279+.48*t)%1;
        o.position.set(-1.32+3.46*k,3.54-i*.059-2.27*k+.21*cos(i+t*5),.26+1.74*k);
        o.rotation.set(3.87*t+i,1.32*i+4*t,i+t*2.7);o.scale.setScalar(sin(k*PI))
      })
    }else{
      for(const mover of animaciones)mover(t);
      cam.fov=51+11*v;
      cam.position.set(1.055*p.x+.47*sin(u*PI),1.61+.185*sin(t*2.87),3.49+.70*v+.25*cos(t*2.17));
      cam.lookAt(.922*p.x,1.15+.14*v+.14*u*u,0)
    }
    cam.rotateZ(.029*sin(3.3*t));cam.updateProjectionMatrix();cam.updateMatrixWorld();
    ctx.clearRect(0,0,w,h);ctx.save();ctx.globalCompositeOperation='lighter';
    const a=vec(),r=min(w,h);
    if(!arte)for(const l of luces){
      a.copy(l).project(cam);
      if(abs(a.x)<1.53)brillo(ctx,(a.x+1)*w/2,(1-a.y)*h/2,r*.20,'rgba(255,154,42,.37)')
    }
    for(let i=0;i<27;i++){
      const q=(t*1.4+i*.618)%1;
      a.copy(trayectoria(t-.58*q,arte,v));
      a.y+=(arte?.45:.226)+sin(14*i+t*3.1)*q*(arte?.39:.18);
      a.z+=cos(i*9+t*2.6)*q*.33;a.project(cam);
      if(abs(a.x)>1)continue;
      const x=w*(1+a.x)/2,y=h*(1-a.y)/2;
      ctx.globalAlpha=.73*sin(PI*q);
      brillo(ctx,x,y,r*.014,'rgba(255,189,90,.85)');
      ctx.fillStyle='#ffdf98';ctx.fillRect(x-1,y-2,2,4)
    }
    ctx.restore();
    return {world:mundo,camera:cam}
  }
  function dispose(){
    venus.removeEventListener('load',colgar);
    if(cat.base.parent===mundo)mundo.remove(cat.base);
    mundo.traverse(o=>o.geometry?.dispose());textura.dispose();material.dispose()
  }
  return {frame,dispose}
 }
 return {crear,duracion}
})();
