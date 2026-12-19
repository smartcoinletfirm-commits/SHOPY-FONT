/* ======================================================
   SHOPY FONT — WALLET CURRENCY DISPLAY
   Complete replacement: wallet-currency.js

   IMPORTANT:
   - USD remains the official wallet ledger currency.
   - Display currency conversion is an estimate.
   - Withdrawals and stored balances are not converted.
====================================================== */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;

  if (!SF.wallet || SF.wallet.currencyModuleInstalled) return;
  SF.wallet.currencyModuleInstalled = true;

  const countryCurrency = country => {
    const value = String(country || "").trim().toLowerCase();

    const mapping = {
      kenya:"KES",
      nigeria:"NGN",
      ghana:"GHS"
    };

    return mapping[value] || "USD";
  };

  const rateKeys = {
    KES:"sf_usd_to_kes_rate",
    NGN:"sf_usd_to_ngn_rate",
    GHS:"sf_usd_to_ghs_rate"
  };

  const currencyNames = {
    USD:"US Dollar",
    KES:"Kenyan Shilling",
    NGN:"Nigerian Naira",
    GHS:"Ghanaian Cedi"
  };

  let rates = {};
  let walletSnapshot = null;
  let currentCurrency = "USD";

  const format = (usd,currency) => {
    const value = Number(usd || 0);
    const rate = currency === "USD" ? 1 : Number(rates[currency] || 0);

    if (!Number.isFinite(value) || !Number.isFinite(rate) || rate <= 0) {
      return "—";
    }

    const amount = value * rate;

    if (currency === "KES") {
      return "KES " + amount.toLocaleString("en-KE",{
        minimumFractionDigits:2,
        maximumFractionDigits:2
      });
    }

    if (currency === "NGN") {
      return "₦" + Math.round(amount).toLocaleString("en-NG");
    }

    if (currency === "GHS") {
      return "GH₵" + amount.toLocaleString("en-GH",{
        minimumFractionDigits:2,
        maximumFractionDigits:2
      });
    }

    return "$" + value.toLocaleString("en-US",{
      minimumFractionDigits:2,
      maximumFractionDigits:2
    });
  };

  const readRates = async () => {
    const keys = Object.values(rateKeys);

    const {data,error} = await SF.getClient()
      .from("platform_settings")
      .select("setting_key,setting_value")
      .in("setting_key",keys);

    if (error) throw error;

    rates = {};

    (data || []).forEach(row => {
      const currency = Object.keys(rateKeys)
        .find(key => rateKeys[key] === row.setting_key);

      const value = Number(row.setting_value);

      if (currency && Number.isFinite(value) && value > 0) {
        rates[currency] = value;
      }
    });
  };

  const animateText = (element,value) => {
    if (!element) return;

    element.classList.remove("sf-wallet-fade-in");
    element.classList.add("sf-wallet-fade-out");

    window.setTimeout(() => {
      element.textContent = value;
      element.classList.remove("sf-wallet-fade-out");
      element.classList.add("sf-wallet-fade-in");
    },160);
  };

  const animateNumber = (element,value) => {
    animateText(element,value);
  };

  const applyCurrency = currency => {
    if (!walletSnapshot) return;

    const available = ["USD",...Object.keys(rates)];
    if (!available.includes(currency)) currency = "USD";

    currentCurrency = currency;

    const panel = document.getElementById("sfWalletPanel");
    if (!panel) return;

    const wallet = walletSnapshot.wallet;

    const main = panel.querySelector(".sf-wallet-main strong");
    animateNumber(main,format(wallet.available_usd,currency));

    const stats = panel.querySelectorAll(".sf-wallet-stats strong");

    [
      wallet.reserved_usd,
      wallet.total_earned_usd,
      wallet.total_withdrawn_usd
    ].forEach((amount,index) => {
      animateNumber(stats[index],format(amount,currency));
    });

    const transactions = panel.querySelectorAll(
      ".sf-wallet-transaction > strong"
    );

    walletSnapshot.transactions.forEach((tx,index) => {
      if (!transactions[index]) return;

      const positive = [
        "earning","deposit","credit"
      ].includes(String(tx.transaction_type || "").toLowerCase()) ||
        String(tx.description || "").toLowerCase().includes("admin wallet add");

      const sign = positive ? "+" : "−";

      animateNumber(
        transactions[index],
        sign + format(tx.amount_usd,currency)
      );
    });

    const heading = panel.querySelector(".sf-wallet-heading h2");

    if (heading) {
      heading.textContent = currency === "USD"
        ? "My USD Wallet"
        : `My ${currency} Wallet`;
    }

    const note = panel.querySelector(".sf-wallet-heading p");

    if (note) {
      note.textContent = currency === "USD"
        ? "Your official wallet ledger and withdrawals remain in USD."
        : "Estimated local currency display. Your official ledger and withdrawals remain in USD.";
    }

    const select = panel.querySelector("#sfWalletCurrency");

    if (select) select.value = currency;

    try {
      localStorage.setItem("sf_wallet_display_currency",currency);
    } catch (_) {}

    // Keep the compact dashboard balance in sync.
    const dashboardBalance = document.getElementById("sfDashWalletValue");

    if (dashboardBalance) {
      animateNumber(
        dashboardBalance,
        format(wallet.available_usd,currency)
      );
    }

    panel.dataset.displayCurrency = currency;
  };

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
        <select id="sfWalletCurrency" aria-label="Wallet display currency"></select>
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
      saved = localStorage.getItem("sf_wallet_display_currency") || preferred;
    } catch (_) {}

    if (!currencies.includes(saved)) saved = preferred;
    if (!currencies.includes(saved)) saved = "USD";

    select.value = saved;

    if (!select.dataset.bound) {
      select.dataset.bound = "1";

      select.addEventListener("change",() => {
        applyCurrency(select.value);
      });
    }

    applyCurrency(saved);
  };

  const previousRender = SF.wallet.render;

  if (typeof previousRender !== "function") {
    console.warn("Wallet currency: original wallet renderer was not ready.");
    return;
  }

  SF.wallet.render = async function (...args) {
    const result = await previousRender.apply(this,args);

    try {
      if (!SF.currentUser || typeof SF.getClient !== "function") {
        return result;
      }

      const profile = SF.profile || {};
      const db = SF.getClient();

      const [walletResult,historyResult] = await Promise.all([
        db.from("sf_usd_wallets")
          .select("available_usd,reserved_usd,total_earned_usd,total_withdrawn_usd")
          .eq("user_id",SF.currentUser.id)
          .maybeSingle(),

        db.from("sf_usd_wallet_transactions")
          .select("transaction_type,amount_usd,description,created_at")
          .eq("user_id",SF.currentUser.id)
          .order("created_at",{ascending:false})
          .limit(10)
      ]);

      if (walletResult.error) throw walletResult.error;
      if (historyResult.error) throw historyResult.error;

      if (!walletResult.data) return result;

      walletSnapshot = {
        wallet:walletResult.data,
        transactions:historyResult.data || []
      };

      await readRates();

      const preferred = countryCurrency(profile.country);
      buildCurrencySelector(preferred);

    } catch (error) {
      console.warn("Wallet currency display unavailable:",error);
    }

    return result;
  };

  const style = document.createElement("style");

  style.textContent = `
    .sf-wallet-currency-control {
      display:flex;
      flex-direction:column;
      gap:5px;
      margin-top:8px;
      color:#aebed1;
      font-size:10px;
      font-weight:700;
    }

    .sf-wallet-currency-control select {
      width:100%;
      max-width:210px;
      min-height:35px;
      padding:7px 10px;
      border:1px solid #d9e2ec;
      border-radius:8px;
      background:#fff;
      color:#203b60;
      font-size:11px;
      font-weight:800;
    }

    .sf-wallet-fade-out {
      opacity:0;
      transform:translateY(3px);
      transition:opacity .16s ease,transform .16s ease;
    }

    .sf-wallet-fade-in {
      opacity:1;
      transform:translateY(0);
      transition:opacity .25s ease,transform .25s ease;
    }

    .sf-wallet-main strong,
    .sf-wallet-stats strong,
    .sf-wallet-transaction > strong,
    #sfDashWalletValue {
      font-variant-numeric:tabular-nums;
    }

    @media(prefers-reduced-motion:reduce) {
      .sf-wallet-fade-in,
      .sf-wallet-fade-out {
        transition:none;
        transform:none;
      }
    }

    @media(max-width:600px) {
      .sf-wallet-currency-control {
        width:100%;
      }

      .sf-wallet-currency-control select {
        max-width:100%;
      }
    }
  `;

  document.head.appendChild(style);

})();

