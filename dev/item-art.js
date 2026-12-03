import {gameIcon} from './game-art.js';

const inventory={
 sugar:'sugar',bean:'bean',beans:'bean',apple:'apple',apples:'apple',coffee:'coffee',
 'cups of coffee':'coffee','cup of coffee':'coffee',
 'apple jam':'preserve-1','apple chips':'preserve-2','candied fruit':'preserve-3',
 'sea salt':'house-1',strawberries:'house-2','mist wheat flour':'house-3',
 mushrooms:'house-4','roasted cocoa':'house-5','shiso leaves':'house-6',
};
const terms=Object.keys(inventory).sort((a,b)=>b.length-a.length).join('|');
// Match lower-case inventory words. "Coffee Room" is a place and coffee grounds are another item.
const itemWords=new RegExp('\\b(?:(\\d+(?:\\.\\d+)?)\\s+)?('+terms+')\\b(?! grounds| cakes?\\b)|\\b[Ss]ugar\\b|(?:(\\d+(?:\\.\\d+)?)\\s*(?:颗\\s*)?)?星糖|(\\d+(?:\\.\\d+)?)\\s*糖','g');

export function itemAmount(id,quantity,{label}={}){
 const term=label||id;
 const name=quantity==null?term:quantity+' '+term;
 const piece=document.createElement('span');
 piece.className='item-amount';piece.setAttribute('role','img');piece.setAttribute('aria-label',name);
 const image=gameIcon('materials',id);
 if(image){
  if(quantity!=null)piece.append(String(quantity));
  image.alt='';piece.append(image);
  if(id!=='sugar')piece.title=name;
 }else piece.textContent=name;
 return piece;
}

export function appendItemText(element,text){
 const value=String(text??'');
 let cursor=0;
 for(const match of value.matchAll(itemWords)){
  element.append(value.slice(cursor,match.index));
  const id=match[2]?inventory[match[2]]:'sugar';
  element.append(itemAmount(id,match[1]??match[3]??match[4],{label:match[2]??(match[0].includes('糖')?'星糖':'sugar')}));
  cursor=match.index+match[0].length;
 }
 element.append(value.slice(cursor));
 return element;
}
