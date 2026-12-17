'use strict';
{
  const entrada=new URL(location.href);
  if(entrada.searchParams.has('actualizar')){
    entrada.searchParams.delete('actualizar');
    history.replaceState(history.state,'',entrada);
  }
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register(new URL('actualizaciones.js',document.currentScript.src),{updateViaCache:'none'})
      .catch(error=>console.warn('Actualización automática no disponible',error));
  }
}
