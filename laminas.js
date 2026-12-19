'use strict';
// Dibujos sobre el papel de cada marco. Coordenadas de 0 a 100, de arriba abajo.
const Laminas=(()=>{
 function forma(c,d,color,borde,grosor=.45){
   const p=new Path2D(d);
   if(color){c.fillStyle=color;c.fill(p)}
   if(borde){c.strokeStyle=borde;c.lineWidth=grosor;c.stroke(p)}
 }
 function linea(c,d,tinta,grosor){forma(c,d,null,tinta,grosor)}
 function circulo(c,x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function fondo(c,arriba,abajo){
   const g=c.createLinearGradient(0,0,24,100);
   g.addColorStop(0,arriba);g.addColorStop(1,abajo);
   c.fillStyle=g;c.fillRect(0,0,100,100);
   c.lineCap=c.lineJoin='round'
 }
 // En el pasillo, la pequeña copia de la boda queda rodeada de cristal oscuro.
 function boda(c){
   fondo(c,'#37323a','#151521');
   forma(c,'M0 30L80 0H100V8L0 47Z','#ffc7850a');
   forma(c,'M23 100L100 60V72L46 100Z','#90b3d809');
   c.fillStyle='#0f0c17';c.fillRect(32.5,36.5,36,31);
   c.fillStyle='#fff0c9';c.fillRect(32,35.5,36,31);
   c.save();c.translate(33,36.4);c.scale(.34,.292);
   fondo(c,'#121329','#38313a');
   forma(c,'M0 77Q35 59 100 80V100H0Z','#564447');
   for(const [x,y] of [[6,30],[12,38],[20,33],[29,34],[28,20],[49,23],[74,28],[84,35],[96,30],[90,50],[8,60]]){
     circulo(c,x,y,3.8,'#ffc15b20');circulo(c,x,y,1.3,'#ffde91')
   }
   // Esmoquin y perfil vuelto hacia la novia.
   const noche='#151423',luz='#f3bc8d';
   forma(c,'M53 51L72 51L77 87L83 91H68L62 65L56 94H42L48 89Z',noche);
   forma(c,'M46 26L56 21H66L75 28L79 59L73 60L69 43L70 57L61 56L58 52L54 57L43 58Z',noche);
   forma(c,'M55 22L66 22L60 42Z','#f4e3d6');
   forma(c,'M51 24L60 42L49 31L53 30L50 28ZM68 24L60 42L71 31L67 30L71 28Z','#3b3948');
   forma(c,'M56 24L64 27V24L56 27Z',noche);
   forma(c,'M54 11L67 10L64 21L59 24L53 19L51 17Z',luz);
   forma(c,'M51 14Q51 4 63 6Q70 7 66 17L63 18L61 13L55 12Z',noche);
   circulo(c,74,60,2.4,luz);circulo(c,68,31,1.5,'#ffcd84');
   // Velo, vestido con cola, ramo y las manos que se encuentran.
   forma(c,'M35 32Q28 44 14 49L28 50L13 69L42 48Z','#f9efe462');
   forma(c,'M32 44L38 32L43 32L43 40L51 54L59 57L58 60L48 58L43 51L38 50Z',luz);
   forma(c,'M36 29Q39 23 46 28L48 32L45 37L38 36Z',luz);
   forma(c,'M40 23Q47 23 47 29L42 28L37 36Q30 34 32 29Q33 24 40 23Z',noche);
   circulo(c,32,31,4,'#352126');circulo(c,35,30,1.3,'#ffdc9b');
   forma(c,'M33 42Q37 45 45 39L42 54Q48 74 40 89L46 95Q25 99 5 88Q18 86 23 73L32 53Z','#edceb0');
   forma(c,'M36 44L44 41L40 55L40 89L34 93L29 90L35 68L23 89L13 89L34 55Z','#fff2d6');
   linea(c,'M36 42Q30 42 27 52L21 62',luz,3.2);
   linea(c,'M21 62L16 73M22 64L28 71','#586859',2.4);
   for(const [x,y,r,k] of [[17,64,5,0],[24,67,4,0],[13,62,3,1],[19,60,4,2],[24,63,3,1],[17,65,2.5,1]])
     circulo(c,x,y,r,['#65745c','#ffe6ab','#dd8549'][k]);
   c.restore()
 }
 // Papiro bajo un cristal sin marco. El dibujo conserva los dos cartuchos
 // laterales, las coronas y los perfiles enfrentados de la escena central.
 function papiro(c){
   fondo(c,'#e1cdb1','#c7ac90');
   const tinta='#512d25',rojo='#bd5631',azul='#263339',oro='#f5ba56',piel='#ba6034';
   const dib=(d,color,g=.48)=>forma(c,d,color,tinta,g);
   const pluma=(d,g=.46,color=tinta)=>linea(c,d,color,g);
   c.save();c.translate(10,10);c.scale(.8,.8);
   const borde=new Path2D();
   for(let i=0;i<4;i++)for(let j=0;j<100;j++){
     const a=.43*Math.sin(j*8.15+i)+.29*Math.sin(j*1.35);
     borde.lineTo([j,100+a,100-j,a][i],[a,j,100+a,100-j][i])
   }
   borde.closePath();c.fillStyle='#e2b875';c.fill(borde);c.clip(borde);
   for(let i=0;i<145;i++){
     c.fillStyle=i%3?'#79391f12':'#fff3b940';
     c.fillRect(i*.7,0,.4+.39*Math.sin(i*2.7),100);
     c.fillRect(0,i*.7,100,.32+.24*Math.cos(i*2.3))
   }
   const ave='M-4 -1Q-2 -4 0 -1L4 2L0 1L-2 2L-2 -1ZM-2 2H2M-1 -1L2 1';
   function signo(x,y,tipo,s=1){
     c.save();c.translate(x,y);c.scale(s,s);
     pluma([ave,'M-4 0L-2 -2L0 0L2 -2L4 0M-4 2L-2 0L0 2L2 0L4 2',
       'M-4 1Q0 -4 4 1ZM-3 2H3','M-4 0Q0 -4 4 0Q0 3 -4 0ZM0 -1V1M2 1L3 3',
       'M-4 0H4Q3 3 0 3Q-3 3 -4 0ZM0 0V-3M0 -1L-2 -3M0 -1L2 -3'][tipo],.56);
     c.restore()
   }
   for(const x of [21.5,81]){
     c.save();c.translate(x,0);
     for(const [m,col] of [[0,oro],[1,rojo],[3,'#edc88a'],[3.9,'#e3bd80']]){
       c.beginPath();c.roundRect(-11+m,17+m,22-2*m,62-2*m,11-m);
       c.fillStyle=col;c.fill();c.strokeStyle=tinta;c.lineWidth=.54;c.stroke()
     }
     dib('M-11 78H11V81H-11Z',rojo);dib('M-6 75H6V82H-6Z',oro);
     for(let i=-6;i<6;i+=3)pluma('M'+i+' 75l3 3 -3 3m0 -3 3 3',.78);
     const signos=x<50?[0,2,1,0,3,4]:[0,1,0];
     signos.forEach((v,i)=>signo(0,26+42*i/(signos.length-1),v,1.12));c.restore()
   }
   dib('M36 19H68V22H36ZM35 78H68V80H35Z',azul);
   pluma('M36 80H68',.72,rojo);
   for(let i=0;i<16;i++)circulo(c,37+i*2,20.5,.51,'#ffe382');
   for(const [x,n] of [[36,3],[47,2],[51,3],[55,2],[64,3],[51,5]]){
     const y=n===5?55:22;
     c.fillStyle='#cc8049';c.fillRect(x,y,3.7,n*4);
     c.strokeStyle=tinta;c.lineWidth=.32;c.strokeRect(x,y,3.7,n*4);
     for(let i=0;i<n;i++)signo(x+1.85,y+2+i*4,(i+x)%5,.39)
   }
   dib('M38 57L43 57L42 75L45 77H38ZM41 58L45 57L49 75L52 77H47Z',piel);
   dib('M39 54L38 44L41 40L42 37H46L47 40L45 42L44 46L43 54Z',piel);
   dib('M40 43L43 49L48 57L51 58L48 60L39 49Z',piel);
   dib('M38 52L44 53L47 65L37 65Z','#efe1ab');
   for(let i=0;i<5;i++)pluma('M'+(38.3+i)+' 54L'+(37.8+i*1.86)+' 65',.65,azul);
   dib('M38 45L42 47L48 43L51 43L52 44L49 45L42 50L38 48Z',piel);
   dib('M38 44Q36 39 40 37Q45 34 46 38L43 38L42 45Z',azul);
   for(let i=0;i<3;i++)pluma('M39 '+(39+i*1.65)+'l3 -1',.58,oro);
   dib('M39 37Q35 24 40 28L42 36Q42 22 45 25L44 37Z',azul);
   pluma('M38 37H45M41 36L39 29M43 36L44 27',.72,oro);
   // Disco solar, peluca y traje en rombos.
   dib('M58 67H65L64 76L61 77H56L60 75Z',piel);
   dib('M60 42H63L64 47Q67 54 64 74H59L58 54L57 47L60 46Z',azul);
   dib('M59 39H64L62 46L60 48L57 45L56 43L58 43Z',piel);
   dib('M58 41Q63 37 65 43L67 50L62 48L60 42H58Z',azul);
   dib('M58 52L55 49L53 45L55 44L59 48L62 47L64 49L61 52Z',piel);
   dib('M63 48L66 49L60 55L54 56L53 54L59 53Z',piel);
   for(let i=0;i<7;i++)pluma('M59 '+(54+2.55*i)+'l2 2 2 -2 1 1m-5 1l2 -2 2 2 1 -1',.33,oro);
   pluma('M60 47L63 48M61 49L63 50M40 45L44 46',.76,oro);
   pluma('M57 35Q54 40 61 41Q67 39 64 35',.7,azul);
   dib('M57 37a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0',rojo);
   pluma('M56 78L54 47Q51 47 53 44L56 44M49 59L49 63L47 63L47 61L49 61',.58);
   circulo(c,44.7,39,.5,azul);circulo(c,59.1,43,.5,azul);
   c.restore();
   // Dos reflejos tenues del cristal.
   forma(c,'M3 0H17L41 100H35ZM67 0H86L100 64V100H94Z','#fff8d91a')
 }
 // Hilos alternos con luz en un canto y sombra en el otro.
 function trama(c){
   c.beginPath();
   for(let j=0;j<68;j++)for(let i=0;i<50;i++){
     const x=2*i+(j%2),y=1.5*j;
     c.moveTo(x,y);c.lineTo(x+.68,y+.92)
   }
   c.lineWidth=.47;c.strokeStyle='#fff7e448';c.stroke();
   c.save();c.translate(.78,.12);c.strokeStyle='#20142735';c.stroke();c.restore()
 }
 function tresFiguras(c){
   fondo(c,'#d7c6a9','#c8ae8a');
   const tinta='#241a23';
   // La seda se abre en el bajo, con las tres faldas entrelazadas.
   forma(c,'M71 21L85 21L82 34Q90 42 79 56C72 69 85 76 81 100H56Q65 89 62 77C57 58 76 53 71 38Z','#a95665');
   forma(c,'M75 41C86 52 63 58 70 76Q75 91 70 100H56L59 64Z','#743347');
   forma(c,'M79 38Q86 42 77 57T76 93Q73 70 71 67T76 50Z','#d6837a');
   forma(c,'M70 21L85 21L82 36H71Z','#56334b');
   linea(c,'M71 36L82 36','#efa58d',1.25);
   forma(c,'M49 22L65 22L61 42C69 56 52 57 66 79Q72 89 68 100H39L42 78Q41 71 49 48L46 33Z','#da862e');
   forma(c,'M57 30L61 28L57 43Q61 48 53 61C49 71 67 83 63 100L58 100Q60 89 52 79C44 64 54 54 54 46Z','#f3ac43');
   forma(c,'M48 42Q57 54 48 63T54 89L56 100H37Z','#a05228');
   forma(c,'M24 24L39 26L37 39C45 56 34 58 45 76Q54 91 52 100H24C34 77 29 66 26 52Z','#15515a');
   forma(c,'M25 29Q38 44 31 64L28 57ZM31 66Q37 92 33 100H24Z','#45878a');
   forma(c,'M36 35Q42 51 36 61Q33 74 40 86L46 100H40L33 84Q28 77 34 53Z','#0c3442');
   for(let i=0;i<4;i++)linea(c,'M32 68Q30 79 '+(30+5*i)+' 100','#91c2a280',.68);
   // Brazos, cuellos y perfiles.
   linea(c,'M10 48Q15 45 20 32L26 22L38 25L40 34L46 48M34 22L38 16',tinta,2.1);
   linea(c,'M50 55L43 39L47 25L53 22H64L70 36L72 48M57 24V16M70 46L67 29L71 22L84 23Q93 35 85 43M78 20V14',tinta,2.1);
   linea(c,'M28 23L37 26M49 24H63M71 23L84 24',tinta,4);
   for(const [x,y] of [[38,17],[57,16],[78,14]]){
     forma(c,'M'+(x-5)+' '+(y-3)+'q4 -4 10 -1q1 6 -5 9q-5 -2 -5 -8',tinta);
     circulo(c,x-4.6,y+.8,.68,'#edc473')
   }
   forma(c,'M33 14Q33 11 42 5L43 13Z','#116370');
   forma(c,'M52 13Q52 10 57 4Q62 8 62 13Z','#bc6426');
   forma(c,'M73 11Q75 6 81 1Q91 9 83 15L78 11Z','#63394e');
   linea(c,'M74 10L78 8L83 14','#ce7982',1.5);
   trama(c)
 }
 function flores(c){
   fondo(c,'#8392a1','#c4b397');
   forma(c,'M0 24Q13 19 26 25T55 29Q80 24 100 38V100H0Z','#414034');
   forma(c,'M0 33Q24 29 46 37T84 40L100 53V100H0Z','#98602d');
   forma(c,'M0 48Q21 39 48 45T86 51L100 66V100H0Z','#8a8849');
   for(let i=0;i<54;i++){
     const x=i*2,y=73-16*Math.sin(.82*i)-14*Math.cos(i*2.15);
     const d=9*Math.cos(i*1.3);
     forma(c,'M'+x+' 100q-6 -23 '+d+' '+(y-100)+'q-4 18 '+(4-d)+' '+(100-y)+'Z',i%3?'#1f3935':'#3e532d')
   }
   forma(c,'M0 85Q16 74 37 83T69 79Q82 87 100 81V100H0Z','#192328');
   // Perfil, cinta del pelo y pendiente de aro.
   const tinta='#241826';
   forma(c,'M54 15Q60 5 68 13L69 23Q60 26 68 37L53 34L55 29L51 25L52 22L49 22Z',tinta);
   for(let i=0;i<14;i++)circulo(c,65+4*Math.sin(i),15+4*Math.cos(i),3.7,i%3?tinta:'#382433');
   linea(c,'M56 11Q61 12 61 16T68 22','#e7ac50',2.4);
   circulo(c,59.7,23.2,1.7,'#f8cb75');circulo(c,59.7,23.2,1.13,tinta);
   // La falda recogida, grana y marfil, es la silueta más clara del tapiz.
   forma(c,'M46 47Q55 40 63 52Q61 65 76 90L72 96Q64 88 60 93Q51 83 43 90L37 94L30 91L26 92Q28 75 29 61L32 46Z','#702537');
   forma(c,'M45 51Q36 68 44 88L37 93L29 90Q32 86 31 78Q37 75 36 57ZM48 52Q50 66 66 86L62 91Q45 74 48 52Z','#b44b58');
   forma(c,'M42 56Q40 77 48 87L53 85Q43 69 42 56ZM50 60Q60 81 72 88L65 85Z','#461f31');
   linea(c,'M26 90Q31 87 34 91T44 89Q52 84 58 90T65 91L72 95','#d78c75',1.35);
   forma(c,'M51 29L57 33L66 34L64 47Q63 54 69 62C80 80 81 88 80 97C70 75 52 74 48 48L45 47Z','#d3ac78');
   forma(c,'M56 34L65 35L61 48Q63 62 70 71C78 81 78 90 79 95Q71 77 63 71Q51 55 56 34Z','#ffebbb');
   linea(c,'M60 48Q57 56 65 68T76 87M54 51Q52 59 64 73','#ad805f',1.2);
   forma(c,'M52 30Q57 30 55 39L52 53L48 55L50 40L49 35ZM51 52L34 44L33 40L37 42L38 44L49 47Z',tinta);
   linea(c,'M46 48L48 45','#ecae42',1.6);
   for(const [i,x] of [5,11,16,20,25,30,35,41,46,54,60,67,86,92,98].entries()){
     const y=95-((i*7)%11)*(x>31&&x<68?.25:1);
     linea(c,'M'+x+' 101L'+(x+1)+' '+y,'#637241',.77);
     const col=i%3?'#ebaf32':'#de423c';
     for(let j=0;j<3;j++)circulo(c,x+1+1.23*Math.sin(j*2.1),y+Math.cos(j*2.1),1.42,col);
     circulo(c,x+1,y,.76,'#ffd56e')
   }
   trama(c)
 }
 // Las ilustraciones fijas se pintan una vez. Ambas rutas de dibujo conservan
 // el detalle de la tinta incluso al acercar la cámara o mirar de lado.
 function colocar(M,gpu,grupo,x,y,z,w,h,ang,dibujo,res){
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
   if(!c)return;
   canvas.width=res;canvas.height=Math.round(res*h/w);
   c.scale(res/100,canvas.height/100);dibujo(c);
   const material=new M.MeshBasicMaterial();
   const o=new M.Mesh(new M.PlaneGeometry(w,h),material);
   if(gpu){
     material.map=new M.CanvasTexture(canvas);
     material.map.anisotropy=Math.min(4,gpu.capabilities.getMaxAnisotropy())
   }else{
     const pix=c.getImageData(0,0,res,canvas.height);
     o.userData.lamina={buf:new Uint32Array(pix.data.buffer),w:res,h:canvas.height}
   }
   o.rotation.y=ang;o.position.set(x,y,z);grupo.add(o)
 }
 // El rollo conserva el formato vertical y las varillas, sin calendario.
 function caballo(c){
   fondo(c,'#d7bc94','#eee0be');
   c.scale(1,.5);
   const tinta='#29212a',gris='#655550',luz='#dfcaa9',sombra='#a58b73';
   // Aguadas al pie de las patas y montañas entre la bruma.
   forma(c,'M0 56L10 48L19 58L24 55L45 80L0 88ZM100 74L88 65L62 89L100 82Z','#9a826b47');
   forma(c,'M0 115Q16 109 26 113L0 132ZM100 105L86 98L58 125L100 118Z','#82736339');
   forma(c,'M0 159Q38 139 93 151Q61 148 45 158L96 163Q44 161 0 172Z','#88756588');
   forma(c,'M0 178Q22 157 93 172Q32 171 8 186L49 178L0 193Z','#54464b87');
   forma(c,'M5 163Q33 154 87 160L49 161L95 167Q45 159 5 163Z',gris);
   // Cola al viento, cuarto trasero y corvejones.
   forma(c,'M60 59C63 33 90 55 83 21Q91 27 89 36Q95 27 87 14Q105 33 87 49Q96 45 98 37Q95 59 65 54L81 59Z',tinta);
   linea(c,'M67 50Q94 45 88 31M67 52Q92 54 95 44',gris,1.3);
   forma(c,'M57 74L69 82L73 100L79 112L74 119L68 118L71 110L63 101L48 92Z',gris,tinta,1.4);
   forma(c,'M69 114L78 111L76 118L68 120Z',tinta);
   forma(c,'M40 43C58 55 69 43 77 63C81 79 65 87 67 102L61 109L52 114L47 126L39 126L43 111L52 99L49 84L32 83Z',gris,tinta,1.7);
   forma(c,'M51 53Q77 46 75 71L69 62L69 70L56 61L63 62Z',luz);
   forma(c,'M62 66Q85 79 59 103L47 114L42 122L46 110L53 98Z',tinta);
   forma(c,'M41 121L49 120L46 128L38 129Z',tinta);
   // Cuello, pecho y las dos patas delanteras en distinta fase del galope.
   forma(c,'M39 33L52 37Q54 54 64 63Q60 82 44 87L45 96L35 109L28 134L21 143L16 141L23 125L25 105Q11 76 32 59Z',luz,tinta,1.6);
   forma(c,'M23 79Q20 91 33 96L30 110L23 130L26 104Z',sombra);
   forma(c,'M26 114L25 128L19 143L11 147L14 137L20 131Z',tinta);
   forma(c,'M51 74Q64 79 56 94L43 113L34 142L30 151L21 157L18 153L25 143L33 114L43 94Z',gris,tinta,1.7);
   forma(c,'M52 80Q57 91 39 112L31 137L35 115L46 93Z',luz);
   forma(c,'M35 126L31 149L27 152Q27 163 16 161L18 155L24 148L27 139Z',tinta);
   linea(c,'M21 153L26 153M15 139L20 139',sombra,1.6);
   // La crin se separa en pinceladas hacia atrás.
   forma(c,'M37 33Q38 10 54 9L46 19L61 14L52 23L67 21L57 29L69 28L57 34L73 38L58 40L68 46L57 45L61 56L49 51L54 64Q46 81 36 73Q29 68 37 47Z',tinta);
   linea(c,'M47 22Q55 13 61 14M53 32Q63 37 69 32M45 37Q43 51 49 58M41 54Q36 67 43 71',gris,1.6);
   // Frente marfil, orejas oscuras, hocico girado a la izquierda.
   forma(c,'M27 33L24 20Q31 22 32 30L41 28L47 18L45 33L50 40L42 54L33 64Q24 68 20 57L24 45L23 38Z',luz,tinta,1.6);
   forma(c,'M26 31L24 20L33 30L44 25L47 19L46 29L40 34L35 31L32 37Z',tinta);
   forma(c,'M46 34L41 51L34 62L34 55L39 40L35 38Z',gris);
   forma(c,'M21 55L31 53L35 59Q29 70 21 62Z',tinta);
   linea(c,'M24 39L28 42M36 40L41 38M31 38L28 49',tinta,1.7);
   linea(c,'M24 58L26 60M32 57Q31 62 28 62',luz,1.6);
   // Orillos tejidos.
   for(const x of [1,97]){c.fillStyle='#9e6449';c.fillRect(x,0,1.7,200)}
   for(let j=0;j<196;j++){c.fillStyle='#55392610';c.fillRect(0,j*1.03,100,.32)}
 }
 // Niña con el gato de la suerte en brazos, sobre el lienzo carmesí.
 function nina(c){
   fondo(c,'#ae2447','#db3b30');
   const oro='#f2b34e',rojo='#a01f29',tinta='#301e29',piel='#ffc391',marfil='#ffedcd';
   forma(c,'M5 0H44L0 42V21ZM100 42V67L68 100H45Z','#ee516c35');
   for(const x of [12,88]){
     circulo(c,x,53,18,'#8e204329');circulo(c,x,53,13,'#c335442e')
   }
   forma(c,'M40 82L58 80L57 89Q47 94 37 89L40 85Z',rojo,oro,1.5);
   forma(c,'M41 42Q59 32 62 47L66 80Q52 87 35 81L38 64Q28 59 34 47Z','#bc3821',oro,1.4);
   forma(c,'M55 50L60 57L62 79L56 81Z','#35514d');
   linea(c,'M38 77Q48 81 64 76M58 55L61 79',oro,1.3);
   for(const x of [44,55])circulo(c,x,23,6.1,tinta);
   circulo(c,49,32,12.5,tinta);circulo(c,49,34,10.5,piel);
   forma(c,'M38 32Q38 20 51 21Q63 23 59 34L56 28L48 27L50 25Z',tinta);
   for(let i=0;i<5;i++)circulo(c,55+2*Math.cos(i*1.257),22+2*Math.sin(i*1.257),1.78,'#ed502a');
   circulo(c,55,22,1.3,oro);
   linea(c,'M41 34Q43 32 45 33M50 32Q52 30 54 32',tinta,1.03);
   circulo(c,44,34,1,tinta);circulo(c,52,33,1,tinta);
   circulo(c,42,37,1.6,'#ed7e64');circulo(c,54,36,1.6,'#ed7e64');
   linea(c,'M46 38Q48 40 50 37',rojo,1.2);
   // El gato asoma junto a la mejilla, con una pata levantada.
   forma(c,'M31 42L30 35L36 38L42 35L43 42Q48 48 43 51L51 59L40 65L33 55Q26 51 31 42Z',marfil,'#86412c',1);
   forma(c,'M30 36L35 39L30 42ZM38 39L42 36L43 42Z','#bd6945');
   linea(c,'M32 45L34 44M39 44L41 45M35 47Q37 49 38 47',tinta,1.05);
   linea(c,'M34 53L43 50',rojo,2.1);circulo(c,39,53,1.8,oro);
   linea(c,'M35 56L28 50L28 45',marfil,4);
   forma(c,'M59 46Q64 50 63 58L49 66L45 57L54 54L52 49Z',rojo,oro,1.1);
   circulo(c,45,59,3.8,piel);
   circulo(c,41,71,8.5,'#50736c');linea(c,'M33 71L49 71M38 79H45',oro,1.45);
   linea(c,'M41 80V86',oro,1.9)
 }
 // Portada verde, con una figura leyendo junto a la ventana.
 function lector(c){
   fondo(c,'#728069','#414936');
   forma(c,'M0 0H35L62 36H0Z','#223133');
   forma(c,'M0 48H100V71H0Z','#aa864a');
   forma(c,'M53 48H100V71H90Z','#f3d09a');
   forma(c,'M0 75L45 67L100 72V100H0Z','#30282a');
   forma(c,'M53 53L70 56L61 69L48 65Z','#c18661');
   forma(c,'M39 98L43 74L53 66L62 69L69 65L85 72L94 99Z','#192532');
   forma(c,'M41 57L52 48L55 41L67 42L72 52L80 57Z','#362936');
   forma(c,'M32 85L53 80L70 87L83 81L78 96L64 99L44 94Z','#e7c999')
 }
 // Rostro a dos tintas, con rayos y un arco dorado en el paspartú.
 function metropolis(c){
   fondo(c,'#e0d4c7','#c2b9ae');
   c.save();c.translate(16,12);c.scale(.68,.76);
   const noche='#171824',ocre='#b77b35',oro='#f3c069',plata='#dad5d1',gris='#736e86';
   c.beginPath();c.rect(0,0,100,100);c.clip();
   fondo(c,'#292636',noche);
   for(let i=0;i<10;i++){
     linea(c,'M50 62L'+(i*14-13)+' 0','#9c896b',.72)
   }
   forma(c,'M0 46Q0 6 50 3Q100 6 100 46V66H0Z',ocre);
   forma(c,'M0 46Q0 6 50 3V65H0Z',oro);
   forma(c,'M9 49Q9 12 50 10Q91 12 91 49V59L85 63V86L99 89V100H1V89L15 86V62L9 59Z',noche);
   forma(c,'M14 48Q13 19 50 13L50 21L36 23L22 30Z','#564234');
   forma(c,'M50 12L77 22L86 44L70 28L50 22Z',gris);
   // Los dos perfiles coinciden en la nariz, el labio y la línea del mentón.
   for(const lado of [-1,1]){
     c.save();c.translate(50,0);c.scale(lado,1);
     const claro=lado<0?oro:plata,medio=lado<0?ocre:gris;
     forma(c,'M0 23Q29 28 29 47L24 64L9 75H0Z',medio);
     forma(c,'M0 25L18 32L23 44L8 42L4 48L0 45ZM7 57L23 52L21 57L9 64ZM0 67L11 66L5 72H0Z',claro);
     forma(c,'M0 45L4 57L9 59L0 62ZM5 48Q14 39 25 47L16 46L12 48ZM6 50L18 48L24 49L16 53L10 53Z',noche);
     linea(c,'M10 50L19 50',claro,1.1);
     forma(c,'M0 62L11 65L0 66ZM6 78L23 68L22 79L43 91L14 88Z',medio);
     linea(c,'M2 81L14 92L42 95',claro,1.2);
     c.restore()
   }
   c.restore()
 }
 return {colocar,caballo,nina,lector,metropolis,boda,papiro,tresFiguras,flores}
})();
