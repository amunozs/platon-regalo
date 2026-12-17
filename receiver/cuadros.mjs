// Regenerar con node receiver/cuadros.mjs cuando cambien los dos retratos.
import {readFileSync,writeFileSync} from 'node:fs';
function parte(file,start,end){
  const s=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const i=s.indexOf(start),j=s.indexOf(end,i);
  if(i<0||j<0)throw Error('Revisar los límites de '+file);
  return s.slice(i,j).trimEnd();
}
// Solo para regenerar los recursos, instalar @napi-rs/canvas (1.2.1).
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas');
const helpers=parte('vision.js',' const {PI,sin,cos,min,max}', ' // El Cristo, con');
const cara=parte('mascara.js',"  const cara=document.createElement('canvas')",'  const ctx=canvas.getContext');
const originales=runInNewContext([
  helpers,
  parte('vision.js',' function klee()', ' function ojos('),
  'const robot=klee(); Math.random=random(52);{ ',
  cara,
  '({robot,mask:cara})}'
].join('\n'),{Path2D,document:{createElement:()=>createCanvas(1,1)}});
for(const [id,canvas] of Object.entries(originales)){
  writeFileSync(new URL(id+'.webp',import.meta.url),canvas.toBuffer('image/webp',94));
}
// El receptor solo dibuja las partes animadas, sin generar texturas por píxel.
writeFileSync(new URL('cuadros.js',import.meta.url),[
  "// Generado por receiver/cuadros.mjs a partir de vision.js y mascara.js.",
  "'use strict';",
  'const retratos=(()=>{',
  ' const motion=true,Disco={sonando:false},tau=Math.PI*2;',
  parte('vision.js',' function luz(', ' function pincel('),
  parte('vision.js',' function ojos(', ' let cruz,rostro'),
  "function retratoMiedoso(canvas,cara){",
  "  const tinta='#412720';",
  parte('mascara.js','  const ctx=canvas.getContext', 'function mascara()'),
  ' return {ojos,retratoMiedoso};',
  '})();',''
].join('\n'));
