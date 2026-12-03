const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const notify=s=>$('notice').textContent=s;
const show=(id,on)=>$(id).hidden=!on;
const num=id=>'LENA-'+String(id).padStart(3,'0');
// Keep existing bookmarks working while a cached board response has no number field.
const legacyColumnNumbers=new Map([
 ['desk-zoom',1],['harvest-bubbles',2],['lena-prompts',3],['room-fusion',4],
 ['room-first-ui',5],['advanced-materials',6],['lena-expansion',7],['rokid-room-panel',8],
 ['worklog-email',9],['regional-kitchens',10],['delve-encounters',11],['moon-dice-guests',12],
 ['room-regalia',13],['harbor-residency',14],
]);
function columnNumber(column){
 return Number.isSafeInteger(column.number)&&column.number>0?column.number:legacyColumnNumbers.get(column.id);
}
function columnForHash(columns,hash){
 const match=/^brief-(\d+)$/i.exec(hash);
 return match?columns.find(column=>columnNumber(column)===Number(match[1])):columns.find(column=>column.id===hash);
}
let data,tab='tickets',busy=false;
const portfolio=location.origin==='https://mayflare.art';
const apiOrigin=portfolio?'https://mayflare-lena-devlog.guoruizhinb.chatgpt.site':location.origin;
let session='', generation=0, posterUrl='', posterRequest;
const evidenceUrls=new Set();
function gate(){
 generation++;session='';data=null;tab='tickets';posterRequest=null;
 resetMail();selectLoginMethod(true);
 if(posterUrl)URL.revokeObjectURL(posterUrl);
 for(const url of evidenceUrls)URL.revokeObjectURL(url);
 evidenceUrls.clear();$('columns').replaceChildren();$('column-query').value='';show('column-empty',false);
 $('capture-view').close();$('capture-view').querySelector('figure').replaceChildren();
 posterUrl='';
 for(const id of ['tickets','assets','log','who','count'])$(id).replaceChildren();
 $('new-ticket').close();$('create').reset();
 show('board',false);show('gate',true);
 updateLoginDestination();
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
 if(r.status===401&&!['/api/login','/api/mail/verify'].includes(path)&&attempt===generation)gate();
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
function comparison(entry){
 const pair=el('div',undefined,'capture-pair');
 const action=el('button',entry.labels?'查看两张测试截图':'查看改进前后实机','subtle');
 action.type='button';
 const feedback=el('p','','muted');feedback.setAttribute('role','status');
 const output=el('div',undefined,'pair-grid');
 async function display(){
  const attempt=generation;
  action.disabled=true;feedback.textContent='正在读取实机记录…';
  try{
   const labels=entry.labels||['改进前','改进后'];
   const sides=[['before',labels[0]],['after',labels[1]]];
   if(entry.clip)sides.push(['clip',entry.clip.type.startsWith('video/')?'本次实机回放':'补充实机画面']);
   if(entry.detail)sides.push(['detail','补充实机画面']);
   if(entry.receipt)sides.push(['receipt','本单结算']);
   const figures=await Promise.all(sides.map(async ([side,caption])=>{
    const spec=entry[side];
    const response=await request(spec.url);
    if(response.status===401&&generation===attempt)gate();
    if(!response.ok)throw Error('暂时读不到实机记录，请重试。');
    const blob=await response.blob();
    if(generation!==attempt||!pair.isConnected)return null;
    const url=URL.createObjectURL(blob);evidenceUrls.add(url);
    const visual=el(spec.type.startsWith('video/')?'video':'img');
    if(visual.tagName==='VIDEO'){visual.controls=true;visual.playsInline=true;visual.preload='metadata';}else visual.alt=spec.caption;
    visual.src=url;
    const figure=el('figure');figure.append(el('strong',caption),visual,el('figcaption',spec.caption+' · '+spec.build));
    if(side!=='before'&&side!=='after')figure.className='extra-clip';
    if(visual.tagName==='IMG'){
     const enlarge=el('button','查看大图','subtle');enlarge.type='button';
     enlarge.addEventListener('click',()=>{
      const view=$('capture-view');
      view.querySelector('figure').replaceChildren(visual.cloneNode(),el('figcaption',caption+' · '+spec.caption+' · '+spec.build));
      view.showModal();
     });
     figure.append(enlarge);
    }
    return figure;
   }));
   if(generation!==attempt)return;
   output.replaceChildren(...figures);action.hidden=true;feedback.textContent='';
  }catch(err){if(generation===attempt)feedback.textContent=err.message;}
  finally{action.disabled=false;}
 }
 action.addEventListener('click',display);
 pair.append(action,feedback,output);return pair;
}
$('close-capture').onclick=()=>$('capture-view').close();
$('capture-view').addEventListener('close',()=>$('capture-view').querySelector('figure').replaceChildren());
function teamNotes(column){
 const block=el('section'),list=el('div'),status=el('p','','muted'),more=el('button','展开更早记录','subtle');
 status.setAttribute('role','status');more.type='button';more.hidden=true;
 const form=el('form'),field=el('textarea'),save=el('button','追加记录');
 field.maxLength=1500;field.required=true;
 form.append(label('写一条开发或试玩记录',field),save);
 const endpoint='/api/columns/'+column.id+'/notes';
 const attempt=generation;
 let next=null,loaded=false,busy=false;
 async function read(reset=false){
  if(busy||attempt!==generation)return;
  busy=true;more.disabled=true;
  try{
   const result=await api(endpoint+(reset||!next?'':'?before='+next));
   if(attempt!==generation)return;
   if(reset)list.replaceChildren();
   for(const row of result.items){
    const note=el('div',undefined,'team-note');
    note.append(el('small',row.author+' · '+new Date(row.created*1000).toLocaleString('zh-CN')),el('p',row.body));
    list.append(note);
   }
   next=result.next;more.hidden=!next;more.textContent='展开更早记录';loaded=true;
   status.textContent=list.childElementCount?'':'还没有团队手写记录。';
  }catch(err){if(attempt===generation){status.textContent=err.message;more.hidden=false;more.textContent='重新读取';}}
  finally{more.disabled=false;busy=false;}
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(save.disabled||busy||attempt!==generation||!field.value.trim())return;
  save.disabled=true;
  try{await api(endpoint,'POST',{body:field.value.trim()});if(attempt!==generation)return;field.value='';await read(true);}
  catch(err){if(attempt===generation)status.textContent=err.message;}
  finally{save.disabled=false;}
 });
 more.addEventListener('click',()=>read());
 block.append(el('h4','团队记录'),list,status,more,form);
 return {block,load:()=>{if(!loaded)read();}};
}
function createColumn(column){
 const details=el('details',undefined,'ticket work-column');details.id=column.id;
 const summary=el('summary');
 summary.append(el('span','','column-number'),el('strong','','title'),el('span','','badge'));
 const body=el('article'),notes=teamNotes(column);
 const share=el('div',undefined,'column-share'),link=el('a'),copy=el('button','复制链接','subtle');
 const status=el('span','','muted');status.setAttribute('role','status');copy.type='button';
 copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(link.href);status.textContent='链接已复制';}
  catch{link.focus();status.textContent='可从栏目链接复制地址';}
 });
 share.append(link,copy,status);
 body.append(share,el('h3','命题原文'),el('p','','original-brief'),el('h3','开发记录与实机对照'),el('div',undefined,'records'),notes.block);
 summary.addEventListener('click',()=>{
  const anchor=details.dataset.anchor;
  if(!details.open)history.replaceState(null,'','#'+anchor);
  else if(location.hash==='#'+anchor||location.hash==='#'+details.id)history.replaceState(null,'',location.pathname+location.search);
 });
 details.addEventListener('toggle',()=>{if(details.open)notes.load();});
 details.append(summary,body);return details;
}
function updateRecords(container,entries){
 for(const visual of container.querySelectorAll('img,video')){
  if(evidenceUrls.delete(visual.src))URL.revokeObjectURL(visual.src);
 }
 if(!entries.length){
  container.replaceChildren(el('p','尚待提交改进前后实机截图或录像。','muted'));return;
 }
 container.replaceChildren(...entries.map(entry=>{
  const record=el('section',undefined,'column-record');
  record.append(el('small',[entry.date,entry.platform].filter(Boolean).join(' · ')),el('h4',entry.title),el('p',entry.observation));
  if(entry.before?.url&&entry.after?.url)record.append(comparison(entry));
  return record;
 }));
}
function drawColumns(columns,previous){
 const container=$('columns');
 const existing=new Map([...container.children].map(node=>[node.id,node]));
 const last=new Map(previous.map(column=>[column.id,column]));
 for(const [index,column] of columns.entries()){
  const details=existing.get(column.id)||createColumn(column);
  existing.delete(column.id);
  const old=last.get(column.id),number=columnNumber(column);
  const title=number?column.title.replace(new RegExp('^#'+number+'\\s*[·.:：-]\\s*'),''):column.title;
  if(!old||old.title!==column.title||columnNumber(old)!==number){
   const badge=details.querySelector('.column-number'),link=details.querySelector('.column-share a');
   details.dataset.anchor=number?'brief-'+number:column.id;
   badge.textContent=number?'#'+number:'';badge.hidden=!number;
   details.querySelector('summary .title').textContent=title;
   link.textContent=number?'栏目 #'+number+' 的链接':'栏目链接';
   link.href='https://mayflare.art/dev/#'+details.dataset.anchor;
  }
  if(old?.status!==column.status)details.querySelector('summary .badge').textContent=column.status;
  if(old?.original!==column.original)details.querySelector('.original-brief').textContent=column.original;
  const entries=Array.isArray(column.entries)?column.entries:[];
  if(!old||JSON.stringify(old.entries||[])!==JSON.stringify(entries))updateRecords(details.querySelector('.records'),entries);
  if(container.children[index]!==details)container.insertBefore(details,container.children[index]||null);
 }
 for(const node of existing.values()){
  updateRecords(node.querySelector('.records'),[]);node.remove();
 }
 filterColumns();
}
function filterColumns(){
 const query=$('column-query').value.trim().toLowerCase();
 const number=/^(?:栏目\s*)?[#＃]?(\d+)$/.exec(query);
 const items=[...$('columns').children];
 for(const item of items){
  item.hidden=number?item.dataset.anchor!=='brief-'+Number(number[1]):!item.querySelector('.title').textContent.toLowerCase().includes(query);
 }
 show('column-empty',Boolean(query)&&!items.some(item=>!item.hidden));
}
$('column-query').addEventListener('input',filterColumns);
function updateLoginDestination(){
 const match=/^#brief-(\d+)$/i.exec(location.hash);
 const number=match&&Number(match[1]),message=$('linked-login');
 message.hidden=!(Number.isSafeInteger(number)&&number>0);
 message.textContent=message.hidden?'':'登录后继续查看工单栏目 #'+number+'。';
}
function openLinkedItem(){
 if(!data){updateLoginDestination();return;}
 const item=location.hash.slice(1);
 const linked=columnForHash(data.columns||[],item);
 if(linked){
  setTab('tickets');const section=$(linked.id);
  if(section.hidden){$('column-query').value='';filterColumns();}
  section.open=true;section.scrollIntoView({block:'start'});return;
 }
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
 const board=await api('/api/board');
 if(attempt!==generation)return;
 const first=!data,previous=data?.columns||[],id=location.hash.slice(1);
 data=board;$('who').textContent='当前身份：'+data.actor;
 drawColumns(board.columns||[],previous);
 options($('kind'),data.groups,true,$('kind').value);options($('state'),data.states,true,$('state').value);options($('new-kind'),data.groups,false,data.groups[0]);
 show('gate',false);show('board',true);setTab(tab);render();
 if(first||(!columnForHash(previous,id)&&columnForHash(board.columns||[],id)))openLinkedItem();
}
function selectLoginMethod(email) {
 $('email-method').setAttribute('aria-pressed', String(email));
 $('team-method').setAttribute('aria-pressed', String(!email));
 show('email-entry', email);
 show('team-entry', !email);
}
$('email-method').onclick = () => selectLoginMethod(true);
$('team-method').onclick = () => { signInVerification.reset();selectLoginMethod(false); };

function useSession(result) {
 if (!portfolio) return;
 if (!result.session) throw new Error('登录未完成，请重试。');
 session = result.session;
}

function setupVerification(id, linking) {
 const container = $(id);
 container.append($('verification-fields').content.cloneNode(true));
 const addressForm = container.querySelector('.verify-address');
 const codeForm = container.querySelector('.verify-code');
 const address = addressForm.elements.email, code = codeForm.elements.code;
 const send = addressForm.querySelector('button'), verify = codeForm.querySelector('button');
 const resend = codeForm.querySelector('.resend'), edit = codeForm.querySelector('.edit-email');
 const message = container.querySelector('.verification-status');
 const destination = container.querySelector('.destination');
 if (linking) verify.textContent = '验证并绑定';
 let challenge = '', version = 0, cooldownUntil = 0, timer, pending = false;

 function controls() {
  const seconds = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
  send.disabled = verify.disabled = edit.disabled = address.readOnly = pending;
  resend.disabled = pending || seconds > 0;
  resend.textContent = seconds ? seconds + ' 秒后可重发' : '重发验证码';
  if (!seconds) clearInterval(timer);
 }
 function reset(keepAddress = false) {
  version++;pending = false;challenge = '';cooldownUntil = 0;
  clearInterval(timer);codeForm.reset();
  if (!keepAddress) addressForm.reset();
  message.textContent = destination.textContent = '';
  addressForm.hidden = false;codeForm.hidden = true;controls();
 }
 async function requestCode() {
  if (pending) return;
  if (!addressForm.reportValidity()) return;
  const attempt = version, email = address.value.trim();
  pending = true;controls();message.textContent = '正在申请验证码…';
  try {
   const result = await api('/api/mail/request', 'POST', {email});
   if (attempt !== version) return;
   challenge = result.challenge;address.value = email;code.value = '';
   addressForm.hidden = true;codeForm.hidden = false;
   destination.textContent = '验证邮箱　' + email;
   message.textContent = linking ? '请查看收件箱，输入邮件里的 6 位数字。' : '如果这个邮箱已绑定团队账号，你会收到一封验证码邮件。';
   cooldownUntil = Date.now() + (Number(result.retryAfter) || 60) * 1000;
   clearInterval(timer);timer = setInterval(controls, 500);
   code.focus();
  } catch (error) {
   if (attempt === version) message.textContent = error.message;
  } finally {
   if (attempt === version) {pending = false;controls();}
  }
 }
 addressForm.onsubmit = event => {event.preventDefault();requestCode();};
 resend.onclick = requestCode;
 edit.onclick = () => {reset(true);address.focus();};
 codeForm.onsubmit = async event => {
  event.preventDefault();
  if (pending || !challenge) return;
  const attempt = version, identity = generation;
  pending = true;controls();message.textContent = '正在验证…';
  try {
   const result = await api('/api/mail/verify', 'POST', {email:address.value, challenge, code:code.value});
   if (attempt !== version || identity !== generation) return;
   useSession(result);
   reset();
   if (!linking) await load();
   if (identity !== generation || !data) return;
   if (linking || !result.decided) {
    openMail({verified:true, ...result});
   } else {
    notify('');
   }
  } catch (error) {
   if (identity === generation && (version === attempt || !data)) {
    message.textContent = error.message;code.select();
   }
  } finally {
   if (attempt === version) {pending = false;controls();}
  }
 };
 return {reset};
}

const signInVerification = setupVerification('sign-in-verification', false);
const bindVerification = setupVerification('bind-verification', true);
let mailView = 0;
const mailDialog = $('mail-settings');
function clearMailView() {
 mailView++;
 bindVerification.reset();$('mail-options').reset();
 $('verified-email').textContent = $('mail-status').textContent = '';
 show('mail-connect', false);show('mail-options', false);
}
function resetMail() {
 clearMailView();signInVerification.reset();$('login').reset();
 if (mailDialog.open) mailDialog.close();
}
function displayPreferences(prefs) {
 show('mail-connect', !prefs.verified);show('mail-options', prefs.verified);
 $('verified-email').textContent = prefs.email || '';
 $('consent').checked = prefs.enabled === true;
 $('consent').disabled = $('save-mail').disabled = $('decline-mail').disabled = false;
 show('decline-mail', prefs.verified && (!prefs.decided || prefs.enabled));
 $('decline-mail').textContent = prefs.enabled ? '停止订阅' : '暂不订阅';
 $('mail-status').textContent = prefs.verified && prefs.decided ?
   (prefs.enabled ? '当前已订阅。' : '当前未订阅。') : '';
}
async function openMail(verified) {
 clearMailView();
 const view = mailView;
 if (!mailDialog.open) mailDialog.showModal();
 if (verified) {displayPreferences(verified);return;}
 $('mail-status').textContent = '正在读取邮件设置…';
 try {
  const prefs = await api('/api/mail/preferences');
  if (view === mailView) displayPreferences(prefs);
 } catch (error) {
  if (view === mailView) $('mail-status').textContent = error.message;
 }
}
async function savePreference(enabled) {
 if ($('save-mail').disabled) return;
 const view = mailView;
 $('consent').disabled = $('save-mail').disabled = $('decline-mail').disabled = true;
 $('mail-status').textContent = '正在保存…';
 try {
  const prefs = await api('/api/mail/preferences', 'PUT', {enabled});
  if (view === mailView) {
   displayPreferences(prefs);
   $('mail-status').textContent = prefs.enabled ? '已订阅工单更新。' : '已保存。不会发送工单更新邮件。';
  }
 } catch (error) {
  if (view === mailView) {
   $('mail-status').textContent = error.message;
   $('consent').disabled = $('save-mail').disabled = $('decline-mail').disabled = false;
  }
 }
}
$('open-mail').onclick = () => openMail();
$('close-mail').onclick = () => mailDialog.close();
mailDialog.addEventListener('close', () => {if (!mailDialog.open) clearMailView();});
$('mail-options').onsubmit = event => {event.preventDefault();savePreference($('consent').checked);};
$('decline-mail').onclick = () => savePreference(false);

$('login').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;busy=true;const f=e.currentTarget;
 try{const result=await api('/api/login','POST',Object.fromEntries(new FormData(f)));
  useSession(result);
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
 show('gate',true);updateLoginDestination();
}else load().catch(e=>{show('gate',true);if(e.status!==401)notify(e.message);});
