'use strict';
// Un mismo dibujo para el cielo, el volante y la pegatina bajo la maqueta.
const Constelaciones=(()=>{
  // Coordenadas sobre una carta de 100 × 100. Los puntos más brillantes son las uniones.
  const trazos={
    c:['Casco',[[9,66,12,43,22,25,42,15,62,16,79,28,90,45,91,74,60,85,11,76,9,66],[88,42,47,43,58,59,90,56],[17,69,33,69]]],
    b:['Bandera de cuadros',[[25,89,25,17,50,12,75,22,92,18,92,59,75,63,50,53,25,58],[25,38,50,33,75,43,92,39],[50,12,50,53],[75,22,75,63]]],
    n:['Neumático',[[50,7,72,13,87,28,93,50,87,72,72,87,50,93,28,87,13,72,7,50,13,28,28,13,50,7],[50,28,66,34,72,50,66,66,50,72,34,66,28,50,34,34,50,28]]],
    t:['Trofeo',[[26,16,74,16,71,41,61,57,50,63,39,57,29,41,26,16],[26,22,8,22,13,40,35,50],[74,22,92,22,87,40,65,50],[50,63,50,81],[31,88,36,81,64,81,69,88,31,88]]],
    r:['Rayo',[[49,6,79,6,56,41,85,41,29,94,42,57,15,57,49,6]]],
    s:['Cronómetro',[[50,23,70,29,83,42,86,60,77,81,59,92,41,92,23,81,14,60,17,42,30,29,50,23],[50,23,50,8],[40,8,60,8],[76,34,85,23],[50,39,50,58,66,67]]],
    v:['Volante',[[50,9,73,15,89,34,91,58,80,78,61,90,39,90,20,78,9,58,11,34,27,15,50,9],[10,44,31,40,50,38,69,40,90,44],[10,52,32,61,42,88],[90,52,68,61,58,88],[46,51,54,51]]],
    l:['Llave inglesa',[[65,9,51,20,47,38,10,74,13,86,25,89,62,53,79,49,91,34,91,20,74,35,64,34,61,23,76,8,65,9]]]
  };
  const orden='bstlncrv';
  const tabla=['ntvbc', 'rsnvb', 'crlns', 'svctl', 'tcblr'];
  const bajo='l';
  // Lado del cuadrado en milésimas de la altura de la tele, calibrado con las dos cartulinas.
  const ladoTVInicial=225;
  // La dibujamos en una textura transparente para reutilizarla sin gastar 25 filtros por fotograma.
  const recursos={};
  for(const [id,[nombre,caminos]] of Object.entries(trazos)){
    const c=document.createElement('canvas');
    c.width=c.height=232;
    const g=c.getContext('2d');g.scale(2,2);g.translate(8,8);
    g.strokeStyle='#ffda87';g.lineJoin=g.lineCap='round';g.lineWidth=4.4;
    g.shadowColor='#ffad37';g.shadowBlur=6;
    const nodos=new Map();
    for(const ruta of caminos){
      g.beginPath();
      for(let j=0;j<ruta.length;j+=2){
        const x=ruta[j],y=ruta[j+1];
        if(!j)g.moveTo(x,y);else g.lineTo(x,y);
        nodos.set(x+100*y,[x,y]);
      }
      g.stroke();
    }
    g.shadowBlur=0;g.fillStyle='#ffcf73';
    if(id==='b'){
      for(const f of [[25,17,50,12,50,33,25,38],[50,33,75,43,75,63,50,53],[75,22,92,18,92,39,75,43]]){
        g.beginPath();
        for(let j=0;j<f.length;j+=2)g.lineTo(f[j],f[j+1]);
        g.fill();
      }
    }
    g.fillStyle='#fffce2';
    for(const [x,y] of nodos.values()){
      g.beginPath();g.arc(x,y,id==='r'?5.3:4.15,0,Math.PI*2);g.fill();
    }
    const [x,y]=nodos.values().next().value;
    g.beginPath();g.moveTo(x,y-10);g.lineTo(x+2.7,y-2.7);g.lineTo(x+10,y);g.lineTo(x+2.7,y+2.7);
    g.lineTo(x,y+10);g.lineTo(x-2.7,y+2.7);g.lineTo(x-10,y);g.lineTo(x-2.7,y-2.7);g.fill();
    recursos[id]={nombre,imagen:c,uri:c.toDataURL()};
  }
  function dibujar(c,id,x,y,lado){
    c.drawImage(recursos[id].imagen,x-lado/2,y-lado/2,lado,lado);
  }
  // En receptores de 720 líneas un icono puede ocupar solo 15 píxeles.
  // Al trazar las líneas a su resolución final conservan al menos un píxel.
  function dibujarTV(c,id,x,y,lado){
    if(lado>=32)return dibujar(c,id,x,y,lado);
    const k=lado/112;
    c.save();c.translate(x-50*k,y-50*k);c.scale(k,k);
    c.strokeStyle='#ffdc90';c.lineJoin=c.lineCap='round';c.lineWidth=Math.max(1.13/k,5);
    for(const ruta of trazos[id][1]){
      c.beginPath();
      for(let j=0;j<ruta.length;j+=2)c.lineTo(ruta[j],ruta[j+1]);
      c.stroke();
    }
    if(id==='b'){
      c.fillStyle='#ffdc90';c.fillRect(25,16,25,21);c.fillRect(50,37,25,20);c.fillRect(75,21,17,20)
    }
    c.fillStyle='#fff9de';
    for(const ruta of trazos[id][1])for(let i=0;i<ruta.length;i+=2){
      c.beginPath();c.arc(ruta[i],ruta[i+1],Math.max(.7/k,4),0,2*Math.PI);c.fill()
    }
    c.restore()
  }
  return {orden,tabla,bajo,ladoTVInicial,paso:.182,dibujar,dibujarTV,nombre:id=>recursos[id].nombre,icono:id=>recursos[id].uri};
})();
