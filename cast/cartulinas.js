'use strict';
// Misma cuadrícula que el cielo. Las dos láminas y la comprobación del volante
// comparten las posiciones físicas. El orden de la lista es solo el de arriba abajo.
const Cartulinas=(()=>{
  const ventanas=[
    {x: 2,y:-2,puesto:2},
    {x:-1,y: 0,puesto:4},
    {x: 1,y: 1,puesto:3},
    {x: 0,y: 2,puesto:1}
  ];
  // La lámina crema muestra dos candidatos diferentes por puesto. La azul solo
  // descubre las cuatro ventanas válidas, sin marcar su orden.
  const receta=[...ventanas,
    {x:-1,y:-2,puesto:4},
    {x: 2,y: 0,puesto:3},
    {x:-1,y: 1,puesto:1},
    {x: 2,y: 2,puesto:2}
  ].sort((a,b)=>a.y-b.y||a.x-b.x);
  const versos=['Cuatro estrellas brillan en el cielo.','La quinta viaja con Alonso,','entre su coche y el asfalto.'];
  function dibujos(atlas){
    return ventanas.map(({x,y})=>atlas.tabla[y+2][x+2]);
  }
  function clave(atlas){
    const secuencia=[];
    dibujos(atlas).forEach((id,i)=>secuencia[ventanas[i].puesto-1]=id);
    return secuencia.join('')+atlas.bajo;
  }
  function describir(fase,atlas){
    const pares=lista=>lista.map(({x,y,puesto})=>puesto+' con '+atlas.nombre(atlas.tabla[y+2][x+2])).join(', ')+'.';
    if(fase==='receta')return 'Cartulina crema del sobre de Reyes. '+versos.join(' ')+' Ocho ventanas. '+pares(receta);
    if(fase==='juntas')return 'Las dos cartulinas sobre la tele. De arriba abajo, '+pares(ventanas);
    return 'Cartulina de la Luna. De arriba abajo, '+dibujos(atlas).map(atlas.nombre).join(', ')+'.';
  }

  const tau=Math.PI*2;
  function lamina(clara,paso){
    const lienzo=document.createElement('canvas');
    lienzo.width=lienzo.height=1200;
    const c=lienzo.getContext('2d');
    c.scale(1.2,1.2);
    const tinta=clara?'#183358':'#ffe6ad',fino=clara?'#976032':'#e5b975';
    const base=clara?'#ffedcb':'#0f1934';
    const huecos=(clara?receta:ventanas).map(({x,y,puesto})=>[500+x*paso*1000,500+y*paso*1000,puesto]);
    let semilla=183;
    const azar=()=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296);
    function trazo(ruta,color,grosor=2){
      c.strokeStyle=color;c.lineWidth=grosor;c.stroke(new Path2D(ruta));
    }
    function forma(ruta,color){c.fillStyle=color;c.fill(new Path2D(ruta))}
    function disco(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
    }
    function aro(x,y,r,color,grosor=2){
      c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=grosor;c.stroke();
    }
    function estrella(x,y,r,color){
      c.save();c.translate(x,y);c.scale(r,r);
      forma('M0 -1Q.08 -.08 .8 0Q.08 .08 0 1Q-.08 .08 -.8 0Q-.08 -.08 0 -1',color);
      c.restore();
    }
    const luz=c.createLinearGradient(80,0,800,1020);
    const paleta=clara?['#f5d399','#fff2d6','#fff0cb','#f1cb91']:['#10142c','#1d2b4d','#182440','#0a1125'];
    paleta.forEach((v,i)=>luz.addColorStop(i/3,v));
    c.fillStyle=luz;c.fillRect(0,0,1000,1000);
    const oro=c.createLinearGradient(0,300,970,700);
    (clara?['#965725','#c58743','#865229','#ba7837']:['#cd9050','#fff0b0','#d4995b','#ffe39b']).forEach((s,i)=>oro.addColorStop(i/3,s));
    const textura=c.getImageData(0,0,1200,1200);
    for(let i=0;i<textura.data.length;i+=4){
      const grano=15*(azar()-.5);
      for(let j=0;j<3;j++)textura.data[i+j]+=grano;
    }
    c.putImageData(textura,0,0);
    c.lineJoin=c.lineCap='round';
    c.save();
    c.beginPath();c.rect(36,36,928,928);c.clip();
    // Líneas del horizonte y del mapa celeste.
    c.globalAlpha=clara?.2:.33;
    for(const r of [272,284,429,436,688,712])aro(166,866,r,fino,1.6);
    for(let i=0;i<95;i++){
      const a=i/94*Math.PI*.56-.12;
      const x=Math.cos(a),y=-Math.sin(a),l=i%5?7:15;
      trazo('M'+(166+x*436)+' '+(866+y*436)+'l'+(x*l)+' '+(y*l),fino,1.7);
    }
    for(const r of [330,347,659])aro(899,86,r,fino,1.6);
    c.globalAlpha=1;
    for(let i=0;i<310;i++){
      const x=45+azar()*910,y=47+azar()*844;
      if(huecos.some(([u,v])=>Math.hypot(u-x,v-y)<94)||Math.hypot(500-x,82-y)<98)continue;
      if(clara&&x<940&&y>192&&y<399)continue;
      c.globalAlpha=.38+azar()*.5;
      if(azar()<.12)estrella(x,y,5+azar()*12,oro);
      else disco(x,y,1+azar()*2.5,fino);
    }
    c.globalAlpha=1;
    // Un mismo perfil de montañas y un gato mirando al cielo orientan ambas hojas.
    const lejos='M20 819L135 789 179 797 252 755 326 787 366 777 475 835 581 798 634 811 764 751 806 759 925 680 990 703V980H20Z';
    const cerca='M20 862Q161 812 293 853T536 861L711 832 807 784 886 803 990 748V980H20Z';
    forma(lejos,clara?'#e5bc7b':'#354267');trazo(lejos,oro,1.8);
    forma(cerca,clara?'#c08851':'#1a2c4a');trazo(cerca,oro,2);
    const suelo='M20 866Q152 820 357 873T721 890Q871 854 980 864V980H20Z';
    forma(suelo,clara?'#304361':'#080f22');trazo(suelo,oro,2.4);
    for(let i=0;i<4;i++){
      c.globalAlpha=.43;
      trazo('M625 '+(924+i*11)+' Q790 '+(883+i*11)+' 999 '+(908+i*11),oro,1.5);
    }
    c.globalAlpha=1;
    c.translate(clara?137:155,852);c.scale(.81,.81);
    // El mismo perfil en las dos láminas, con las manchas de Platón.
    const pelo='#382a2d',oscuro='#241e27',blanco='#fff6e6';
    const cola='M-16 -23C-66 37 -139 -27 -102 -62C-94 -71 -79 -68 -82 -57';
    trazo(cola,oro,23);trazo(cola,oscuro,18);
    const gato='M-42 -7C-65 -43 -48 -81 -27 -107Q-13 -126 -18 -154Q-37 -164 -36 -195L-39 -234L-12 -214Q6 -217 19 -211L43 -228L38 -194L43 -179L52 -171Q50 -153 30 -148Q54 -124 45 -85Q40 -53 42 -20Q62 -16 53 -5Z';
    forma(gato,pelo);
    c.save();c.clip(new Path2D(gato));
    // Antifaz, V blanca hasta la nariz, pecho y calcetines.
    forma('M-42 -242H62V-149H-42Z',oscuro);
    forma('M-29 -212L-34 -223L-20 -213ZM26 -209L38 -219L35 -203Z','#c28279');
    forma('M35 -200L46 -181L57 -171L56 -148L25 -140L1 -149Q8 -160 20 -163Q35 -167 35 -200Z',blanco);
    forma('M-21 -156Q5 -143 28 -156L61 -145L53 -10L33 -1Q30 -29 25 -57Q23 -90 -3 -108Q-16 -120 -21 -156Z',blanco);
    forma('M-36 -100Q-26 -80 -7 -77Q-22 -71 -47 -79Z',blanco);
    forma('M-4 -1Q-6 -19 11 -19Q19 -19 24 -14L24 -4L54 -23L59 1Z',blanco);
    trazo('M-27 -82Q9 -96 3 -57Q-1 -29 18 -13M26 -69L23 -18',oro,2.6);
    c.restore();
    trazo(gato,oro,3.8);
    disco(24,-183,6.5,'#80cdf6');disco(26,-184,2.7,'#152538');
    forma('M40 -174L53 -172L48 -164Z','#db8486');
    estrella(85,-298,20,oro);
    c.restore();
    // Filetes y esquinas comunes. La luna es siempre el borde superior.
    c.strokeStyle=oro;c.lineWidth=3.5;c.strokeRect(22,22,956,956);
    c.lineWidth=1.6;c.strokeRect(36,36,928,928);
    for(let i=0;i<4;i++){
      c.save();c.translate(500,500);c.rotate(i*tau/4);c.translate(-500,-500);
      trazo('M25 153Q25 25 153 25M36 193V161M193 36H161',oro,3);
      estrella(50,50,21,oro);disco(69,69,4.7,oro);
      c.restore();
    }
    c.save();c.translate(500,87);
    for(const lado of [-1,1]){
      c.save();c.scale(lado,1);
      trazo('M88 0H164',oro,2.5);
      estrella(164,0,16,oro);c.restore();
    }
    disco(0,0,74,base);aro(0,0,68,oro,2.5);
    forma('M-2 -50A50 50 0 1 0 45 21A44 44 0 1 1 -2 -50',oro);
    estrella(22,-17,21,oro);estrella(41,-35,7,oro);c.restore();
    if(clara){
      c.fillStyle=tinta;c.textAlign='center';c.font='54px Mano, Georgia, serif';
      versos.forEach((linea,i)=>c.fillText(linea,500,268+i*59,i?795:655));
      trazo('M420 424H479M521 424H580',fino,2);
      estrella(500,424,15,fino);
    }else{
      // Constelación decorativa grabada fuera de los cuatro recortes.
      const puntos=[[117,301],[243,225],[345,262],[440,205],[549,304],[688,292],[776,372]];
      c.globalAlpha=.64;
      trazo('M'+puntos.join(' L'),oro,2.1);
      c.globalAlpha=1;
      for(const [i,[x,y]] of puntos.entries()){
        if(i===2||i===5){aro(x,y,25,oro,1.8);estrella(x,y,33,oro)}
        else estrella(x,y,15,oro);
      }
    }
    // La Luna recorta la silueta de una insignia. Su cola deja ver la
    // cinta numerada de la pieza crema. El hueco interior solo descubre el cielo.
    // 1 unidad = 0,12 mm. Se conservan 1,44 mm de margen a cada lado
    // del octágono y la cinta termina antes del dibujo vecino de la tele.
    const ventana='M-46 -66H46L66 -46V46L46 66H-46L-66 46V-46Z';
    const insignia='M-127 -46H-82L-50 -78H50L78 -50V50L50 78H-50L-82 46H-127L-118 0Z';
    const corte=new Path2D(clara?ventana:insignia);
    const cinta=c.createLinearGradient(0,-50,0,50);
    ['#bf7b2c','#ffe4a3','#fff1c8','#f4c679','#be782c'].forEach((v,i)=>cinta.addColorStop(i/4,v));
    for(const [x,y,n] of huecos){
      c.save();c.translate(x,y);
      if(clara){
        // El dorado rebasa el corte exterior para admitir pequeños desajustes.
        trazo(insignia,tinta,13);
        forma(insignia,cinta);trazo(insignia,cinta,5);
        trazo(ventana,tinta,17);
        trazo(ventana,'#e1ac55',7);
        trazo('M-118 -36H-81M-118 36H-81','#8f5221',2);
        c.fillStyle='#0f1d3a';c.textAlign='center';c.font='bold 52px Arial, sans-serif';
        const m=c.measureText(n);
        c.fillText(n,-94+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
          (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
      }else{
        trazo(insignia,oro,17);
        trazo(insignia,'#111e39',13);
        trazo(insignia,oro,6);
      }
      c.globalCompositeOperation='destination-out';c.fill(corte);c.restore();
    }
    return lienzo;
  }
  function crear(paso){
    let receta;
    const hojas={luna:lamina(false,paso),get receta(){return receta??=lamina(true,paso)}};
    const lista=()=>{receta=lamina(true,paso)};
    document.fonts.load('54px Mano').then(lista,lista);
    return hojas;
  }
  return {crear,clave,describir};
})();
