window.SF = window.SF || {};

/* =====================================================
   SHOPY FONT — CENTRAL APPLICATION CONTROLLER
===================================================== */

const SF = window.SF;

/* AUTHENTICATION TAB FALLBACK */

if (typeof SF.setAuthTab !== "function") {
  SF.setAuthTab = function (tab) {
    const login = document.getElementById("loginForm");
    const register = document.getElementById("registerForm");

    if (!login || !register) return;

    const showLogin = tab === "login";

    login.classList.toggle("hidden", !showLogin);
    register.classList.toggle("hidden", showLogin);

    document.querySelectorAll("[data-auth-tab]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.authTab === (
          showLogin ? "login" : "register"
        )
      );
    });

    const message = document.getElementById("authMessage");

    if (message) {
      message.textContent = "";
    }
  };
}

/* SAFE HTML HELPERS */

SF.escapeHtml = value =>
  String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));

SF.escapeAttr = SF.escapeHtml;

/* TOAST NOTIFICATIONS */

SF.showToast = message => {
  const el = document.getElementById("toast");

  if (!el) {
    console.warn("SHOPY FONT:", message);
    return;
  }

  el.textContent = message;
  el.classList.add("show");

  clearTimeout(SF.toastTimer);

  SF.toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 4000);
};

/* =====================================================
   MEMBERSHIP ACCESS
===================================================== */

SF.getMembershipAccess = async () => {
  if (!SF.currentUser) {
    return {
      loggedIn: false,
      approved: false,
      community: false,
      fullMember: false,
      status: "guest"
    };
  }

  const profile = SF.profile || await SF.loadProfile();

  if (!profile) {
    throw new Error(
      "Your member profile could not be loaded."
    );
  }

  const status = String(
    profile.account_status || ""
  ).trim().toLowerCase();

  const membershipType = String(
    profile.membership_type || ""
  ).trim().toLowerCase();

  const approved = status === "approved";

  const community =
    membershipType === "community" ||
    membershipType === "build_community";

  return {
    loggedIn: true,
    approved,
    community: approved && community,
    fullMember: approved && !community,
    status
  };
};

/* =====================================================
   VIEW ACCESS CONTROL
===================================================== */

SF.canAccessView = async view => {
  const loginRequired = [
    "dashboard",
    "referrals",
    "admin",
    "scholarbridge"
  ];

  const fullMemberViews = [
    "marketplace",
    "opportunities"
  ];

  if (
    loginRequired.includes(view) &&
    !SF.currentUser
  ) {
    sessionStorage.setItem(
      "sf_pending_view",
      view
    );

    SF.setAuthTab("login");
    await SF.navigate("auth");

    return false;
  }

  if (
    fullMemberViews.includes(view) ||
    view === "referrals" ||
    view === "scholarbridge"
  ) {
    if (!SF.currentUser) {
      SF.setAuthTab("register");
      await SF.navigate("auth");

      SF.showAuthMessage(
        "Create an account and complete membership activation to continue."
      );

      return false;
    }

    let access;

    try {
      const profile = await SF.loadProfile();

      if (!profile) {
        throw new Error(
          "Member profile unavailable."
        );
      }

      access = await SF.getMembershipAccess();

    } catch (error) {
      console.error(
        "Membership verification failed:",
        error
      );

      SF.showToast(
        error.message ||
        "Unable to verify your membership."
      );

      return false;
    }

    if (!access.approved) {
      SF.showToast(
        "Your membership is not yet approved. Complete activation first."
      );

      await SF.navigate("dashboard");
      return false;
    }

    if (
      access.community &&
      (
        fullMemberViews.includes(view) ||
        view === "scholarbridge"
      )
    ) {
      SF.showToast(
        "This section requires full SHOPY FONT membership. Upgrade your Community account first."
      );

      await SF.navigate("dashboard");
      return false;
    }
  }

  return true;
};
