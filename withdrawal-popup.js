
/* =====================================================
   SHOPY FONT — WITHDRAWAL LOADING & PERSONAL NOTIFICATION
   - Centered loading screen during submission
   - Personal admin-assigned image after 8 seconds
   - Popup appears only after successful withdrawal
   ===================================================== */

(function () {
  "use strict";

  if (!window.SF) {
    console.error("SHOPY FONT: SF is not available.");
    return;
  }

  /* -----------------------------
     CREATE STYLES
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
        background: rgba(8, 15, 30, .78);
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

  function hideOverlay() {
    document.getElementById("sfWithdrawalOverlay")?.remove();
  }

  /* -----------------------------
     SHOW PERSONAL NOTIFICATION
  ----------------------------- */

  function showNotification(notification) {
    if (!notification || !notification.image_url) return;

    let imageUrl;

    try {
      imageUrl = new URL(notification.image_url, window.location.href);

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
      notification.message || "You have a new notification from SHOPY FONT.";

    const closeButton = document.createElement("button");
    closeButton.className = "sf-wp-close";
    closeButton.type = "button";
    closeButton.textContent = "Continue";

    closeButton.addEventListener("click", hideOverlay);

    body.append(heading, paragraph, closeButton);
    card.append(image, body);
    overlay.appendChild(card);

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) hideOverlay();
    });

    document.body.appendChild(overlay);
  }

  /* -----------------------------
     REPLACE WITHDRAWAL HANDLER
  ----------------------------- */

  SF.submitWithdrawal = async function () {
    const amountInput =
      document.getElementById("withdrawAmount");

    const phoneInput =
      document.getElementById("withdrawPhone");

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

    const amount = Number(amountInput?.value);
    const phone = phoneInput?.value?.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Enter a valid withdrawal amount."
      );
      return;
    }

    if (!phone) {
      SF.setDashboardMessage(
        "withdrawMessage",
        "Enter your payment phone number."
      );
      return;
    }

    if (button?.disabled) return;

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
        "scf_request_withdrawal",
        {
          p_amount: amount,
          p_payment_phone: phone
        }
      );

      if (error) throw error;

      submittedSuccessfully = true;

      SF.setDashboardMessage(
        "withdrawMessage",
        "Your withdrawal request has been submitted successfully.",
        true
      );

      if (amountInput) amountInput.value = "";
      if (phoneInput) phoneInput.value = "";

    } catch (error) {
      console.error("Withdrawal request error:", error);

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
       WAIT 8 SECONDS AFTER SUCCESS
    ----------------------------- */

    if (!submittedSuccessfully) return;

    window.setTimeout(async function () {
      try {
        const db = SF.getClient();

        const { data, error } = await db.rpc(
          "sf_claim_withdrawal_popup",
          {
            p_amount: amount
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

  addStyles();

  console.log(
    "SHOPY FONT withdrawal notification system loaded."
  );

})();
      
