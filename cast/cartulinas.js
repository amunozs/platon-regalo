'use strict';
// Misma cuadrícula que el cielo. Las dos láminas y la comprobación del volante
// comparten las posiciones físicas. El orden de la lista es solo el de arriba abajo.
const Cartulinas=(()=>{
  const ventanas=[
    {x: 2,y:-2,puesto:3},
    {x:-1,y: 0,puesto:1},
    {x: 1,y: 1,puesto:4},
    {x: 0,y: 2,puesto:2}
  ];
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
    const orden=ventanas.map(v=>v.puesto).join(', ')+'.';
    if(fase==='receta')return 'Pollo al chilindrón. '+versos.join(' ')+' De arriba abajo, '+orden;
    if(fase==='juntas')return 'Cartulinas superpuestas. De arriba abajo, '+orden;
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
    const huecos=ventanas.map(({x,y,puesto})=>[500+x*paso*1000,500+y*paso*1000,puesto]);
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
      if(clara&&x<940&&y>168&&y<402)continue;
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
    c.translate(179,852);
    // Cola curvada, orejas, perfil y pecho blanco de Platón.
    const pelo='#0b1121';
    trazo('M-16 -23C-66 37 -139 -27 -102 -62C-94 -71 -79 -68 -82 -57',oro,23);
    trazo('M-16 -23C-66 37 -139 -27 -102 -62C-94 -71 -79 -68 -82 -57',pelo,18);
    const gato='M-42 -7C-65 -43 -48 -81 -27 -107Q-13 -126 -18 -154Q-37 -164 -36 -195L-39 -234L-12 -214Q6 -217 19 -211L43 -228L38 -194L43 -179L52 -171Q50 -153 30 -148Q54 -124 45 -85Q40 -53 42 -20Q62 -16 53 -5Z';
    forma(gato,pelo);trazo(gato,oro,3.8);
    forma('M30 -148Q53 -124 42 -88Q29 -107 14 -115L1 -141L10 -131L12 -150Q21 -145 30 -148M16 -14Q32 -25 36 -6H15M41 -13Q49 -17 53 -8L41 -7', '#fff0d3');
    trazo('M-27 -82Q9 -96 3 -57Q-1 -29 18 -13M26 -69L23 -18',oro,2.6);
    disco(28,-183,4,'#a6d9fc');estrella(106,-261,22,oro);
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
      trazo('M88 0H147M182 0H244',oro,2.5);
      estrella(164,0,16,oro);disco(254,0,4,oro);c.restore();
    }
    disco(0,0,74,base);aro(0,0,68,oro,2.5);
    forma('M-2 -50A50 50 0 1 0 45 21A44 44 0 1 1 -2 -50',oro);
    estrella(22,-17,21,oro);estrella(41,-35,7,oro);c.restore();
    if(clara){
      c.fillStyle=tinta;c.textAlign='center';c.font='58px Mano, Georgia, serif';
      versos.forEach((linea,i)=>c.fillText(linea,500,241+i*70,i?795:674));
      trazo('M404 424H479M521 424H596',fino,2);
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
    for(const [x,y,n] of huecos){
      aro(x,y,77,oro,3);
      if(clara){
        disco(x,y,70,'#193355');aro(x,y,60,oro,2.8);
        c.fillStyle='#ffdf98';c.textAlign='center';c.font='86px Fra,Georgia,serif';
        const m=c.measureText(n);
        c.fillText(n,x+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
      }else{
        aro(x,y,68,oro,3.8);
        c.save();c.globalCompositeOperation='destination-out';disco(x,y,66,'#000');c.restore();
      }
    }
    return lienzo;
  }
  function crear(paso){
    let receta;
    const hojas={luna:lamina(false,paso),get receta(){return receta??=lamina(true,paso)}};
    const lista=()=>{receta=lamina(true,paso)};
    Promise.all(['58px Mano','86px Fra'].map(f=>document.fonts.load(f))).then(lista,lista);
    return hojas;
  }
  return {crear,clave,describir};
})();
