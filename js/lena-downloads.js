(() => {
  const releaseRoot = "https://github.com/GeraAer/GeraAer.github.io/releases/download/";
  const packages = { pocket: "com.lenalab.homev01", rokid: "com.lenalab.homev01.rokid" };
  function olderVersion(candidate, floor) {
    const left = candidate.split(".").map(Number), right = floor.split(".").map(Number);
    for (let index = 0; index < Math.max(left.length, right.length); index++) {
      const difference = (left[index] || 0) - (right[index] || 0);
      if (difference !== 0) return difference < 0;
    }
    return false;
  }
  function show(channel, item) {
    const link = document.querySelector('[data-lena-build="' + channel + '"]');
    if (!link || !item || typeof item.url !== "string" || !item.url.startsWith(releaseRoot)) return;
    if (!/^\d+(?:\.\d+){2,3}$/.test(item.versionName) || !Number.isSafeInteger(item.size) || item.size <= 0) return;
    if (channel === "windows" ? item.platform !== channel : item.packageName !== packages[channel]) return;
    if (link.dataset.minCode && (!Number.isSafeInteger(item.versionCode) || item.versionCode < Number(link.dataset.minCode))) return;
    if (link.dataset.version && olderVersion(item.versionName, link.dataset.version)) return;
    link.href = item.url;
    link.nextElementSibling.textContent = "v" + item.versionName + " · " + (item.size / 1048576).toFixed(1) + " MiB";
  }
  async function load(path, update) {
    try {
      const response = await fetch(path, { cache: "no-cache", credentials: "omit" });
      if (response.ok) update(await response.json());
    } catch { /* The server-rendered direct release links remain usable offline. */ }
  }
  load("/lena-updates/desktop.json", item => show("windows", item));
  load("/lena-updates/stable.json", feed => {
    if (feed.schema !== 1 || !feed.channels) return;
    for (const name of Object.keys(packages)) show(name, feed.channels[name]);
  });
})();
