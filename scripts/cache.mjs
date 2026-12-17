// Cada entrada apunta a las versiones precisas de sus scripts y estilos.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

for(const ruta of ['index.html','cast/index.html','cast/directo.html','receiver/index.html']){
  const index = new URL('../'+ruta, import.meta.url);
  const html = readFileSync(index, 'utf8');
  const actualizado = html.replace(/\b(src|href)="([\w./-]+\.(?:js|css))(?:\?v=[\w.-]+)?"/g,
    (_, atributo, archivo) => {
      const bytes = readFileSync(new URL(archivo, index));
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      return `${atributo}="${archivo}?v=${hash}"`;
    });

  if (html !== actualizado) writeFileSync(index, actualizado);
}
