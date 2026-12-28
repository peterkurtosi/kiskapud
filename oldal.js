{
const $=(s,h=document)=>h.querySelector(s), $$=(s,h=document)=>[...h.querySelectorAll(s)], gy=document.documentElement, fej=$('.fej');
const tar={be(k,v){try{localStorage.setItem(k,v)}catch{}},ki(k){try{return localStorage.getItem(k)}catch{return null}}};
// a horgonyok a fejléc alatt álljanak meg, akármilyen magas a fejléc
const magas=()=>gy.style.setProperty('--fej',(getComputedStyle(fej).position==='sticky'?fej.offsetHeight:0)+'px');
magas(); if('ResizeObserver' in window) new ResizeObserver(magas).observe(fej);
// betűméret (telefonon mindig csak a következő méret gombja látszik)
const betu=n=>{ gy.dataset.betu=n; $$('.betu button').forEach(b=>b.setAttribute('aria-pressed',b.value===n)) };
betu(['1','2','3'].includes(tar.ki('kk_betu'))?tar.ki('kk_betu'):'1');
$$('.betu button').forEach(b=>b.addEventListener('click',()=>{ betu(b.value); tar.be('kk_betu',b.value); if(!b.offsetParent) $$('.betu button').find(x=>x.offsetParent)?.focus() }));
// menü telefonon
const mg=$('#menugomb'); mg.addEventListener('click',()=>{ const ny=fej.classList.toggle('nyitva'); mg.setAttribute('aria-expanded',ny); mg.textContent=ny?'Bezárás':'Menü' });
// másolás
const masol=async(sz,b)=>{ const f=b.dataset.felirat||(b.dataset.felirat=b.textContent); let ok=false;
  try{ await navigator.clipboard.writeText(sz); ok=true }catch{ const t=document.createElement('textarea'); t.value=sz; (b.closest('dialog')||document.body).append(t); t.select(); try{ ok=document.execCommand('copy') }catch{} t.remove(); b.focus() }
  b.textContent=ok?'✓ Kimásolva':'Nem sikerült, jelöld ki kézzel'; clearTimeout(b._t); b._t=setTimeout(()=>b.textContent=f,2600) };
$$('[data-masol]').forEach(b=>b.addEventListener('click',()=>masol(b.dataset.masol,b)));
// üzenet összeállítása: a gazdijelölt és az állat neve mindig benne van; a beírt név a következő állatnál is megmarad
const iro={nev:'',rolam:''};
const uzenet=(doboz,allat)=>{ const n=$('[name=nev]',doboz), m=$('[name=rolam]',doboz), a=$('[name=allat]',doboz), o=$('output',doboz), g=$('.masolo',doboz), k=$('.kell',doboz);
  n.value=iro.nev; m.value=iro.rolam;
  const ir=()=>{ iro.nev=n.value; iro.rolam=m.value; k.textContent=''; const ki=allat||a.value.trim()||'(az állat neve)'; o.textContent=`Kedves Kiskapud! ${n.value.trim()||'(a neved)'} vagyok, ${ki} miatt írok, szeretném megismerni.${m.value.trim()?' '+m.value.trim():''}` };
  [n,m,a].forEach(x=>x?.addEventListener('input',ir)); ir();
  g.addEventListener('click',()=>{ const h=a&&!a.value.trim()?a:!n.value.trim()?n:null; if(h){ h.focus(); k.textContent=h===n?'Előbb írd be a nevedet.':'Előbb írd be, melyik állatról van szó.'; return } masol(o.textContent,g) }) };
// elküldöm valakinek: telefonon a megosztó ablak, máshol a link másolása
const kuldes=(b,nev)=>b.addEventListener('click',async()=>{ const url=new URL(b.dataset.kuld,location.href).href; if(navigator.share){ try{ await navigator.share({title:nev+' – Kiskapud',url}) }catch{} } else masol(url,b) });
const elet=(hely,nev)=>{ $$('.uzenet',hely).forEach(u=>uzenet(u,nev)); $$('[data-kuld]',hely).forEach(b=>kuldes(b,nev)) };
$$('.uzenet.kulon').forEach(u=>uzenet(u)); $$('.onlap').forEach(l=>elet(l,$('h1',l).textContent));
// az állat lapja ablakban; a Vissza gomb csak az ablakot zárja be
const dl=$('dialog');
if(dl){ const tart=$('.tart',dl); let honnan=null, lenyomva=false, sajat=false;
  const sorrend=()=>$$('.lako').filter(k=>!k.hidden).map(k=>$('[data-lap]',k).dataset.lap);
  const tolt=id=>{ tart.replaceChildren(document.getElementById('lap-'+id).content.cloneNode(true)); const nev=$('h2',tart).textContent; dl.setAttribute('aria-label',nev); elet(tart,nev); dl.scrollTop=0;
    const s=sorrend(), i=s.indexOf(id); $$('[data-lepes]',tart).forEach(b=>{ if(s.length<2||i<0){ b.hidden=true; return } b.addEventListener('click',()=>{ const uj=s[(i+ +b.dataset.lepes+s.length)%s.length]; history.replaceState(history.state,'','#'+uj); tolt(uj); $('.zar',dl).focus() }) });
    $$('[data-zar]',tart).forEach(b=>b.addEventListener('click',()=>dl.close())) };
  const nyit=(id,uj)=>{ if(!id||!document.getElementById('lap-'+id)) return false; tolt(id); if(!dl.open){ honnan=document.activeElement; dl.showModal() } if(uj){ history.pushState({lap:1},'','#'+id); sajat=true } return true };
  const horgony=()=>{ try{ return decodeURIComponent(location.hash.slice(1)) }catch{ return '' } };
  $$('[data-lap]').forEach(b=>b.addEventListener('click',e=>{ if(e.ctrlKey||e.metaKey||e.shiftKey) return; e.preventDefault(); nyit(b.dataset.lap,true) }));
  $('.zar',dl).addEventListener('click',()=>dl.close());
  dl.addEventListener('pointerdown',e=>lenyomva=e.target===dl); dl.addEventListener('click',e=>{ if(lenyomva&&e.target===dl) dl.close() });
  dl.addEventListener('close',()=>{ honnan?.focus?.({preventScroll:true}); if(sajat){ sajat=false; history.back() } else if(location.hash) history.replaceState(null,'',location.pathname+location.search) });
  addEventListener('popstate',()=>{ if(dl.open&&!location.hash){ sajat=false; dl.close() } });
  addEventListener('hashchange',()=>{ if(!dl.open) nyit(horgony()) });
  const h=horgony(); if(h&&h!=='tartalom'&&!nyit(h)&&$('.elment')) $('.elment').hidden=false }
// szűrő
const sz=$('.szuro');
if(sz){ const kartyak=$$('.lako'), db=$('.db'), mind=$('.mind');
  const szur=()=>{ const v=Object.fromEntries(new FormData(sz)), szukit=!!(v.faj||v.nem||v.korcs||v.kutyas); let n=0; for(const k of kartyak){ const jo=['faj','nem','korcs'].every(m=>!v[m]||k.dataset[m]===v[m])&&(!v.kutyas||k.dataset.kutyas==='1'); k.hidden=!jo; n+=jo }
    db.textContent=!szukit?`${n} lakó van a listán.`:n?`${n} lakót találtál.`:'Ilyen lakó most nincs.'; mind.hidden=!szukit };
  sz.addEventListener('change',szur); sz.addEventListener('reset',()=>setTimeout(szur)); mind.addEventListener('click',()=>sz.reset()); szur() }
}
