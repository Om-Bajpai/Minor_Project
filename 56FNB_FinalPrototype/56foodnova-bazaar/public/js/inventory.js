(function(){
  'use strict';

  const grid=document.querySelector('#invGrid');
  if(!grid) return;

  function element(tag,className,text){
    const node=document.createElement(tag);
    if(className) node.className=className;
    if(text!=null) node.textContent=text;
    return node;
  }

  fetch('/inventory/manifest.json')
    .then(response=>{
      if(!response.ok) throw new Error('Inventory request failed: '+response.status);
      return response.json();
    })
    .then(modules=>{
      if(!Array.isArray(modules)) throw new Error('Inventory response was not a list');
      grid.replaceChildren();
      modules.forEach(module=>{
        const card=element('article','inv-card');
        const head=element('div','inv-card-head');
        head.append(element('span','inv-icon',module.icon||'🍽️'),element('h3',null,module.name));
        const open=element('a','inv-open','Open ↗');
        open.href=module.page||'#';
        open.setAttribute('aria-label','Open '+module.name);
        if(!module.page){
          open.removeAttribute('href');
          open.setAttribute('aria-disabled','true');
          open.classList.add('disabled');
        }
        head.appendChild(open);
        card.append(head,element('p','desc',module.desc));
        grid.appendChild(card);
      });
    })
    .catch(error=>{
      console.error('Could not load inventory:',error);
      grid.replaceChildren(element('p','empty-state','Inventory could not be loaded. Refresh the page to try again.'));
    });
})();
