/* =========================================================
   SHOPY FONT — MEMBER DASHBOARD
   Premium navy + emerald dashboard
   Complete replacement — Part 1 of 3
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
      margin:12px auto 28px;
      padding:0 12px;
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
      padding:18px;
      border-radius:18px;
      background:#14243e;
      color:#fff;
      box-shadow:0 8px 24px rgba(20,36,62,.10);
    }

    #sfMemberOverview .sf-brand-label {
      color:#a8c5e5;
      font-size:9px;
      font-weight:800;
      letter-spacing:1.5px;
    }

    #sfMemberOverview .sf-welcome h2 {
      margin:6px 0 4px;
      color:#fff;
      font-size:clamp(19px,4vw,25px);
      line-height:1.2;
      font-weight:850;
    }

    #sfMemberOverview .sf-welcome p {
      margin:0;
      color:#c5d3e4;
      font-size:11px;
    }

    #sfMemberOverview .sf-level {
      flex-shrink:0;
      padding:9px 12px;
      border:1px solid #54769a;
      border-radius:12px;
      background:#203b5d;
      color:#dff7e8;
      font-size:11px;
      font-weight:850;
      white-space:nowrap;
    }

    #sfMemberOverview .sf-section-heading {
      margin:20px 2px 10px;
      color:#172b45;
      font-size:13px;
      font-weight:850;
    }

    #sfMemberOverview .sf-referral {
      margin-top:16px;
      padding:15px;
      border:1px solid #dfe9e3;
      border-radius:15px;
      background:#fff;
    }

    #sfMemberOverview .sf-referral h3 {
      margin:0 0 5px;
      color:#172b45;
      font-size:13px;
      font-weight:850;
    }

    #sfMemberOverview .sf-referral p {
      margin:0 0 10px;
      color:#77869a;
      font-size:10px;
      line-height:1.5;
    }

    #sfMemberOverview .sf-referral-link {
      display:block;
      width:100%;
      min-width:0;
      min-height:42px;
      padding:10px;
      border:1px solid #dce6df;
      border-radius:9px;
      outline:none;
      background:#f7faf8;
      color:#176b42;
      font-size:11px;
      font-weight:700;
    }

    #sfMemberOverview .sf-referral-actions {
      display:flex;
      gap:8px;
      margin-top:9px;
    }

    #sfMemberOverview .sf-referral-actions button {
      flex:1;
      min-height:38px;
      padding:9px;
      border:0;
      border-radius:9px;
      background:#16834b;
      color:#fff;
      font-size:10px;
      font-weight:850;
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
      gap:8px;
      margin-top:12px;
    }

    #sfMemberOverview .sf-referral-stats article {
      min-width:0;
      padding:10px 7px;
      border:1px solid #e7ede9;
      border-radius:10px;
      background:#fbfdfb;
    }

    #sfMemberOverview .sf-referral-stats span {
      display:block;
      color:#7b8b80;
      font-size:9px;
      line-height:1.4;
    }

    #sfMemberOverview .sf-referral-stats strong {
      display:block;
      margin-top:5px;
      color:#16834b;
      font-size:17px;
      font-weight:900;
    }

    #sfMemberOverview button:disabled {
      opacity:.55;
      cursor:not-allowed;
    }

    @media(max-width:480px) {
      #sfMemberOverview {
        padding:0 9px;
      }

      #sfMemberOverview .sf-welcome {
        padding:15px;
        border-radius:15px;
      }

      #sfMemberOverview .sf-level {
        padding:8px;
        font-size:10px;
      }
    }

    @media(max-width:350px) {
      #sfMemberOverview .sf-welcome {
        align-items:flex-start;
        flex-direction:column;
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

  /*
   * APPROVED MEMBER DISPLAY
   * Internal account checks remain active.
   * Account status is never displayed to members.
   */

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
