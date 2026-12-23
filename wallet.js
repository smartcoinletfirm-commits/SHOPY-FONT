/* =========================================================
   SHOPY FONT — COMPACT PREMIUM MEMBER WALLET
   Independent wallet card + minimum withdrawal check
========================================================= */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;
  SF.wallet = SF.wallet || { loading: false };

  SF.wallet.escape = value =>
    SF.escapeHtml
      ? SF.escapeHtml(value)
      : String(value ?? "").replace(/[&<>"']/g, c => ({
          "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
        })[c]);

  SF.wallet.money = value =>
    "$" + Number(value || 0).toFixed(2);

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
     LOW BALANCE POPUP
  ===================================================== */

  function showLowBalancePopup(balanceUsd, minimumLocal, currencyCode) {
    document.getElementById("sfLowBalanceModal")?.remove();

    const modal = document.createElement("div");
    modal.id = "sfLowBalanceModal";

    modal.innerHTML = `
      <div class="sf-low-balance-backdrop"></div>

      <section class="sf-low-balance-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sfLowBalanceTitle">

        <div class="sf-low-balance-icon">!</div>

        <h3 id="sfLowBalanceTitle">Not enough funds</h3>

        <p>
          Your wallet balance is below the minimum withdrawal amount.
        </p>

        <div class="sf-low-balance-values">
          <div>
            <span>Available balance</span>
            <strong>${SF.wallet.money(balanceUsd)}</strong>
          </div>

          <div>
            <span>Minimum withdrawal</span>
            <strong>
              ${SF.wallet.escape(currencyCode)}
              ${Number(minimumLocal).toLocaleString(undefined,{
                minimumFractionDigits:2,
                maximumFractionDigits:2
              })}
            </strong>
          </div>
        </div>

        <button type="button" class="sf-low-balance-ok">
          Okay
        </button>
      </section>
    `;

    if (!document.getElementById("sfLowBalanceStyles")) {
      const style = document.createElement("style");
      style.id = "sfLowBalanceStyles";

      style.textContent = `
        #sfLowBalanceModal {
          position:fixed;
          inset:0;
          z-index:1000002;
          display:grid;
          place-items:center;
          padding:18px;
          box-sizing:border-box;
        }

        #sfLowBalanceModal .sf-low-balance-backdrop {
          position:absolute;
          inset:0;
          background:rgba(9,22,39,.68);
          backdrop-filter:blur(4px);
        }

        #sfLowBalanceModal .sf-low-balance-dialog {
          position:relative;
          width:100%;
          max-width:360px;
          padding:23px 19px 18px;
          border-radius:19px;
          background:#fff;
          box-shadow:0 20px 65px rgba(0,0,0,.25);
          text-align:center;
          box-sizing:border-box;
          font-family:Arial,sans-serif;
        }

        #sfLowBalanceModal .sf-low-balance-icon {
          width:42px;
          height:42px;
          margin:0 auto 11px;
          display:grid;
          place-items:center;
          border-radius:50%;
          background:#fff4e5;
          color:#bd6b12;
          font-size:24px;
          font-weight:900;
        }

        #sfLowBalanceModal h3 {
          margin:0 0 7px;
          color:#172d43;
          font-size:19px;
        }

        #sfLowBalanceModal p {
          margin:0 auto 15px;
          color:#718096;
          font-size:12px;
          line-height:1.5;
        }

        #sfLowBalanceModal .sf-low-balance-values {
          padding:12px;
          border:1px solid #e8eee9;
          border-radius:12px;
          background:#f8fbf9;
          text-align:left;
        }

        #sfLowBalanceModal .sf-low-balance-values div {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:10px;
          padding:5px 0;
        }

        #sfLowBalanceModal .sf-low-balance-values span {
          color:#7b8b80;
          font-size:10px;
        }

        #sfLowBalanceModal .sf-low-balance-values strong {
          color:#176b42;
          font-size:11px;
          text-align:right;
        }

        #sfLowBalanceModal .sf-low-balance-ok {
          width:100%;
          min-height:42px;
          margin-top:14px;
          border:0;
          border-radius:10px;
          background:#087b50;
          color:#fff;
          font-size:12px;
          font-weight:800;
        }
      `;

      document.head.appendChild(style);
    }

    document.body.appendChild(modal);

    const close = () => modal.remove();

    modal.querySelector(".sf-low-balance-ok")
      .addEventListener("click", close);

    modal.querySelector(".sf-low-balance-backdrop")
      .addEventListener("click", close);
  }

  /* =====================================================
     WITHDRAWAL MODAL
  ===================================================== */

  let withdrawalOriginalParent = null;
  let withdrawalOriginalNext = null;

  SF.wallet.openWithdrawal = async () => {
    if (SF.wallet.isCommunity()) {
      SF.showToast(
        "Withdrawals are not available for Community accounts."
      );
      return;
    }

    if (document.getElementById("sfWithdrawalModal")) return;

    /*
      Verify balance and minimum before opening the form.
      Uses the same country and currency-rate tables as
      withdrawal-popup.js.
    */

    try {
      const db = SF.getClient();
      const userId = SF.currentUser?.id;

      if (!userId) {
        throw new Error("Please sign in again.");
      }

      const [walletResult, profileResult] = await Promise.all([
        db.from("sf_usd_wallets")
          .select("available_usd")
          .eq("user_id", userId)
          .maybeSingle(),

        db.from("profiles")
          .select("country")
          .eq("id", userId)
          .single()
      ]);

      if (walletResult.error) throw walletResult.error;
      if (profileResult.error) throw profileResult.error;

      const balanceUsd = Number(
        walletResult.data?.available_usd || 0
      );

      const profileCountry = String(
        profileResult.data?.country ||
        SF.profile?.country ||
        ""
      ).trim().toLowerCase();

      if (!profileCountry) {
        throw new Error("Your profile country is missing.");
      }

      const [countriesResult, ratesResult] = await Promise.all([
        db.from("sf_withdrawal_countries")
          .select("country_code,country_name,currency_code,is_active")
          .eq("is_active", true),

        db.from("sf_currency_rates")
          .select("currency_code,exchange_rate_per_usd")
          .eq("is_active", true)
      ]);

      if (countriesResult.error) throw countriesResult.error;
      if (ratesResult.error) throw ratesResult.error;

      const country = (countriesResult.data || []).find(item =>
        String(item.country_name || "").trim().toLowerCase() === profileCountry ||
        String(item.country_code || "").trim().toLowerCase() === profileCountry
      );

      if (!country) {
        throw new Error(
          "Withdrawals are not available for your country."
        );
      }

      const rateRow = (ratesResult.data || []).find(item =>
        String(item.currency_code || "").toUpperCase() ===
        String(country.currency_code || "").toUpperCase()
      );

      const rate = Number(rateRow?.exchange_rate_per_usd);

      if (!Number.isFinite(rate) || rate <= 0) {
        throw new Error(
          "The withdrawal exchange rate is currently unavailable."
        );
      }

      const currencyCode = String(
        country.currency_code || ""
      ).toUpperCase();

      const minimumLocal = currencyCode === "KES"
        ? Math.max(750, 5 * rate)
        : 5 * rate;

      const minimumUsd = minimumLocal / rate;

      if (balanceUsd + 0.000001 < minimumUsd) {
        showLowBalancePopup(
          balanceUsd,
          minimumLocal,
          currencyCode
        );
        return;
      }

    } catch (error) {
      console.error(
        "[SHOPY FONT] Withdrawal eligibility check:",
        error
      );

      SF.showToast(
        error?.message ||
        "Unable to verify your withdrawal balance. Please try again."
      );

      return;
    }

    const section = document.getElementById("withdrawalSection");

    if (!section) {
      SF.showToast(
        "Withdrawal form is not available. Please reload."
      );
      return;
    }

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

    modal.querySelector(
      ".sf-withdrawal-modal-content"
    ).appendChild(section);

    section.hidden = false;
    section.style.display = "block";

    document.body.classList.add("sf-withdrawal-modal-open");

    modal.addEventListener("click", event => {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-close-withdrawal]")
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

    document.body.classList.remove(
      "sf-withdrawal-modal-open"
    );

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

      const { data: wallet, error } = await db
        .from("sf_usd_wallets")
        .select("available_usd,total_withdrawn_usd")
        .eq("user_id", SF.currentUser.id)
        .maybeSingle();

      if (error) throw error;

      if (!wallet) {
        panel.innerHTML = `
          <div class="sf-wallet-empty">
            <strong>Wallet</strong>
            <span>Your wallet is being prepared.</span>
          </div>
        `;
        return;
      }

      const isCommunity = SF.wallet.isCommunity();

      panel.innerHTML = `
        <div class="sf-wallet-card">

          <div class="sf-wallet-topline">
            <span class="sf-wallet-label">WALLET</span>
            <span class="sf-wallet-coin" aria-hidden="true">$</span>
          </div>

          <div class="sf-wallet-balance-label">
            Available balance
          </div>

          <strong class="sf-wallet-balance-figure">
            ${SF.wallet.money(wallet.available_usd)}
          </strong>

          <div class="sf-wallet-withdrawn">
            <span>Total withdrawn</span>
            <strong>
              ${SF.wallet.money(wallet.total_withdrawn_usd)}
            </strong>
          </div>

          ${!isCommunity ? `
            <button
              type="button"
              id="sfOpenWithdraw"
              class="sf-wallet-withdraw-button">
              <span aria-hidden="true">↑</span>
              Withdraw Funds
            </button>
          ` : `
            <button
              type="button"
              class="sf-wallet-upgrade"
              id="sfCommunityUpgrade">
              Upgrade Membership
            </button>
          `}

        </div>
      `;

      const balance = document.getElementById("walletBalance");

      if (balance) {
        balance.textContent =
          SF.wallet.money(wallet.available_usd);
      }

      const dashboardBalance =
        document.getElementById("sfDashWalletValue");

      if (dashboardBalance) {
        dashboardBalance.textContent =
          SF.wallet.money(wallet.available_usd);
      }

      const reserved =
        document.getElementById("walletReserved");

      if (reserved) reserved.textContent = "";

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
     Capture phase protects the withdrawal button.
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

        SF.wallet.openWithdrawal();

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
            behavior:"smooth",
            block:"start"
          });
        } else {
          SF.showToast(
            "Please contact support to upgrade your account."
          );
        }
      }

    }, true);
  };

  /* =====================================================
     WALLET DESIGN
  ===================================================== */

  SF.wallet.addStyles = () => {
    if (document.getElementById("sfWalletStyles")) return;

    const style = document.createElement("style");
    style.id = "sfWalletStyles";

    style.textContent = `
      .sf-wallet-panel {
        width:100%;
        box-sizing:border-box;
        margin:0 0 12px;
        padding:0;
        border:0;
        background:transparent;
      }

      .sf-wallet-card {
        padding:16px;
        border:1px solid #e1eee5;
        border-radius:17px;
        background:linear-gradient(
          145deg,#ffffff 0%,#f6fbf7 100%
        );
        box-shadow:0 6px 18px rgba(20,45,35,.055);
        color:#193b2b;
      }

      .sf-wallet-topline {
        display:flex;
        align-items:center;
        justify-content:space-between;
        margin-bottom:13px;
      }

      .sf-wallet-label {
        color:#73877a;
        font-size:9px;
        font-weight:850;
        letter-spacing:1.4px;
      }

      .sf-wallet-coin {
        width:32px;
        height:32px;
        display:grid;
        place-items:center;
        border:1px solid #cde8d6;
        border-radius:50%;
        background:#eff9f2;
        color:#16834b;
        font-size:17px;
        font-weight:900;
      }

      .sf-wallet-balance-label {
        color:#73877a;
        font-size:10px;
        font-weight:750;
      }

      
      .sf-wallet-balance-figure {
        display:block;
        margin:4px 0 13px;
        color:#16834b;
        font-size:clamp(29px,7vw,39px);
        font-weight:900;
        line-height:1.15;
        letter-spacing:-1px;
        font-variant-numeric:tabular-nums;
        overflow-wrap:anywhere;
        animation:sfWalletBalancePulse 3.2s ease-in-out infinite;
      }

      @keyframes sfWalletBalancePulse {
        0%,100% {
          transform:scale(1);
          color:#16834b;
          text-shadow:0 0 0 rgba(22,131,75,0);
        }

        50% {
          transform:scale(1.045);
          color:#287bd1;
          text-shadow:0 0 13px rgba(40,123,209,.13);
        }
      }

      .sf-wallet-withdrawn {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        padding:10px 0;
        border-top:1px solid #e5eee7;
      }

      .sf-wallet-withdrawn span {
        color:#718276;
        font-size:10px;
      }

      .sf-wallet-withdrawn strong {
        color:#1d6542;
        font-size:13px;
        font-weight:850;
        font-variant-numeric:tabular-nums;
      }

      .sf-wallet-withdraw-button {
        width:100%;
        min-height:42px;
        margin-top:9px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        border:0;
        border-radius:10px;
        background:linear-gradient(
          115deg,#087b50,#12633f
        );
        color:#fff;
        font-size:12px;
        font-weight:850;
        cursor:pointer;
        touch-action:manipulation;
      }

      .sf-wallet-upgrade {
        width:100%;
        min-height:42px;
        margin-top:9px;
        border:1px solid #d5e9db;
        border-radius:10px;
        background:#edf7f0;
        color:#167347;
        font-size:11px;
        font-weight:850;
        cursor:pointer;
      }

      .sf-wallet-empty {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        padding:14px;
        border:1px solid #e1eee5;
        border-radius:14px;
        background:#fff;
      }

      .sf-wallet-empty strong {
        color:#1d6542;
        font-size:13px;
      }

      .sf-wallet-empty span {
        color:#879187;
        font-size:10px;
      }

      @media(prefers-reduced-motion:reduce) {
        .sf-wallet-balance-figure {
          animation:none;
        }
      }
    `;

    document.head.appendChild(style);
  };

  /* =====================================================
     INSERT WALLET AT TOP OF MEMBER DASHBOARD
  ===================================================== */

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
      dashboard.insertBefore(
        panel,
        dashboard.firstElementChild
      );
    }

    return panel;
  };

  /* =====================================================
     CONNECT WALLET TO DASHBOARD LOADING
  ===================================================== */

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

  /* =====================================================
     INITIAL PAGE SETUP
  ===================================================== */

  const initializeWallet = () => {
    SF.wallet.addStyles();
    SF.wallet.mount();
    SF.wallet.bindButtons();
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeWallet,
      { once:true }
    );
  } else {
    initializeWallet();
  }

  /* =====================================================
     PUBLIC WALLET REFRESH
  ===================================================== */

  SF.wallet.refresh = async () => {
    SF.wallet.addStyles();
    SF.wallet.mount();
    SF.wallet.bindButtons();

    return SF.wallet.render();
  };

})();

