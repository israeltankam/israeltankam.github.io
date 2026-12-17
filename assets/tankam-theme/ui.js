(() => {
  const search=document.getElementById('project-search');
  const filters=Array.from(document.querySelectorAll('[data-filter]'));
  const cards=Array.from(document.querySelectorAll('[data-category]'));
  if(search && filters.length && cards.length){
    let active='all';
    const normalise=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const update=()=>{
      let count=0; const q=normalise(search.value.trim());
      cards.forEach(card=>{
        const matches=(active==='all'||card.dataset.category.split(' ').includes(active))&&normalise(card.textContent+' '+(card.dataset.keywords||'')).includes(q);
        card.hidden=!matches;if(matches)count++;
      });
      const n=document.getElementById('project-count');
      if(n)n.textContent=count+' '+(count===1?n.dataset.singular:n.dataset.plural);
      document.getElementById('no-results').hidden=count!==0;
    };
    filters.forEach(button=>button.addEventListener('click',()=>{active=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));update();}));
    search.addEventListener('input',update);update();
    document.getElementById('reset-filters').addEventListener('click',()=>{search.value='';filters[0].click();search.focus();});
  }
  const expanded=document.querySelectorAll('details[data-expand]');
  document.getElementById('expand-all')?.addEventListener('click',()=>expanded.forEach(d=>d.open=true));
  document.getElementById('collapse-all')?.addEventListener('click',()=>expanded.forEach(d=>d.open=false));
  document.getElementById('print-cv')?.addEventListener('click',()=>{
    const initial=Array.from(document.querySelectorAll('details')).map(d=>[d,d.open]);
    initial.forEach(([d])=>d.open=true);
    window.addEventListener('afterprint',()=>initial.forEach(([d,o])=>d.open=o),{once:true});
    window.print();
  });
})();
