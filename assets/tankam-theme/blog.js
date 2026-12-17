(() => {
 'use strict';
 const d=document,$=id=>d.getElementById(id),fr=d.documentElement.lang==='fr',t=(en,frText)=>fr?frText:en;
 const posts=window.BLOG_POSTS;
 if(!Array.isArray(posts)){ $('posts').textContent=t('The blog could not be loaded. Please reload the page.','Impossible de charger le blog. Rechargez la page.');return;}
 const cats={plant:t('Plant health & epidemiology','Santé des plantes et épidémiologie'),modelling:t('Modelling & complex systems','Modélisation et systèmes complexes'),digital:t('Digital agriculture','Agriculture numérique'),evolution:t('Evolution & genetics','Évolution et génétique'),math:t('Mathematics & music','Mathématiques et musique'),society:t('Science, technology & society','Science, technologie et société')};
 const arts={plant:'mixture',modelling:'inference',digital:'digital',evolution:'evolution',math:'math',society:'society'};
 const labels={en:t('English articles','Articles en anglais'),fr:t('French articles','Articles en français'),und:t('Repositories / language unspecified','Dépôts / langue non précisée')};
 const normalise=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘']/g,'').replace(/[-–—]/g,' ').toLowerCase();
 const tagKey=s=>normalise(s).trim();
 const search=$('mini-search'),source=$('source'),language=$('article-language'),sort=$('sort'),postsEl=$('posts'),tagsEl=$('topics');
 const selected=new Set();let group='',limit=11;
 function node(tag,value,cls){const e=d.createElement(tag);if(cls)e.className=cls;if(value!=null)e.textContent=value;return e;}
 function el(tag,cls,children=[]){const e=node(tag,null,cls);children.filter(Boolean).forEach(ch=>e.append(ch));return e;}
 function safeLink(url,label,cls){const a=node('a',label,cls);try{const u=new URL(url);if(u.protocol==='https:'||u.protocol==='http:'){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';}}catch{}return a;}
 function option(select,value,label){const o=node('option',label);o.value=value;select.append(o);}
 const categoryButtons=new Map();
 function addCat(key,label){const b=node('button',label,'filter');b.type='button';b.setAttribute('aria-pressed',String(key===group));b.addEventListener('click',()=>{group=key;limit=11;render();});$('categories').append(b);categoryButtons.set(key,b);}
 addCat('',t('All topics','Tous les sujets'));
 Object.entries(cats).forEach(([k,label])=>{if(posts.some(p=>p.category===k))addCat(k,label);});
 [...new Set(posts.map(p=>p.source))].sort().forEach(s=>option(source,s,s));
 Object.entries(labels).forEach(([k,label])=>{if(posts.some(p=>(p.language||'und')===k))option(language,k,label);});
 const tagMap=new Map();posts.forEach(p=>(p.tags||[]).forEach(tag=>{const key=tagKey(tag);if(!tagMap.has(key))tagMap.set(key,tag);}));
 const tagInputs=new Map();
 [...tagMap.entries()].sort((a,b)=>a[1].localeCompare(b[1],fr?'fr':'en')).forEach(([key,label])=>{
    const checked=node('input');checked.type='checkbox';checked.value=key;
    checked.addEventListener('change',()=>{if(checked.checked)selected.add(key);else selected.delete(key);limit=11;render();});
    tagsEl.append(el('label','tag-option',[checked,node('span',label)]));tagInputs.set(key,checked);
 });
 const tagToggle=key=>{if(selected.has(key))selected.delete(key);else selected.add(key);limit=11;render();};
 function tagButton(tag){
   const b=node('button',tag,'blog-tag');b.type='button';b.setAttribute('aria-pressed',String(selected.has(tagKey(tag))));b.setAttribute('aria-label',t('Filter by ','Filtrer par ')+tag);
   b.addEventListener('click',()=>{tagToggle(tagKey(tag));$('blog-filter-panel').scrollIntoView({block:'start'});});return b;
 }
 function dateDisplay(p){
   if(!fr)return p.date;
   if(!p.sortDate)return p.date==='repo (notebook)'?'Dépôt (notebook)':p.date==='repo'?'Dépôt':p.date;
   const s=p.sortDate;
   const parsed=new Date(s.length===7?s+'-01T12:00:00Z':s+'T12:00:00Z');
   if(!Number.isFinite(parsed.getTime()))return p.date;
   return (p.source==='GitHub'&&p.date.startsWith('Created:')?'Créé en ':'')+new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric',...(s.length>7?{day:'numeric'}:{}),timeZone:'UTC'}).format(parsed);
 }
 function card(p,featured){
   const picture=node('img');picture.src='../assets/tankam-theme/blog-art/'+(arts[p.category]||'network')+'.svg';picture.alt='';picture.loading='lazy';picture.decoding='async';
   const image=el('div','blog-art',[picture]);
   const heading=el('h3',null,[safeLink(p.url,p.title)]);
   const meta=el('div','blog-meta',[node('span',p.source,'source'),node('span','·'),node('span',dateDisplay(p))]);
   const tagList=el('div','blog-card-tags',(p.tags||[]).map(tagButton));
   const action=el('div','blog-actions',[safeLink(p.url,p.source==='GitHub'?t('View repository ↗','Voir le dépôt ↗'):t('Read article ↗','Lire l’article ↗'))]);
   const body=el('div','blog-body',[node('p',cats[p.category]||t('Other','Autres'),'category'),heading,meta,node('p',(fr&&p.excerptFr)||p.excerpt||'','blog-excerpt'),tagList,action]);
   const entry=el('article','blog-card'+(featured?' featured':''),[image,body]);if(p.id)entry.id=p.id;return entry;
 }
 function sortTime(p){
   if(!p.sortDate)return null;
   const s=p.sortDate;let value=Date.parse(s.length===7?s+'-01':s);
   return Number.isFinite(value)?value:null;
 }
 function render(){
    categoryButtons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===group)));
    tagInputs.forEach((input,key)=>input.checked=selected.has(key));
    $('tag-summary').textContent=t('Detailed tags','Mots-clés détaillés')+(selected.size?' ('+selected.size+')':'');
    $('active-tags').replaceChildren(...Array.from(selected).map(key=>{const b=node('button',(tagMap.get(key)||key)+' ×','active-tag');b.type='button';b.setAttribute('aria-label',t('Remove filter ','Retirer le filtre ')+(tagMap.get(key)||key));b.addEventListener('click',()=>tagToggle(key));return b;}));
    const query=normalise(search.value).trim().split(/\s+/).filter(Boolean);
    let list=posts.filter(p=>{
       const hay=normalise([p.title,p.excerpt,p.excerptFr,p.source,p.date,cats[p.category],...(p.tags||[])].filter(Boolean).join(' '));
       return (!group||p.category===group)&&(!source.value||p.source===source.value)&&(!language.value||(p.language||'und')===language.value)&&(!selected.size||(p.tags||[]).some(tag=>selected.has(tagKey(tag))))&&query.every(term=>hay.includes(term));
    });
    if(sort.value==='title')list.sort((a,b)=>a.title.localeCompare(b.title,fr?'fr':'en'));
    else list.sort((a,b)=>{const aTime=sortTime(a),bTime=sortTime(b);if(aTime===null&&bTime===null)return 0;if(aTime===null)return 1;if(bTime===null)return -1;return sort.value==='oldest'?aTime-bTime:bTime-aTime;});
    const visible=list.slice(0,limit);
    const feature=!group&&!source.value&&!language.value&&!selected.size&&!query.length&&sort.value==='newest';
    postsEl.replaceChildren(...visible.map((p,i)=>card(p,feature&&i===0)));
    $('post-count').textContent=list.length===1?t('1 result','1 résultat'):list.length+' '+t('results','résultats');
    $('empty-state').hidden=list.length!==0;
    $('load-more-section').hidden=list.length<=limit;
    $('shown-count').textContent=t('Showing ','Affichage de ')+visible.length+' / '+list.length;
 }
 function reset(){group='';selected.clear();source.value='';language.value='';search.value='';sort.value='newest';limit=11;render();search.focus();}
 [source,language,sort].forEach(e=>e.addEventListener('change',()=>{limit=11;render();}));
 search.addEventListener('input',()=>{limit=11;render();});
 $('reset').addEventListener('click',reset);$('empty-reset').addEventListener('click',reset);
 $('load-more').addEventListener('click',()=>{const old=limit;limit+=9;render();const item=postsEl.children[old];if(item){item.setAttribute('tabindex','-1');item.focus({preventScroll:true});}});
 render();
 if(location.hash){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{id='';}const record=posts.find(p=>p.id===id);if(record){limit=posts.length;render();const target=$(id);if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}}
})();
