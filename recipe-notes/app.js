'use strict';
const $=s=>document.querySelector(s), {items:I,recipes:raw}=DB;
const icons={
 book:'M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15',
 box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
 craft:'M4 20a2 2 0 0 1 0-3l9-9 3 3-9 9a2 2 0 0 1-3 0z M8 4q5-4 10 1l4 4-4 4-4-4q0-3-6-5z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 list:'M3 5h2M9 5h12M3 12h2M9 12h12M3 19h2M9 19h12',
 mark:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
 close:'M5 5l14 14M19 5 5 19',up:'M5 15l7-7 7 7',down:'M6 9l6 6 6-6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 copy:'M9 8h10a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H10a2 2 0 0 1-2-2V9z M4 16H3V4a1 1 0 0 1 1-1h12v1',
 link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
 check:'M4 12l5 5L20 6'
};
const icon=n=>`<svg class="svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
document.querySelectorAll('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const q=$('#q'),dlg=$('#detail'),cards=$('#cards'),inner=$('#inner');
const list=x=>Array.isArray(x)?x:[x],first=x=>list(x)[0],name=x=>I[x][0],fmt=n=>n.toLocaleString('ko-KR');
const norm=s=>s.toLowerCase().replace(/minecraft:|[\s_·()$-]/g,'');
const names=Object.keys(I), tokens=Object.fromEntries(names.map(x=>[x,[x,...I[x].slice(0,2)].map(norm)]));
const matches=(x,w)=>tokens[x].some(t=>t.includes(w)), exact=(x,w)=>tokens[x].includes(w);
const pic=x=>{let n=I[x][2];return `<i aria-hidden="true" class="item" style="background-position:${n%40*100/39}% ${Math.floor(n/40)*100/35}%"></i>`};
const labels=['전체','제작대','제련·요리','석재 절단','대장장이','양조기'],marks=['book','crafting_table','furnace','stonecutter','smithing_table','brewing_stand'];
const heat={smelting:'furnace',blasting:'blast_furnace',smoking:'smoker',campfire_cooking:'campfire'};
const station=t=>heat[t]||marks[t==='brewing'?5:t.startsWith('smithing')?4:t==='stonecutting'?3:1];
const recommended='crafting_table torch chest furnace iron_pickaxe diamond_sword white_bed shield bucket bread bow arrow glass paper bookshelf enchanting_table anvil hopper piston observer golden_apple ender_eye elytra firework_rocket brewing_stand smithing_table netherite_pickaxe mace'.split(' ');
const common='iron_ingot diamond oak_planks stick cobblestone redstone gold_ingot copper_ingot string leather gunpowder paper glass wheat oak_log quartz honeycomb netherite_ingot amethyst_shard'.split(' ');
function priority(a,x){const i=a.indexOf(x);return i<0?9999:i}
const compare=(a,b)=>a.localeCompare(b,'ko'),byId=new Map(),made={},used={};
for(const id of names){made[id]=[];used[id]=[]}
const recipes=raw.map(([id,type,out,count,grid,note,extra,time,xp])=>{
 const st=station(type),group=heat[type]?2:marks.indexOf(st),outputs=list(out),inputs=[...new Set([...grid,...extra].flat().filter(Boolean))];
 const r={id,type,st,group,outputs,count,grid,note,extra,time,xp,inputs};
 r.title=type==='smithing_trim'?note.split(' · ')[0]:id==='repair_item'?'장비 수리':id==='map_cloning'?'지도 복제':name(outputs[0]);
 const desc=note.includes(' · ')?note.split(' · ')[0]:id.startsWith('suspicious_stew')?note:'';
 r.label=name(st)+(group===1?' · '+(desc||(type==='crafting_shapeless'?'순서 무관':type==='crafting_shaped'?'모양대로':'특수 조합')):'');
 r.weight=priority(recommended,id);
 if(group===5&&id.startsWith('brewing/potion_'))r.weight=id==='brewing/potion_water_nether_wart'?30:40;
 byId.set(id,r);for(const x of outputs)made[x].push(r);for(const x of inputs)used[x].push(r);return r;
}).sort((a,b)=>a.weight-b.weight||compare(a.title,b.title));
const allItems=names.filter(x=>made[x].length+used[x].length).sort((a,b)=>priority(common,a)-priority(common,b)||used[b].length-used[a].length||compare(name(a),name(b)));
const storeKey='recipe-notes:v1';
let saved=new Set(),plan=[];
try{const s=JSON.parse(localStorage.getItem(storeKey));if(s){saved=new Set(s.saved.filter(k=>valid(k)));plan=s.plan.filter(p=>byId.has(p.id)&&Number.isInteger(p.n)&&p.n>0)}}catch{}
function persist(){
 $('#total').textContent=saved.size;$('#cartCount').hidden=!plan.length;$('#cartCount').textContent=plan.length;
 try{localStorage.setItem(storeKey,JSON.stringify({saved:[...saved],plan}))}catch{}
}
function valid(k){return k.startsWith('i:')?Object.hasOwn(I,k.slice(2)):k.startsWith('r:')&&byId.has(k.slice(2))}
function bookmark(k){let on=saved.has(k);return `<button class="mark" data-save="${k}" aria-pressed="${on}" aria-label="${on?'저장 해제':'저장'}">${icon('mark')}</button>`}
function select(id,label,options,chosen){return `<label class="select"><select aria-label="${label}" ${id}>${options.map(([v,t])=>`<option value="${v}" ${v==chosen?'selected':''}>${t}</option>`).join('')}</select>${icon('down')}</label>`}
function pick(g,p){return list(g).includes(p)?p:first(g)}
function parts(r,pref='',choices={}){
 const m=new Map();
 for(const g of r.grid.filter(Boolean)){
  const key=JSON.stringify(g),options=list(g),x=options.includes(choices[key])?choices[key]:pick(g,pref);
  if(!m.has(key))m.set(key,{key,options,x,n:0});m.get(key).n++;
 }
 return [...m.values()];
}
function subtotal(r,n){return r.count*n}
const countText=n=>n>1?` <em>×${fmt(n)}</em>`:'';
let tab=0,filter=0,sub='',sort=0,limit=36,current=[],preferred='',view=null;
function itemCard(x){
 return `<article class="card"><button class="head" data-item="${x}">${pic(x)}<span><strong>${name(x)}</strong><small>만드는 법 ${made[x].length} · 사용처 ${used[x].length}</small></span></button>${bookmark('i:'+x)}</article>`
}
function recipeCard(r){
 const p=parts(r,preferred),x=pick(r.outputs,preferred);
 return `<article class="card"><button class="head" data-recipe="${r.id}" data-pref="${preferred}">${pic(x)}<span><strong>${r.title}${countText(r.count)}</strong><small>${r.label}</small></span></button>${bookmark('r:'+r.id)}
 <div class="strip">${p.slice(0,4).map(({x,n})=>`<button title="${name(x)} 사용처" aria-label="${name(x)} 사용처" data-item="${x}" data-usage>${pic(x)}${n>1?'×'+n:''}</button>`).join('')}${p.length>4?'<small>+'+(p.length-4)+'</small>':''}<button class="open" data-item="${x}" data-usage>사용처 ${used[x].length} ${icon('down')}</button></div></article>`
}
function filters(){
 const cats=tab===0?labels:tab===1?['전체','제작 가능','재료로 사용']:tab===3?['전체','조합법','아이템']:[];
 const art=tab===0?marks:['book','crafting_table','chest'];
 $('#controls').innerHTML=cats.length?`<div class="filters">${cats.map((t,i)=>`<button data-filter="${i}" aria-pressed="${filter===i}">${pic(art[i])}${t}${!i?'<b id="shown"></b>':''}</button>`).join('')}</div>`:'';
}
function search(reset=true){
 if(reset)limit=36;
 const w=norm(q.value.trim());$('#clear').hidden=!q.value;
 preferred=w?allItems.find(x=>exact(x,w))||'':'';
 $('#match').innerHTML=preferred&&tab===0?`<button data-item="${preferred}" data-usage>${pic(preferred)}${name(preferred)}<span>만드는 법 ${made[preferred].length} · 사용처 ${used[preferred].length} ›</span></button>`:'';
 cards.classList.toggle('plan',tab===2);$('#more').hidden=true;
 if(tab===2){drawPlan(w);return}
 const rs=tab===1||tab===3&&filter===2?[]:recipes.filter(r=>(tab===3?saved.has('r:'+r.id):!filter||r.group===filter)&&(!sub||r.st===sub));
 const its=tab===0||tab===3&&filter===1?[]:allItems.filter(x=>tab===3?saved.has('i:'+x):filter===1?made[x].length:filter===2?used[x].length:true);
 const rank=r=>!w?0:typeof r==='string'?(exact(r,w)?0:matches(r,w)?1:9):norm(r.title)===w?0:r.outputs.some(x=>matches(x,w))||norm(r.title).includes(w)?1:r.inputs.some(x=>matches(x,w))?2:norm(r.label+r.note).includes(w)||norm(r.id).includes(w)?3:9;
 const title=x=>typeof x==='string'?name(x):x.title;
 current=[...rs,...its].map(x=>[x,rank(x)]).filter(e=>e[1]<9).sort(([a,ra],[b,rb])=>ra-rb||(sort===1?compare(title(a),title(b)):sort===2?compare(title(b),title(a)):0)).map(([x])=>x);
 const heading=tab===3?'저장함':tab===1?'아이템':labels[filter]+(filter?'':' 조합법');
 if($('#shown')){$('#shown').hidden=!!filter;$('#shown').textContent=fmt(current.length)}
 $('#tools').innerHTML=`<h2>${heading} <small>${fmt(current.length)}개</small></h2><div class="tools">${tab===0&&filter===2?select('id="method"','제련 방식',[['','모든 방식'],...Object.values(heat).map(x=>[x,name(x)])],sub):''}${select('id="sort"','정렬',[[0,'기본순'],[1,'가나다순'],[2,'가나다 역순']],sort)}</div>`;
 $('#results').textContent='결과 '+current.length+'개';
 cards.innerHTML='';
 if(!current.length){
  const empty=tab===3&&!saved.size;
  cards.innerHTML=emptyBox(empty?'저장한 항목이 없어요':'검색 결과가 없어요',empty?'조합법이나 아이템 옆의 책갈피를 눌러 보세요.':'다른 이름을 검색하거나 필터를 초기화해 보세요.',empty?'조합법 보기':'초기화',empty?0:tab)
 }else appendCards(0)
}
function emptyBox(h,p,t,n){return `<div class="empty"><h2>${h}</h2><p>${p}</p><button class="ghost" data-tab="${n}">${t}</button></div>`}
function appendCards(from){
 cards.insertAdjacentHTML('beforeend',current.slice(from,limit).map(x=>typeof x==='string'?itemCard(x):recipeCard(x)).join(''));
 $('#more').hidden=current.length<=limit;$('#more').textContent='더 보기 ('+fmt(Math.min(limit,current.length))+' / '+fmt(current.length)+')'
}
function switchTab(t){
 tab=t;filter=sort=0;sub=q.value='';
 document.querySelectorAll('header button[data-tab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===t));
 q.placeholder=['결과물, 재료, 영문 ID 검색','아이템 이름, 영문 ID 검색','제작 목록에서 검색','저장한 조합법, 아이템 검색'][t];
 filters();search()
}
function amount(n,key){return `<div class="amount"><button data-delta="-1" data-n="${key}" aria-label="한 번 덜 만들기" ${n<=1?'disabled':''}>−</button><input type="number" inputmode="numeric" aria-label="제작 횟수" min="1" max="9999" value="${n}" data-n="${key}"><button data-delta="1" data-n="${key}" aria-label="한 번 더 만들기" ${n>=9999?'disabled':''}>+</button>회</div>`}
function itemButton(x,n,cls='pick'){
 return `<button class="${cls}" data-item="${x}">${pic(x)}${name(x)}${n?'<span>×'+fmt(n)+'</span>':''}</button>`
}
function detailItem(x){
 const show=view.usage,arr=show?used[x]:made[x],base=x.split('$')[0];
 return `<div class="heading">${pic(x)}<div><h2 id="heading">${name(x)}</h2><small>${I[x][1]} · minecraft:${base}</small></div></div>
 <div class="segments"><button data-mode="0" aria-pressed="${!show}">만드는 법 ${made[x].length}</button><button data-mode="1" aria-pressed="${show}">사용처 ${used[x].length}</button></div>
 ${arr.length?arr.map(r=>{
 const y=pick(r.outputs,x);
 const text=show?r.label:name(r.st)+' · '+parts(r,x).map(z=>name(z.x)+(z.n>1?' ×'+z.n:'')).join(' + ');
 return `<button class="line" data-recipe="${r.id}" data-pref="${x}">${pic(y)}<span>${r.title}${countText(r.count)}<small>${text}</small></span>${icon('down')}</button>`
 }).join(''):`<p class="desc">${show?'이 아이템을 재료로 쓰는 조합법이 없어요.':x.endsWith('$water')&&x.startsWith('potion$')?'빈 유리병을 들고 물을 우클릭해 채워요.':'이 아이템은 기본 조합법으로 만들 수 없어요.'}</p>`}`
}
function tip(r){
 if(r.group===5)return '아래 칸에 첫 번째 물약을 1~3병 놓고 위 칸에 두 번째 재료를 넣어요. 연료는 블레이즈 가루예요. 수량은 1병씩 양조할 때 기준이에요.';
 if(r.group===4)return '왼쪽부터 형판, 장비, 추가 재료 순서로 놓아요.';
 if(r.group===3)return '재료를 넣고 원하는 결과물을 선택하세요.';
 if(r.group===2)return '한 개당 '+r.time+'초 · 경험치 '+r.xp+(r.st==='campfire'?' · 불이 붙은 모닥불에 올려요.':' · 연료는 별도로 필요해요.');
 if(['crafting_shaped','crafting_imbue','crafting_decorated_pot','crafting_special_mapextending'].includes(r.type))return '그림과 같은 모양으로 놓아요.';
 return '재료를 놓는 순서는 자유예요.';
}
function detailRecipe(r){
 const {n,pref,choices}=view,ps=parts(r,pref,choices);
 const find=g=>ps.find(z=>z.key===JSON.stringify(g)).x;
 const out=ps.find(p=>r.outputs.includes(p.x))?.x||pick(r.outputs,pref);
 let grid=r.grid.slice();
 if(r.group===1)while(grid.length<9)grid.push('');
 return `<div class="heading">${pic(out)}<div><h2 id="heading">${r.title}${countText(r.count)}</h2><button class="station" data-item="${out}" data-usage>${r.outputs.length>1?name(out)+' · ':''}사용처 ${used[out].length}개 보기 ›</button></div></div>
 <button class="station" data-item="${r.st}">${pic(r.st)}${name(r.st)}</button>
 <div class="step"><div class="grid row${grid.length}">${grid.map(g=>g?`<button data-item="${find(g)}" aria-label="${name(find(g))}" title="${name(find(g))}">${pic(find(g))}</button>`:'<span></span>').join('')}</div><span class="arrow">→</span><button class="result" data-item="${out}" aria-label="${name(out)}">${pic(out)}${r.count>1?'<b>'+r.count+'</b>':''}</button></div>
 <p class="desc">${tip(r)}</p>${r.note?'<p class="desc">'+r.note+'</p>':''}
 <div class="section"><h3>필요한 재료</h3>${amount(n,'detail')}</div>
 ${ps.map(({options,x,n:each},i)=>`<div class="row">${itemButton(x,each*n)}${options.length>1?select('data-alt="'+i+'"','대체 재료 선택',options.map(y=>[y,y===x?'교체 가능 '+options.length+'종':name(y)]),x):''}</div>`).join('')}
 ${r.extra.length?'<h3 style="margin-top:16px">선택 재료</h3><div class="extra">'+r.extra.flat().map(x=>itemButton(x,0,'part')).join('')+'</div>':''}
 <div class="calc"><b>결과물 ${fmt(subtotal(r,n))}개</b><button class="action" data-add>＋ 제작 목록에 담기</button></div>`
}
function info(){return `<h2 id="heading">자료 출처</h2><br>
<p>마인크래프트 자바 에디션 26.4.1의 기본 <a href="https://github.com/misode/mcmeta/tree/26.4.1-data-json/data/minecraft/recipe" target="_blank" rel="noopener">조합법 2,107개</a>를 담았어요. 양조법 292개를 포함해요. 거래, 모루 작업, 별도 모드와 데이터 팩은 제외했어요.</p><br>
<p>특수 조합은 기본 예시와 추가 조건을 표시해요. 제작 목록은 선택한 재료와 횟수에 맞춰 기본 투입량만 더해요. 연료, 선택 재료, 돌려받는 용기와 원본은 따로 계산하지 않아요.</p><br>
<p class="desc"><a href="https://github.com/misode/mcmeta/tree/26.4.1-assets/assets/minecraft">게임 언어와 모델</a> · Mojang / Microsoft<br>일부 아이콘은 <a href="https://minecraft.wiki/w/Item">Minecraft Wiki</a>의 인벤토리 이미지를 축소해 사용했어요. <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</a>과 각 파일의 권리 표시를 따릅니다.<br>표지 그림은 AI로 제작했어요. <a href="OFL.txt">갈무리11 Bold 라이선스</a><br>저장함과 제작 목록은 현재 브라우저에만 보관해요.</p>`}
function drawModal(keep=false){
 let k=view.k,id=k.slice(2),top=keep?dlg.scrollTop:0;
 inner.innerHTML=`<div class="bar">${view.depth?'<button data-back>‹ 이전</button>':'<span></span>'}<span class="spacer"></span>${k==='info'?'':bookmark(k)+'<button data-link aria-label="링크 복사">'+icon('link')+'</button>'}<button data-close aria-label="닫기">${icon('close')}</button></div><div class="content">${k==='info'?info():k[0]==='i'?detailItem(id):detailRecipe(byId.get(id))}</div>`;
 if(!dlg.open){dlg.showModal();document.body.classList.add('open')}
 dlg.scrollTop=top;
}
function route(){
 const [k,pref,mode]=location.hash.slice(1).split('~');
 if(k!=='info'&&!valid(k)){view=null;dlg.close();document.body.classList.remove('open');return}
 const isItem=k[0]==='i',id=k.slice(2);
 view={k,pref:Object.hasOwn(I,pref)?pref:'',usage:isItem&&(mode==='use'?true:mode==='make'?false:!made[id].length),depth:history.state?.depth||0,n:1,choices:{},...history.state?.detail};
 drawModal();dlg.scrollTop=history.state?.scroll||0
}
function openKey(k,pref='',mode=''){
 if(view?.k===k)return;
 if(view)history.replaceState({depth:view.depth,detail:{n:view.n,choices:view.choices,usage:view.usage},scroll:dlg.scrollTop},'');
 history.pushState({depth:(view?.depth||0)+1},'','#'+k+(mode||pref?'~'+pref+(mode?'~'+mode:''):''));
 route()
}
function closeModal(){
 if(view.depth)history.go(-view.depth);
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}
function addPlan(){
 const r=byId.get(view.k.slice(2)),ingredients=parts(r,view.pref,view.choices).map(a=>[a.x,a.n]);
 const old=plan.find(a=>a.id===r.id&&JSON.stringify(a.ingredients)===JSON.stringify(ingredients));
 if(old)old.n=Math.min(9999,old.n+view.n);else plan.push({id:r.id,n:view.n,ingredients});
 persist();if(tab===2)search();$('#inner [data-add]').textContent='✓ 목록에 담았어요';
}
function drawPlan(w){
 $('#tools').innerHTML='<h2>제작 목록 <small>'+plan.length+'개</small></h2>';
 const showing=plan.map((a,i)=>({...a,i,r:byId.get(a.id)})).filter(({r,ingredients})=>!w||norm(r.title).includes(w)||ingredients.some(([x])=>matches(x,w)));
 $('#results').textContent='제작 목록 '+showing.length+'개';
 if(!showing.length){cards.innerHTML=plan.length?emptyBox('검색 결과가 없어요','검색어를 바꿔 보세요.','검색 초기화',2):emptyBox('제작 목록이 비어 있어요','조합법에서 만들 횟수를 정해 담으면 필요한 재료를 더해 드려요.','조합법 보기',0);return}
 const sums=new Map();
 cards.innerHTML='<div class="panel">'+showing.map(({i,r,n,ingredients})=>{
  ingredients.forEach(([x,v])=>sums.set(x,(sums.get(x)||0)+v*n));
  const x=ingredients.find(([y])=>r.outputs.includes(y))?.[0]||first(r.outputs);
  return `<div class="row"><button class="pick" data-recipe="${r.id}">${pic(x)}<div>${r.title} ×${fmt(r.count*n)}<small>${name(r.st)}</small></div></button>${amount(n,i)}<button class="iconBtn" data-remove="${i}" aria-label="목록에서 빼기">${icon('close')}</button></div>`
 }).join('')+'</div><div class="panel"><div class="section"><h3>'+(w?'검색된 항목의 ':'')+'필요한 재료</h3><small>총 '+sums.size+'종</small></div>'+[...sums].map(([x,n])=>'<div class="row">'+itemButton(x,n)+'</div>').join('')+'</div><p class="desc">선택한 조합의 기본 투입량을 합산해요. 연료, 선택 재료, 회수하는 아이템은 따로 계산하지 않아요.</p>';
}
function changeN(key,n){
 n=Math.min(9999,Math.max(1,Math.trunc(n)||1));
 if(key==='detail'){view.n=n;drawModal(true)}
 else{plan[+key].n=n;persist();drawPlan(norm(q.value))}
}
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset;
 if(el.id==='method'){sub=el.value;search()}
 if(el.id==='sort'){sort=+el.value;search()}
 if('alt'in d){const ps=parts(byId.get(view.k.slice(2)),view.pref,view.choices);view.choices[ps[d.alt].key]=el.value;drawModal(true)}
 if('n'in d)changeN(d.n,el.value)
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('tab'in d){switchTab(+d.tab);window.scrollTo(0,0)}
 if('filter'in d){filter=+d.filter;sub='';document.querySelectorAll('[data-filter]').forEach(f=>f.setAttribute('aria-pressed',+f.dataset.filter===filter));search()}
 if(b.id==='more'){const prev=limit;limit+=48;appendCards(prev)}
 if('save'in d){
  const k=d.save;saved.has(k)?saved.delete(k):saved.add(k);persist();
  for(const m of document.querySelectorAll('[data-save]'))if(m.dataset.save===k)m.outerHTML=bookmark(k);
  if(tab===3)search(false)
 }
 if('item'in d)openKey('i:'+d.item,'','usage'in d?'use':'');
 if('recipe'in d)openKey('r:'+d.recipe,d.pref||'');
 if('mode'in d){view.usage=!!+d.mode;history.replaceState({depth:view.depth},'','#'+view.k+'~~'+(view.usage?'use':'make'));drawModal()}
 if('info'in d)openKey('info');
 if('back'in d)history.back();
 if('close'in d)closeModal();
 if('link'in d){try{await navigator.clipboard.writeText(location.href);b.innerHTML=icon('check');setTimeout(()=>b.innerHTML=icon('link'),1500)}catch{window.prompt('링크 복사',location.href)}}
 if('delta'in d)changeN(d.n,(d.n==='detail'?view:plan[+d.n]).n + +d.delta);
 if('add'in d)addPlan();
 if('remove'in d){plan.splice(+d.remove,1);persist();search()}
 if(b.id==='clear'){q.value='';q.focus();search()}
 if(b.id==='top')window.scrollTo(0,0)
});
q.addEventListener('input',()=>search());
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dlg.open&&e.target!==q){e.preventDefault();q.focus()}
 if(e.key==='Escape'&&e.target===q){q.value='';search()}
 if(e.key==='Enter'&&e.target.matches('[data-n]'))e.target.blur()
});
dlg.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
dlg.addEventListener('click',e=>{if(e.target===dlg)closeModal()});
window.addEventListener('popstate',route);
window.addEventListener('scroll',()=>$('#top').hidden=scrollY<500,{passive:true});
persist();switchTab(0);route();
