'use strict';
// Un mismo ensayo aislado en las dos pantallas. Solo el móvil simula la física.
function abrirCasa(tv,enviar){
  const frame=document.createElement('iframe');
  frame.title='La casa de Platón';
  frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#0c1124;z-index:10';
  const fields=['x','y','z','angle','vx','vy','vz','yaw','petting'];
  let target,at=0,frames=0,since=0,next=0;
  const bridge=frame.platon={
    tv,stats:null,
    pose(p){
      if(!Array.isArray(p)||p.length!==fields.length+1||!p.every(Number.isFinite))return;
      target=p;at=performance.now();
    },
    follow(s,dt){
      if(!target)return 0;
      const age=performance.now()-at;
      const k=1-Math.exp(-22*dt);
      for(let i=0;i<8;i++){
        const key=fields[i],v=target[i],d=v-s[key];
        if(i===3||i===7)s[key]+=Math.atan2(Math.sin(d),Math.cos(d))*k;
        else if(i>=4)s[key]=age>250?0:v;
        else s[key]+=d*k;
      }
      s.ground=!!target[9];
      return age>300?0:target[8];
    },
    draw(now,s,petting,gpu,board){
      if(!tv){
        if(now<next)return;
        next=now+60;
        enviar([s.x,s.y,s.z,s.angle,s.vx,s.vy,s.vz,s.yaw,petting,+s.ground].map(v=>Math.round(v*1000)/1000));
        return;
      }
      if(!since){
        since=now;
        this.stats={mode:gpu?(gpu.capabilities.isWebGL2?'WebGL 2':'WebGL 1'):'CPU',side:board.height,fps:0};
      }else if(now-since>=2000){
        this.stats.fps=Math.round(1000*(frames+1)/(now-since));
        since=now;frames=0;
      }else frames++;
    }
  };
  frame.src='../?ensayo&escena=libros&cast=8';
  document.body.append(frame);
  return frame;
}
