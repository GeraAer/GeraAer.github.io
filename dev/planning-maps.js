import {node,button} from './controls.js';
import './game-art.js';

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
 caption.append(node('strong',title),node('small',sub));
 card.append(caption);return withGameImage(card,table,id);
}
function flowSection(title){
 const s=node('section',null,'flow-section');s.append(node('h3',title));return s;
}

const gameplay=[
 ['actions','guest','点小票接单','客人点了星糖脆饼','打开星灯吧台的小票，点星糖脆饼，Lena 就接下这一单。'],
 ['materials','sugar','Lena 取 2 颗糖','一份脆饼的用料','Lena 会自己取料。库存少于 2 颗星糖时，到星灯吧台收糖。'],
 ['rooms','room-1','吧台烤 5 秒','星灯吧台','Lena 在星灯吧台烤 5 秒，然后把脆饼端到窗口。'],
 ['recipes','dish-1','客人取餐付款','基础售价 5 星糖','Lena 把脆饼送到窗口。客人付款后，打开小票就能看到实收和用料。']
];
const economy=[
 ['materials','sugar','花 2 颗星糖','做一份脆饼','先从钱袋里拿 2 颗星糖当原料。'],
 ['recipes','dish-1','卖出星糖脆饼','收 5 颗星糖','一份脆饼的基础售价是 5 颗星糖。'],
 ['materials','sugar','赚 3 颗星糖','5 − 2 = 3','按基础价卖出后，扣掉做脆饼的 2 颗原料，钱袋里多了 3 颗。'],
 ['rooms','room-2','攒钱添房','月芽花房产星豆','开局的月芽花房房卡要 6 颗星糖。把花房接到门上，收下星豆就能做豆茸团。']
];
const growth=[
 ['actions','parcel','打开一扇封门','封门盲盒','取一个封门盲盒，把它接到空门上，开门才知道里面是哪种房。'],
 ['rooms','room-10','找到自己的星砂窑','商店里看房号','如果开出星砂窑，在房间商店点星砂窑的样房。点「找已有房」，沙盘会标出它的位置和房号。'],
 ['actions','room-card','再建两间','用同一张图纸','选星砂窑房卡，看清标价，把门对齐再确认。想合成，需要三间同阶的单格星砂窑。'],
 ['actions','fusion','三间合成一间','一阶升二阶需 12 秒','把三间空闲的同阶单格窑沿边接起来，点「三间合成」。等 12 秒，三间一阶窑就合成一间二阶窑。']
];
function pathDiagram(section,role,items,edges,back){
 const stage=node('div',null,'flow-track'),readout=node('p',null,'flow-readout');readout.setAttribute('role','status');
 section.dataset.flow=role;
 const cards=[];
 function select(i){
  cards.forEach((card,n)=>card.setAttribute('aria-pressed',String(n===i)));
  readout.textContent=items[i][4];
 }
 items.forEach(([table,id,title,sub],i)=>{
  if(i)stage.append(connector(edges[i-1]));
  const card=flowCard(table,id,title,sub,()=>select(i));cards.push(card);stage.append(card);
 });
 section.append(stage);
 if(back)section.append(node('div',back,'flow-return'));
 section.append(readout);select(0);
}
export function gameOverview(){
 const content=node('div',null,'game-overview'),head=node('header',null,'map-heading');
 head.append(node('h2','游戏总览'));
 const play=flowSection('一份星糖脆饼怎么上桌'),balance=flowSection('卖一份脆饼能赚多少'),rooms=flowSection('星砂窑怎么升到二阶');
 pathDiagram(play,'gameplay',gameplay,['取料','开工','出餐'],'选「连续营业」，Lena 会自动接下一位客人的单');
 pathDiagram(balance,'economy',economy,['做成','扣去原料','用收入扩建'],'花房产星豆，下单就能做豆茸团');
 pathDiagram(rooms,'growth',growth,['发现','复建','连好三间']);
 content.append(head,play,balance,rooms);return content;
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
