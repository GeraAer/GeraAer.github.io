const $ = id => document.getElementById(id)
const film = $('film'), cover = $('play'), params = new URL(location.href)
let cn = params.searchParams.has("lang") ? params.searchParams.get("lang")==="zh" : navigator.language.startsWith("zh")
let current, waiting, checking=false
const label = a => a[+cn]
const time = sec => [Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,"0")).join(":")
function create(tag, text, cls){
  const el = document.createElement(tag)
  if(text) el.textContent = text
  if(cls) el.className = cls
  return el
}
function highlight(){
  if(!current) return
  const i=current.moments.findLastIndex(m=>m[0]<=film.currentTime)
  Array.from($('chapters').children).forEach((a,j)=>a.setAttribute('aria-current', String(i===j)))
}
function paint(){
  document.documentElement.lang=cn?'zh-CN':'en'
  $('lang').textContent=cn?'English':'中文'
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=cn?el.dataset.zh:el.dataset.en)
  if(!current)return
  $('detail').textContent=time(current.duration)+' · v'+current.edition
  $('process').href=current.workflow
  $('direct').href=current.video
  $('chapters').replaceChildren(...current.moments.map(([second, photo,en,zh])=>{
    const button=create('button'), image=create('img'), lines=create('span')
    image.src=photo
    image.alt=''
    lines.append(create('span',time(second),'time'),cn?zh:en)
    button.append(image,lines)
    button.onclick=()=>play(second)
    return button
  }))
  highlight()
  $('gallery').replaceChildren(...current.work.map(project=>{
    const link=create('a','','card'), art=create('div','','art'), image=create('img')
    link.href=label(project.link)
    image.src=project.art
    image.alt=''
    image.loading='lazy'
    art.append(image)
    link.append(art,create('small',label(project.tag)),create('h3',project.name),create('p',label(project.copy)))
    return link
  }))
}
function resetCover(){
  if(film.error) return
  film.controls=false
  cover.hidden=false
}
function apply(data){
  if(film.getAttribute('src')!==data.video){
    film.poster=data.poster
    film.src=data.video
    $('error').hidden=true
    film.load()
    resetCover()
  }
  current=data
  waiting=null
  paint()
}
async function refresh(){
  if(checking || document.hidden) return
  checking=true
  try{
    const r=await fetch('program.json?rev='+Math.floor(Date.now()/60000),{cache:'no-store'})
    if(!r.ok) return
    const data=await r.json()
    if(!data.video || !data.work?.length || !data.moments?.length || JSON.stringify(data)===JSON.stringify(current)) return
    if(data.video!==film.getAttribute('src') && (!film.paused || film.currentTime>0 && !film.ended)) waiting=data
    else apply(data)
  }catch{ /* The built-in player and the workflow link work without the live listing. */ }
  finally {checking=false}
}
function reveal(){cover.hidden=true;film.controls=true}
async function play(at){
  reveal()
  if(at!=null) film.currentTime=at
  try {await film.play()}catch{if(film.error)$('error').hidden=false}
}
$('lang').onclick=()=>{
  cn=!cn
  params.hash=location.hash
  params.searchParams.set('lang',cn?'zh':'en')
  history.replaceState(null,'',params)
  paint()
}
cover.onclick=()=>play(0)
film.addEventListener('play',reveal)
film.addEventListener('timeupdate',highlight)
film.addEventListener('error',()=>{reveal();$('error').hidden=false})
film.addEventListener('ended',()=>{if(waiting)apply(waiting);resetCover()})
document.addEventListener('visibilitychange',refresh)
window.addEventListener('pageshow',refresh)
setInterval(refresh,60000)
resetCover()
paint()
refresh()
