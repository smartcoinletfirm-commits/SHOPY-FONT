
/* =====================================================
   SHOPY FONT — SIMPLIFIED INTERNATIONAL WITHDRAWALS
   Three fields: Phone, Provider, Amount
   Automatic country and currency detection
   Existing secure RPC and wallet reservation preserved
===================================================== */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;

  const MINIMUM_USD = 5;
  const MINIMUM_KES = 750;

  let withdrawalCountry = null;
  let profilePhone = "";
  let selectedRate = null;
  let submitting = false;

  /* =====================================================
     STYLES
  ===================================================== */

  function addStyles() {
    if (document.getElementById("sfWithdrawalPopupStyles")) return;

    const style = document.createElement("style");
    style.id = "sfWithdrawalPopupStyles";

    style.textContent = `
      #withdrawalSection .sf-withdraw-form {
        display: grid;
        gap: 13px;
        max-width: 480px;
      }

      #withdrawalSection .sf-withdraw-form label {
        display: block;
        font-size: 13px;
        font-weight: 700;
        color: #334155;
        margin-bottom: -7px;
      }

      #withdrawalSection .sf-withdraw-form input,
      #withdrawalSection .sf-withdraw-form select {
        width: 100%;
        box-sizing: border-box;
        min-height: 48px;
        padding: 12px 14px;
        border: 1px solid #dbe2ea;
        border-radius: 12px;
        background: #f8fafc;
        color: #0f172a;
        font-size: 15px;
        outline: none;
      }

      #withdrawalSection .sf-withdraw-form input:focus,
      #withdrawalSection .sf-withdraw-form select:focus {
        border-color: #2563eb;
        background: #fff;
      }

      #withdrawalSection .sf-withdraw-estimate {
        padding: 12px;
        border-radius: 12px;
        background: #eff6ff;
        color: #1e40af;
        font-size: 13px;
        font-weight: 600;
      }

      #withdrawalSection .sf-withdraw-note {
        color: #64748b;
        font-size: 12px;
        line-height: 1.6;
      }

      #withdrawalSection #withdrawSubmitButton {
        width: 100%;
        min-height: 48px;
        border: 0;
        border-radius: 13px;
        background: #172554;
        color: white;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }

      #withdrawalSection #withdrawSubmitButton:disabled {
        opacity: .6;
        cursor: wait;
      }

      .sf-wp-overlay {
        position: fixed;
        inset: 0;
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(8,15,30,.78);
        backdrop-filter: blur(5px);
      }

      .sf-wp-loading-content {
        color: white;
        text-align: center;
        max-width: 300px;
      }

      .sf-wp-loading-content h3 {
        margin: 0 0 8px;
        font-size: 19px;
        color: white;
      }

      .sf-wp-loading-content p {
        margin: 0;
        color: #dbeafe;
        font-size: 13px;
        line-height: 1.6;
      }

      .sf-wp-spinner {
        width: 48px;
        height: 48px;
        border: 4px solid #dceee7;
        border-top-color: #2563eb;
        border-radius: 50%;
        animation: sfWpSpin .8s linear infinite;
        margin: 0 auto 20px;
      }

      .sf-wp-card {
        width: 100%;
        max-width: 390px;
        background: white;
        border-radius: 22px;
        overflow: hidden;
        text-align: center;
        box-shadow: 0 20px 70px rgba(0,0,0,.3);
        animation: sfWpAppear .3s ease;
      }

      .sf-wp-image {
        width: 100%;
        display: block;
        max-height: 430px;
        object-fit: contain;
        background: #f3f4f6;
      }

      .sf-wp-body {
        padding: 22px;
      }

      .sf-wp-body h2 {
        color: #064e3b;
        font-size: 20px;
        margin: 0 0 10px;
      }

      .sf-wp-body p {
        color: #475569;
        font-size: 14px;
        line-height: 1.6;
        margin: 0 0 20px;
        white-space: pre-wrap;
      }

      .sf-wp-close {
        width: 100%;
        border: 0;
        border-radius: 12px;
        background: #172554;
        color: white;
        padding: 14px;
        font-weight: 700;
        font-size: 15px;
        cursor: pointer;
      }

      @keyframes sfWpSpin {
        to { transform: rotate(360deg); }
      }

      @keyframes sfWpAppear {
        from {
          opacity: 0;
          transform: translateY(12px) scale(.97);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* =====================================================
     MESSAGES
  ===================================================== */

  function setMessage(message, success = false) {
    const holder = document.getElementById("withdrawMessage");
    if (!holder) return;

    holder.textContent = message;
    holder.style.color = success ? "#047857" : "#dc2626";
    holder.style.fontWeight = "600";
  }

  /* =====================================================
     LOADING OVERLAY
  ===================================================== */

  function hideOverlay() {
    document.getElementById("sfWithdrawalOverlay")?.remove();
  }

  function showLoading() {
    hideOverlay();

    const overlay = document.createElement("div");
    overlay.id = "sfWithdrawalOverlay";
    overlay.className = "sf-wp-overlay";

    const content = document.createElement("div");
    content.className = "sf-wp-loading-content";

    const spinner = document.createElement("div");
    spinner.className = "sf-wp-spinner";

    const heading = document.createElement("h3");
    heading.textContent = "Please wait...";

    const paragraph = document.createElement("p");
    paragraph.textContent =
      "Your withdrawal request is being submitted securely.";

    content.append(spinner, heading, paragraph);
    overlay.appendChild(content);
    document.body.appendChild(overlay);
  }

  /* =====================================================
     PERSONAL NOTIFICATION
  ===================================================== */

  function showNotification(notification) {
    if (!notification || !notification.image_url) return;

    let imageUrl;

    try {
      imageUrl = new URL(
        notification.image_url,
        window.location.href
      );

      if (!["https:", "http:"].includes(imageUrl.protocol)) {
        return;
      }
    } catch (error) {
      console.error("Invalid notification image URL:", error);
      return;
    }

    hideOverlay();

    const overlay = document.createElement("div");
    overlay.id = "sfWithdrawalOverlay";
    overlay.className = "sf-wp-overlay";

    const card = document.createElement("div");
    card.className = "sf-wp-card";

    const image = document.createElement("img");
    image.className = "sf-wp-image";
    image.src = imageUrl.href;
    image.alt = "SHOPY FONT notification";
    image.loading = "eager";

    const body = document.createElement("div");
    body.className = "sf-wp-body";

    const heading = document.createElement("h2");
    heading.textContent =
      notification.title || "SHOPY FONT Notification";

    const paragraph = document.createElement("p");
    paragraph.textContent =
      notification.message ||
      "You have a new notification from SHOPY FONT.";

    const closeButton = document.createElement("button");
    closeButton.className = "sf-wp-close";
    closeButton.type = "button";
    closeButton.textContent = "Continue";
    closeButton.addEventListener("click", hideOverlay);

    body.append(heading, paragraph, closeButton);
    card.append(image, body);
    overlay.appendChild(card);

    overlay.addEventListener("click", event => {
      if (event.target === overlay) hideOverlay();
    });

    document.body.appendChild(overlay);
  }

  /* =====================================================
     BUILD SIMPLE FORM
  ===================================================== */

  function buildWithdrawalForm() {
    const section = document.getElementById("withdrawalSection");
    if (!section) return;

    section.innerHTML = `
      <h2>Withdraw Funds</h2>

      <p id="sfWithdrawalCountryLabel"
         style="font-size:13px;color:#64748b">
        Detecting your country and currency...
      </p>

      <form id="withdrawalForm"
            class="sf-withdraw-form"
            onsubmit="return false;">

        <label for="withdrawPhone">
          Phone number
        </label>

        <input
          id="withdrawPhone"
          type="tel"
          inputmode="tel"
          maxlength="30"
          autocomplete="tel"
          placeholder="Enter payment phone number"
          required>

        <label for="withdrawMethod">
          Payment provider
        </label>

        <select id="withdrawMethod" required>
          <option value="">Choose provider</option>
          <option value="mpesa">M-Pesa</option>
          <option value="airtel_money">Airtel Money</option>
          <option value="mtn_momo">MTN Mobile Money</option>
          <option value="minipay">MiniPay</option>
          <option value="other">Other supported provider</option>
        </select>

        <label for="withdrawAmount">
          Amount (<span id="sfWithdrawCurrency">Local currency</span>)
        </label>

        <input
          id="withdrawAmount"
          type="number"
          min="0.01"
          step="0.01"
          inputmode="decimal"
          placeholder="Enter withdrawal amount"
          required>

        <div id="withdrawUsdEstimate"
             class="sf-withdraw-estimate">
          Estimated USD deduction: $0.00
        </div>

        <p class="sf-withdraw-note">
          Minimum withdrawal is KES 750 for Kenya.
          Other countries require at least $5 USD equivalent.
          Your wallet balance is maintained in USD.
        </p>

        <button
          class="btn"
          type="button"
          id="withdrawSubmitButton">
          Submit Withdrawal Request
        </button>

        <p id="withdrawMessage" role="status"></p>

      </form>
    `;

    const phoneInput = document.getElementById("withdrawPhone");

    if (phoneInput) {
      phoneInput.value = profilePhone || "";
    }
  }

  /* =====================================================
     LOAD MEMBER COUNTRY AND CURRENCY
  ===================================================== */

  async function loadWithdrawalCountry() {
    const db = SF.getClient();

    if (!db) throw new Error("Database connection unavailable.");

    const {
      data: authData,
      error: authError
    } = await db.auth.getUser();

    if (authError) throw authError;

    const user = authData?.user;

    if (!user) {
      throw new Error("Please sign in again.");
    }

    const {
      data: profile,
      error: profileError
    } = await db
      .from("profiles")
      .select("country,phone")
      .eq("id", user.id)
      .single();

    if (profileError) throw profileError;

    if (!profile?.country) {
      throw new Error("Your profile country is missing.");
    }

    profilePhone = profile.phone || "";

    const {
      data: countries,
      error: countryError
    } = await db
      .from("sf_withdrawal_countries")
      .select(
        "country_code,country_name,currency_code,currency_name,is_active"
      )
      .eq("is_active", true);

    if (countryError) throw countryError;

    const {
      data: rates,
      error: rateError
    } = await db
      .from("sf_currency_rates")
      .select("currency_code,exchange_rate_per_usd")
      .eq("is_active", true);

    if (rateError) throw rateError;

    const profileCountry = String(profile.country)
      .trim()
      .toLowerCase();

    const country = (countries || []).find(item => {
      return (
        String(item.country_name).trim().toLowerCase() === profileCountry ||
        String(item.country_code).trim().toLowerCase() === profileCountry
      );
    });

    if (!country) {
      throw new Error(
        "Withdrawals are not currently available for your profile country."
      );
    }

    const rate = (rates || []).find(item =>
      String(item.currency_code).toUpperCase() ===
      String(country.currency_code).toUpperCase()
    );

    const exchangeRate = Number(rate?.exchange_rate_per_usd);

    if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      throw new Error(
        "The withdrawal exchange rate for your country is unavailable."
      );
    }

    withdrawalCountry = country;

    selectedRate = {
      rate: exchangeRate,
      currency_code: country.currency_code,
      currency_name: country.currency_name,
      country_code: country.country_code,
      country_name: country.country_name
    };

    const countryLabel =
      document.getElementById("sfWithdrawalCountryLabel");

    const currencyLabel =
      document.getElementById("sfWithdrawCurrency");

    if (countryLabel) {
      countryLabel.textContent =
        country.country_name + " · " +
        country.currency_code;
    }

    if (currencyLabel) {
      currencyLabel.textContent = country.currency_code;
    }

    const amountInput =
      document.getElementById("withdrawAmount");

    if (amountInput) {
      amountInput.placeholder =
        "Enter amount in " + country.currency_code;
    }

    const phoneInput =
      document.getElementById("withdrawPhone");

    if (phoneInput) {
      phoneInput.value = profilePhone;
    }

    updateUsdEstimate();
  }

  /* =====================================================
     MINIMUM LOCAL AMOUNT
  ===================================================== */

  function getMinimumLocalAmount() {
    if (!selectedRate) return Infinity;

    const fiveUsdEquivalent = MINIMUM_USD * selectedRate.rate;

    if (
      String(selectedRate.currency_code).toUpperCase() === "KES"
    ) {
      return Math.max(MINIMUM_KES, fiveUsdEquivalent);
    }

    return fiveUsdEquivalent;
  }

  /* =====================================================
     USD ESTIMATE
  ===================================================== */

  function updateUsdEstimate() {
    const amountInput =
      document.getElementById("withdrawAmount");

    const estimate =
      document.getElementById("withdrawUsdEstimate");

    if (!estimate) return;

    const amount = Number(amountInput?.value);

    if (
      !selectedRate ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      estimate.textContent = "Estimated USD deduction: $0.00";
      return;
    }

    const usd = amount / selectedRate.rate;
    const minimum = getMinimumLocalAmount();

    estimate.textContent =
      "Estimated USD deduction: $" + usd.toFixed(2);

    if (amount < minimum) {
      estimate.textContent +=
        " — Minimum: " +
        selectedRate.currency_code + " " +
        minimum.toFixed(2);
    }
  }

  /* =====================================================
     SUBMIT WITHDRAWAL
  ===================================================== */

  SF.submitWithdrawal = async function () {
    if (submitting) return;

    const amountInput =
      document.getElementById("withdrawAmount");

    const phoneInput =
      document.getElementById("withdrawPhone");

    const methodSelect =
      document.getElementById("withdrawMethod");

    const button =
      document.getElementById("withdrawSubmitButton");

    if (!selectedRate || !withdrawalCountry) {
      setMessage(
        "Your country and currency could not be detected. Please refresh and try again."
      );
      return;
    }

    const amountLocal = Number(amountInput?.value);
    const phone = phoneInput?.value?.trim() || "";
    const payoutMethod = methodSelect?.value || "";

    if (
      !Number.isFinite(amountLocal) ||
      amountLocal <= 0
    ) {
      setMessage("Enter a valid withdrawal amount.");
      return;
    }

    if (amountLocal < getMinimumLocalAmount()) {
      setMessage(
        "Minimum withdrawal is " +
        selectedRate.currency_code + " " +
        getMinimumLocalAmount().toFixed(2) + "."
      );
      return;
    }

    if (!/^[0-9+()\s.-]{5,30}$/.test(phone)) {
      setMessage("Enter a valid phone number.");
      return;
    }

    const supportedProviders = [
      "mpesa",
      "airtel_money",
      "mtn_momo",
      "minipay",
      "other"
    ];

    if (!supportedProviders.includes(payoutMethod)) {
      setMessage("Please select a supported payment provider.");
      return;
    }

    const amountUsd = Number(
      (amountLocal / selectedRate.rate).toFixed(2)
    );

    if (amountUsd < MINIMUM_USD) {
      setMessage("Minimum withdrawal is $5 USD equivalent.");
      return;
    }

    submitting = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Submitting...";
    }

    setMessage("");

    addStyles();
    showLoading();

    let submittedSuccessfully = false;

    try {
      const db = SF.getClient();

      const { error } = await db.rpc(
        "sf_request_international_withdrawal",
        {
          p_amount_local: amountLocal,
          p_country_code: withdrawalCountry.country_code,
          p_payout_method: payoutMethod,
          p_destination_details: phone,
          p_destination_account_name: null
        }
      );

      if (error) throw error;

      submittedSuccessfully = true;

      hideOverlay();

      setMessage(
        "Your withdrawal request has been submitted successfully.",
        true
      );

      if (amountInput) amountInput.value = "";

      updateUsdEstimate();

    } catch (error) {
      console.error("Withdrawal submission error:", error);

      hideOverlay();

      setMessage(
        error.message || "Failed to submit withdrawal request."
      );

    } finally {
      submitting = false;

      if (button) {
        button.disabled = false;
        button.textContent = "Submit Withdrawal Request";
      }
    }

    /* PERSONAL NOTIFICATION AFTER 8 SECONDS */

    if (!submittedSuccessfully) return;

    window.setTimeout(async function () {
      try {
        const db = SF.getClient();

        const { data, error } = await db.rpc(
          "sf_claim_withdrawal_popup",
          {
            p_amount: amountUsd
          }
        );

        if (error) {
          console.error(
            "Withdrawal notification error:",
            error
          );
          return;
        }

        if (data && data.length > 0) {
          showNotification(data[0]);
        }

      } catch (error) {
        console.error(
          "Could not load withdrawal notification:",
          error
        );
      }
    }, 8000);
  };

  /* =====================================================
     EVENTS
  ===================================================== */

  document.addEventListener("input", event => {
    if (event.target?.id === "withdrawAmount") {
      updateUsdEstimate();
    }
  });

  document.addEventListener("click", event => {
    if (event.target?.closest("#withdrawSubmitButton")) {
      SF.submitWithdrawal();
    }
  });

  /* =====================================================
     INITIALIZE
  ===================================================== */

  async function initialize() {
    addStyles();
    buildWithdrawalForm();

    try {
      await loadWithdrawalCountry();
    } catch (error) {
      console.error("Withdrawal initialization error:", error);

      const label =
        document.getElementById("sfWithdrawalCountryLabel");

      if (label) {
        label.textContent =
          error.message || "Could not load withdrawal settings.";
        label.style.color = "#dc2626";
      }

      
      setMessage(
        error.message || "Could not initialize withdrawals."
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }

  console.log(
    "SHOPY FONT simplified withdrawal system loaded."
  );

})();

