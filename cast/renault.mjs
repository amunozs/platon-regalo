// Desde la raíz, node cast/renault.mjs. Compartir la geometría y el motor de
// dibujo del juego sin inicializar la casa, las pantallas ni la partida.
import {readFileSync,writeFileSync} from 'node:fs';
const src=readFileSync('mundo.js','utf8');
function parte(desde,hasta){
  const i=src.indexOf(desde),j=src.indexOf(hasta,i+1);
  if(i<0||j<0)throw Error('Revisar mundo.js en '+desde);
  return src.slice(i,j);
}
writeFileSync('cast/renault.js',[
  '// Generado con node cast/renault.mjs a partir de mundo.js. El coche se construye con pista.js.',
  'function crearRenault(canvas){',
  parte('const M=THREE','const board=').replace('scene3.background=new M.Color(background);',''),
  parte('const group=', 'const shade='),
  'function light(c){return Array.isArray(c)?c:hex(c)}',
  parte('class Model{','// Si se mete'),
  'const raiz=group(scene3),coche=Circuito.coche(Model).mesh(raiz,0,-.415,0);',
  'return {cam,raiz,coche,render:software(canvas)};\n}'
].join('\n'));
