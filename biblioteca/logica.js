'use strict';
// Cada columna mantiene la posición original de los tres ejemplares.
// Cada orden enumera las baldas visitadas a las 03:05, 03:10 y 03:15.
const Biblioteca=(()=>{
 const Books=['Luna','Llave','Corona','Pluma','Sol','Torre','Ojo','Pez','Rosa'];
 const CaseColors=['marfil','rubí','zafiro','marfil','jade','rubí','jade','zafiro','marfil'];
 const Hours=['03:05','03:10','03:15'];
 function nueva(){return {tab:0,out:[],book:-1,time:-1,liar:-1,hint:0,seen:[true,false,false]}}
 function caso(hard){
   const colors=CaseColors,hours=Hours,books=Books;
   const top=0,middle=1,bottom=2;
   const shelves=[top,middle,bottom];
   const orders=hard?shelves.flatMap(first=>shelves.filter(s=>s!==first).map(second=>[
     first,second,shelves.find(s=>s!==first&&s!==second)
   ])).filter(order=>order.indexOf(top)<order.indexOf(middle)):[[top,bottom,middle]];

   const witnesses=[
     {name:'El Robot juzgón',short:'Robot',icon:'robot',
      line:'El libro que cayó no era el de la derecha de su balda. Y que conste que la gravedad no tiene bigotes.',
      test:book=>book%3!==2},
     {name:'Cristo de las derivadas',short:'Cristo de las derivadas',icon:'cross',
      line:'Eran las tres y cuarto cuando oí caer el libro. Yo le perdono.',
      test:(_,time)=>hours[time]==='03:15'},
     {name:'Mask of Fear',short:'Mask of Fear',icon:'ghost',
      line:'¿Me prometes que no vas a decirle que he hablado? Vi el lomo al caer. Era blanco. Lo juro.',
      test:book=>colors[book]==='marfil'},
     {name:'La paloma del balcón',short:'Paloma',icon:'dove',
      line:'Desde la balda de abajo me miró y se relamió. El libro cayó después, en otro salto.',
      test:(_,time,order)=>order.indexOf(bottom)<time}
   ].slice(0,hard?4:3);
   function possible(book,time){
     return orders.filter(order=>order[time]===Math.floor(book/3));
   }
   function solve(book,time,liar){
     if(!Number.isInteger(book)||book<0||book>=books.length||book%3===1||
        !Number.isInteger(time)||time<0||time>=hours.length||
        !Number.isInteger(liar)||liar<0||liar>=witnesses.length)return false;
     return possible(book,time).some(order=>
       witnesses.every((w,i)=>w.test(book,time,order)===(i!==liar)));
   }
   function feedback(book,time){
     if(book%3===1)return '¿Cómo quedarían los otros dos libros si cayera ese? Comprueba lo que anotó el perito.';
     if(!possible(book,time).length)return hard?'Esa hora no encaja con las dos huellas que se conservan.':'Revisa la cantidad de leche que quedó en cada balda y la hora de cada golpe.';
     return hard?'Revisa el orden de los saltos. En una misma secuencia tienen que encajar tres declaraciones y fallar solo una.':'Solo uno de los tres testigos miente. Comprueba qué diría cada uno si hubiera caído ese libro a esa hora.';
   }
   return {orders,witnesses,possible,solve,feedback}
 }
 return {Books,CaseColors,Hours,nueva,caso}
})();
if(typeof module!=='undefined')module.exports=Biblioteca;
