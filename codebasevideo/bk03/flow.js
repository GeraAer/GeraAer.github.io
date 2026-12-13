'use strict';
const $=x=>document.querySelector(x), $$=x=>Array.from(document.querySelectorAll(x)),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const qs=new URLSearchParams(location.search),en=qs.get('lang')==='en',L=(zh,t)=>en?t:zh;
const film={first:'FirstPass',mix:'Hybrid',A:'Guided',B:'Unguided'},labels={first:L('初剪','Round 1'),mix:L('混合版','Hybrid'),A:L('有预演','Guided'),B:L('无预演','Unguided'),pre:L('预演','Previs')};
const titles={S01:L('全片','Full film'),'01':L('进入大气','Descent'),V:L('深空切镜','Orbit'),Fall:L('自由落体','Free fall'),'11':L('返航与着陆','Touchdown'),'12B':L('落地坐倒','Landing'),'15T':L('伞下扑腾','Under silk'),'13':L('掀布抬眼','Reveal'),'14':L('镜片转场','Reflection'),'05':L('坠落局部','Inserts'),'08':L('空中枕手','Arms back'),'09':L('自动开伞','Deployment')};
const order=['S01','01','V','Fall','11','12B','15T','13','14','05','08','09'];
const old=id=>['05','08','09'].includes(id);
const stamp=f=>(f/24).toFixed(2)+'s',full=id=>id==='S01',fm=k=>'bk03/web-'+film[k]+'.mp4';
const pin=(id)=>{let i=order.indexOf(id);return [(i%3)*1420,Math.floor(i/3)*750]};
let chosen=order.includes(qs.get('shot'))?qs.get('shot'):'S01',D,J,dispose=()=>{},pointerMoved=false,fitTo=()=>{},openAt=0;
const art=(id,k)=>'bk03/'+id+k+'.webp';
const card=(x,y,w,h,cmd,body,cls='')=>'<'+(cmd?'button data-go="'+cmd+'"':'div')+' class="node '+cls+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'+body+'</'+(cmd?'button':'div')+'>';
const cap=(x,y,t)=>'<div class="caption" style="left:'+x+'px;top:'+y+'px">'+t+'</div>';
const clip=(x,y,w,h,cmd,img,label,tone='',sub='↗')=>card(x,y,w,h,cmd,'<img loading="lazy" draggable="false" alt="" src="'+img+'"><span class="play">▶</span><b>'+label+'<small>'+sub+'</small></b>','visual '+tone);
const tool=(act,s,cls='pbtn')=>'<button class="'+cls+'" data-go="'+act+'">'+s+'</button>';
const path=(x,y,a,b,c='#78869d')=>'<path d="M'+x+' '+y+' C '+(x+(a-x)*.5)+' '+y+' '+(a-(a-x)*.5)+' '+b+' '+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="2.1"/><circle cx="'+x+'" cy="'+y+'" r="3.6" fill="'+c+'"/><path d="M '+(a-10)+' '+(b-5)+' l 10 5 -10 5Z" fill="'+c+'"/>';
const thumb=(id,cmd,img)=>'<button class="thumb" title="'+id+'" data-go="'+cmd+'"><img alt="'+id+'" loading="lazy" src="'+img+'" draggable="false"><i>'+id+'</i></button>';
const btn=(label,act)=>tool(act,label,'tiny');
function label(id){return '<span class="num">'+id+'</span> '+titles[id]}
function orig(id){
 const d=D.director,r=D.revisions.split('\n\n'),a=d.indexOf('然后是 一段切镜'),b=d.indexOf('然后开伞镜头'),c=d.indexOf('然后降落伞落地');
 return ({'01':d.slice(4,a),V:d.slice(a,b),Fall:[d.slice(a,b),...r.slice(0,5),D.feedback].join('\n\n'),'05':d.slice(a,b)+'\n\n'+r[1],'08':[r[0],r[1],r[3],r[4]].join('\n\n'),'09':r[2],'11':d.slice(b,c)+'然后降落伞落地','12B':r[5],'15T':r[6],'13':d.slice(c)+'\n\n'+r[6],'14':r[6]})[id]||[d,D.revisions,D.feedback].join('\n\n')
}
function block(id){
 let [x,y]=pin(id),master=full(id),j=J[id],guide=j?.guidepath,pair=master||!!guide,ver=master?'mix':guide&&D.guides.mix.includes(id)?'A':'B';
 let out='<h2>'+label(id)+' <time>'+(master?'45.00 s　/　24 FPS':(old(id)?L('初轮 · ','First pass · '):'')+j.duration+' s')+'</time>'+tool('play:'+id+':'+(pair?'pair':'B'),pair?'▶ '+L('同步对比','Compare'):'▶ '+L('看原片','Play'),'chip')+'</h2>';
 const defs=[[0,'01　'+L('输入素材','INPUTS')],[516,'02　'+L('生成','GENERATION')],[814,'03　'+L('成片','OUTPUT')]];
 out+=defs.map(([u,t])=>cap(u,66,t)).join('');
 out+=card(0,104,198,135,'text:'+id,'<strong>'+L('导演原话','Director')+' ↗</strong><p>'+esc(orig(id).replace(/^S01\s*/,''))+'</p>')+card(226,104,214,135,'text:'+id,'<strong>'+L('送模原文','Sent prompts')+' ↗</strong><p>'+esc(master?L('两轮 · 16 条回片','2 rounds · 16 takes'):j.text)+'</p>');
 let wires=path(198,172,226,172)+path(440,172,516,220)+path(440,350,516,298);
 if(master){
 out+=card(0,261,440,317,null,'<strong>'+L('逐镜查看','Shot index')+'<small class="num">26 SHOTS</small></strong><div class="seq">'+D.timeline.map((r,i)=>tool('cut:'+i,r.shot,'')).join('')+'</div>');
 }else{
 let items=j.storyboard;
 out+=card(0,258,440,guide?171:213,null,'<strong>'+L('分镜参考 · 无帧号','Untimed boards')+'<small>APISR ×2</small></strong><div class="tiles" style="grid-template-columns:repeat('+Math.min(4,items.length)+',1fr);'+(items.length<3?'width:'+items.length*144+'px':'')+'">'+items.map(i=>thumb(i,'pic:'+id+':'+i,j.paths[i])).join('')+'</div>');
 const ref=j.design[0];
 if(ref)out+=card(0,guide?437:483,201,guide?141:96,'pic:'+id+':'+ref,'<img src="'+j.paths[ref]+'" loading="lazy" alt=""><b>'+L('人设参考','Character')+'<small>'+ref+'</small></b>','visual');
 else out+=card(0,guide?437:483,201,guide?141:96,'gallery:'+id,'<strong>'+L('分镜原画','Storyboards')+' ↗</strong>');
 if(ref)wires+='<path d="M103 '+(guide?437:483)+'v-'+(guide?8:12)+'" stroke="#78869d" stroke-width="2"/>';if(guide){out+=clip(226,437,214,141,'play:'+id+':pre','bk03/g'+(id==='08'?'Fall':id)+'.webp',labels.pre,'guide mint');wires+=path(440,505,516,380,'#80d8c1')}
 else out+=card(226,483,214,96,'gallery:'+id,'<strong>'+L('全部输入','Inputs')+' ↗</strong>');
 }
 out+=card(516,152,224,291,'text:'+id,'<span class="mono">MINIMAX　/　API</span><h3>MiniMax H3</h3><hr><div class="mono">768P　·　24 FPS</div><p>'+(master?L('首轮 14 条 · 复拍 2 条','14 takes + 2 reshoots'):L('参考图 ','Images ')+Object.keys(j.paths).length+'　/　'+j.duration+' s')+'</p><p class="num">'+L('查看两份文字 ↗','View prompts ↗')+'</p>','engine');
 out+=card(516,469,224,82,master?'gallery:S01':old(id)?('play:S01:first:'+({'05':192,'08':271,'09':408})[id]):'play:S01:mix:'+Math.max(0,D.timeline.find(r=>r.source===id)?.start||0),'<strong>'+(master?L('人设与分镜','Artwork'):(old(id)?L('在初剪中看','In round 1'):L('在成片中看','See in film')))+' ↗</strong>');
 if(master){
  out+=card(814,555,426,37,'play:S01:first2','<span>'+L('初剪 ↔ 修订　·　同步对比','Round 1 ↔ Round 2')+'</span>','history');
  out+=clip(814,104,426,266,'play:S01:mix',art('13','B'),L('混合版 · 45 秒','Hybrid · 45 s'),'hot peach',L('2 段预演','2 GUIDES'));
  out+=clip(814,390,205,156,'play:S01:B',art('14','B'),labels.B,'blue','');
  out+=clip(1035,390,205,156,'play:S01:A',art('14','A'),labels.A,'hot peach',L('4 段','4'));
  wires+=path(740,262,814,234,'#ffb382')+path(740,334,814,464)
 }else if(pair){
  out+=clip(814,100,379,228,'play:'+id+':B',art(id,'B'),labels.B,'blue',ver==='B'&&!old(id)?L('混合版选用','HYBRID'):'↗');
  out+=clip(814,348,379,228,'play:'+id+':A',art(id,'A'),labels.A,'hot peach',ver==='A'&&!old(id)?L('混合版选用','HYBRID'):'↗');
  wires+=path(740,244,814,218,'#92bfdf')+path(740,335,814,456,'#ffb382')
 }else{
  out+=clip(814,167,426,279,'play:'+id+':B',art(id,'B'),labels.B,'blue',old(id)?L('原片','TAKE'):L('三版共用','SHARED'));wires+=path(740,294,814,300,'#93b9e7')
 }
 return '<section id="panel-'+id+'" style="left:'+x+'px;top:'+y+'px"><svg viewBox="0 0 1240 596">'+wires+'</svg>'+out+'</section>'
}
function modal(t,html,wide=false){
 dispose();dispose=()=>{};let d=$('dialog');d.className=wide?'wide':'';
 d.innerHTML='<div class="dhead"><h3>'+t+'</h3>'+tool('close','×','')+'</div><div class="content">'+html+'</div>';if(!d.open)d.showModal();d.scrollTop=0
}
function prompt(id){
 const all=full(id);const list=all?order.slice(1):[id];
 modal(label(id),'<div class="both"><div><div class="row"><h4 class="mint">'+L('导演原话','Director’s words')+'</h4>'+btn(L('复制','Copy'),'copy:'+id+':orig')+'</div><div class="text">'+esc(orig(id))+'</div></div><div><h4 class="peach">'+L('实际发送给 MiniMax H3','Sent to MiniMax H3')+'</h4>'+list.map(k=>'<div class="row">'+btn(k+'　'+titles[k]+' ↗','select:'+k)+btn(L('复制','Copy'),'copy:'+k+':model')+'</div><div class="text">'+esc(J[k].text)+'</div>').join('')+'</div></div>',true)
}
function gallery(id){
 const j=J[id],items=full(id)?D.keys:Object.keys(j.paths);
 modal(label(id),'<div class="summary">'+(full(id)?'APISR ×2　·　4 + 54':L('按提交顺序 · reference_image · 未指定帧号','In submission order · reference_image · untimed'))+'</div><div class="gallery">'+items.map(i=>thumb(i,'pic:'+id+':'+i,full(id)?'img/'+i+'.webp':j.paths[i])).join('')+'</div>')
}
function picture(id,i){let u=full(id)?D.images[i]:J[id].paths[i];modal(label(id)+'　/　'+i,'<div class="details"><img src="'+u+'" alt="'+i+'"></div><div class="foot">'+btn('← '+L('全部输入','Inputs'),'gallery:'+id)+'<a target="_blank" href="'+u+'">'+L('原尺寸','Open image')+' ↗</a></div>')}
function player(id,mode,at=0){
 let j=J[id],all=full(id),modes=all?['mix','B','A','pair','mixB','mixA','first','first2']:j.guide?['B','A','pair','pre']:['B'];
 if(!modes.includes(mode))mode=modes[0];
 const list=({pair:['B','A'],mixB:['B','mix'],mixA:['mix','A'],first2:['first','mix']})[mode]||[mode],link=k=>all?fm(k):k==='pre'?j.guidepath:'bk03/'+id+k+'.mp4';
 const caption=k=>({...labels,pair:L('无 / 有','B / A'),mixB:L('无 / 混合','B / MIX'),mixA:L('混合 / 有','MIX / A'),first2:L('初剪 / 修订','R1 / R2')})[k];
 const total=all?1080:Math.min(...list.map(k=>k==='pre'?(id==='14'?168:124):j.record[k].frames));
 modal(label(id),'<div class="tabrow">'+modes.map(k=>tool('switch:'+id+':'+k,caption(k),'pbtn '+(k===mode?'sel':''))).join('')+btn(L('原话 / 提示词','Prompts'),'text:'+id)+'</div><div class="player" style="--n:'+list.length+'">'+list.map(k=>'<div><label>'+caption(k)+(list.length===2?'<button class="hear" title="Audio" data-hear="'+k+'">'+(k===list[0]?'◉':'○')+' '+L('听这边','Audio')+'</button>':'')+' <a href="'+link(k)+'" target="_blank">'+(all?L('视频','File'):L('原片','File'))+' ↗</a></label><video preload="auto" playsinline src="'+link(k)+'"></video></div>').join('')+'</div><div class="rail">'+tool('toggle','▶','')+tool('back','−1','')+tool('forth','+1','')+'<input aria-label="Time" type="range" value="0" min="0" max="'+(total-1)+'"><span class="mono" id="tc"></span>'+tool('mute','♫','')+tool('expand','⛶','')+'</div>'+(all?(mode==='first'||mode==='first2'?'<div class="foot"><span class="summary">'+L('初剪 · 原分段与原声　/　修订 · 15 秒长镜与新音轨','Original cut vs long take')+'</span></div>':'<div class="strip">'+D.timeline.map((r,i)=>tool('jump:'+i,r.shot,'')).join('')+'</div><div class="foot" id="current"></div>'):'<div class="foot"><span class="summary">'+(mode==='pre'?L('运动参考 · 不绑定采样步','Movement guide'):id==='Fall'?L('原片 · 整段一次生成','Single generation'):(id==='11'?L('模型回片 · 网页转码','Web encode'):L('模型原片','Model output')))+'</span>'+btn(L('查看输入','Inputs'),'gallery:'+id)+'</div>'),true);
 const vids=$$('.player video'),v=vids[0],bar=$('.rail input'),go=$('[data-go=toggle]');let raf=0,last=-1,alive=true;
 function show(f){openAt=f;bar.value=f;$('#tc').textContent=stamp(f)+' / '+stamp(total);if(!all||mode==="first"||mode==="first2")return;let i=D.timeline.findIndex(r=>r.start<=f&&f<r.start+r.count);if(i<0||i===last)return;last=i;const r=D.timeline[i];$$('.strip button').forEach((b,n)=>b.classList.toggle('sel',n===i));const active=$('.strip .sel');if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-active.parentElement.clientWidth*.45;$('#current').innerHTML='<span>'+label(r.source)+'　'+stamp(r.start)+'</span><span class="tabrow">'+btn(L('两份提示词','Prompts'),'text:'+r.source)+btn(L('查看流程','Graph'),'select:'+r.source)+'</span>'}
 let wanted=false,armed=false,request=0,waiting=false;
 const loadInfo=document.createElement('span');
 loadInfo.className='summary';go.parentNode.insertAdjacentElement('afterend',loadInfo);
 function waitingText(){loadInfo.textContent=L('载入中　','Loading　')+vids.map((w,i)=>caption(list[i])+' '+(w.readyState>=3?'✓':'…')).join('　')}
 const blobs=new Set(),kill=new AbortController();
 function warm(w){
  if(!w.paused||w.readyState>=3||w.seeking&&w.readyState>0)return;
  const ready=w.play();
  if(ready)ready.then(()=>{if(alive&&waiting&&!armed){w.pause();kick()}}).catch(()=>{});
 }
 async function fallback(w){
  if(!alive||w.readyState!==0||!wanted||!waiting||w.error)return;
  const src=w.getAttribute('src');
  try{
   const res=await fetch(src,{signal:kill.signal});
   if(!res.ok)return;
   const b=await res.blob();if(!alive||!waiting||!wanted||w.readyState!==0)return;
   const ref=URL.createObjectURL(b);blobs.add(ref);w.src=ref;w.currentTime=(openAt+.05)/24;warm(w)
  }catch{}
 }
 function hold(){cancelAnimationFrame(raf);vids.forEach(w=>w.pause());armed=false;request++}
 function pause(){loadInfo.textContent='';wanted=waiting=false;hold();go.textContent='▶'}
 function need(){return vids.some(w=>w.seeking||w.readyState<3)}
 function buffer(){
  if(!alive||!wanted||waiting)return;
  hold();waiting=true;go.textContent='…';
  const sync=Math.min(...vids.map(w=>w.currentTime));
  for(const w of vids)if(w.readyState&&w.currentTime>sync+.03)w.currentTime=sync;
  show(Math.max(0,Math.floor(sync*24)));
  kick()
 }
 function kick(){
  if(!alive||!wanted||armed)return;
  if(need()){
   waiting=true;go.textContent='…';waitingText();
   for(const w of vids)if(!w.paused&&w.readyState>=3)w.pause();
   return
  }
  loadInfo.textContent='';
  const stamp=++request;
  waiting=false;armed=true;go.textContent='Ⅱ';
  Promise.all(vids.map(w=>w.play())).then(()=>{if(alive&&wanted&&stamp===request){cancelAnimationFrame(raf);tick()}}).catch(()=>{if(alive&&stamp===request)pause()})
 }
 function jump(n){const resume=wanted;if(resume)hold();let f=Math.min(total-1,Math.max(0,n));vids.forEach(w=>w.currentTime=(f+.05)/24);show(f);if(resume)kick()}
 function tick(){if(!alive||!wanted||waiting)return;let f=Math.floor(v.currentTime*24+.001);if(f>=total||v.ended){pause();show(total-1);return}show(f);for(const w of vids.slice(1))if(!w.seeking&&w.readyState>=2&&Math.abs(w.currentTime-v.currentTime)>.047)w.currentTime=v.currentTime;raf=requestAnimationFrame(tick)}
 function play(){if(openAt>=total-1)jump(0);wanted=true;kick();if(waiting)vids.forEach(warm)}
 vids.forEach((w,n)=>{w.muted=n!==0;w.onclick=()=>go.click();w.onseeked=w.oncanplay=w.oncanplaythrough=kick;
  w.onplaying=()=>{if(alive&&waiting&&!armed){w.pause();kick()}};
  setTimeout(()=>fallback(w),6500);
  w.onloadedmetadata=()=>{if(alive&&waiting)waitingText()};
  w.onwaiting=()=>{if(alive&&wanted&&armed&&w.readyState<3&&!w.ended)buffer()};
  w.onended=()=>{if(alive){pause();show(total-1)}};
  w.onerror=()=>{if(alive){pause();$('#tc').textContent=L('加载失败，请重试','Media unavailable')}}});
 dispose=()=>{alive=false;kill.abort();pause();vids.forEach(w=>{w.removeAttribute('src');w.load()});blobs.forEach(b=>URL.revokeObjectURL(b))};
 go.onclick=()=>wanted?pause():play();bar.oninput=()=>{pause();jump(+bar.value)};
 $('[data-go=back]').onclick=()=>{pause();jump(openAt-1)};$('[data-go=forth]').onclick=()=>{pause();jump(openAt+1)};
 let hearing=0;
 const hear=$$('.hear');
 const audioState=()=>{vids.forEach((w,i)=>{w.muted=i!==hearing;if(hear[i])hear[i].textContent=(w.muted?'○':'◉')+' '+L('听这边','Audio')});$('[data-go=mute]').textContent=hearing<0?'×':'♫'};
 hear.forEach((b,i)=>b.onclick=()=>{hearing=i;audioState()});
 $('[data-go=mute]').onclick=()=>{hearing=hearing<0?0:-1;audioState()};
 $('[data-go=expand]').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if($('.player').requestFullscreen)$('.player').requestFullscreen();else v.webkitEnterFullscreen?.()};
 $$('.strip button').forEach((b,n)=>b.onclick=()=>{jump(D.timeline[n].start);if(!wanted)play()});
 jump(at);play()
}


function canvas(){
 const el=$('#plot'),stage=$('#stage');let x=0,y=0,k=1,press=null,pointers=new Map(),distance=0;
 const paint=()=>{stage.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';el.style.backgroundSize=(k<.48?80:28)*k+'px '+(k<.48?80:28)*k+'px';el.style.backgroundPosition=x+'px '+y+'px';$('output').textContent=Math.round(k*100)+'%'};
 const scale=(v,a=el.clientWidth/2,b=el.clientHeight/2)=>{let next=Math.max(.06,Math.min(3.25,v));x=a-(a-x)*next/k;y=b-(b-y)*next/k;k=next;paint()};
 fitTo=(id,all=false)=>{chosen=id;let [u,v]=all?[0,0]:pin(id),w=all?4080:1240,h=all?2846:596;k=Math.min(1.65,(el.clientWidth-32)/w,(el.clientHeight-87)/h);x=(el.clientWidth-w*k)/2-u*k;y=(el.clientHeight-48-h*k)/2-v*k;paint();$$('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go==='select:'+id));let b=$('nav button.active');b?.scrollIntoView({inline:'nearest',block:'nearest'});$('header .bar:last-child a:nth-child(2)').href=location.pathname+'?shot='+id+'&lang='+(en?'zh':'en');let q=new URLSearchParams(location.search);q.set('shot',id);q.delete('play');q.delete('f');q.delete('set');q.delete('text');history.replaceState(null,'',location.pathname+'?'+q+'#flow');$('.mobile').innerHTML=tool('play:'+id+':'+(full(id)?'mix':'B'),'▶ '+titles[id],'chip')+btn(L('提示词','Prompts'),'text:'+id)};
 el.onwheel=e=>{if(e.target.closest('.tools'))return;e.preventDefault();const r=el.getBoundingClientRect();scale(k*Math.exp(-e.deltaY*.00144),e.clientX-r.left,e.clientY-r.top)};
 el.onpointerdown=e=>{if(e.target.closest('.tools,.mobile')||e.button!==0)return;pointerMoved=false;pointers.set(e.pointerId,[e.clientX,e.clientY]);press=[e.clientX,e.clientY,x,y];distance=0};
 el.onpointermove=e=>{if(!press||!pointers.has(e.pointerId))return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(distance>0)scale(k*d/distance,(a[0]+b[0])/2,(a[1]+b[1])/2-el.getBoundingClientRect().top);distance=d;pointerMoved=true;return}if(distance)return;let dx=e.clientX-press[0],dy=e.clientY-press[1];if(!pointerMoved&&Math.hypot(dx,dy)<5)return;pointerMoved=true;el.setPointerCapture(e.pointerId);x=press[2]+dx;y=press[3]+dy;paint()};
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{pointers.delete(e.pointerId);if(pointers.size===0)press=null};
 el.addEventListener('click',e=>{if(pointerMoved&&!e.target.closest('.tools,.mobile')){pointerMoved=false;e.stopPropagation()}},true);
 $('[data-go=plus]').onclick=()=>scale(k*1.22);$('[data-go=minus]').onclick=()=>scale(k/1.22);window.onresize=()=>fitTo(chosen);fitTo(chosen);
}
function closeModal(){dispose();dispose=()=>{};$('dialog').close();$('dialog').innerHTML=''}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-go]');if(!b)return;let [act,id,k,n]=b.dataset.go.split(':');
 if(act==='select'){closeModal();fitTo(id)}
 if(act==='all')fitTo(chosen,true);
 if(act==='fit')fitTo(chosen);
 if(act==='cut')player('S01','mix',D.timeline[+id].start);
 if(act==='text')prompt(id);
 if(act==='gallery')gallery(id);
 if(act==='pic')picture(id,k);
 if(act==='play')player(id,k,+n||0);
 if(act==='switch')player(id,k,openAt);
 if(act==='close')closeModal();
 if(act==='copy'||act==='share'){try{await navigator.clipboard.writeText(act==='share'?location.href:k==='orig'?orig(id):J[id].text);const before=b.textContent;b.textContent='✓';setTimeout(()=>b.textContent=before,1100)}catch{b.textContent=L('请选择文字复制','Select text to copy')}}
});
$('dialog').oncancel=e=>{e.preventDefault();closeModal()};
$('dialog').onclick=e=>{if(e.target===$('dialog')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}};
window.addEventListener('keydown',e=>{if(!$('dialog').open||!$('.rail')||e.target.tagName==='INPUT')return;const v={ArrowLeft:'back',ArrowRight:'forth',' ':'toggle'}[e.key];if(v){e.preventDefault();$('[data-go='+v+']').click()}});
fetch('bk03/film.json?v=4').then(r=>r.json()).then(s=>{
 D=s;J=Object.fromEntries(s.tasks.map(k=>[k.name,k]));
 $('header').innerHTML='<div class="bar"><a class="brand" href="/"><i>✦</i>mayflare</a><em>/</em><b>'+L('逃逸速度','Escape Velocity')+'</b><span class="mono">S01</span></div><div class="bar"><a href="bk03/archive.html">'+L('早期实验','Early tests')+'</a><a href="'+location.pathname+'?shot='+chosen+'&lang='+(en?'zh':'en')+'">'+(en?'中文':'EN')+'</a>'+btn('↗','share')+'</div>';
 $('nav').innerHTML=order.map(id=>tool('select:'+id,'<img draggable="false" alt="" src="'+(full(id)?art('13','B'):art(id,'B'))+'"><span><small>'+(old(id)?L('初轮 ','R1 '):'')+id+'</small>'+titles[id]+'</span>','')).join('');
 $('#stage').innerHTML=order.map(block).join('');
 $('.tools').innerHTML=tool('select:S01','S01','')+tool('all',L('总览','All'),'')+'<span class="div"></span>'+tool('minus','−','')+'<output></output>'+tool('plus','+','')+tool('fit',L('居中','Fit'),'');
 canvas();if(qs.get('play'))player(chosen,qs.get('play'),+qs.get('f')||0);else if(qs.has('text'))prompt(chosen)
}).catch(e=>{console.error(e);$('#plot').textContent=L('加载失败，请刷新','Reload to retry')});
