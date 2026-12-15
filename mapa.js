'use strict';
// Coordenadas en grados. El tamaño de las letras depende del campo de visión,
// nunca del estado de los puzles. La mirilla es el origen de la proyección.
const Cartografo=(()=>{
 const {PI,sin,cos,asin,atan2,abs,min,max,sqrt,round,floor,hypot}=Math;
 const rad=PI/180,lim=(v,a,b)=>max(a,min(v,b)),vuelta=x=>((x+540)%360+360)%360-180;
 const nombres=(s)=>s.trim().split('|').map(v=>{
   const [nombre,y,x,desde,hasta]=v.trim().split(',');
   return {nombre,x:+x,y:+y,desde:+desde,hasta:+hasta||Infinity}
 });
 const regiones=nombres(
  'ÁFRICA,11,18,1,1.9|EUROPA,54,18,1,1.9|AMÉRICA DEL SUR,-15,-59,1,1.9|AMÉRICA DEL NORTE,48,-103,1,1.9|ASIA,49,93,1,1.9|OCEANÍA,-23,136,1,1.9|ANTÁRTIDA,-80,10,1,2.4|'+
  'ESPAÑA,40.5,-3.3,1.7,8|ITALIA,42.7,12.7,2.4,11|FRANCIA,46.6,2.2,2,9|SUIZA,46.85,8.2,6,16|ALEMANIA,51,10.5,2,9|PORTUGAL,39.6,-8,4,12|GRECIA,39.4,22.2,3.8,11|AUSTRIA,47.6,14.4,5,12|'+
  'MARRUECOS,31.7,-6.8,2,7|ARGELIA,28,2.3,1.8,7|TÚNEZ,34.4,9.3,5,12|LIBIA,27,17,2,8|EGIPTO,26.8,30,2,8|TURQUÍA,39,35,2.5,8|IRLANDA,53,-8,4,10|REINO UNIDO,54,-2,3,7|POLONIA,52,19,3,10|UCRANIA,49,31,2,10|'+
  'NORUEGA,62,9,3,10|SUECIA,61,15,3,10|FINLANDIA,64,26,3,10|ISLANDIA,65,-19,2,7|CROACIA,45.4,16.3,8,16|RUMANÍA,46,25,4,10|HUNGRÍA,47,19.5,5,10|PAÍSES BAJOS,52,5,7,15|BÉLGICA,50.7,4.6,9,18|'+
  'CANADÁ,55,-110,1.5,7|ESTADOS UNIDOS,39,-99,1.6,6|BRASIL,-11,-53,1.6,6|ARGENTINA,-36,-65,2,8|MÉXICO,24,-103,2,8|CHILE,-30,-70.5,4,9|PERÚ,-9,-75,2,7|CHINA,35,104,1.6,7|INDIA,22,78,2,9|AUSTRALIA,-25,134,1.8,7|JAPÓN,37,138,3,8|RUSIA,60,78,1.4,6|'+
  'TOSCANA,43.35,11.06,12,43|UMBRÍA,42.95,12.53,16,46|LACIO,41.67,13.2,12,33|EMILIA-ROMAÑA,44.6,11.4,16,39|LIGURIA,44.28,9.44,20,45|CÓRCEGA,42.1,9.1,9,32|CERDEÑA,40,9,8,31|SICILIA,37.5,14,9,34'
 );
 const mares=nombres('Océano Atlántico,21,-40,1,3.8|Océano Pacífico,6,-153,1,4|Océano Índico,-18,79,1,4|Mar Mediterráneo,36,16,2.2,9|Mar Tirreno,40.43,12.35,8,30|Mar Adriático,43.55,14.5,7,29|Mar de Liguria,43.48,9.04,10,35');
 const ciudades=nombres(
  'Madrid,40.417,-3.704,1|Nueva York,40.71,-74.01,1|Londres,51.507,-.128,1|El Cairo,30.05,31.24,1|Río de Janeiro,-22.91,-43.17,1|Ciudad de México,19.43,-99.13,1|Buenos Aires,-34.6,-58.38,1|Tokio,35.676,139.65,1|Pekín,39.904,116.407,1|Sídney,-33.87,151.21,1|Nueva Delhi,28.614,77.21,1|Ciudad del Cabo,-33.92,18.42,1|Moscú,55.75,37.62,1|Los Ángeles,34.05,-118.24,1|Lima,-12.05,-77.04,1|Lagos,6.52,3.38,1|Nairobi,-1.29,36.82,1|Bangkok,13.76,100.5,1|'+
  'Roma,41.903,12.496,1.4|París,48.857,2.35,1.6|Berlín,52.52,13.405,1.7|Lisboa,38.722,-9.14,1.7|Atenas,37.984,23.728,2|Estambul,41.01,28.98,1.7|Barcelona,41.387,2.17,2.5|Dublín,53.35,-6.26,2|Casablanca,33.57,-7.59,1.9|Dakar,14.72,-17.47,1.5|Túnez,36.81,10.18,2|Argel,36.75,3.06,2|Viena,48.208,16.374,2|Budapest,47.5,19.04,2.8|Zúrich,47.377,8.54,3|Praga,50.08,14.43,3|Ámsterdam,52.37,4.9,2.5|Bruselas,50.85,4.35,3.5|'+
  'Copenhague,55.68,12.57,2|Reikiavik,64.14,-21.94,1.4|Oslo,59.91,10.75,2|Estocolmo,59.33,18.07,2|Helsinki,60.17,24.94,2.5|Varsovia,52.23,21.01,2.5|Kiev,50.45,30.52,2|Bucarest,44.43,26.1,3|Belgrado,44.82,20.46,3|Zagreb,45.81,15.98,4|Dubrovnik,42.65,18.09,5|Múnich,48.14,11.58,4|Ginebra,46.2,6.14,4|Lyon,45.76,4.84,4|Marsella,43.296,5.37,3.4|Niza,43.71,7.26,6|'+
  'Sevilla,37.39,-5.99,4|Valencia,39.47,-.376,4|Bilbao,43.26,-2.93,5|Málaga,36.72,-4.42,6|Oporto,41.16,-8.63,4|Granada,37.18,-3.6,7|Palma,39.57,2.65,5|Zaragoza,41.65,-.88,5|Santiago,42.88,-8.54,6|Las Palmas,28.12,-15.43,3|Marrakech,31.63,-7.98,4|'+
  'San Francisco,37.77,-122.42,1.7|Chicago,41.88,-87.63,1.5|Washington,38.9,-77.04,2|Miami,25.76,-80.19,2|Vancouver,49.28,-123.12,1.5|Toronto,43.65,-79.38,2|Montreal,45.5,-73.56,2|La Habana,23.11,-82.37,2|Bogotá,4.71,-74.07,1.4|Caracas,10.48,-66.9,2|Quito,-.18,-78.47,2|Santiago de Chile,-33.45,-70.67,2|Montevideo,-34.9,-56.16,3|São Paulo,-23.55,-46.63,2.7|Brasilia,-15.79,-47.88,2|'+
  'Dubái,25.2,55.27,1.6|Jerusalén,31.77,35.21,3|Teherán,35.69,51.39,2|Riad,24.71,46.68,2|Johannesburgo,-26.2,28.04,1.6|Adís Abeba,9.03,38.74,2|Bombay,19.08,72.88,1.6|Singapur,1.35,103.82,1.4|Hong Kong,22.32,114.17,2|Shanghái,31.23,121.47,2|Seúl,37.57,126.98,2|Manila,14.6,120.98,2|Yakarta,-6.2,106.82,2|Auckland,-36.85,174.76,1.5|Melbourne,-37.81,144.96,2|Perth,-31.95,115.86,2|'+
  'Milán,45.464,9.19,3.6|Venecia,45.44,12.33,3.6|Nápoles,40.85,14.269,4|Turín,45.07,7.69,6|Palermo,38.12,13.36,5|Génova,44.406,8.946,6|Bolonia,44.495,11.343,6|Verona,45.438,10.992,7|Bari,41.12,16.87,6|Cagliari,39.22,9.12,6|Trieste,45.65,13.77,7|Parma,44.8,10.33,10|Rávena,44.42,12.2,12|Módena,44.65,10.93,14|Padua,45.41,11.88,11|Rímini,44.06,12.57,11|Ancona,43.62,13.52,11|Perugia,43.11,12.39,12|'+
  'Florencia,43.766667,11.25,15|Pisa,43.716,10.401,15|Siena,43.318,11.331,15|Lucca,43.843,10.503,21|Arezzo,43.464,11.88,20|Livorno,43.55,10.31,23|La Spezia,44.103,9.824,17|Prato,43.88,11.096,38|Pistoia,43.933,10.917,36|San Gimignano,43.468,11.044,35|Empoli,43.719,10.947,41|Volterra,43.402,10.861,39|Certaldo,43.547,11.04,55|Borgo San Lorenzo,43.955,11.385,57|Greve in Chianti,43.586,11.317,72|'+
  'Fiesole,43.807,11.293,90|Scandicci,43.755,11.174,105|Impruneta,43.685,11.254,100|Pontassieve,43.774,11.441,95|Sesto Fiorentino,43.832,11.199,112|Bagno a Ripoli,43.751,11.323,150|Campi Bisenzio,43.82,11.14,155|Lastra a Signa,43.77,11.106,167|Settignano,43.783,11.321,236|Galluzzo,43.733,11.223,244|Careggi,43.811,11.249,245'
 );
 const arno=[[10.27,43.68],[10.34,43.682],[10.395,43.715],[10.43,43.712],[10.465,43.69],[10.517,43.7],[10.57,43.68],[10.63,43.684],[10.68,43.67],[10.72,43.69],[10.79,43.706],[10.87,43.727],[10.949,43.724],[11.003,43.749],[11.035,43.766],[11.075,43.758],[11.098,43.779],[11.122,43.777],[11.148,43.792],[11.193,43.789],[11.216,43.782],[11.237,43.774],[11.248,43.77],[11.253,43.7679],[11.262,43.7664],[11.274,43.7668],[11.297,43.765],[11.32,43.77],[11.364,43.766],[11.405,43.773],[11.44,43.771],[11.477,43.733],[11.46,43.695],[11.48,43.652],[11.519,43.605],[11.57,43.548],[11.672,43.53],[11.735,43.497],[11.85,43.49]];
 const relieve=[
  [[5.6,44.2],[6.9,45.6],[7.6,46.06],[9.2,46.7],[10.5,46.7],[12.5,47.29],[14.5,47.49],[16,47.3]],
  [[8.39,44.44],[9.54,44.47],[10.52,44.17],[11.41,44.03],[11.95,43.83],[12.55,43.48],[13.07,42.78],[13.71,42.24],[14.76,41.48],[15.81,40.34],[16.29,39.4]],
  [[-1.6,43],[.38,42.68],[2.5,42.51]],[[-7.44,42.69],[-4.7,43.19],[-2.44,42.93]],
  [[-9.17,30.1],[-5.37,31.77],[-2,33.2],[4.3,35.01]],[[72,35],[76,34],[82,30],[87,28],[93,28],[96,30]],
  [[-70,-53],[-72,-38],[-69,-26],[-70,-15],[-76,-10],[-78,0],[-74,6]],[[-108,32],[-106,39],[-111,44],[-115,51],[-128,59],[-143,62]],
  [[39,10],[36,0],[34,-8]],[[57,53],[60,60],[64,67]],[[147,-37],[150,-31],[147,-20]]
 ];
 const hilo=typeof document==='undefined';
 const url=hilo?null:document.currentScript?.src;
 const lienzo=(w,h)=>{
   if(hilo)return new OffscreenCanvas(w,h);
   const a=document.createElement('canvas');a.width=w;a.height=h;return a
 };
 // Grabado de relieve. La trama se calcula una sola vez. Las cordilleras se
 // trazan a mano sobre él y la costa recorta el sombreado por composición.
 function papel(){
   const a=lienzo(384,384),c=a.getContext('2d'),img=c.createImageData(384,384);
   const v=new Float32Array(384*384);
   let semilla=81;
   const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
   for(const paso of [48,24,12,6,3]){
     const n=384/paso,r=Float32Array.from({length:n*n},azar);
     for(let i=0;i<384;i++)for(let j=0;j<384;j++){
       const x=floor(i/paso),y=floor(j/paso),u=i/paso-x,w=j/paso-y;
       const f=(a,b)=>r[((y+b)%n)*n+(x+a)%n];
       v[j*384+i]+=sqrt(paso)*((1-w)*(f(0,0)*(1-u)+f(1,0)*u)+w*(f(0,1)*(1-u)+f(1,1)*u))
     }
   }
   for(let j=0;j<v.length;j++){
     const a=v[j]-v[(j+385)%v.length],b=(v[j]-9)*2.5+22*a+(azar()-.5)*17;
     img.data.set([218+b,175+b,107+b*.9,255],j*4)
   }
   c.putImageData(img,0,0);
   return a
 }
 let formas,trama;
 // Cartas de detalle centradas en la zona que se está explorando. Se renuevan
 // al cruzar el margen de la carta, no con cada minuto de arco del arrastre.
 function carta(lat,lon,nivel){
   formas??=Costas();trama??=papel();
   const ancho=nivel?1080:2880,alto=nivel?1080:1440;
   const dy=nivel?120/3**nivel:90,dx=nivel?min(180,dy/max(.015,cos(lat*rad))):180;
   if(dx===180)lon=0;
   if(!nivel)lat=0;
   const sx=ancho/(dx*2),sy=alto/(dy*2);
   const a=lienzo(ancho,alto),c=a.getContext('2d',{willReadFrequently:true});
   const visibles=[];
   for(const d of [-360,0,360])for(const forma of formas){
     if(forma.oeste+d>lon+dx||forma.este+d<lon-dx||forma.sur>lat+dy||forma.norte<lat-dy)continue;
     visibles.push([forma.p,d])
   }
   const situar=d=>c.setTransform(sx,0,0,sy,ancho/2+(d-lon)*sx,alto/2+lat*sy);
   const dibujar=(borde,tinta)=>{
     c.lineWidth=borde/sy;c.lineJoin='round';c.strokeStyle=tinta;
     for(const [p,d]of visibles){situar(d);c.stroke(p)}
   };
   dibujar(3.2,'#ac743c');
   c.fillStyle='#cca05c';
   for(const [p,d]of visibles){situar(d);c.fill(p,'evenodd')}
   c.resetTransform();c.globalCompositeOperation='source-atop';
   c.fillStyle=c.createPattern(trama,'repeat');
   c.translate((ancho/2-lon*sx)%384,(alto/2+lat*sy)%384);
   c.fillRect(-384,-384,ancho+768,alto+768);
   situar(0);
   for(const ruta of relieve){
     c.beginPath();for(const [x,y]of ruta)c.lineTo(x,-y);
     c.lineCap=c.lineJoin='round';
     for(const [w,col]of [[1.14,'#63523824'],[.47,'#79624126'],[.15,'#65443024']]){
       c.strokeStyle=col;c.lineWidth=w;c.stroke()
     }
     if(sy>290)continue;
     let j=0;
     for(let i=1;i<ruta.length;i++){
       const [x,y]=ruta[i-1],[u,v]=ruta[i],n=hypot(u-x,v-y)*sy/11;
       for(let k=0;k<n;k++,j++){
         const px=x+(u-x)*k/n+.19*sin(42*j),py=-y+(y-v)*k/n+.12*cos(36*j);
         c.beginPath();c.moveTo(px-5/sx,py);c.lineTo(px,py-(7+3*sin(j))/sy);
         c.lineTo(px+6/sx,py);c.lineTo(px,py-2/sy);
         c.fillStyle='#81543195';c.fill();
         c.beginPath();c.moveTo(px-5/sx,py);c.lineTo(px,py-(7+3*sin(j))/sy);
         c.lineTo(px,py-2/sy);c.fillStyle='#fff0cdaa';c.fill()
       }
     }
   }
   dibujar(1.7,'#8e5b34bd');
   c.setLineDash([6/sy,5/sy]);dibujar(.76,'#ffd991');
   c.resetTransform();c.setLineDash([]);c.globalCompositeOperation='destination-over';
   if(nivel<3){c.shadowBlur=10;c.shadowColor='#65d8c6';c.drawImage(a,0,0);c.shadowBlur=0}
   const mar=c.createLinearGradient(0,0,0,alto);
   mar.addColorStop(0,'#0e334c');mar.addColorStop(.52,'#16516a');mar.addColorStop(1,'#0a334e');
   c.fillStyle=mar;c.fillRect(0,0,ancho,alto);
   return {lat,lon,sx,sy,dx,dy,nivel,ancho,alto,pix:new Uint32Array(c.getImageData(0,0,ancho,alto).data.buffer)}
 }
 // El mismo script prepara los niveles de detalle fuera del hilo de la interfaz.
 // Se transfiere el búfer de cada carta sin copiar los píxeles.
 if(hilo){
   importScripts('costas.js?v=49');
   self.onmessage=({data})=>{
     const f=carta(...data);
     self.postMessage(f,[f.pix.buffer])
   };
   return
 }
 function crear(canvas,listo=false,repintar=()=>{}){
   const ctx=canvas.getContext('2d',{alpha:true});
   const raster=lienzo(1,1),lapiz=raster.getContext('2d');
   let base,imagen,salida,obrero,ocupado=false;
   const cartas=new Map();
   function cerrar(){
     obrero?.terminate();obrero=null;ocupado=false;cartas.clear()
   }
   function recordar(f){
     cartas.delete(f.nivel);
     cartas.set(f.nivel,f);
     if(cartas.size>3)cartas.delete(cartas.keys().next().value)
   }
   if(url&&window.Worker&&window.OffscreenCanvas){
     try{
       obrero=new Worker(url);
       obrero.onmessage=({data})=>{
         ocupado=false;recordar(data);repintar()
       };
       obrero.onerror=()=>{cerrar();repintar()}
     }catch{cerrar()}
   }
   let cx,cy,w,h,R,lat,lon,u,v,zoom;
   function punto(x,y){
     const a=y*rad,b=(x-lon)*rad,k=cos(a),z=k*cos(b);
     if(u*sin(a)+v*z<=0)return null;
     return [cx+R*k*sin(b),cy-R*(v*sin(a)-u*z)]
   }
   function linea(lista,color,ancho){
     ctx.beginPath();let inicio=true;
     for(const [a,b]of lista){
       const p=punto(a,b);if(!p){inicio=true;continue}
       if(inicio)ctx.moveTo(...p);else ctx.lineTo(...p);inicio=false
     }
     ctx.strokeStyle=color;ctx.lineWidth=ancho;ctx.stroke()
   }
   function proyeccion(rapido){
     const margen=180/PI*Math.asin(min(1,hypot(cx,cy)/R));
     const escalaMapa=Math.log(93/margen)/Math.log(3),nivel=floor(escalaMapa);
     const parte=escalaMapa-nivel;
     base??=carta(0,0,0);
     const cubre=(f,r)=>f&&abs(lat-f.lat)+r<=f.dy&&
       (f.dx===180||abs(vuelta(lon-f.lon))+r/max(.015,v)<=f.dx);
     const buscar=n=>n===0?base:cartas.get(n);
     // Adelantar la próxima carta al acercarnos y conservar la anterior al
     // alejarnos. Mientras llega, seguimos proyectando la mejor disponible.
     function preparar(n,r){
       if(n<1||ocupado||cubre(buscar(n),r))return;
       if(obrero){ocupado=true;obrero.postMessage([lat,lon,n])}
       else recordar(carta(lat,lon,n))
     }
     preparar(nivel,margen);
     if(nivel>1&&parte<.47)preparar(nivel-1,margen);
     if(obrero&&parte>.48)preparar(nivel+1,93/3**(nivel+1));
     let f=buscar(nivel),anterior=base;
     for(let i=nivel-1;i>0;i--){
       if(cubre(buscar(i),margen)){anterior=buscar(i);break}
     }
     if(!cubre(f,margen))f=anterior;
     const t=lim(parte/.32,0,1);
     const mezcla=f===anterior||!nivel?1:t*t*(3-2*t);
     const escala=min(rapido?.99:2,sqrt((rapido?105000:655000)/(w*h)));
     const a=round(w*escala),b=round(h*escala);
     if(raster.width!==a||raster.height!==b){
       raster.width=a;raster.height=b;
       imagen=lapiz.createImageData(a,b);salida=new Uint32Array(imagen.data.buffer)
     }
     if(mezcla<1)capa(anterior,a,b,escala,margen);
     if(mezcla>0){
       ctx.globalAlpha=mezcla;
       capa(f,a,b,escala,margen);
       ctx.globalAlpha=1
     }
   }
   function capa(f,a,b,escala,margen){
     const kx=1/(escala*R),ref=f.ancho/2+vuelta(lon-f.lon)*f.sx,fy=f.alto/2+f.lat*f.sy;
     const mx=f.sx/rad,my=f.sy/rad,periodo=360*f.sx;
     // En el interior de la esfera la proyección cambia muy poco en unos
     // pocos píxeles. Interpolar por tramos evita miles de asin y atan2.
     const tramo=margen<38&&abs(lat)+margen<76?(margen<12?16:6):1;
     for(let j=0,k=0;j<b;j++){
       const y=(b/2-j-.5)*kx,yy=1-y*y;
       if(tramo>1){
         const x=(.5-a/2)*kx,z=sqrt(yy-x*x);
         let px=ref+atan2(x,z*v-y*u)*mx,py=fy-asin(y*v+z*u)*my;
         for(let i=0;i<a;i+=tramo){
           const n=min(tramo,a-i),x2=x+(i+n)*kx,z2=sqrt(yy-x2*x2);
           const xFin=ref+atan2(x2,z2*v-y*u)*mx,yFin=fy-asin(y*v+z2*u)*my;
           const dx=(xFin-px)/n,dy=(yFin-py)/n;
           for(let l=0;l<n;l++,px+=dx,py+=dy){
             const X=floor(px<0?px+periodo:px>=f.ancho?px-periodo:px);
             salida[k++]=f.pix[lim(floor(py),0,f.alto-1)*f.ancho+lim(X,0,f.ancho-1)]
           }
           px=xFin;py=yFin
         }
         continue
       }
       for(let i=0;i<a;i++,k++){
         const x=(i+.5-a/2)*kx,r=yy-x*x;
         if(r<=0){salida[k]=0;continue}
         const z=sqrt(r),q=ref+atan2(x,z*v-y*u)*mx;
         let X=floor(q<0?q+periodo:q>=f.ancho?q-periodo:q);
         const Y=lim(floor(fy-asin(lim(y*v+z*u,-1,1))*my),0,f.alto-1);
         salida[k]=f.pix[Y*f.ancho+lim(X,0,f.ancho-1)]
       }
     }
     lapiz.putImageData(imagen,0,0);ctx.drawImage(raster,0,0,w,h)
   }
   function cuadricula(){
     const pasos=[30,15,10,5,2,1,.5,.25,.1,.05,1/60,.01];
     const i=pasos.findIndex(n=>n*rad*R<108);
     const t=i<0||i===pasos.length-1?0:lim((pasos[i]*rad*R-82)/26,0,1);
     ctx.globalAlpha=1-t;
     trazarRed(pasos[i]||.01);
     if(t>0){ctx.globalAlpha=t;trazarRed(pasos[i+1]);ctx.globalAlpha=1}
   }
   function trazarRed(intervalo){
     const rango=asin(min(1,hypot(cx,cy)/R))/rad;
     const ancho=abs(lat)+rango>=90?180:asin(min(1,sin(rango*rad)/v))/rad;
     const dy=max(-90,lat-rango),hy=min(90,lat+rango);
     const meridiano=intervalo*min(48,2**floor(Math.log2(1/max(.01,v))));
     const t=lim((zoom-4)/2,0,1);
     const color='rgba('+round(255-180*t)+','+round(230-182*t)+','+round(167-136*t)+','+(.33-.06*t)+')';
     for(let x=Math.ceil((lon-ancho)/meridiano)*meridiano;x<=lon+ancho;x+=meridiano){
       const l=[];
       for(let j=0;j<=60;j++)l.push([x,dy+(hy-dy)*j/60]);
       linea(l,color,.7)
     }
     for(let y=Math.ceil(dy/intervalo)*intervalo;y<=hy;y+=intervalo){
       const l=[];
       for(let j=0;j<=96;j++)l.push([lon-ancho+2*ancho*j/96,y]);
       linea(l,color,.7)
     }
   }
   // Los ejes de la ciudad y el cauce se dibujan como vectores en todas
   // las escalas. Se conservan para encenderlos al estampar la huella.
   function calles(){
     pintar.calles=[];
     if(!listo||zoom<9||lat<35||lat>51||lon<3||lon>19)return;
     ctx.lineJoin=ctx.lineCap='round';
     const trama=[
       [[11.095,43.88],[11.168,43.816],[11.211,43.796],[11.244,43.781],[11.256,43.774],[11.269,43.771],[11.297,43.773],[11.34,43.775],[11.437,43.773]],
       [[11.223,43.733],[11.242,43.761],[11.251,43.765],[11.254,43.77],[11.256,43.774],[11.262,43.784],[11.293,43.807]],
       [[11.174,43.755],[11.224,43.762],[11.246,43.767],[11.25,43.769],[11.256,43.774],[11.262,43.782],[11.276,43.786],[11.321,43.783]],
       [[11.245,43.78],[11.251,43.783],[11.262,43.782],[11.273,43.778],[11.273,43.767],[11.269,43.762],[11.255,43.758],[11.242,43.761],[11.235,43.767],[11.235,43.775],[11.245,43.78]]
     ];
     ctx.save();ctx.globalAlpha=lim((zoom-46)/68,0,1);
     if(zoom>92){
       const centro=punto(11.255,43.774);
       if(centro){
         ctx.save();ctx.globalAlpha*=lim((zoom-92)/40,0,1);
         ctx.translate(...centro);ctx.rotate(-.27);
         const d=rad*R*.00120;
         ctx.fillStyle='#9f4f3d57';ctx.strokeStyle='rgba(255,237,179,'+(.447*lim((zoom-550)/120,0,1))+')';ctx.lineWidth=.85;
         for(let j=-22;j<=22;j++)for(let i=-34;i<=34;i++){
           if(i*i+j*j*2>625+135*sin(j*13+i*81))continue;
           const x=i*d,y=j*d;
           const alto=d*(.77+.11*cos(i*13+j*3)),ancho=d*(.76+.14*sin(i*7+j*3));
           ctx.fillRect(x,y,ancho,alto);
           if(zoom>550)ctx.strokeRect(x,y,ancho,alto)
         }
         ctx.restore()
       }
     }
     if(zoom>215){
       const ejes=[
         [[11.235,43.775],[11.251,43.778],[11.256,43.774],[11.265,43.773],[11.272,43.77]],
         [[11.26,43.7666],[11.255,43.771],[11.25,43.775],[11.251,43.783]],
         [[11.245,43.78],[11.248,43.77],[11.242,43.761]],
         [[11.264,43.781],[11.26,43.776],[11.261,43.767]],
         [[11.229,43.785],[11.235,43.775],[11.242,43.78],[11.239,43.794]],
         [[11.276,43.786],[11.285,43.777],[11.289,43.761],[11.269,43.762]],
         [[11.235,43.767],[11.246,43.765],[11.251,43.765],[11.26,43.755]],
         [[11.193,43.789],[11.219,43.785],[11.232,43.779],[11.25,43.775]],
         [[11.257,43.759],[11.269,43.755],[11.29,43.753],[11.323,43.751]]
       ];
       ctx.globalAlpha=lim((zoom-215)/73,0,1);
       for(const camino of ejes)linea(camino,'#fff0bb',1.45);
       ctx.globalAlpha=1;
       // Registrar las mismas polilíneas que quedarán iluminadas en el acierto.
       if(zoom>800)pintar.calles=[...ejes,...trama,arno].map(camino=>camino.map(([x,y])=>{
         const [a,b]=punto(x,y);
         return [(a-cx)/w,(b-cy)/h]
       }))
     }
     for(const camino of trama){
       linea(camino,'#986239',2.9);linea(camino,'#ffe8ae',1.45)
     }
     ctx.restore();
     const agua=lim(R*.000033,1.3,6.5);
     linea(arno,'#ffeabb',agua+1.4);linea(arno,'#1f657e',agua);
     if(zoom>166){
       for(const x of [11.235,11.242,11.248,11.253,11.261,11.267,11.274]){
         const j=arno.findIndex(p=>p[0]>=x),a=arno[j-1],b=arno[j];
         const y=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
         linea([[x-.0004,y-.0014],[x+.0004,y+.0014]],'#683f26',1.8)
       }
     }
   }
   let ladoFlorencia=-1;
   function rotulos(){
     const cajas=[[cx-21,cy-21,cx+21,cy+21]];
     const candidatos=lista=>lista.filter(o=>zoom>=o.desde&&zoom<=o.hasta).map(o=>{
       const p=punto(o.x,o.y);if(!p)return null;
       const [x,y]=p,r=hypot(cx-x,cy-y);
       return r<R*.96&&x>3&&x<w-3&&y>5&&y<h-5?{...o,x,y,r}:null
     }).filter(Boolean).sort((a,b)=>a.r-b.r);
     function etiqueta(o,tipo){
       const {nombre,x,y,r}=o,ciudad=tipo===0,mar=tipo===2;
       const cerca=ciudad?lim((max(33,min(w,h)*.109)+12-r)/24,0,1):0;
       const normal=12+2*lim((zoom-6)/2,0,1);
       const size=ciudad?round((normal+(18-normal)*cerca)*2)/2:mar?14:12;
       ctx.font=size+'px '+(mar?'Ital':ciudad?'Fra':'Nun')+',Georgia,serif';
       ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
       const t=tipo===1?[...nombre].join('\u200a'):nombre;
       const a=ctx.measureText(t).width*.5+4,b=size*.58+3;
       if(ciudad&&cajas.slice(1).some(([l,t,r,b])=>x>l-4&&x<r+4&&y>t-4&&y<b+4))return;
       let lado=y<=cy?-1:1;
       if(listo&&nombre==='Florencia'){
         // La curvatura desplaza el punto unas décimas al ajustar la longitud.
         // El rótulo conserva su lado al llegar al centro de la mirilla.
         if(abs(y-cy)>5)ladoFlorencia=lado;
         lado=ladoFlorencia
       }
       const eje=lado*(16+max(0,23-lado*(y-cy))*lim((a+43-abs(cx-x))/20,0,1));
       const puntos=ciudad?[[0,eje],[0,-eje],[a+5,0],[-a-5,0],[0,-16],[0,16]]:[[0,0]];
       for(const [dx,dy]of puntos){
         const X=lim(x+dx,a+4,w-a-4),Y=y+dy;
         if(ciudad&&abs(Y-y)<10&&abs(X-x)<a+3)continue;
         if(X<a+3||X>w-a-3||Y<b+4||Y>h-b-4||hypot(abs(cx-X)+a,abs(cy-Y)+b)>R*.975)continue;
         if(cajas.some(([l,t,r,bajo])=>X+a>l&&X-a<r&&Y+b>t&&Y-b<bajo))continue;
         cajas.push([X-a,Y-b,X+a,Y+b]);
         if(ciudad&&r>4){
           if(abs(dy)>22){
             ctx.strokeStyle='#46271cc9';ctx.lineWidth=.9;ctx.beginPath();
             ctx.moveTo(x,y);ctx.lineTo(X,Y-Math.sign(dy)*b);ctx.stroke()
           }
           ctx.fillStyle='#562e20';ctx.strokeStyle='#ffecb8';ctx.lineWidth=1.6;
           ctx.beginPath();ctx.arc(x,y,2.9+cerca,0,2*PI);ctx.fill();ctx.stroke();
           cajas.push([x-4,y-4,x+4,y+4])
         }
         ctx.lineWidth=mar?3:ciudad?3.5:2.8;
         ctx.strokeStyle=mar?'#103a53':ciudad?'#fff1c8':'#ffe6b4c9';
         ctx.fillStyle=mar?'#daefe8':ciudad?'#391f1c':'#653d29';
         ctx.strokeText(t,X,Y);ctx.fillText(t,X,Y);return
       }
     }
     const p=candidatos(ciudades);
     if(listo&&zoom>=15){
       const i=p.findIndex(o=>o.nombre==='Florencia');
       if(i!==-1)etiqueta(p.splice(i,1)[0],0)
     }
     for(const o of p)if(o.r<60)etiqueta(o,0);
     for(const o of candidatos(regiones))etiqueta(o,1);
     for(const o of p)if(o.r>=60)etiqueta(o,0);
     for(const o of candidatos(mares))etiqueta(o,2);
     if(listo&&zoom>70){
       const t=lim((zoom-550)/380,0,1);
       const p=punto(11.195+.024*t,43.787-.006*t);
       if(p)etiqueta({nombre:'Arno',x:p[0],y:p[1]+11},2)
     }
   }
   function pintar(pos,z,rapido){
     w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
     const d=min(devicePixelRatio||1.5,2,sqrt(1900000/(w*h)));
     if(canvas.width!==round(w*d)||canvas.height!==round(h*d)){
       canvas.width=round(w*d);canvas.height=round(h*d)
     }
     ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
     lat=pos[0]/60;lon=pos[1]/60;zoom=z;
     cx=w/2;cy=h/2;R=min(cx,cy)*.937*z;u=sin(lat*rad);v=cos(lat*rad);
     ctx.save();
     ctx.beginPath();ctx.arc(cx,cy,R,0,PI*2);
     if(R<hypot(cx,cy)+26){
       ctx.shadowColor='#69d0dbad';ctx.shadowBlur=26;ctx.fillStyle='#102830';ctx.fill();ctx.shadowBlur=0
     }
     ctx.clip();proyeccion(rapido);cuadricula();calles();
     const sombra=ctx.createRadialGradient(cx-R*.22,cy-R*.27,0,cx,cy,R);
     for(const [t,col]of [[0,'#ffecb71f'],[.47,'#fde8b200'],[.75,'#04172b33'],[.92,'#030d2866'],[1,'#000716e0']])sombra.addColorStop(t,col);
     ctx.fillStyle=sombra;ctx.fillRect(0,0,w,h);
     rotulos();ctx.restore();
     if(R<hypot(cx,cy)+20){
       for(const [offset,color,grosor]of [[1,'#ffe6a4',1.5],[4,'#af763c',2],[10,'#e7b57299',1]]){
         ctx.beginPath();ctx.arc(cx,cy,R+offset,0,2*PI);ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.stroke()
       }
       ctx.beginPath();
       for(let i=0;i<180;i++){
         const a=i*PI/90;ctx.moveTo(cx+sin(a)*(R+5),cy+cos(a)*(R+5));
         ctx.lineTo(cx+sin(a)*(R+(i%5?7:10)),cy+cos(a)*(R+(i%5?7:10)))
       }
       ctx.strokeStyle='#ffdb90';ctx.lineWidth=1;ctx.stroke()
     }
   }
   pintar.cerrar=cerrar;
   return pintar
 }
 return {crear}
})();
