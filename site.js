/* SDN Publishing shared script. One copy, used by every page on every author site. */
(function(){
'use strict';
var HUB='https://sdnpublishing.github.io/sdn-publishing/',CDN='https://images-na.ssl-images-amazon.com/images/P/';
/* 1. Covers. Amazon answers a missing cover with a 1-pixel picture, not an error, so check the size as well.
      Tries the other editions of the same book, then draws a plain title card. */
function cover(i){
  if(!/\/images\/P\//.test(i.src)||i.dataset.done)return;
  if(i.complete&&i.naturalWidth>60){i.dataset.done=1;return}
  var l=(i.dataset.alt||'').split(',').filter(Boolean);
  if(l.length){i.dataset.alt=l.slice(1).join(',');i.src=CDN+l[0]+'.01._SL500_.jpg';return}
  i.dataset.done=1;
  var d=document.createElement('div');d.className='nocover';d.textContent=(i.alt||'').replace(/ cover$/,'');
  d.setAttribute('style','width:100%;aspect-ratio:1600/2560;max-height:100%;display:flex;align-items:center;justify-content:center;text-align:center;padding:1rem;box-sizing:border-box;background:#1a1208;color:#e0b44c;border:3px double #c8963e;border-radius:3px;font:400 1rem/1.3 Playfair Display,Georgia,serif');
  if(i.parentNode)i.parentNode.replaceChild(d,i);
}
document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IMG')cover(e.target)},true);
document.addEventListener('error',function(e){if(e.target&&e.target.tagName==='IMG')cover(e.target)},true);
/* 2. Settings: newsletter.json on the hub holds the sign-up address and the store-routing address. */
var cfg=fetch(HUB+'newsletter.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}});
window.SDN={cfg:cfg};
/* 3. Store routing. When "go" is set, an Amazon UK link is swapped for the reader's own store at the moment it is
      used, so links drawn later by a script are covered too. */
var go='';cfg.then(function(c){go=((c&&c.go)||'').replace(/\/$/,'')});
function geo(e){
  if(!go||!e.target||!e.target.closest)return;
  var a=e.target.closest('a[href*="amazon.co.uk"]');if(!a)return;
  var m=a.getAttribute('href').match(/\/dp\/([A-Z0-9]{10})/);
  if(m)a.href=go+'/go/'+m[1]+'?src='+(/\/(game|quiz|explore)-/.test(location.pathname)?'explore':'site');
}
['pointerdown','mousedown','touchstart','focusin','click','auxclick'].forEach(function(t){document.addEventListener(t,geo,{capture:true,passive:true})});
/* 4. Trailers. trailers.json lists the ones that exist, so pages no longer ask for files that are not there. */
function trailers(){
  var n=[].slice.call(document.querySelectorAll('[data-trailer]'));if(!n.length)return;
  fetch(HUB+'trailers.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{}}).then(function(t){
    n.forEach(function(x){var k=x.dataset.trailer,ok=k==='hub'?t.hub:(t.books||[]).indexOf(k)>-1;if(!ok)return;
      var v=x.querySelector('video');v.src=HUB+(k==='hub'?'media/trailer.mp4':'media/'+k+'/short_1080x1920.mp4');x.hidden=false})}).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',trailers);else trailers();
})();
