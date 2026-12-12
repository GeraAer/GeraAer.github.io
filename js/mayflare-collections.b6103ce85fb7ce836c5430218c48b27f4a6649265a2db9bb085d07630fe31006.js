(() => {
  const canvases = [...document.querySelectorAll("[data-collection-effect]")];
  if (!canvases.length) return;

  const turn = Math.PI * 2;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const motionToggle = document.querySelector("[data-motion]");
  const paused = () => motionToggle ? motionToggle.getAttribute("aria-pressed") === "true" : preference.matches;

  if (motionToggle && !document.querySelector("[data-cafe]")) {
    const setMotion = (stop) => {
      const zh = document.documentElement.lang.startsWith("zh");
      const label = stop ? (zh ? "播放动画" : "Play motion") : (zh ? "暂停动画" : "Pause motion");
      motionToggle.setAttribute("aria-pressed", String(stop));
      motionToggle.setAttribute("aria-label", label);
      motionToggle.title = label;
    };
    motionToggle.addEventListener("click", () => setMotion(!paused()));
    preference.addEventListener("change", event => setMotion(event.matches));
    setMotion(preference.matches);
    motionToggle.hidden = false;
  }

  const language = document.querySelector(".mf-language");
  if (language && document.querySelector(".mf-collection")) {
    const path = language.getAttribute("href");
    const updateLink = () => {
      const section = [...document.querySelectorAll(".mf-collection")].find(element => {
        const box = element.getBoundingClientRect();
        return box.top < innerHeight * .4 && box.bottom > innerHeight * .4;
      });
      language.href = section ? path + "#" + section.id : path;
    };
    language.addEventListener("focus", updateLink);
    language.addEventListener("pointerenter", updateLink);
    language.addEventListener("click", updateLink);
  }

  function line(path, ax, ay, bx, by) {
    path.moveTo(ax, ay);
    path.lineTo(bx, by);
  }

  function light(ctx, x, y, radius, color, opacity) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, "rgba(" + color + ", " + opacity + ")");
    halo.addColorStop(.24, "rgba(" + color + ", " + opacity * .54 + ")");
    halo.addColorStop(1, "rgba(" + color + ", 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const crystal = new Path2D();
  for (let arm = 0; arm < 6; arm += 1) {
    const angle = turn * arm / 6;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    line(crystal, 0, 0, x, y);
    for (const base of [.40, .61, .81]) {
      for (const direction of [-1, 1]) {
        const twig = angle + direction * Math.PI / 3.1;
        const length = .36 - base * .18;
        const tx = x * base + Math.cos(twig) * length;
        const ty = y * base + Math.sin(twig) * length;
        line(crystal, x * base, y * base, tx, ty);
        if (base < .7) {
          line(crystal, (x * base + tx) / 2, (y * base + ty) / 2,
            (x * base + tx) / 2 + x * .094, (y * base + ty) / 2 + y * .094);
        }
      }
    }
  }
  const flakes = [
    { x: .938, y: .202, scale: 1 },
    { x: .71, y: .115, scale: .26 },
    { x: .97, y: .49, scale: .37 },
    { x: .025, y: .54, scale: .68 }
  ];

  function frost(stage) {
    const { ctx, width, height, time, drift } = stage;
    const size = Math.min(width * .112, 144);
    if (width > 720) drawRibbon(stage, ["104, 204, 255", "129, 156, 249"], .3);
    for (const [index, flake] of flakes.entries()) {
      const radius = flake.scale * size;
      const x = flake.x * width + Math.sin(time * .32 + index) * 9 + drift * 12;
      const y = flake.y * height + Math.cos(time * .32 + index) * 9;
      const shimmer = .21 + Math.sin(time * .79 + index) * .045;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(.16 + index * .33 + time * (index % 2 === 0 ? .035 : -.025));
      ctx.scale(radius, radius);
      ctx.strokeStyle = "rgba(169, 223, 255," + shimmer + ")";
      ctx.lineWidth = .85 / radius;
      ctx.stroke(crystal);
      const arm = (index + Math.floor(time * .24)) * Math.PI / 3;
      const sweep = (time * .24) % 1;
      light(ctx, Math.cos(arm) * sweep, Math.sin(arm) * sweep, .135, "192, 231, 255", Math.sin(sweep * Math.PI) * .53);
      ctx.restore();
    }

    const count = Math.min(165, Math.round(width / 8));
    for (let i = 0; i < count; i += 1) {
      const x = width * ((i * .61803) % 1) + Math.sin(time * .28 + i) * 20;
      const y = (i * .2718 * height + time * (6 + i % 9)) % height;
      const pulse = .32 + .23 * Math.sin(i * 2.78 + time * .91);
      const dotSize = i % 6 === 0 ? 2 : 1.15;
      ctx.fillStyle = "rgba(208, 240, 255, " + pulse + ")";
      ctx.fillRect(x, y, dotSize, dotSize);
      if (i % 9 === 0) light(ctx, x, y, 10, "157, 211, 255", pulse * .66);
    }
  }

  // Catch the edges of existing ice facets. Keep the centre of the CG clear.
  function iceGlints({ ctx, width, height, time }) {
    const points = [[.112,.72], [.215,.225], [.844,.43], [.741,.128], [.091,.353], [.927,.696]];
    for (const [i, [u,v]] of points.entries()) {
      const pulse = Math.max(0, Math.cos(time * 1.12 + i * 2.41)) ** 12;
      if (pulse < .02) continue;
      const x = width * u, y = height * v;
      light(ctx, x, y, width * .046, "221, 250, 255", pulse * .66);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i * .2 - .33);
      const size = width * .016 * pulse;
      ctx.scale(size * .69, size);
      ctx.fillStyle = "rgba(255, 255, 255, " + pulse + ")";
      ctx.fill(portraitStar);
      ctx.restore();
    }
  }

  const orbitColors = ["125, 226, 253", "156, 167, 255", "241, 157, 226"];

  function orbitalPoint(angle, rotation, reach, layer) {
    const fold = (layer + 2) * angle + rotation * .8;
    const scallop = .78 + .16 * Math.sin(fold) + .055 * Math.cos(angle * 7 - rotation);
    return [
      Math.cos(angle + rotation) * reach * scallop,
      Math.sin(angle + rotation) * reach * scallop * .49
    ];
  }

  function orbits({ ctx, width, height, time, drift }) {
    const centerX = width * .81;
    const centerY = height * .32;
    const radius = Math.min(width * .35, height * 1.1, 420);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(-.21 + drift * .12);
    for (let layer = 0; layer < orbitColors.length; layer += 1) {
      const color = orbitColors[layer];
      const reach = radius * (1 - layer * .16);
      const rotation = time * (.12 - layer * .075) + layer * 1.21;
      for (let strand = 0; strand < 3; strand += 1) {
        const strandRotation = rotation + strand * .145;
        ctx.beginPath();
        for (let i = 0; i <= 108; i += 1) {
          const [x, y] = orbitalPoint(turn * i / 108, strandRotation, reach - strand * 7, layer);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(" + color + ", " + (.42 - strand * .112) + ")";
        ctx.lineWidth = strand === 0 ? 1.2 : .8;
        ctx.stroke();
      }
      for (let trail = 23; trail >= 0; trail -= 1) {
        const angle = time * (.64 + layer * .2) + layer * 1.79 - trail * .032;
        const [x, y] = orbitalPoint(angle, rotation, reach, layer);
        const strength = 1 - trail / 24;
        ctx.beginPath();
        ctx.arc(x, y, 1 + strength * 2.1, 0, turn);
        ctx.fillStyle = "rgba(" + color + ", " + strength * .8 + ")";
        ctx.fill();
        if (trail === 0) light(ctx, x, y, 19, color, .66);
      }
    }
    ctx.restore();
  }

  const portraitStar = new Path2D();
  for (let vertex = 0; vertex < 8; vertex += 1) {
    const angle = -Math.PI / 2 + vertex * Math.PI / 4;
    const radius = vertex % 2 === 0 ? 1 : .26;
    portraitStar.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  portraitStar.closePath();

  function portraitOrbit({ ctx, width, height, time, drift }, foreground) {
    const size = Math.min(width, height);
    const tilt = -.38 + drift * .09;
    const reach = size * .408;
    const depth = size * .244;
    const centerY = height * .565;

    if (!foreground) {
      for (let i = 0; i < 34; i += 1) {
        const x = width * ((i * .61803 + .18) % 1);
        const y = height * ((i * .75488 + .07) % 1);
        const shine = .25 + .16 * Math.sin(i * 2.73 + time * .8);
        ctx.fillStyle = "rgba(218, 240, 255, " + shine + ")";
        ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }
    }

    ctx.save();
    ctx.translate(width * .5, centerY);
    ctx.rotate(tilt);
    const guide = ctx.createLinearGradient(-reach, 0, reach, 0);
    guide.addColorStop(0, "rgba(153, 223, 255, .16)");
    guide.addColorStop(.45, foreground ? "rgba(211, 238, 255, .44)" : "rgba(162, 207, 255, .54)");
    guide.addColorStop(1, "rgba(219, 177, 255, .29)");
    const start = foreground ? 0 : Math.PI;
    for (const inset of [0, size * .016]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, reach - inset, depth - inset, 0, start, start + Math.PI);
      ctx.strokeStyle = guide;
      ctx.lineWidth = inset ? .5 : 1.1;
      ctx.stroke();
    }

    const stars = ["137, 235, 255", "255, 210, 144"];
    for (const [index, color] of stars.entries()) {
      const angle = time * .39 + .06 + index * Math.PI;
      for (let point = 14; point > 0; point -= 1) {
        const tail = angle - point * .038;
        if ((Math.sin(tail) >= 0) !== foreground) continue;
        const shine = 1 - point / 15;
        const dot = .45 + 1.4 * shine;
        ctx.fillStyle = "rgba(" + color + ", " + shine * .82 + ")";
        ctx.fillRect(reach * Math.cos(tail) - dot / 2, depth * Math.sin(tail) - dot / 2, dot, dot);
      }
      if ((Math.sin(angle) >= 0) !== foreground) continue;

      const x = reach * Math.cos(angle);
      const y = depth * Math.sin(angle);
      const radius = size * (index === 0 ? .055 : .044) * (1 + .09 * Math.sin(time * 2 + index));
      light(ctx, x, y, radius * 2.5, color, .78);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * (index === 0 ? .24 : -.18) - tilt);
      ctx.scale(radius * .82, radius);
      ctx.fillStyle = "rgba(" + color + ", .92)";
      ctx.fill(portraitStar);
      ctx.scale(.55, .55);
      ctx.fillStyle = "#f5fcff";
      ctx.fill(portraitStar);
      ctx.restore();
    }
    ctx.restore();
  }

  const skyPalettes = {
    aurora: { ribbon: ["89, 230, 239", "124, 142, 254"], star: "211, 246, 255", gain: 1.29 },
    violet: { ribbon: ["112, 130, 237", "220, 160, 241"], star: "185, 168, 240", gain: .7 },
    field: { ribbon: ["77, 229, 171", "105, 180, 246"], star: "143, 235, 205", gain: .72 },
    embers: { ribbon: ["253, 160, 119", "227, 127, 147"], star: "255, 204, 145", gain: .64 },
    "tulips-page": { ribbon: ["255, 185, 134", "214, 139, 219"], star: "255, 214, 161", gain: 1.12 },
    meteors: { ribbon: [], star: "114, 177, 237", gain: .64 },
    starfall: { ribbon: [], star: "166, 228, 255", gain: .9 }
  };

  function drawRibbon({ ctx, width, height, time, drift }, colors, gain) {
    const extent = width * .77;
    const left = width * .28;
    for (const [layer, color] of colors.entries()) {
      const wave = time * (.11 + layer * .03) + layer * 1.46;
      for (let strand = 0; strand < 24; strand += 1) {
        const fold = strand / 23;
        const breath = .79 + .21 * Math.sin(time * .8 + layer * 1.13);
        const opacity = gain * breath * (.024 + (1 - fold) * .07);
        const tint = ctx.createLinearGradient(left, 0, width, 0);
        tint.addColorStop(0, "rgba(" + color + ", 0)");
        tint.addColorStop(.39, "rgba(" + color + ", " + opacity * .48 + ")");
        tint.addColorStop(.74 + Math.sin(time * .56 + layer) * .1, "rgba(" + color + ", " + opacity + ")");
        tint.addColorStop(1, "rgba(" + color + ", " + opacity * .38 + ")");
        ctx.beginPath();
        for (let vertex = 0; vertex <= 44; vertex += 1) {
          const progress = vertex / 44;
          const x = left + progress * extent;
          const curl = Math.sin(progress * 4.8 + wave + fold * .65) * .105;
          const taper = Math.cos(progress * 9.5 - wave * .55) * .026;
          const y = height * (.41 - progress * .27 + curl + taper +
            fold * .23 + layer * .085 + drift * .06);
          if (vertex === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = tint;
        ctx.lineWidth = Math.max(.9, Math.min(4, height * .006));
        ctx.stroke();
      }
    }
  }

  function drawMeteors({ ctx, width, height, time, drift }, { star, gain }, rising) {
    const direction = rising ? -1 : 1;
    for (let i = 0; i < 46; i += 1) {
      const x = width * (.26 + ((i * .61803) % 1) * .74) + drift * 13;
      const y = ((i * .03 + direction * time * .016 + 10) % 1) * height * .7;
      const pulse = .35 + Math.sin(i * 2.87 + time * 1.17) * .24;
      ctx.fillStyle = "rgba(" + star + ", " + pulse * gain + ")";
      ctx.beginPath();
      ctx.arc(x, y, i % 7 === 0 ? 1.7 : .82, 0, turn);
      ctx.fill();
    }
    for (let i = 0; i < 3; i += 1) {
      const age = (time + 1.12 + i * 2.7) % (5.4 + i * .71);
      if (age > 2.35) continue;
      const x = width * (.8 - i * .16) + age * width * .082;
      const y = height * (.10 + i * .13 + direction * age * .122);
      const tail = Math.min(width * .18, 179);
      const alpha = Math.sin(Math.PI * age / 2.35) * .78 * gain;
      const glow = ctx.createLinearGradient(x - tail, y - direction * tail * .38, x, y);
      glow.addColorStop(0, "rgba(" + star + ", 0)");
      glow.addColorStop(.78, "rgba(" + star + ", " + alpha * .32 + ")");
      glow.addColorStop(1, "rgba(" + star + ", " + alpha + ")");
      ctx.beginPath();
      ctx.moveTo(x - tail, y - direction * tail * .38);
      ctx.lineTo(x, y);
      ctx.strokeStyle = glow;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = "rgba(" + star + ", " + alpha + ")";
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, turn);
      ctx.fill();
    }
  }

  function pageSky(stage, theme) {
    const palette = skyPalettes[theme] || skyPalettes.meteors;
    if (theme === "starfall") orbits(stage);
    drawRibbon(stage, palette.ribbon, palette.gain);
    drawMeteors(stage, palette, theme === "embers" || theme === "tulips-page");
  }

  function tulipsCover({ ctx, width, height, time, drift }) {
    ctx.save();
    // Coordinates match the 1280×720 still image so the light follows its artwork.
    ctx.scale(width / 1280, height / 720);
    ctx.globalCompositeOperation = "screen";
    const blooms = [
      [486, 249, 105, "255, 157, 137"],
      [642, 195, 134, "255, 203, 147"],
      [784, 249, 102, "170, 139, 255"]
    ];
    for (const [index, [x, y, radius, color]] of blooms.entries()) {
      const breath = .5 + .5 * Math.sin(time * .89 - index * 1.42);
      light(ctx, x, y, radius * (.9 + breath * .24), color, .12 + breath * .29);
    }
    light(ctx, 642, 430, 108, "255, 160, 108", .29 + Math.sin(time * .95) * .13);

    const orbitPoint = (angle) => [
      641 + 486 * Math.cos(angle),
      369 + 110 * Math.sin(angle) - 91 * Math.cos(angle) + 15 * Math.sin(angle * 3 + .35)
    ];
    for (const [index, color] of ["255, 193, 141", "198, 163, 252"].entries()) {
      const head = time * (.53 + index * .03) + index * Math.PI + .27;
      for (let i = 30; i >= 1; i -= 1) {
        const [ax, ay] = orbitPoint(head - i * .016);
        const [bx, by] = orbitPoint(head - (i - 1) * .016);
        const strength = Math.pow(1 - i / 31, 1.55);
        ctx.beginPath();
        line(ctx, ax, ay, bx, by);
        ctx.strokeStyle = "rgba(" + color + ", " + .84 * strength + ")";
        ctx.lineWidth = 1 + strength * 2;
        ctx.stroke();
      }
      const [x, y] = orbitPoint(head);
      light(ctx, x, y, 29, color, .8);
      light(ctx, x, y, 5.5, "255, 240, 213", .96);
    }

    for (let i = 0; i < 32; i += 1) {
      const age = (time * (.15 + i % 4 * .012) + i * .618) % 1;
      const span = i * .37;
      const x = 633 + Math.sin(span + age * 3.7) * (19 + age * 158) + drift * age * 28;
      const y = 433 - age * (221 + 22 * Math.sin(span));
      const opacity = Math.sin(age * Math.PI) * (.23 + i % 3 * .17);
      const small = .8 + i % 3 * .33;
      ctx.fillStyle = "rgba(255, 208, 162, " + opacity + ")";
      ctx.beginPath();
      ctx.arc(x, y, small, 0, turn);
      ctx.fill();
      if (i % 7 === 0) light(ctx, x, y, 13, "255, 177, 209", opacity * .87);
    }
    ctx.restore();
  }

  function signal({ctx:g,width:w,height:h,time:t,drift}) {
    g.save();
    const count=Math.floor(w/5);
    for(let i=0;i<count;i++) {
      const k=i/count;
      const y=h*(.43+.055*Math.cos(k*9+t*.6));
      const x=k*w;
      const envelope=Math.pow(Math.sin(k*Math.PI),.7);
      const amp=envelope*(.65+.35*Math.cos(t*1.6-k*9+drift));
      const size=2+h*.23*amp*Math.abs(Math.sin(i*.42+t*.84)*Math.sin(i*.12-t*1.42));
      g.fillStyle="#c8ff83";g.globalAlpha=.055+amp*.12;
      g.fillRect(x,y-size,1.4,2*size);
    }
    g.restore();
  }

  function snowfall({ctx:g,width:w,height:h,time:t,drift}) {
    const count = Math.min(265, Math.ceil(w*h/4050)+45);
    g.save();
    for (let i=0;i<count;i++) {
      const z=(i*41%97)/97;
      const y=((i*.72453*(h+50)+t*(13+z*43))%(h+50))-25;
      const x=((i*.61817*(w+120)+t*(6+z*19)+Math.sin(t*.9+i)*15)%(w+120))-60+drift*z*55;
      const size=.54+z*z*(i%8===0?3.6:1.68);
      g.globalAlpha=(.32+.2*Math.sin(t*1.7+i))*(x<w*.42?.42:1);
      g.fillStyle=i%3 ? "#eef9ff" : "#b7d5ed";
      g.beginPath(); g.arc(x,y,size,0,turn); g.fill();
    }
    g.restore();
  }

  function attach(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const section = canvas.parentElement;
    const theme = canvas.dataset.collectionEffect;
    const render = canvas.paintScene || {
      frost, snowfall, signal,
      orbit: orbits,
      "tulips-cover": tulipsCover,
      "ice-glints": iceGlints,
      "portrait-back": (stage) => portraitOrbit(stage, false),
      "portrait-front": (stage) => portraitOrbit(stage, true)
    }[theme] || ((stage) => pageSky(stage, theme));
    const stage = { ctx, width: 0, height: 0, time: 0, drift: 0 };
    let desiredDrift = 0;
    let visible = false;
    let frame;
    let lastFrame;

    function draw() {
      ctx.clearRect(0, 0, stage.width, stage.height);
      render(stage);
    }

    function animate(now) {
      frame = undefined;
      if (!visible || paused() || document.hidden) return;
      if (lastFrame === undefined || now - lastFrame >= 24) {
        stage.time += lastFrame === undefined ? 0 : Math.min(.07, (now - lastFrame) / 1000);
        stage.drift += (desiredDrift - stage.drift) * .065;
        lastFrame = now;
        draw();
      }
      frame = requestAnimationFrame(animate);
    }

    function sync() {
      if (frame === undefined && visible && !paused()) {
        lastFrame = undefined;
        frame = requestAnimationFrame(animate);
      }
    }

    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const density = Math.min(devicePixelRatio || 1, 2);
      stage.width = width;
      stage.height = height;
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      draw();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(canvas);

    section.addEventListener("pointermove", (event) => {
      if (stage.width && event.pointerType === "mouse") {
        desiredDrift = (event.clientX - section.getBoundingClientRect().left) / stage.width - .5;
      }
    });
    section.addEventListener("pointerleave", () => { desiredDrift = 0; });
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", sync);
    if (motionToggle) {
      new MutationObserver(sync).observe(motionToggle, { attributeFilter: ["aria-pressed"] });
    }
  }

  canvases.forEach(attach);
})();
