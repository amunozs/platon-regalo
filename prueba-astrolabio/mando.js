'use strict';
(()=>{
 const $=q=>document.querySelector(q);
 const objetivo=[2626,675];
 let corta=true,modo='',pos,signos,pulsada=null,timer,turno=0,rev=0,seq=0,intento=0;
 let ventana,marco,estado='inicio',orden='',ultima=0,esperando=0,recibida=-1,perfil,actual=-1,vigilia,control;
 let aviso=$('#aviso'),pie=$('#estado');
 const miau=new Audio('../audio/platon-3.mp3');
 miau.preload='auto';
 function vista(id){
   if(estado===id)return;
   parar();estado=id;document.body.dataset.vista=id;
   document.querySelectorAll('main section').forEach(el=>el.hidden=el.id!==id);
   $('footer').hidden=id==='inicio';
   if(id==='cara'&&!perfil){
     try{perfil=portrait($('#retrato canvas'),false);perfil.gesto('saludo')}
     catch{$('#retrato canvas').outerHTML='<img src="../cast/platon.svg" alt="Platón">'}
   }
   if(id==='inicio'){document.body.className='';$('#pantalla').hidden=true}
   if(id==='vuelo')window.scrollTo(0,0)
 }
 async function mantener(){
   if(!modo||!navigator.wakeLock||document.hidden||vigilia&&!vigilia.released)return;
   try{vigilia=await navigator.wakeLock.request('screen')}catch{}
 }
 function ajustar(prueba){
   corta=prueba;$('#cerca').setAttribute('aria-pressed',String(corta));
   $('#completo').setAttribute('aria-pressed',String(!corta))
 }
 $('#cerca').onclick=()=>ajustar(true);
 $('#completo').onclick=()=>ajustar(false);
 const secuencia=[0,1,5,3,4];
 let fijar=0,bloqueado=false;
 function guiar(k){
   clearTimeout(fijar);fijar=0;bloqueado=false;
   const guiado=modo==='cast';
   document.body.classList.toggle('guiado',guiado);
   actual=guiado?k:-1;
   document.querySelectorAll('.rueda').forEach((rueda,i)=>{
     const pausa=guiado&&i!==k;
     rueda.classList.toggle('inactiva',pausa);
     rueda.querySelectorAll('button').forEach(b=>b.disabled=pausa)
   });
   $('#ayuda').textContent=guiado?'Ajusta la rueda dorada. La siguiente se activará sola.':'Mantén pulsado para avanzar más rápido.'
 }
 function coincidencia(){
   return [Math.floor(pos[0]/60)===43,pos[0]%60===46,false,Math.floor(pos[1]/60)===11,pos[1]%60===15,pos[1]>0][actual]
 }
 function inicio(tipo){
   parar();
   modo=tipo;turno=Math.max(Date.now(),turno+1);rev=0;recibida=-1;intento=0;actual=-1;
   pos=corta?[2626,674]:[1260,-1920];signos=pos.map(x=>x<0);
   esperando=performance.now();ultima=0;aviso.textContent='';pie.textContent='Conectando…';
   guiar(corta?4:0);vista('mando');mantener();enviar('mapa')
 }
 function salida(mensaje='',cerrar=true){
   clearTimeout(fijar);fijar=0;const anterior=modo;
   if(anterior==='cast'&&cerrar)control?.cerrar();
   modo='';parar();orden='';vigilia?.release().catch(()=>{});vigilia=null;
   if(marco){marco.remove();marco=null}
   if(anterior==='ventana'&&ventana&&!ventana.closed)ventana.close();
   ventana=null;vista('inicio');aviso.textContent=mensaje;
   $('#conectar').disabled=false
 }
 function recibir(res){
   if(!modo||!res||res.ensayo!=='astrolabio'||res.v!==turno||res.seq<recibida||res.r!==rev)return;
   recibida=res.seq;ultima=performance.now();intento=res.envio;pie.textContent='';
   if(res.pausa){pie.textContent='En pausa';return}
   if(res.fase==='nariz'&&res.lista){
     vista('cara');
     $('#reintento').textContent=res.problema?'No se ha podido reproducir. Toca la nariz para reintentarlo.':'';
   }else if(res.fase==='video'||res.fase==='cargando')vista('vuelo');
   else if(res.fase==='postal')vista('final');
   else if(res.fase==='atlas'&&modo==='cast'){
     pie.textContent='Tele conectada';
     if(res.estable&&bloqueado&&!fijar&&actual!==4){
       fijar=setTimeout(()=>{
         if(modo!=='cast'||!bloqueado)return;
         guiar(secuencia[secuencia.indexOf(actual)+1]);enviar('mapa')
       },440)
     }
   }
 }
 function enviar(nueva){
   if(!modo)return;
   if(nueva){orden=nueva;rev++}
   const mensaje={ensayo:'astrolabio',v:turno,r:rev,seq:++seq,orden,a:pos[0],b:pos[1],s:signos[0],o:signos[1],i:actual,intento};
   if(modo==='cast'){control.enviar(mensaje);return}
   if(!ventana||ventana.closed){salida('Se ha cerrado la pantalla del ensayo.');return}
   try{if(ventana.recibirAtlas)recibir(ventana.recibirAtlas(mensaje))}catch{salida('Abre la pantalla de nuevo.')}
 }
 $('#probar').onclick=()=>{
   marco=document.createElement('iframe');marco.title='Tele de prueba';marco.allow='autoplay; fullscreen';
   $('#pantalla').hidden=false;document.body.className='local';
   marco.src='pantalla.html?v=1';$('#pantalla').append(marco);ventana=marco.contentWindow;
   marco.onload=()=>enviar();inicio('local')
 };
 $('#otra').onclick=()=>{
   ventana=window.open('pantalla.html?v=1','_blank','popup,width=1280,height=720');
   if(!ventana){aviso.textContent='Permite las ventanas emergentes o pulsa «Probar aquí».';return}
   inicio('ventana')
 };
 $('#salir').onclick=()=>salida();
 $('#reiniciar').onclick=()=>inicio(modo);
 function reproducir(){
   if(estado==='cara'){perfil?.tap();miau.currentTime=0;miau.play().catch(()=>{})}
   vista('vuelo');enviar('ver')
 }
 $('#nariz').onclick=$('#repetir').onclick=reproducir;
 function correcto(){return pos[0]===objetivo[0]&&pos[1]===objetivo[1]}
 function cambiar(k,d){
   if(estado!=='mando'||correcto()||bloqueado||modo==='cast'&&k!==actual)return;
   const j=Math.floor(k/3),limite=(j?180:90)*60,valor=Math.abs(pos[j]);
   let grados=Math.floor(valor/60),minutos=valor%60;
   if(k%3===0)grados=Math.max(0,Math.min(limite/60,grados+d));
   if(k%3===1&&valor<limite)minutos=(minutos+60+d)%60;
   if(k%3===2)signos[j]=!signos[j];
   pos[j]=Math.min(limite,grados*60+minutos)*(signos[j]?-1:1);
   actual=k;
   if(modo==='cast'&&coincidencia()){bloqueado=true;parar()}
   enviar('mapa')
 }
 function parar(){
   clearTimeout(timer);
   if(pulsada)pulsada.classList.remove('activo');
   pulsada=null
 }
 for(const [j,nombre]of ['Latitud','Longitud'].entries()){
   const grupo=document.createElement('fieldset');
   grupo.innerHTML='<legend>'+nombre+'</legend><div class="fila"></div>';
   $('#ruedas').append(grupo);
   for(const [i,t]of ['Grados','Minutos',j?'E / O':'N / S'].entries()){
     const k=3*j+i,rueda=document.createElement('div');rueda.className='rueda';
     grupo.lastChild.append(rueda);
     for(const d of [1,-1]){
       const boton=document.createElement('button');
       boton.dataset.tecla=k;boton.dataset.paso=d;
       boton.setAttribute('aria-label',(i===2?'Cambiar hemisferio':(d===1?'Subir ':'Bajar ')+t.toLowerCase())+' de '+nombre.toLowerCase());
       boton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15L12 8L19 15"/></svg>';
       if(d<0)rueda.append(t);
       rueda.append(boton);
       boton.onpointerdown=e=>{
         if(e.button!==0||pulsada||correcto()||bloqueado)return;
         e.preventDefault();boton.setPointerCapture(e.pointerId);pulsada=boton;
         boton.classList.add('activo');cambiar(k,d);
         if(i!==2&&!correcto()&&!bloqueado){
           const repetir=()=>{
             if(pulsada!==boton||correcto())return;
             cambiar(k,d);timer=setTimeout(repetir,111)
           };
           timer=setTimeout(repetir,380)
         }
       };
       boton.onpointerup=boton.onpointercancel=boton.onlostpointercapture=parar;
       boton.onclick=e=>{if(!e.detail&&!pulsada)cambiar(k,d)};
       boton.oncontextmenu=e=>e.preventDefault()
     }
   }
 }
 window.addEventListener('blur',parar);
 window.addEventListener('pagehide',parar);
 document.addEventListener('visibilitychange',()=>{
   parar();if(!document.hidden){mantener();enviar()}
 });
 setInterval(()=>{
   if(!modo)return;
   const lapso=performance.now()-(ultima||esperando);
   if(lapso>22000&&estado!=='vuelo'&&estado!=='final'){
     salida('La pantalla no ha respondido. Cierra la emisión anterior y vuelve a conectar.');return
   }
   if(lapso>4000)pie.textContent='Esperando a la tele…';
   enviar()
 },480);
 if(window.crearConexionEnsayo){
   control=window.crearConexionEnsayo({
     comenzar:()=>inicio('cast'),respuesta:recibir,
     fallo:mensaje=>salida(mensaje,false),terminar:()=>{if(modo==='cast')salida('Emisión terminada.',false)}
   })
 }
})();
