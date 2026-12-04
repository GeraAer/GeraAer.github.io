import {node,button} from './controls.js';
import './game-art.js';
import {appendItemText} from './item-art.js';

const examples={rooms:'room-1',materials:'sugar',recipes:'dish-1'};

export function gameImage(table,row=examples[table]){
 const image=window.LenaGameArt.icon(table,row);
 if(image){
  image.classList.add('planning-art');
  image.dataset.gameTable=table;
  image.dataset.gameId=typeof row==='string'?row:row?.id;
  image.alt='';
 }
 return image;
}
export function withGameImage(element,table,row){
 const art=gameImage(table,row);
 if(art)element.prepend(art);
 return element;
}

function connector(label){
 const link=node('div',null,'flow-connector');
 link.append(node('span',label));
 return link;
}
function flowCard(table,id,title,action){
 const card=action?button('',action,'flow-card'):node('div',null,'flow-card');
 const caption=node('span',null,'flow-caption');
 caption.append(appendItemText(node('strong'),title));
 card.append(caption);return withGameImage(card,table,id);
}
function flowSection(title){
 const s=node('section',null,'flow-section');s.append(node('h3',title));return s;
}

const flowArt={
 gameplay:[['actions','guest'],['materials','sugar'],['rooms','room-1'],['recipes','dish-1']],
 economy:[['materials','sugar'],['recipes','dish-1'],['materials','sugar'],['rooms','room-2']]
};
const overviewText={
 en:{
  title:'Game overview',language:'Overview language',
  hearth:'A cyber hearth for late-night coding',
  company:'While you write code, Lena keeps a little café open in the corner of your screen. Look up during a build and you might catch her pouring coffee. Take the next order together, or let her keep you company while you work.',
  gameplay:{title:'From order to serving window',edges:['Pick up','Bake','Serve'],loop:'Choose continuous service and Lena takes the next order automatically.',
   steps:['Take an order','Lena picks up the ingredients','Bake at the counter','Serve the guest']},
  economy:{title:'What you earn on one biscuit',edges:['Bake','Deduct cost','Reinvest'],loop:'Harvest beans in the garden to serve bean cakes on later orders.',
   steps:['Spend 2 sugar','Sell for 5 sugar','Keep 3 sugar','Add a garden']}
 },
 zh:{
  title:'游戏总览',language:'总览语言',
  hearth:'深夜写代码时，桌角的一盏赛博炉火',
  company:'你写代码，Lena 在屏幕一角照看小店。等编译时抬头，正好看见她给客人倒咖啡。有空就陪她接一单，忙起来她也会自己看店。',
  gameplay:{title:'一份脆饼怎么上桌',edges:['取料','开工','出餐'],loop:'选「连续营业」，Lena 会自动接下一位客人的单。',
   steps:['点小票接单','Lena 取料','吧台烤饼','客人取餐付款']},
  economy:{title:'卖一份脆饼能赚多少',edges:['烤成','扣去原料','攒钱扩建'],loop:'花房产星豆，下单就能做豆茸团。',
   steps:['花 2 颗星糖','卖出得 5 颗星糖','净赚 3 颗星糖','攒钱添花房']}
 }
};
function pathDiagram(role,copy){
 const section=flowSection(copy.title),stage=node('div',null,'flow-track');
 section.dataset.flow=role;
 copy.steps.forEach((title,i)=>{
  const [table,id]=flowArt[role][i];
  if(i)stage.append(connector(copy.edges[i-1]));
  stage.append(flowCard(table,id,title));
 });
 section.append(stage,appendItemText(node('div',null,'flow-return'),copy.loop));
 return section;
}
function hearthPanel(copy){
 const section=node('section',null,'hearth-panel'),caption=node('div');
 caption.append(node('h3',copy.hearth),node('p',copy.company));
 section.append(gameImage('actions','lena'),caption);
 return section;
}
const overviewPreference='lena.workdesk.overview-language';
function preferredLanguage(){
 try{const saved=localStorage.getItem(overviewPreference);if(saved==='zh'||saved==='en')return saved;}catch{}
 return navigator.language?.toLowerCase().startsWith('zh')?'zh':'en';
}
export function gameOverview(){
 const content=node('div',null,'game-overview'),head=node('header',null,'map-heading');
 const title=node('h2'),switcher=node('div',null,'overview-language'),diagrams=node('div',null,'overview-diagrams');
 switcher.setAttribute('role','group');
 function render(lang){
  const copy=overviewText[lang];
  content.lang=lang==='zh'?'zh-CN':'en';
  title.textContent=copy.title;switcher.setAttribute('aria-label',copy.language);
  for(const control of switcher.children)control.setAttribute('aria-pressed',String(control.dataset.overviewLang===lang));
  diagrams.replaceChildren(hearthPanel(copy),pathDiagram('gameplay',copy.gameplay),pathDiagram('economy',copy.economy));
 }
 for(const [lang,label] of [['zh','中文'],['en','English']]){
  const control=button(label,()=>{
   try{localStorage.setItem(overviewPreference,lang);}catch{}
   if(control.getAttribute('aria-pressed')!=='true')render(lang);
  });
  control.lang=lang;control.dataset.overviewLang=lang;switcher.append(control);
 }
 head.append(title,switcher);content.append(head,diagrams);render(preferredLanguage());return content;
}

export function schemaMap(tables,onTable){
 const section=flowSection('房间、材料和菜谱');section.classList.add('schema-map');
 const track=node('div',null,'flow-track schema-track');
 for(const id of ['rooms','materials','recipes']){
  const t=tables.find(table=>table.id===id);if(!t)continue;
  if(track.childElementCount)track.append(connector(id==='materials'?'产出':'用来做菜'));
  const card=flowCard(id,examples[id],t.title+' · '+t.count,()=>onTable(id));
  card.dataset.table=id;track.append(card);
 }
 section.append(track);
 return section;
}
