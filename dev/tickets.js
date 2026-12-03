import {node,button,select,field,time,copy,tags,rich,download} from './controls.js';

const columns=[
 ['id','单号',110],['title','标题',310],['state','状态',132],['category','类型',105],
 ['assignee','负责人',125],['created_by','发起人',125],['acceptanceOwner','验收人',125],['created','创建时间',172],['tags','标签',150]
];
const bugSteps=['新建BUG','修改中','审核中','测试验收','验收完成'];
const normalSteps=['准备中','进行中','审核中','测试验收','验收完成'];
const byId=id=>document.getElementById(id);
const key='lena.worklog.column-widths.v2';
const blank={value:'',exclude:false};

export function matches(ticket,filters){
 return columns.every(([name])=>{
  const f=filters[name]||blank;if(!f.value)return true;
  let value=ticket[name];
  if(name==='created')value=time(value);
  if(name==='id')value=[String(value),'#'+value,'LENA-'+String(value).padStart(3,'0'),...(ticket.briefNumber?['#'+ticket.briefNumber]:[])];
  const parts=Array.isArray(value)?value.map(String):[String(value??'')];
  const hit=f.value==='__none__'?parts.every(p=>!p.trim()):
   ['state','category','assignee','created_by','acceptanceOwner','tags'].includes(name)?parts.includes(f.value):
   parts.some(p=>p.toLocaleLowerCase().includes(f.value.toLocaleLowerCase()));
  return f.exclude?!hit:hit;
 });
}
function steps(ticket,board){
 const declared=board.flows?.[ticket.category==='BUG'?'bug':(ticket.type||'requirement')];
 return [...new Set([...(declared??(ticket.category==='BUG'?bugSteps:normalSteps)),ticket.state].filter(Boolean))];
}
function attachmentPicker(caption){
 const box=node('section',null,'uploads'),fileInput=node('input'),list=node('ul'),message=node('p','','muted');
 fileInput.type='file';fileInput.multiple=true;const files=[];
 function draw(){list.replaceChildren(...files.map(file=>{
  const li=node('li');li.append(node('span',file.name),button('移除',()=>{files.splice(files.indexOf(file),1);draw();}));return li;
 }));list.hidden=!files.length;}
 function append(values){message.textContent='';
  for(const file of values){
   if(!file.size||file.size>8*1024*1024){message.textContent=file.name+' 无法加入。请选择 1 字节到 8 MiB 的文件。';continue;}
   if(!files.some(f=>f.name===file.name&&f.size===file.size&&f.lastModified===file.lastModified))files.push(file);
  }draw();}
 fileInput.onchange=()=>{append(fileInput.files);fileInput.value='';};
 const drop=node('div','可在此拖入文件或粘贴截图','drop');drop.tabIndex=0;
 drop.ondragover=e=>{e.preventDefault();};drop.ondrop=e=>{e.preventDefault();append(e.dataTransfer.files);};
 const paste=e=>{const values=Array.from(e.clipboardData?.files||[]);if(values.length){e.preventDefault();append(values);}};
 box.append(field(caption,fileInput),drop,list,message);draw();
 return {box,files,paste,clear(){files.length=0;message.textContent='';draw();},removeFirst(){files.shift();draw();}};
}
const linkFor=id=>'https://mayflare.art/dev/#LENA-'+String(id).padStart(3,'0');
const textField=(value,max=100)=>{const i=node('input');i.value=value||'';i.maxLength=max;return i;};
const multi=(value,max)=>{const t=node('textarea');t.value=value||'';t.maxLength=max;return t;};
function signedBy(name,id){
 const span=node('span',name||'未记录');
 if(id)span.title='署名标识 '+id;
 return span;
}
function auditView(ticket,events){
 const section=node('section',null,'issue-audit');
 section.append(node('h3','责任与验收'));
 const facts=node('dl',null,'audit-facts');
 for(const [label,name,id,date,empty] of [
  ['发起人',ticket.creator,ticket.creatorId,ticket.created,'未记录'],
  ['验收人',ticket.acceptanceOwner,null,null,'待指定'],
  ['当前负责人',ticket.assignee,ticket.assigneeId,null,'待认领'],
  ['提交审核',ticket.reviewedBy,ticket.reviewedById,ticket.reviewedAt,'暂无署名记录'],
  ['实际验收签字',ticket.acceptedBy,ticket.acceptedById,ticket.acceptedAt,'暂无署名记录']
 ]){
  const cell=node('div'),dd=node('dd');
  if(name)dd.append(signedBy(name,id));else dd.textContent=empty;
  if(date)dd.append(node('small',time(date)));
  cell.append(node('dt',label),dd);facts.append(cell);
 }
 section.append(facts,node('h4','操作记录'));
 const names={create:'创建工单',assign:'调整负责人',review:'提交审核',accept:'验收完成',status:'变更状态',edit:'修改工单',comment:'跟进记录',attachment:'更新附件'};
 const history=node('ol',null,'audit-list');
 for(const e of events){
  const li=node('li'),line=node('div'),actor=signedBy(e.actor,e.actorId);
  line.append(node('strong',names[e.action]||e.action),document.createTextNode(' · '),actor);
  if(e.actorId){const id=node('small','标识 '+String(e.actorId).slice(-8),'actor-code');id.title=e.actorId;line.append(id);}
  li.append(line,node('time',time(e.at)));
  if(e.from||e.to){
   const change=e.from&&e.to?e.from+' → '+e.to:e.action==='assign'?(e.from||'待认领')+' → '+(e.to||'待认领'):(e.to||e.from);
   li.append(node('p',change,'audit-change'));
  }
  history.append(li);
 }
 section.append(history.children.length?history:node('p','这张工单还没有署名操作记录。','muted'));
 return section;
}
function attachAsync(buttonEl,action,status){
 buttonEl.onclick=async()=>{
  if(buttonEl.disabled)return;buttonEl.disabled=true;
  try{await action();}catch(e){status.textContent=e.message;}finally{buttonEl.disabled=false;}
 };
}
export function ticketWorkspace({api,request,load,notify,num,board,renderBrief}){
 let filters={},page=1,limit=50,detailSerial=0,currentId=0;
 let header,body,summary,navigation,frame,filterControls={},colGroup,widths;
 let detailUrls=[],createdId=0;
 const dialog=byId('ticket-detail'),newDialog=byId('new-ticket'),form=byId('create'),newFiles=attachmentPicker('附件');
 byId('new-attachments').append(newFiles.box);form.addEventListener('paste',newFiles.paste);
 const newSave=form.querySelector('button:not([type=button])');
 function cleanDetail(){detailSerial++;currentId=0;for(const href of detailUrls)URL.revokeObjectURL(href);detailUrls=[];dialog.replaceChildren();}
 dialog.addEventListener('close',()=>{if(!dialog.open){if(location.hash.startsWith('#LENA-'))history.replaceState(null,'','#tickets');cleanDetail();}});
 function choiceOptions(name,rows){
  const raw=rows.flatMap(t=>Array.isArray(t[name])?t[name]:[t[name]]);
  const set=new Set(raw.filter(Boolean));
  if(name==='state')for(const s of [...bugSteps,...normalSteps,...board().states])set.add(s);
  if(name==='category')for(const s of board().groups)set.add(s);
  const list=[['','全部'],...[...set].sort((a,b)=>a.localeCompare(b,'zh-CN'))];
  if(['assignee','created_by','acceptanceOwner','tags'].includes(name))list.splice(1,0,['__none__','未指定']);
  if(filters[name]?.value&&!list.some(o=>(Array.isArray(o)?o[0]:o)===filters[name].value))list.push(filters[name].value);
  return list;
 }
 function writeWidths(){try{localStorage.setItem(key,JSON.stringify(widths));}catch{}}
 function resize(index,width){
  widths[index]=Math.max(88,Math.min(760,Math.round(width)));colGroup.children[index].style.width=widths[index]+'px';
  frame.style.width=widths.reduce((all,n)=>all+n,0)+'px';
 }
 function build(){
  const target=byId('tickets');target.replaceChildren();filterControls={};
  let persisted;try{persisted=JSON.parse(localStorage.getItem(key));}catch{}
  widths=columns.map((c,i)=>Number.isFinite(persisted?.[i])?Math.max(88,Math.min(760,persisted[i])):c[2]);
  const scroll=node('div',null,'table-scroll');frame=node('table',null,'issue-table');frame.setAttribute('aria-label','Lena 工单');
  colGroup=node('colgroup');header=node('thead');body=node('tbody');
  const labels=node('tr'),fields=node('tr');fields.className='filter-row';
  columns.forEach(([name,title],i)=>{
   colGroup.append(node('col'));const cell=node('th');cell.scope='col';
   const titleText=node('span',title);const toggle=button('包含',()=>{
    const f=filters[name]??=( {...blank} );f.exclude=!f.exclude;
    toggle.textContent=f.exclude?'不含':'包含';toggle.setAttribute('aria-pressed',String(f.exclude));page=1;draw();
   },'operator');toggle.title=title+' · 包含或排除';toggle.setAttribute('aria-label',title+'筛选方式');toggle.setAttribute('aria-pressed','false');
   const handle=node('span',null,'grip');handle.tabIndex=0;handle.setAttribute('role','separator');handle.setAttribute('aria-label','调整'+title+'列宽');handle.setAttribute('aria-orientation','vertical');
   handle.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();resize(i,widths[i]+(e.key==='ArrowLeft'?-12:12));writeWidths();}};
   handle.onpointerdown=e=>{
    if(e.button!==0)return;e.preventDefault();handle.setPointerCapture(e.pointerId);
    const start=e.clientX,w=widths[i];handle.onpointermove=ev=>resize(i,w+ev.clientX-start);
    handle.onlostpointercapture=()=>{handle.onpointermove=null;writeWidths();};
   };
   cell.append(titleText,toggle,handle);labels.append(cell);
   const th=node('th');const isText=['id','title','created'].includes(name);
   const input=isText?textField(''):node('select');input.setAttribute('aria-label','筛选'+title);
   if(isText){input.type=name==='created'?'date':'search';input.placeholder='筛选'+title;}
   input.addEventListener(isText?'input':'change',()=>{const f=filters[name]??=({...blank});f.value=input.value;page=1;draw();});
   th.append(input);fields.append(th);filterControls[name]={input,toggle,isText};
  });
  header.append(labels,fields);frame.append(colGroup,header,body);widths.forEach((w,i)=>resize(i,w));scroll.append(frame);
  const footer=node('div',null,'table-footer');summary=node('span','','muted');navigation=node('div',null,'pager');
  const reset=button('清除筛选',()=>{filters={};page=1;render();});
  const size=select([[20,'每页 20 条'],[50,'每页 50 条'],[100,'每页 100 条']],limit);size.setAttribute('aria-label','每页工单数');
  size.onchange=()=>{limit=Number(size.value);page=1;draw();};footer.append(summary,reset,size,navigation);
  target.append(scroll,footer);
 }
 function render(){
  if(!board())return;if(!frame?.isConnected)build();
  const rows=board().tickets;
  byId('team-names').replaceChildren(...[...new Set(rows.flatMap(t=>[t.assignee,t.created_by]).filter(Boolean))].map(name=>{const o=node('option');o.value=name;return o;}));
  for(const [name,{input,toggle,isText}] of Object.entries(filterControls)){
   if(!isText){const choices=select(choiceOptions(name,rows),filters[name]?.value||'');input.replaceChildren(...choices.options);}
   input.value=filters[name]?.value||'';toggle.textContent=filters[name]?.exclude?'不含':'包含';toggle.setAttribute('aria-pressed',String(!!filters[name]?.exclude));
  }draw();
 }
 function draw(){
  if(!board())return;
  const rows=board().tickets.map(t=>({...t,tags:tags(t.tags)})).filter(t=>matches(t,filters)).sort((a,b)=>b.id-a.id);
  const pages=Math.max(1,Math.ceil(rows.length/limit));page=Math.min(Math.max(1,page),pages);body.replaceChildren();
  for(const ticket of rows.slice((page-1)*limit,page*limit)){
   const tr=node('tr'),id=node('td'),title=node('td'),state=node('td');
   const number=node('a','#'+ticket.id,'issue-number');number.href='#'+num(ticket.id);
   number.onclick=e=>{e.preventDefault();open(ticket.id);};
   const cp=button('复制',()=>copy(num(ticket.id)+' '+ticket.title+'\n'+linkFor(ticket.id),notify),'copy-number');cp.setAttribute('aria-label','复制 '+num(ticket.id));cp.title='复制单号、标题和链接';
   id.append(number,cp);
   if(ticket.briefNumber && ticket.briefNumber!==ticket.id)id.append(node('small','原编号 #'+ticket.briefNumber,'original-number'));
   const a=node('a',ticket.title,'issue-title');a.href='#'+num(ticket.id);
   a.onclick=e=>{e.preventDefault();open(ticket.id);};title.append(a);
   const edit=button('编辑',()=>inlineTitle(title,ticket),'row-edit');edit.setAttribute('aria-label','编辑标题 '+ticket.title);if(board().permissions.editTickets)title.append(edit);
   const picker=select(steps(ticket,board()),ticket.state);picker.className='state-select';picker.dataset.state=ticket.state;
   picker.setAttribute('aria-label',num(ticket.id)+' 状态');
   picker.onchange=async()=>{const next=picker.value;picker.disabled=true;tr.inert=true;
    try{await api('/api/workdesk/tickets/'+ticket.id,'PATCH',{version:ticket.version,status:next});await load();notify(num(ticket.id)+' 状态已更新');}
    catch(e){picker.value=ticket.state;notify(e.message);}finally{picker.disabled=false;tr.inert=false;}};
   if(board().permissions.review)state.append(picker);
   else{const badge=node('span',ticket.state,'state-select');badge.dataset.state=ticket.state;state.append(badge);}
   const group=node('td'),kind=node('span',ticket.category,'type-tag');kind.dataset.kind=ticket.category;group.append(kind);
   const ts=node('td',time(ticket.created),'time');const labels=node('td');
   if(ticket.tags.length)labels.append(...ticket.tags.map(t=>node('span',t,'tag')));else labels.textContent='—';
   const creator=node('td');creator.append(signedBy(ticket.created_by,ticket.creatorId));
   tr.append(id,title,state,group,node('td',ticket.assignee||'待认领'),creator,node('td',ticket.acceptanceOwner||'待指定'),ts,labels);body.append(tr);
  }
  if(!rows.length){const tr=node('tr'),td=node('td',board().tickets.length?'没有符合筛选条件的工单。':'还没有工单。用「新建工单」记录问题或建议。','empty');td.colSpan=columns.length;tr.append(td);body.append(tr);}
  byId('count').textContent=String(board().tickets.length);summary.textContent='显示 '+rows.length+' 条，共 '+board().tickets.length+' 条';
  const prev=button('上一页',()=>{page--;draw();}),next=button('下一页',()=>{page++;draw();});
  prev.disabled=page<=1;next.disabled=page>=pages;navigation.replaceChildren(prev,node('span',page+' / '+pages),next);
 }
 function inlineTitle(cell,ticket){
  const input=textField(ticket.title);input.required=true;input.setAttribute('aria-label','新标题');const actions=node('div',null,'actions');
  const save=button('保存',()=>{}),cancel=button('取消',draw);actions.append(save,cancel);cell.replaceChildren(input,actions);input.focus();input.select();
  save.onclick=async()=>{if(!input.reportValidity())return;save.disabled=true;try{await api('/api/workdesk/tickets/'+ticket.id,'PATCH',{version:ticket.version,title:input.value.trim()});await load();}
   catch(e){notify(e.message);}finally{save.disabled=false;}};
  input.onkeydown=e=>{if(e.key==='Enter')save.click();if(e.key==='Escape')draw();};
 }
 async function uploadQueue(id,picker,commentId){
  while(picker.files.length){
   const file=picker.files[0],payload=new FormData();payload.append('file',file,file.name);
   if(commentId)payload.append('commentId',String(commentId));
   await api('/api/workdesk/tickets/'+id+'/attachments','POST',payload);picker.removeFirst();
  }
 }
 function create(){byId('form-notice').textContent='';if(!newDialog.open)newDialog.showModal();form.elements.title.focus();}
 byId('cancel').onclick=()=>newDialog.close();
 newDialog.addEventListener('close',()=>{
  if(createdId){const finished=createdId;createdId=0;newFiles.clear();form.reset();load().then(()=>notify(num(finished)+' 已创建，剩余附件可在详情里继续上传。')).catch(e=>notify(e.message));}
 });
 form.onsubmit=async e=>{
  e.preventDefault();if(newSave.disabled)return;newSave.disabled=true;
  try{
   if(!createdId){
    const values=Object.fromEntries(new FormData(form));values.tags=tags(values.tags);
    if(!board().permissions.member){values.visibility='public';delete values.assignee;}
    values.type=values.category==='BUG'?'bug':'requirement';
    createdId=(await api('/api/workdesk/tickets','POST',values)).ticket.id;
   }
   await uploadQueue(createdId,newFiles);
   const id=createdId;createdId=0;form.reset();newFiles.clear();newDialog.close();await load();notify(num(id)+' 已创建');await open(id);
  }catch(err){byId('form-notice').textContent=(createdId?num(createdId)+' 已创建，附件待重试。':'')+err.message;}
  finally{newSave.disabled=false;}
 };
 async function open(id){
  if(!Number.isSafeInteger(id)||id<1)return;
  const oldUrls=detailUrls;detailUrls=[];for(const href of oldUrls)URL.revokeObjectURL(href);
  const serial=++detailSerial;currentId=id;if(!dialog.open)dialog.showModal();history.replaceState(null,'','#'+num(id));
  const head=node('div',null,'dialog-heading'),title=node('h2',num(id));head.append(title,button('关闭',()=>dialog.close()));dialog.replaceChildren(head,node('p','正在读取工单…','muted'));
  try{
   const result=await api('/api/workdesk/tickets/'+id);if(serial!==detailSerial||!dialog.open)return;
   const ticket={...result.ticket,state:result.ticket.status,created_by:result.ticket.creator};const activity=result.comments||[];
   const status=node('p','','notice');status.setAttribute('role','status');const meta=node('p',num(id)+' · '+(ticket.created_by||'—')+' · '+time(ticket.created),'muted');
   title.textContent=ticket.title;dialog.replaceChildren(head,meta);
   const responsibilities=auditView(ticket,result.audit||[]);
   if(board().permissions.editTickets && (!ticket.assigneeId || ticket.assigneeId!==board().actorId)){
    const claim=button(ticket.assignee?'接手负责':'我来负责',()=>{});
    attachAsync(claim,async()=>{await api('/api/workdesk/tickets/'+id,'PATCH',{version:ticket.version,claim:true});await load();await open(id);},status);
    responsibilities.querySelector('.audit-facts').after(claim);
   }
   dialog.append(responsibilities);
   const main=node('section');
   const brief=result.brief;
   if(brief)main.append(renderBrief(brief,blob=>{
    const href=URL.createObjectURL(blob);detailUrls.push(href);return href;
   }));
   if(!brief || (ticket.body && ticket.body!==brief.original))main.append(node('h3','问题或目标'),rich(ticket.body));
   if(ticket.checks || !brief)main.append(node('h3','验收条件'),rich(ticket.checks||'未填写'));
   const related=(ticket.relatedBriefNumbers||[]).map(n=>board().tickets.find(t=>t.briefNumber===n)).filter(Boolean);
   if(related.length){
    const links=node('ul');
    for(const t of related){
     const li=node('li'),a=node('a',num(t.id)+' '+t.title);a.href='#'+num(t.id);
     li.append(a);links.append(li);
    }
    main.append(node('h3','关联工单'),links);
   }
   const tagsLine=node('div',null,'tag-list');tagsLine.append(...tags(ticket.tags).map(s=>node('span',s,'tag')));main.append(tagsLine);
   const attrs=node('details',null,'edit-panel');attrs.append(node('summary','编辑工单'));
   const editor=node('form'),grid=node('div',null,'form-grid');
   const ti=textField(ticket.title),ki=select(board().groups,ticket.category),st=select(steps(ticket,board()),ticket.state),as=textField(ticket.assignee,35),tg=textField(tags(ticket.tags).join('，'),250),priority=select(['P0','P1','P2'],ticket.priority);
   as.setAttribute('list','team-names');const bodyField=multi(ticket.body,8000),checksField=multi(ticket.checks,2400);
   ti.required=bodyField.required=true;
   ki.onchange=()=>{const allowed=steps({category:ki.value},board());st.replaceChildren(...select(allowed,allowed[0]).options);};
   grid.append(field('类型',ki),field('状态',st),field('负责人',as),field('标签',tg),field('优先级',priority));
   const visibility=select([['team','仅团队'],['public','署名访客可见']],ticket.visibility||'team');grid.append(field('可见范围',visibility));
   const save=node('button','保存修改','primary');editor.append(field('标题',ti),grid,field('说明',bodyField),field('验收条件',checksField),save);
   editor.onsubmit=async event=>{event.preventDefault();save.disabled=true;
    try{await api('/api/workdesk/tickets/'+id,'PATCH',{version:ticket.version,visibility:visibility.value,type:ki.value===ticket.category?ticket.type:ki.value==='BUG'?'bug':'requirement',priority:priority.value,title:ti.value,category:ki.value,status:st.value,assignee:as.value,tags:tags(tg.value),body:bodyField.value,checks:checksField.value});await load();await open(id);}
    catch(e){status.textContent=e.message;}finally{save.disabled=false;}};
   attrs.append(editor);if(board().permissions.editTickets)main.append(attrs);
   const files=node('section');files.append(node('h3','附件'));
   function fileLink(item){
    const name=item.filename||item.name,get=button(name,()=>{});let media;
    attachAsync(get,async()=>{
     if(media){media.hidden=!media.hidden;return;}
     const r=await request(item.url||('/api/workdesk/attachments/'+item.id));if(!r.ok)throw Error('附件暂时无法读取');
     const blob=await r.blob();if(serial!==detailSerial)return;
     if(['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm'].includes(blob.type)){
      const href=URL.createObjectURL(blob);detailUrls.push(href);
      media=node(blob.type.startsWith('video/')?'video':'img');media.src=href;media.className='file-preview';
      if(media.tagName==='VIDEO'){media.controls=true;media.playsInline=true;}else{
       media.alt=name;const enlarge=button('查看原图',()=>{const view=byId('capture-view');view.querySelector('figure').replaceChildren(media.cloneNode(),node('figcaption',name));view.showModal();});get.after(enlarge);
      }get.after(media);
     }else download(blob,name);
    },status);return get;
   }
   for(const item of result.attachments||[])if(!item.commentId)files.append(fileLink(item));
   const picker=attachmentPicker('添加附件');const upload=button('上传附件',()=>{});attachAsync(upload,async()=>{if(!picker.files.length){status.textContent='请先选择文件。';return;}await uploadQueue(id,picker);await open(id);},status);
   files.append(picker.box,upload);
   const trail=node('section');trail.append(node('h3','跟进记录'));
   if(!activity.length)trail.append(node('p','还没有跟进记录。','muted'));
   for(const item of activity){
    const line=node('article',null,'timeline-event');line.append(node('small',(item.actor||item.author||'团队')+' · '+time(item.created)),rich(item.body||item.message||item.text));
    for(const attachment of result.attachments||[])if(attachment.commentId===item.id)line.append(fileLink(attachment));
    if(item.canEdit){
     const path='/api/workdesk/tickets/'+id+'/comments/'+item.id;
     line.append(button('修改',()=>{const value=multi(item.body,4000),save=button('保存',()=>{});attachAsync(save,async()=>{await api(path,'PATCH',{body:value.value});await open(id);},status);line.replaceChildren(value,save,button('取消',()=>open(id)));}),
      button('删除',()=>{if(window.confirm('删除这条跟进记录？'))api(path,'DELETE').then(()=>open(id)).catch(e=>{status.textContent=e.message;});}));
    }
    trail.append(line);
   }
   const comment=node('form');const text=multi('',4000);text.required=true;const post=node('button','追加跟进','primary');
   const commentFiles=attachmentPicker('跟进附件');let sentId=0;
   comment.addEventListener('paste',event=>{commentFiles.paste(event);if(event.defaultPrevented)event.stopPropagation();});
   comment.append(field('写下进展或验收反馈',text),commentFiles.box,post);comment.onsubmit=async e=>{e.preventDefault();post.disabled=true;
    try{if(!sentId)sentId=(await api('/api/workdesk/tickets/'+id+'/comments','POST',{body:text.value.trim()})).comment.id;await uploadQueue(id,commentFiles,sentId);await open(id);}
    catch(err){status.textContent=err.message;}finally{post.disabled=false;}};
   dialog.onpaste=picker.paste;dialog.append(main,files,trail,comment,status);
  }catch(err){if(serial===detailSerial)dialog.replaceChildren(head,node('p',err.message),button('重试',()=>open(id)));}
 }
 function clear(){
  filters={};page=1;frame=null;newFiles.clear();createdId=0;form.reset();dialog.close();dialog.onpaste=null;cleanDetail();
 }
 return {render,open,create,clear,dismiss:()=>{if(dialog.open)dialog.close();}};
}
