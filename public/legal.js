
(function(){
var pmOff=function(m){if(m&&m.parentNode){m.parentNode.classList.add('txt');m.remove()}};document.addEventListener('error',function(e){if(e.target&&e.target.hasAttribute&&e.target.hasAttribute('data-pm'))pmOff(e.target)},true);[].forEach.call(document.querySelectorAll('img[data-pm]'),function(m){if(m.complete&&!m.naturalWidth)pmOff(m)});
var S=window.SELLER||{},q=new URLSearchParams(location.search),K='ny202v4:';
if(q.get('embed'))document.body.classList.add('embed');
var host=location.hostname&&!/claudeusercontent|localhost|127\.0\.0\.1/.test(location.hostname)?location.hostname:'';
var site=host?host.replace(/^www\./,'www.'):'';
var ph={tr:{address:'adres eklenecek',phone:'telefon eklenecek',whatsapp:'WhatsApp numarası eklenecek',email:'e-posta eklenecek',name:'ad soyad eklenecek',site:'alan adı'},en:{address:'address to be added',phone:'phone to be added',whatsapp:'WhatsApp number to be added',email:'email to be added',name:'name to be added',site:'domain'}};
function fill(){document.querySelectorAll('[data-s]').forEach(function(el){var k=el.getAttribute('data-s'),lang=(el.closest('[lang]')||document.documentElement).getAttribute('lang')=='en'?'en':'tr',v=k==='site'?site:S[k];
 if(k==='email'&&v){el.innerHTML='';var a=document.createElement('a');a.href='mailto:'+v;a.textContent=v;el.appendChild(a);return;}
 if(k==='site'&&!v){el.textContent=S.brand||'Nyasa202';return;}
 if(k==='taxNo'&&!v){el.textContent='';return;}
 if(v){el.textContent=v;}else{el.innerHTML='';var m=document.createElement('mark');m.className='todo';m.textContent='['+(ph[lang][k]||k)+']';el.appendChild(m);}});
 document.querySelectorAll('[data-tax]').forEach(function(el){el.hidden=!S.taxNo;});}
function order(){if(!q.get('o'))return;var d=null;try{d=JSON.parse(localStorage.getItem(K+'coDoc')||'null')}catch(e){}if(!d)return;
 document.querySelectorAll('.orderbox').forEach(function(box){var en=box.getAttribute('data-order')=='en',L=function(a,b){return en?b:a};box.innerHTML='';
  var h=document.createElement('div');function row(k,v){var p=document.createElement('div');var b=document.createElement('b');b.textContent=k+': ';p.appendChild(b);p.appendChild(document.createTextNode(v||'—'));h.appendChild(p);}
  row(L('Alıcı','Buyer'),d.buyer.name);row(L('Telefon','Phone'),d.buyer.phone);row(L('Teslim yeri','Delivery to'),d.buyer.where);row(L('Ödeme','Payment'),d.method);row(L('Tarih','Date'),new Date(d.at).toLocaleString(en?'en-GB':'tr-TR'));box.appendChild(h);
  var t=document.createElement('table');d.items.forEach(function(it){var tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');a.textContent=it.n+(it.o?' ('+it.o+')':'')+' × '+it.q;b.textContent=it.a;tr.appendChild(a);tr.appendChild(b);t.appendChild(tr);});
  d.rows.forEach(function(r){var tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');a.textContent=en?r[1]:r[0];b.textContent=r[2];tr.appendChild(a);tr.appendChild(b);t.appendChild(tr);});
  var tr=document.createElement('tr');tr.className='tot';var a=document.createElement('td'),b=document.createElement('td');a.textContent=L('Toplam (vergiler dahil)','Total (taxes included)');b.textContent=d.total;tr.appendChild(a);tr.appendChild(b);t.appendChild(tr);box.appendChild(t);});}
function setLang(l){document.querySelectorAll('section[lang]').forEach(function(s){s.hidden=s.getAttribute('lang')!==l});document.documentElement.lang=l;document.querySelectorAll('[data-t]').forEach(function(e){e.textContent=e.getAttribute('data-'+l)});document.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l)});}
document.querySelectorAll('.lang button').forEach(function(b){b.onclick=function(){setLang(b.dataset.l);try{localStorage.setItem(K+'lglang',JSON.stringify(b.dataset.l))}catch(e){}}});
var l=q.get('lang');if(!l){try{l=JSON.parse(localStorage.getItem(K+'lglang')||'null')}catch(e){}}
fill();order();setLang(l==='en'?'en':'tr');
})();
