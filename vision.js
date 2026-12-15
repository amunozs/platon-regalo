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
 function ojos(c,k,abre){
   for(const [x,y,s] of [[177,176,1],[351,180,-1]]){
     c.save();c.translate(x,y);c.scale(1,abre);
     oval(c,0,0,12,22,'#251824');oval(c,0,0,9,20,s>0?'#ffe9b0':'#152030');
     oval(c,-1,4,4,6,s>0?'#36242d':'#765346');
     if(k>0){luz(c,0,1,39,'#97fff5',k);oval(c,0,0,5,14,'#dcfff7')}
     c.restore()
   }
 }
 let cruz,rostro;
 function marcos(){
   cruz=cristo();rostro=klee();
   const a=lienzo(360,510),b=lienzo(590,835),d=lienzo(280,396);
   a.fillStyle='#f3e5d0';a.fillRect(0,0,360,510);a.fillStyle='#191920';a.fillRect(12,12,336,486);a.drawImage(cruz,12,12,336,486);
   b.fillStyle='#e7d9c8';b.fillRect(0,0,590,835);
   b.fillStyle='#697f7d';b.fillRect(36,39,518,643);
   b.save();b.beginPath();b.rect(36,39,518,643);b.clip();
   b.translate(134,53);b.scale(.87,.9);b.drawImage(rostro,0,0);ojos(b,0,1);b.restore();
   b.fillStyle='#372c29';b.font='42px serif';b.textAlign='center';b.fillText('P A U L   K L E E',295,744);
   b.font='21px serif';b.fillText('BERGGRUEN & CIE',295,786);
   d.fillStyle='#e7dace';d.fillRect(0,0,280,396);d.fillStyle='#241e2a';d.font='bold 60px serif';d.fillText('alai.',16,199);
   d.fillRect(16,209,248,2);for(let i=0;i<10;i++)d.fillRect(16,228+i*9,70+(i*61)%138,2);
   return [[a.canvas,.027,2.148,.145,.206],[d.canvas,.027,1.817,.263,.408],[b.canvas,.664,2.061,.6,.921]]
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
 function construir(){
   const azar=random(179),motas=Array.from({length:194},()=>[azar(),azar(),azar(),azar()]);
   const rayos=Array.from({length:76},()=>[azar(),azar(),azar()]);
   const colores=['#ffbe61','#6de9e6'],claros=['#ffefbb','#c1fff4'];
   let fondo,ancho,alto;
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
   function pintar(c,W,H,t,reloj,abiertos,union){
     const corto=min(W,H),L=min(W,1.51*H),cx=W/2,panorama=W>H;
     const R=min(.207*L,.247*H);
     const suelo=H*.841,ritmo=motion?reloj:0;
     const converger=ease(0,2.32,union),destello=ease(1.83,2.28,union)*(1-ease(2.28,3.54,union));
     const alturaGato=min(H*.17,L*.246),elevar=converger*alturaGato*.52;
     const pies=H*.932-elevar+converger*sin(ritmo*1.85)*alturaGato*.043;
     const rostros=[];
     c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(cielo(W,H),0,0,W,H);
     const {grad}=pincel(c);
     // Los haces salen del mismo punto de fuga que el reflejo del suelo.
     for(let i=0;i<2;i++){
       const lado=i?1:-1,color=colores[i];
       const u=ease(i?.76:.04,i?3.15:2.37,t);
       const cerca=ease(.01,.72,t);
       const x=cx+lado*L*(.183+.06*cerca-.044*converger)+sin(ritmo*.43+i)*R*.019;
       const h=min(H*(panorama?.523:.445),L*.874)*(i?.92:1);
       const w=min(.482*L,h*(i?.76:.744));
       const centro=H*(panorama?.377:.394)+(1-u)*H*.26+sin(ritmo*.57+i)*R*.037;
       const y=centro-h*.5;
       const foco=y+h*(i?.247:.188);
       rostros.push([x,foco]);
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
       const escala=.26+.74*u+.062*sin(PI*u)+.13*destello;
       c.scale(escala*w/(i?530:600),escala*h/(i?720:900));
       c.rotate((1-u)*lado*.22);c.translate(i?-265:-300,i?-360:-450);
       if(i){
         c.drawImage(rostro,0,0);
         const abrir=ease(2.42,3.01,t);
         ojos(c,llave, max(.034,abrir*(1-.91*ease(.08,0,abseno(ritmo)))))
       }else c.drawImage(cruz,0,0);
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
     function abseno(r){return motion?Math.abs(sin(.487*r+.65)):1}
     const umbral=H*(panorama?.497:.491);
     c.fillStyle=grad(0,umbral,0,suelo,'#090e2000','#0b0e22cc','#080d1c','#0c1123');
     c.fillRect(0,umbral,W,H-umbral);
     // Bruma, suelo de obsidiana y una órbita situada bajo las patas.
     c.save();c.globalCompositeOperation='lighter';
     for(const [a,b,d,f] of motas.slice(0,38)){
       c.save();c.translate((a+.047*sin(ritmo*.25+f*10))*W,(.545+.273*b)*H);
       c.scale(1,.19);luz(c,0,0,(.25+d)*R,colores[+(a>.5)],.12);c.restore()
     }
     for(let i=0;i<2;i++)luz(c,cx+(i?1:-1)*.28*L,suelo,L*.37,colores[i],.14);
     c.globalAlpha=.38;
     for(let j=-13;j<=13;j++){
       c.strokeStyle=j<0?'#d18b52':'#479799';c.lineWidth=.6;
       c.beginPath();c.moveTo(cx+L*j*.044,suelo);c.lineTo(cx+L*j*.23,H);c.stroke()
     }
     for(let j=0;j<6;j++){
       const y=suelo+H*.17*(j/6)**2;c.fillStyle='#82a3b177';c.fillRect(0,y,W,.9)
     }
     c.globalAlpha=1;
     c.save();c.translate(cx,H*.93);c.scale(1,.167);
     luz(c,0,0,R*1.76,'#ffc471',.78);
     rueda(c,R*.89,ritmo*.23,'#ffd484',72);c.restore();
     luz(c,cx,pies-alturaGato*.55,R*1.26,'#ffcd83',.36+.45*converger);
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
     for(let i=0;i<2;i++)if(abiertos[i]>0){
       const [x,y]=rostros[i],l=ease(0,.83,abiertos[i]),p=colores[i];
       const finX=mix(x,cx,converger),finY=mix(H*.567,H*.59,converger);
       const s=1-ease(.7,1.5,abiertos[i]);
       luz(c,x,y,R*1.86,p,s*.5);
       c.save();c.translate(finX,finY);c.rotate(l*PI/4+converger*PI);
       c.strokeStyle=p;c.lineWidth=1.5;
       const r=R*l*(.078+.126*converger);
       c.strokeRect(-r,-r,r*2,r*2);c.restore();
       estrella(c,finX,finY,r*.83);luz(c,finX,finY,r*4,p,.68)
     }
     if(converger){
       c.save();c.translate(cx,H*.59);
       rueda(c,R*.41*converger,ritmo*.23,'#ffe09b',36);c.restore();
       // Los dos haces se encuentran y la onda recorre toda la visión.
       if(motion&&union<4){
         const encuentro=H*.58;
         for(const [i,[x,y]] of rostros.entries()){
           const avance=ease(.16,1.61,union);
           const qx=mix(x,cx,avance),qy=mix(y,encuentro,avance);
           const haz=c.createLinearGradient(x,y,qx+.001,qy+.001);
           haz.addColorStop(0,colores[i]+'00');haz.addColorStop(.52,colores[i]+'91');haz.addColorStop(1,claros[i]);
           c.save();c.globalAlpha=ease(.04,.31,union)*(1-ease(2.24,3.42,union));
           c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(cx-x)*.12,qy+R*.61,qx,qy);
           c.strokeStyle=haz;c.lineWidth=R*.145;c.stroke();
           c.lineWidth=R*.029;c.strokeStyle=claros[i];c.stroke();c.restore();
         }
         const onda=ease(2.24,3.64,union);
         if(onda>0&&onda<1){
           c.save();c.translate(cx,encuentro);c.scale(1,.72);
           c.globalAlpha=(1-onda)*.8;
           rueda(c,R*(.54+onda*5.4),-onda*.26,'#fff2ce',96);
           rueda(c,R*(.34+onda*4.85),onda*.61,'#94eaf0',60);
           c.restore()
         }
       }
       luz(c,cx,H*.59,3.1*R,'#ffdf95',destello);
       luz(c,cx,H*.59,.52*R,'#fff2bb',.56*converger)
     }
     c.restore();c.restore();
     return {height:alturaGato,feet:pies,turn:-.46+.76*converger+.09*sin(ritmo*.9),
       gaze:motion?.59*sin(t*1.28-.55)*(1-converger):0}
   }
   return pintar
 }
 return {construir,marcos}
})();

const claveCristo='33';
function vision(){
 const nombres=['El Cristo de las derivadas','El robot juzgón'],pintar=Aparicion.construir();
 const candado='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M12 15v2"/></svg>';
 const flecha='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
 play.innerHTML=`<section class="scene fill vision">
   <div id="immersive"></div><div class="resplandor"></div>${exitNav()}
   <div class="sellos" hidden>${nombres.map((name,i)=>`<form autocomplete="off">
    ${i===1?`<label for="mostrarJuicio">${name}</label>
    <div class="cerrojo consulta"><p>Muéstrame cómo ha de ser.</p>
    <button id="mostrarJuicio" aria-label="Mostrar" type="button">Mostrar</button></div>`:`
    <label for="clave${i}">${name}</label>
    <div class="cerrojo">${candado}<input id="clave${i}" placeholder="Código" aria-label="Código de ${name}" spellcheck="false"
      inputmode="numeric" maxlength="6" enterkeyhint="go" required>
    <button aria-label="Probar código de ${name}">${flecha}</button></div>`}
    <span role="status"></span></form>`).join('')}</div>
   <div class="mensajeSellos" hidden><p>Cerca estás de encontrar tu regalo, pero aún no te será desvelado. <strong>Eso sí, debes guardar estas fechas.</strong></p></div>
   <div class="verFechas" hidden>${btn('verCalendario','Ver las fechas','mini')}</div>
 </section>`;
 const ui=$('.vision'),luz=$('.resplandor'),panel=$('.sellos');
 const forms=[...panel.querySelectorAll('form')];
 const sellos=g.sellos??[false,false];
 if(g.juicioVisto&&!sellos[1]){sellos[1]=true;g.sellos=sellos;save()}
 const mensaje=$('.mensajeSellos'),verFechas=$('.verFechas');
 let ahora=0,anterior=0,union=sellos.every(Boolean)&&g.calendarioVisto?-10:Infinity;
 let saliendo=false;
 const repetirCierre=sellos.every(Boolean)&&!g.calendarioVisto;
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
   f.classList.add('abierto');f.querySelector('.cerrojo').remove();
   f.querySelector('span').innerHTML='<svg viewBox="0 0 64 32" width="64" height="32" fill="none" stroke="currentColor"><path d="M0 16h18l14-14 14 14h18M18 16l14 14 14-14M26 16l4 4 8-9" /></svg>';
   f.querySelector('span').setAttribute('aria-label',nombres[i]+', resuelto')
 }
 function aceptar(i){
   if(sellos[i])return;
   forms[i].querySelector('input')?.blur();
   fechas[i]=ahora;sellos[i]=true;g.sellos=sellos;save();
   marcar(i);sonar(i?[50,69,76]:[45,64,69],2.42,.145);
   if(sellos.every(Boolean)){
     union=ahora;
     panel.classList.add('resuelto');
     solucionTemporal=null
   }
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
   function cerrar(){
     if(!root.isConnected)return;
     clearTimeout(timer);
     desmontar?.();
     root.remove();
     cerrarLector=null;
     panel.inert=false;
     if(g.juicioVisto)aceptar(1);
   }
   cerrarLector=cerrar;
   root.querySelector('.cancelar').onclick=cerrar;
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
     if(campo.value.trim()!==claveCristo){
       campo.setAttribute('aria-invalid','true');campo.select();
       f.classList.remove('errado');void f.offsetWidth;f.classList.add('errado');
       tone(42,.56,.14);return
     }
     aceptar(i)
   }
 });
 if(!sellos.every(Boolean))solucionTemporal=()=>{cerrarLector?.();forms.forEach((_,i)=>aceptar(i))};
 function frame(c,W,H,elapsed,clock){
   ahora=elapsed;
   const t=motion?elapsed:elapsed+5.25;
   const paso=s=>anterior<s&&ahora>=s;
   const fade=Math.max(0,1-Math.abs(t-1.72)/.6);
   const tiempoUnion=ahora-union;
   const destello=motion&&tiempoUnion>=0?Math.max(0,1-Math.abs(tiempoUnion-2.28)/.48)*.74:0;
   luz.style.opacity=String(Math.min(1,fade*1.35+destello));
   if(motion){
     if(paso(.63))sonar([33,40,52],2,.115);
     if(paso(1.69))sonar([26,38,45,57],3.7,.18);
     if(paso(2.93))sonar([45,52,64],2.2,.11);
     if(paso(4.21))sonar([50,57,69],2.5,.1)
   }
   if(paso(union+.78))sonar([38,45,57,62],2.8,.14);
   if(paso(union+2.18))chord(true);
   if(union>=0&&tiempoUnion>=(motion?3.43:.42))mensaje.hidden=false;
   if(!saliendo&&union>=0&&tiempoUnion>=(motion?8.7:5.7)){
     saliendo=true;
     queueMicrotask(()=>{if(ui.isConnected)go('calendario')})
   }
   anterior=ahora;
   if(t<1.72)return null;
   if(t>=5.16&&panel.hidden){
     panel.hidden=false;ajustar();
     if(sellos.every(Boolean)){
       panel.classList.add('resuelto');
       if(repetirCierre&&union===Infinity)union=ahora;
       if(union<0)verFechas.hidden=false
     }
   }
   return pintar(c,W,H,t-1.72,clock,fechas.map(x=>ahora-x),ahora-union)
 }
 registerExit();
 viewport?.addEventListener('resize',ajustar);
 viewport?.addEventListener('scroll',ajustar);
 const stop=Casa.start('vision',{frame});
 Surco.play('miau',.8);
 cleanup=destino=>{
   cerrarLector?.();
   viewport?.removeEventListener('resize',ajustar);
   viewport?.removeEventListener('scroll',ajustar);
   stop();if(destino!=='calendario')unregisterExit()
 }
}
