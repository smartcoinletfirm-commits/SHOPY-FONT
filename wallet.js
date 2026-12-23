
/* =========================================================
   SHOPY FONT — MEMBER WALLET
   Compact independent wallet
   Compatible with wallet-currency.js
========================================================= */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;
  SF.wallet = SF.wallet || {};

  let loading = false;
  let originalParent = null;
  let originalNext = null;
  let withdrawalOpening = false;

  const $ = id => document.getElementById(id);

  const money = value =>
    "$" + Number(value || 0).toFixed(2);

  const escape = value => String(value ?? "").replace(
    /[&<>"']/g,
    c => ({
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    })[c]
  );

  const notify = message => {
    if (typeof SF.showToast === "function") {
      SF.showToast(message);
    } else {
      console.warn("[SHOPY FONT]", message);
    }
  };

  const approved = () =>
    String(SF.profile?.account_status || "")
      .trim()
      .toLowerCase() === "approved";

  const isCommunity = () => {
    const profile = SF.profile || {};

    const type = String(
      profile.membership_type ||
      profile.account_type ||
      ""
    ).trim().toLowerCase();

    return (
      ["community", "build_community"].includes(type) ||
      profile.is_community === true
    );
  };

  /* =====================================================
     WALLET MOUNT
  ===================================================== */

  SF.wallet.mount = () => {
    const dashboard = $("approvedDashboard");

    if (!dashboard) return null;

    let panel = $("sfWalletPanel");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "sfWalletPanel";
      panel.className = "sf-wallet-panel";
    }

    if (
      panel.parentElement !== dashboard ||
      dashboard.firstElementChild !== panel
    ) {
      dashboard.insertBefore(panel, dashboard.firstElementChild);
    }

    return panel;
  };

  /* =====================================================
     WALLET STYLES
  ===================================================== */

  SF.wallet.addStyles = () => {
    if ($("sfWalletStyles")) return;

    const style = document.createElement("style");
    style.id = "sfWalletStyles";

    style.textContent = `
      .sf-wallet-panel {
        display:block;
        width:100%;
        margin:0 0 11px;
        padding:0;
        box-sizing:border-box;
      }

      .sf-wallet-card {
        width:100%;
        padding:15px;
        border:1px solid #e0eee5;
        border-radius:16px;
        background:linear-gradient(
          145deg,#ffffff,#f5faf6
        );
        box-shadow:0 5px 16px rgba(20,45,35,.055);
        box-sizing:border-box;
      }

      .sf-wallet-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        margin-bottom:8px;
      }

      .sf-wallet-heading h2 {
        margin:0;
        color:#176b42;
        font-size:11px;
        font-weight:850;
      }

      .sf-wallet-heading p {
        display:none!important;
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
        animation:sfWalletCoinSpin 5s linear infinite;
      }

      @keyframes sfWalletCoinSpin {
        from { transform:rotateY(0deg); }
        to { transform:rotateY(360deg); }
      }

      .sf-wallet-main {
        margin:0;
      }

      .sf-wallet-main span {
        display:block;
        color:#73877a;
        font-size:10px;
        font-weight:750;
      }

      .sf-wallet-main strong,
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

      .sf-wallet-stats {
        display:flex;
        flex-direction:column;
        gap:0;
        margin:0;
        padding:0;
      }

      .sf-wallet-stat {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        padding:10px 0;
        border-top:1px solid #e5eee7;
      }

      .sf-wallet-stat span {
        color:#718276;
        font-size:10px;
      }

      .sf-wallet-stat strong {
        color:#1d6542;
        font-size:13px;
        font-weight:850;
        font-variant-numeric:tabular-nums;
      }

      .sf-wallet-hidden-stat {
        display:none!important;
      }

      .sf-wallet-currency-control {
        display:none!important;
      }

      .sf-wallet-withdraw-button,
      .sf-wallet-upgrade {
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

      .sf-wallet-empty {
        padding:15px;
        border:1px solid #e1eee5;
        border-radius:14px;
        background:#fff;
        color:#176b42;
        font-size:12px;
      }

      @media(prefers-reduced-motion:reduce) {
        .sf-wallet-main strong,
        .sf-wallet-balance-figure,
        .sf-wallet-coin {
          animation:none!important;
        }
      }
    `;

    document.head.appendChild(style);
  };

  /* =====================================================
     WALLET RENDER
  ===================================================== */

  SF.wallet.render = async () => {
    if (!SF.currentUser || typeof SF.getClient !== "function") {
      return;
    }

    if (!SF.profile || !approved()) return;

    const panel = SF.wallet.mount();

    if (!panel || loading) return;

    loading = true;

    try {
      const db = SF.getClient();

      const { data, error } = await db
        .from("sf_usd_wallets")
        .select(`
          available_usd,
          reserved_usd,
          total_earned_usd,
          total_withdrawn_usd
        `)
        .eq("user_id", SF.currentUser.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        panel.innerHTML = `
          <div class="sf-wallet-empty">
            Wallet is being prepared.
          </div>
        `;
        return;
      }

      const available = Number(data.available_usd || 0);
      const withdrawn = Number(data.total_withdrawn_usd || 0);

      panel.innerHTML = `
        <div class="sf-wallet-card">

          <div class="sf-wallet-heading">
            <h2>Wallet</h2>
            <span class="sf-wallet-coin"
                  aria-hidden="true">$</span>
          </div>

          <div class="sf-wallet-main">
            <span>Available balance</span>
            <strong class="sf-wallet-balance-figure">
              ${money(available)}
            </strong>
          </div>

          <div class="sf-wallet-stats">

            <div class="sf-wallet-stat sf-wallet-hidden-stat">
              <span>Reserved</span>
              <strong>${money(data.reserved_usd)}</strong>
            </div>

            <div class="sf-wallet-stat sf-wallet-hidden-stat">
              <span>Earned</span>
              <strong>${money(data.total_earned_usd)}</strong>
            </div>

            <div class="sf-wallet-stat">
              <span>Total withdrawn</span>
              <strong>${money(withdrawn)}</strong>
            </div>

          </div>

          ${isCommunity() ? `
            <button type="button"
              class="sf-wallet-upgrade"
              id="sfCommunityUpgrade">
              Upgrade Membership
            </button>
          ` : `
            <button type="button"
              class="sf-wallet-withdraw-button"
              id="sfOpenWithdraw">
              ↑ Withdraw Funds
            </button>
          `}

        </div>
      `;

      const oldBalance = $("walletBalance");

      if (oldBalance) {
        oldBalance.textContent = money(available);
      }

      const dashboardBalance = $("sfDashWalletValue");

      if (dashboardBalance) {
        dashboardBalance.textContent = money(available);
      }

      if ($("walletReserved")) {
        $("walletReserved").textContent = "";
      }

    } catch (error) {
      console.error("[SHOPY FONT] Wallet render:", error);
      notify("Unable to load your wallet. Please refresh.");
    } finally {
      loading = false;
    }
  };

  /* =====================================================
     LOW BALANCE POPUP
  ===================================================== */

  function showLowBalancePopup(balance, minimum, currency) {
    $("sfLowBalanceModal")?.remove();

    const modal = document.createElement("div");
    modal.id = "sfLowBalanceModal";

    modal.innerHTML = `
      <div class="sf-low-backdrop"></div>

      <section class="sf-low-dialog"
        role="alertdialog"
        aria-modal="true">

        <div class="sf-low-icon">!</div>

        <h3>Not enough funds</h3>

        <p>Your available wallet balance is below the minimum withdrawal amount.</p>

        <div class="sf-low-values">
          <div>
            <span>Available balance</span>
            <strong>${escape(balance)}</strong>
          </div>
          <div>
            <span>Minimum withdrawal</span>
            <strong>${escape(minimum)} ${escape(currency)}</strong>
          </div>
        </div>

        <button type="button" class="sf-low-close">
          Okay
        </button>
      </section>
    `;

    if (!$("sfLowBalanceStyles")) {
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

        #sfLowBalanceModal .sf-low-backdrop {
          position:absolute;
          inset:0;
          background:rgba(9,22,39,.68);
          backdrop-filter:blur(4px);
        }

        #sfLowBalanceModal .sf-low-dialog {
          position:relative;
          width:100%;
          max-width:350px;
          padding:22px 18px;
          border-radius:18px;
          background:#fff;
          box-shadow:0 20px 65px rgba(0,0,0,.25);
          text-align:center;
          font-family:Arial,sans-serif;
        }

        #sfLowBalanceModal .sf-low-icon {
          width:40px;
          height:40px;
          margin:0 auto 10px;
          display:grid;
          place-items:center;
          border-radius:50%;
          background:#fff4e5;
          color:#bd6b12;
          font-size:23px;
          font-weight:900;
        }

        #sfLowBalanceModal h3 {
          margin:0 0 7px;
          color:#172d43;
          font-size:18px;
        }

        #sfLowBalanceModal p {
          margin:0 0 14px;
          color:#718096;
          font-size:12px;
          line-height:1.5;
        }

        #sfLowBalanceModal .sf-low-values {
          padding:11px;
          border:1px solid #e8eee9;
          border-radius:11px;
          background:#f8fbf9;
          text-align:left;
        }

        #sfLowBalanceModal .sf-low-values div {
          display:flex;
          justify-content:space-between;
          gap:10px;
          padding:5px 0;
        }

        #sfLowBalanceModal .sf-low-values span {
          color:#7b8b80;
          font-size:10px;
        }

        #sfLowBalanceModal .sf-low-values strong {
          color:#176b42;
          font-size:11px;
          text-align:right;
        }

        #sfLowBalanceModal .sf-low-close {
          width:100%;
          min-height:42px;
          margin-top:13px;
          border:0;
          border-radius:10px;
          background:#087b50;
          color:#fff;
          font-size:12px;
          font-weight:850;
        }
      `;

      document.head.appendChild(style);
    }

    document.body.appendChild(modal);

    const close = () => modal.remove();

    modal.querySelector(".sf-low-close")
      .addEventListener("click", close);

    modal.querySelector(".sf-low-backdrop")
      .addEventListener("click", close);
  }

  /* =====================================================
     WITHDRAWAL ELIGIBILITY
     Uses the existing platform_settings exchange rates.
  ===================================================== */

  async function checkWithdrawalEligibility() {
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

    const balance = Number(
      walletResult.data?.available_usd || 0
    );

    const country = String(
      profileResult.data?.country ||
      SF.profile?.country ||
      ""
    ).trim().toLowerCase();

    const currencyMap = {
      kenya:"KES",
      nigeria:"NGN",
      ghana:"GHS",
      uganda:"UGX",
      tanzania:"TZS",
      morocco:"MAD",
      lesotho:"ZAR",
      "south africa":"ZAR"
    };

    const currency = currencyMap[country] || "USD";

    const rateKeys = {
      KES:"sf_usd_to_kes_rate",
      NGN:"sf_usd_to_ngn_rate",
      GHS:"sf_usd_to_ghs_rate",
      UGX:"sf_usd_to_ugx_rate",
      TZS:"sf_usd_to_tzs_rate",
      MAD:"sf_usd_to_mad_rate",
      ZAR:"sf_usd_to_zar_rate"
    };

    let rate = 1;

    if (currency !== "USD") {
      const { data, error } = await db
        .from("platform_settings")
        .select("setting_key,setting_value")
        .eq("setting_key", rateKeys[currency])
        .maybeSingle();

      if (error) throw error;

      const raw = data?.setting_value;
      rate = Number(
        typeof raw === "string"
          ? raw.replace(/^"|"$/g, "")
          : raw
      );

      if (!Number.isFinite(rate) || rate <= 0) {
        throw new Error(
          "The currency exchange rate is unavailable."
        );
      }
    }

    const minimumUsd = currency === "KES"
      ? Math.max(750 / rate, 5)
      : 5;

    if (balance + 0.000001 < minimumUsd) {
      const minimumLocal = minimumUsd * rate;

      const formattedMinimum = currency === "USD"
        ? "$" + minimumLocal.toFixed(2)
        : minimumLocal.toLocaleString("en", {
            maximumFractionDigits:2
          });

      const formattedBalance = currency === "USD"
        ? money(balance)
        : (balance * rate).toLocaleString("en", {
            maximumFractionDigits:2
          }) + " " + currency;

      showLowBalancePopup(
        formattedBalance,
        formattedMinimum,
        currency
      );

      return false;
    }

    return true;
  }

  /* =====================================================
     WITHDRAWAL MODAL
  ===================================================== */

  SF.wallet.openWithdrawal = async () => {
    if (withdrawalOpening) return;

    if (isCommunity()) {
      notify("Withdrawals are not available for Community accounts.");
      return;
    }

    if ($("sfWithdrawalModal")) return;

    withdrawalOpening = true;

    try {
      const eligible = await checkWithdrawalEligibility();

      if (!eligible) return;

      const section = $("withdrawalSection");

      if (!section) {
        notify("Withdrawal form is unavailable. Please refresh.");
        return;
      }

      originalParent = section.parentNode;
      originalNext = section.nextSibling;

      const modal = document.createElement("div");
      modal.id = "sfWithdrawalModal";

      modal.innerHTML = `
        <div class="sf-withdraw-backdrop"
             data-close-withdrawal></div>

        <div class="sf-withdraw-dialog"
             role="dialog"
             aria-modal="true">

          <div class="sf-withdraw-heading">
            <strong>Withdraw Funds</strong>
            <button type="button"
              class="sf-withdraw-close"
              data-close-withdrawal>×</button>
          </div>

          <div class="sf-withdraw-content"></div>
        </div>
      `;

      if (!$("sfWithdrawalModalStyles")) {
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

          #sfWithdrawalModal .sf-withdraw-backdrop {
            position:absolute;
            inset:0;
            background:rgba(8,18,35,.72);
            backdrop-filter:blur(4px);
          }

          #sfWithdrawalModal .sf-withdraw-dialog {
            position:relative;
            z-index:1;
            width:100%;
            max-width:480px;
            max-height:88vh;
            overflow-y:auto;
            background:#fff;
            border-radius:18px;
            padding:17px;
            box-sizing:border-box;
            box-shadow:0 20px 65px rgba(0,0,0,.25);
          }

          #sfWithdrawalModal .sf-withdraw-heading {
            display:flex;
            justify-content:space-between;
            align-items:center;
            margin-bottom:14px;
            color:#172d43;
            font-size:17px;
          }

          #sfWithdrawalModal .sf-withdraw-close {
            width:35px;
            height:35px;
            border:0;
            border-radius:50%;
            background:#f1f5f9;
            color:#172d43;
            font-size:24px;
          }

          #sfWithdrawalModal #withdrawalSection {
            display:block!important;
            margin:0;
            padding:0;
            border:0;
            background:transparent;
          }

          body.sf-withdraw-modal-open {
            overflow:hidden;
          }
        `;

        document.head.appendChild(style);
      }

      document.body.appendChild(modal);

      modal.querySelector(".sf-withdraw-content")
        .appendChild(section);

      section.hidden = false;
      section.style.display = "block";

      document.body.classList.add("sf-withdraw-modal-open");

      modal.addEventListener("click", event => {
        if (
          event.target instanceof Element &&
          event.target.closest("[data-close-withdrawal]")
        ) {
          SF.wallet.closeWithdrawal();
        }
      });

      SF.wallet._escapeHandler = event => {
        if (event.key === "Escape") {
          SF.wallet.closeWithdrawal();
        }
      };

      document.addEventListener(
        "keydown",
        SF.wallet._escapeHandler
      );

        } catch (error) {
      console.error("[SHOPY FONT] Withdrawal check:", error);
      notify(error.message || "Unable to verify your balance.");
    } finally {
      withdrawalOpening = false;
    }
  };
  // Handle wallet withdrawal button clicks.
  document.addEventListener("click", event => {
    const button = event.target.closest("#sfOpenWithdraw");

    if (!button) return;

    event.preventDefault();

    if (typeof SF.wallet.openWithdrawal === "function") {
      SF.wallet.openWithdrawal();
    }
  });
  // Refresh wallet whenever the dashboard becomes available.
  const refreshAfterDashboard = () => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", refresh, { once: true });
    } else {
      refresh();
    }
  };

  document.addEventListener("sf:profile-ready", refreshAfterDashboard);
  document.addEventListener("sf:dashboard-ready", refreshAfterDashboard);
  document.addEventListener("sf:auth-ready", refreshAfterDashboard);

  // Initial wallet load.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, { once: true });
  } else {
    refresh();
  }

})(window, document);
