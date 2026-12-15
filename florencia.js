'use strict';
// El viaje final. Cada plano de la ciudad tiene su propio recorrido en 3D.
const Florencia=(()=>{
 const {sin,cos,PI,abs,max,min,sqrt,atan2}=Math,TAU=2*PI;
 function crear(entorno,cat,{titulo,fin}){
  const {M,Model,group,vec,ease,mix,sat}=entorno;
  const camera=new M.PerspectiveCamera(60,1,.04,490);
  const casa=Ventana.crear({...entorno,cat,cam:camera},{salida:true});
  const salon=new Model(0);
  salon.wall(-1.5,-.975,2.388,1.3,.09,3.04,0xb47c55);
  salon.wall(-2.06,.54,2.39,.09,3.15,3.08,0xb8a195);
  for(let i=0;i<6;i++)salon.wall(-1.96+i*.2,-.927,2.37,.009,.006,3,0x71463f);
  for(const s of [-1,1]){
    salon.wall(1.51*s,-.86,.921,1,.13,.064,0x865039);
    for(let i=0;i<9;i++){
      const x=s*(1.044+i*.047);
      salon.cyl(x,.457,1+.023*cos(i*2.3),.038,2.65,i%2?0xa44942:0x913841,8,.029)
    }
    salon.wall(s*1.22,-.052,1.042,.415,.045,.054,0xe9ac53,.012)
  }
  salon.mesh(casa.world);
  const hojas=[];
  for(const s of [-1,1]){
    const eje=group(casa.world,s*.92,-.9,.8),m=new Model(0);
    for(const a of [.025,.888]){
      m.wall(-s*a,1.31,0,.059,2.62,.075,0xf5ebce);
      m.wall(-s*a,1.31,.04,.019,2.62,.011,0xd4a164)
    }
    for(const y of [.05,1.53,2.57])m.wall(-s*.46,y,0,.92,.07,.07,0xf1dfbc);
    m.wall(-s*.84,1.05,.07,.039,.18,.04,0xcb953f,.012);
    m.wall(-s*.79,1.09,.097,.14,.026,.027,0xffd479,.01);
    m.mesh(eje);hojas.push({eje,s})
  }
  const sombra=new Model(2).ball(0,-.921,1.78,.176,.003,.31,0x684039,18,4).mesh(casa.world);
  const ciudad=new M.Scene();
  ciudad.background=new M.Color(0xffaf79);
  const hueso=0xffefcd,crema=0xeed4a7,siena=0xcc5730,verde=0x284943,
        noche=0x30293e,oro=0xffb637,tinta=0x37283a,teja=0x99422d;
  let seed=2112;
  const azar=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const elige=a=>a[Math.floor(azar()*a.length)];
  // Luz rasante cálida y sombras violáceas pintadas por vértice.
  class Obra extends Model{
    vert(x,y,z,c,nx=0,ny=1,nz=0){
      const i=this.p.length/3;
      this.p.push(x,y,z);
      if(Array.isArray(c))this.c.push(...c);
      else{
        const luz=max(0,.71*nx+.48*ny+.51*nz),ref=max(0,-nx*.85+ny*.38);
        const a=.87+.13*sat(y*.24);
        this.c.push(sat((c>>16)/255*(.67+.55*luz+.14*ny)*a+.045*ref),
          sat(((c>>8)&255)/255*(.59+.47*luz+.12*ny)*a+.07*ref),
          sat((c&255)/255*(.71+.20*luz+.09*ny)+.096+.064*ref))
      }
      return i
    }
    plano(x,y,z,w,h,col){
      const i=this.vert(x-w/2,y-h/2,z,col,0,0,1);
      this.vert(x+w/2,y-h/2,z,col,0,0,1);
      this.vert(x+w/2,y+h/2,z,col,0,0,1);
      this.vert(x-w/2,y+h/2,z,col,0,0,1);
      this.face(i,i+1,i+2,i+3);return this
    }
    pol(p,c,n=[0,0,1]){
      const ids=p.map(q=>this.vert(...q,c,...n));this.face(...ids)
    }
    disco(x,y,z,r,c,n=24){
      const j=this.vert(x,y,z,c,0,0,1);
      for(let i=0;i<n;i++){
        this.vert(x+sin(i*TAU/n)*r,y+cos(i*TAU/n)*r,z,c,0,0,1);
        this.face(j,j+i+1,j+1+(i+1)%n)
      }
    }
    arco(x,y,z,r,h,g,c,n=16){
      for(let i=0;i<n;i++){
        const a=i*PI/n,b=(i+1)*PI/n;
        const punto=(u,d)=>[x+(r+d)*cos(u),y+(h+d)*sin(u),z];
        this.pol([punto(a,0),punto(b,0),punto(b,g),punto(a,g)],c)
      }
    }
    ventana(x,y,z,w,h,vidrio,arco=false){
      this.plano(x,y,z,w+.14,h+.12,tinta);
      this.plano(x,y,z+.016,w,h,vidrio);
      if(arco){
        this.disco(x,y+h/2,z+.017,w*.5,vidrio,14);
        this.arco(x,y+h/2,z+.023,w*.5,w*.5,.10,crema,10)
      }
      this.plano(x,y,z+.032,.045,h,tinta);
      this.plano(x,y+.13*h,z+.034,w,.044,tinta);
      this.plano(x,y-h*.5-.07,z+.042,w+.27,.105,crema)
    }
    tejado(x,y,z,w,d){
      const h=min(1.43,d*.24),c=elige([0xc56040,0xb6492e,0xd75c30,0x974332]);
      const a=[x-w/2,y,z+d/2],b=[x+w/2,y,z+d/2],e=[x-w/2,y,z-d/2],f=[x+w/2,y,z-d/2];
      const p=[x-w*.34,y+h,z],q=[x+w*.34,y+h,z];
      this.pol([a,b,q,p],c,[0,.89,.45]);this.pol([e,f,q,p],c,[0,.89,-.45]);
      this.pol([a,p,e],c,[-.6,.8,0]);this.pol([b,q,f],c,[.6,.8,0]);
      this.wall(x,y-.05,z,w,.16,d,0x6a3831);
      this.wall(x,y+h,z,w*.71,.14,.16,0xd77950)
    }
  }
  const luz=[1,.81,.41],luz2=[1,.95,.73];
  const lamparas=[],callejon=[],tejados=[];
  function farol(m,x,y,z){
    m.wall(x,y+.28,z-.22,.055,.055,.58,tinta);
    m.cyl(x,y,z,.139,.37,luz2,6,.193);
    m.cyl(x,y+.24,z,.24,.14,tinta,6,.053);
    m.cyl(x,y-.235,z,.056,.108,tinta,6,.18)
  }
  function fondo(){
    const cielo=new Model(2);
    const capas=[[-260,0x54475a],[-80,0xb37979],[-9,0xffb374],[5,0xffd894],[30,0xf89d72],[67,0xd07884],[115,0x765983],[203,0x374372],[350,0x1b2451]];
    const n=72;
    for(const [j,[y,c]] of capas.entries()){
      for(let i=0;i<=n;i++){
        const a=TAU*i/n,k=cielo.vert(278*sin(a),y,278*cos(a),c);
        if(i&&j)cielo.face(k-n-2,k-n-1,k,k-1)
      }
    }
    for(let i=0;i<310;i++){
      const a=azar()*TAU,r=.07+.17*azar()**3;
      cielo.ball(240*cos(a),66+azar()*135,240*sin(a),r,r,r,0xffead1,4,2)
    }
    cielo.ball(-119,33,91,9,9,9,0xffefb4,40,22);
    const boveda=cielo.mesh(ciudad);
    const montes=new Model(2);
    for(let j=0;j<3;j++){
      const r=195-j*29;
      for(let i=0;i<=220;i++){
        const a=TAU*i/220;
        const y=25-6*j+6*sin(8*a+2*j)+2.4*sin(23*a+2*j)+azar()*1.7;
        const k=montes.vert(r*sin(a),y,r*cos(a)-62,[0xde8671,0xb37071,0x805776][j]);
        montes.vert(r*sin(a),-12,r*cos(a)-62,0x584862);
        if(i)montes.face(k-2,k-1,k+1,k)
      }
    }
    montes.mesh(ciudad);
    for(let iz=-20;iz<=6;iz+=4){
      const m=new Obra();
      for(let i=-13;i<=13;i++)for(let j=iz;j<iz+4;j++){
        const x=i*7.6+azar()*1.2,z=j*8+azar()*.5;
        if(abs(x)<24&&z> -148||abs(x)<36&&z> -5)continue;
        const y=6+azar()*8,w=6+azar()*1.5;
        m.wall(x,y*.5,z,w,y,7.3,elige([0xbd7958,0xc99370,0xddb07e,0xd9835b,0xf7cd85]));
        m.tejado(x,y,z,w+.4,7.7);
        if(azar()<.46)m.wall(x+1.6,y+.94,z-.64,.6,2.6,.7,0xb16547);
        for(let l=-1;l<=1;l++)m.plano(x+1.74*l,y-1.6,z+3.68,.64,1.24,azar()<.3?luz:0x493747)
      }
      tejados.push(m.mesh(ciudad))
    }
    return boveda
  }
  const boveda=fondo();
  function casas(x,z,angulo,n,w,escaparates=true){
    const barrio=group(ciudad,x,1.52,z);barrio.rotation.y=angulo;
    if(z===-71)callejon.push(barrio);
    const m=new Obra();
    for(let i=0;i<n;i++){
      const a=(i-(n-1)/2)*w,plantas=2+Math.floor(azar()*3),h=4.2+plantas*2.7;
      const color=elige([0xf2bc73,0xd97550,0xffd69a,0xe29b6b,0xedbe91,0xf4af56,0xcc7655]);
      const hojas=elige([0x29544c,0x453747,0x485b4d,0x4a3535]);
      m.wall(a,h/2,-3.6,w,h,7.2,color);
      m.wall(a,1.62,0,w,3.24,.095,0xb87753);
      m.wall(a,3.27,.09,w,.17,.24,crema);
      m.wall(a,h-.19,.06,w,.26,.25,crema);
      m.tejado(a,h,-3.6,w+.18,7.64);
      m.wall(a+1.23,h+.9,-4,.59,2.34,.66,siena);
      m.wall(a+1.23,h+2.01,-4,.79,.18,.81,teja);
      for(let j=0;j<plantas;j++)for(let k=-1;k<=1;k++){
        const u=a+k*w*.31,y=4.65+j*2.7;
        m.ventana(u,y,.06,.81,1.52,azar()<.38?luz:0x433142);
        for(let l of [-1,1]){
          m.plano(u+l*.665,y,.065,.37,1.56,hojas);
          if(escaparates)for(let f of [-.61,0,.61])m.plano(u+l*.665,y+f,.07,.35,.042,0x242838)
        }
        if(!j&&azar()<.55){
          m.wall(u,y-.8,.25,1.5,.12,.58,hueso);
          m.wall(u,y-.43,.49,1.45,.052,.045,noche);
          for(let l=-4;l<=4;l++)m.plano(u+l*.17,y-.61,.5,.036,.33,noche);
          m.wall(u,y-.56,.37,.93,.32,.25,verde);
          for(let l=0;l<9;l++)m.ball(u+azar()-.5,y-.43+azar()*.19,.39,.09,.08,.08,elige([0xf52934,0xf95a70,0xffae6d]),5,3)
        }
      }
      if(!escaparates)continue;
      m.ventana(a-1.6,1.12,.11,1.31,2.18,0x572d30,true);
      m.ventana(a+.85,1.33,.11,2.51,2.18,[1,.69,.32]);
      for(let l=-2;l<3;l++)m.plano(a+.85+l*.47,.52,.163,.32,.56+azar()*.55,0x724034);
      for(let l=0;l<11;l++){
        const col=l%2?hueso:i%2?0xa3302a:verde;
        m.wall(a-.58+l*.29,2.76,.55,.291,.066,1.19,col,0,0,.34);
        m.plano(a-.58+l*.29,2.46,1.11,.291,.26,col)
      }
      farol(m,a-2.52,2.86,.52);
      const p=barrio.localToWorld(vec(a-2.52,2.86,.52));lamparas.push(p)
    }
    m.mesh(barrio)
  }
  // Tiendas sobre ménsulas a ambos lados de los tres arcos del Ponte Vecchio.
  let puente;
  function arno(){
    const agua=new Model(2);
    for(let i=0;i<=36;i++){
      const z=62-i*2;
      for(let j=0;j<=32;j++){
        const x=-25+50*j/32,k=azar()*.03+.06*cos(x*.34+z*.2);
        const a=agua.vert(x,0,z,[.19+k,.31+k,.41+k]);
        if(i&&j)agua.face(a-34,a-33,a,a-1)
      }
    }
    for(let i=0;i<1480;i++){
      const z=-5+azar()*59,x=(azar()-.5)*43,d=azar()**2*.96+.06;
      const reflejo=abs(x-2.7*sin(z*.095))<2.8+azar()*3.5&&z>17;
      const c=reflejo?elige([0xffc270,0xf29369,0xb5887e,0xffdda1]):elige([0x647b88,0x364962,0x848692,0x4c7284]);
      const a=agua.vert(x,.009,z,c);
      agua.vert(x+d,.009,z+.034,c);agua.vert(x+d*.36,.009,z+.048+d*.029,c);
      agua.face(a,a+1,a+2)
    }
    const reflejos=agua.mesh(ciudad);
    const m=new Obra(),orilla=new Obra(),piedra=0xc99064;
    for(const s of [-1,1]){
      orilla.wall(25*s,.65,21,9,1.73,57,0xac7a64);
      orilla.wall(20.64*s,1.52,21,.78,.26,57,crema);
      casas(s*22,22,-s*PI/2,8,7,false);
      m.wall(s*7,1.95,15,1.57,4.14,5.6,piedra);
      m.cyl(s*7,1.02,17.74,1.27,2.28,0xae7455,9,1.03);
      m.cyl(s*7,2.42,17.74,1.12,.78,piedra,9,.09)
    }
    for(const x of [-14,0,14]){
      const r=6.49;
      for(let j=0;j<28;j++){
        const p=t=>[x+r*cos(t*PI/28),1.02+3.26*sin(t*PI/28)];
        const [u,v]=p(j),[a,b]=p(j+1);
        m.pol([[u,v,17.5],[a,b,17.5],[a,5.07,17.5],[u,5.07,17.5]],piedra);
        m.pol([[u,v,12.5],[a,b,12.5],[a,b,17.5],[u,v,17.5]],0x684153,[0,-1,0]);
        m.pol([[u,v,12.5],[a,b,12.5],[a,5.07,12.5],[u,5.07,12.5]],piedra)
      }
      m.arco(x,1.02,17.52,r,3.26,.41,hueso,28);
      m.arco(x,1.02,17.54,r+.38,3.26+.38,.08,teja,28)
    }
    m.wall(0,5.02,15,43,.26,5.48,crema);
    for(let i=-6;i<=6;i++){
      const x=i*3.1;
      if(abs(i)>1){
        const h=3+azar()*2.2,b=elige([0xc58245,0xf4c666,0xf5c181,0xe2995c,0xffdf99]);
        m.wall(x,5.13+h*.5,15.46,3.09,h,5.83,b);
        m.wall(x,5.66,18.64,2.89,2.4,1.34,b);
        m.tejado(x,5.13+h,15.46,3.27,6.12);
        m.tejado(x,6.92,18.7,3.2,1.87);
        for(const d of [-1,1]){
          m.rod([x+d,3.89,17.43],[x+d,4.62,19.34],.12,.16,0x56342e,5);
          m.ventana(x+d*.65,5.89,19.34,.74,1.04,azar()>.5?luz:tinta);
          m.ventana(x+d*.69,7.79,18.4,.74,1.01,verde)
        }
      }else{
        m.wall(x-1.55,6.15,16,.47,2.54,1.3,crema);
        m.arco(x,6.34,16.66,1.36,1.32,.34,crema);
        m.wall(x,7.97,16,3.15,.42,1.33,crema);
        m.wall(x,5.53,17.39,3.11,.72,.28,crema)
      }
    }
    m.wall(0,9.78,14.05,42,2.87,2.41,0xe6b977);
    m.wall(0,11.27,14.05,42.38,.29,2.85,teja);
    for(let j=-15;j<=15;j++)m.ventana(1.34*j,10.36,15.31,.48,.68,0x593842);
    puente=m.mesh(ciudad);
    orilla.wall(0,.64,-82,172,1.76,153,0x9d715d);
    orilla.wall(0,1.48,-5.64,45,.13,.61,hueso);
    orilla.mesh(ciudad);
    return reflejos
  }
  const reflejos=arno();
  for(const s of [-1,1]){
    casas(13*s,-8.99,0,3,6.3);
    casas(s*3.6,-25,-s*PI/2,4,6.4);
    casas(s*18,-47,-s*PI/2,3,7.6);
    casas(-5+s*3.82,-71,-s*PI/2,3,6.6);
    casas(s*21,-91,-s*PI/2,3,6.6)
  }
  function calle(){
    const m=new Obra();
    for(let i=0;i<135;i++){
      const z=-5.93-i*.57;
      for(let j=-3;j<=3;j++){
        const x=(j+(i%2?.5:0))*1.12;
        m.pol([[x-.552,1.531,z-.279],[x+.552,1.531,z-.279],[x+.552,1.531,z+.279],[x-.552,1.531,z+.279]],
          elige([0xc89678,0xb89074,0xc48968,0xc9977b]),[0,1,0])
      }
    }
    for(let s of [-1,1]){
      m.wall(s*3.1,1.57,-22,1.29,.138,31,crema);
      m.wall(s*2.41,1.54,-23,.1,.036,30,hueso)
    }
    for(const z of [-17,-24,-31]){
      let prev;
      for(let i=-12;i<=12;i++){
        const p=[i*.308,8.2+i*i*.009,z];
        if(prev)m.rod(prev,p,.016,.016,tinta,4);
        if(i%2===0)m.ball(...p,.075,.103,.075,luz2,5,4);
        prev=p
      }
    }
    for(let j=-6;j<=6;j++){
      m.wall(2.5*j,1.54,-48,.084,.013,20,crema);
      m.wall(0,1.54,-48+j*1.78,33,.013,.067,crema)
    }
    m.mesh(ciudad)
  }
  calle();
  function signoria(){
    const m=new Obra(),piedra=0xc58b62;
    m.wall(10,11.4,-62,21,19.7,14,piedra);
    const lateral=new Obra();
    for(let i=0;i<38;i++)lateral.plano(0,1.98+i*.5,0,14,.034,0x996149);
    for(const y of [5.67,11.41,17.56,20.07])lateral.wall(0,y,.07,14,.19,.3,crema);
    for(let i=-2;i<=2;i++){
      for(const y of [8.14,13.92]){
        lateral.arco(i*2.58,y+.66,.071,.89,.82,.22,crema);
        for(const s of [-1,1])lateral.ventana(i*2.58+.382*s,y,.088,.59,1.34,noche,true)
      }
      lateral.ventana(i*2.58,3.56,.092,.65,1.03,noche)
    }
    lateral.mesh(ciudad,-.515,0,-62).rotation.y=-PI/2;
    for(let i=0;i<38;i++)m.plano(10,1.98+i*.5,-54.98,21,.034,0xa27055);
    for(const y of [5.67,11.41,17.56,20.07])m.wall(10,y,-54.91,21.21,.19,.41,crema);
    for(let i=0;i<8;i++){
      const x=1.1+i*2.52;
      for(const y of [8.14,13.92]){
        m.arco(x,y+.66,-54.91,.89,.82,.22,crema);
        for(let s of [-1,1])m.ventana(x+.382*s,y,-54.88,.59,1.34,noche,true)
      }
      if(i>2)m.ventana(x,3.56,-54.9,.65,1.03,noche);
      m.plano(x,18.79,-54.88,.24,.8,tinta)
    }
    function almenas(x,y,z,w,d,n){
      m.wall(x,y,z,w+.78,.77,d+.78,piedra);
      m.wall(x,y+.45,z,w+.92,.19,d+1,crema);
      for(let s of [-1,1])for(let i=0;i<n;i++){
        const a=(i+.5)/n-.5;
        m.wall(x+a*w,y+.98,z+s*(d/2+.24),w/n*.62,1,.46,piedra);
        m.wall(x+s*(w/2+.24),y+.98,z+a*d,.46,1,d/n*.63,piedra);
        m.wall(x+a*w,y-.62,z+s*(d/2+.21),.34,.83,.5,0xab704d)
      }
    }
    almenas(10,21.31,-62,21,14,18);
    m.wall(5,25.64,-57.09,4.36,11.6,4.38,piedra);
    almenas(5,31.29,-57.09,4.36,4.38,5);
    for(let i of [-1,1])for(let j of [-1,1])m.wall(5+i*1.25,33.24,-57.09+j*1.25,.62,3.34,.62,crema);
    m.cyl(5,33.41,-57.09,.73,1.46,0x44333b,12,.48);
    m.wall(5,35,-57.09,3.53,.39,3.54,crema);
    m.cyl(5,36.73,-57.09,2.52,3.23,teja,4,.09);
    m.cyl(5,39.04,-57.09,.05,1.59,oro);
    m.ball(5,38.48,-57.09,.29,.29,.29,oro);
    m.disco(5,25,-54.84,1.68,oro);m.disco(5,25,-54.82,1.53,noche);
    for(let i=0;i<12;i++)m.disco(5+1.24*sin(i*PI/6),25+1.24*cos(i*PI/6),-54.8,.074,luz,8);
    m.rod([5,25,-54.7],[5.87,25.66,-54.7],.055,.046,luz,7);
    m.rod([5,25,-54.7],[4.51,25.51,-54.7],.082,.054,luz,7);
    m.plano(5.1,3.36,-54.81,3.85,3.74,0x452736);m.disco(5.1,5.2,-54.79,1.92,0x452736);
    m.arco(5.1,5.2,-54.76,1.93,1.93,.36,crema);
    for(let i=0;i<3;i++)m.wall(5,1.61+.17*i,-53.86,5-i*.36,.21,2.82-.65*i,crema);
    for(let s of [-1,1]){
      const x=5.1+s*2.71;
      m.plano(x,10.43,-54.49,1.22,5.1,s>0?0xaf2937:0xffe6bf);
      const c=s<0?0xbd1b27:hueso;
      m.plano(x,10.54,-54.45,.12,1.39,c);
      for(let j of [-1,0,1])m.ball(x+j*.24,11.08-.32*abs(j),-54.4,.109,.254,.05,c,8,6);
      m.plano(x,10.33,-54.35,.8,.13,c)
    }
    for(let i=0;i<3;i++){
      const x=-12.3-i*5.04;
      m.wall(x,6,-65,5.04,9,6.6,0x553749);
      m.wall(x+2.52,4.85,-58.72,.8,6.68,1,crema);
      m.wall(x+2.52,7.36,-58.72,1.15,.42,1.3,hueso);
      m.arco(x,7.44,-58.2,2.12,2.05,.65,crema,22);
      m.wall(x,10.8,-59,5.05,1.48,2,crema);
      m.wall(x,11.5,-59,5.05,.28,2.56,hueso)
    }
    m.mesh(ciudad)
  }
  signoria();
  function david(){
    const root=group(ciudad,1.72,1.54,-51.8);root.rotation.y=-.43;
    const m=new Obra(),p=0xefe3d5,s=0xe6d6c6;
    for(const [h,w,d]of [[.13,2.44,.25],[.38,2.06,.26],[1.02,1.83,1.14],[1.64,2.16,.19],[1.8,2.3,.14],[1.96,1.81,.18]])
      m.wall(0,h,0,w,d,w*.808,crema,.038);
    m.plano(0,1.02,.746,1.4,.81,0xae8966);
    m.plano(0,1.02,.76,1.33,.75,0xd7b793);
    // Mármol de Carrara. Los perfiles se iluminan según la normal de la
    // superficie modelada, incluidos los relieves del rostro y del torso.
    const claro=0xfff6df,gris=0xc9bdc2,pliegue=0x9b8691;
    const bulbo=(x,ancho)=>Math.exp(-((x/ancho)**2));
    function talla(filas,c=p,n=18,relieve=null){
      const puntos=filas.map(([x,y,z,rx,rz,incl=0])=>Array.from({length:n},(_,i)=>{
        const u=TAU*i/n,a=sin(u),b=cos(u);
        return vec(x+rx*a,y+incl*a,z+rz*b+(b>0&&relieve?relieve(rx*a,y)*b:0))
      }));
      for(let j=0;j<puntos.length;j++){
        const fila=puntos[j],ant=puntos[max(0,j-1)],sig=puntos[min(j+1,puntos.length-1)];
        const base=m.p.length/3;
        for(let i=0;i<n;i++){
          const v=fila[i],normal=fila[(i+1)%n].clone().sub(fila[(i+n-1)%n])
            .cross(sig[i].clone().sub(ant[i])).normalize();
          const k=m.vert(v.x,v.y,v.z,c,normal.x,normal.y,normal.z);
          if(j){const b=base+(i+1)%n;m.face(k-n,b-n,b,k)}
        }
      }
    }
    const vol=(x,y,z,a,b,d,c=p)=>m.ball(x,y,z,a,b,d,c,12,8);
    // Pequeño tronco de apoyo y pie derecho plano. La pierna libre
    // se flexiona y adelanta la rodilla, con el talón algo levantado.
    talla([[-.56,2.035,-.13,.34,.29],[-.56,2.17,-.14,.28,.25],[-.51,2.58,-.16,.19,.15],
      [-.5,2.88,-.15,.168,.13],[-.54,3.06,-.12,.194,.155],[-.5,3.13,-.11,.02,.025]],s,11);
    for(let i=0;i<5;i++){
      m.rod([-.72+i*.075,2.06,.076],[-.62+i*.046,2.84,-.03],.042,.022,s,7)
    }
    for(const lado of [-1,1]){
      const x=lado<0?-.3:.61,z=lado<0?.02:.225;
      vol(x,lado<0?2.116:2.14,z+.096,.137,.118,.282);
      for(let j=0;j<5;j++)vol(x+.052*lado*(j-2),2.084,z+.343-j*.011,.037-j*.002,.046,.078-j*.005);
    }
    talla([[-.3,2.13,.04,.119,.172],[-.3,2.31,.014,.1,.132],[-.32,2.55,-.026,.108,.13],
      [-.34,2.79,-.062,.164,.186],[-.32,2.98,-.063,.181,.206],[-.31,3.12,-.042,.165,.178],
      [-.29,3.26,.018,.148,.156],[-.29,3.36,.055,.158,.18],[-.29,3.45,.038,.165,.175],
      [-.28,3.58,.013,.176,.173],[-.28,3.79,.018,.218,.221],[-.29,4.05,.006,.254,.258],
      [-.28,4.28,-.015,.247,.25],[-.267,4.53,0,.199,.182],[-.25,4.64,0,.119,.13]]);
    talla([[.606,2.145,.211,.119,.152],[.607,2.31,.18,.092,.128],[.58,2.51,.163,.098,.122],
      [.511,2.792,.155,.145,.181],[.444,2.975,.211,.17,.19],[.403,3.12,.29,.161,.156],
      [.363,3.258,.379,.135,.153],[.341,3.35,.41,.154,.172],[.326,3.445,.37,.163,.169],
      [.298,3.57,.318,.175,.172],[.257,3.827,.24,.221,.209],[.198,4.03,.15,.23,.218],
      [.142,4.22,.058,.222,.234],[.136,4.4,.036,.191,.17],[.13,4.51,0,.1,.094]]);
    const cuerpo=[
      [-.08,4.087,.025,.225,.169],[-.085,4.205,.016,.372,.232,-.05],
      [-.085,4.36,0,.467,.268,-.054],[-.084,4.562,0,.463,.259,-.056],
      [-.062,4.739,-.002,.398,.231,-.028],[-.033,4.867,-.009,.364,.24],
      [-.015,5.092,-.025,.403,.262,.015],[0,5.322,-.031,.513,.279,.025],
      [.008,5.5,-.05,.56,.303,.041],[.016,5.72,-.063,.612,.322,.061],
      [.019,5.863,-.051,.586,.263,.077],[.04,5.971,-.043,.394,.173,.082],
      [.07,6.105,-.039,.18,.16,.03],[.084,6.25,-.052,.168,.178],[.087,6.41,-.059,.172,.16]
    ];
    const perfiles=[];
    for(let j=1;j<cuerpo.length;j++){
      const a=cuerpo[j-1],b=cuerpo[j];
      for(let i=0;i<5;i++)perfiles.push(Array.from({length:6},(_,k)=>mix(a[k]||0,b[k]||0,i/5)))
    }
    talla(perfiles,claro,44,(x,y)=>{
      const u=abs(x),v=y-.095*x;
      const pecho=.087*bulbo(u-.261,.236)*bulbo(v-5.643,.173)-.022*bulbo(v-5.45,.037)*bulbo(u-.28,.19);
      const abdomen=.041*bulbo(u-.112,.102)*(bulbo(v-5.31,.118)+bulbo(v-5.106,.108)+bulbo(v-4.912,.104));
      const clavicula=.036*bulbo(v-5.856-.157*u,.035)*bulbo(u-.22,.2);
      return pecho+abdomen+clavicula-.02*bulbo(x,.029)*bulbo(v-5.3,.55)
    });
    // El brazo de apoyo cuelga junto al costado, con la mano grande
    // y los dedos ligeramente curvados característicos de la escultura.
    talla([[-.732,4.25,.126,.086,.092],[-.746,4.46,.1,.092,.106],[-.762,4.741,.021,.134,.137],
      [-.766,4.94,-.062,.157,.16],[-.752,5.097,-.086,.126,.129],[-.704,5.217,-.058,.136,.14],
      [-.674,5.428,-.02,.16,.178],[-.645,5.54,-.024,.169,.186],[-.611,5.68,-.031,.192,.208],
      [-.57,5.787,-.033,.171,.16],[-.542,5.844,-.025,.107,.116],[-.521,5.873,-.027,.023,.02]]);
    talla([[-.733,4.08,.159,.095,.086],[-.727,4.166,.149,.124,.134],
      [-.726,4.267,.128,.116,.108],[-.739,4.344,.121,.092,.095]]);
    for(let j=0;j<4;j++){
      const x=-.817+j*.056,y=3.924+.037*abs(j-1.6);
      m.rod([x,4.134,.212],[x-.006,y+.042,.232],.037,.031,p,8);
      m.rod([x-.006,y+.042,.232],[x+.014,y,.161],.031,.022,p,8)
    }
    m.rod([-.649,4.23,.172],[-.589,4.071,.211],.057,.032,p,9);
    // El codo queda separado del cuerpo. La mano se recoge a la altura de la clavícula.
    talla([[.95,5.06,.11,.053,.066],[.933,5.132,.073,.131,.163],[.891,5.274,.011,.158,.172],
      [.802,5.462,-.039,.173,.177],[.712,5.696,-.047,.182,.199],[.636,5.827,-.042,.204,.207],
      [.577,5.933,-.042,.18,.163],[.52,6.004,-.05,.108,.112],[.51,6.033,-.052,.025,.03]]);
    talla([[.94,5.081,.099,.063,.078],[.957,5.147,.146,.114,.124],[.927,5.314,.241,.15,.155],
      [.873,5.483,.313,.152,.151],[.754,5.692,.366,.119,.118],[.638,5.863,.369,.086,.098],
      [.573,5.978,.343,.094,.108]]);
    m.rod([.481,6.014,.331],[.424,6.079,-.235],.061,.077,gris);
    m.rod([.424,6.079,-.235],[-.295,4.414,-.252],.082,.064,s);
    vol(.55,6.023,.318,.125,.158,.111);
    for(let j=0;j<4;j++){
      const x=.415+.056*j,y=6.125-.014*abs(j-1);
      m.rod([x+.065,6.005,.397],[x,y,.376],.04,.037,claro,8);
      vol(x,y,.364,.038,.043,.049);
      m.rod([x,y,.37],[x,y-.025,.273],.038,.031,p,8)
    }
    m.rod([.546,5.922,.304],[.412,6.018,.304],.06,.037,p,9);
    // Mirada lateral bajo el ceño, nariz recta y mechones con surcos.
    const inicio=m.p.length;
    talla([[0,6.158,.156,.06,.085],[0,6.194,.126,.143,.163],[0,6.248,.08,.19,.207],
      [0,6.33,.034,.225,.261],[0,6.397,.017,.26,.267],[0,6.445,.012,.272,.261],
      [0,6.488,.002,.274,.251],[0,6.531,-.01,.285,.283],
      [0,6.578,-.015,.29,.298],[0,6.706,-.019,.289,.28],
      [0,6.819,-.049,.229,.226],[0,6.926,-.063,.01,.012]],claro,28);
    for(const i of [-1,1]){
      vol(i*.266,6.413,-.005,.047,.09,.055);
      vol(i*.268,6.419,.028,.028,.058,.031,gris);
      vol(i*.114,6.482,.24,.079,.03,.021,pliegue);
      vol(i*.111,6.477,.245,.064,.023,.024,p);
      vol(i*.111+.019,6.478,.269,.018,.019,.008,0x806e79);
      m.rod([i*.036,6.516,.269],[i*.147,6.573,.234],.033,.039,p,8);
      m.rod([i*.147,6.573,.234],[i*.219,6.552,.155],.039,.02,p,8);
      m.rod([i*.022,6.306,.303],[i*.088,6.3,.275],.014,.007,s,8)
    }
    talla([[0,6.359,.285,.029,.035],[0,6.377,.308,.064,.059],[0,6.409,.304,.045,.054],
      [0,6.522,.253,.03,.038],[0,6.556,.239,.023,.042]],claro,10);
    vol(0,6.293,.297,.084,.009,.009,pliegue);
    vol(0,6.275,.284,.068,.017,.021,p);
    vol(0,6.718,-.053,.337,.278,.344,s);
    function rizo(x,y,z,r,ang,signo){
      // Pequeñas espirales de diámetro decreciente, orientadas hacia fuera.
      const u=sin(ang),v=cos(ang);
      m.ball(x,y,z,r,r*.96,r,s,8,6);
      let previo;
      for(let j=0;j<=9;j++){
        const a=j*.61*signo+.34,k=r*(.86-.061*j);
        const t=k*cos(a),h=k*sin(a),d=r*(.48+j*.055);
        const punto=[x+t*v+d*u,y+h,z-t*u+d*v];
        if(j)m.rod(previo,punto,r*(.39-.021*j),r*(.39-.021*j),claro,6);
        previo=punto
      }
    }
    for(let i=0;i<36;i++){
      const n=i<13?13:i<24?11:i<31?7:5;
      const j=i<13?i:i<24?i-13:i<31?i-24:i-31;
      const a=TAU*(j+.19*(i>=13))/n,k=i<13?.299:i<24?.253:i<31?.144:.238;
      const h=i<13?6.524+.145*cos(a):i<24?6.802+.051*cos(a):i<31?6.929:6.34;
      if(i>=31&&cos(a)>.14)continue;
      rizo(k*sin(a),h+.042*sin(i*8),k*cos(a)-.028,.088+.029*(1+sin(i*3.79))*.5,a,i%2?1:-1)
    }
    for(let k=inicio;k<m.p.length;k+=3){
      const x=m.p[k]*1.09,y=m.p[k+1]-6.25,z=m.p[k+2]*1.09;
      m.p[k]=.096+.746*x+.666*z-.065*y;
      m.p[k+1]=6.25+y*1.065+.06*x;
      m.p[k+2]=.746*z-.666*x-.043*y
    }
    m.mesh(root)
  }
  david();
  function duomo(){
    const m=new Obra(),blanco=0xfff1de,rosa=0xd98b75,marmo=0x284944;
    const root=group(ciudad,-2,1.52,-98);
    const franja=(y,w,h,c,z=.17)=>m.wall(0,y,z,w,h,.32,c);
    function roseton(x,y,z,r){
      for(const [k,c] of [[1.12,marmo],[1.06,blanco],[1,rosa],[.92,blanco],[.85,verde],[.75,noche]])
        m.disco(x,y,z+=.012,r*k,c,48);
      for(let i=0;i<20;i++){
        const a=i*PI/10;
        m.rod([x,y,z+.016],[x+r*.78*sin(a),y+r*.78*cos(a),z+.016],r*.017,r*.028,blanco,4);
        m.disco(x+r*.616*sin(a+.157),y+r*.616*cos(a+.157),z+.026,r*.071,0xc17b62,9)
      }
      m.disco(x,y,z+.066,r*.26,hueso);
      m.disco(x,y,z+.084,r*.182,rosa)
    }
    function fronton(x,y,z,w,h){
      const pico=(u,v,c)=>m.pol([[x-u,y,v],[x,y+u*h/w,v],[x+u,y,v]],c);
      pico(w,z,marmo);pico(w-.29,z+.034,blanco);pico(w-.74,z+.064,rosa);pico(w-1.11,z+.078,blanco);
      for(let i of [-1,1])m.rod([x+i*w,y,z+.15],[x,y+h,z+.15],.109,.113,blanco,7)
    }
    m.wall(0,6.11,-13,20.72,12.22,26,blanco);
    m.wall(0,13.43,-13,9.23,4.89,26,blanco);
    for(let i of [-1,1]){
      m.wall(2.48*i,17.14,-12.97,5.67,.27,26.01,siena,0,0,0,-.47*i);
      m.wall(7.5*i,13.06,-13,6.41,.3,25.9,teja,0,0,0,-.317*i);
      for(let j=0;j<5;j++){
        const z=-2-j*4.44;
        m.wall(i*10.4,6.2,z,.33,12.45,.39,marmo);
        m.wall(i*10.45,7,z-1.94,.18,7.47,2.7,marmo);
        m.wall(i*10.54,7,z-1.94,.15,7.18,2.34,blanco);
        m.wall(i*10.64,7.7,z-1.94,.12,4.29,1.25,noche);
        m.wall(i*10.73,7.7,z-1.94,.08,4.31,.1,hueso);
        m.cyl(i*10.4,13,z,.44,2.6,blanco,6,.02)
      }
      for(const y of [.48,1.12,2.31,4.28,5.77,10.32,11.91])m.wall(i*10.43,y,-13,.29,.145,25.94,marmo)
    }
    for(let j=0;j<15;j++)franja(.45+j*.815,20.7,.111,marmo,.064);
    for(const [y,w] of [[.33,21],[7.96,21],[8.52,21],[11.81,21],[15.48,9.61]]){
      franja(y,w,.44,verde,.18);franja(y+.08,w+.1,.146,blanco,.32)
    }
    for(let i of [-1,0,1]){
      const x=i*7.38,r=i?1.29:2.08,y=i?3.14:3.85;
      m.plano(x,y/2,.27,r*2,y,0x493435);
      m.disco(x,y,.29,r,0x743c32);
      m.plano(x,y/2,.32,.11,y,oro);
      for(let j=0;j<4;j++){
        const c=[crema,marmo,blanco,rosa][j];
        m.arco(x,y,.34+j*.01,r+j*.19,r+j*.19,.195,c,24);
        for(let l of [-1,1])m.cyl(x+l*(r+.09+j*.19),y/2,.37,.11,y,c,8)
      }
      fronton(x,y+.28,.481,r+1.23,r+2.32);
      roseton(x,i?10.12:12.06,.441,i?1.15:2.42);
      fronton(x,i?12.14:15.82,.21,i?3.25:5.22,i?3.22:4.29);
      roseton(x,i?13.06:17.27,.39,i?.432:.72)
    }
    for(let i of [-10.22,-4.45,4.45,10.22]){
      const h=abs(i)>6?13.19:17.69;
      m.wall(i,h/2,.48,.77,h,.67,marmo);
      for(let j of [-1,1])m.wall(i+j*.243,h/2,.857,.137,h,.15,blanco);
      for(let j=0;j<h-1;j+=1.38)m.wall(i,j+.51,.81,.94,.18,.26,crema);
      m.cyl(i,h+1,.48,.59,2.56,hueso,5,.013)
    }
    // El tambor octogonal, los ocho paños de ladrillo y los nervios de piedra.
    const z=-22;
    const oct=(r,y)=>Array.from({length:8},(_,j)=>[sin((j+.5)*PI/4)*r,y,z+cos((j+.5)*PI/4)*r]);
    const perfil=[[14,11.58],[19,11.55],[19.4,11.84],[19.82,11.19]];
    for(let j=0;j<=32;j++){
      const a=j/32;perfil.push([19.84+13.3*a,11.18-2.21*a-7.35*a*a])
    }
    let prev;
    for(const [i,[y,r]]of perfil.entries()){
      const pts=oct(r,y);
      if(prev)for(let j=0;j<8;j++){
        const l=(j+1)%8,a=(j+1)*PI/4;
        const col=i<4?i===2?marmo:crema:i%3===0?0xc64c2e:0xd1522c;
        const dy=perfil[i-1][1],dr=perfil[i-1][0],tilt=atan2(dy-r,y-dr);
        m.pol([prev[j],prev[l],pts[l],pts[j]],col,[sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt)]);
        m.rod(prev[j],pts[j],.219,.219,blanco,8);
        if(i>4&&i%2===0)m.rod(pts[j],pts[l],.019,.019,0x9b3b26,4)
      }
      prev=pts
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4,g=group(root,10.7*sin(a),16.7,z+10.7*cos(a));
      g.rotation.y=a;
      const b=new Obra();b.disco(0,0,.03,1.83,verde);b.disco(0,0,.07,1.58,hueso);b.disco(0,0,.1,1.32,noche);
      for(let s of [-1,1])b.plano(2.71*s,0,.13,.13,4.48,verde);
      b.mesh(g)
    }
    for(let s of [-1,1]){
      m.cyl(s*10,6.21,z,5.97,12.42,crema,12);
      m.cyl(s*10,12.44,z,6.12,.45,blanco,12);
      m.cyl(s*10,14.23,z,6.24,3.21,siena,12,1);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        m.cyl(10*s+5.88*sin(a),6,z+5.88*cos(a),.28,12,blanco,6)
      }
    }
    m.cyl(0,33.23,z,1.99,.53,crema,8);
    m.cyl(0,34.83,z,1.19,2.88,verde,8);
    for(let i=0;i<8;i++)m.cyl(1.33*sin(i*PI/4),34.72,z+1.33*cos(i*PI/4),.214,2.64,blanco,8);
    m.cyl(0,36.16,z,1.65,.34,blanco,8);
    m.cyl(0,37.36,z,1.32,2.24,crema,8,.27);
    m.ball(0,38.85,z,.56,.56,.56,oro);
    m.cyl(0,39.89,z,.074,1.36,oro,7);
    m.wall(0,40,z,1.09,.104,.104,oro);
    m.mesh(root);
    // Campanile de Giotto: mármol a tres colores y vanos geminados.
    const torre=group(root,-13.93,0,1);
    const b=new Obra();
    b.wall(0,14.88,0,5.57,29.76,5.57,hueso);
    for(const y of [1,4.44,8.1,11.75,16.75,21.91,28.85,29.59]){
      b.wall(0,y,0,5.84,.46,5.84,verde);b.wall(0,y,0,5.97,.115,5.97,hueso)
    }
    b.wall(0,29.99,0,6.13,.37,6.13,hueso);
    for(const i of [-1,1])for(const j of [-1,1])b.cyl(2.65*i,15,2.65*j,.41,30.1,crema,8);
    b.mesh(torre);
    for(let i=0;i<4;i++){
      const lado=new Obra();
      for(const x of [-2.27,-1.92,1.92,2.27])lado.plano(x,14.48,2.81,.15,28.5,marmo);
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
        lado.plano(k*1.14,2.72+j*3.59,2.83,1.03,2.84,verde);
        lado.plano(k*1.14,2.72+j*3.59,2.84,.89,2.6,blanco);
        lado.plano(k*1.14,2.72+j*3.59,2.85,.56,2,rosa)
      }
      for(const y of [13.77,18.86,24.49]){
        const h=y>22?4.06:2.62;
        for(let j=0;j<4;j++)lado.ventana((j-1.5)*.8,y,2.85,.55,h,noche,true);
        lado.arco(0,y+h/2,2.94,1.63,1.49,.18,verde)
      }
      lado.mesh(torre).rotation.y=i*PI/2
    }
    return root
  }
  const catedral=duomo();
  // Los planos comparten la luz del atardecer. Solo se dibuja el barrio
  // que entra en cuadro, para poder cruzar la ciudad en un corte.
  const centro=group(ciudad);
  for(const o of [...ciudad.children])if(o!==boveda&&o!==centro)centro.add(o);
  const galeria=group(ciudad),croce=group(ciudad),repubblica=group(ciudad);
  const marfil=0xfff4db,gris=0x5c5057,prado=0x285253,granate=0xa7282e;
  function plaza(root,ancho,fondo,z){
    const m=new Obra();
    m.wall(0,-.17,z,ancho,.34,fondo,0xb38a70);
    for(let i=-ancho/2;i<=ancho/2;i+=2.5)m.wall(i,.013,z,.043,.023,fondo,0xecbe90);
    for(let i=-fondo/2;i<=fondo/2;i+=1.25)m.wall(0,.01,z+i,ancho,.022,.042,0xe6b88f);
    m.mesh(root)
  }
  function palazzi(root,x,z,angulo,n){
    const m=new Obra();
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*7.5,h=9+azar()*6;
      m.wall(u,h*.5,-4,7.53,h,8,elige([0xc47555,0xd99051,0xf6c783,0xffd699]));
      m.tejado(u,h,-4,7.76,8.35);
      m.wall(u,h-.4,0,7.61,.3,.44,crema);
      for(let j=-1;j<2;j++){
        m.ventana(u+j*2.35,1.52,.07,1.91,2.52,azar()<.47?luz:0x49343a,true);
        for(let l=4.94;l<h-.86;l+=2.73){
          const a=u+j*2.35;
          m.plano(a,l,.08,1.71,1.62,verde);
          m.plano(a,l,.093,.88,1.64,azar()<.21?luz:noche);
          m.plano(a,l-.87,.16,1.19,.13,marfil)
        }
      }
      m.wall(u,3.98,.33,7.5,.18,.81,crema)
    }
    m.mesh(root,x,0,z).rotation.y=angulo
  }
  // Piedras grises, nichos y la logia que enmarca el río al sur de los Uffizi.
  function uffizi(){
    plaza(galeria,36,67,15);
    const m=new Obra(),piedra=0x645963;
    m.wall(0,12.67,-20,40,4.27,6,0xe3bd92);
    for(let i=0;i<28;i++){
      const p=a=>[3.98*cos(a*PI/28),6.54+3.98*sin(a*PI/28),-17];
      const a=p(i),b=p(i+1);
      m.pol([a,b,[b[0],10.74,-17],[a[0],10.74,-17]],crema);
      m.pol([a,b,[b[0],b[1],-20],[a[0],a[1],-20]],gris,[0,-1,0])
    }
    m.arco(0,6.54,-16.83,3.77,3.77,.61,piedra,28);
    palazzi(galeria,0,-71,0,9);
    m.wall(0,-1,-48,85,.12,61,0x486778);
    for(let i=0;i<160;i++)m.wall(26*azar()-13,-.92,-19-azar()*48,.38+azar()*1.41,.016,.105,elige([luz,0xff9061,0x907079]));
    for(let i=-1;i<=1;i++){
      m.wall(8*i,.34,-18,8,.13,.43,crema);
      for(let j=0;j<20;j++)m.cyl(8*i+j*.4-4,.58,-18,.062,.88,gris,6)
    }
    m.wall(0,1.04,-18,24,.13,.4,crema);
    for(let j=-14;j<=14;j++)m.cyl(j*.42,11.33,-16.19,.093,.88,crema,6);
    for(let i=-7;i<=7;i++)m.ventana(i*1.77,12.76,-16.9,1.04,1.93,0x432d3c);
    for(const s of [-1,1]){
      m.wall(s*6.37,8.68,-16.48,4.7,3.57,.79,crema);
      for(const x of [4.1,7.25]){
        m.cyl(x*s,3.56,-16.2,.51,6.76,piedra,12,.44);
        m.wall(x*s,6.94,-16.2,1.23,.56,1.29,marfil);
        m.wall(x*s,.68,-16.2,1.29,1.36,1.35,gris)
      }
      for(let j=0;j<2;j++)m.wall(s*(5.32+j*1.22),8.74,-16,.86,2.11,.48,piedra);
    }
    for(const y of [10.93,11.38,14.73])m.wall(0,y,-16.5,26,.36,1.35,gris);
    m.tejado(0,14.87,-19,26,6.77);m.mesh(galeria);
    for(const s of [-1,1]){
      const a=new Obra();
      a.wall(0,9.78,-3.1,54,10.48,6.2,0xf1d1ab);
      a.wall(0,2.31,-4.05,54,4.62,1,0x483747);
      a.wall(0,.17,-1.7,54,.36,4.8,crema);
      for(let j=-8;j<9;j++){
        const x=3*j;
        a.cyl(x,2.44,0,.24,4.28,piedra,10,.21);
        a.wall(x,.55,0,.77,.48,.77,piedra);
        a.wall(x,4.39,0,.75,.45,.75,gris);
        for(const y of [6.62,9.76,13.17]){
          a.plano(x,y,.04,1.78,2.43,gris);
          a.ventana(x,y,.063,1.22,1.97,y>11&&j%3===0?luz:noche);
          if(y===6.62){
            a.pol([[x-1.11,7.83,.21],[x,8.42,.21],[x+1.11,7.83,.21]],gris);
            a.pol([[x-.84,7.92,.23],[x,8.3,.23],[x+.84,7.92,.23]],crema)
          }
          if(y>11)a.wall(x+1.52,13.17,.09,.38,3.2,.3,piedra)
        }
        if(j%3===0){
          a.wall(x,2.51,.1,1.63,4.35,.96,gris);
          a.plano(x,2.44,.61,1.22,2.34,tinta);a.disco(x,3.61,.61,.61,tinta);
          a.arco(x,3.61,.63,.61,.61,.15,crema);
          a.wall(x,1.14,.73,1.51,.29,.88,marfil);
          a.cyl(x,2.3,.82,.39,1.88,hueso,8,.23);
          a.ball(x,3.47,.81,.24,.31,.25,marfil,8,6);
          a.rod([x-.25,3,.84],[x+.23,2.48,1.09],.125,.096,marfil,6)
        }else farol(a,x,4.07,.52)
      }
      for(const y of [4.63,5.08,8.59,11.37,14.83]){
        a.wall(0,y,.13,54,.35,.74,gris);
        a.wall(0,y+.11,.13,54,.067,.83,crema)
      }
      a.tejado(0,15,-3,54,7.2);
      a.mesh(galeria,7.57*s,0,10).rotation.y=-s*PI/2
    }
  }
  uffizi();
  function santaCroce(){
    plaza(croce,96,66,21);
    for(const s of [-1,1]){
      palazzi(croce,29*s,-4,0,5);
      palazzi(croce,41*s,21,-s*PI/2,7)
    }
    const m=new Obra(),blanco=0xfff9ea,rosa=0xd38d73;
    const remate=(x,y,z,r,h)=>{
      let k=0;
      for(const [a,c] of [[1,prado],[.95,blanco],[.84,prado],[.78,blanco],[.7,prado],[.64,marfil]]){
        const q=z+.016*k++;
        m.pol([[x-r*a,y,q],[x,y+h*a,q],[x+r*a,y,q]],c)
      }
      m.wall(x,y,z+.13,r*2,.24,.31,prado)
    };
    m.wall(0,6.1,-13,23.3,12.2,26,blanco);
    m.wall(0,14.11,-13,10.01,5.48,26,blanco);
    m.tejado(0,16.9,-13,10,26);
    for(let i=0;i<6;i++)m.wall(0,.084+i*.169,1.88-i*.33,26.8-i*.44,.17,4.2-i*.54,crema);
    for(const s of [-1,1]){
      m.wall(7.86*s,13.43,-12.63,7.99,.23,25.89,teja,0,0,0,-s*.44);
      const puntos=[[4.73*s,16.73,.11],[11.68*s,12.19,.11],[4.73*s,12.19,.11]];
      m.pol(puntos,marfil);
      for(const j of [0,.48,1])m.rod([4.73*s,16.64-j,.2],[(11.7-j*1.54)*s,12.14,.2],.108,.109,prado,4);
      m.wall(8.35*s,6.45,.12,6.23,11.47,.15,prado);
      m.wall(8.35*s,6.45,.21,5.95,11.21,.11,blanco);
      for(const y of [2.4,6.84,11.85])m.plano(8.31*s,y,.3,6.11,.22,prado);
      for(let j=0;j<7;j++){
        m.plano(8.32*s,7.49+.62*j,.32,6.02,.08,prado)
      }
    }
    for(const y of [1.73,2.1,7.46,7.9,11.73,16.52])m.plano(0,y,.27,10.16,.19,prado);
    for(let i=-4;i<=4;i++)for(let j=0;j<7;j++){
      m.plano(i*1.035,12.21+j*.622,.28,.96,.53,prado);
      m.plano(i*1.035,12.21+j*.622,.31,.89,.45,marfil)
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=s*(2.63+i*.61);
      m.plano(x,6.87,.31,.51,8.94,prado);
      m.plano(x,6.87,.34,.36,8.74,marfil);
      m.arco(x,11.34,.33,.2,.29,.075,prado,8)
    }
    for(let i=-1;i<=1;i++){
      const x=i*8.23,r=i?1.32:1.75,h=i?4.3:5.09;
      m.plano(x,(1+h)/2,.4,2*r,h-1,0x563339);
      m.plano(x,(1+h)/2,.43,.089,h-1,oro);
      m.disco(x,h,.47,r,rosa);
      for(let j=0;j<4;j++){
        const a=r+.17*j,c=j%2?marfil:prado;
        m.arco(x,h,.54+j*.021,a,a,.17,c);
        for(let s of [-1,1])m.cyl(x+(a+.08)*s,.5+h/2,.53,.105,h-1,c,8)
      }
      remate(x,h+.3,.66,r+1.58,i?3.56:4.83);
      const y=i?9.72:13.12,R=i?1.45:2.48;
      for(const [k,c] of [[1,prado],[.94,blanco],[.82,prado],[.76,marfil],[.67,noche]])m.disco(x,y,1-.23*k,R*k,c,32);
      for(let j=0;j<16;j++){
        const a=PI*j/8;
        m.rod([x,y,.9],[x+cos(a)*R*.69,y+sin(a)*R*.69,.9],.029,.056,crema,4)
      }
      m.disco(x,y,.99,R*.21,rosa)
    }
    for(const x of [-11.6,-5.18,5.18,11.6]){
      const h=abs(x)>6?12.38:16.87;
      m.wall(x,h/2,.38,.72,h,.78,prado);
      for(let i=0;i<10;i++)m.plano(x,(i+.5)*h/10,.79,.57,h/10-.12,blanco);
      m.wall(x,h,.46,1.01,.36,.91,marfil);
      m.cyl(x,h+1,.43,.6,1.92,blanco,4,.02)
    }
    remate(0,16.79,.44,5.53,5.86);
    for(let j=0;j<6;j++){
      const p=a=>[1.19*sin(a*PI/3),18.6+1.19*cos(a*PI/3),.75];
      m.rod(p(j),p(j+2),.079,.079,0x253d58,6)
    }
    m.cyl(0,23.28,.47,.074,2.02,prado,6);m.wall(0,23.5,.48,1.19,.137,.129,prado);
    // Dante de perfil, con la capa y el libro, en el lado de la escalinata.
    m.wall(-13.37,1.2,4,2.63,2.4,2.41,0xb9a68f);
    m.wall(-13.37,2.58,4,3.01,.36,2.91,marfil);
    m.cyl(-13.37,4.28,4,.93,3.02,marfil,10,.48);
    m.ball(-13.37,6.18,4,.43,.58,.43,marfil,9,8);
    m.ball(-13.42,6.39,3.91,.54,.42,.49,crema,10,6);
    m.wall(-13.17,5.01,4.66,.96,.96,.19,crema,0,.49,0,.16);
    m.rod([-14,5.54,4.06],[-13.23,4.95,4.86],.26,.19,marfil,8);
    m.mesh(croce)
  }
  santaCroce();
  const giostra=group(repubblica,-2.62,0,2.1);
  function piazza(){
    plaza(repubblica,98,76,15);
    const m=new Obra(),piedra=0xdbb282,bronce=0xa6662d;
    palazzi(repubblica,0,-23,0,11);
    for(const s of [-1,1]){
      palazzi(repubblica,29*s,17,-s*PI/2,8);
      m.wall(18.86*s,8.35,-11.3,25.9,16.7,6.6,piedra);
      for(let j=0;j<7;j++){
        const x=s*(7.95+j*3.67);
        m.plano(x,1.81,-7.97,2.74,3.62,tinta);
        m.disco(x,3.62,-7.96,1.37,tinta);
        m.arco(x,3.62,-7.8,1.37,1.37,.22,marfil);
        for(const y of [7.6,11.31,14.73])m.ventana(x,y,-7.93,1.25,2.04,azar()>.46?luz:gris,y===7.6);
        for(const i of [-1,1])m.cyl(x+i*1.52,2,-7.61,.21,4,crema,8)
      }
      m.wall(5.58*s,8.81,-10.03,3.95,17.62,6.71,crema);
      for(const y of [5.53,9.41,13.07,16.67])m.wall(18.97*s,y,-7.88,26.26,.28,.74,marfil);
      for(const x of [4.23,6.78]){
        m.cyl(x*s,7.44,-6.47,.45,10.48,marfil,10,.37);
        m.wall(x*s,1.1,-6.47,1.37,2.2,1.39,piedra);
        m.wall(x*s,12.76,-6.47,1.19,.51,1.19,marfil)
      }
    }
    for(let i=0;i<26;i++){
      const p=a=>[3.62*cos(a*PI/26),7.57+3.62*sin(a*PI/26),-6.71];
      const a=p(i),b=p(i+1);
      m.pol([a,b,[b[0],13,-6.71],[a[0],13,-6.71]],crema);
      m.pol([a,b,[b[0],b[1],-13],[a[0],a[1],-13]],0x684153,[0,-1,0])
    }
    m.arco(0,7.57,-6.59,3.62,3.62,.45,marfil,26);
    m.wall(0,15.28,-10.04,15.14,4.76,6.71,crema);
    for(const y of [12.94,13.48,17.22,17.81])m.wall(0,y,-9.6,15.99,.39,7.4,marfil);
    m.plano(0,15.35,-6.59,9.2,2.81,bronce);
    m.plano(0,15.35,-6.55,9.04,2.66,hueso);
    for(let i=0;i<3;i++)for(let j=-13;j<=13;j++)
      m.plano(j*.246,14.85+i*.51,-6.53,azar()*.105+.019,.28,gris);
    m.mesh(repubblica);
    const a=new Obra();
    for(const [y,r,d,c]of [[.13,4.75,.26,bronce],[.31,4.51,.24,oro],[.49,4.39,.18,0xedc583],
      [4.93,4.68,.37,granate],[5.16,4.84,.13,oro],[5.41,4.78,.41,crema],[5.65,4.9,.13,oro]]){
      a.cyl(0,y,0,r,d,c,48)
    }
    a.cyl(0,2.75,0,1.03,4.41,granate,16);
    for(let i=0;i<24;i++){
      const ang=i*TAU/24,x=sin(ang),z=cos(ang),p=(j,r,y)=>[sin(j*TAU/24)*r,y,cos(j*TAU/24)*r];
      a.pol([p(i,4.87,5.7),p(i+1,4.87,5.7),[0,7.43,0]],i%2?granate:marfil,[x*.36,.93,z*.36]);
      a.rod(p(i,4.89,5.71),[0,7.46,0],.035,.035,oro,5);
      a.ball(4.78*x,5.4,4.78*z,.25,.23,.25,i%2?granate:verde,7,5);
      for(let j=0;j<3;j++)a.ball(...p(i+j/3,4.77,4.92),.082,.082,.082,luz2,5,4);
      if(i%2)continue;
      a.cyl(x*3.46,2.72,z*3.46,.052,4.31,oro,7);
      a.cyl(x*1.06,2.72,z*1.06,.062,4.31,oro,6);
      const h=new Obra(),c=i%6===0?0xd17437:marfil;
      h.ball(0,0,0,.65,.31,.26,c,10,7);
      h.rod([.31,0,0],[.55,.59,0],.24,.15,c,8);
      h.ball(.68,.58,0,.297,.169,.16,c,9,6);
      h.ball(.34,.37,0,.114,.28,.167,bronce,7,5);
      h.rod([-.45,.11,0],[-.91,-.22,0],.135,.045,bronce,7);
      h.wall(-.05,.184,0,.51,.19,.56,i%4?granate:verde,.052);
      for(const j of [-1,1]){
        h.cyl(.46,.79,j*.094,.071,.22,c,5,.008);
        h.ball(.65,.65,j*.143,.047,.044,.035,noche,6,4);
        for(const l of [-1,1]){
          const u=.49*l+.17*j;
          h.rod([.32*l,0,j*.14],[u,-.379,j*.17],.107,.073,c,7);
          h.rod([u,-.379,j*.17],[u-.113,-.689,j*.17],.069,.055,c,6)
        }
      }
      h.mesh(giostra,x*3.46,1.93+.26*sin(i*2),z*3.46).rotation.y=ang
    }
    a.cyl(0,7.92,0,.062,1.64,oro,7);
    a.ball(0,7.41,0,.28,.29,.28,oro);
    a.pol([[0,8.68,0],[1.27,8.29,.07],[0,7.94,0]],granate);
    a.mesh(giostra)
  }
  piazza();
  function battistero(){
    const root=group(centro,-5.24,1.52,-84.33),m=new Obra(),r=5.63;
    // Caras del octágono de San Giovanni y su tejado de mármol.
    for(let i=0;i<8;i++){
      const a=i*PI/4,p=(j,radio,y)=>[sin(j)*radio,y,cos(j)*radio];
      const b=a-PI/8,c=a+PI/8;
      m.pol([p(b,r,9.97),p(c,r,9.97),p(c,.87,12.76),p(b,.87,12.76)],marfil,[sin(a)*.5,.87,cos(a)*.5]);
      m.rod(p(b,r,9.99),p(b,.87,12.79),.063,.055,prado,6);
      const lado=new Obra();
      lado.wall(0,4.96,-.41,4.37,9.92,.82,marfil);
      for(const y of [.29,.65,3.54,3.91,7.83,8.17,9.49,9.88])lado.wall(0,y,.07,4.48,.15,.25,prado);
      for(let j=-1;j<2;j++){
        const x=1.36*j;
        for(const y of [2.08,5.51,8.83]){
          const h=y>8?.86:2.52;
          lado.plano(x,y,.031,1.18,h,prado);
          lado.plano(x,y,.045,.99,h-.19,marfil);
          lado.plano(x,y,.061,.75,h-.41,prado);
          lado.plano(x,y,.075,.63,h-.54,y===5.51?noche:marfil)
        }
        lado.arco(x,6.65,.094,.572,.82,.127,prado,12);
        lado.cyl(x-.673,5.29,.087,.089,2.58,prado,7)
      }
      for(const s of [-1,1])lado.wall(2.07*s,4.99,.1,.22,9.69,.2,prado);
      if(i%2===0){
        lado.plano(0,1.76,.21,2.27,3.52,prado);lado.plano(0,1.69,.25,1.89,3.27,0xae6328);
        for(let l=0;l<5;l++)for(const s of [-1,1]){
          lado.plano(s*.464,.39+l*.633,.27,.823,.563,oro);
          lado.disco(s*.464,.39+l*.633,.28,.218,0xc97925,10)
        }
      }
      lado.mesh(root,5.19*sin(a),0,5.19*cos(a)).rotation.y=a
    }
    m.cyl(0,13.32,0,.81,1.28,marfil,8);
    m.cyl(0,14.14,0,.97,.56,prado,8,.27);
    m.ball(0,14.51,0,.21,.23,.21,oro,10,6);
    m.mesh(root);
    return root
  }
  const baptisterio=battistero();
  // Las palomas se separan al paso de Platón sobre el agua y en Santa Croce.
  const bandada=group(ciudad);
  const aves=Array.from({length:6},(_,i)=>{
    const ave=group(bandada),cuerpo=new Obra(),plumas=i%3?0xb7b4c5:marfil;
    cuerpo.ball(0,0,0,.084,.085,.169,plumas,7,5);
    cuerpo.ball(0,.051,.157,.058,.063,.071,gris,6,5);
    cuerpo.pol([[-.083,.004,-.11],[.083,.004,-.11],[.11,-.03,-.31],[-.11,-.03,-.31]],gris);
    cuerpo.mesh(ave);
    const alas=[-1,1].map(s=>{
      const m=new Obra();
      m.pol([[0,0,.105],[.26*s,.074,.081],[.51*s,0,-.17],[.13*s,0,-.109]],plumas);
      m.pol([[.26*s,.074,.081],[.47*s,.011,-.085],[.51*s,0,-.17]],gris);
      return m.mesh(ave)
    });
    return {ave,alas}
  });
  function palomas(t){
    const rio=t<5;
    bandada.visible=(rio&&t<4.64)||(t>=11.52&&t<13.92);
    if(!bandada.visible)return;
    aves.forEach(({ave,alas},i)=>{
      const s=i%2?1:-1,k=t-(rio?3.21:11.42)-i*.069;
      const a=max(0,k),fase=24*t+i*3;
      const x=s*(.41+.36*i+(rio?4.13:6.82)*a);
      const y=.32+.14*i+(rio?6.6:4.29)*a+.1*sin(fase);
      ave.position.set(rio?x-1:x-8.28,y,(rio?25.77:17.44)+i*.74-2.27*a);
      ave.rotation.set(-.34,s*2.08,.12*s,'YXZ');
      ave.scale.setScalar(rio?1.07:1.55);
      alas[0].rotation.z=-.88*sin(fase);alas[1].rotation.z=.88*sin(fase)
    })
  }

  // Cada punto fija un instante, no una pausa. Las tangentes son comunes a
  // ambos lados, incluso donde el vuelo se ralentiza junto al David.
  function curva(keys,t){
    let k=0;
    while(k<keys.length-2&&t>keys[k+1][0])k++;
    const a=keys[max(0,k-1)],b=keys[k],c=keys[k+1],d=keys[min(keys.length-1,k+2)];
    const dur=c[0]-b[0],u=sat((t-b[0])/dur),v=1-u;
    const r=[];
    for(let i=1;i<b.length;i++){
      const m=(c[i]-a[i])*dur/(c[0]-a[0]),n=(d[i]-b[i])*dur/(d[0]-b[0]);
      r.push(mix(b[i],c[i],u*u*(3-2*u))+u*v*(v*m-u*n))
    }
    return r
  }
  const salto=[
    [0,0,-.923,1.78],[1.23,0,-.923,1.78],[1.48,0,-.923,1.78],
    [1.84,.01,-.36,1.29],[2.25,.04,.05,.54],[2.74,.06,.27,-.55],
    [3.51,.18,.61,-2.62],[4.3,.52,1.33,-5.7]
  ];
  // En cada plano la primera curva es la trayectoria de Platón. La segunda
  // da la órbita, la distancia, la altura y el desplazamiento del encuadre.
  // Los tramos se cortan en movimiento sobre el pulso del acompañamiento.
  const planos=[
    {inicio:2.72,lugar:centro,
     ruta:[
      [2.41,-9.6,10.05,52],[3.38,-5.61,7.23,39.11],[4.12,-.97,2.47,26.24],
      [4.67,.75,1.04,16.91],[5.01,.22,1.36,10.84],[5.99,-.75,4.2,-7.77],
      [6.68,.74,3.54,-21.55],[7.43,-.93,4.18,-35.81],
      [8.14,-.24,4.34,-43.32],[8.65,.17,4.72,-47.42],
      [9.05,-1.47,5.84,-51.55],[9.55,-4.95,8.48,-58.72]
     ],camara:[
      [2.52,-.17,4.31,1.72,.38,-.1],[3.49,-.13,3.67,1.31,.41,-.09],
      [4.43,-.12,3.23,.51,.36,.04],[4.96,.21,3.05,.68,.33,-.03],
      [5.92,.05,3.65,1.04,.4,0],[6.79,-.08,3.08,.73,.32,.01],
      [7.6,.04,3.66,.56,.47,.13],[8.25,.04,3.16,.52,.45,.28],
      [8.72,-.13,3.26,.61,.41,.37],[8.89,-.42,3.42,.78,.39,.45],[9.04,-.94,3.56,.84,.38,.49],[9.14,-1.30,3.68,.89,.37,.48]
     ]},
    {inicio:9.12,lugar:galeria,
     ruta:[
      [8.82,-2.61,4.91,-12.1],[9.24,-1.22,4.33,-6.2],[9.98,1.09,2.31,5.6],
      [10.86,-1.17,3.81,20.64],[11.74,2.82,6.34,36.64]
     ],camara:[
      [9,.16,4.55,.43,.33,.15],[9.89,-.11,4.16,1.12,.33,-.11],
      [10.91,.067,3.22,.47,.27,.11],[11.7,-.31,2.73,.26,.23,-.27]
     ]},
    {inicio:11.52,lugar:croce,
     ruta:[
      [11.22,-24.12,8.9,19.86],[12.07,-11.54,6.16,25.22],
      [12.95,2.01,6.87,26.7],[13.62,12.14,9.96,22.64],[14.12,19.19,12.17,16.71]
     ],camara:[
      [11.4,-.54,4.6,1.31,.33,.19],[12.42,-.19,4.03,1.1,.37,.09],
      [13.13,.14,3.47,1.17,.37,-.074],[14,.53,3.96,1.36,.34,-.16]
     ]},
    {inicio:13.92,lugar:repubblica,
     ruta:[
      [13.71,-4.72,6.56,28.22],[14.63,-1.46,4.64,17.04],[15.48,2.29,2.23,7.64],
      [16.12,4.52,2.91,1.39],[16.74,2.55,3.42,-3.45],[17.31,-.15,4.41,-9.56]
     ],camara:[
      [13.83,.03,4.71,1.65,.4,.06],[14.78,.09,3.56,1.19,.31,-.09],
      [15.39,.52,3.66,.72,.24,-.24],[16,1.14,4.02,.58,.32,-.18],
      [16.59,.66,3.79,.61,.32,-.04],[17.24,-.08,3.17,.72,.37,0]
     ]},
    {inicio:17.12,lugar:centro,
     ruta:[
      [16.84,-8.32,11.38,-65.82],[17.68,-2.5,9.63,-74.18],[18.54,3.09,10.11,-82.41],
      [19.25,4.63,16.22,-90.88],[20.15,8.16,23.88,-102.72],
      [21.13,13.43,28.03,-115.3],[22.07,15.23,31.12,-128.54],
      [23.07,7.74,32.96,-140.56],[24.4,-10.07,33.52,-153.33],[25.45,-29.83,36,-158.23]
     ],camara:[
      [17,.09,4.27,1.49,.36,-.09],[17.73,.31,3.61,1.11,.34,-.21],
      [18.42,.51,3.97,1.26,.36,-.25],[19.17,.32,4.03,.96,.46,-.19],
      [20.31,.42,3.7,1.64,.37,.01],[21.21,1.17,3.92,1.6,.34,-.08],
      [22.05,2.03,3.49,1.02,.36,-.08],[23.36,2.99,3.47,.69,.36,.09],
      [24.95,3.94,4.28,1.26,.33,.04],[25.4,4.21,4.57,1.54,.31,-.06]
     ]}
  ];
  // Fijar las salvas en el espacio del plano. La cámara puede adelantarlas
  // y los tejados las ocultan aunque el jugador cambie la orientación.
  const cielo=Fiesta.fuegos(entorno,ciudad),visor=new M.PerspectiveCamera();
  const salvas=[
    [3.38,.22,.21,.18,0],[3.92,.79,.19,.16,2],[7.63,.19,.15,.13,1],
    [12.26,.78,.21,.17,3],[12.93,.19,.17,.16,2],
    [14.75,.23,.16,.15,4],[15.46,.79,.18,.16,0],
    [17.96,.79,.17,.155,2],[19.68,.22,.18,.18,0],[20.86,.8,.21,.17,1],
    [21.64,.24,.14,.145,3],[22.53,.81,.26,.18,4],
    [23.16,.22,.29,.2,0],[23.87,.78,.22,.2,2],[24.36,.27,.25,.19,1]
  ];
  let proporcion,plano;
  function iluminarCielo(t,vertical,aspecto,c,w,h){
    if(proporcion!==aspecto){
      proporcion=aspecto;
      for(const toma of planos)toma.salvas=[];
      const L=70,k=Math.tan((51+18*vertical)*PI/360);
      for(const [hora,u,v,radio,id]of salvas){
        let toma=planos[0];
        for(const sig of planos)if(sig.inicio<=hora)toma=sig;
        const [x,y,z]=curva(toma.ruta,hora),[ang,d,alto,abajo,lado]=curva(toma.camara,hora);
        const dist=d*(1+.1*vertical);
        visor.position.set(x+sin(ang)*dist,y+alto,z+cos(ang)*dist);
        visor.lookAt(x,y+.435,z);
        const p=vec((2*u-1+lado*(.67+.33*vertical))*L*aspecto*k,(1-2*v+abajo)*L*k,-L)
          .applyQuaternion(visor.quaternion).add(visor.position);
        toma.salvas.push([hora,p.x,p.y,p.z,2*L*k*min(1,aspecto)*radio,id,2])
      }
    }
    cielo(camera,t,plano.salvas,c,w,h)
  }
  function posicion(t,lejos){
    const [x,y,z]=curva(lejos?plano.ruta:salto,lejos?t:t*1.52);
    return vec(x,y+(lejos?.096*sin(4.29*t):0),z)
  }
  const luzSol=vec(-119,33,91);
  const polvo=Array.from({length:48},()=>[azar(),azar()*TAU,.26+azar()*.5,azar()+.58]);
  function destello(c,x,y,r,color){
    const brillo=c.createRadialGradient(x,y,0,x,y,r);
    brillo.addColorStop(0,color);brillo.addColorStop(1,'rgba(255,173,79,0)');
    c.fillStyle=brillo;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function ambiente(c,t,w,h,lejos,k){
    c.clearRect(0,0,w,h);
    c.save();
    const u=min(w,h),p=vec();
    function halo(v,r,color){
      p.copy(v).project(camera);
      if(abs(p.x)<1.9&&abs(p.y)<1.9&&abs(p.z)<1)
        destello(c,w*(1+p.x)*.5,h*(1-p.y)*.5,r,color)
    }
    c.globalCompositeOperation='lighter';
    if(lejos){
      if(t>20&&t<24)halo(p.copy(camera.position).add(luzSol),.74*u,'rgba(255,143,41,.32)');
      if(plano.lugar===centro)for(const punto of lamparas){
        const d=camera.position.distanceTo(punto);
        if(d<9)halo(punto,u*.54/max(2,d),'rgba(255,139,49,.46)')
      }
    }else{
      for(const bombilla of casa.bombillas)halo(bombilla,u*.11,'rgba(255,156,62,.32)');
      halo(casa.moon.position,u*.24,'rgba(255,223,150,.22)')
    }
    if(k>0)for(const [a,b,r,s] of polvo){
      const q=(t*1.54+a)%1;
      const retraso=q*(lejos?.201:.24);
      if(lejos&&t-retraso<plano.inicio)continue;
      const v=posicion(t-retraso,lejos);
      const f=r*(.28+q),ang=b+t*1.03;
      v.x+=f*sin(ang);v.y+=.31+f*cos(ang);v.z+=lejos?0:.18;
      p.copy(v).project(camera);
      if(abs(p.x)>1||abs(p.y)>1||abs(p.z)>1)continue;
      c.globalAlpha=k*sin(q*PI)**1.4*.78;
      const x=w*(1+p.x)*.5,y=h*(1-p.y)*.5,d=s*u*.0037;
      destello(c,x,y,d*4.8,'rgba(255,152,42,.61)');
      c.fillStyle='#ffeab0';c.beginPath();c.moveTo(x,y-d*2.7);c.lineTo(x+d*.63,y);
      c.lineTo(x,y+d*2.7);c.lineTo(x-d*.63,y);c.fill();
      c.fillRect(x-d*1.65,y-d*.29,d*3.3,d*.58)
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    const borde=c.createRadialGradient(w/2,h*.48,u*.27,w/2,h*.48,Math.hypot(w,h)*.54);
    borde.addColorStop(0,'rgba(27,10,40,0)');borde.addColorStop(1,'rgba(27,10,40,.35)');
    c.fillStyle=borde;c.fillRect(0,0,w,h);
    const negro=ease(2.15,2.59,t)-ease(2.74,3.11,t)+ease(24.65,25.09,t);
    c.globalAlpha=sat(negro);c.fillStyle='#000';c.fillRect(0,0,w,h);c.restore();
    titulo.style.visibility=t>21.91?'visible':'hidden';
    titulo.style.opacity=String(ease(21.91,22.58,t)*(1-ease(24.65,25.06,t)))
  }
  const acordes=[
    [50,57,62,66,69,76],[45,52,61,64,69,73],[47,54,62,66,71,78],[43,50,59,62,69,74],
    [40,47,59,64,67,74],[45,52,57,61,64,76],[47,54,62,66,69,78],[42,49,57,61,66,73],
    [43,50,59,62,67,74],[38,45,57,62,66,76],[40,47,59,64,67,79],[45,52,61,64,69,76],
    [38,45,57,62,66,81],[38,50,57,62,69,78]
  ];
  const desdePatio=11.52;
  const interiores=Interiores.crear(entorno,Obra,cat,camera);
  // Cuatro compases más. El segundo grupo de dos entra con el cuadro.
  acordes.splice(6,0,[38,45,57,62,66,74],[43,50,59,62,67,79],
    [40,47,59,64,67,76],[45,52,61,64,69,76]);
  let paso=-1,previo=0,terminado=false;
  function musica(t){
    if(previo<.35&&t>=.35){tone(43,.38,.14,0,'triangle');chime(1)}
    if(previo<.96&&t>=.96)Surco.play('miau',.9);
    if(previo<1.14&&t>=1.14)chime(3);
    previo=t;
    const i=Math.floor((t-2.72)/.2);
    if(i<0||i===paso||i>=8*acordes.length)return;
    paso=i;
    const compas=Math.floor(i/8),n=i%8,a=acordes[compas];
    if(!n){tone(a[0],1.84,.119,0,'triangle');tone(a[1],1.61,.065)}
    if(compas===acordes.length-1&&n>2)return;
    tone(a[[2,3,4,3,5,4,3,1][n]],1.54,n===4?.114:.073);
    if(n===4||!n)tone(a[5]+(n?0:-12),1.97,.086)
  }
  // El atlas conserva su último encuadre. El libro comparte las mallas del
  // vuelo, pero tiene sus propias transformaciones y su propio reloj.
  const llegada=Atlas.recoger();
  const libro=llegada&&Revelacion.crear(entorno,Obra,llegada,puente,catedral);
  function frame(reloj,dt,w,h,c){
    if(libro){
      if(reloj<libro.duracion)return libro.frame(reloj,w,h,c);
      reloj-=libro.duracion
    }
    musica(reloj);
    // Los exteriores conservan íntegros sus tiempos y sus curvas de cámara.
    const corte=reloj-desdePatio;
    if(reloj>=desdePatio&&reloj<desdePatio+Interiores.duracion){
      titulo.style.visibility='hidden';titulo.style.opacity='0';
      return interiores.frame(corte,dt,w,h,c,destello)
    }
    const t=reloj>=desdePatio?reloj-Interiores.duracion:reloj;
    const lejos=t>=2.67,world=lejos?ciudad:casa.world;
    if(lejos){
      let i=0;
      while(i+1<planos.length&&t>=planos[i+1].inicio)i++;
      if(plano!==planos[i]){
        plano=planos[i];
        for(const lugar of [centro,galeria,croce,repubblica])lugar.visible=lugar===plano.lugar;
        for(const calle of callejon)calle.visible=i===0;
        baptisterio.visible=i===planos.length-1
      }
      giostra.rotation.y=(t-13.92)*.88;
      palomas(t);
      for(const edificios of tejados)edificios.visible=t<4.48||t>=17.12
    }
    if(cat.base.parent!==world)world.add(cat.base);
    cat.base.visible=true;
    const vertical=sat((1.41-w/h)/.96);
    camera.aspect=w/h;
    const p=posicion(t,lejos),k=ease(1.42,2.14,t*1.52);
    cat.base.position.copy(p);
    cat.animate(t,dt,0,0,false,0);
    let offsetX=0,offsetY=0;
    if(!lejos){
      const q=t*1.52;
      for(const {eje,s} of hojas)eje.rotation.y=-s*1.52*ease(.53,1.22,q);
      const agachar=ease(1.04,1.38,q)-ease(1.38,1.62,q);
      cat.base.scale.set(.86,.86-.24*agachar,.86);
      cat.base.rotation.set(-.47*(ease(1.36,1.82,q)-ease(1.82,2.74,q))-.14*k,PI-.094*k,-.05*k,'YXZ');
      cat.planear(t,k,.81*(1-ease(.2,1.21,q)));
      sombra.visible=q<1.65;
      const u=ease(.03,3.54,q),arriba=ease(1.29,3.23,q);
      camera.position.set(.32*(1-u),-.18+.84*arriba,3.57-.14*u+(p.z-1.78)*.93);
      camera.lookAt(p.x,-.42+.92*arriba,p.z-.14);
      offsetY=.14+.04*arriba;
      camera.fov=49+24*vertical+4*k;
      camera.fov+=max(0,vertical-.77)*8
    }else{
      const dir=posicion(t+.09,true).sub(posicion(t-.09,true));
      const cabeceo=atan2(dir.y,Math.hypot(dir.x,dir.z));
      const giro=ease(7.56,8.52,t)-ease(8.76,9.12,t);
      const vuelta=ease(21.09,22.64,t);
      const curvaCarrusel=ease(14.55,15.92,t)-ease(16.32,17.1,t);
      const verCamara=ease(9.12,9.63,t)-ease(11.04,11.52,t);
      const yaw=atan2(dir.x,dir.z),laterales=posicion(t+.22,true).sub(p.clone().multiplyScalar(2)).add(posicion(t-.22,true));
      const alabeo=sat(.28*(laterales.x*cos(yaw)-laterales.z*sin(yaw)),-.34,.34);
      cat.base.scale.setScalar(1.36);
      cat.base.rotation.set(-cabeceo*.82+.04*sin(4.3*t),yaw-.15*giro-.23*vuelta,
        alabeo+.14*sin(t*3.13)+.08*sin(t*4.6),'YXZ');
      cat.planear(t,1,-.86*giro-.62*vuelta+.67*curvaCarrusel-verCamara*yaw*.82+.087*sin(3.6*t));
      const [orbita,d,altura,abajo,lado]=curva(plano.camara,t);
      const dist=d*(1+.1*vertical);
      camera.position.set(p.x+sin(orbita)*dist,p.y+altura,p.z+cos(orbita)*dist);
      camera.lookAt(p.x,p.y+.435,p.z);
      if(motion)camera.rotateZ((.036*sin(t*2.35)+.14*alabeo)*(1-.8*giro));
      offsetY=abajo;offsetX=lado*(.67+.33*vertical);
      camera.fov=51+18*vertical;
      boveda.position.copy(camera.position);
      reflejos.position.x=.17*sin(1.38*t)
    }
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]=offsetX;camera.projectionMatrix.elements[9]=offsetY;
    camera.updateMatrixWorld();
    ambiente(c,t,w,h,lejos,k);
    if(lejos)iluminarCielo(t,vertical,w/h,c,w,h);
    if(libro&&reloj<.56)libro.luz(reloj,w,h,c);
    if(t>=25.12&&!terminado){terminado=true;queueMicrotask(fin)}
    return {world,camera}
  }
  function dispose(){
    libro?.dispose();interiores.dispose();
    for(const world of [casa.world,ciudad])world.traverse(o=>o.geometry?.dispose())
  }
  return {frame,dispose}
 }
 return {crear}
})();
