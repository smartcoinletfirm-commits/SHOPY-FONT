
/* =====================================================
   SHOPY FONT — LIGHTWEIGHT LIVE ANNOUNCEMENTS
   Only activation page and approved member dashboard
===================================================== */

(() => {
  "use strict";

  if (window.SFLiveAnnouncementsInstalled) return;
  window.SFLiveAnnouncementsInstalled = true;

  const ROTATION_TIME = 10000;
  const REFRESH_TIME = 60000;

  let messages = [];
  let currentIndex = 0;
  let audioContext = null;
  let soundEnabled = false;
  let banner = null;

  const style = document.createElement("style");

  style.textContent = `
    #sf-live-announcement {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 99990;
      display: none;
      align-items: center;
      gap: 10px;
      padding: 9px 13px;
      min-height: 48px;
      background: linear-gradient(100deg,#087443,#15965c);
      color: #fff;
      box-shadow: 0 3px 12px rgba(0,0,0,.12);
      font-family: inherit;
      opacity: 0;
      transform: translateY(-100%);
      transition: opacity .3s ease, transform .3s ease;
    }

    #sf-live-announcement.sf-visible {
      opacity: 1;
      transform: translateY(0);
    }

    #sf-live-announcement .sf-live-dot {
      width: 7px;
      height: 7px;
      flex: 0 0 7px;
      border-radius: 50%;
      background: #b9ffd3;
    }

    #sf-live-announcement .sf-live-content {
      flex: 1;
      min-width: 0;
    }

    #sf-live-announcement .sf-live-heading {
      display: block;
      color: #d5ffe5;
      font-size: 9px;
      font-weight: 900;
      letter-spacing: 1px;
      margin-bottom: 2px;
    }

    #sf-live-announcement .sf-live-message {
      display: block;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    #sf-live-announcement .sf-live-label {
      font-size: 8px;
      font-weight: 900;
      letter-spacing: .7px;
      border: 1px solid rgba(255,255,255,.35);
      border-radius: 20px;
      padding: 4px 7px;
      white-space: nowrap;
    }

    @media (prefers-reduced-motion: reduce) {
      #sf-live-announcement {
        transition: none;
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
      <div class="sf-live-content">
        <span class="sf-live-heading">SHOPY FONT UPDATE</span>
        <span class="sf-live-message"></span>
      </div>
      <span class="sf-live-label">LIVE</span>
    `;

    document.body.appendChild(banner);
  }

  function elementIsVisible(element) {
    if (!element) return false;

    const css = window.getComputedStyle(element);

    return css.display !== "none" &&
      css.visibility !== "hidden" &&
      element.getClientRects().length > 0;
  }

  function shouldShow() {
    const dashboard = document.getElementById("dashboardView");

    if (!dashboard || !dashboard.classList.contains("active")) {
      return false;
    }

    const activation = document.getElementById("activationWorkspace");
    const approved = document.getElementById("approvedDashboard");

    return elementIsVisible(activation) ||
      elementIsVisible(approved);
  }

  function hideBanner() {
    if (!banner) return;

    banner.classList.remove("sf-visible");

    window.setTimeout(() => {
      if (!shouldShow()) {
        banner.style.display = "none";
      }
    }, 350);
  }

  function displayCurrent() {
    if (!messages.length || !shouldShow()) {
      hideBanner();
      return;
    }

    const item = messages[currentIndex];

    if (!item) return;

    banner.querySelector(".sf-live-heading").textContent =
      item.title || "SHOPY FONT UPDATE";

    banner.querySelector(".sf-live-message").textContent =
      item.message || "";

    banner.style.display = "flex";

    requestAnimationFrame(() => {
      banner.classList.add("sf-visible");
    });
  }

  async function loadMessages() {
    try {
      const SF = window.SF;

      if (!SF || typeof SF.getClient !== "function") return;

      const { data, error } = await SF.getClient()
        .from("sf_live_announcements")
        .select("id,title,message,sort_order,created_at")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) throw error;

      const previousId = messages[currentIndex]?.id;

      messages = (data || []).filter(item =>
        item.message && String(item.message).trim()
      );

      if (!messages.length) {
        hideBanner();
        return;
      }

      const previousIndex = messages.findIndex(
        item => item.id === previousId
      );

      currentIndex = previousIndex >= 0 ? previousIndex : 0;

      displayCurrent();

    } catch (error) {
      console.warn("SHOPY FONT announcement loading:", error.message);
    }
  }

  async function enableSound() {
    if (soundEnabled) return;

    const AudioClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioClass) return;

    try {
      audioContext = audioContext || new AudioClass();

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      soundEnabled = audioContext.state === "running";

    } catch (error) {
      soundEnabled = false;
    }
  }

  function playSound() {
    if (!soundEnabled || !audioContext) return;
    if (audioContext.state !== "running") return;

    try {
      const now = audioContext.currentTime;

      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(660, now);
      oscillator.frequency.setValueAtTime(880, now + 0.35);

      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.linearRampToValueAtTime(0.035, now + 0.12);
      volume.gain.setValueAtTime(0.035, now + 1.65);
      volume.gain.linearRampToValueAtTime(0.0001, now + 2);

      oscillator.connect(volume);
      volume.connect(audioContext.destination);

      oscillator.start(now);
      oscillator.stop(now + 2);

    } catch (error) {
      console.warn("Announcement sound unavailable.");
    }
  }

  function rotate() {
    if (!shouldShow() || !messages.length) {
      hideBanner();
      return;
    }

    currentIndex = (currentIndex + 1) % messages.length;

    displayCurrent();
    playSound();
  }

  function start() {
    createBanner();

    document.addEventListener("pointerdown", enableSound, {
      once: true,
      passive: true
    });

    document.addEventListener("keydown", enableSound, {
      once: true
    });

    loadMessages();

    // Rotate only every 10 seconds.
    window.setInterval(rotate, ROTATION_TIME);

    // Fetch admin updates once per minute.
    window.setInterval(loadMessages, REFRESH_TIME);

    // Lightweight visibility check; no page-wide observer.
    window.setInterval(() => {
      if (shouldShow() && messages.length) {
        if (!banner.classList.contains("sf-visible")) {
          displayCurrent();
        }
      } else {
        hideBanner();
      }
    }, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {
      once: true
    });
  } else {
    start();
  }

})();
