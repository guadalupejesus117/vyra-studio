const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')});nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false')}));

// Teléfono 3D: arrastrar para girar (ratón y táctil)
(function(){
  const stage=document.querySelector('.phone3d-stage');
  const phone=document.getElementById('phone3d');
  if(!stage||!phone)return;
  let dragging=false,sx=0,sy=0,ry=-18,rx=6,idle;
  const apply=()=>{phone.style.transform='rotateY('+ry+'deg) rotateX('+rx+'deg)';};
  const start=e=>{dragging=true;phone.classList.remove('spin');stage.classList.add('dragging');clearTimeout(idle);const p=e.touches?e.touches[0]:e;sx=p.clientX;sy=p.clientY;apply();};
  const move=e=>{if(!dragging)return;const p=e.touches?e.touches[0]:e;if(e.touches)e.preventDefault();ry+=(p.clientX-sx)*0.6;rx-=(p.clientY-sy)*0.4;rx=Math.max(-30,Math.min(30,rx));sx=p.clientX;sy=p.clientY;apply();};
  const end=()=>{if(!dragging)return;dragging=false;stage.classList.remove('dragging');idle=setTimeout(()=>{phone.style.transform='';phone.classList.add('spin');},3500);};
  stage.addEventListener('mousedown',start);
  window.addEventListener('mousemove',move);
  window.addEventListener('mouseup',end);
  stage.addEventListener('touchstart',start,{passive:false});
  window.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('touchend',end);
})();