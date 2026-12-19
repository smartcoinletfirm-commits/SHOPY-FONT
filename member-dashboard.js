
/* =========================================================
   SHOPY FONT — COMPACT PREMIUM MEMBER DASHBOARD
   Preserves existing member navigation and integrations.
========================================================= */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;
  const $ = id => document.getElementById(id);

  const styles = `
    #sfMemberOverview {
      margin: 12px 0 24px;
      color: #183b2d;
      font-family: "DM Sans", sans-serif;
    }

    #sfMemberOverview * {
      box-sizing: border-box;
    }

    #sfMemberOverview .sf-compact-welcome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 17px 19px;
      border-radius: 15px;
      background: linear-gradient(115deg,#0b4933,#147b50);
      color: #fff;
    }

    #sfMemberOverview .sf-compact-welcome small {
      display: block;
      margin-bottom: 5px;
      color: #cce9d7;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 1.3px;
    }

    #sfMemberOverview .sf-compact-welcome h2 {
      margin: 0;
      color: #fff;
      font-size: clamp(19px,4vw,24px);
      font-weight: 850;
    }

    #sfMemberOverview .sf-compact-welcome p {
      margin: 4px 0 0;
      color: #d9eee1;
      font-size: 11px;
    }

    #sfMemberOverview .sf-dash-status {
      flex-shrink: 0;
      padding: 7px 10px;
      border: 1px solid rgba(255,255,255,.35);
      border-radius: 30px;
      color: #fff;
      font-size: 9px;
      font-weight: 800;
      white-space: nowrap;
    }

    #sfMemberOverview .sf-compact-wallet {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 11px;
      padding: 17px;
      border: 1px solid #d6eadc;
      border-radius: 14px;
      background: linear-gradient(115deg,#f0f8f2,#fff);
    }

    #sfMemberOverview .sf-wallet-label {
      display: block;
      color: #6d8174;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .8px;
      text-transform: uppercase;
    }

    #sfMemberOverview .sf-wallet-value {
      display: block;
      margin-top: 5px;
      color: #086b43;
      font-size: 29px;
      font-weight: 900;
      letter-spacing: -.8px;
    }

    #sfMemberOverview .sf-wallet-action {
      padding: 10px 13px;
      border: 0;
      border-radius: 9px;
      background: #08794b;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }

    #sfMemberOverview .sf-compact-heading {
      margin: 19px 0 9px;
      color: #193d2e;
      font-size: 14px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-main-shortcuts {
      display: grid;
      grid-template-columns: repeat(2,minmax(0,1fr));
      gap: 10px;
    }

    #sfMemberOverview .sf-main-shortcut {
      min-width: 0;
      min-height: 88px;
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 13px;
      border: 1px solid #e0e9e2;
      border-radius: 12px;
      background: #fff;
      color: #183b2d;
      text-align: left;
      cursor: pointer;
      transition: .18s ease;
    }

    #sfMemberOverview .sf-main-shortcut:hover {
      border-color: #9acbb0;
      transform: translateY(-1px);
    }

    #sfMemberOverview .sf-main-shortcut.primary {
      border-color: #0c7048;
      background: linear-gradient(135deg,#0b5137,#117a50);
      color: #fff;
    }

    #sfMemberOverview .sf-shortcut-icon {
      width: 37px;
      height: 37px;
      flex: 0 0 37px;
      display: grid;
      place-items: center;
      border-radius: 11px;
      background: #eaf5ed;
      color: #147249;
      font-size: 19px;
    }

    #sfMemberOverview .primary .sf-shortcut-icon {
      background: rgba(255,255,255,.16);
      color: #fff;
    }

    #sfMemberOverview .sf-main-shortcut strong {
      display: block;
      font-size: 12px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-main-shortcut small {
      display: block;
      margin-top: 4px;
      color: #78877d;
      font-size: 10px;
      line-height: 1.4;
    }

    #sfMemberOverview .sf-main-shortcut.primary small {
      color: #d6eee0;
    }

    #sfMemberOverview .sf-compact-panel {
      margin-top: 11px;
      border: 1px solid #e3eae4;
      border-radius: 12px;
      background: #fff;
      overflow: hidden;
    }

    #sfMemberOverview .sf-compact-panel summary {
      min-height: 49px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 13px 15px;
      color: #194b35;
      font-size: 12px;
      font-weight: 850;
      cursor: pointer;
      list-style: none;
    }

    #sfMemberOverview .sf-compact-panel summary::-webkit-details-marker {
      display: none;
    }

    #sfMemberOverview .sf-compact-panel summary::after {
      content: "+";
      color: #138052;
      font-size: 19px;
      font-weight: 500;
    }

    #sfMemberOverview .sf-compact-panel[open] summary::after {
      content: "−";
    }

    #sfMemberOverview .sf-panel-content {
      padding: 0 13px 14px;
      border-top: 1px solid #edf1ed;
    }

    #sfMemberOverview .sf-quick-grid {
      display: grid !important;
      grid-template-columns: repeat(2,minmax(0,1fr)) !important;
      gap: 8px !important;
      margin-top: 12px;
    }

    #sfMemberOverview .sf-quick-card {
      min-width: 0;
      min-height: 66px !important;
      display: flex;
      flex-direction: row !important;
      align-items: center !important;
      gap: 9px !important;
      padding: 10px !important;
      border: 1px solid #e7ede8 !important;
      border-radius: 10px !important;
      background: #fafffb !important;
      box-shadow: none !important;
      text-align: left;
      cursor: pointer;
    }

    #sfMemberOverview .sf-quick-card:hover {
      border-color: #9acbb0 !important;
      transform: translateY(-1px);
    }

    #sfMemberOverview .sf-quick-icon {
      width: 31px !important;
      height: 31px !important;
      flex: 0 0 31px;
      display: grid !important;
      place-items: center;
      border-radius: 9px !important;
      background: #eaf5ed !important;
      color: #176a46 !important;
      font-size: 15px !important;
    }

    #sfMemberOverview .sf-quick-card strong {
      display: block;
      color: #204331 !important;
      font-size: 11px !important;
      font-weight: 800;
    }

    #sfMemberOverview .sf-quick-card small {
      display: none !important;
    }

    #sfMemberOverview .sf-referral-intro {
      margin: 11px 0;
      color: #758278;
      font-size: 11px;
      line-height: 1.5;
    }

    #sfMemberOverview .sf-dash-linkrow {
      display: flex;
      gap: 7px;
      flex-wrap: wrap;
    }

    #sfMemberOverview .sf-dash-linkrow input {
      flex: 1 1 180px;
      min-width: 0;
      min-height: 39px;
      padding: 9px;
      border: 1px solid #dce6dd;
      border-radius: 8px;
      background: #f9fbf9;
      color: #315342;
      font-size: 11px;
    }

    #sfMemberOverview .sf-dash-btn {
      min-height: 38px;
      padding: 9px 12px;
      border: 0;
      border-radius: 8px;
      background: #126b46;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }

    #sfMemberOverview .sf-dash-btn.green {
      border: 1px solid #d4e8d9;
      background: #edf7ef;
      color: #17623d;
    }

    #sfMemberOverview .sf-dash-ref-stats {
      display: grid;
      grid-template-columns: repeat(3,minmax(0,1fr));
      gap: 7px;
      margin-top: 11px;
    }

    #sfMemberOverview .sf-dash-ref-stats article {
      min-width: 0;
      padding: 10px 7px;
      border: 1px solid #e7ece7;
      border-radius: 9px;
      background: #f9fbf9;
    }

    #sfMemberOverview .sf-dash-ref-stats span {
      display: block;
      color: #748278;
      font-size: 9px;
      line-height: 1.35;
    }

    #sfMemberOverview .sf-dash-ref-stats strong {
      display: block;
      margin-top: 4px;
      color: #11754b;
      font-size: 18px;
      font-weight: 900;
    }

    #sfMemberOverview button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    #sfMemberOverview .sf-calendar-launch {
      width: 100%;
      min-height: 58px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 12px;
      padding: 13px 15px;
      border: 1px solid #cfe3f7;
      border-radius: 12px;
      background: linear-gradient(110deg,#eff6ff,#f4f2ff);
      color: #173b65;
      text-align: left;
      cursor: pointer;
    }

    #sfMemberOverview .sf-calendar-launch:hover {
      border-color: #9abce5;
      transform: translateY(-1px);
    }

    #sfMemberOverview .sf-calendar-launch .sf-calendar-icon {
      width: 36px;
      height: 36px;
      flex: 0 0 36px;
      display: grid;
      place-items: center;
      border-radius: 10px;
      background: #e0eaff;
      color: #315ca8;
      font-size: 18px;
    }

    #sfMemberOverview .sf-calendar-launch strong {
      display: block;
      color: #1e4778;
      font-size: 12px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-calendar-launch small {
      display: block;
      margin-top: 3px;
      color: #6c7f9c;
      font-size: 10px;
    }

    #sfMemberOverview .sf-calendar-arrow {
      margin-left: auto;
      color: #315ca8;
      font-size: 18px;
      font-weight: 800;
    }

    @media(max-width:480px) {
      #sfMemberOverview .sf-compact-welcome {
        padding: 14px;
      }

      #sfMemberOverview .sf-dash-status {
        padding: 6px 8px;
        font-size: 8px;
      }

      #sfMemberOverview .sf-compact-wallet {
        padding: 14px;
      }

      #sfMemberOverview .sf-wallet-value {
        font-size: 25px;
      }

      #sfMemberOverview .sf-main-shortcut {
        min-height: 82px;
        padding: 10px;
        gap: 8px;
      }

      #sfMemberOverview .sf-shortcut-icon {
        width: 32px;
        height: 32px;
        flex-basis: 32px;
        font-size: 16px;
      }

      #sfMemberOverview .sf-quick-grid {
        grid-template-columns: repeat(2,minmax(0,1fr)) !important;
      }

      #sfMemberOverview .sf-dash-linkrow {
        display: grid;
        grid-template-columns: 1fr 1fr;
      }

      #sfMemberOverview .sf-dash-linkrow input {
        grid-column: 1 / -1;
      }
    }
  `;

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
    const activationSections = [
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

    activationSections.forEach(selector => {
      document.querySelectorAll(
        `#activationWorkspace ${selector}`
      ).forEach(element => {
        element.style.display = "none";
      });
    });

    const proofEntry = $("sfPaymentProofEntry");

    if (proofEntry) {
      proofEntry.style.display = "none";
    }

    const dashboard = $("approvedDashboard");

    if (dashboard) {
      dashboard.style.display = "";
      dashboard.classList.remove("hidden");
    }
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

    const oldStats = root.querySelector(".stats-grid");

    if (oldStats) {
      oldStats.style.display = "none";
    }

    if ($("sfMemberOverview")) {
      if ($("sfDashWalletValue")) {
        $("sfDashWalletValue").textContent = getWalletBalance();
      }

      loadReferralNumbers();
      return;
    }

    if (!$("sfMemberDashboardStyles")) {
      const style = document.createElement("style");
      style.id = "sfMemberDashboardStyles";
      style.textContent = styles;
      document.head.appendChild(style);
    }

    const referralLink = SF.buildReferralLink?.() || "";

    const name = String(
      SF.profile?.full_name || "Member"
    ).trim().split(/\s+/)[0];

    const section = document.createElement("section");
    section.id = "sfMemberOverview";

    section.innerHTML = `
      <div class="sf-compact-welcome">
        <div>
          <small>SHOPY FONT · MEMBER SPACE</small>
          <h2>Welcome back, ${escapeHTML(name)}.</h2>
          <p>Your member workspace is ready.</p>
        </div>
        <span class="sf-dash-status">✓ APPROVED</span>
      </div>

      <div class="sf-compact-wallet">
        <div>
          <span class="sf-wallet-label">Available wallet balance</span>
          <strong class="sf-wallet-value" id="sfDashWalletValue">$0.00</strong>
        </div>

        <button type="button"
          class="sf-wallet-action"
          data-sf-dashboard-action="wallet">
          My wallet →
        </button>
      </div>

      <h3 class="sf-compact-heading">Quick access</h3>

      <div class="sf-main-shortcuts">
        <button type="button"
          class="sf-main-shortcut primary"
          data-sf-dashboard-action="know-earn">
          <span class="sf-shortcut-icon">🧠</span>
          <span>
            <strong>Know & Earn</strong>
            <small>Learn and earn rewards</small>
          </span>
        </button>

        <button type="button"
          class="sf-main-shortcut"
          data-sf-dashboard-view="opportunities">
          <span class="sf-shortcut-icon">↗</span>
          <span>
            <strong>Marketing Push</strong>
            <small>Promote and earn</small>
          </span>
        </button>
      </div>

      <button type="button"
        class="sf-calendar-launch"
        data-sf-dashboard-action="money-calendar">
        <span class="sf-calendar-icon">▦</span>
        <span>
          <strong>Money Calendar</strong>
          <small>Open your earning target, progress and activity graph.</small>
        </span>
        <span class="sf-calendar-arrow">→</span>
      </button>

      <details class="sf-compact-panel" id="sfAllServices">
        <summary>All services and account tools</summary>

        <div class="sf-panel-content">
          <div class="sf-quick-grid">

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-view="marketplace">
              <span class="sf-quick-icon">▦</span>
              <strong>Marketplace</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-view="opportunities">
              <span class="sf-quick-icon">↗</span>
              <strong>Opportunities</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-view="scholarbridge">
              <span class="sf-quick-icon">✎</span>
              <strong>ScholarBridge</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-view="referrals">
              <span class="sf-quick-icon">♧</span>
              <strong>Referral centre</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-view="tasks">
              <span class="sf-quick-icon">✓</span>
              <strong>Tasks centre</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-action="bonus">
              <span class="sf-quick-icon">★</span>
              <strong>Welcome bonus</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-action="wallet">
              <span class="sf-quick-icon">$</span>
              <strong>My wallet</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-action="withdraw">
              <span class="sf-quick-icon">⇧</span>
              <strong>Withdraw funds</strong>
            </button>

            <button type="button"
              class="sf-quick-card"
              data-sf-dashboard-action="upgrade">
              <span class="sf-quick-icon">↑</span>
              <strong>Upgrade account</strong>
            </button>

          </div>
        </div>
      </details>

      <details class="sf-compact-panel" id="sfReferralCentre">
        <summary>Referral centre and sharing link</summary>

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
              class="sf-dash-btn green"
              data-sf-dashboard-action="copy">
              Copy link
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

    if ($("sfDashWalletValue")) {
      $("sfDashWalletValue").textContent = getWalletBalance();
    }

    loadReferralNumbers();
  }

  SF.renderMemberDashboard = render;

  async function openMoneyCalendar() {
    // Prefer the public entry points supplied by the existing calendar module.
    const openers = [
      SF.openMoneyCalendar,
      SF.openMoneyCalendarWorkspace,
      SF.showMoneyCalendar,
      window.openMoneyCalendar
    ];

    for (const opener of openers) {
      if (typeof opener === "function") {
        await opener.call(SF);
        return;
      }
    }

    // Compatibility fallback: locate the calendar section injected by the
    // existing money-calendar scripts and bring it into view.
    const selectors = [
      "#sfMoneyCalendar",
      "#sfMoneyCalendarWorkspace",
      "#moneyCalendar",
      "#moneyCalendarWorkspace",
      "#money-calendar",
      "[data-money-calendar]",
      ".sf-money-calendar",
      ".money-calendar"
    ];

    let calendar = null;
    for (const selector of selectors) {
      calendar = document.querySelector(selector);
      if (calendar) break;
    }

    if (!calendar) {
      const headings = Array.from(
        document.querySelectorAll("h1,h2,h3,h4,[role=heading]")
      );
      const heading = headings.find(element =>
        /money\s*calendar/i.test(element.textContent || "")
      );
      if (heading) {
        calendar = heading.closest(
          "section,article,.panel,.card,[data-section],.workspace"
        ) || heading;
      }
    }

    if (calendar) {
      calendar.hidden = false;
      calendar.style.display = "";
      calendar.classList.remove("hidden");
      calendar.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Last compatibility route for calendar modules registered as a view.
    if (typeof SF.navigate === "function") {
      await SF.navigate("money-calendar");
      return;
    }

    throw new Error(
      "Money Calendar is not available yet. Please refresh the page and try again."
    );
  }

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
      if (action === "money-calendar") {
        await openMoneyCalendar();
        return;
      }

      if (action === "know-earn") {
        if (typeof SF.openKnowEarn !== "function") {
          throw new Error(
            "KNOW & EARN is not loaded. Please refresh the page."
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

        // Prefer the public upgrade-workspace function. The injected card
        // is optional and may not exist yet when this dashboard is clicked.
        if (typeof SF.openMembershipUpgradeWorkspace === "function") {
          await SF.openMembershipUpgradeWorkspace();
          return;
        }

        // Compatibility fallback for older membership-upgrades.js builds.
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

  if (typeof SF.loadDashboard === "function") {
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
          "Member dashboard rendering error:",
          error
        );
      }

      return result;
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        try {
          render();
        } catch (error) {
          console.error(
            "Member dashboard initialization error:",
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
        "Member dashboard initialization error:",
        error
      );
    }
  }

})();
