import {mark} from './icons.js';
import {gameOverview} from './planning-maps.js';
const ids={'show-tickets':'ticket','show-overview':'map','show-plans':'plans','show-assets':'image','show-log':'book',logout:'exit',
 'team-tools':'user','open-mail':'mail','digest-prefs':'mail',add:'add','tickets-heading':'ticket','gate-heading':'user','profile-heading':'user',
 'new-heading':'ticket','digest-title':'mail','member-title':'user','member-bind-title':'mail','send-digest':'mail','save-mail':'check',
 'close-mail':'close','member-close':'close','member-bind-close':'close',cancel:'close','close-capture':'close','open-feedback-inbox':'mail'};
function decorate(root){
 for(const e of root.querySelectorAll('button,h2,h3,a.issue-number')){
  if(e.closest('.flow-section,.game-overview') || e.querySelector(':scope > .ui-icon'))continue;
  let kind=ids[e.id];const s=e.textContent.trim();
  if(!kind){
   if(e.matches('.issue-title,a.issue-number'))kind='ticket';
   else if(/^(新增|新建|创建|添加|＋)/.test(s))kind='add';
   else if(/^(编辑|修改|填写)/.test(s))kind='edit';
   else if(/^(导出|下载)/.test(s))kind='download';
   else if(/^(关闭|取消|移除)/.test(s))kind='close';
   else if(/^(保存|确认|验收|验证)/.test(s))kind='check';
   else if(/^(清除筛选|查找)/.test(s))kind='search';
   else if(/^(订阅|邮件|发送)/.test(s))kind='mail';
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
if(overview)overview.replaceChildren(gameOverview());
decorate(document);
// Dynamic dialogs and row actions share the same visual vocabulary as permanent navigation.
const pending=new Set();let queued=false;
new MutationObserver(changes=>{
 for(const c of changes)if([...c.addedNodes].some(n=>n.nodeType===1 && !(n instanceof SVGElement)))pending.add(c.target);
 if(!pending.size||queued)return;queued=true;
 queueMicrotask(()=>{queued=false;for(const p of pending)if(p.isConnected)decorate(p);pending.clear();});
}).observe(document.body,{childList:true,subtree:true});
