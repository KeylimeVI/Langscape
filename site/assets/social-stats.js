(() => {
  const CACHE_KEY = "langscape_social_stats_v1";
  const CACHE_TTL_MS = 5 * 60 * 1000;

  const ghEl = document.querySelector('[data-stat="github-stars"]');
  const dcEl = document.querySelector('[data-stat="discord-members"]');
  const dlEl = document.querySelector('[data-stat="downloads"]');
  if (!ghEl && !dcEl && !dlEl) return;

  function formatCount(n) {
    if (!Number.isFinite(n) || n < 0) return "";
    if (n >= 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(Math.round(n));
  }

  function applyStats(stats) {
    if (ghEl && Number.isFinite(stats.stars)) {
      ghEl.textContent = formatCount(stats.stars);
      const link = ghEl.closest("a");
      if (link) {
        const label = `Langscape on GitHub (${stats.stars.toLocaleString()} ${stats.stars === 1 ? "star" : "stars"})`;
        link.setAttribute("aria-label", label);
        link.title = label;
      }
    }
    if (dcEl && Number.isFinite(stats.members)) {
      dcEl.textContent = formatCount(stats.members);
      const link = dcEl.closest("a");
      if (link) {
        const label = `Join Langscape on Discord (${stats.members.toLocaleString()} ${stats.members === 1 ? "member" : "members"})`;
        link.setAttribute("aria-label", label);
        link.title = label;
      }
    }
    if (dlEl && Number.isFinite(stats.downloads) && stats.downloads > 0) {
      dlEl.textContent = stats.downloads.toLocaleString();
    }
  }

  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw);
      if (cached && typeof cached.ts === "number" && Date.now() - cached.ts < CACHE_TTL_MS) {
        applyStats(cached);
        return;
      }
    }
  } catch { /* Ignore storage restrictions. */ }

  const next = { ts: Date.now(), stars: undefined, members: undefined, downloads: undefined };
  const tasks = [];

  if (ghEl) {
    tasks.push(
      fetch("https://api.github.com/repos/KeylimeVI/Langscape", {
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && Number.isFinite(data.stargazers_count)) next.stars = data.stargazers_count;
        })
        .catch(() => {})
    );
  }

  if (dcEl) {
    tasks.push(
      fetch("https://discord.com/api/v9/invites/W8JprgbEbk?with_counts=true")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && Number.isFinite(data.approximate_member_count)) {
            next.members = data.approximate_member_count;
          }
        })
        .catch(() => {})
    );
  }

  if (dlEl) {
    tasks.push(
      fetch("https://api.github.com/repos/KeylimeVI/Langscape/releases?per_page=100", {
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((releases) => {
          if (!Array.isArray(releases)) return;
          let sum = 0;
          for (const rel of releases) {
            for (const asset of rel.assets || []) {
              if (asset && asset.name === "main.js" && Number.isFinite(asset.download_count)) {
                sum += asset.download_count;
              }
            }
          }
          if (sum > 0) next.downloads = sum;
        })
        .catch(() => {})
    );
  }

  Promise.all(tasks).then(() => {
    applyStats(next);
    if (Number.isFinite(next.stars) || Number.isFinite(next.members) || Number.isFinite(next.downloads)) {
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(next));
      } catch { /* Ignore storage quota errors. */ }
    }
  });
})();
