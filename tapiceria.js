'use strict';
// Cada funda se corta en coordenadas de tela. Los mismos vértices llevan
// el dibujo y la luz, también en las costuras y al curvarse el relleno.
const Tapiceria=(()=>{
 const {sin,cos,PI,abs,max,min,pow,exp,hypot}=Math;
 function retal(lado,dibujar){
   const lienzo=document.createElement('canvas');
   lienzo.width=lienzo.height=lado;
   const c=lienzo.getContext('2d');
   c.save();c.scale(lado,lado);dibujar(c);c.restore();
   // Trama muy fina, sin variar la semilla del resto de la casa.
   for(let i=0;i<lado;i+=2){
     c.fillStyle=i%6?'#4025380b':'#42203012';c.fillRect(i,0,1,lado);
     c.fillStyle=i%10?'#fff5d90c':'#fff5d917';c.fillRect(0,i,lado,1)
   }
   return lienzo
 }
 function mostaza(c){
   c.fillStyle='#d5a052';c.fillRect(0,0,1,1);
   c.fillStyle='#fff0d0';
   // La cinta marfil se ensancha en los tramos diagonales. Entre dos
   // hileras consecutivas queda un hilo estrecho de color mostaza.
   for(let j=-2;j<8;j++){
     const y=.035+j*.135;
     for(let i=-1;i<2;i++){
       const x=.415+i*.68+(j%2)*.34;
       c.beginPath();
       c.moveTo(x-.17,y);c.lineTo(x+.17,y);
       c.lineTo(x+.273,y+.119);c.lineTo(x+.407,y+.119);
       c.lineTo(x+.51,y);c.lineTo(x+.613,y);
       c.lineTo(x+.51,y+.127);c.lineTo(x+.17,y+.127);
       c.lineTo(x+.067,y+.008);c.lineTo(x-.067,y+.008);
       c.lineTo(x-.17,y+.127);c.lineTo(x-.273,y+.127);
       c.closePath();c.fill()
     }
   }
 }
 function abstracto(c){
   c.fillStyle='#f9e6d2';c.fillRect(0,0,1,1);
   c.fillStyle='#89939c';c.fill(new Path2D('M0 .48L.6 .54L.77 1H0Z'));
   c.fillStyle='#9c9b8e';c.fill(new Path2D('M0 0H.62L.325 .455L0 .26Z'));
   c.fillStyle='#abd1c3';c.beginPath();c.ellipse(1.02,.58,.505,.571,0,0,2*PI);c.fill();
   c.strokeStyle='#d3e2cf';c.lineWidth=.004;c.stroke();
   c.fillStyle='#cb7653';c.fill(new Path2D('M.622 0H.719L.69 .936H.6Z'));
   c.strokeStyle='#f1b18d';c.lineWidth=.003;
   c.stroke(new Path2D('M.627 0L.605 .93H.685L.713 0'))
 }
 function lunares(c){
   c.fillStyle='#302a3d';c.fillRect(0,0,1,1);
   c.scale(1/8,1/8);
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
     c.fillStyle='#fff9ea';
     c.beginPath();c.roundRect(i+.074,j+.074,.852,.852,.295);c.fill();
     c.fillStyle='#393043';
     c.beginPath();c.arc(i+.5,j+.5,.143,0,2*PI);c.fill()
   }
 }
 function crear(M,gpu){
   // La butaca repite un motivo de ocho filas. Los cojines del diván
   // comparten la misma tela, colocada en sentidos opuestos.
   function tela(tam,dibujo){
     const imagen=retal(tam,dibujo);
     if(gpu){
       const map=new M.CanvasTexture(imagen);
       if(dibujo===lunares)map.wrapS=map.wrapT=M.RepeatWrapping;
       map.anisotropy=min(4,gpu.capabilities.getMaxAnisotropy());
       return {map}
     }
     // Muestras reducidas para que el dibujo pequeño no parpadee a distancia.
     const niveles=[],suave=dibujo===lunares?document.createElement('canvas'):null;
     if(suave)suave.width=suave.height=tam;
     for(let w=tam;w>=1;w/=2){
       const c=imagen.getContext('2d');
       if(w<tam)c.drawImage(imagen,0,0,w*2,w*2,0,0,w,w);
       let datos;
       if(suave){
         // Interpolar cada nivel de la trama repetida una sola vez. Así
         // basta una muestra por píxel al recorrer la habitación.
         const ctx=suave.getContext('2d');
         ctx.drawImage(imagen,0,0,w,w,0,0,tam,tam);
         datos=ctx.getImageData(0,0,tam,tam);
       }else datos=c.getImageData(0,0,w,w);
       niveles.push(new Uint32Array(datos.data.buffer));
       if(suave&&w===8)break
     }
     return {w:tam,h:tam,niveles,repetida:!!suave}
   }
   function pieza(padre,nombre,tela,centro,angulos,construir){
     const pos=[],uv=[],indices=[],color=[];
     function punto(x,y,z,u,v,luz){
       pos.push(x,y,z);uv.push(u,v);color.push(luz,luz,luz);
       return pos.length/3-1
     }
     function unir(i,paso){
       indices.push(i-paso-1,i-paso,i,i-paso-1,i,i-1)
     }
     construir(punto,unir);
     const geo=new M.BufferGeometry();
     geo.setAttribute('position',new M.Float32BufferAttribute(pos,3));
     geo.setAttribute('color',new M.Float32BufferAttribute(color,3));
     geo.setAttribute('uv',new M.Float32BufferAttribute(uv,2));
     geo.setIndex(indices);
     if(!gpu)geo.userData.tela=tela;
     const material=new M.MeshBasicMaterial({side:M.DoubleSide,vertexColors:true,map:tela.map||null});
     const o=new M.Mesh(geo,material);
     o.name=nombre;o.position.set(...centro);o.rotation.set(...angulos,'YXZ');
     padre.add(o)
   }
   function cojin(padre,tela,centro,angulos,w,h,f,giro=1){
     const salon=tela===amarilla;
     const [inclinacion,,giroFrontal]=angulos;
     // Las dos mitades comparten exactamente el borde. El relleno tira
     // hacia dentro del centro de cada costura y deja las puntas sueltas.
     function relleno(u,v){
       const a=max(0,1-u*u),b=max(0,1-v*v);
       const pliegue=(s,t)=>exp(-s*s)*exp(-t*t);
       const arruga=.28*pliegue((v-.52+.45*(1-u))/.082,(1-u)/.28)
         +.29*pliegue((v+.63-.26*(1-u))/.065,(1-u)/.31)
         +.245*pliegue((v+.24+.28*(1+u))/.085,(1+u)/.25)
         +.245*pliegue((u-.38-.29*(1+v))/.07,(1+v)/.34)
         +.24*pliegue((u+.56+.35*(1+v))/.075,(1+v)/.26)
         +.205*pliegue((u+.26-.27*(1-v))/.085,(1-v)/.25);
       return f*pow(a*b,.43)*(1-arruga+.023*sin(5*u+2*v))
     }
     pieza(padre,salon?'Cojín mostaza':'Cojín de retales',tela,centro,angulos,(punto,unir)=>{
       const n=gpu?34:22;
       for(const cara of [1,-1])for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
         const a=2*i/n-1,b=2*j/n-1;
         const u=sin(a*PI/2),v=sin(b*PI/2),d=relleno(u*giro,v);
         const x=u*w*.5*(1-(1-v*v)*(.078+.015*sin(9*v+u)+.01*cos(15*v-3*u)));
         const y=v*h*.5*(1-(1-u*u)*(.09+.021*cos(7*u+v)+.007*sin(16*u)));
         const z=cara*d+.013*u*v+.007*sin(4*u+v);
         const dx=(relleno((u-.008)*giro,v)-relleno((u+.008)*giro,v))/(w*.008);
         const dy=(relleno(u*giro,v-.008)-relleno(u*giro,v+.008))/(h*.008);
         const k=(.42-.46*dx+.81*dy)/hypot(dx,dy,1);
         const luz=min(1,(salon ? .766 : .791)+.29*k+.055*v-.162*pow(max(0,-v),5)
           -.095*pow(abs(u*v),6)-.102*(1-d/f)-.07*pow(abs(u*v),3));
         const s=.5+.5*giro*(.82*u+.18*a),t=.5+.5*giro*(.82*v+.18*b);
         // Al apoyar el cojín se comprime la costura inferior.
         const altura=centro[1]+(y*cos(giroFrontal)+x*sin(giroFrontal))*cos(inclinacion)-z*sin(inclinacion);
         const apoyo=max(0,.555-altura);
         const l=punto(x,y+.89*apoyo/(cos(giroFrontal)*cos(inclinacion)),z,s,t,luz*(1-.18*min(1,apoyo/.035)));
         if(i&&j)unir(l,n+1)
       }
     })
   }
   // El contorno de cada panel se prolonga por los cantos redondeados
   // y por la cara opuesta, con un vivo muy fino en el borde del asiento.
   function tapizar(padre,tela,cx,cz,asiento){
     const w=asiento ? .363 : .393,h=asiento ? .36 : .373,d=asiento ? .132 : .081;
     const r=asiento ? .115 : .136,bisel=asiento ? .054 : .059;
     const centro=asiento?[cx,.404,cz]:[cx+.289,.79,cz];
     const angulos=asiento?[-PI/2,-PI/2,0]:[-.107,-PI/2,0];
     pieza(padre,asiento?'Asiento de lunares':'Respaldo de lunares',tela,centro,angulos,(punto,unir)=>{
       const paso=.0205*8,curva=6,recta=8,n=4*(curva+recta);
       const perimetro=4*(w+h-2*r)+2*PI*r;
       const repeticiones=Math.round(perimetro/paso*8)/8;
       function vuelta(escala,radio,z,giro,lateral,coser){
         let longitud=0;
         for(let i=0;i<=n;i++){
           const esquina=Math.floor(i/(curva+recta))%4,k=i%(curva+recta);
           const sx=[1,-1,-1,1][esquina],sy=[1,1,-1,-1][esquina];
           const t=PI*.5*(esquina+min(k/curva,1)),a=max(0,(k-curva)/recta);
           const dx=sx*(w-r)*(esquina%2?1:1-2*a),dy=sy*(h-r)*(esquina%2?1-2*a:1);
           const x=escala*(dx+radio*cos(t)),y=escala*(dy+radio*sin(t));
           const u=x/w,v=y/h;
           const luzNormal=cos(giro),luzLado=sin(giro)*cos(t),luzArriba=sin(giro)*sin(t);
           const borde=asiento?(.19*luzNormal+.081*luzLado+.05*luzArriba):(.09*luzNormal+.085*luzLado+.19*luzArriba);
           const luz=(asiento ? .783 : .805)+borde-.108*pow(max(0,-v),3)
             -.035*u*u-(asiento?.33*max(0,v):.31*exp(-(((v+.67)/.18)**2)));
           const tapa=lateral===null;
           const extra=tapa&&escala===1?bisel*min(giro,PI-giro)-radio+r-bisel:0;
           const s=tapa?(x+extra*cos(t))/paso:longitud/perimetro*repeticiones;
           const q=tapa?(y+extra*sin(t))/paso:lateral/paso;
           const l=asiento
             ?punto(x*(.965-.035*v),y,z,s,q,luz)
             :punto(x*(.896+.104*v),y-.046*u*u*max(0,v),z+.056*u*u,s,q,luz);
           if(i&&coser)unir(l,n+1);
           longitud+=k<curva?r*PI*.5/curva:2*((esquina%2?h:w)-r)/recta
         }
       }
       // Del centro al vivo se mide la tela sobre cada tapa. El canto
       // se corta aparte, siguiendo la longitud de todo el perímetro.
       function curvaBorde(cara,i,lateral,coser){
         const a=i*PI/10,vivo=asiento&&cara>0&&i===3 ? .004 : 0;
         const radio=r-bisel+(bisel+vivo)*sin(a);
         const z=cara*(d-bisel+(bisel+vivo)*cos(a));
         const longitud=cara*(d-bisel+bisel*(PI/2-a));
         vuelta(1,radio,z,cara>0?a:PI-a,lateral?longitud:null,coser)
       }
       for(const cara of [1,-1]){
         for(let i=0;i<=6;i++){
           const f=i/6,panza=(asiento ? .017 : .01)*(1-f*f);
           vuelta(f,r-bisel,(d+panza)*cara,cara>0?0:PI,null,i>0)
         }
         for(let i=1;i<=3;i++)curvaBorde(cara,i,false,true)
       }
       for(let i=3;i<=5;i++)curvaBorde(1,i,true,i>3);
       for(let i=5;i>=3;i--)curvaBorde(-1,i,true,true)
     })
   }
   const amarilla=tela(512,mostaza);
   // Luz de contacto sobre el propio asiento y el respaldo. Las distancias
   // parten del centro de la pieza del sofá que recibe la sombra.
   function apoyo(cara,ancho,alto,horizontal,vertical,intensidad){
     return {cara,sombra(x,y,z){
       const a=horizontal(x,y,z)/ancho,b=vertical(x,y,z)/alto;
       return intensidad*exp(-(a**4+b*b))
     }}
   }
   return {
     baseSalon:apoyo(2,.317,.119,(x,y,z)=>z+.974,x=>x+.092,.48),
     respaldoSalon:apoyo(1,.329,.261,(x,y,z)=>z+.974,(_,y)=>y-.176,.38),
     baseEstudio:apoyo(2,.234,.096,x=>abs(x)-.395,(x,y,z)=>z-.088,.5),
     respaldoEstudio:apoyo(-3,.248,.232,x=>abs(x)-.39,(_,y)=>y-.09,.43),
     salon(padre){
       cojin(padre,amarilla,[-1.655,.818,-.166],[-.256,PI/2+.065,.061],.605,.616,.13)
     },
     pareja(padre,x,z){
       const retales=tela(512,abstracto);
       cojin(padre,retales,[x+.377,.73,z+.087],[-.285,PI-.155,.228],.461,.462,.113,-1);
       cojin(padre,retales,[x-.39,.744,z+.085],[-.26,PI+.115,-.065],.474,.477,.117)
     },
     butaca(padre,x,z){
       const puntos=tela(256,lunares);
       tapizar(padre,puntos,x,z,true);tapizar(padre,puntos,x,z,false)
     }
   }
 }
 return {crear}
})();
