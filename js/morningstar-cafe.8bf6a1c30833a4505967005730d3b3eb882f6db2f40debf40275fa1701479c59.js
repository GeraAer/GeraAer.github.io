(() => {
  const cafe = document.querySelector("[data-cafe]");
  if (!cafe) return;
  const scene = cafe.querySelector("[data-scene]");
  const portrait = cafe.querySelector(".mf-portrait");
  const stars = [...cafe.querySelectorAll("[data-star]")];
  const field = cafe.querySelector("[data-field]");
  const orbit = cafe.querySelector("[data-orbit]");
  const backdrop = field.getContext("2d");
  const foreground = orbit.getContext("2d");
  const motionToggle = cafe.querySelector("[data-motion]");
  const travel = document.querySelector("[data-travel]");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  if (!backdrop || !foreground) return;

  const turn = Math.PI * 2;
  const phase = -2.74;
  const tilt = -Math.PI / 10;
  const speed = .235;
  const tints = ["255, 226, 190", "159, 231, 255"];
  let randomSeed = 2119;
  const random = () => {
    randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0;
    return randomSeed / 4294967296;
  };
  const dust = Array.from({ length: 143 }, () => ({
    x: random(), y: random(), depth: .14 + random() * .86, phase: random() * turn
  }));
  const ice = Array.from({ length: 27 }, () => ({
    x: Math.pow(random(), .58), y: .09 + random() * .79, phase: random() * turn
  }));
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let room;
  let time = 0;
  let lastTick = 0;
  let frameId;
  let onScreen = true;
  let paused = motionPreference.matches;
  let travelling = false;

  function resize() {
    const { width, height } = cafe.getBoundingClientRect();
    const mobile = width <= 600;
    const density = Math.min(devicePixelRatio || 1, 2);
    const faceX = portrait.offsetLeft + portrait.offsetWidth * .56;
    const faceY = portrait.offsetTop + portrait.offsetHeight * .44;
    const clearance = Math.min(faceX, width - faceX) - (mobile ? 30 : 49);
    room = {
      width, height,
      x: faceX,
      y: faceY,
      major: Math.max(1, Math.min(width * (mobile ? .37 : .226), clearance, 316)),
      minor: Math.max(1, Math.min(height * (mobile ? .216 : .238), height - faceY - 27, 186))
    };
    for (const [canvas, context] of [[field, backdrop], [orbit, foreground]]) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
    }
    render();
  }

  function orbitPoint(angle) {
    const x = Math.cos(angle) * room.major;
    const y = Math.sin(angle) * room.minor;
    return {
      x: room.x + x * Math.cos(tilt) - y * Math.sin(tilt),
      y: room.y + x * Math.sin(tilt) + y * Math.cos(tilt)
    };
  }

  function drawBackdrop() {
    const { width, height } = room;
    backdrop.clearRect(0, 0, width, height);
    for (const dot of dust) {
      const x = (dot.x * width + time * (2 + dot.depth * 5) + pointer.x * dot.depth + width) % width;
      const y = (dot.y * height - time * (4 + dot.depth * 9) + pointer.y * dot.depth + height * 100) % height;
      const flicker = .62 + .38 * Math.sin(dot.phase + time * (1.25 + dot.depth));
      const opacity = flicker * (.17 + dot.depth * .59);
      const radius = .4 + dot.depth * dot.depth * 1.15;
      backdrop.fillStyle = "rgba(204, 237, 255, " + opacity + ")";
      backdrop.beginPath();
      backdrop.arc(x, y, radius, 0, turn);
      backdrop.fill();
      if (dot.depth > .96) {
        const glow = backdrop.createRadialGradient(x, y, 0, x, y, 9);
        glow.addColorStop(0, "rgba(179, 229, 255, " + opacity * .62 + ")");
        glow.addColorStop(1, "rgba(100, 186, 255, 0)");
        backdrop.fillStyle = glow;
        backdrop.fillRect(x - 9, y - 9, 18, 18);
      }
    }

    const facetWidth = Math.min(width * .72, 950);
    const nodes = ice.map((node) => ({
      x: width - facetWidth + node.x * facetWidth + Math.sin(node.phase + time * .25) * 19 + pointer.x * .32,
      y: height * node.y + Math.cos(node.phase + time * .22) * 14 + pointer.y * .32
    }));
    const reach = Math.min(width * .115, 147);
    nodes.forEach((p, index) => {
      let neighbor;
      for (const q of nodes.slice(index + 1)) {
        const distance = Math.hypot(p.x - q.x, p.y - q.y);
        if (distance > reach) continue;
        const opacity = (1 - distance / reach) * .44;
        backdrop.strokeStyle = "rgba(180, 225, 255, " + opacity + ")";
        backdrop.beginPath();
        backdrop.moveTo(p.x, p.y);
        backdrop.lineTo(q.x, q.y);
        backdrop.stroke();
        if (neighbor && Math.hypot(neighbor.x - q.x, neighbor.y - q.y) < reach) {
          backdrop.lineTo(neighbor.x, neighbor.y);
          backdrop.closePath();
          backdrop.fillStyle = "rgba(110, 198, 246, " + opacity * .2 + ")";
          backdrop.fill();
        }
        neighbor = q;
      }
      backdrop.fillStyle = "rgba(218, 241, 255, .7)";
      backdrop.fillRect(p.x, p.y, 1.5, 1.5);
    });
  }

  function drawOrbit() {
    foreground.clearRect(0, 0, room.width, room.height);
    foreground.beginPath();
    foreground.ellipse(room.x, room.y, room.major, room.minor, tilt, 0, turn);
    foreground.strokeStyle = "rgba(184, 222, 245, .25)";
    foreground.lineWidth = .8;
    foreground.stroke();

    stars.forEach((star, index) => {
      const angle = phase + index * Math.PI + time * speed;
      const point = orbitPoint(angle);
      const label = Math.max(78, Math.min(room.width - 78, point.x));
      star.style.setProperty("--star-x", point.x + "px");
      star.style.setProperty("--star-y", point.y + "px");
      star.style.setProperty("--label-nudge", label - point.x + "px");
      star.style.setProperty("--star-roll", angle * 13 + "deg");
      const labelClearance = room.width <= 600 ? 60 : 77;
      if (point.y > room.height - labelClearance) {
        star.dataset.labelSide = "top";
      } else if (point.y < labelClearance) {
        star.dataset.labelSide = "bottom";
      } else if (Math.abs(point.y - room.y) > 18) {
        star.dataset.labelSide = point.y < room.y ? "top" : "bottom";
      }
      const tint = tints[index];
      const pulse = .82 + Math.sin(time * 1.16 + index * 2) * .18;
      const glowRadius = Math.min(98, room.width * .172) * pulse;
      const glow = foreground.createRadialGradient(point.x, point.y, 0, point.x, point.y, glowRadius);
      glow.addColorStop(0, "rgba(" + tint + ", " + .62 * pulse + ")");
      glow.addColorStop(.22, "rgba(" + tint + ", " + .29 * pulse + ")");
      glow.addColorStop(1, "rgba(" + tint + ", 0)");
      foreground.fillStyle = glow;
      foreground.fillRect(point.x - glowRadius, point.y - glowRadius, glowRadius * 2, glowRadius * 2);

      for (let step = 1; step < 38; step += 1) {
        const from = orbitPoint(angle - step * .038);
        const to = orbitPoint(angle - (step - 1) * .038);
        const strength = Math.pow(1 - step / 38, 1.8);
        foreground.strokeStyle = "rgba(" + tint + ", " + strength * .86 + ")";
        foreground.lineWidth = .7 + strength * 2.1;
        foreground.beginPath();
        foreground.moveTo(from.x, from.y);
        foreground.lineTo(to.x, to.y);
        foreground.stroke();
        if (step % 4 === 0) {
          const offset = Math.sin(step * 3.5 + time * .95) * step * .72;
          const size = .9 + strength * 2.1;
          foreground.fillStyle = foreground.strokeStyle;
          foreground.beginPath();
          foreground.moveTo(from.x, from.y + offset - size);
          foreground.lineTo(from.x + size, from.y + offset);
          foreground.lineTo(from.x, from.y + offset + size);
          foreground.lineTo(from.x - size, from.y + offset);
          foreground.closePath();
          foreground.fill();
        }
      }
    });
  }

  function render() {
    drawBackdrop();
    drawOrbit();
  }

  function tick(now) {
    frameId = undefined;
    const dt = Math.min(.06, (now - lastTick) / 1000);
    lastTick = now;
    pointer.x += (pointer.targetX - pointer.x) * .06;
    pointer.y += (pointer.targetY - pointer.y) * .06;
    if (!stars.some((star) => star.matches(":hover, :focus-visible"))) time += dt;
    render();
    schedule();
  }

  function schedule() {
    if (frameId === undefined && onScreen && !paused && !travelling) {
      lastTick = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  }

  function setPaused(value) {
    paused = value;
    motionToggle.setAttribute("aria-pressed", value);
    schedule();
  }

  function visit(target, hash) {
    if (location.hash !== hash) history.pushState(null, "", hash);
    target.scrollIntoView({ block: "start", behavior: "instant" });
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }

  stars.forEach((star, index) => {
    star.addEventListener("click", async (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = document.getElementById(star.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (travelling) return;
      if (motionPreference.matches || paused) {
        visit(target, star.hash);
        return;
      }

      travelling = true;
      const stage = cafe.getBoundingClientRect();
      const point = star.getBoundingClientRect();
      const x = point.left + point.width / 2;
      const y = point.top + point.height / 2;
      scene.style.setProperty("--camera-x", x - stage.left + "px");
      scene.style.setProperty("--camera-y", y - stage.top + "px");
      travel.style.setProperty("--travel-x", x + "px");
      travel.style.setProperty("--travel-y", y + "px");
      travel.style.setProperty("--travel-tint", index === 0 ? "#d6e4f6" : "#96d7f7");
      cafe.classList.add("is-travelling");
      const curtain = travel.animate(
        [{ opacity: 0 }, { opacity: 0, offset: .36 }, { opacity: 1 }],
        { duration: 790, fill: "forwards" }
      );
      try {
        await curtain.finished;
        visit(target, star.hash);
      } finally {
        curtain.cancel();
        cafe.classList.remove("is-travelling");
        travelling = false;
        schedule();
      }
      travel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 470, easing: "ease-out" });
    });
  });

  motionToggle.addEventListener("click", () => setPaused(!paused));
  motionPreference.addEventListener("change", (event) => setPaused(event.matches));
  cafe.addEventListener("pointermove", (event) => {
    const bounds = cafe.getBoundingClientRect();
    pointer.targetX = (event.clientX - bounds.left - room.width / 2) * .06;
    pointer.targetY = (event.clientY - bounds.top - room.height / 2) * .06;
  });
  cafe.addEventListener("pointerleave", () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  });
  new ResizeObserver(resize).observe(cafe);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  }).observe(cafe);
  motionToggle.hidden = false;
  resize();
  setPaused(paused);
})();
