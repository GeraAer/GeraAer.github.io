import {node} from './controls.js';
import {gameIcon} from './game-art.js';

export function roomRoutes(lang='en'){
 const chinese=String(lang).toLowerCase().startsWith('zh');
 const title=chinese?'房间解锁':'Unlocking rooms';
 const hint=chinese?'在游戏的房间商店，把鼠标移到锁住的房卡上，就能看到解锁条件。':
  'In the game’s room shop, hover over a locked room card to see how to unlock it.';
 const note=node('section',null,'room-unlock-note');
 note.dataset.roomRoutes='';note.lang=chinese?'zh-CN':'en';note.setAttribute('aria-label',title);
 const art=gameIcon('actions','room-card');
 if(art)note.append(art);
 note.append(node('p',hint));
 return note;
}
