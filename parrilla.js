'use strict';
// Metros, segundos y distancia lateral respecto al eje del circuito.
const Parrilla=(()=>{
 const {sin,cos,abs,min,max,exp,atan2,round,floor}=Math;
 const vueltas=2, ancho=6.9;
 const recorta=(x,a,b)=>min(b,max(a,x));
 // La comprobación es local. No se guarda el texto que escribe la jugadora.
 function acepta(s){
   if(typeof s!=='string'||!/^[0-9]{4}$/.test(s))return false;
   let h=2166136261;
   for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);
   return (h>>>0)===154529568
 }
 function trazado(M){
   const puntos=[[0,0],[0,105],[-33,176],[-115,166],[-153,77],[-245,103],[-303,46],
    [-260,-35],[-149,-49],[-112,-139],[-43,-185],[3,-128],[0,-65]];
   const curva=new M.CatmullRomCurve3(puntos.map(([x,z])=>new M.Vector3(x,0,z)),true);
   curva.arcLengthDivisions=2400;
   const largo=round(curva.getLength()),eje=[];
   const indice=d=>((d%largo)+largo)%largo;
   for(let i=0;i<largo;i++){
     const {x,z}=curva.getPointAt(i/largo),v=curva.getTangentAt(i/largo);
     eje.push({x,z,a:atan2(v.x,v.z)})
   }
   function giro(d,b=6){
     const delta=eje[indice(round(d)+b)].a-eje[indice(round(d)-b)].a;
     return atan2(sin(delta),cos(delta))/(2*b)
   }
   function punto(d,l=0){
     const i=floor(d),u=d-i,p=eje[indice(i)],q=eje[indice(i+1)];
     const a=p.a+atan2(sin(q.a-p.a),cos(q.a-p.a))*u;
     return {x:p.x+(q.x-p.x)*u-l*cos(a),z:p.z+(q.z-p.z)*u+l*sin(a),a}
   }
   return {giro,punto,largo,eje}
 }
 function salida(){
   return {d:-34,l:-2.2,v:0,vl:0,t:0,puesto:5,vuelta:1,meta:false,golpe:0,
     rivales:[-3,-11,-19,-27].map((d,i)=>({d,l:i%2?2.3:-2.3,v:0}))}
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
     const objetivo=49.5-i*1.35-min(10,abs(curva)*505);
     r.v+=recorta(objetivo-r.v,-dt*13,dt*(16.5-i*.45));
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
 return {trazado,salida,paso,acepta,vueltas,ancho}
})();
if(typeof module!=='undefined')module.exports=Parrilla;
