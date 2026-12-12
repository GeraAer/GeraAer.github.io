(() => {
  const orders = [...document.querySelectorAll("[data-order]")];
  function select(active) {
    orders.forEach(tab => {
      tab.setAttribute("aria-pressed", String(tab === active));
      const reel = document.getElementById(tab.getAttribute("aria-controls"));
      reel.hidden = tab !== active;
      if (reel.hidden) reel.querySelector("video").pause();
    });
  }
  orders.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", event => {
      const dir = { ArrowDown:1, ArrowRight:1, ArrowLeft:-1, ArrowUp:-1 }[event.key];
      if (!dir) return;
      event.preventDefault();
      const active = orders[(index + dir + orders.length) % orders.length];
      active.focus(); select(active);
    });
  });
  const films = [...document.querySelectorAll(".ln-films video")];
  for (const clip of films) clip.addEventListener("play", () => {
    films.forEach(other => { if (other !== clip) other.pause(); });
  });

  // Work in the illustration's own coordinates, including on the cropped mobile stage.
  const glass = document.querySelector('[data-collection-effect="nightshift"]');
  const hello = document.querySelector(".ln-hello");
  hello.hidden=false;
  let greeted=-10, lastTime=0, timer;
  hello.addEventListener("click",()=>{
    if (document.querySelector("[data-motion]").getAttribute("aria-pressed")!=="true") greeted=lastTime;
    hello.classList.add("is-greeting");
    clearTimeout(timer);
    timer=setTimeout(()=>hello.classList.remove("is-greeting"),1500);
  });
  const noise = n => { const value = Math.sin(n*37.188 + 4.67)*93256; return value - Math.floor(value); };
  glass.paintScene = ({ ctx:g, width, height, time:t, drift }) => {
    if (!width || !height) return;
    lastTime=t;
    g.save();
    g.scale(width/1600, height/667);
    g.globalCompositeOperation = "lighter";
    function lamp(x,y,r,tone,alpha) {
      const light = g.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0, tone);
      light.addColorStop(1, "transparent");
      g.fillStyle=light; g.globalAlpha=alpha;
      g.fillRect(x-r,y-r,2*r,2*r);
    }
    const pulse = (phase=0) => .5+.5*Math.sin(t*1.8 + phase);
    // Each window pane ends at the roof line. Leave the mullions and Lena dry.
    g.save();
    g.beginPath();
    g.moveTo(994,182); g.lineTo(1381,4); g.lineTo(1381,202);
    g.lineTo(1187,248); g.lineTo(1164,227); g.lineTo(1105,186);
    g.lineTo(1046,188); g.lineTo(1005,209); g.closePath();
    g.clip();
    for (let i=0;i<158;i++) {
      const z=noise(i+197);
      const y=(noise(i)*279+t*(174+182*z))%279;
      const x=1018+noise(i+997)*430-y*.33;
      if ([1036,1098,1162,1272,1388].some(post=>Math.abs(x-post)<9)) continue;
      const len=6+z*17;
      g.strokeStyle="#a8baff"; g.globalAlpha=.16+.34*z; g.lineWidth=.7+.65*z;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x-len*.33,y+len); g.stroke();
    }
    g.restore();
    const elapsed=t-greeted;
    if(elapsed<1.5){
      const progress=elapsed/1.5;
      for(let i=0;i<28;i++){
        const angle=(i+.2)*Math.PI*2/28;
        const r=60+Math.sqrt(progress)*(75+noise(i)*103);
        const x=1080+Math.cos(angle)*r, y=286+Math.sin(angle)*r*.8-progress*48;
        const size=(1-progress)*(3+noise(i)*6);
        g.globalAlpha=1-progress;
        g.fillStyle=i%2?"#ffc3e1":"#72ffef";
        g.fillRect(x-size,y-1,size*2,2);g.fillRect(x-1,y-size,2,size*2);
      }
    }
    const flame=.45+.09*Math.sin(19*t)+.08*Math.cos(13*t)+.18*Math.sin(4*t);
    lamp(771,465,85,"#ff6510",flame);
    lamp(837,527,65,"#ff7823",flame*.9);
    lamp(1460,431,45,"#ffc67d",.4+pulse(2)*.32);
    for(const [x,y] of [[876,255],[1306,292],[1548,235]]) {
      lamp(x,y,74,"#ffc262",.21+.2*pulse(x));
    }
    for (const x of [1066,1112]) lamp(x,x===1066?277:268,21,"#59ffe4",.18+.36*pulse());
    lamp(1139,162,30+pulse()*16,"#ffbd7c",.46+.41*pulse());
    // An illuminated curl follows the arc of the painted steam.
    for (let k=0;k<3;k++) {
      g.beginPath();
      g.moveTo(1109,316);
      g.bezierCurveTo(1101+13*pulse(k),282,1201+6*Math.sin(t),292,1159,262);
      g.bezierCurveTo(1133+11*Math.sin(t+k),241,1269+drift*15,235,1176+Math.sin(t*.8+k)*14,203);
      g.strokeStyle="#ffefd1"; g.lineWidth=1.25+k; g.globalAlpha=.26;
      g.setLineDash([31,106]); g.lineDashOffset=-t*37-9*k;
      g.stroke();
    }
    g.setLineDash([]);
    for (let i=0;i<95;i++) {
      const u=(noise(i+12)+t*(.017+.035*noise(i+87)))%1;
      const x=Math.round(35+noise(i)*1540+7*Math.sin(t*1.1+i)+drift*28);
      const y=Math.round(605-u*600);
      if (x>977&&x<1180&&y<400&&y>185) continue;
      const r=i%9===0?2.75:1.65;
      g.globalAlpha=Math.sin(u*Math.PI)*(.2+.62*pulse(i));
      g.fillStyle = x>630 ? "#ffc566" : "#cfafff";
      g.fillRect(x,y,r,r);
      if (r>2 && pulse(i)>.65) {
        g.fillRect(x-3,y+1,9,1); g.fillRect(x+1,y-3,1,9);
      }
    }
    g.restore();
  };
})();
