import {node,button} from './controls.js';
import './game-art.js';
import {appendItemText} from './item-art.js';
import {roomRoutes} from './room-routes.js';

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

const gameplay=[
 ['actions','guest','Take an order','Tap the biscuit on the ticket','Open the ticket at the Starlight Counter and tap the biscuit to have Lena make one order.'],
 ['materials','sugar','Lena picks up the ingredients','2 sugar per biscuit','Lena collects the ingredients for you. If you have less than 2 sugar, collect a finished batch at the Starlight Counter.'],
 ['rooms','room-1','Bake at the counter','5 seconds','Lena bakes the biscuit at the Starlight Counter, then takes it to the serving window.'],
 ['recipes','dish-1','Serve the guest','5 sugar at the base price','The guest pays when the biscuit arrives. Open the receipt to see what you spent and what the guest paid.']
];
const economy=[
 ['materials','sugar','Spend 2 sugar','One batch, one biscuit','The 2 sugar comes out of the same stock you use to buy rooms.'],
 ['recipes','dish-1','Sell the biscuit','Collect 5 sugar','At the base price the guest pays 5 sugar for one biscuit.'],
 ['materials','sugar','Keep 3 sugar','5 − 2 = 3','After covering the ingredients, you have 3 sugar more than you started with.'],
 ['rooms','room-2','Add a garden','6 sugar for the first room card','Buy the Moonbud Garden card for 6 sugar and fit it to an open door. Harvest its beans to put bean cakes on the menu.']
];
function pathDiagram(section,role,items,edges,back){
 const stage=node('div',null,'flow-track'),readout=node('p',null,'flow-readout');readout.setAttribute('role','status');
 section.dataset.flow=role;
 const cards=[];
 function select(i){
  cards.forEach((card,n)=>card.setAttribute('aria-pressed',String(n===i)));
  readout.replaceChildren();appendItemText(readout,items[i][4]);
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
 head.append(node('h2','Game overview'));
 const rooms=roomRoutes(),play=flowSection('From the order ticket to the serving window'),balance=flowSection('What you earn on one biscuit');
 pathDiagram(play,'gameplay',gameplay,['Pick up','Bake','Serve'],'Choose continuous service and Lena takes the next order automatically.');
 pathDiagram(balance,'economy',economy,['Bake','Deduct cost','Reinvest'],'Harvest beans in the garden to serve bean cakes on later orders.');
 const jump=node('nav',null,'overview-jumps');
 jump.setAttribute('aria-label','Jump to a diagram');
 for(const [target,label,table,id] of [[rooms,'Room routes','actions','room-card'],[play,'Serve a guest','actions','guest'],[balance,'Cost and earnings','materials','sugar']]){
  target.tabIndex=-1;
  jump.append(withGameImage(button(label,()=>{target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}),table,id));
 }
 head.append(jump);content.lang='en';content.append(head,rooms,play,balance);return content;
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
