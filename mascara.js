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
  function ojo(x,y,mirada,parpado,susto){
    ctx.save();ctx.translate(x,y);
    ctx.scale(1,parpado);
    ovalo(0,1,16,15+susto,'#71452c');
    ovalo(0,0,14.4,13.4+susto,'#fff2c4');
    ovalo(mirada,1,6.1,7.1,'#31212b');
    ovalo(mirada+1.6,-1.7,1.9,1.9,'#fff5cd');
    ctx.restore();
    // Cejas levantadas por el centro.
    const lado=x<180?-1:1;
    const alto=y-20-2*susto;
    linea(`M${x+lado*12} ${alto+5} q${-lado*8} -3 ${-lado*20} -11`,2.5,tinta);
  }
  return function pintar(t){
    const reloj=motion?t:2.55;
    const ciclo=reloj%5.3;
    const susto=motion?pulso(ciclo,.7,.33)+pulso(ciclo,2.1,.42)+pulso(ciclo,4.2,.25):.35;
    const mira=6*Math.tanh(6*sin(reloj*3.1-1));
    const titubeo=motion?(sin(58*t)+sin(43*t))*(.36+1.3*susto):0;
    const entrar=motion?1-Math.pow(1-suave(t/.58),3):1;
    const desvio=motion?(-28*suave((ciclo-.64)*6)+33*suave((ciclo-2)*5)-5*suave((ciclo-4.1)*7)):0;
    const x=desvio+titubeo+(1-entrar)*164;
    const y=4*sin(3*reloj)+8*susto+titubeo;
    ctx.clearRect(0,0,760,880);
    ctx.fillStyle=grad;ctx.fillRect(0,0,760,880);
    ctx.save();
    ctx.scale(2,2);
    ctx.lineCap='round';
    ctx.globalAlpha=entrar;
    ovalo(190+x,412,120,11,'#08101b87');
    ctx.translate(190+x,411);
    ctx.scale(.95,.95);
    // Cuatro piernas finas. Un pie queda en el aire cuando retrocede.
    for(const [i,pie] of [-98,-53,51,92].entries()){
      const salto=motion?Math.max(0,cos(reloj*10+i*PI))*(2+susto*11):0;
      const rodilla=pie+(i%2?7:-9)-susto*5;
      const punta=pie+8*sin(i*7)+salto*.52;
      linea(`M${pie*.8} -88 L${rodilla} -30 L${punta} ${-salto}`,3,'#e5af7e');
      linea(`M${punta} ${-salto} l${i===0?-12:13} ${2-salto/3}`,5,'#fccb8e');
    }
    ctx.translate(0,-60+y);
    ctx.rotate(.033*sin(2.6*reloj)+.12*susto+titubeo*.008);
    ctx.scale(1+.024*susto,1-.054*susto);
    ctx.translate(-160,-354);
    ctx.drawImage(cara,0,0,320,400);
    const lado=3*sin(reloj*2.7);
    ctx.translate(lado,0);
    const parpado=motion?1-.94*Math.max(pulso(ciclo,1.34,.09),pulso(ciclo,3.8,.11)):1;
    linea('M155 146 Q171 147 171 164 L174 315 M205 146 Q188 147 188 164 L188 315',1.45,'#553123');
    ojo(154,149,mira,parpado,3*susto);
    ojo(205,147,mira,parpado,3*susto);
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
  play.innerHTML=`<section class="scene fill miedo">
    ${exitNav()}
    <div class="encuentro">
      <div class="aparicion">
        <canvas width="760" height="880" role="img" aria-label="La Máscara del Miedo mira de un lado a otro y da un paso atrás"></canvas>
      </div>
      <div class="visor" hidden>
        <video playsinline muted></video>
        <img class="alas" src="prueba-camara/marco.webp" alt="">
        <div class="revelacion" hidden>
          <div class="escena">
            <video id="destello" src="prueba-camara/destello.mp4" preload="auto" playsinline aria-hidden="true"></video>
            <img id="fotograma" src="prueba-camara/destello.webp" alt="" hidden>
            <strong id="codigo" hidden>${clavesCuadros[1]}</strong>
          </div>
        </div>
      </div>
      <div class="confesion">
        <div class="frases">
          <p>Él siempre me observa.</p>
          <p>Él siempre me juzga.</p>
          <p>Solo los Arcanos saben mi destino.</p>
        </div>
        <div class="respuesta">
          <p id="aviso" role="status"></p>
          <button type="button" class="mini" id="activar" hidden>Activar cámara</button>
          <button type="button" class="mini" id="cerrar" hidden>Cerrar cámara</button>
        </div>
      </div>
    </div>
  </section>`;
  const root=$('.miedo');
  const lineas=root.querySelectorAll('.frases p');
  const aparicion=root.querySelector('.aparicion');
  const visor=root.querySelector('.visor');
  const tiempos=motion?[.42,1.7,3.04]:[0,0,0];

  let frame,anterior=performance.now(),t=0,frase=0,desmontar;
  cleanup=()=>{
    cancelAnimationFrame(frame);
    desmontar?.();
    unregisterExit();
  };
  function recordar(){
    g.juicioVisto=true;
    save();
    solucionTemporal=null;
  }
  function mostrarCodigo(){
    recordar();
    cancelAnimationFrame(frame);
    desmontar?.();desmontar=null;
    aparicion.hidden=true;
    visor.hidden=false;
    root.classList.add('revelado');
    root.querySelector('.revelacion').hidden=false;
    root.querySelector('#destello').hidden=true;
    root.querySelector('#fotograma').hidden=false;
    root.querySelector('#codigo').hidden=false;
    root.querySelector('#activar').hidden=true;
    root.querySelector('#aviso').textContent='';
  }
  if(g.juicioVisto){mostrarCodigo();return}
  solucionTemporal=mostrarCodigo;
  const pintar=retratoMiedoso(root.querySelector('canvas'));
  const lector=import('./prueba-camara/escaner.mjs?v=31').catch(()=>null);
  async function escanear(){
    const modulo=await lector;
    if(!root.isConnected||g.juicioVisto)return;
    if(!modulo){
      $('#aviso').textContent='No se ha podido cargar la cámara. Vuelve a maullar en el pasillo.';
      return;
    }
    aparicion.hidden=true;
    visor.hidden=false;
    desmontar=modulo.montarEscaner(root,{juego:true,sonido:()=>sound,reconocido:recordar});
  }
  function animar(ahora){
    const paso=(ahora-anterior)/1000;
    if(paso<.028){
      frame=requestAnimationFrame(animar);
      return;
    }
    anterior=ahora;
    if(!document.hidden&&!dialog.open){
      t+=Math.min(paso,.12);
      if(motion||!frase)pintar(t);
      while(frase<lineas.length&&t>=tiempos[frase]){
        lineas[frase].classList.add('dicha');
        tone([62,59,54][frase],1.2,.073);
        frase++;
      }
      if(t>=(motion?5.4:2.6)){
        escanear();
        return;
      }
    }
    frame=requestAnimationFrame(animar);
  }
  frame=requestAnimationFrame(animar);

}
