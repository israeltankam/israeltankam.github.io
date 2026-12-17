(() => {
  'use strict';
  const d=document, $=id=>d.getElementById(id);
  const fr=d.documentElement.lang==='fr';
  const t=(en,frText)=>fr?frText:en;
  const isPub=d.body.dataset.archive==='publications';
  const records=isPub?window.PUBLICATIONS:window.TALKS;
  if(!Array.isArray(records)){ $('archive-content').textContent=t('The archive could not be loaded. Please reload the page.','Impossible de charger les données. Rechargez la page.'); return; }
  const arts=['inference','mixture','nematode','seasonal','network'];
  const pubKinds={
    journal:t('Journal articles','Articles scientifiques'),
    chapter:t('Book chapters','Chapitres d’ouvrage'),
    conference:t('Conference papers','Articles de conférence'),
    preprint:t('Preprints','Prépublications'),
    report:t('Reports','Rapports'),
    submitted:t('Submitted manuscripts','Manuscrits soumis'),
    ongoing:t('Research in progress','Travaux en cours'),
    thesis:t('PhD thesis','Thèse de doctorat')
  };
  const pubSingular={
    journal:t('Journal article','Article scientifique'),
    chapter:t('Book chapter','Chapitre d’ouvrage'),
    conference:t('Conference paper','Article de conférence'),
    preprint:t('Preprint','Prépublication'),
    report:t('Report','Rapport'),
    submitted:t('Submitted manuscript','Manuscrit soumis'),
    ongoing:t('Work in progress','Travail en cours'),
    thesis:t('PhD thesis','Thèse de doctorat')
  };
  const talkKinds={
    conference:t('Conferences & symposia','Conférences et symposiums'),
    workshop:t('Workshops','Ateliers'),
    poster:t('Posters','Posters'),
    event:t('Research events','Événements scientifiques'),
    debate:t('Public discussions','Conférences-débats')
  };
  const talkSingular={
    conference:t('Conference / symposium','Conférence / symposium'),
    workshop:t('Workshop','Atelier'),
    poster:t('Poster','Poster'),
    event:t('Research event','Événement scientifique'),
    debate:t('Conference-debate','Conférence-débat')
  };
  const labels=isPub?pubKinds:talkKinds, singular=isPub?pubSingular:talkSingular;
  const category=$('category'),year=$('year'),country=$('country'),search=$('search'),order=$('order'),container=$('archive-content');
  const normalise=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘']/g,'').replace(/[-–—]/g,' ').toLowerCase();
  function text(tag,value,className){
    const e=d.createElement(tag);if(className)e.className=className;if(value!=null)e.textContent=value;return e;
  }
  function el(tag,cls,children=[]){const e=text(tag,null,cls);children.filter(Boolean).forEach(ch=>e.append(ch));return e;}
  function a(url,label){
    const e=text('a',label);
    if(/^https:\/\//.test(url)||/^\.\.\/[a-zA-Z0-9_/#.\-]*$/.test(url))e.href=url;
    return e;
  }
  function art(name,cls){
    const i=d.createElement('img');i.src='../assets/tankam-theme/archive-art/'+(arts.includes(name)?name:'network')+'.svg';i.alt='';i.loading='lazy';i.decoding='async';return el('div',cls,[i]);
  }
  function authorLine(s,cls){
    const p=text('p',null,cls);
    const re=/(I\. Tankam(?:[- ]Chedjou)?|I\. T\. Chedjou)(?![A-Za-z])/g;
    let last=0;
    for(const m of s.matchAll(re)){p.append(d.createTextNode(s.slice(last,m.index)),text('strong',m[0]));last=m.index+m[0].length;}
    p.append(d.createTextNode(s.slice(last)));return p;
  }
  function option(select,value,label){const o=text('option',label);o.value=String(value);select.append(o);}
  Object.entries(labels).forEach(([k,label])=>{if(records.some(r=>r.kind===k))option(category,k,label);});
  const years=[...new Set(records.map(r=>r.year))].sort((a,b)=>b-a);
  years.forEach(y=>option(year,y,y+(isPub&&records.some(r=>r.year===y&&r.kind==='ongoing')&&!records.some(r=>r.year===y&&r.kind!=='ongoing')?t(' (planned)',' (prévu)'):'')));
  if(country){
    const raw=[...new Map(records.map(r=>[r.country,fr?r.countryFr:r.country])).entries()].sort((a,b)=>a[1].localeCompare(b[1],fr?'fr':'en'));
    raw.forEach(([k,label])=>option(country,k,label));
  }
  const metric=(id,n,label)=>{const target=$(id);if(target)target.replaceChildren(text('strong',String(n)),text('span',label));};
  if(isPub){
    metric('metric-a',records.filter(r=>r.kind==='journal').length,t('journal articles','articles scientifiques'));
    metric('metric-b',records.length,t('research records','travaux recensés'));
    metric('metric-c',records.filter(r=>r.kind==='ongoing').length,t('projects in progress','travaux en cours'));
  }else{
    metric('metric-a',records.length,t('contributions','contributions'));
    metric('metric-b',new Set(records.map(r=>r.country)).size,t('countries','pays'));
    metric('metric-c',Math.min(...years)+'–'+Math.max(...years),t('documented period','période documentée'));
  }
  const doiUrl=r=>r.doi?'https://doi.org/'+r.doi:r.url;
  const linkLabel=r=>r.kind==='submitted'?t('Read preprint','Lire la prépublication'):r.kind==='preprint'?t('Read preprint','Lire la prépublication'):r.doi?t('View DOI','Voir le DOI'):t('View record','Consulter la référence');
  const citation=r=>isPub?
    r.authors+' ('+r.year+(r.kind==='ongoing'?t(', planned',', prévu'):'')+'). '+r.title+'. '+[r.kind==='submitted'?t('Submitted to ','Soumis à ')+r.venue:r.kind==='ongoing'?t('Work in progress','Travail en cours'):r.venue,r.detail].filter(Boolean).join(', ')+'.'+(doiUrl(r)?' '+doiUrl(r):''):
    r.authors+'. '+(r.title?r.title+'. ':'')+r.event+'. '+r.date+', '+r.location+', '+r.country+'.';
  async function copyRecord(r,button){
    const value=citation(r);
    let ok=false;
    try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(value);ok=true;}}catch{}
    if(!ok){
      const textarea=text('textarea',null,'copy-box');textarea.value=value;textarea.readOnly=true;
      button.closest('.pub-info,.event-info').append(textarea);textarea.focus();textarea.select();
      try{ok=d.execCommand('copy');}catch{}
      if(ok)textarea.remove();
    }
    $('copy-status').textContent=ok?t('Citation copied.','Référence copiée.'):t('Select and copy the citation shown below the entry.','Sélectionnez et copiez la référence affichée sous cette entrée.');
    setTimeout(()=>{$('copy-status').textContent='';},4200);
  }
  function copyButton(r){
    const b=text('button',t('Copy citation','Copier la référence'),'linkbutton');b.type='button';
    b.setAttribute('aria-label',t('Copy citation for ','Copier la référence de ')+(r.title||r.event));
    b.addEventListener('click',()=>copyRecord(r,b));return b;
  }
  function featured(){
    if(!isPub)return;
    const c=$('featured-cards');
    const list=records.filter(r=>r.featured&&r.kind==='journal');
    c.replaceChildren(...list.map(r=>el('article','featured-card',[
      art(r.featured,'feature-art'),
      el('div','feature-body',[
        text('p',r.venue+' · '+r.year,'venue'),
        text('h3',r.title),
        el('div','links',[a(doiUrl(r),t('Read paper','Lire l’article')+' ↗'),a('#'+r.id,t('Citation ↓','Référence ↓'))].map(link=>{if(link.textContent.includes('↓')){link.href='#'+r.id;link.addEventListener('click',()=>{resetFilters();render();});}return link;}))
      ])
    ])));
    if(!list.length)$('featured-section').hidden=true;
  }
  function publication(r){
    const date=el('div','pub-date',[text('span',r.year),r.kind==='ongoing'?text('small',t('Planned','Prévu')):null]);
    let status=null;if(r.kind==='submitted')status=text('span',t('Submitted','Soumis'),'status');
    if(r.kind==='ongoing')status=text('span',t('Work in progress','Travail en cours'),'status');
    const venue=r.venue?el('p','venue',[r.kind==='submitted'?d.createTextNode(t('Submitted to ','Soumis à ')):null,text('em',r.venue)]):null;
    const actions=el('div','pub-actions',[doiUrl(r)?a(doiUrl(r),linkLabel(r)+' ↗'):null,r.doi?text('span',r.doi,'muted'):null,copyButton(r)]);
    const info=el('div','pub-info',[status,text('h4',r.title),authorLine(r.authors,'authors'),venue,r.detail?text('p',r.detail,'detail'):null,actions]);
    const entry=el('article','publication',[date,info]);entry.id=r.id;return entry;
  }
  function eventCard(r){
    const header=el('div','event-heading',[text('span',fr?r.dateFr:r.date,'event-date'),text('span',singular[r.kind]||r.kind,'event-type')]);
    const location=text('p',r.location+', '+(fr?r.countryFr:r.country),'event-location');
    const info=el('div','event-info',[header,text('h4',r.title||r.event),r.title?text('p',r.event,'event-name'):null,location,authorLine(r.authors,'event-authors'),el('div','pub-actions',[r.related?a(r.related,t('Related research','Recherche associée')+' ↗'):null,copyButton(r)])]);
    const entry=el('article','event-card',[art(r.art,'event-art'),info]);entry.id=r.id;return entry;
  }
  function groupHead(label,count){
    return el('div','group-header',[text('h3',label),text('span',count,'group-count')]);
  }
  let shown=[];
  function render(){
    const terms=normalise(search.value).trim().split(/\s+/).filter(Boolean);
    shown=records.filter(r=>{
      const hay=normalise([r.title,r.authors,r.venue,r.detail,r.doi,r.event,r.location,r.country,r.countryFr,r.year,labels[r.kind],singular[r.kind],r.date,r.dateFr].filter(Boolean).join(' '));
      return (!category.value||r.kind===category.value)&&(!year.value||String(r.year)===year.value)&&(!country||!country.value||r.country===country.value)&&terms.every(q=>hay.includes(q));
    }).sort((a,b)=>order.value==='oldest'?a.year-b.year:b.year-a.year);
    container.replaceChildren();
    $('empty-state').hidden=shown.length!==0;
    if($('download-list'))$('download-list').disabled=shown.length===0;
    $('result-count').textContent=shown.length+' / '+records.length+' '+t(isPub?'records':'contributions',isPub?'références':'contributions');
    if(!shown.length)return;
    if(isPub){
      Object.entries(pubKinds).forEach(([k,label])=>{
        const list=shown.filter(r=>r.kind===k);if(!list.length)return;
        const note=k==='ongoing'?text('p',t('The years shown are planned years for ongoing work.','Les années indiquées sont les années prévues pour les travaux en cours.'),'research-note'):k==='submitted'?text('p',t('Manuscripts under submission.','Manuscrits soumis.'),'research-note'):null;
        const group=el('section','archive-group',[groupHead(label,list.length),note,el('div','pub-list',list.map(publication))]);group.id='group-'+k;container.append(group);
      });
    }else{
      const ys=[...new Set(shown.map(r=>r.year))];
      const timeline=el('div','timeline-list',ys.map(y=>{
        const list=shown.filter(r=>r.year===y);
        return el('section','timeline-year',[groupHead(y,list.length),el('div','events',list.map(eventCard))]);
      }));container.append(timeline);
    }
  }
  function resetFilters(){
    category.value='';year.value='';search.value='';order.value='newest';if(country)country.value='';
  }
  [category,year,order,country].filter(Boolean).forEach(e=>e.addEventListener('change',render));
  search.addEventListener('input',render);
  $('reset').addEventListener('click',()=>{resetFilters();render();search.focus();});
  $('empty-reset').addEventListener('click',()=>{resetFilters();render();search.focus();});
  $('download-list')?.addEventListener('click',()=>{
    if(!shown.length)return;
    const blob=new Blob([shown.map(citation).join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'});
    const u=URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=isPub?'israel-tankam-publications.txt':'israel-tankam-talks.txt';d.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
  });
  featured();render();
  if(location.hash){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{id='';}const target=$(id);if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
})();
