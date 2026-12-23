'use strict';

let ultimoSusurro=-Infinity;
function susurrar(){
  if(!sound || !audio || audio.state!=='running' || performance.now()-ultimoSusurro<4500) return;
  ultimoSusurro=performance.now();
  // Una ráfaga corta de aire que se apaga en un siseo.
  const ruido=audio.createBuffer(1,Math.floor(audio.sampleRate*.65),audio.sampleRate);
  const datos=ruido.getChannelData(0);
  for(let i=0;i<datos.length;i++) datos[i]=Math.random()*2-1;
  const aire=audio.createBufferSource(), silbido=audio.createBiquadFilter(), volumen=audio.createGain();
  const t=audio.currentTime;
  aire.buffer=ruido;
  silbido.type='bandpass';
  silbido.frequency.setValueAtTime(1750,t);
  silbido.frequency.exponentialRampToValueAtTime(5400,t+.09);
  silbido.frequency.exponentialRampToValueAtTime(3300,t+.56);
  silbido.Q.value=2;
  volumen.gain.setValueAtTime(0,t);
  volumen.gain.linearRampToValueAtTime(.32,t+.018);
  volumen.gain.linearRampToValueAtTime(.11,t+.055);
  volumen.gain.linearRampToValueAtTime(.32,t+.19);
  volumen.gain.exponentialRampToValueAtTime(.001,t+.62);
  aire.connect(silbido);silbido.connect(volumen);volumen.connect(master);
  aire.start(t);
}

// La silueta y la textura quedan en un lienzo. Los ojos y las patas
// se mueven por separado cuando el personaje se asusta.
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

function mascara(){
  registerExit();
  Surco.play('miau',.8);
  const musica=Disco.sonando||g.pistaHuidizo,libre=T.libre(g);
  const recuerdo=g.pistaHuidizo&&!libre;
  const pista=['Solo hay una cosa que le interesa. El Juicio.', 'Los Arcanos tienen lo que busca.'];
  const frases=recuerdo?pista
    : libre?[musica?'¡Ahora sí! ¡Sube el volumen!':'¡Por fin puedo bailar tranquilo!']
    : musica?['¡Perfecto! Con este escándalo no creo que nos escuche.', ...pista]
    : ['No podemos hablar aquí.', 'Él nos está escuchando.', 'Haz algo de ruido y vuelve.'];
  play.innerHTML=`<section class="scene fill miedo">${exitNav()}
    <div class="encuentro">
      <div class="aparicion">
        <canvas width="760" height="880" role="img" aria-label="${libre?'El Huidizo baila':'Mask of Fear mira de un lado a otro'}"></canvas>
      </div>
      <div class="confesion"><div class="frases">${frases.map((f,i)=>`<p${musica&&!recuerdo&&i===0?' class="preludio"':''}>${f}</p>`).join('')}</div>
        <div class="finPista" inert>${controlDisco()}${volverSalon()}</div>
      </div>
    </div>
  </section>`;
  const lineas=document.querySelectorAll('.miedo .frases p');
  const pintar=retratoMiedoso($('.miedo canvas'));
  const tiempos=recuerdo?[.42,1.95]:musica?[.42,3.8,6.55]:[.42,1.95,3.55];
  const notas=recuerdo?[59,54]:musica?[65,59,54]:[62,59,54];
  let frame,anterior=performance.now(),t=0,frase=0,pisada=-1;
  function animar(ahora){
    frame=requestAnimationFrame(animar);
    const paso=(ahora-anterior)/1000;
    if(paso<.028)return;
    anterior=ahora;
    if(document.hidden||dialog.open)return;
    t+=Math.min(paso,.12);
    const huida=musica||libre?0:Math.max(0,t-5.22);
    if(!motion&&huida>0)$('.miedo canvas').style.opacity=Math.max(0,1-huida*3);
    if(motion||!frase)pintar(t,huida,libre);
    if(motion&&huida>.21&&huida<1.53){
      const paso=Math.floor((huida-.21)*11);
      if(paso!==pisada){pisada=paso;tone(67+(paso%2?4:0),.052,.033,0,'triangle')}
    }
    if(huida>1.84){
      cancelAnimationFrame(frame);
      $('.miedo canvas').setAttribute('aria-label','Mask of Fear ha salido corriendo');
      const texto=$('.miedo .confesion'),b=texto.getBoundingClientRect();
      // Centrar en la cuadrícula para que también siga centrado al rotar el móvil.
      $('.miedo .aparicion').hidden=true;
      Object.assign(texto.style,{gridArea:'1 / 1 / -1 / -1',alignSelf:'center'});
      const fin=texto.getBoundingClientRect();
      if(motion)texto.animate?.([{transform:`translate(${b.x+b.width/2-fin.x-fin.width/2}px,${b.y+b.height/2-fin.y-fin.height/2}px)`},{transform:'none'}],{duration:500,easing:'ease-out'})
    }
    while(frase<lineas.length&&(!motion||t>=tiempos[frase])){
      lineas[frase].classList.add('dicha');
      tone(notas[frase],1.2,.073);
      frase++;
      if(frase===lineas.length){
        if(musica&&!libre&&!g.pistaHuidizo){g.pistaHuidizo=true;save()}
        const fin=$('.miedo .finPista');
        if(!Disco.sonando)fin.querySelector('.pararDisco')?.remove();
        fin.inert=false;
        $('.miedo .goSalon').hidden=true
      }
    }
  }
  frame=requestAnimationFrame(animar);
  cleanup=()=>{cancelAnimationFrame(frame);unregisterExit()};
}
