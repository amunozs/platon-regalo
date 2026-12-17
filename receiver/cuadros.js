// Generado por receiver/cuadros.mjs a partir de vision.js y mascara.js.
'use strict';
const retratos=(()=>{
 const motion=true,Disco={sonando:false};
 const {PI,sin,cos,min,max}=Math,tau=2*PI;
 const clamp=x=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
 function ease(a,b,x){const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 function random(s){return ()=>((s=(1664525*s+1013904223)>>>0)/4294967296)}
 function lienzo(w,h){
   const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')
 }
 function luz(c,x,y,r,color,k=1){
   if(k<=0||r<=0)return;
   const grad=c.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color);grad.addColorStop(.38,color+'65');grad.addColorStop(1,color+'00');
   c.save();c.globalAlpha*=k;c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function oval(c,x,y,w,h,tinta){
   c.fillStyle=tinta;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 function pincel(c){
   c.lineJoin='round';c.lineCap='round';
   const forma=(d,f,s,w=2)=>{
     const p=new Path2D(d);
     if(f){c.fillStyle=f;c.fill(p)}
     if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
   };
   const linea=(d,s,w)=>forma(d,null,s,w);
   function grad(x,y,u,v,...colores){
     const g=c.createLinearGradient(x,y,u,v);colores.forEach((f,i)=>g.addColorStop(i/(colores.length-1),f));return g
   }
   return {forma,linea,grad}
 }
 function grano(c,seed,intensidad){
   const azar=random(seed),im=c.getImageData(0,0,c.canvas.width,c.canvas.height),v=im.data;
   for(let i=0;i<v.length;i+=4){
     const n=(azar()-.5)*intensidad;
     for(let j=0;j<3;j++)v[i+j]+=n
   }
   c.putImageData(im,0,0)
 }
 function klee(){
   const c=lienzo(530,720),{forma,linea,grad}=pincel(c),azar=random(72);
   forma('M202 394L327 390L321 626L193 627Z',grad(0,450,0,600,'#462c2b','#ce863c','#ffe1a0','#916350'),'#492e25');
   forma('M-5 721L5 649Q42 584 238 581Q410 580 525 642L535 722Z',grad(0,570,0,715,'#674139','#efcf99','#99604a','#442936'),'#3c262a',4);
   forma('M77 126 Q101 83 126 43 Q154 3 260 7 Q369 6 401 44 Q449 91 453 139 L449 461 Q445 511 400 525 Q268 534 118 523 Q68 516 71 473Z',grad(67,52,448,460,'#efd59c','#f5d6a5','#c49173','#ecd6aa','#9c6254'),'#402832',4);
   forma('M75 132 Q130 154 217 136Q347 117 452 152L453 183Q339 152 77 176Z','#a94438a6');
   forma('M75 132L125 143L255 131Q388 107 453 152L450 121L414 61Q355 -11 224 7Q132 8 109 77Z',grad(191,0,259,155,'#ab6854','#ffe3b6','#f4d0a1','#b07c61'),'#4b322b',2);
   forma('M260 130L246 383L285 381L264 377L273 126Z','#4a31308f');
   linea('M264 139L254 376L302 379M246 382L283 383L286 400','#55322f',3);
   forma('M175 443Q209 435 248 436L266 430L340 447L289 447L330 455L201 459Z','#3d3034');
   linea('M182 445Q224 457 285 447','#c69779',2);
   c.globalCompositeOperation='source-atop';
   for(let i=0;i<5100;i++){
     const x=azar()*560,y=azar()*720;
     linea('M'+x+' '+y+'l'+(-azar()*156)+' '+(azar()*13-5),i%4?'#22142921':'#fff3c435',azar()*2.2)
   }
   c.globalCompositeOperation='source-over';grano(c,73,53);return c.canvas
 }
 function ojos(c,k,abre){
   for(const [x,y,s] of [[177,176,1],[351,180,-1]]){
     c.save();c.translate(x,y);c.scale(1,abre);
     oval(c,0,0,12,22,'#251824');oval(c,0,0,9,20,s>0?'#ffe9b0':'#152030');
     oval(c,-1,4,4,6,s>0?'#36242d':'#765346');
     if(k>0){luz(c,0,1,39,'#97fff5',k);oval(c,0,0,5,14,'#dcfff7')}
     c.restore()
   }
 }
function retratoMiedoso(canvas){
  const cara=document.createElement('canvas');
  cara.width=640;cara.height=800;
  const tinta='#412720';
  const pincel=cara.getContext('2d');
  pincel.scale(2,2);
  const contorno=new Path2D('M31 168 C30 83 63 31 153 28 C240 22 285 69 287 168 L284 287 Q282 368 171 375 Q42 378 34 301 Z');
  const pintura=pincel.createRadialGradient(177,130,28,139,203,212);
  pintura.addColorStop(0,'#ffdea1');
  pintura.addColorStop(.58,'#e1ac75');
  pintura.addColorStop(.86,'#bc795b');
  pintura.addColorStop(1,'#774143');
  pincel.fillStyle=pintura;
  pincel.fill(contorno);
  pincel.save();
  pincel.clip(contorno);
  pincel.fillStyle='#88492236';
  pincel.fillRect(0,0,320,111);
  pincel.fillStyle='#89473546';
  pincel.fillRect(0,315,320,85);
  for(let i=0;i<22000;i++){
    const x=Math.random()*320,y=Math.random()*400;
    pincel.fillStyle=i%3?'#5a29251b':'#ffedb833';
    pincel.fillRect(x,y,Math.random()*2,.45+Math.random()*1.7);
  }
  for(let i=0;i<670;i++){
    pincel.fillStyle=i%2?'#45191611':'#ffffde17';
    pincel.fillRect(Math.random()*295,Math.random()*385,Math.random()*65,.65);
  }
  pincel.restore();
  pincel.lineCap='round';
  pincel.strokeStyle=tinta;
  pincel.lineWidth=1.6;
  pincel.stroke(contorno);
  pincel.stroke(new Path2D('M36 112 L282 110 M40 315 L278 316'));
  pincel.fillStyle=tinta;
  pincel.fill(new Path2D('M89 44 L89 26 L79 28 L95 6 L111 25 L100 24 L100 41 Z'));
  const ctx=canvas.getContext('2d');
  const {sin,cos,PI}=Math;
  const grad=ctx.createRadialGradient(380,438,34,380,438,349);
  grad.addColorStop(0,'#ffd56d70');
  grad.addColorStop(.62,'#d6754728');
  grad.addColorStop(1,'#c6753f00');
  const pulso=(t,inicio,dur)=>Math.max(0,1-Math.abs(t-inicio)/dur);
  const suave=x=>Math.min(1,Math.max(0,x));
  function ovalo(x,y,rx,ry,color){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);
    ctx.fillStyle=color;ctx.fill();
  }
  function linea(path,width,color){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(path));
  }
  function ojo(x,y,mirada,parpado,susto,feliz){
    ctx.save();ctx.translate(x,y);
    ctx.scale(1,parpado);
    ovalo(0,1,16,15+susto,'#71452c');
    ovalo(0,0,14.4,13.4+susto,'#fff2c4');
    ovalo(mirada,1,6.1,7.1,'#31212b');
    ovalo(mirada+1.6,-1.7,1.9,1.9,'#fff5cd');
    ctx.restore();
    if(feliz)return;
    // Cejas levantadas por el centro.
    const lado=x<180?-1:1;
    const alto=y-20-2*susto;
    linea(`M${x+lado*12} ${alto+5} q${-lado*8} -3 ${-lado*20} -11`,2.5,tinta);
  }
  return function pintar(t,huida,feliz=false){
    const reloj=motion?t:2.55;
    const paso=feliz&&motion?sin(reloj*(Disco.sonando?6.7:4)):0;
    const ciclo=reloj%5.3;
    const susto=feliz?0:motion?pulso(ciclo,.7,.33)+pulso(ciclo,2.1,.42)+pulso(ciclo,4.2,.25):.35;
    // Un vistazo de reojo, dos pasitos en el sitio y una carrera de puntillas.
    const prepara=suave(huida*6),arranca=suave((huida-.19)*4);
    const carrera=Math.max(0,huida-.21),pasos=2*PI*(5.2*carrera+1.06*carrera*carrera);
    const mira=feliz?paso*3:6*Math.tanh(6*sin(reloj*3.1-1))*(1-prepara)+prepara*6.6;
    const titubeo=motion?(sin(58*t)+sin(43*t))*(.36+1.3*susto):0;
    const entrar=motion?1-Math.pow(1-suave(t/.58),3):1;
    const desvio=motion?(-28*suave((ciclo-.64)*6)+33*suave((ciclo-2)*5)-5*suave((ciclo-4.1)*7)):0;
    const x=feliz?paso*23:(desvio+titubeo)*(1-prepara)+(1-entrar)*164-15*prepara+204*carrera*arranca+42*carrera*carrera;
    const y=feliz?-16*paso*paso:4*sin(3*reloj)+8*susto+titubeo+10*(prepara-arranca)-8*arranca*Math.abs(sin(pasos));
    ctx.clearRect(0,0,760,880);
    ctx.globalAlpha=1-.8*suave(carrera-.6);ctx.fillStyle=grad;ctx.fillRect(0,0,760,880);
    if(x>375){ctx.globalAlpha=1;return}
    ctx.save();
    ctx.scale(2,2);
    ctx.lineCap='round';
    ctx.globalAlpha=entrar;
    ovalo(190+x,412,120,11,'#08101b87');
    ctx.translate(190+x,411);
    ctx.scale(.95,.95);
    // Cuatro piernas finas. Un pie queda en el aire cuando retrocede.
    for(const [i,pie] of [-98,-53,51,92].entries()){
      const fase=pasos+i*PI+.33*i;
      const salto=feliz?Math.max(0,paso*(i%2?1:-1))*31:motion?Math.max(0,cos(reloj*10+i*PI))*(2+susto*11)*(1-prepara)+prepara*18*Math.max(0,cos(fase)):0;
      const rodilla=pie+paso*19+(i%2?7:-9)-susto*5+prepara*(11+7*sin(fase+.7));
      const punta=pie+8*sin(i*7)+salto*.52+prepara*13*sin(fase);
      linea(`M${pie*.8} -88 L${rodilla} -30 L${punta} ${-salto}`,3,'#e5af7e');
      linea(`M${punta} ${-salto} l${i===0&&!prepara?-12:13} ${2-salto/3}`,5,'#fccb8e');
    }
    ctx.translate(0,-60+y);
    ctx.rotate(feliz?.21*paso:.033*sin(2.6*reloj)+.12*susto+titubeo*.008-.085*prepara+.25*arranca+.029*arranca*sin(pasos));
    ctx.scale(1+.024*susto-.03*paso*paso-.22*arranca,1-.054*susto-.06*(prepara-arranca));
    ctx.translate(-160,-354);
    ctx.drawImage(cara,0,0,320,400);
    const lado=3*sin(reloj*2.7);
    ctx.translate(lado,0);
    const parpado=motion?1-.94*Math.max(pulso(ciclo,1.34,.09),pulso(ciclo,3.8,.11)):1;
    linea('M155 146 Q171 147 171 164 L174 315 M205 146 Q188 147 188 164 L188 315',1.45,'#553123');
    ojo(154,149,mira,parpado,3*susto,feliz);
    ojo(205,147,mira,parpado,3*susto,feliz);
    if(feliz)linea('M181 294 Q203 319 228 284',3.3,tinta);
    const voz=motion&&t<4.6?Math.max(0,sin(t*16))*4:0;
    linea(`M174 315 C159 300 125 ${313-voz} 126 281 Q128 265 138 273 Q142 280 137 281`,2.1,tinta);
    // Unas líneas rápidas a lápiz subrayan el sobresalto.
    if(susto>.1){
      ctx.globalAlpha=susto;
      linea('M23 79 Q4 99 10 119 M17 68 Q-4 86 0 106 M293 119 Q310 145 307 169 M302 110 Q318 133 316 147',2,'#ffdaa0');
    }
    ctx.restore();
  };
}
 return {klee,ojos,retratoMiedoso};
})();
