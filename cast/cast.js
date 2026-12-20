'use strict';

// Esta página nunca inicia el juego ni abre su partida.
const $ = id => document.getElementById(id);
const clips = [
  { title: 'Los Reyes', src: 'reyes.mp4?v=c7cf2383728b', duration: 78.5 },
  { title: 'Amanecer', src: 'amanecer.mp4', duration: 10 }
];
const loopClip = {title:'Platón', src:'espera.mp4', duration:24};
clips.push(loopClip);
let nextClip = 1;
const face = $('cat').querySelector('video');
$('nose').onclick = () => {
  if (!idleAt || closing) return;
  log('Nariz · '+time(elapsed(idleAt)));
  greet();
  send(nextClip);
};
for (let i=1; i<=114; i++) {
  const star = document.createElement('i');
  star.style.cssText = 'left:'+(i*.618034%1)*100+'%;top:'+(i*i*.33107%1)*99+'%;animation-delay:-'+i%43/10+'s';
  $('stars').append(star);
}

let context, session, current, wake, audio, meow;
let busy = false, closing = false, sdkError = false, idleAt = 0, sessionAt = 0;
const elapsed = start => Math.max(0, Math.floor((Date.now()-start)/1000));
function time(s) {
  return [Math.floor(s/60), Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
}
const errorCode = e => String(e?.name || e?.code || e || 'desconocido').slice(0,64);
$('diagnostics').querySelector('summary').append(' · R6');
const key = 'platon-cast-log-v1';
let events = [];
try { events = JSON.parse(sessionStorage.getItem(key) || '[]'); } catch {}
function log(line) {
  const now = new Date().toTimeString().slice(0,8);
  events = [now+'  '+line, ...events].slice(0,85);
  $('log').textContent = events.join('\n');
  try { sessionStorage.setItem(key, JSON.stringify(events)); } catch {}
}
$('copy').onclick = async () => {
  const status = session ? 'Conectado '+time(elapsed(sessionAt)) : 'Sin sesión';
  const idle = idleAt ? ' · Espera '+time(elapsed(idleAt)) : '';
  try {
    await navigator.clipboard.writeText(status+idle+'\n'+$('log').textContent);
    $('copy').textContent = 'Copiado';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren($('log'));
    $('copy').textContent = 'Mantén pulsado para copiar';
  }
  setTimeout(() => $('copy').textContent = 'Copiar diagnóstico', 3000);
};

function show(art, label, title, message) {
  if (art!=='cat') face.pause();
  $('scene').dataset.art = art;
  $('eyebrow').textContent = label;
  $('title').textContent = title;
  $('message').textContent = message;
}
function controls() {
  $('state').textContent = closing ? 'Cerrando' : session ? 'Conectado' : busy ? 'Conectando' :
    sdkError ? 'Cast no disponible' : !context ? 'Preparando' :
    context.getCastState()==='NOT_CONNECTED' ? 'Cast disponible' : 'Sin conectar';
  $('state').classList.toggle('on', !!session);
  $('remote').hidden = !session;
  $('connect').hidden = !!session;
  $('connect').disabled = $('seal').disabled = busy || (!context && !sdkError);
  $('connect').querySelector('span').textContent = sdkError ? 'Volver a cargar' :
    busy ? 'Elige el Chromecast…' : context ? 'Conectar y reproducir' : 'Preparando Cast…';
  $('night').disabled = $('day').disabled = closing || current?.state==='LOAD';
  $('end').disabled = closing;
  const paused = current?.state==='PAUSED';
  $('pause').hidden = !paused && current?.state!=='PLAYING';
  $('pause').textContent = paused ? 'Reanudar' : 'Pausar';
  $('pause').disabled = closing;
  const looping = current?.clip===loopClip;
  $('progress').hidden = !current || looping;
  if (looping) $('pause').hidden = true;
  $('nose').disabled = !idleAt || closing;
  updateClock();
}
function suggest(index) {
  $('night').classList.toggle('next',index===0);
  $('day').classList.toggle('next',index===1);
}
function updateClock() {
  if (idleAt) {
    $('wait').hidden = false;
    $('wait').textContent = 'En espera · '+time(elapsed(idleAt));
  }
  if (!current) return;
  const duration = current.media?.media?.duration || current.clip.duration;
  const pos = Math.min(duration, Math.max(0, current.media?.getEstimatedTime() || 0));
  $('progress').querySelector('progress').value = pos/duration;
  $('clock').textContent = time(pos)+' / '+time(duration);
}
setInterval(updateClock, 500);

// Desbloquear el audio con el mismo toque que abre Cast, sin retrasar el selector.
// Primera muestra de ../audio/maullidos.mp3, Tobias Puderer, CC BY-SA 3.0.
// Origen y modificaciones en ../disco.js.
function prepareAudio() {
  try {
    if (!audio) audio = new AudioContext();
    audio.resume().catch(()=>log('Audio del móvil bloqueado'));
    if (!meow) meow = fetch('../audio/maullidos.mp3').then(r=>r.arrayBuffer())
      .then(data=>audio.decodeAudioData(data)).catch(()=>{ log('Maullido no disponible'); return null; });
  } catch { log('Sin audio en el móvil'); }
}
async function greet() {
  const buffer = await meow;
  if (!buffer || !session) return;
  if (audio.state!=='running') return log('Audio del móvil suspendido');
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start(0,0,1.45);
}
async function keepAwake() {
  if (document.hidden || !session || wake) return;
  if (!navigator.wakeLock) return log('Sin bloqueo de pantalla');
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!session || wake) { await lock.release(); return; }
    wake = lock;
    lock.addEventListener('release',()=>{ if (wake===lock) wake=null; });
    log('Pantalla activa');
  } catch { log('Mantén la pantalla encendida manualmente'); }
}
document.addEventListener('visibilitychange',()=>{
  log(document.hidden ? 'Segundo plano' : 'Primer plano');
  if (!document.hidden) { keepAwake(); updateClock(); }
});

function clearTrack() {
  if (!current) return;
  clearTimeout(current.timer);
  clearInterval(current.watch);
  current.media?.removeUpdateListener(current.listener);
  current = null;
}
function failTrack(reason) {
  idleAt = 0;
  $('wait').hidden = true;
  log('Reproducción sin confirmar · '+reason);
  clearTrack();
  show('sky','Reproductor','Sin confirmación','Cast no confirmó el final. Prueba otro vídeo o desconecta y vuelve a elegir la tele.');
  controls();
}
function onMedia(track, alive) {
  if (track!==current || closing) return;
  const {playerState, idleReason} = track.media;
  if (track.state!==playerState || !alive || idleReason) {
    log(track.clip.title+' · '+playerState+(idleReason?' / '+idleReason:''));
  }
  // Ni perder la sesión ni llegar al final de la barra equivale a FINISHED.
  if (playerState==='IDLE' && idleReason==='FINISHED') {
    if (track.clip!==loopClip) {
      nextClip = track.clip===clips[0] ? 1 : 0;
      suggest(nextClip);
    } else {
      log('Fin del bucle · reinicio desde el móvil');
    }
    send(2);
    return;
  }
  if (playerState==='IDLE' && !idleReason && !track.started) {
    // Al arrancar, Chrome puede retirar el primer objeto Media y crear otro.
    // Mantener la petición original. Nunca reenviar el vídeo automáticamente.
    track.media.removeUpdateListener(track.listener);
    track.media = null;
    track.state = 'LOAD';
    controls();
    return;
  }
  if (!alive || (playerState==='IDLE' && idleReason)) return failTrack(idleReason || 'sin motivo de fin');
  if (track.state===playerState) return;
  track.state = playerState;
  if (playerState==='PLAYING' || playerState==='PAUSED') {
    track.started = true;
    clearTimeout(track.timer);
    clearInterval(track.watch);
  }
  if (track.clip===loopClip) {
    if (playerState==='PLAYING' && !idleAt) {
      idleAt = Date.now();
      show('cat','Espera en bucle', 'Platón te mira', nextClip ?
        'Toca su nariz para enviar Amanecer a la tele.' :
        'Espera 15 minutos. Después toca su nariz para volver a ver a los Reyes.');
      face.currentTime = 0;
      face.play().catch(()=>log('No se pudo reproducir la espera local'));
    }
    controls();
    return;
  }
  show('sky',track.clip.title+' · '+track.clip.duration+' s',
    playerState==='PAUSED' ? 'En pausa' : playerState==='PLAYING' ? 'Mira la tele' : 'Cargando vídeo…',
    'Al acabar el vídeo, Platón aparecerá aquí y en la tele.');
  controls();
}
function attachMedia(media) {
  const track = current;
  if (!track || !media || track.media===media || closing) return;
  // El receptor puede comunicar el cierre del vídeo previo al cargar el siguiente.
  if (media.media?.contentId!==track.url || track.media) return;
  if (media.playerState==='IDLE') {
    if (!media.idleReason && !track.waiting) {
      track.waiting = true;
      log('IDLE inicial · esperando reproducción');
    }
    return;
  }
  track.media = media;
  track.listener = alive => onMedia(track,alive);
  media.addUpdateListener(track.listener);
  onMedia(track,true);
}
function onMediaSession(event) { attachMedia(event.mediaSession); }
async function send(index) {
  if (!session || closing) return;
  const repeat = index===2 && idleAt;
  if (!repeat && idleAt) log('Nuevo envío tras '+time(elapsed(idleAt))+' de espera');
  if (!repeat) {
    idleAt = 0;
    $('wait').hidden = true;
  }
  clearTrack();
  const clip = clips[index], url = new URL(clip.src,location.href).href;
  const track = current = {clip,url,state:'LOAD'};
  log('Enviar '+clip.title);
  suggest(1-index);
  if (!repeat) show('sky',clip.title+' · '+clip.duration+' s','Enviando a la tele…','El Chromecast está cargando el vídeo.');
  controls();
  // El SDK no siempre vuelve a emitir MEDIA_SESSION al cambiar de objeto.
  // Consultar únicamente el estado local mientras se completa la carga.
  track.watch = setInterval(()=>{
    if (track===current && session && !track.media) attachMedia(session.getMediaSession());
  },250);
  track.timer = setTimeout(()=>{ if (track===current) failTrack('tiempo de carga agotado'); },25000);
  try {
    const api = chrome.cast.media;
    const info = new api.MediaInfo(url, 'video/mp4');
    info.streamType = api.StreamType.BUFFERED;
    info.metadata = new api.GenericMediaMetadata();
    info.metadata.title = 'Platón · '+clip.title;
    const request = new api.LoadRequest(info);
    request.autoplay = true;
    if (clip===loopClip) {
      const item = new api.QueueItem(info);
      item.autoplay = true;
      const queue = new api.QueueLoadRequest([item]);
      queue.repeatMode = api.RepeatMode.ALL;
      try {
        await new Promise((ok,fail)=>session.getSessionObj().queueLoad(queue,ok,fail));
      } catch (e) {
        if (track!==current || track.started) return;
        log('Cola rechazada · '+errorCode(e)+' · probar carga normal');
        await session.loadMedia(request);
      }
    } else await session.loadMedia(request);
    if (track===current) attachMedia(session.getMediaSession());
  } catch(e) {
    if (track!==current) return;
    if (e?.code===11 || e?.name==='InvalidStateError' || String(e)==='11') {
      log('Envío rechazado · '+errorCode(e)+' · 11');
      disconnected();
      show('letter','Reconectar','Sesión no disponible','Recarga la página y vuelve a elegir el Chromecast.');
      sdkError = true;
      controls();
    } else failTrack(errorCode(e));
  }
}

function connected(s) {
  if (!s || session===s) return;
  session = s;
  sessionAt = Date.now();
  busy = closing = false;
  session.addEventListener(cast.framework.SessionEventType.MEDIA_SESSION, onMediaSession);
  keepAwake();
  controls();
}
function disconnected() {
  if (!session) return;
  const manually = closing;
  log('Sesión de '+time(elapsed(sessionAt))+(manually?' · cierre manual':' · desconexión'));
  if (idleAt) {
    $('wait').textContent = 'Espera hasta el cierre · '+time(elapsed(idleAt));
    log($('wait').textContent);
  }
  session.removeEventListener(cast.framework.SessionEventType.MEDIA_SESSION,onMediaSession);
  session = null;
  busy = closing = false;
  idleAt = 0;
  clearTrack();
  wake?.release().catch(()=>{});
  wake = null;
  show('letter','Prueba de Chromecast',manually?'Sesión cerrada':'Se perdió la conexión',
    manually?'Puedes repetir la prueba o copiar el diagnóstico.':'Consulta el diagnóstico antes de volver a conectar. El siguiente intento empezará por Los Reyes.');
  controls();
}
function sessionChanged(e) {
  log(e.sessionState+(e.errorCode?' · '+e.errorCode:''));
  if (e.sessionState==='SESSION_ENDED') disconnected();
  if (e.sessionState==='SESSION_STARTED' || e.sessionState==='SESSION_RESUMED') {
    connected(e.session);
    if (!current && !idleAt) {
      show('sky','Prueba de Chromecast','Tele conectada','Pulsa «Los Reyes» para empezar.');
      suggest(0);
    }
  }
}

async function start() {
  if (sdkError) return location.reload();
  if (busy || !context || session) return;
  busy = true;
  log('Abrir selector');
  controls();
  prepareAudio();
  try {
    // Solo un toque del usuario inicia una sesión y autoriza el primer envío.
    await context.requestSession();
    connected(context.getCurrentSession());
    if (!session) throw Error('Sin sesión');
    send(0);
  } catch(e) {
    busy = false;
    const reason = errorCode(e);
    log('Selector · '+reason);
    if (!session) {
      const canceled = reason.toLowerCase()==='cancel';
      show('letter','Prueba de Chromecast',canceled?'Selección cancelada':'No se pudo conectar',
        canceled?'Toca el sello para volver a elegir la tele.':'Abre el enlace directamente en Chrome. Revisa la wifi y los permisos de red local.');
    }
    controls();
  }
}
$('seal').onclick = $('connect').onclick = start;
$('night').onclick = ()=>send(0);
$('day').onclick = ()=>send(1);
$('pause').onclick = ()=>{
  const media = current?.media;
  if (!media) return;
  const action = media.playerState==='PLAYING' ? 'pause' : 'play';
  log(action==='pause'?'Pausar':'Reanudar');
  media[action](null,()=>{},e=>log(action+' · '+errorCode(e)));
};
$('end').onclick = ()=>{
  const active = session;
  if (!active || closing) return;
  closing = true;
  log('Desconectar');
  controls();
  context.endCurrentSession(true);
  setTimeout(()=>{
    if (session!==active || !closing) return;
    if (!context.getCurrentSession()) return disconnected();
    closing = false;
    log('Cierre sin confirmar');
    $('message').textContent = 'No se confirmó el cierre. Vuelve a pulsar Desconectar.';
    controls();
  },6000);
};

function unavailable(reason) {
  if (context || sdkError) return;
  sdkError = true;
  log('SDK no disponible · '+reason);
  show('letter','Prueba de Chromecast','Cast no disponible','Abre el enlace en Chrome para Android, fuera de otras apps. Comprueba Internet y vuelve a cargar.');
  controls();
}
function init() {
  const browser = navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0] || 'Otro navegador';
  log('Inicio R6 · '+browser+(navigator.userAgent.includes('Android')?' Android':'')+
    (navigator.presentation?' · Presentation API':' · sin Presentation API')+(isSecureContext?' · seguro':' · inseguro'));
  if (!isSecureContext) return unavailable('se requiere HTTPS');
  const timeout = setTimeout(()=>unavailable('tiempo agotado'),15000);
  window.__onGCastApiAvailable = (ok,reason)=>{
    clearTimeout(timeout);
    if (context) return;
    if (!ok) return unavailable(reason);
    try {
      const fw = cast.framework;
      context = fw.CastContext.getInstance();
      context.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED,sessionChanged);
      context.addEventListener(fw.CastContextEventType.CAST_STATE_CHANGED,e=>{log(e.castState);controls();});
      context.setOptions({
        receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
        autoJoinPolicy: chrome.cast.AutoJoinPolicy.PAGE_SCOPED,
        resumeSavedSession: false
      });
      sdkError = false;
      log('SDK listo · '+context.getCastState());
      $('title').innerHTML = 'Una carta <em>de Oriente</em>';
      $('message').textContent = 'Con el móvil y el Chromecast en la misma wifi, toca el sello y elige tu tele.';
      controls();
    } catch(e) { context = null; unavailable(errorCode(e)); }
  };
  const loader = document.createElement('script');
  loader.src = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
  loader.onerror = ()=>unavailable('error de red');
  document.head.append(loader);
}
init();
