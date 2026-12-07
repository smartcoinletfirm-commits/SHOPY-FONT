
/* =====================================================
   SHOPY FONT — LIVE ANNOUNCEMENT BANNER
   Activation page + approved member dashboard only
===================================================== */

(() => {
  "use strict";

  if (window.SFLiveAnnouncementsInstalled) return;
  window.SFLiveAnnouncementsInstalled = true;

  const TABLE = "sf_live_announcements";
  const ROTATION_MS = 10000;
  const SOUND_MS = 2000;

  let announcements = [];
  let currentIndex = 0;
  let rotationTimer = null;
  let refreshTimer = null;
  let audioContext = null;
  let soundUnlocked = false;
  let banner = null;

  const style = document.createElement("style");
  style.textContent = `
    #sf-live-announcement {
      position: fixed;
      z-index: 99999;
      top: 0;
      left: 0;
      right: 0;
      display: none;
      align-items: center;
      gap: 12px;
      min-height: 54px;
      padding: 9px 16px;
      color: #fff;
      background: linear-gradient(100deg,#087443,#11965b);
      box-shadow: 0 5px 18px rgba(0,0,0,.14);
      font-family: inherit;
      transform: translateY(-110%);
      opacity: 0;
      transition: transform .4s ease, opacity .4s ease;
    }

    #sf-live-announcement.sf-live-visible {
      transform: translateY(0);
      opacity: 1;
    }

    #sf-live-announcement .sf-live-dot {
      width: 8px;
      height: 8px;
      flex: 0 0 8px;
      border-radius: 50%;
      background: #b9ffd3;
      box-shadow: 0 0 0 4px rgba(255,255,255,.13);
      animation: sfLivePulse 1.5s infinite;
    }

    #sf-live-announcement .sf-live-copy {
      min-width: 0;
      flex: 1;
      display: flex;
      align-items: center;
      gap: 9px;
      flex-wrap: wrap;
    }

    #sf-live-announcement .sf-live-title {
      font-size: 10px;
      font-weight: 900;
      letter-spacing: .09em;
      white-space: nowrap;
      color: #d5ffe5;
    }

    #sf-live-announcement .sf-live-message {
      font-size: 12px;
      line-height: 1.4;
      font-weight: 600;
      overflow-wrap: anywhere;
    }

    #sf-live-announcement .sf-live-status {
      font-size: 9px;
      font-weight: 900;
      letter-spacing: .08em;
      padding: 4px 7px;
      border: 1px solid rgba(255,255,255,.35);
      border-radius: 20px;
      white-space: nowrap;
    }

    @keyframes sfLivePulse {
      50% { opacity: .45; }
    }

    @media(max-width:520px) {
      #sf-live-announcement {
        gap: 9px;
        min-height: 50px;
        padding: 8px 11px;
      }

      #sf-live-announcement .sf-live-copy {
        display: block;
      }

      #sf-live-announcement .sf-live-title {
        display: block;
        margin-bottom: 2px;
        font-size: 9px;
      }

      #sf-live-announcement .sf-live-message {
        font-size: 11px;
      }

      #sf-live-announcement .sf-live-status {
        font-size: 8px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      #sf-live-announcement,
      #sf-live-announcement * {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  function createBanner() {
    if (banner) return;

    banner = document.createElement("div");
    banner.id = "sf-live-announcement";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");

    banner.innerHTML = `
      <span class="sf-live-dot"></span>
      <div class="sf-live-copy">
        <span class="sf-live-title">SHOPY FONT UPDATE</span>
        <span class="sf-live-message"></span>
      </div>
      <span class="sf-live-status">● LIVE</span>
    `;

    document.body.appendChild(banner);
  }

  function isVisible(element) {
    if (!element) return false;
    if (element.classList.contains("hidden")) return false;

    const css = window.getComputedStyle(element);

    return css.display !== "none" &&
      css.visibility !== "hidden" &&
      element.getClientRects().length > 0;
  }

  function shouldDisplay() {
    const dashboard = document.getElementById("dashboardView");

    if (!isVisible(dashboard)) return false;

    const activation = document.getElementById("activationWorkspace");
    const approved = document.getElementById("approvedDashboard");

    return isVisible(activation) || isVisible(approved);
  }

  function showBanner() {
    if (!banner || !announcements.length || !shouldDisplay()) {
      hideBanner();
      return;
    }

    const item = announcements[currentIndex];

    banner.querySelector(".sf-live-title").textContent =
      item.title || "SHOPY FONT UPDATE";

    banner.querySelector(".sf-live-message").textContent =
      item.message || "";

    banner.style.display = "flex";

    requestAnimationFrame(() => {
      banner.classList.add("sf-live-visible");
    });
  }

  function hideBanner() {
    if (!banner) return;

    banner.classList.remove("sf-live-visible");

    setTimeout(() => {
      if (!shouldDisplay()) banner.style.display = "none";
    }, 450);
  }

  async function loadAnnouncements() {
    try {
      const SF = window.SF;

      if (!SF || typeof SF.getClient !== "function") return;

      const { data, error } = await SF.getClient()
        .from(TABLE)
        .select("id,title,message,sort_order,created_at")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) throw error;

      announcements = (data || []).filter(item =>
        item.message && String(item.message).trim()
      );

      if (!announcements.length) {
        hideBanner();
        return;
      }

      currentIndex = currentIndex % announcements.length;

      if (shouldDisplay()) showBanner();
    } catch (error) {
      console.warn("SHOPY FONT announcements:", error.message);
    }
  }

  function unlockSound() {
    if (soundUnlocked) return;

    const AudioClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioClass) return;

    try {
      audioContext = audioContext || new AudioClass();

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      soundUnlocked = true;
    } catch (error) {
      console.warn("Announcement sound unavailable.");
    }
  }

  function playAnnouncementSound() {
    if (!soundUnlocked || !audioContext) return;

    try {
      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const now = audioContext.currentTime;
      const master = audioContext.createGain();

      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.035, now + 0.12);
      master.gain.setValueAtTime(0.035, now + 1.65);
      master.gain.linearRampToValueAtTime(0.0001, now + 2);

      master.connect(audioContext.destination);

      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        const start = now + index * 0.16;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.35, start + 0.08);
        gain.gain.linearRampToValueAtTime(0.0001, now + SOUND_MS / 1000);

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(start);
        oscillator.stop(now + SOUND_MS / 1000);
      });
    } catch (error) {
      console.warn("Announcement sound could not play.");
    }
  }

  function rotateAnnouncement() {
    if (!announcements.length) return;

    if (!shouldDisplay()) {
      hideBanner();
      return;
    }

    currentIndex = (currentIndex + 1) % announcements.length;

    showBanner();
    playAnnouncementSound();
  }

  function start() {
    createBanner();

    document.addEventListener("pointerdown", unlockSound, {
      once: true,
      passive: true
    });

    document.addEventListener("keydown", unlockSound, {
      once: true
    });

    loadAnnouncements();

    if (rotationTimer) clearInterval(rotationTimer);
    if (refreshTimer) clearInterval(refreshTimer);

    rotationTimer = setInterval(
      rotateAnnouncement,
      ROTATION_MS
    );

    refreshTimer = setInterval(
      loadAnnouncements,
      60000
    );

    const observer = new MutationObserver(() => {
      if (shouldDisplay() && announcements.length) {
        showBanner();
      } else {
        hideBanner();
      }
    });

    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ["class", "style"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
