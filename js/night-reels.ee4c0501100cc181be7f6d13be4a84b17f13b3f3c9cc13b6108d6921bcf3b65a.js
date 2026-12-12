(() => {
  const videos = [...document.querySelectorAll("video[data-loop]")];
  if (!videos.length) return;
  const motion = document.querySelector("[data-motion]");
  const pref = matchMedia("(prefers-reduced-motion: reduce)");
  const zh = document.documentElement.lang.startsWith("zh");
  const visible = new Set();
  const update = video => {
    const button = video.closest(".mf-reel")?.querySelector("[data-reel-pause]");
    const manual = video.dataset.manual;
    const stop = motion ? motion.getAttribute("aria-pressed") === "true" : pref.matches;
    const blocked = manual ? manual === "pause" : stop || !!navigator.connection?.saveData;
    const enabled = visible.has(video) && !document.hidden && !video.closest("[hidden]") && !blocked;
    if (button) {
      const noun = video.closest(".ln-counter") ? (zh ? "片段" : "clip") : (zh ? "海报" : "poster");
      const label = (blocked ? (zh ? "播放" : "Play ") : (zh ? "暂停" : "Pause ")) + noun;
      button.hidden = false;
      button.setAttribute("aria-pressed", String(blocked));
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    if (!enabled) { video.pause(); return; }
    if (!video.hasAttribute("src")) video.src = video.dataset.loop;
    video.muted = true;
    video.play().catch(error => {
      if (error.name === "AbortError") return;
      video.dataset.manual = "pause";
      if (error.name === "NotAllowedError") update(video);
      else if (button) button.hidden = true;
    });
  };
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
    update(entry.target);
  }), { threshold: .01 });
  for (const video of videos) {
    const button = video.closest(".mf-reel")?.querySelector("[data-reel-pause]");
    button?.addEventListener("click", () => {
      video.dataset.manual = button.getAttribute("aria-pressed") === "true" ? "play" : "pause";
      update(video);
    });
    observer.observe(video);
  }
  const reset = () => videos.forEach(video => { delete video.dataset.manual; update(video); });
  if (motion) new MutationObserver(reset).observe(motion, {attributeFilter:["aria-pressed"]});
  else pref.addEventListener("change", reset);
  document.addEventListener("visibilitychange", () => videos.forEach(update));
  window.addEventListener("pageshow", () => videos.forEach(update));
})();
