export function node(tag,text,cls){
 const e=document.createElement(tag);
 if(text!==undefined && text!==null)e.textContent=text;
 if(cls)e.className=cls;
 return e;
}
export function button(text,handler,cls='subtle'){
 const b=node('button',text,cls);b.type='button';b.addEventListener('click',handler);return b;
}
export function select(items,current){
 const s=node('select');
 for(const entry of items){
  const [value,title]=Array.isArray(entry)?entry:[entry,entry];
  const option=node('option',title);option.value=value;s.append(option);
 }
 s.value=current??'';return s;
}
export function field(caption,input){
 const wrap=node('label',caption);wrap.append(input);return wrap;
}
export function time(value){
 if(!value)return '—';
 const date=new Date(typeof value==='number' && value<1e12?value*1000:value);
 if(Number.isNaN(date.valueOf()))return String(value);
 return date.toLocaleString('sv-SE',{hour12:false});
}
export async function copy(text,notice){
 try{await navigator.clipboard.writeText(text);notice('已复制');}
 catch{
  const box=node('dialog'),input=node('textarea');input.value=text;input.readOnly=true;
  box.append(field('选中并复制',input),button('关闭',()=>box.close()));document.body.append(box);
  box.onclose=()=>box.remove();box.showModal();input.select();
 }
}
export function download(file,name){
 const url=URL.createObjectURL(file),a=node('a');a.href=url;a.download=name;
 a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
export function tags(value){
 return [...new Set((Array.isArray(value)?value:String(value??'').split(/[,，、\n]/)).map(tag=>String(tag).trim()).filter(Boolean))];
}
export function rich(value){
 const block=node('div',null,'prose');const lines=String(value||'').split(/\r?\n/);let list;
 const inline=(dest,text)=>{
  const tokens=text.split(/(https?:\/\/[^\s<>()]+|\*\*[^*]+\*\*|`[^`]+`)/g);
  for(const token of tokens){
   if(/^https?:\/\//i.test(token)){
    const link=node('a',token);link.href=token;link.rel='noopener noreferrer';link.target='_blank';dest.append(link);
   }else if(token.startsWith('**')&&token.endsWith('**'))dest.append(node('strong',token.slice(2,-2)));
   else if(token.startsWith(String.fromCharCode(96))&&token.endsWith(String.fromCharCode(96)))dest.append(node('code',token.slice(1,-1)));
   else dest.append(document.createTextNode(token));
  }
 };
 for(const line of lines){
  if(/^[-*] /.test(line)){if(!list){list=node('ul');block.append(list);}const li=node('li');inline(li,line.slice(2));list.append(li);}
  else {list=null;const p=node('p');inline(p,line);block.append(p);}
 }return block;
}
