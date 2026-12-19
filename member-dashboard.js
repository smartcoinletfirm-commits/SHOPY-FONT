/* =========================================================
   SHOPY FONT — CLASSIC NAVY MEMBER DASHBOARD
   Complete replacement.
   Preserves existing navigation and service integrations.
========================================================= */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;
  const $ = id => document.getElementById(id);

  const styles = `
    #sfMemberOverview {
      --sf-navy: #17263f;
      --sf-navy-2: #233b5e;
      --sf-blue: #315d9a;
      --sf-blue-soft: #eaf0f8;
      --sf-ivory: #f5f6f8;
      --sf-white: #ffffff;
      --sf-text: #202d40;
      --sf-muted: #778397;
      --sf-border: #e1e6ed;
      margin: 12px 0 28px;
      color: var(--sf-text);
      font-family: "DM Sans", "Segoe UI", sans-serif;
    }

    #sfMemberOverview *,
    #sfMemberOverview *::before,
    #sfMemberOverview *::after {
      box-sizing: border-box;
    }

    #sfMemberOverview .sf-dash-header {
      position: relative;
      overflow: hidden;
      padding: 23px;
      border-radius: 23px;
      background: linear-gradient(135deg,#17263f 0%,#243d61 100%);
      color: #fff;
      box-shadow: 0 12px 28px rgba(23,38,63,.13);
    }

    #sfMemberOverview .sf-dash-header::after {
      content: "";
      position: absolute;
      width: 180px;
      height: 180px;
      right: -65px;
      top: -85px;
      border: 1px solid rgba(255,255,255,.10);
      border-radius: 50%;
      box-shadow:
        0 0 0 22px rgba(255,255,255,.025),
        0 0 0 45px rgba(255,255,255,.02);
      pointer-events: none;
    }

    #sfMemberOverview .sf-brand-line {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    #sfMemberOverview .sf-brand-name {
      font-size: 12px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #fff;
    }

    #sfMemberOverview .sf-member-status {
      padding: 7px 11px;
      border: 1px solid rgba(255,255,255,.25);
      border-radius: 12px;
      background: rgba(255,255,255,.09);
      color: #e5edf8;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: .6px;
      white-space: nowrap;
    }

    #sfMemberOverview .sf-welcome-copy {
      position: relative;
      z-index: 1;
      margin-top: 23px;
    }

    #sfMemberOverview .sf-welcome-copy small {
      color: #b9c9df;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
    }

    #sfMemberOverview .sf-welcome-copy h2 {
      margin: 7px 0 5px;
      color: #fff;
      font-size: clamp(23px,5vw,30px);
      font-weight: 800;
      letter-spacing: -.7px;
    }

    #sfMemberOverview .sf-welcome-copy p {
      margin: 0;
      color: #c8d4e5;
      font-size: 12px;
      line-height: 1.6;
    }

    #sfMemberOverview .sf-wallet-card {
      margin-top: 14px;
      padding: 19px;
      border: 1px solid #dce3ed;
      border-radius: 21px;
      background: #fff;
      box-shadow: 0 7px 20px rgba(28,44,68,.045);
    }

    #sfMemberOverview .sf-wallet-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    #sfMemberOverview .sf-wallet-label {
      display: block;
      color: #7a8799;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    #sfMemberOverview .sf-wallet-value {
      display: block;
      margin-top: 7px;
      color: #17263f;
      font-size: clamp(27px,6vw,34px);
      font-weight: 900;
      letter-spacing: -1px;
      overflow-wrap: anywhere;
    }

    #sfMemberOverview .sf-wallet-symbol {
      width: 43px;
      height: 43px;
      flex: 0 0 43px;
      display: grid;
      place-items: center;
      border-radius: 15px;
      background: #eaf0f8;
      color: #315d9a;
      font-size: 21px;
      font-weight: 800;
    }

    #sfMemberOverview .sf-wallet-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 9px;
      margin-top: 17px;
    }

    #sfMemberOverview .sf-wallet-action {
      min-height: 43px;
      border: 1px solid #17263f;
      border-radius: 13px;
      background: #17263f;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
      transition: .18s ease;
    }

    #sfMemberOverview .sf-wallet-action.secondary {
      border-color: #dce3ed;
      background: #f3f5f8;
      color: #253b5c;
    }

    #sfMemberOverview .sf-wallet-action:active,
    #sfMemberOverview .sf-service-card:active {
      transform: scale(.98);
    }

    #sfMemberOverview .sf-section-heading {
      margin: 23px 2px 11px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    #sfMemberOverview .sf-section-heading h3 {
      margin: 0;
      color: #1d2c43;
      font-size: 15px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-section-heading small {
      color: #8994a4;
      font-size: 10px;
    }

    #sfMemberOverview .sf-feature-grid {
      display: grid;
      grid-template-columns: repeat(2,minmax(0,1fr));
      gap: 11px;
    }

    #sfMemberOverview .sf-service-card {
      min-width: 0;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 15px;
      border: 1px solid #e0e6ee;
      border-radius: 19px;
      background: #fff;
      color: #1c2d46;
      text-align: left;
      cursor: pointer;
      box-shadow: 0 4px 13px rgba(28,44,68,.025);
      transition: .18s ease;
    }

    #sfMemberOverview .sf-service-card:hover {
      border-color: #aebed3;
      background: #fbfcfe;
      transform: translateY(-2px);
    }

    #sfMemberOverview .sf-service-card.primary {
      border-color: #17263f;
      background: #17263f;
      color: #fff;
    }

    #sfMemberOverview .sf-service-icon {
      width: 38px;
      height: 38px;
      display: grid;
      place-items: center;
      border-radius: 13px;
      background: #eaf0f8;
      color: #315d9a;
      font-size: 19px;
      font-weight: 800;
    }

    #sfMemberOverview .primary .sf-service-icon {
      background: rgba(255,255,255,.13);
      color: #fff;
    }

    #sfMemberOverview .sf-service-card strong {
      display: block;
      color: inherit;
      font-size: 12px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-service-card small {
      display: block;
      margin-top: 4px;
      color: #8290a3;
      font-size: 10px;
      line-height: 1.4;
    }

    #sfMemberOverview .sf-service-card.primary small {
      color: #c4d1e3;
    }

    #sfMemberOverview .sf-expand-panel {
      margin-top: 13px;
      overflow: hidden;
      border: 1px solid #e0e6ee;
      border-radius: 17px;
      background: #fff;
    }

    #sfMemberOverview .sf-expand-panel summary {
      min-height: 54px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 15px;
      color: #233650;
      font-size: 12px;
      font-weight: 850;
      cursor: pointer;
      list-style: none;
    }

    #sfMemberOverview .sf-expand-panel summary::-webkit-details-marker {
      display: none;
    }

    #sfMemberOverview .sf-expand-panel summary::after {
      content: "+";
      width: 25px;
      height: 25px;
      display: grid;
      place-items: center;
      border-radius: 9px;
      background: #edf1f6;
      color: #315d9a;
      font-size: 17px;
      font-weight: 600;
    }

    #sfMemberOverview .sf-expand-panel[open] summary::after {
      content: "−";
    }

    #sfMemberOverview .sf-panel-content {
      padding: 13px;
      border-top: 1px solid #edf0f4;
      background: #fafbfd;
    }

    #sfMemberOverview .sf-quick-grid {
      display: grid !important;
      grid-template-columns: repeat(2,minmax(0,1fr)) !important;
      gap: 9px !important;
    }

    #sfMemberOverview .sf-quick-card {
      min-width: 0;
      min-height: 59px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 9px !important;
      padding: 10px !important;
      border: 1px solid #e2e7ef !important;
      border-radius: 14px !important;
      background: #fff !important;
      color: #233650 !important;
      box-shadow: none !important;
      text-align: left;
      cursor: pointer;
    }

    #sfMemberOverview .sf-quick-icon {
      width: 32px !important;
      height: 32px !important;
      flex: 0 0 32px;
      display: grid !important;
      place-items: center;
      border-radius: 11px !important;
      background: #eaf0f8 !important;
      color: #315d9a !important;
      font-size: 15px !important;
    }

    #sfMemberOverview .sf-quick-card strong {
      color: #233650 !important;
      font-size: 10px !important;
      font-weight: 800;
    }

    #sfMemberOverview .sf-referral-intro {
      margin: 0 0 12px;
      color: #7c899a;
      font-size: 11px;
      line-height: 1.6;
    }

    #sfMemberOverview .sf-dash-linkrow {
      display: grid;
      grid-template-columns: minmax(0,1fr) auto auto;
      gap: 7px;
    }

    #sfMemberOverview .sf-dash-linkrow input {
      width: 100%;
      min-width: 0;
      min-height: 41px;
      padding: 10px;
      border: 1px solid #dce3ec;
      border-radius: 12px;
      background: #f7f9fc;
      color: #354963;
      font-size: 10px;
    }

    #sfMemberOverview .sf-dash-btn {
      min-height: 41px;
      padding: 10px 12px;
      border: 0;
      border-radius: 12px;
      background: #17263f;
      color: #fff;
      font-size: 10px;
      font-weight: 800;
      cursor: pointer;
    }

    #sfMemberOverview .sf-dash-btn.secondary {
      border: 1px solid #dce3ed;
      background: #eaf0f8;
      color: #294a76;
    }

    #sfMemberOverview .sf-dash-ref-stats {
      display: grid;
      grid-template-columns: repeat(3,minmax(0,1fr));
      gap: 8px;
      margin-top: 13px;
    }

    #sfMemberOverview .sf-dash-ref-stats article {
      min-width: 0;
      padding: 12px 8px;
      border: 1px solid #e3e8ef;
      border-radius: 13px;
      background: #fff;
    }

    #sfMemberOverview .sf-dash-ref-stats span {
      display: block;
      color: #7d899a;
      font-size: 9px;
      line-height: 1.4;
    }

    #sfMemberOverview .sf-dash-ref-stats strong {
      display: block;
      margin-top: 5px;
      color: #233d60;
      font-size: 19px;
      font-weight: 900;
    }

    #sfMemberOverview button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    @media(max-width:480px) {
      #sfMemberOverview .sf-dash-header {
        padding: 19px;
        border-radius: 20px;
      }

      #sfMemberOverview .sf-wallet-card {
        padding: 15px;
        border-radius: 18px;
      }

      #sfMemberOverview .sf-feature-grid {
        gap: 8px;
      }

      #sfMemberOverview .sf-service-card {
        min-height: 105px;
        padding: 12px;
        border-radius: 16px;
      }

      #sfMemberOverview .sf-dash-linkrow {
        grid-template-columns: 1fr 1fr;
      }

      #sfMemberOverview .sf-dash-linkrow input {
        grid-column: 1 / -1;
      }

      #sfMemberOverview .sf-dash-ref-stats {
        gap: 6px;
      }

      #sfMemberOverview .sf-dash-ref-stats article {
        padding: 10px 6px;
      }

      #sfMemberOverview .sf-dash-ref-stats strong {
        font-size: 17px;
      }
    }
  `;

  function escapeHTML(value) {
    if (typeof SF.escapeHtml === "function") {
      return SF.escapeHtml(String(value ?? ""));
    }

    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function escapeAttr(value) {
    if (typeof SF.escapeAttr === "function") {
      return SF.escapeAttr(String(value ?? ""));
    }
    return escapeHTML(value);
  }

  function isCommunityMember() {
    const type = String(
      SF.profile?.membership_type || ""
    ).toLowerCase();

    return ["community", "build_community"].includes(type);
  }

  function getWalletBalance() {
    const value = $("walletBalance")?.textContent?.trim() || "";
    return /^\$/.test(value) ? value : "$0.00";
  }

  async function loadReferralNumbers() {
    if (!SF.currentUser || typeof SF.getClient !== "function") return;

    try {
      const { data, error } = await SF.getClient()
        .from("referrals")
        .select("status")
        .eq("referrer_id", SF.currentUser.id);

      if (error) throw error;

      const rows = data || [];

      if ($("sfDashRefTotal")) {
        $("sfDashRefTotal").textContent = rows.length;
      }

      if ($("sfDashRefConfirmed")) {
        $("sfDashRefConfirmed").textContent =
          rows.filter(row =>
            ["eligible", "rewarded"].includes(
              String(row.status).toLowerCase()
            )
          ).length;
      }

      if ($("sfDashRefPending")) {
        $("sfDashRefPending").textContent =
          rows.filter(row =>
            String(row.status).toLowerCase() === "registered"
          ).length;
      }
    } catch (error) {
      console.warn("Dashboard referral statistics:", error);
    }
  }

  function hideApprovedActivationForms() {
    const selectors = [
      ".sf-activation-heading",
      ".sf-progress",
      ".sf-package-intro",
      ".sf-level-grid",
      ".sf-level-card",
      "#communityRequestWorkspace",
      "#sfRegistrationDetails",
      ".sf-registration-card",
      "#activationForm"
    ];

    selectors.forEach(selector => {
      document.querySelectorAll(
        `#activationWorkspace ${selector}`
      ).forEach(element => {
        element.style.display = "none";
      });
    });

    const proofEntry = $("sfPaymentProofEntry");
    if (proofEntry) proofEntry.style.display = "none";

    const dashboard = $("approvedDashboard");
    if (dashboard) {
      dashboard.style.display = "";
      dashboard.classList.remove("hidden");
    }
  }

  function installStyles() {
    let style = $("sfMemberDashboardStyles");

    if (!style) {
      style = document.createElement("style");
      style.id = "sfMemberDashboardStyles";
      document.head.appendChild(style);
    }

    style.textContent = styles;
  }

  function render() {
    const root = $("approvedDashboard");
    const accountStatus = String(
      SF.profile?.account_status || ""
    ).trim().toLowerCase();

    if (!root || accountStatus !== "approved") return;

    const parent = $("activationWorkspace");
    if (parent) {
      parent.style.display = "";
      parent.classList.remove("hidden");
    }

    root.style.display = "";
    root.classList.remove("hidden");

    hideApprovedActivationForms();
    installStyles();

    const oldStats = root.querySelector(".stats-grid");
    if (oldStats) oldStats.style.display = "none";

    if ($("sfMemberOverview")) {
      const balance = $("sfDashWalletValue");
      if (balance) balance.textContent = getWalletBalance();
      loadReferralNumbers();
      return;
    }

    const referralLink = SF.buildReferralLink?.() || "";
    const name = String(
      SF.profile?.full_name || "Member"
    ).trim().split(/\s+/)[0];

    const section = document.createElement("section");
    section.id = "sfMemberOverview";

    section.innerHTML = `
      <header class="sf-dash-header">
        <div class="sf-brand-line">
          <span class="sf-brand-name">SHOPY FONT</span>
          <span class="sf-member-status">✓ APPROVED MEMBER</span>
        </div>

        <div class="sf-welcome-copy">
          <small>MEMBER DASHBOARD</small>
          <h2>Welcome back, ${escapeHTML(name)}.</h2>
          <p>Your account and services are ready.</p>
        </div>
      </header>

      <section class="sf-wallet-card">
        <div class="sf-wallet-top">
          <div>
            <span class="sf-wallet-label">Available wallet balance</span>
            <strong class="sf-wallet-value" id="sfDashWalletValue">$0.00</strong>
          </div>
          <span class="sf-wallet-symbol">$</span>
        </div>

        <div class="sf-wallet-actions">
          <button type="button"
            class="sf-wallet-action"
            data-sf-dashboard-action="wallet">
            My wallet
          </button>

          <button type="button"
            class="sf-wallet-action secondary"
            data-sf-dashboard-action="withdraw">
            Withdraw funds
          </button>
        </div>
      </section>

      <div class="sf-section-heading">
        <h3>Featured services</h3>
        <small>Your quick access</small>
      </div>

      <div class="sf-feature-grid">

        <button type="button"
          class="sf-service-card primary"
          data-sf-dashboard-action="know-earn">
          <span class="sf-service-icon">✦</span>
          <span>
            <strong>Know & Earn</strong>
            <small>Learning and daily rewards</small>
          </span>
        </button>

        <button type="button"
          class="sf-service-card"
          data-sf-dashboard-view="opportunities">
          <span class="sf-service-icon">↗</span>
          <span>
            <strong>Marketing Push</strong>
            <small>Promote and earn</small>
          </span>
        </button>

        <button type="button"
          class="sf-service-card"
          data-sf-dashboard-view="tasks">
          <span class="sf-service-icon">✓</span>
          <span>
            <strong>Tasks Centre</strong>
            <small>Tasks and submissions</small>
          </span>
        </button>

        <button type="button"
          class="sf-service-card"
          data-sf-dashboard-view="referrals">
          <span class="sf-service-icon">♧</span>
          <span>
            <strong>Referral Centre</strong>
            <small>Manage your network</small>
          </span>
        </button>
      </div>

      <details class="sf-expand-panel" id="sfAllServices">
        <summary>All services and account tools</summary>

        <div class="sf-panel-content">
          <div class="sf-quick-grid">

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-view="marketplace">
              <span class="sf-quick-icon">▦</span>
              <strong>Marketplace</strong>
            </button>

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-view="opportunities">
              <span class="sf-quick-icon">↗</span>
              <strong>Opportunities</strong>
            </button>

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-view="scholarbridge">
              <span class="sf-quick-icon">✎</span>
              <strong>ScholarBridge</strong>
            </button>

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-view="referrals">
              <span class="sf-quick-icon">♧</span>
              <strong>Referral centre</strong>
            </button>

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-view="tasks">
              <span class="sf-quick-icon">✓</span>
              <strong>Tasks centre</strong>
            </button>

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-action="bonus">
              <span class="sf-quick-icon">★</span>
              <strong>Welcome bonus</strong>
            </button>

            <button type="button" class="sf-quick-card"
              data-sf-dashboard-action="wallet">
              <span class="sf-quick-icon">$</span>
              <strong>My wallet</strong>
            </button>

            
<button type="button" class="sf-quick-card"
  data-sf-dashboard-action="withdraw">
  <span class="sf-quick-icon">⇧</span>
  <strong>Withdraw funds</strong>
</button>

<button type="button" class="sf-quick-card"
  data-sf-dashboard-action="upgrade">
  <span class="sf-quick-icon">↑</span>
  <strong>Upgrade membership</strong>
</button>

</div>
</div>
</details>

<details class="sf-expand-panel" id="sfReferralCentre">
  <summary>My referral link and statistics</summary>

  <div class="sf-panel-content">
    <p class="sf-referral-intro">
      Share your personal referral link and follow your network's progress.
    </p>

    <div class="sf-dash-linkrow">
      <input id="sfDashboardReferralLink"
        readonly
        aria-label="Your referral link"
        value="${escapeAttr(referralLink)}"
        placeholder="Your referral link will appear here">

      <button type="button"
        class="sf-dash-btn secondary"
        data-sf-dashboard-action="copy">
        Copy
      </button>

      <button type="button"
        class="sf-dash-btn"
        data-sf-dashboard-action="share">
        Share
      </button>
    </div>

    <div class="sf-dash-ref-stats">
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
  </div>
</details>
`;

    if (oldStats) {
      oldStats.insertAdjacentElement("afterend", section);
    } else {
      root.prepend(section);
    }

    const balance = $("sfDashWalletValue");
    if (balance) balance.textContent = getWalletBalance();

    loadReferralNumbers();
  }

  SF.renderMemberDashboard = render;

  async function handleDashboardClick(event) {
    const button = event.target.closest(
      "#sfMemberOverview button"
    );

    if (!button || button.disabled) return;

    const view = button.dataset.sfDashboardView;
    const action = button.dataset.sfDashboardAction;

    if (!view && !action) return;

    event.preventDefault();
    event.stopPropagation();

    button.disabled = true;

    try {
      if (action === "know-earn") {
        if (typeof SF.openKnowEarn !== "function") {
          throw new Error(
            "Know & Earn is not loaded. Please refresh the page."
          );
        }

        await SF.openKnowEarn();
        return;
      }

      if (view) {
        if (typeof SF.navigate !== "function") {
          throw new Error(
            "Navigation is not ready. Reload the page."
          );
        }

        await SF.navigate(view);
        return;
      }

      if (action === "copy") {
        if (typeof SF.copyReferralLink !== "function") {
          throw new Error("Referral link service is unavailable.");
        }

        await SF.copyReferralLink();
        return;
      }

      if (action === "share") {
        if (typeof SF.shareReferralLink !== "function") {
          throw new Error("Referral sharing is unavailable.");
        }

        await SF.shareReferralLink();
        return;
      }

      if (["wallet", "bonus", "withdraw"].includes(action)) {
        const walletPanel = $("sfWalletPanel");

        if (walletPanel) {
          walletPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }

        if (action === "bonus") {
          const bonusButton = $("sfClaimWelcomeBonus");

          if (bonusButton) {
            bonusButton.click();
          } else {
            throw new Error(
              "Welcome bonus is currently unavailable."
            );
          }

          return;
        }

        if (action === "withdraw") {
          if (isCommunityMember()) {
            throw new Error(
              "Withdrawals are not available for this account."
            );
          }

          const withdrawButton = $("sfOpenWithdraw");

          if (withdrawButton) {
            withdrawButton.click();
          } else {
            throw new Error(
              "Withdrawal panel is currently unavailable."
            );
          }

          return;
        }

        return;
      }

      if (action === "upgrade") {
        const services = $("sfAllServices");

        if (services) {
          services.open = true;
        }

        if (typeof SF.openMembershipUpgradeWorkspace === "function") {
          await SF.openMembershipUpgradeWorkspace();
          return;
        }

        const upgradeCard = $("sfMembershipUpgradeCard");

        if (upgradeCard) {
          upgradeCard.click();
          return;
        }

        throw new Error(
          "Membership upgrade is still loading. Please refresh the page."
        );
      }

    } catch (error) {
      console.error("Dashboard action error:", error);

      if (typeof SF.showToast === "function") {
        SF.showToast(
          error.message || "Unable to complete this action.",
          "error"
        );
      } else {
        alert(
          error.message || "Unable to complete this action."
        );
      }

    } finally {
      button.disabled = false;
    }
  }

  document.addEventListener(
    "click",
    handleDashboardClick
  );

  if (
    typeof SF.loadDashboard === "function" &&
    !SF.__classicNavyDashboardWrapped
  ) {
    const originalLoadDashboard = SF.loadDashboard;

    SF.loadDashboard = async function (...args) {
      const result = await originalLoadDashboard.apply(
        this,
        args
      );

      try {
        render();
      } catch (error) {
        console.error(
          "Member dashboard rendering:",
          error
        );
      }

      return result;
    };

    SF.__classicNavyDashboardWrapped = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        try {
          render();
        } catch (error) {
          console.error(
            "Dashboard initialization:",
            error
          );
        }
      },
      { once: true }
    );
  } else {
    try {
      render();
    } catch (error) {
      console.error(
        "Dashboard initialization:",
        error
      );
    }
  }

})();

        
