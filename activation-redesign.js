
/* =========================================
   SHOPY FONT — ACTIVATION REDESIGN
   Keeps the existing payment-routing handlers
========================================= */

(() => {
  "use strict";

  window.SF = window.SF || {};

  document.addEventListener("DOMContentLoaded", async () => {
    const SF = window.SF;
    const workspace = document.getElementById("activationWorkspace");
    const form = document.getElementById("activationForm");
    const countrySelect = document.getElementById("activationCountry");
    const levelInput = document.getElementById("activationLevel");
    const message = document.getElementById("activationMessage");

    if (!workspace || !form || !countrySelect || !levelInput) return;

    const packages = [
      { level: 1, name: "Starter", price: 500 },
      { level: 2, name: "Growth", price: 1005 },
      { level: 3, name: "Professional", price: 2000 },
      { level: 4, name: "Elite", price: 4500 }
    ];

    // Use the corrected package prices throughout the existing flow.
    SF.PACKAGE_PRICES = {
      1: 500,
      2: 1005,
      3: 2000,
      4: 4500
    };

    SF.COMMUNITY_COUNTRIES = ["Kenya"];

    const showMessage = (text, isError = true) => {
      if (!message) return;
      message.textContent = text;
      message.style.color = isError ? "#b42318" : "#16834b";
      message.classList.remove("hidden");
    };

    // Load the signed-in member's saved profile.
    let profile = SF.profile || null;

    try {
      if (typeof SF.loadProfile === "function") {
        profile = await SF.loadProfile() || profile;
      }
    } catch (error) {
      console.warn("Could not load member profile:", error);
    }

    const savedCountry = String(profile?.country || "").trim();
    const savedName = String(profile?.full_name || "").trim();
    const savedPhone = String(profile?.phone || "").trim();

    if (!savedCountry) {
      showMessage("We could not find your saved country. Please contact support.");
      return;
    }

    // Reuse the signup country; do not ask the member to select it again.
    if (![...countrySelect.options].some(option => option.value === savedCountry)) {
      countrySelect.add(new Option(savedCountry, savedCountry));
    }
    countrySelect.value = savedCountry;

    const nameInput = form.querySelector('[name="full_name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const formCountry = form.querySelector('[name="country"]');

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

    // Hide the old registration form without removing its submit handler.
    const registrationCard = document.getElementById("sfRegistrationDetails");
    if (registrationCard) registrationCard.style.display = "none";

    // Move payment proof to the top of the activation workspace.
    const proofEntry = document.getElementById("sfPaymentProofEntry");
    if (proofEntry) {
      workspace.insertBefore(proofEntry, workspace.firstChild);
    }

    // Remove the old country-selection community workspace.
    document.getElementById("communityRequestWorkspace")?.classList.add("hidden");

    // Hide the outdated activation instructions and progress display.
    workspace.querySelector(".sf-progress")?.remove();
    workspace.querySelector(".sf-package-intro")?.remove();

    const heading = workspace.querySelector(".sf-activation-heading");
    if (heading) {
      heading.innerHTML = `
        <span class="sf-kicker">SHOPY FONT MEMBERSHIP</span>
        <h2>Choose your package</h2>
        <p>Select a package to continue to secure payment.</p>
      `;
    }

    // Add a glass test tube to each package card.
    workspace.querySelectorAll(".sf-level-card").forEach(card => {
      if (card.querySelector(".sf-liquid-tube")) return;

      const tube = document.createElement("div");
      tube.className = "sf-liquid-tube";
      tube.setAttribute("aria-hidden", "true");

      const liquid = document.createElement("div");
      liquid.className = "sf-liquid-fill";
      tube.appendChild(liquid);

      const title = card.querySelector("h3");
      if (title) title.insertAdjacentElement("beforebegin", tube);
      else card.prepend(tube);
    });

    // Update standard package labels and prices.
    packages.forEach(item => {
      const button = workspace.querySelector(
        `[data-select-level="${item.level}"]`
      );
      const card = button?.closest(".sf-level-card");
      if (!card) return;

      const price = card.querySelector(".sf-price-main");
      const label = card.querySelector(".sf-level-label");

      if (label) label.textContent = item.name.toUpperCase();
      if (price) {
        price.textContent = savedCountry === "Kenya"
          ? `KES ${item.price.toLocaleString("en-KE")}`
          : "Price at checkout";
      }
    });

    // Community Building is available to Kenya only.
    const communityButton = document.getElementById("communityStartButton");
    const communityCard = communityButton?.closest(".sf-level-card");

    if (communityCard) {
      communityCard.style.display = savedCountry === "Kenya" ? "" : "none";

      const communityPrice = communityCard.querySelector(".sf-price-main");
      const communityDescription = communityCard.querySelector(".sf-level-description");

      if (communityPrice) communityPrice.textContent = "KES 200";
      if (communityDescription) {
        communityDescription.textContent = "Community Building membership.";
      }

      const communityCurrency = communityCard.querySelector(".sf-currency-row");
      if (communityCurrency) communityCurrency.remove();
    }

    // Intercept package clicks before the old selection listener.
    document.addEventListener("click", event => {
      const button = event.target.closest("[data-select-level]");
      if (!button || !workspace.contains(button)) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const level = Number(button.dataset.selectLevel);
      if (!packages.some(item => item.level === level)) return;

      if (!SF.currentUser) {
        showMessage("Please sign in again before activating your membership.");
        return;
      }

      if (!savedName || !savedPhone) {
        showMessage("Your saved profile is missing your name or phone number. Please contact support.");
        return;
      }

      const paymentLink = SF.getPaymentLink(savedCountry, level);
      if (!paymentLink) {
        showMessage("The payment link for this package is not available yet.");
        return;
      }

      levelInput.value = String(level);

      if (nameInput) nameInput.value = savedName;
      if (phoneInput) phoneInput.value = savedPhone;
      if (formCountry) formCountry.value = savedCountry;
      countrySelect.value = savedCountry;

      button.disabled = true;
      button.textContent = "Preparing payment...";

      // Trigger the existing activation submit handler.
      // It records the activation request and then redirects to payment.
      form.requestSubmit();
    }, true);

    // Community Building: Kenya only.
    communityButton?.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();

      if (savedCountry !== "Kenya") {
        showMessage("Community Building is currently available in Kenya only.");
        return;
      }

      if (!SF.PAYMENT_LINKS?.Community) {
        showMessage("Community payment link is not available.");
        return;
      }

      window.location.assign(SF.PAYMENT_LINKS.Community);
    }, true);

    // Keep the existing proof form and its submission logic intact.
    console.info("SHOPY FONT activation redesign initialized.");
  });
})();
