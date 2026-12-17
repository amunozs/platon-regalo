'use strict';
// Ensayo de las dos pistas físicas. La vista del piloto y la maqueta no acceden a la partida.
function crearCabina({atlas,poco,campana,final,motor}){
  const $=id=>document.getElementById(id);
  const {min,max,sin,cos,PI}=Math;
  const suave=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
  const box=$('garaje'),puesto=$('puesto'),vitrina=$('vitrina'),aviso=$('aviso');
  const lienzo=$('maqueta'),pista=$('recta');
  const leds=[],casillas=[];
  const clave=Firmamento.visibles(1,atlas)+atlas.bajo;
  let cadena='',fallo=false,marcha=false,inicio=0,fotograma;
  let vista,accion=null,angulo=0,objetivo=0,desde=0,inspeccionado=false;
  const momento=()=>performance.now()/1000;

  // Amanecer desde el asiento. Los cinco semáforos se encienden al dar el contacto.
  function recta(encendidas=0){
    const w=pista.clientWidth,h=pista.clientHeight;
    if(!w||!h)return;
    const d=min(devicePixelRatio||1,2.5,Math.sqrt(2140000/w/h));
    const g=pista.getContext('2d',{alpha:false});
    pista.width=Math.round(w*d);pista.height=Math.round(h*d);
    g.scale(d,d);
    let semilla=183;
    const azar=()=>((semilla=(1664525*semilla+1013904223)>>>0)/4294967296);
    const ancho=w/h>=1.2;
    const tam=ancho?min(.65*w,1.05*h,930):min(w*1.02,(h<=650?.7:.77)*h,730);
    const ruedaY=ancho?.89*h-.65*tam:h-(h<651?120:148)-.65*tam;
    const fuga=ancho?min(.225*h,ruedaY+.08*h):min(.37*h,max(.164*h,ruedaY-.104*h));
    const u=min(w*.5,h*(ancho?.58:.46)),cx=w/2;
    function grad(x,y,x1,y1,...color){
      const pintura=g.createLinearGradient(x,y,x1,y1);
      color.forEach((v,i)=>pintura.addColorStop(i/(color.length-1),v));
      return pintura;
    }
    function caja(x,y,a,b,color){g.fillStyle=color;g.fillRect(x,y,a,b)}
    function linea(c,r,...p){
      g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      if(r){g.strokeStyle=c;g.lineWidth=r;g.stroke()}else{g.fillStyle=c;g.fill()}
    }
    function circulo(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
    function foco(x,y,r,c){
      const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');
      caja(x-r,y-r,2*r,2*r,f);
    }
    caja(0,0,w,h,grad(0,0,0,fuga,'#050e24','#243f76','#a76888','#ffba64'));
    for(let i=0;i<215;i++)circulo(w*azar(),fuga*(.03+.77*azar()),azar()*.98,'#fffae39c');
    foco(cx+.23*u,fuga-.128*u,.64*u,'#ff8e388c');
    circulo(cx+.23*u,fuga-.105*u,.074*u,'#ffe99c');
    for(let j=0;j<2;j++){
      const p=[-2,fuga];
      for(let x=0;x<w+10;x+=8)p.push(x,fuga-u*(.087-j*.05+.022*azar()+.024*sin(x/u*8+2*j)));
      linea(j?'#443349':'#84425c',0,...p,w,fuga);
    }
    for(let i=0;i<78;i++){
      const x=w*azar(),y=fuga-(.03+.08*azar())*u;
      caja(x,y,2+.034*u,fuga-y,'#2a2a3d');
      caja(x+1,y+2,1.5,1.5,'#ffb05a');
    }
    caja(0,fuga,w,h,grad(0,fuga,0,fuga+.65*u,'#886676','#283244','#111b2c','#080b14'));
    g.save();g.translate(cx,fuga);g.scale(u,u);
    for(const signo of [-1,1]){
      g.save();g.scale(signo,1);
      linea('#1b263b',0,.19,0,2.8,-1.02,2.8,.46);
      linea('#101827',0,.19,-.02,2.6,-1.16,2.6,-1);
      linea('#b3c9e6',.007,.19,-.023,2.6,-1.16);
      for(let i=0;i<520;i++){
        const d0=azar()*2.36;
        caja(.21+d0,-.013-d0*.36*azar(),.014*d0,.011*d0,['#f6bb5c','#d9deff','#5b80b1','#cf5b62'][i%4]);
      }
      linea('#3d5170',0,.12,0,2.6,-.17,2.6,.54);
      for(let j=0;j<4;j++)linea('#c8d6ed8f',.004,.12,0,2.6,-.16+.124*j);
      linea('#fee8bd',.009,.12,0,2.6,.63);
      linea('#d8e0e9',0,.093,0,.19,0,2.8,1.13,2.8,1.26);
      for(let j=0;j<9;j++){
        const a=.024*1.74**j,b=a*1.34;
        linea('#d04338',0,.19+a,.43*a,.095+a,.47*a,.095+b,.47*b,.19+b,.43*b);
      }
      for(const d0 of [.1,.21,.42,.8,1.48]){
        const x=.14+d0,y=-.052-d0*.45;
        linea('#182239',.005+d0*.012,x,d0*.12,x,y,x-.088*d0,y);
        for(let i=0;i<6;i++){
          const px=x-.068*d0+i*d0*.025;
          circulo(px,y,.009*d0,'#fffcdd');
          foco(px,y,.088*d0,'#fff5b47c');
        }
      }
      g.restore();
    }
    // Panel de salida al fondo de la recta.
    const k=min(1,fuga/u/.47);
    g.save();g.scale(k,k);
    for(const dir of [-1,1]){
      caja(dir*.453-.009,-.322,.018,.39,'#101d2c');
      caja(dir*.453-.004,-.322,.006,.39,'#576479');
    }
    caja(-.507,-.368,1.014,.116,'#08172c');
    caja(-.507,-.368,1.014,.006,'#70bcff');
    caja(-.507,-.258,1.014,.006,'#f8cd4c');
    for(const x of [-.474,.355]){
      for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2===0)caja(x+.021*i,-.352+.021*j,.021,.021,'#d7e4ff');
    }
    g.textAlign='center';g.textBaseline='middle';
    g.save();g.scale(.001,.001);g.font='italic 900 73px sans-serif';g.fillStyle='#ffecb1';g.fillText('VALLECAS',0,-305);g.restore();
    for(let i=0;i<5;i++){
      let x=(i-2)*.074;
      caja(x-.034,-.25,.068,.134,'#0c1826');
      for(const y of [-.208,-.151]){
        circulo(x,y,.025,encendidas>i?'#ff3323':'#49212c');
        if(encendidas>i)foco(x,y,.083,'#ff3112e0');
      }
    }
    g.restore();
    g.restore();
    // Morro, suspensiones y neumáticos delante del volante.
    const escala=ancho?max(w*.49,u):w*.6;
    g.save();g.translate(cx,fuga+u*.16);g.scale(escala,min(escala,h*.83));
    for(const signo of [-1,1]){
      g.save();g.scale(signo,1);
      for(const dy of [.06,.21,.31])linea('#030714',.035,.13,.51,.89,dy);
      g.beginPath();g.roundRect(.60,-.036,.365,.83,.078);
      g.fillStyle=grad(.59,0,.97,0,'#070d1d','#394458','#171c29','#080c17','#212c41');g.fill();
      g.lineWidth=.009;g.strokeStyle='#070b11';g.stroke();
      for(let j=0;j<4;j++){
        const x=.68+.067*j;
        linea('#000817',.012,x,-.025,x,.66);linea('#50566a',.003,x+.009,-.027,x+.009,.44);
      }
      linea('#f8cdaa',.009,.61,.038,.625,.007,.66,-.02,.91,-.02);
      g.restore();
    }
    linea(grad(-.39,0,.39,0,'#004174','#0095de','#69d6fc','#067cd4','#002b64'),0,-.62,1,-.143,.085,-.073,.028,.073,.028,.143,.085,.62,1);
    linea('#ffca21',0,-.215,1,-.049,.032,.049,.032,.215,1);
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      linea(grad(0,.15,0,1,'#58ccff','#0167b6','#002b72'),0,.22,.71,.44,.28,1.12,.08,1.14,1.05,.17,1.27);
      linea('#ffd226',.047,.18,.84,.49,.35,1.12,.156);
      g.restore();
    }
    g.restore();
    caja(0,ruedaY,w,h,grad(0,ruedaY,0,h,'#03091500','#050b17cb','#040914','#040915'));
  }

  // La etiqueta se proyecta en el plano del suelo del coche. Solo se ve por debajo.
  function pintarCoche(a){
    if(!lienzo.clientWidth)return;
    if(!vista)vista=crearRenault(lienzo);
    const {cam,raiz,render,coche}=vista;
    const w=lienzo.clientWidth,h=lienzo.clientHeight;
    const d=min(2.6,Math.sqrt(1050000/(w*h)));
    const W=Math.round(w*d),H=Math.round(h*d);
    if(lienzo.width!==W||lienzo.height!==H)render.resize(W,H);
    cam.fov=27;cam.aspect=W/H;cam.updateProjectionMatrix();
    const vertical=W/H<1.12;
    // La longitud del chasis sigue el eje Z, de modo que el giro ocurre sobre el morro.
    raiz.rotation.set(1.05+(PI/2-1.05)*a,0,(vertical?-.12:.5*PI-.25)*(1-a)+(vertical?0:.5*PI)*a,'ZXY');
    raiz.rotateZ(PI*a);
    // Encuadrar el morro y las ruedas también durante los ángulos intermedios.
    coche.updateWorldMatrix(true,false);
    const puntos=coche.geometry.attributes.position,p=new THREE.Vector3();
    const f=1.075/Math.tan(PI*cam.fov/360);
    let distancia=0;
    for(let i=0;i<puntos.count;i++){
      p.fromBufferAttribute(puntos,i).applyMatrix4(coche.matrixWorld);
      distancia=max(distancia,p.z+f*max(Math.abs(p.x)/cam.aspect,Math.abs(p.y)));
    }
    cam.position.set(0,0,distancia);
    cam.lookAt(0,0,0);
    render.render();
    if(a<.68)return;
    const c=lienzo.getContext('2d');
    const proyecta=(x,z)=>{
      const p=new THREE.Vector3(x,.049,z).applyMatrix4(coche.matrixWorld).project(cam);
      return [(p.x+1)*W*.5,(1-p.y)*H*.5];
    };
    const [x,y]=proyecta(0,-.19);
    const [a1,a2]=proyecta(-.52,-.19),[b1,b2]=proyecta(0,.33);
    c.save();
    if(vertical)c.setTransform(a1-x,a2-y,b1-x,b2-y,x,y);
    else c.setTransform(b1-x,b2-y,x-a1,y-a2,x,y);
    c.globalAlpha=suave((a-.68)/.25);
    c.fillStyle='#0a162b';c.strokeStyle='#ffe2a0';c.lineWidth=.042;
    c.beginPath();c.roundRect(-1,-1,2,2,.19);c.fill();c.stroke();
    atlas.dibujar(c,atlas.bajo,0,0,1.85);
    c.restore();
  }
  function orientar(valor){
    const t=momento();
    objetivo=valor;desde=angulo;
    cancelAnimationFrame(fotograma);
    const paso=()=>{
      const u=poco||desde===objetivo?1:suave((momento()-t)/.77);
      angulo=desde+(objetivo-desde)*u;pintarCoche(angulo);
      if(u<1)fotograma=requestAnimationFrame(paso);
      else{
        if(objetivo===1){inspeccionado=true;campana(880,.78,.13)}
        lienzo.setAttribute('aria-label',objetivo?'Bajos del Renault. '+atlas.nombre(atlas.bajo):'Renault de Fernando Alonso');
      }
    };
    $('voltear').querySelector('span').textContent=valor?'Ver por arriba':'Darle la vuelta';
    paso();
  }
  function verCoche(){
    if(marcha)return;
    puesto.hidden=true;vitrina.hidden=false;
    lienzo.setAttribute('aria-label','Renault de Fernando Alonso');
    angulo=objetivo=0;orientar(0);$('voltear').focus();
  }
  $('verCoche').onclick=verCoche;
  $('voltear').onclick=()=>orientar(1-objetivo);
  lienzo.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  lienzo.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancelAnimationFrame(fotograma);lienzo.setPointerCapture(e.pointerId);
    accion={id:e.pointerId,x:e.clientX,y:e.clientY,a:angulo,fin:objetivo};
  });
  lienzo.addEventListener('pointermove',e=>{
    if(accion?.id!==e.pointerId)return;
    const dx=e.clientX-accion.x,dy=e.clientY-accion.y;
    const d=Math.hypot(dx,dy)/min(lienzo.clientWidth,lienzo.clientHeight);
    angulo=min(1,max(0,accion.a+(accion.fin?-1:1)*d*2.35));pintarCoche(angulo);
  });
  function soltar(e){
    if(accion?.id!==e.pointerId)return;
    const f=accion.fin;accion=null;
    const vuelta=Math.abs(angulo-f);
    orientar(e.type==='pointerup'&&(vuelta>.32||vuelta<.045)?1-f:f);
  }
  for(const nombre of ['pointerup','pointercancel','lostpointercapture'])lienzo.addEventListener(nombre,soltar);
  function volver(){
    cancelAnimationFrame(fotograma);accion=null;
    puesto.hidden=false;vitrina.hidden=true;
    recta();actualizar();$('verCoche').focus();
  }
  $('alVolante').onclick=volver;
  $('verCielo').onclick=()=>{if(!marcha)box.close()};
  box.addEventListener('cancel',e=>{
    if(marcha||!vitrina.hidden)e.preventDefault();
    if(!vitrina.hidden)volver();
  });
  const tamano=new ResizeObserver(()=>{
    if(!box.open)return;
    if(vitrina.hidden)recta();else pintarCoche(angulo);
  });tamano.observe(box);

  function imagen(id){
    const img=new Image();img.src=atlas.icono(id);img.alt='';return img;
  }
  function acelerar(){
    const sonido=motor();if(!sonido)return;
    const {audio,bus}=sonido,t=audio.currentTime;
    const volumen=audio.createGain(),filtro=audio.createBiquadFilter();
    volumen.connect(bus);filtro.connect(volumen);
    filtro.type='lowpass';filtro.frequency.setValueAtTime(410,t);
    filtro.frequency.exponentialRampToValueAtTime(1950,t+1.6);
    volumen.gain.setValueAtTime(.001,t);volumen.gain.linearRampToValueAtTime(.23,t+.16);
    volumen.gain.exponentialRampToValueAtTime(.53,t+1.47);
    volumen.gain.exponentialRampToValueAtTime(.001,t+2.52);
    for(const tono of [1,1.015,2.01,3.98]){
      const o=audio.createOscillator();o.connect(filtro);o.type=tono<1.5?'sawtooth':'triangle';
      for(const [u,f] of [[0,38],[.13,71],[.29,53],[.85,101],[1.14,93],[1.58,194],[1.73,128],[2.5,191]])
        o.frequency.linearRampToValueAtTime(f*tono,t+u);
      o.start(t);o.stop(t+2.53);
    }
  }
  function exito(){
    marcha=true;inicio=momento();actualizar();
    acelerar();navigator.vibrate?.([20,70,23]);
    let prev=-1;
    const animar=()=>{
      const t=momento()-inicio;
      const focos=t>1.55?0:min(5,1+Math.floor(t/.282));
      if(prev!==focos){
        recta(focos);prev=focos;if(!poco)campana(focos?310:820,.14,.12);
      }
      const n=t>1.55?15:Math.ceil(3+min(1,t/1.49)*12);
      leds.forEach((v,i)=>v.classList.toggle('luz',i<n));
      if(t>(poco?.55:2.31)){
        box.close();final();
      }else fotograma=requestAnimationFrame(animar);
    };animar();
  }
  function actualizar(){
    const n=cadena.length;
    puesto.classList.toggle('error',fallo);puesto.classList.toggle('encendido',marcha);
    puesto.classList.toggle('buscar',n===4&&!inspeccionado);
    casillas.forEach((v,i)=>{if(cadena[i])v.replaceChildren(imagen(cadena[i]));else v.replaceChildren()});
    $('secuencia').setAttribute('aria-label',n?'Selección. '+[...cadena].map(atlas.nombre).join(', '):'Cinco huecos libres');
    leds.forEach((v,i)=>v.classList.toggle('luz',i<3*n));
    $('borrar').disabled=!n||marcha;$('arrancar').disabled=n<5||marcha;
    // En el ensayo la vuelta de la maqueta sustituye la búsqueda física.
    for(const b of $('botonera').children)b.disabled=marcha||(n===4&&!inspeccionado);
    aviso.textContent=marcha?'Motor en marcha':fallo?'Secuencia incorrecta. Vuelve a intentarlo.':
      n===5?'Todo listo para el arranque.':
      n===4&&!inspeccionado?'Busca la quinta bajo el coche de Alonso.':
      n===4?'Falta el símbolo de la maqueta.':
      'Cuatro en el cielo. Una en el Renault de Alonso.';
  }
  for(let i=0;i<15;i++)leds.push($('rpm').appendChild(document.createElement('i')));
  for(let i=0;i<5;i++)casillas.push($('secuencia').appendChild(document.createElement('span')));
  for(const id of atlas.orden){
    const b=document.createElement('button');
    b.className='pulsador';b.dataset.figura=id;
    b.setAttribute('aria-label',atlas.nombre(id));b.title=atlas.nombre(id);b.append(imagen(id));
    $('botonera').append(b);
    b.onclick=()=>{
      if(marcha)return;
      if(fallo)cadena='';
      if(cadena.length===5){aviso.textContent='Pulsa Borrar para cambiar la última.';return}
      fallo=false;cadena+=id;actualizar();b.classList.add('toque');
      setTimeout(()=>b.classList.remove('toque'),170);navigator.vibrate?.(9);
      campana(380+atlas.orden.indexOf(id)*47,.18,.2);
    };
  }
  $('borrar').onclick=()=>{
    if(!marcha){fallo=false;cadena=cadena.slice(0,-1);campana(170,.15,.13);actualizar()}
  };
  $('arrancar').onclick=()=>{
    if(marcha||cadena.length!==5)return;
    if(cadena!==clave){fallo=true;actualizar();campana(95,.42,.3);return}
    exito();
  };
  function reiniciar(){
    cancelAnimationFrame(fotograma);
    if(box.open)box.close();cadena='';marcha=fallo=inspeccionado=false;
    accion=null;angulo=objetivo=0;actualizar();
  }
  function abrir(){
    puesto.hidden=false;vitrina.hidden=true;box.showModal();
    recta();actualizar();campana(285,.37,.11);
  }
  return {abrir,reiniciar,abierta:()=>box.open};
}
