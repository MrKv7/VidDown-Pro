/* ============================================
   VIDDOWN PRO - Complete JavaScript File
   Developed by Ktec Solutions - Kavindu Nilanga Lyr
   Version: 2.0 - Fixed YouTube Bot Detection
   ============================================ */

"use strict";

// ============ CONSTANTS & STATE ============
const API_BASE = "/.netlify/functions";
let currentVideoData = null;
let searchCount = 500;
let descriptionExpanded = { yt: false, fb: false, tt: false };

// ============ DOM READY ============
document.addEventListener("DOMContentLoaded", () => {
  initClock();
  initParticles();
  initPlatformTabs();
  initMobileMenu();
  initPasteButtons();
  initScrollEffects();
  initEnterKeyListeners();
  loadUserCount();
  animateCounterOnLoad();
  initInputValidation();
});

// ============================================================
//  CLOCK & DATE
// ============================================================
function initClock() {
  function updateClock() {
    const now = new Date();

    const hours   = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const timeStr = `${hours}:${minutes}:${seconds}`;

    const longDate = now.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    const shortDate = `${String(now.getDate()).padStart(2, "0")}/${String(
      now.getMonth() + 1
    ).padStart(2, "0")}/${now.getFullYear()}`;

    const clockMap = {
      clockTime:        timeStr,
      clockDate:        longDate,
      mobileClockTime:  timeStr,
      mobileClockDate:  longDate,
      footerClockTime:  timeStr,
      footerClockDate:  shortDate,
      footerYear:       String(now.getFullYear()),
    };

    Object.entries(clockMap).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });
  }

  updateClock();
  setInterval(updateClock, 1000);
}

// ============================================================
//  BACKGROUND PARTICLES
// ============================================================
function initParticles() {
  const container = document.getElementById("particles");
  if (!container) return;

  const colors = [
    "rgba(255,0,0,0.5)",
    "rgba(24,119,242,0.5)",
    "rgba(254,44,85,0.5)",
    "rgba(124,58,237,0.5)",
    "rgba(59,130,246,0.5)",
    "rgba(16,185,129,0.5)",
    "rgba(37,244,238,0.5)",
  ];

  const count = window.innerWidth < 768 ? 14 : 28;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.classList.add("particle");

    const size     = Math.random() * 4 + 2;
    const left     = Math.random() * 100;
    const duration = Math.random() * 20 + 15;
    const delay    = Math.random() * 20;
    const color    = colors[Math.floor(Math.random() * colors.length)];

    el.style.cssText = `
      width:${size}px;
      height:${size}px;
      left:${left}%;
      background:${color};
      animation-duration:${duration}s;
      animation-delay:${delay}s;
    `;

    container.appendChild(el);
  }
}

// ============================================================
//  PLATFORM TABS
// ============================================================
function initPlatformTabs() {
  document.querySelectorAll(".platform-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchPlatform(tab.dataset.platform));
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchPlatform(link.dataset.tab);
    });
  });
}

function switchPlatform(platform) {
  if (!platform) return;

  document.querySelectorAll(".platform-tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.platform === platform)
  );

  document.querySelectorAll(".nav-link").forEach((l) =>
    l.classList.toggle("active", l.dataset.tab === platform)
  );

  document.querySelectorAll(".downloader-section").forEach((s) =>
    s.classList.toggle("active", s.id === `${platform}-section`)
  );

  const main = document.querySelector(".main-content");
  if (main) main.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============================================================
//  MOBILE MENU
// ============================================================
function initMobileMenu() {
  const btn     = document.getElementById("mobileMenuBtn");
  const overlay = document.getElementById("mobileNavOverlay");
  const closeBtn = document.getElementById("closeMobileNav");

  const openMenu  = () => { overlay?.classList.add("open"); document.body.style.overflow = "hidden"; };
  const closeMenu = () => { overlay?.classList.remove("open"); document.body.style.overflow = ""; };

  btn?.addEventListener("click", openMenu);
  closeBtn?.addEventListener("click", closeMenu);

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      switchPlatform(link.dataset.tab);
      closeMenu();
    });
  });

  overlay?.addEventListener("click", (e) => { if (e.target === overlay) closeMenu(); });
}

// ============================================================
//  PASTE BUTTONS
// ============================================================
function initPasteButtons() {
  [
    { btn: "youtubePasteBtn",  input: "youtubeUrl"  },
    { btn: "facebookPasteBtn", input: "facebookUrl" },
    { btn: "tiktokPasteBtn",   input: "tiktokUrl"   },
  ].forEach(({ btn, input }) => {
    document.getElementById(btn)?.addEventListener("click", async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          const inputEl = document.getElementById(input);
          if (inputEl) {
            inputEl.value = text;
            inputEl.focus();
            triggerInputValidation(inputEl);
            showToast("Pasted from clipboard!", "success");
          }
        }
      } catch {
        showToast("Cannot access clipboard — please paste manually (Ctrl+V)", "info");
      }
    });
  });
}

// ============================================================
//  ENTER KEY LISTENERS
// ============================================================
function initEnterKeyListeners() {
  const map = {
    youtubeUrl:  searchYouTube,
    facebookUrl: searchFacebook,
    tiktokUrl:   searchTikTok,
  };
  Object.entries(map).forEach(([id, fn]) => {
    document.getElementById(id)?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") fn();
    });
  });
}

// ============================================================
//  INPUT VALIDATION (live URL check)
// ============================================================
function initInputValidation() {
  const validators = {
    youtubeUrl:  isValidYouTubeUrl,
    facebookUrl: isValidFacebookUrl,
    tiktokUrl:   isValidTikTokUrl,
  };

  Object.entries(validators).forEach(([id, validator]) => {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener("input", () => {
      triggerInputValidation(input, validator);
    });
  });
}

function triggerInputValidation(input, validator) {
  if (!validator) return;
  const val = input.value.trim();
  if (!val) {
    input.style.borderColor = "";
    return;
  }
  const valid = validator(val);
  input.style.outline = valid
    ? "2px solid rgba(16,185,129,0.4)"
    : "2px solid rgba(239,68,68,0.3)";
}

// ============================================================
//  SCROLL EFFECTS
// ============================================================
function initScrollEffects() {
  const header   = document.getElementById("header");
  const scrollBtn = document.getElementById("scrollTopBtn");

  window.addEventListener("scroll", () => {
    header?.classList.toggle("scrolled", window.scrollY > 50);
    scrollBtn?.classList.toggle("visible", window.scrollY > 300);
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ============================================================
//  USER COUNT
// ============================================================
async function loadUserCount() {
  try {
    const res = await fetch(`${API_BASE}/user-count`);
    if (res.ok) {
      const data = await res.json();
      searchCount = data.count || 500;
      updateUserCountDisplays(searchCount);
    }
  } catch {
    updateUserCountDisplays(searchCount);
  }
}

async function incrementUserCount() {
  try {
    const res = await fetch(`${API_BASE}/user-count`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      searchCount = data.count || searchCount + 1;
      updateUserCountDisplays(searchCount);
    }
  } catch {
    searchCount++;
    updateUserCountDisplays(searchCount);
  }
}

function updateUserCountDisplays(count) {
  ["liveUserCount", "heroUserCount", "footerUserCount"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const current = parseInt(el.textContent.replace(/,/g, "")) || 0;
    animateNumber(el, current, count);
  });
}

function animateCounterOnLoad() {
  setTimeout(() => {
    const el = document.getElementById("heroUserCount");
    if (el) animateNumber(el, 0, searchCount);
  }, 600);
}

function animateNumber(element, from, to) {
  const duration = 1200;
  const start = performance.now();
  const delta = to - from;

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(from + delta * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// ============================================================
//  URL VALIDATORS
// ============================================================
function isValidYouTubeUrl(url) {
  return /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/.test(url);
}

function isValidFacebookUrl(url) {
  return /(?:facebook\.com\/(?:video|watch|reel|[\w.]+\/videos)|fb\.watch)/i.test(url);
}

function isValidTikTokUrl(url) {
  return /(?:tiktok\.com\/@[\w.-]+\/video\/\d+|tiktok\.com\/[\w]+|vm\.tiktok\.com\/)/i.test(url);
}

function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}

// ============================================================
//  LOADING STATE HELPERS
// ============================================================
function setLoadingState(platform, isLoading, loadingMsg = "Loading...") {
  const loadingEl = document.getElementById(`${platform}Loading`);
  const btnEl     = document.getElementById(`${platform}SearchBtn`);

  if (loadingEl) loadingEl.style.display = isLoading ? "block" : "none";

  if (btnEl) {
    btnEl.disabled = isLoading;
    if (isLoading) {
      btnEl.innerHTML = `<i class="fas fa-spinner fa-spin"></i><span>${loadingMsg}</span>`;
    } else {
      btnEl.innerHTML = `<i class="fas fa-search"></i><span>Get Video</span>`;
    }
  }
}

function hideResult(platform) {
  const el = document.getElementById(`${platform}Result`);
  if (el) el.style.display = "none";
}

function hideError(platform) {
  const el = document.getElementById(`${platform}Error`);
  if (el) el.style.display = "none";
}

function showError(platform, message) {
  const errorEl = document.getElementById(`${platform}Error`);
  const msgEl   = document.getElementById(`${platform}ErrorMsg`);
  if (errorEl) errorEl.style.display = "flex";
  if (msgEl)   msgEl.textContent = message;
}

function showResultContainer(platform) {
  const el = document.getElementById(`${platform}Result`);
  if (el) {
    el.style.display = "block";
    setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  }
}

// ============================================================
//  LOADING STEP ANIMATOR (YouTube)
// ============================================================
function animateLoadingSteps() {
  const steps = ["step1", "step2", "step3"];

  steps.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("active", "done");
  });

  let i = 0;
  const iv = setInterval(() => {
    if (i > 0) {
      const prev = document.getElementById(steps[i - 1]);
      if (prev) { prev.classList.remove("active"); prev.classList.add("done"); }
    }
    if (i < steps.length) {
      document.getElementById(steps[i])?.classList.add("active");
      i++;
    } else {
      clearInterval(iv);
    }
  }, 900);
}

// ============================================================
//  ██╗   ██╗ ██████╗ ██╗   ██╗████████╗██╗   ██╗██████╗ ███████╗
//  ╚██╗ ██╔╝██╔═══██╗██║   ██║╚══██╔══╝██║   ██║██╔══██╗██╔════╝
//   ╚████╔╝ ██║   ██║██║   ██║   ██║   ██║   ██║██████╔╝█████╗
//    ╚██╔╝  ██║   ██║██║   ██║   ██║   ██║   ██║██╔══██╗██╔══╝
//     ██║   ╚██████╔╝╚██████╔╝   ██║   ╚██████╔╝██████╔╝███████╗
//     ╚═╝    ╚═════╝  ╚═════╝    ╚═╝    ╚═════╝ ╚═════╝ ╚══════╝
// ============================================================

async function searchYouTube() {
  const urlInput = document.getElementById("youtubeUrl");
  const url = urlInput?.value?.trim();

  if (!url) {
    showToast("Please enter a YouTube URL", "warning");
    urlInput?.focus();
    return;
  }

  if (!isValidYouTubeUrl(url)) {
    showToast("Please enter a valid YouTube URL (youtube.com or youtu.be)", "error");
    urlInput?.focus();
    return;
  }

  setLoadingState("youtube", true, "Fetching...");
  hideResult("youtube");
  hideError("youtube");
  animateLoadingSteps();

  try {
    await incrementUserCount();

    const response = await fetch(`${API_BASE}/youtube-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    setLoadingState("youtube", false);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to fetch video information");
    }

    displayYouTubeResult(data);
    showToast("✅ Video info loaded successfully!", "success");

  } catch (error) {
    setLoadingState("youtube", false);
    showError("youtube", error.message);
    showToast("❌ " + error.message, "error");
  }
}

// ---- DISPLAY YOUTUBE RESULT ----
function displayYouTubeResult(data) {
  currentVideoData = data;

  // Thumbnail with multiple fallbacks
  const thumbEl = document.getElementById("ytThumbnail");
  if (thumbEl) {
    const sources = data.thumbnails?.length
      ? data.thumbnails
      : [
          `https://img.youtube.com/vi/${data.videoId}/maxresdefault.jpg`,
          `https://img.youtube.com/vi/${data.videoId}/hqdefault.jpg`,
          `https://img.youtube.com/vi/${data.videoId}/mqdefault.jpg`,
        ];

    let idx = 0;
    thumbEl.src = sources[idx];
    thumbEl.onerror = () => {
      idx++;
      if (idx < sources.length) thumbEl.src = sources[idx];
    };
  }

  // Basic fields
  setText("ytTitle",        data.title        || "YouTube Video");
  setText("ytAuthor",       data.author       || "Unknown Channel");
  setText("ytViews",        data.viewCount    ? data.viewCount + " views" : "N/A");
  setText("ytDate",         formatDate(data.publishDate));
  setText("ytDuration",     data.duration     || "");
  setText("ytDurationMeta", data.duration     || "Unknown");

  // Description
  const descEl    = document.getElementById("ytDescription");
  const showMoreBtn = document.getElementById("ytShowMore");
  if (descEl) {
    const desc = data.description || "No description available.";
    descEl.textContent = desc;
    descEl.classList.remove("expanded");
    descriptionExpanded.yt = false;
    if (showMoreBtn) {
      showMoreBtn.textContent = "Show More";
      showMoreBtn.classList.toggle("visible", desc.length > 200);
    }
  }

  // Reset to video tab
  switchDownloadTab("video");

  // Render format lists
  renderYouTubeFormats(
    data.formats      || [],
    data.audioFormats || [],
    data.url,
    data.videoId
  );

  showResultContainer("youtube");
}

// ---- RENDER ALL FORMATS ----
function renderYouTubeFormats(formats, audioFormats, videoUrl, videoId) {
  const videoListEl  = document.getElementById("ytVideoFormats");
  const audioListEl  = document.getElementById("ytAudioFormats");
  const formatCountEl = document.getElementById("formatCount");

  if (!videoListEl || !audioListEl) return;

  // --- VIDEO ---
  const videoFormats = formats.filter((f) => f.hasVideo);
  if (formatCountEl) {
    formatCountEl.textContent = `${videoFormats.length || 6} formats available`;
  }

  if (videoFormats.length > 0) {
    videoListEl.innerHTML = videoFormats
      .map((f) => buildVideoFormatItem(f, videoUrl, videoId))
      .join("");
  } else {
    videoListEl.innerHTML = buildFallbackVideoList(videoId);
  }

  // --- AUDIO / MP3 ---
  const uniqueAudio = audioFormats.filter((f) => f.audioBitrate).slice(0, 8);

  if (uniqueAudio.length > 0) {
    audioListEl.innerHTML = uniqueAudio
      .map((f) => buildAudioFormatItem(f, videoUrl, videoId))
      .join("");
  } else {
    audioListEl.innerHTML = buildFallbackAudioList(videoId);
  }
}

// ---- VIDEO FORMAT ITEM ----
function buildVideoFormatItem(format, videoUrl, videoId) {
  const quality   = format.quality   || "Unknown";
  const container = format.container || "mp4";
  const size      = format.contentLength
    ? formatFileSize(parseInt(format.contentLength))
    : "";

  const is4K = /2160|1440/.test(quality);
  const isHD = /1080|720/.test(quality);

  const badge = is4K
    ? `<span class="format-tag tag-4k">4K</span>`
    : isHD
    ? `<span class="format-tag tag-hd">HD</span>`
    : "";

  const audioNote = !format.hasAudio
    ? `<span class="format-tag tag-noaudio">No Audio</span>`
    : "";

  const fpsNote = format.fps
    ? `<span class="format-size">${format.fps}fps</span>`
    : "";

  const sizeNote = size
    ? `<span class="format-size">${size}</span>`
    : "";

  let downloadHtml;

  if (format.url) {
    // Direct stream URL available
    const filename = `youtube_${videoId}_${quality}.${container}`;
    downloadHtml = `
      <a href="${escapeAttr(format.url)}"
         class="download-btn download-btn-youtube"
         target="_blank"
         rel="noopener noreferrer"
         download="${escapeAttr(filename)}"
         onclick="handleDirectDownload(event,'${escapeAttr(format.url)}','${escapeAttr(filename)}')">
        <i class="fas fa-download"></i> Download
      </a>`;
  } else {
    // No direct URL — show external service buttons
    downloadHtml = buildExternalButtons(videoId);
  }

  return `
    <div class="format-item">
      <div class="format-info">
        <span class="format-quality">🎬 ${escapeHTML(quality)}</span>
        <div class="format-details">
          ${badge}
          ${audioNote}
          <span class="format-tag tag-mp4">${escapeHTML(container.toUpperCase())}</span>
          ${fpsNote}
          ${sizeNote}
        </div>
      </div>
      ${downloadHtml}
    </div>`;
}

// ---- AUDIO FORMAT ITEM ----
function buildAudioFormatItem(format, videoUrl, videoId) {
  const bitrate   = format.audioBitrate ? `${format.audioBitrate}kbps` : "Audio";
  const container = format.container    || "m4a";
  const size      = format.contentLength
    ? formatFileSize(parseInt(format.contentLength))
    : "";

  let downloadHtml;

  if (format.url) {
    const filename = `youtube_${videoId}_${bitrate}.${container}`;
    downloadHtml = `
      <a href="${escapeAttr(format.url)}"
         class="download-btn download-btn-audio"
         target="_blank"
         rel="noopener noreferrer"
         download="${escapeAttr(filename)}"
         onclick="handleDirectDownload(event,'${escapeAttr(format.url)}','${escapeAttr(filename)}')">
        <i class="fas fa-music"></i> MP3
      </a>`;
  } else {
    downloadHtml = buildExternalAudioButtons(videoId);
  }

  return `
    <div class="format-item">
      <div class="format-info">
        <span class="format-quality">🎵 ${escapeHTML(bitrate)}</span>
        <div class="format-details">
          <span class="format-tag tag-mp3">MP3 / ${escapeHTML(container.toUpperCase())}</span>
          ${size ? `<span class="format-size">${size}</span>` : ""}
        </div>
      </div>
      ${downloadHtml}
    </div>`;
}

// ---- EXTERNAL VIDEO DOWNLOAD BUTTONS ----
function buildExternalButtons(videoId) {
  return `
    <div class="ext-download-group">
      <a href="https://www.y2mate.com/youtube/${videoId}"
         target="_blank" rel="noopener noreferrer"
         class="download-btn download-btn-youtube"
         onclick="showToast('Opening Y2mate…','info')"
         title="Download via Y2mate">
        <i class="fas fa-external-link-alt"></i> Y2mate
      </a>
      <a href="https://ssyoutube.com/watch?v=${videoId}"
         target="_blank" rel="noopener noreferrer"
         class="download-btn btn-green"
         onclick="showToast('Opening SSYoutube…','info')"
         title="Download via SSYoutube">
        <i class="fas fa-download"></i> SS
      </a>
    </div>`;
}

// ---- EXTERNAL AUDIO DOWNLOAD BUTTONS ----
function buildExternalAudioButtons(videoId) {
  return `
    <div class="ext-download-group">
      <a href="https://ytmp3.cc/en13/youtube-to-mp3/?url=https://youtube.com/watch?v=${videoId}"
         target="_blank" rel="noopener noreferrer"
         class="download-btn download-btn-audio"
         onclick="showToast('Opening MP3 converter…','info')">
        <i class="fas fa-music"></i> MP3
      </a>
      <a href="https://www.y2mate.com/youtube-mp3/${videoId}"
         target="_blank" rel="noopener noreferrer"
         class="download-btn btn-purple"
         onclick="showToast('Opening Y2mate MP3…','info')">
        <i class="fas fa-headphones"></i> Y2
      </a>
    </div>`;
}

// ---- FALLBACK VIDEO LIST (when no formats returned) ----
function buildFallbackVideoList(videoId) {
  const qualities = [
    { label: "4K (2160p)", tag: "4k",  badge: "4K",  ext: "mp4" },
    { label: "1080p HD",   tag: "hd",  badge: "HD",  ext: "mp4" },
    { label: "720p HD",    tag: "hd",  badge: "HD",  ext: "mp4" },
    { label: "480p",       tag: "mp4", badge: "",    ext: "mp4" },
    { label: "360p",       tag: "mp4", badge: "",    ext: "mp4" },
    { label: "240p",       tag: "mp4", badge: "",    ext: "mp4" },
    { label: "144p",       tag: "mp4", badge: "",    ext: "mp4" },
  ];

  const notice = `
    <div class="fallback-notice">
      <i class="fas fa-info-circle"></i>
      <span>Select a quality and download via a trusted service — fast &amp; free.</span>
    </div>`;

  const items = qualities
    .map(
      (q) => `
    <div class="format-item">
      <div class="format-info">
        <span class="format-quality">🎬 ${q.label}</span>
        <div class="format-details">
          ${q.badge ? `<span class="format-tag tag-${q.tag}">${q.badge}</span>` : ""}
          <span class="format-tag tag-mp4">MP4</span>
        </div>
      </div>
      ${buildExternalButtons(videoId)}
    </div>`
    )
    .join("");

  return notice + items;
}

// ---- FALLBACK AUDIO LIST ----
function buildFallbackAudioList(videoId) {
  const notice = `
    <div class="fallback-notice">
      <i class="fas fa-info-circle"></i>
      <span>Convert this YouTube video to MP3 instantly via trusted services.</span>
    </div>`;

  const presets = [
    { label: "320kbps (Best)",   service: `https://ytmp3.cc/en13/youtube-to-mp3/?url=https://youtube.com/watch?v=${videoId}` },
    { label: "192kbps",          service: `https://www.y2mate.com/youtube-mp3/${videoId}` },
    { label: "128kbps",          service: `https://www.y2mate.com/youtube-mp3/${videoId}` },
  ];

  const items = presets
    .map(
      (p) => `
    <div class="format-item">
      <div class="format-info">
        <span class="format-quality">🎵 ${p.label}</span>
        <div class="format-details">
          <span class="format-tag tag-mp3">MP3</span>
        </div>
      </div>
      ${buildExternalAudioButtons(videoId)}
    </div>`
    )
    .join("");

  return notice + items;
}

// ---- DIRECT DOWNLOAD HANDLER ----
function handleDirectDownload(e, url, filename) {
  e.preventDefault();
  showToast("⬇️ Starting download…", "success");

  try {
    const a = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.target   = "_blank";
    a.rel      = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    window.open(url, "_blank");
  }
}

// ---- SWITCH DOWNLOAD TAB (Video ↔ MP3) ----
function switchDownloadTab(tab) {
  const isVideo = tab === "video";

  document.getElementById("videoTabBtn")?.classList.toggle("active",  isVideo);
  document.getElementById("audioTabBtn")?.classList.toggle("active", !isVideo);

  const videoGrid = document.getElementById("videoFormats");
  const audioGrid = document.getElementById("audioFormats");

  if (videoGrid) videoGrid.style.display =  isVideo ? "block" : "none";
  if (audioGrid) audioGrid.style.display = !isVideo ? "block" : "none";
}

// ---- TOGGLE DESCRIPTION ----
function toggleDescription(platform) {
  const descEl = document.getElementById(`${platform}Description`);
  const btnEl  = document.getElementById(`${platform}ShowMore`);
  if (!descEl || !btnEl) return;

  descriptionExpanded[platform] = !descriptionExpanded[platform];
  descEl.classList.toggle("expanded", descriptionExpanded[platform]);
  btnEl.textContent = descriptionExpanded[platform] ? "Show Less" : "Show More";
}

// ============================================================
//  ███████╗ █████╗  ██████╗███████╗██████╗  ██████╗  ██████╗ ██╗  ██╗
//  ██╔════╝██╔══██╗██╔════╝██╔════╝██╔══██╗██╔═══██╗██╔═══██╗██║ ██╔╝
//  █████╗  ███████║██║     █████╗  ██████╔╝██║   ██║██║   ██║█████╔╝
//  ██╔══╝  ██╔══██║██║     ██╔══╝  ██╔══██╗██║   ██║██║   ██║██╔═██╗
//  ██║     ██║  ██║╚██████╗███████╗██████╔╝╚██████╔╝╚██████╔╝██║  ██╗
//  ╚═╝     ╚═╝  ╚═╝ ╚═════╝╚══════╝╚═════╝  ╚═════╝  ╚═════╝╚═╝  ╚═╝
// ============================================================

async function searchFacebook() {
  const urlInput = document.getElementById("facebookUrl");
  const url = urlInput?.value?.trim();

  if (!url) {
    showToast("Please enter a Facebook video URL", "warning");
    urlInput?.focus();
    return;
  }

  if (!isValidFacebookUrl(url)) {
    showToast("Please enter a valid Facebook video URL", "error");
    urlInput?.focus();
    return;
  }

  setLoadingState("facebook", true, "Fetching...");
  hideResult("facebook");
  hideError("facebook");

  try {
    await incrementUserCount();

    const response = await fetch(`${API_BASE}/facebook-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    setLoadingState("facebook", false);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to fetch Facebook video info");
    }

    displayFacebookResult(data);
    showToast("✅ Facebook video info loaded!", "success");

  } catch (error) {
    setLoadingState("facebook", false);
    showError("facebook", error.message);
    showToast("❌ " + error.message, "error");
  }
}

// ---- DISPLAY FACEBOOK RESULT ----
function displayFacebookResult(data) {
  // Thumbnail
  const thumbEl = document.getElementById("fbThumbnail");
  if (thumbEl) {
    if (data.thumbnail) {
      thumbEl.src = data.thumbnail;
      thumbEl.onerror = () => {
        thumbEl.src = buildFbPlaceholder();
      };
    } else {
      thumbEl.src = buildFbPlaceholder();
    }
  }

  setText("fbTitle",       data.title       || "Facebook Video");
  setText("fbAuthor",      data.author      || "Unknown");
  setText("fbDescription", data.description || "");

  // Download options
  const optEl = document.getElementById("fbDownloadOptions");
  if (optEl) {
    optEl.innerHTML = buildFacebookDownloadOptions(data);
  }

  showResultContainer("facebook");
}

function buildFbPlaceholder() {
  return "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="225">
      <rect fill="#1877f2" width="400" height="225"/>
      <text fill="white" font-size="60" x="200" y="130" text-anchor="middle">📘</text>
    </svg>`
  );
}

function buildFacebookDownloadOptions(data) {
  if (!data.downloadUrls) {
    return buildFbNoUrlHtml(data.originalUrl);
  }

  let html = "";

  if (data.downloadUrls.hd) {
    html += `
      <div class="download-option-card">
        <div class="download-option-info">
          <div class="download-option-icon icon-hd">
            <i class="fas fa-film"></i>
          </div>
          <div class="download-option-text">
            <h5>HD Quality</h5>
            <p>High definition — best quality</p>
          </div>
        </div>
        <a href="${escapeAttr(data.downloadUrls.hd)}"
           class="download-btn download-btn-facebook-hd"
           target="_blank" rel="noopener noreferrer"
           onclick="showToast('⬇️ Starting HD download…','success')"
           download>
          <i class="fas fa-download"></i> HD Download
        </a>
      </div>`;
  }

  if (data.downloadUrls.sd) {
    html += `
      <div class="download-option-card">
        <div class="download-option-info">
          <div class="download-option-icon icon-sd">
            <i class="fas fa-video"></i>
          </div>
          <div class="download-option-text">
            <h5>SD Quality</h5>
            <p>Standard definition</p>
          </div>
        </div>
        <a href="${escapeAttr(data.downloadUrls.sd)}"
           class="download-btn download-btn-facebook-sd"
           target="_blank" rel="noopener noreferrer"
           onclick="showToast('⬇️ Starting SD download…','success')"
           download>
          <i class="fas fa-download"></i> SD Download
        </a>
      </div>`;
  }

  return html || buildFbNoUrlHtml(data.originalUrl);
}

function buildFbNoUrlHtml(originalUrl) {
  return `
    <div class="no-url-info">
      <i class="fas fa-info-circle" style="font-size:1.2rem;flex-shrink:0"></i>
      <div>
        <p><strong>Direct download links not available.</strong></p>
        <p style="margin-top:6px">This video may be private or restricted by Facebook. Make sure the video is set to <strong>Public</strong>.</p>
        ${originalUrl
          ? `<a href="${escapeAttr(originalUrl)}" target="_blank" rel="noopener noreferrer"
               style="display:inline-block;margin-top:10px;color:#60a5fa;text-decoration:underline">
               Open original Facebook video →
             </a>`
          : ""}
      </div>
    </div>`;
}

// ============================================================
//  ████████╗██╗██╗  ██╗████████╗ ██████╗ ██╗  ██╗
//  ╚══██╔══╝██║██║ ██╔╝╚══██╔══╝██╔═══██╗██║ ██╔╝
//     ██║   ██║█████╔╝    ██║   ██║   ██║█████╔╝
//     ██║   ██║██╔═██╗    ██║   ██║   ██║██╔═██╗
//     ██║   ██║██║  ██╗   ██║   ╚██████╔╝██║  ██╗
//     ╚═╝   ╚═╝╚═╝  ╚═╝   ╚═╝    ╚═════╝ ╚═╝  ╚═╝
// ============================================================

async function searchTikTok() {
  const urlInput = document.getElementById("tiktokUrl");
  const url = urlInput?.value?.trim();

  if (!url) {
    showToast("Please enter a TikTok URL", "warning");
    urlInput?.focus();
    return;
  }

  if (!isValidTikTokUrl(url)) {
    showToast("Please enter a valid TikTok URL", "error");
    urlInput?.focus();
    return;
  }

  setLoadingState("tiktok", true, "Removing watermark…");
  hideResult("tiktok");
  hideError("tiktok");

  try {
    await incrementUserCount();

    const response = await fetch(`${API_BASE}/tiktok-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    setLoadingState("tiktok", false);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to fetch TikTok video info");
    }

    displayTikTokResult(data);
    showToast("✅ TikTok video loaded! Watermark removed.", "success");

  } catch (error) {
    setLoadingState("tiktok", false);
    showError("tiktok", error.message);
    showToast("❌ " + error.message, "error");
  }
}

// ---- DISPLAY TIKTOK RESULT ----
function displayTikTokResult(data) {
  // Thumbnail
  const thumbEl = document.getElementById("ttThumbnail");
  if (thumbEl && data.thumbnail) {
    thumbEl.src = data.thumbnail;
    thumbEl.onerror = () => { thumbEl.style.display = "none"; };
  }

  // Author avatar
  const avatarEl = document.getElementById("ttAuthorAvatar");
  if (avatarEl) {
    if (data.authorAvatar) {
      avatarEl.src = data.authorAvatar;
      avatarEl.style.display = "block";
    } else {
      avatarEl.style.display = "none";
    }
  }

  setText("ttAuthor",   `@${data.authorId || data.author || "unknown"}`);
  setText("ttAuthorId",  data.author      || "TikTok Creator");
  setText("ttTitle",     data.title       || "TikTok Video");
  setText("ttDuration",  data.duration    || "");

  // Stats
  setText("ttPlays",    data.stats?.plays    || "N/A");
  setText("ttLikes",    data.stats?.likes    || "N/A");
  setText("ttComments", data.stats?.comments || "N/A");
  setText("ttShares",   data.stats?.shares   || "N/A");

  // Download options
  const optEl = document.getElementById("ttDownloadOptions");
  if (optEl) {
    optEl.innerHTML = buildTikTokDownloadOptions(data);
  }

  showResultContainer("tiktok");
}

function buildTikTokDownloadOptions(data) {
  if (!data.downloadUrls) {
    return `
      <div class="no-url-info">
        <i class="fas fa-info-circle" style="font-size:1.2rem;flex-shrink:0"></i>
        <div>
          <p><strong>Download links could not be extracted.</strong></p>
          <p style="margin-top:6px">The video may be private. Please ensure the video is public and try again.</p>
        </div>
      </div>`;
  }

  let html = "";

  if (data.downloadUrls.noWatermark) {
    html += `
      <div class="download-option-card">
        <div class="download-option-info">
          <div class="download-option-icon icon-nw">
            <i class="fas fa-shield-alt"></i>
          </div>
          <div class="download-option-text">
            <h5>No Watermark <span class="badge-recommended">Recommended</span></h5>
            <p>Clean video — TikTok watermark removed</p>
          </div>
        </div>
        <a href="${escapeAttr(data.downloadUrls.noWatermark)}"
           class="download-btn download-btn-tiktok-nw"
           target="_blank" rel="noopener noreferrer"
           onclick="showToast('⬇️ Downloading without watermark!','success')"
           download>
          <i class="fas fa-shield-alt"></i> No Watermark
        </a>
      </div>`;
  }

  if (data.downloadUrls.hd) {
    html += `
      <div class="download-option-card">
        <div class="download-option-info">
          <div class="download-option-icon" style="background:rgba(37,244,238,0.15);color:#25f4ee">
            <i class="fas fa-film"></i>
          </div>
          <div class="download-option-text">
            <h5>HD Quality</h5>
            <p>High definition video</p>
          </div>
        </div>
        <a href="${escapeAttr(data.downloadUrls.hd)}"
           class="download-btn download-btn-tiktok-hd"
           target="_blank" rel="noopener noreferrer"
           onclick="showToast('⬇️ Starting HD download!','success')"
           download>
          <i class="fas fa-download"></i> HD Download
        </a>
      </div>`;
  }

  if (data.downloadUrls.watermark) {
    html += `
      <div class="download-option-card">
        <div class="download-option-info">
          <div class="download-option-icon" style="background:rgba(107,114,128,0.2);color:#9ca3af">
            <i class="fas fa-video"></i>
          </div>
          <div class="download-option-text">
            <h5>With Watermark</h5>
            <p>Original TikTok video with watermark</p>
          </div>
        </div>
        <a href="${escapeAttr(data.downloadUrls.watermark)}"
           class="download-btn download-btn-facebook-sd"
           target="_blank" rel="noopener noreferrer"
           onclick="showToast('⬇️ Starting download…','success')"
           download>
          <i class="fas fa-download"></i> Download
        </a>
      </div>`;
  }

  if (data.downloadUrls.music) {
    html += `
      <div class="download-option-card">
        <div class="download-option-info">
          <div class="download-option-icon icon-music">
            <i class="fas fa-music"></i>
          </div>
          <div class="download-option-text">
            <h5>Audio / Music</h5>
            <p>Extract background audio from the video</p>
          </div>
        </div>
        <a href="${escapeAttr(data.downloadUrls.music)}"
           class="download-btn download-btn-tiktok-music"
           target="_blank" rel="noopener noreferrer"
           onclick="showToast('🎵 Starting audio download!','success')"
           download>
          <i class="fas fa-music"></i> Audio
        </a>
      </div>`;
  }

  if (!html) {
    html = `
      <div class="no-url-info">
        <i class="fas fa-hourglass-half" style="font-size:1.2rem;flex-shrink:0"></i>
        <p>Download links are processing. Please try again in a moment.</p>
      </div>`;
  }

  return html;
}

// ============================================================
//  TOAST NOTIFICATIONS
// ============================================================
function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const iconMap = {
    success: "fa-check-circle",
    error:   "fa-exclamation-circle",
    warning: "fa-exclamation-triangle",
    info:    "fa-info-circle",
  };

  const colorMap = {
    success: "#10b981",
    error:   "#ef4444",
    warning: "#f59e0b",
    info:    "#3b82f6",
  };

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fas ${iconMap[type] || iconMap.info}"
       style="color:${colorMap[type] || colorMap.info};font-size:1.1rem;flex-shrink:0"></i>
    <span>${escapeHTML(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hiding");
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

// ============================================================
//  UTILITY / HELPER FUNCTIONS
// ============================================================

/** Set textContent safely */
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || "";
}

/** Format bytes → human-readable size */
function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

/** Format ISO date string */
function formatDate(dateStr) {
  if (!dateStr) return "Unknown";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/** Escape HTML for safe text insertion */
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

/** Escape value for use inside HTML attributes */
function escapeAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ============================================================
//  GLOBAL EXPORTS  (called from HTML onclick attributes)
// ============================================================
window.searchYouTube       = searchYouTube;
window.searchFacebook      = searchFacebook;
window.searchTikTok        = searchTikTok;
window.switchDownloadTab   = switchDownloadTab;
window.toggleDescription   = toggleDescription;
window.scrollToTop         = scrollToTop;
window.showToast           = showToast;
window.handleDirectDownload = handleDirectDownload;