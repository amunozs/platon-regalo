'use strict';
// El paisaje pasa de derecha a izquierda. Las distancias se expresan
// en las mismas unidades que en el dibujo de la carta (440 × 150).
function crearCaravanaTV(d){
  const {sin,cos,PI,max,atan2,hypot,sqrt,floor}=Math;
  const vuelta=2*PI,tinta='#0b1023',oro='#f1b66f';
  const ciclo=x=>x-floor(x);
  const perfil=x=>113+5.4*sin(x*.016)+1.4*sin(x*.034+.6);
  const viajeros=[
    {x:125,k:.59,paso:37,fase:.16,capa:'#337f70',sombra:'#173f50'},
    {x:208,k:.615,paso:39,fase:.52,capa:'#b65142',sombra:'#692f3e'},
    {x:296,k:.65,paso:38,fase:.83,capa:'#485995',sombra:'#273363',baltasar:true}
  ];
  // Contornos independientes para poder acompañar el paso sin deformar la silueta.
  const cuerpo=new Path2D('M9 45Q8 33 20 34Q30 13 44 33C54 33 55 42 60 41Q61 52 50 50Q47 54 37 52Q29 53 21 51Q10 51 9 45Z');
  const cuello=new Path2D('M48 35C51 34 56 41 60 38C64 34 60 25 66 20L65 16L69 18Q74 16 77 21L82 23Q83 28 78 27L72 26Q70 28 71 40Q71 52 59 51L48 49Z');
  const corona=new Path2D('M31 13C23 13 24 6 26 5L24 0L28 2 31-2 34 2 38 0 36 5Q38 11 33 13L38 15L46 24 54 22L55 25L45 28 38 24L44 43Q31 48 10 39L20 26Q20 15 31 13Z');
  const ribete=new Path2D('M25 5H36M32 13L33 22 40 30');
  const manta=new Path2D('M19 32Q28 37 42 34L32 41Z');
  const pie=new Path2D('M-1.6 -3L1.4 -3Q2 -1.7 4.25 -1.5L5 -.3Q2.2 .4 -1.7 0Z');
  const palma=new Path2D('M-1 0Q1 -10 0 -18Q-5 -19 -8 -12Q-8 -17 -4 -19Q-8 -20 -12 -16Q-10 -22 -3 -21Q-5 -24 -10 -23Q-6 -26 -1 -23Q-2 -26 1 -29L1 -23Q6 -27 10 -24Q5 -24 3 -21Q9 -23 12 -17Q6 -20 4 -19Q8 -17 7 -12Q5 -17 1 -18Q3 -9 1 0Z');
  function llenar(forma,color=tinta){d.fillStyle=color;d.fill(forma)}
  function linea(color,grosor){d.strokeStyle=color;d.lineWidth=grosor;d.stroke()}
  function curva(x,y,u,v,a,b,grosor,color=tinta){
    d.beginPath();d.moveTo(x,y);d.quadraticCurveTo(u,v,a,b);linea(color,grosor)
  }
  function punto(x,y,r,color){
    d.fillStyle=color;d.beginPath();d.arc(x,y,r,0,vuelta);d.fill()
  }

  // Los perfiles son funciones continuas de la distancia recorrida. No
  // hay un último fotograma ni un salto al comenzar otro tramo del viaje.
  const lejano=x=>67+7*sin(.018*x-.86)+4*sin(.034*x+1.6);
  const medio=x=>79+8*sin(.019*x+1.8)+5*sin(.031*x+.8);
  const cercano=x=>94+7*sin(.021*x-.3)+3*sin(.049*x-1.1);
  // Luz rasante detrás de las patas para que se lea el paso en la tele.
  function luz(y,h,arriba,abajo){
    const g=d.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,arriba);g.addColorStop(1,abajo);return g
  }
  const fondo=luz(56,30,'#8e5e74','#584776');
  const dunas=luz(66,39,'#59456b','#38345a');
  const ladera=luz(85,35,'#292946','#59405c');
  const arena=luz(105,37,'#1b192d','#0b1023');
  // Cada duna termina dos unidades por debajo del punto más bajo de la
  // siguiente. Así evitamos rellenar los píxeles que esta va a tapar.
  function duna(f,z,color,borde,limite=151){
    d.beginPath();d.moveTo(-2,limite);
    for(let x=-2;x<=442;x+=4)d.lineTo(x,f(x+z));
    d.lineTo(442,limite);d.closePath();d.fillStyle=color;d.fill();
    if(borde)linea(borde,.68)
  }
  function horizonte(z){
    duna(lejano,z*.12,fondo,'#af7784',94);
    duna(medio,z*.32,dunas,null,106);
    // Palmeras a media distancia, arraigadas en la misma cresta.
    for(let i=0;i<3;i++){
      const x=ciclo((386+i*239-z*.55)/717)*717-18;
      if(x>458)continue;
      for(let j=0;j<2;j++){
        const X=x+8*j,k=(j?.46:.71)+.09*sin(3*i+j);
        d.save();d.translate(X,cercano(X+z*.55)+1);d.scale(j?-k:k,k);
        d.rotate(j?.23:-.12);llenar(palma,'#2c2947');d.restore()
      }
    }
    duna(cercano,z*.55,ladera,null,122);
    duna(perfil,z,arena,'#e5a667');
    // Trazos en la arena que se desplazan a la velocidad del suelo.
    for(let i=0;i<12;i++){
      const x=ciclo((37*i+9*sin(i*7)-z)/516)*516-70;
      const y=9+7*(i%3)+3*cos(i*2),l=16+14*(i%4);
      const a=perfil(x+z)+y,b=perfil(x+z+l)+y-2;
      curva(x,a,x+l*.5,(a+b)*.5+sin(i)*3,x+l,b,.52,i%3?'#443449':'#87604b')
    }
  }

  // Un punto local del tronco, girado con la pendiente del terreno.
  function girar(x,y,a,u,v){
    return {x:x+u*cos(a)-v*sin(a),y:y+u*sin(a)+v*cos(a)}
  }
  function montar(rey,t,z){
    const x=rey.x+9*sin(.21*t-.8)+2*sin(t*.54+rey.fase*8);
    const v=x+z,k=rey.k,fase=(v-rey.x)/(rey.paso*k)+rey.fase;
    const a=atan2(perfil(v+11)-perfil(v-11),22)+.021*sin(vuelta*fase+.4);
    const y=perfil(v)-k*(40+.92*sin(2*vuelta*fase-.6));
    const cuello=.065*sin(vuelta*fase-.6)+.025*sin(t*1.6+rey.fase);
    const rienda=girar(52,42,cuello,24,-17);
    return {rey,x,y,k,a,fase,cuello,rienda,
      boca:girar(x,y,a,k*(rienda.x-30),k*(rienda.y-44)),
      silla:girar(x,y,a,-13*k,-10*k)}
  }
  // Segmento más ancho junto al cuerpo que junto a la articulación.
  function hueso(x,y,u,v,r,s,color){
    const inv=1/hypot(u-x,v-y),nx=(y-v)*inv,ny=(u-x)*inv;
    d.beginPath();d.moveTo(x+nx*r,y+ny*r);d.lineTo(u+nx*s,v+ny*s);
    d.lineTo(u-nx*s,v-ny*s);d.lineTo(x-nx*r,y-ny*r);d.fillStyle=color;d.fill();
    punto(u,v,s,color)
  }
  function pata(m,z,delantera,lejos){
    const {x,y,k,a,fase,rey}=m;
    // Paso lateral: la trasera precede a la delantera del mismo lado.
    // En apoyo, x + z es constante. La huella solo avanza al levantar el pie.
    const apoyo=.64,p=ciclo(fase+(delantera?0:.115)+(lejos?.5:0));
    const u=max(0,(p-apoyo)/(1-apoyo)),vuelo=sin(PI*u)**2;
    const cadera=delantera?16:-15;
    const sueloX=x+k*(cadera+rey.paso*(apoyo*.5-p+u*u*(3-2*u)));
    const sueloY=perfil(sueloX+z)-k*vuelo*(delantera?6.5:5.5);
    const punta=girar(0,0,-a,(sueloX-x)/k,(sueloY-y)/k);
    const fx=30+punta.x,fy=44+punta.y;
    const ix=30+cadera,iy=44;
    const signo=delantera?1:-1,color=lejos?'#171831':tinta;
    const ax=ix-signo*3.3+(fx-ix)*.25,ay=iy+11.5;
    // Resolver las dos partes de la pata a partir del apoyo. El carpo
    // se pliega hacia delante y el corvejón, hacia atrás.
    const vx=fx-ax,vy=fy-2-ay,L=hypot(vx,vy);
    const flexion=sqrt(max(0,14.05**2-L*L*.25))*signo;
    const bx=ax+vx*.5+vy*flexion/L,by=ay+vy*.5-vx*flexion/L;
    hueso(ix,iy,ax,ay,delantera?4.7:5.3,2.4,color);
    hueso(ax,ay,bx,by,2.4,1.64,color);
    hueso(bx,by,fx,fy-2,1.56,1.42,color);
    d.save();d.translate(fx,fy);
    d.rotate(atan2(perfil(sueloX+z+1)-perfil(sueloX+z-1),2)-a+.35*vuelo*sin(vuelta*u));
    llenar(pie,color);d.restore()
  }
  // La tela queda sujeta al hombro. La onda del viento tarda más en
  // llegar al extremo y tiene allí mayor amplitud que junto al broche.
  function capa(t,color,sombra){
    d.save();
    const ondear=sin(t*2.7),viento=sin(t*1.14);
    const u=-14+1.6*ondear,v=23+4*sin(2.7*t-2)+2*viento;
    const a=19+2.6*ondear,b=32+3*sin(2.7*t-1);
    d.beginPath();d.moveTo(31,13);
    d.bezierCurveTo(15,13,16,a,6,a+2);
    d.bezierCurveTo(-3,a+5,-6,v-3,u,v);
    d.lineTo(u+5,v+5);d.lineTo(u+2,v+10);
    d.bezierCurveTo(0,v+5,9,b+4,18,26);
    d.quadraticCurveTo(22,21,31,15);d.closePath();
    d.fillStyle=sombra;d.fill();
    d.beginPath();d.moveTo(31,13);
    d.bezierCurveTo(16,12,16,a,6,a+2);
    d.bezierCurveTo(-3,a+5,-6,v-3,u,v);
    d.lineTo(u+5,v+5);
    d.bezierCurveTo(-1,v+2,6,b+1,19,22);
    d.quadraticCurveTo(24,18,31,15);d.fillStyle=color;d.fill();
    d.beginPath();d.moveTo(u+3,v+1);d.lineTo(u+7,v+5);d.lineTo(u+5,v+9);
    d.moveTo(31,13);d.bezierCurveTo(16,13,16,a,6,a+2);
    d.strokeStyle='#edb36f';d.lineWidth=.85;d.stroke();
    d.beginPath();d.arc(30,14,1.55,0,2*PI);d.fillStyle='#ffdc96';d.fill();
    d.restore()
  }
  // La mano que sujeta las riendas no se mueve. La otra levanta el teléfono.
  function selfie(p){
    d.save();
    const x=35+18*p,y=30-23*p,ex=35+9*p,ey=28-9*p;
    d.globalAlpha=Math.min(1,5*p);
    hueso(33,16,ex,ey,4,3.2,tinta);
    hueso(ex,ey,x,y+3,3.2,2.1,tinta);
    curva(32,16,ex,ey+1,x,y+3,1.3,'#828fc2');
    punto(x,y+3,2.1,oro);
    d.save();d.translate(x,y);d.rotate(.32-.5*p);
    d.fillStyle=tinta;d.fillRect(-3.9,-6.8,7.8,12.7);
    d.fillStyle='#ffcb84';d.fillRect(-3.1,-6,6.2,11.1);
    d.fillStyle='#131b37';d.fillRect(-2.6,-5.5,5.2,10.1);
    const brillo=Math.min(1,max(0,(p-.45)*2));
    d.globalAlpha=brillo;
    d.fillStyle='#e3faff';d.fillRect(-2.6,-5.3,4.7,9.3);
    const luz=d.createRadialGradient(-2,0,1,-2,0,22);
    luz.addColorStop(0,'#e1faff');luz.addColorStop(.26,'#78d8ffc9');
    luz.addColorStop(1,'#5797ff00');
    d.fillStyle=luz;d.fillRect(-24,-22,44,44);
    d.restore();
    d.globalAlpha=brillo;
    curva(36,5,39,9,34,13,1.8,'#a1e2ff');
    punto(34,7.2,.95,'#ddf8ff');
    d.restore()
  }
  function dibujar(m,z,t,gesto){
    const {x,y,a,k,fase,rey,rienda}=m;
    const paso=vuelta*fase;
    d.save();d.translate(x,y);d.rotate(a);d.scale(k,k);d.translate(-30,-44);
    const cola=6+2.7*sin(paso)+1.4*cos(t*2.7);
    curva(14,37,8,36,cola,55,1.35);
    curva(cola,52,cola-.6,56,cola-2,58,2.1);
    pata(m,z,false,true);pata(m,z,true,true);
    llenar(cuerpo);
    pata(m,z,false,false);pata(m,z,true,false);
    d.save();d.translate(52,42);d.rotate(m.cuello);d.translate(-52,-42);
    llenar(cuello);
    curva(72,18.6,72,23,71,26,.78,oro);
    punto(75,21,.58,'#ffdea2');d.restore();
    // El torso del jinete compensa parte de la pendiente y se mece con retraso.
    const balanceo=-a*.66+.045*sin(paso-.78),mano=girar(31,32,balanceo,22,-9);
    curva(mano.x,mano.y,65,33,rienda.x,rienda.y,.86);
    curva(mano.x,mano.y+1,65,37,rienda.x,rienda.y,.86);
    d.save();d.translate(31,32);d.rotate(balanceo);d.translate(-31,-32);
    llenar(corona);d.strokeStyle=oro;d.lineWidth=1.3;d.stroke(ribete);
    capa(t+rey.fase*2,rey.capa,rey.sombra);
    if(rey.baltasar&&gesto>0)selfie(gesto);
    d.restore();
    llenar(manta,oro);
    punto(32,38,.85,tinta);
    d.restore()
  }
  let z=0;
  function pintar(t,gesto=0){
    z=12.4*t;
    d.lineJoin='round';d.lineCap='round';
    horizonte(z);
    const grupo=viajeros.map(rey=>montar(rey,t,z));
    for(let i=1;i<grupo.length;i++){
      const a=grupo[i-1].boca,b=grupo[i].silla;
      curva(a.x,a.y,(a.x+b.x)*.5,max(a.y,b.y)+8+.2*(b.x-a.x),b.x,b.y,.86)
    }
    for(const m of grupo)dibujar(m,z,t,gesto)
  }
  return {pintar,suelo:x=>perfil(x+z)}
}
