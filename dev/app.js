import { feedbackInbox } from './feedback.js';
import { ticketWorkspace } from './tickets.js?v=20261203-gameart';
import { planningWorkspace } from './planning.js?v=20261204-plans';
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
const visitorStore='lena.dev.visitor.v1';
function rememberedVisitor(){
 try{return JSON.parse(localStorage.getItem(visitorStore))||{};}catch{return {};}
}
function rememberVisitor(value){
 try{if(value)localStorage.setItem(visitorStore,JSON.stringify(value));else localStorage.removeItem(visitorStore);}catch{}
}
const tickets=ticketWorkspace({api,request,load,notify,num,renderBrief,board:()=>data});
const plans=planningWorkspace({api,request,notify});
const inbox=feedbackInbox({api,request,permitted:()=>data?.permissions?.developer===true});
$('open-feedback-inbox').onclick=()=>inbox.open();
function changeIdentity(){
 inbox.clear();
 generation++;data=null;posterRequest=null;
 if(posterUrl)URL.revokeObjectURL(posterUrl);
 tickets.dismiss();
 $('capture-view').close();$('capture-view').querySelector('figure').replaceChildren();
 posterUrl='';
}
function gate(keepSession=false){
 changeIdentity();if(!keepSession)session='';tab='tickets';
 resetMail();selectLoginMethod(true);$('member-login').close();$('member-bind').close();$('digest-dialog').close();
 for(const id of ['tickets','assets','log','who','count'])$(id).replaceChildren();
 show('acceptance-summary',false);
 tickets.clear();plans.clear();$('new-ticket').close();$('create').reset();
 show('board',false);show('profile-gate',false);$('email-display-name').value='';
 showGuestPage();
}
function requireProfile(){
 if(!$('profile-gate').hidden)return;
 gate(true);show('gate',false);show('overview',false);show('public-map-nav',false);show('profile-gate',true);
 $('profile-form').elements.name.focus();
}
$('profile-form').onsubmit=async event=>{
 event.preventDefault();
 const form=event.currentTarget,save=form.querySelector('button[type=submit]'),input=form.elements.name;
 if(save.disabled)return;
 const name=input.value.trim();
 if(!name){input.focus();notify('请填写昵称或姓名。');return;}
 save.disabled=true;
 try{await api('/api/profile','PUT',{name});await load();show('profile-gate',false);form.reset();notify('');}
 catch(e){notify(e.message);}finally{save.disabled=false;}
};
$('profile-exit').onclick=()=>{ $('logout').click(); };
function request(path,method='GET',payload){
 const json=payload!==undefined && !(payload instanceof FormData) && !(payload instanceof Blob);
 const headers=json?{'content-type':'application/json'}:{};
 const memberSignIn=path==='/api/login'||(payload?.purpose==='login'&&['/api/mail/request','/api/mail/verify'].includes(path));
 if(portfolio&&session&&!memberSignIn)headers.authorization='Bearer '+session;
 return fetch(apiOrigin+path,{method,headers,body:json?JSON.stringify(payload):payload,
  credentials:portfolio?'omit':'same-origin',cache:'no-store',redirect:'error'});
}
async function api(path,method='GET',payload){
 const attempt=generation;
 const r=await request(path,method,payload);
 let j;try{j=await r.json()}catch{throw new Error('暂时连不上工单服务。')}
 const planDraft=r.status===401&&plans.hasDraft()&&path.startsWith('/api/workdesk/plans/');
 if(r.status===401&&!planDraft&&!['/api/login','/api/mail/verify'].includes(path)&&attempt===generation)gate();
 if(planDraft){const error=new Error('登录已过期，草稿已保留。复制草稿后重新登录。');error.status=401;throw error;}
 if(r.status===428 && j.code==='PROFILE_REQUIRED' && attempt===generation)requireProfile();
 if(!r.ok){const e=new Error(j.error??'操作未保存');e.status=r.status;throw e}return j;
}
function options(select,items,all,preferred=''){
 select.replaceChildren();
 for(const s of all?['',...items]:items){
  const o=el('option',s||'全部');o.value=s;select.append(o);
 }select.value=preferred;
}
function label(text,node){const l=el('label',text);l.append(node);return l;}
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
 if(name==='plans'&&!data?.permissions?.member)name='tickets';
 tab=name;
 for(const [tabName,panelId] of [['tickets','tickets-panel'],['overview','overview'],['plans','plans'],['assets','assets'],['log','log']]){
  show(panelId,tabName===name);$('show-'+tabName).setAttribute('aria-pressed',String(tabName===name));
 }
 if(name==='assets')drawAssets();
 if(name==='plans')plans.open();
 if(name==='log')$('log').replaceChildren(...data.devlog.map(entry=>{
  const article=el('article',undefined,'asset');
  article.append(el('small',entry.date),el('h3',entry.title),el('p',entry.body),el('p',entry.verification,'muted'));
  return article;
 }));
}
function comparison(entry,keepUrl){
 const pair=el('div',undefined,'capture-pair');
 const action=el('button',entry.verdict?(entry.evidenceLabel||'查看本轮验收画面'):entry.labels?'查看两张测试截图':'查看改进前后实机','subtle');
 action.type='button';
 const feedback=el('p','','muted');feedback.setAttribute('role','status');
 const output=el('div',undefined,'pair-grid');
 async function display(){
  const attempt=generation;
  action.disabled=true;feedback.textContent='正在加载截图…';
  try{
   const labels=entry.labels||['改进前','改进后'];
   const sides=[['before',labels[0]],['after',entry.verdict?'验收画面':labels[1]],
    ['clip',entry.clip?.type.startsWith('video/')?'本次实机回放':'补充画面'],['detail','补充画面'],['receipt',entry.verdict?'补充画面':'本单结算']]
    .filter(([side])=>entry[side]?.url);
   const figures=await Promise.all(sides.map(async ([side,caption])=>{
    const spec=entry[side];
    const response=await request(spec.url);
    if(response.status===401&&generation===attempt)gate();
    if(!response.ok)throw Error('测试画面没加载出来，请重试。');
    const blob=await response.blob();
    if(generation!==attempt||!pair.isConnected)return null;
    const url=keepUrl(blob);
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
   if(generation!==attempt||!pair.isConnected)return;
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
 const block=el('section',undefined,'team-notes'),list=el('div'),status=el('p','','muted'),more=el('button','展开更早记录','subtle');
 status.setAttribute('role','status');more.type='button';more.hidden=true;
 const form=el('form'),field=el('textarea'),save=el('button','追加记录');
 field.maxLength=1500;field.required=true;
 form.append(label(data.permissions.member?'写开发记录（仅团队可见）':'写试玩记录（访客可见）',field),save);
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
    const visibility=row.visibility==='public'?'访客可见':'仅团队';
    note.append(el('small',row.author+' · '+new Date(row.created*1000).toLocaleString('zh-CN')+' · '+visibility),el('p',row.body));
    list.append(note);
   }
   next=result.next;more.hidden=!next;more.textContent='展开更早记录';loaded=true;
   status.textContent=list.childElementCount?'':'这里还没有记录。';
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
 block.append(el('h3','开发与试玩笔记'),list,status,more,form);
 return {block,load:()=>{if(!loaded)read();}};
}
function renderBrief(brief,keepUrl){
 const section=el('section',undefined,'ticket-brief');
 section.append(el('h3','需求原文'),el('p',brief.original,'original-brief'));
 if(brief.rules?.items?.length){
  const rules=el('section',undefined,'brief-rules');
  rules.append(el('h3',brief.rules.title||'当前规则'));
  if(brief.rules.revision)rules.append(el('small',brief.rules.revision));
  const list=el('dl');
  for(const item of brief.rules.items)list.append(el('dt',item.label),el('dd',item.text));
  rules.append(list);section.append(rules);
 }
 if(brief.entries?.length){
  section.append(el('h3','开发记录与实机对照'));
  for(const entry of brief.entries){
   const record=el('article',undefined,'column-record');
   record.append(el('small',[entry.date,entry.platform].filter(Boolean).join(' · ')),el('h4',entry.title),el('p',entry.observation));
   if(entry.verdict){
    const result=el('strong',entry.verdict,'acceptance-verdict');
    result.dataset.result=entry.verdict;
    record.prepend(result);
    if(entry.missing)record.append(el('p',entry.missing,'muted'));
   }
   if((entry.before?.url&&entry.after?.url)||(entry.verdict&&entry.after?.url))record.append(comparison(entry,keepUrl));
   section.append(record);
  }
 }
 const notes=teamNotes(brief);
 section.append(notes.block);notes.load();
 return section;
}
function updateLoginDestination(){
 const match=/^#(?:brief-|LENA-)(\d+)$/i.exec(location.hash);
 const number=match&&Number(match[1]),message=$('linked-login');
 message.hidden=!(Number.isSafeInteger(number)&&number>0);
 message.textContent=message.hidden?'':'登录后继续查看工单 #'+number+'。';
}
function showGuestPage(){
 if(!$('profile-gate').hidden)return;
 const publicMap=location.hash==='#overview';
 show('gate',!publicMap);show('overview',publicMap);show('public-map-nav',publicMap);
 updateLoginDestination();
}
function openLinkedItem(){
 if(!data){showGuestPage();return;}
 const item=location.hash.slice(1);
 if(/^LENA-\d+$/i.test(item)){setTab('tickets');tickets.open(Number(item.slice(5)));return;}
 const legacy=/^brief-(\d+)$/i.exec(item);
 const brief=columnForHash(data.columns||[],item);
 const target=data.tickets.find(t=>legacy?t.briefNumber===Number(legacy[1]):(item && t.briefKey===item) || (brief && t.briefNumber===columnNumber(brief)));
 if(target){setTab('tickets');tickets.open(target.id);return;}
 tickets.dismiss();
 if(item.startsWith('plan/')){setTab('plans');if(data.permissions.member)plans.follow();return;}
 if(item==='feedback'){setTab('tickets');if(!$('new-ticket').open)$('add').click();return;}
 if(['plans','overview'].includes(item)){setTab(item);return;}
 setTab('tickets');
 if(['briefs','log','assets'].includes(item))history.replaceState(null,'','#tickets');
 else if(legacy || (item && item!=='tickets'))notify('没有可查看的工单。');
}
async function load(){
 const attempt=generation;
 const [board,workdesk]=await Promise.all([api('/api/board'),api('/api/workdesk/tickets')]);
 if(attempt!==generation)return;
 const first=!data;
 data={...board,tickets:workdesk.items.map(t=>({...t,state:t.status,created_by:t.creator})),
  flows:workdesk.flows,permissions:workdesk.permissions,groups:[...new Set(['BUG','优化','数值','客户端','服务器','美术',...board.groups])]};
 $('who').textContent=data.actor;
 const results=(board.columns||[]).flatMap(column=>column.entries?.find(entry=>entry.verdict)?.verdict||[]);
 const counts=['通过','部分通过','待真机','未通过','受阻'].map(label=>[label,results.filter(result=>result===label).length]);
 $('acceptance-summary').textContent=results.length?'本轮验收 '+results.length+' 条 · '+counts.filter(([,count])=>count).map(([label,count])=>label+' '+count).join(' · '):'';
 show('acceptance-summary',results.length>0);
 const permissions=data.permissions;
 show('open-feedback-inbox',permissions.developer===true);if(!permissions.developer)inbox.clear();
 show('show-plans',!!permissions.member);show('team-tools',!permissions.member);show('open-mail',!!permissions.member&&!permissions.sendAnnouncements);
 if(tab==='plans'&&!permissions.member)tab='tickets';
 $('new-visibility').hidden=!permissions.member;
 $('create').elements.assignee.closest('label').hidden=!permissions.editTickets;
 options($('new-kind'),data.groups,false,$('new-kind').value||data.groups[0]);
 show('profile-gate',false);show('gate',false);show('public-map-nav',false);show('board',true);setTab(tab);tickets.render();
 if(first)openLinkedItem();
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
 if (portfolio) {
  if (!result.session) throw new Error('登录未完成，请重试。');
  session = result.session;
 }
 changeIdentity();
}
$('visit').onsubmit=async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');
 const name=form.elements.name.value.trim();if(!name){form.elements.name.focus();notify('请填写昵称或姓名。');return;}
 if(button.disabled)return;button.disabled=true;
 try{
  const old=rememberedVisitor(),payload={name};
  if(old.name===name&&old.key)payload.visitorKey=old.key;
  const visitor=await api('/api/visit','POST',payload);useSession(visitor);
  const identity=generation;
  rememberVisitor({name:visitor.actor,key:visitor.visitorKey||payload.visitorKey});
  await load();if(identity!==generation || !data)return;
  notify('');
  try{const prefs=await api('/api/mail/preferences');if(identity===generation && !prefs.decided && !prefs.enabled)$('digest-dialog').showModal();}
  catch(e){if(identity===generation)notify('订阅设置没加载出来，稍后再点「工单订阅」试试。');}
 }catch(e){notify(e.message);}finally{button.disabled=false;}
};
$('visit').elements.name.value=rememberedVisitor().name||'';
$('team-tools').onclick=()=>{
 $('login').elements.name.value=$('email-display-name').value=data?.actor||'';
 selectLoginMethod(false);$('member-login').showModal();
};
$('member-close').onclick=()=>$('member-login').close();
$('digest-close').onclick=()=>$('digest-dialog').close();
$('digest-later').onclick=async()=>{
 const button=$('digest-later');button.disabled=true;
 try{await api('/api/mail/preferences','PUT',{enabled:false});$('digest-dialog').close();}
 catch(e){$('digest-status').textContent=e.message;}finally{button.disabled=false;}
};
$('digest-yes').onclick=()=>{$('digest-dialog').close();openMail();};
$('digest-prefs').onclick=()=>openMail();
$('send-digest').onclick=async()=>{
 const b=$('send-digest');b.disabled=true;
 try{const r=await api('/api/mail/digest/send','POST',{});$('mail-status').textContent=r.sent?'已发送 '+r.sent+' 封工单摘要。':r.pending?'摘要已排队，稍后发出。':'没有新的工单更新。';}
 catch(e){$('mail-status').textContent=e.message;}finally{b.disabled=false;}
};

function setupVerification(id, purpose) {
 const subscribing=purpose==='subscribe',signingIn=purpose==='login';
 const container = $(id);
 container.append($('verification-fields').content.cloneNode(true));
 const addressForm = container.querySelector('.verify-address');
 const codeForm = container.querySelector('.verify-code');
 const address = addressForm.elements.email, code = codeForm.elements.code;
 const send = addressForm.querySelector('button'), verify = codeForm.querySelector('button');
 const resend = codeForm.querySelector('.resend'), edit = codeForm.querySelector('.edit-email');
 const message = container.querySelector('.verification-status');
 const destination = container.querySelector('.destination');
 if(!signingIn)verify.textContent=subscribing?'验证并订阅':'验证团队邮箱';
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
  if (signingIn && (!$('email-display-name').reportValidity() || !$('email-display-name').value.trim())) {
   $('email-display-name').focus();message.textContent='请填写用于工单记录的昵称或姓名。';return;
  }
  if (!addressForm.reportValidity()) return;
  const attempt = version, email = address.value.trim();
  pending = true;controls();message.textContent = '正在申请验证码…';
  try {
   const result = await api('/api/mail/request', 'POST', {email,purpose});
   if (attempt !== version) return;
   challenge = result.challenge;address.value = email;code.value = '';
   addressForm.hidden = true;codeForm.hidden = false;
   destination.textContent = '验证邮箱　' + email;
   message.textContent = !signingIn ? '请查看收件箱，输入邮件里的 6 位数字。' : '如果这个邮箱已绑定团队账号，你会收到一封验证码邮件。';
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
  let attempt = version, identity = generation;
  pending = true;controls();message.textContent = '正在验证…';
  try {
   const payload={email:address.value,challenge,code:code.value,purpose};
   if(signingIn){
    payload.name=$('email-display-name').value.trim();
    if(!payload.name){$('email-display-name').focus();throw new Error('请填写昵称或姓名。');}
   }
   const result = await api('/api/mail/verify','POST',payload);
   if (attempt !== version || identity !== generation) return;
   if(!subscribing){useSession(result);identity=generation;}
   reset();attempt=version;
   if(subscribing){
    await api('/api/mail/preferences','PUT',{enabled:true});
    if(identity===generation && attempt===version)await openMail();
    return;
   }
   await load();
   if (identity !== generation || attempt !== version || !data) return;
   $('member-login').close();$('member-bind').close();
   notify('');
  } catch (error) {
   if (identity === generation && version === attempt) {
    message.textContent = error.message;code.select();
   }
  } finally {
   if (attempt === version) {pending = false;controls();}
  }
 };
 return {reset};
}

const signInVerification = setupVerification('sign-in-verification','login');
const bindVerification = setupVerification('bind-verification','subscribe');
const memberBind=setupVerification('member-bind-fields','bind');
$('member-bind-close').onclick=()=>$('member-bind').close();
$('member-bind').addEventListener('close',()=>memberBind.reset());
let mailView = 0;
const mailDialog = $('mail-settings');
function clearMailView() {
 show('send-digest',false);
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
 show('send-digest',prefs.canSendDigest===true);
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
$('open-mail').onclick = () => { if(data?.permissions?.member)$('member-bind').showModal(); };
$('close-mail').onclick = () => mailDialog.close();
mailDialog.addEventListener('close', () => {if (!mailDialog.open) clearMailView();});
$('mail-options').onsubmit = event => {event.preventDefault();savePreference($('consent').checked);};
$('decline-mail').onclick = () => savePreference(false);

$('login').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;busy=true;const f=e.currentTarget;
 try{const result=await api('/api/login','POST',Object.fromEntries(new FormData(f)));
  useSession(result);
  const identity=generation;
  f.reset();await load();
  if(identity!==generation || !data)return;
  $('member-login').close();$('member-bind').close();notify('');
 }catch(err){f.elements.password.value='';notify(err.message);}finally{busy=false;}
});
$('logout').onclick=async()=>{rememberVisitor(null);$('visit').reset();try{await api('/api/logout','POST',{});gate();notify('已退出。');}
 catch(e){if(portfolio)gate();notify(e.message);}};
for(const item of ['tickets','assets','log','overview','plans']){
 $('show-'+item).onclick=()=>{history.replaceState(null,'','#'+item);setTab(item);};
}
window.addEventListener('hashchange',openLinkedItem);
$('add').onclick=()=>tickets.create();
if(portfolio){
 showGuestPage();
}else load().catch(e=>{if(e.status===428)return;show('gate',true);if(e.status!==401)notify(e.message);});
