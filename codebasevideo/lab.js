"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const view=$('#view'),modal=$('#drawer'),detail=$('#detail'),q=new URLSearchParams(location.search);
const keys=['08','12B','13'],routes=['flow','compare','shots','archive'];
let D,en=q.get('lang')==='en',page=routes.includes(location.hash.slice(1))?location.hash.slice(1):'flow',shot=keys.includes(q.get('shot'))?q.get('shot'):'13',set=['quad','four','one','a','b'].includes(q.get('set'))?q.get('set'):'quad',version=0,at='08',board='08I',hist='08',frame=q.has('f')?Number(q.get('f')):({'08':36,'12B':87,'13':57}[shot]),active=5,clock=null,archiveFilm='mix',cancel=()=>{};
let zh=(cn,eg)=>en?eg:cn, esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ico='　↗',tag=(label,act,cls='small')=>'<button class="'+cls+'" data-do="'+act+'">'+label+'</button>',tab=(label,act,selected)=>tag(label,act,selected?'on':''),ext=(label,a)=>'<a class="small" href="'+a+'" target="_blank" rel="noopener">'+label+' ↗</a>';
const codeURL='https://github.com/code-video-model/CodeVideoModel/tree/404e03d67c2977b441622ce94411470bb84984a8',weightsURL='https://huggingface.co/MiniMaxAI/MiniMax-H3/tree/42ed227ee7df40d41602854ae760620d6eb651fe',h3URL='https://github.com/MiniMax-AI/MiniMax-H3',apiURL='https://platform.minimax.cn/docs/api-reference/video-generation-v2-create';
function captions(){return {'08':zh('枕手','Recline'),'12B':zh('坐倒','Landing'),'13':zh('抬眼','Reveal')}}
function shotTabs(){return '<div class="tabs">'+keys.map(s=>tab('<b>'+s+'</b>'+captions()[s],'shot:'+s,s===shot)).join('')+'</div>'}
function heading(k,h,d,right=''){return '<div class="title"><div><div class="kicker">'+k+'</div><h1>'+h+'</h1><p>'+d+'</p></div>'+right+'</div>'}
function quote(){return {'08':zh('她早就预料到自己这次升空要失败。先动右手，另一只手晚半拍。','She knew the flight would fail. Right hand first, the other a beat later.'),'12B':zh('站稳半拍，被还在飘的伞往后一带，坐倒再躺下。','Hold her stance. Let the canopy pull her back. Hips land before shoulders.'),'13':zh('掀开伞布，喘两口气，再抬眼去找已经远去的飞船。','Push the canopy aside. Take two breaths, then look up for the departing ship.')}[shot]}
function observation(){
 return {'08':zh('两版四图都跟到了嘴角的笑。单图两版停在更远的景别，眼部和镜框提前入画。手藏进头发后，掌心方向仍无法确认。','Both four-image takes push in for the smile. Both single-image takes stay wider and reveal the goggles early. Hair hides the final hand contact.'),'12B':zh('四图两版都是臀部先落地。B4 坐住后停得更久，A4 较早向后靠。看脚跟、髋和肩的先后。','Both four-image takes sit down first. B4 holds the seated pose longer. Follow the heels, hips and shoulders.'),'13':zh('两版四图都保住了黑发和额上的镜框。B4 在移开伞布后多闭了一会儿眼，A4 提前看向天空。A1 在第 24 帧附近出现叠影。','Both four-image takes keep the hair and goggles. B4 holds the closed eyes for longer after the cloth clears. A4 looks up sooner. Look for a double image in A1 at frame 24.')}[shot]
}
function mediaName(k){return 'm/'+shot+k+'.mp4'}
function label(k){return (k[0]==='A'?zh('前 5 步有预演','Previs on steps 1–5'):zh('无预演','No previs'))+' · '+(k[1]==='4'?zh('四图','4 images'):zh('单图','1 image'))}
function output(k){return '<article class="card output '+(k[0]==='B'?'b':'a')+'" id="out'+k+'"><div class="ctitle"><strong>'+k+'</strong><span>'+label(k)+'</span><span class="tiny">124 F</span></div><button class="screen" data-do="watch:'+k+'" aria-label="'+label(k)+'"><video muted playsinline preload="auto" data-sync="'+k+'" src="'+mediaName(k)+'"></video></button></article>'}
function controls(extras=true){return '<div class="controls">'+tag('▶','play','sq primary')+tag('−1','prev','sq')+tag('+1','next','sq')+'<input type="range" min="0" max="123" value="'+frame+'" id="seek" aria-label="Frame"><output id="counter"></output><select id="rate" aria-label="Playback speed"><option value="1">1×</option><option value="0.5">0.5×</option><option value="0.25">0.25×</option></select>'+tag('↻','loop','sq active')+(extras?tag(zh('看四格','All four'),'all'):'')+'</div>'}
function thumbs(items,style='thumbs'){return '<div class="'+style+'">'+items.map(x=>'<button class="key" data-do="still:'+x[0]+'"><img loading="lazy" alt="'+x[0]+'" src="img/'+x[0]+'.webp"><b>'+x[0]+'</b>'+(style!=='thumbs'&&!en?'<span>'+x[1]+'</span>':'')+'</button>').join('')+'</div>'}
function note(){let n={'08':115,'12B':87,'13':24}[shot];let caption={'08':zh('嘴角与构图','The smile'),'12B':zh('坐姿停顿','Seated hold'),'13':zh('单图叠影','Double image')}[shot];return '<div class="note between"><div><b>'+zh('看片笔记','Viewing note')+'</b>'+observation()+'</div>'+tag(caption+'　F'+n+' ↗','cue:'+n)+'</div>'}
function flow(){
 const inputs=D.new[shot].images.map(x=>[x.id,x.note]);
 const L=(n,t)=>'<div class="idx"><b>'+n+'</b>'+t+'</div>';
 return heading('S01　 /　 CODEBASE VIDEO',zh('逃逸速度<i>Escape Velocity</i>','Escape Velocity<i>逃逸速度</i>'),zh('同一段文字、同四张原画、同一份初始噪声。加入五步预演，动作会怎么变？','Same text, four drawings and initial noise. What changes with five steps of previs?'),shotTabs())+
 '<section class="board"><svg class="rail" aria-hidden="true"></svg><div class="lane in">'+L('01','INPUTS')+
 '<button id="words" class="card click" data-do="prompt"><span class="ctitle">'+zh('导演文字与提示词','Direction & prompt')+' <span class="tiny">TXT ↗</span></span><p class="quote">'+quote()+'</p></button>'+
 '<article id="images" class="card"><div class="ctitle">'+zh('关键帧','Keyframes')+'<button class="tiny" data-do="ap">APISR ×2 ↗</button></div>'+thumbs(inputs)+'</article>'+
 '<button class="card click preview" id="proxy" data-do="pre"><video muted playsinline preload="metadata" src="m/pre'+shot+'.mp4#t=1.8"></video><div><div class="ctitle">'+zh('动作预演','Motion previs')+' <span class="icon">▶</span></div><p>Three.js · 5.17 s<br>'+zh('只接入 A 支路','A branch only')+'</p></div></button></div>'+
 '<div class="lane corelane">'+L('02','SAMPLING')+'<article id="core" class="card core"><button class="model" data-do="model"><span class="ctitle">RUNPOD　 /　 H200 <span>↗</span></span><strong>MiniMax H3</strong><span class="tiny">Ref2VA　·　Seed 42</span></button><div class="params"><div class="ctitle">'+zh('去噪步骤','Denoising step')+' <span class="tiny" id="stepnum"></span></div><div class="steps">'+Array.from({length:20},(_,i)=>tag('','step:'+(i+1),i<5?'early':'')).join('')+'</div><div class="between tiny"><span>01</span><span>20</span></div><div id="cond"></div></div><div class="parameters">'+tag(zh('采样日志','Step trace')+' ↗','logs','')+tag(zh('模型与权重','Weights')+' ↗','model','')+'</div></article></div>'+
 '<div class="lane out">'+L('03','H3 OUTPUTS')+output('A4')+output('B4')+'</div></section>'+controls()+note()+
 '<div class="bar">'+tag(zh('回到原始口述','Read the original direction'),'story')+'<div class="row">'+tag(zh('拆开 Three.js 预演','Explore the previs'),'go:shots')+tag(zh('开放平台与自部署对照','API vs self-hosted'),'go:archive')+'</div></div>'
}
function drawWires(){
 let board=$('.board');if(!board||innerWidth<=840)return;
 const b=board.getBoundingClientRect(),rect=id=>$('#'+id).getBoundingClientRect(),pt=(id,side,t=.5)=>{let r=rect(id);return [r[side]-b.left-1,r.top-b.top-1+t*r.height]};
 const wire=(a,z,cl)=>{let d='M'+a+' C'+[a[0]+(z[0]-a[0])*.53,a[1]]+' '+[z[0]-(z[0]-a[0])*.53,z[1]]+' '+z;return '<path d="'+d+'" class="'+cl+'"/><path d="'+d+'" class="'+cl+' trace"/>'+[a,z].map(([x,y])=>'<circle r="4.6" cx="'+x+'" cy="'+y+'" fill="'+(cl==='hot'?'#ffb280':cl==='light'?'#99d6ff':'#adbbcd')+'"/>').join('')};
 $('.rail').innerHTML=['words','images','proxy'].map((x,i)=>wire(pt(x,'right'),pt('core','left',[.19,.46,.8][i]),i===2?'hot':'')).join('')+wire(pt('core','right',.31),pt('outA4','left'),'hot')+wire(pt('core','right',.68),pt('outB4','left'),'light');
}
function step(i){active=i;if(!$('#cond'))return;
 $$('.steps button').forEach((el,k)=>{el.classList.toggle('on',k+1===i);el.setAttribute('aria-label','Step '+(k+1));el.title='Step '+(k+1)});
 $('#stepnum').textContent=String(i).padStart(2,'0')+' / 20';
 const g=D.new[shot].logged,ra=g.A4.rows[i-1],rb=g.B4.rows[i-1];
 $('#cond').innerHTML='<span class="flag '+(ra===rb?'off':'')+'">'+(ra!==rb?zh('A 加入预演','A includes motion'):zh('A 已撤掉预演','A drops motion'))+'</span><p>'+zh('图和文字保留 20 步。B 始终只接收图和文字。','Text and images persist for 20 steps. B never sees motion.')+'</p><div class="tiny">'+zh('参考行数','Reference rows')+'　 A '+ra+'　 B '+rb+'</div>';drawWires();
}
function compare(){
 let m={quad:['A4','A1','B4','B1'],four:['A4','B4'],one:['A1','B1'],a:['A4','A1'],b:['B4','B1']};
 let titles=zh(['四格','四图','单图','固定预演','固定无预演'],['All four','4 images','1 image','Previs on','Previs off']);
 return heading('02　 /　 SYNCHRONIZED REVIEW',zh('逐帧对照','Frame comparison'),zh('四格左列四图，右列单图。上排有预演，下排无预演。点画面单独播放有声原片。','Four images on the left, one on the right. Only the top row uses previs. Tap a take for original audio.'),shotTabs())+
 '<div class="bar"><div class="tabs">'+Object.keys(m).map((k,i)=>tab(titles[i],'set:'+k,k===set)).join('')+'</div>'+tag(zh('采样日志','Step trace')+' ↗','logs')+'</div>'+
 '<div class="compare '+(set==='quad'?'quad':'')+'">'+m[set].map(output).join('')+'</div>'+controls(false)+note()+
 '<div class="bar"><span class="muted">'+zh('单图组取同一镜头的第一张。图是有序参考，模型自行决定动作时机。','The single input is picture 1. Ordered references guide the shot without fixed timestamps.')+'</span>'+tag(zh('查看提示词','View prompt'),'prompt')+'</div>'+thumbs(D.new[shot].images.map(x=>[x.id,x.note]),'thumbrow')+
 '<div class="bar">'+ext(zh('四图版对比片','A/B film'),'https://drive.google.com/file/d/1wRmlrZT8E66qcEYEFkSRHgxtzBAVgKTX/view?usp=drivesdk')+ext(zh('四格对比片','2 × 2 film'),'https://drive.google.com/file/d/1zFLF1LWyoRJtzgBllQz9vk9jknh_iGwl/view?usp=drivesdk')+'</div>'
}
function sync(){
 const vids=$$('[data-sync]');if(!vids.length)return;
 const play=$('[data-do="play"]'),range=$('#seek'),o=$('#counter'),rate=$('#rate');
 let fresh=page==='flow'&&!q.has('f')&&frame>0,loop=true,playing=false,disposed=false,tick=0,gen=0;
 function counter(n){frame=Math.min(123,Math.max(0,n));range.value=frame;o.textContent=String(frame).padStart(3,'0')+' / 123'}
 function jump(n){counter(n);for(let v of vids){if(v.readyState>=1)v.currentTime=(frame+.19)/24}}
 function pause(){gen++;playing=false;play.textContent='▶';cancelAnimationFrame(tick);vids.forEach(v=>v.pause())}
 function go(){if(disposed)return;if(fresh||frame>=123)jump(0);fresh=false;let id=++gen;playing=true;play.textContent='Ⅱ';
  Promise.all(vids.map(v=>v.play())).then(()=>{if(id!==gen||disposed)return;poll()}).catch(()=>{if(id===gen)pause()})}
 function poll(){
   if(disposed||!playing)return;
   let master=vids[0],t=master.currentTime;
   if(t>=124/24-.006||master.ended){pause();if(loop){jump(0);go()}else jump(123);return}
   if(vids.every(v=>v.readyState>=3&&!v.seeking)){
    for(let v of vids.slice(1))if(Math.abs(v.currentTime-t)>.065)v.currentTime=t
   }
   counter(Math.floor(t*24));tick=requestAnimationFrame(poll)
 }
 for(let v of vids){v.onloadedmetadata=()=>{if(!disposed&&!playing)v.currentTime=(frame+.19)/24};v.onerror=()=>{if(!disposed)notify(zh('视频加载失败，请刷新重试','Could not load this take'))}}
 range.oninput=()=>{fresh=false;pause();jump(+range.value)}
 rate.onchange=()=>vids.forEach(v=>v.playbackRate=+rate.value)
 clock={pause,go,jump,move:d=>{fresh=false;pause();jump(frame+d)},toggle:()=>{if(playing){pause();jump(frame)}else go()},loop:()=>{loop=!loop;$('[data-do="loop"]').classList.toggle('active',loop)}};
 jump(frame);cancel=()=>{disposed=true;pause();clock=null;vids.forEach(v=>{v.onloadedmetadata=null;v.onerror=null;v.removeAttribute('src');v.load()})}
}
function shotTitles(){return Object.fromEntries([
 ['01','深空','Deep space'],['02','矿物星','Mineral planet'],['03','进入大气','Atmosphere'],['04','爆闪','Flash'],['04W','远景坠落','Freefall'],['05','靴尖','Boots'],['06','空间回切','Space cut'],['07','悬空的手','Loose hand'],['08A','静默','Silence'],['08','双手枕在脑后','Recline'],['09','自动开伞','Canopy opens'],['10','悬吊滑降','Glide'],['11','运矿船离开','Hauler'],['12','触地','Touchdown'],['12B','伞绳后牵','Tug and fall'],['15T','伞布遮挡','Canopy wipe'],['13','抬眼','Reveal'],['14','镜片倒影','Reflection'],['15','物资船入画','Supply ship'],['08I','右手先动','Right hand'],['08L','左手跟上','Left hand'],['08R','放松微笑','A smile'],['07a','垂手','Loose hand'],['07b','指尖','Fingertips'],['15Ta','伞布落下','Canopy falls'],['15Tb','遮满画面','Wipe'],['M','人物设定','Character'],...Array.from({length:5},(_,i)=>['V'+(i+1),'宇宙回切 '+(i+1),'Space '+(i+1)])].map(([k,a,b])=>[k,zh(a,b)]))}
function shotInfo(){
 let stage=stages()[version],list=D.takes[version],cur=list.find(x=>x[0]===at)||list[0];at=cur[0];
 return [stage,list,cur]
}
function stages(){return [
 ['v1','V1　·　33.25 s',zh('最初的空间草图','Original blocking'),zh('从口述定位镜头、人物和地平线。','Place the camera, body and horizon.')],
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
 return heading('03　 /　 THREE.JS + CANVAS',zh('预演拆镜','Previs edit bay'),zh('选择一个版本，再点镜号循环这一段。三个版本各自保留原来的剪辑长度。','Select a version and loop a cut. Each film retains its original timing.'),tag(zh('导演原始口述 ↗','Director’s brief ↗'),'story'))+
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
 ['mix','38.75','H3 混剪与镜片合成','Hybrid cut + reflection'],['g30','30.00','RunPod 首剪','RunPod first cut'],['long','38.75','H3 五轮坠落','H3 · five intercuts'],['p30','30.00','原生三十秒版','Native 30-second cut'],
 ['white','51.67','同文同图 · 自部署 / 云端','Matched prompts · GPU vs API'],['fallab','16.00','五轮坠落 · H3 / 预演','Intercuts · H3 vs previs'],['09kk','15.50','开伞 · 第 3 / 5 步撤控','Deployment · 3 vs 5 steps'],['15kk','15.50','物资船 · 第 3 / 5 步撤控','Supply ship · 3 vs 5 steps'],
 ['abc0','16.92','早期三种原生方案','Three early animation methods'],['abc1','16.92','地表方向修正后三版','Three versions · ground below'],['fallc','10.67','俯拍下坠 · 地表修订','Freefall · ground revision'],['v23','16.71','V2 / V3 · 表演变化','V2 vs V3 · acting'],
 ['review5','27.25','V4 / V5 · 枕手和落地','V4 vs V5 · contact'],['lens','17.25','护目镜到真实宇宙','Goggles into space'],['04ab','8.96','闪光 · 程序 / 纯文字','Flash · code vs text only'],['11ab','22.00','运矿船 · 轨迹与纵深','Hauler · path and depth'],['11cmp','04.00','运矿船 · Three.js / H3','Hauler · Three.js vs H3'],['clay','04.00','运矿船 · 白模','Hauler · clay'],['ship','04.00','运矿船 · 程序渲染','Hauler · native render'],
 ['v1','33.25','第一次预演','Early previs'],['v2','34.88','第二版预演','Second pass'],['v3','34.88','第三版预演','Third pass'],['v3g','34.88','第三版动作引导','Third motion guide'],['v4','42.00','第四版预演','Fourth pass'],['v5','44.50','第五版预演','Fifth pass'],['fall','38.79','五轮回切预演','Longer intercuts']
];
function oldInput(){
 let x=D.old[hist],pair=!['04','11','15B'].includes(hist),is4=hist==='04',is11=hist==='11',is15=hist==='15B';
 let picture=is15?'15':hist,pre=hist+'pre',a=pair?hist+'A':is15?'15B-k5':hist;
 return '<div class="chips">'+['01A','04','05A','08','09','11','12','12B','15T','13','14','15','15B'].map(s=>tab(s,'hist:'+s,s===hist)).join('')+'</div><div class="oldpanel">'+
 (is4?'<span class="kicker">TEXT ONLY</span>':'<button data-do="pic:'+picture+'"><img alt="Reference" src="img/ref'+picture+'.webp"></button>')+
 '<div><div class="ctitle">'+hist+'　'+(pair?zh('同一张图、同一份提示词','Same picture and prompt'):is15?zh('两次自部署推理','Two self-hosted runs'):is11?zh('开放平台 · 图、动作视频和文字','API · image, video and text'):zh('开放平台 · 纯文字','API · text only'))+'</div><div class="meta">'+tag(zh('实际提示词','Exact prompt'),'oldtext','pill primary')+(is4?'':tag(zh('输入视频','Video input'),'old:'+pre))+
 tag(pair?'RunPod · '+x.k+' '+zh('步','steps'):is15?'RunPod · 5':'MiniMax API','old:'+a)+(pair?tag('MiniMax API','old:'+hist+'B'):'')+
 (hist==='09'||is15?tag('RunPod · 3','old:'+hist+'-k3'):'')+(pair?tag(zh('同步对比','A/B playback'),'white:'+hist):'')+'</div></div></div>'
}
function archive(){
 return heading('04　 /　 SCREENING ROOM',zh('版本档案','Screening room'),zh('从早期程序动画到 H3 混剪。点封面播放，或按镜号查阅当时的实际输入。','From procedural animation to the H3 edit. Play a cut or inspect the actual inputs for a shot.'),tag(zh('模型与权重','Model details'),'model'))+
 '<div class="layout"><div><video class="watch" controls playsinline id="film" src="film/'+archiveFilm+'.mp4" poster="p/'+archiveFilm+'.webp" preload="metadata"></video><h3 id="filmname" class="subhead"></h3></div><div class="panel"><div class="label">H3　/　ROUND 01</div><h2>'+zh('自部署与开放平台','RunPod and the API')+'</h2><p>'+zh('十对镜头用相同的文字和单张参考图。A 在 H200 上生成，B 由 MiniMax 开放平台生成。分辨率与采样设置不同，不能把差异都归给预演。','Ten pairs share text and one still. A ran on H200, B used the MiniMax API. Resolution and sampling differ, so this comparison cannot isolate motion guidance.')+'</p><div id="historic">'+oldInput()+'</div></div></div>'+
 '<div class="note">'+zh('混剪中的镜片转场经过跟踪合成。历史片保留原片内标签，例如运矿船旧片的 A 可能代表云端版本。历史对比点播放后可全屏观看。','The reflection transition is a tracked composite. Older films retain their original A/B labels. Use fullscreen to inspect the stacked comparisons.')+'</div>'+
 '<h2 class="subhead">'+zh('对比与剪辑','Comparisons and edits')+'</h2><div class="assets">'+films.map(([k,n,cn,eg])=>'<button class="asset" data-do="film:'+k+'"><img loading="lazy" src="p/'+k+'.webp" alt=""><div class="body"><strong>'+zh(cn,eg)+'</strong><span class="tiny">▶　'+(n.includes('.')?n+' s':'SHOT 08')+'</span></div></button>').join('')+'</div>'
}
function film(k,time=0){
 let meta=films.find(x=>x[0]===k);archiveFilm=k
 if(!$('#film')){watch(zh(meta[2],meta[3]),'film/'+k+'.mp4',time);return}
 $('#filmname').textContent=zh(meta[2],meta[3]);let el=$('#film');el.poster='p/'+k+'.webp';el.src='film/'+k+'.mp4';el.currentTime=time;el.play().catch(()=>{});el.scrollIntoView({block:'center',behavior:'smooth'})
}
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
function promptView(old=false){
 let item=old?D.old[hist]:D.new[shot],id=old?hist:shot;
 let scope=old?(hist==='04'?zh('04 只送文字。','04 used text alone.'):hist==='11'?zh('11 通过开放平台送入一张图、一条视频及下方文字。','11 used this text, one image and one video through the API.'):hist==='15B'?zh('运矿船参考图与相同提示词，分别保留 3 步和 5 步视频条件。','Same input, with the video held for 3 or 5 steps.'):zh('早期两路都附带末尾的英文风格说明。其中明确允许模型不复制人物身份与姿势。','Both earlier paths used the English style suffix. It explicitly allowed identity and pose to change.')):zh('四次推理逐字共用这段文字。单图版只取第一张图。','All four runs share this exact text. The one-image runs use only the first still.');
 pop(id+'　/　'+zh('送入 H3 的提示词','Exact text sent to H3'),'<p>'+scope+'</p><pre id="verbatim" lang="zh-CN">'+esc(item.text)+'</pre><div class="bar">'+tag(zh('复制完整原文','Copy original'),'copy','pill primary')+tag(zh('下载 TXT','Save TXT'),'txt')+'</div><div class="tiny">SHA-256　'+item.textSHA+'</div>');
 $('#detail [data-do="txt"]').onclick=()=>{let a=document.createElement('a');a.download='S01-'+id+(old?'-original':'-BK02')+'.txt';a.href=URL.createObjectURL(new Blob([item.text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
}
function models(){
 pop(zh('两条 H3 生成路径','Two H3 inference paths'),
 '<div class="datasheet"><div class="panel"><div class="label">01　/　SELF-HOSTED</div><h2>MiniMax-H3 · Ref2VA</h2><p>'+zh('这一轮四组全部在 RunPod 的单张 H200 上运行。按 CodeVideoModel 的清单下载约 210 GB 的官方公开权重与配套组件，逐文件核对哈希。使用自写的多图采样程序。','All four new conditions ran on one RunPod H200. About 210 GB of public model weights and components were verified against the CodeVideoModel manifest. A custom runner accepts multiple stills.')+'</p><p>960 × 544　·　24 fps　·　124 '+zh('帧','frames')+'<br>PyTorch 2.7.1+cu126　·　BF16<br>Diffusers 0.40.0.dev0　·　Transformers 5.12.1</p><div class="row">'+ext('H3 · 42ed227',weightsURL)+ext('CodeVideoModel · 404e03d',codeURL)+ext(zh('本轮采样源码','Sampling code'),'./sampler.txt')+'</div></div>'+
 '<div class="panel"><div class="label">02　/　HOSTED API</div><h2>MiniMax Open Platform</h2><p>'+zh('第一轮 B 使用 MiniMax 官方开放平台，任务里的模型名为 MiniMax-H3。每条给一张图和同镜原文，云端返回 1344 × 768。另有 04 纯文字实验和 11 图文加视频实验。','Round one used the official MiniMax-H3 endpoint for B. It received one picture and the same caption per shot and returned 1344 × 768. Shot 04 used text alone. Shot 11 also used a video.')+'</p><p>'+zh('服务端没有提供逐步采样记录、随机种子或具体权重版本，无法确认它与公开权重完全一致。云端样片没有标为五步撤控。','The exact server weights, seed and sampling trace are unknown. We cannot claim parity with the public weights or a five-step cutoff for API takes.')+'</p>'+ext('MiniMax API',apiURL)+'</div></div>'+
 '<div class="rule"><h3>'+zh('多关键帧怎样起作用','How image references work')+'</h3><p>'+zh('H3 的 Ref2VA 支持最多九张图。本轮用四张独立的 APISR 原画，1600 × 900 的源图按模型网格归一到 1376 × 768。四张图的顺序和文字一起给出动作意图。中间画面没有锁在指定的时间点。','Ref2VA supports up to nine images. Each source drawing was normalized from 1600 × 900 to 1376 × 768. We passed four individual APISR drawings in order. Intermediate poses have no fixed timestamps.')+'</p>'+
 '<p>'+zh('每条采样 20 步。A 前五步加入一条无声预演，第六步切到 B 的图文条件，沿用前五步留下的生成状态。B 全程无预演。步骤与播放帧号相互独立。每格只测一个种子，无法推断最佳撤控步数。','All runs use 20 updates. A receives silent previs for updates 1–5, then continues from its current state using the image and text context shared with B. B receives no video. Updates are independent of playback frames. One seed cannot establish an optimal cutoff.')+'</p><div class="row">'+ext('MiniMax H3',h3URL)+ext('APISR','https://github.com/Kiteretsu77/APISR')+'</div></div>')
}
function logs(){
 let x=D.new[shot].logged;
 pop(shot+'　/　'+zh('真实采样记录','Inference trace'),'<p>'+zh('每格显示送入模型的参考行数。第 6 次以后，A、B 的条件行数相同。单击列名打开该次推理的 JSON。','Each cell shows reference rows passed to the model. A and B match from step 6 onward. Open a column header for the original run log.')+'</p><div class="wide"><table><thead><tr><th>STEP</th>'+['A4','B4','A1','B1'].map(k=>'<td><a target="_blank" rel="noopener" href="log/'+shot+k+'.json">'+k+' ↗</a></td>').join('')+'</tr></thead><tbody>'+x.A4.rows.map((_,i)=>'<tr><td>'+(i+1)+'</td>'+['A4','B4','A1','B1'].map(k=>'<td style="color:'+(k[0]==='A'&&i<5?'var(--gold)':'inherit')+'">'+x[k].rows[i]+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><div class="tiny">VIDEO NOISE SHA-256　'+x.A4.noise+'</div>')
}
function still(id){
 let pic=Object.values(D.new).flatMap(x=>x.images).find(x=>x.id===id),info=Object.values(D.stills).flat().find(p=>p[0]===id);
 pop(id+'　/　'+(en?'APISR keyframe':esc(info[1])),'<img alt="'+id+'" src="'+(pic?'raw/'+id+'.png':'img/'+id+'.webp')+'"><div class="bar">'+(pic?ext(zh('原始 PNG · 1600 × 900','Source PNG · 1600 × 900'),'raw/'+id+'.png'):'<span class="muted">'+zh('审片预览 · WebP','Review proxy · WebP')+'</span>')+tag('APISR ×2','ap')+'</div>'+(pic?'<div class="tiny">SHA-256　'+pic.sha256+'</div>':''))
}
function navigate(tab){page=tab;render();scrollTo({top:0})}
function url(){
 let u=new URL(location.href);u.search='';
 if(en)u.searchParams.set('lang','en');u.hash=page;
 if(page==='flow'||page==='compare'){u.searchParams.set('shot',shot);if(page==='compare')u.searchParams.set('set',set);u.searchParams.set('f',frame)}
 if(page==='shots'){u.searchParams.set('ver',version);u.searchParams.set('cut',at)}
 if(page==='archive'){u.searchParams.set('film',archiveFilm);u.searchParams.set('hist',hist)}
 history.replaceState(null,'',u)
}
function render(){
 cancel();cancel=()=>{};if(modal.open)modal.close();
 document.documentElement.lang=en?'en':'zh-CN';$('#lang').textContent=zh('EN','中文');
 $('#nav').innerHTML=zh(['制作流程','同步对比','预演拆镜','版本档案'],['Process','Compare','Previs','Archive']).map((n,i)=>tab('<b>0'+(i+1)+'</b>'+n,'go:'+routes[i],page===routes[i])).join('');
 view.innerHTML=({flow,compare,shots,archive})[page]();
 if(page==='flow'){step(active);drawWires();requestAnimationFrame(drawWires)}
 if(page==='archive')$('#filmname').textContent=films.find(a=>a[0]===archiveFilm)[en?3:2];
 sync();cuts();url()
}
function action(node){
 let [cmd,key]=node.dataset.do.split(':');
 switch(cmd){
  case 'go':return navigate(key)
  case 'shot':shot=key;frame=page==='flow'?({'08':36,'12B':87,'13':57}[shot]):0;return render()
  case 'step':return step(+key)
  case 'ship':return shipDemo()
  case 'model':return models()
  case 'logs':return logs()
  case 'prompt':return promptView()
  case 'oldtext':return promptView(true)
  case 'copy':return copyText($('#verbatim').textContent,node)
  case 'story':return pop(zh('导演第一版口述','Original direction · Chinese'),'<pre id="verbatim">'+esc(D.story)+'</pre>'+tag(zh('复制原文','Copy original'),'copy'))
  case 'still':return still(key)
  case 'ap':return pop(zh('参考图处理','Drawing preparation'),'<p>'+zh('黑发月面版从 800 × 450 的原画分块开始。APISR 的 2× RRDB 将每张处理到 1600 × 900。按小镜头编号保留原始顺序。点击下方图像查看本镜 PNG。','Each 800 × 450 drawing was processed with APISR 2× RRDB to 1600 × 900. Select a picture to see its PNG.')+'</p>'+thumbs(D.new[shot].images.map(i=>[i.id,i.note]),'thumbrow')+'<div class="rule tiny">2x_APISR_RRDB_GAN_generator.pth<br>SHA-256　'+D.new[shot].images[0].weight_sha256+'</div>')
  case 'pre':return watch(shot+' · Three.js / Canvas','m/pre'+shot+'.mp4')
  case 'watch':return watch(shot+' / '+key+'　'+label(key),mediaName(key),frame===123?0:frame/24)
  case 'play':return clock.toggle()
  case 'loop':return clock.loop()
  case 'prev':case 'next':return clock.move(cmd==='prev'?-1:1)
  case 'cue':frame=+key;set='quad';return navigate('compare')
  case 'set':set=key;return render()
  case 'all':set='quad';return navigate('compare')
  case 'cut':clock.cut(key);return url()
  case 'cutloop':return clock.cut(at)
  case 'full':return clock.full()
  case 'ver':version=+key;if(version===2&&at==='08')at='08I';else if(version!==2&&['08I','08L','08R'].includes(at))at='08';else if(version===2&&['07','15T'].includes(at))at+='a';else if(version!==2&&['07a','07b','15Ta','15Tb'].includes(at))at=at.slice(0,-1);return render()
  case 'key':return setBoard(key)
  case 'boards':return $('#boards').scrollIntoView({behavior:'smooth'})
  case 'hist':hist=key;$('#historic').innerHTML=oldInput();return url()
  case 'old':return watch('H3  /  '+key,'old/'+key+'.mp4')
  case 'pic':return pop(hist+'　/　'+zh('第一轮原画 · 在线预览','Round one image · preview'),'<img alt="'+hist+'" src="img/ref'+key+'.webp">')
  case 'white':return film('white',['01A','05A','08','09','12','12B','15T','13','14','15'].indexOf(key)*124/24)
  case 'film':film(key);return url()
 }
}
document.addEventListener('click',ev=>{let n=ev.target.closest('button[data-do]');if(n)action(n)});
modal.addEventListener('close',()=>{detail.innerHTML=''});
modal.addEventListener('click',ev=>{if(ev.target===modal){let r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close()}});
document.addEventListener('keydown',ev=>{if(!clock||modal.open||ev.target.matches('input,select,video')||!['ArrowLeft','ArrowRight',' '].includes(ev.key))return;if(ev.key===' '&&ev.target.matches('button'))return;ev.preventDefault();if(ev.key===' ')clock.toggle();else clock.move(ev.key==='ArrowLeft'?-1:1)});
addEventListener('resize',drawWires);
addEventListener('hashchange',()=>{if(routes.includes(location.hash.slice(1)))navigate(location.hash.slice(1))});
$('#lang').onclick=()=>{en=!en;render()};
$('#link').onclick=()=>{url();copyText(location.href,$('#link'));notify(zh('链接已复制','Link copied'))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clock?.pause()});
fetch('data.json').then(r=>r.json()).then(d=>{
 D=d;frame=Math.max(0,Math.min(123,Math.floor(frame)));
 if([0,1,2].includes(+q.get('ver')))version=+q.get('ver');
 if(q.get('cut'))at=q.get('cut');if(films.some(a=>a[0]===q.get('film')))archiveFilm=q.get('film');
 if(Object.hasOwn(D.old,q.get('hist')))hist=q.get('hist');
 render();new ResizeObserver(drawWires).observe(view)
}).catch(e=>{view.innerHTML='<div class="error">S01 · '+zh('请刷新以重新载入素材。','Please reload to fetch the project.')+'</div>';console.error(e)});
