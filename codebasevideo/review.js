"use strict";
let zh=(cn,eg)=>en?eg:cn, esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ico='　↗',tag=(label,act,cls='small')=>'<button class="'+cls+'" data-do="'+act+'">'+label+'</button>',tab=(label,act,selected)=>tag(label,act,selected?'on':''),ext=(label,a)=>'<a class="small" href="'+a+'" target="_blank" rel="noopener">'+label+' ↗</a>';
const codeURL='https://github.com/code-video-model/CodeVideoModel/tree/404e03d67c2977b441622ce94411470bb84984a8',weightsURL='https://huggingface.co/MiniMaxAI/MiniMax-H3/tree/42ed227ee7df40d41602854ae760620d6eb651fe',h3URL='https://github.com/MiniMax-AI/MiniMax-H3',apiURL='https://platform.minimax.cn/docs/api-reference/video-generation-v2-create';

function heading(k,h,d,right=''){return '<div class="title"><div><div class="kicker">'+k+'</div><h1>'+h+'</h1><p>'+d+'</p></div>'+right+'</div>'}

function thumbs(items,style='thumbs'){return '<div class="'+style+'">'+items.map(x=>'<button class="key" data-do="still:'+x[0]+'"><img loading="lazy" alt="'+x[0]+'" src="img/'+x[0]+'.webp"><b>'+x[0]+'</b>'+(style!=='thumbs'&&!en?'<span>'+x[1]+'</span>':'')+'</button>').join('')+'</div>'}

const revisions="她双手背过去那段应该体现出她的悠闲  应该是正面视角    首先她一开始没双手背过去  之后她才背过去  每次切镜 对准她她的镜头点位应该不一样  体现失衡中的平稳感  ——她早就预料到自己这次升空要失败\n\n她掉下来是面对星空 背对地球  所以我们摄像机俯视她 拍到的应该是迅速靠近的星球地表而不是星空\n\n保持悠闲，自动开伞把她从仰躺带到坐姿悬吊，腿晚半拍摆下\n\n大拇指的位置，  掌心掌背， 如果你实在理解不了，就不要给手建模。 一切交给视频模型， minimax这样的。\n\n主要是 人习惯是掌心托脑后 而不是掌背\n\n站稳半拍，被还在飘的伞往后一带，坐倒再躺下\n\n她扑腾出降落伞之后 她一边喘气一边看向天空 镜头慢慢推进到她的护目镜 镜子上是远去的飞船 然后直接丝滑切镜到真实宇宙里 真实宇宙的另一个飞船来了 是公司的物资船\n\n文字是最重要的，我的文字设计，镜头设计是最重要的， 你要整理我的镜头设计， 用我给你的裸文字和我们的改进一起 归纳我们的设计， 然后 参考视频可以是5采样步甚至更少";

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const view=$('#view'),modal=$('#drawer'),detail=$('#detail'),q=new URLSearchParams(location.search);
const pages=['compare','flow','shots','archive'], cases=['30','08','12B','13'];
const pairs=['01A','05A','08','09','12','12B','15T','13','14','15'];
const past=['01A','04','05A','08','09','11','12','12B','15T','13','14','15','15B'];
const legacy=id=>id.startsWith('old-'), voiced=['04','11','15B'];
const valid=id=>cases.includes(id)||(id?.startsWith('old-')&&past.includes(id.slice(4)));
const choose=(a,b,c)=>a.includes(b)?b:c;
let D,en=q.get('lang')==='en',page=choose(pages,location.hash.slice(1),'compare'),
shot=valid(q.get('shot'))?q.get('shot'):'13',hist=choose(past,q.get('hist'),'08'),
version=choose([0,1,2],Number(q.get('ver')),0),at='08',board='08I',clock=null,archiveFilm='mix',cancel=()=>{};
let amount=q.get('set')==='one'||q.get('n')==='1'?1:4;
let mode=choose(['trio','quad','left','right','a','b'],q.get('set'),'pair');
let speed=1,repeat=true,sound=false,frame=0,fresh=!q.has('f'),stage=null,releaseBoard=null;
const sample=()=>cases.slice(1).includes(shot);
const labelName=id=>({
 '30':zh('30 秒首剪','30s cut'),'08':zh('空中枕手','Freefall'),'12B':zh('落地坐倒','Landing'),'13':zh('掀布抬眼','Reveal'),
 '01A':zh('进入大气','Descent'),'04':zh('爆闪','Flash'),'05A':zh('开始下坠','Tumble'),'09':zh('开伞','Canopy'),'11':zh('运矿船','Hauler'),
 '12':zh('触地','Touchdown'),'15T':zh('伞布落下','Canopy wipe'),'14':zh('镜片倒影','Reflection'),'15':zh('太空交会','Orbit'),'15B':zh('物资船','Supply ship')
})[id]||id;
const cueFor=(id,n)=>({'30':540,'08':n===1?76:24,'12B':87,'13':n===1?24:57})[id]??0;
const cue=()=>cueFor(shot,['quad','a','b'].includes(mode)&&shot==='13'?1:amount);
const last=()=>shot==='30'?719:123;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tc=n=>(n/24).toFixed(2).padStart(5,'0');
const poster=(id,k,n)=>'stops/'+(id==='30'?k:k==='pre'?'pre'+id:id+k)+'-'+cueFor(id,n)+'.webp';
const tracks=[
  [0,'01','01A'],[30,'02','01A'],[54,'03','01A'],[78,'04','04'],[114,'04W','05A'],[133,'05','05A'],[151,'06','01A'],[161,'07','05A'],[176,'08I','08'],[190,'08A','01A'],[196,'08','08'],[240,'09','09'],[301,'10','09'],[324,'11','11'],[372,'12','12'],[396,'12B','12B'],[449,'15T','15T'],[494,'13','13'],[581,'14','14'],[630,'15','15']
];
const sourceAt=n=>[...tracks].reverse().find(t=>n>=t[0]);
const chapters=[0,78,114,196,240,324,396,494,581,630];
const icon=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${({
 play:'<path fill="currentColor" d="M6 4L20 12L6 20Z"/>',pause:'<path stroke-width="4" d="M8 5V19M16 5V19"/>',back:'<path d="M5 5V19M18 5L9 12L18 19Z"/>',next:'<path d="M19 5V19M6 5L15 12L6 19Z"/>',expand:'<path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',repeat:'<path d="M3 11V9Q3 5 7 5H20L17 2M20 5L17 8M21 13V15Q21 19 17 19H4L7 16M4 19L7 22"/>',loop:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>',loc:'<path d="M12 2V6M12 18V22M2 12H6M18 12H22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1"/>',
 full:'<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/>',zoom:'<circle cx="10" cy="10" r="6.5"/><path d="M15 15L21 21M7 10H13M10 7V13"/>',arrow:'<path d="M4 12H20M14 6L20 12L14 18"/>',plus:'<path d="M5 12H19M12 5V19"/>',minus:'<path d="M5 12H19"/>',txt:'<path d="M5 3H15L19 7V21H5Z M14 3V8H19M9 12H15M9 16H15"/>',graph:'<rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M8 12H12V5H16M12 12V19H16"/>',mute:'<path d="M3 9H7L12 5V19L7 15H3ZM17 10L22 15M17 15L22 10"/>',sound:'<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18"/>',film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9L15 12L10 15Z"/>'
})[k]}</svg>`;
function tool(cmd,i,name,cls='ib',body=''){return `<button type="button" data-do="${cmd}" class="${cls}" title="${name}" aria-label="${name}">${icon(i)}${body}</button>`}
function segment(data,selected,key,name){
 return `<div class="segment" role="group" aria-label="${name}">${data.map(([v,l])=>`<button data-do="${key}:${v}" aria-pressed="${selected==v}">${l}</button>`).join('')}</div>`
}
function ribbon(onCanvas=false){
 return `<div class="ribbon" aria-label="${zh('镜头','Shots')}">${cases.map(id=>`<button data-do="pick:${id}" aria-pressed="${shot===id}"><img src="${poster(id,id==='30'?'g30':'A4',4)}" alt=""><span>${id==='30'?'':`<small>${id}</small>`}${labelName(id)}</span></button>`).join('')}</div>`+
 (onCanvas||legacy(shot)?`<select class="oldlist" aria-label="${zh('第一轮镜头','First round')}" id="oldList"><option value="">${zh('早期镜头','First round')}</option>${past.map(i=>`<option value="old-${i}" ${shot==='old-'+i?'selected':''}>${i} · ${labelName(i)}</option>`).join('')}</select>`:'')
}
function options(){
 if(shot==='30')return '';
 const count=sample()&&!['a','b','quad'].includes(mode)?segment([[4,zh('四张原画','4 stills')],[1,zh('单张原画','1 still')]],amount,'amount',zh('参考图','References')):'';
 const modes=[['pair',zh('双屏','Pair')],['trio',zh('三屏','Trio')]];
 if(sample())modes.push(['quad',zh('四格','Grid')]);
 return `<div class="barend">${count}${segment(modes,['a','b'].includes(mode)?'pair':mode,'mode',zh('布局','Layout'))}</div>`
}
function reels(){
 if(shot==='30')return [['p30',zh('预演剪辑','Previs cut'),'film/p30.mp4','pre',zh('早期版本','Early edit')],['g30',zh('生成剪辑','Generated cut'),'film/g30.mp4','warm','MiniMax H3']];
 if(legacy(shot)){
   const id=shot.slice(4);return [['pre',zh('预演视频','Previs'),`old/${id}pre.mp4`,'pre','Three.js'],['B',zh('无预演','No previs'),`old/${id}B.mp4`,'cool','MiniMax API'],['A',zh('有预演','With previs'),`old/${id}A.mp4`,'warm','RunPod H3']]
 }
 return [['pre',zh('预演视频','Previs clip'),`m/pre${shot}.mp4`,'pre',zh('动作示范','Motion guide')],...['B4','A4','B1','A1'].map(k=>{
  let yes=k[0]==='A',n=+k[1];return [k,yes?zh('有预演','With previs'):zh('无预演','No previs'),`m/${shot}${k}.mp4`,yes?'warm':'cool',zh(`${n} 张原画 + 提示词`+(yes?' + 预演':''),`${n} still${n===1?'':'s'} + text`+(yes?' + video':''))]
 })]
}
function visibleReels(){
 let all=reels();if(shot==='30')return all;
 const [p,b,a]=sample()&&amount===1?[all[0],all[3],all[4]]:all;
 return ({left:[p,b],right:[p,a],trio:[p,b,a],quad:[all[2],all[4],all[1],all[3]],a:[all[2],all[4]],b:[all[1],all[3]]})[mode]||[b,a]
}
function reelCard([k,title,file,color,sub],idx){
 let n=k==='pre'?amount:+k.slice(-1);
 const quad=['quad','a','b'].includes(mode)&&sample();
 const cover=legacy(shot)?'':`poster="${poster(shot,k,n)}"`;
 if(quad){title+=' · '+zh(`${n} 张原画`,`${n} still${n==1?'':'s'}`);sub=''}
 const name=zh('单独查看','View clip')+' · '+title;
 return `<article class="reel ${color}"><div class="rhead"><i></i><h2>${title}</h2><span>${sub}</span>${tool('solo:'+idx,'zoom',zh('放大','Enlarge')+' · '+title)}</div><button class="movie" data-do="solo:${idx}" aria-label="${name}"><video playsinline muted preload="auto" disablepictureinpicture data-sync="${k}" ${cover} src="${file}"></video><span>${icon('expand',22)}</span></button></article>`
}
function controls(){
 const t=zh('同步播放','Play together');
 return `<div class="deck">
 ${tool('play','play',t,'playAll',`<b>${t}</b>`)}
 ${tool('restart','loop',zh('从头播放','Play from start'),'ib restart')}
 <output id="now">${tc(frame)}</output>
 <div class="railtime"><input aria-label="${zh('同步进度','Timeline')}" id="seek" type="range" min="0" max="${last()}" value="${frame}"><div class="ticks">${(shot==='30'?chapters:[cue()]).map(i=>`<i style="left:${100*i/last()}%"></i>`).join('')}</div></div>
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
function below(){
 const prompt=tool('currentText','txt',zh('提示词原文','Exact prompt'),'act',zh('提示词原文','Exact prompt'));
 if(shot==='30')return `<div class="chapters">${chapters.map(n=>{let [f,id]=sourceAt(n);return `<button data-do="jump:${f}">${shotTitles()[id]}</button>`}).join('')}</div><div class="context"><span id="clipname"></span>${prompt}${tool('sourceMap','graph',zh('查看此镜流程','Shot workflow'),'act',zh('此镜流程','Shot workflow'))}</div>`;
 const note=legacy(shot)?`<span>${zh('两版使用不同推理平台。','Different inference platforms.')}</span>`:`<button class="cue" data-do="jump:${cue()}">${icon('loc')}<strong>${tc(cue())}s</strong><span>${cueText()}</span></button>`;
 return `<div class="context">${note}<div class="row">${prompt}${tool('go:flow','graph',zh('本镜画板','Shot map'),'act',zh('本镜画板','Shot map'))}</div></div>`
}
function compare(){
 let cards=visibleReels();
 const pair=shot!=='30'&&cards.length===2&&!['a','b'].includes(mode);
 return `<section class="review">
 <div class="topline">${ribbon()}${options()}</div>
 <div class="stage" id="stage"><div class="screens s${cards.length}">${cards.map(reelCard).join('')}</div>
 ${controls()}<div id="status" role="status"></div></div>
 ${pair?`<div class="pairbar">${segment([['pair',zh('无预演 / 有预演','Without / With')],['left',zh('预演 / 无预演','Previs / Without')],['right',zh('预演 / 有预演','Previs / With')]],mode,'pair',zh('选择对比','Select pair'))}</div>`:''}
 ${sample()&&['quad','a','b'].includes(mode)?`<div class="swapBar"><span>${zh('单图 / 四图','1 vs 4 stills')}</span>${segment([['b',zh('无预演','Without previs')],['a',zh('有预演','With previs')]],mode,'pair',zh('比较原画数量','Compare still count'))}</div>`:''}
 ${below()}</section>`
}



function sync(){
 const videos=$$('[data-sync]');if(!videos.length)return;
 const start=$('[data-do="play"]'),seek=$('#seek'),status=$('#status'),end=last(),sections=$$('.chapters button');
 let raf=0,playing=false,disposed=false,gen=0,stalled=false;
 function counter(n){
  frame=clamp(n,0,end);seek.value=frame;seek.style.setProperty('--pct',100*frame/end+'%');
  $('#now').textContent=tc(frame);$('#counter').textContent='F'+String(frame).padStart(3,'0');
  if(shot==='30'){
    const [,id]=sourceAt(frame);
    $('#clipname').textContent=id+'  /  '+shotTitles()[id]+(frame>=581?zh('  ·  后期合成','  ·  Composite'):'');
    sections.forEach((el,i)=>el.classList.toggle('current',frame>=chapters[i]&&frame<(chapters[i+1]??720)))
  }
 }
 const setTime=(v,n)=>{if(v.readyState>=1)v.currentTime=Math.min((n+.2)/24,Math.max(0,v.duration-.01))};
 function jump(n){counter(n);videos.forEach(v=>setTime(v,frame))}
 function audio(){
  let a=videos.length-1;
  if(legacy(shot)&&videos[a].dataset.sync==='B')a=videos.findIndex(v=>v.dataset.sync==='A');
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
  if(reset)jump(0);else jump(frame);
  playing=true;face();let id=++gen;audio();
  if(!videos.every(v=>v.readyState>=3))status.textContent=zh('正在缓冲…','Buffering…');
  if(videos.every(v=>v.readyState>=1))run(id);else{stalled=true;raf=requestAnimationFrame(poll)}
 }
 function poll(){
  if(disposed||!playing)return;
  if(stalled){
   if(videos.every(v=>v.readyState>=3&&!v.seeking)){run(gen);return}
  }else{
   let master=videos[0],t=master.currentTime;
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
  v.onloadedmetadata=()=>{if(!disposed&&(!playing||stalled))setTime(v,frame)};
  v.onerror=()=>{if(!disposed){pause();status.innerHTML=zh('片源加载失败。','Clip unavailable. ')+tag(zh('重试','Retry'),'retry')}}
 }
 seek.oninput=()=>manual(+seek.value);
 $('#rate').onchange=e=>{speed=Number(e.target.value);videos.forEach(v=>v.playbackRate=speed)};
 clock={pause:()=>pause(true),go,jump:manual,move:d=>manual(frame+d),toggle:()=>playing?pause(true):go(),
   loop:()=>{repeat=!repeat;$('[data-do="loop"]').classList.toggle('lit',repeat)},audio:()=>{sound=!sound;audio()}};
 jump(frame);audio();
 cancel=()=>{disposed=true;pause();clock=null;videos.forEach(v=>{v.onloadedmetadata=v.onerror=null;v.removeAttribute('src');v.load()})}
}
function exact(id,isOld){
 const item=(isOld?D.old:D.new)[id];
 const title=`${id} · ${labelName(id)}　/　${zh('提示词原文','Exact prompt')}`;
 pop(title,`<pre lang="zh-CN" id="verbatim">${esc(item.text)}</pre><div class="bar">${tag(zh('复制原文','Copy text'),'copy','pill primary')}${tag(zh('下载 TXT','Save TXT'),'txt')}</div><div class="tiny digest">SHA-256　${item.textSHA}</div>`);
 $('#detail [data-do="txt"]').onclick=()=>{
  let a=document.createElement('a');a.download=`S01-${id}-${isOld?'original':'BK02'}.txt`;
  a.href=URL.createObjectURL(new Blob([item.text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
function composite(){
 pop(zh('镜片与太空 · 合成素材','Reflection and orbit · sources'),
 `<div class="row">${[...['13','14','11','15','15B'].map(id=>tag(`${id} · ${labelName(id)}`,'exactOld:'+id))].join('')}</div><div class="bar">${tag(zh('观看转场','Watch transition'),'film:lens')}${tag(zh('物资船 · 两版','Supply ship · two takes'),'film:15kk')}</div>`)
}
function currentText(){
 if(shot==='30'&&frame>=581)return composite();
 if(shot==='30')return exact(sourceAt(frame)[2],true);
 if(legacy(shot))return exact(shot.slice(4),true);
 return exact(shot,false)
}



// Each group has its own local coordinates. Wires and nodes share a single camera.
const diagramIds=[...cases,...past.map(id=>'old-'+id)];
const origin=index=>[(index%4)*1800,Math.floor(index/4)*890];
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
 const d=D.new[id];
 let html=groupTitle(id,labelName(id),'show:'+id,zh('同步对比','Compare'));
 html+=rowLabel(0,73,'01　'+zh('输入素材','INPUTS'))+rowLabel(466,73,'02　'+zh('生成','GENERATION'))+rowLabel(786,73,'03　'+zh('输出视频','OUTPUTS'));
 html+=storyNode(0,112,153,119)+words(194,112,181,119,'exact:'+id,zh('提示词原文','Prompt'),d.text);
 html+=node(0,255,375,182,null,`<b>${zh('原画','Drawings')} <small>APISR ×2</small></b><div class="keygrid">${d.images.map(({id,note},i)=>`<button data-do="still:${id}" title="${en?id:note}"><img alt="${id}" src="img/${id}.webp" draggable="false"><i>${i+1}</i></button>`).join('')}</div>`,'drawings');
 html+=clip(0,463,224,145,'proxy:'+id,poster(id,'pre',4),zh('预演视频','Previs'),'pre');
 html+=node(240,463,135,145,'breakdown:'+id,`<small>Three.js</small><b>${zh('早期拆镜','Early cuts')} ↗</b>`,'proc filmnode');
 html+=modelCard(463,168,231,290,'MiniMax H3','H200  /  REF2VA',`<div class="ports"><span>${zh('共用提示词','Same prompt')}</span><span>${zh('首张 / 全部四张','First / all four')}</span><span>${zh('无预演 / 前五步加入','No video / steps 1–5')}</span></div><small>SEED 42　·　24 FPS</small>`);
 html+=node(463,477,231,52,'trace:'+id,`${zh('采样日志','Sampling logs')}　↗`,'textnode');
 let wires=line(153,170,194,170)+line(375,170,463,238)+line(375,346,463,314);
 wires+=`<g class="pre"><path d="M112 608v4Q112 621 126 621H406Q428 621 428 601V410Q428 390 447 390H463"/><circle cx="112" cy="608" r="4"/><path d="M455 385L463 390L455 395" class="end"/></g>`;
 [4,1].forEach((n,i)=>{
  const y=112+i*259;
  html+=node(786,y,478,236,null,`<div class="groupLine"><b>${n===4?zh('四张原画','Four drawings'):zh('仅第一张','First drawing')}</b><button data-do="show:${id}-${n}">${icon('play',14)}${zh('两版对比','Play pair')}</button></div>`,'takegroup');
  ['B','A'].forEach((k,j)=>{
   let key=k+n;
   html+=clip(800+j*228,y+51,222,169,'result:'+id+'-'+key,poster(id,key,n),j?zh('有预演','With previs'):zh('无预演','No previs'),j?'warm':'cool')
  });
  wires+=line(694,266+i*104,786,y+119,i?'':'warm')
 });
 return [html,wires]
}
function renderCut(){
 let html=groupTitle('S01',zh('30 秒首剪','30-second cuts'),'show:30',zh('两版对比','Compare'));
 html+=storyNode(0,175,185,146)+node(0,342,185,59,'notes',zh('导演修订原话','Director’s revisions')+' ↗','textnode');
 html+=clip(259,111,218,164,'film:v1','p/v1.webp',zh('最初预演','First previs'),'pre');
 html+=clip(544,111,218,164,'film:v5','p/v5.webp',zh('修订预演','Revised previs'),'pre');
 html+=node(817,111,153,164,'go:shots',`<small>Three.js</small><b>${zh('预演拆镜','Shot breakdown')} ↗</b>`,'proc filmnode');
 html+=node(259,324,361,266,null,`<b>${zh('逐镜输入与提示词','Inputs by shot')}</b><div class="sources">${past.map(k=>`<button data-do="pick:old-${k}">${k}</button>`).join('')}</div><button class="sourceList" data-do="promptList">${zh('全部提示词原文','All prompts')} ↗</button>`,'sourcesNode');
 html+=modelCard(691,357,226,138,'MiniMax H3','RUNPOD  /  API');
 html+=node(691,518,226,72,'composite',zh('剪辑与镜片合成','Edit & reflection')+' ↗','textnode');
 html+=clip(1025,97,239,192,'film:p30',poster('30','p30',4),zh('预演剪辑','Previs cut'),'pre');
 html+=clip(1025,384,239,192,'film:g30',poster('30','g30',4),zh('生成剪辑','Generated cut'),'warm');
 let wires=line(185,232,259,193,'pre')+line(477,193,544,193,'pre')+line(762,193,817,193,'pre')+line(970,193,1025,193,'pre')+line(185,266,259,424)+line(185,371,259,490)+line(620,424,691,424)+line(917,425,1025,456,'warm')+line(917,554,1025,512,'warm');
 return [html,wires]
}
function renderOld(id){
 const d=D.old[id],pair=pairs.includes(id),extra=id==='15B',api=!pair&&!extra;
 let html=groupTitle('01 / '+id,labelName(id),pair?'show:old-'+id:extra?'film:15kk':id==='11'?'film:11cmp':'film:04ab',zh('两版对比','Compare'));
 html+=rowLabel(0,77,zh('原始输入','SOURCE'))+rowLabel(480,77,zh('推理环境','INFERENCE'))+rowLabel(949,77,zh('原片','OUTPUT'));
 html+=words(0,118,355,145,'exactOld:'+id,zh('提示词原文','Exact prompt'),d.text);
 let wires='';
 if(id!=='04'){
  let pic=extra?'15':id;
  html+=clip(0,298,173,155,'pic:'+pic,'img/ref'+pic+'.webp',zh('参考原画','Reference'),'',false);
  html+=clip(189,298,166,155,'old:'+id+'pre','old/'+id+'pre.mp4',zh('预演视频','Previs'),'pre');
  wires+=line(355,383,477,372,'pre');
  wires+=`<g><path d="M90 453V490H396Q414 490 414 472V348Q414 332 432 332H477"/><circle cx="90" cy="453" r="4"/><path d="M469 327L477 332L469 337" class="end"/></g>`
 }
 html+=node(0,528,355,68,'pick:30',zh('返回 30 秒首剪','Back to 30s')+' ↗','textnode');
 html+=modelCard(477,199,305,235,'MiniMax H3',pair?'API  /  RUNPOD':extra?'RUNPOD':'API',`<div class="ports"><span>${pair?zh('API · 图文','API · image + text'):extra?zh('图文 + 预演','Text, image & video'):id==='11'?zh('图文 + 预演','Text, image & video'):zh('纯文字','Text only')}</span>${pair?`<span>${zh('自部署 · 图文 + 预演','RunPod · image, text & video')}</span>`:''}</div>`);
 wires+=line(355,192,477,258);
 const items=pair?[[id+'B','API · '+zh('无预演','No previs')],[id+'A','RunPod · '+zh('有预演','With previs')]]:extra?[[id+'-k3','RunPod · 3 steps'],[id+'-k5','RunPod · 5 steps']]:[[id,'MiniMax API']];
 items.forEach(([k,t],i)=>{let y=api?209:107+i*250;html+=clip(945,y,319,215,'old:'+k,'old/'+k+'.mp4',t,i?'warm':'cool');wires+=line(782,api?318:252+i*119,945,y+107,i?'warm':'')});
 if(id==='09')html+=node(477,463,305,57,'film:09kk',zh('3 步 / 5 步对比','3 vs 5 steps')+' ↗','textnode');
 return [html,wires]
}
function flow(){
 const tabs=ribbon(true);
 return `<section class="canvasPage"><div class="topline">${tabs}<button class="act" data-do="promptList">${icon('txt')}${zh('提示词','Prompts')}</button></div>
 <div class="plot" id="plot" tabindex="0" aria-label="${zh('流程画板，可拖动和缩放','Workflow canvas. Drag or zoom.')}"><div id="plane">${diagramIds.map((id,i)=>{
   const [x,y]=origin(i),[html,wires]=id==='30'?renderCut():legacy(id)?renderOld(id.slice(4)):renderExperiment(id);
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
  const [u,v]=all?[0,0]:origin(diagramIds.indexOf(shot)),w=all?6664:1264,h=all?4190:630;
  z=Math.min(1.45,(plot.clientWidth-(plot.clientWidth<650?18:38))/w,(plot.clientHeight-75)/h);
  if(!all&&plot.clientWidth<650)z=Math.max(z,.23);
  x=(plot.clientWidth-w*z)/2-u*z;y=(plot.clientHeight-40-h*z)/2-v*z;draw()
 }
 function zoom(n,a=plot.clientWidth/2,b=plot.clientHeight/2){
  let k=clamp(n,.045,3.8)/z;z*=k;x=a-(a-x)*k;y=b-(b-y)*k;draw()
 }
 function pick(id){
  shot=id;fresh=true;frame=cue();url();
  $$('.ribbon button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.do==='pick:'+shot));
  $('#oldList').value=legacy(id)?id:'';fit()
 }
 const media=new IntersectionObserver(items=>{for(let {target:v,isIntersecting:on} of items){
  if(on&&z>=.2&&!v.hasAttribute('src')){v.preload='metadata';v.src=v.dataset.preview+'#t=1.6'}
  else if(!on&&v.hasAttribute('src')){v.removeAttribute('src');v.load()}
 }},{root:plot});
 $$('#plane video').forEach(v=>media.observe(v));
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
 releaseBoard=()=>{ro.disconnect();media.disconnect();stage=null;releaseBoard=null}
}


function shotTitles(){return Object.fromEntries([
 ['01','深空','Deep space'],['02','矿物星','Mineral planet'],['03','进入大气','Atmosphere'],['04','爆闪','Flash'],['04W','远景坠落','Freefall'],['05','靴尖','Boots'],['06','空间回切','Space cut'],['07','悬空的手','Loose hand'],['08A','静默','Silence'],['08','双手枕在脑后','Recline'],['09','自动开伞','Canopy opens'],['10','悬吊滑降','Glide'],['11','运矿船离开','Hauler'],['12','触地','Touchdown'],['12B','伞绳后牵','Tug and fall'],['15T','伞布遮挡','Canopy wipe'],['13','抬眼','Reveal'],['14','镜片倒影','Reflection'],['15','物资船入画','Supply ship'],['08I','右手先动','Right hand'],['08L','左手跟上','Left hand'],['08R','放松微笑','A smile'],['07a','垂手','Loose hand'],['07b','指尖','Fingertips'],['15Ta','伞布落下','Canopy falls'],['15Tb','遮满画面','Wipe'],['M','人物设定','Character'],...Array.from({length:5},(_,i)=>['V'+(i+1),'宇宙回切 '+(i+1),'Space '+(i+1)])].map(([k,a,b])=>[k,zh(a,b)]))}
function shotInfo(){
 let stage=stages()[version],list=D.takes[version],cur=list.find(x=>x[0]===at)||list[0];at=cur[0];
 return [stage,list,cur]
}
function stages(){return [
 ['v1','V1 · 33.25 s',zh('最初的空间草图','Original blocking'),zh('从口述定位镜头、人物和地平线。','Place the camera, body and horizon.')],
 ['v5','V5　·　44.50 s',zh('修正机位与重心','Revised mechanics'),zh('加入臀部着地、肩背落下和镜片转场。','Add the seated fall and reflection match.')],
 ['fall','5 CUTS　·　38.79 s',zh('拉长坠落，五次回切','Five cuts to space'),zh('把动作拆开，给失衡中的悠闲留时间。','Split the gesture across longer pauses.')]]}
function shipInfo(){
 return '<div class="panel live"><div><div class="kicker">11　 /　 LIVE THREE.JS</div><h2>'+zh('飞船是怎样飞远的？','How does the ship recede?')+'</h2><p>'+zh('保持船体缩放为 1，摄影机先跟随再减速。关闭尾焰，观察船侧转向船尾的过程。','Scale stays at 1. The camera tracks the ship and slows down. Turn off the plume to see the change from side view to stern.')+'</p></div><div class="parts">'+tag(zh('实时预演 ↗','Live demo ↗'),'ship','pill primary')+tag(zh('H3 对比','H3 comparison'),'film:11cmp')+'</div></div>'
}
function shipDemo(){
 pop('11　/　'+zh('航线与摄影机','Flight and camera'),'<iframe title="Three.js" src="ship/index.html?lang='+(en?'en':'zh')+'" class="spaceship"></iframe><p>'+zh('拖动时间条或按方向键逐帧观察。距离使用场景单位，10 个单位约为一个船长。视角接近 0° 时看到船尾。相机垂直视场固定在 32°。','Scrub time or use the arrow keys. Ten scene units equal one hull length. The camera approaches a stern view as the angle nears 0°. Vertical field of view stays at 32°.')+'</p><div class="row">'+ext('flight.js','ship/flight.js')+tag(zh('看模型输出','H3 output'),'old:11')+'</div>')
}
function shots(){
 let [s,list,cur]=shotInfo(),title=shotTitles();
 return heading('THREE.JS　 /　 CANVAS',zh('预演拆镜','Previs edit bay'),zh('选择版本，点击镜号循环播放。','Pick a version and a shot to loop.'),tag(zh('导演原始口述 ↗','Director’s brief ↗'),'story'))+
 '<div class="revFlow">'+stages().map(([k,no,n,d],i)=>'<button data-do="ver:'+i+'" class="asset '+(i===version?'active':'')+'"><img alt="" src="p/'+k+'.webp"><div class="body"><span class="tiny">'+no+'</span><strong>'+n+'</strong><small>'+d+'</small></div></button>').join('<span class="arr">→</span>')+'</div>'+
 '<section class="layout"><div><video controls playsinline preload="auto" id="take" src="film/'+s[0]+'.mp4"></video><div class="bar">'+tag(zh('循环这镜','Loop cut'),'cutloop','small primary')+tag(zh('完整预演','Full film'),'full')+'<span class="tiny" id="cutCounter"></span></div></div>'+
 '<div class="panel"><div class="label">'+s[1]+'　 /　 24 FPS</div><h2 id="cutname"></h2><div class="chips">'+list.map(([id])=>'<button data-do="cut:'+id+'" title="'+title[id]+'">'+id+'</button>').join('')+'</div><div class="note" id="cutnote"></div><div class="bar">'+tag(zh('对照新原画 ↓','See new boards ↓'),'boards')+tag(zh('观看版本对比 ↗','Compare versions ↗'),'film:'+(version===2?'fallab':version===0?'v23':'review5'))+'</div></div></section>'+
 shipInfo()+'<div class="rule" id="boards"><div class="between"><h2>'+zh('黑发版原画册','Black-haired redesign')+'</h2><span class="tiny">26 CUTS　/　54 KEYS + 4 MODEL SHEETS</span></div><p class="sub">'+zh('上方是早期白发版预演。下方是后续月面修订稿。07 和 15T 增加了独立插镜，镜号保留原分组。','The earlier previs uses the white-haired design. The later boards revise the terrain and split 07 and 15T into inserts.')+'</p><div id="boardkeys" class="chips">'+D.order.map(n=>tag(n,'key:'+n,'')).join('')+'</div><div id="boardsheet"></div></div>'
}
function keysFor(n){
 if(D.stills[n])return n;
 return {'07':'07a','08':'08I','15T':'15Ta','06':'V1','08A':'V4'}[n]||'M'
}
function setBoard(n){
 board=keysFor(n);
 $$('#boardkeys button').forEach(x=>x.classList.toggle('on',x.textContent===board));
 $('#boardsheet').innerHTML='<div class="label">'+board+'　 /　'+shotTitles()[board]+'</div>'+thumbs(D.stills[board],'thumbrow')
}
function cuts(){
 const vid=$('#take');if(!vid)return;
 let [,list,cur]=shotInfo(),loop=true,alive=true,raf=0;
 function mark(){
  let [id,start,num]=cur;
  $('#cutname').textContent=id+'　'+shotTitles()[id];
  $$('.panel .chips button').forEach(x=>x.classList.toggle('on',id===x.textContent));
  $('#cutnote').innerHTML='<span class="tiny">F '+start+'–'+(start+num-1)+'　·　'+(num/24).toFixed(2)+' s</span><br>'+zh('从本版第 '+(start/24).toFixed(2)+' 秒开始。','Starts at '+(start/24).toFixed(2)+' s in this cut.')+' '+(version===2&&['07a','07b','15Ta','15Tb'].includes(id)?zh('按新版原画试分段，源预演为连续动作。','Review split from a continuous take.'):id==='12B'?zh('看肩带怎样先拉动肩膀。','Watch the shoulder strap.'):id==='08'||id.startsWith('08')?zh('留意两次抬腕之间的停顿。','Watch the lag between wrists.'):id==='11'?zh('船体转弯进入纵深，尾迹继续延展。','The ship banks into depth.'):id==='13'?zh('注意头发和肩背贴地的阴影。','Watch the contact shadows.'):id[0]==='V'?zh('切走风声，星体只挪一点。','Wind cuts out. The planet shifts slightly.'):'');
  setBoard(id)
 }
 function sel(id,auto=true){cur=list.find(x=>x[0]===id)||list[0];at=cur[0];loop=true;vid.pause();mark();vid.currentTime=(cur[1]+.08)/24;showF(cur[1]);if(auto)vid.play().catch(()=>{})}
 function showF(n){$('#cutCounter').textContent=(loop?zh('单镜','CUT'):zh('全片','FILM'))+'　F '+n+'　/　'+(n/24).toFixed(2)+' s'}
 function poll(){
  if(!alive)return;let n=Math.floor(vid.currentTime*24+.00001);
  if(!vid.paused&&!vid.seeking&&loop&&(n>=cur[1]+cur[2]||n<cur[1]-1)){vid.currentTime=(cur[1]+.08)/24}
  if(!loop){let x=list.find(a=>n>=a[1]&&n<a[1]+a[2]);if(x&&x!==cur){cur=x;at=x[0];mark()}}
  showF(vid.seeking&&loop?cur[1]:n);raf=requestAnimationFrame(poll)
 }
 mark();vid.onloadedmetadata=()=>{if(alive)sel(at,false)};if(vid.readyState)sel(at,false);
 vid.onended=()=>{if(loop&&alive)sel(at)};
 vid.addEventListener('pointerdown',()=>{if(vid.controls&&vid.duration&&vid.currentTime>=vid.duration)loop=false});
 clock={cut:sel,full:()=>{loop=false;vid.currentTime=0;vid.play().catch(()=>{})},pause:()=>vid.pause(),toggle:()=>vid.paused?vid.play():vid.pause(),move:i=>{vid.pause();vid.currentTime=Math.max(0,vid.currentTime+i/24)}};
 poll();cancel=()=>{alive=false;cancelAnimationFrame(raf);vid.pause();clock=null}
}
const films=[
 ['mix','38.75','H3 混剪与镜片合成','Hybrid cut + reflection'],['g30','30.00','H3 首剪','RunPod first cut'],['long','38.75','H3 五轮坠落','H3 · five intercuts'],['p30','30.00','30 秒预演剪辑','Native 30-second cut'],
 ['white','51.67','同文同图 · 自部署 / 云端','Matched prompts · GPU vs API'],['fallab','16.00','五轮坠落 · H3 / 预演','Intercuts · H3 vs previs'],['09kk','15.50','开伞 · 第 3 / 5 步撤控','Deployment · 3 vs 5 steps'],['15kk','15.50','物资船 · 第 3 / 5 步撤控','Supply ship · 3 vs 5 steps'],
 ['abc0','16.92','早期三种原生方案','Three early animation methods'],['abc1','16.92','地表方向修正后三版','Three versions · ground below'],['fallc','10.67','俯拍下坠 · 地表修订','Freefall · ground revision'],['v23','16.71','V2 / V3 · 表演变化','V2 vs V3 · acting'],
 ['review5','27.25','V4 / V5 · 枕手和落地','V4 vs V5 · contact'],['lens','17.25','护目镜到真实宇宙','Goggles into space'],['04ab','8.96','闪光 · 程序 / 纯文字','Flash · code vs text only'],['11ab','22.00','运矿船 · 轨迹与纵深','Hauler · path and depth'],['11cmp','04.00','运矿船 · Three.js / H3','Hauler · Three.js vs H3'],['clay','04.00','运矿船 · 白模','Hauler · clay'],['ship','04.00','运矿船 · 程序渲染','Hauler · native render'],
 ['v1','33.25','第一次预演','Early previs'],['v2','34.88','第二版预演','Second pass'],['v3','34.88','第三版预演','Third pass'],['v3g','34.88','第三版动作引导','Third motion guide'],['v4','42.00','第四版预演','Fourth pass'],['v5','44.50','第五版预演','Fifth pass'],['fall','38.79','五轮回切预演','Longer intercuts']
];

function pop(title,html){
 clock?.pause();$('#film')?.pause();detail.innerHTML='<h2>'+title+'</h2>'+html;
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
 pop(zh('两条 H3 生成路径','Two H3 inference paths'),
 '<div class="datasheet"><div class="panel"><div class="label">01　/　SELF-HOSTED</div><h2>MiniMax-H3 · Ref2VA</h2><p>'+zh('这一轮四组全部在 RunPod 的单张 H200 上运行。按 CodeVideoModel 的清单下载约 210 GB 的官方公开权重与配套组件，逐文件核对哈希。使用自写的多图采样程序。','All four new conditions ran on one RunPod H200. About 210 GB of public model weights and components were verified against the CodeVideoModel manifest. A custom runner accepts multiple stills.')+'</p><p>960 × 544　·　24 fps　·　124 '+zh('帧','frames')+'<br>PyTorch 2.7.1+cu126　·　BF16<br>Diffusers 0.40.0.dev0　·　Transformers 5.12.1</p><div class="row">'+ext('H3 · 42ed227',weightsURL)+ext('CodeVideoModel · 404e03d',codeURL)+ext(zh('本轮采样源码','Sampling code'),'./sampler.txt')+'</div></div>'+
 '<div class="panel"><div class="label">02　/　HOSTED API</div><h2>MiniMax Open Platform</h2><p>'+zh('第一轮 B 使用 MiniMax 官方开放平台，任务里的模型名为 MiniMax-H3。每条给一张图和同镜原文，云端返回 1344 × 768。另有 04 纯文字实验和 11 图文加视频实验。','Round one used the official MiniMax-H3 endpoint for B. It received one picture and the same caption per shot and returned 1344 × 768. Shot 04 used text alone. Shot 11 also used a video.')+'</p><p>'+zh('服务端没有提供逐步采样记录、随机种子或具体权重版本，无法确认它与公开权重完全一致。云端样片没有标为五步撤控。','The exact server weights, seed and sampling trace are unknown. We cannot claim parity with the public weights or a five-step cutoff for API takes.')+'</p>'+ext('MiniMax API',apiURL)+'</div></div>'+
 '<div class="rule"><h3>'+zh('多关键帧怎样起作用','How image references work')+'</h3><p>'+zh('H3 的 Ref2VA 支持最多九张图。本轮用四张独立的 APISR 原画，1600 × 900 的源图按模型网格归一到 1376 × 768。四张图的顺序和文字一起给出动作意图。中间画面没有锁在指定的时间点。','Ref2VA supports up to nine images. Each source drawing was normalized from 1600 × 900 to 1376 × 768. We passed four individual APISR drawings in order. Intermediate poses have no fixed timestamps.')+'</p>'+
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


function archive(){
 const collections=[
  [zh('剪辑','Edits'),['p30','g30','fall','long','mix','lens']],
  [zh('对照','Comparisons'),['white','fallab','09kk','15kk','04ab','11ab','11cmp','review5','v23']],
  [zh('预演','Previs'),['v1','v2','v3','v3g','v4','v5','abc0','abc1','fallc','clay','ship']]
 ];
 return `<div class="listtop"><h1>${zh('片库','Screening room')}</h1><div class="row">${tag(zh('30 秒双屏','30s pair'),'show:30','pill primary')}${tag(zh('早期镜头','Early tests'),'pick:old-08')}${tag(zh('模型与权重','Models & weights'),'model')}</div></div>`+
 collections.map(([title,ids])=>`<h2 class="subhead">${title}</h2><div class="assets">${ids.map(k=>{
  const [,t,a,b]=films.find(v=>v[0]===k);
  return `<button class="asset" data-do="film:${k}"><img loading="lazy" src="p/${k}.webp" alt=""><div class="body"><strong>${zh(a,b)}</strong><span class="tiny">▶　${t} s</span></div></button>`
 }).join('')}</div>`).join('')
}
function film(k){
 const m=films.find(v=>v[0]===k);if(!m)return;
 archiveFilm=k;if(page==='archive')url();
 watch(zh(m[2],m[3]),'film/'+k+'.mp4')
}
function promptList(){
 const list=(keys,old)=>keys.map(id=>`<button class="lineItem" data-do="${old?'exactOld':'exact'}:${id}"><b>${id}</b><span>${labelName(id)}</span>${icon('txt')}</button>`).join('');
 pop(zh('提示词原文','Exact prompts'),`<div class="promptGrid"><div><h3>${zh('黑发版','Revised design')}</h3>${list(cases.slice(1),false)}<div class="row">${tag(zh('导演口述','Direction'),'story')}${tag(zh('修订原话','Revisions'),'notes')}</div></div><div><h3>${zh('白发版','Early design')}</h3>${list(past,true)}</div></div>`)
}
function url(){
 let u=new URL(location.href);u.search='';u.hash=page;
 if(en)u.searchParams.set('lang','en');
 if(page==='flow'||page==='compare'){
  u.searchParams.set('shot',shot);
  if(page==='compare'){
   if(shot!=='30'){u.searchParams.set('set',mode==='pair'?(amount===1?'one':'four'):mode);if(amount===1)u.searchParams.set('n','1')}
   if(!fresh)u.searchParams.set('f',frame)
  }
 }
 if(page==='shots'){u.searchParams.set('ver',version);u.searchParams.set('cut',at)}
 if(page==='archive'&&modal.open)u.searchParams.set('film',archiveFilm);
 history.replaceState(null,'',u)
}
function resetShot(id){
 shot=id;frame=cue();fresh=true;
 if(legacy(id))hist=id.slice(4)
}
function render(){
 cancel();cancel=()=>{};releaseBoard?.();if(modal.open)modal.close();
 if(page==='compare'&&legacy(shot)&&!pairs.includes(shot.slice(4)))resetShot('30');
 if(legacy(shot)&&['a','b','quad'].includes(mode))mode='pair';
 document.documentElement.lang=en?'en':'zh-CN';$('#lang').textContent=zh('EN','中文');
 document.body.dataset.page=page;
 $('#project').innerHTML=zh('逃逸速度','Escape Velocity')+' <span>S01</span>';
 const l=zh('复制链接','Copy link');$('#link').setAttribute('aria-label',l);$('#link').title=l;
 $('#nav').innerHTML=zh(['影片对比','流程画板','预演拆镜','片库'],['Compare','Workflow','Previs','Films']).map((n,i)=>tab(n,'go:'+pages[i],page===pages[i])).join('');
 view.innerHTML=({flow,compare,shots,archive})[page]();
 if($('#oldList'))$('#oldList').onchange=e=>{if(e.target.value)pick(e.target.value)};
 sync();cuts();wireCanvas();url()
}
function navigate(p){page=p;render();scrollTo({top:0})}
function pick(id){
 if(!valid(id))return;
 if(stage){stage.pick(id);return}
 if(legacy(id)&&!pairs.includes(id.slice(4))){resetShot(id);navigate('flow');return}
 resetShot(id);navigate('compare')
}
function show(key){
 const m=key.match(/^(08|12B|13)-([14])$/);
 mode='pair';amount=m?+m[2]:4;resetShot(m?m[1]:key);navigate('compare')
}
function action(node){
 const [cmd,k]=node.dataset.do.split(':');
 switch(cmd){
  case 'go':return navigate(k)
  case 'show':return show(k)
  case 'pick':return pick(k)
  case 'fit':return stage.fit()
  case 'map':return stage.fit(true)
  case 'actual':return stage.zoom(0)
  case 'in':case 'out':return stage.zoom(cmd==='in'?1:-1)
  case 'exactOld':case 'exact':return exact(k,cmd==='exactOld')
  case 'currentText':return currentText()
  case 'promptList':return promptList()
  case 'composite':return composite()
  case 'sourceMap':{let id=sourceAt(frame)[2];resetShot('old-'+id);return navigate('flow')}
  case 'breakdown':version=1;at=k;return navigate('shots')
  case 'mode':case 'pair':mode=k;if(fresh)frame=cue();return render()
  case 'amount':amount=+k;if(fresh)frame=cue();return render()
  case 'play':return clock.toggle()
  case 'restart':return clock.go(true)
  case 'audio':return clock.audio()
  case 'jump':return clock.jump(+k)
  case 'retry':return render()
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
   const [id,c]=k.split('-');return watch(`${id}　·　`+(c[0]==='A'?zh('有预演','With previs'):zh('无预演','No previs'))+'　·　'+c[1]+zh(' 张原画',' still(s)'),`m/${id}${c}.mp4`)
  }
  case 'trace':return logs(k)
  case 'model':return models()
  case 'copy':return copyText($('#verbatim').textContent,node)
  case 'story':case 'notes':return pop(cmd==='story'?zh('导演口述','Original direction'):zh('导演修订原话','Director’s revisions'),'<pre id="verbatim" lang="zh-CN">'+esc(cmd==='story'?D.story:revisions)+'</pre>'+tag(zh('复制原文','Copy text'),'copy'))
  case 'still':return still(k)
  case 'ap':return pop(zh('原画处理','Drawing preparation'),`<p>APISR 2× RRDB　·　800 × 450 → 1600 × 900</p><p class="tiny digest">SHA-256　${D.new['13'].images[0].weight_sha256}</p>`)
  case 'ship':return shipDemo()
  case 'cut':clock.cut(k);return url()
  case 'cutloop':return clock.cut(at)
  case 'full':return clock.full()
  case 'ver':version=+k;if(version===2&&at==='08')at='08I';else if(version!==2&&['08I','08L','08R'].includes(at))at='08';else if(version===2&&['07','15T'].includes(at))at+='a';else if(version!==2&&['07a','07b','15Ta','15Tb'].includes(at))at=at.slice(0,-1);return render()
  case 'key':return setBoard(k)
  case 'boards':return $('#boards').scrollIntoView({behavior:'smooth'})
  case 'old':return watch('H3　/　'+k,'old/'+k+'.mp4')
  case 'pic':return pop(k+'　/　'+zh('参考原画','Reference'),'<img alt="'+k+'" src="img/ref'+k+'.webp">')
  case 'film':return film(k)
 }
}
document.addEventListener('click',ev=>{const n=ev.target.closest('button[data-do]');if(n)action(n)});
modal.addEventListener('close',()=>{if(!modal.open){detail.innerHTML='';if(page==='archive')url()}});
modal.addEventListener('click',ev=>{if(ev.target===modal){let r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close()}});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')$('#stage')?.classList.remove('large');
 if(!clock||modal.open||ev.target.matches('input,select,video')||!['ArrowLeft','ArrowRight',' '].includes(ev.key))return;
 if(ev.key===' '&&ev.target.matches('button')&&!ev.target.closest('.deck'))return;
 ev.preventDefault();if(ev.key===' ')clock.toggle();else clock.move(ev.key==='ArrowLeft'?-1:1)
});
addEventListener('hashchange',()=>{if(pages.includes(location.hash.slice(1)))navigate(location.hash.slice(1))});
$('#lang').onclick=()=>{en=!en;render()};
$('#link').onclick=()=>{if(page==='compare'&&!fresh)clock?.pause();url();copyText(location.href,$('#link'));notify(zh('链接已复制','Link copied'))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clock?.pause()});
fetch('data.json').then(r=>r.json()).then(d=>{
 D=d;frame=fresh?cue():clamp(Math.floor(+q.get('f')||0),0,last());
 if(q.get('cut'))at=q.get('cut');if(films.some(a=>a[0]===q.get('film')))archiveFilm=q.get('film');
 render();if(page==='archive'&&q.has('film'))film(archiveFilm)
}).catch(e=>{view.innerHTML='<div class="error">'+zh('素材加载失败，请刷新。','Could not load the media. Reload to retry.')+'</div>';console.error(e)});

