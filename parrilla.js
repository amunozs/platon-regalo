'use strict';
// Metros, segundos y distancia lateral respecto al eje del circuito.
const Parrilla=(()=>{
 const {sin,cos,abs,min,max,exp,atan2,round,floor}=Math;
 const vueltas=1, ancho=6.9;
 // Orden de salida. La presentación recorre estos cajones desde el Renault hasta la pole.
 const pilotos=[
   {sigla:'BOR',casco:0x69eb87,nombre:'Gabriel',apellido:'Bortoleto',equipo:'Audi',pais:'Brasil',bandera:'br',color:0xc2c8ce,franja:0xf53823},
   {sigla:'COL',casco:0x78dcff,nombre:'Franco',apellido:'Colapinto',equipo:'Alpine',pais:'Argentina',bandera:'ar',color:0x1688dd,franja:0xff87c5},
   {sigla:'VER',casco:0xf8eadd,nombre:'Max',apellido:'Verstappen',equipo:'Red Bull',pais:'Países Bajos',bandera:'nl',color:0x243b80,franja:0xffcc30},
   {sigla:'HAM',casco:0xffe43f,nombre:'Lewis',apellido:'Hamilton',equipo:'Ferrari',pais:'Reino Unido',bandera:'gb',color:0xe72740,franja:0xffedcd},
   {sigla:'NOR',casco:0xccfe17,nombre:'Lando',apellido:'Norris',equipo:'McLaren',pais:'Reino Unido',bandera:'gb',color:0xff8818,franja:0x222940},
   {sigla:'ALO',nombre:'Magic',apellido:'Alonso',equipo:'Renault 2005',pais:'España',bandera:'es',color:0x218edc,franja:0xffcf18}
 ];
 const alonso=pilotos.at(-1);
 const cajones=pilotos.map((piloto,i)=>({piloto,d:-3-i*31/(pilotos.length-1),l:i%2?2.3:-2.3}));
 const recorta=(x,a,b)=>min(b,max(a,x));
 // La comprobación es local. No se guarda el texto que escribe la jugadora.
 function acepta(s){
   if(typeof s!=='string'||!/^[0-9]{4}$/.test(s))return false;
   let h=2166136261;
   for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);
   return (h>>>0)===154529568
 }
 function trazado(M){
   // La distancia del simulador se mide en unidades de coche. Los puntos
   // del recorrido están en la misma planta y a las mismas alturas que la casa.
   const escala=78;
   const hitos={},nodos=[];
   function tramo(nombre,...puntos){
     hitos[nombre]=nodos.length;
     for(const [x,z,y=.009]of puntos)nodos.push(new M.Vector3(x,y,z))
   }
   tramo('balda',[5.255,2.52,2.415],[5.255,2.19,2.415],[5.255,1.77,2.415],[5.255,1.46,2.411]);
   tramo('libros',[5.244,1.09,2.342],[5.163,.69,2.18],[4.99,.362,1.965],
     [4.67,.223,1.774],[4.382,.366,1.599],[4.368,.681,1.427],
     [4.562,.946,1.26],[4.708,1.253,1.073]);
   tramo('mesa',[4.736,1.573,.928],[4.721,1.879,.898],[4.74,2.184,.898],
     [4.67,2.445,.898],[4.446,2.558,.89]);
   tramo('bajada',[4.147,2.56,.837],[3.768,2.53,.705],[3.451,2.313,.547],
     [3.345,1.926,.388],[3.449,1.478,.209],[3.678,1.013,.061]);
   tramo('estudio',[3.777,.568],[3.648,.094],[3.348,-.452],[3.398,-1.06],[3.551,-1.53],
     [3.343,-1.86],[3.199,-2.289],[3.166,-2.808]);
   tramo('puerta',[3.146,-3.279],[3.029,-3.627],[2.745,-3.829]);
   tramo('pasillo',[2.239,-3.895],[1.258,-3.895],[.167,-3.895],[-.53,-3.887]);
   tramo('salon',[-.929,-3.723],[-1.126,-3.337],[-1.132,-2.855],[-.977,-2.408],[-.583,-2.13]);
   tramo('sillas',[-.05,-1.967],[.428,-1.851],[.826,-1.838],[1.042,-1.659],
     [1.124,-1.29],[1.056,-.968],[.801,-.806],[.259,-.77],[-.285,-.84],[-.825,-.765]);
   tramo('sofa',[-1.204,-.473],[-1.421,-.035],[-1.49,.564],[-1.491,1.319],[-1.482,1.983]);
   tramo('ventana',[-1.397,2.323],[-1.118,2.517],[-.692,2.554],[-.077,2.546],[.334,2.425],[.583,2.105]);
   tramo('recta',[.64,1.694],[.64,1.055],[.64,.507],[.64,.184]);
   const curva=new M.CatmullRomCurve3(nodos,false,'centripetal');
   curva.arcLengthDivisions=(nodos.length-1)*60;
   const dist=curva.getLengths(),origen=34;
   const largo=round(dist.at(-1)*escala)-origen,eje=[];
   for(const nombre in hitos)hitos[nombre]=round(dist[hitos[nombre]*60]*escala)-origen;
   const indice=d=>recorta(d+origen,0,largo+origen);
   for(let i=0;i<=largo+origen;i++){
     const u=i/(largo+origen);
     const v=curva.getTangentAt(u),p=curva.getPointAt(u).multiplyScalar(escala);
     eje.push({x:p.x,y:p.y,z:p.z,a:atan2(v.x,v.z),inclinacion:-Math.asin(v.y)})
   }
   function giro(d,b=6){
     const delta=eje[indice(round(d)+b)].a-eje[indice(round(d)-b)].a;
     return atan2(sin(delta),cos(delta))/(2*b)
   }
   function punto(d,l=0){
     const i=floor(d),u=d-i,p=eje[indice(i)],q=eje[indice(i+1)];
     const a=p.a+atan2(sin(q.a-p.a),cos(q.a-p.a))*u;
     const extra=d-recorta(d,-origen,largo);
     return {x:p.x+(q.x-p.x)*u-l*cos(a)+extra*sin(a),z:p.z+(q.z-p.z)*u+l*sin(a)+extra*cos(a),
       y:p.y+(q.y-p.y)*u,a,inclinacion:p.inclinacion+(q.inclinacion-p.inclinacion)*u}
   }
   return {giro,punto,largo,eje,hitos,escala}
 }
 function salida(){
   const autos=cajones.map(c=>({...c,v:0}));
   return {...autos.pop(),vl:0,t:0,puesto:pilotos.length,vuelta:1,meta:false,golpe:0,rivales:autos}
 }
 function paso(p,pista,dir,freno,dt){
   if(p.meta)return;
   const {giro,largo}=pista;
   p.t+=dt;
   p.golpe=max(0,p.golpe-dt);
   // Acelerador automático. El volante compensa la deriva exterior en curva.
   const fuera=abs(p.l)>ancho-.35;
   const tope=freno?14:fuera?21:55;
   p.v+=recorta(tope-p.v,-dt*(freno?34:27),dt*(18-.165*p.v));
   const deriva=recorta(giro(p.d,10)*p.v*p.v*.124,-12,12);
   const lateral=dir*min(14,p.v*.51)+deriva;
   p.vl+=(lateral-p.vl)*(1-exp(-8*dt));
   p.l+=p.vl*dt;
   if(abs(p.l)>8.45){
     p.l=Math.sign(p.l)*8.45;p.vl=0;
     if(!p.golpe&&p.v>19){p.v*=.69;p.golpe=.47}
   }
   const anterior=p.d;
   p.d+=p.v*dt;
   for(let i=0;i<p.rivales.length;i++){
     const r=p.rivales[i],curva=giro(r.d+11,13);
     // Un poco más de ritmo desde la salida y menos pérdida en curva.
     const objetivo=52-i*1.25-min(9,abs(curva)*475);
     r.v+=recorta(objetivo-r.v,-dt*13,dt*(19-i*.5));
     const meta=-curva*115+sin(r.d*.023+i*3.7)*1.6;
     if(abs(p.d-r.d)>5.5)r.l+=recorta(meta-r.l,-dt*2,dt*2);
     r.d+=r.v*dt;
     // Los rivales se apartan al doblar. Sólo penaliza golpear por detrás.
     const separacion=r.d-p.d;
     if(abs(separacion)<4.65&&abs(p.l-r.l)<1.9){
       if(separacion>0&&p.v>r.v){
         p.d=min(p.d,r.d-4.65);
         if(!p.golpe){p.v=r.v*.75;p.golpe=.68}
       }else{
         const lado=p.l<r.l?-1:1;
         r.l=recorta(p.l-lado*1.9,-6,6)
       }
     }
   }
   p.puesto=1+p.rivales.filter(r=>r.d>p.d).length;
   p.vuelta=recorta(1+floor(p.d/largo),1,vueltas);
   if(p.d>=vueltas*largo){
     p.t-=dt*(p.d-vueltas*largo)/(p.d-anterior);
     p.meta=true
   }
 }
 return {trazado,salida,paso,acepta,vueltas,ancho,pilotos,alonso,cajones}
})();
if(typeof module!=='undefined')module.exports=Parrilla;
