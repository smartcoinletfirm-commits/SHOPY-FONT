
/* =========================================================
   SHOPY FONT — PREMIUM MEMBER WALLET
   Wallet ledger remains in USD.
   Withdrawal form is displayed in a modal popup.
========================================================= */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;

  SF.wallet = SF.wallet || { loading: false };

  SF.wallet.escape = value =>
    SF.escapeHtml
      ? SF.escapeHtml(value)
      : String(value ?? "");

  SF.wallet.money = value =>
    "$" + Number(value || 0).toFixed(2);

  SF.wallet.showMessage = (message, success = false) => {
    const el = document.getElementById("sfWalletMessage");

    if (el) {
      el.textContent = message;
      el.style.color = success ? "#16834b" : "#b42318";
    } else if (typeof SF.showToast === "function") {
      SF.showToast(message);
    }
  };

  /* COMMUNITY ACCOUNT CHECK */

  SF.wallet.isCommunity = () => {
    const profile = SF.profile || {};

    const type = String(
      profile.membership_type ||
      profile.account_type ||
      ""
    ).toLowerCase();

    return (
      type === "community" ||
      type === "build_community" ||
      profile.is_community === true
    );
  };

  /* =====================================================
     WITHDRAWAL MODAL
  ===================================================== */

  let withdrawalOriginalParent = null;
  let withdrawalOriginalNext = null;

  SF.wallet.openWithdrawal = () => {
    const section = document.getElementById("withdrawalSection");

    if (!section) {
      SF.showToast("Withdrawal form is not available. Please reload.");
      return;
    }

    if (document.getElementById("sfWithdrawalModal")) return;

    withdrawalOriginalParent = section.parentNode;
    withdrawalOriginalNext = section.nextSibling;

    const modal = document.createElement("div");

    modal.id = "sfWithdrawalModal";

    modal.innerHTML = `
      <div class="sf-withdrawal-backdrop"
           data-close-withdrawal></div>

      <div class="sf-withdrawal-dialog"
           role="dialog"
           aria-modal="true"
           aria-labelledby="sfWithdrawalModalTitle">

        <div class="sf-withdrawal-modal-heading">
          <strong id="sfWithdrawalModalTitle">
            Withdraw Funds
          </strong>

          <button type="button"
                  class="sf-withdrawal-close"
                  aria-label="Close"
                  data-close-withdrawal>×</button>
        </div>

        <div class="sf-withdrawal-modal-content"></div>
      </div>
    `;

    if (!document.getElementById("sfWithdrawalModalStyles")) {
      const style = document.createElement("style");

      style.id = "sfWithdrawalModalStyles";

      style.textContent = `
        #sfWithdrawalModal {
          position:fixed;
          inset:0;
          z-index:1000000;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:14px;
          box-sizing:border-box;
        }

        #sfWithdrawalModal .sf-withdrawal-backdrop {
          position:absolute;
          inset:0;
          background:rgba(8,18,35,.72);
          backdrop-filter:blur(4px);
        }

        #sfWithdrawalModal .sf-withdrawal-dialog {
          position:relative;
          z-index:1;
          width:100%;
          max-width:480px;
          max-height:88vh;
          overflow-y:auto;
          overscroll-behavior:contain;
          background:#fff;
          border-radius:19px;
          padding:18px;
          box-sizing:border-box;
          box-shadow:0 20px 65px rgba(0,0,0,.25);
        }

        #sfWithdrawalModal .sf-withdrawal-modal-heading {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom:16px;
          color:#172d43;
          font-size:18px;
        }

        #sfWithdrawalModal .sf-withdrawal-close {
          width:36px;
          height:36px;
          border:0;
          border-radius:50%;
          background:#f1f5f9;
          color:#172d43;
          font-size:25px;
          cursor:pointer;
        }

        #sfWithdrawalModal #withdrawalSection {
          display:block !important;
          margin:0;
          padding:0;
          border:0;
          background:transparent;
        }

        body.sf-withdrawal-modal-open {
          overflow:hidden;
        }
      `;

      document.head.appendChild(style);
    }

    document.body.appendChild(modal);

    const content = modal.querySelector(
      ".sf-withdrawal-modal-content"
    );

    content.appendChild(section);

    section.hidden = false;
    section.style.display = "block";

    document.body.classList.add("sf-withdrawal-modal-open");

    modal.addEventListener("click", event => {
      const target = event.target;

      if (
        target instanceof Element &&
        target.closest("[data-close-withdrawal]")
      ) {
        SF.wallet.closeWithdrawal();
      }
    });

    SF.wallet._withdrawalEscapeHandler = event => {
      if (event.key === "Escape") {
        SF.wallet.closeWithdrawal();
      }
    };

    document.addEventListener(
      "keydown",
      SF.wallet._withdrawalEscapeHandler
    );
  };

  SF.wallet.closeWithdrawal = () => {
    const modal = document.getElementById("sfWithdrawalModal");
    const section = document.getElementById("withdrawalSection");

    if (section && withdrawalOriginalParent) {
      if (
        withdrawalOriginalNext &&
        withdrawalOriginalNext.parentNode === withdrawalOriginalParent
      ) {
        withdrawalOriginalParent.insertBefore(
          section,
          withdrawalOriginalNext
        );
      } else {
        withdrawalOriginalParent.appendChild(section);
      }

      section.hidden = true;
      section.style.display = "";
    }

    if (modal) modal.remove();

    document.body.classList.remove("sf-withdrawal-modal-open");

    if (SF.wallet._withdrawalEscapeHandler) {
      document.removeEventListener(
        "keydown",
        SF.wallet._withdrawalEscapeHandler
      );

      SF.wallet._withdrawalEscapeHandler = null;
    }

    withdrawalOriginalParent = null;
    withdrawalOriginalNext = null;
  };

  SF.wallet.toggleWithdrawal = () => {
    if (document.getElementById("sfWithdrawalModal")) {
      SF.wallet.closeWithdrawal();
    } else {
      SF.wallet.openWithdrawal();
    }
  };

  /* =====================================================
     LOAD WALLET DATA
  ===================================================== */

  SF.wallet.render = async () => {
    if (
      !SF.currentUser ||
      !SF.profile ||
      typeof SF.getClient !== "function"
    ) return;

    if (
      SF.profile.role !== "member" ||
      SF.profile.account_status !== "approved"
    ) return;

    const panel = document.getElementById("sfWalletPanel");

    if (!panel || SF.wallet.loading) return;

    SF.wallet.loading = true;

    try {
      const db = SF.getClient();

      const [walletResult, historyResult] = await Promise.all([
        db.from("sf_usd_wallets")
          .select(`
            available_usd,
            reserved_usd,
            total_earned_usd,
            total_withdrawn_usd
          `)
          .eq("user_id", SF.currentUser.id)
          .maybeSingle(),

        db.from("sf_usd_wallet_transactions")
          .select(`
            id,
            transaction_type,
            amount_usd,
            description,
            created_at
          `)
          .eq("user_id", SF.currentUser.id)
          .order("created_at", { ascending: false })
          .limit(5)
      ]);

      if (walletResult.error) throw walletResult.error;
      if (historyResult.error) throw historyResult.error;

      const wallet = walletResult.data;

      if (!wallet) {
        panel.innerHTML = `
          <div class="sf-wallet-empty">
            <h2>Wallet</h2>
            <p>
              Your wallet is being prepared.
              Please contact support if this continues.
            </p>
          </div>
        `;

        return;
      }

      const transactions = historyResult.data || [];
      const isCommunity = SF.wallet.isCommunity();

      const historyHTML = transactions.length
        ? transactions.map(item => {
            const type = String(
              item.transaction_type || ""
            ).toLowerCase();

            const description = String(
              item.description || type || "Wallet transaction"
            ).toLowerCase();

            const positive = [
              "earning",
              "deposit",
              "credit"
            ].includes(type) ||
              description.includes("admin wallet add");

            const date = item.created_at
              ? new Date(item.created_at).toLocaleString()
              : "";

            return `
              <div class="sf-wallet-transaction">

                <div class="sf-wallet-transaction-info">
                  <strong>
                    ${SF.wallet.escape(
                      item.description ||
                      item.transaction_type ||
                      "Wallet transaction"
                    )}
                  </strong>

                  <small>${SF.wallet.escape(date)}</small>
                </div>

                <strong class="${
                  positive
                    ? "sf-wallet-positive"
                    : "sf-wallet-negative"
                }">
                  ${positive ? "+" : "−"}${SF.wallet.money(item.amount_usd)}
                </strong>

              </div>
            `;
          }).join("")
        : `
          <p class="sf-wallet-muted">
            Your transaction history will appear here.
          </p>
        `;

      panel.innerHTML = `
        <div class="sf-wallet-heading">

          <div class="sf-wallet-heading-copy">
            <span class="sf-wallet-kicker">SHOPY FONT</span>
            <h2>Wallet</h2>
            <p>Your available funds and wallet activity.</p>
          </div>

          <span class="sf-wallet-symbol" aria-hidden="true">
            <svg viewBox="0 0 24 24"
                 width="23"
                 height="23"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round">
              <rect x="3" y="6" width="18" height="14" rx="3"></rect>
              <path d="M3 9h18"></path>
              <path d="M16 14h2"></path>
              <path d="M6 6V4.8A1.8 1.8 0 0 1 7.8 3H19"></path>
            </svg>
          </span>

        </div>

        <div class="sf-wallet-main">

          <div class="sf-wallet-main-top">
            <span>AVAILABLE BALANCE</span>
            <span class="sf-wallet-live-dot"></span>
          </div>

          <strong>${SF.wallet.money(wallet.available_usd)}</strong>

          <small>Funds currently available in your wallet</small>

          <div class="sf-wallet-main-decoration"></div>

        </div>

        ${!isCommunity ? `
          <div class="sf-wallet-withdraw-action">
            <button type="button" id="sfOpenWithdraw">
              <span aria-hidden="true">↑</span>
              Withdraw Funds
            </button>
          </div>
        ` : ""}

        <div class="sf-wallet-stats">

          <div class="sf-wallet-stat">
            <span>Reserved</span>
            <strong>${SF.wallet.money(wallet.reserved_usd)}</strong>
          </div>

          <div class="sf-wallet-stat">
            <span>Total earned</span>
            <strong>${SF.wallet.money(wallet.total_earned_usd)}</strong>
          </div>

          <div class="sf-wallet-stat">
            <span>Total withdrawn</span>
            <strong>${SF.wallet.money(wallet.total_withdrawn_usd)}</strong>
          </div>

        </div>

        ${isCommunity ? `
          <div class="sf-wallet-actions">
            <button
              type="button"
              class="sf-wallet-upgrade"
              id="sfCommunityUpgrade">
              Upgrade Membership
            </button>
          </div>
        ` : ""}

        <div class="sf-wallet-history">

          <div class="sf-wallet-history-heading">
            <h3>Recent transactions</h3>
            <span>Latest 5</span>
          </div>

          <div class="sf-wallet-history-list">
            ${historyHTML}
          </div>

        </div>

        <p
          id="sfWalletMessage"
          class="sf-wallet-message"
          role="status"
          aria-live="polite">
        </p>
      `;

      const balance = document.getElementById("walletBalance");

      if (balance) {
        balance.textContent = SF.wallet.money(wallet.available_usd);
      }

      const dashboardBalance =
        document.getElementById("sfDashWalletValue");

      if (dashboardBalance) {
        dashboardBalance.textContent =
          SF.wallet.money(wallet.available_usd);
      }

      const reserved = document.getElementById("walletReserved");

      if (reserved) {
        reserved.textContent =
          "Reserved: " + SF.wallet.money(wallet.reserved_usd);
      }

      SF.wallet.bindButtons();

    } catch (error) {
      console.error("Wallet loading error:", error);

      SF.showToast(
        error.message || "Unable to load your wallet."
      );

    } finally {
      SF.wallet.loading = false;
    }
  };

  /* =====================================================
     WALLET BUTTON EVENTS
     Capture phase prevents other handlers from blocking
     the withdrawal button.
  ===================================================== */

  SF.wallet.bindButtons = () => {
    if (
      document.documentElement.dataset.sfWalletGlobalEvents === "true"
    ) {
      return;
    }

    document.documentElement.dataset.sfWalletGlobalEvents = "true";

    document.addEventListener("click", event => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const withdrawButton = target.closest("#sfOpenWithdraw");

      if (withdrawButton) {
        event.preventDefault();
        event.stopPropagation();

        if (typeof SF.wallet.openWithdrawal === "function") {
          try {
            SF.wallet.openWithdrawal();
          } catch (error) {
            console.error("Withdrawal popup error:", error);
            SF.showToast("Unable to open withdrawal form. Please refresh.");
          }
        } else {
          SF.showToast("Withdrawal popup is not loaded. Please refresh.");
        }

        return;
      }

      const upgradeButton = target.closest("#sfCommunityUpgrade");

      if (upgradeButton) {
        event.preventDefault();
        event.stopPropagation();

        const workspace =
          document.getElementById("activationWorkspace");

        const details =
          document.getElementById("sfRegistrationDetails");

        if (workspace && details) {
          workspace.style.display = "";
          details.style.display = "";
          details.classList.remove("hidden");

          details.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        } else {
          SF.showToast("Please contact support to upgrade your account.");
        }
      }

    }, true);
  };

  /* =====================================================
     PREMIUM WALLET DESIGN
  ===================================================== */

  SF.wallet.addStyles = () => {
    if (document.getElementById("sfWalletStyles")) return;

    const style = document.createElement("style");

    style.id = "sfWalletStyles";

    style.textContent = `

      .sf-wallet-panel {
        position:relative;
        width:100%;
        box-sizing:border-box;
        margin:0 0 20px;
        padding:19px;
        overflow:hidden;
        border:1px solid #e3eee7;
        border-radius:19px;
        background:linear-gradient(
          145deg,#ffffff 0%,#f9fcfa 58%,#f1f8f3 100%
        );
        box-shadow:0 9px 27px rgba(20,45,35,.055);
        color:#192d40;
        animation:sfWalletAppear .45s ease both;
      }

      @keyframes sfWalletAppear {
        from {opacity:0;transform:translateY(7px)}
        to {opacity:1;transform:translateY(0)}
      }

      .sf-wallet-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        min-width:0;
      }

      .sf-wallet-heading-copy {min-width:0}

      .sf-wallet-heading h2 {
        margin:4px 0;
        color:#172d43;
        font-size:21px;
        font-weight:850;
        letter-spacing:-.5px;
      }

      .sf-wallet-heading p {
        margin:3px 0 0;
        color:#819087;
        font-size:11px;
        line-height:1.5;
      }

      .sf-wallet-kicker {
        display:block;
        color:#16834b;
        font-size:9px;
        font-weight:850;
        letter-spacing:1.4px;
      }

      .sf-wallet-symbol {
        flex:0 0 43px;
        width:43px;
        height:43px;
        display:grid;
        place-items:center;
        border:1px solid #dceee1;
        border-radius:14px;
        background:#edf7f0;
        color:#16834b;
      }

      .sf-wallet-main {
        position:relative;
        isolation:isolate;
        overflow:hidden;
        margin-top:17px;
        padding:19px 18px;
        border:1px solid #e0eee4;
        border-radius:15px;
        background:linear-gradient(
          125deg,#ffffff 0%,#f5fbf6 65%,#eef8f0 100%
        );
        color:#183b2b;
      }

      .sf-wallet-main-top {
        position:relative;
        z-index:2;
        display:flex;
        align-items:center;
        gap:8px;
      }

      .sf-wallet-main-top span:first-child {
        color:#73877a;
        font-size:9px;
        font-weight:850;
        letter-spacing:1.1px;
      }

      .sf-wallet-live-dot {
        width:6px;
        height:6px;
        border-radius:50%;
        background:#21a366;
        box-shadow:0 0 0 4px #21a36618;
      }

      .sf-wallet-main > strong {
        position:relative;
        z-index:2;
        display:block;
        margin:9px 0 5px;
        color:#16834b;
        font-size:clamp(27px,6vw,37px);
        line-height:1.2;
        font-weight:900;
        letter-spacing:-1.1px;
        overflow-wrap:anywhere;
        font-variant-numeric:tabular-nums;
      }

      .sf-wallet-main > small {
        position:relative;
        z-index:2;
        display:block;
        color:#87958b;
        font-size:10px;
      }

      .sf-wallet-main-decoration {
        position:absolute;
        z-index:1;
        width:125px;
        height:125px;
        top:-57px;
        right:-35px;
        border:1px solid #16834b13;
        border-radius:50%;
        box-shadow:0 0 0 16px #16834b08,0 0 0 34px #16834b05;
        pointer-events:none;
      }

      .sf-wallet-withdraw-action {
        margin:12px 0 15px;
      }

      .sf-wallet-withdraw-action button {
        width:100%;
        min-height:43px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        padding:10px 14px;
        border:0;
        border-radius:11px;
        background:linear-gradient(115deg,#087b50,#12633f);
        color:#fff;
        font-size:12px;
        font-weight:850;
        cursor:pointer;
        box-shadow:0 5px 13px #087b501c;
        touch-action:manipulation;
      }

      .sf-wallet-withdraw-action button span {
        font-size:18px;
        line-height:1;
      }

      .sf-wallet-stats {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:8px;
        margin-top:13px;
      }

      .sf-wallet-stat {
        min-width:0;
        padding:11px 9px;
        border:1px solid #e8eee9;
        border-radius:11px;
        background:#fff;
      }

      
      .sf-wallet-stat span {
        display:block;
        color:#87928a;
        font-size:9px;
        font-weight:650;
      }

      .sf-wallet-stat strong {
        display:block;
        margin-top:6px;
        color:#1a7146;
        font-size:12px;
        font-weight:850;
        overflow-wrap:anywhere;
        font-variant-numeric:tabular-nums;
      }

      .sf-wallet-actions {
        margin-top:12px;
      }

      .sf-wallet-upgrade {
        width:100%;
        padding:11px 12px;
        border:1px solid #d5e9db;
        border-radius:9px;
        background:#edf7f0;
        color:#167347;
        font-size:11px;
        font-weight:850;
        cursor:pointer;
      }

      .sf-wallet-history {
        margin-top:19px;
      }

      .sf-wallet-history-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:6px;
      }

      .sf-wallet-history-heading h3 {
        margin:0;
        color:#20384b;
        font-size:13px;
        font-weight:850;
      }

      .sf-wallet-history-heading span {
        color:#98a39b;
        font-size:9px;
        font-weight:700;
      }

      .sf-wallet-transaction {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        padding:11px 1px;
        border-bottom:1px solid #edf1ed;
      }

      .sf-wallet-transaction-info {
        min-width:0;
      }

      .sf-wallet-transaction-info strong {
        display:block;
        color:#34483d;
        font-size:10px;
        font-weight:750;
        overflow-wrap:anywhere;
      }

      .sf-wallet-transaction-info small {
        display:block;
        margin-top:4px;
        color:#99a29b;
        font-size:9px;
      }

      .sf-wallet-transaction > strong {
        flex:0 0 auto;
        font-size:11px;
        font-weight:850;
        white-space:nowrap;
        font-variant-numeric:tabular-nums;
      }

      .sf-wallet-positive {
        color:#16834b;
      }

      .sf-wallet-negative {
        color:#bd514b;
      }

      .sf-wallet-muted {
        padding:10px 0;
        color:#89958c;
        font-size:10px;
      }

      .sf-wallet-message {
        margin:8px 0 0;
        font-size:11px;
      }

      .sf-wallet-empty {
        padding:14px 2px;
      }

      .sf-wallet-empty h2 {
        margin:0 0 6px;
        color:#20384b;
        font-size:18px;
      }

      .sf-wallet-empty p {
        color:#879187;
        font-size:12px;
        line-height:1.5;
      }

      @media(max-width:600px) {
        .sf-wallet-panel {
          padding:15px;
          border-radius:16px;
        }

        .sf-wallet-main {
          padding:17px 15px;
        }

        .sf-wallet-stats {
          gap:6px;
        }

        .sf-wallet-stat {
          padding:10px 7px;
        }

        .sf-wallet-stat span {
          font-size:8px;
        }

        .sf-wallet-stat strong {
          font-size:10px;
        }
      }

      @media(prefers-reduced-motion:reduce) {
        .sf-wallet-panel {
          animation:none;
        }
      }
    `;

    document.head.appendChild(style);
  };

  /* INSERT WALLET AT TOP OF MEMBER DASHBOARD */

  SF.wallet.mount = () => {
    const dashboard =
      document.getElementById("approvedDashboard");

    if (!dashboard) return null;

    let panel = document.getElementById("sfWalletPanel");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "sfWalletPanel";
      panel.className = "sf-wallet-panel";
    }

    if (panel.parentElement !== dashboard) {
      const firstContent =
        dashboard.querySelector(".dashboard-grid") ||
        dashboard.firstElementChild;

      if (firstContent) {
        dashboard.insertBefore(panel, firstContent);
      } else {
        dashboard.appendChild(panel);
      }
    } else if (dashboard.firstElementChild !== panel) {
      dashboard.insertBefore(panel, dashboard.firstElementChild);
    }

    return panel;
  };

  /* CONNECT WALLET TO DASHBOARD LOADING */

  if (!SF.wallet.dashboardWrapperInstalled) {
    const previousLoadDashboard = SF.loadDashboard;

    SF.loadDashboard = async function (...args) {
      const result =
        typeof previousLoadDashboard === "function"
          ? await previousLoadDashboard.apply(this, args)
          : undefined;

      SF.wallet.addStyles();
      SF.wallet.mount();

      if (
        SF.profile?.role === "member" &&
        SF.profile?.account_status === "approved"
      ) {
        await SF.wallet.render();
      }

      return result;
    };

    SF.wallet.dashboardWrapperInstalled = true;
  }

  /* INITIAL PAGE SETUP */

  const initializeWallet = () => {
    SF.wallet.addStyles();
    SF.wallet.mount();
    SF.wallet.bindButtons();
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeWallet,
      { once: true }
    );
  } else {
    initializeWallet();
  }

  /* PUBLIC WALLET REFRESH HELPER */

  SF.wallet.refresh = async () => {
    SF.wallet.addStyles();
    SF.wallet.mount();
    SF.wallet.bindButtons();

    return SF.wallet.render();
  };

})();

   
