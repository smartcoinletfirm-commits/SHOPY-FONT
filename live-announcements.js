
/* =====================================================
   SHOPY FONT — SOFT LIVE ANNOUNCEMENTS
   Quiet floating notifications
   No sound. No voice. No dashboard interference.
===================================================== */

(() => {
  "use strict";

  if (window.SFLiveAnnouncementsInstalled) return;
  window.SFLiveAnnouncementsInstalled = true;

  const FIRST_DELAY = 20000;
  const ROTATION_TIME = 20000;
  const DISPLAY_TIME = 8000;
  const REFRESH_TIME = 60000;

  let messages = [];
  let currentIndex = 0;
  let banner = null;

  let firstTimer = null;
  let dismissTimer = null;
  let rotationTimer = null;

  let dashboardWasVisible = false;
  let announcementStarted = false;

  const style = document.createElement("style");

  style.textContent = `
    #sf-live-announcement {
      position: fixed;
      right: 16px;
      bottom: 20px;
      z-index: 99990;

      display: flex;
      align-items: center;
      gap: 10px;

      width: min(340px, calc(100% - 32px));
      box-sizing: border-box;

      padding: 13px 15px;

      background: rgba(248, 253, 250, .94);
      color: #173c2c;

      border: 1px solid rgba(26, 135, 83, .18);
      border-radius: 15px;

      box-shadow:
        0 8px 28px rgba(15, 65, 42, .10),
        0 2px 7px rgba(15, 65, 42, .05);

      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);

      font-family: inherit;

      opacity: 0;
      visibility: hidden;
      pointer-events: none;

      transform: translateY(12px);

      transition:
        opacity .55s ease,
        transform .55s ease,
        visibility .55s ease;
    }

    #sf-live-announcement.sf-visible {
      opacity: .97;
      visibility: visible;
      transform: translateY(0);
    }

    #sf-live-announcement .sf-live-dot {
      width: 8px;
      height: 8px;
      flex: 0 0 8px;
      border-radius: 50%;
      background: #15965c;
      box-shadow: 0 0 0 4px rgba(21,150,92,.09);
    }

    #sf-live-announcement .sf-live-content {
      flex: 1;
      min-width: 0;
    }

    #sf-live-announcement .sf-live-heading {
      display: block;
      color: #16804f;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: .9px;
      margin-bottom: 4px;
    }

    #sf-live-announcement .sf-live-message {
      display: block;
      color: #304b3d;
      font-size: 12px;
      font-weight: 500;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }

    #sf-live-announcement .sf-live-close {
      flex: 0 0 auto;
      width: 25px;
      height: 25px;
      border: 0;
      border-radius: 50%;
      background: rgba(20, 120, 75, .07);
      color: #47715b;
      font-size: 16px;
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    #sf-live-announcement .sf-live-close:active {
      background: rgba(20, 120, 75, .16);
    }

    @media(max-width:480px) {
      #sf-live-announcement {
        right: 12px;
        bottom: 14px;
        width: calc(100% - 24px);
        padding: 11px 13px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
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
        <span class="sf-live-heading">
          SHOPY FONT UPDATE
        </span>

        <span class="sf-live-message"></span>
      </div>

      <button
        type="button"
        class="sf-live-close"
        aria-label="Close announcement">
        &times;
      </button>
    `;

    document.body.appendChild(banner);

    banner.querySelector(".sf-live-close")
      .addEventListener("click", hideBanner);
  }

  function elementIsVisible(element) {
    if (!element) return false;

    const css = window.getComputedStyle(element);

    return css.display !== "none" &&
      css.visibility !== "hidden" &&
      element.getClientRects().length > 0;
  }

  function shouldShow() {
    const dashboard =
      document.getElementById("dashboardView");

    if (!dashboard ||
        !dashboard.classList.contains("active")) {
      return false;
    }

    const activation =
      document.getElementById("activationWorkspace");

    const approved =
      document.getElementById("approvedDashboard");

    return elementIsVisible(activation) ||
      elementIsVisible(approved);
  }

  function clearTimers() {
    clearTimeout(firstTimer);
    clearTimeout(dismissTimer);
    clearInterval(rotationTimer);

    firstTimer = null;
    dismissTimer = null;
    rotationTimer = null;
  }

  function hideBanner() {
    if (!banner) return;

    banner.classList.remove("sf-visible");

    clearTimeout(dismissTimer);
    dismissTimer = null;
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

    banner.classList.add("sf-visible");

    clearTimeout(dismissTimer);

    dismissTimer = window.setTimeout(() => {
      hideBanner();
    }, DISPLAY_TIME);
  }

  function startRotation() {
    if (rotationTimer) return;

    rotationTimer = window.setInterval(() => {
      if (!shouldShow() || !messages.length) {
        hideBanner();
        return;
      }

      currentIndex =
        (currentIndex + 1) % messages.length;

      displayCurrent();

    }, ROTATION_TIME);
  }

  function beginAnnouncements() {
    if (announcementStarted || !messages.length) return;

    announcementStarted = true;

    displayCurrent();
    startRotation();
  }

  function scheduleFirstAnnouncement() {
    if (firstTimer || announcementStarted) return;

    firstTimer = window.setTimeout(() => {
      firstTimer = null;

      if (shouldShow()) {
        beginAnnouncements();
      }
    }, FIRST_DELAY);
  }

  async function loadMessages() {
    try {
      const SF = window.SF;

      if (!SF || typeof SF.getClient !== "function") {
        return;
      }

      const { data, error } = await SF.getClient()
        .from("sf_live_announcements")
        .select("id,title,message,sort_order,created_at")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) throw error;

      const previousId =
        messages[currentIndex]?.id;

      messages = (data || []).filter(item =>
        item.message &&
        String(item.message).trim()
      );

      if (!messages.length) {
        hideBanner();
        return;
      }

      const previousIndex = messages.findIndex(
        item => item.id === previousId
      );

      currentIndex =
        previousIndex >= 0 ? previousIndex : 0;

    } catch (error) {
      console.warn(
        "SHOPY FONT announcement loading:",
        error.message
      );
    }
  }

  function checkDashboard() {
    const visible = shouldShow();

    if (!visible) {
      clearTimers();

      hideBanner();

      dashboardWasVisible = false;
      announcementStarted = false;

      return;
    }

    if (!dashboardWasVisible) {
      dashboardWasVisible = true;
      scheduleFirstAnnouncement();
    }

    if (
      announcementStarted &&
      messages.length &&
      !rotationTimer
    ) {
      startRotation();
    }
  }

  function start() {
    createBanner();

    loadMessages();

    window.setInterval(loadMessages, REFRESH_TIME);

    window.setInterval(checkDashboard, 2000);

    checkDashboard();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }

})();
