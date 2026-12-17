// Desde la raíz, node receiver/modelo.mjs. Extraer la cara de Platón sin cargar
// las habitaciones ni modificar los scripts que se sirven en el juego.
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync('mundo.js','utf8');
function part(a,b){
  const i=src.indexOf(a), j=src.indexOf(b,i+1);
  if(i<0||j<0) throw Error('Revisar mundo.js en '+a);
  return src.slice(i,j);
}
const code=[
  "// Generado con node receiver/modelo.mjs a partir de mundo.js",
  "function createCat(){",
  part('const M=THREE','const board=').replace('0x182038','0x000000').replace('0xff382018','0xff000000'),
  part('const group=', 'const shade='),
  part('function light(', ' wall(').replace('bake?warmth(x,y,z):.62','.62'),
  part(' ball(', ' mesh('),
  part(' mesh(', '// Si se mete'),
  part('const fur=', ' const coat='),
  part(' const head=new Model(0);',' const boca='),
  part(' const parpados=[]',' // La lengua'),
  ' return {skull,eyes,earParts,parpados};}',
  part('function ease(', 'function recognition('),
  'return {scene3,cam,software,k:kitten()};}'
].join('\n');
writeFileSync('receiver/modelo.js',code);
