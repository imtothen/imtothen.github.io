(() => {
  const header = document.querySelector('header');
  const menu = header.querySelector('.menu-toggle');
  const nav = header.querySelector('nav');
  const links = [...nav.children];
  const mobile = matchMedia('(max-width: 700px)');

  function setMenu(open) {
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.firstChild.nodeValue = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click',()=>setMenu(!header.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) setMenu(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout',e=>{
    if(e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change',()=>setMenu(false));
  header.classList.add('enhanced');

  const sections=links.map(link=>document.querySelector(link.hash));
  function update() {
    header.classList.toggle('scrolled',scrollY>12);
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const current = end ? sections.length-1 : sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.35).length-1;
    links.forEach((link,i)=>{
      if(i===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  update();
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
})();

// The poem and the four territories share a language choice within this page.
(() => {
  const controls = document.querySelectorAll('.languages');
  const buttons = document.querySelectorAll('[data-language]');
  const passages = document.querySelectorAll('[data-edition]');
  controls.forEach(group => { group.hidden = false; });
  buttons.forEach(button => button.addEventListener('click', () => {
    const y = button.getBoundingClientRect().top;
    const language = button.dataset.language;
    passages.forEach(passage => { passage.hidden = passage.lang !== language; });
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.language === language)));
    // A change in verse height should leave the current control in place.
    const shift = button.getBoundingClientRect().top - y;
    if (Math.abs(shift)>1) window.scrollBy({top:shift,behavior:'instant'});
  }));
})();
