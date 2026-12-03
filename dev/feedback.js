export function feedbackInbox({api,request,permitted}) {
 const dialog=document.getElementById('feedback-inbox'),list=dialog.querySelector('ol');
 const notice=dialog.querySelector('[role=status]'),more=dialog.querySelector('[data-more]');
 const urls=new Set();let turn=0,next=null,busy=false;
 function reset(){
  turn++;busy=false;next=null;more.hidden=true;
  for(const audio of list.querySelectorAll('audio')){audio.pause();audio.removeAttribute('src');audio.load();}
  for(const url of urls)URL.revokeObjectURL(url);
  urls.clear();list.replaceChildren();notice.textContent='';
 }
 function draw(row){
  const li=document.createElement('li'),title=document.createElement('strong'),body=document.createElement('p');
  const date=new Date(row.created*1000);
  title.textContent=[row.platform,row.version,date.toLocaleString('zh-CN')].join(' · ');
  li.append(title);if(row.text){body.textContent=row.text;li.append(body);}
  if(row.hasAudio){
   const play=document.createElement('button');play.type='button';
   play.textContent='听录音 · '+Math.ceil(row.durationMs/1000)+' 秒';li.append(play);
   play.onclick=async()=>{
    const ticket=turn;play.disabled=true;
    try{
     const result=await request('/api/feedback/'+encodeURIComponent(row.id)+'/audio');
     if(!result.ok)throw new Error('录音暂时无法打开，请确认维护者登录状态。');
     const clip=await result.blob();if(turn!==ticket||!dialog.open||!permitted())return;
     const player=document.createElement('audio'),url=URL.createObjectURL(clip);
     urls.add(url);player.controls=true;player.src=url;play.replaceWith(player);
     try{await player.play();}catch{player.focus();}
    }catch(error){if(turn===ticket){notice.textContent=error.message;play.disabled=false;}}
   };
  }
  list.append(li);
 }
 async function load(){
  if(busy||!permitted())return;
  busy=true;more.disabled=true;const ticket=turn;
  try{
   const result=await api('/api/feedback'+(next?'?pageBefore='+encodeURIComponent(next):''));
   if(ticket!==turn||!dialog.open||!permitted())return;
   result.items.forEach(draw);next=result.next;more.hidden=!next;
   notice.textContent=list.children.length?'':'还没有收到玩家反馈。';
  }catch(error){if(ticket===turn)notice.textContent=error.message;}
  finally{if(ticket===turn){busy=false;more.disabled=false;}}
 }
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',reset);more.onclick=load;
 return {open(){if(!permitted())return;reset();dialog.showModal();notice.textContent='正在读取反馈…';load();},
         clear(){if(dialog.open)dialog.close();reset();}};
}
