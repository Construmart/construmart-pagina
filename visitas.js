// Cuenta visitas y toques a WhatsApp. No guarda nombre, teléfono ni ubicación.
(function(){
  var ruta=location.pathname.replace(/\/$/,"")||"/";
  function manda(t,n){try{fetch("/api/visita",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({t:t,p:ruta,n:n}),keepalive:true}).catch(function(){})}catch(e){}}
  var hoy=new Date().toDateString(),n=1;
  try{if(localStorage.getItem("cm_visita")===hoy)n=0;else localStorage.setItem("cm_visita",hoy)}catch(e){}
  manda("visita",n);
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a)manda("whatsapp",0)},true);
})();
