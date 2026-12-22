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
