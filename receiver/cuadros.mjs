// Regenerar con node receiver/cuadros.mjs cuando cambien los dos retratos.
import {readFileSync,writeFileSync} from 'node:fs';
function parte(file,start,end){
  const s=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const i=s.indexOf(start),j=s.indexOf(end,i);
  if(i<0||j<0)throw Error('Revisar los límites de '+file);
  return s.slice(i,j).trimEnd();
}
writeFileSync(new URL('cuadros.js',import.meta.url),[
  "// Generado por receiver/cuadros.mjs a partir de vision.js y mascara.js.",
  "'use strict';",
  'const retratos=(()=>{',
  ' const motion=true,Disco={sonando:false};',
  parte('vision.js',' const {PI,sin,cos,min,max}', ' // El Cristo, con'),
  parte('vision.js',' function klee()', ' let cruz,rostro'),
  parte('mascara.js','function retratoMiedoso(', 'function mascara()'),
  ' return {klee,ojos,retratoMiedoso};',
  '})();',''
].join('\n'));
