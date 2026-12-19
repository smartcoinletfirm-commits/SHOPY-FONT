
(() => {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;

  if (SF.membershipUpgradesInstalled) return;
  SF.membershipUpgradesInstalled = true;

  const DB_TABLE = "membership_upgrade_requests";
  const STORAGE_BUCKET = "shopy-payment-proofs";

  const LEVELS = {
    1: { name: "Starter", price: 500 },
    2: { name: "Growth", price: 1005 },
    3: { name: "Professional", price: 2000 },
    4: { name: "Elite", price: 4500 }
  };

  // Exact Kenya differential payment links.
  const KENYA_UPGRADE_LINKS = {
    "1-2": "https://pay.lipwa.app/p/8406d8dcf",
    "1-3": "https://pay.lipwa.app/p/d36e5ba25",
    "1-4": "https://pay.lipwa.app/p/60ff63db7",
    "2-3": "https://pay.lipwa.app/p/b3fc588f2",
    "2-4": "https://pay.lipwa.app/p/301193774",
    "3-4": "https://pay.lipwa.app/p/fee560205"
  };

  // Existing full-package links, retained for level 0 accounts.
  const KENYA_INITIAL_LINKS = {
    1: "https://pay.lipwa.app/p/55fa76e1a",
    2: "https://pay.lipwa.app/p/72bdffab3",
    3: "https://pay.lipwa.app/p/0b41e0e5b",
    4: "https://pay.lipwa.app/p/40cb75768"
  };

  const INTERNATIONAL_LINKS = {
    1: "https://shopyfont.nardopay.com/p/accountactivation",
    2: "https://shopyfont.nardopay.com/p/accountactivation-7g0fl2",
    3: "https://shopyfont.nardopay.com/p/accountactivation-ntuyl3",
    4: "https://shopyfont.nardopay.com/p/accountactivation-fpil"
  };

  const esc = value => {
    if (typeof SF.escapeHtml === "function") {
      return SF.escapeHtml(String(value ?? ""));
    }

    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  };

  const db = () => {
    if (typeof SF.getClient !== "function") {
      throw new Error("SHOPY FONT database connection is unavailable.");
    }

    return SF.getClient();
  };

  const user = () => SF.currentUser || null;

  async function getProfile() {
    if (SF.profile && SF.profile.id === user()?.id) {
      return SF.profile;
    }

    const { data, error } = await db()
      .from("profiles")
      .select(
        "id,full_name,email,country,account_status,membership_level"
      )
      .eq("id", user().id)
      .single();

    if (error) throw error;

    SF.profile = data;
    return data;
  }

  function levelName(level) {
    return LEVELS[Number(level)]?.name || "Community";
  }

  function isKenya(country) {
    return String(country || "").trim().toLowerCase() === "kenya";
  }

  function provider(country) {
    return isKenya(country) ? "Lipwa" : "NardoPay";
  }

  function packagePrice(level) {
    return Number(LEVELS[Number(level)]?.price || 0);
  }

  function upgradeAmount(current, target) {
    current = Number(current || 0);
    target = Number(target);

    if (!LEVELS[target] || target <= current) return 0;

    if (current === 0) {
      return packagePrice(target);
    }

    return packagePrice(target) - packagePrice(current);
  }

  function paymentLink(country, current, target) {
    current = Number(current || 0);
    target = Number(target);

    if (!LEVELS[target]) return null;

    if (!isKenya(country)) {
      return INTERNATIONAL_LINKS[target] || null;
    }

    if (current === 0) {
      return KENYA_INITIAL_LINKS[target] || null;
    }

    return KENYA_UPGRADE_LINKS[`${current}-${target}`] || null;
  }

  function money(value) {
    return "KES " + Number(value || 0).toLocaleString("en-KE");
  }

  function priceDescription(country, current, target) {
    if (!isKenya(country)) {
      return "Your payment amount will be displayed at NardoPay checkout.";
    }

    const amount = upgradeAmount(current, target);

    return `
      <div>
        Current level value:
        <strong>${money(packagePrice(current))}</strong>
      </div>
      <div>
        New level value:
        <strong>${money(packagePrice(target))}</strong>
      </div>
      <div style="margin-top:9px;font-size:18px;color:#087b49">
        Amount to pay: ${money(amount)}
      </div>
      <small style="display:block;margin-top:6px;color:#64756b">
        You only pay the difference between your current and new level.
      </small>
    `;
  }

  function message(element, text, type = "info") {
    if (!element) return;

    element.className = "sf-upgrade-message " + type;
    element.textContent = text;
  }

  function injectStyles() {
    if (document.getElementById("sfMembershipUpgradeStyles")) return;

    const style = document.createElement("style");
    style.id = "sfMembershipUpgradeStyles";

    style.textContent = `
      #sfMembershipUpgradeCard {
        border: 1px solid #ccebdd;
        background: linear-gradient(135deg,#ffffff,#f0fbf5);
      }

      .sf-upgrade-workspace {
        margin-top: 20px;
        padding: 20px;
        background: #fff;
        border: 1px solid #e2eae5;
        border-radius: 16px;
        color: #172b22;
      }

      .sf-upgrade-workspace h2 {
        margin: 0 0 8px;
        font-size: 21px;
      }

      .sf-upgrade-muted {
        color: #718078;
        font-size: 13px;
        line-height: 1.6;
      }

      .sf-upgrade-current {
        padding: 14px;
        margin: 15px 0;
        border-radius: 12px;
        background: #eff8f2;
        border: 1px solid #d8ecdf;
        line-height: 1.7;
      }

      .sf-upgrade-workspace label {
        display: block;
        margin: 14px 0 7px;
        font-size: 13px;
        font-weight: 700;
      }

      .sf-upgrade-workspace select,
      .sf-upgrade-workspace input {
        width: 100%;
        min-height: 44px;
        padding: 10px 12px;
        border: 1px solid #d7e1da;
        border-radius: 9px;
        background: #fff;
        color: #172b22;
        box-sizing: border-box;
      }

      .sf-upgrade-price {
        margin-top: 12px;
        padding: 15px;
        background: #f1f8f4;
        border: 1px solid #d9eee1;
        border-radius: 10px;
        color: #244a36;
        line-height: 1.8;
      }

      .sf-upgrade-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 43px;
        padding: 10px 17px;
        border: 0;
        border-radius: 9px;
        background: #087b49;
        color: white;
        font-weight: 700;
        cursor: pointer;
        margin-top: 14px;
      }

      .sf-upgrade-btn.secondary {
        background: #edf4ef;
        color: #17623d;
      }

      .sf-upgrade-btn:disabled {
        opacity: .55;
        cursor: not-allowed;
      }

      .sf-upgrade-message {
        margin-top: 13px;
        padding: 11px;
        border-radius: 9px;
        font-size: 13px;
        line-height: 1.5;
      }

      .sf-upgrade-message.info {
        background: #edf5ff;
        color: #24518a;
      }

      .sf-upgrade-message.success {
        background: #eaf8ef;
        color: #17683b;
      }

      .sf-upgrade-message.error {
        background: #fff0f0;
        color: #a52d2d;
      }

      .sf-upgrade-history,
      .sf-upgrade-admin {
        margin-top: 22px;
        overflow-x: auto;
      }

      .sf-upgrade-history table,
      .sf-upgrade-admin table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }

      .sf-upgrade-history th,
      .sf-upgrade-history td,
      .sf-upgrade-admin th,
      .sf-upgrade-admin td {
        padding: 10px;
        border-bottom: 1px solid #e7ece8;
        text-align: left;
        vertical-align: top;
      }

      .sf-upgrade-status {
        display: inline-block;
        padding: 5px 9px;
        border-radius: 20px;
        background: #fff4d9;
        color: #805a13;
        font-size: 11px;
        font-weight: 700;
      }

      .sf-upgrade-status.approved {
        background: #e8f7ed;
        color: #17683b;
      }

      .sf-upgrade-status.rejected {
        background: #ffeded;
        color: #a52d2d;
      }

      .sf-upgrade-admin textarea {
        width: 100%;
        min-height: 55px;
        box-sizing: border-box;
        border: 1px solid #d7e1da;
        border-radius: 8px;
        padding: 8px;
      }

      .sf-upgrade-admin .sf-upgrade-btn {
        margin: 4px 3px 4px 0;
        min-height: 34px;
        padding: 7px 10px;
        font-size: 12px;
      }

      @media(max-width:600px) {
        .sf-upgrade-workspace {
          padding: 14px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function addDashboardCard() {
    const overview = document.getElementById("sfMemberOverview");

    if (
      !overview ||
      document.getElementById("sfMembershipUpgradeCard")
    ) return;

    const grid = overview.querySelector(".sf-quick-grid");
    if (!grid) return;

    const card = document.createElement("button");
    card.type = "button";
    card.id = "sfMembershipUpgradeCard";
    card.className = "sf-quick-card";

    card.innerHTML = `
      <span class="sf-quick-icon">↑</span>
      <strong>Upgrade Account</strong>
      <small>Move to a higher SHOPY FONT membership level.</small>
    `;

    card.addEventListener("click", openMemberWorkspace);
    grid.appendChild(card);
  }

  async function openMemberWorkspace() {
    const overview = document.getElementById("sfMemberOverview");
    if (!overview) return;

    let workspace = document.getElementById(
      "sfMembershipUpgradeWorkspace"
    );

    if (!workspace) {
      workspace = document.createElement("section");
      workspace.id = "sfMembershipUpgradeWorkspace";
      workspace.className = "sf-upgrade-workspace";
      overview.appendChild(workspace);
    }

    workspace.innerHTML =
      '<p class="sf-upgrade-muted">Loading your membership details…</p>';

    workspace.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    try {
      const profile = await getProfile();

      if (profile.account_status !== "approved") {
        workspace.innerHTML = `
          <h2>Upgrade Account</h2>
          <p class="sf-upgrade-muted">
            Your account must be approved before you can request a membership upgrade.
          </p>
        `;
        return;
      }

      const current = Number(profile.membership_level || 0);

      const choices = Object.keys(LEVELS)
        .map(Number)
        .filter(level => level > current);

      if (!choices.length) {
        workspace.innerHTML = `
          <h2>Upgrade Account</h2>
          <p class="sf-upgrade-muted">
            You are already at the highest membership level: Elite.
          </p>
        `;
        return;
      }

      const { data: pending, error: pendingError } = await db()
        .from(DB_TABLE)
        .select("id,status,requested_level,submitted_at")
        .eq("user_id", profile.id)
        .eq("status", "pending_review")
        .order("submitted_at", { ascending: false })
        .limit(1);

      if (pendingError) throw pendingError;

      if (pending?.length) {
        workspace.innerHTML = `
          <h2>Upgrade request under review</h2>

          <div class="sf-upgrade-current">
            Your request to upgrade to
            <strong>${esc(levelName(pending[0].requested_level))}</strong>
            has been submitted and is awaiting administrator review.
          </div>

          <p class="sf-upgrade-muted">
            Your current membership access remains unchanged until the administrator approves your payment.
          </p>

          <button type="button"
            class="sf-upgrade-btn secondary"
            id="sfUpgradeRefresh">
            Refresh status
          </button>

          <div id="sfUpgradeHistory"></div>
        `;

        workspace.querySelector("#sfUpgradeRefresh")
          .addEventListener("click", openMemberWorkspace);

        await loadMemberHistory(workspace, profile.id);
        return;
      }

      workspace.innerHTML = `
        <h2>Upgrade your membership</h2>

        <p class="sf-upgrade-muted">
          Choose any higher membership level. You do not need to upgrade one level at a time.
          You only pay the difference between your current level and your selected level.
        </p>

        <div class="sf-upgrade-current">
          Current membership:
          <strong>${esc(levelName(current))}</strong>
          <br>
          Current level value:
          <strong>${money(packagePrice(current))}</strong>
        </div>

        <label for="sfUpgradeLevel">
          Select your new membership level
        </label>

        <select id="sfUpgradeLevel">
          ${choices.map(level => `
            <option value="${level}">
              Level ${level} — ${esc(levelName(level))}
            </option>
          `).join("")}
        </select>

        <div class="sf-upgrade-price" id="sfUpgradePrice"></div>

        <button type="button"
          class="sf-upgrade-btn"
          id="sfUpgradePay">
          Pay upgrade difference
        </button>

        <div id="sfUpgradeProofArea" hidden>

          <p class="sf-upgrade-muted">
            Complete payment using the payment page that opened.
            Then enter your payment reference or upload your receipt below.
          </p>

          <label for="sfUpgradeReference">
            Payment reference
          </label>

          <input
            id="sfUpgradeReference"
            type="text"
            maxlength="150"
            placeholder="Enter payment reference">

          <label for="sfUpgradeReceipt">
            Payment receipt (optional if reference is provided)
          </label>

          <input
            id="sfUpgradeReceipt"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf">

          <button type="button"
            class="sf-upgrade-btn"
            id="sfUpgradeSubmit">
            Submit upgrade request
          </button>
        </div>

        <div id="sfUpgradeMessage" aria-live="polite"></div>

        <div class="sf-upgrade-history" id="sfUpgradeHistory"></div>
      `;

      const select = workspace.querySelector("#sfUpgradeLevel");
      const price = workspace.querySelector("#sfUpgradePrice");
      const payButton = workspace.querySelector("#sfUpgradePay");
      const proofArea = workspace.querySelector("#sfUpgradeProofArea");
      const submitButton = workspace.querySelector("#sfUpgradeSubmit");
      const info = workspace.querySelector("#sfUpgradeMessage");

      let paymentOpened = false;

      function updatePrice() {
        const target = Number(select.value);

        price.innerHTML = `
          <strong>${esc(levelName(current))} → ${esc(levelName(target))}</strong>
          <br>
          ${priceDescription(profile.country, current, target)}
          <br>
          <small>Payment provider: ${esc(provider(profile.country))}</small>
        `;

        paymentOpened = false;
        proofArea.hidden = true;
        payButton.disabled = false;
        payButton.textContent = "Pay upgrade difference";

        message(info, "");
      }

      select.addEventListener("change", updatePrice);
      updatePrice();

      payButton.addEventListener("click", () => {
        const target = Number(select.value);

        const link = paymentLink(
          profile.country,
          current,
          target
        );

        if (!link) {
          message(
            info,
            "The payment link is not available. Please contact support.",
            "error"
          );
          return;
        }

        // Open synchronously inside the click event.
        const paymentWindow = window.open(
          link,
          "_blank",
          "noopener,noreferrer"
        );

        if (!paymentWindow) {
          message(
            info,
            "Your browser blocked the payment page. Please allow pop-ups and try again.",
            "error"
          );
          return;
        }

        paymentOpened = true;
        proofArea.hidden = false;

        payButton.disabled = true;
        payButton.textContent = "Payment page opened";

        message(
          info,
          isKenya(profile.country)
            ? `Complete your payment of ${money(upgradeAmount(current, target))}. Then submit your reference or receipt.`
            : "Complete your payment at NardoPay checkout, then submit your payment reference or receipt.",
          "info"
        );
      });

      submitButton.addEventListener("click", async () => {
        if (!paymentOpened) {
          message(
            info,
            "Please open the payment page first.",
            "error"
          );
          return;
        }

        const target = Number(select.value);

        const reference = workspace
          .querySelector("#sfUpgradeReference")
          .value.trim();

        const file = workspace
          .querySelector("#sfUpgradeReceipt")
          .files[0];

        if (!reference && !file) {
          message(
            info,
            "Enter a payment reference or upload your payment receipt.",
            "error"
          );
          return;
        }

        if (file) {
          const allowed = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "application/pdf"
          ];

          if (!allowed.includes(file.type)) {
            message(
              info,
              "Receipt must be a JPG, PNG, WEBP or PDF file.",
              "error"
            );
            return;
          }

          if (file.size > 10 * 1024 * 1024) {
            message(
              info,
              "Receipt must not exceed 10MB.",
              "error"
            );
            return;
          }
        }

        submitButton.disabled = true;

        message(
          info,
          "Submitting your upgrade request…",
          "info"
        );

        let proofPath = null;

        try {
          if (file) {
            const safeName = file.name
              .replace(/[^a-zA-Z0-9._-]/g, "_")
              .slice(-100);

            proofPath =
              `${profile.id}/${crypto.randomUUID()}_${safeName}`;

            const { error: uploadError } = await db()
              .storage
              .from(STORAGE_BUCKET)
              .upload(proofPath, file, {
                cacheControl: "3600",
                upsert: false,
                contentType: file.type
              });

            if (uploadError) throw uploadError;
          }

          const { data, error } = await db().rpc(
            "sf_submit_membership_upgrade",
            {
              p_requested_level: target,
              p_payment_reference: reference || null,
              p_proof_path: proofPath
            }
          );

          if (error) throw error;

          if (!data || data.success !== true) {
            throw new Error(
              data?.message || "Your request could not be submitted."
            );
          }

          message(
            info,
            "Your upgrade request has been submitted. Your membership will change only after administrator approval.",
            "success"
          );

          await openMemberWorkspace();

        } catch (error) {
          console.error("Membership upgrade submission:", error);

          if (proofPath) {
            try {
              await db()
                .storage
                .from(STORAGE_BUCKET)
                .remove([proofPath]);
            } catch (removeError) {
              console.warn("Receipt cleanup failed:", removeError);
            }
          }

          message(
            info,
            error.message || "Could not submit your upgrade request.",
            "error"
          );

          submitButton.disabled = false;
        }
      });

      await loadMemberHistory(workspace, profile.id);

    } catch (error) {
      console.error("Membership upgrade workspace:", error);

      workspace.innerHTML = `
        <h2>Upgrade Account</h2>
        <p class="sf-upgrade-
