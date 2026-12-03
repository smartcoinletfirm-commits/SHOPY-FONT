
/* =====================================================
   SHOPY FONT — INTERNATIONAL WITHDRAWALS
   Country/currency loading, USD estimate, secure request,
   loading overlay and personal notification after 8 seconds.
   ===================================================== */

(function () {
  "use strict";

  window.SF = window.SF || {};

  const MINIMUM_USD = 5;
  let withdrawalCountries = [];
  let selectedRate = null;

  /* -----------------------------
     STYLES
  ----------------------------- */

  function addStyles() {
    if (document.getElementById("sfWithdrawalPopupStyles")) return;

    const style = document.createElement("style");
    style.id = "sfWithdrawalPopupStyles";

    style.textContent = `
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

      .sf-wp-card {
        width: 100%;
        max-width: 390px;
        background: #fff;
        border-radius: 22px;
        overflow: hidden;
        text-align: center;
        box-shadow: 0 20px 70px rgba(0,0,0,.3);
        animation: sfWpAppear .3s ease;
      }

      .sf-wp-spinner {
        width: 48px;
        height: 48px;
        border: 4px solid #dceee7;
        border-top-color: #059669;
        border-radius: 50%;
        animation: sfWpSpin .8s linear infinite;
        margin: 0 auto 20px;
      }

      .sf-wp-loading-content {
        color: white;
        text-align: center;
        max-width: 300px;
      }

      .sf-wp-loading-content h3 {
        margin: 0 0 8px;
        font-size: 19px;
        color: #fff;
      }

      .sf-wp-loading-content p {
        margin: 0;
        color: #dbeafe;
        font-size: 13px;
        line-height: 1.6;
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
        background: #059669;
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

  /* -----------------------------
     LOADING OVERLAY
  ----------------------------- */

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
      "Your withdrawal request is being submitted securely. Please do not close this page.";

    content.append(spinner, heading, paragraph);
    overlay.appendChild(content);
    document.body.appendChild(overlay);
  }

  /* -----------------------------
     PERSONAL NOTIFICATION
  ----------------------------- */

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

  /* -----------------------------
     LOAD AVAILABLE COUNTRIES
  ----------------------------- */

  SF.loadWithdrawalCountries = async function () {
    const countrySelect =
      document.getElementById("withdrawCountry");

    const currencyInput =
      document.getElementById("withdrawCurrency");

    if (!countrySelect) return;

    countrySelect.innerHTML =
      '<option value="">Loading countries...</option>';

    try {
      const db = SF.getClient();

      const [countryResult, rateResult] = await Promise.all([
        db.from("sf_withdrawal_countries")
          .select("country_code,country_name,currency_code,currency_name,is_active")
          .eq("is_active", true)
          .order("country_name"),

        db.from("sf_currency_rates")
          .select("currency_code,rate")
          .eq("is_active", true)
      ]);

      if (countryResult.error) throw countryResult.error;
      if (rateResult.error) throw rateResult.error;

      const rates = new Map(
        (rateResult.data || []).map(rate => [
          String(rate.currency_code).toUpperCase(),
          Number(rate.rate)
        ])
      );

      withdrawalCountries = (countryResult.data || [])
        .filter(country => {
          const rate = rates.get(
            String(country.currency_code).toUpperCase()
          );

          return Number.isFinite(rate) && rate > 0;
        })
        .map(country => ({
          ...country,
          rate: rates.get(
            String(country.currency_code).toUpperCase()
          )
        }));

      countrySelect.innerHTML =
        '<option value="">Choose your country</option>';

      withdrawalCountries.forEach(country => {
        const option = document.createElement("option");
        option.value = country.country_code;
        option.textContent = country.country_name;
        countrySelect.appendChild(option);
      });

      if (!withdrawalCountries.length) {
        countrySelect.innerHTML =
          '<option value="">No withdrawal countries available</option>';
      }

      if (currencyInput) currencyInput.value = "";

      selectedRate = null;

    } catch (error) {
      console.error("Withdrawal countries error:", error);

      countrySelect.innerHTML =
        '<option value="">Could not load countries</option>';

      if (currencyInput) currencyInput.value = "";
    }
  };

  /* -----------------------------
     COUNTRY SELECTION
  ----------------------------- */

  function updateSelectedCountry() {
    const countrySelect =
      document.getElementById("withdrawCountry");

    const currencyInput =
      document.getElementById("withdrawCurrency");

    const country = withdrawalCountries.find(
      item => item.country_code === countrySelect?.value
    );

    selectedRate = country || null;

    if (currencyInput) {
      currencyInput.value = country
        ? country.currency_code + " — " + country.currency_name
        : "";
    }

    updateUsdEstimate();
  }

  /* -----------------------------
     USD ESTIMATE
  ----------------------------- */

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
      estimate.textContent = "Estimated USD: $0.00";
      return;
    }

    const usd = amount / selectedRate.rate;

    estimate.textContent =
      "Estimated USD deduction: $" + usd.toFixed(2);

    if (usd < MINIMUM_USD) {
      estimate.textContent +=
        " — Minimum withdrawal is $5.00.";
    }
  }

  /* -----------------------------
     INTERNATIONAL WITHDRAWAL
  ----------------------------- */

  SF.submitWithdrawal = async function () {
    const amountInput =
      document.getElementById("withdrawAmount");

    const countrySelect =
      document.getElementById("withdrawCountry");

    const methodSelect =
      document.getElementById("withdrawMethod");

    const accountNameInput =
      document.getElementById("withdrawAccountName");

    const detailsInput =
      document.getElementById("withdrawDestinationDetails");

    const message =
      document.getElementById("withdrawMessage");

    const button =
      document.getElementById("withdrawSubmitButton");

    if (!SF.currentUser) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Please sign in first."
      );
      return;
    }

    if (button?.disabled) return;

    const amountLocal = Number(amountInput?.value);
    const countryCode = countrySelect?.value || "";
    const payoutMethod = methodSelect?.value || "";
    const destinationDetails = detailsInput?.value?.trim() || "";
    const accountName = accountNameInput?.value?.trim() || "";

    const country = withdrawalCountries.find(
      item => item.country_code === countryCode
    );

    if (!country) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Please select an available destination country."
      );
      return;
    }

    if (!Number.isFinite(amountLocal) || amountLocal <= 0) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Enter a valid withdrawal amount."
      );
      return;
    }

    const amountUsd = amountLocal / country.rate;

    if (amountUsd < MINIMUM_USD) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "The minimum withdrawal is $5 USD equivalent."
      );
      return;
    }

    if (!["mobile_money", "bank", "minipay"].includes(payoutMethod)) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Please select a valid payout method."
      );
      return;
    }

    if (destinationDetails.length < 5) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Enter your correct payout details."
      );
      return;
    }

    if (destinationDetails.length > 300) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Your payout details are too long."
      );
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = "Submitting...";
    }

    if (message) message.textContent = "";

    addStyles();
    showLoading();

    let submittedSuccessfully = false;

    try {
      const db = SF.getClient();

      const { error } = await db.rpc(
        "sf_request_international_withdrawal",
        {
          p_amount_local: amountLocal,
          p_country_code: countryCode,
          p_payout_method: payoutMethod,
          p_destination_details: destinationDetails,
          p_destination_account_name: accountName || null
        }
      );

      if (error) throw error;

      submittedSuccessfully = true;

      SF.setDashboardMessage(
        "withdrawMessage",
        "Your international withdrawal request has been submitted successfully.",
        true
      );

      if (amountInput) amountInput.value = "";
      if (detailsInput) detailsInput.value = "";
      if (accountNameInput) accountNameInput.value = "";

      updateUsdEstimate();

    } catch (error) {
      console.error("International withdrawal error:", error);

      SF.setDashboardMessage(
        "withdrawMessage",
        error.message || "Failed to submit withdrawal request."
      );

    } finally {
      hideOverlay();

      if (button) {
        button.disabled = false;
        button.textContent = "Submit Withdrawal Request";
      }
    }

    /* -----------------------------
       PERSONAL POPUP AFTER 8 SECONDS
    ----------------------------- */

    if (!submittedSuccessfully) return;

    window.setTimeout(async function () {
      try {
        const db = SF.getClient();

        const { data, error } = await db.rpc(
          "sf_claim_withdrawal_popup",
          {
            p_amount: Number(amountUsd.toFixed(2))
          }
        );

        if (error) {
          console.error("Withdrawal notification error:", error);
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

  /* -----------------------------
     EVENT LISTENERS
  ----------------------------- */

  document.addEventListener("change", event => {
    if (event.target?.id === "withdrawCountry") {
      updateSelectedCountry();
    }
  });

  document.addEventListener("input", event => {
    if (event.target?.id === "withdrawAmount") {
      updateUsdEstimate();
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    addStyles();
    SF.loadWithdrawalCountries();
  });

  addStyles();

  console.log(
    "SHOPY FONT international withdrawal system loaded."
  );

})();
     
