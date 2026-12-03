import {node,button,select,field,time,copy,download} from './controls.js';
import {schemaMap,withGameImage,gameImage} from './planning-maps.js?v=20261203-routes';
import {appendItemText,itemAmount} from './item-art.js';
import {roomRouteSummary} from './room-routes.js';

const root=()=>document.getElementById('plans');
const dialog=()=>document.getElementById('plan-edit');
const path='/api/workdesk/plans';
const slug=encodeURIComponent;
const labelOf=row=>row.values?.name||row.values?.title||row.id;
const isCurrency=(t,id)=>t==='materials' && id==='sugar';
const fieldName=c=>c.key==='price'?c.label.replace(/\s*[（(](?:星糖|糖|sugar)[）)]/ig,''):c.label;
function recordCaption(element,t,row){
 const name=labelOf(row);
 if(isCurrency(t,row.id)){
  element.append(itemAmount('sugar',null,{label:name}));
  return element;
 }
 withGameImage(element,t,row);
 if(t==='recipes' && row.id==='dish-1' && name==='星糖脆饼'){
  element.setAttribute('aria-label',name);element.append('脆饼');
 }else appendItemText(element,name);
 return element;
}
function planValue(el,key,value){
 if(key==='price' && value!=null && value!==''){
  el.append(itemAmount('sugar',value,{label:'星糖'}));return el;
 }
 if(key==='inputs' && Array.isArray(value) && value.length){
  value.forEach((item,i)=>{
   if(i)el.append(' + ');
   if(!item || typeof item!=='object'){appendItemText(el,item);return;}
   const picture=gameImage(item.table,item.id);
   if(picture){
    const name=item.name||item.id,chip=node('span',null,'item-amount');
    const description=name+' × '+(item.quantity??1);
    chip.setAttribute('role','img');chip.setAttribute('aria-label',description);
    if(!isCurrency(item.table,item.id))chip.title=description;
    chip.append(String(item.quantity??1),picture);el.append(chip);
   }else appendItemText(el,textOf([item]));
  });return el;
 }
 return appendItemText(el,textOf(value)||'—');
}
function textOf(value){
 if(value==null)return '';
 if(Array.isArray(value))return value.map(v=>typeof v==='object'?(v.name||v.id||'')+(v.quantity!=null?' × '+v.quantity:''):String(v)).join('、');
 return typeof value==='object'?JSON.stringify(value):String(value);
}
export function planningWorkspace({api,request,notify}){
 let tables=[],permissions={},active='',search='',filterKey='',review='',station='',view='table',dirty=false;
 let epoch=0,loadToken=0,versionToken=0,activeRow='',opening=false;
 const datasets=new Map();
 const keyFor=(table,id)=>table+'#'+id;
 const rowByKey=key=>{const [t,id]=key.split('#');return datasets.get(t)?.rows.find(r=>String(r.id)===id);};
 const titleOf=t=>tables.find(item=>item.id===t)?.title??t;
 const tableData=()=>datasets.get(active);
 const status=node('p','','notice');status.setAttribute('role','status');
 const work=node('div');const shelf=node('div',null,'plan-shelf');const results=node('div'),mapHost=node('div');
 const detail=node('div');const controls=node('div',null,'plan-tools');
 const panel=dialog();panel.oncancel=e=>{if(dirty&&!window.confirm('放弃未保存的草稿？'))e.preventDefault();else dirty=false;};
 const onExit=e=>{if(dirty){e.preventDefault();e.returnValue='';}};
 window.addEventListener('beforeunload',onExit);

 async function fetchTable(id){
  const current=epoch;
  if(datasets.has(id))return datasets.get(id);
  const result=await api(path+'/'+slug(id));
  if(current!==epoch)return null;
  datasets.set(id,result);return result;
 }
 function mount(){root().replaceChildren(node('h2','AI 数值策划'),mapHost,shelf,status,work);work.replaceChildren(controls,results,detail);}
 async function showSchema(){
  const identity=epoch,map=schemaMap(tables,id=>{view='table';history.replaceState(null,'','#plans');choose(id);});
  mapHost.replaceChildren(map);
  if(!tables.some(t=>t.id==='recipes'))return;
  let recipes;try{recipes=await fetchTable('recipes');}catch{return;}
  if(!recipes || identity!==epoch)return;
  const row=recipes.rows.find(r=>r.id==='dish-1')||recipes.rows[0];
  if(!row)return;
  const inputs=(row.values.inputs||[]).filter(input=>input.table&&input.id);
  const usedTables=new Set(inputs.map(input=>input.table));
  if(row.values.stationId)usedTables.add('rooms');
  try{await Promise.all([...usedTables].map(fetchTable));}catch{return;}
  if(identity!==epoch)return;
  const b=button('',async()=>{
   await choose('recipes');if(active!=='recipes'||!tableData())return;
   view='graph';activeRow=keyFor(active,row.id);toolbar();showRows();await graphFor('recipes',row.id);
   detail.scrollIntoView({block:'nearest'});
  },'schema-example');
  const station=rowByKey(keyFor('rooms',row.values.stationId));
  if(station)b.append(recordCaption(node('span'),'rooms',station));
  for(const input of inputs){
   const entry=rowByKey(keyFor(input.table,input.id));
   if(!entry)continue;
   if(b.childElementCount)b.append(node('span','+','schema-sign'));
   b.append(planValue(node('span'),'inputs',[{...input,name:labelOf(entry)}]));
  }
  if(b.childElementCount)b.append(node('span','→','schema-sign'));
  b.append(recordCaption(node('strong'),'recipes',row));
  b.dataset.table='recipes';b.dataset.record=row.id;map.append(b);
 }
 async function open(){
  if(!root().isConnected)return;
  if(tables.length){if(!work.isConnected)mount();return;}
  if(opening)return;opening=true;
  const current=epoch;mount();status.textContent='正在读取策划目录…';
  try{
   const r=await api(path);if(current!==epoch)return;
   tables=r.tables;permissions=r.permissions||{};status.textContent='';
   if(tables.length){
    await showSchema();if(current!==epoch)return;
    const linked=decodeGraph();
    await choose(linked?.t||tables[0].id);
    if(linked){view='graph';activeRow=keyFor(linked.t,linked.id);toolbar();showRows();await graphFor(linked.t,linked.id);}
   }
   else status.textContent='还没有策划表。';
  }catch(e){if(current===epoch){status.textContent=e.message;shelf.replaceChildren(button('重试',open));}}
  finally{if(current===epoch)opening=false;}
 }
 async function choose(id){
  const turn=++loadToken;versionToken++;active=id;activeRow='';search='';filterKey='';review=station='';detail.replaceChildren();results.replaceChildren();controls.replaceChildren();
  shelf.replaceChildren(...tables.map(t=>{const b=withGameImage(button(t.title+' · '+t.count,()=>choose(t.id)),t.id);b.setAttribute('aria-pressed',String(t.id===id));return b;}));
  status.textContent='正在读取'+titleOf(id)+'…';
  try{
   const data=await fetchTable(id);if(!data||turn!==loadToken)return;
   status.textContent='';toolbar();showRows();
  }catch(e){if(turn===loadToken){status.textContent=e.message;controls.append(button('重试',()=>choose(id)));}}
 }
 function toolbar(){
  const {table}=tableData();controls.replaceChildren();
  const query=node('input');query.type='search';query.placeholder='搜索名称、编号或内容';query.value=search;query.setAttribute('aria-label','筛选策划数据');
  if(filterKey==='exactId' && isCurrency(active,search)){
   const clear=button('清除',()=>{filterKey='';search='';toolbar();showRows();});
   clear.prepend(itemAmount('sugar',null,{label:'星糖'}));
   query.value='';controls.append(clear);
  }
  const filters=select([['','所有字段'],['id','编号包含'],['exactId','编号完全相同'],...table.columns.map(c=>[c.key,fieldName(c)])],filterKey);
  filters.setAttribute('aria-label','检索字段');
  query.oninput=()=>{search=query.value;showRows();};filters.onchange=()=>{filterKey=filters.value;showRows();};
  const graph=button(view==='graph'?'返回数据表':'数据关系图',()=>{view=view==='graph'?'table':'graph';activeRow='';detail.replaceChildren();toolbar();showRows();});graph.setAttribute('aria-pressed',String(view==='graph'));
  const exp=button('导出 CSV',async()=>{exp.disabled=true;
   try{const r=await request(path+'/'+slug(active)+'/export');if(!r.ok)throw Error('导出失败，请重试。');download(await r.blob(),titleOf(active)+'.csv');}catch(e){status.textContent=e.message;}finally{exp.disabled=false;}});
  const all=button('导出全部 JSON',async()=>{
   all.disabled=true;try{
    const snapshot=await Promise.all(tables.map(t=>api(path+'/'+slug(t.id))));
    download(new Blob([JSON.stringify({tables:snapshot},null,2)],{type:'application/json'}),'Lena-策划数据.json');
   }catch(e){status.textContent=e.message;}finally{all.disabled=false;}
  });
  controls.append(query,filters);
  const reviews=table.columns.find(c=>c.key==='reviewState')?.options;
  if(reviews?.length){const s=select([['','全部填写状态'],...reviews],review);s.setAttribute('aria-label','填写状态筛选');s.onchange=()=>{review=s.value;showRows();};controls.append(s);}
  if(table.columns.some(c=>c.key==='station')){
   const names=[...new Set(tableData().rows.map(r=>r.values.station).filter(Boolean))];
   const s=select([['','全部工房'],...names],station);s.setAttribute('aria-label','按工房筛选');s.onchange=()=>{station=s.value;showRows();};controls.append(s);
  }
  controls.append(graph,exp,all);
  if(permissions.editPlans!==false)controls.append(button('＋ 新建条目',()=>edit().catch(e=>status.textContent=e.message), 'primary'));
 }
 function matching(row){
  if(review&&(row.values.reviewState||'待填写')!==review||station&&row.values.station!==station)return false;
  const q=search.trim().toLocaleLowerCase();if(!q)return true;
  if(filterKey==='exactId')return String(row.id).toLocaleLowerCase()===q;
  const values=filterKey?(filterKey==='id'?[row.id]:[row.values[filterKey]]):[row.id,...Object.values(row.values)];
  return values.some(val=>textOf(val).toLocaleLowerCase().includes(q));
 }
 function showRows(){
  const {table,rows}=tableData();const chosen=rows.filter(matching);results.replaceChildren();
  const message=node('p','显示 '+chosen.length+' / '+rows.length+' 行','muted');results.append(message);
  if(!chosen.length){detail.replaceChildren();results.append(node('p','没有符合筛选条件的条目。','empty'));return;}
  if(view==='graph'){
   const rail=node('div',null,'graph-list');
   for(const row of chosen){
    const link=recordCaption(button('',()=>graphFor(active,row.id)),active,row);
    link.dataset.recordKey=keyFor(active,row.id);
    link.setAttribute('aria-pressed',String(activeRow===link.dataset.recordKey));rail.append(link);
   }
   results.append(rail);if(!activeRow)graphFor(active,chosen[0].id);return;
  }
  const wrap=node('div',null,'table-scroll'),tbl=node('table',null,'plan-table'),head=node('thead'),titles=node('tr'),body=node('tbody');
  titles.append(node('th','编号'),...table.columns.map(c=>node('th',fieldName(c))));
  if(active==='rooms')titles.append(node('th','游戏内建造条件'));
  titles.append(node('th','操作'));head.append(titles);tbl.append(head,body);
  for(const row of chosen){
   const r=node('tr'),code=node('td',null,'mono');r.dataset.record=row.id;
   if(isCurrency(active,row.id))code.append(itemAmount('sugar',null));else code.textContent=row.id;
   r.append(code);
   for(const c of table.columns){
    const cell=node('td');
    if(c.key==='name')recordCaption(cell,active,row);
    else planValue(cell,c.key,row.values[c.key]);
    r.append(cell);
   }
   if(active==='rooms'){
    const route=node('td',null,'plan-room-route');route.lang='en';
    r.append(appendItemText(route,roomRouteSummary(row.id)||'—'));
   }
   const actions=node('td',null,'row-tools');
   if(permissions.editPlans!==false)actions.append(button('编辑',()=>edit(row).catch(e=>status.textContent=e.message)));
   actions.append(button('修订记录',()=>historyFor(row)),button('查看关系',()=>{view='graph';toolbar();activeRow=keyFor(active,row.id);showRows();graphFor(active,row.id);}));
   r.append(actions);body.append(r);
  }
  wrap.append(tbl);results.append(wrap);
 }
 async function graphFor(t,id){
  const serial=++versionToken;activeRow=keyFor(t,id);detail.replaceChildren(node('p','正在读取配方关系…','muted'));
  try{
   await Promise.all(tables.map(tab=>fetchTable(tab.id)));
   if(serial!==versionToken||view!=='graph')return;
   const key=keyFor(t,id),selected=rowByKey(key);
   if(!selected){detail.replaceChildren(node('p','找不到所选条目。'));return;}
   history.replaceState(null,'','#plan/'+slug(t)+'/'+slug(id));
   const links=row=>{
    const source=Array.isArray(row.values.inputs)?row.values.inputs:[];
    const out=source.filter(i=>i&&i.table&&i.id).map(i=>({key:keyFor(i.table,i.id),amount:i.quantity}));
    if(row.values.stationId)out.push({key:keyFor('rooms',row.values.stationId),amount:'工位'});
    return out;
   };
   const downstream=[];for(const [tableId,dataset] of datasets){
    for(const row of dataset.rows){const input=links(row).find(x=>x.key===key);if(input)downstream.push({key:keyFor(tableId,row.id),amount:input.amount});}
   }
   const group=(title,targets,usesSelected=false)=>{
    const div=node('section',null,'graph-group');div.append(node('h4',title));
    for(const target of targets){const [tab,targetId]=target.key.split('#'),entry=rowByKey(target.key);
     const role=target.amount==='工位'?(usesSelected?'在此制作':'工房'):
      target.amount!=null?(usesSelected?'每份用 '+target.amount:'× '+target.amount):'';
     const link=recordCaption(button('',()=>graphFor(tab,targetId)),tab,entry||{id:targetId});
     if(role)link.append(node('small',role));
     link.dataset.table=tab;link.dataset.record=targetId;div.append(link);
    }
    if(!targets.length)div.append(node('p','没有关联条目','muted'));return div;
   };
   const diagram=node('div',null,'relation-graph'),center=node('section',null,'graph-center');
   center.dataset.table=t;center.dataset.record=id;
   center.append(node('small',titleOf(t)),recordCaption(node('h3'),t,selected));
   if(!isCurrency(t,id))center.append(node('code',id));
   if(t==='rooms'){
    const summary=roomRouteSummary(id);
    if(summary){const route=node('p');route.lang='en';center.append(appendItemText(route,summary));}
   }
   if(selected.values.price!=null)center.append(planValue(node('p','售价 '),'price',selected.values.price));
   if(selected.values.seconds!=null)center.append(node('p','制作 '+selected.values.seconds+' 秒'));
   center.append(button('查看完整条目',async()=>{
    view='table';await choose(t);if(active!==t||!tableData())return;
    search=String(id);filterKey='exactId';toolbar();showRows();history.replaceState(null,'','#plans');
    const matched=Array.from(results.querySelectorAll('tbody tr')).find(tr=>tr.dataset.record===String(id));
    matched?.scrollIntoView({block:'nearest'});
   }));
   const edge=()=>{const arrow=node('div',null,'record-edge');arrow.setAttribute('aria-hidden','true');return arrow;};
   diagram.append(group('要用什么',links(selected)),edge(),center,edge(),group('用来做什么',downstream,true));detail.replaceChildren(diagram);
   for(const link of results.querySelectorAll('.graph-list [data-record-key]'))link.setAttribute('aria-pressed',String(link.dataset.recordKey===key));
  }catch(e){if(serial===versionToken)detail.replaceChildren(node('p',e.message),button('重试',()=>graphFor(t,id)));}
 }
 async function historyFor(row){
  const serial=++versionToken;const t=active;detail.replaceChildren(node('p','正在读取修订历史…','muted'));
  try{
   const r=await api(path+'/'+slug(t)+'/'+slug(row.id)+'/history');if(serial!==versionToken||active!==t)return;
   const title=recordCaption(node('h3'),t,row);title.append(' · 修订记录');detail.replaceChildren(title);
   for(const [index,v] of r.items.entries()){
    const block=node('details',null,'version'),summary=node('summary','v'+v.version+' · '+(v.actor||'团队')+' · '+time(v.created));block.append(summary);
    if(v.reason)block.append(node('p',v.reason));const dl=node('dl');
    const previous=r.items[index+1];
    for(const c of tableData().table.columns){
     const before=previous?.values[c.key],after=v.values[c.key];
     if(previous&&JSON.stringify(before)===JSON.stringify(after))continue;
     dl.append(node('dt',fieldName(c)));
     const diff=node('dd');if(previous)diff.append(planValue(node('del'),c.key,before),' → ');
     diff.append(planValue(node('span'),c.key,after));dl.append(diff);
    }
    if(previous&&!dl.childElementCount)block.append(node('p','字段未变。','muted'));
    block.append(dl);detail.append(block);
   }
   if(!r.items.length)detail.append(node('p','尚无修订。','muted'));detail.scrollIntoView({block:'nearest'});
  }catch(e){if(serial===versionToken)detail.replaceChildren(node('p',e.message),button('重试',()=>historyFor(row)));}
 }
 function decodeGraph(){
  const match=/^#plan\/([^/]+)\/([^/]+)$/.exec(location.hash);
  if(!match)return null;try{const t=decodeURIComponent(match[1]);return tables.some(p=>p.id===t)?{t,id:decodeURIComponent(match[2])}:null;}catch{return null;}
 }
 async function follow(){
  if(!tables.length){await open();return;}const linked=decodeGraph();if(!linked)return;
  await choose(linked.t);view='graph';activeRow=keyFor(linked.t,linked.id);toolbar();showRows();await graphFor(linked.t,linked.id);
 }
 async function edit(row){
  const t=active,table=tableData().table;const form=node('form'),head=node('div',null,'dialog-heading');
  const epochAtStart=epoch;
  if(table.columns.some(c=>c.key==='inputs'||c.key==='stationId'))await Promise.all(tables.map(t=>fetchTable(t.id)));
  if(active!==t||epoch!==epochAtStart)return;
  dirty=false;const dismiss=()=>{if(!dirty||window.confirm('放弃未保存的草稿？')){dirty=false;panel.close();}};
  const heading=node('h2',row?'编辑':'新建'+table.title+'条目');
  if(row)heading.append(recordCaption(node('span'),t,row));
  head.append(heading,button('关闭',dismiss));form.append(head);
  const id=node('input');id.value=row?.id||'';id.required=true;id.readOnly=!!row;id.maxLength=100;
  const idField=field('条目编号',id);
  if(isCurrency(t,row?.id)){id.hidden=true;idField.append(itemAmount('sugar',null));}
  form.append(idField);
  const fields=new Map();
  for(const c of table.columns){
   const value=row?.values[c.key];let control;
   const isList=c.key==='inputs'||Array.isArray(value)||['json','array','list'].includes(c.type);
   if(c.key==='inputs'){
    const editor=ingredientEditor(value||[]);fields.set(c.key,editor);form.append(editor.control);continue;
   }
   if(c.key==='stationId'&&datasets.has('rooms')){control=select([['','未指定'],...datasets.get('rooms').rows.map(r=>[r.id,labelOf(r)])],value??'');}
   else if(c.options?.length){control=select(c.options,value??c.options[0]);}
   else if(isList){control=node('textarea');control.value=JSON.stringify(value??[],null,2);control.spellcheck=false;control.className='code-area';}
   else if(c.type==='number'||typeof value==='number'){control=node('input');control.type='number';control.step='any';control.value=value??'';}
   else if(c.type==='boolean'||typeof value==='boolean'){control=node('input');control.type='checkbox';control.checked=!!value;}
   else {control=node('textarea');control.rows=c.key==='name'?1:2;control.value=value??'';}
   control.required=!!c.required;fields.set(c.key,{control,isList});const lbl=field(fieldName(c),control);
   if(c.key==='price')lbl.prepend(itemAmount('sugar',null,{label:'星糖'}));
   form.append(lbl);
  }
  if(fields.has('stationId')&&fields.has('station')){
   const pick=fields.get('stationId').control;pick.onchange=()=>{const room=rowByKey(keyFor('rooms',pick.value));if(room)fields.get('station').control.value=labelOf(room);};
  }
  const reason=node('input');reason.maxLength=400;form.append(field('修订说明',reason));
  const info=node('p','','notice');info.setAttribute('role','status');form.append(info);
  const values=()=>{
   const out={...row?.values};
   for(const [k,{control,isList,read}] of fields){
    if(read)out[k]=read();
    else if(isList){try{out[k]=JSON.parse(control.value||'[]');}catch{throw Error('「'+table.columns.find(c=>c.key===k).label+'」需要有效的 JSON。');}}
    else if(control.type==='number')out[k]=control.value===''?'':Number(control.value);
    else if(control.type==='checkbox')out[k]=control.checked;
    else out[k]=control.value.trim();
   }return out;
  };
  const save=node('button','保存到策划表','primary'),tools=node('div',null,'actions');
  tools.append(save,button('复制草稿',()=>{try{copy(JSON.stringify({id:id.value,values:values(),reason:reason.value},null,2),msg=>info.textContent=msg);}catch(e){info.textContent=e.message;}}));
  form.append(tools);form.oninput=()=>{dirty=true;};form.onsubmit=async e=>{e.preventDefault();if(save.disabled)return;save.disabled=true;
   try{
    const record={values:values(),reason:reason.value};
    if(row)await api(path+'/'+slug(t)+'/'+slug(row.id),'PATCH',{...record,version:row.version});
    else await api(path+'/'+slug(t),'POST',{...record,id:id.value.trim()});
    dirty=false;panel.close();datasets.delete(t);await choose(t);notify('策划数据已保存。');
   }catch(err){info.textContent=err.status===409?'此行已被更新。请复制草稿后重新查看最新版本。':err.message;}
   finally{save.disabled=false;}};
  panel.replaceChildren(form);panel.showModal();(row?fields.values().next().value?.control:id)?.focus();
 }
 function ingredientEditor(value){
  const wrap=node('fieldset',null,'ingredients'),rows=node('div');wrap.append(node('legend','所需原料与数量'),rows);
  const choices=[];for(const [tableId,data] of datasets){
   if(tableId==='rooms')continue;
   for(const row of data.rows){
    const name=isCurrency(tableId,row.id)?'基础货币':labelOf(row).replace(/^星糖(?=脆饼$)/,'');
    choices.push([keyFor(tableId,row.id),titleOf(tableId)+' · '+name]);
   }
  }
  const records=[];
  function add(initial){
   const line=node('div',null,'ingredient-row');const key=initial?keyFor(initial.table,initial.id):'';
   const opts=choices.slice();if(key&&!opts.some(pair=>pair[0]===key))opts.push([key,initial.name||initial.id]);
   const pick=select([['','选择材料或中间产物'],...opts],key);pick.required=true;pick.setAttribute('aria-label','选择原料');
   const choice=node('span',null,'ingredient-choice'),art=node('span');
   const drawItem=()=>{
    art.replaceChildren();const [t,id]=pick.value.split('#');if(!t||!id)return;
    const pic=gameImage(t,id);if(!pic)return;
    pic.alt=labelOf(rowByKey(pick.value)||{id});art.append(pic);
   };
   choice.append(art,pick);pick.addEventListener('change',drawItem);drawItem();
   const amount=node('input');amount.type='number';amount.min='0.001';amount.step='any';amount.value=initial?.quantity??1;amount.required=true;amount.setAttribute('aria-label','原料数量');
   const record={pick,amount,initial};records.push(record);
   line.append(choice,amount,button('移除',()=>{records.splice(records.indexOf(record),1);line.remove();dirty=true;}));rows.append(line);
  }
  for(const v of value)if(v&&typeof v==='object')add(v);
  wrap.append(button('添加原料',()=>{add();dirty=true;}));
  return {control:wrap,read:()=>records.map(({pick,amount,initial})=>{
   const [table,id]=pick.value.split('#');if(!table||!id)throw Error('请选择每项原料。');
   const row=rowByKey(pick.value);return {...initial,table,id,name:row?labelOf(row):initial?.name||id,quantity:Number(amount.value)};
  })};
 }
 function clear(){
  epoch++;loadToken++;versionToken++;dirty=false;opening=false;activeRow='';tables=[];active='';datasets.clear();permissions={};panel.close();panel.replaceChildren();root().replaceChildren();mapHost.replaceChildren();detail.replaceChildren();results.replaceChildren();controls.replaceChildren();shelf.replaceChildren();
 }
 return {open,clear,follow,hasDraft:()=>dirty&&panel.open};
}
