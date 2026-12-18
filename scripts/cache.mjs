// Cada entrada apunta a las versiones precisas de sus scripts y estilos.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

for(const ruta of ['index.html','mando/index.html','cast/index.html','cast/directo.html','cast/estrellas.html','cast/constelaciones.html','receiver/index.html']){
  const index = new URL('../'+ruta, import.meta.url);
  const html = readFileSync(index, 'utf8');
  let actualizado = html.replace(/\b(src|href)="([\w./-]+\.(?:js|css))(?:\?v=[\w.-]+)?"/g,
    (_, atributo, archivo) => {
      const bytes = readFileSync(new URL(archivo, index));
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      return `${atributo}="${archivo}?v=${hash}"`;
    });

  // La música del GP es opcional. Si falta, ni siquiera se solicita.
  if(ruta==='index.html'){
    const mp3=new URL('audio/f1.mp3',index);
    const pista=existsSync(mp3)?' data-tema="audio/f1.mp3?v='+createHash('sha256').update(readFileSync(mp3)).digest('hex').slice(0,12)+'"':'';
    actualizado=actualizado.replace(/(<script src="premio\.js[^"]*")(?: data-tema="[^"]*")?>/,'$1'+pista+'>');
  }
  if (html !== actualizado) writeFileSync(index, actualizado);
}
