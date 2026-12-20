/* =========================================================
   SHOPY FONT — MEMBER WALLET
   Premium pale wallet • Country currency display
   USD remains the official database ledger currency.
   Withdrawals and stored balances are not converted.
========================================================= */

window.SF = window.SF || {};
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

  if (!el) {
    if (typeof SF.showToast === "function") {
      SF.showToast(message);
    }
    return;
  }

  el.textContent = message;
  el.style.color = success ? "#16834b" : "#b42318";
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

/* WITHDRAWAL FORM TOGGLE */

SF.wallet.toggleWithdrawal = () => {
  const form = document.getElementById("withdrawalSection");

  if (!form) {
    SF.showToast(
      "Withdrawal form is not available. Please reload the page."
    );
    return;
  }

  const willOpen =
    form.hidden ||
    getComputedStyle(form).display === "none";

  form.hidden = !willOpen;

  if (willOpen) {
    form.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  } else {
    document.getElementById("sfWalletPanel")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
};

/* LOAD OFFICIAL WALLET DATA */

SF.wallet.render = async () => {
  if (
    !SF.currentUser ||
    !SF.profile ||
    typeof SF.getClient !== "function"
  ) return;

  const profile = SF.profile;

  if (
    profile.role !== "member" ||
    profile.account_status !== "approved"
  ) return;

  const panel = document.getElementById("sfWalletPanel");
  if (!panel) return;

  if (SF.wallet.loading) return;

  SF.wallet.loading = true;

  try {
    const db = SF.getClient();

    const [
      walletResult,
      claimResult,
      historyResult
    ] = await Promise.all([
      db.from("sf_usd_wallets")
        .select(`
          available_usd,
          reserved_usd,
          total_earned_usd,
          total_withdrawn_usd
        `)
        .eq("user_id", SF.currentUser.id)
        .maybeSingle(),

      db.from("sf_welcome_bonus_claims")
        .select("id,claimed_at")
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
        .order("created_at", {
          ascending: false
        })
        .limit(10)
    ]);

    if (walletResult.error) throw walletResult.error;
    if (claimResult.error) throw claimResult.error;
    if (historyResult.error) throw historyResult.error;

    const wallet = walletResult.data;
    const claimed = Boolean(claimResult.data);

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
                ${positive ? "+" : "−"}${SF.wallet.money(
                  item.amount_usd
                )}
              </strong>
            </div>
          `;
        }).join("")
      : `
        <p class="sf-wallet-muted">
          Your transaction history will appear here.
        </p>
      `;

    const isCommunity = SF.wallet.isCommunity();

    panel.innerHTML = `
      <div class="sf-wallet-heading">
        <div class="sf-wallet-heading-copy">
          <span class="sf-wallet-kicker">
            SHOPY FONT
          </span>

          <h2>Wallet</h2>

          <p>
            Your available funds and wallet activity.
          </p>
        </div>

        <span class="sf-wallet-symbol" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="23" height="23"
               fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round"
               stroke-linejoin="round">
            <rect x="3" y="6" width="18" height="14"
                  rx="3"></rect>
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

        <small>
          Funds currently available in your wallet
        </small>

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

      <div class="sf-wallet-bonus">
        <div class="sf-wallet-bonus-copy">
          <span class="sf-wallet-kicker">
            MEMBER REWARD
          </span>

          <h3>
            ${claimed
              ? "Welcome bonus claimed"
              : "Your $0.60 welcome bonus"}
          </h3>

          <p>
            ${claimed
              ? "Your one-time welcome bonus has already been credited."
              : "Claim your one-time welcome bonus directly into your wallet."}
          </p>
        </div>

        <button
          type="button"
          class="sf-wallet-claim"
          id="sfClaimWelcomeBonus"
          ${claimed ? "disabled" : ""}
        >
          ${claimed ? "Claimed" : "Claim $0.60"}
        </button>
      </div>

      ${isCommunity ? `
        <div class="sf-wallet-actions">
          <button
            type="button"
            class="sf-wallet-upgrade"
            id="sfCommunityUpgrade"
          >
            Upgrade Membership
          </button>
        </div>
      ` : ""}

      <div class="sf-wallet-history">
        <div class="sf-wallet-history-heading">
          <h3>Recent transactions</h3>
          <span>Latest 10</span>
        </div>

        <div class="sf-wallet-history-list">
          ${historyHTML}
        </div>
      </div>

      <p
        id="sfWalletMessage"
        class="sf-wallet-message"
        role="status"
        aria-live="polite"
      ></p>
    `;

    const balance = document.getElementById("walletBalance");

    if (balance) {
      balance.textContent = SF.wallet.money(
        wallet.available_usd
      );
    }

    const dashboardBalance =
      document.getElementById("sfDashWalletValue");

    if (dashboardBalance) {
      dashboardBalance.textContent = SF.wallet.money(
        wallet.available_usd
      );
    }

    const reserved =
      document.getElementById("walletReserved");

    if (reserved) {
      reserved.textContent =
        "Reserved: " +
        SF.wallet.money(wallet.reserved_usd);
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
/* WALLET BUTTON EVENTS */

SF.wallet.bindButtons = () => {
  const panel = document.getElementById("sfWalletPanel");

  if (
    !panel ||
    panel.dataset.walletEventsInstalled === "true"
  ) return;

  panel.dataset.walletEventsInstalled = "true";

  panel.addEventListener("click", async event => {
    const button = event.target.closest?.("button");

    if (!button || !panel.contains(button)) return;

    /* WITHDRAW FUNDS */

    if (button.id === "sfOpenWithdraw") {
      event.preventDefault();

      SF.wallet.toggleWithdrawal();
      return;
    }

    /* WELCOME BONUS */

    if (button.id === "sfClaimWelcomeBonus") {
      event.preventDefault();

      await SF.wallet.claim({
        currentTarget: button
      });

      return;
    }

    /* COMMUNITY MEMBERSHIP UPGRADE */

    if (button.id === "sfCommunityUpgrade") {
      event.preventDefault();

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
        SF.showToast(
          "Please contact support to upgrade your account."
        );
      }
    }
  });
};

/* CLAIM WELCOME BONUS */

SF.wallet.claim = async event => {
  const button = event.currentTarget;

  if (!button || button.disabled) return;

  button.disabled = true;
  button.textContent = "Claiming...";

  try {
    const { data, error } = await SF.getClient()
      .rpc("sf_claim_welcome_bonus");

    if (error) throw error;

    SF.showToast(
      data?.message ||
      "Your welcome bonus request was processed."
    );

    await SF.wallet.render();

  } catch (error) {
    SF.wallet.showMessage(
      error.message ||
      "Unable to claim your welcome bonus."
    );

    button.disabled = false;
    button.textContent = "Claim $0.60";
  }
};

/* PREMIUM WALLET DESIGN */

SF.wallet.addStyles = () => {
  if (document.getElementById("sfWalletStyles")) return;

  const style = document.createElement("style");
  style.id = "sfWalletStyles";

  style.textContent = `

    /* MAIN WALLET PANEL */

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
        145deg,
        #ffffff 0%,
        #f9fcfa 58%,
        #f1f8f3 100%
      );
      box-shadow:0 9px 27px rgba(20,45,35,.055);
      color:#192d40;
      animation:sfWalletAppear .45s ease both;
    }

    @keyframes sfWalletAppear {
      from {
        opacity:0;
        transform:translateY(7px);
      }
      to {
        opacity:1;
        transform:translateY(0);
      }
    }

    .sf-wallet-heading {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      min-width:0;
    }

    .sf-wallet-heading-copy {
      min-width:0;
    }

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

    /* AVAILABLE BALANCE */

    .sf-wallet-main {
      position:relative;
      isolation:isolate;
      overflow:hidden;
      margin-top:17px;
      padding:19px 18px;
      border:1px solid #e0eee4;
      border-radius:15px;
      background:linear-gradient(
        125deg,
        #ffffff 0%,
        #f5fbf6 65%,
        #eef8f0 100%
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
      transition:opacity .2s ease, transform .2s ease;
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
      box-shadow:
        0 0 0 16px #16834b08,
        0 0 0 34px #16834b05;
      pointer-events:none;
    }

    /* WITHDRAW BUTTON */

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
      background:linear-gradient(
        115deg,
        #087b50,
        #12633f
      );
      color:#fff;
      font-size:12px;
      font-weight:850;
      cursor:pointer;
      box-shadow:0 5px 13px #087b501c;
      transition:transform .2s ease;
    }

    .sf-wallet-withdraw-action button:hover {
      transform:translateY(-1px);
    }

    .sf-wallet-withdraw-action button span {
      font-size:18px;
      line-height:1;
    }

    /* BALANCE SUMMARY */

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
      transition:opacity .2s ease, transform .2s ease;
    }

    /* WELCOME BONUS */

    .sf-wallet-bonus {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      margin-top:14px;
      padding:13px;
      border:1px solid #e5eee7;
      border-radius:12px;
      background:#f8fbf8;
    }

    .sf-wallet-bonus-copy {
      min-width:0;
    }

    .sf-wallet-bonus h3 {
      margin:5px 0;
      color:#263d32;
      font-size:12px;
      font-weight:800;
    }

    .sf-wallet-bonus p {
      margin:0;
      color:#879187;
      font-size:10px;
      line-height:1.5;
    }

    .sf-wallet-claim,
    .sf-wallet-upgrade {
      flex:0 0 auto;
      padding:10px 12px;
      border:0;
      border-radius:9px;
      font-size:10px;
      font-weight:850;
      cursor:pointer;
    }

    .sf-wallet-claim {
      background:#16834b;
      color:#fff;
    }

    .sf-wallet-claim:disabled {
      background:#e6eee8;
      color:#718078;
      cursor:default;
    }

    .sf-wallet-actions {
      display:flex;
      gap:9px;
      margin-top:12px;
    }

    .sf-wallet-upgrade {
      width:100%;
      background:#edf7f0;
      color:#167347;
      border:1px solid #d5e9db;
    }

    /* TRANSACTION HISTORY */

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
      transition:opacity .2s ease, transform .2s ease;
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

    /* RESPONSIVE */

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

      .sf-wallet-bonus {
        align-items:flex-start;
        flex-direction:column;
      }

      .sf-wallet-claim {
        width:100%;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .sf-wallet-panel {
        animation:none;
      }

      .sf-wallet-main > strong,
      .sf-wallet-stat strong,
      .sf-wallet-transaction > strong {
        transition:none;
      }
    }
  `;

  document.head.appendChild(style);
};
/* INSERT WALLET AT THE TOP OF THE MEMBER DASHBOARD */

SF.wallet.mount = () => {
  const dashboard =
    document.getElementById("approvedDashboard");

  if (!dashboard) return null;

  let panel =
    document.getElementById("sfWalletPanel");

  if (!panel) {
    panel = document.createElement("section");
    panel.id = "sfWalletPanel";
    panel.className = "sf-wallet-panel";
  }

  /*
    Keep the wallet above the dashboard feature buttons.
    Reattach it if dashboard rendering replaces its contents.
  */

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

/* SAFELY CONNECT WALLET TO DASHBOARD LOADING */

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

document.addEventListener("DOMContentLoaded", () => {
  SF.wallet.addStyles();
  SF.wallet.mount();
});

/* PUBLIC WALLET REFRESH HELPER */

SF.wallet.refresh = async () => {
  SF.wallet.addStyles();
  SF.wallet.mount();
  return SF.wallet.render();
};
