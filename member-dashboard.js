
/* ======================================================
   SHOPY FONT — MEMBER DASHBOARD
   Complete replacement: member-dashboard.js
   Approved members see dashboard only.
====================================================== */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;
  const $ = id => document.getElementById(id);

  const styles = `
    #sfMemberOverview {
      width:100%;max-width:760px;margin:8px auto 22px;
      padding:0 2px;color:#192b46;
      font-family:"DM Sans",Arial,sans-serif;box-sizing:border-box;
    }
    #sfMemberOverview * {box-sizing:border-box}
    #sfMemberOverview .sf-top {
      display:flex;align-items:center;justify-content:space-between;
      gap:8px;padding:13px 14px;border-radius:14px;
      background:#14243e;color:#fff;
    }
    #sfMemberOverview .sf-brand {
      color:#a9c1df;font-size:9px;font-weight:800;letter-spacing:1.2px;
    }
    #sfMemberOverview .sf-top h2 {
      margin:3px 0;color:#fff;font-size:19px;line-height:1.2;font-weight:800;
    }
    #sfMemberOverview .sf-top p {
      margin:0;color:#c6d4e6;font-size:10px;
    }
    #sfMemberOverview .sf-approved {
      flex-shrink:0;padding:5px 8px;border:1px solid #6685a9;
      border-radius:20px;color:#e1edff;font-size:8px;font-weight:800;
    }
    #sfMemberOverview .sf-balance {
      margin-top:9px;padding:14px;border-radius:14px;
      background:linear-gradient(125deg,#1b3558,#294b76);color:#fff;
    }
    #sfMemberOverview .sf-balance-top {
      display:flex;justify-content:space-between;align-items:center;gap:8px;
    }
    #sfMemberOverview .sf-balance-label {
      color:#d0dced;font-size:10px;font-weight:700;
    }
    #sfMemberOverview .sf-balance-value {
      display:block;min-height:34px;margin:5px 0 3px;color:#fff;
      font-size:27px;line-height:1.25;font-weight:900;
      overflow-wrap:anywhere;font-variant-numeric:tabular-nums;
    }
    #sfMemberOverview .sf-balance-note {
      color:#c3d3e7;font-size:9px;
    }
    #sfMemberOverview .sf-balance-actions {
      display:flex;gap:7px;margin-top:12px;
    }
    #sfMemberOverview .sf-balance-actions button {
      flex:1;min-height:35px;padding:8px;border:1px solid #ffffff33;
      border-radius:8px;background:#fff;color:#193858;
      font-size:10px;font-weight:800;cursor:pointer;
    }
    #sfMemberOverview .sf-balance-actions button.secondary {
      background:#36577e;color:#fff;
    }
    #sfMemberOverview .sf-section-title {
      margin:15px 1px 8px;color:#1a2d49;font-size:12px;font-weight:850;
    }
    #sfMemberOverview .sf-actions {
      display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;
    }
    #sfMemberOverview .sf-action {
      min-width:0;min-height:57px;display:flex;align-items:center;gap:9px;
      padding:9px;border:1px solid #e0e6ee;border-radius:10px;
      background:#fff;color:#213753;text-align:left;cursor:pointer;
    }
    #sfMemberOverview .sf-action.primary {
      border-color:#1d3e67;background:#203c61;color:#fff;
    }
    #sfMemberOverview .sf-action-icon {
      width:32px;height:32px;flex:0 0 32px;display:grid;place-items:center;
      border-radius:9px;background:#eaf0f7;color:#254b77;
      font-size:15px;font-weight:800;
    }
    #sfMemberOverview .sf-action.primary .sf-action-icon {
      background:#3b5b80;color:#fff;
    }
    #sfMemberOverview .sf-action-copy {min-width:0;flex:1}
    #sfMemberOverview .sf-action strong {
      display:block;font-size:10px;line-height:1.3;font-weight:850;
    }
    #sfMemberOverview .sf-action small {
      display:block;margin-top:3px;color:#8290a2;font-size:8px;
    }
    #sfMemberOverview .sf-action.primary small {color:#d2deed}
    #sfMemberOverview .sf-view {
      display:block;margin-top:3px;color:#52769e;font-size:9px;font-weight:800;
    }
    #sfMemberOverview .sf-action.primary .sf-view {color:#d8e8fa}
    #sfMemberOverview .sf-panel {
      margin-top:8px;overflow:hidden;border:1px solid #e0e6ee;
      border-radius:10px;background:#fff;
    }
    #sfMemberOverview .sf-panel summary {
      min-height:43px;display:flex;align-items:center;
      justify-content:space-between;padding:10px 12px;
      color:#203c60;font-size:11px;font-weight:850;
      cursor:pointer;list-style:none;
    }
    #sfMemberOverview .sf-panel summary::-webkit-details-marker {display:none}
    #sfMemberOverview .sf-panel summary:after {
      content:"+";font-size:18px;color:#55779c;
    }
    #sfMemberOverview .sf-panel[open] summary:after {content:"−"}
    #sfMemberOverview .sf-panel-body {
      padding:10px;border-top:1px solid #edf0f4;
    }
    #sfMemberOverview .sf-referral-link {
      width:100%;min-width:0;padding:9px;border:1px solid #dce4ed;
      border-radius:8px;background:#f7f9fc;color:#344e6d;font-size:10px;
    }
    #sfMemberOverview .sf-referral-buttons {
      display:flex;gap:7px;margin-top:7px;
    }
    #sfMemberOverview .sf-referral-buttons button {
      flex:1;min-height:34px;border:0;border-radius:8px;
      background:#203e65;color:white;font-size:10px;font-weight:800;cursor:pointer;
    }
    #sfMemberOverview .sf-referral-buttons button.light {
      border:1px solid #dce5ef;background:#edf2f8;color:#24466d;
    }
    #sfMemberOverview .sf-ref-stats {
      display:grid;grid-template-columns:repeat(3,minmax(0,1fr));
      gap:6px;margin-top:9px;
    }
    #sfMemberOverview .sf-ref-stats article {
      min-width:0;padding:8px 5px;border:1px solid #e5eaf0;
      border-radius:8px;background:#f8fafd;
    }
    #sfMemberOverview .sf-ref-stats span {
      display:block;color:#78889b;font-size:8px;line-height:1.3;
    }
    #sfMemberOverview .sf-ref-stats strong {
      display:block;margin-top:4px;color:#203f67;font-size:16px;font-weight:900;
    }
    #sfMemberOverview button:disabled {opacity:.55;cursor:not-allowed}

    @media(max-width:380px) {
      #sfMemberOverview .sf-top {padding:11px}
      #sfMemberOverview .sf-top h2 {font-size:17px}
      #sfMemberOverview .sf-balance {padding:12px}
      #sfMemberOverview .sf-balance-value {font-size:23px}
      #sfMemberOverview .sf-action {padding:7px;gap:6px}
      #sfMemberOverview .sf-action-icon {
        width:28px;height:28px;flex-basis:28px;
      }
    }
    @media(prefers-reduced-motion:reduce) {
      #sfMemberOverview * {transition:none!important}
    }
  `;

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    })[c]);
  }

  function notify(message, type) {
    if (typeof SF.showToast === "function") {
      SF.showToast(message, type || "info");
    } else {
      alert(message);
    }
  }

  function isApproved() {
    return String(SF.profile?.account_status || "")
      .trim().toLowerCase() === "approved";
  }

  function isCommunityMember() {
    const type = String(SF.profile?.membership_type || "").toLowerCase();
    return ["community","build_community"].includes(type);
  }

  /*
   * CRITICAL DISPLAY FIX:
   * approvedDashboard is a direct child of activationWorkspace.
   * Hide every other direct child, rather than hiding the parent.
   */
  function hideActivationForApprovedMember() {
    const workspace = $("activationWorkspace");
    const dashboard = $("approvedDashboard");

    if (!workspace || !dashboard) return;

    // Hide every activation section inside the workspace.
    Array.from(workspace.children).forEach(element => {
      if (element === dashboard) return;

      element.classList.add("hidden");
      element.style.setProperty("display", "none", "important");
    });

    // Hide payment proof and review elements outside the workspace.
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

    // Keep the parent visible so the dashboard can be displayed.
    workspace.classList.remove("hidden");
    workspace.style.removeProperty("display");

    dashboard.classList.remove("hidden");
    dashboard.style.removeProperty("display");
  }

  async function loadReferralNumbers() {
    if (!SF.currentUser || typeof SF.getClient !== "function") return;

    try {
      const {data,error} = await SF.getClient()
        .from("referrals")
        .select("status")
        .eq("referrer_id",SF.currentUser.id);

      if (error) throw error;

      const rows = data || [];
      const total = $("sfDashRefTotal");
      const confirmed = $("sfDashRefConfirmed");
      const pending = $("sfDashRefPending");

      if (total) total.textContent = rows.length;

      if (confirmed) {
        confirmed.textContent = rows.filter(r =>
          ["eligible","rewarded"].includes(String(r.status).toLowerCase())
        ).length;
      }

      if (pending) {
        pending.textContent = rows.filter(r =>
          String(r.status).toLowerCase() === "registered"
        ).length;
      }
    } catch (error) {
      console.warn("Referral statistics:",error);
    }
  }

  function updateDashboardBalance() {
    const target = $("sfDashWalletValue");
    if (!target) return;

    const walletValue = $("walletBalance");

    if (walletValue && walletValue.textContent.trim()) {
      target.textContent = walletValue.textContent.trim();
    } else if (
      !target.textContent.trim() ||
      target.textContent.trim() === "Loading…"
    ) {
      target.textContent = "Open wallet to view";
    }
  }

  function render() {
    const root = $("approvedDashboard");
    if (!root || !isApproved()) return;

    hideActivationForApprovedMember();

    if (!$("sfMemberDashboardStyles")) {
      const style = document.createElement("style");
      style.id = "sfMemberDashboardStyles";
      style.textContent = styles;
      document.head.appendChild(style);
    }

    const name = String(SF.profile?.full_name || "Member")
      .trim().split(/\s+/)[0];

    const referralLink = SF.buildReferralLink?.() || "";

    const section = document.createElement("section");
    section.id = "sfMemberOverview";

    section.innerHTML = `
      <header class="sf-top">
        <div>
          <div class="sf-brand">SHOPY FONT · MEMBER SPACE</div>
          <h2>Welcome, ${esc(name)}</h2>
          <p>Your account is ready.</p>
        </div>
        <span class="sf-approved">✓ APPROVED</span>
      </header>

      <section class="sf-balance">
        <div class="sf-balance-top">
          <span class="sf-balance-label">MY WALLET BALANCE</span>
          <span style="font-size:10px;color:#d6e5f5">LIVE</span>
        </div>
        <strong class="sf-balance-value" id="sfDashWalletValue">Loading…</strong>
        <div class="sf-balance-note">Your wallet display currency can be changed.</div>
        <div class="sf-balance-actions">
          <button type="button" data-sf-action="wallet">View wallet</button>
          <button type="button" class="secondary" data-sf-action="withdraw">Withdraw</button>
        </div>
      </section>

      <h3 class="sf-section-title">Quick access</h3>

      <div class="sf-actions">
        <button type="button" class="sf-action primary" data-sf-action="know-earn">
          <span class="sf-action-icon">✦</span>
          <span class="sf-action-copy">
            <strong>Know & Earn</strong>
            <small>Learning and rewards</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-view="opportunities">
          <span class="sf-action-icon">↗</span>
          <span class="sf-action-copy">
            <strong>Marketing Push</strong>
            <small>Promote and earn</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-view="tasks">
          <span class="sf-action-icon">✓</span>
          <span class="sf-action-copy">
            <strong>Tasks centre</strong>
            <small>Available tasks</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-view="marketplace">
          <span class="sf-action-icon">▦</span>
          <span class="sf-action-copy">
            <strong>Marketplace</strong>
            <small>Explore products</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-view="scholarbridge">
          <span class="sf-action-icon">✎</span>
          <span class="sf-action-copy">
            <strong>ScholarBridge</strong>
            <small>Academic workspace</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-view="referrals">
          <span class="sf-action-icon">♧</span>
          <span class="sf-action-copy">
            <strong>Referral centre</strong>
            <small>Grow your network</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-action="money-calendar">
          <span class="sf-action-icon">▤</span>
          <span class="sf-action-copy">
            <strong>Money Calendar</strong>
            <small>Track your progress</small>
            <span class="sf-view">View →</span>
          </span>
        </button>

        <button type="button" class="sf-action" data-sf-action="upgrade">
          <span class="sf-action-icon">↑</span>
          <span class="sf-action-copy">
            <strong>Upgrade membership</strong>
            <small>Explore higher levels</small>
            <span class="sf-view">View →</span>
          </span>
        </button>
      </div>

      <details class="sf-panel">
        <summary>Referral link and statistics</summary>
        <div class="sf-panel-body">
          <input class="sf-referral-link" id="sfDashboardReferralLink"
            readonly value="${esc(referralLink)}">
          <div class="sf-referral-buttons">
            <button type="button" class="light" data-sf-action="copy">Copy link</button>
            <button type="button" data-sf-action="share">Share link</button>
          </div>
          <div class="sf-ref-stats">
            <article><span>Total sign-ups</span><strong id="sfDashRefTotal">—</strong></article>
            <article><span>Eligible / rewarded</span><strong id="sfDashRefConfirmed">—</strong></article>
            <article><span>Pending</span><strong id="sfDashRefPending">—</strong></article>
          </div>
        </div>
      </details>

      <details class="sf-panel">
        <summary>More account services</summary>
        <div class="sf-panel-body">
          <div class="sf-actions">
            <button type="button" class="sf-action" data-sf-action="bonus">
              <span class="sf-action-icon">★</span>
              <span class="sf-action-copy">
                <strong>Welcome bonus</strong>
                <span class="sf-view">View →</span>
              </span>
            </button>
            <button type="button" class="sf-action" data-sf-action="withdraw">
              <span class="sf-action-icon">⇧</span>
              <span class="sf-action-copy">
                <strong>Withdraw funds</strong>
                <span class="sf-view">View →</span>
              </span>
            </button>
          </div>
        </div>
      </details>
    `;

    root.replaceChildren(section);

    if (SF.wallet && typeof SF.wallet.addStyles === "function") {
      SF.wallet.addStyles();
    }

    if (SF.wallet && typeof SF.wallet.mount === "function") {
      SF.wallet.mount();
    }

    loadReferralNumbers();
    updateDashboardBalance();

    if (SF.wallet && typeof SF.wallet.render === "function") {
      Promise.resolve(SF.wallet.render())
        .then(updateDashboardBalance)
        .catch(error => console.error("Dashboard wallet loading:",error));
    }
  }

  async function handleClick(event) {
    const button = event.target.closest("#sfMemberOverview button");
    if (!button || button.disabled) return;

    const view = button.dataset.sfView;
    const action = button.dataset.sfAction;

    if (!view && !action) return;

    event.preventDefault();
    button.disabled = true;

    try {
      if (view) {
        if (typeof SF.navigate !== "function") {
          throw new Error("Navigation is not ready. Refresh the page.");
        }

        await SF.navigate(view);
        return;
      }

      if (action === "know-earn") {
        if (typeof SF.openKnowEarn !== "function") {
          throw new Error("Know & Earn is not available. Refresh the page.");
        }

        await SF.openKnowEarn();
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

      if (action === "wallet") {
        if (!SF.wallet || typeof SF.wallet.mount !== "function") {
          throw new Error("Wallet is not ready. Please refresh the page.");
        }

        SF.wallet.mount();

        if (typeof SF.wallet.render === "function") {
          await SF.wallet.render();
        }

        const walletPanel = $("sfWalletPanel");

        if (!walletPanel) {
          throw new Error("Wallet panel could not be opened.");
        }

        walletPanel.scrollIntoView({
          behavior:"smooth",
          block:"start"
        });

        return;
      }

      if (action === "withdraw") {
        if (isCommunityMember()) {
          throw new Error("Withdrawals are not available for Community accounts.");
        }

        $("sfWalletPanel")?.scrollIntoView({
          behavior:"smooth",
          block:"start"
        });

        window.setTimeout(() => {
          const control = $("sfOpenWithdraw");

          if (control) {
            control.click();
          } else {
            notify("Open your wallet to access withdrawals.","error");
          }
        },250);

        return;
      }

      if (action === "bonus") {
        $("sfWalletPanel")?.scrollIntoView({
          behavior:"smooth",
          block:"start"
        });

        window.setTimeout(() => {
          const claim = $("sfClaimWelcomeBonus");

          if (claim) {
            claim.click();
          } else {
            notify("Welcome bonus is currently unavailable.","error");
          }
        },250);

        return;
      }

      if (action === "upgrade") {
        if (typeof SF.openMembershipUpgradeWorkspace === "function") {
          await SF.openMembershipUpgradeWorkspace();
          return;
        }

        const card = $("sfMembershipUpgradeCard");

        if (card) {
          card.click();
          return;
        }

        throw new Error("Membership upgrade is not ready. Refresh the page.");
      }

      if (action === "money-calendar") {
        if (typeof SF.openMoneyCalendar === "function") {
          await SF.openMoneyCalendar();
          return;
        }

        const calendar = document.querySelector(
          "#sfMoneyCalendar, #moneyCalendarPanel, [data-sf-money-calendar]"
        );

                if (calendar) {
          calendar.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
          return;
        }

        throw new Error("Money Calendar is not connected to this dashboard yet.");
      }

      if (action === "referrals") {
        const referrals = $("sfReferralSection") ||
                          $("referralSection") ||
                          document.querySelector("[data-sf-referrals]");

        if (referrals) {
          referrals.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
          return;
        }

        if (SF.referrals && typeof SF.referrals.open === "function") {
          SF.referrals.open();
          return;
        }

        throw new Error("Referrals are not connected to this dashboard yet.");
      }

      if (action === "tasks") {
        const tasks = $("sfTasksSection") ||
                      $("tasksSection") ||
                      document.querySelector("[data-sf-tasks]");

        if (tasks) {
          tasks.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
          return;
        }

        if (SF.tasks && typeof SF.tasks.open === "function") {
          SF.tasks.open();
          return;
        }

        throw new Error("Tasks are not connected to this dashboard yet.");
      }

      if (action === "upgrade") {
        if (SF.wallet && typeof SF.wallet.openUpgrade === "function") {
          SF.wallet.openUpgrade();
          return;
        }

        if (typeof SF.openUpgrade === "function") {
          SF.openUpgrade();
          return;
        }

        throw new Error("Membership upgrade is currently unavailable.");
      }

      if (action === "withdraw") {
        if (SF.wallet && typeof SF.wallet.openWithdrawal === "function") {
          SF.wallet.openWithdrawal();
          return;
        }

        const withdrawal = $("withdrawalSection") ||
                           $("sfWithdrawalSection");

        if (withdrawal) {
          withdrawal.classList.remove("hidden");
          withdrawal.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
          return;
        }

        throw new Error("Withdrawal is currently unavailable.");
      }

      if (action === "wallet") {
        if (SF.wallet && typeof SF.wallet.open === "function") {
          SF.wallet.open();
          return;
        }

        const wallet = $("walletSection") ||
                       $("sfWalletSection") ||
                       $("walletPanel");

        if (wallet) {
          wallet.classList.remove("hidden");
          wallet.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
          return;
        }

        throw new Error("Wallet is currently unavailable.");
      }

      if (action === "bonus") {
        if (SF.wallet && typeof SF.wallet.claimWelcomeBonus === "function") {
          await SF.wallet.claimWelcomeBonus();
          return;
        }

        throw new Error("Welcome bonus is currently unavailable.");
      }

      if (action === "share-referral") {
        const link = $("sfReferralLink")?.value ||
                     $("sfReferralLink")?.textContent ||
                     "";

        if (!link.trim()) {
          throw new Error("Your referral link is not available yet.");
        }

        if (navigator.share) {
          await navigator.share({
            title: "Join SHOPY FONT",
            text: "Join me on SHOPY FONT.",
            url: link.trim()
          });
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(link.trim());
          showMessage("Referral link copied successfully.", "success");
        } else {
          throw new Error("Sharing is not supported on this device.");
        }

        return;
      }

      if (action === "copy-referral") {
        const link = $("sfReferralLink")?.value ||
                     $("sfReferralLink")?.textContent ||
                     "";

        if (!link.trim()) {
          throw new Error("Your referral link is not available yet.");
        }

        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(link.trim());
          showMessage("Referral link copied successfully.", "success");
          return;
        }

        throw new Error("Copying is not supported on this device.");
      }

      throw new Error("Unknown dashboard action: " + action);
    } catch (error) {
      console.error("[SHOPY FONT Dashboard]", error);
      showMessage(
        error?.message || "This dashboard action is currently unavailable.",
        "error"
      );
    } finally {
      actionBusy = false;
    }
  }

  function bindDashboardActions() {
    document.addEventListener("click", event => {
      const target = event.target.closest("[data-sf-dashboard-action]");
      if (!target) return;

      event.preventDefault();

      if (target.dataset.sfBusy === "true") return;

      const action = target.dataset.sfDashboardAction;
      if (!action) return;

      target.dataset.sfBusy = "true";

      Promise.resolve(handleDashboardAction(action))
        .finally(() => {
          delete target.dataset.sfBusy;
        });
    });
  }

  function bindReferralCopy() {
    document.addEventListener("click", async event => {
      const button = event.target.closest(
        "[data-sf-copy-referral], #sfCopyReferral"
      );

      if (!button) return;

      event.preventDefault();

      const link = $("sfReferralLink")?.value ||
                   $("sfReferralLink")?.textContent ||
                   "";

      if (!link.trim()) {
        showMessage("Your referral link is not available yet.", "error");
        return;
      }

      try {
        await navigator.clipboard.writeText(link.trim());
        showMessage("Referral link copied successfully.", "success");
      } catch (error) {
        console.error("[SHOPY FONT Referral Copy]", error);
        showMessage("Unable to copy the referral link.", "error");
      }
    });
  }

  function bindReferralShare() {
    document.addEventListener("click", async event => {
      const button = event.target.closest(
        "[data-sf-share-referral], #sfShareReferral"
      );

      if (!button) return;

      event.preventDefault();

      const link = $("sfReferralLink")?.value ||
                   $("sfReferralLink")?.textContent ||
                   "";

      if (!link.trim()) {
        showMessage("Your referral link is not available yet.", "error");
        return;
      }

      try {
        if (navigator.share) {
          await navigator.share({
            title: "Join SHOPY FONT",
            text: "Join me on SHOPY FONT.",
            url: link.trim()
          });
        } else {
          await navigator.clipboard.writeText(link.trim());
          showMessage("Referral link copied successfully.", "success");
        }
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.error("[SHOPY FONT Referral Share]", error);
          showMessage("Unable to share the referral link.", "error");
        }
      }
    });
  }

  function startDashboard() {
    if (started) return;
    started = true;

    bindDashboardActions();
    bindReferralCopy();
    bindReferralShare();

    const run = () => {
      if (!isApprovedMember()) return;

      hideActivationForApprovedMember();
      renderMemberDashboard();
      loadReferralStats();
    };

    run();

    document.addEventListener("sf:profile-ready", run);
    document.addEventListener("sf:auth-ready", run);
    document.addEventListener("sf:dashboard-ready", run);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startDashboard, {
      once: true
    });
  } else {
    startDashboard();
  }

  SF.memberDashboard = {
    render: renderMemberDashboard,
    refresh: loadReferralStats,
    hideActivation: hideActivationForApprovedMember
  };

})();
