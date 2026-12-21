'use strict';
// Dos originales vectoriales. La pared y la aparición comparten los trazos,
// pero los astros, la luz, los ojos y el ambiente se animan por separado.
const Aparicion=(()=>{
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
 // El Cristo, con el rostro inclinado y medio cubierto por el pelo.
 function cristo(){
   const c=lienzo(600,900),{forma,linea,grad}=pincel(c),azar=random(471);
   const sombra='#492226',oro='#ffe5ad';
   const carne=(x,y)=>grad(x,0,y,0,'#a45636','#f2bf7e','#ffe1ac','#c18355','#703636','#e6a456');
   c.fillStyle=grad(268,0,331,0,'#552721','#965331','#914a29','#482325');
   c.fillRect(267,37,66,863);
   c.fillStyle=grad(0,64,0,128,'#e49c5a','#a7542b','#673626');c.fillRect(0,65,600,62);
   for(let j=0;j<60;j++){
     const x=azar()*600,y=66+azar()*59;
     linea('M'+x+' '+y+'q-52 -4 -168 1',j%3?'#3f152949':'#ffe6ac54',azar()*1.7)
   }
   c.fillStyle='#ffcf80';c.fillRect(0,64,600,2);c.fillRect(239,7,122,41);
   c.fillStyle='#5e3328';c.font='bold 20px serif';c.textAlign='center';c.fillText('I N R I',300,34);
   c.fillStyle='#49221d';c.fillRect(251,741,98,51);c.fillStyle='#a4613d';c.fillRect(251,741,98,8);
   for(const lado of [-1,1]){
     c.save();if(lado===1){c.translate(600,-12);c.scale(-1,1)}
     forma('M302 393 Q249 374 244 437 C240 478 254 507 257 546 Q252 574 261 611 C274 654 270 688 281 719 Q277 732 281 757 Q293 775 302 751 L298 715 Q294 679 300 635 L300 552 Q307 492 302 393Z',carne(245,304),sombra);
     forma('M251 471 Q281 505 279 540 L274 575 Q286 617 285 685 L294 579 L295 493Z','#803e2d79');
     linea('M262 550q14 10 20 1M267 585q9 31 13 62M281 726l5 23',oro,3);
     c.restore()
   }
   // Los brazos arrancan en las clavículas y se afinan al llegar a las manos.
   for(const lado of [-1,1]){
     c.save();if(lado===1){c.translate(600,-6);c.scale(-1,1)}
     forma('M276 200 C245 196 240 186 216 181 Q176 168 144 150 L78 97 L61 78 Q54 73 55 84 L42 78 Q33 79 42 88 L38 91 Q42 101 59 105 L81 116 Q112 158 142 175 Q180 195 217 208 Q236 215 245 245 L280 234Z',grad(175,168,155,203,'#ffe9b7','#d59e68','#88412c','#e6a664'),sombra);
     forma('M80 111 L159 166 L201 188 Q175 184 144 168Z','#a85b3d');
     linea('M44 84l19 11 19 5M48 94l22 10M77 98Q137 154 170 165M183 172l47 16',oro,2);
     oval(c,57,94,5,4,'#432325');
     c.restore()
   }
   forma('M264 172 C279 194 255 185 223 183 Q245 210 246 252 C261 305 254 353 245 389 L265 436 L338 442 L352 394 Q337 339 349 304 Q358 269 362 225 L383 185 Q356 180 336 192 L320 165Z',carne(235,365));
   forma('M228 184 Q256 188 284 219 Q323 196 369 187 Q349 219 349 256 Q322 276 307 262 Q285 275 254 261 L251 250 Q301 265 305 237 Q308 255 334 248 Q359 233 347 209 L299 229Z','#80412661');
   forma('M348 250 Q318 273 335 297 Q324 305 323 357 L301 404 L350 394 Q335 345 349 301Z','#57222253');
   linea('M252 267Q270 283 290 276M297 304l-1 35m-2 17l-2 5M304 276L328 269','#8448319e',3);
   linea('M246 230 Q258 276 259 315 L249 377 M259 246L289 251','#ffe3ad',3);
   forma('M247 379 Q297 410 348 379 Q367 409 362 452 L314 444 L327 478 L296 466 L290 450 Q255 433 238 419Z',grad(241,403,360,439,'#fffada','#b68a6b','#fff7ce','#bf9a7a','#fff2c6'),sombra);
   forma('M240 402 Q264 426 293 405 Q311 393 311 409 L300 423 L307 459 L287 452 L291 423 Q262 442 240 402Z','#f4e3ba');
   linea('M250 395Q274 410 293 399M244 409Q262 431 291 413L280 445M303 408 Q329 411 350 392M303 420Q322 439 358 439M313 411Q343 432 357 417M306 427L314 457','#916753',3);
   linea('M250 383Q293 410 348 382M290 403L311 397M316 409L355 399M311 419Q331 439 363 434', '#fffce3',4);
   c.save();c.translate(286,170);c.rotate(-.27);
   oval(c,0,-1,62,64,'#ffd47242');
   forma('M-42 9Q-53 -46 -15 -54Q35 -68 43 -5L46 47Q28 29 24 30L-30 65Q-58 52 -42 9','#2c1920');
   forma('M-22 -6Q3 -20 36 -11Q36 26 19 42L-12 34Z',grad(-16,0,40,0,'#523029','#efb678','#64322a'));
   forma('M-5 10Q-4 30 11 22Q29 36 33 12Q33 40 14 56L-12 46Z','#412321');
   linea('M14 4l4 14 5 -2M22 4l7 -1M3 9l8 1M9 29l13 0','#482324',3);
   for(let j=0;j<26;j++){
     const x=azar()*38-45;
     linea('M'+x+' -22 q-10 34 '+(azar()*25-12)+' '+(76+azar()*42),j%4?'#352022':'#875132',1+azar()*3)
   }
   linea('M-47 -13Q-18 17 43 -21M-39 -18Q-2 15 45 -13','#bf9256',3);
   for(let j=-42;j<48;j+=8)linea('M'+j+' '+(-3-.008*j*j)+'l-6 -9','#f7c373',1.8);
   c.restore();grano(c,15,34);return c.canvas
 }
 // Máscara de Klee. Trama de tinta horizontal y dos ojos desiguales.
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
 function ojos(c,k,abre,mirada=0){
   for(const [x,y,s] of [[177,176,1],[351,180,-1]]){
     c.save();c.translate(x,y);c.scale(1,abre);
     oval(c,0,0,12,22,'#251824');oval(c,0,0,9,20,s>0?'#ffe9b0':'#152030');
     oval(c,mirada-1,4,4,6,s>0?'#36242d':'#765346');
     if(k>0){
       luz(c,mirada,1,39,'#97fff5',k);
       c.globalAlpha*=k;oval(c,mirada,0,5,14,'#dcfff7')
     }
     c.restore()
   }
 }
 let cruz,rostro;
 function mirar(c,brillo,complice){
   c.save();c.translate(286,170);c.rotate(-.27);
   c.globalAlpha*=brillo;
   for(const [x,y] of [[7,9],[26,3]]){
     const abierto=x===26?1-complice:1;
     luz(c,x,y,23,'#ffb13e',.8*abierto);
     oval(c,x+2*complice,y,6,3.8*abierto,'#fffada')
   }
   c.restore()
 }
 function gestoRobot(c,t,ritmo,llave,voz,gesto,edad){
   const pulso=(a,b,d,f)=>motion?ease(a,b,edad)-ease(d,f,edad):0;
   const fija=gesto==='fija'?pulso(0,.35,2,2.55):0;
   const lado=gesto==='reojo'?pulso(0,.26,1.05,1.46):0;
   const inclinar=gesto==='asiente'?pulso(0,.42,.64,1.14):0;
   const parpadeo=motion?ease(.08,0,Math.abs(sin(.487*ritmo+.65))):0;
   const abrir=ease(2.42,3.01,t)*(1-.91*parpadeo*(1-fija))*(1-.53*fija-.36*inclinar);
   // El cuello permanece sobre los hombros al inclinar la cabeza.
   c.drawImage(rostro,0,530,530,190,0,519,530,201);
   c.save();c.translate(265-20*lado,530+11*inclinar);
   c.rotate(-.051*lado);c.scale(1-.05*lado,1-.112*inclinar);
   c.drawImage(rostro,0,0,530,531,-265,-530,530,531);
   c.translate(-265,-530);
   ojos(c,max(llave,voz*.9),max(.034,abrir),-5*lado);
   c.restore()
 }
 function marcos(animarRobot=false){
   cruz=cristo();rostro=klee();
   const a=lienzo(360,510),b=lienzo(590,835),d=lienzo(280,396);
   a.fillStyle='#f3e5d0';a.fillRect(0,0,360,510);a.fillStyle='#191920';a.fillRect(12,12,336,486);a.drawImage(cruz,12,12,336,486);
   b.fillStyle='#e7d9c8';b.fillRect(0,0,590,835);
   b.fillStyle='#697f7d';b.fillRect(36,39,518,643);
   b.save();b.beginPath();b.rect(36,39,518,643);b.clip();
   b.translate(134,53);b.scale(.87,.9);
   // En el salón, detrás de la cabeza móvil, solo quedan los hombros y la base del cuello.
   if(animarRobot)b.drawImage(rostro,0,535,530,185,0,516,530,204);
   else{b.drawImage(rostro,0,0);ojos(b,0,1)}
   b.restore();
   b.fillStyle='#372c29';b.font='42px serif';b.textAlign='center';b.fillText('P A U L   K L E E',295,744);
   b.font='21px serif';b.fillText('BERGGRUEN & CIE',295,786);
   d.fillStyle='#e7dace';d.fillRect(0,0,280,396);d.fillStyle='#241e2a';d.font='bold 60px serif';d.fillText('alai.',16,199);
   d.fillRect(16,209,248,2);for(let i=0;i<10;i++)d.fillRect(16,228+i*9,70+(i*61)%138,2);
   return [[a.canvas,.027,2.148,.145,.206],[d.canvas,.027,1.817,.263,.408],
     [b.canvas,.664,2.061,.6,.921,animarRobot?rostro:null]]
 }
 function estrella(c,x,y,r){
   c.beginPath();c.moveTo(x,y-r*1.6);
   for(const [a,b] of [[1,0],[0,1.6],[-1,0],[0,-1.6]])c.quadraticCurveTo(x,y,x+r*a,y+r*b);
   c.fill()
 }
 function rueda(c,r,t,color,n){
   c.save();c.rotate(t);c.strokeStyle=c.fillStyle=color;
   for(const escala of [1,1.047,1.23]){
     c.lineWidth=escala===1?.96:.52;c.beginPath();c.arc(0,0,r*escala,0,tau);c.stroke()
   }
   for(let j=0;j<n;j++){
     c.rotate(tau/n);const especial=j%9===0;
     c.fillRect(r*1.05,-.4,r*(especial?.24:j%3?.04:.105),.85);
     if(especial)estrella(c,r*1.29,0,r*.029)
   }
   c.restore()
 }
 // El oro del Cristo y el azul del robot ocupan mitades opuestas del mismo reloj.
 // Una unidad de dibujo equivale al radio exterior de la esfera.
 function esfera(c,x,y,r,t,tiempo){
   if(r<1)return;
   const trazo=ease(1.02,2.1,t),brillo=ease(2.94,3.43,t)-ease(3.43,4.19,t);
   const giro=ease(1.21,3.44,t),inicio=1-ease(1,2.29,t);
   c.save();c.translate(x,y);c.scale(r,r);
   const {grad}=pincel(c);
   const oro=grad(-.69,-1,.63,.94,'#e38939','#ffe9ac','#cb8140','#fffac8','#ffac49');
   const plata=grad(-.3,-1,.66,1,'#52ddeb','#faffea','#59d9da','#e1ffed','#48b9cc');
   function arco(rad,color,grosor,a=0,b=tau){
     c.beginPath();c.arc(0,0,rad,a,b);c.lineWidth=grosor;c.strokeStyle=color;c.stroke()
   }
   c.globalCompositeOperation='source-over';
   const fondo=c.createRadialGradient(0,0,.03,0,0,1.03);
   fondo.addColorStop(0,'#2d4261');fondo.addColorStop(.71,'#111531');
   fondo.addColorStop(.91,'#152244');fondo.addColorStop(1,'#070a1d');
   oval(c,0,0,.988,.988,fondo);
   // Zodíaco calado y pétalos de la rosa central.
   c.save();c.rotate(.068*tiempo+inicio*PI);
   for(let j=0;j<12;j++){
     c.rotate(PI/6);c.fillStyle=j%2?'#46c7ef24':'#eca55321';
     c.strokeStyle=j%2?'#96fcff8c':'#f9cd8577';c.lineWidth=.004;
     c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.22,-.21,-.19,-.46,0,-.655);
     c.bezierCurveTo(.19,-.46,.22,-.21,0,0);c.fill();c.stroke()
   }
   c.restore();
   for(const [radio,ancho]of [[.986,.024],[.945,.005],[.867,.009],[.68,.012],[.64,.005],[.187,.007]]){
     arco(radio,oro,ancho,PI*.5,PI*(.5+trazo));
     arco(radio,plata,ancho,PI*1.5,PI*(1.5+trazo))
   }
   c.save();c.rotate(-inicio*PI*.52);
   c.globalAlpha*=ease(1.18,1.97,t);
   for(let j=0;j<60;j++){
     const largo=j%5?.033:.076;
     c.fillStyle=j<30?plata:oro;c.fillRect(-.006,-.948,.012,largo);
     c.rotate(tau/60)
   }
   c.textAlign='center';c.textBaseline='middle';
   c.font='12px Georgia,serif';c.scale(.01,.01);
   const horas=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
   for(let j=0;j<12;j++){
     const ang=j*PI/6;
     c.fillStyle=j<6?'#bcffff':'#ffe6a4';
     c.fillText(horas[j],77*sin(ang),-77*cos(ang)+1);
   }
   c.restore();
   c.globalCompositeOperation='lighter';
   c.save();c.rotate(-.07*tiempo+inicio*PI*.75);
   for(let j=0;j<24;j++){
     c.rotate(PI/12);
     c.fillStyle=j%2?'#fce5a9':'#8de6ed';estrella(c,0,-1.053,j%3?.014:.036)
   }
   c.restore();
   // Dos agujas arrancan a velocidades diferentes y se reúnen a medianoche.
   for(const [a,l,color] of [[-PI*1.48*(1-giro),.535,oro],[tau*2.35*(1-giro),.82,plata]]){
     c.save();c.rotate(a);c.fillStyle=color;
     c.beginPath();c.moveTo(0,-l);c.lineTo(.046,-l+.15);c.lineTo(.014,-l+.19);
     c.lineTo(.015,.16);c.lineTo(0,.24);c.lineTo(-.015,.16);c.lineTo(-.014,-l+.19);
     c.lineTo(-.046,-l+.15);c.closePath();c.fill();
     luz(c,0,-l,.18,'#fff2b1',.63);c.restore()
   }
   luz(c,0,0,.51,'#ffc450',.72);
   c.fillStyle='#ffecad';estrella(c,0,0,.105+brillo*.16);
   luz(c,0,0,1.57,'#ffecac',brillo*.74);
   c.restore()
 }
 // Una primera respuesta prende el halo de su figura. La señal queda
 // encendida al volver a los cuadros con sólo una respuesta guardada.
 function encender(c,x,y,R,t,color,claro,azar){
   if(t<=0)return;
   c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
   const abrir=motion?ease(0,1.49,t):1;
   luz(c,0,0,1.42*R,color,.097+sin(abrir*PI)*.65);
   if(abrir<1){
     c.globalAlpha=1-abrir;
     rueda(c,R*(.38+1.12*abrir),abrir*.62,claro,54);
     for(const [u,v,w]of azar){
       const a=u*tau,l=R*(.13+abrir*(.84+v*.93));
       const p=l*cos(a),q=l*sin(a)+R*abrir*abrir*.44;
       c.fillStyle=claro;estrella(c,p,q,1+2.6*w);
       c.strokeStyle=color;c.lineWidth=1.3;c.beginPath();c.moveTo(p,q);
       c.lineTo(p-R*.145*cos(a),q-R*.145*sin(a));c.stroke()
     }
   }
   c.globalAlpha=ease(0,.42,t);
   c.rotate((motion?t:0)*.24);
   for(let j=0;j<8;j++){
     c.rotate(PI/4);c.fillStyle=claro;
     estrella(c,0,-R*1.048,R*(j%2?.029:.056))
   }
   c.restore()
 }
 // Trazos de luz durante el primer acierto. Los sellos ya abiertos no los repiten.
 function derivadas(c,x,y,R,t){
   if(t<=0||t>=4.5)return;
   c.save();c.translate(x,y);
   c.font='italic '+max(13,min(28,R*.216))+'px Georgia, serif';
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#ffefbc';c.strokeStyle='#703012';c.lineWidth=2.2;
   c.shadowColor='#ff960a';c.shadowBlur=9;
   const formulas=['d/dx','(x²)′ = 2x','∫ f dx','v′(t)','Δx → 0','(eˣ)′ = eˣ'];
   for(let i=0;i<formulas.length;i++){
     const u=t-.14*i;
     const a=i*tau/formulas.length-.46+(motion?.26*t:0);
     const r=R*(motion?.63+.34*ease(0,1.3,u)+.16*ease(1.7,3.8,u):.96);
     c.globalAlpha=ease(0,.52,u)*(1-ease(2.5,3.75,u));
     c.save();c.translate(cos(a)*r,sin(a)*r*1.12);
     if(motion)c.rotate(sin(a)*.14);
     c.strokeText(formulas[i],0,0);c.fillText(formulas[i],0,0);c.restore()
   }
   c.restore()
 }
 function conjuncion(c,W,H,puntos,colores,claros,motas,t,ritmo){
   if(t<=0)return;
   if(!motion)t=4.88;
   const ancho=W>H,cx=W/2,escala=min(W*.354,H*(ancho?.222:.203));
   const montar=ease(.87,2.29,t),parar=ease(3.21,3.46,t);
   const descarga=parar-ease(3.46,4.36,t),fin=ease(3.99,5.42,t);
   const cy=H*mix(ancho?.386:.453,ancho?.41:.204,fin);
   const radio=escala*(.93*montar+.07*ease(2.4,3.41,t)+.082*descarga)*(1-fin*(ancho?.16:.456));
   const velo=ease(.33,1.93,t);
   c.save();c.globalCompositeOperation='source-over';
   c.fillStyle='#060b24';c.globalAlpha=.68*velo;c.fillRect(0,0,W,H);
   c.globalAlpha=1;c.globalCompositeOperation='lighter';
   // La luz desciende por dos curvas, rodea la esfera y dibuja su bisel.
   const cabeza=ease(.07,1.88,t),cola=ease(1.59,2.88,t);
   if(t<2.88)for(const [i,[x,y]]of puntos.entries()){
     const lado=i?1:-1,color=colores[i];
     const punto=(k,hilo)=>{
       const f=min(1,k/.63),g=max(0,(k-.63)/.37),s=f*(2-f);
       const a=PI*(.3+1.71*g),d=escala*(.27+.79*k);
       const r=d+sin(k*23+ritmo*5+hilo)*escala*.058;
       return [mix(x,cx+lado*r*cos(a),s)+lado*escala*.34*sin(f*PI),
         mix(y,cy+r*sin(a),s)+.26*escala*sin(f*tau)]
     };
     const trama=c.createLinearGradient(x,y,cx,cy);
     trama.addColorStop(0,color+'2f');trama.addColorStop(.51,color);trama.addColorStop(1,claros[i]);
     for(let j=0;j<4;j++){
       c.globalAlpha=(1-cola)*(j?.67:.94);c.beginPath();
       for(let m=0;m<=64;m++){
         const k=mix(cola,cabeza,m/64);
         const [X,Y]=punto(k,j*1.57);c.lineTo(X,Y)
       }
       if(!j){c.strokeStyle=color+'37';c.lineWidth=.089*escala;c.stroke()}
       c.strokeStyle=trama;c.lineWidth=max(.95,escala*(j?.009:.027));c.stroke();
       const [p,q]=punto(cabeza,j*1.57);
       if(!j)luz(c,p,q,escala*.47,color,1);
       c.fillStyle=claros[i];estrella(c,p,q,escala*(j?.04:.107))
     }
     c.globalAlpha=1;
     for(let j=0;j<65;j++){
       const [a,b,d,f]=motas[j],k=mix(cola,cabeza,(a+t*(.12+f*.42))%1);
       const [p,q]=punto(k,d*tau);
       c.fillStyle=claros[i];estrella(c,p+(b-.5)*escala*.14,q+(f-.5)*escala*.14,.4+2.5*d*d)
     }
   }
   if(montar>0){
     c.save();c.translate(cx,cy);c.globalAlpha=montar;
     for(const i of [0,1]){
       const lado=i?1:-1;
       luz(c,lado*radio*.8,0,radio*1.55,colores[i],.41+.36*descarga);
       c.save();c.rotate(lado*(1-montar)*PI);
       c.strokeStyle=claros[i];c.lineWidth=max(1,radio*.009);
       const n=64;
       c.beginPath();
       for(let j=0;j<n;j++){
         const ang=PI*(j/n-.5),r=radio*(1.09+.039*sin(ang*32+ritmo*3));
         c.lineTo(lado*r*cos(ang),r*sin(ang))
       }
       c.stroke();c.restore()
     }
     c.restore();
     esfera(c,cx,cy,radio,t,ritmo)
   }
   if(t>3.32&&t<5.64){
     // Campanada, ondas y fragmentos que salen en perspectiva desde el centro.
     c.save();c.translate(cx,cy);
     for(const i of [0,1]){
       const q=ease(3.38+.14*i,4.63+.29*i,t);
       c.globalAlpha=(1-q)*.84;
       if(q>0&&q<1)rueda(c,escala*.86+q*Math.hypot(W,H)*.71,q*(i?1:-1),claros[i],96)
     }
     for(const [a,b,d,f]of motas){
       const dt=(t-3.32-.33*b)/(1.31+f*.61);
       if(dt<0||dt>1)continue;
       const ang=tau*a,dist=escala*(.32+b*.81)+(1-(1-dt)**3)*(.27+.6*d)*max(W,H);
       const x=cos(ang)*dist,y=sin(ang)*dist+.54*H*dt*dt;
       c.globalAlpha=(1-dt)*.92;c.fillStyle=claros[+(x>0)];
       estrella(c,x,y,1+3.3*f);
       c.beginPath();c.moveTo(x,y);c.lineTo(x-escala*.125*cos(ang),y-escala*(.125*sin(ang)+.25*dt));
       c.strokeStyle=colores[+(x>0)];c.lineWidth=1.3;c.stroke()
     }
     c.restore()
   }
   c.restore()
 }
 function construir(){
   const azar=random(179),motas=Array.from({length:194},()=>[azar(),azar(),azar(),azar()]);
   const rayos=Array.from({length:76},()=>[azar(),azar(),azar()]);
   const colores=['#ffbe61','#6de9e6'],claros=['#ffefbb','#c1fff4'];
   let fondo,ancho,alto,miradaGato=0,ultimo=0;
   const focoDeVoz=[0,0];
   function cielo(W,H){
     if(fondo&&ancho===W&&alto===H)return fondo;
     ancho=W;alto=H;
     const c=lienzo(min(1500,Math.ceil(W*1.25)),min(1500,Math.ceil(H*1.25)));
     const w=c.canvas.width,h=c.canvas.height,r=random(490);
     const {grad}=pincel(c);
     c.fillStyle=grad(0,0,0,h,'#060817','#171635','#271933','#17152c','#060815');c.fillRect(0,0,w,h);
     c.globalCompositeOperation='lighter';
     for(let i=0;i<320;i++){
       const x=r()*w,y=r()*h;
       const tinta=x<w*.5?'#b04419':'#14627e';
       luz(c,x,y,(.025+.149*r())*min(w,h),tinta,.17*r())
     }
     for(let i=0;i<580;i++){
       c.globalAlpha=r()*.86;c.fillStyle=i%2?'#f7ddbc':'#95b9e9';c.fillRect(r()*w,r()*h,1.4,1.4)
     }
     grano(c,6,12);fondo=c.canvas;return fondo
   }
   function pintar(c,W,H,t,reloj,abiertos,union,turno){
     const cx=W/2,panorama=W>H,L=min(W,panorama?1.77*H:1.09*H);
     const R=min(.207*L,.252*H),ritmo=motion?reloj:0;
     const converger=ease(.16,2.47,union),destello=ease(2.94,3.46,union)*(1-ease(3.46,4.48,union));
     const levantar=motion?ease(1.33,3.38,union)-ease(3.7,4.92,union):0;
     const alturaGato=min(H*(panorama?.319:.211),W*.446)*(1+.065*levantar);
     const base=H*(panorama?.908:.921),suelo=base-alturaGato*.64;
     const pies=base-levantar*alturaGato*.46+levantar*sin(ritmo*3)*alturaGato*.024;
     const apertura=motion?ease(0,2.59,t):1;
     const postura=motion?ease(.64,2.22,union)-ease(3.21,4.36,union):0;
     const rostros=[];
     const {quien,gesto,edad}=turno??{};
     // El foco solo cambia al cambiar de personaje, incluso entre frases seguidas.
     const relevo=motion?1-Math.exp(-16*(t-ultimo)):1;
     c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(cielo(W,H),0,0,W,H);
     const {grad}=pincel(c);
     // Los haces salen del mismo punto de fuga que el reflejo del suelo.
     for(let i=0;i<2;i++){
       const lado=i?1:-1,color=colores[i];
       const u=ease(i?.76:.04,i?3.15:2.37,t);
       const cerca=ease(.01,.72,t);
       const separacion=panorama?max(.304*L,L*.5-min(.18*L,125)):.241*L;
       const x=cx+lado*(separacion*(.84+.16*cerca)+.079*L*converger)+sin(ritmo*.43+i)*R*.019;
       const h=min(H*(panorama?.542:.412),L*.88)*(i?.92:1);
       const w=min(.482*L,h*(i?.76:.744));
       const margen=panorama?max(0,82-.17*H)*(1-converger):0;
       const centro=H*(panorama?.347:.334)+margen+(1-u)*H*.26+sin(ritmo*.57+i)*R*.028-.044*H*converger;
       const y=centro-h*.5;
       const foco=y+h*(i?.247:.188);
       rostros.push([x,foco]);
       const voz=turno?mix(focoDeVoz[i],quien===i?1:0,relevo):0;
       focoDeVoz[i]=voz;
       c.save();c.globalAlpha=.16+.84*u;
       luz(c,x,foco,R*2.15,i?'#007780':'#e0641f',.76);
       c.globalCompositeOperation='lighter';
       c.save();c.translate(x,foco);
       for(const [a,b,d] of rayos){
         const ang=a*tau+lado*ritmo*.026;
         c.save();c.rotate(ang);
         const largo=R*(1+b*2.2);
         c.fillStyle=grad(0,0,largo,0,color+'70',color+'17',color+'00');
         c.beginPath();c.moveTo(0,0);c.lineTo(largo,-d*R*.13);c.lineTo(largo,d*R*.13);c.fill();
         c.restore()
       }
       rueda(c,R*(.66+.23*u),lado*(ritmo*.05+(1-u)*2.1),color+'ac',90);
       if(i){
         c.save();c.rotate(.77+.06*sin(ritmo*.36));
         for(let j=0;j<3;j++){
           c.rotate(PI/6);c.strokeStyle='#a5fff799';c.strokeRect(-R,-R,2*R,2*R)
         }c.restore()
       }else{
         rueda(c,R*.52,-ritmo*.076,'#ffe792d0',54);
         luz(c,0,0,R*.69,'#ffb352',.9)
       }
       c.restore();
       const llave=ease(0,.64,abiertos[i]);
       luz(c,x,foco,R*1.45,color,llave*.58);
       c.globalCompositeOperation='source-over';
       c.save();c.translate(x,centro);
       const escala=.26+.74*u+.062*sin(PI*u)+.13*destello+(motion&&i?.068*voz:0);
       c.scale(escala*w/(i?530:600),escala*h/(i?720:900));
       c.rotate((1-u)*lado*.22);c.translate(i?-265:-300,i?-360:-450);
       if(i)gestoRobot(c,t,ritmo,llave,voz,gesto,edad);
       else{
         c.drawImage(cruz,0,0);
         const guino=motion&&gesto==='complice'?ease(.19,.38,edad)-ease(.48,.74,edad):0;
         mirar(c,max(voz,guino,ease(1.7,2.18,t)*.36),guino)
       }
       c.restore();
       // La luz atraviesa el borde de la figura y disuelve la parte inferior.
       c.globalCompositeOperation='lighter';
       const fulgor=sin(PI*ease(.55,1,u));
       luz(c,x,foco,R*.82,color,.8*fulgor);
       if(i&&t>2.42){
         const brilla=sin(PI*ease(2.42,3.85,t));
         for(const dx of [-.166,.164])luz(c,x+dx*w,foco,R*.37,'#a8ffff',brilla)
       }
       if(!i)luz(c,x-.023*w,foco,R*.59,'#fcaf51',.25+.13*sin(ritmo*1.3));
       c.restore()
     }
     const umbral=H*(panorama?.483:.443);
     c.fillStyle=grad(0,umbral,0,suelo,'#090e2000','#0b0e22cc','#080d1c','#0c1123');
     c.fillRect(0,umbral,W,H-umbral);
     // Bruma, suelo de obsidiana y una órbita situada bajo las patas.
     c.save();c.globalCompositeOperation='lighter';
     for(const [a,b,d,f] of motas.slice(0,38)){
       c.save();c.translate((a+.047*sin(ritmo*.25+f*10))*W,(.476+.285*b)*H);
       c.scale(1,.19);luz(c,0,0,(.25+d)*R,colores[+(a>.5)],.12);c.restore()
     }
     for(let i=0;i<2;i++)luz(c,cx+(i?1:-1)*.28*L,suelo,L*.37,colores[i],.14);
     c.globalAlpha=.38;
     for(let j=-13;j<=13;j++){
       c.strokeStyle=j<0?'#d18b52':'#479799';c.lineWidth=.6;
       c.beginPath();c.moveTo(cx+L*j*.044,suelo);c.lineTo(cx+L*j*.23,H);c.stroke()
     }
     for(let j=0;j<6;j++){
       const y=suelo+(H-suelo)*(j/6)**2;c.fillStyle='#82a3b177';c.fillRect(0,y,W,.9)
     }
     c.globalAlpha=1;
     const radio=alturaGato*(.885+.09*levantar);
     c.save();c.translate(cx,base);c.scale(1,.34-.075*apertura);
     luz(c,0,0,radio*1.36,'#ffb762',.42+.3*levantar);
     rueda(c,radio*.87,ritmo*.145,'#ffd484bd',72);
     rueda(c,radio*.7,-ritmo*.117,'#91ece7ab',36);
     c.restore();
     c.globalCompositeOperation='source-over';
     oval(c,cx,base,alturaGato*.376,alturaGato*.083,'#0e071896');
     c.globalCompositeOperation='lighter';
     luz(c,cx,pies-alturaGato*.55,alturaGato*.987,'#ffc779',.32+.41*converger);
     // Rayas de profundidad al abrirse el salón y al coincidir las dos claves.
     for(const [a,b,d,f] of motas){
       const z=.18+.82*((b+ritmo*(.019+f*.023))%1);
       const x=cx+W*(a-.5)/z,y=H*(.92-(d+ritmo*.054*f)%1);
       if(x<-2||x>W+2)continue;
       c.globalAlpha=.31+.55*sin(d*45+ritmo*1.2)**2;c.fillStyle=claros[+(x>cx)];
       estrella(c,x,y,(.35+1.6*f*f)/z);
       const k=(1-ease(0,1.64,t))*.35+.27*destello;
       if(k>0){c.strokeStyle=c.fillStyle;c.lineWidth=.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+(x-cx)*k,y+(y-H*.42)*k);c.stroke()}
     }
     c.globalAlpha=1;
     for(const [i,[x,y]]of rostros.entries())
       encender(c,x,y,R,abiertos[i],colores[i],claros[i],rayos);
     conjuncion(c,W,H,rostros,colores,claros,motas,union,ritmo);
     c.restore();c.restore();
     derivadas(c,...rostros[0],R,abiertos[0]);
     // Velar la figura que escucha junto con sus rayos y su sello de acierto.
     if(turno){
       c.save();
       for(const [i,voz] of focoDeVoz.entries()){
         if(voz<.01)continue;
         const lado=(i?-1:1)*.15*L;
         c.globalAlpha=voz;
         c.fillStyle=grad(cx-lado,0,cx+lado,0,'#05092000','#050920af');
         c.fillRect(0,0,W,H)
       }
       c.restore()
     }
     // Platón está de espaldas. Compensar el giro del cuerpo al cambiar de voz.
     const turn=(-.36+.11*sin(ritmo*.9))*(1-converger)+.1*converger;
     const mirarA=turno?(quien?-.60:.60)-turn:(.61*sin(t*1.18-.55)+.18)*(1-converger);
     miradaGato=mix(miradaGato,mirarA,1-Math.exp(-7*(t-ultimo)));
     ultimo=t;
     return {height:alturaGato,feet:pies,reach:postura*.87,
       pitch:.67-.173*apertura-.126*levantar,turn,gaze:motion?miradaGato:turno?mirarA:0}
   }
   return pintar
 }
 return {construir,marcos}
})();

const dialogosCuadros={
 entrada:[
   [0,'¿La reconoces, hermano?'],
   [1,'La reconozco. Es ella quien mira a través de los ojos del gato.'],
   [0,'Entonces… ha llegado la hora.'],
   [1,'Veremos si estás a la altura…','fija'],
   [0,'Los Reyes nos han confiado la custodia de tu próximo regalo, Ana.'],
   [0,'Supera nuestras pruebas y te revelaremos dónde encontrarlo.'],
   [1,'Él tiene por costumbre perdonar… Yo no.','reojo']
 ],
 aciertos:[[0,'Has demostrado estar a la altura.'],[1,'Por esta vez… nada que objetar.']],
 acuerdo:[
   [0,'¿Estamos de acuerdo, hermano?'],
   [1,'Por una vez… sí.','asiente'],
   [0,'Entonces… desvelemos el secreto.']
 ],
 regreso:[[0,'¿Te ha gustado el regalo?','complice'],[1,'No ha estado mal.']],
 gesto:[[1,'Hm.','complice']]
};
function vision(){
 const nombres=['El Cristo de las derivadas','El robot juzgón'],pintar=Aparicion.construir();
 const candado='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M12 15v2"/></svg>';
 const flecha='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
 play.innerHTML=`<section class="scene fill vision">
   <div id="immersive"></div><div class="resplandor"></div>${exitNav()}
   <button class="vozCuadros" type="button" aria-live="polite" aria-atomic="true" hidden>
     <span class="firmaCuadros kicker"></span>
     <span class="fraseCuadros"></span>
     <span class="seguirCuadros" aria-hidden="true">${ico('seguir')}</span>
   </button>
   <div class="sellos" hidden>${nombres.map((name,i)=>`<form autocomplete="off">
    ${i===1?`<label for="mostrarJuicio">${name}</label>
    <div class="cerrojo consulta"><p>Muéstrame cómo ha de ser.</p>
    <button id="mostrarJuicio" aria-label="Mostrar" type="button">Mostrar</button></div>`:`
    <label for="clave${i}">${name}</label>
    <div class="cerrojo">${candado}<input id="clave${i}" placeholder="Código" aria-label="Código de ${name}" spellcheck="false"
      inputmode="numeric" maxlength="6" enterkeyhint="go" required>
    <button aria-label="Probar código de ${name}">${flecha}</button></div>`}
    <span role="status"></span></form>`).join('')}</div>
 </section>`;
 const ui=$('.vision'),luz=$('.resplandor'),panel=$('.sellos');
 const voz=$('.vozCuadros'),firma=$('.firmaCuadros'),frase=$('.fraseCuadros');
 const forms=[...panel.querySelectorAll('form')];
 const sellos=g.sellos??[false,false];
 // El lector guarda el acierto antes del destello, incluso si se cierra la página.
 if(g.juicioVisto&&!sellos[1]){
   sellos[1]=true;g.sellos=sellos;g.respuestaCuadros=1;save()
 }
 const regreso=sellos.every(Boolean)&&g.carroVisto;
 let entrada=motion&&!regreso;
 let ahora=0,anterior=0,union=Infinity,saliendo=false,iniciado=false,turno=null;
 const fechas=sellos.map(ok=>ok?-10:Infinity);
 const sonar=(notas,dur,vol)=>notas.forEach(n=>tone(n,dur,vol));
 const viewport=window.visualViewport;
 function ajustar(){
   const margen=viewport?Math.max(0,innerHeight-viewport.height-viewport.offsetTop):0;
   panel.style.setProperty('--teclado',margen+'px');
   panel.classList.toggle('editando',margen>65)
 }
 function marcar(i){
   const f=forms[i];
   f.classList.add('abierto');
   // Reservar el espacio de la pregunta evita que la otra clave salte de sitio.
   f.querySelector('.cerrojo').inert=true;
   f.querySelector('span').innerHTML='<svg viewBox="0 0 64 32" width="64" height="32" fill="none" stroke="currentColor"><path d="M0 16h18l14-14 14 14h18M18 16l14 14 14-14M26 16l4 4 8-9" /></svg>';
   f.querySelector('span').setAttribute('aria-label',nombres[i]+', resuelto')
 }
 function conversar(lineas,fin,breve=false){
   panel.hidden=true;voz.hidden=false;
   voz.classList.toggle('breve',breve);
   let indice=0,ultimoToque;
   function siguiente(){
     if(indice===lineas.length){
       voz.hidden=true;voz.onclick=null;turno=null;fin();return
     }
     const [quien,texto,gesto]=lineas[indice++];
     ultimoToque=performance.now();
     turno={quien,gesto,desde:ahora,edad:0,breve};
     firma.textContent=nombres[quien];
     voz.classList.toggle('robot',quien===1);
     frase.textContent=texto;
     voz.setAttribute('aria-label',nombres[quien]+'. '+texto+' Toca para continuar.');
     if(motion)frase.animate?.([{opacity:0},{opacity:1}],{duration:210})
   }
   voz.onclick=()=>{if(!dialog.open&&performance.now()-ultimoToque>=300)siguiente()};
   siguiente();
   voz.focus({preventScroll:true})
 }
 function alCarro(){
   if(saliendo)return;
   saliendo=true;
   queueMicrotask(()=>{
     if(!ui.isConnected)return;
     // Tras el caso cerrado basta con el saludo, sin volver al carro.
     if(regreso&&(g.misterio?.won||g.chosen||g.coordenadas))leavePuzzle();
     else go(g.misterio?'misterio':'compra')
   })
 }
 function pruebas(){
   panel.hidden=false;ajustar()
 }
 function responder(indices){
   const lineas=indices.map(i=>dialogosCuadros.aciertos[i]);
   const resuelto=sellos.every(Boolean);
   if(resuelto){
     solucionTemporal=null;
     lineas.push(...dialogosCuadros.acuerdo)
   }
   conversar(lineas,()=>{
     delete g.respuestaCuadros;
     if(resuelto){
       g.acuerdoCuadros=true;
       union=ahora
     }else pruebas();
     save()
   })
 }
 function comenzar(){
   if(regreso){
     if(!g.misterio&&!g.chosen&&!g.coordenadas){alCarro();return}
     if(g.saludoCuadros)conversar(dialogosCuadros.gesto,alCarro,true);
     else conversar(dialogosCuadros.regreso,()=>{
       g.saludoCuadros=true;save();alCarro()
     })
   }else if(sellos.every(Boolean)&&g.acuerdoCuadros)alCarro();
   else if(g.respuestaCuadros!=null)responder([g.respuestaCuadros]);
   else if(sellos.every(Boolean))responder([]);
   else if(g.presentacionCuadros||sellos.some(Boolean))pruebas();
   else conversar(dialogosCuadros.entrada,()=>{
     g.presentacionCuadros=true;save();pruebas()
   })
 }
 function aceptar(...indices){
   const nuevos=indices.filter(i=>!sellos[i]);
   if(!nuevos.length)return;
   if(!iniciado)entrada=false;
   iniciado=true;
   for(const i of nuevos){
     forms[i].querySelector('input')?.blur();
     fechas[i]=ahora;sellos[i]=true;marcar(i);
     sonar(i?[50,69,76]:[45,64,69],2.42,.145)
   }
   g.sellos=sellos;g.respuestaCuadros=nuevos.at(-1);save();
   responder(nuevos)
 }
 let cerrarLector=null;
 async function mostrarCarta(){
   if(cerrarLector||sellos[1])return;
   const root=document.createElement('div');
   root.className='miedo juicioRobot';
   root.innerHTML=`<div class="encuentro">
     <div class="visor">
       <video playsinline muted></video><img class="alas" src="prueba-camara/marco.webp" alt="">
       <div class="revelacion" hidden><div class="escena">
         <video id="destello" src="prueba-camara/destello.mp4" preload="auto" playsinline></video>
         <img id="fotograma" src="prueba-camara/destello.webp" alt="" hidden>
       </div></div>
     </div>
     <div class="respuesta">
       <p id="aviso" role="status">Abriendo la cámara…</p>
       <button class="mini" id="activar" hidden>Activar cámara</button>
       <button id="cerrar" hidden></button>
       <button class="text cancelar">Volver a los cuadros</button>
     </div></div>`;
   ui.append(root);
   panel.inert=true;
   let desmontar,timer;
   function cerrar(continuar=true){
     if(!root.isConnected)return;
     clearTimeout(timer);
     desmontar?.();
     root.remove();
     cerrarLector=null;
     panel.inert=false;
     if(continuar&&g.juicioVisto)aceptar(1);
   }
   cerrarLector=cerrar;
   root.querySelector('.cancelar').onclick=()=>cerrar();
   try{
     const modulo=await import('./prueba-camara/escaner.mjs?v=40');
     if(!root.isConnected)return;
     desmontar=modulo.montarEscaner(root,{
       juego:true,sonido:()=>sound,
       reconocido(){
         g.juicioVisto=true;save();
         root.querySelector('.cancelar').hidden=true;
       },
       terminado(){timer=setTimeout(cerrar,700)}
     });
   }catch{
     if(root.isConnected)root.querySelector('#aviso').textContent='No se pudo cargar el lector. Vuelve a probar.';
   }
 }
 forms.forEach((f,i)=>{
   if(sellos[i]){marcar(i);return}
   if(i===1){
     f.querySelector('button').onclick=mostrarCarta;
     return;
   }
   const campo=f.querySelector('input');
   campo.oninput=()=>{f.classList.remove('errado');campo.removeAttribute('aria-invalid')};
   f.onsubmit=e=>{
     e.preventDefault();
     if(sellos[i]||dialog.open)return;
     init();
     const ganada=T.victoria(g),coincide=campo.value.trim()===T.telemetria(g).clave;
     // Un acierto a ciegas cambia la fórmula una sola vez, sin dar pistas.
     if(!ganada&&coincide&&!g.telemetriaAlternativa){
       g.telemetriaAlternativa=true;save()
     }
     if(!ganada||!coincide){
       campo.setAttribute('aria-invalid','true');campo.select();
       f.classList.remove('errado');void f.offsetWidth;f.classList.add('errado');
       tone(42,.56,.14);return
     }
     aceptar(i)
   }
 });
 if(!sellos.every(Boolean))solucionTemporal=()=>{cerrarLector?.(false);aceptar(0,1)};
 function frame(c,W,H,elapsed,clock){
   ahora=elapsed;
   const t=entrada?elapsed:elapsed+5.25;
   const paso=s=>anterior<s&&ahora>=s;
   const fade=Math.max(0,1-Math.abs(t-1.72)/.6);
   const tiempoUnion=ahora-union;
   const destello=motion&&tiempoUnion>=0?Math.max(0,1-Math.abs(tiempoUnion-3.46)/.37)*.36:0;
   luz.style.opacity=String(Math.min(1,fade*1.35+destello));
   if(t<1.72)ui.style.setProperty('--penumbra',String(Math.min(.64,t*.6)));
   else if(anterior<1.72)ui.style.removeProperty('--penumbra');
   if(entrada){
     if(paso(.63))sonar([33,40,52],2,.115);
     if(paso(1.69))sonar([26,38,45,57],3.7,.18);
     if(paso(2.93))sonar([45,52,64],2.2,.11);
     if(paso(4.21))sonar([50,57,69],2.5,.1)
   }
   if(motion&&union>=0&&Number.isFinite(union)){
     if(paso(union+.12))sonar([38,45,57,62],2.8,.14);
     if(paso(union+.65))[62,69,74,78,81,86].forEach((n,j)=>tone(n,1.42,.09,.127*j));
     if(paso(union+1.58))sonar([43,50,59,66],2.48,.13);
     for(const golpe of [1.73,2.23,2.64,2.97,3.23])
       if(paso(union+golpe))tone(79,.12,.064,0,'triangle');
     if(paso(union+3.43)){
       tone(38,3.96,.28,0,'triangle');sonar([50,57,62,69,74],3.75,.165);
       [74,81,86,90].forEach((n,j)=>tone(n,2.7,.083,.176*j))
     }
   }else if(!motion&&paso(union+.18))chord(true);
   if(tiempoUnion>=(motion?5.08:.65)&&!dialog.open)alCarro();
   anterior=ahora;
   if(t<1.72)return null;
   if(!iniciado&&t>=5.16){iniciado=true;comenzar()}
   if(turno){
     turno.edad=ahora-turno.desde;
     if(turno.breve&&turno.edad>=1.35&&!dialog.open)alCarro()
   }
   return pintar(c,W,H,t-1.72,clock,fechas.map(x=>ahora-x),ahora-union,turno)
 }
 registerExit();
 viewport?.addEventListener('resize',ajustar);
 viewport?.addEventListener('scroll',ajustar);
 const stop=Casa.start('vision',{frame});
 Surco.play('miau',.8);
 cleanup=destino=>{
   cerrarLector?.(false);
   viewport?.removeEventListener('resize',ajustar);
   viewport?.removeEventListener('scroll',ajustar);
   stop();if(destino!=='compra'&&destino!=='misterio')unregisterExit()
 }
}
