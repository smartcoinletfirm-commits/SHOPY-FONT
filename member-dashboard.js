
/* =========================================================
   SHOPY FONT — MEMBER DASHBOARD
   Compact emerald premium dashboard
   Complete replacement
========================================================= */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;
  const $ = id => document.getElementById(id);

  let started = false;
  let rendering = false;

  const styles = `
    #sfMemberOverview {
      width:100%;
      max-width:920px;
      margin:8px auto 18px;
      padding:0 10px;
      color:#172b45;
      font-family:"DM Sans",Arial,sans-serif;
      box-sizing:border-box;
    }

    #sfMemberOverview *,
    #sfMemberOverview *:before,
    #sfMemberOverview *:after {
      box-sizing:border-box;
    }

    #sfMemberOverview .sf-welcome {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      padding:17px;
      border:1px solid #cce9d5;
      border-radius:15px;
      background:
        radial-gradient(circle at 95% 5%,#ffffff70,transparent 35%),
        linear-gradient(120deg,#e6f7eb,#c9eed5);
      color:#12482e;
      box-shadow:0 5px 16px rgba(22,131,75,.07);
    }

    #sfMemberOverview .sf-brand-label {
      color:#16834b;
      font-size:9px;
      font-weight:900;
      letter-spacing:1px;
    }

    #sfMemberOverview .sf-welcome h2 {
      margin:7px 0 4px;
      color:#12482e;
      font-size:clamp(19px,4vw,25px);
      line-height:1.2;
      font-weight:900;
    }

    #sfMemberOverview .sf-welcome p {
      margin:0;
      color:#527b61;
      font-size:11px;
    }

    #sfMemberOverview .sf-level {
      flex-shrink:0;
      padding:8px 11px;
      border:1px solid #9acbaa;
      border-radius:10px;
      background:#ffffffb8;
      color:#176b42;
      font-size:10px;
      font-weight:900;
      white-space:nowrap;
    }

    #sfMemberOverview .sf-section-heading {
      margin:16px 2px 9px;
      color:#172b45;
      font-size:13px;
      font-weight:900;
    }

    #sfMemberOverview .sf-dashboard-grid {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:9px;
    }

    #sfMemberOverview .sf-dashboard-action {
      width:100%;
      min-width:0;
      min-height:69px;
      display:flex;
      align-items:center;
      gap:9px;
      padding:9px;
      border:1px solid #e3eae5;
      border-radius:12px;
      background:#fff;
      color:#1c304b;
      text-align:left;
      cursor:pointer;
      overflow:hidden;
      transition:transform .18s ease,box-shadow .18s ease;
    }

    #sfMemberOverview .sf-dashboard-action:hover {
      transform:translateY(-2px);
      box-shadow:0 6px 15px rgba(24,73,48,.08);
    }

    #sfMemberOverview .sf-dashboard-action.featured {
      border-color:#c5e5d0;
      background:#f4fbf6;
    }

    #sfMemberOverview .sf-dashboard-action.upgrade {
      border-color:#e7d9b8;
      background:#fffdf8;
    }

    #sfMemberOverview .sf-service-image {
      width:43px;
      height:43px;
      flex:0 0 43px;
      display:block;
      overflow:hidden;
      border-radius:10px;
      background:#eaf5ee;
    }

    #sfMemberOverview .sf-service-image img {
      display:block;
      width:100%;
      height:100%;
      object-fit:cover;
    }

    #sfMemberOverview .sf-upgrade-image {
      display:grid;
      place-items:center;
      background:#f7f0df;
      color:#9a7437;
      font-size:24px;
      font-weight:900;
    }

    #sfMemberOverview .sf-dashboard-copy {
      flex:1;
      min-width:0;
    }

    #sfMemberOverview .sf-dashboard-copy strong {
      display:block;
      color:#1b304b;
      font-size:11px;
      line-height:1.35;
      font-weight:900;
    }

    #sfMemberOverview .sf-dashboard-copy small {
      display:block;
      margin-top:3px;
      color:#8190a0;
      font-size:9px;
      line-height:1.35;
    }

    #sfMemberOverview .sf-arrow {
      flex-shrink:0;
      color:#8ba096;
      font-size:20px;
      line-height:1;
    }

    #sfMemberOverview .sf-referral {
      margin-top:14px;
      padding:14px;
      border:1px solid #dfe9e3;
      border-radius:13px;
      background:#fff;
    }

    #sfMemberOverview .sf-referral h3 {
      margin:0 0 5px;
      color:#172b45;
      font-size:13px;
      font-weight:900;
    }

    #sfMemberOverview .sf-referral p {
      margin:0 0 9px;
      color:#77869a;
      font-size:10px;
      line-height:1.5;
    }

    #sfMemberOverview .sf-referral-link {
      display:block;
      width:100%;
      min-width:0;
      min-height:41px;
      padding:9px;
      border:1px solid #dce6df;
      border-radius:9px;
      outline:none;
      background:#f7faf8;
      color:#176b42;
      font-size:10px;
      font-weight:700;
    }

    #sfMemberOverview .sf-referral-actions {
      display:flex;
      gap:8px;
      margin-top:8px;
    }

    #sfMemberOverview .sf-referral-actions button {
      flex:1;
      min-height:37px;
      padding:8px;
      border:0;
      border-radius:9px;
      background:#16834b;
      color:#fff;
      font-size:10px;
      font-weight:900;
      cursor:pointer;
    }

    #sfMemberOverview .sf-referral-actions button.secondary {
      border:1px solid #dce7df;
      background:#edf6f0;
      color:#176b42;
    }

    #sfMemberOverview .sf-referral-stats {
      display:grid;
      grid-template-columns:repeat(3,minmax(0,1fr));
      gap:7px;
      margin-top:10px;
    }

    #sfMemberOverview .sf-referral-stats article {
      min-width:0;
      padding:9px 6px;
      border:1px solid #e7ede9;
      border-radius:9px;
      background:#fbfdfb;
    }

    #sfMemberOverview .sf-referral-stats span {
      display:block;
      color:#7b8b80;
      font-size:8px;
      line-height:1.4;
    }

    #sfMemberOverview .sf-referral-stats strong {
      display:block;
      margin-top:4px;
      color:#16834b;
      font-size:16px;
      font-weight:900;
    }

    #sfMemberOverview button:disabled {
      opacity:.55;
      cursor:not-allowed;
    }

    @media(max-width:480px) {
      #sfMemberOverview {
        padding:0 5px;
      }

      #sfMemberOverview .sf-welcome {
        padding:14px;
        border-radius:13px;
      }

      #sfMemberOverview .sf-service-image {
        width:37px;
        height:37px;
        flex-basis:37px;
      }

      #sfMemberOverview .sf-dashboard-action {
        min-height:63px;
        gap:7px;
        padding:7px;
      }

      #sfMemberOverview .sf-dashboard-copy strong {
        font-size:10px;
      }

      #sfMemberOverview .sf-dashboard-copy small {
        font-size:8px;
      }
    }

    @media(max-width:350px) {
      #sfMemberOverview .sf-welcome {
        align-items:flex-start;
        flex-direction:column;
      }

      #sfMemberOverview .sf-dashboard-grid {
        gap:6px;
      }

      #sfMemberOverview .sf-service-image {
        width:31px;
        height:31px;
        flex-basis:31px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      #sfMemberOverview * {
        transition:none!important;
        animation:none!important;
      }
    }
  `;

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    })[char]);
  }

  function notify(message, type = "info") {
    if (typeof SF.showToast === "function") {
      SF.showToast(message, type);
    } else {
      console.log("[SHOPY FONT]", message);
    }
  }

  function isApprovedMember() {
    return String(SF.profile?.account_status || "")
      .trim()
      .toLowerCase() === "approved";
  }

  function isCommunityMember() {
    const type = String(
      SF.profile?.membership_type || ""
    ).toLowerCase();

    return ["community", "build_community"].includes(type);
  }

  function getMemberName() {
    return String(SF.profile?.full_name || "Member")
      .trim()
      .split(/\s+/)[0];
  }

  function getMembershipLevel() {
  // Community Building is separate from standard levels.
  if (isCommunityMember()) {
    return "CB";
  }

  const profile = SF.profile || {};
  const level =
    profile.membership_level ??
    profile.membershipLevel ??
    profile.level ??
    1;

  const value = String(level).trim();

  if (/^\d+$/.test(value)) {
    return `Level ${value}`;
  }

  return value.toLowerCase().startsWith("level")
    ? value
    : `Level ${value}`;
  }

  function getReferralLink() {
    try {
      if (typeof SF.buildReferralLink === "function") {
        return String(SF.buildReferralLink() || "");
      }
    } catch (error) {
      console.warn("Referral link:", error);
    }

    return "";
  }

  function hideActivationForApprovedMember() {
    const workspace = $("activationWorkspace");
    const dashboard = $("approvedDashboard");

    if (!workspace || !dashboard) return;

    Array.from(workspace.children).forEach(element => {
      if (element === dashboard) return;

      element.classList.add("hidden");
      element.style.setProperty("display", "none", "important");
    });

    [
      "sfPaymentProofEntry",
      "sfPaymentProofWorkspace",
      "sfMembershipReview",
      "sfRegistrationDetails",
      "activationMessage",
      "rejectedWorkspace"
    ].forEach(id => {
      const element = $(id);
      if (!element) return;

      element.classList.add("hidden");
      element.style.setProperty("display", "none", "important");
    });

    workspace.classList.remove("hidden");
    workspace.style.removeProperty("display");

    dashboard.classList.remove("hidden");
    dashboard.style.removeProperty("display");
  }

  async function loadReferralNumbers() {
    if (!SF.currentUser || typeof SF.getClient !== "function") {
      return;
    }

    try {
      const { data, error } = await SF.getClient()
        .from("referrals")
        .select("status")
        .eq("referrer_id", SF.currentUser.id);

      if (error) throw error;

      const rows = data || [];

      const total = $("sfDashRefTotal");
      const confirmed = $("sfDashRefConfirmed");
      const pending = $("sfDashRefPending");

      if (total) total.textContent = rows.length;

      if (confirmed) {
        confirmed.textContent = rows.filter(row =>
          ["eligible", "rewarded"].includes(
            String(row.status || "").toLowerCase()
          )
        ).length;
      }

      if (pending) {
        pending.textContent = rows.filter(row =>
          String(row.status || "").toLowerCase() === "registered"
        ).length;
      }
    } catch (error) {
      console.warn("Referral statistics:", error);
    }
  }

  function buildDashboardHTML() {
    const name = escapeHTML(getMemberName());
    const level = escapeHTML(getMembershipLevel());
    const referralLink = escapeHTML(getReferralLink());

    const services = [
      {
        title:"Know & Earn",
        description:"Learn and earn rewards",
        image:"https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop",
        action:'data-sf-action="know-earn"',
        featured:true
      },
      {
        title:"Marketing Push",
        description:"Promote opportunities",
        image:"https://images.unsplash.com/photo-1556761175-b413da4baf72?w=500&auto=format&fit=crop",
        view:'data-sf-view="opportunities"'
      },
      {
        title:"Tasks Centre",
        description:"Explore available tasks",
        image:"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop",
        action:'data-sf-action="tasks"'
      },
      {
        title:"Marketplace",
        description:"Explore products",
        image:"https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500&auto=format&fit=crop",
        view:'data-sf-view="marketplace"'
      },
      {
        title:"ScholarBridge",
        description:"Academic workspace",
        image:"https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500&auto=format&fit=crop",
        view:'data-sf-view="scholarbridge"'
      },
      {
        title:"Referral Centre",
        description:"Manage your referrals",
        image:"https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=500&auto=format&fit=crop",
        view:'data-sf-view="referrals"'
      }
    ];

    const serviceCards = services.map(service => `
      <button type="button"
        class="sf-dashboard-action ${service.featured ? "featured" : ""}"
        ${service.action || service.view || ""}>

        <span class="sf-service-image">
          <img
            src="${service.image}"
            alt="${escapeHTML(service.title)}"
            loading="lazy">
        </span>

        <span class="sf-dashboard-copy">
          <strong>${escapeHTML(service.title)}</strong>
          <small>${escapeHTML(service.description)}</small>
        </span>

        <span class="sf-arrow">›</span>
      </button>
    `).join("");

    return `
      <section id="sfMemberOverview">

        <header class="sf-welcome">
          <div>
            <div class="sf-brand-label">
              TRACK YOUR PROGRESS IN A SINGLE VIEW
            </div>

            <h2>Welcome, ${name}</h2>
            <p>Your opportunities, growth and progress.</p>
          </div>

          <div class="sf-level">${level}</div>
        </header>

        <h3 class="sf-section-heading">Your services</h3>

        <div class="sf-dashboard-grid">
          ${serviceCards}

          <button type="button"
            class="sf-dashboard-action upgrade"
            data-sf-action="upgrade">

            <span class="sf-service-image sf-upgrade-image">↑</span>

            <span class="sf-dashboard-copy">
              <strong>Upgrade Membership</strong>
              <small>Explore higher levels</small>
            </span>

            <span class="sf-arrow">›</span>
          </button>
        </div>

        <section class="sf-referral">
          <h3>Your referral link</h3>

          <p>
            Share your link and invite others to join SHOPY FONT.
          </p>

          <input
            class="sf-referral-link"
            id="sfDashboardReferralLink"
            type="text"
            readonly
            value="${referralLink}"
            aria-label="Your referral link">

          <div class="sf-referral-actions">
            <button type="button"
              class="secondary"
              data-sf-action="copy">
              Copy link
            </button>

            <button type="button"
              data-sf-action="share">
              Share link
            </button>
          </div>

          <div class="sf-referral-stats">
            <article>
              <span>Total sign-ups</span>
              <strong id="sfDashRefTotal">—</strong>
            </article>

            <article>
              <span>Eligible / rewarded</span>
              <strong id="sfDashRefConfirmed">—</strong>
            </article>

            <article>
              <span>Pending</span>
              <strong id="sfDashRefPending">—</strong>
            </article>
          </div>
        </section>

      </section>
    `;
  }

  function addDashboardStyles() {
    if ($("sfMemberDashboardStyles")) return;

    const style = document.createElement("style");
    style.id = "sfMemberDashboardStyles";
    style.textContent = styles;

    document.head.appendChild(style);
  }

  async function copyReferralLink() {
    const input = $("sfDashboardReferralLink");
    const link = input?.value?.trim();

    if (!link) {
      throw new Error("Your referral link is not available yet.");
    }

    if (typeof SF.copyReferralLink === "function") {
      await SF.copyReferralLink();
      return;
    }

    if (!navigator.clipboard?.writeText) {
      input.focus();
      input.select();
      throw new Error("Select and copy your referral link manually.");
    }

    await navigator.clipboard.writeText(link);
    notify("Referral link copied successfully.", "success");
  }

  async function shareReferralLink() {
    const link = $("sfDashboardReferralLink")?.value?.trim();

    if (!link) {
      throw new Error("Your referral link is not available yet.");
    }

    if (typeof SF.shareReferralLink === "function") {
      await SF.shareReferralLink();
      return;
    }

    if (navigator.share) {
      await navigator.share({
        title:"Join SHOPY FONT",
        text:"Join me on SHOPY FONT.",
        url:link
      });
      return;
    }

    await copyReferralLink();
  }

  async function openTasks() {
    if (SF.tasks && typeof SF.tasks.open === "function") {
      await SF.tasks.open();
      return;
    }

    const tasks = $("sfTasksSection") ||
                  $("tasksSection") ||
                  document.querySelector("[data-sf-tasks]");

    if (tasks) {
      tasks.scrollIntoView({
        behavior:"smooth",
        block:"start"
      });
      return;
    }

    throw new Error("Tasks Centre is currently unavailable.");
  }

  async function openUpgrade() {
    if (
      typeof SF.openMembershipUpgradeWorkspace === "function"
    ) {
      await SF.openMembershipUpgradeWorkspace();
      return;
    }

    if (SF.wallet && typeof SF.wallet.openUpgrade === "function") {
      await SF.wallet.openUpgrade();
      return;
    }

    if (typeof SF.openUpgrade === "function") {
      await SF.openUpgrade();
      return;
    }

    const card = $("sfMembershipUpgradeCard");

    if (card) {
      card.click();
      return;
    }

    throw new Error("Membership upgrade is currently unavailable.");
  }

  async function openWallet() {
    if (!SF.wallet || typeof SF.wallet.mount !== "function") {
      throw new Error("Wallet is currently unavailable.");
    }

    SF.wallet.mount();

    if (typeof SF.wallet.render === "function") {
      await SF.wallet.render();
    }

    const panel = $("sfWalletPanel");

    if (!panel) {
      throw new Error("Wallet could not be opened.");
    }

    panel.scrollIntoView({
      behavior:"smooth",
      block:"start"
    });
  }

  async function openWithdrawals() {
    if (isCommunityMember()) {
      throw new Error(
        "Withdrawals are not available for Community accounts."
      );
    }

    if (
      !SF.wallet ||
      typeof SF.wallet.openWithdrawal !== "function"
    ) {
      throw new Error("Withdrawal popup is currently unavailable.");
    }

    if (typeof SF.wallet.mount === "function") {
      SF.wallet.mount();
    }

    if (typeof SF.wallet.render === "function") {
      await SF.wallet.render();
    }

    SF.wallet.openWithdrawal();
  }

  async function handleDashboardAction(action) {
    switch (action) {
      case "know-earn":
        if (typeof SF.openKnowEarn === "function") {
          await SF.openKnowEarn();
          return;
        }

        if (typeof SF.navigate === "function") {
          await SF.navigate("know-earn");
          return;
        }

        throw new Error("Know & Earn is currently unavailable.");

      case "tasks":
        await openTasks();
        return;

      case "upgrade":
        await openUpgrade();
        return;

      case "copy":
        await copyReferralLink();
        return;

      case "share":
        await shareReferralLink();
        return;

      case "wallet":
        await openWallet();
        return;

      case "withdraw":
        await openWithdrawals();
        return;

      default:
        throw new Error("Unknown dashboard action.");
    }
  }

  function bindDashboardEvents() {
    if (document.documentElement.dataset.sfMemberEvents === "true") {
      return;
    }

    document.documentElement.dataset.sfMemberEvents = "true";

    document.addEventListener("click", async event => {
      const button = event.target.closest(
        "#sfMemberOverview button"
      );

      if (!button || button.disabled) return;

      const view = button.dataset.sfView;
      const action = button.dataset.sfAction;

      if (!view && !action) return;

      event.preventDefault();
      button.disabled =      true;

      try {
        if (view) {
          if (typeof SF.navigate === "function") {
            SF.navigate(view);
          } else {
            document.dispatchEvent(
              new CustomEvent("sf:navigate", {
                detail: { view }
              })
            );
          }
          return;
        }

        await handleDashboardAction(action, button);
      } catch (error) {
        console.error("[SHOPY FONT] Dashboard action:", error);
        notify(error.message || "Unable to complete this action.");
      } finally {
        button.disabled = false;
      }
    });
  }
  async function renderMemberDashboard() {
    if (rendering || !isApprovedMember()) return;

    const root = $("approvedDashboard");
    if (!root) return;

    rendering = true;

    try {
      hideActivationForApprovedMember();

      // Render the dashboard services and referral section.
      root.innerHTML = buildDashboardHTML();

      addDashboardStyles();
      bindDashboardEvents();

      // Restore the wallet at the top of the dashboard.
      if (SF.wallet) {
        if (typeof SF.wallet.addStyles === "function") {
          SF.wallet.addStyles();
        }

        if (typeof SF.wallet.mount === "function") {
          const walletPanel = SF.wallet.mount();

          if (walletPanel && walletPanel.parentElement !== root) {
            root.insertBefore(walletPanel, root.firstChild);
          }
        }

        if (typeof SF.wallet.render === "function") {
          await SF.wallet.render();
        }
      }

      await loadReferralNumbers();

    } catch (error) {
      console.error("[SHOPY FONT] Dashboard render:", error);
    } finally {
      rendering = false;
    }
  }

    function startDashboard() {
    if (started) return;

    started = true;

    // Connect dashboard rendering to the real application loader.
    const originalLoadDashboard = SF.loadDashboard;

    if (typeof originalLoadDashboard === "function") {
      SF.loadDashboard = async function (...args) {
        const result = await originalLoadDashboard.apply(this, args);

        if (isApprovedMember()) {
          await renderMemberDashboard();
        }

        return result;
      };
    }

    // Also render if the approved profile is already available.
    if (isApprovedMember()) {
      renderMemberDashboard();
    }
    }

  // Start the member dashboard.
  startDashboard();

})(window);
