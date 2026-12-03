import {node,button} from './controls.js';
import {icon,mark,tableIcon} from './icons.js';

function connector(label){
 const link=node('div',null,'flow-connector');
 link.append(node('span',label),icon('arrow'));return link;
}
function flowCard(kind,title,sub,action){
 const card=button('',action,'flow-card');card.dataset.kind=kind;
 const text=node('span',null,'flow-caption');text.append(node('strong',title),node('small',sub));
 card.append(icon(kind),text);return card;
}
function flowSection(title,kind){const s=node('section',null,'flow-section');s.append(mark(node('h3',title),kind));return s;}

const gameplay=[
 ['counter','开店','星灯吧台','星灯吧台是起始工位。查看餐签，选择本次要交付的菜品。'],
 ['room','备料','房间生产','按餐签需要准备材料。花房产豆，部分工房还要先消耗原料才能加工。'],
 ['recipe','烹调','按方制作','配方指定工房、投入数量和烹调时长。不同菜品占用的工位与时间不同。'],
 ['serve','交付','客人收餐','把成品送到客人手上，结算这笔营业收入，接下一张餐签。']
];
const economy=[
 ['material','库存','星糖、豆与成品','材料有来源也有去向。星糖既能支付建设，也能作为部分菜品的原料。'],
 ['recipe','配方投入','星糖脆饼 ×1','基础配方消耗 2 星糖，在星灯吧台烹调 5 秒。'],
 ['coin','营业收入','基础售价 5 星糖','这份脆饼按基础价结算 5 星糖。只计算直接投入时，这一单的星糖净增加 3。'],
 ['build','再投入','扩建或升级','把收入用于购买房卡或升级已有房间。把新工房接到门边，就能继续备料或加工。']
];
function pathDiagram(section,role,items,edges,back){
 const stage=node('div',null,'flow-track'),readout=node('p',null,'flow-readout');readout.setAttribute('role','status');
 section.dataset.flow=role;
 const cards=[];
 function select(i){cards.forEach((card,n)=>card.setAttribute('aria-pressed',String(n===i)));readout.replaceChildren(icon(items[i][0]),node('strong',items[i][1]),document.createTextNode(items[i][3]));}
 items.forEach(([kind,title,sub],i)=>{
  if(i)stage.append(connector(edges[i-1]));
  const card=flowCard(kind,title,sub,()=>select(i));cards.push(card);stage.append(card);
 });
 section.append(stage);
 if(back){const line=node('div',null,'flow-return');line.append(icon('repeat'),node('span',back));section.append(line);}
 section.append(readout);select(0);
}
export function gameOverview(){
 const content=node('div',null,'game-overview'),head=node('header',null,'map-heading');
 head.append(mark(node('h2','游戏总览'),'map'));
 const play=flowSection('一轮营业怎么走','counter'),balance=flowSection('星糖怎样回到生产','repeat');
 pathDiagram(play,'gameplay',gameplay,['接单','投料','出餐'],'交付后接下一单，回到吧台');
 pathDiagram(balance,'economy',economy,['消耗 2 糖','烹调 5 秒','结算后支出'],'扩建或升级工房，回到备料与生产');
 const growth=flowSection('从扩建到升阶','build');
 pathDiagram(growth,'growth',[
  ['map','探索封门','选择一扇未开过的门','把密封盲盒对准可探索的门，确认开启后揭示房间。'],
  ['room','发现新房','记录房号与图纸','在房间商店选中一种房间，可以查看已有数量、房号和沙盘位置。'],
  ['build','复建同类','支付房卡报价','获得可复建图纸后可用星糖购买同类房间。摆到合适的相邻门位，再确认建设。'],
  ['flow','三间合成','相邻、同阶、可用','三间符合规则的同类型单格房沿边连通后能开工。普通一阶合二阶的基础用时为 12 秒，走廊不能合成。']
 ],['开门','取得图纸','连通三间']);
 content.append(head,play,balance,growth);return content;
}

export function schemaMap(tables,onTable){
 const section=flowSection('策划数据表关系','flow');section.classList.add('schema-map');
 const descriptions={rooms:'工位与合成上限',materials:'来源、投入与数量',recipes:'耗时与基础售价'};
 const data=new Map(tables.map(t=>[t.id,t])),track=node('div',null,'flow-track schema-track');
 ['rooms','materials','recipes'].forEach((id,i)=>{
  const t=data.get(id);if(!t)return;
  if(track.childElementCount)track.append(connector(i===1?'提供产出工位':'作为配方投入'));
  const card=flowCard(tableIcon(id),t.title,t.count+' 行 · '+descriptions[id],()=>onTable(id));
  card.dataset.table=id;track.append(card);
 });
 section.append(track);
 if(data.has('rooms')&&data.has('recipes')){
  const line=node('div',null,'flow-return');line.append(icon('flow'),node('span','房间也直接指定菜谱的烹调工位'));section.append(line);
 }
 return section;
}
