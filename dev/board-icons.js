import {mark} from './icons.js?v=20261203-gameart';
import {gameOverview} from './planning-maps.js?v=20261203-routes';
const ids={'open-public-overview':'map','show-tickets':'ticket','show-overview':'map','show-plans':'plans','show-assets':'image','show-log':'book',logout:'exit',
 'team-tools':'user','open-mail':'mail','digest-prefs':'mail',add:'add','tickets-heading':'ticket','gate-heading':'user','profile-heading':'user',
 'new-heading':'ticket','digest-title':'mail','member-title':'user','member-bind-title':'mail','send-digest':'mail','save-mail':'check',
 'close-mail':'close','member-close':'close','member-bind-close':'close',cancel:'close','close-capture':'close','open-feedback-inbox':'mail',
 'email-method':'mail','team-method':'user','digest-yes':'mail','digest-later':'close','digest-close':'close','mail-title':'mail','inbox-title':'mail'};
function decorate(root){
 for(const e of root.querySelectorAll('button,h2,h3,a.issue-title,a.public-map-link')){
  if(e.closest('.flow-section,.game-overview,.relation-graph,.graph-list,.plan-shelf,.plan-table') || e.querySelector(':scope > img'))continue;
  let kind=ids[e.id];const s=e.textContent.trim();
  if(!kind){
   if(e.matches('.issue-title'))kind='ticket';
   else if(e.matches('#gate h2'))kind='user';
   else if(e.matches('#plans>h2'))kind='plans';
   else if(e.matches('#log h3,.team-notes h3'))kind='book';
   else if(e.matches('#assets h3'))kind='image';
   else if(/^(新增|新建|创建|添加|＋)/.test(s))kind='add';
   else if(/^(编辑|修改|填写)/.test(s))kind='edit';
   else if(/^(导出|下载)/.test(s))kind='download';
   else if(/^(关闭|取消|移除)/.test(s))kind='close';
   else if(/^(保存|确认|验收|验证)/.test(s))kind='check';
   else if(/^(清除筛选|查找)/.test(s))kind='search';
   else if(/^(订阅|邮件|发送|获取验证码|重发验证码|更换邮箱|听录音)/.test(s))kind='mail';
   else if(/^(版本|修订|开发日志)/.test(s))kind='clock';
   else if(/^(复制|链接)/.test(s))kind='link';
   else if(/^(关系|配方关系|数据关系)/.test(s))kind='flow';
   else if(/^(进入|登录|退出)/.test(s))kind='user';
   else if(/^(下一页|上一页|返回|查看)/.test(s))kind='book';
  }
  if(kind)mark(e,kind);
 }
}
const overview=document.getElementById('overview');
if(overview){
 const paint=new MutationObserver(mount);
 function mount(){
  if(overview.hidden)return;
  paint.disconnect();overview.replaceChildren(gameOverview());
 }
 paint.observe(overview,{attributes:true,attributeFilter:['hidden']});
 mount();
}
decorate(document);
// Dynamic dialogs and row actions share the same visual vocabulary as permanent navigation.
const pending=new Set();let queued=false;
new MutationObserver(changes=>{
 for(const c of changes)if([...c.addedNodes].some(n=>n.nodeType===1 && !n.matches('img.ui-icon')))pending.add(c.target);
 if(!pending.size||queued)return;queued=true;
 queueMicrotask(()=>{queued=false;for(const p of pending)if(p.isConnected)decorate(p);pending.clear();});
}).observe(document.body,{childList:true,subtree:true});
