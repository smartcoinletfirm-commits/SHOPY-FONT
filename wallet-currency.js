/* =====================================================
   SHOPY FONT — WALLET CURRENCY DISPLAY
   Complete replacement: wallet-currency.js

   USD remains the official wallet ledger currency.
   Local currency conversion is for display only.
===================================================== */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;

  if (!SF.wallet || SF.wallet.currencyModuleInstalled) return;
  SF.wallet.currencyModuleInstalled = true;

  /* =========================================
     COUNTRY AND CURRENCY CONFIGURATION
  ========================================= */

  const countryCurrency = country => {
    const value = String(country || "").trim().toLowerCase();

    const mapping = {
      "kenya": "KES",
      "nigeria": "NGN",
      "ghana": "GHS",
      "uganda": "UGX",
      "tanzania": "TZS",
      "morocco": "MAD",
      "lesotho": "ZAR"
    };

    return mapping[value] || "USD";
  };

  const rateKeys = {
    KES: "sf_usd_to_kes_rate",
    NGN: "sf_usd_to_ngn_rate",
    GHS: "sf_usd_to_ghs_rate",
    UGX: "sf_usd_to_ugx_rate",
    TZS: "sf_usd_to_tzs_rate",
    MAD: "sf_usd_to_mad_rate",
    ZAR: "sf_usd_to_zar_rate"
  };

  const currencyNames = {
    USD: "US Dollar",
    KES: "Kenyan Shilling",
    NGN: "Nigerian Naira",
    GHS: "Ghanaian Cedi",
    UGX: "Ugandan Shilling",
    TZS: "Tanzanian Shilling",
    MAD: "Moroccan Dirham",
    ZAR: "South African Rand"
  };

  let rates = {};
  let walletSnapshot = null;
  let currentCurrency = "USD";

  /* =========================================
     MONEY FORMATTING
  ========================================= */

  const format = (usd, currency) => {
    const value = Number(usd || 0);
    const rate = currency === "USD"
      ? 1
      : Number(rates[currency] || 0);

    if (
      !Number.isFinite(value) ||
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      return "—";
    }

    const amount = value * rate;

    const decimals = currency === "NGN" ? 0 : 2;

    const formatted = amount.toLocaleString("en", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });

    const symbols = {
      USD: "$",
      KES: "KES ",
      NGN: "₦",
      GHS: "GH₵",
      UGX: "UGX ",
      TZS: "TZS ",
      MAD: "MAD ",
      ZAR: "R "
    };

    return (symbols[currency] || currency + " ") + formatted;
  };

  /* =========================================
     LOAD EXCHANGE RATES FROM SUPABASE
  ========================================= */

  const readRates = async () => {
    const keys = Object.values(rateKeys);

    const { data, error } = await SF.getClient()
      .from("platform_settings")
      .select("setting_key,setting_value")
      .in("setting_key", keys);

    if (error) throw error;

    rates = {};

    (data || []).forEach(row => {
      const currency = Object.keys(rateKeys).find(
        key => rateKeys[key] === row.setting_key
      );

      const value = Number(row.setting_value);

      if (
        currency &&
        Number.isFinite(value) &&
        value > 0
      ) {
        rates[currency] = value;
      }
    });
  };

  /* =========================================
     SUBTLE WALLET NUMBER ANIMATION
  ========================================= */

  const animateText = (element, value) => {
    if (!element) return;

    element.classList.remove("sf-wallet-fade-in");
    element.classList.add("sf-wallet-fade-out");

    window.setTimeout(() => {
      element.textContent = value;

      element.classList.remove("sf-wallet-fade-out");
      element.classList.add("sf-wallet-fade-in");
    }, 160);
  };

  const animateNumber = (element, value) => {
    animateText(element, value);
  };

  /* =========================================
     APPLY SELECTED DISPLAY CURRENCY
  ========================================= */

  const applyCurrency = currency => {
    if (!walletSnapshot) return;

    const availableCurrencies = [
      "USD",
      ...Object.keys(rates)
    ];

    if (!availableCurrencies.includes(currency)) {
      currency = "USD";
    }

    currentCurrency = currency;

    const panel = document.getElementById("sfWalletPanel");

    if (!panel) return;

    const wallet = walletSnapshot.wallet;

    const main = panel.querySelector(
      ".sf-wallet-main strong"
    );

    animateNumber(
      main,
      format(wallet.available_usd, currency)
    );

    const stats = panel.querySelectorAll(
      ".sf-wallet-stats strong"
    );

    [
      wallet.reserved_usd,
      wallet.total_earned_usd,
      wallet.total_withdrawn_usd
    ].forEach((amount, index) => {
      animateNumber(
        stats[index],
        format(amount, currency)
      );
    });

    const transactions = panel.querySelectorAll(
      ".sf-wallet-transaction > strong"
    );

    walletSnapshot.transactions.forEach((tx, index) => {
      if (!transactions[index]) return;

      const type = String(
        tx.transaction_type || ""
      ).toLowerCase();

      const description = String(
        tx.description || ""
      ).toLowerCase();

      const positive = [
        "earning",
        "deposit",
        "credit"
      ].includes(type) ||
        description.includes("admin wallet add");

      const sign = positive ? "+" : "−";

      animateNumber(
        transactions[index],
        sign + format(tx.amount_usd, currency)
      );
    });

    /* Keep the wallet title simple. */
    const heading = panel.querySelector(
      ".sf-wallet-heading h2"
    );

    if (heading) {
      heading.textContent = "Wallet";
    }

    const note = panel.querySelector(
      ".sf-wallet-heading p"
    );

    if (note) {
      note.textContent = currency === "USD"
        ? "Your official wallet balance and withdrawals are in USD."
        : "Estimated local currency display. Your official wallet ledger and withdrawals remain in USD.";
    }

    const select = panel.querySelector(
      "#sfWalletCurrency"
    );

    if (select) {
      select.value = currency;
    }

    try {
      localStorage.setItem(
        "sf_wallet_display_currency",
        currency
      );
    } catch (_) {}

    /* Keep dashboard balance in sync when present. */
    const dashboardBalance = document.getElementById(
      "sfDashWalletValue"
    );

    if (dashboardBalance) {
      animateNumber(
        dashboardBalance,
        format(wallet.available_usd, currency)
      );
    }

    panel.dataset.displayCurrency = currency;
  };
  /* =========================================
     BUILD CURRENCY SELECTOR
  ========================================= */

  const buildCurrencySelector = preferred => {
    const panel = document.getElementById("sfWalletPanel");

    if (!panel) return;

    const heading = panel.querySelector(
      ".sf-wallet-heading"
    );

    if (!heading) return;

    let control = panel.querySelector(
      ".sf-wallet-currency-control"
    );

    if (!control) {
      control = document.createElement("label");

      control.className = "sf-wallet-currency-control";

      control.innerHTML = `
        <span>Display currency</span>
        <select
          id="sfWalletCurrency"
          aria-label="Wallet display currency"
        ></select>
      `;

      heading.appendChild(control);
    }

    const select = control.querySelector("select");

    const currencies = [
      "USD",
      ...Object.keys(rates)
    ];

    select.innerHTML = currencies.map(currency => `
      <option value="${currency}">
        ${currency} — ${currencyNames[currency]}
      </option>
    `).join("");

    let saved = preferred;

    try {
      saved =
        localStorage.getItem("sf_wallet_display_currency") ||
        preferred;
    } catch (_) {}

    if (!currencies.includes(saved)) {
      saved = preferred;
    }

    if (!currencies.includes(saved)) {
      saved = "USD";
    }

    select.value = saved;

    if (!select.dataset.bound) {
      select.dataset.bound = "1";

      select.addEventListener("change", () => {
        applyCurrency(select.value);
      });
    }

    applyCurrency(saved);
  };

  /* =========================================
     CONNECT TO THE ORIGINAL WALLET RENDERER
  ========================================= */

  const previousRender = SF.wallet.render;

  if (typeof previousRender !== "function") {
    console.warn(
      "Wallet currency: original wallet renderer was not ready."
    );

    return;
  }

  SF.wallet.render = async function (...args) {
    const result = await previousRender.apply(this, args);

    try {
      if (
        !SF.currentUser ||
        typeof SF.getClient !== "function"
      ) {
        return result;
      }

      const profile = SF.profile || {};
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

      if (walletResult.error) {
        throw walletResult.error;
      }

      if (historyResult.error) {
        throw historyResult.error;
      }

      if (!walletResult.data) {
        return result;
      }

      walletSnapshot = {
        wallet: walletResult.data,
        transactions: historyResult.data || []
      };

      await readRates();

      const preferred = countryCurrency(profile.country);

      buildCurrencySelector(preferred);

    } catch (error) {
      console.warn(
        "Wallet currency display unavailable:",
        error
      );
    }

    return result;
  };

  /* =========================================
     WALLET CURRENCY DESIGN
  ========================================= */

  const style = document.createElement("style");

  style.textContent = `
    .sf-wallet-currency-control {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-top: 8px;
      color: #718276;
      font-size: 10px;
      font-weight: 700;
    }

    .sf-wallet-currency-control select {
      width: 100%;
      max-width: 210px;
      min-height: 35px;
      padding: 7px 10px;
      border: 1px solid #d9e8df;
      border-radius: 9px;
      background: #ffffff;
      color: #176b43;
      font-size: 11px;
      font-weight: 800;
      outline: none;
    }

    .sf-wallet-currency-control select:focus {
      border-color: #16834b;
      box-shadow: 0 0 0 3px rgba(22, 131, 75, 0.09);
    }

    .sf-wallet-fade-out {
      opacity: 0;
      transform: translateY(3px);
      transition:
        opacity .16s ease,
        transform .16s ease;
    }

    .sf-wallet-fade-in {
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity .25s ease,
        transform .25s ease;
    }

    .sf-wallet-main strong,
    .sf-wallet-stats strong,
    .sf-wallet-transaction > strong,
    #sfDashWalletValue {
      font-variant-numeric: tabular-nums;
    }

    @media (prefers-reduced-motion: reduce) {
      .sf-wallet-fade-in,
      .sf-wallet-fade-out {
        transition: none;
        transform: none;
      }
    }

    @media (max-width: 600px) {
      .sf-wallet-currency-control {
        width: 100%;
      }

      .sf-wallet-currency-control select {
        max-width: 100%;
      }
    }
  `;

  document.head.appendChild(style);

})();
