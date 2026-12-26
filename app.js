// Builds the page from content.js. You normally don't need to edit this file.
(function () {
  const S = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.5 2.5 4.5 5 4.5"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l16 16M20 4L4 20"/></svg>',
    twitch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 3h16v11l-4 4h-4l-3 3v-3H4z"/><path d="M11 8v4M15 8v4"/></svg>',
    discord: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 6c2-1.5 4.5-2 7-2s5 .5 7 2c1.5 3 2 6 2 10-1.5 1.5-3.5 2.5-5 3l-1-2.5c-1 .3-2 .5-3 .5s-2-.2-3-.5L8 19c-1.5-.5-3.5-1.5-5-3 0-4 .5-7 2-10z"/><circle cx="9" cy="12" r="1.3" fill="currentColor"/><circle cx="15" cy="12" r="1.3" fill="currentColor"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
  };
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
  const icon = (p) => ICONS[p] || ICONS.link;
  const nice = (t) => String(t).replace(/\b\w/g, (c) => c.toUpperCase()); // "sim racing" -> "Sim Racing"

  // If a big or Shorts thumbnail doesn't exist, swap in the normal one. For a missing picture YouTube
  // sends a small grey 120px placeholder, which counts as "loaded", so check both events.
  // (These events don't bubble, so listen in capture.)
  const useFallback = (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG" || !img.dataset.fallback) return;
    if (e.type === "load" && img.naturalWidth !== 120) return;
    const next = img.dataset.fallback;
    delete img.dataset.fallback;
    img.removeAttribute("srcset");
    img.src = next;
  };
  document.addEventListener("error", useFallback, true);
  document.addEventListener("load", useFallback, true);

  // ---- header / hero ----
  document.title = S.name || "My Channel";
  $("logo").textContent = S.name || "";
  $("name").textContent = S.name || "";
  $("tagline").textContent = S.tagline || "";
  $("bio").textContent = S.bio || "";
  $("footer-text").textContent = S.footer || "";
  if (!S.footer) $("footer-text").hidden = true;
  $("footer-name").textContent = S.name || "";
  $("year").textContent = new Date().getFullYear();

  const avatar = $("avatar");
  if (avatar.firstElementChild) { /* already in the HTML (written at publish time) */ }
  else if (S.avatar) avatar.innerHTML = `<img src="${esc(S.avatar)}" alt="" width="400" height="400" referrerpolicy="no-referrer">`;
  else avatar.textContent = (S.name || "?").replace(/[^a-z0-9]/gi, "").charAt(0).toUpperCase();

  const socials = S.socials || [];
  if (!$("social-row").firstElementChild) $("social-row").innerHTML = socials.map((s) =>
    `<a class="social-btn" data-platform="${esc(s.platform)}" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}" title="${esc(s.label)}">${icon(s.platform)}</a>`
  ).join("");

  // ---- videos ----
  // Hand-picked videos (content.js) + automatic uploads (videos.js); hand-picked wins.
  const hidden = new Set(S.hideVideos || []);
  const manual = S.videos || [];
  const manualIds = new Set(manual.map((v) => v.youtubeId).filter(Boolean));
  const auto = S.autoVideos === false ? [] : (window.AUTO_VIDEOS || []).filter((v) => !manualIds.has(v.youtubeId));
  const videos = manual.concat(auto).filter((v) => !hidden.has(v.youtubeId)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const fmtDate = (d) => {
    const t = new Date(d + "T00:00:00");
    return isNaN(t) ? esc(d) : t.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  };
  const thumb = (v, big) => {
    if (v.short && v.youtubeId && !v.thumbnail) {
      // Shorts get YouTube's vertical thumbnail (falls back to the normal one if missing).
      const id = encodeURIComponent(v.youtubeId);
      return `<div class="thumb thumb-short"><img src="https://i.ytimg.com/vi_webp/${id}/oar2.webp" alt="" loading="lazy" width="720" height="1280"
        data-fallback="https://i.ytimg.com/vi/${id}/hqdefault.jpg"><span class="play">${PLAY}</span></div>`;
    }
    if (big && v.youtubeId && !v.thumbnail) {
      // The featured video is shown large, so it gets the sharp 1280px picture, loaded first.
      const id = encodeURIComponent(v.youtubeId);
      return `<div class="thumb"><img src="https://i.ytimg.com/vi_webp/${id}/hq720.webp" alt="" width="1280" height="720" fetchpriority="high"
        data-fallback="https://i.ytimg.com/vi/${id}/mqdefault.jpg"><span class="play">${PLAY}</span></div>`;
    }
    // Two sizes: the browser takes the bigger one on sharp screens and big cards.
    const yt = v.thumbnail || !v.youtubeId ? "" : `https://i.ytimg.com/vi_webp/${encodeURIComponent(v.youtubeId)}/`;
    const img = v.thumbnail || (yt && yt + "mqdefault.webp");
    const more = yt && ` srcset="${yt}mqdefault.webp 320w, ${yt}hqdefault.webp 480w" sizes="(max-width: 760px) 46vw, 350px" data-fallback="https://i.ytimg.com/vi/${encodeURIComponent(v.youtubeId)}/mqdefault.jpg"`;
    return `<div class="thumb">${img ? `<img src="${esc(img)}"${more} alt="" loading="lazy" width="320" height="180">` : `<span class="ph">no video yet</span>`}
      <span class="play">${PLAY}</span></div>`;
  };
  // Shorts titles often end in "| sandwichjerry on #Twitch"; hide that tail on the cards.
  const cleanTitle = (v) => v.short ? String(v.title).replace(/\s*\|\s*[^|]*\bon #?Twitch\s*$/i, "") : v.title;

  // Featured: a pinned YouTube ID from content.js, or (default) the newest normal upload.
  const featSetting = String(S.featured || "latest").trim();
  const pinned = featSetting !== "latest" ? videos.find((v) => v.youtubeId === featSetting) : null;
  const feat = pinned || videos.find((v) => v.featured) || videos.find((v) => !v.short);
  if (feat) {
    const f = $("featured");
    f.hidden = false;
    f.innerHTML = `<div role="button" tabindex="0" data-i="${videos.indexOf(feat)}" class="feat-thumb" aria-label="Play: ${esc(feat.title)}">${thumb(feat, true)}</div>
      <div><span class="label">${feat === pinned || feat.featured ? "★ featured" : "★ latest upload"}</span><h3>${esc(feat.title)}</h3>${feat.description ? `<p>${esc(feat.description)}</p>` : `<p>${fmtDate(feat.date)}${(feat.tags || []).length ? " · " + (feat.tags || []).map(nice).map(esc).join(" · ") : ""}</p>`}
      <button class="btn" data-i="${videos.indexOf(feat)}">${PLAY.replace('<svg', '<svg width="14" height="14"')} Watch now</button></div>`;
  }

  // Filters: "All" = normal videos, one chip per tag, and "Shorts" for vertical clips.
  const longVideos = videos.filter((v) => !v.short);
  const hasShorts = videos.some((v) => v.short);
  const tags = [...new Set(longVideos.flatMap((v) => v.tags || []))];
  let active = "all";
  let query = "";
  const filters = $("filters");
  const search = $("video-search");
  const renderFilters = () => {
    filters.innerHTML = ["all", ...tags, ...(hasShorts ? ["shorts"] : [])].map((t) =>
      `<button class="chip ${t === active ? "active" : ""} ${t === "shorts" ? "chip-shorts" : ""}" data-tag="${esc(t)}" aria-pressed="${t === active}">${esc(nice(t))}</button>`).join("");
  };
  const matches = (v, words) => {
    const hay = [v.title, v.description, ...(v.tags || []), v.short ? "short shorts" : ""].join(" ").toLowerCase();
    return words.every((w) => hay.includes(w));
  };
  // Show 12 videos at a time (Shorts: 16); "Load more" adds the next batch.
  // A search always shows every match.
  const PAGE = 12, PAGE_SHORTS = 16;
  const pageSize = () => (active === "shorts" ? PAGE_SHORTS : PAGE);
  let shown = PAGE;
  let currentList = [];
  const cardHTML = ([v, i]) =>
    `<button class="card${v.short ? " card-short" : ""}" data-i="${i}">${thumb(v)}<div class="card-body"><h3>${esc(cleanTitle(v))}</h3>
      <div class="meta"><span>${fmtDate(v.date)}</span>${v.short ? `<span class="tag">Short</span>` : (v.tags || []).map((t) => `<span class="tag">${esc(nice(t))}</span>`).join("")}</div></div></button>`;
  const moreBtn = $("load-more");
  const paintMore = (words) => {
    const left = words.length ? 0 : currentList.length - shown;
    moreBtn.hidden = left <= 0;
    if (left > 0) moreBtn.innerHTML = `Load more <span>(${left} left)</span>`;
  };
  const renderGrid = () => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    currentList = videos.map((v, i) => [v, i]).filter(([v]) => {
      if (active === "shorts") return v.short && matches(v, words);
      if (active !== "all") return !v.short && (v.tags || []).includes(active) && matches(v, words);
      // "All": normal videos, minus the featured one shown right above. A search looks through everything.
      return words.length ? matches(v, words) : !v.short && v !== feat;
    });
    const visible = words.length ? currentList : currentList.slice(0, shown);
    const grid = $("video-grid");
    grid.classList.toggle("shorts-mode", active === "shorts");
    grid.innerHTML = visible.length ? visible.map(cardHTML).join("")
      : `<p class="empty">${words.length ? `No videos match “${esc(query.trim())}”.` : "No videos with this tag yet."}</p>`;
    $("video-count").textContent = words.length ? `${currentList.length} result${currentList.length === 1 ? "" : "s"}` : "";
    paintMore(words);
  };
  moreBtn.addEventListener("click", () => {
    const from = shown;
    shown += pageSize();
    const grid = $("video-grid");
    grid.insertAdjacentHTML("beforeend", currentList.slice(from, shown).map(cardHTML).join(""));
    const firstNew = grid.querySelectorAll(".card")[from];
    if (firstNew) firstNew.focus({ preventScroll: true });
    paintMore([]);
  });
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tag]");
    if (!b) return;
    active = b.dataset.tag;
    shown = pageSize();
    renderFilters(); renderGrid();
  });
  search.addEventListener("input", () => { query = search.value; shown = pageSize(); renderGrid(); });
  // Press "/" anywhere to jump to the search box (like YouTube); Esc clears it.
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName) && !$("player").open) {
      e.preventDefault();
      if (typeof selectTab === "function") selectTab("youtube");
      search.focus({ preventScroll: true });
      $("content").scrollIntoView({ behavior: "instant" }); // so the results are in view while you type
    }
  });
  // Keyboard: Enter plays the top result, arrow down goes into the results, arrows move between
  // them, arrow up from the first row goes back to the search box. Esc clears.
  const videoGrid = $("video-grid");
  const hasKeyboard = matchMedia("(hover: hover)");
  const key = search.parentElement.querySelector("kbd");
  const paintKey = () => {
    const on = !!query.trim() && currentList.length > 0 && hasKeyboard.matches;
    key.textContent = on ? "Enter" : "/";
    search.parentElement.classList.toggle("can-enter", on);
    videoGrid.classList.toggle("top-hit", on);
  };
  const clearSearch = () => { search.value = ""; query = ""; shown = pageSize(); renderGrid(); paintKey(); };
  search.addEventListener("input", paintKey);
  search.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    const first = videoGrid.querySelector(".card");
    if (e.key === "Escape") { e.preventDefault(); clearSearch(); search.blur(); }
    else if (e.key === "ArrowDown" && first) { e.preventDefault(); first.focus(); }
    else if (e.key === "Enter") {
      e.preventDefault(); // or the same key press also hits the player's close button
      if (!hasKeyboard.matches) search.blur(); // phones: just put the on-screen keyboard away
      else if (query.trim() && first) first.click();
    }
  });
  videoGrid.addEventListener("keydown", (e) => {
    const card = e.target.closest(".card");
    if (!card || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && query) { e.preventDefault(); clearSearch(); search.focus(); return; }
    const cards = [...videoGrid.querySelectorAll(".card")];
    const cols = cards.filter((c) => c.offsetTop === cards[0].offsetTop).length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = cards.indexOf(card) + step;
    if (to < 0) { if (e.key === "ArrowUp") search.focus(); return; }
    // From the row above a half-filled last row, arrow down lands on the last video.
    const next = cards[to] || (e.key === "ArrowDown" && card.offsetTop < cards[cards.length - 1].offsetTop ? cards[cards.length - 1] : null);
    if (next) { next.focus({ preventScroll: true }); next.scrollIntoView({ block: "nearest" }); }
  });
  renderFilters(); renderGrid();

  // ---- tabs: YouTube / Instagram, with a sliding pill ----
  const tabsEl = $("tabs"), pill = $("tab-pill");
  const GH = window.GITHUB_DATA || null;
  const hasGitHub = !!(GH && (GH.projects || []).length);
  const TABS = ["youtube", "instagram", ...(hasGitHub ? ["github"] : [])];
  if (!hasGitHub) $("tab-github").remove();
  // Anime-style label: big title letters (each its own span so they can bounce) + small katakana under it.
  const animeLabel = (en, jp) =>
    `<span class="al" aria-hidden="true"><span class="al-en">${[...en].map((c, i) => `<span class="ch">${esc(c)}</span>`).join("")}</span><span class="al-jp">${esc(jp)}</span></span>`;
  const replay = (el, cls) => {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    clearTimeout(el["_t" + cls]); el["_t" + cls] = setTimeout(() => el.classList.remove(cls), 1000);
  };
  // Puts a label in place and numbers its letters (--i) so they can animate one after another.
  const setLabel = (el, html) => {
    el.innerHTML = html;
    el.querySelectorAll(".al-en .ch").forEach((c, i) => c.style.setProperty("--i", i));
  };
  setLabel($("tab-youtube"), ICONS.youtube + animeLabel("YouTube", "ユーチューブ"));
  setLabel($("tab-instagram"), ICONS.instagram + animeLabel("Instagram", "インスタグラム"));
  if (hasGitHub) setLabel($("tab-github"), ICONS.github + animeLabel("GitHub", "ギットハブ"));
  let currentTab = "youtube";
  const movePill = () => {
    const btn = $("tab-" + currentTab);
    pill.style.width = btn.offsetWidth + "px";
    pill.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
  };
  // Pop the tab's items in one after another (the first ~12; the rest appear together).
  const popPanel = (panel) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panel.querySelectorAll(".chip, .card, .ig-head, .ig-tile, .gh-project, .gh-entry").forEach((el, i) => {
      el.style.setProperty("--k", Math.min(i, 12));
    });
    panel.classList.remove("popping"); void panel.offsetWidth; panel.classList.add("popping");
    clearTimeout(panel._pop); panel._pop = setTimeout(() => panel.classList.remove("popping"), 900);
  };
  const selectTab = (name, focus) => {
    if (!TABS.includes(name) || name === currentTab) return;
    currentTab = name;
    TABS.forEach((t) => {
      const on = t === name, btn = $("tab-" + t), panel = $("panel-" + t);
      btn.setAttribute("aria-selected", on);
      btn.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
      if (on) popPanel(panel);
    });
    if (focus) $("tab-" + name).focus();
    movePill();
  };
  // If the address already names a tab (…/#instagram), keep it in step with the tab you're on.
  const syncHash = () => {
    if (TABS.includes(location.hash.slice(1))) history.replaceState(null, "", "#" + currentTab);
  };
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    selectTab(b.dataset.tab);
    syncHash();
  });
  tabsEl.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = TABS.indexOf(currentTab) + (e.key === "ArrowRight" ? 1 : -1);
    selectTab(TABS[(i + TABS.length) % TABS.length], true);
    syncHash();
  });
  // Nav links (#youtube / #instagram) pick the tab and scroll to it.
  const fromHash = () => {
    const h = location.hash.slice(1);
    if (TABS.includes(h)) {
      selectTab(h);
      $("content").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  };
  window.addEventListener("hashchange", fromHash);
  // The two small panels at the top. A second click on the same one doesn't change the address, so handle it here.
  document.querySelectorAll(".mp").forEach((a) => a.addEventListener("click", () => {
    if (a.hash === location.hash) fromHash();
  }));
  window.addEventListener("resize", movePill);
  if (document.fonts) document.fonts.ready.then(movePill);
  // The Japanese letters of the font load a bit later and make the tabs wider;
  // re-measure whenever a tab changes size so the pill always fits.
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => movePill());
    tabsEl.querySelectorAll(".tab").forEach((b) => ro.observe(b));
  }
  movePill();
  requestAnimationFrame(() => tabsEl.classList.add("ready")); // no slide on first paint
  fromHash();

  // ---- Instagram grid ----
  const IG = S.instagram || {};
  // Newest first, with pinned posts (pinned: true) ahead of everything.
  const posts = (IG.posts || []).slice().sort((a, b) => !!b.pinned - !!a.pinned || String(b.date).localeCompare(String(a.date)));
  if (posts.length && !$("mp-insta").querySelector("img")) { // first post as the panel picture (normally already in the HTML)
    const img = new Image();
    img.src = posts[0].image; img.alt = "";
    img.onerror = () => img.remove();
    $("mp-insta").prepend(img);
  }
  const igUrl = (p) => `https://www.instagram.com/${p.type === "reel" ? "reel" : "p"}/${encodeURIComponent(p.code)}/`;
  $("ig-head").innerHTML = `${ICONS.instagram}<div><strong>${esc(IG.handle || "")}</strong>
      <span>Latest photos and reels</span></div>
      ${IG.url ? `<a class="btn" href="${esc(IG.url)}" target="_blank" rel="noopener">Follow ↗</a>` : ""}`;
  const REEL = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>';
  $("ig-grid").innerHTML = posts.length ? posts.map((p, i) =>
    `<button class="ig-tile" data-ig="${i}" aria-label="${esc((p.type === "reel" ? "Reel" : "Photo") + " from " + fmtDate(p.date))}">
       <img src="${esc(p.image)}" alt="" loading="lazy" width="480" height="640">
       ${p.type === "reel" ? `<span class="ig-badge">${REEL}</span>` : ""}
       <span class="ig-date">${fmtDate(p.date)}</span>
     </button>`).join("") : `<p class="empty">No Instagram posts added yet.</p>`;

  // ---- GitHub tab: projects + changelog (from github.js, refreshed on every site update) ----
  if (hasGitHub) {
    const REPO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v16H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5"/></svg>';
    const STAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
    const thisSite = location.pathname.split("/").filter(Boolean)[0] || "";
    $("gh-head").innerHTML = `${ICONS.github}<div><strong>@${esc(GH.user)}</strong>
        <span>Projects I build and what changed lately</span></div>
        <a class="btn" href="${esc(GH.url)}" target="_blank" rel="noopener" data-gh="profile">Follow ↗</a>`;
    // Your own projects first; this website's repo (updated by the robot all the time) goes last.
    const projects = GH.projects.slice().sort((a, b) => (a.name === thisSite) - (b.name === thisSite));
    $("gh-projects").innerHTML = projects.map((p) => `
      <article class="gh-project">
        <div class="gh-project-top">${REPO}<a href="${esc(p.url)}" target="_blank" rel="noopener" data-gh="${esc(p.name)}"><strong>${esc(p.name)}</strong></a>
          ${p.name === thisSite ? `<span class="gh-badge">this website</span>` : ""}
          ${p.release ? `<span class="gh-badge gh-badge-solid">${esc(p.release.tag)}</span>` : ""}</div>
        ${p.description ? `<p>${esc(p.description)}</p>` : ""}
        ${(p.topics || []).length ? `<div class="gh-topics">${p.topics.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        <div class="gh-project-foot">
          <span class="meta">${p.language ? `<span class="gh-lang"></span>${esc(p.language)}` : ""}${p.stars ? `<span>${STAR}${p.stars}</span>` : ""}<span>Updated ${fmtDate(p.updated)}</span></span>
          <span class="gh-actions">
            ${p.release ? `<a class="btn btn-small btn-solid" href="${esc(p.release.url)}" target="_blank" rel="noopener" data-gh="${esc(p.name)}-download">Download ↓</a>` : ""}
            <a class="btn btn-small" href="${esc(p.url)}" target="_blank" rel="noopener" data-gh="${esc(p.name)}">Code ↗</a>
          </span>
        </div>
      </article>`).join("");

    // GitHub gives times in UTC; show each date in the visitor's own time zone.
    const localDate = (d) => {
      const t = new Date(d + "Z");
      return isNaN(t) ? esc(d) : t.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    };
    const LOG_PAGE = 10;
    const log = GH.changelog || [];
    let logShown = LOG_PAGE;
    const multiRepo = new Set(log.map((e) => e.repo)).size > 1;
    const entryHTML = (e) => `
      <li class="gh-entry gh-${e.kind}">
        <span class="gh-dot" aria-hidden="true"></span>
        <div class="gh-entry-body">
          <div class="gh-entry-top">${e.kind === "release" ? `<span class="gh-badge gh-badge-solid">★ ${esc(e.tag)}</span>` : ""}${multiRepo ? `<span class="gh-badge">${esc(e.repo)}</span>` : ""}<time datetime="${esc(e.date)}Z">${localDate(e.date)}</time></div>
          <a href="${esc(e.url)}" target="_blank" rel="noopener" data-gh="${esc(e.repo)}-${e.kind}">${esc(e.title)}</a>
          ${e.kind === "release" && e.text ? `<p>${esc(e.text)}</p>` : ""}
          ${e.kind === "commit" ? `<code>${esc(e.sha)}</code>` : ""}
        </div>
      </li>`;
    const logMore = $("gh-more");
    const paintLog = () => {
      const left = log.length - logShown;
      logMore.hidden = left <= 0;
      if (left > 0) logMore.innerHTML = `Show more <span>(${left} left)</span>`;
    };
    $("gh-log").innerHTML = log.slice(0, logShown).map(entryHTML).join("");
    $("gh-all").href = GH.url;
    paintLog();
    logMore.addEventListener("click", () => {
      const from = logShown;
      logShown += LOG_PAGE;
      $("gh-log").insertAdjacentHTML("beforeend", log.slice(from, logShown).map(entryHTML).join(""));
      paintLog();
    });
  }

  // ---- My setup ----
  const setup = S.setup || [];
  if (setup.length) {
    $("setup").hidden = false;
    if (!$("setup-grid").firstElementChild) $("setup-grid").innerHTML = setup.map((g) =>
      `<div class="setup-card"><h3>${esc(g.name)}<span class="jp" lang="ja" aria-hidden="true">${esc(g.jp || "")}</span></h3>
        <dl>${(g.items || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>`
    ).join("");
  }

  // ---- Twitch LIVE badge ----
  // Asks decapi.me (a free public Twitch helper) whether the channel is streaming.
  const twitchUser = String(S.twitchLive || "").trim();
  if (/^[a-z0-9_]{3,25}$/i.test(twitchUser)) {
    const badge = $("live-badge");
    badge.href = `https://www.twitch.tv/${twitchUser}`;
    let wasLive = false;
    const shortUptime = (t) => t.split(",").slice(0, 2).join(",").trim(); // "2 hours, 3 minutes"
    const setLive = (live, game, uptime) => {
      badge.hidden = !live;
      $("live-meta").textContent = live && game ? " · " + game : "";
      $("live-time").textContent = live && uptime ? " · " + shortUptime(uptime) : "";
      badge.title = live ? `Watch ${twitchUser} live on Twitch` : "";
      document.querySelectorAll('[data-platform="twitch"]').forEach((el) => {
        el.classList.toggle("is-live", live);
        if (el.classList.contains("link-item")) {
          const h = el.querySelector("div span");
          if (h) h.textContent = live ? "● LIVE now" : twitchUser;
        }
      });
      if (live && !wasLive) replay(badge, "pop");
      wasLive = live;
    };
    const ask = async (what) => {
      const r = await fetch(`https://decapi.me/twitch/${what}/${twitchUser}`, { cache: "no-store" });
      if (!r.ok) throw new Error("status " + r.status); // busy or down: that's not the same as "offline"
      return (await r.text()).trim();
    };
    let lastCheck = 0;
    const checkLive = async () => {
      if (Date.now() - lastCheck < 60000) return; // at most once a minute, even when switching tabs a lot
      lastCheck = Date.now();
      try {
        const uptime = await ask("uptime");
        const live = /\b\d+\s+(second|minute|hour|day)s?\b/i.test(uptime) && !/offline/i.test(uptime);
        let game = "";
        if (live) {
          try { game = await ask("game"); } catch (e) {}
          if (game.length > 60 || /error|not found|no game/i.test(game)) game = "";
        }
        setLive(live, game, live ? uptime : "");
      } catch (e) { /* service unreachable: keep current state */ }
    };
    checkLive();
    setInterval(() => { if (!document.hidden) checkLive(); }, 120000); // every 2 minutes
    document.addEventListener("visibilitychange", () => { if (!document.hidden) checkLive(); });
  }

  // ---- visitor stats (GoatCounter, only if a code is set in content.js) ----
  const gcCode = String(S.goatcounter || "").trim().toLowerCase();
  const track = (path, title) => {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title, event: true }); } catch (e) {}
  };
  if (/^[a-z0-9-]+$/.test(gcCode)) {
    const gc = document.createElement("script");
    gc.async = true;
    gc.src = "https://gc.zgo.at/count.js";
    gc.dataset.goatcounter = `https://${gcCode}.goatcounter.com/count`;
    document.body.appendChild(gc);
    // Count which things people click: videos, Instagram posts, social links, tabs.
    document.addEventListener("click", (e) => {
      const v = e.target.closest("[data-i]");
      if (v && !v.closest("dialog")) { const x = videos[+v.dataset.i]; if (x) track(`video/${x.youtubeId || x.url}`, x.title); }
      const gh = e.target.closest("[data-gh]");
      if (gh) track(`github/${gh.dataset.gh}`, "GitHub: " + gh.dataset.gh);
      const g = e.target.closest("[data-ig]");
      if (g) { const p = posts[+g.dataset.ig]; if (p) track(`instagram/${p.code}`, "Instagram " + p.type); }
      const l = e.target.closest(".social-btn, .link-item");
      if (l) track(`link/${l.hostname}`, "Link: " + (l.getAttribute("aria-label") || l.querySelector("strong")?.textContent || l.hostname));
      const t = e.target.closest("[data-tab]");
      if (t) track(`tab/${t.dataset.tab}`, "Tab: " + t.dataset.tab);
    }, true);
  }

  // The opening is the page's one big moment. Take its class off once it has played.
  if (document.documentElement.classList.contains("intro")) {
    setTimeout(() => document.documentElement.classList.remove("intro"), 2600);
  }

  // ---- back to top (appears once you've scrolled past the top part) ----
  const toTop = $("to-top");
  const paintToTop = () => toTop.classList.toggle("show", window.scrollY > 700);
  window.addEventListener("scroll", paintToTop, { passive: true });
  toTop.addEventListener("click", () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  });
  paintToTop();

  // ---- theme switch (dark monochrome / light) ----
  const root = document.documentElement;
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  const toggle = $("theme-toggle");
  const current = () => root.dataset.theme || "dark";
  const paintToggle = () => {
    const light = current() === "light";
    setLabel(toggle, light ? MOON + animeLabel("Dark", "ダーク") : SUN + animeLabel("Light", "ライト"));
    document.querySelector('meta[name="theme-color"]').content = light ? "#f7f7f7" : "#0b0b0b"; // phone browser bar
    toggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  const applyTheme = (next) => {
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    paintToggle();
    replay(toggle, "spin");
  };
  toggle.addEventListener("click", () => {
    const next = current() === "light" ? "dark" : "light";
    toggle.classList.remove("spin");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) {
      // Older browsers: colors fade smoothly via CSS instead.
      root.classList.add("theme-fade");
      applyTheme(next);
      setTimeout(() => root.classList.remove("theme-fade"), 600);
      return;
    }
    // Circle that grows out of the button and reveals the new theme.
    const r = toggle.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => applyTheme(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.65, 0, .35, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {}); // skipped (e.g. the phone was turned mid-way): the theme still changes
  });
  paintToggle();

  // ---- player ----
  const dlg = $("player");
  const open = (v) => {
    if (v.url && !v.youtubeId) { window.open(v.url, "_blank", "noopener"); return; }
    dlg.classList.remove("ig-mode");
    dlg.classList.toggle("short-mode", !!v.short); // tall player for vertical videos
    $("player-link").hidden = true;
    $("player-title").textContent = v.title;
    $("player-frame").innerHTML = v.youtubeId
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtubeId)}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(v.title)}"></iframe>`
      : `<p class="ph-msg">No video linked yet.<br>Add a <code>youtubeId</code> for this video in <code>content.js</code>.</p>`;
    dlg.showModal();
  };
  const openIg = (p) => {
    dlg.classList.remove("short-mode");
    dlg.classList.add("ig-mode");
    $("player-title").textContent = p.caption || (p.type === "reel" ? "Reel" : "Photo") + " · " + fmtDate(p.date);
    const link = $("player-link");
    link.href = igUrl(p); link.textContent = "Open on Instagram ↗"; link.hidden = false;
    $("player-frame").innerHTML = `<iframe src="${igUrl(p)}embed/" title="Instagram post" allowfullscreen scrolling="no"></iframe>`;
    dlg.showModal();
  };
  const phone = matchMedia("(max-width: 760px)"), calmPlayer = matchMedia("(prefers-reduced-motion: reduce)");
  // Closes with a short animation: slides down on phones, fades elsewhere.
  let closing = 0;
  const close = () => {
    if (!dlg.open || closing) return;
    if (calmPlayer.matches) { dlg.close(); return; }
    dlg.classList.add("closing");
    if (phone.matches) dlg.style.transform = "translateY(100%)";
    closing = setTimeout(() => dlg.close(), phone.matches ? 260 : 140);
  };
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Esc, or Back on Android

  // Phones: hold the panel by its top or bottom edge and flick it down to close.
  let drag = null;
  dlg.addEventListener("pointerdown", (e) => {
    if (!phone.matches || closing || !e.isPrimary || e.target === dlg && e.clientY < dlg.getBoundingClientRect().top) return;
    if (e.target.closest("button, a, iframe")) return;
    drag = { y: e.clientY, dy: 0, h: dlg.offsetHeight, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
    dlg.setPointerCapture(e.pointerId);
    dlg.classList.add("dragging");
  });
  dlg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dt = e.timeStamp - drag.lastT;
    if (dt > 0) drag.v = (e.clientY - drag.lastY) / dt; // pixels per millisecond
    drag.lastY = e.clientY; drag.lastT = e.timeStamp;
    drag.dy = e.clientY - drag.y;
    // Follows the finger down; pulling up only gives a little.
    dlg.style.transform = `translateY(${drag.dy > 0 ? drag.dy : -Math.sqrt(-drag.dy)}px)`;
  });
  const endDrag = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    dlg.classList.remove("dragging");
    const flick = d.v > .4 && d.dy > 10 && e.timeStamp - d.lastT < 80;
    if (e.type === "pointerup" && (flick || d.dy > d.h * .3)) close();
    else dlg.style.transform = ""; // springs back
  };
  dlg.addEventListener("pointerup", endDrag);
  dlg.addEventListener("pointercancel", endDrag);
  dlg.addEventListener("close", () => {
    clearTimeout(closing); closing = 0; drag = null;
    dlg.classList.remove("closing", "dragging"); dlg.style.transform = "";
    $("player-frame").innerHTML = "";
  });
  // A tap on the dark area closes it; the panel's own edge doesn't.
  dlg.addEventListener("click", (e) => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  $("player-close").addEventListener("click", close);

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-i]");
    if (el && !el.closest("dialog")) open(videos[+el.dataset.i]);
    const ig = e.target.closest("[data-ig]");
    if (ig) openIg(posts[+ig.dataset.ig]);
  });
  document.addEventListener("keydown", (e) => {
    const el = e.target.closest && e.target.closest('[role="button"][data-i]');
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(videos[+el.dataset.i]); }
  });
})();
