import {node} from './controls.js';
import {gameIcon} from './game-art.js';
import {appendItemText} from './item-art.js';

// Order and English room names follow HomeShopGallery. Room numbers are catalogue IDs.
const rooms=[
 null,
 ['Starlight Counter','Light the furnace to collect sugar. The counter also takes orders and serves meals.'],
 ['Moonbud Garden','Grow beans for the Coffee Room and the counter.'],
 ['Coffee Room','Brew coffee from beans.'],
 ['Cloud Loft','Give Lena somewhere to rest between jobs.'],
 ['Moonbridge Dock','Trade with passing boats or connect to a friend’s island.'],
 ['Moonwheel Mill','Mill beans into sugar.'],
 ['Rain Still','Collect 4 sugar from dew in 4 seconds.'],
 ['Mycelium Vault','Grow 7 beans in 13 seconds.'],
 ['Nightwave Radio','The shop calls this room Night Radio. Tune it for 5 seconds to turn 1 bean into 5 sugar.'],
 ['Stardust Kiln','Fire 3 beans for 11 seconds to make 18 sugar.'],
 ['Night Archive','Get 6 sugar when you first discover the archive, then sort beans there.'],
 ['Midnight Tearoom','Brew 2 cups of coffee from 1 bean for dock trades.'],
 ['Sun Mirror','Focus the mirrors for 22 seconds to collect 18 sugar.'],
 ['Compost Nursery','Turn one serving of coffee grounds into 6 beans.'],
 ['Last Ferry Canteen','Sell a spare cup of coffee for 9 sugar. Keep one cup in stock.'],
 ['Siphon Bar','Brew a cup of coffee in 4 seconds and keep the grounds.'],
 ['Cold Drip Room','Brew 5 cups of coffee from 2 beans in 22 seconds.'],
 ['Drum Roaster','Roast beans with sugar to make crunchy seasoning.'],
 ['Moon Dice Parlor','Play dice with Lena or a visiting friend.'],
 ['Echo Well','Explore for ingredients. Withdraw from anywhere in the expedition to bring your haul home.'],
 ['Apple Orchard','Grow apples for the Preserve Kitchen.'],
 ['Preserve Kitchen','Turn apples into jam, chips or candied fruit for the counter.'],
 ['Neon Arcade','Connect two or more tiles with a corridor. Each one adds 2 reputation.'],
 ['Salt Pans','Harvest sea salt for house dishes.'],
 ['Berry Glasshouse','Grow strawberries for house dishes.'],
 ['Fog Mill','Mill mist wheat into flour for house dishes.'],
 ['Mushroom Beds','Grow mushrooms for house dishes.'],
 ['Cocoa Press','Press roasted cocoa for house dishes.'],
 ['Shiso Dryer','Dry shiso leaves for house dishes.']
];

function room(n,tag,gate,action,result=rooms[n][1],next){
 return {key:'room-'+n,table:'rooms',id:'room-'+n,title:rooms[n][0],tag,gate,action,result,next};
}
function step(key,id,title,tag,gate,action,result,next){
 return {key,table:'actions',id,title,tag,gate,action,result,next};
}
const gardenGate='Build Moonbud Garden and place any room card you’re holding. Leave space for another room.';
const middleCards='Card 2 costs 12 sugar and card 3 costs 18 sugar. The order of the Coffee Room and Cloud Loft depends on the save.';
const copyTiers='8 sugar, 16 sugar, 24 sugar or 36 sugar';
const counterCopy='6 sugar';
const cards=[
 room(2,'Card 1 · 6 sugar','Start at the Starlight Counter. Its first harvest gives you 6 sugar.','Buy the first expansion card for 6 sugar. Place the paid card at a lit door.','Your first garden grows beans and opens the shop’s catalogue.',['direct','room-21']),
 ...[3,4].map(n=>room(n,'Card 2 or 3','Build the garden for card 2. Place card 2 to get card 3.',middleCards)),
 room(5,'Card 4 · 26 sugar','Build the first three expansion cards. You can also buy a dock directly once the garden is built.','Pay 26 sugar for the dock, line up its doors and leave the berth clear.',rooms[5][1],['direct','room-5']),
 room(6,'Card 5 · 34 sugar','Place the fourth expansion card to reach the last card in the deck.','Buy the mill for 34 sugar and attach it at a lit door.')
];
const direct=[
 [21,12],[22,18],[20,16],[19,18],[5,26],[23,10]
].map(([n,price])=>{
 const alternate=[19,20].includes(n), action=n===23?
  'Choose one of five corridor shapes, rotate it to fit and pay 10 sugar at a lit door.':
  'Select '+rooms[n][0]+' in the shop. Line up its doors and pay '+price+' sugar to build it.';
 return room(n,price+' sugar',gardenGate,action,rooms[n][1]+(alternate?' You can also find one behind a sealed door.':''),alternate?['explore','room-'+n]:n===5?['cards','room-5']:null);
});
// Gates and costs are ordered as HouseStations, houseGate and HouseRoomPrices in HomeHouseKitchen.
const workshops=[[0,26],[4,43],[9,65],[15,96],[22,145],[31,205]].map(([rep,price],i)=>
 room(24+i,rep+' reputation · '+price+' sugar',
  rep?'Build Moonbud Garden and reach '+rep+' reputation by serving guests.':'Build Moonbud Garden. Salt Pans are available at 0 reputation.',
  'Choose '+rooms[24+i][0]+' in the room shop and pay '+price+' sugar at a lit door.'));
const revealCost='Your first box is free. Doors 2–5 cost 8 sugar each, 6–15 cost 16 sugar, 16–32 cost 24 sugar, and each door after that costs 36 sugar.';
const revealAction='Take a Mystery Box to a lit door facing open ground. Listen to the clue. Confirm to open it, or cancel to keep your balance and layout unchanged.';
const foundRoom=n=>room(n,[19,20].includes(n)?'Discover or buy':'Discover, then rebuild',
 [19,20].includes(n)?'This is one of 14 possible box reveals. You can also buy its plan after building Moonbud Garden.':
 'Find this room behind a sealed door. Returning to the same door gives the same reveal. Other doors can repeat a room, and no number of boxes guarantees a particular one.',
 'Open the door to build the original. Once the garden is built, select '+(n===9?'Night Radio':rooms[n][0])+' in the shop. '+
 ([19,20].includes(n)?'Another copy costs '+direct.find(r=>r.id==='room-'+n).tag+'.':'The copy price stays at the original discovery tier ('+copyTiers+'). A copy of an ordinary room from the free first door costs 8 sugar.'),
 rooms[n][1],n===10?['fusion','group']:[19,20].includes(n)?['direct','room-'+n]:null);

const routes=[
 {id:'start',heading:'Two ways to start',summary:'Every new home starts with a Starlight Counter. Take the first expansion card or try a sealed door right away.',items:[
  room(1,'Already built','Start a fresh save. Your counter is already on the map.','Light its furnace and collect 6 sugar. Open the counter’s order slip to take a meal order.','Spend the first harvest on the garden, or keep it and open your free Mystery Box. After the garden is built, another counter costs '+counterCopy+'.'),
  {...cards[0],next:['cards','room-2']},
  step('box','parcel','Mystery Box','First door free','Available on a fresh save, before the garden. Place any card you already hold and finish or cancel any active build order.',revealAction,'One surprise room joins your home. The first expansion card is still Moonbud Garden.',['explore','box'])
 ]},
 {id:'cards',heading:'Follow the expansion cards',summary:'Five cards add five rooms in order. After you place a card, the shop can sell you another copy of that room.',items:cards},
 {id:'direct',heading:'Buy a room plan',summary:'Once the garden is built, pick the room you want and pay the listed price. These plans are ready without a discovery.',items:direct},
 {id:'reputation',heading:'Unlock ingredient workshops',summary:'Guest orders raise reputation. Reach a threshold to unlock a workshop, then buy its plan.',items:workshops},
 {id:'explore',heading:'Open a sealed door',summary:'A Mystery Box can reveal 14 room types. Each door has a fixed result. Rooms can repeat, and no number of boxes guarantees a particular room.',items:[
  step('box','parcel','Mystery Box','Door prices','Use an outward-facing door with room beyond it. Finish any active build order and place any paid card first.',revealAction,revealCost),
  ...[10,9,7,8,11,12,13,14,15,16,17,18,19,20].map(foundRoom)
 ]},
 {id:'transfer',heading:'Bring a room from a friend’s island',summary:'A linked dock can move an existing room between homes.',items:[
  room(5,'Dock transfer','Connect to a friend through Moonbridge Dock. Their home needs a room that can be removed without cutting off its neighbours.',
   'Select the room on their island, rotate it to fit a free door on yours and confirm the transfer.',
   'The room leaves their home and arrives at yours with its fusion rank. Receiving it does not add a permanent plan to your shop.')
 ]},
 {id:'fusion',heading:'Fuse rooms you own',summary:'Three matching rooms become one higher-rank room of the same type. The other two tiles are freed.',items:[
  step('group','fusion-1','Find three matching rooms','Same type and rank','Own three available single-tile rooms of the same type and fusion rank. Neon Arcade corridors cannot fuse.',
   'Select the room type in the shop. Use Find room to locate a numbered room and Find next to check the others.',
   'If you have fewer than three, build the missing copies. The three rooms must touch along shared edges.',['explore','room-10']),
  step('move','fusion-1','Line up the rooms','Shared edges','Have three eligible rooms of the same type and fusion rank, with room to rearrange them.',
   'Use Preview move, check the new positions and confirm. Arrange the three rooms in a straight line or an L so they share edges.',
   'When the three form a connected group, Fuse three becomes available.'),
  step('fuse','fusion','Fuse three','Rank 1 → 2','Three matching single-tile rooms share edges. Free any that are tied up in an order, and finish any build in progress.',
   'Choose Fuse three. For three rank-1 Stardust Kilns, the base build time is 12 seconds. A running batch can extend the wait.',
   'One rank-2 Stardust Kiln remains and two tiles open up. Repeat with three matching rooms at each rank, up to rank 10.')
 ]},
 {id:'delegate',heading:'Let Lena do the building',summary:'Use an available plan yourself or give Lena the job. Delegation changes who builds the room.',items:[
  step('order','lena','Assign one build','Pay on completion','Choose an available plan and a doorway where it fits. Lena handles one build order at a time.',
   'Choose Pay on completion and confirm the build order. Lena goes on shift and saves up if the price is still out of reach.',
   'Lena works at the site and pays the outstanding price on completion. A prepaid card is charged only once. Open Mystery Boxes yourself.'),
  step('automatic','lena','Allow automatic expansion','Set a budget','For the post-tutorial handover, build Moonbud Garden and serve a customer. Enable automatic expansion and keep Lena on shift.',
   'Choose a reserve of 12 sugar, 36 sugar or 90 sugar and a limit of 12, 24 or 64 rooms.',
   'Lena builds the next expansion card first, then plans around supplies and space. She waits if a build would dip into the reserve or exceed the room limit.')
 ]}
];

export function roomRouteSummary(id){
 const match=list=>list.find(item=>item.table==='rooms' && item.id===id);
 const workshop=match(workshops),plan=match(direct),card=match(cards);
 if(workshop)return 'After Moonbud Garden · '+workshop.tag;
 if(id==='room-1')return 'Starting room · build another after Moonbud Garden for '+counterCopy;
 if(plan){
  const extra=card?'Also available as '+card.tag.split(' · ')[0].toLowerCase()+'.':
   plan.next?.[0]==='explore'?'Also found in Mystery Boxes.':'';
  return 'After Moonbud Garden · '+plan.tag+(extra?' · '+extra:'');
 }
 if(card)return card.tag==='Card 2 or 3'?middleCards:card.tag;
 if(match(routes.find(r=>r.id==='explore').items))return 'Discover at a sealed door · after Moonbud Garden, copies cost '+copyTiers+' depending on the first reveal.';
 return '';
}

function itemText(tag,text,cls){
 const element=node(tag,null,cls);
 appendItemText(element,text);
 return element;
}

export function roomRoutes(){
 const root=node('section',null,'room-routes');root.lang='en';root.dataset.roomRoutes='';
 root.setAttribute('aria-label','Room routes');
 const head=node('header',null,'routes-heading');
 head.append(node('h2','Room routes'));
 root.append(head);
 const destinations=new Map();
 function jump(id,key){
  const target=destinations.get(id+'#'+key);
  if(target){target.click();target.focus({preventScroll:true});target.closest('[data-room-route]').scrollIntoView({block:'start'});}
 }
 const shortcut=node('select');shortcut.setAttribute('aria-label','Jump to a room route');
 const placeholder=node('option','Jump to a route…');placeholder.value='';shortcut.append(placeholder);
 for(const route of routes){const option=node('option',route.heading);option.value=route.id;shortcut.append(option);}
 shortcut.onchange=()=>{const route=routes.find(r=>r.id===shortcut.value);if(route)jump(route.id,route.items[0].key);shortcut.value='';};
 const routeNames={cards:'Cards',direct:'Shop',reputation:'Reputation',explore:'Mystery Boxes',transfer:'Dock transfers',fusion:'Fusion',delegate:'Build orders'};
 const quicklinks=node('nav',null,'route-quicklinks');quicklinks.setAttribute('aria-label','Room route shortcuts');
 for(const route of routes.slice(1)){
  const choice=route.items[0],b=node('button',null,'route-shortcut');b.type='button';b.dataset.routeJump=route.id;
  const image=gameIcon(choice.table,choice.id);if(image)b.append(image);
  b.append(document.createTextNode(routeNames[route.id]));b.onclick=()=>jump(route.id,choice.key);
  quicklinks.append(b);
 }
 head.append(shortcut,quicklinks);
 function panel(route){
  const group=node('section',null,'route-panel route-'+route.id);group.dataset.roomRoute=route.id;
  group.setAttribute('aria-label',route.heading);
  group.append(node('h3',route.heading),itemText('p',route.summary,'route-summary'));
  const choices=node('div',null,'route-choices'),details=node('section',null,'route-detail');
  choices.setAttribute('role','group');choices.setAttribute('aria-label',route.heading);
  details.dataset.routeDetail='';details.setAttribute('aria-live','polite');details.setAttribute('aria-atomic','true');
  const buttons=[];
  function select(choice,index){
   for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===index));
   details.dataset.selected=choice.key;
   const fields=node('dl');
   for(const [key,label] of [['gate','When'],['action','What to do'],['result','What you get']]){
    const value=itemText('dd',choice[key]);value.dataset.routeField=key;
    fields.append(node('dt',label),value);
   }
   details.replaceChildren(node('h4',choice.title),fields);
   if(choice.next){
    const [id,key]=choice.next,related=routes.find(r=>r.id===id);
    const link=node('button',related.heading+' →','route-crosslink');
    link.type='button';link.dataset.routeTarget=id;link.onclick=()=>jump(id,key);
    details.append(link);
   }
  }
  for(const [index,choice] of route.items.entries()){
   const b=node('button',null,'route-choice');b.type='button';b.dataset.routePick=choice.key;
   if(choice.table==='rooms')b.dataset.roomId=choice.id;
   const image=gameIcon(choice.table,choice.id);if(image)b.append(image);
   const words=node('span',null,'route-choice-caption');
   words.append(node('strong',choice.title),itemText('small',choice.tag));b.append(words);
   b.onclick=()=>{
    select(choice,index);
    if(document.documentElement.clientWidth<=650){
     const rect=details.getBoundingClientRect();
     if(rect.bottom<70 || rect.top>window.innerHeight-45)details.scrollIntoView({block:'nearest'});
    }
   };
   destinations.set(route.id+'#'+choice.key,b);buttons.push(b);choices.append(b);
  }
  group.append(choices,details);select(route.items[0],0);return group;
 }
 root.append(panel(routes[0]));
 const grid=node('div',null,'route-grid');for(const route of routes.slice(1,6))grid.append(panel(route));root.append(grid);
 const work=node('section',null,'route-work');
 work.append(node('h3','Building and upgrading'));const workGrid=node('div',null,'route-grid');
 for(const route of routes.slice(6))workGrid.append(panel(route));work.append(workGrid);root.append(work);
 return root;
}
