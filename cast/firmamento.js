'use strict';
// Un único plano de la tele. El acercamiento, el enfoque y el papel son de la simulación.
const Firmamento = (() => {
  const {sin,cos,min,max,sqrt,PI,exp,abs,pow} = Math;
  const vuelta=PI*2, cuarto=PI/2;
  const recorta=x=>max(0,min(1,x));
  const mezcla=(a,b,t)=>a+(b-a)*t;
  function suave(x){x=recorta(x);return x*x*(3-2*x)}
  function azar(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
  function capa(w,h=w){
    const c=document.createElement('canvas');
    c.width=Math.round(w);c.height=Math.round(h);
    return c.getContext('2d');
  }
  function punto(c,x,y,r,tinta){
    c.fillStyle=tinta;c.beginPath();c.arc(x,y,r,0,vuelta);c.fill();
  }
  function estrella(c,x,y,r,tinta){
    c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x,y,x+r*.73,y);
    c.quadraticCurveTo(x,y,x,y+r);
    c.quadraticCurveTo(x,y,x-r*.73,y);
    c.quadraticCurveTo(x,y,x,y-r);
    c.fillStyle=tinta;c.fill();
  }
  function brillo(color){
    const c=capa(128),g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [d,a] of [[0,'ff'],[.11,'bf'],[.23,'65'],[.5,'1c'],[1,'00']])g.addColorStop(d,color+a);
    c.fillStyle=g;c.fillRect(0,0,128,128);
    return c.canvas;
  }
  const luz=brillo('#ffaf3d'),fria=brillo('#609eff'),blanca=brillo('#e2e8ff');
  function halo(c,img,x,y,r){c.drawImage(img,x-r,y-r,2*r,2*r)}

  // Fondo prerenderizado. Las nubes, la arena y las estrellas lejanas no se recalculan por fotograma.
  function nubes(w,h){
    const a=azar(126),datos=Float32Array.from({length:65536},a);
    const c=capa(w,h),pixels=c.createImageData(w,h),pix=pixels.data;
    function ruido(x,y){
      const X=Math.floor(x),Y=Math.floor(y),t=suave(x-X),s=suave(y-Y);
      const i=(X&255)+((Y&255)<<8);
      return mezcla(mezcla(datos[i],datos[(i+1)&65535],t),
        mezcla(datos[(i+256)&65535],datos[(i+257)&65535],t),s);
    }
    const tonos=[[0,3,7,23],[.28,12,24,57],[.47,23,50,94],[.56,77,69,126],
      [.63,171,94,129],[.69,245,151,108],[.73,255,194,128],[1,51,26,52]];
    let i=0,j=1;
    for(let y=0;y<h;y++){
      const v=y/h;
      if(v>tonos[j][0])j++;
      const l=tonos[j-1],r=tonos[j],f=(v-l[0])/(r[0]-l[0]);
      const rojo=mezcla(l[1],r[1],f),verde=mezcla(l[2],r[2],f),azul=mezcla(l[3],r[3],f);
      for(let x=0;x<w;x++){
        const u=x/w,X=(x-w*.5)/h;
        let z=0,m=1.6;
        for(let k=0;k<6;k++){
          z+=(ruido((X+3)*m,v*m*1.5)-.5)*pow(.61,k);
          m*=2.15;
        }
        const nube=v-.275+X*.48+z*.098;
        const intensidad=exp(-19*nube*nube)*max(0,.39+z)*suave((.64-v)*4);
        const violeta=suave(.84-u+z*.5);
        const aire=(a()-.5)*3+z*13*suave(v*3);
        const borde=.99-.29*pow(2*u-1,2);
        const sol=exp(-58*pow(v-.695,2)-7*pow(u-.55,2));
        pix[i++]=borde*(rojo+aire+intensidad*(19+violeta*44)+sol*49);
        pix[i++]=borde*(verde+aire+intensidad*(57-violeta*26)+sol*33);
        pix[i++]=borde*(azul+aire+intensidad*87+sol*4);
        pix[i++]=255;
      }
    }
    c.putImageData(pixels,0,0);
    return c.canvas;
  }

  function paisaje(w,h,escala,reyes){
    const c=capa(w*escala,h*escala),a=azar(6217),s=min(w,h);
    c.scale(escala,escala);
    const k=430/max(w,h);
    c.drawImage(nubes(Math.ceil(w*k),Math.ceil(h*k)),0,0,w,h);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<3550;i++){
      const x=a()*w,y=i<1850?h*.67*a():h*(.275+(a()+a()+a()-1.5)*.24)-.48*(x-w*.5);
      if(y<0||y>h*.64)continue;
      const r=.2+pow(a(),7)*.00186*s;
      c.globalAlpha=(.28+a()*.65)*suave((.65-y/h)*6)*(i<1850?1:.49);
      if(r>.0014*s)halo(c,fria,x,y,r*6);
      punto(c,x,y,r,a()<.22?'#ffe3bd':'#d4defa');
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    // El motivo original de la espera de Cast se mantiene íntegro en el centro.
    const alto=min(w*150/440,h*.558),ancho=alto*440/150;
    const base=h*.702,top=base-alto*.38;
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(0,h);
      for(let j=0;j<=170;j++){
        const u=j/170;
        const forma=.02*sin(u*13+2*i)+.008*sin(u*33)+.008*a()+.012*sin(u*65+i);
        const y=base+h*(.029*i-.024+forma-.067*pow(2*u-1,2));
        c.lineTo(u*w,y);
      }
      c.lineTo(w,h);c.fillStyle=['#7b4d7590','#533e68','#332b52'][i];c.fill();
    }
    c.fillStyle='#0c1124';c.fillRect(0,top+alto*.89,w,h);
    if(reyes.naturalWidth){
      // Estirar únicamente las dunas laterales y mantener la escala de los tres Reyes.
      const tira=capa(1760,600),centro=ancho*.6,borde=(w-centro)/2;
      tira.drawImage(reyes,0,0,1760,600);
      c.drawImage(tira.canvas,0,0,352,600,0,top,borde+.65,alto);
      c.drawImage(tira.canvas,352,0,1056,600,borde,top,centro,alto);
      c.drawImage(tira.canvas,1408,0,352,600,w-borde-.65,top,borde+.65,alto);
      c.fillRect(0,top+alto*.94,w,h);
    }
    const sombra=c.createLinearGradient(0,base,0,h);
    sombra.addColorStop(0,'#060a1b00');sombra.addColorStop(.52,'#070d2559');sombra.addColorStop(1,'#040713ee');
    c.fillStyle=sombra;c.fillRect(0,base,w,h-base);
    return c.canvas;
  }

  // El índice de cada orificio es su posición en el volante, con la luna a la derecha.
  // Las coordenadas de la cartulina se expresan con la luna arriba, antes del giro.
  const paso=.182;
  const huecos=[[-2,-2],[0,1],[1,-1],[2,0]];
  const tabla=['58132','32968','17495','86342','95617'];
  function visibles(giro,atlas){
    const mapa=atlas?.tabla||tabla;
    const g=((giro%4)+4)%4;
    const lectura=huecos.map(([x,y])=>{
      for(let i=0;i<g;i++)[x,y]=[-y,x];
      return {y,n:mapa[y+2][x+2]};
    });
    // El primer ensayo (cifras sin etiquetas) conserva la lectura de arriba abajo.
    if(!atlas?.tabla)lectura.sort((a,b)=>a.y-b.y);
    return lectura.map(q=>q.n).join('');
  }

  function numero(c,x,y,orden){
    c.save();
    c.translate(x,y);
    c.rotate(-cuarto);
    // La chapa queda fuera del recorte, unida al aro por un trazo fino.
    c.fillStyle='#edc579';c.fillRect(-94,-2,20,4);
    c.translate(-127,0);
    punto(c,0,0,46,'#10131c');
    punto(c,0,0,43,'#e4b66a');
    punto(c,0,0,39,'#171520');
    const tinta=c.createLinearGradient(-18,-35,16,36);
    tinta.addColorStop(0,'#ffefbb');tinta.addColorStop(1,'#eebe70');
    punto(c,0,0,36,tinta);
    c.fillStyle='#171526';c.font='bold 54px system-ui, sans-serif';
    c.textAlign='center';c.textBaseline='alphabetic';
    const cifra=String(orden),m=c.measureText(cifra);
    c.fillText(cifra,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
      (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    c.restore();
  }

  function recortar(numerada){
    const c=capa(1000),a=azar(429);
    c.translate(500,500);
    const negro=c.createLinearGradient(-500,-500,395,500);
    ['#222332','#11131e','#141521','#0b0c13'].forEach((col,i)=>negro.addColorStop(i/3,col));
    c.fillStyle=negro;c.fillRect(-500,-500,1000,1000);
    const papel=c.getImageData(0,0,1000,1000);
    for(let i=0;i<papel.data.length;i+=4){
      const v=12*(a()-.5);
      for(let k=0;k<3;k++)papel.data[i+k]+=v;
    }
    c.putImageData(papel,0,0);
    const oro=c.createLinearGradient(-500,-500,480,250);
    ['#a47742','#fbe3a2','#b6834d','#ffe4a2','#ae7c3e'].forEach((color,i)=>oro.addColorStop(i/4,color));
    c.strokeStyle=oro;c.fillStyle=oro;c.lineWidth=2.8;
    c.strokeRect(-475,-475,950,950);
    for(let i=0;i<4;i++){
      c.save();c.rotate(cuarto*i);
      c.beginPath();
      c.moveTo(-382,-458);c.lineTo(-458,-458);c.lineTo(-458,-382);
      c.moveTo(-330,-458);c.lineTo(-364,-458);
      c.moveTo(-458,-330);c.lineTo(-458,-364);
      c.stroke();
      estrella(c,-452,-452,20,oro);
      c.restore();
    }
    // Pequeña luna impresa en el canto que orienta la lectura.
    c.fillStyle='#151623';c.fillRect(-76,-482,152,34);
    c.save();c.translate(0,-441);c.rotate(-.53);
    c.beginPath();c.arc(0,0,43,-.945,PI+.945);
    c.bezierCurveTo(-41,26,41,26,25.2,-34.9);
    c.fillStyle=oro;c.fill();
    estrella(c,2,-23,14,oro);
    c.restore();
    for(const i of [-1,1]){
      estrella(c,i*74,-475,11,oro);punto(c,i*60,-440,3.8,oro);
    }
    c.globalAlpha=.58;
    for(let i=0;i<125;i++){
      const x=a()*856-428,y=a()*792-396;
      if(huecos.some(([u,v])=>Math.hypot(u*182-x,v*182-y)<98)||Math.hypot(x,y)<105)continue;
      if(a()<.15)estrella(c,x,y,7+a()*6,oro);
      else punto(c,x,y,1+a()*2,oro);
    }
    c.globalAlpha=1;
    c.beginPath();c.arc(0,0,61,0,vuelta);c.lineWidth=1.5;c.stroke();
    for(let i=0;i<16;i++){
      c.rotate(PI/8);
      c.beginPath();c.moveTo(0,-52);c.lineTo(0,i%2?-47:-43);c.stroke();
    }
    c.save();c.rotate(PI/4);estrella(c,0,0,40,oro);c.restore();
    estrella(c,0,0,79,oro);punto(c,0,0,7,'#161723');
    for(const [i,[u,v]] of huecos.entries()){
      const x=u*paso*1000,y=v*paso*1000;
      if(numerada)numero(c,x,y,i+1);
      c.beginPath();c.arc(x,y,74,0,vuelta);c.lineWidth=2.4;c.stroke();
      c.save();c.globalCompositeOperation='destination-out';punto(c,x,y,66,'#000');c.restore();
      c.beginPath();c.arc(x,y,67,0,PI);c.strokeStyle='#ffffff3d';c.stroke();c.strokeStyle=oro;
    }
    return c.canvas;
  }

  function montar(canvas,reyes,atlas){
    const mapa=atlas?.tabla||tabla;
    const c=canvas.getContext('2d',{alpha:false}),papel=recortar(!!atlas);
    let w,h,ratio,fondo,lado,cx,cy,alto,ancho,centro,panorama;
    const a=azar(781);
    const titilan=Array.from({length:135},()=>[a(),a()*.602,.2+a()*.8,a()*vuelta]);
    const soles=Array.from({length:25},(_,i)=>{
      const x=i%5-2,y=Math.floor(i/5)-2;
      return {x,y,n:mapa[y+2][x+2],inicio:.33+a()*.8,viaje:1.75+a()*.95,
        angulo:i*2.39996,radio:.62+.46*a(),fase:a()*vuelta};
    });
    function medir(){
      w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
      ratio=min(window.devicePixelRatio||1,3,sqrt(2400000/(w*h)));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      panorama=w/h>=1.4;
      centro={x:w*.5,y:h*(panorama?.331:.357)};
      lado=min(w*.35,h*.292);
      ancho=panorama?min(h*.775,w*.457):min(w*.88,h*.58,615);
      alto=panorama?h*.5:h*.438;
      if(!panorama&&h<680)alto=h*.414;
      fondo=paisaje(w,h,ratio,reyes);
    }
    medir();
    if(!reyes.complete)reyes.addEventListener('load',medir,{once:true});
    const observador=new ResizeObserver(medir);observador.observe(canvas);

    function lucero(x,y,r,intensidad=1){
      c.save();c.globalAlpha=intensidad;
      halo(c,luz,x,y,r*3.1);
      halo(c,blanca,x,y,r*.75);
      c.save();c.translate(x,y);c.rotate(PI/4);
      estrella(c,0,0,r*.57,'#ffecab');
      c.restore();estrella(c,x,y,r,'#fffdf0');c.restore();
    }
    function cometa(t){
      if(t<0||t>1)return;
      const x=w*(.95-t*.9),y=h*(.055+.29*t);
      const cola=c.createLinearGradient(x,y,x+w*.24,y-h*.0773);
      cola.addColorStop(0,'#ffefa9');cola.addColorStop(1,'#a2b9ff00');
      c.save();c.globalAlpha=sin(PI*t);
      c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.24,y-h*.0773);
      c.lineWidth=min(w,h)*.002;c.strokeStyle=cola;c.stroke();
      lucero(x,y,min(w,h)*.011,sin(PI*t));c.restore();
    }
    function posicion(q,t){
      const f=suave(t);
      const r=q.radio*(1-f);
      const ang=q.angulo+.94*f;
      return [centro.x+.46*w*r*cos(ang)+q.x*paso*lado*f,
        centro.y+.274*h*r*sin(ang)+q.y*paso*lado*f];
    }
    function agrupar(t,ahora){
      for(const q of soles){
        const p=recorta((t-q.inicio)/q.viaje);
        const [x,y]=posicion(q,p);
        if(p>0&&p<1){
          const cola=c.createLinearGradient(x,y,...posicion(q,p-.21));
          cola.addColorStop(0,'#ffebb2');cola.addColorStop(.4,'#ffbe5a94');cola.addColorStop(1,'#ff9b3300');
          c.strokeStyle=cola;c.lineWidth=max(.95,lado*.008);c.beginPath();c.moveTo(x,y);
          for(let j=1;j<=16;j++)c.lineTo(...posicion(q,p-.014*j));
          c.stroke();
          for(let j=1;j<=10;j++){
            const [px,py]=posicion(q,p-.026*j);
            c.globalAlpha=.54*sin(p*PI)*(1-j*.081);
            punto(c,px+sin(j*3.3+q.fase)*j,py+cos(j*11+q.fase)*j,.006*lado,'#ffc986');
          }
          c.globalAlpha=1;
        }
        const pulso=.91+.09*sin(ahora*2.12+q.fase);
        const reposo=.6+.4*suave(t-.15);
        const salida=1-suave((t-3.66)/.66);
        lucero(x,y,lado*(.039+.026*sin(p*PI))*pulso*reposo,pulso*salida);
      }
    }
    function marco(l,op){
      c.save();c.translate(cx,cy);c.scale(l,l);
      c.strokeStyle='#ffcb73';c.lineWidth=.0022;c.globalAlpha=op*.38;
      c.strokeRect(-.5,-.5,1,1);
      for(let j=0;j<4;j++){
        c.rotate(cuarto);
        c.globalAlpha=op*.88;c.lineWidth=.003;
        c.beginPath();c.moveTo(-.52,-.432);c.lineTo(-.52,-.52);c.lineTo(-.432,-.52);c.stroke();
        estrella(c,-.52,-.52,.025,'#ffde8e');
      }
      c.restore();
    }
    function cuadricula(t,ahora,l,z,fin){
      const nace=suave((t-3.66)/.66),foco=suave((z-.04)/.85),op=1-suave(fin/.55);
      if(!nace||!op)return;
      marco(l,nace*(.07+.93*foco)*op);
      c.font=(l*.098)+'px Fra,Georgia,serif';c.textAlign='center';c.textBaseline='middle';
      for(const q of soles){
        const x=cx+q.x*paso*l, y=cy+q.y*paso*l;
        const parpadeo=.91+.09*sin(ahora*2.12+q.fase);
        c.save();c.globalAlpha=nace*op*(.62-.32*foco)*parpadeo;
        halo(c,luz,x,y,l*.11);
        c.globalAlpha=nace*op*(.22+.78*foco);
        if(atlas){
          atlas.dibujar(c,q.n,x,y,l*.127);
        }else{
          c.fillStyle='#ffe3a1';c.shadowColor='#ffad37';c.shadowBlur=ratio*l*(.03-.022*foco);
          c.fillText(q.n,x,y+.002*l);
        }
        c.restore();
        lucero(x,y,l*.047*parpadeo,nace*op*(1-foco)*parpadeo);
      }
    }

    function pintar({tiempo:t,zoom:z,papel:b,giro,fin,ahora}){
      if(!fondo||!w||!h)return;
      const l=mezcla(lado,ancho,z);
      const escala=l/lado,s=min(w,h);
      cx=mezcla(centro.x,w*(panorama?.435:.5),z);
      cy=mezcla(centro.y,alto,z);
      c.setTransform(ratio,0,0,ratio,0,0);
      c.save();c.translate(cx,cy);c.scale(escala,escala);c.translate(-centro.x,-centro.y);
      c.drawImage(fondo,0,0,w,h);
      c.globalCompositeOperation='lighter';
      for(const [u,v,r,p] of titilan){
        c.globalAlpha=(.51+.39*sin(p+ahora*r*2))*suave((.64-v)*8);
        const x=w*u,y=v*h;
        halo(c,fria,x,y,r*s*.014);estrella(c,x,y,r*s*.006,'#fff5cd');
      }
      c.globalAlpha=1;
      if(z<1){
        cometa((ahora+5.8)%10/1.5);
        const destello=exp(-pow((t-.52)/.36,2));
        const op=1-suave(t/1.8);
        const r=s*(.05+.005*sin(2*ahora)+destello*.067);
        lucero(w*.50,h*.252,r,op);
        if(op>0)lucero(w*.50,h*.252,r*1.9,op*.18);
      }
      c.globalCompositeOperation='source-over';
      if(t<4.32){
        c.save();
        agrupar(t,ahora);
        if(t>3.32)lucero(centro.x,centro.y,.64*lado,.34*sin(PI*(t-3.32)));
        c.restore();
      }
      c.restore();
      if(z>0){
        c.fillStyle='rgba(2,7,23,'+z*.44+')';c.fillRect(0,0,w,h);
      }
      cuadricula(t,ahora,l,z,fin);
      if(b>0){
        c.save();c.translate(cx,cy+(1-b)*(h-cy+l*.78));c.rotate(giro*cuarto-(1-b)*.17);
        c.scale(1+(1-b)*.15,1+(1-b)*.15);
        c.shadowBlur=l*.032*ratio;c.shadowColor=atlas?'#01010571':'#010105cc';c.shadowOffsetY=l*.014*ratio;
        c.drawImage(papel,-l/2,-l/2,l,l);
        c.restore();
      }
      if(fin>0){
        c.globalCompositeOperation='lighter';
        for(const q of soles){
          const k=suave(fin/1.4);
          const x=cx+q.x*paso*l+w*.91*k*cos(q.angulo),y=cy+q.y*paso*l+h*.91*k*sin(q.angulo);
          lucero(x,y,l*.082,1-k);
        }
        c.globalCompositeOperation='source-over';
      }
    }
    const coordenadas=(x,y)=>[(x-cx)/ancho,(y-cy)/ancho];
    return {pintar,coordenadas};
  }
  return {montar,visibles,suma:g=>((g%4)+4)%4};
})();
