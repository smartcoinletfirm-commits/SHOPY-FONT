/* =====================================================
   SHOPY FONT — ACTIVATION STATUS CONTROLLER
   FIX:
   - Approved members see dashboard only.
   - Activation packages and registration are hidden.
   - Payment proof section is hidden after approval.
   - Correctly calls SF.memberDashboard.render().
   - Non-approved activation and payment-review flow preserved.
===================================================== */

window.SF = window.SF || {};

(() => {
  "use strict";

  const SF = window.SF;

  // Preserve the original dashboard loader before overriding it.
  const originalLoadDashboard = SF.loadDashboard;

  const $ = id => document.getElementById(id);

  function setVisible(id, visible) {
    const element = $(id);
    if (!element) return;

    element.classList.toggle("hidden", !visible);
    element.style.display = visible ? "" : "none";
  }

  function hideElement(id) {
    const element = $(id);
    if (!element) return;

    element.classList.add("hidden");
    element.style.setProperty("display", "none", "important");
  }

  function showElement(id) {
    const element = $(id);
    if (!element) return;

    element.classList.remove("hidden");
    element.style.removeProperty("display");
  }

  function hideReview() {
    hideElement("sfMembershipReview");
  }

  function hideActivationForApproved() {
    const workspace = $("activationWorkspace");
    const dashboard = $("approvedDashboard");

    if (!workspace || !dashboard) {
      console.error(
        "[SHOPY FONT] Activation or dashboard container missing."
      );
      return;
    }

    // Hide all activation content inside the workspace.
    // Keep only the approved member dashboard visible.
    Array.from(workspace.children).forEach(element => {
      if (element === dashboard) return;

      element.classList.add("hidden");
      element.style.setProperty("display", "none", "important");
    });

    // Hide payment and registration elements outside the workspace.
    [
      "sfPaymentProofEntry",
      "sfPaymentProofWorkspace",
      "sfMembershipReview",
      "sfRegistrationDetails",
      "activationMessage",
      "rejectedWorkspace",
      "communityRequestWorkspace"
    ].forEach(hideElement);

    // The parent must remain visible because the dashboard is inside it.
    workspace.classList.remove("hidden");
    workspace.style.removeProperty("display");

    dashboard.classList.remove("hidden");
    dashboard.style.removeProperty("display");

    // Ensure the approved dashboard itself is visible.
    dashboard.style.setProperty("visibility", "visible", "important");
  }

  function hideApprovedDashboard() {
    hideElement("approvedDashboard");
  }

  function showActivationWorkspace() {
    showElement("activationWorkspace");
    showElement("sfPaymentProofEntry");
  }

  function setText(id, value) {
    const element = $(id);

    if (element) {
      element.textContent =
        value == null || value === ""
          ? "—"
          : String(value);
    }
  }

  function escapeHTML(value) {
    if (typeof SF.escapeHtml === "function") {
      return SF.escapeHtml(value);
    }

    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  /* =====================================================
     MAIN DASHBOARD ACCESS CONTROLLER
  ===================================================== */

  SF.loadDashboard = async function () {
    if (!SF.currentUser) {
      throw new Error("Please sign in to continue.");
    }

    const profile = SF.profile || await SF.loadProfile();

    if (!profile) {
      throw new Error("Your member profile could not be loaded.");
    }

    const displayName = String(
      profile.full_name ||
      SF.currentUser.user_metadata?.full_name ||
      "Member"
    ).trim();

    const firstName = displayName.split(/\s+/)[0] || "Member";

    setText("welcomeName", `Welcome back, ${firstName}.`);

    const status = String(profile.account_status || "")
      .trim()
      .toLowerCase();

    /* =================================================
       APPROVED MEMBER — DASHBOARD ONLY
    ================================================= */

    if (status === "approved") {
      hideReview();
      hideElement("rejectedWorkspace");

      // First show the approved dashboard and hide activation.
      hideActivationForApproved();

      let result;

      // Load existing account statistics and dashboard data.
      if (typeof originalLoadDashboard === "function") {
        result = await originalLoadDashboard();
      }

      // Reapply visibility after the original dashboard loader.
      hideActivationForApproved();

      // Mount wallet services.
      try {
        SF.wallet?.addStyles?.();
        SF.wallet?.mount?.();

        if (typeof SF.wallet?.render === "function") {
          await SF.wallet.render();
        }
      } catch (walletError) {
        console.warn(
          "[SHOPY FONT] Wallet display could not be refreshed:",
          walletError
        );
      }

      // Correct renderer reference:
      // member-dashboard.js exports SF.memberDashboard.render.
      try {
        if (
          SF.memberDashboard &&
          typeof SF.memberDashboard.render === "function"
        ) {
          SF.memberDashboard.render();
        }
      } catch (dashboardError) {
        console.error(
          "[SHOPY FONT] Member dashboard rendering error:",
          dashboardError
        );
      }

      // Final visibility enforcement.
      hideActivationForApproved();

      document.dispatchEvent(
        new CustomEvent("sf:approved-dashboard-ready")
      );

      return result;
    }

    /* =================================================
       NON-APPROVED MEMBERS
    ================================================= */

    const db = SF.getClient();

    hideApprovedDashboard();
    hideReview();

    setVisible("rejectedWorkspace", false);
    setVisible("activationWorkspace", false);
    setVisible("sfPaymentProofEntry", false);

    /* =================================================
       FIND LATEST ACTIVATION REQUEST
    ================================================= */

    const requestResult = await db
      .from("activation_requests")
      .select(
        "id,full_name,phone,membership_level,status,created_at"
      )
      .eq("user_id", SF.currentUser.id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (requestResult.error) {
      throw requestResult.error;
    }

    const request = requestResult.data?.[0] || null;

    const requestStatus = String(request?.status || "")
      .trim()
      .toLowerCase();

    /* =================================================
       FIND PAYMENT PROOF
    ================================================= */

    const paymentResult = await db
      .from("payment_submissions")
      .select(
        "status,review_reason,reviewed_at,submitted_at,payment_provider,membership_level,level"
      )
      .eq("user_id", SF.currentUser.id)
      .order("submitted_at", { ascending: false })
      .limit(20);

    if (paymentResult.error) {
      throw paymentResult.error;
    }

    const payments = paymentResult.data || [];

    const requestedLevel = Number(
      request?.membership_level || 0
    );

    // Only accept proof for the latest requested package.
    const matchingPayments = request
      ? payments.filter(payment => {
          const paymentLevel = Number(
            payment.membership_level || payment.level || 0
          );

          return paymentLevel === requestedLevel;
        })
      : [];

    const rejectedPayment = matchingPayments.find(payment =>
      String(payment.status || "")
        .trim()
        .toLowerCase() === "rejected"
    );

    const submittedStatuses = [
      "submitted",
      "pending",
      "approved",
      "verified"
    ];

    const validPayment = matchingPayments.find(payment =>
      submittedStatuses.includes(
        String(payment.status || "")
          .trim()
          .toLowerCase()
      )
    );

    /* =================================================
       REJECTED APPLICATION
    ================================================= */

    if (
      status === "rejected" ||
      requestStatus === "rejected" ||
      rejectedPayment
    ) {
      showActivationWorkspace();

      setVisible("approvedDashboard", false);
      setVisible("rejectedWorkspace", true);

      const reason = rejectedPayment?.review_reason || "";
      const reviewDate = rejectedPayment?.reviewed_at || "";

      setText(
        "rejectionDetails",
        reason
          ? `Your membership application was not approved.

Reason:
${reason}

${
  reviewDate
    ? "Review date: " + new Date(reviewDate).toLocaleString()
    : ""
}

Please follow the administrator's instructions or contact SHOPY FONT support.`
          : `Your membership application was not approved.

Please contact SHOPY FONT support for clarification and the next steps.`
      );

      return;
    }

    /* =================================================
       NO PAYMENT PROOF — ACTIVATION PAGE
    ================================================= */

    if (!request || !validPayment) {
      hideReview();

      setVisible("approvedDashboard", false);
      setVisible("rejectedWorkspace", false);

      showActivationWorkspace();

      if (typeof SF.updatePackagePreview === "function") {
        SF.updatePackagePreview();
      }

      return;
    }

    /* =================================================
       PAYMENT PROOF EXISTS — UNDER REVIEW
    ================================================= */

    let reviewPanel = $("sfMembershipReview");

    if (!reviewPanel) {
      reviewPanel = document.createElement("section");

      reviewPanel.id = "sfMembershipReview";
      reviewPanel.className = "panel";

      reviewPanel.style.cssText =
        "margin:24px 0;padding:26px;border:1px solid #dcebe1;border-radius:16px;background:#fff;color:#193629;";
    }

    const paymentStatus = String(validPayment.status || "")
      .trim()
      .toLowerCase();

    const level = Number(request.membership_level) || "—";
    const country = profile.country || "—";

    const submitted = validPayment.submitted_at
      ? new Date(validPayment.submitted_at).toLocaleString()
      : "recently";

    let paymentMessage =
      "Your payment evidence has been received and is awaiting review.";

    if (
      paymentStatus === "approved" ||
      paymentStatus === "verified"
    ) {
      paymentMessage =
        "Your payment evidence has been verified. Membership approval is still pending.";
    }

    reviewPanel.innerHTML = `
      <p style="margin:0 0 8px;color:#167347;font-size:11px;font-weight:900;letter-spacing:1.5px;">
        MEMBERSHIP APPLICATION
      </p>

      <h2 style="margin:0 0 12px;color:#17462f;">
        Your account is under review
      </h2>

      <p style="color:#687d70;line-height:1.8;">
        Your payment evidence has been submitted successfully.
        Our team is reviewing your payment before approving your membership.
      </p>

      <div style="margin:18px 0;padding:16px;border-radius:10px;background:#f3f8f4;">
        <p><strong>Membership level:</strong> ${escapeHTML(level)}</p>
        <p><strong>Country:</strong> ${escapeHTML(country)}</p>
        <p><strong>Proof submitted:</strong> ${escapeHTML(submitted)}</p>
        <p><strong>Payment:</strong> ${escapeHTML(paymentMessage)}</p>
        <p style="margin-bottom:0;"><strong>Account status:</strong> Under review</p>
      </div>

      <p style="margin:0;color:#718176;font-size:12px;">
        Your member services will become available after administrator approval.
      </p>
    `;

    // Keep review panel outside the hidden activation content.
    const workspace = $("activationWorkspace");

    if (workspace?.parentNode) {
      workspace.insertAdjacentElement("afterend", reviewPanel);
    }

    hideApprovedDashboard();
    hideElement("activationWorkspace");
    hideElement("sfPaymentProofEntry");
    hideElement("rejectedWorkspace");

    reviewPanel.classList.remove("hidden");
    reviewPanel.style.display = "";
  };

  /* =====================================================
     AUTOMATIC MOVE AFTER PAYMENT PROOF SUBMISSION
  ===================================================== */

  document.addEventListener("DOMContentLoaded", () => {
    const proofMessage = $("sfPaymentProofMessage");

    if (!proofMessage || !window.MutationObserver) return;

    let alreadyNavigated = false;

    const observer = new MutationObserver(() => {
      const message = String(
        proofMessage.textContent || ""
      ).toLowerCase();

      if (
        !alreadyNavigated &&
        message.includes("submitted successfully")
      ) {
        alreadyNavigated = true;
        observer.disconnect();

        if (typeof SF.navigate === "function") {
          SF.navigate("dashboard");
        }
      }
    });

    observer.observe(proofMessage, {
      childList: true,
      characterData: true,
      subtree: true
    });
  });

  /* =====================================================
     RE-ENFORCE APPROVED DISPLAY AFTER PROFILE EVENTS
  ===================================================== */

  function enforceApprovedDisplay() {
    if (
      String(SF.profile?.account_status || "")
        .trim()
        .toLowerCase() !== "approved"
    ) {
      return;
    }

    hideActivationForApproved();

    if (
      SF.memberDashboard &&
      typeof SF.memberDashboard.render === "function"
    ) {
      SF.memberDashboard.render();
    }

    hideActivationForApproved();
  }

  document.addEventListener(
    "sf:profile-ready",
    enforceApprovedDisplay
  );

  document.addEventListener(
    "sf:auth-ready",
    enforceApprovedDisplay
  );

  document.addEventListener(
    "sf:dashboard-ready",
    enforceApprovedDisplay
  );

})();
