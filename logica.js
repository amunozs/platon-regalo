'use strict';
// Los puntos de apoyo ayudan a orientar los saltos sobre los muebles.
const Noche=(()=>{
 const spots={
  M:[-.522,.548,.71,'Mesa baja'],
  R:[-1.86,.836,-1.369,'Rascador'],
  D:[1.48,.905,-1.87,'Mesa redonda']
 };
 function pair(a,b){return (a===3&&b===9)||(a===9&&b===3)}
 // El capítulo y el lugar donde está Platón se guardan por separado.
 function atRecord(g){return g.stage==='found'&&g.unlocked?.vinyl===true}
 function visitSalon(g){
  if(!atRecord(g))return false;
  g.roam=true;
  if(!g.discWalk){
    g.discWalk=true;
    g.avatar??={x:.222,y:0,z:-.372,yaw:2.55,angle:-.5916,pitch:.52}
  }
  return true
 }
 // El libro y el disco se pueden visitar en cualquier orden.
 const abada=3;
 // Comparar la respuesta completa. Admitir una letra de más, de menos,
 // equivocada o dos letras contiguas intercambiadas en cada palabra.
 function coincidePalabra(a,b){
   if(a===b)return true;
   if(Math.abs(a.length-b.length)>1)return false;
   if(b==='dante'&&!a.startsWith('d'))return false;
   let i=0;
   while(i<a.length&&a[i]===b[i])i++;
   if(a.length>b.length)return a.slice(i+1)===b.slice(i);
   if(a.length<b.length)return a.slice(i)===b.slice(i+1);
   return a.slice(i+1)===b.slice(i+1)||
     a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
 }
 const autores=['dante','alighieri','dante alighieri','alighieri dante'];
 const titulos=['divina comedia','divina commedia'];
 const respuestas=[...autores,...titulos];
 // «Infierno» por sí solo no identifica el libro.
 for(const obra of [...titulos,'infierno','inferno']){
   for(const autor of autores)respuestas.push(obra+' '+autor,autor+' '+obra)
 }
 function matchesAuthor(input){
   if(typeof input!=='string')return false;
   const palabras=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
     .split(/[^\p{L}\p{N}]+/u).filter(p=>p&&!['la','el','il','de','di','por'].includes(p));
   if(!palabras.length||palabras.length>4)return false;
   return respuestas.some(texto=>{
     const esperado=texto.split(' ');
     return esperado.length===palabras.length&&esperado.every((p,i)=>coincidePalabra(palabras[i],p))
   })
 }
 // Eje X hacia el estudio, Z hacia las ventanas. Los dos umbrales
 // prolongan el pasillo hasta las habitaciones sin cambiar de escena.
 // La salida al balcón y la ventana del estudio comparten fachada.
 const fachada=2.88;
 const estudio={x:3.26,y:0,z:-2.48,yaw:3.588,angle:.446,pitch:.24};
 const coches={x:4.04,y:0,z:fachada-1.55,yaw:-1.94,angle:Math.PI-1.94,pitch:.16};
 const globo={x:3.90,y:0,z:-.85,yaw:-1.917,angle:1.225,pitch:.20};
 const disco={x:3.81,y:0,z:-1.48,yaw:-.21,angle:Math.PI-.21,pitch:.25};
 // La puerta de la calle queda enfrente de la cocina. El Klee cierra el pasillo.
 const recibidor={oeste:-3.52,puerta:-2.68,kleeX:-3.425,kleeZ:-3.88};
 const pasillo={x:-1.04,y:0,z:-3.89,yaw:-Math.PI/2,angle:Math.PI/2,pitch:.17};
 function zona(x,z){
   return z< -2.88?'El pasillo':x>2.2?'El estudio':'El salón'
 }
 const umbral=-2.67;
 // Coordenadas X del lado del armario, vistas desde el pasillo.
 const accesoEstudio={jamba:2.553,frente:2.83};
 const puertas=[{min:-1.68,max:-.51},{min:accesoEstudio.jamba+.207,max:3.41}];
 const enPuerta=(x,p)=>x>=p.min&&x<=p.max;
 // Solo cuenta el paso del salón al pasillo. El estudio y la vuelta a casa
 // siguen libres, incluso al reanudar una partida guardada al otro lado.
 function saleDelSalon(x,z,nz){
   return z>=umbral&&nz<umbral&&enPuerta(x,puertas[0])
 }
 function transitable(x,z){
   if(z>=umbral){
     return z<=fachada-.21&&((x>=-1.99&&x<=1.99)||(x>=2.49&&x<=5.41))
   }
   if(z> -3.48)return enPuerta(x,puertas[0])||enPuerta(x,puertas[1]);
   return z>=-4.32&&x>=recibidor.oeste+.22&&x<=3.65
 }
 function ruta(x,z,finX,finZ){
   const puntos=[],lado=(x,z)=>z<=-3.48?0:x>2.2?1:-1;
   const inicio=lado(x,z),fin=lado(finX,finZ);
   function umbral(l){
     const a=l>0?3.10:-1.07;
     return [[a,-2.36],[a,-3.89]]
   }
   if(inicio!==fin){
     if(inicio)puntos.push(...umbral(inicio).slice(z< -2.67?1:0));
     if(fin)puntos.push(...umbral(fin).reverse())
   }else if(inicio&&z< -2.67)puntos.push(umbral(inicio)[0]);
   puntos.push([finX,finZ]);
   return puntos
 }
 function distanciaCoches(x,z){return Math.hypot(x-5.31,z-(fachada-1.22))}
 // El margen de salida evita perder la acción al rozar el límite de una zona.
 function station(x,z,m=0){
   if(z< -2.88){
     return z< -3.09+m && Math.hypot(x-recibidor.kleeX,z-recibidor.kleeZ)<1.62+m ? 'mascara' : null;
   }
   if(x>2.2){
     if(distanciaCoches(x,z)<1.67+m)return 'premio';
     const radio=Math.hypot(x-5.185,z+.387),tocadiscos=Math.hypot(x-4.04,z+2.55);
     if(radio<1.48+m&&radio<tocadiscos)return 'globo';
     return x>3.18-m&&tocadiscos<1.47+m?'vinyl':null
   }
   if(z>=1.69-m&&x>=-1.18-m&&x<=.87+m)return 'balcon';
   if(z<=-.61+m&&x>=-.72-m)return 'found';
   if(x>=.34-m&&z>-.61-m&&z<1.74+m)return 'vision';
   return null
 }
 function interaction(g,x,z,previous=null){
   if(!g.roam||!atRecord(g))return null;
   // Permitir llamar desde el lado de la silla sin adelantar la entrada automática.
   const target=station(x,z);
   if(target||!previous)return target;
   const m=.16;
   const held=station(x,z,m);
   return held===previous?previous:null
 }
 function prepare(g){
   g.stage='found';g.unlocked={...g.unlocked,vinyl:true};g.roam=true;
 }
 // Las partidas anteriores al circuito de casa guardaban la victoria con otros nombres.
 const victoria=g=>!!(g.ganoGP||g.mejorTiempoCasa||g.mejorTiempoGP||g.pole);
 // La pantalla del GP y el Cristo usan los mismos coeficientes.
 // Para v(t) = 2t√t + a(t − b)², la tira del cuadro pide v′(9).
 function telemetria(g){
   const [a,b]=g.telemetriaAlternativa?[7,2]:[4,6];
   const t=9;
   return {a,b,clave:String(3*Math.sqrt(t)+2*a*(t-b))}
 }
 const libre=g=>!!(g.juicioVisto||g.sellos?.[1]);
 // Los lectores que ya habían identificado a Dante conservan su avance.
 const estanteria=g=>g.chosen||g.coordenadas?'folio':g.misterio?'misterio':g.carroVisto?'compra':'found';
 const atlasCompleto=g=>!!g.coordenadas;
 // El botón y la señal sobre el objeto comparten el progreso. Entrar o
 // desbloquear una escena no basta si aún queda una prueba en ella.
 function resuelto(g,id){
   switch(id){
     case 'balcon':return !!g.mensajera;
     case 'vinyl':return !!(g.vinilo||g.discoLeido||g.comentarios?.disco);
     case 'mascara':return !!g.pistaHuidizo||libre(g);
     case 'premio':return victoria(g);
     case 'cristo':return !!g.sellos?.[0];
     case 'robot':return libre(g);
     case 'vision':return resuelto(g,'cristo')&&resuelto(g,'robot');
     case 'found':return atlasCompleto(g);
     case 'globo':return !!g.completed;
     default:return false
   }
 }
 // 0 sin descubrir, 1 al alcance del miau, 2 abierto, 3 resuelto.
 // Guardamos solo las visitas. La victoria sigue dependiendo de cada puzle.
 const puntos=['found','cristo','robot','balcon','mascara','vinyl','globo','premio'];
 function visitar(g,id,nivel){
   if(id==='folio'||id==='tray'||id==='misterio')id='found';
   if(id!=='vision'&&!puntos.includes(id))return false;
   const visitas=g.visitas ??= {};
   if((visitas[id]||0)>=nivel)return false;
   visitas[id]=nivel;
   return true
 }
 function plano(g,x,z){
   const estados={};
   // Recuperar avances en partidas anteriores al mapa.
   const abiertas={
     found:g.chosen,vision:g.sellos?.[0]||libre(g),
     premio:g.parrilla||g.juntoACoches,balcon:g.palomar||g.comentarios?.palomas,globo:g.atlas
   };
   for(const id of puntos){
     const zona=id==='cristo'||id==='robot'?'vision':id;
     estados[id]=resuelto(g,id)?3:abiertas[zona]?2:g.visitas?.[zona]||0
   }
   return {estados,x,z}
 }
 return {puertas,accesoEstudio,umbral,visitar,plano,resuelto,victoria,telemetria,libre,estanteria,atlasCompleto,saleDelSalon,recibidor,station,interaction,distanciaCoches,fachada,coches,estudio,disco,globo,pasillo,zona,transitable,ruta,prepare,matchesAuthor,abada,atRecord,visitSalon,pair,spots}
})();
if(typeof module!=='undefined')module.exports=Noche;
