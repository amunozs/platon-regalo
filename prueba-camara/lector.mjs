import {recognize} from './reconocer.mjs';

async function loadReference() {
  const response = await fetch('./juicio.txt');
  if (!response.ok) throw new Error('Referencia no disponible');
  const bytes = Uint8Array.from(atob(await response.text()), c => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const width = view.getUint16(0,true);
  const height = view.getUint16(2,true);
  const points = [];
  for (let i=4; i<view.byteLength; i+=36) {
    points.push({
      x:view.getUint16(i,true),
      y:view.getUint16(i+2,true),
      bits:new Uint32Array(bytes.buffer,i+4,8)
    });
  }
  return {width,height,points};
}
const reference = loadReference();
reference.then(() => postMessage({ready:true}), () => postMessage({error:true}));
onmessage = async ({data:{gray,width,height}}) => {
  try {
    postMessage(recognize(gray,width,height,await reference));
  } catch {
    postMessage({error:true});
  }
};
