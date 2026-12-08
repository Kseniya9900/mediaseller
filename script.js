'use strict';
// Accessible mobile menu; closes on navigation, Escape and desktop resize.
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  nav.classList.toggle('is-open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
window.matchMedia('(min-width: 1121px)').addEventListener('change', event => { if (event.matches) setMenu(false); });
// Native details/summary supports keyboard navigation without JavaScript.
// Keep only one service open at a time.
const services = [...document.querySelectorAll('.service')];
services.forEach(service => service.addEventListener('toggle', () => {
  if (service.open) services.forEach(other => { if (other !== service) other.open = false; });
}));
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', event => {
  const service = document.getElementById(link.dataset.service);
  if (!service) return;
  event.preventDefault();
  service.open = true;
  service.scrollIntoView({block: 'start'});
  service.querySelector('summary').focus({preventScroll: true});
}));
// Destination URLs not provided: avoid navigation to a fabricated address.
const toast = document.querySelector('.toast');
let toastTimer;
document.querySelectorAll('[data-pending]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}));



(() => {
  document.querySelectorAll('.ms-showcase').forEach(section => {
    if (section.dataset.ready) return;
    section.dataset.ready = '1';
    const viewport = section.querySelector('.ms-viewport');
    const track = section.querySelector('.ms-track');
    const originals = [...track.children];
    const pause = section.querySelector('.ms-pause');
    const controls = [...section.querySelectorAll('[data-ms-step]')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let keyboard = false;
    let paused = reduced.matches, hovering = null, opened = null, down = null, suppressUntil = 0, resume = 0, span = 0, last = 0, remainder = 0;
    const clones = () => originals.map(c => {const n = c.cloneNode(true);n.dataset.clone = '1';n.setAttribute('aria-hidden','true');n.tabIndex=-1;return n;});
    const pre = clones(), post = clones(); track.prepend(...pre);track.append(...post);
    const cards = [...track.children];
    function measure(initial=false){const prev=span;span=originals[0].offsetLeft-pre[0].offsetLeft;if(initial) viewport.scrollLeft=span;else if(prev && Math.abs(prev-span)>1) viewport.scrollLeft=span+(((viewport.scrollLeft%prev)+prev)%prev)/prev*span;}
    function flip(card,on){card.classList.toggle('is-flipped',on);card.setAttribute('aria-expanded',String(on));card.querySelector('.ms-front').setAttribute('aria-hidden',String(on));card.querySelector('.ms-back').setAttribute('aria-hidden',String(!on));card.querySelector('.ms-close').tabIndex=on&&!card.dataset.clone?0:-1;if(on) card.querySelector('.ms-full').scrollTop=0;}
    function close(){if(opened){flip(opened,false);opened=null;resume=performance.now()+700;}}
    function open(c){if(opened!==c){close();opened=c;flip(c,true);}}
    function updatePause(){pause.innerHTML=paused?"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1em\" height=\"1em\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\" style=\"display:inline-block;vertical-align:-0.12em;flex-shrink:0\"><path d=\"m8 5 11 7-11 7z\" fill=\"currentColor\" stroke=\"none\"/></svg>":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1em\" height=\"1em\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\" style=\"display:inline-block;vertical-align:-0.12em;flex-shrink:0\"><path d=\"M9 5v14m6-14v14\"/></svg>";pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Запустить движение':'Остановить движение');}
    updatePause();pause.addEventListener('click',()=>{paused=!paused;updatePause();});reduced.addEventListener('change',e=>{paused=e.matches;updatePause();});
    cards.forEach(c=>{
      flip(c,false);
      c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=c;open(c);}});
      c.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){if(hovering===c)hovering=null;if(opened===c)close();}});
      c.addEventListener('click',e=>{if(e.target.closest('.ms-close')){close();return;}if(performance.now()<suppressUntil || e.pointerType==='mouse')return;if(opened===c && e.target.closest('.ms-full'))return;if(opened===c)close();else open(c);});
      c.addEventListener('keydown',e=>{if(e.key==='Escape'){close();c.focus({preventScroll:true});}else if(e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();opened===c?close():open(c);}});
      c.addEventListener('focusout',e=>{if(opened===c&&!c.contains(e.relatedTarget)&&!hovering)close();});
    });
    viewport.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.target.closest('.ms-card')&&!e.target.closest('.ms-full')&&e.cancelable)e.preventDefault();down={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};if(e.pointerType!=='mouse'){hovering=null;if(opened&&!opened.contains(e.target))close();}}, {passive:false});
    viewport.addEventListener('pointermove',e=>{if(down&&down.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)down.moved=true;},{passive:true});
    function release(e){if(!down||down.id!==e.pointerId)return;if(down.moved||e.type==='pointercancel')suppressUntil=performance.now()+350;down=null;resume=Math.max(resume,performance.now()+1200);}
    window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
    viewport.addEventListener('wheel',()=>{resume=performance.now()+1200;},{passive:true});
    document.addEventListener('pointerdown',e=>{if(!section.contains(e.target)){close();hovering=null;}},{passive:true});
    section.addEventListener('keydown',()=>{keyboard=true;},true);
    section.addEventListener('pointerdown',()=>{keyboard=false;},true);
    controls.forEach(button=>button.addEventListener('click',()=>{
      close();hovering=null;resume=performance.now()+1500;
      if(!span)return;
      let x=viewport.scrollLeft;while(x<span*.5)x+=span;while(x>=span*1.5)x-=span;
      if(Math.abs(x-viewport.scrollLeft)>1)viewport.scrollLeft=x;
      const stride=originals[1].offsetLeft-originals[0].offsetLeft;
      viewport.scrollTo({left:x+Number(button.dataset.msStep)*stride,behavior:reduced.matches?'auto':'smooth'});
    }));
    measure(true);new ResizeObserver(()=>measure()).observe(viewport);
    function frame(t){const dt=Math.min(40,t-(last||t));last=t;if(span&&!paused&&!hovering&&!opened&&!down&&t>resume&&!(keyboard&&section.contains(document.activeElement))){remainder+=dt*.034;const step=Math.floor(remainder);remainder-=step;if(step){let pos=viewport.scrollLeft+step;while(pos>=span*2)pos-=span;while(pos<span*.5)pos+=span;viewport.scrollLeft=pos;}}requestAnimationFrame(frame);}
    requestAnimationFrame(frame);
  });
})();

// 04/05. Keep the approved two-line headline inside its desktop column;
// the logo marquee has its own lifecycle, independent of the services carousel.
(() => {
  const heading = document.querySelector('.mc-headline');
  const main = document.querySelector('.mc-main');
  const mobile = matchMedia('(max-width:760px)');
  const fit = () => {
    if (!heading || !main) return;
    heading.style.fontSize = '';
    if (mobile.matches) return;
    const base = parseFloat(getComputedStyle(heading).fontSize);
    // Measure the actual unwrapped text rather than the block's width.
    const needed = Math.max(...[...heading.children].map(line => {
      const range = document.createRange(); range.selectNodeContents(line);
      return range.getBoundingClientRect().width;
    }));
    if (needed > main.clientWidth) heading.style.fontSize = (base * main.clientWidth / needed * .995) + 'px';
  };
  if (main && 'ResizeObserver' in window) new ResizeObserver(fit).observe(main);
  else window.addEventListener('resize', fit);
  document.fonts?.ready.then(fit); fit();
  document.querySelectorAll('.mc-brands').forEach(section => {
    const viewport = section.querySelector('.mc-brand-window');
    const track = section.querySelector('.mc-brand-track');
    const group = section.querySelector('.mc-brand-group');
    const button = section.querySelector('.mc-brands-label');
    if (!viewport || !track || !group || !button) return;
    const duplicate = group.cloneNode(true); duplicate.setAttribute('aria-hidden','true');
    duplicate.querySelectorAll('img').forEach(img => img.alt = ''); track.append(duplicate);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduced.matches;
    function updatePause() {
      section.classList.toggle('is-paused',paused);
      button.setAttribute('aria-pressed',String(paused));
      const label = paused ? 'Запустить движение логотипов' : 'Остановить движение логотипов';
      button.setAttribute('aria-label',label);button.title=label;
    }
    function measure() {
      // Each half must cover the viewport so the seam is never exposed.
      const width = Math.ceil(viewport.clientWidth);
      group.style.minWidth = duplicate.style.minWidth = width + 'px';
      const distance = group.getBoundingClientRect().width;
      if (distance > 0) { const duration=(distance/56).toFixed(2)+'s'; if (viewport.style.getPropertyValue('--mc-duration') !== duration) viewport.style.setProperty('--mc-duration',duration); viewport.classList.add('is-ready'); }
    }
    button.addEventListener('click',()=>{paused=!paused;updatePause();});
    reduced.addEventListener('change',e=>{paused=e.matches;updatePause();});
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(viewport);
    else window.addEventListener('resize',measure);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries=>section.classList.toggle('is-offscreen',!entries[0].isIntersecting)).observe(section);
    Promise.all([...group.querySelectorAll('img')].map(img=>img.decode?.().catch(()=>{}) || Promise.resolve())).then(measure);
    measure(); updatePause();
  });
})();

// 06. Прототип формы: браузер проверяет обязательные поля, данные никуда не отправляются.
(() => {
  document.querySelectorAll('.mf-form').forEach(form => {
    const button = form.querySelector('.mf-submit');
    const status = form.querySelector('.mf-status');
    if (!button || !status) return;
    const name = form.elements.namedItem('name');
    name.addEventListener('input', () => name.setCustomValidity(''));
    form.addEventListener('input', () => { status.hidden = true; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!name.value.trim()) { name.setCustomValidity('Введите ваше имя.'); name.reportValidity(); return; }
      if (!form.reportValidity()) return;
      status.textContent = 'Поля заполнены корректно. Отправка заявок пока не подключена.';
      status.hidden = false;
    });
    button.disabled = false;
  });
})();
