(() => {
  const canvas = document.querySelector('[data-mayflare-field]');
  const toggle = document.querySelector('[data-field-toggle]');
  if (!canvas || !toggle) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused=false, visible=true, frame=0, phase=0, last=0, x=0, y=0;
  const rand=n=>{const v=Math.sin(n*127.1+19)*43758.5453;return v-Math.floor(v);};
  function render() {
    const w=canvas.width, h=canvas.height, s=Math.min(w,h);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*.5+x*s*.08,h*.48+y*s*.08);
    for(let i=0;i<38;i++){
      const k=(i+1)/38, r=s*(.075+k*.34);
      ctx.beginPath();
      for(let j=0;j<=180;j++){
        const a=j/180*Math.PI*2;
        const radius=r*(1+.16*Math.sin(5*a+phase*.52+2.4*k)+.075*Math.cos(8*a-phase*.31));
        const xx=radius*Math.cos(a+phase*.056+k*.22), yy=.9*radius*Math.sin(a+phase*.056+k*.22);
        if(j===0) ctx.moveTo(xx,yy); else ctx.lineTo(xx,yy);
      }
      ctx.strokeStyle='hsla('+(260+92*k)+',78%,76%,'+(.22+.5*k)+')';
      ctx.lineWidth=Math.max(.65,s*.0014); ctx.stroke();
    }
    for(let i=0;i<108;i++){
      const a=rand(i+227)*Math.PI*2, r=s*(.06+.61*rand(i+18));
      const alpha=.18+.55*rand(i+941);
      ctx.fillStyle='rgba(250,221,237,'+alpha+')';
      ctx.beginPath(); ctx.arc(Math.cos(a)*r,Math.sin(a)*r,Math.max(.55,s*(.001+.0017*rand(i))),0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function update(){
    const play=!paused&&!motion.matches&&visible&&!document.hidden;
    toggle.hidden=motion.matches;
    toggle.textContent=paused?'Play sketch':'Pause sketch';
    toggle.setAttribute('aria-pressed',String(paused));
    if(play&&!frame){last=0;frame=requestAnimationFrame(tick);}
    if(!play){cancelAnimationFrame(frame);frame=0;render();}
  }
  function tick(t){
    if(last) phase+=Math.min(t-last,50)*.001;
    last=t; render(); frame=requestAnimationFrame(tick);
  }
  function resize(){
    const box=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.max(1,Math.round(box.width*dpr));canvas.height=Math.max(1,Math.round(box.height*dpr));render();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;update();}).observe(canvas);
  toggle.addEventListener('click',()=>{paused=!paused;update();});
  canvas.addEventListener('pointermove',e=>{
    if(motion.matches||paused||e.pointerType!=='mouse') return;
    const b=canvas.getBoundingClientRect();x=(e.clientX-b.left)/b.width-.5;y=(e.clientY-b.top)/b.height-.5;
  });
  canvas.addEventListener('pointerleave',()=>{x=y=0;});
  motion.addEventListener('change',()=>{if(motion.matches)x=y=0;update();});
  document.addEventListener('visibilitychange',update);
  resize();update();
})();
