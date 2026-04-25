/* ============================================
   VIDDOWN PRO - Main JavaScript
   Developed by Ktec Solutions - Kavindu Nilanga Lyr
   ============================================ */

// ============ CONSTANTS ============
const API_BASE = "/.netlify/functions";
let currentVideoData = null;
let searchCount = 500;

// ============ INIT ============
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
});

// ============ CLOCK ============
function initClock() {
  function updateClock() {
    const now = new Date();

    // Format time
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const timeStr = `${hours}:${minutes}:${seconds}`;

    // Format date
    const options = { weekday: "short", year: "numeric", month: "short", day: "numeric" };
    const dateStr = now.toLocaleDateString("en-US", options);

    // Format date short
    const dateShort = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;

    // Update all clock elements
    const elements = {
      clockTime: timeStr,
      clockDate: dateStr,
      mobileClockTime: timeStr,
      mobileClockDate: dateStr,
      footerClockTime: timeStr,
      footerClockDate: dateShort,
    };

    Object.entries(elements).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });

    // Update footer year
    const yearEl = document.getElementById("footerYear");
    if (yearEl) yearEl.textContent = now.getFullYear();
  }

  updateClock();
  setInterval(updateClock, 1000);
}

// ============ PARTICLES ============
function initParticles() {
  const container = document.getElementById("particles");
  if (!container) return;

  const colors = [
    "rgba(255, 0, 0, 0.6)",
    "rgba(24, 119, 242, 0.6)",
    "rgba(254, 44, 85, 0.6)",
    "rgba(124, 58, 237, 0.6)",
    "rgba(59, 130, 246, 0.6)",
    "rgba(16, 185, 129, 0.6)",
    "rgba(37, 244, 238, 0.6)",
  ];

  const count = window.innerWidth < 768 ? 15 : 30;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");

    const size = Math.random() * 4 + 2;
    const left = Math.random() * 100;
    const duration = Math.random() * 20 + 15;
    const delay = Math.random() * 20;
    const color = colors[Math.floor(Math.random() * colors.length)];

    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      background: ${color};
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
    `;

    container.appendChild(particle);
  }
}

// ============ PLATFORM TABS ============
function initPlatformTabs() {
  const tabs = document.querySelectorAll(".platform-tab");
  const sections = document.querySelectorAll(".downloader-section");
  const navLinks = document.querySelectorAll(".nav-link");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const platform = tab.dataset.platform;
      switchPlatform(platform);
    });
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const tab = link.dataset.tab;
      switchPlatform(tab);
    });
  });
}

function switchPlatform(platform) {
  // Update tabs
  document.querySelectorAll(".platform-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.platform === platform);
  });

  // Update nav links
  document.querySelectorAll(".nav-link").forEach((l) => {
    l.classList.toggle("active", l.dataset.tab === platform);
  });

  // Update sections
  document.querySelectorAll(".downloader-section").forEach((s) => {
    s.classList.toggle("active", s.id === `${platform}-section`);
  });

  // Scroll to main content
  document.querySelector(".main-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============ MOBILE MENU ============
function initMobileMenu() {
  const btn = document.getElementById("mobileMenuBtn");
  const overlay = document.getElementById("mobileNavOverlay");
  const closeBtn = document.getElementById("closeMobileNav");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  btn?.addEventListener("click", () => {
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  });

  const closeMenu = () => {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  };

  closeBtn?.addEventListener("click", closeMenu);

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const tab = link.dataset.tab;
      switchPlatform(tab);
      closeMenu();
    });
  });

  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) closeMenu();
  });
}

// ============ PASTE BUTTONS ============
function initPasteButtons() {
  const pasteConfigs = [
    { btn: "youtubePasteBtn", input: "youtubeUrl" },
    { btn: "facebookPasteBtn", input: "facebookUrl" },
    { btn: "tiktokPasteBtn", input: "tiktokUrl" },
  ];

  pasteConfigs.forEach(({ btn, input }) => {
    const btnEl = document.getElementById(btn);
    const inputEl = document.getElementById(input);

    btnEl?.addEventListener("click", async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          inputEl.value = text;
          inputEl.focus();
          showToast("Pasted from clipboard!", "success");
        }
      } catch (e) {
        showToast("Cannot access clipboard. Please paste manually.", "info");
      }
    });
  });
}

// ============ ENTER KEY LISTENERS ============
function initEnterKeyListeners() {
  document.getElementById("youtubeUrl")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchYouTube();
  });
  document.getElementById("facebookUrl")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchFacebook();
  });
  document.getElementById("tiktokUrl")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchTikTok();
  });
}

// ============ SCROLL EFFECTS ============
function initScrollEffects() {
  const header = document.getElementById("header");
  const scrollBtn = document.getElementById("scrollTopBtn");

  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY > 50;
    header?.classList.toggle("scrolled", scrolled);
    scrollBtn?.classList.toggle("visible", window.scrollY > 300);
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ============ USER COUNT ============
async function loadUserCount() {
  try {
    const res = await fetch(`${API_BASE}/user-count`);
    if (res.ok) {
      const data = await res.json();
      searchCount = data.count;
      updateUserCountDisplays(data.count);
    }
  } catch (e) {
    updateUserCountDisplays(searchCount);
  }
}

async function incrementUserCount() {
  try {
    const res = await fetch(`${API_BASE}/user-count`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      searchCount = data.count;
      updateUserCountDisplays(data.count);
    }
  } catch (e) {
    searchCount++;
    updateUserCountDisplays(searchCount);
  }
}

function updateUserCountDisplays(count) {
  const formatted = count.toLocaleString();
  const elements = ["liveUserCount", "heroUserCount", "footerUserCount"];
  elements.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      animateNumber(el, parseInt(el.textContent.replace(/,/g, "")) || 0, count);
    }
  });
}

function animateNumber(element, from, to) {
  const duration = 1000;
  const start = performance.now();
  const change = to - from;

  function update(time) {
    const elapsed = time - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(from + change * eased);
    element.textContent = current.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

function animateCounterOnLoad() {
  setTimeout(() => {
    const heroEl = document.getElementById("heroUserCount");
    if (heroEl) animateNumber(heroEl, 0, searchCount);
  }, 500);
}

// ============ YOUTUBE SEARCH ============
async function searchYouTube() {
  const urlInput = document.getElementById("youtubeUrl");
  const url = urlInput?.value?.trim();

  if (!url) {
    showToast("Please enter a YouTube URL", "warning");
    urlInput?.focus();
    return;
  }

  if (!isValidYouTubeUrl(url)) {
    showToast("Please enter a valid YouTube URL", "error");
    return;
  }

  showYouTubeLoading(true);
  hideYouTubeResults();
  hideYouTubeError();

  // Animate loading steps
  animateLoadingSteps();

  try {
    await incrementUserCount();

    const response = await fetch(`${API_BASE}/youtube-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    showYouTubeLoading(false);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to fetch video info");
    }

    displayYouTubeResult(data);
    showToast("Video info loaded successfully!", "success");
  } catch (error) {
    showYouTubeLoading(false);
    showYouTubeError(error.message);
    showToast("Failed to load video: " + error.message, "error");
  }
}

function isValidYouTubeUrl(url) {
  return /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)/.test(url);
}

function showYouTubeLoading(show) {
  const el = document.getElementById("youtubeLoading");
  if (el) el.style.display = show ? "block" : "none";

  const btn = document.getElementById("youtubeSearchBtn");
  if (btn) {
    btn.disabled = show;
    btn.innerHTML = show
      ? '<i class="fas fa-spinner fa-spin"></i><span>Loading...</span>'
      : '<i class="fas fa-search"></i><span>Get Video</span>';
  }
}

function hideYouTubeResults() {
  const el = document.getElementById("youtubeResult");
  if (el) el.style.display = "none";
}

function hideYouTubeError() {
  const el = document.getElementById("youtubeError");
  if (el) el.style.display = "none";
}

function showYouTubeError(message) {
  const errorEl = document.getElementById("youtubeError");
  const msgEl = document.getElementById("youtubeErrorMsg");
  if (errorEl) errorEl.style.display = "flex";
  if (msgEl) msgEl.textContent = message;
}

function animateLoadingSteps() {
  const steps = ["step1", "step2", "step3"];
  steps.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove("active", "done");
    }
  });

  let index = 0;
  const interval = setInterval(() => {
    if (index > 0) {
      const prevEl = document.getElementById(steps[index - 1]);
      if (prevEl) {
        prevEl.classList.remove("active");
        prevEl.classList.add("done");
      }
    }
    if (index < steps.length) {
      const el = document.getElementById(steps[index]);
      if (el) el.classList.add("active");
      index++;
    } else {
      clearInterval(interval);
    }
  }, 800);
}

function displayYouTubeResult(data) {
  currentVideoData = data;

  // Thumbnail
  const thumb = document.getElementById("ytThumbnail");
  if (thumb) {
    thumb.src = data.thumbnail || "";
    thumb.onerror = () => {
      thumb.src = `https://img.youtube.com/vi/${data.videoId}/maxresdefault.jpg`;
    };
  }

  // Basic info
  setTextContent("ytTitle", data.title);
  setTextContent("ytAuthor", data.author || "Unknown");
  setTextContent("ytViews", data.viewCount ? data.viewCount + " views" : "N/A");
  setTextContent("ytDate", formatDate(data.publishDate));
  setTextContent("ytDuration", data.duration);
  setTextContent("ytDurationMeta", data.duration);

  // Description
  const descEl = document.getElementById("ytDescription");
  const showMoreBtn = document.getElementById("ytShowMore");
  if (descEl && data.description) {
    descEl.textContent = data.description;
    if (data.description.length > 150) {
      showMoreBtn.classList.add("visible");
    }
  }

  // Video formats
  renderYouTubeFormats(data.formats, data.audioFormats, data.url);

  // Show result
  const resultEl = document.getElementById("youtubeResult");
  if (resultEl) {
    resultEl.style.display = "block";
    setTimeout(() => {
      resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }
}

function renderYouTubeFormats(formats, audioFormats, videoUrl) {
  const videoContainer = document.getElementById("ytVideoFormats");
  const audioContainer = document.getElementById("ytAudioFormats");
  const formatCount = document.getElementById("formatCount");

  if (!videoContainer || !audioContainer) return;

  // Video formats
  const videoFormats = formats.filter((f) => f.hasVideo);
  if (formatCount) formatCount.textContent = `${videoFormats.length} formats`;

  videoContainer.innerHTML = videoFormats.length
    ? videoFormats
        .map((f) => createYouTubeFormatItem(f, videoUrl, "video"))
        .join("")
    : '<p class="text-center" style="color:var(--text-muted);padding:20px">No video formats available</p>';

  // Audio formats
  const uniqueAudio = audioFormats
    .filter((f) => f.audioBitrate)
    .slice(0, 6);

  audioContainer.innerHTML = uniqueAudio.length
    ? uniqueAudio
        .map((f) => createYouTubeFormatItem(f, videoUrl, "audio"))
        .join("")
    : '<p class="text-center" style="color:var(--text-muted);padding:20px">No audio formats available</p>';
}

function createYouTubeFormatItem(format, videoUrl, type) {
  const isAudio = type === "audio";
  const quality = isAudio
    ? `${format.audioBitrate || "?"}kbps`
    : format.quality;
  const container = format.container || (isAudio ? "mp3" : "mp4");
  const size = format.contentLength
    ? formatFileSize(parseInt(format.contentLength))
    : "Unknown";

  const qualityTag = getQualityTag(quality, container, isAudio);
  const downloadUrl = `${API_BASE}/youtube-download?url=${encodeURIComponent(videoUrl)}&itag=${format.itag}&type=${isAudio ? "mp3" : "video"}`;

  return `
    <div class="format-item">
      <div class="format-info">
        <span class="format-quality">${isAudio ? "🎵 " : "🎬 "}${quality}</span>
        <div class="format-details">
          ${qualityTag}
          <span class="format-tag ${isAudio ? "tag-mp3" : "tag-mp4"}">${container.toUpperCase()}</span>
          ${size !== "Unknown" ? `<span class="format-size">${size}</span>` : ""}
        </div>
      </div>
      <a href="${downloadUrl}" 
         class="download-btn ${isAudio ? "download-btn-audio" : "download-btn-youtube"}" 
         target="_blank"
         rel="noopener noreferrer"
         onclick="showToast('Starting download...', 'success')"
         download>
        <i class="fas fa-${isAudio ? "music" : "download"}"></i>
        ${isAudio ? "MP3" : "Download"}
      </a>
    </div>
  `;
}

function getQualityTag(quality, container, isAudio) {
  if (isAudio) return "";
  if (quality.includes("2160") || quality.includes("1440")) {
    return `<span class="format-tag tag-4k">4K</span>`;
  }
  if (quality.includes("1080") || quality.includes("720")) {
    return `<span class="format-tag tag-hd">HD</span>`;
  }
  return "";
}

function switchDownloadTab(tab) {
  const isVideo = tab === "video";

  document.getElementById("videoTabBtn")?.classList.toggle("active", isVideo);
  document.getElementById("audioTabBtn")?.classList.toggle("active", !isVideo);
  document.getElementById("videoFormats").style.display = isVideo ? "block" : "none";
  document.getElementById("audioFormats").style.display = !isVideo ? "block" : "none";
}

function toggleDescription(platform) {
  const descEl = document.getElementById(`${platform}Description`);
  const btnEl = document.getElementById(`${platform}ShowMore`);
  if (!descEl || !btnEl) return;

  const isExpanded = descEl.classList.toggle("expanded");
  btnEl.textContent = isExpanded ? "Show Less" : "Show More";
}

// ============ FACEBOOK SEARCH ============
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
    return;
  }

  showFacebookLoading(true);
  hideFacebookResults();
  hideFacebookError();

  try {
    await incrementUserCount();

    const response = await fetch(`${API_BASE}/facebook-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    showFacebookLoading(false);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to fetch video info");
    }

    displayFacebookResult(data);
    showToast("Facebook video info loaded!", "success");
  } catch (error) {
    showFacebookLoading(false);
    showFacebookError(error.message);
    showToast("Failed: " + error.message, "error");
  }
}

function isValidFacebookUrl(url) {
  return /(?:facebook\.com\/(?:video|watch|reel|[\w.]+\/videos)|fb\.watch)/i.test(url);
}

function showFacebookLoading(show) {
  const el = document.getElementById("facebookLoading");
  if (el) el.style.display = show ? "block" : "none";

  const btn = document.getElementById("facebookSearchBtn");
  if (btn) {
    btn.disabled = show;
    btn.innerHTML = show
      ? '<i class="fas fa-spinner fa-spin"></i><span>Loading...</span>'
      : '<i class="fas fa-search"></i><span>Get Video</span>';
  }
}

function hideFacebookResults() {
  const el = document.getElementById("facebookResult");
  if (el) el.style.display = "none";
}

function hideFacebookError() {
  const el = document.getElementById("facebookError");
  if (el) el.style.display = "none";
}

function showFacebookError(message) {
  const errorEl = document.getElementById("facebookError");
  const msgEl = document.getElementById("facebookErrorMsg");
  if (errorEl) errorEl.style.display = "flex";
  if (msgEl) msgEl.textContent = message;
}

function displayFacebookResult(data) {
  // Thumbnail
  const thumb = document.getElementById("fbThumbnail");
  if (thumb) {
    thumb.src = data.thumbnail || "";
  }

  setTextContent("fbTitle", data.title);
  setTextContent("fbAuthor", data.author);
  setTextContent("fbDescription", data.description || "");

  // Download options
  const optionsContainer = document.getElementById("fbDownloadOptions");
  if (optionsContainer) {
    if (data.downloadUrls) {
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
                <p>High definition video download</p>
              </div>
            </div>
            <a href="${data.downloadUrls.hd}" 
               class="download-btn download-btn-facebook-hd" 
               target="_blank" rel="noopener noreferrer"
               onclick="showToast('Starting HD download...', 'success')"
               download>
              <i class="fas fa-download"></i> HD Download
            </a>
          </div>
        `;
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
                <p>Standard definition video download</p>
              </div>
            </div>
            <a href="${data.downloadUrls.sd}" 
               class="download-btn download-btn-facebook-sd" 
               target="_blank" rel="noopener noreferrer"
               onclick="showToast('Starting SD download...', 'success')"
               download>
              <i class="fas fa-download"></i> SD Download
            </a>
          </div>
        `;
      }

      optionsContainer.innerHTML = html || createFbNoDownloadHTML(data.originalUrl);
    } else {
      optionsContainer.innerHTML = createFbNoDownloadHTML(data.originalUrl);
    }
  }

  // Show result
  const resultEl = document.getElementById("facebookResult");
  if (resultEl) {
    resultEl.style.display = "block";
    setTimeout(() => {
      resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }
}

function createFbNoDownloadHTML(originalUrl) {
  return `
    <div class="no-url-info">
      <i class="fas fa-info-circle"></i>
      <div>
        <p><strong>Direct download links not available.</strong></p>
        <p>Facebook restricts access to private videos. Please ensure the video is public.</p>
        <br>
        <a href="${originalUrl}" target="_blank" rel="noopener noreferrer" 
           style="color: #60a5fa; text-decoration: underline;">
          Open original Facebook video →
        </a>
      </div>
    </div>
  `;
}

// ============ TIKTOK SEARCH ============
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
    return;
  }

  showTikTokLoading(true);
  hideTikTokResults();
  hideTikTokError();

  try {
    await incrementUserCount();

    const response = await fetch(`${API_BASE}/tiktok-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    showTikTokLoading(false);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to fetch video info");
    }

    displayTikTokResult(data);
    showToast("TikTok video loaded! No watermark ready.", "success");
  } catch (error) {
    showTikTokLoading(false);
    showTikTokError(error.message);
    showToast("Failed: " + error.message, "error");
  }
}

function isValidTikTokUrl(url) {
  return /(?:tiktok\.com\/@[\w.-]+\/video\/\d+|tiktok\.com\/[\w]+|vm\.tiktok\.com\/)/i.test(url);
}

function showTikTokLoading(show) {
  const el = document.getElementById("tiktokLoading");
  if (el) el.style.display = show ? "block" : "none";

  const btn = document.getElementById("tiktokSearchBtn");
  if (btn) {
    btn.disabled = show;
    btn.innerHTML = show
      ? '<i class="fas fa-spinner fa-spin"></i><span>Removing Watermark...</span>'
      : '<i class="fas fa-search"></i><span>Get Video</span>';
  }
}

function hideTikTokResults() {
  const el = document.getElementById("tiktokResult");
  if (el) el.style.display = "none";
}

function hideTikTokError() {
  const el = document.getElementById("tiktokError");
  if (el) el.style.display = "none";
}

function showTikTokError(message) {
  const errorEl = document.getElementById("tiktokError");
  const msgEl = document.getElementById("tiktokErrorMsg");
  if (errorEl) errorEl.style.display = "flex";
  if (msgEl) msgEl.textContent = message;
}

function displayTikTokResult(data) {
  // Thumbnail
  const thumb = document.getElementById("ttThumbnail");
  if (thumb && data.thumbnail) {
    thumb.src = data.thumbnail;
    thumb.onerror = () => { thumb.src = ""; };
  }

  // Author
  const avatarEl = document.getElementById("ttAuthorAvatar");
  if (avatarEl && data.authorAvatar) {
    avatarEl.src = data.authorAvatar;
  }

  setTextContent("ttAuthor", `@${data.authorId || data.author}`);
  setTextContent("ttAuthorId", data.author || "TikTok Creator");
  setTextContent("ttTitle", data.title);
  setTextContent("ttDuration", data.duration || "");
  setTextContent("ttPlays", data.stats?.plays || "N/A");
  setTextContent("ttLikes", data.stats?.likes || "N/A");
  setTextContent("ttComments", data.stats?.comments || "N/A");
  setTextContent("ttShares", data.stats?.shares || "N/A");

  // Download options
  const optionsContainer = document.getElementById("ttDownloadOptions");
  if (optionsContainer) {
    if (data.downloadUrls) {
      let html = "";

      if (data.downloadUrls.noWatermark) {
        html += `
          <div class="download-option-card">
            <div class="download-option-info">
              <div class="download-option-icon icon-nw">
                <i class="fas fa-shield-alt"></i>
              </div>
              <div class="download-option-text">
                <h5>No Watermark</h5>
                <p>Clean video without TikTok watermark</p>
              </div>
            </div>
            <a href="${data.downloadUrls.noWatermark}" 
               class="download-btn download-btn-tiktok-nw"
               target="_blank" rel="noopener noreferrer"
               onclick="showToast('Downloading without watermark!', 'success')"
               download>
              <i class="fas fa-shield-alt"></i> No Watermark
            </a>
          </div>
        `;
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
            <a href="${data.downloadUrls.hd}" 
               class="download-btn download-btn-tiktok-hd"
               target="_blank" rel="noopener noreferrer"
               onclick="showToast('Starting HD download!', 'success')"
               download>
              <i class="fas fa-download"></i> HD Download
            </a>
          </div>
        `;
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
                <p>Extract audio from the video</p>
              </div>
            </div>
            <a href="${data.downloadUrls.music}" 
               class="download-btn download-btn-tiktok-music"
               target="_blank" rel="noopener noreferrer"
               onclick="showToast('Starting audio download!', 'success')"
               download>
              <i class="fas fa-music"></i> Download Audio
            </a>
          </div>
        `;
      }

      if (!html) {
        html = `
          <div class="no-url-info">
            <i class="fas fa-info-circle"></i>
            <p>Download links are being processed. Please try again in a moment.</p>
          </div>
        `;
      }

      optionsContainer.innerHTML = html;
    } else {
      optionsContainer.innerHTML = `
        <div class="no-url-info">
          <i class="fas fa-info-circle"></i>
          <div>
            <p><strong>Could not extract download links.</strong></p>
            <p>This may be a private video. Please ensure the video is public.</p>
          </div>
        </div>
      `;
    }
  }

  // Show result
  const resultEl = document.getElementById("tiktokResult");
  if (resultEl) {
    resultEl.style.display = "block";
    setTimeout(() => {
      resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }
}

// ============ TOAST NOTIFICATIONS ============
function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const icons = {
    success: "fa-check-circle",
    error: "fa-exclamation-circle",
    warning: "fa-exclamation-triangle",
    info: "fa-info-circle",
  };

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.info}" style="color: ${getToastColor(type)}; font-size: 1.1rem; flex-shrink: 0"></i>
    <span>${escapeHTML(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hiding");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function getToastColor(type) {
  const colors = {
    success: "#10b981",
    error: "#ef4444",
    warning: "#f59e0b",
    info: "#3b82f6",
  };
  return colors[type] || colors.info;
}

// ============ UTILITY FUNCTIONS ============
function setTextContent(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text || "";
}

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return "Unknown";
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "Unknown";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ============ EXPOSE FUNCTIONS GLOBALLY ============
window.searchYouTube = searchYouTube;
window.searchFacebook = searchFacebook;
window.searchTikTok = searchTikTok;
window.switchDownloadTab = switchDownloadTab;
window.toggleDescription = toggleDescription;
window.scrollToTop = scrollToTop;
window.showToast = showToast;