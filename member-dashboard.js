/* =========================================================
   SHOPY FONT — MEMBER DASHBOARD
   Premium navy + emerald dashboard
   Complete replacement — Part 1 of 3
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
      margin:12px auto 28px;
      padding:0 12px;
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
      padding:18px;
      border-radius:18px;
      background:#14243e;
      color:#fff;
      box-shadow:0 8px 24px rgba(20,36,62,.10);
    }

    #sfMemberOverview .sf-brand-label {
      color:#a8c5e5;
      font-size:9px;
      font-weight:800;
      letter-spacing:1.5px;
    }

    #sfMemberOverview .sf-welcome h2 {
      margin:6px 0 4px;
      color:#fff;
      font-size:clamp(19px,4vw,25px);
      line-height:1.2;
      font-weight:850;
    }

    #sfMemberOverview .sf-welcome p {
      margin:0;
      color:#c5d3e4;
      font-size:11px;
    }

    #sfMemberOverview .sf-level {
      flex-shrink:0;
      padding:9px 12px;
      border:1px solid #54769a;
      border-radius:12px;
      background:#203b5d;
      color:#dff7e8;
      font-size:11px;
      font-weight:850;
      white-space:nowrap;
    }

    #sfMemberOverview .sf-section-heading {
      margin:20px 2px 10px;
      color:#172b45;
      font-size:13px;
      font-weight:850;
    }

    #sfMemberOverview .sf-referral {
      margin-top:16px;
      padding:15px;
      border:1px solid #dfe9e3;
      border-radius:15px;
      background:#fff;
    }

    #sfMemberOverview .sf-referral h3 {
      margin:0 0 5px;
      color:#172b45;
      font-size:13px;
      font-weight:850;
    }

    #sfMemberOverview .sf-referral p {
      margin:0 0 10px;
      color:#77869a;
      font-size:10px;
      line-height:1.5;
    }

    #sfMemberOverview .sf-referral-link {
      display:block;
      width:100%;
      min-width:0;
      min-height:42px;
      padding:10px;
      border:1px solid #dce6df;
      border-radius:9px;
      outline:none;
      background:#f7faf8;
      color:#176b42;
      font-size:11px;
      font-weight:700;
    }

    #sfMemberOverview .sf-referral-actions {
      display:flex;
      gap:8px;
      margin-top:9px;
    }

    #sfMemberOverview .sf-referral-actions button {
      flex:1;
      min-height:38px;
      padding:9px;
      border:0;
      border-radius:9px;
      background:#16834b;
      color:#fff;
      font-size:10px;
      font-weight:850;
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
      gap:8px;
      margin-top:12px;
    }

    #sfMemberOverview .sf-referral-stats article {
      min-width:0;
      padding:10px 7px;
      border:1px solid #e7ede9;
      border-radius:10px;
      background:#fbfdfb;
    }

    #sfMemberOverview .sf-referral-stats span {
      display:block;
      color:#7b8b80;
      font-size:9px;
      line-height:1.4;
    }

    #sfMemberOverview .sf-referral-stats strong {
      display:block;
      margin-top:5px;
      color:#16834b;
      font-size:17px;
      font-weight:900;
    }

    #sfMemberOverview button:disabled {
      opacity:.55;
      cursor:not-allowed;
    }

    @media(max-width:480px) {
      #sfMemberOverview {
        padding:0 9px;
      }

      #sfMemberOverview .sf-welcome {
        padding:15px;
        border-radius:15px;
      }

      #sfMemberOverview .sf-level {
        padding:8px;
        font-size:10px;
      }
    }

    @media(max-width:350px) {
      #sfMemberOverview .sf-welcome {
        align-items:flex-start;
        flex-direction:column;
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

  /*
   * APPROVED MEMBER DISPLAY
   * Internal account checks remain active.
   * Account status is never displayed to members.
   */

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

    return `
      <section id="sfMemberOverview">

        <header class="sf-welcome">
          <div>
            <div class="sf-brand-label">
              SHOPY FONT · MEMBER SPACE
            </div>
            <h2>Welcome, ${name}</h2>
            <p>Your opportunities are ready.</p>
          </div>

          <div class="sf-level">${level}</div>
        </header>

        <h3 class="sf-section-heading">Your services</h3>

        <div class="sf-dashboard-grid">

          <button type="button"
            class="sf-dashboard-action featured"
            data-sf-action="know-earn">
            <span class="sf-dashboard-icon">✦</span>
            <span class="sf-dashboard-copy">
              <strong>Know & Earn</strong>
              <small>Learn and earn rewards</small>
            </span>
            <span class="sf-arrow">›</span>
          </button>

          <button type="button"
            class="sf-dashboard-action"
            data-sf-view="opportunities">
            <span class="sf-dashboard-icon">↗</span>
            <span class="sf-dashboard-copy">
              <strong>Marketing Push</strong>
              <small>Promote opportunities</small>
            </span>
            <span class="sf-arrow">›</span>
          </button>

          <button type="button"
            class="sf-dashboard-action"
            data-sf-action="tasks">
            <span class="sf-dashboard-icon">✓</span>
            <span class="sf-dashboard-copy">
              <strong>Tasks Centre</strong>
              <small>Explore available tasks</small>
            </span>
            <span class="sf-arrow">›</span>
          </button>

          <button type="button"
            class="sf-dashboard-action"
            data-sf-view="marketplace">
            <span class="sf-dashboard-icon">▦</span>
            <span class="sf-dashboard-copy">
              <strong>Marketplace</strong>
              <small>Explore products</small>
            </span>
            <span class="sf-arrow">›</span>
          </button>

          <button type="button"
            class="sf-dashboard-action"
            data-sf-view="scholarbridge">
            <span class="sf-dashboard-icon">✎</span>
            <span class="sf-dashboard-copy">
              <strong>ScholarBridge</strong>
              <small>Academic workspace</small>
            </span>
            <span class="sf-arrow">›</span>
          </button>

          <button type="button"
            class="sf-dashboard-action"
            data-sf-view="referrals">
            <span class="sf-dashboard-icon">♧</span>
            <span class="sf-dashboard-copy">
              <strong>Referral Centre</strong>
              <small>Manage your referrals</small>
            </span>
            <span class="sf-arrow">›</span>
          </button>

          <button type="button"
            class="sf-dashboard-action upgrade"
            data-sf-action="upgrade">
            <span class="sf-dashboard-icon">↑</span>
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
            Share your link with others and invite them to join SHOPY FONT.
          </p>

          <input
            class="sf-referral-link"
            id="sfDashboardReferralLink"
            type="text"
            readonly
            value="${referralLink}"
            aria-label="Your referral link"
          >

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

    style.textContent = styles + `
      #sfMemberOverview .sf-dashboard-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
      }

      #sfMemberOverview .sf-dashboard-action {
        width:100%;
        min-width:0;
        min-height:68px;
        display:flex;
        align-items:center;
        gap:10px;
        padding:12px;
        border:1px solid #e3e9ef;
        border-radius:13px;
        background:#fff;
        color:#1c304b;
        text-align:left;
        cursor:pointer;
        transition:transform .18s ease,
                   box-shadow .18s ease,
                   border-color .18s ease;
      }

      #sfMemberOverview .sf-dashboard-action:hover {
        transform:translateY(-2px);
        border-color:#a8d8ba;
        box-shadow:0 8px 20px rgba(24,73,48,.07);
      }

      #sfMemberOverview .sf-dashboard-action.featured {
        border-color:#c9e8d4;
        background:#f2faf5;
      }

      #sfMemberOverview .sf-dashboard-action.upgrade {
        border-color:#d8dff0;
        background:#f5f7fc;
      }

      #sfMemberOverview .sf-dashboard-icon {
        width:37px;
        height:37px;
        flex:0 0 37px;
        display:grid;
        place-items:center;
        border-radius:11px;
        background:#edf5ef;
        color:#16834b;
        font-size:17px;
        font-weight:900;
      }

      #sfMemberOverview .sf-dashboard-action.upgrade
      .sf-dashboard-icon {
        background:#e9eef9;
        color:#31558a;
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
        font-weight:850;
      }

      #sfMemberOverview .sf-dashboard-copy small {
        display:block;
        margin-top:4px;
        color:#8190a0;
        font-size:9px;
        line-height:1.35;
      }

      #sfMemberOverview .sf-arrow {
        color:#8ba096;
        font-size:21px;
        line-height:1;
      }

      @media(max-width:380px) {
        #sfMemberOverview .sf-dashboard-grid {
          gap:7px;
        }

        #sfMemberOverview .sf-dashboard-action {
          min-height:64px;
          gap:7px;
          padding:8px;
        }

        #sfMemberOverview .sf-dashboard-icon {
          width:30px;
          height:30px;
          flex-basis:30px;
          border-radius:9px;
        }

        #sfMemberOverview .sf-dashboard-copy strong {
          font-size:10px;
        }

        #sfMemberOverview .sf-dashboard-copy small {
          font-size:8px;
        }
      }
    `;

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

    // Render the wallet data without scrolling the dashboard.
    if (typeof SF.wallet.mount === "function") {
      SF.wallet.mount();
    }

    if (typeof SF.wallet.render === "function") {
      await SF.wallet.render();
    }

    // Open the withdrawal form directly as a modal.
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

      button.disabled = true;

      try {
        if (view) {
          if (typeof SF.navigate !== "function") {
            throw new Error("Navigation is not ready.");
          }

          await SF.navigate(view);
          return;
        }

        await handleDashboardAction(action);

      } catch (error) {
        if (error?.name !== "AbortError") {
          console.error("[SHOPY FONT Dashboard]", error);

          notify(
            error?.message ||
            "This service is temporarily unavailable.",
            "error"
          );
        }

      } finally {
        button.disabled = false;
      }
    });
  }

  /*
   * MAIN DASHBOARD RENDERER
   *
   * Wallet is mounted separately and placed before the
   * member overview. Its existing ledger and wallet logic
   * remain in wallet.js and wallet-currency.js.
   */

  async function renderMemberDashboard() {
    const root = $("approvedDashboard");

    if (!root || !isApprovedMember() || rendering) {
      return;
    }

    rendering = true;

    try {
      hideActivationForApprovedMember();
      addDashboardStyles();

      root.innerHTML = buildDashboardHTML();

      if (SF.wallet && typeof SF.wallet.addStyles === "function") {
        SF.wallet.addStyles();
      }

      if (SF.wallet && typeof SF.wallet.mount === "function") {
        const walletPanel = SF.wallet.mount();

        if (walletPanel) {
          root.insertBefore(walletPanel, root.firstChild);
        }
      }

      bindDashboardEvents();

      loadReferralNumbers();

      if (SF.wallet && typeof SF.wallet.render === "function") {
        Promise.resolve(SF.wallet.render())
          .catch(error => {
            console.error("[SHOPY FONT Wallet]", error);
          });
      }

    } catch (error) {
      console.error("[SHOPY FONT Dashboard Render]", error);
      notify("Unable to load your dashboard. Please refresh.", "error");

    } finally {
      rendering = false;
    }
  }

  function startDashboard() {
    if (started) return;

    started = true;

    const run = () => {
      if (!isApprovedMember()) return;

      hideActivationForApprovedMember();
      renderMemberDashboard();
    };

    run();

    document.addEventListener("sf:profile-ready", run);
    document.addEventListener("sf:auth-ready", run);
    document.addEventListener("sf:dashboard-ready", run);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      startDashboard,
      { once:true }
    );
  } else {
    startDashboard();
  }

  SF.memberDashboard = {
    render:renderMemberDashboard,
    refresh:loadReferralNumbers,
    hideActivation:hideActivationForApprovedMember
  };

})();
