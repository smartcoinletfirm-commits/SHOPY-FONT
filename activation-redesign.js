/* =========================================
   SHOPY FONT — ACTIVATION REDESIGN
   Emerald Energy Orb + Local Currency Prices
   Preserves existing payment-routing handlers
========================================= */

(() => {
  "use strict";

  window.SF = window.SF || {};

  document.addEventListener("DOMContentLoaded", async () => {
    const SF = window.SF;

    const workspace =
      document.getElementById("activationWorkspace");

    const form =
      document.getElementById("activationForm");

    const countrySelect =
      document.getElementById("activationCountry");

    const levelInput =
      document.getElementById("activationLevel");

    const message =
      document.getElementById("activationMessage");

    if (!workspace || !form || !countrySelect || !levelInput) {
      console.warn("SHOPY FONT activation elements not found.");
      return;
    }

    /* =====================================
       PACKAGE CONFIGURATION
    ===================================== */

    const packages = [
      { level: 1, name: "Starter", priceKES: 500 },
      { level: 2, name: "Growth", priceKES: 1005 },
      { level: 3, name: "Professional", priceKES: 2000 },
      { level: 4, name: "Elite", priceKES: 4500 }
    ];

    SF.PACKAGE_PRICES = {
      1: 500,
      2: 1005,
      3: 2000,
      4: 4500
    };

    SF.PACKAGE_NAMES = {
      1: "Starter",
      2: "Growth",
      3: "Professional",
      4: "Elite"
    };

    /* Community Building is Kenya only */
    SF.COMMUNITY_COUNTRIES = ["Kenya"];

    /* =====================================
       COUNTRY AND CURRENCY MAPPING
    ===================================== */

    const countryCurrencies = {
      "kenya": "KES",
      "nigeria": "NGN",
      "ghana": "GHS",
      "uganda": "UGX",
      "tanzania": "TZS",
      "united republic of tanzania": "TZS",
      "rwanda": "RWF",
      "south africa": "ZAR",
      "zambia": "ZMW",
      "malawi": "MWK",
      "ethiopia": "ETB",
      "morocco": "MAD"
    };

    const currencyDecimals = {
      KES: 0,
      NGN: 0,
      GHS: 2,
      UGX: 0,
      TZS: 0,
      RWF: 0,
      ZAR: 2,
      ZMW: 2,
      MWK: 0,
      ETB: 2,
      MAD: 2
    };

    let exchangeRates = {
      USD: 1
    };

    let ratesLoaded = false;

    /* =====================================
       MESSAGE HELPER
    ===================================== */

    const showMessage = (text, isError = true) => {
      if (!message) return;

      message.textContent = text;
      message.style.color = isError ? "#b42318" : "#16834b";
      message.classList.remove("hidden");
    };

    /* =====================================
       LOAD ACTIVE EXCHANGE RATES
       Rates are stored as local currency
       units per one USD.
    ===================================== */

    async function loadExchangeRates() {
      try {
        if (typeof SF.getClient !== "function") {
          throw new Error("Supabase client is not ready.");
        }

        const db = SF.getClient();

        const { data, error } = await db
          .from("sf_currency_rates")
          .select("currency_code, exchange_rate_per_usd")
          .eq("is_active", true);

        if (error) throw error;

        const freshRates = {
          USD: 1
        };

        (data || []).forEach(row => {
          const code = String(row.currency_code || "")
            .trim()
            .toUpperCase();

          const rate = Number(row.exchange_rate_per_usd);

          if (code && Number.isFinite(rate) && rate > 0) {
            freshRates[code] = rate;
          }
        });

        /*
          Use the platform's existing USD/KES setting
          only if the active KES rate is missing.
        */
        if (!freshRates.KES) {
          freshRates.KES = 123;
        }

        exchangeRates = freshRates;
        ratesLoaded = true;

        console.info(
          "SHOPY FONT activation currency rates loaded:",
          Object.keys(exchangeRates)
        );

      } catch (error) {
        console.error(
          "Could not load activation currency rates:",
          error
        );

        ratesLoaded = false;
      }
    }

    /* =====================================
       PRICE FORMATTING
    ===================================== */

    function getCountryCurrency(country) {
      const key = String(country || "")
        .trim()
        .toLowerCase();

      return countryCurrencies[key] || null;
    }

    function formatLocalAmount(amount, currency) {
      const decimals =
        currencyDecimals[currency] ?? 2;

      const formatted = new Intl.NumberFormat("en", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(amount);

      return currency + " " + formatted;
    }

    function getLocalPackagePrice(priceKES, country) {
      const currency = getCountryCurrency(country);

      if (!currency) {
        return {
          available: false,
          display: "Local currency not configured"
        };
      }

      if (!ratesLoaded) {
        return {
          available: false,
          display: "Currency rate unavailable"
        };
      }

      const kesRate = Number(exchangeRates.KES);
      const localRate = Number(exchangeRates[currency]);

      if (
        !Number.isFinite(kesRate) ||
        kesRate <= 0 ||
        !Number.isFinite(localRate) ||
        localRate <= 0
      ) {
        return {
          available: false,
          display: "Currency rate unavailable"
        };
      }

      /*
        Convert KES base price to USD using the KES/USD
        rate, then convert USD to the member's currency.
      */
      const usdAmount = Number(priceKES) / kesRate;
      const localAmount = usdAmount * localRate;

      if (!Number.isFinite(localAmount) || localAmount <= 0) {
        return {
          available: false,
          display: "Currency conversion unavailable"
        };
      }

      return {
        available: true,
        currency,
        amount: localAmount,
        display: formatLocalAmount(localAmount, currency)
      };
    }

    /* =====================================
       LOAD MEMBER PROFILE
    ===================================== */

    let profile = SF.profile || null;

    try {
      if (typeof SF.loadProfile === "function") {
        profile = await SF.loadProfile() || profile;
      }
    } catch (error) {
      console.warn("Could not load member profile:", error);
    }

    const savedCountry =
      String(profile?.country || "").trim();

    const savedName =
      String(profile?.full_name || "").trim();

    const savedPhone =
      String(profile?.phone || "").trim();

    if (!savedCountry) {
      showMessage(
        "We could not find your saved country. Please contact support."
      );
      return;
    }

    /* =====================================
       USE THE COUNTRY FROM SIGNUP
    ===================================== */

    if (
      ![...countrySelect.options]
        .some(option => option.value === savedCountry)
    ) {
      countrySelect.add(
        new Option(savedCountry, savedCountry)
      );
    }

    countrySelect.value = savedCountry;

    const nameInput =
      form.querySelector('[name="full_name"]');

    const phoneInput =
      form.querySelector('[name="phone"]');

    const formCountry =
      form.querySelector('[name="country"]');

    if (nameInput) {
      nameInput.value = savedName;
      nameInput.required = false;
    }

    if (phoneInput) {
      phoneInput.value = savedPhone;
      phoneInput.required = false;
    }

    if (formCountry) {
      formCountry.value = savedCountry;
      formCountry.required = false;
    }

    /* Hide old registration details without
       removing the existing submit handler. */

    const registrationCard =
      document.getElementById("sfRegistrationDetails");

    if (registrationCard) {
      registrationCard.style.display = "none";
    }

    /* =====================================
       PAYMENT PROOF AT THE TOP
    ===================================== */

    const proofEntry =
      document.getElementById("sfPaymentProofEntry");

    if (proofEntry) {
      workspace.insertBefore(
        proofEntry,
        workspace.firstChild
      );
    }

    /* Remove old community selection workspace */

    document.getElementById(
      "communityRequestWorkspace"
    )?.classList.add("hidden");

    /* Remove old progress and intro sections */

    workspace.querySelector(".sf-progress")?.remove();
    workspace.querySelector(".sf-package-intro")?.remove();

    /* =====================================
       CLEAN ACTIVATION HEADING
    ===================================== */

    const heading =
      workspace.querySelector(".sf-activation-heading");

    if (heading) {
      heading.innerHTML = `
        <span class="sf-kicker">SHOPY FONT MEMBERSHIP</span>
        <h2>Choose your package</h2>
        <p>Select a package to continue to secure payment.</p>
      `;
    }

    /* =====================================
       ADD EMERALD ENERGY ORBS
    ===================================== */

    workspace.querySelectorAll(".sf-level-card")
      .forEach(card => {
        card.querySelector(".sf-liquid-tube")?.remove();

        if (card.querySelector(".sf-energy-orb")) {
          return;
        }

        const orb = document.createElement("div");
        orb.className = "sf-energy-orb";
        orb.setAttribute("aria-hidden", "true");

        const glow = document.createElement("span");
        orb.appendChild(glow);

        const title = card.querySelector("h3");

        if (title) {
          title.insertAdjacentElement("beforebegin", orb);
        } else {
          card.prepend(orb);
        }
      });

    /* =====================================
       DISPLAY PACKAGE PRICES
    ===================================== */

    function updatePackagePrices() {
      packages.forEach(item => {
        const button = workspace.querySelector(
          `[data-select-level="${item.level}"]`
        );

        const card = button?.closest(".sf-level-card");

        if (!card) return;

        const priceElement =
          card.querySelector(".sf-price-main");

        const label =
          card.querySelector(".sf-level-label");

        if (label) {
          label.textContent = item.name.toUpperCase();
        }

        if (!priceElement) return;

        const note = (() => {
          let element = card.querySelector(
            ".sf-local-price-note"
          );

          if (!element) {
            element = document.createElement("small");
            element.className = "sf-local-price-note";
            priceElement.insertAdjacentElement(
              "afterend",
              element
            );
          }

          return element;
        })();

        if (savedCountry.toLowerCase() === "kenya") {
          priceElement.textContent =
            "KES " + item.priceKES.toLocaleString("en-KE");

          priceElement.classList.remove(
            "sf-local-price-unavailable"
          );

          note.textContent = "Kenya package price";
          return;
        }

        const localPrice = getLocalPackagePrice(
          item.priceKES,
          savedCountry
        );

        if (localPrice.available) {
          priceElement.textContent = localPrice.display;

          priceElement.classList.remove(
            "sf-local-price-unavailable"
          );

          note.textContent =
            "Estimated local equivalent";
        } else {
          priceElement.textContent = localPrice.display;

          priceElement.classList.add(
            "sf-local-price-unavailable"
          );

          note.textContent =
            "Please check the final amount at checkout";
        }
      });
    }

    /* Load rates before displaying international prices */

    await loadExchangeRates();
    updatePackagePrices();

    /* =====================================
       COMMUNITY BUILDING — KENYA ONLY
    ===================================== */

    const communityButton =
      document.getElementById("communityStartButton");

    const communityCard =
      communityButton?.closest(".sf-level-card");

    if (communityCard) {
      communityCard.style.display =
        savedCountry.toLowerCase() === "kenya"
          ? ""
          : "none";

      const communityPrice =
        communityCard.querySelector(".sf-price-main");

      const communityDescription =
        communityCard.querySelector(".sf-level-description");

      if (communityPrice) {
        communityPrice.textContent = "KES 200";
      }

      if (communityDescription) {
        communityDescription.textContent =
          "Community Building membership.";
      }

      communityCard
        .querySelectorAll(".sf-currency-row")
        .forEach(row => row.remove());
    }

    /* =====================================
       PACKAGE BUTTON HANDLING
       Existing activation submit handler
       remains responsible for recording
       the request and redirecting to payment.
    ===================================== */

    document.addEventListener("click", event => {
      const button = event.target.closest(
        "[data-select-level]"
      );

      if (!button || !workspace.contains(button)) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      const level = Number(button.dataset.selectLevel);

      if (!packages.some(item => item.level === level)) {
        return;
      }

      if (!SF.currentUser) {
        showMessage(
          "Please sign in again before activating your membership."
        );
        return;
      }

      if (!savedName || !savedPhone) {
        showMessage(
          "Your saved profile is missing your name or phone number. Please contact support."
        );
        return;
      }

      const paymentLink =
        SF.getPaymentLink(savedCountry, level);

      if (!paymentLink) {
        showMessage(
          "The payment link for this package is not available yet."
        );
        return;
      }

      levelInput.value = String(level);

      if (nameInput) nameInput.value = savedName;
      if (phoneInput) phoneInput.value = savedPhone;
      if (formCountry) formCountry.value = savedCountry;

      countrySelect.value = savedCountry;

      button.disabled = true;
      button.textContent = "Preparing payment...";

      form.requestSubmit();
    }, true);

    /* =====================================
       COMMUNITY PAYMENT
    ===================================== */

    communityButton?.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();

      if (savedCountry.toLowerCase() !== "kenya") {
        showMessage(
          "Community Building is currently available in Kenya only."
        );
        return;
      }

      const communityLink =
        SF.PAYMENT_LINKS?.Community;

      if (!communityLink) {
        showMessage(
          "Community payment link is not available."
        );
        return;
      }

      window.location.assign(communityLink);
    }, true);

    console.info(
      "SHOPY FONT activation redesign initialized."
    );
  });
})();
