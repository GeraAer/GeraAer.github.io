const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const notify=s=>$('notice').textContent=s;
const show=(id,on)=>$(id).hidden=!on;
const num=id=>'LENA-'+String(id).padStart(3,'0');
let data,tab='tickets',busy=false;
const portfolio=location.origin==='https://mayflare.art';
const apiOrigin=portfolio?'https://mayflare-lena-devlog.guoruizhinb.chatgpt.site':location.origin;
let session='', generation=0, posterUrl='', posterRequest;
function gate(){
 generation++;session='';data=null;tab='tickets';posterRequest=null;
 if(posterUrl)URL.revokeObjectURL(posterUrl);
 posterUrl='';
 for(const id of ['tickets','assets','log','who','count'])$(id).replaceChildren();
 $('new-ticket').close();$('create').reset();
 show('board',false);show('gate',true);
}
function request(path,method='GET',payload){
 const headers=payload?{'content-type':'application/json'}:{};
 if(portfolio&&session)headers.authorization='Bearer '+session;
 return fetch(apiOrigin+path,{method,headers,body:payload?JSON.stringify(payload):undefined,
  credentials:portfolio?'omit':'same-origin',cache:'no-store',redirect:'error'});
}
async function api(path,method='GET',payload){
 const attempt=generation;
 const r=await request(path,method,payload);
 let j;try{j=await r.json()}catch{throw new Error('暂时连不上工单服务。')}
 if(r.status===401&&path!=='/api/login'&&attempt===generation)gate();
 if(!r.ok){const e=new Error(j.error??'操作未保存');e.status=r.status;throw e}return j;
}
function options(select,items,all,preferred=''){
 select.replaceChildren();
 for(const s of all?['',...items]:items){
  const o=el('option',s||'全部');o.value=s;select.append(o);
 }select.value=preferred;
}
function label(text,node){const l=el('label',text);l.append(node);return l;}
function render(){
 if(!data)return;
 const q=$('query').value.trim().toLowerCase(), kind=$('kind').value,state=$('state').value;
 const list=data.tickets.filter(t=>(!kind||t.category===kind)&&(!state||t.state===state)&&[num(t.id),t.title,t.assignee,t.body].some(x=>x.toLowerCase().includes(q)));
 const preserved=new Set([...$('tickets').querySelectorAll('details[open]')].map(x=>x.dataset.id));
 $('count').textContent=list.length+'/'+data.tickets.length;
 $('tickets').replaceChildren(...list.map(t=>{
  const d=el('details',undefined,'ticket'), s=el('summary');d.id=num(t.id);d.dataset.id=String(t.id);d.open=preserved.has(d.dataset.id);
  s.append(el('span',num(t.id),'badge'),el('span',t.title,'title'),el('span',t.priority,'badge'),el('span',t.state,'badge'));
  const a=el('article');a.append(el('small',t.category),el('p',t.body),el('h3','验收条件'),el('p',t.checks||'未填写','muted'),el('p','创建人：'+(t.created_by||'未记录')+' · 最近更新：'+(t.updated_by||'未记录'),'muted'));
  const f=el('form',undefined,'actions'), stage=el('select'), person=el('input'), save=el('button','保存');
  options(stage,data.states,false,t.state);person.value=t.assignee;person.maxLength=35;person.placeholder='待认领';
  f.append(label('状态',stage), label('负责人',person),save);
  f.addEventListener('submit',async ev=>{
   ev.preventDefault();save.disabled=true;
   try{await api('/api/tickets/'+t.id,'PATCH',{state:stage.value,assignee:person.value});await load();notify(num(t.id)+' 已保存。');}
   catch(e){notify(e.message);}finally{save.disabled=false;}
  });a.append(f);d.append(s,a);return d;
 }));
 if(!list.length)$('tickets').append(el('p','没有符合筛选条件的工单。','muted'));
}
function drawAssets(){
 const attempt=generation;
 const grid=data.assets.map(x=>{
   const card=el('article',undefined,'asset');
   if(x.url==='/asset/poster.webp'){
    const image=el('img');image.alt=x.name;card.append(image);
    if(!portfolio)image.src=x.url;
    else if(posterUrl)image.src=posterUrl;
    else {
     if(!posterRequest)posterRequest=request(x.url).then(async r=>{
      if(r.status===401&&generation===attempt)gate();
      if(!r.ok)throw new Error('素材暂时无法载入');
      const blob=await r.blob();
      if(generation===attempt)posterUrl=URL.createObjectURL(blob);
     }).finally(()=>{if(generation===attempt)posterRequest=null;});
     posterRequest.then(()=>{if(generation===attempt&&posterUrl)image.src=posterUrl;})
      .catch(()=>{if(generation===attempt)image.alt='海报暂时无法载入';});
    }
   }
   card.append(el('small',x.kind),el('h3',x.name),el('p',x.info));
   return card;
 });
 $('assets').replaceChildren(...grid);
}
function setTab(name){
 tab=name;
 for(const [tabName,panelId] of [['tickets','tickets-panel'],['assets','assets'],['log','log']]){
  show(panelId,tabName===name);$('show-'+tabName).setAttribute('aria-pressed',String(tabName===name));
 }
 if(name==='assets')drawAssets();
 if(name==='log')$('log').replaceChildren(...data.devlog.map(entry=>{
  const article=el('article',undefined,'asset');
  article.append(el('small',entry.date),el('h3',entry.title),el('p',entry.body),el('p',entry.verification,'muted'));
  return article;
 }));
}
function openLinkedItem(){
 if(!data)return;
 const item=location.hash.slice(1);
 if(item==='log'||item==='assets'){setTab(item);return;}
 if(item==='feedback'){setTab('tickets');if(!$('new-ticket').open)$('add').click();return;}
 if(/^LENA-\d+$/i.test(item)){
  setTab('tickets');
  const ticket=$(item.toUpperCase());
  if(ticket){ticket.open=true;ticket.scrollIntoView({block:'nearest'});}
 }
}
async function load(){
 const attempt=generation;
 const first=!data;
 const board=await api('/api/board');
 if(attempt!==generation)return;
 data=board;$('who').textContent='当前身份：'+data.actor;
 options($('kind'),data.groups,true,$('kind').value);options($('state'),data.states,true,$('state').value);options($('new-kind'),data.groups,false,data.groups[0]);
 show('gate',false);show('board',true);setTab(tab);render();
 if(first)openLinkedItem();
}
$('login').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;busy=true;const f=e.currentTarget;
 try{const result=await api('/api/login','POST',Object.fromEntries(new FormData(f)));
  if(portfolio){if(!result.session)throw new Error('登录未完成，请重试。');session=result.session;}
  f.reset();await load();notify('');
 }catch(err){f.reset();notify(err.message);}finally{busy=false;}
});
$('logout').onclick=async()=>{try{await api('/api/logout','POST',{});gate();notify('已退出。');}
 catch(e){if(portfolio)gate();notify(e.message);}};
for(const id of ['query','state','kind'])$(id).addEventListener(id==='query'?'input':'change',render);
$('show-tickets').onclick=()=>setTab('tickets');$('show-assets').onclick=()=>setTab('assets');
$('show-log').onclick=()=>setTab('log');
window.addEventListener('hashchange',openLinkedItem);
$('add').onclick=()=>{$('form-notice').textContent='';$('new-ticket').showModal();};$('cancel').onclick=()=>$('new-ticket').close();
$('create').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;busy=true;const f=e.currentTarget;
 try{const r=await api('/api/tickets','POST',Object.fromEntries(new FormData(f)));f.reset();$('new-ticket').close();$('query').value='';$('state').value='';$('kind').value='';setTab('tickets');await load();notify(num(r.id)+' 已创建。');}
 catch(e){$('form-notice').textContent=e.message;}finally{busy=false;}
});
if(portfolio){
 $('gate').querySelector('p').textContent='用团队昵称和共享密码进入。刷新或关闭页面后需要重新登录。';
 show('gate',true);
}else load().catch(e=>{show('gate',true);if(e.status!==401)notify(e.message);});
