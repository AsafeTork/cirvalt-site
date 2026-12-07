// CIRVALT MODULE
// ID: CV-CORP-IMPACT-a9087c22-8057-4a9f-b7c1-f14381914c30
// DOMAIN: IMPACT
// PURPOSE: site/identidade/servicos/interface.js
// CIRVALT MODULE: CV-IMPACT-SECTION-e90b32d0-c76e-48bc-9ccd-3bbda4b33f06 | Responsabilidade: site/identidade/servicos/interface.js. Mantenha esta lógica neste módulo e conecte outros domínios por contratos explícitos.
(()=>{
 const root=document.documentElement;
 const read=(key)=>{try{return localStorage.getItem(key)}catch{return null}};
 const save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
 const remove=(key)=>{try{localStorage.removeItem(key)}catch{}};
 const tabs=[...document.querySelectorAll('[role="tab"]')];
 const density=document.getElementById('density-setting');
 const motion=document.getElementById('motion-setting');
 const clear=document.getElementById('clear-preferences');
 const feedback=document.getElementById('settings-feedback');
 const currentSideLink=document.querySelector('.sidebar .nav-link[aria-current=page]');
 if(currentSideLink&&matchMedia('(max-width:760px)').matches){const sideNav=currentSideLink.parentElement;const linkBox=currentSideLink.getBoundingClientRect();const navBox=sideNav.getBoundingClientRect();if(linkBox.left<navBox.left)sideNav.scrollLeft-=navBox.left-linkBox.left;else if(linkBox.right>navBox.right)sideNav.scrollLeft+=linkBox.right-navBox.right;}
 const savedDensity=read('cirvalt-density');
 if(savedDensity==='compact')root.dataset.density='compact';
 if(motion)motion.checked=read('cirvalt-reduced-motion')==='true';
 if(density)density.value=savedDensity==='compact'?'compact':'comfortable';
 function selectTab(tab,moveFocus=false){
  tabs.forEach(item=>{
   const active=item===tab;
   item.setAttribute('aria-selected',String(active));
   item.tabIndex=active?0:-1;
   const panel=document.getElementById(item.getAttribute('aria-controls'));
   if(panel)panel.hidden=!active;
   if(active&&moveFocus)item.focus();
  });
 }
 tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectTab(tab));
  tab.addEventListener('keydown',event=>{
   let next=index;
   if(event.key==='ArrowRight')next=(index+1)%tabs.length;
   else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=tabs.length-1;
   else return;
   event.preventDefault();selectTab(tabs[next],true);
  });
 });
 density?.addEventListener('change',()=>{
  const value=density.value==='compact'?'compact':'comfortable';
  if(value==='compact'){save('cirvalt-density',value);root.dataset.density=value}
  else{remove('cirvalt-density');delete root.dataset.density}
 });
 motion?.addEventListener('change',()=>{
  if(motion.checked){save('cirvalt-reduced-motion','true');root.dataset.reducedMotion='true'}
  else{remove('cirvalt-reduced-motion');delete root.dataset.reducedMotion}
 });
 clear?.addEventListener('click',()=>{
  remove('cirvalt-density');remove('cirvalt-reduced-motion');
  delete root.dataset.density;delete root.dataset.reducedMotion;
  if(density)density.value='comfortable';if(motion)motion.checked=false;
  if(feedback)feedback.textContent='Preferências locais removidas.';
 });
})();
