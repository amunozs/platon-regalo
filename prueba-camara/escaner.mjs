// Cada visita al cuadro tiene su propia cámara y su propio lector.
export function montarEscaner(root, {sonido=()=>true, juego=false, reconocido, terminado}={}) {
  const video = root.querySelector('.visor > video');
  const startButton = root.querySelector('#activar');
  const stopButton = root.querySelector('#cerrar');
  const notice = root.querySelector('#aviso');
  const reveal = root.querySelector('.revelacion');
  const clip = root.querySelector('#destello');
  const finalFrame = root.querySelector('#fotograma');
  const code = root.querySelector('#codigo');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d',{willReadFrequently:true});
  const events = new AbortController();
  const options = {signal:events.signal};
  let stream, worker, timer, consecutive, darkFrames, playbackTimeout;
  let attempt=0;

  function status(message) {
    if (notice.textContent!==message) notice.textContent=message;
  }

  function stop() {
    attempt++;
    clearTimeout(timer);
    worker?.terminate();
    worker=null;
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;
    video.srcObject=null;
    video.classList.remove('activo');
    startButton.hidden=false;
    startButton.disabled=false;
    stopButton.hidden=true;
  }

  function frame() {
    if (!stream || !worker) return;
    if (video.readyState<2 || !video.clientWidth || !video.clientHeight) {
      timer=setTimeout(frame,180);
      return;
    }
    // Tomar la zona que se ve en pantalla con object-fit: cover.
    const sourceWidth=video.videoWidth, sourceHeight=video.videoHeight;
    const ratio=video.clientWidth/video.clientHeight;
    const cropWidth=Math.min(sourceWidth,sourceHeight*ratio);
    const cropHeight=Math.min(sourceHeight,sourceWidth/ratio);
    const scale=Math.min(1,480/Math.max(cropWidth,cropHeight));
    const width=Math.round(cropWidth*scale), height=Math.round(cropHeight*scale);
    if (!width || !height) {
      timer=setTimeout(frame,180);
      return;
    }
    canvas.width=width;
    canvas.height=height;
    context.drawImage(video,(sourceWidth-cropWidth)/2,(sourceHeight-cropHeight)/2,
      cropWidth,cropHeight,0,0,width,height);
    const {data}=context.getImageData(0,0,width,height);
    const gray=new Uint8Array(width*height);
    for (let i=0,j=0;i<gray.length;i++,j+=4) gray[i]=(77*data[j]+150*data[j+1]+29*data[j+2])>>8;
    worker.postMessage({gray,width,height},[gray.buffer]);
  }

  function brokenReader() {
    stop();
    status('No hemos podido cargar el lector. Vuelve a intentarlo.');
  }

  function showCode() {
    if (reveal.hidden || events.signal.aborted) return;
    clearTimeout(playbackTimeout);
    clip.pause();
    clip.hidden=true;
    finalFrame.hidden=false;
    if(code)code.hidden=false;
    terminado?.();
    startButton.textContent=juego?'Volver a mirar':'Probar otra vez';
    startButton.hidden=juego;
    status(juego?'':'Código de prueba');
  }

  async function playReveal() {
    reveal.hidden=false;
    root.classList.add('revelado');
    startButton.hidden=true;
    status('');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showCode();
      return;
    }
    clip.hidden=false;
    playbackTimeout=setTimeout(showCode,11000);
    try {
      clip.currentTime=0;
      clip.muted=!sonido();
      await clip.play();
    } catch {
      if (reveal.hidden || clip.hidden || events.signal.aborted) return;
      clip.muted=true;
      try {
        await clip.play();
      } catch {
        showCode();
      }
    }
  }

  clip.addEventListener('ended',showCode,options);
  clip.addEventListener('error',showCode,options);

  function result({data,target}) {
    if (target!==worker) return;
    if (data.error) {
      brokenReader();
      return;
    }
    if (data.ready) {
      status(juego?'':'Acerca la carta al marco.');
      frame();
      return;
    }
    consecutive=data.found ? consecutive+1 : 0;
    darkFrames=data.dark ? darkFrames+1 : 0;
    if (consecutive>=2) {
      stop();
      reconocido?.();
      playReveal();
      return;
    }
    if (data.found) status('Mantén la carta un instante.');
    else if (darkFrames>=3) status('Busca un poco más de luz.');
    else status(juego?'':'Acerca la carta al marco.');
    timer=setTimeout(frame,230);
  }

  async function start() {
    const current=++attempt;
    root.classList.remove('revelado');
    reveal.hidden=true;
    finalFrame.hidden=true;
    if(code)code.hidden=true;
    startButton.textContent='Activar cámara';
    startButton.hidden=false;
    if (!navigator.mediaDevices?.getUserMedia) {
      status('Abre este enlace HTTPS en el navegador del móvil para usar la cámara.');
      return;
    }
    startButton.disabled=true;
    status('Solicitando acceso a la cámara…');
    try {
      const incoming=await navigator.mediaDevices.getUserMedia({
        audio:false,
        video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}
      });
      // El permiso puede llegar después de que se haya vuelto al pasillo.
      if (current!==attempt) {
        incoming.getTracks().forEach(track=>track.stop());
        return;
      }
      stream=incoming;
      video.srcObject=stream;
      await video.play();
      if (current!==attempt) return;
    } catch (error) {
      if (current!==attempt) return;
      stop();
      status(error.name==='NotAllowedError'
        ? 'Permite el acceso a la cámara en el navegador y vuelve a probar.'
        : 'No se ha podido abrir la cámara. Vuelve a probar.');
      return;
    }
    video.classList.add('activo');
    startButton.hidden=true;
    stopButton.hidden=juego;
    consecutive=0;
    darkFrames=0;
    status(juego?'':'Preparando el lector…');
    try {
      worker=new Worker(new URL('./lector.mjs',import.meta.url),{type:'module'});
      worker.onmessage=result;
      worker.onerror=brokenReader;
    } catch {
      brokenReader();
    }
  }

  startButton.addEventListener('click',start,options);
  stopButton.addEventListener('click',() => {
    stop();
    status('Cámara cerrada.');
  },options);
  window.addEventListener('pagehide',() => {
    stop();
    if (!reveal.hidden) showCode();
  },options);
  if (juego) start();
  return () => {
    events.abort();
    stop();
    clearTimeout(playbackTimeout);
    clip.pause();
    clip.removeAttribute('src');
    clip.load();
  };
}
