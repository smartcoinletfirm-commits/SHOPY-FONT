
/* =========================================
   SHOPY FONT — PAYMENT PROOF ACCESS GATE

   No proof       = Activation page
   Proof submitted = Under Review
   Approved       = Normal Dashboard
========================================= */

window.SF = window.SF || {};

const SF_originalLoadDashboard = SF.loadDashboard;

SF.loadDashboard = async () => {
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

  const welcomeElement = document.getElementById("welcomeName");

  if (welcomeElement) {
    welcomeElement.textContent = `Welcome back, ${firstName}.`;
  }

  const status = String(profile.account_status || "")
    .trim()
    .toLowerCase();

  const show = (id, visible) => {
    const element = document.getElementById(id);

    if (!element) return;

    element.classList.toggle("hidden", !visible);
    element.style.display = visible ? "" : "none";
  };

  const put = (id, value) => {
    const element = document.getElementById(id);

    if (element) {
      element.textContent =
        value == null || value === "" ? "—" : String(value);
    }
  };

  const hideReview = () => {
    const panel = document.getElementById("sfMembershipReview");

    if (panel) {
      panel.classList.add("hidden");
      panel.style.display = "none";
    }
  };

  /* =========================================
     APPROVED MEMBER
     IMPORTANT:
     approvedDashboard is INSIDE activationWorkspace.
     Never hide its parent for approved members.
  ========================================= */

  if (status === "approved") {
    const activationParent =
      document.getElementById("activationWorkspace");

    const approvedDashboard =
      document.getElementById("approvedDashboard");

    hideReview();

    show("rejectedWorkspace", false);

    // Keep the parent visible.
    if (activationParent) {
      activationParent.classList.remove("hidden");
      activationParent.style.display = "";
    }

    // Show the actual dashboard.
    if (approvedDashboard) {
      approvedDashboard.classList.remove("hidden");
      approvedDashboard.style.display = "";
    }

    // Load the original dashboard data.
    let result;

    if (typeof SF_originalLoadDashboard === "function") {
      result = await SF_originalLoadDashboard();
    }

    // Load wallet services if available.
    SF.wallet?.addStyles?.();
    SF.wallet?.mount?.();

    if (typeof SF.wallet?.render === "function") {
      await SF.wallet.render();
    }

    // Render the approved member workspace.
    if (typeof SF.renderMemberDashboard === "function") {
      SF.renderMemberDashboard();
    }

    return result;
  }

  /* =========================================
     NON-APPROVED MEMBERS
  ========================================= */

  const db = SF.getClient();

  show("approvedDashboard", false);
  show("activationWorkspace", false);
  show("rejectedWorkspace", false);

  hideReview();

  /* =========================================
     FIND LATEST ACTIVATION REQUEST
  ========================================= */

  const requestResult = await db
    .from("activation_requests")
    .select("id,full_name,phone,membership_level,status,created_at")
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

  /* =========================================
     FIND PAYMENT PROOF
  ========================================= */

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

  // Only accept proof for the package in the latest request.
  const matchingPayments = request
    ? payments.filter(payment => {
        const paymentLevel = Number(
          payment.membership_level || payment.level || 0
        );

        return paymentLevel === requestedLevel;
      })
    : [];

  const rejectedPayment = matchingPayments.find(payment =>
    String(payment.status || "").trim().toLowerCase() === "rejected"
  );

  const submittedStatuses = [
    "submitted",
    "pending",
    "approved",
    "verified"
  ];

  const validPayment = matchingPayments.find(payment =>
    submittedStatuses.includes(
      String(payment.status || "").trim().toLowerCase()
    )
  );

  /* =========================================
     REJECTED APPLICATION
  ========================================= */

  if (
    status === "rejected" ||
    requestStatus === "rejected" ||
    rejectedPayment
  ) {
    show("activationWorkspace", true);
    show("approvedDashboard", false);
    show("rejectedWorkspace", true);

    const reason = rejectedPayment?.review_reason || "";
    const reviewDate = rejectedPayment?.reviewed_at || "";

    put(
      "rejectionDetails",
      reason
        ? `Your membership application was not approved.

Reason:
${reason}

${reviewDate
  ? "Review date: " + new Date(reviewDate).toLocaleString()
  : ""}

Please follow the administrator's instructions or contact SHOPY FONT support.`
        : `Your membership application was not approved.

Please contact SHOPY FONT support for clarification and the next steps.`
    );

    return;
  }

  /* =========================================
     NO PAYMENT PROOF = ACTIVATION PAGE

     This also returns existing pending members
     who were moved to Under Review without proof.
  ========================================= */

  if (!request || !validPayment) {
    hideReview();

    show("approvedDashboard", false);
    show("rejectedWorkspace", false);
    show("activationWorkspace", true);

    SF.updatePackagePreview?.();

    return;
  }

  /* =========================================
     PAYMENT PROOF EXISTS = UNDER REVIEW
  ========================================= */

  let reviewPanel = document.getElementById(
    "sfMembershipReview"
  );

  if (!reviewPanel) {
    reviewPanel = document.createElement("section");

    reviewPanel.id = "sfMembershipReview";
    reviewPanel.className = "panel";

    reviewPanel.style.cssText =
      "margin:24px 0;padding:26px;border:1px solid #dcebe1;border-radius:16px;background:#fff;color:#193629;";

    document.getElementById("activationWorkspace")
      ?.insertAdjacentElement("afterend", reviewPanel);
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

  const escapeHTML = value => {
    if (typeof SF.escapeHtml === "function") {
      return SF.escapeHtml(value);
    }

    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  };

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

  // Keep the review panel outside the hidden activation content.
  show("activationWorkspace", false);
  show("approvedDashboard", false);
  show("rejectedWorkspace", false);

  reviewPanel.classList.remove("hidden");
  reviewPanel.style.display = "";
};

/* =========================================
   AUTOMATIC MOVE AFTER PROOF SUBMISSION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const proofMessage = document.getElementById(
    "sfPaymentProofMessage"
  );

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

      if (
        window.SF &&
        typeof window.SF.navigate === "function"
      ) {
        window.SF.navigate("dashboard");
      }
    }
  });

  observer.observe(proofMessage, {
    childList: true,
    characterData: true,
    subtree: true
  });
});
     
