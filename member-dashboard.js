
/* =========================================================
   SHOPY FONT — COMPACT NAVY MEMBER DASHBOARD
   Full replacement: member-dashboard.js
========================================================= */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;
  const $ = id => document.getElementById(id);

  const styles = `
    #sfMemberOverview {
      margin: 8px 0 18px;
      color: #17243b;
      font-family: "DM Sans", Arial, sans-serif;
    }

    #sfMemberOverview * {
      box-sizing: border-box;
    }

    #sfMemberOverview .sf-welcome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 9px;
      padding: 13px 15px;
      border-radius: 13px;
      background: linear-gradient(120deg,#101d35,#203b62);
      color: #fff;
    }

    #sfMemberOverview .sf-welcome small {
      display: block;
      margin-bottom: 4px;
      color: #b9cbe5;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    #sfMemberOverview .sf-welcome h2 {
      margin: 0;
      color: #fff;
      font-size: 19px;
      font-weight: 800;
    }

    #sfMemberOverview .sf-welcome p {
      margin: 3px 0 0;
      color: #cbd7e8;
      font-size: 10px;
    }

    #sfMemberOverview .sf-status {
      flex-shrink: 0;
      padding: 5px 8px;
      border: 1px solid #6682a7;
      border-radius: 20px;
      color: #e2edff;
      font-size: 8px;
      font-weight: 800;
      white-space: nowrap;
    }

    #sfMemberOverview .sf-wallet {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 9px;
      padding: 13px 15px;
      border: 1px solid #dce4ef;
      border-radius: 13px;
      background: #fff;
      box-shadow: 0 3px 12px rgba(20,39,67,.04);
    }

    #sfMemberOverview .sf-wallet-label {
      display: block;
      color: #718096;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: .6px;
      text-transform: uppercase;
    }

    #sfMemberOverview .sf-wallet-value {
      display: block;
      margin-top: 3px;
      color: #172c4c;
      font-size: 25px;
      font-weight: 900;
    }

    #sfMemberOverview .sf-wallet-action {
      padding: 9px 12px;
      border: 0;
      border-radius: 9px;
      background: #1d3b64;
      color: #fff;
      font-size: 10px;
      font-weight: 800;
      cursor: pointer;
    }

    #sfMemberOverview .sf-heading {
      margin: 14px 0 7px;
      color: #1a2b47;
      font-size: 12px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-shortcuts {
      display: grid;
      grid-template-columns: repeat(2,minmax(0,1fr));
      gap: 8px;
    }

    #sfMemberOverview .sf-shortcut {
      min-width: 0;
      min-height: 61px;
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 10px;
      border: 1px solid #dfe6ef;
      border-radius: 11px;
      background: #fff;
      color: #172b49;
      text-align: left;
      cursor: pointer;
    }

    #sfMemberOverview .sf-shortcut.primary {
      border-color: #1c3b64;
      background: #1c3558;
      color: #fff;
    }

    #sfMemberOverview .sf-shortcut-icon {
      width: 32px;
      height: 32px;
      flex: 0 0 32px;
      display: grid;
      place-items: center;
      border-radius: 9px;
      background: #eaf0f8;
      color: #25476f;
      font-size: 15px;
    }

    #sfMemberOverview .sf-shortcut.primary .sf-shortcut-icon {
      background: #385579;
      color: #fff;
    }

    #sfMemberOverview .sf-shortcut strong {
      display: block;
      font-size: 11px;
      font-weight: 850;
    }

    #sfMemberOverview .sf-shortcut small {
      display: block;
      margin-top: 3px;
      color: #8190a4;
      font-size: 9px;
    }

    #sfMemberOverview .sf-shortcut.primary small {
      color: #d1dced;
    }

    #sfMemberOverview .sf-panel {
      margin-top: 9px;
      overflow: hidden;
      border: 1px solid #dfe6ef;
      border-radius: 11px;
      background: #fff;
    }

    #sfMemberOverview .sf-panel summary {
      min-height: 43px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 13px;
      color: #1d3558;
      font-size: 11px;
      font-weight: 850;
      cursor: pointer;
      list-style: none;
    }

    #sfMemberOverview .sf-panel summary::-webkit-details-marker {
      display: none;
    }

    #sfMemberOverview .sf-panel summary::after {
      content: "+";
      color: #45678e;
      font-size: 18px;
      font-weight: 500;
    }

    #sfMemberOverview .sf-panel[open] summary::after {
      content: "−";
    }

    #sfMemberOverview .sf-panel-content {
      padding: 0 11px 11px;
      border-top: 1px solid #edf1f6;
    }

    #sfMemberOverview .sf-service-grid {
      display: grid;
      grid-template-columns: repeat(2,minmax(0,1fr));
      gap: 7px;
      margin-top: 10px;
    }

    #sfMemberOverview .sf-service {
      min-width: 0;
      min-height: 45px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      border: 1px solid #e3e9f0;
      border-radius: 9px;
      background: #f8fafd;
      color: #263b59;
      text-align: left;
      cursor: pointer;
    }

    #sfMemberOverview .sf-service-icon {
      width: 27px;
      height: 27px;
      flex: 0 0 27px;
      display: grid;
      place-items: center;
      border-radius: 8px;
      background: #e8eef7;
      color: #25466d;
      font-size: 13px;
    }

    #sfMemberOverview .sf-service strong {
      font-size: 10px;
      font-weight: 800;
    }

    #sfMemberOverview .sf-referral-text {
      margin: 10px 0;
      color: #77869a;
      font-size: 10px;
      line-height: 1.5;
    }

    #sfMemberOverview .sf-link-row {
      display: grid;
      grid-template-columns: 1fr  auto auto;
      gap: 6px;
    }

    #sfMemberOverview .sf-link-row input {
      width: 100%;
      min-width: 0;
      min-height: 35px;
      padding: 8px;
      border: 1px solid #dce4ee;
      border-radius: 8px;
      background: #f8fafd;
      color: #344b6a;
      font-size: 10px;
    }

    #sfMemberOverview .sf-btn {
      min-height: 35px;
      padding: 8px 10px;
      border: 0;
      border-radius: 8px;
      background: #203e66;
      color: #fff;
      font-size: 10px;
      font-weight: 800;
      cursor: pointer;
    }

    #sfMemberOverview .sf-btn.light {
      border: 1px solid #dce5ef;
      background: #edf2f8;
      color: #23446b;
    }

    #sfMemberOverview .sf-ref-stats {
      display: grid;
      grid-template-columns: repeat(3,minmax(0,1fr));
      gap: 6px;
      margin-top: 9px;
    }

    #sfMemberOverview .sf-ref-stats article {
      padding: 8px 6px;
      border: 1px solid #e4eaf1;
      border-radius: 8px;
      background: #f8fafd;
    }

    #sfMemberOverview .sf-ref-stats span {
      display: block;
      color: #78879b;
      font-size: 8px;
      line-height: 1.3;
    }

    #sfMemberOverview .sf-ref-stats strong {
      display: block;
      margin-top: 3px;
      color: #203e66;
      font-size: 17px;
      font-weight: 900;
    }

    #sfMemberOverview button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    @media(max-width:480px) {
      #sfMemberOverview .sf-welcome {
        padding: 11px 12px;
      }

      #sfMemberOverview .sf-welcome h2 {
        font-size: 17px;
      }

      #sfMemberOverview .sf-status {
        font-size: 7px;
        padding: 5px 6px;
      }

      #sfMemberOverview .sf-wallet {
        padding: 11px 12px;
      }

      #sfMemberOverview .sf-wallet-value {
        font-size: 23px;
      }

      #sfMemberOverview .sf-link-row {
        grid-template-columns: 1fr 1fr;
      }

      #sfMemberOverview .sf-link-row input {
        grid-column: 1 / -1;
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

  function getWalletBalance() {
    const value = $("walletBalance")?.textContent?.trim() || "";
    return /^\$/.test(value) ? value : "$0.00";
  }

  function isCommunityMember() {
    const type = String(
      SF.profile?.membership_type || ""
    ).toLowerCase();

    return ["community", "build_community"].includes(type);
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
    if (oldStats) oldStats.style.display = "none";

    if ($("sfMemberOverview")) {
      $("sfDashWalletValue") &&
        ($("sfDashWalletValue").textContent = getWalletBalance());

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
      <div class="sf-welcome">
        <div>
          <small>SHOPY FONT · MEMBER SPACE</small>
          <h2>Welcome, ${escapeHTML(name)}</h2>
          <p>Your member workspace is ready.</p>
        </div>
        <span class="sf-status">✓ APPROVED</span>
      </div>

      <div class="sf-wallet">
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

      <h3 class="sf-heading">Quick access</h3>

      <div class="sf-shortcuts">
        <button type="button"
          class="sf-shortcut primary"
          data-sf-dashboard-action="know-earn">
          <span class="sf-shortcut-icon">✦</span>
          <span>
            <strong>Know & Earn</strong>
            <small>Learn and earn rewards</small>
          </span>
        </button>

        <button type="button"
          class="sf-shortcut"
          data-sf-dashboard-view="opportunities">
          <span class="sf-shortcut-icon">↗</span>
          <span>
            <strong>Marketing Push</strong>
            <small>Promote and earn</small>
          </span>
        </button>
      </div>

      <details class="sf-panel" id="sfAllServices">
        <summary>All services and account tools</summary>

        <div class="sf-panel-content">
          <div class="sf-service-grid">

            <button type="button" class="sf-service"
              data-sf-dashboard-view="marketplace">
              <span class="sf-service-icon">▦</span>
              <strong>Marketplace</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-view="opportunities">
              <span class="sf-service-icon">↗</span>
              <strong>Opportunities</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-view="scholarbridge">
              <span class="sf-service-icon">✎</span>
              <strong>ScholarBridge</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-view="referrals">
              <span class="sf-service-icon">♧</span>
              <strong>Referral centre</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-view="tasks">
              <span class="sf-service-icon">✓</span>
              <strong>Tasks centre</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-action="bonus">
              <span class="sf-service-icon">★</span>
              <strong>Welcome bonus</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-action="withdraw">
              <span class="sf-service-icon">⇧</span>
              <strong>Withdraw funds</strong>
            </button>

            <button type="button" class="sf-service"
              data-sf-dashboard-action="upgrade">
              <span class="sf-service-icon">↑</span>
              <strong>Upgrade account</strong>
            </button>

          </div>
        </div>
      </details>

      <details class="sf-panel" id="sfReferralCentre">
        <summary>Referral centre and sharing link</summary>

        <div class="sf-panel-content">
          <p class="sf-referral-text">
            Share your personal link and follow your referral progress.
          </p>

          <div class="sf-link-row">
            <input id="sfDashboardReferralLink"
              readonly
              aria-label="Your referral link"
              value="${escapeAttr(referralLink)}"
              placeholder="Your referral link will appear here">

            <button type="button" class="sf-btn light"
              data-sf-dashboard-action="copy">
              Copy link
            </button>

            <button type="button" class="sf-btn"
              data-sf-dashboard-action="share">
              Share
            </button>
          </div>

          <div class="sf-ref-stats">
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

    $("sfDashWalletValue").textContent = getWalletBalance();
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
            "KNOW & EARN is not loaded. Please refresh the page."
          );
        }

        await SF.openKnowEarn();
        return;
      }

      if (view) {
        if (typeof SF.navigate !== "function") {
          throw new Error("Navigation is not ready. Reload the page.");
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
        if (services) services.open = true;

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
        alert(error.message || "Unable to complete this action.");
      }

    } finally {
      button.disabled = false;
    }
  }

  document.addEventListener("click", handleDashboardClick);

  if (typeof SF.loadDashboard === "function") {
    const originalLoadDashboard = SF.loadDashboard;

    SF.loadDashboard = async function (...args) {
      const result = await originalLoadDashboard.apply(this, args);

      try {
        render();
      } catch (error) {
        console.error("Member dashboard rendering error:", error);
      }

      return result;
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      try {
        render();
      } catch (error) {
        console.error("Member dashboard initialization error:", error);
      }
    }, { once: true });
  } else {
    try {
      render();
    } catch (error) {
      console.error("Member dashboard initialization error:", error);
    }
  }

})();

