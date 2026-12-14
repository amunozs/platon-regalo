const circle = [[0,-3],[1,-3],[2,-2],[3,-1],[3,0],[3,1],[2,2],[1,3],[0,3],[-1,3],[-2,2],[-3,1],[-3,0],[-3,-1],[-2,-2],[-1,-3]];

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const sample = randomGenerator(17);
const pairs = Array.from({length: 256}, () => [0,1].map(() => {
  const angle = 2 * Math.PI * sample();
  const radius = 11 * Math.sqrt(sample());
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}));

export function normalize(gray) {
  const hist = new Uint32Array(256);
  for (const value of gray) hist[value]++;
  let lo = 0, hi = 255, lowCount = hist[0], highCount = hist[255];
  while (lowCount < gray.length * .06 && lo < 255) lowCount += hist[++lo];
  while (highCount < gray.length * .06 && hi > lo) highCount += hist[--hi];
  const gain = Math.min(4, 220 / Math.max(hi - lo, 1));
  return {gray: Uint8ClampedArray.from(gray, value => (value - lo) * gain + 16), hi, contrast: hi - lo};
}

function bilinear(gray, width, x, y) {
  const i = Math.floor(y) * width + Math.floor(x);
  const a = x % 1, b = y % 1;
  return (gray[i] * (1-a) + gray[i+1] * a) * (1-b) +
    (gray[i+width] * (1-a) + gray[i+width+1] * a) * b;
}

function scaled(gray, width, height, w, h) {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      out[y*w+x] = bilinear(gray, width, x * (width-1)/w, y * (height-1)/h);
    }
  }
  return out;
}

function blur(gray, width) {
  const tmp = new Uint8Array(gray);
  const out = new Uint8Array(gray);
  for (let i=1; i<gray.length-1; i++) tmp[i] = (gray[i-1]+2*gray[i]+gray[i+1])/4;
  for (let i=width; i<gray.length-width; i++) out[i] = (tmp[i-width]+2*tmp[i]+tmp[i+width])/4;
  return out;
}

function corners(gray, width, height) {
  const scores = new Uint16Array(gray.length);
  const offsets = circle.map(([x,y]) => x + y*width);
  for (let y=14; y<height-14; y++) {
    for (let x=14; x<width-14; x++) {
      const i = y*width+x, center = gray[i];
      let bright=0, dark=0;
      for (let k=0; k<16; k+=4) {
        const d = gray[i+offsets[k]] - center;
        if (d>12) bright++;
        if (d<-12) dark++;
      }
      if (bright<2 && dark<2) continue;
      let plus=0, minus=0, score=0, run=0;
      for (let k=0; k<24; k++) {
        const d = gray[i+offsets[k%16]] - center;
        plus = d>12 ? plus+1 : 0;
        minus = d<-12 ? minus+1 : 0;
        run = Math.max(run, plus, minus);
        if (k<16) score += Math.abs(d);
      }
      if (run>=9) scores[i] = score;
    }
  }
  const cells = new Map();
  for (let y=14; y<height-14; y++) {
    for (let x=14; x<width-14; x++) {
      const i = y*width+x, score = scores[i];
      if (!score) continue;
      let peak=true;
      for (let dy=-1; dy<=1; dy++) {
        for (let dx=-1; dx<=1; dx++) {
          const j=i+dy*width+dx;
          if (scores[j]>score || (scores[j]===score && j<i)) peak=false;
        }
      }
      if (!peak) continue;
      const key = Math.floor(x/28) + Math.floor(y/28)*width;
      const cell = cells.get(key) || [];
      cell.push([x,y,score]);
      cells.set(key,cell);
    }
  }
  return [...cells.values()].flatMap(cell => cell.sort((a,b) => b[2]-a[2]).slice(0, 7))
    .sort((a,b) => b[2]-a[2]).slice(0, 360);
}

function descriptor(gray, width, x, y) {
  let mx=0, my=0;
  for (let dy=-10; dy<=10; dy+=2) {
    for (let dx=-10; dx<=10; dx+=2) {
      if (dx*dx + dy*dy > 105) continue;
      const light = gray[(y+dy)*width+x+dx];
      mx += dx*light;
      my += dy*light;
    }
  }
  const angle = Math.atan2(my,mx);
  const c=Math.cos(angle), s=Math.sin(angle);
  const binary = new Uint32Array(8);
  const at = ([a,b]) => bilinear(gray,width,x+a*c-b*s,y+a*s+b*c);
  for (let k=0; k<pairs.length; k++) {
    if (at(pairs[k][0])>at(pairs[k][1])) binary[k>>5] |= 1<<(k%32);
  }
  return binary;
}

export function features(gray, width, height) {
  const points=[];
  for (const scale of [1,.79,.63,.50,.40]) {
    const w=Math.round(width*scale), h=Math.round(height*scale);
    if (Math.min(w,h)<50) break;
    const input=scale===1 ? gray : scaled(gray,width,height,w,h);
    const smooth=blur(input,w);
    for (const [x,y] of corners(smooth,w,h)) {
      points.push({x:Math.round(x/scale), y:Math.round(y/scale), bits:descriptor(smooth,w,x,y)});
    }
  }
  return points;
}

function hamming(a,b) {
  let count=0;
  for (let i=0; i<8; i++) {
    let v=a[i]^b[i];
    v -= (v>>>1) & 0x55555555;
    v = (v & 0x33333333) + ((v>>>2) & 0x33333333);
    count += ((((v+(v>>>4)) & 0x0f0f0f0f) * 0x01010101) >>> 24);
  }
  return count;
}

function correspondences(frame, reference) {
  const matches=[];
  for (const p of frame) {
    let best=null, dist=257, second=257;
    for (const q of reference) {
      const d=hamming(p.bits,q.bits);
      if (d<dist) {
        if (best && Math.hypot(best.x-q.x,best.y-q.y)>9) second=dist;
        best=q;
        dist=d;
      } else if (d<second && Math.hypot(best.x-q.x,best.y-q.y)>9) second=d;
    }
    if (dist<76 && dist<.83*second) matches.push({p,q:best,dist});
  }
  const accepted=[];
  for (const m of matches.sort((a,b) => a.dist-b.dist)) {
    if (accepted.some(n => Math.hypot(m.q.x-n.q.x,m.q.y-n.q.y)<7 ||
                           Math.hypot(m.p.x-n.p.x,m.p.y-n.p.y)<5)) continue;
    accepted.push(m);
    if (accepted.length===80) break;
  }
  return accepted;
}

function transform([a,b,c]) {
  const ux=b.q.x-a.q.x, uy=b.q.y-a.q.y, vx=c.q.x-a.q.x, vy=c.q.y-a.q.y;
  const det=ux*vy-uy*vx;
  if (Math.abs(det)<500) return null;
  const ax=b.p.x-a.p.x, ay=b.p.y-a.p.y, bx=c.p.x-a.p.x, by=c.p.y-a.p.y;
  const xx=(ax*vy-bx*uy)/det, xy=(bx*ux-ax*vx)/det;
  const yx=(ay*vy-by*uy)/det, yy=(by*ux-ay*vx)/det;
  const sx=Math.hypot(xx,yx), sy=Math.hypot(xy,yy);
  const skew=Math.abs(xx*xy+yx*yy)/(sx*sy);
  if (xx*yy-xy*yx<=0 || sx<.20 || sy<.20 || sx>2.3 || sy>2.3 ||
      sx/sy<.56 || sx/sy>1.8 || skew>.55) return null;
  return (x,y) => [a.p.x+xx*(x-a.q.x)+xy*(y-a.q.y),a.p.y+yx*(x-a.q.x)+yy*(y-a.q.y)];
}

export function recognize(gray, width, height, card) {
  const {gray:normalized, hi, contrast} = normalize(gray);
  if (hi<32 || contrast<17) return {found:false,dark:true,inliers:0};
  const matches=correspondences(features(normalized,width,height), card.points);
  if (matches.length<9) return {found:false,inliers:0};
  const random=randomGenerator(2709);
  let best=[];
  for (let i=0; i<420; i++) {
    const pool=Math.min(matches.length, 13+Math.floor(i/5));
    const fit=transform(Array.from({length:3}, () => matches[Math.floor(random()*pool)]));
    if (!fit) continue;
    const inliers=matches.filter(({p,q}) => {
      const [x,y]=fit(q.x,q.y);
      return Math.hypot(p.x-x,p.y-y)<6;
    });
    if (inliers.length>best.length) best=inliers;
    if (best.length>=30) break;
  }
  const xs=best.map(m=>m.q.x), ys=best.map(m=>m.q.y);
  const wide=Math.max(...xs)-Math.min(...xs)>card.width*.23;
  const tall=Math.max(...ys)-Math.min(...ys)>card.height*.22;
  return {found:best.length>=9 && wide && tall,inliers:best.length};
}
