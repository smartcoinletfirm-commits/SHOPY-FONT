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
