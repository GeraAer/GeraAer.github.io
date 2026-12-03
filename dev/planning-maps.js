import {node,button} from './controls.js';
import './game-art.js';
import {appendItemText} from './item-art.js';
import {roomRoutes} from './room-routes.js?v=20261203-hover';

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
function flowCard(table,id,title,sub,action){
 const card=button('',action,'flow-card');
 const caption=node('span',null,'flow-caption');
 caption.append(appendItemText(node('strong'),title),appendItemText(node('small'),sub));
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
  gameplay:{title:'From order to serving window',edges:['Pick up','Bake','Serve'],loop:'Choose continuous service and Lena takes the next order automatically.',steps:[
   ['Take an order','Tap the biscuit on the ticket','Open the ticket at the Starlight Counter and tap the biscuit to have Lena make one.'],
   ['Lena picks up the ingredients','2 sugar per biscuit','Lena gets the ingredients. If you have less than 2 sugar, collect a batch from the furnace at the counter.'],
   ['Bake at the counter','5 seconds','Lena bakes the biscuit at the Starlight Counter for 5 seconds, then takes it to the serving window.'],
   ['Serve the guest','5 sugar at the base price','The guest pays when the biscuit arrives. The receipt shows the ingredients used and the payment.']
  ]},
  economy:{title:'What you earn on one biscuit',edges:['Bake','Deduct cost','Reinvest'],loop:'Harvest beans in the garden to serve bean cakes on later orders.',steps:[
   ['Spend 2 sugar','One batch, one biscuit','The ingredients cost 2 sugar from the same stock you use to buy rooms.'],
   ['Sell the biscuit','Collect 5 sugar','At the base price, the guest pays 5 sugar for one biscuit.'],
   ['Keep 3 sugar','5 − 2 = 3','After paying for the ingredients, you have 3 sugar more than you started with.'],
   ['Add a garden','6 sugar for the first room card','Buy the Moonbud Garden card for 6 sugar and fit it to an open door. The garden grows beans.']
  ]}
 },
 zh:{
  title:'游戏总览',language:'总览语言',
  gameplay:{title:'一份脆饼怎么上桌',edges:['取料','开工','出餐'],loop:'选「连续营业」，Lena 会自动接下一位客人的单。',steps:[
   ['点小票接单','客人点了脆饼','打开星灯吧台的小票，点一下脆饼，Lena 就接下这一单。'],
   ['Lena 取料','每份用 2 颗星糖','Lena 会自己取料。库存不够时，先到吧台的炉子收一批星糖。'],
   ['吧台烤饼','烤 5 秒','Lena 在星灯吧台烤 5 秒，把脆饼端到窗口。'],
   ['客人取餐付款','基础售价 5 颗星糖','客人取餐后付款。打开小票，可以看到这一单用了多少原料、实收多少。']
  ]},
  economy:{title:'卖一份脆饼能赚多少',edges:['烤成','扣去原料','攒钱扩建'],loop:'花房产星豆，下单就能做豆茸团。',steps:[
   ['花 2 颗星糖','做一份脆饼','做脆饼的 2 颗星糖从库存里扣，买房卡也花这笔钱。'],
   ['卖出脆饼','收 5 颗星糖','按基础售价，客人为这一份脆饼付 5 颗星糖。'],
   ['净赚 3 颗星糖','5 − 2 = 3','收款减去原料钱，库存比接单前多了 3 颗星糖。'],
   ['攒钱添花房','第一张房卡 6 颗星糖','攒够 6 颗星糖，买下月芽花房，把花房接到空门上。']
  ]}
 }
};
function pathDiagram(role,copy,selection){
 const section=flowSection(copy.title);
 const stage=node('div',null,'flow-track'),readout=node('p',null,'flow-readout');readout.setAttribute('role','status');
 section.dataset.flow=role;
 const cards=[];
 function select(i){
  selection[role]=i;
  cards.forEach((card,n)=>card.setAttribute('aria-pressed',String(n===i)));
  readout.replaceChildren();appendItemText(readout,copy.steps[i][2]);
 }
 copy.steps.forEach(([title,sub],i)=>{
  const [table,id]=flowArt[role][i];
  if(i)stage.append(connector(copy.edges[i-1]));
  const card=flowCard(table,id,title,sub,()=>select(i));cards.push(card);stage.append(card);
 });
 section.append(stage,appendItemText(node('div',null,'flow-return'),copy.loop),readout);select(selection[role]);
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
 const selection={gameplay:0,economy:0};
 switcher.setAttribute('role','group');
 function render(lang){
  const copy=overviewText[lang];
  content.lang=lang==='zh'?'zh-CN':'en';
  title.textContent=copy.title;switcher.setAttribute('aria-label',copy.language);
  for(const control of switcher.children)control.setAttribute('aria-pressed',String(control.dataset.overviewLang===lang));
  diagrams.replaceChildren(roomRoutes(lang),pathDiagram('gameplay',copy.gameplay,selection),pathDiagram('economy',copy.economy,selection));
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
 const descriptions={rooms:'星灯吧台能做哪些菜',materials:'哪些菜要用星糖',recipes:'做一份菜要用什么'};
 const track=node('div',null,'flow-track schema-track');
 for(const id of ['rooms','materials','recipes']){
  const t=tables.find(table=>table.id===id);if(!t)continue;
  if(track.childElementCount)track.append(connector(id==='materials'?'产出':'用来做菜'));
  const card=flowCard(id,examples[id],t.title+' · '+t.count,descriptions[id],()=>onTable(id));
  card.dataset.table=id;track.append(card);
 }
 section.append(track);
 return section;
}
