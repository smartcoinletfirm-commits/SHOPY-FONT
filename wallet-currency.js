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
