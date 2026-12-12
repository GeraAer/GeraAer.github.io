(() => {
  const book=document.querySelector('.ms-book');
  if (book) {
    book.paintScene=({ctx:g,width:w,height:h,time:t,drift:d})=>{
      g.save();g.scale(w/460,h/277);g.translate(230,200+4*Math.sin(t*1.1));
      g.globalCompositeOperation="lighter";
      const light=g.createRadialGradient(0,-35,0,0,-35,157);
      light.addColorStop(0,'#5264af');light.addColorStop(1,'transparent');
      g.fillStyle=light;g.globalAlpha=.52;g.fillRect(-180,-200,360,253);
      for (const s of [-1,1]) {
        g.save();g.scale(s,1);
        for(let i=0;i<11;i++) {
          const y=22-i*5.3;
          const wave=Math.sin(i*.46+t*1.4+s)*3.4;
          g.beginPath();g.moveTo(0,20);
          g.bezierCurveTo(45,-23+i*2+wave,100,10+y+wave,170-i*5,y-14);
          g.lineTo(143-i*6,y-67-i*1.9);
          g.bezierCurveTo(86,-49-i*4,35,-95-i*3,0,-51);
          g.closePath();g.fillStyle="#727ac6";g.globalAlpha=.032;g.fill();
          g.strokeStyle=i%5?"#9fccff":"#ffd186";g.globalAlpha=i%5?.24:.9;g.lineWidth=i%5?.82:1.28;g.stroke();
        }
        g.restore();
      }
      for(let i=0;i<58;i++) {
        const f=(i*.791+t*.099)%1,x=Math.sin(i*65+f*.79)*(40+136*f)+d*35,y=-16-f*193;
        const r=i%7===0?4:1.35;
        g.globalAlpha=Math.sin(f*Math.PI)*(.63+.31*Math.sin(i+t*2));
        g.fillStyle=i%4?"#a6d8ff":"#ffd283";
        g.beginPath();g.moveTo(x,y-r*2);g.lineTo(x+r*.35,y-r*.3);g.lineTo(x+r*1.4,y);g.lineTo(x+r*.35,y+r*.3);
        g.lineTo(x,y+r*2);g.lineTo(x-r*.35,y+r*.3);g.lineTo(x-r*1.4,y);g.lineTo(x-r*.35,y-r*.3);g.closePath();g.fill();
      }
      g.restore();
    };
    return;
  }
  const page=document.body, article=document.querySelector('.ms-reader article');
  const down=document.querySelector('[data-smaller]'),up=document.querySelector('[data-larger]'),paper=document.querySelector('[data-paper]');
  function update() {
    const bounds=article.getBoundingClientRect();
    const ratio=(innerHeight*.36-bounds.top)/Math.max(1,bounds.height-innerHeight*.55);
    document.documentElement.style.setProperty('--read',Math.max(0,Math.min(1,ratio)).toFixed(4));
  }
  let size=Number.parseFloat(getComputedStyle(article).fontSize);
  function set(delta) {
    size=Math.max(16,Math.min(30,size+delta));
    down.disabled=size<=16;up.disabled=size>=30;
    article.style.setProperty('--size',size+'px');
    update();
  }
  down.onclick=()=>set(-2); up.onclick=()=>set(2);
  paper.onclick=()=>{
    const light=page.classList.toggle('is-paper');
    paper.textContent=light?'深色':'浅色';paper.setAttribute('aria-pressed',String(light));
  };
  for(const b of [down,up,paper]) b.hidden=false;
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update);
  document.fonts.ready.then(update);
})();
