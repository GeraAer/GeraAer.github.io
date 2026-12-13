"use strict";
let zh=(cn,eg)=>en?eg:cn, esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ico='　↗',tag=(label,act,cls='small')=>'<button class="'+cls+'" data-do="'+act+'">'+label+'</button>',tab=(label,act,selected)=>tag(label,act,selected?'on':''),ext=(label,a)=>'<a class="small" href="'+a+'" target="_blank" rel="noopener">'+label+' ↗</a>';
const codeURL='https://github.com/code-video-model/CodeVideoModel/tree/404e03d67c2977b441622ce94411470bb84984a8',weightsURL='https://huggingface.co/MiniMaxAI/MiniMax-H3/tree/42ed227ee7df40d41602854ae760620d6eb651fe',h3URL='https://github.com/MiniMax-AI/MiniMax-H3',apiURL='https://platform.minimax.cn/docs/api-reference/video-generation-v2-create';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const view=$('#view'),modal=$('#drawer'),detail=$('#detail'),q=new URLSearchParams(location.search);
const choose=(a,b,c)=>a.includes(b)?b:c;

 const cases=['s01','08','12B','13'],diagramIds=cases;
 const layer=$('#screen'),body=$('#screenBody'),valid=id=>cases.includes(id);
 let D,en=q.get('lang')==='en',shot=valid(q.get('shot'))?q.get('shot'):'s01',boardId=shot,clock=null,cancel=()=>{},short=false;


let amount=q.get('set')==='one'||q.get('n')==='1'?1:4;
let mode=choose(['trio','quad','left','right','a','b'],q.get('set'),'pair');
let speed=1,repeat=true,sound=false,frame=0,fresh=!q.has('f'),stage=null,releaseBoard=null;
const sample=()=>cases.slice(1).includes(shot);
const labelName=id=>({
 's01':zh('全片分镜','Full cut'),'08':zh('空中枕手','Freefall'),'12B':zh('落地坐倒','Landing'),'13':zh('掀布抬眼','Reveal'),
 '01A':zh('进入大气','Descent'),'04':zh('爆闪','Flash'),'05A':zh('开始下坠','Tumble'),'09':zh('开伞','Canopy'),'11':zh('运矿船','Hauler'),
 '12':zh('触地','Touchdown'),'15T':zh('伞布落下','Canopy wipe'),'14':zh('镜片倒影','Reflection'),'15':zh('太空交会','Orbit'),'15B':zh('物资船','Supply ship')
})[id]||id;
const cueFor=(id,n)=>({'s01':850,'08':n===1?76:24,'12B':87,'13':n===1?24:57})[id]??0;
const cue=()=>cueFor(shot,['quad','a','b'].includes(mode)&&shot==='13'?1:amount);
const last=()=>shot==='s01'?1079:123;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tc=n=>(n/24).toFixed(2).padStart(5,'0');
const tracks=[[0,"01",40,"",0],[40,"02",30,"",0],[70,"03",27,"",0],[97,"04",31,"",0],[128,"04W",48,"",0],[176,"V1",32,"",0],[208,"05",36,"",0],[244,"V2",26,"",0],[270,"07a",17,"",0],[287,"07b",13,"",0],[300,"V3",20,"",0],[320,"08I",34,"08",0],[354,"V4",16,"",0],[370,"08L",26,"08",34],[396,"V5",12,"",0],[408,"08R",64,"08",60],[472,"09",57,"",0],[529,"10",23,"",0],[552,"11",48,"",0],[600,"12",24,"",0],[624,"12B",124,"12B",0],[748,"15Ta",29,"",0],[777,"15Tb",16,"",0],[793,"13",124,"13",0],[917,"14",80,"",0],[997,"15",83,"",0]];

 const poster=(id,k,n)=>id==='s01'?poster('13',k,4):'stops/'+(k==='pre'?'pre'+id:id+k)+'-'+cueFor(id,n)+'.webp';
 const sourceAt=n=>tracks.find(([a,id,l])=>n>=a&&n<a+l);
 const chapters=tracks.filter(t=>t[3]).map(t=>t[0]);
 const origin=i=>[i%2*1640,Math.floor(i/2)*816];
 const refText=n=>n===1?zh('单图参考','1 reference'):zh('四图参考','4 references');
 

const icon=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${({
 play:'<path fill="currentColor" d="M6 4L20 12L6 20Z"/>',pause:'<path stroke-width="4" d="M8 5V19M16 5V19"/>',back:'<path d="M5 5V19M18 5L9 12L18 19Z"/>',next:'<path d="M19 5V19M6 5L15 12L6 19Z"/>',expand:'<path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',repeat:'<path d="M3 11V9Q3 5 7 5H20L17 2M20 5L17 8M21 13V15Q21 19 17 19H4L7 16M4 19L7 22"/>',loop:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>',loc:'<path d="M12 2V6M12 18V22M2 12H6M18 12H22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1"/>',
 full:'<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/>',zoom:'<circle cx="10" cy="10" r="6.5"/><path d="M15 15L21 21M7 10H13M10 7V13"/>',arrow:'<path d="M4 12H20M14 6L20 12L14 18"/>',plus:'<path d="M5 12H19M12 5V19"/>',minus:'<path d="M5 12H19"/>',txt:'<path d="M5 3H15L19 7V21H5Z M14 3V8H19M9 12H15M9 16H15"/>',graph:'<rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M8 12H12V5H16M12 12V19H16"/>',mute:'<path d="M3 9H7L12 5V19L7 15H3ZM17 10L22 15M17 15L22 10"/>',sound:'<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18"/>',film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9L15 12L10 15Z"/>'
})[k]}</svg>`;
function tool(cmd,i,name,cls='ib',body=''){return `<button type="button" data-do="${cmd}" class="${cls}" title="${name}" aria-label="${name}">${icon(i)}${body}</button>`}
function segment(data,selected,key,name){
 return `<div class="segment" role="group" aria-label="${name}">${data.map(([v,l])=>`<button data-do="${key}:${v}" aria-pressed="${selected==v}">${l}</button>`).join('')}</div>`
}

 function ribbon(){
 return `<div class="ribbon" aria-label="${zh('流程画板','Board')}">${cases.map(id=>`<button data-do="pick:${id}" aria-pressed="${shot===id}"><img src="${id==='s01'?'img/15-02.webp':poster(id,'A4',4)}" alt=""><span><small>${id==='s01'?'S01':id}</small>${labelName(id)}</span></button>`).join('')}</div>`
 }
 function options(){
 const count=sample()&&!['a','b','quad'].includes(mode)?segment([[4,refText(4)],[1,refText(1)]],amount,'amount',zh('参考图','References')):'';
 const modes=[['pair',zh('双屏','Pair')],['trio',zh('三屏','Trio')]];
 if(sample())modes.push(['quad',zh('四格','Grid')]);
 return `<div class="barend">${count}${segment(modes,['a','b'].includes(mode)?'pair':mode,'mode',zh('布局','Layout'))}</div>`
 }
 

function reels(){
 if(!sample())return [['pre',zh('预演','Previs'),'bk02/pre.mp4','pre','Three.js'],['B4',zh('无预演','No previs'),'bk02/B4.mp4','cool','MiniMax H3'],['A4',zh('有预演','With previs'),'bk02/A4.mp4','warm','MiniMax H3']];
 return [['pre',zh('预演视频','Previs clip'),`m/pre${shot}.mp4`,'pre',zh('动作示范','Motion guide')],...['B4','A4','B1','A1'].map(k=>{
  let yes=k[0]==='A',n=+k[1];return [k,yes?zh('有预演','With previs'):zh('无预演','No previs'),`m/${shot}${k}.mp4`,yes?'warm':'cool',zh(`${n} 图参考 + 提示词`+(yes?' + 预演':''),`${n} ref${n===1?'':'s'} + text`+(yes?' + video':''))]
 })]
}
function visibleReels(){
 let all=reels();
 const [p,b,a]=sample()&&amount===1?[all[0],all[3],all[4]]:all;
 return ({left:[p,b],right:[p,a],trio:[p,b,a],quad:[all[2],all[4],all[1],all[3]],a:[all[2],all[4]],b:[all[1],all[3]]})[mode]||[b,a]
}
function reelCard([k,title,file,color,sub],idx){
 let n=k==='pre'?amount:+k.slice(-1);
 const quad=['quad','a','b'].includes(mode)&&sample();
 const cover=`poster="${poster(shot,k,n)}"`;
 if(quad){title+=' · '+zh(`${n} 图参考`,`${n} ref${n==1?'':'s'}`);sub=''}
 const name=zh('单独查看','View clip')+' · '+title;
 return `<article class="reel ${color}"><div class="rhead"><i></i><h2>${title}</h2><span>${sub}</span>${tool('solo:'+idx,'zoom',zh('放大','Enlarge')+' · '+title)}</div><button class="movie" data-do="solo:${idx}" aria-label="${name}"><video playsinline muted preload="auto" disablepictureinpicture data-sync="${k}" ${cover} src="${file}"></video><span>${icon('expand',22)}</span></button></article>`
}
function controls(){
 const t=zh('同步播放','Play together');
 return `<div class="deck">
 ${tool('play','play',t,'playAll',`<b>${t}</b>`)}
 ${tool('restart','loop',zh('从头播放','Play from start'),'ib restart')}
 <output id="now">${tc(frame)}</output>
 <div class="railtime"><input aria-label="${zh('同步进度','Timeline')}" id="seek" type="range" min="0" max="${last()}" value="${frame}"><div class="ticks">${(!sample()?chapters:[cue()]).map(i=>`<i style="left:${100*i/last()}%"></i>`).join('')}</div></div>
 <output id="end">${tc(last()+1)}s</output>
 <div class="stepset">${tool('prev','back',zh('上一帧','Previous frame'))}<span id="counter">F${frame}</span>${tool('next','next',zh('下一帧','Next frame'))}</div>
 <select id="rate" aria-label="${zh('倍速','Playback speed')}">${[0.25,0.5,1,1.5,2].map(v=>`<option ${v===speed?'selected':''} value="${v}">${v}×</option>`).join('')}</select>
 ${tool('audio',sound?'sound':'mute',zh('播放声音','Right audio'))}
 ${tool('loop','repeat',zh('循环','Loop'),'ib'+(repeat?' lit':''))}
 ${tool('fullscreen','full',zh('全屏对比','Fullscreen'))}</div>`
}
function cueText(){
 if(mode==='quad'&&shot==='08')return zh('看单图和四图的取景范围。','Compare framing with one and four drawings.');
 const info={
 '08':amount===1?zh('看画面右侧的手，预演里手臂还在抬。','Watch the rising arm on screen right.'):zh('看画面左侧的手，哪一版先碰到头发？','Which hand reaches the hair first on screen left?'),
 '12B':amount===1?zh('有预演版的伞布已经落到头顶。','The guided canopy is already above her head.'):zh('无预演版还坐着，有预演版已向后躺下。','She is still seated without previs, already reclining with it.'),
 '13':cue()===24?zh('单图加预演时，脸和护目镜出现重影。','With one still and previs, the face and goggles double.'):zh('无预演版还闭着眼，有预演版已经睁眼。','Her eyes are closed without previs and open with it.')
 };
 if(['left','right','a','b'].includes(mode))return ({'08':zh('看她抬手的时机。','Compare the timing of the hand.'),'12B':zh('看她坐下后停了多久。','Watch the pause before she leans back.'),'13':cue()===24?zh('看伞布移开时的脸部轮廓。','Watch the face as the cloth clears.'):zh('看她什么时候睁眼。','When do her eyes open?')})[shot];
 return info[shot]
}
function shotTitles(){return Object.fromEntries([
 ['01','深空','Deep space'],['02','矿物星','Mineral planet'],['03','进入大气','Atmosphere'],['04','爆闪','Flash'],['04W','远景坠落','Freefall'],['05','靴尖','Boots'],['06','空间回切','Space cut'],['07','悬空的手','Loose hand'],['08A','静默','Silence'],['08','双手枕在脑后','Recline'],['09','自动开伞','Canopy opens'],['10','悬吊滑降','Glide'],['11','运矿船离开','Hauler'],['12','触地','Touchdown'],['12B','伞绳后牵','Tug and fall'],['15T','伞布遮挡','Canopy wipe'],['13','抬眼','Reveal'],['14','镜片倒影','Reflection'],['15','两船交会','Two ships'],['08I','右手先动','Right hand'],['08L','左手跟上','Left hand'],['08R','放松微笑','A smile'],['07a','垂手','Loose hand'],['07b','腰包浮起','Tool pouch'],['15Ta','伞布落下','Canopy falls'],['15Tb','遮满画面','Wipe'],['M','人物设定','Character'],...Array.from({length:5},(_,i)=>['V'+(i+1),'宇宙回切 '+(i+1),'Space '+(i+1)])].map(([k,a,b])=>[k,zh(a,b)]))}

function contextBar(){
 if(!sample())return `<div class="context"><b id="clipname"></b><div class="chapters">${[['08',320],['12B',624],['13',793]].map(([id,f])=>`<button data-src="${id}" data-do="jump:${f}">${id} · ${labelName(id)}</button>`).join('')}</div><button class="act" data-do="short" aria-pressed="${short}">${zh('跳过共用分镜','Skip shared panels')}</button></div>`;
 return `<div class="context"><button class="cue" data-do="jump:${cue()}"><strong>F${cue()}</strong>${cueText()}</button><div class="row">${tag(zh('提示词原文','Exact prompt'),'exact:'+shot)}${tag(zh('输入清单','Inputs'),'ledger:'+shot)}${shot==='13'?tag(zh('背景检查','Continuity'),'audit'):''}</div></div>`
}
function review(){
 cancel();cancel=()=>{};
 const cards=visibleReels(),name=sample()?shot+' · '+labelName(shot):zh('S01　全片分镜 · 45 s','S01　Story cut · 45 s');
 const comparePair=cards.length===2&&!['a','b'].includes(mode);
 body.innerHTML=`<section class="review"><div class="topline"><h2>${name}</h2>${options()}<button class="exit" data-do="exit" aria-label="${zh('关闭','Close')}">×</button></div>
 <div class="stage" id="stage"><div class="screens s${cards.length}">${cards.map(reelCard).join('')}</div>
 ${!sample()?'<div class="currentCut"><b id="clipname"></b></div>':''}
 ${controls()}<div id="status" role="status"></div></div>
 ${comparePair?`<div class="pairbar">${segment([['pair',zh('无预演 / 有预演','Without / With')],['left',zh('预演 / 无预演','Previs / Without')],['right',zh('预演 / 有预演','Previs / With')]],mode,'pair',zh('选择对比','Select pair'))}</div>`:''}
 ${sample()&&['quad','a','b'].includes(mode)?`<div class="swapBar"><span>${zh('四图 / 单图','4 vs 1')}</span>${segment([['b',zh('无预演','Without previs')],['a',zh('有预演','With previs')]],mode,'pair',zh('比较参考图数量','Compare references'))}</div>`:''}
 ${contextBar().replace('<b id="clipname"></b>','')}</section>`;
 if(!layer.open)layer.showModal();
 layer.scrollTop=0;
 sync();url()
}
function show(id,count=4,layout='pair',point=null,autoplay=false){
 if(modal.open)modal.close();
 if(!layer.open)boardId=shot;
 shot=id;amount=sample()?count:4;mode=!sample()&&['quad','a','b'].includes(layout)?'pair':layout;
 short=false;fresh=point===null;
 frame=fresh?(sample()?cue():0):clamp(point,0,last());
 review();
 if(autoplay)clock.go()
}
layer.onclose=()=>{
 if(layer.open)return;
 cancel();cancel=()=>{};body.innerHTML='';
 shot=boardId;short=false;url();
};


function sync(){
 const videos=$$('[data-sync]');if(!videos.length)return;
 const start=$('[data-do="play"]'),seek=$('#seek'),status=$('#status'),end=last(),sections=$$('.chapters button');
 let raf=0,playing=false,disposed=false,gen=0,stalled=false;
 function counter(n){
  frame=clamp(n,0,end);seek.value=frame;seek.style.setProperty('--pct',100*frame/end+'%');
  $('#now').textContent=tc(frame);$('#counter').textContent='F'+String(frame).padStart(3,'0');
  if(!sample()){
    const [a,id,l,h]=sourceAt(frame);
    const el=$('#clipname');
    el.textContent=id+' · '+shotTitles()[id]+'　/　'+(h?'H3'+(mode==='trio'||['left','right'].includes(mode)?' + Three.js':''):zh('共用分镜','Shared drawing'));
    el.classList.toggle('hot',!!h);
    sections.forEach(btn=>btn.classList.toggle('current',btn.dataset.src===h))
  }
 }
 const setTime=(v,n)=>{if(v.readyState>=1)v.currentTime=Math.min((n+.2)/24,Math.max(0,v.duration-.01))};
 function jump(n){counter(n);videos.forEach(v=>setTime(v,frame))}
 function audio(){
  let a=videos.length-1;

  videos.forEach((v,i)=>v.muted=!(sound&&i===a));
  let b=$('[data-do="audio"]');b.disabled=a<0;b.innerHTML=icon(sound&&a>=0?'sound':'mute');b.classList.toggle('lit',sound&&a>=0);
  b.title=a<0?zh('原片无声','Silent clips'):zh('声音 · ','Audio · ')+visibleReels()[a][1];b.setAttribute('aria-label',b.title)
 }
 function face(){
  const s=playing?zh('暂停','Pause'):zh('同步播放','Play together');
  start.innerHTML=icon(playing?'pause':'play')+'<b>'+s+'</b>';start.title=s;start.setAttribute('aria-label',s)
 }
 function pause(snap=false){
  gen++;playing=false;stalled=false;cancelAnimationFrame(raf);videos.forEach(v=>v.pause());face();
  if(snap)jump(frame);if(!disposed)url();
 }
 function run(id){
  if(disposed||id!==gen||!playing)return;
  stalled=false;
  Promise.all(videos.map(v=>v.play())).then(()=>{
   if(disposed||id!==gen)return;
   status.textContent='';raf=requestAnimationFrame(poll)
  }).catch(()=>{if(!disposed&&id===gen){pause();status.textContent=zh('未能同步播放，点画面可单独打开。','Sync unavailable. Select a clip to open it.')}})
 }
 function go(restart=false){
  if(disposed)return;
  let reset=restart||fresh||frame>=end;fresh=false;
  if(playing)pause();
  if(reset)jump(short?320:0);else if(short&&!sourceAt(frame)[3])jump(chapters.find(a=>a>frame)??320);else jump(frame);
  playing=true;face();let id=++gen;audio();
  if(!videos.every(v=>v.readyState>=3))status.textContent=zh('正在缓冲…','Buffering…');
  run(id)
 }
 function poll(){
  if(disposed||!playing)return;
  if(stalled){
   if(videos.every(v=>(v.readyState>=3||v.ended)&&!v.seeking)){run(gen);return}
  }else{
   let master=videos[0],t=master.currentTime;
   if(short&&!master.ended&&!sourceAt(clamp(Math.floor(t*24),0,end))[3]){
      let next=chapters.find(a=>a>t*24);
      if(next||repeat){jump(next??320);raf=requestAnimationFrame(poll);return}
      pause();jump(916);url();return
   }
   if(master.ended||t>=(end+1)/24-.002){
    pause();if(repeat)go(true);else{jump(end);url()}return
   }
   if(videos.some(v=>v.readyState<3&&!v.ended&&!v.seeking)){
     videos.forEach(v=>v.pause());stalled=true;status.textContent=zh('正在缓冲…','Buffering…');jump(frame)
   }else{
    for(let v of videos.slice(1)){
     if(!v.seeking&&Math.abs(v.currentTime-t)>.052&&!v.ended)v.currentTime=t
    }
    counter(Math.floor(t*24+.0001))
   }
  }
  raf=requestAnimationFrame(poll)
 }
 function manual(n){fresh=false;pause();jump(n);status.textContent='';url()}
 for(let v of videos){
  v.playbackRate=speed;
  v.onloadedmetadata=()=>{if(!disposed)setTime(v,frame)};
  v.onerror=()=>{if(!disposed){pause();status.innerHTML=zh('片源加载失败。','Clip unavailable. ')+tag(zh('重试','Retry'),'retry')}}
 }
 seek.oninput=()=>manual(+seek.value);
 $('#rate').onchange=e=>{speed=Number(e.target.value);videos.forEach(v=>v.playbackRate=speed)};
 clock={pause:()=>pause(true),go,jump:manual,move:d=>manual(frame+d),toggle:()=>playing?pause(true):go(),
   loop:()=>{repeat=!repeat;$('[data-do="loop"]').classList.toggle('lit',repeat)},audio:()=>{sound=!sound;audio()}};
 jump(frame);audio();
 cancel=()=>{disposed=true;pause();clock=null;videos.forEach(v=>{v.onloadedmetadata=v.onerror=null;v.removeAttribute('src');v.load()})}
}
function exact(id){
 const item=D.new[id];
 const title=`${id} · ${labelName(id)}　/　${zh('提示词原文','Exact prompt')}`;
 pop(title,`<pre lang="zh-CN" id="verbatim">${esc(item.text)}</pre><div class="bar">${tag(zh('复制原文','Copy text'),'copy','pill primary')}${tag(zh('下载 TXT','Save TXT'),'txt')}</div><div class="tiny digest">SHA-256　${item.textSHA}</div>`);
 $('#detail [data-do="txt"]').onclick=()=>{
  let a=document.createElement('a');a.download=`S01-${id}-BK02.txt`;
  a.href=URL.createObjectURL(new Blob([item.text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
const pos=(x,y,w,h)=>`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
function node(x,y,w,h,action,html,style=''){
 let tagName=action?'button':'div';
 return `<${tagName} class="node ${style}" style="${pos(x,y,w,h)}" ${action?`data-do="${action}"`:''}>${html}</${tagName}>`
}
const line=(x,y,u,v,c='')=>{
 const bend=Math.round((x+u)/2);
 return `<g class="${c}"><path d="M${x},${y} C${bend},${y} ${bend},${v} ${u},${v}"/><circle cx="${x}" cy="${y}" r="4"/><path d="M${u-8} ${v-5} L${u} ${v} ${u-8} ${v+5}" class="end"/></g>`
};
function clip(x,y,w,h,cmd,image,title,cls='',video=true){
 const picture=image.endsWith('.mp4')?`<video muted playsinline preload="none" data-preview="${image}"></video>`:`<img src="${image}" alt="" draggable="false" loading="lazy">`;
 return node(x,y,w,h,cmd,`<div>${picture}${icon(video?'play':'zoom',16)}</div><b>${title}</b>`,'mini '+cls)
}
const words=(x,y,w,h,act,name,quote)=>node(x,y,w,h,act,`<b>${icon('txt')}${name}</b><p lang="zh-CN">${esc(quote)}</p>`,'words');
const storyNode=(x,y,w,h)=>words(x,y,w,h,'story',zh('导演口述','Director’s brief'),D.story.slice(3).trim());
const groupTitle=(code,title,cmd,caption)=>`<div class="ghead"><h2><em>${code}</em>${title}</h2>${cmd?`<button class="goto" data-do="${cmd}">${icon('play',15)}${caption}</button>`:''}</div>`;
const rowLabel=(x,y,text)=>`<span class="column" style="left:${x}px;top:${y}px">${text}</span>`;
const modelCard=(x,y,w,h,title,subtitle,extra='')=>node(x,y,w,h,'model',`<small>${subtitle}　↗</small><strong>${title}</strong>${extra}`,'proc');

function renderExperiment(id){
 const d=D.new[id],key=id==='08'?'08R-02':id==='12B'?'12B-03':'13-03';
 let html=groupTitle(id,labelName(id),'show:'+id,zh('同步对比','Compare'));
 html+=rowLabel(0,74,zh('制作设定 · 未单独送模','DESIGN · NOT PASSED SEPARATELY'))+rowLabel(462,74,zh('实际生成','INFERENCE'))+rowLabel(786,74,zh('回片 · MiniMax H3','OUTPUT · MiniMax H3'));
 html+=clip(0,110,180,126,'character','img/M-01.webp',zh('人设参考图','Character ref'),'',false);
 html+=clip(194,110,181,126,'keys:'+id,'img/'+key+'.webp',zh('动作关键帧','Pose timeline'),'',false);
 html+=rowLabel(0,264,zh('实际输入','SUBMITTED INPUTS'));
 html+=node(0,294,375,176,null,`<b>${zh('图像参考','References')} <small>${zh('无帧号','UNTIMED')}</small></b><div class="keygrid">${d.images.map(({id,note},i)=>`<button data-do="still:${id}" title="${en?id:note}"><img alt="${id}" src="img/${id}.webp" draggable="false"><i>${i+1}</i></button>`).join('')}</div>`,'drawings');
 html+=words(0,484,180,130,'exact:'+id,zh('提示词原文','Prompt'),d.text);
 html+=clip(194,484,181,130,'proxy:'+id,poster(id,'pre',4),zh('预演视频','Previs'),'pre');
 html+=node(462,110,235,126,id==='13'?'audit':'ledger:'+id,
 `<small>${id==='13'?'13　/　01 → 02':'BK 02　/　'+id}</small><b>${id==='13'?zh('石块连续性检查','Rock continuity'):zh('输入清单','Input list')} ↗</b>`,'proc inspect');
 html+=modelCard(462,294,235,248,'MiniMax H3','H200  /  REF2VA',`<div class="ports"><span>${zh('同一提示词','Same prompt')}</span><span>${zh('单图 / 四图参考','1 / 4 references')}</span><span>${zh('无预演 / 前五步加入','No video / steps 1–5')}</span></div><small>SEED 42　·　24 FPS</small>`);
 html+=node(462,562,235,52,'trace:'+id,`${zh('采样日志','Sampling logs')}　↗`,'textnode');
 let wires=line(375,370,462,370)+line(375,549,462,482,'pre');
 wires+=`<g><path d="M90 614V619 Q90 630 106 630H392 Q410 630 410 613V446 Q410 429 431 429H462"/><circle cx="90" cy="614" r="4"/><path d="M454 424L462 429L454 434" class="end"/></g>`;
 [4,1].forEach((n,i)=>{
  const y=110+i*259;
  html+=node(786,y,478,245,null,`<div class="groupLine"><b>${refText(n)}</b><button data-do="show:${id}-${n}">${icon('play',14)}${zh('两版对比','Play pair')}</button></div>`,'takegroup');
  ['B','A'].forEach((k,j)=>{
   let key=k+n;
   html+=clip(800+j*228,y+51,222,179,'result:'+id+'-'+key,poster(id,key,n),j?zh('有预演','With previs'):zh('无预演','No previs')+(id==='13'&&n===1?zh(' · 动作参考',' · Motion pick'):''),j?'warm':'cool')
  });
  wires+=line(697,364+i*110,786,y+123,i?'':'warm')
 });
 if(id==='13')html+=node(462,252,235,32,'ab13',zh('无预演 · 单图对四图','No previs · 1 vs 4')+' ↗','quiet');
 return [html,wires]
}
function renderCut(){
 let html=groupTitle('S01',zh('黑发版 · 45 秒分镜剪辑','BK 02 · 45 s story cut'),'show:s01',zh('全片同步对比','Compare full cuts'));
 html+=rowLabel(0,76,'01　'+zh('剧本与设定','DIRECTION'))+rowLabel(338,76,'02　'+zh('MiniMax H3 · 三组回片','MiniMax H3 · 3 PAIRS'))+rowLabel(682,76,'03　'+zh('四图参考 · 同步剪辑','4 REFERENCES · MATCHED CUTS'));
 html+=storyNode(0,111,254,113);
 html+=clip(0,241,254,161,'character','img/M-01.webp',zh('人设参考','Character reference'),'',false);
 let wires=line(254,168,338,158)+line(254,168,338,257)+line(254,168,338,355);
 cases.slice(1).forEach((id,i)=>{
 let y=111+101*i;
 html+=node(338,y,245,89,'pick:'+id,`<img draggable="false" src="${poster(id,'A4',4)}" alt=""><span><small>${id}　↗</small><b>${labelName(id)}</b></span>`,'step');
 });
 html+=node(682,111,582,291,null,`<div class="groupLine"><b>${zh('全片','Full cut')}　<small>45 s</small></b><button data-do="show:s01-4-trio">${icon('film',16)}${zh('加看预演','Include previs')}</button></div>`,'takegroup');
 for(let i=0;i<2;i++){
  const k=i?'A4':'B4';
  html+=clip(698+279*i,161,270,191,'soloFilm:'+k,poster('13',k,4),i?zh('有预演','With previs'):zh('无预演','No previs'),i?'warm':'cool');
 }
 html+=node(699,360,548,34,'plan',zh('15.5 秒 H3　＋　29.5 秒共用分镜','15.5 s H3　+　29.5 s shared boards')+'　↗','quiet summary');
 wires+=line(583,156,682,225,'warm')+line(583,257,682,257,'warm')+line(583,357,682,290,'warm');
 html+=rowLabel(0,433,zh('动作关键帧　/　26 镜 · 54 张','KEYFRAMES　/　26 SHOTS · 54 DRAWINGS'));
 html+=node(810,421,454,39,'plan',`<i></i> ${zh('常规分镜','Drawing')}　<i class="hot"></i> ${zh('已剪入 H3','H3 cut')}　　${zh('逐镜表','Shot list')} ↗`,'quiet legendShot');
 html+=`<div class="storyStrip">${tracks.map(([f,id,len,h])=>{
 const key=D.stills[id][0][0];
 return `<button data-do="cut:${id}" class="${h?'active':''}" title="${shotTitles()[id]} · ${tc(f)}s"><img src="img/${key}.webp" draggable="false" alt=""><span>${id}</span></button>`
 }).join('')}</div>`;
 return [html,wires]
}


function flow(){
 const tabs=ribbon(true);
 return `<section class="canvasPage"><div class="topline">${tabs}<button class="act" data-do="promptList">${icon('txt')}${zh('提示词','Prompts')}</button><button class="act mobilePlay" data-do="active">${icon("play")}${zh("同步对比","Compare")}</button></div>
 <div class="plot" id="plot" tabindex="0" aria-label="${zh('流程画板，可拖动和缩放','Workflow canvas. Drag or zoom.')}"><div id="plane">${diagramIds.map((id,i)=>{
   const [x,y]=origin(i),[html,wires]=id==='s01'?renderCut():renderExperiment(id);
   return `<section class="group" data-group="${id}" style="${pos(x,y,1264,630)}"><svg class="pipes" width="1264" height="630" viewBox="0 0 1264 630" aria-hidden="true">${wires}</svg>${html}</section>`
 }).join('')}</div></div>
 <div class="zoomPad">${tool('out','minus',zh('缩小','Zoom out'))}<button id="ratio" data-do="actual">100%</button>${tool('in','plus',zh('放大','Zoom in'))}${tool('fit','loc',zh('居中当前镜头','Fit shot'))}<button data-do="map">${zh('全图','All')}</button></div></section>`
}
function wireCanvas(){
 const plot=$('#plot');if(!plot)return;
 const plane=$('#plane'),points=new Map();let z=1,x=0,y=0,dist=0,drag=false,p0,block=false;
 function draw(){
  plane.style.transform=`translate3d(${x}px,${y}px,0) scale(${z})`;
  plot.style.backgroundSize=`${(z<.5?100:25)*z}px ${(z<.5?100:25)*z}px`;plot.style.backgroundPosition=`${x}px ${y}px`;
  $('#ratio').textContent=Math.round(z*100)+'%';
 }
 function fit(all=false){
  plot.scrollTop=plot.scrollLeft=0;
  const [u,v]=all?[0,0]:origin(diagramIds.indexOf(shot)),w=all?2904:1264,h=all?1446:630;
  z=Math.min(1.45,(plot.clientWidth-(plot.clientWidth<650?18:38))/w,(plot.clientHeight-75)/h);
  if(!all&&plot.clientWidth<650)z=Math.max(z,.23);
  x=(plot.clientWidth-w*z)/2-u*z;y=(plot.clientHeight-40-h*z)/2-v*z;draw()
 }
 function zoom(n,a=plot.clientWidth/2,b=plot.clientHeight/2){
  let k=clamp(n,.045,3.8)/z;z*=k;x=a-(a-x)*k;y=b-(b-y)*k;draw()
 }
 function pick(id){
  shot=boardId=id;fresh=true;frame=cue();url();
  $$('.ribbon button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.do==='pick:'+shot));
  fit()
 }
 plot.addEventListener('focusin',e=>{if(!e.target.matches('button:focus-visible'))return;let g=e.target.closest('.group');if(!g)return;let box=e.target.getBoundingClientRect(),b=plot.getBoundingClientRect();if(box.top<b.top||box.bottom>b.bottom||box.left<0||box.right>b.right)pick(g.dataset.group)});
 plot.onwheel=e=>{e.preventDefault();const b=plot.getBoundingClientRect();
  if(e.shiftKey){x-=e.deltaY+e.deltaX;draw()}else zoom(z*Math.exp(-clamp(e.deltaY,-200,200)*.0018),e.clientX-b.left,e.clientY-b.top)
 };
 const midpoint=()=>{let [a,b]=points.values();if(!b)b=a;return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]};
 plot.onpointerdown=e=>{
  if(e.button!==0)return;block=false;points.set(e.pointerId,[e.clientX,e.clientY]);p0=midpoint();dist=p0[2];drag=points.size>1;
  if(e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId)
 };
 plot.onpointermove=e=>{
  if(!points.has(e.pointerId))return;points.set(e.pointerId,[e.clientX,e.clientY]);
  let p=midpoint(),dx=p[0]-p0[0],dy=p[1]-p0[1];
  if(!drag&&Math.hypot(dx,dy)<5)return;
  drag=true;block=true;plot.classList.add('drag');x+=dx;y+=dy;
  if(p[2]&&dist){const b=plot.getBoundingClientRect();zoom(z*p[2]/dist,p[0]-b.left,p[1]-b.top)}else draw();
  p0=p;dist=p[2]
 };
 plot.onpointerup=plot.onpointercancel=e=>{points.delete(e.pointerId);if(points.size){p0=midpoint();dist=0}else plot.classList.remove('drag')};
 plot.addEventListener('click',e=>{if(block&&e.detail){e.stopPropagation();block=false}},{capture:true});
 plot.ondblclick=e=>{if(!e.target.closest('button')){const g=e.target.closest('.group');g?pick(g.dataset.group):fit()}};
 plot.onkeydown=e=>{if(e.key==='+'||e.key==='=')zoom(z*1.24);else if(e.key==='-')zoom(z/1.24);else if(e.key==='0')fit();else if(e.key.startsWith('Arrow')){e.preventDefault();x+=e.key==='ArrowLeft'?80:e.key==='ArrowRight'?-80:0;y+=e.key==='ArrowUp'?80:e.key==='ArrowDown'?-80:0;draw()}};
 stage={fit,zoom:i=>zoom(i===0?1:i>0?z*1.28:z/1.28),pick};
 const ro=new ResizeObserver(()=>fit());ro.observe(plot);fit();
 releaseBoard=()=>{ro.disconnect();stage=null;releaseBoard=null}
}


function pop(title,html){
 clock?.pause();detail.innerHTML='<h2>'+title+'</h2>'+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function watch(name,url,t=0){
 pop(name,'<video class="watch" controls playsinline preload="auto" src="'+url+'"></video><div class="bar">'+ext(zh('单独打开','Open video'),url)+'</div>');
 let el=$('#detail video');el.currentTime=t;el.play().catch(()=>{})
}
function notify(t){let a=$('#toast');a.textContent=t;a.className='show';clearTimeout(notify.wait);notify.wait=setTimeout(()=>a.className='',2000)}
async function copyText(t,btn){
 let saved=btn.innerHTML;
 try{await navigator.clipboard.writeText(t)}catch(e){let box=document.createElement('textarea');(modal.open?detail:document.body).append(box);box.value=t;box.select();document.execCommand('copy');box.remove()}
 btn.textContent=zh('已复制','Copied');setTimeout(()=>btn.innerHTML=saved,1300)
}

function models(){
 pop(zh('MiniMax H3 · 本轮生成','MiniMax H3 · Current experiment'),
 '<div class="datasheet"><div class="panel"><div class="label">01　/　SELF-HOSTED</div><h2>MiniMax-H3 · Ref2VA</h2><p>'+zh('这一轮四组全部在 RunPod 的单张 H200 上运行。按 CodeVideoModel 的清单下载约 210 GB 的官方公开权重与配套组件，逐文件核对哈希。使用自写的多图采样程序。','All four new conditions ran on one RunPod H200. About 210 GB of public model weights and components were verified against the CodeVideoModel manifest. A custom runner accepts multiple stills.')+'</p><p>960 × 544　·　24 fps　·　124 '+zh('帧','frames')+'<br>PyTorch 2.7.1+cu126　·　BF16<br>Diffusers 0.40.0.dev0　·　Transformers 5.12.1</p><div class="row">'+ext('H3 · 42ed227',weightsURL)+ext('CodeVideoModel · 404e03d',codeURL)+ext(zh('本轮采样源码','Sampling code'),'./sampler.txt')+'</div></div>'+
 '<div class="panel"><div class="label">02　/　INPUTS</div><h2>'+zh('图像参考 ≠ 关键帧','References ≠ keyframes')+'</h2><p>'+zh('本轮将分镜图作为图像参考，未单独送人设图，也未绑定动作帧。黑发版三组使用同一套公开权重。','The boards were encoded as references. No separate character sheets or timed keyframes were supplied. All three sets use the same public weights.')+'</p>'+tag(zh('输入清单','Input list'),'ledger:'+(sample()?shot:'13'))+'</div></div>'+
 '<div class="rule"><h3>'+zh('多图参考','How image references work')+'</h3><p>'+zh('本轮用四张独立的 APISR 原画，1600 × 900 的源图按模型网格归一到 1376 × 768。四张图的顺序和文字一起给出动作意图。中间画面没有锁在指定的时间点。','Ref2VA supports up to nine images. Each source drawing was normalized from 1600 × 900 to 1376 × 768. We passed four individual APISR drawings in order. Intermediate poses have no fixed timestamps.')+'</p>'+
 '<p>'+zh('每条采样 20 步。A 前五步加入一条无声预演，第六步切到 B 的图文条件，沿用前五步留下的生成状态。B 全程无预演。步骤与播放帧号相互独立。每格只测一个种子，无法推断最佳撤控步数。','All runs use 20 updates. A receives silent previs for updates 1–5, then continues from its current state using the image and text context shared with B. B receives no video. Updates are independent of playback frames. One seed cannot establish an optimal cutoff.')+'</p><div class="row">'+ext('MiniMax H3',h3URL)+ext('APISR','https://github.com/Kiteretsu77/APISR')+'</div></div>')
}
function logs(shot){
 let x=D.new[shot].logged;
 pop(shot+'　/　'+zh('真实采样记录','Inference trace'),'<p>'+zh('A 有预演，B 无预演。数字为原画数量。每格为参考行数。第 6 次以后，A、B 的条件行数相同。单击列名打开该次推理的 JSON。','A uses previs, B does not. The number is the drawing count. Each cell shows reference rows passed to the model. A and B match from step 6 onward. Open a column header for the original run log.')+'</p><div class="wide"><table><thead><tr><th>STEP</th>'+['A4','B4','A1','B1'].map(k=>'<td><a target="_blank" rel="noopener" href="log/'+shot+k+'.json">'+k+' ↗</a></td>').join('')+'</tr></thead><tbody>'+x.A4.rows.map((_,i)=>'<tr><td>'+(i+1)+'</td>'+['A4','B4','A1','B1'].map(k=>'<td style="color:'+(k[0]==='A'&&i<5?'var(--gold)':'inherit')+'">'+x[k].rows[i]+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><div class="tiny">VIDEO NOISE SHA-256　'+x.A4.noise+'</div>')
}
function still(id){
 let pic=Object.values(D.new).flatMap(x=>x.images).find(x=>x.id===id),info=Object.values(D.stills).flat().find(p=>p[0]===id);
 pop(id+'　/　'+(en?'APISR keyframe':esc(info[1])),'<img alt="'+id+'" src="'+(pic?'raw/'+id+'.png':'img/'+id+'.webp')+'"><div class="bar">'+(pic?ext(zh('原始 PNG · 1600 × 900','Source PNG · 1600 × 900'),'raw/'+id+'.png'):'<span class="muted">'+zh('审片预览 · WebP','Review proxy · WebP')+'</span>')+tag('APISR ×2','ap')+'</div>'+(pic?'<div class="tiny">SHA-256　'+pic.sha256+'</div>':''))
}



function tiles(items){
 return `<div class="tileGrid">${items.map(([id,note,time])=>`<button data-do="still:${id}"><img src="img/${id}.webp" alt="${id}"><span>${id} ${time!==undefined?`　·　${time}`:''}</span><p>${en?'':esc(note)}</p></button>`).join('')}</div>`
}
function character(){
 pop(zh('人设参考图','Character references'),`<p>${zh('用于核对眼型、发型和服装。四张人设图均未作为独立参考送入本轮 H3。','Appearance, hair and costume. None of these design sheets was separately submitted to H3.')}</p>${tiles(D.stills.M)}`)
}
const cutsFor=id=>D.plan.cuts.filter(c=>c.take===id);
function keys(id){
 const rows=cutsFor(id).flatMap(c=>c.poses.map(p=>[p.panel,p.action,'F'+(p.frame-c.first+c.offset)]));
 pop(id+'　/　'+zh('动作关键帧','Pose timeline'),`<p>${zh('帧号是这次剪辑的动作设计，按单镜 24 fps 计。本轮 H3 没有绑定关键帧。','Frame targets are editorial notes for this shot at 24 fps. No keyframe targets were passed to H3.')}</p>${tiles(rows)}
 <div class="row">${tag(zh('实际输入','Submitted inputs'),'ledger:'+id)}${tag(zh('看预演','Previs'),'proxy:'+id)}${id==='13'?tag(zh('背景检查','Continuity'),'audit'):''}</div>`)
}
function ledger(id){
 let row=D.new[id].images.map(({id,note})=>[id,note]);
 pop(id+'　/　'+zh('实际输入','Submitted inputs'),`<p>${zh('单图组只送图 1，四图组按下方顺序送图。没有帧号或时刻约束。','The single-reference run used only image 1. The four-reference run used these in order. None had a target time.')}</p>${tiles(row)}
 <div class="ruleline"><b>${zh('人设图','Design sheets')}</b><span>0</span><b>${zh('绑定关键帧','Timed keys')}</b><span>0</span><b>${zh('预演','Previs')}</b><span>A · 1–5 / B · 0</span></div>
 <div class="bar">${tag(zh('提示词原文','Prompt'),'exact:'+id)}${tag(zh('人设参考图','Character'),'character')}${tag(zh('动作关键帧','Key poses'),'keys:'+id)}${tag(zh('采样日志','Log'),'trace:'+id)}${ext(zh('采样代码','Sampler'),'sampler.txt')}</div>`)
}
function plan(){
 pop(zh('S01　/　逐镜表','S01　/　Shot list'),`<div class="bar">${tag(zh('导演口述','Brief'),'story')}${tag(zh('人设参考','Character'),'character')}${ext('JSON','s01.json')}</div>
 <p>${zh('共用分镜 29.5 秒。08、12B、13 使用四图参考的回片，共 15.5 秒。三版共用新做的环境音，单镜保留模型原声。','29.5 s of shared drawings and 15.5 s of matched four-reference takes. All cuts use identical new sound design. Single takes keep their own audio.')}</p>
 ${D.plan.cuts.map(c=>`<button class="cutrow" data-do="cut:${c.shot}"><img src="img/${c.poses[0].panel}.webp" alt=""><small>${tc(c.first)}s</small><em>${c.shot}</em><b>${shotTitles()[c.shot]}</b><span>${c.take?'H3':zh('分镜','Board')}</span></button>`).join('')}`)
}
function cut(id){
 const c=D.plan.cuts.find(c=>c.shot===id),idx=D.plan.cuts.indexOf(c),prev=D.plan.cuts[idx-1],next=D.plan.cuts[idx+1];
 const cards=c.poses.map(p=>[p.panel,p.action,tc(p.frame)+'s']);
 pop(id+'　'+shotTitles()[id],`<div class="bar"><span>${tc(c.first)} – ${tc(c.first+c.frames)} s　·　${c.take?'MiniMax H3 / '+c.take:zh('共用分镜','Shared storyboard')}</span>${tag(zh('从这里播放','Play from here'),'seekCut:'+c.first,'pill primary')}</div>
 <p>${c.take?zh('动作关键帧为剪辑设计，未绑定模型时间。','Editorial timing. No timed inputs.'):zh('本段使用分镜原画，暂无黑发版模型回片。','Storyboard drawings. No BK 02 model take for this shot.')}</p>
 ${tiles(cards)}
 <div class="bar">${prev?tag('← '+prev.shot,'cut:'+prev.shot):''}${tag(zh('逐镜表','Shot list'),'plan')}${c.take?tag(zh('提示词原文','Prompt'),'exact:'+c.take)+tag(zh('实际输入','Submitted inputs'),'ledger:'+c.take):''}${next?tag(next.shot+' →','cut:'+next.shot):''}</div>`)
}
function audit(){
 pop(zh('13　/　背景连续性','13　/　Continuity check'),`<div class="auditBar">${segment([['13-01','01'],['13-02','02'],['13-03','03'],['13-05','05']],'13-01','check',zh('选择原图','Reference'))}<button class="act" data-do="flip">${zh('按住对照 02','Hold to see 02')}</button></div>
 <div class="auditPhoto"><img src="img/13-01.webp" alt="13-01" id="checkImage"><i class="ring one">A</i><i class="ring two">B</i><strong id="checkId">13-01</strong></div>
 <p>${zh('01 → 02　护目镜宽度接近。左上大石 A 变小，左下石块 B 大小变化很小。','01 → 02　Goggles keep a similar width. Rock A shrinks while rock B stays about the same size.')}</p>
 <p>${zh('下一轮先固定月面和推镜轨迹，再画人物、伞布。只替换背景，保留原提示词、种子和无预演设置，复测四图。','Next test: lock the ground and camera path. Repeat the four-reference run with only the background corrected, holding prompt, seed and no-previs setting fixed.')}</p>
 <div class="bar">${tag(zh('单图 / 四图 · 无预演','1 vs 4 · No previs'),'ab13')}${tag(zh('人设参考','Character'),'character')}${tag(zh('输入清单','Inputs'),'ledger:13')}</div>`);
 const flip=$('[data-do="flip"]');
 const start=e=>{if(e.type==='pointerdown')flip.setPointerCapture(e.pointerId);checkFrame('13-02',true)};
 const end=()=>{if($('#checkImage'))checkFrame($('#detail [aria-pressed=true]').dataset.do.split(':')[1])};
 flip.onpointerdown=start;flip.onpointercancel=flip.onpointerup=flip.onblur=end;
 flip.onkeydown=e=>{if(e.key===' '||e.key==='Enter')start(e)};flip.onkeyup=end
}
function checkFrame(id,transient=false){
 const im=$('#checkImage');im.src='img/'+id+'.webp';im.alt=id;$('#checkId').textContent=id;
 $('.auditPhoto').dataset.id=id;
 if(!transient)$$('.auditBar .segment button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do==='check:'+id))
}
function promptList(){
 pop(zh('提示词原文','Verbatim prompts'),cases.slice(1).map(id=>`<button class="cutrow" data-do="exact:${id}"><img src="${poster(id,'A4',4)}" alt=""><em>${id}</em><b>${labelName(id)}</b><span>TXT ↗</span></button>`).join('')+`<div class="bar">${tag(zh('导演口述','Original brief'),'story')}${ext(zh('输入与时间表','Inputs & edit'),'s01.json')}</div>`)
}



function url(){
 const u=new URL(location.href);u.search='';u.hash='flow';
 if(en)u.searchParams.set('lang','en');
 if(shot!=='s01')u.searchParams.set('shot',shot);
 if(layer.open){
  u.searchParams.set('play','1');
  if(mode!=='pair')u.searchParams.set('set',mode);
  if(amount===1)u.searchParams.set('n','1');
  if(!fresh)u.searchParams.set('f',frame);
 }
 history.replaceState(null,'',u.href)
}
function render(){
 releaseBoard?.();document.documentElement.lang=en?'en':'zh-CN';$('#lang').textContent=zh('EN','中文');
 $('#project').innerHTML=zh('逃逸速度','Escape Velocity')+' <span>S01</span>';
 const l=zh('复制链接','Copy link');$('#link').setAttribute('aria-label',l);$('#link').title=l;
 view.innerHTML=flow();wireCanvas();url()
}


function action(node){
 const [cmd,k]=node.dataset.do.split(':');
 switch(cmd){

 case 'show':{let [id,c='4',m='pair']=k.split('-');return show(id,+c,m,null,true)}
 case 'exit':return layer.close()
 case 'active':return show(shot,4,'pair',null,true)
 case 'pick':return stage.pick(k)
 case 'plan':return plan()
 case 'cut':return cut(k)
 case 'seekCut':return show('s01',4,'pair',+k,true)
 case 'soloFilm':return watch('S01　/　'+(k==='B4'?zh('无预演','No previs'):zh('有预演','With previs'))+' · '+zh('分镜剪辑','Story cut'),'bk02/'+k+'.mp4')
 case 'ledger':return ledger(k)
 case 'character':return character()
 case 'keys':return keys(k)
 case 'audit':return audit()
 case 'check':return checkFrame(k)
 case 'ab13':return show('13',1,'b',null,true)
 case 'short':short=!short;node.setAttribute('aria-pressed',short);clock.go(true);return
 case 'exact':return exact(k)
 case 'promptList':return promptList()
 case 'mode':case 'pair':mode=k;if(fresh)frame=sample()?cue():0;return review()
 case 'amount':amount=+k;if(fresh)frame=cue();return review()
 case 'story':return pop(zh('导演口述','Original direction'),'<pre id="verbatim" lang="zh-CN">'+esc(D.story)+'</pre>'+tag(zh('复制原文','Copy text'),'copy'))

  case 'fit':return stage.fit()
  case 'map':return stage.fit(true)
  case 'actual':return stage.zoom(0)
  case 'in':case 'out':return stage.zoom(cmd==='in'?1:-1)
  case 'play':return clock.toggle()
  case 'restart':return clock.go(true)
  case 'audio':return clock.audio()
  case 'jump':return clock.jump(+k)
  case 'retry':return review()
  case 'prev':case 'next':return clock.move(cmd==='prev'?-1:1)
  case 'loop':return clock.loop()
  case 'fullscreen':{
   if(document.fullscreenElement)return document.exitFullscreen();
   const s=$('#stage'),fallback=()=>s.classList.toggle('large');
   if(s.requestFullscreen)s.requestFullscreen().catch(fallback);else fallback();return
  }
  case 'solo':{
   const [,t,u,,sub]=visibleReels()[+k];
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   return watch(`${t}　·　${sub}`,u,frame===last()?0:frame/24)
  }
  case 'proxy':return watch(`${k} · Three.js`,'m/pre'+k+'.mp4')
  case 'result':{
   const [id,c]=k.split('-');return watch(`${id}　·　`+(c[0]==='A'?zh('有预演','With previs'):zh('无预演','No previs'))+'　·　'+c[1]+zh(' 图参考',' still(s)'),`m/${id}${c}.mp4`)
  }
  case 'trace':return logs(k)
  case 'model':return models()
  case 'copy':return copyText($('#verbatim').textContent,node)
  case 'still':return still(k)
  case 'ap':return pop(zh('原画处理','Drawing preparation'),`<p>APISR 2× RRDB　·　800 × 450 → 1600 × 900</p><p class="tiny digest">SHA-256　${D.new['13'].images[0].weight_sha256}</p>`)
 }
}
document.addEventListener('click',ev=>{const n=ev.target.closest('button[data-do]');if(n)action(n)});
modal.onclose=()=>{if(!modal.open)detail.innerHTML=''};
for(let el of [modal,layer])el.addEventListener('click',ev=>{if(ev.target===el){let r=el.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)el.close()}});
document.addEventListener('keydown',ev=>{
 if(!clock||modal.open||ev.target.matches('input,select,video')||!['ArrowLeft','ArrowRight',' '].includes(ev.key))return;
 if(ev.key===' '&&ev.target.matches('button')&&!ev.target.closest('.deck'))return;
 ev.preventDefault();if(ev.key===' ')clock.toggle();else clock.move(ev.key==='ArrowLeft'?-1:1)
});
$('#lang').onclick=()=>{en=!en;render()};
$('#link').onclick=()=>{url();copyText(location.href,$('#link'));notify(zh('链接已复制','Link copied'))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clock?.pause()});
Promise.all(['data.json','s01.json'].map(path=>fetch(path).then(r=>{if(!r.ok)throw Error(path);return r.json()}))).then(([d,plan])=>{
 D={...d,plan};
 const opening=q.has('play')||location.hash==='#compare'&&q.has('shot');
 render();
 if(opening)show(shot,amount,mode,q.has('f')?Math.floor(+q.get('f')||0):null);
 else if(q.get('inspect')==='13')audit()
}).catch(e=>{console.error(e);view.innerHTML='<div class="loading"><button onclick="location.reload()">↻ '+zh('重新加载','Reload')+'</button></div>'});