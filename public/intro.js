try{if(sessionStorage.getItem("ny202in")||matchMedia("(prefers-reduced-motion: reduce)").matches){var _i=document.getElementById("intro");_i.parentNode.removeChild(_i)}}catch(e){}
document.documentElement.classList.remove("inpre");
try{requestAnimationFrame(function(){var i=document.getElementById("intro");if(i)i.classList.add("go")})}catch(e){var j=document.getElementById("intro");if(j)j.className+=" go"}
