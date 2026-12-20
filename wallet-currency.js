
/* =========================================================
   SHOPY FONT — PREMIUM WALLET CURRENCY
   Local currency display + elegant breathing figures
   Official wallet ledger remains USD.
========================================================= */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;

  if (!SF.wallet || SF.wallet.currencyModuleInstalled) return;
  SF.wallet.currencyModuleInstalled = true;

  const countryCurrency = country => {
    const mapping = {
      kenya: "KES",
      nigeria: "NGN",
      ghana: "GHS",
      uganda: "UGX",
      tanzania: "TZS",
      morocco: "MAD",
      lesotho: "ZAR",
      "south africa": "ZAR"
    };

    return mapping[String(country || "").trim().toLowerCase()] || "USD";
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

  const symbols = {
    USD: "$",
    KES: "KSh ",
    NGN: "₦",
    GHS: "GH₵",
    UGX: "USh ",
    TZS: "TSh ",
    MAD: "MAD ",
    ZAR: "R "
  };

  let rates = {};
  let walletSnapshot = null;
  let currentCurrency = "USD";

  const format = (usd, currency) => {
    const value = Number(usd || 0);
    const rate = currency === "USD" ? 1 : Number(rates[currency] || 0);

    if (!Number.isFinite(value) || !Number.isFinite(rate) || rate <= 0) {
      return "—";
    }

    const decimals = ["NGN", "UGX", "TZS"].includes(currency) ? 0 : 2;

    return (symbols[currency] || currency + " ") +
      (value * rate).toLocaleString("en", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
  };

  /* LOAD EXCHANGE RATES */

  const readRates = async () => {
    const { data, error } = await SF.getClient()
      .from("platform_settings")
      .select("setting_key,setting_value")
      .in("setting_key", Object.values(rateKeys));

    if (error) throw error;

    rates = {};

    (data || []).forEach(row => {
      const currency = Object.keys(rateKeys).find(
        key => rateKeys[key] === row.setting_key
      );

      const raw = row.setting_value;
      const value = Number(
        typeof raw === "string"
          ? raw.replace(/^"|"$/g, "")
          : raw
      );

      if (currency && Number.isFinite(value) && value > 0) {
        rates[currency] = value;
      }
    });
  };

  /* SOFT TRANSITION WHEN CHANGING CURRENCY */

  const animateText = (element, value) => {
    if (!element) return;

    element.classList.remove("sf-wallet-fade-in");
    element.classList.add("sf-wallet-fade-out");

    window.setTimeout(() => {
      if (!element.isConnected) return;

      element.textContent = value;
      element.classList.remove("sf-wallet-fade-out");
      element.classList.add("sf-wallet-fade-in");
    }, 160);
  };

  /* APPLY DISPLAY CURRENCY */

  const applyCurrency = currency => {
    if (!walletSnapshot) return;

    const available = ["USD", ...Object.keys(rates)];

    if (!available.includes(currency)) currency = "USD";

    currentCurrency = currency;

    const panel = document.getElementById("sfWalletPanel");
    if (!panel) return;

    const wallet = walletSnapshot.wallet;

    animateText(
      panel.querySelector(".sf-wallet-main strong"),
      format(wallet.available_usd, currency)
    );

    const stats = panel.querySelectorAll(".sf-wallet-stats strong");

    [
      wallet.reserved_usd,
      wallet.total_earned_usd,
      wallet.total_withdrawn_usd
    ].forEach((amount, index) => {
      animateText(stats[index], format(amount, currency));
    });

    const transactionFigures = panel.querySelectorAll(
      ".sf-wallet-transaction > strong"
    );

    walletSnapshot.transactions.forEach((tx, index) => {
      const element = transactionFigures[index];
      if (!element) return;

      const type = String(tx.transaction_type || "").toLowerCase();
      const description = String(tx.description || "").toLowerCase();

      const positive =
        ["earning", "deposit", "credit"].includes(type) ||
        description.includes("admin wallet add");

      animateText(
        element,
        (positive ? "+" : "−") + format(tx.amount_usd, currency)
      );
    });

    const heading = panel.querySelector(".sf-wallet-heading h2");
    if (heading) heading.textContent = "Wallet";

    const note = panel.querySelector(".sf-wallet-heading p");

    if (note) {
      note.textContent = currency === "USD"
        ? "Your official wallet balance and withdrawals are in USD."
        : "Displayed in your selected currency. Your official wallet ledger remains in USD.";
    }

    const select = panel.querySelector("#sfWalletCurrency");
    if (select) select.value = currency;

    const dashboardBalance = document.getElementById("sfDashWalletValue");

    if (dashboardBalance) {
      animateText(
        dashboardBalance,
        format(wallet.available_usd, currency)
      );
    }

    panel.dataset.displayCurrency = currency;

    try {
      localStorage.setItem("sf_wallet_display_currency", currency);
    } catch (_) {}
  };

  /* BUILD CURRENCY SELECTOR */

  const buildCurrencySelector = preferred => {
    const panel = document.getElementById("sfWalletPanel");
    if (!panel) return;

    const heading = panel.querySelector(".sf-wallet-heading");
    if (!heading) return;

    let control = panel.querySelector(".sf-wallet-currency-control");

    if (!control) {
      control = document.createElement("label");
      control.className = "sf-wallet-currency-control";

      control.innerHTML = `
        <span>Display currency</span>
        <select id="sfWalletCurrency"
          aria-label="Wallet display currency"></select>
      `;

      heading.appendChild(control);
    }

    const select = control.querySelector("select");
    const currencies = ["USD", ...Object.keys(rates)];

    select.innerHTML = currencies.map(currency => `
      <option value="${currency}">
        ${currency} — ${currencyNames[currency]}
      </option>
    `).join("");

    let saved = null;

    try {
      saved = localStorage.getItem("sf_wallet_display_currency");
    } catch (_) {}

    /*
      Prefer registered-country currency over an old saved USD choice.
      Preserve a deliberate non-USD currency selection.
    */

    let selected =
      saved && currencies.includes(saved) &&
      (saved !== "USD" || preferred === "USD")
        ? saved
        : preferred;

    if (!currencies.includes(selected)) selected = "USD";

    select.value = selected;

    if (!select.dataset.bound) {
      select.dataset.bound = "1";

      select.addEventListener("change", () => {
        applyCurrency(select.value);
      });
    }

    applyCurrency(selected);
  };

  /* CONNECT TO WALLET RENDERER */

  const previousRender = SF.wallet.render;

  if (typeof previousRender !== "function") {
    console.warn("Wallet currency: wallet renderer is not ready.");
    return;
  }

  SF.wallet.render = async function (...args) {
    const result = await previousRender.apply(this, args);

    try {
      if (!SF.currentUser || typeof SF.getClient !== "function") {
        return result;
      }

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
          .order("created_at", { ascending: false })
          .limit(10)
      ]);

      if (walletResult.error) throw walletResult.error;
      if (historyResult.error) throw historyResult.error;
      if (!walletResult.data) return result;

      walletSnapshot = {
        wallet: walletResult.data,
        transactions: historyResult.data || []
      };

      await readRates();

      const profile = SF.profile || {};
      const preferred = countryCurrency(profile.country);

      buildCurrencySelector(preferred);

    } catch (error) {
      console.warn("Wallet currency display unavailable:", error);
    }

    return result;
  };

  /* PREMIUM WALLET FIGURE ANIMATION */

  const style = document.createElement("style");
  style.id = "sfWalletCurrencyStyles";

  style.textContent = `

    .sf-wallet-currency-control {
      display:flex;
      flex-direction:column;
      gap:5px;
      margin-top:8px;
      color:#718276;
      font-size:10px;
      font-weight:700;
    }

    .sf-wallet-currency-control select {
      width:100%;
      max-width:210px;
      min-height:35px;
      padding:7px 10px;
      border:1px solid #d9e8df;
      border-radius:9px;
      background:#fff;
      color:#176b43;
      font-size:11px;
      font-weight:800;
      outline:none;
    }

    .sf-wallet-currency-control select:focus {
      border-color:#16834b;
      box-shadow:0 0 0 3px rgba(22,131,75,.09);
    }

    /*
      Gentle breathing animation.
      Only the monetary figures animate.
      The wallet card itself remains still.
    */

    @keyframes sfWalletFigureBreathing {
      0%,100% {
        opacity:.88;
        transform:translateY(1px);
        text-shadow:0 0 0 rgba(22,131,75,0);
      }

      50% {
        opacity:1;
        transform:translateY(0);
        text-shadow:0 2px 12px rgba(22,131,75,.10);
      }
    }

    .sf-wallet-main > strong {
      animation:sfWalletFigureBreathing 4.2s ease-in-out infinite;
    }

    .sf-wallet-stat strong {
      animation:sfWalletFigureBreathing 4.8s ease-in-out infinite;
    }

    .sf-wallet-stat:nth-child(2) strong {
      animation-delay:1s;
    }

    .sf-wallet-stat:nth-child(3) strong {
      animation-delay:2s;
    }

    .sf-wallet-fade-out {
      opacity:0!important;
      transform:translateY(3px);
      transition:opacity .16s ease,transform .16s ease;
    }

    .sf-wallet-fade-in {
      opacity:1;
      transform:translateY(0);
      transition:opacity .3s ease,transform .3s ease;
    }

    .sf-wallet-main strong,
    .sf-wallet-stats strong,
    .sf-wallet-transaction > strong,
    #sfDashWalletValue {
      color:#16834b;
      font-variant-numeric:tabular-nums;
    }

    .sf-wallet-transaction > strong {
      transition:opacity .25s ease,transform .25s ease;
    }

    @media(max-width:600px) {
      .sf-wallet-currency-control {
        width:100%;
      }

      .sf-wallet-currency-control select {
        max-width:100%;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .sf-wallet-main > strong,
      .sf-wallet-stat strong {
        animation:none!important;
        opacity:1;
        transform:none;
        text-shadow:none;
      }

      .sf-wallet-fade-in,
      .sf-wallet-fade-out {
        transition:none;
        transform:none;
      }
    }
  `;

  if (!document.getElementById("sfWalletCurrencyStyles")) {
    document.head.appendChild(style);
  }

})();
