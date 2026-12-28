/* =========================================================
   SHOPY FONT — MEMBER DASHBOARD
   HOT UPDATE + 2027 NEW FLOW
========================================================= */

(function () {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;
  const $ = id => document.getElementById(id);

  let started = false;
  let rendering = false;

  const styles = `
    #sfMemberOverview {
      width:100%;
      max-width:920px;
      margin:8px auto 18px;
      padding:0 10px;
      color:#172b45;
      font-family:"DM Sans",Arial,sans-serif;
      box-sizing:border-box;
    }

    #sfMemberOverview *,
    #sfMemberOverview *:before,
    #sfMemberOverview *:after {
      box-sizing:border-box;
    }

    #sfMemberOverview .sf-welcome {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      padding:17px;
      border:1px solid #cce9d5;
      border-radius:15px;
      background:
        radial-gradient(circle at 95% 5%,#ffffff70,transparent 35%),
        linear-gradient(120deg,#e6f7eb,#c9eed5);
      color:#12482e;
      box-shadow:0 5px 16px rgba(22,131,75,.07);
    }

    #sfMemberOverview .sf-brand-label {
      color:#16834b;
      font-size:9px;
      font-weight:900;
      letter-spacing:1px;
    }

    #sfMemberOverview .sf-welcome h2 {
      margin:7px 0 4px;
      color:#12482e;
      font-size:clamp(19px,4vw,25px);
      line-height:1.2;
      font-weight:900;
    }

    #sfMemberOverview .sf-welcome p {
      margin:0;
      color:#527b61;
      font-size:11px;
    }

    #sfMemberOverview .sf-level {
      flex-shrink:0;
      padding:8px 11px;
      border:1px solid #9acbaa;
      border-radius:10px;
      background:#ffffffb8;
      color:#176b42;
      font-size:10px;
      font-weight:900;
      white-space:nowrap;
    }

    #sfMemberOverview .sf-section-heading {
      margin:16px 2px 9px;
      color:#172b45;
      font-size:13px;
      font-weight:900;
    }

    #sfMemberOverview .sf-dashboard-grid {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:9px;
    }

    #sfMemberOverview .sf-dashboard-action {
      width:100%;
      min-width:0;
      min-height:69px;
      display:flex;
      align-items:center;
      gap:9px;
      padding:9px;
      border:1px solid #e3eae5;
      border-radius:12px;
      background:#fff;
      color:#1c304b;
      text-align:left;
      cursor:pointer;
      overflow:hidden;
      transition:transform .18s ease,box-shadow .18s ease;
    }

    #sfMemberOverview .sf-dashboard-action:hover {
      transform:translateY(-2px);
      box-shadow:0 6px 15px rgba(24,73,48,.08);
    }

    #sfMemberOverview .sf-dashboard-action.featured {
      border-color:#c5e5d0;
      background:#f4fbf6;
    }

    #sfMemberOverview .sf-dashboard-action.upgrade {
      border-color:#e7d9b8;
      background:#fffdf8;
    }

    #sfMemberOverview .sf-dashboard-action.sf-hot-update-launcher {
      border-color:#a8dfba;
      background:linear-gradient(125deg,#e9fff0,#c9f2d7);
      animation:sfHotPulse 1.8s ease-in-out infinite;
    }

    #sfMemberOverview .sf-dashboard-action.sf-new-flow-launcher {
      border-color:#c8dafa;
      background:linear-gradient(125deg,#eef5ff,#dceaff);
    }

    #sfMemberOverview .sf-service-image {
      width:43px;
      height:43px;
      flex:0 0 43px;
      display:block;
      overflow:hidden;
      border-radius:10px;
      background:#eaf5ee;
    }

    #sfMemberOverview .sf-service-image img {
      display:block;
      width:100%;
      height:100%;
      object-fit:cover;
    }

    #sfMemberOverview .sf-special-icon {
      width:43px;
      height:43px;
      flex:0 0 43px;
      display:grid;
      place-items:center;
      border-radius:10px;
      background:#16834b;
      color:#fff;
      font-size:22px;
      font-weight:900;
    }

    #sfMemberOverview .sf-new-flow-launcher .sf-special-icon {
      background:#245da8;
      font-size:17px;
    }

    @keyframes sfHotPulse {
      0%,100% {
        box-shadow:0 0 0 0 rgba(22,131,75,.10);
      }
      50% {
        box-shadow:0 0 0 5px rgba(22,131,75,.13);
      }
    }

    #sfMemberOverview .sf-upgrade-image {
      display:grid;
      place-items:center;
      background:#f7f0df;
      color:#9a7437;
      font-size:24px;
      font-weight:900;
    }

    #sfMemberOverview .sf-dashboard-copy {
      flex:1;
      min-width:0;
    }

    #sfMemberOverview .sf-dashboard-copy strong {
      display:block;
      color:#1b304b;
      font-size:11px;
      line-height:1.35;
      font-weight:900;
    }

    #sfMemberOverview .sf-dashboard-copy small {
      display:block;
      margin-top:3px;
      color:#8190a0;
      font-size:9px;
      line-height:1.35;
    }

    #sfMemberOverview .sf-arrow {
      flex-shrink:0;
      color:#8ba096;
      font-size:20px;
      line-height:1;
    }

    /* HOT UPDATE ANNOUNCEMENT */

    #sfMemberOverview .sf-update-overlay {
      position:fixed;
      inset:0;
      z-index:99999;
      display:flex;
      align-items:center;
      justify-content:center;
      padding:14px;
      background:rgba(7,20,15,.72);
    }

    #sfMemberOverview .sf-update-overlay[hidden] {
      display:none!important;
    }

    #sfMemberOverview .sf-update-panel {
      width:min(680px,100%);
      max-height:90vh;
      overflow:auto;
      padding:18px;
      border-radius:18px;
      background:#fff;
      color:#18334a;
      box-shadow:0 20px 60px rgba(0,0,0,.28);
    }

    #sfMemberOverview .sf-update-top {
      display:flex;
      align-items:flex-start;
      justify-content:space-between;
      gap:12px;
    }

    #sfMemberOverview .sf-update-kicker {
      color:#16834b;
      font-size:10px;
      font-weight:900;
      letter-spacing:1.1px;
    }

    #sfMemberOverview .sf-update-panel h2 {
      margin:6px 0 8px;
      font-size:clamp(19px,4vw,25px);
      line-height:1.2;
      color:#173b2a;
    }

    #sfMemberOverview .sf-update-panel p {
      color:#607367;
      font-size:12px;
      line-height:1.6;
    }

    #sfMemberOverview .sf-update-close {
      width:34px;
      height:34px;
      flex:0 0 34px;
      border:0;
      border-radius:50%;
      background:#edf5ef;
      color:#245b3a;
      font-size:21px;
      cursor:pointer;
    }

    #sfMemberOverview .sf-level-guide {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:9px;
      margin-top:13px;
    }

    #sfMemberOverview .sf-level-card {
      padding:12px;
      border:1px solid #e0ebe3;
      border-radius:12px;
      background:#f8fcf9;
    }

    #sfMemberOverview .sf-guide-icon {
      width:35px;
      height:35px;
      display:grid;
      place-items:center;
      margin-bottom:8px;
      border-radius:10px;
      background:#e0f3e6;
      color:#16834b;
      font-size:19px;
      font-weight:900;
    }

    #sfMemberOverview .sf-level-card strong {
      display:block;
      color:#1d5134;
      font-size:12px;
      font-weight:900;
    }

    #sfMemberOverview .sf-level-card p {
      margin:5px 0 0;
      font-size:10px;
      line-height:1.5;
    }

    #sfMemberOverview .sf-update-note {
      margin-top:12px;
      padding:11px;
      border-left:3px solid #16834b;
      border-radius:8px;
      background:#eff9f2;
      color:#466b52;
      font-size:10px;
      line-height:1.6;
    }

    /* REFERRAL SECTION */

    #sfMemberOverview .sf-referral {
      margin-top:14px;
      padding:14px;
      border:1px solid #dfe9e3;
      border-radius:13px;
      background:#fff;
    }

    #sfMemberOverview .sf-referral h3 {
      margin:0 0 5px;
      color:#172b45;
      font-size:13px;
      font-weight:900;
    }

    #sfMemberOverview .sf-referral p {
      margin:0 0 9px;
      color:#77869a;
      font-size:10px;
      line-height:1.5;
    }

    #sfMemberOverview .sf-referral-link {
      display:block;
      width:100%;
      min-width:0;
      min-height:41px;
      padding:9px;
      border:1px solid #dce6df;
      border-radius:9px;
      outline:none;
      background:#f7faf8;
      color:#176b42;
      font-size:10px;
      font-weight:700;
    }

    #sfMemberOverview .sf-referral-actions {
      display:flex;
      gap:8px;
      margin-top:8px;
    }

    #sfMemberOverview .sf-referral-actions button {
      flex:1;
      min-height:37px;
      padding:8px;
      border:0;
      border-radius:9px;
      background:#16834b;
      color:#fff;
      font-size:10px;
      font-weight:900;
      cursor:pointer;
    }

    #sfMemberOverview .sf-referral-actions button.secondary {
      border:1px solid #dce7df;
      background:#edf6f0;
      color:#176b42;
    }

    #sfMemberOverview .sf-referral-stats {
      display:grid;
      grid-template-columns:repeat(3,minmax(0,1fr));
      gap:7px;
      margin-top:10px;
    }

    #sfMemberOverview .sf-referral-stats article {
      min-width:0;
      padding:9px 6px;
      border:1px solid #e7ede9;
      border-radius:9px;
      background:#fbfdfb;
    }

    #sfMemberOverview .sf-referral-stats span {
      display:block;
      color:#7b8b80;
      font-size:8px;
      line-height:1.4;
    }

    #sfMemberOverview .sf-referral-stats strong {
      display:block;
      margin-top:4px;
      color:#16834b;
      font-size:16px;
      font-weight:900;
    }

    #sfMemberOverview button:disabled {
      opacity:.55;
      cursor:not-allowed;
    }

    @media(max-width:480px) {
      #sfMemberOverview {
        padding:0 5px;
      }

      #sfMemberOverview .sf-welcome {
        padding:14px;
        border-radius:13px;
      }

      #sfMemberOverview .sf-service-image,
      #sfMemberOverview .sf-special-icon {
        width:37px;
        height:37px;
        flex-basis:37px;
      }

      #sfMemberOverview .sf-dashboard-action {
        min-height:63px;
        gap:7px;
        padding:7px;
      }

      #sfMemberOverview .sf-dashboard-copy strong {
        font-size:10px;
      }

      #sfMemberOverview .sf-dashboard-copy small {
        font-size:8px;
      }

      #sfMemberOverview .sf-level-guide {
        grid-template-columns:1fr;
      }

      #sfMemberOverview .sf-update-panel {
        padding:14px;
        border-radius:14px;
      }
    }

    @media(max-width:350px) {
      #sfMemberOverview .sf-welcome {
        align-items:flex-start;
        flex-direction:column;
      }

      #sfMemberOverview .sf-dashboard-grid {
        gap:6px;
      }

      #sfMemberOverview .sf-service-image,
      #sfMemberOverview .sf-special-icon {
        width:31px;
        height:31px;
        flex-basis:31px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      #sfMemberOverview * {
        transition:none!important;
        animation:none!important;
      }
    }
  `;

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    })[char]);
  }

  function notify(message, type = "info") {
    if (typeof SF.showToast === "function") {
      SF.showToast(message, type);
    } else {
      console.log("[SHOPY FONT]", message);
    }
  }

  function isApprovedMember() {
    return String(SF.profile?.account_status || "")
      .trim()
      .toLowerCase() === "approved";
  }

  function isCommunityMember() {
    const type = String(
      SF.profile?.membership_type || ""
    ).toLowerCase();

    return ["community", "build_community"].includes(type);
  }

  function getMemberName() {
    return String(SF.profile?.full_name || "Member")
      .trim()
      .split(/\s+/)[0];
  }

  function getMembershipLevel() {
    if (isCommunityMember()) {
      return "CB";
    }

    const profile = SF.profile || {};

    const level =
      profile.membership_level ??
      profile.membershipLevel ??
      profile.level ??
      1;

    const value = String(level).trim();

    if (/^\d+$/.test(value)) {
      return `Level ${value}`;
    }

    return value.toLowerCase().startsWith("level")
      ? value
      : `Level ${value}`;
  }

  function getReferralLink() {
    try {
      if (typeof SF.buildReferralLink === "function") {
        return String(SF.buildReferralLink() || "");
      }
    } catch (error) {
      console.warn("Referral link:", error);
    }

    return "";
  }

  function hideActivationForApprovedMember() {
    const workspace = $("activationWorkspace");
    const dashboard = $("approvedDashboard");

    if (!workspace || !dashboard) return;

    Array.from(workspace.children).forEach(element => {
      if (element === dashboard) return;

      element.classList.add("hidden");
      element.style.setProperty("display", "none", "important");
    });

    [
      "sfPaymentProofEntry",
      "sfPaymentProofWorkspace",
      "sfMembershipReview",
      "sfRegistrationDetails",
      "activationMessage",
      "rejectedWorkspace"
    ].forEach(id => {
      const element = $(id);
      if (!element) return;

      element.classList.add("hidden");
      element.style.setProperty("display", "none", "important");
    });

    workspace.classList.remove("hidden");
    workspace.style.removeProperty("display");

    dashboard.classList.remove("hidden");
    dashboard.style.removeProperty("display");
  }

  async function loadReferralNumbers() {
    if (!SF.currentUser || typeof SF.getClient !== "function") {
      return;
    }

    try {
      const { data, error } = await SF.getClient()
        .from("referrals")
        .select("status")
        .eq("referrer_id", SF.currentUser.id);

      if (error) throw error;

      const rows = data || [];

      const total = $("sfDashRefTotal");
      const confirmed = $("sfDashRefConfirmed");
      const pending = $("sfDashRefPending");

      if (total) total.textContent = rows.length;

      if (confirmed) {
        confirmed.textContent = rows.filter(row =>
          ["eligible", "rewarded"].includes(
            String(row.status || "").toLowerCase()
          )
        ).length;
      }

      if (pending) {
        pending.textContent = rows.filter(row =>
          String(row.status || "").toLowerCase() === "registered"
        ).length;
      }
    } catch (error) {
      console.warn("Referral statistics:", error);
    }
  }

  function buildDashboardHTML() {
    const name = escapeHTML(getMemberName());
    const level = escapeHTML(getMembershipLevel());
    const referralLink = escapeHTML(getReferralLink());

    const services = [
      {
        title:"HOT UPDATE",
        description:"Important membership announcement",
        image:"",
        action:'data-sf-action="hot-update"',
        featured:true,
        hotUpdate:true
      },
      {
        title:"2027 NEW FLOW",
        description:"Explore the new 2027 programme",
        image:"",
        action:'data-sf-action="2027-flow"',
        newFlow:true
      },
      {
        title:"Marketing Push",
        description:"Promote opportunities",
        image:"https://images.unsplash.com/photo-1556761175-b413da4baf72?w=500&auto=format&fit=crop",
        view:'data-sf-view="opportunities"'
      },
      {
        title:"Tasks Centre",
        description:"Explore available tasks",
        image:"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop",
        action:'data-sf-action="tasks"'
      },
      {
        title:"Marketplace",
        description:"Explore products",
        image:"https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500&auto=format&fit=crop",
        view:'data-sf-view="marketplace"'
      },
      {
        title:"ScholarBridge",
        description:"Academic workspace",
        image:"https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500&auto=format&fit=crop",
        view:'data-sf-view="scholarbridge"'
      },
      {
        title:"Referral Centre",
        description:"Manage your referrals",
        image:"https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=500&auto=format&fit=crop",
        view:'data-sf-view="referrals"'
      }
    ];

    const serviceCards = services.map(service => `
      <button type="button"
        class="sf-dashboard-action
          ${service.featured ? "featured" : ""}
          ${service.hotUpdate ? "sf-hot-update-launcher" : ""}
          ${service.newFlow ? "sf-new-flow-launcher" : ""}"
        ${service.action || service.view || ""}>

        ${
          service.hotUpdate
            ? '<span class="sf-special-icon">!</span>'
            : service.newFlow
              ? '<span class="sf-special-icon">27</span>'
              : '<span class="sf-service-image"><img src="' +
                service.image +
                '" alt="' +
                escapeHTML(service.title) +
                '" loading="lazy"></span>'
        }

        <span class="sf-dashboard-copy">
          <strong>${escapeHTML(service.title)}</strong>
          <small>${escapeHTML(service.description)}</small>
        </span>

        <span class="sf-arrow">›</span>
      </button>
    `).join("");

    return `
      <section id="sfMemberOverview">

        <header class="sf-welcome">
          <div>
            <div class="sf-brand-label">
              TRACK YOUR PROGRESS IN A SINGLE VIEW
            </div>

            <h2>Welcome, ${name}</h2>
            <p>Your opportunities, growth and progress.</p>
          </div>

          <div class="sf-level">${level}</div>
        </header>

        <h3 class="sf-section-heading">Your services</h3>

        <div class="sf-dashboard-grid">
          ${serviceCards}

          <button type="button"
            class="sf-dashboard-action upgrade"
            data-sf-action="upgrade">

            <span class="sf-service-image sf-upgrade-image">↑</span>

            <span class="sf-dashboard-copy">
              <strong>Upgrade Membership</strong>
              <small>Explore higher levels</small>
            </span>

            <span class="sf-arrow">›</span>
          </button>
        </div>

        <!-- HOT UPDATE CONTENT -->

        <section class="sf-update-overlay"
          id="sfHotUpdateModal"
          hidden
          role="dialog"
          aria-modal="true"
          aria-labelledby="sfHotUpdateHeading">

          <div class="sf-update-panel">

            <div class="sf-update-top">
              <div>
                <div class="sf-update-kicker">
                  SHOPY FONT · 2027 NEW
                </div>

                <h2 id="sfHotUpdateHeading">
                  HOT UPDATE: Membership pathway
                </h2>
              </div>

              <button type="button"
                class="sf-update-close"
                data-sf-action="close-hot-update"
                aria-label="Close update">×</button>
            </div>

            <p>
              Hello, <strong>${name}</strong>. During the festive season,
              many schools, colleges and institutions reduce or pause
              activity. This can mean fewer academic tasks. We are using
              this period to help members build consistency, trust,
              platform experience and writing skills.
            </p>

            <p>
              <strong>Your pathway:</strong>
              CB → Level 1 → Level 2 → Level 3 → Level 4.
            </p>

            <div class="sf-level-guide">

              <article class="sf-level-card">
                <div class="sf-guide-icon">◎</div>
                <strong>CB · Community Building</strong>
                <p>
                  Participate in growing the SHOPY FONT community
                  and eligible community activities. CB is separate
                  from Level 1.
                </p>
              </article>

              <article class="sf-level-card">
    <div class="sf-guide-icon">1</div>
    <strong>Level 1 · Platform Interaction</strong>
    <p>
        Learn how SHOPY FONT works, interact with the platform,
        explore available opportunities and participate in eligible
        mini-tasks. Build a consistent activity record.
    </p>
</article>

<article class="sf-level-card">
    <div class="sf-guide-icon">2</div>
    <strong>Level 2 · Trust Development</strong>
    <p>
        Develop consistency, discipline, reliability and commitment.
        Continue participating in eligible mini-tasks and begin
        developing your academic writing skills.
    </p>
</article>

<article class="sf-level-card">
    <div class="sf-guide-icon">3</div>
    <strong>Level 3 · Beginner Academic Writing</strong>
    <p>
        Develop your writing skills and become eligible for simpler
        academic writing opportunities, including homework-related
        tasks, depending on availability and task requirements.
    </p>
</article>

<article class="sf-level-card">
    <div class="sf-guide-icon">4</div>
    <strong>Level 4 · Advanced Academic Writing</strong>
    <p>
        Progress towards more demanding academic writing opportunities,
        including research-related assignments and reports, subject
        to your skills, quality standards and task availability.
    </p>
</article>

</div>

<div class="sf-guide-note">
    <strong>Important:</strong>
    Membership levels represent development and eligibility.
    They do not guarantee tasks, earnings or automatic promotion.
    Opportunities depend on availability, performance and platform
    requirements.
</div>

<div class="sf-guide-footer">
    <strong>BUILD TRUST · DEVELOP YOUR SKILLS · REMAIN CONSISTENT</strong>
    <p>SHOPY FONT: Growing Together Into 2027.</p>
</div>

</div>
</div>
`;

    const closeButton = document.getElementById("sfCloseHotUpdate");
    const modal = document.getElementById("sfHotUpdateModal");

    if (closeButton && modal) {
        closeButton.addEventListener("click", () => {
            modal.remove();
        });
    }

    if (modal) {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                modal.remove();
            }
        });
    }
}

/* =========================================
   2027 NEW FLOW BUTTON
========================================= */

function show2027NewFlow() {
    const message = `
        <div class="sf-new-flow-message">
            <h2>2027 NEW FLOW</h2>
            <p>
                A new 30-day SHOPY FONT growth campaign is being prepared.
            </p>
            <p>
                Campaign countdown, member rewards and participation
                progress will appear here once the campaign is activated
                by the administrator.
            </p>
        </div>
    `;

    if (typeof showToast === "function") {
        showToast("2027 NEW FLOW will be configured in the next step.");
    } else {
        alert("2027 NEW FLOW will be configured in the next step.");
    }
}

/* =========================================
   DASHBOARD INITIALIZATION
========================================= */

function startDashboard() {
    buildDashboardHTML();
    addDashboardStyles();
    bindDashboardEvents();
    renderMemberDashboard();
}

/* =========================================
   START DASHBOARD
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    startDashboard();
});
