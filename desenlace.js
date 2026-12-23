'use strict';
// Mismo texto, silueta y firma en las dos pantallas. Los botones son del móvil.
// El montaje a 24 fps incluye el libro y el vuelo a partir del Ponte Vecchio.
const Desenlace=(()=>{
 const pausa=3*8*.174;
 const tarjeta=`<div class="kicker">Nos vamos a</div><h2>Florencia</h2><p class="date">Del 11 al 15 de febrero de 2027</p><svg viewBox="0 0 420 150" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" class="city" aria-hidden="true">
 <path d="M5 132h410M13 131v-18l15-7 12 7v7h7V99l13-8 12 8v22h5v-17l10-6 10 5V85h-3l1-6h5V43h-3v-6h4v3h4v-3h4v3h4v-3h4v6h-3v37h9v6h-3v35l15-10 13 8V93l17-10 12 7v22h7V76h4v-7h4v7h5v-7h4v7h3v34h9V76h-3l9-10V54h5v8l18 13v36h6V84l5-3v-7h2Q249 42 277 26v-7l5-3V9m-3 3h6m-4 4 5 3v7q30 16 32 48h2v7l6 3v27h5v-8l13-9 13 9v15h10V90h4V75l5-8 5 8v15h3v20h6v-8l10-5 10 5v30"/>
 <path d="M242 84h84m-80-9h73m-42-49h9m-5 1q-17 20-20 48m23-48q17 19 19 48m-21-46v46M98 86h23m-17-35v8m5-8v8m75 29h20m-20 11h20m-20 10h20M156 132v-15l27-5 32 5v15m0-14q34-30 70 0v14m0-14 40-6v20m-110-12h70M55 132v-9h8v9m40 0v-21q5-10 10 0v21m113 0q1-20 20 0m4 0q1-20 21 0M36 138h63m10 3h70m91-1h74m12-3h40"/>
 <path d="M37 67l7 3 6-5m-2 12 6 3 7-5m83-25 5 2 6-5m190 5 6 3 7-6M17 133h389"/></svg>
 <p>Cinco días para los dos. El Platón se queda en casa.</p>
 <p class="sign">Felices Reyes.<br>Álvaro</p>`;
 return {tarjeta,pausa,puente:9.4+pausa,duracion:1017/24}
})();
