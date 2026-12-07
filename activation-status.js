
/* =========================================
   SHOPY FONT — PAYMENT PROOF ACCESS GATE
   No proof = Activation page
   Proof submitted = Under Review
   Approved = Normal Dashboard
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
    document.getElementById(id)?.classList.toggle("hidden", !visible);
  };

  const put = (id, value) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent =
        value == null || value === "" ? "—" : String(value);
    }
  };

  const hideReview = () => {
    document.getElementById("sfMembershipReview")
      ?.classList.add("hidden");
  };

  // Approved members retain the existing dashboard.
  if (
    status === "approved" &&
    typeof SF_originalLoadDashboard === "function"
  ) {
    hideReview();
    show("activationWorkspace", false);
    show("rejectedWorkspace", false);
    show("approvedDashboard", true);

    const result = await SF_originalLoadDashboard();

    SF.wallet?.addStyles?.();
    SF.wallet?.mount?.();

    if (typeof SF.wallet?.render === "function") {
      await SF.wallet.render();
    }

    return result;
  }

  const db = SF.getClient();

  show("approvedDashboard", false);
  show("activationWorkspace", false);
  show("rejectedWorkspace", false);
  hideReview();

  // Find the latest activation request.
  const requestResult = await db
    .from("activation_requests")
    .select("id,full_name,phone,membership_level,status,created_at")
    .eq("user_id", SF.currentUser.id)
    .order("created_at", { ascending: false })
    .limit(1);

  if (requestResult.error) throw requestResult.error;

  const request = requestResult.data?.[0] || null;

  const requestStatus = String(request?.status || "")
    .trim()
    .toLowerCase();

  // Retrieve payment evidence.
  const paymentResult = await db
    .from("payment_submissions")
    .select(
      "status,review_reason,reviewed_at,submitted_at,payment_provider,membership_level,level"
    )
    .eq("user_id", SF.currentUser.id)
    .order("submitted_at", { ascending: false })
    .limit(20);

  if (paymentResult.error) throw paymentResult.error;

  const payments = paymentResult.data || [];

  const requestedLevel = Number(request?.membership_level || 0);

  // Only count proof matching the current activation package.
  const matchingPayments = request
    ? payments.filter(payment => {
        const paymentLevel = Number(
          payment.membership_level || payment.level || 0
        );

        return paymentLevel === requestedLevel;
      })
    : [];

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

  const rejectedPayment = matchingPayments.find(payment =>
    String(payment.status || "").trim().toLowerCase() === "rejected"
  );

  // Rejected applications retain their rejection screen.
  if (
    status === "rejected" ||
    requestStatus === "rejected" ||
    rejectedPayment
  ) {
    show("rejectedWorkspace", true);

    const reason =
      rejectedPayment?.review_reason || "";

    const reviewDate =
      rejectedPayment?.reviewed_at || "";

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

  // CRITICAL GATE:
  // No matching submitted proof means Activation page.
  // This also returns old pending members who never submitted proof.
  if (!request || !validPayment) {
    hideReview();
    show("rejectedWorkspace", false);
    show("activationWorkspace", true);

    SF.updatePackagePreview?.();

    return;
  }

  // Proof exists: show the Under Review screen.
  let reviewPanel = document.getElementById("sfMembershipReview");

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

  const submitted =
    validPayment.submitted_at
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
      <p><strong>Membership level:</strong> ${SF.escapeHtml(level)}</p>
      <p><strong>Country:</strong> ${SF.escapeHtml(country)}</p>
      <p><strong>Proof submitted:</strong> ${SF.escapeHtml(submitted)}</p>
      <p><strong>Payment:</strong> ${SF.escapeHtml(paymentMessage)}</p>
      <p style="margin-bottom:0;"><strong>Account status:</strong> Under review</p>
    </div>

    <p style="margin:0;color:#718176;font-size:12px;">
      Your member services will become available after administrator approval.
    </p>
  `;

  show("activationWorkspace", false);
  show("rejectedWorkspace", false);
  reviewPanel.classList.remove("hidden");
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
    const message = String(proofMessage.textContent || "")
      .toLowerCase();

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
                      
