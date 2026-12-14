const video = document.querySelector('video');
const visor = document.querySelector('.visor');
const startButton = document.querySelector('#activar');
const stopButton = document.querySelector('#cerrar');
const notice = document.querySelector('#aviso');
const reveal = document.querySelector('.revelacion');
const canvas = document.createElement('canvas');
const context = canvas.getContext('2d',{willReadFrequently:true});
let stream, worker, timer, consecutive, darkFrames;

function status(message) {
  if (notice.textContent!==message) notice.textContent=message;
}

function stop() {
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
  if (video.readyState<2) {
    timer=setTimeout(frame,180);
    return;
  }
  // Tomar la zona que se ve en pantalla con object-fit: cover.
  const sourceWidth=video.videoWidth, sourceHeight=video.videoHeight;
  const ratio=visor.clientWidth/visor.clientHeight;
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

function result({data}) {
  if (data.error) {
    brokenReader();
    return;
  }
  if (data.ready) {
    status('Acerca la carta al marco.');
    frame();
    return;
  }
  consecutive=data.found ? consecutive+1 : 0;
  darkFrames=data.dark ? darkFrames+1 : 0;
  if (consecutive>=2) {
    stop();
    reveal.hidden=false;
    startButton.textContent='Probar otra vez';
    status('La carta se ha reconocido. Ya puedes retirarla.');
    return;
  }
  if (data.found) status('Mantén la carta un instante.');
  else if (darkFrames>=3) status('Busca un poco más de luz.');
  else status('Acerca la carta al marco.');
  timer=setTimeout(frame,230);
}

startButton.addEventListener('click',async () => {
  reveal.hidden=true;
  if (!navigator.mediaDevices?.getUserMedia) {
    status('Abre este enlace HTTPS en el navegador del móvil para usar la cámara.');
    return;
  }
  startButton.disabled=true;
  status('Solicitando acceso a la cámara…');
  try {
    stream=await navigator.mediaDevices.getUserMedia({
      audio:false,
      video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}
    });
    video.srcObject=stream;
    await video.play();
  } catch (error) {
    stop();
    status(error.name==='NotAllowedError'
      ? 'Permite el acceso a la cámara desde los ajustes del navegador y vuelve a probar.'
      : 'No se ha podido abrir la cámara. Vuelve a probar.');
    return;
  }
  video.classList.add('activo');
  startButton.hidden=true;
  stopButton.hidden=false;
  consecutive=0;
  darkFrames=0;
  status('Preparando el lector…');
  try {
    worker=new Worker(new URL('./lector.mjs',import.meta.url),{type:'module'});
    worker.onmessage=result;
    worker.onerror=brokenReader;
  } catch {
    brokenReader();
  }
});
stopButton.addEventListener('click',() => {
  stop();
  status('Cámara cerrada.');
});
window.addEventListener('pagehide',stop);
