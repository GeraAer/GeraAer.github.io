import {gameIcon} from './game-art.js';

// Use the same objects as the game menus: order mill, atlas garden and recipe book.
const artFor = {
 ticket:'ticket', map:'overview', plans:'planning', book:'archive', image:'lenses',
 mail:'mail', user:'lena', exit:'pass', add:'room-card', edit:'price-board',
 check:'pass', search:'lenses', clock:'archive', download:'parcel', link:'room-card',
 flow:'planning', close:'pass'
};

export function mark(element,kind){
 const id=artFor[kind];
 if(!id || element.querySelector(':scope > img'))return element;
 const image=gameIcon('actions',id);
 if(image){
  image.classList.add('ui-icon');
  image.alt='';
  element.prepend(image);
 }
 return element;
}
