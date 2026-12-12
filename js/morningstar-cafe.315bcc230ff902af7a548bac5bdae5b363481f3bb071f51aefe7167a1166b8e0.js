(() => {
  const cafe = document.querySelector("[data-cafe]");
  if (!cafe) return;

  const scene = cafe.querySelector("[data-scene]");
  const portrait = cafe.querySelector(".mf-portrait");
  const quay = cafe.querySelector(".mf-quay");
  const stars = [...cafe.querySelectorAll("[data-star]")];
  const links = [...cafe.querySelectorAll("[data-visit]")];
  const sky = cafe.querySelector("[data-field]").getContext("2d");
  const orbit = cafe.querySelector("[data-orbit]").getContext("2d");
  const toggle = cafe.querySelector("[data-motion]");
  const travel = document.querySelector("[data-travel]");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  if (!sky || !orbit) return;

  const turn = Math.PI * 2;
  const tilt = -.32;
  const colors = ["255, 213, 152", "134, 235, 255"];
  const pointer = { x: 0, y: 0, aimX: 0, aimY: 0 };
  let seed = 2119;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dust = Array.from({ length: 158 }, (_, i) => ({
    x: random(), y: random() * .79, depth: .14 + random() * .86,
    phase: random() * turn, size: i % 7 === 0 ? random() * 7 + 2 : .5 + random(),
  }));
  const water = Array.from({ length: 56 }, () => ({
    u: random(), v: random() ** 2, span: 1 + random() * 10,
    delay: random() * turn, rate: .6 + random() * 1.65
  }));
  let room;
  let time = 0;
  let phase = 0;
  let lastTick;
  let frame;
  let visible = true;
  let paused = preference.matches;
  let travelling = false;
  let selected = -1;

  function flare(ctx, x, y, radius, color, opacity) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, "rgba(" + color + "," + opacity + ")");
    glow.addColorStop(.25, "rgba(" + color + "," + opacity * .38 + ")");
    glow.addColorStop(1, "rgba(" + color + ",0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function sparkle(ctx, x, y, size, color, alpha) {
    ctx.fillStyle = "rgba(" + color + "," + alpha + ")";
    if (size < 2) {
      ctx.fillRect(x, y, size, size);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x + .1 * size, y - .08 * size, x + size * .72, y);
    ctx.quadraticCurveTo(x + .1 * size, y + .08 * size, x, y + size);
    ctx.quadraticCurveTo(x - .1 * size, y + .08 * size, x - size * .72, y);
    ctx.quadraticCurveTo(x - .1 * size, y - .08 * size, x, y - size);
    ctx.fill();
  }

  function resize() {
    // Use unscaled layout coordinates even if the camera is travelling during a resize.
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    const size = portrait.offsetWidth;
    const x = portrait.offsetLeft + size * .001;
    const y = portrait.offsetTop + size * .424;
    const margin = stars[0].offsetWidth * .68;
    const major = Math.max(1, Math.min(size * .394, x - margin, width - x - margin));
    room = {
      width, height, x, y, major,
      quayWidth: quay.offsetWidth,
      quayTop: quay.offsetTop - quay.offsetHeight * .93,
      minor: Math.min(major * .748, size * .282),
      dial: Math.min(size * .399, width * .462)
    };
    const density = Math.min(devicePixelRatio || 1, 1.65, Math.sqrt(3800000 / (width * height)));
    for (const ctx of [sky, orbit]) {
      ctx.canvas.width = Math.round(width * density);
      ctx.canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
    }
    render();
  }

  function drawHarbor() {
    const { width, height, quayWidth, quayTop } = room;
    for (const glint of water) {
      const wave = time * glint.rate + glint.delay;
      const pulse = Math.max(0, Math.sin(wave));
      if (pulse < .15) continue;
      const x = glint.u * width + 3 * Math.sin(wave * .72);
      const y = height * (.849 + .075 * glint.v);
      if (x < quayWidth * .8) continue;
      sky.fillStyle = "rgba(201, 233, 255," + pulse ** 3 * .56 + ")";
      sky.fillRect(x, y, glint.span * pulse, 1.15);
    }
    if (quayWidth === 0) return;
    sky.save();
    sky.translate(0, quayTop);
    sky.scale(quayWidth / 232, quayWidth / 232);
    // A wisp of smoke and a few sparks, rising from the chimney.
    for (let i = 0; i < 13; i++) {
      const age = (i / 13 + time * .18) % 1;
      const x = 38 + age * (12 + 5 * Math.sin(age * 6 - time * .55));
      const y = 37 - age * 33;
      const alpha = Math.sin(age * Math.PI);
      flare(sky, x, y, 2.4 + age * 5, "214, 209, 255", alpha * .13);
      if (i % 4 === 0) sparkle(sky, x, y, 1.2, "255, 210, 158", alpha * .68);
    }
    const glow = .55 + Math.sin(time * 1.2) * .15;
    flare(sky, 68.5, 12.5, 15, "255, 199, 117", glow);
    sparkle(sky, 68.5, 12.5, 5 + 1.5 * glow, "255, 246, 210", glow);
    for (const lamp of [41, 68, 96, 137, 183]) {
      const light = .38 + .12 * Math.sin(lamp + time * 1.42);
      flare(sky, lamp, lamp < 120 ? 68 : 64, lamp < 120 ? 15 : 6, "255, 160, 66", light);
      for (let j = 0; j < 5; j++) {
        const wave = time * 2 + j * 5 + lamp;
        const length = 1 + (1 + Math.sin(wave)) * 2;
        sky.fillStyle = "rgba(255, 217, 144," + light * length / 5 + ")";
        sky.fillRect(lamp + Math.sin(wave * .62) * 3 - length / 2, 89 + j * 3, length, .7);
      }
    }
    sky.restore();
  }

  function drawDial() {
    const { x, y, dial } = room;
    sky.save();
    sky.translate(x + pointer.x * .18, y + pointer.y * .18);
    sky.rotate(time * .014);
    const silver = "180, 223, 255";
    for (const [radius, opacity] of [[.89, .14], [.96, .31], [1, .59], [1.017, .19]]) {
      sky.beginPath();
      sky.arc(0, 0, dial * radius, 0, turn);
      sky.strokeStyle = "rgba(" + silver + "," + opacity + ")";
      sky.lineWidth = radius === 1 ? 1 : .8;
      sky.stroke();
    }
    sky.beginPath();
    for (let i = 0; i < 144; i++) {
      const angle = turn * i / 144;
      const u = Math.cos(angle) * dial;
      const v = Math.sin(angle) * dial;
      const scale = i % 6 === 0 ? .963 : .987;
      sky.moveTo(u * scale, v * scale);
      sky.lineTo(u, v);
      if (i % 12 === 0) {
        flare(sky, u, v, 14, silver, .6);
        sparkle(sky, u, v, i % 36 === 0 ? 12 : 6, "247, 249, 255", .93);
      }
    }
    sky.strokeStyle = "rgba(190, 221, 255, .61)";
    sky.stroke();
    sky.restore();
  }

  function drawSky() {
    const { width, height } = room;
    sky.clearRect(0, 0, width, height);
    drawHarbor();
    for (const dot of dust) {
      const x = dot.x * width + pointer.x * dot.depth + 5 * Math.sin(dot.phase + time * .25);
      const y = dot.y * height + pointer.y * dot.depth + 6 * Math.cos(dot.phase + time * .2);
      const pulse = .62 + .35 * Math.sin(dot.phase + time * (.85 + dot.depth));
      const color = dot.phase > 5 ? "255, 229, 182" : "194, 233, 255";
      if (dot.size >= 2) flare(sky, x, y, dot.size * 2.7, color, .29 * pulse);
      sparkle(sky, x, y, dot.size * (.72 + .43 * pulse), color, pulse);
    }
    for (let i = 0; i < 3; i++) {
      const age = (time + 1.17 + i * 3.3) % 10.8;
      if (age > 2.6) continue;
      const k = age / 2.6;
      const alpha = Math.sin(k * Math.PI) ** 2;
      const x = ([.32, .69, 1.05][i] - k * .27) * width;
      const y = (.105 + i * .092 + k * .19) * height;
      const tail = Math.min(width * .21, 244);
      const streak = sky.createLinearGradient(x, y, x + tail, y - tail * .4);
      streak.addColorStop(0, "rgba(231, 248, 255," + .86 * alpha + ")");
      streak.addColorStop(.2, "rgba(138, 210, 255," + .48 * alpha + ")");
      streak.addColorStop(1, "rgba(130, 170, 255, 0)");
      sky.beginPath();
      sky.moveTo(x, y);
      sky.lineTo(x + tail, y - tail * .4);
      sky.strokeStyle = streak;
      sky.lineWidth = 1.3;
      sky.stroke();
      flare(sky, x, y, 14, "139, 218, 255", .86 * alpha);
      sparkle(sky, x, y, 5, "247, 255, 255", alpha);
    }
    drawDial();
  }

  function point(angle) {
    const u = Math.cos(angle) * room.major;
    const v = Math.sin(angle) * room.minor;
    return [room.x + u * Math.cos(tilt) - v * Math.sin(tilt),
            room.y + u * Math.sin(tilt) + v * Math.cos(tilt)];
  }

  function drawOrbit() {
    orbit.clearRect(0, 0, room.width, room.height);
    orbit.beginPath();
    orbit.ellipse(room.x, room.y, room.major, room.minor, tilt, 0, turn);
    orbit.strokeStyle = "rgba(220, 239, 255, .46)";
    orbit.lineWidth = .85;
    orbit.stroke();
    stars.forEach((star, i) => {
      const angle = -3.01 + i * Math.PI + phase;
      const [x, y] = point(angle);
      const tint = colors[i];
      const breath = 1 + Math.sin(time * 1.6 + i * Math.PI) * .07;
      star.style.setProperty("--star-x", x + "px");
      star.style.setProperty("--star-y", y + "px");
      star.style.setProperty("--spin", (angle * 14 + 42) + "deg");
      star.style.setProperty("--breath", selected === i ? 1.21 : breath);
      flare(orbit, x, y, Math.min(room.major * .38, 102) * breath, tint, selected === i ? .95 : .59);
      for (let j = 0; j < 46; j++) {
        const [ax, ay] = point(angle - j * .031);
        const [bx, by] = point(angle - (j + 1) * .031);
        const k = (1 - j / 46) ** 2;
        orbit.strokeStyle = "rgba(" + tint + "," + k + ")";
        orbit.lineWidth = 1 + k * 2;
        orbit.beginPath();
        orbit.moveTo(ax, ay);
        orbit.lineTo(bx, by);
        orbit.stroke();
        if (j % 3 === 0) {
          const offset = Math.sin(j * 3.5 + time * .86) * j * .65;
          sparkle(orbit, ax + offset * .52, ay + offset, 2 + k * 3, tint, k + .15);
        }
      }
    });
  }

  function render() {
    drawSky();
    drawOrbit();
  }

  function tick(now) {
    frame = undefined;
    if (lastTick === undefined || now - lastTick >= 28) {
      const dt = lastTick === undefined ? 0 : Math.min(.08, (now - lastTick) / 1000);
      lastTick = now;
      time += dt;
      if (selected < 0) phase += dt * .151;
      pointer.x += (pointer.aimX - pointer.x) * .09;
      pointer.y += (pointer.aimY - pointer.y) * .09;
      render();
    }
    schedule();
  }

  function schedule() {
    if (paused || travelling || !visible || document.hidden) {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      lastTick = undefined;
    } else if (frame === undefined) {
      frame = requestAnimationFrame(tick);
    }
  }

  function setPaused(value) {
    paused = value;
    toggle.setAttribute("aria-pressed", String(value));
    const zh = document.documentElement.lang.startsWith("zh");
    const title = value ? (zh ? "播放动画" : "Play motion") : (zh ? "暂停动画" : "Pause motion");
    toggle.title = title;
    toggle.setAttribute("aria-label", title);
    schedule();
  }

  function visit(target, hash) {
    if (location.hash !== hash) history.pushState(null, "", hash);
    target.scrollIntoView({ block: "start", behavior: "instant" });
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }

  function trails(tint) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1100;
    const context = canvas.getContext("2d");
    context.translate(550, 550);
    for (let i = 0; i < 162; i++) {
      context.rotate(2.39996);
      const distance = 48 + random() ** 1.45 * 478;
      const length = distance * (.06 + random() * .35);
      const fade = context.createLinearGradient(distance - length, 0, distance, 0);
      fade.addColorStop(0, "rgba(" + tint + ",0)");
      fade.addColorStop(1, "rgba(" + tint + "," + (.15 + random() * .62) + ")");
      context.fillStyle = fade;
      context.fillRect(distance - length, 0, length, .55 + random() * .75);
      if (i % 8 === 0) sparkle(context, distance, 0, 2.5, "255, 250, 232", .85);
    }
    return canvas;
  }

  async function approach(event, i) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const star = stars[i];
    const target = document.getElementById(star.hash.slice(1));
    const emblem = target?.querySelector(".mf-gem");
    if (!emblem || !travel?.animate) return;
    event.preventDefault();
    if (travelling) return;
    if (paused || preference.matches) {
      visit(target, star.hash);
      return;
    }
    travelling = true;
    schedule();
    const stage = cafe.getBoundingClientRect();
    const marker = star.getBoundingClientRect();
    const x = marker.left + marker.width / 2;
    const y = marker.top + marker.height / 2;
    const size = marker.width;
    scene.style.setProperty("--camera-x", x - stage.left + "px");
    scene.style.setProperty("--camera-y", y - stage.top + "px");
    travel.style.setProperty("--travel-tint", i === 0 ? "#86576d" : "#367aab");
    const streaks = trails(colors[i]);
    travel.replaceChildren(streaks);

    // Keep one star in view as the camera leaves the portrait and reaches its heading.
    const light = document.createElement("span");
    light.className = "mf-passenger mf-gem mf-star-" + star.dataset.star;
    light.style.setProperty("--gem", size + "px");
    light.setAttribute("aria-hidden", "true");
    document.body.append(light);
    const transform = (cx, cy, scale, rotation) =>
      "translate(" + (cx - size / 2) + "px," + (cy - size / 2) + "px) scale(" + scale + ") rotate(" + rotation + "deg)";
    const start = transform(x, y, selected === i ? 1.21 : 1, parseFloat(star.style.getPropertyValue("--spin")) || 0);
    const peak = transform(innerWidth / 2, innerHeight / 2, 2.15, 180);
    star.style.visibility = "hidden";
    emblem.style.visibility = "hidden";
    cafe.classList.add("is-travelling");
    travel.style.pointerEvents = "auto";
    const curtain = travel.animate(
      [{ opacity: 0 }, { opacity: .13, offset: .31 }, { opacity: 1, offset: .92 }, { opacity: 1 }],
      { duration: 570, fill: "forwards" }
    );
    streaks.animate([{ transform: "scale(.32)", opacity: 0 }, { opacity: 1, offset: .55 }, { transform: "scale(1.65)", opacity: 0 }],
      { delay: 105, duration: 690, easing: "cubic-bezier(.42,0,.76,.54)", fill: "both" });
    const flight = light.animate([{ transform: start }, { transform: peak }],
      { duration: 570, easing: "cubic-bezier(.53,.04,.31,.99)", fill: "forwards" });
    try {
      await curtain.finished;
      visit(target, star.hash);
      const end = emblem.getBoundingClientRect();
      const landing = transform(end.left + end.width / 2, end.top + end.height / 2, end.width / size, 360);
      const arrival = light.animate([{ transform: peak }, { transform: landing }],
        { duration: 470, easing: "cubic-bezier(.35,.02,.16,1)", fill: "forwards" });
      flight.cancel();
      travel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 425, easing: "ease-out" });
      curtain.cancel();
      await arrival.finished;
    } finally {
      light.remove();
      travel.replaceChildren();
      travel.style.pointerEvents = "";
      star.style.visibility = "";
      emblem.style.visibility = "";
      cafe.classList.remove("is-travelling");
      travelling = false;
      highlight(-1);
      schedule();
    }
  }

  function highlight(index) {
    selected = index;
    stars.forEach((star, i) => {
      star.classList.toggle("is-lit", index === i);
      links[i].classList.toggle("is-lit", index === i);
    });
  }

  stars.forEach((star, i) => {
    for (const item of [star, links[i]]) {
      item.addEventListener("click", event => approach(event, i));
      item.addEventListener("pointerenter", () => highlight(i));
      item.addEventListener("focus", () => highlight(i));
      item.addEventListener("pointerleave", () => highlight(-1));
      item.addEventListener("blur", () => highlight(-1));
    }
  });
  toggle.addEventListener("click", () => setPaused(!paused));
  preference.addEventListener("change", event => setPaused(event.matches));
  cafe.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || paused) return;
    const box = cafe.getBoundingClientRect();
    pointer.aimX = (event.clientX - box.left - room.width / 2) * .035;
    pointer.aimY = (event.clientY - box.top - room.height / 2) * .035;
  });
  cafe.addEventListener("pointerleave", () => { pointer.aimX = pointer.aimY = 0; });
  document.addEventListener("visibilitychange", schedule);
  const observer = new ResizeObserver(resize);
  observer.observe(cafe);
  observer.observe(portrait);
  observer.observe(quay);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(cafe);
  toggle.hidden = false;
  resize();
  setPaused(paused);
})();
