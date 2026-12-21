'use strict';
// La aventura terminada se guarda aparte. La casa y los intentos del modo
// libre solo viven en memoria, también cuando se pasa de una escena a otra.
const Libre=(()=>{
 let final=null,paseo,grupo='pruebas';
 const pruebas=[
   ['balcon','Las palomas','balcon'],['vinyl','El disco','vinyl'],
   ['mascara','Mask of Fear','mascara'],['vision','Los cuadros','vision'],
   ['volante','El volante','premio'],['carrera','GP de Vallecas','premio'],
   ['found','Libros voladores','found'],['misterio','El libro caído','found'],
   ['folio','Los cascabeles','found'],['globo','Bola del mundo','globo']
 ];
 const escenas=[
   ['reyes','Los Reyes Magos','cast/reyes.mp4?v=c7cf2383728b'],
   ['baltasar','Mensaje de Baltasar','cast/baltasar.mp4?v=b86b17eb3c98'],
   ['juicio','El Juicio','prueba-camara/destello.mp4'],
   ['compra','El regalo del carro'],['viaje','El vuelo de Platón'],['carta','La carta de Oriente']
 ];
 function destino(nombre){
   if(nombre==='libre'&&!final){
     final=g;
     paseo={...fresh(),avatar:{x:-1.245,y:.551,z:1.005,yaw:-.56,angle:Math.PI-.56,pitch:.23},
       mensajera:true,vinilo:true,coordenadas:true,ganoGP:true,sellos:[true,true],completed:true};
     grupo='pruebas'
   }
   if(!final)return nombre;
   if(nombre==='ending'||nombre==='cover'){
     g=final;final=paseo=null
   }else if(nombre==='explore'||nombre==='libre'){
     if(scene==='vinyl')paseo.vinilo=g.vinilo;
     if(nombre==='libre')Disco.pausa();
     g=paseo
   }
   return nombre
 }
 function elegir(id,dificultad){
   if(!final||!['explore','libre'].includes(scene))return;
   const prueba=pruebas.find(p=>p[0]===id),escena=escenas.find(p=>p[0]===id);
   if(!prueba&&!escena)return;
   if(escena?.[2]){video(escena);return}
   if(id==='misterio'&&!dificultad){
     modal('El libro caído','',btn('casoFacil','Fácil','mini')+btn('casoDificil','Difícil','mini'));
     return
   }
   if(scene==='explore')Casa.stash();
   // Las dependencias se preparan solo para la prueba elegida.
   g={...fresh(),avatar:{...paseo.avatar},vinilo:paseo.vinilo,mensajera:true};
   // Al repetir el GP o los cuadros se conserva la fórmula de la aventura.
   if(final.telemetriaAlternativa)g.telemetriaAlternativa=true;
   switch(id){
     case 'vision':g.ganoGP=true;break;
     case 'balcon':g.mensajera=false;break;
     case 'vinyl':Disco.reiniciar();g.vinilo=false;break;
     case 'mascara':g.vinilo=true;paseo.vinilo=true;Disco.seguir();break;
     case 'volante':case 'carrera':g.parrilla=id==='carrera';go('premio');return;
     case 'misterio':g.dificil=dificultad==='dificil';g.carroVisto=true;g.misterio=Biblioteca.nueva();break;
     case 'folio':g.chosen=true;break;
     case 'globo':g.coordenadas=true;break;
     case 'compra':g.sellos=[true,true];break;
     case 'carta':destinoCarta='libre';break
   }
   go(id)
 }
 function maullar(zona){
   const opciones=pruebas.filter(p=>p[2]===zona);
   if(zona==='vinyl'&&paseo.vinilo){go('vinyl');return}
   if(opciones.length===1){elegir(opciones[0][0]);return}
   modal(nombresMiau[zona],'',opciones.map(([id,texto])=>btn('libre-'+id,texto,'mini')).join(''))
 }
 function video([,titulo,url]){
   Disco.pausa();
   modal(titulo,'<div class="cineReal"><video controls playsinline></video></div>','');
   const v=dialog.querySelector('video');
   v.setAttribute('aria-label',titulo);v.muted=!sound;
   v.src=url;v.onended=()=>dialog.close();
   v.onerror=()=>{dialog.close();toast('No se pudo abrir el vídeo. Vuelve a intentarlo.')};
   dialog.addEventListener('close',()=>{
     v.onended=v.onerror=null;v.pause();v.removeAttribute('src');v.load()
   },{once:true});
   v.play().catch(()=>{}) // Quedan los controles del reproductor.
 }
 function galeria(){
   play.innerHTML=`<section class="galeriaLibre fill">
    <nav>${btn('home','Portada','mini','back')}</nav>
    <article>${crown}<h1>Modo libre</h1>
    <div class="pestanas" role="group" aria-label="Elegir sección">
     <button data-grupo="pruebas">Pruebas</button><button data-grupo="escenas">Vídeos y escenas</button>
    </div>
    <div class="listaLibre"></div>
    ${btn('pasear','Pasear con Platón','primary','paw')}
    </article></section>`;
   function mostrar(cual){
     grupo=cual;
     const juegos=grupo==='pruebas';
     for(const b of play.querySelectorAll('[data-grupo]'))b.setAttribute('aria-pressed',String(b.dataset.grupo===grupo));
     $('.listaLibre').innerHTML=(juegos?pruebas:escenas).map(([id,titulo],i)=>
       `<button data-a="libre-${id}">${juegos?'<span>'+String(i+1).padStart(2,'0')+'</span>':ico(id==='carta'?'page':'play')}${titulo}</button>`).join('')
   }
   for(const b of play.querySelectorAll('[data-grupo]'))b.onclick=()=>mostrar(b.dataset.grupo);
   mostrar(grupo)
 }
 return {get activo(){return !!final},destino,elegir,maullar,galeria}
})();
