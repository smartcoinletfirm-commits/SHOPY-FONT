(() => {
  "use strict";

  window.SF = window.SF || {};
  const SF = window.SF;

  if (SF.membershipUpgradesInstalled) return;
  SF.membershipUpgradesInstalled = true;

  const TABLE = "membership_upgrade_requests";
  const BUCKET = "shopy-payment-proofs";
  const SESSION_KEY = "sf_upgrade_payment_session";

  const LEVELS = {
    1: { name: "Starter", price: 500 },
    2: { name: "Growth", price: 1005 },
    3: { name: "Professional", price: 2000 },
    4: { name: "Elite", price: 4500 }
  };

  const KE_UPGRADES = {
    "1-2": "https://pay.lipwa.app/p/8406d8dcf",
    "1-3": "https://pay.lipwa.app/p/d36e5ba25",
    "1-4": "https://pay.lipwa.app/p/60ff63db7",
    "2-3": "https://pay.lipwa.app/p/b3fc588f2",
    "2-4": "https://pay.lipwa.app/p/301193774",
    "3-4": "https://pay.lipwa.app/p/fee560205"
  };

  const KE_INITIAL = {
    1: "https://pay.lipwa.app/p/55fa76e1a",
    2: "https://pay.lipwa.app/p/72bdffab3",
    3: "https://pay.lipwa.app/p/0b41e0e5b",
    4: "https://pay.lipwa.app/p/40cb75768"
  };

  const INTERNATIONAL = {
    1: "https://shopyfont.nardopay.com/p/accountactivation",
    2: "https://shopyfont.nardopay.com/p/accountactivation-7g0fl2",
    3: "https://shopyfont.nardopay.com/p/accountactivation-ntuyl3",
    4: "https://shopyfont.nardopay.com/p/accountactivation-fpil"
  };

  const db = () => {
    if (typeof SF.getClient !== "function") {
      throw new Error("Database connection unavailable.");
    }
    return SF.getClient();
  };

  const user = () => SF.currentUser || null;

  const esc = value => {
    if (typeof SF.escapeHtml === "function") {
      return SF.escapeHtml(String(value ?? ""));
    }

    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);
  };

  const nameOf = level =>
    LEVELS[Number(level)]?.name || "Community";

  const priceOf = level =>
    Number(LEVELS[Number(level)]?.price || 0);

  const isKenya = country =>
    String(country || "").trim().toLowerCase() === "kenya";

  const difference = (current, target) =>
    Math.max(0, priceOf(target) - priceOf(current));

  const money = amount =>
    "KES " + Number(amount || 0).toLocaleString("en-KE");

  function paymentLink(country, current, target) {
    if (!LEVELS[target]) return null;

    if (!isKenya(country)) {
      return INTERNATIONAL[target] || null;
    }

    if (!current) {
      return KE_INITIAL[target] || null;
    }

    return KE_UPGRADES[`${current}-${target}`] || null;
  }

  async function getProfile() {
    if (!user()?.id) {
      throw new Error("Please log in again.");
    }

    if (SF.profile?.id === user().id) {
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

  function injectStyles() {
    if (document.getElementById("sfMembershipUpgradeStyles")) return;

    const style = document.createElement("style");
    style.id = "sfMembershipUpgradeStyles";

    style.textContent = `
      .sf-upgrade-workspace {
        margin-top:16px;
        padding:18px;
        background:#fff;
        border:1px solid #dce9e0;
        border-radius:15px;
        color:#183b2b;
      }

      .sf-upgrade-workspace h2 {
        margin:0 0 9px;
        font-size:21px;
      }

      .sf-upgrade-muted {
        color:#718078;
        font-size:12px;
        line-height:1.6;
      }

      .sf-upgrade-current {
        margin:14px 0;
        padding:14px;
        background:#eff8f2;
        border:1px solid #d7ebdd;
        border-radius:11px;
        line-height:1.8;
      }

      .sf-upgrade-workspace label {
        display:block;
        margin:13px 0 6px;
        font-size:12px;
        font-weight:800;
      }

      .sf-upgrade-workspace input,
      .sf-upgrade-workspace select {
        width:100%;
        min-height:44px;
        padding:10px;
        border:1px solid #d7e2da;
        border-radius:9px;
        background:#fff;
        color:#183b2b;
        box-sizing:border-box;
      }

      .sf-upgrade-price {
        margin-top:13px;
        padding:14px;
        border:1px solid #d9e9df;
        border-radius:10px;
        background:#f3faf5;
        line-height:1.8;
      }

      .sf-upgrade-btn {
        min-height:42px;
        margin-top:13px;
        padding:10px 16px;
        border:0;
        border-radius:9px;
        background:#087b49;
        color:#fff;
        font-weight:800;
        cursor:pointer;
      }

      .sf-upgrade-btn.secondary {
        background:#eaf4ed;
        color:#17623d;
      }

      .sf-upgrade-btn:disabled {
        opacity:.55;
        cursor:not-allowed;
      }

      .sf-upgrade-message {
        margin-top:12px;
        padding:11px;
        border-radius:9px;
        font-size:12px;
        line-height:1.6;
      }

      .sf-upgrade-message.error {
        background:#fff0f0;
        color:#a52d2d;
      }

      .sf-upgrade-message.success {
        background:#eaf8ef;
        color:#17683b;
      }

      .sf-upgrade-message.info {
        background:#edf5ff;
        color:#24518a;
      }

      .sf-upgrade-history,
      .sf-upgrade-admin {
        margin-top:20px;
        overflow-x:auto;
      }

      .sf-upgrade-history table,
      .sf-upgrade-admin table {
        width:100%;
        border-collapse:collapse;
        font-size:12px;
      }

      .sf-upgrade-history th,
      .sf-upgrade-history td,
      .sf-upgrade-admin th,
      .sf-upgrade-admin td {
        padding:9px;
        border-bottom:1px solid #e6ece7;
        text-align:left;
        vertical-align:top;
      }

      .sf-upgrade-status {
        display:inline-block;
        padding:5px 8px;
        border-radius:20px;
        background:#fff4d9;
        color:#805a13;
        font-size:10px;
        font-weight:800;
      }

      .sf-upgrade-status.approved {
        background:#e8f7ed;
        color:#17683b;
      }

      .sf-upgrade-status.rejected {
        background:#ffeded;
        color:#a52d2d;
      }

      .sf-upgrade-admin textarea {
        width:100%;
        min-height:55px;
        padding:8px;
        border:1px solid #d7e1da;
        border-radius:8px;
        box-sizing:border-box;
      }

      #sfMembershipUpgradeCard {
        border:1px solid #ccebdd !important;
        background:#f0fbf5 !important;
      }

      @media(max-width:600px) {
        .sf-upgrade-workspace { padding:13px; }
      }
    `;

    document.head.appendChild(style);
  }

  function showMessage(element, text, type = "info") {
    if (!element) return;
    element.className = "sf-upgrade-message " + type;
    element.textContent = text;
  }

  function addDashboardCard() {
    const overview = document.getElementById("sfMemberOverview");
    if (!overview) return;

    const grid = overview.querySelector(".sf-quick-grid");
    if (!grid || document.getElementById("sfMembershipUpgradeCard")) {
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.id = "sfMembershipUpgradeCard";
    button.className = "sf-quick-card";

    button.innerHTML = `
      <span class="sf-quick-icon">↑</span>
      <strong>Upgrade Account</strong>
      <small>Move to a higher membership level.</small>
    `;

    button.addEventListener("click", openMemberWorkspace);
    grid.appendChild(button);
  }

  async function openMemberWorkspace() {
    const overview = document.getElementById("sfMemberOverview");
    if (!overview) {
      alert("Member dashboard is not ready. Refresh the page.");
      return;
    }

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
      '<p class="sf-upgrade-muted">Loading membership details…</p>';

    workspace.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    try {
      const profile = await getProfile();

      if (profile.account_status !== "approved") {
        workspace.innerHTML = `
          <h2>Upgrade Account</h2>
          <p class="sf-upgrade-message error">
            Your account must be approved before upgrading.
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
          <h2>Membership level</h2>
          <div class="sf-upgrade-current">
            You are already at the highest level: <strong>Elite</strong>.
          </div>
        `;
        return;
      }

      const { data: pending, error: pendingError } = await db()
        .from(TABLE)
        .select("id,status,requested_level,submitted_at")
        .eq("user_id", profile.id)
        .eq("status", "pending_review")
        .order("submitted_at", { ascending: false })
        .limit(1);

      if (pendingError) throw pendingError;

      if (pending?.length) {
        workspace.innerHTML = `
          <h2>Upgrade under review</h2>
          <div class="sf-upgrade-current">
            Your request for
            <strong>${esc(nameOf(pending[0].requested_level))}</strong>
            is awaiting administrator review.
          </div>
          <p class="sf-upgrade-muted">
            Your current membership remains active until approval.
          </p>
          <button class="sf-upgrade-btn secondary"
            id="sfUpgradeRefresh" type="button">
            Refresh status
          </button>
          <div id="sfUpgradeHistory"></div>
        `;

        workspace.querySelector("#sfUpgradeRefresh")
          .addEventListener("click", openMemberWorkspace);

        await loadMemberHistory(workspace, profile.id);
        return;
      }

      const savedPayment = (() => {
        try {
          return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
        } catch (_) {
          return null;
        }
      })();

      const restoredTarget =
        savedPayment &&
        savedPayment.userId === profile.id &&
        Number(savedPayment.current) === current
          ? Number(savedPayment.target)
          : null;

      workspace.innerHTML = `
        <h2>Upgrade your membership</h2>

        <p class="sf-upgrade-muted">
          Select any higher membership level. You do not need to
          upgrade one level at a time. For Kenya payments, you pay
          only the difference between your current and selected level.
        </p>

        <div class="sf-upgrade-current">
          Current membership:
          <strong>${esc(nameOf(current))}</strong><br>
          Current level value:
          <strong>${money(priceOf(current))}</strong>
        </div>

        <label for="sfUpgradeLevel">Choose your new level</label>

        <select id="sfUpgradeLevel">
          ${choices.map(level => `
            <option value="${level}"
              ${level === restoredTarget ? "selected" : ""}>
              Level ${level} — ${esc(nameOf(level))}
            </option>
          `).join("")}
        </select>

        <div class="sf-upgrade-price" id="sfUpgradePrice"></div>

        <button type="button"
          class="sf-upgrade-btn"
          id="sfUpgradePay">
          Continue to payment
        </button>

        <div id="sfUpgradeProofArea" hidden>
          <p class="sf-upgrade-muted">
            After payment, return here and submit your reference
            or receipt for administrator verification.
          </p>

          <label for="sfUpgradeReference">Payment reference</label>
          <input id="sfUpgradeReference"
            type="text" maxlength="150"
            placeholder="Enter payment reference">

          <label for="sfUpgradeReceipt">Payment receipt</label>
          <input id="sfUpgradeReceipt"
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

      let paymentOpened = Boolean(
        restoredTarget && savedPayment?.paymentOpened
      );

      function updatePrice() {
        const target = Number(select.value);

        const amount = difference(current, target);

        price.innerHTML = `
          <strong>${esc(nameOf(current))} → ${esc(nameOf(target))}</strong>
          <br>
          Current value: <strong>${money(priceOf(current))}</strong>
          <br>
          New level value: <strong>${money(priceOf(target))}</strong>
          <hr>
          <strong style="font-size:18px;color:#087b49">
            ${isKenya(profile.country)
              ? "Amount to pay: " + money(amount)
              : "Payment amount shown at NardoPay checkout"}
          </strong>
          <br>
          <small>Payment provider: ${isKenya(profile.country)
            ? "Lipwa"
            : "NardoPay"}</small>
        `;

        if (!paymentOpened || Number(select.value) !== restoredTarget) {
          proofArea.hidden = true;
        }
      }

      select.addEventListener("change", () => {
        paymentOpened = false;
        proofArea.hidden = true;
        sessionStorage.removeItem(SESSION_KEY);
        updatePrice();
      });

      updatePrice();

      if (paymentOpened) {
        proofArea.hidden = false;
        payButton.textContent = "Payment page opened";
        payButton.disabled = true;

        showMessage(
          info,
          "Welcome back. Enter your payment reference or upload your receipt.",
          "success"
        );
      }

      payButton.addEventListener("click", () => {
        const target = Number(select.value);
        const link = paymentLink(profile.country, current, target);

        if (!link) {
          showMessage(
            info,
            "Payment link unavailable. Contact support.",
            "error"
          );
          return;
        }

        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
          userId: profile.id,
          current,
          target,
          paymentOpened: true,
          createdAt: Date.now()
        }));

        paymentOpened = true;
        window.location.assign(link);
      });

      submitButton.addEventListener("click", async () => {
        const target = Number(select.value);

        if (!paymentOpened) {
          showMessage(
            info,
            "Please open the payment page first.",
            "error"
          );
          return;
        }

        const reference = workspace
          .querySelector("#sfUpgradeReference")
          .value.trim();

        const file = workspace
          .querySelector("#sfUpgradeReceipt")
          .files[0];

        if (!reference && !file) {
          showMessage(
            info,
            "Enter a payment reference or upload your receipt.",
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
            showMessage(
              info,
              "Receipt must be JPG, PNG, WEBP or PDF.",
              "error"
            );
            return;
          }

          if (file.size > 10 * 1024 * 1024) {
            showMessage(
              info,
              "Receipt must not exceed 10MB.",
              "error"
            );
            return;
          }
        }

        submitButton.disabled = true;
        showMessage(info, "Submitting your request…", "info");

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
              .from(BUCKET)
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
              data?.message || "Upgrade request could not be submitted."
            );
          }

          sessionStorage.removeItem(SESSION_KEY);

          showMessage(
            info,
            "Your upgrade request has been submitted. Your membership will change only after administrator approval.",
            "success"
          );

          await openMemberWorkspace();

        } catch (error) {
          console.error("Membership upgrade submission:", error);

          if (proofPath) {
            try {
              await db().storage.from(BUCKET).remove([proofPath]);
            } catch (cleanupError) {
              console.warn("Receipt cleanup failed:", cleanupError);
            }
          }

          showMessage(
            info,
            error.message || "Could not submit your request.",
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
        <p class="sf-upgrade-message error">
          ${esc(error.message || "Could not load membership details.")}
        </p>
      `;
    }
  }

  SF.openMembershipUpgradeWorkspace = openMemberWorkspace;

  async function loadMemberHistory(workspace, userId) {
    const holder = workspace.querySelector("#sfUpgradeHistory");
    if (!holder) return;

    const { data, error } = await db()
      .from(TABLE)
      .select(
        "id,current_level,requested_level,status,submitted_at,admin_note,amount_kes,currency"
      )
      .eq("user_id", userId)
      .order("submitted_at", { ascending: false })
      .limit(10);

    if (error) {
      holder.innerHTML =
        '<p class="sf-upgrade-muted">History temporarily unavailable.</p>';
      console.error(error);
      return;
    }

    if (!data?.length) {
      holder.innerHTML = "";
      return;
    }

        holder.innerHTML = `
      <h3>Upgrade request history</h3>
      <table>
        <thead>
          <tr>
            <th>Upgrade</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          ${data.map(item => `
            <tr>
              <td>
                ${esc(nameOf(item.current_level))}
                →
                <strong>${esc(nameOf(item.requested_level))}</strong>
              </td>
              <td>
                ${
                  item.amount_kes != null
                    ? money(item.amount_kes)
                    : "NardoPay"
                }
              </td>
              <td>
                <span class="sf-upgrade-status ${esc(item.status)}">
                  ${esc(String(item.status || "").replace(/_/g, " "))}
                </span>
              </td>
              <td>
                ${
                  item.submitted_at
                    ? new Date(item.submitted_at).toLocaleDateString()
                    : "—"
                }
              </td>
            </tr>
            ${
              item.admin_note
                ? `
                  <tr>
                    <td colspan="4">
                      <small>Admin note: ${esc(item.admin_note)}</small>
                    </td>
                  </tr>
                `
                : ""
            }
          `).join("")}
        </tbody>
      </table>
    `;
  }

  /* ADMIN TAB INTEGRATION */

  function installAdminTab() {
    if (
      typeof SF.adminTabs === "function" &&
      !SF._upgradeTabsWrapped
    ) {
      const originalTabs = SF.adminTabs;

      SF.adminTabs = function (...args) {
        let html = originalTabs.apply(this, args);

        if (!html.includes('data-admin-tab="membership-upgrades"')) {
          html = html.replace(
            "</div>",
            `<button class="btn ${
              SF.adminTab === "membership-upgrades"
                ? "btn-gold"
                : "btn-outline"
            }" data-admin-tab="membership-upgrades">
              Membership Upgrades
            </button></div>`
          );
        }

        return html;
      };

      SF._upgradeTabsWrapped = true;
    }

    if (
      typeof SF.loadAdmin === "function" &&
      !SF._upgradeLoadWrapped
    ) {
      const originalLoadAdmin = SF.loadAdmin;

      SF.loadAdmin = async function (
        tab = SF.adminTab || "notifications"
      ) {
        if (tab !== "membership-upgrades") {
          return originalLoadAdmin.call(this, tab);
        }

        SF.adminTab = "membership-upgrades";
        return renderAdminUpgrades();
      };

      SF._upgradeLoadWrapped = true;
    }
  }

  /* ADMIN MEMBERSHIP UPGRADE REQUESTS */

  async function renderAdminUpgrades() {
    const box = document.getElementById("adminContent");
    if (!box) return;

    if (
      !user() ||
      typeof SF.checkAdmin !== "function" ||
      !(await SF.checkAdmin())
    ) {
      box.innerHTML = "<p>Administrator access is required.</p>";
      return;
    }

    box.innerHTML =
      (typeof SF.adminTabs === "function" ? SF.adminTabs() : "") +
      '<p class="sf-upgrade-muted">Loading membership upgrade requests…</p>';

    try {
      const { data: requests, error } = await db()
        .from(DB_TABLE)
        .select("*")
        .order("submitted_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      const ids = [
        ...new Set(
          (requests || [])
            .map(row => row.user_id)
            .filter(Boolean)
        )
      ];

      let profiles = [];

      if (ids.length) {
        const result = await db()
          .from("profiles")
          .select("id,full_name,email,country")
          .in("id", ids);

        if (result.error) throw result.error;

        profiles = result.data || [];
      }

      const profileMap = new Map(
        profiles.map(profile => [profile.id, profile])
      );

      const content = requests && requests.length
        ? `
          <div class="sf-upgrade-admin">
            <h2>Membership upgrade requests</h2>

            <p class="sf-upgrade-muted">
              Review payment evidence before approving an upgrade.
              Approving a request updates the member's membership level.
            </p>

            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Upgrade</th>
                  <th>Payment</th>
                  <th>Submitted</th>
                  <th>Review</th>
                </tr>
              </thead>

              <tbody>
                ${requests.map(row => {
                  const profile = profileMap.get(row.user_id) || {};
                  const pending = row.status === "pending_review";

                  return `
                    <tr>
                      <td>
                        <strong>
                          ${esc(profile.full_name || "Member")}
                        </strong>
                        <br>
                        <small>${esc(profile.email || "")}</small>
                        <br>
                        <small>
                          ${esc(profile.country || row.country || "")}
                        </small>
                      </td>

                      <td>
                        ${esc(nameOf(row.current_level))}
                        →
                        <strong>
                          ${esc(nameOf(row.requested_level))}
                        </strong>
                      </td>

                      <td>
                        <strong>${esc(row.payment_provider || "")}</strong>
                        <br>

                        ${
                          row.amount_kes != null
                            ? `<strong>${money(row.amount_kes)}</strong><br>`
                            : "International checkout amount<br>"
                        }

                        Reference:
                        ${esc(row.payment_reference || "Not provided")}
                        <br>

                        ${
                          row.payment_link
                            ? `
                              <a
                                href="${esc(row.payment_link)}"
                                target="_blank"
                                rel="noopener noreferrer">
                                Payment link
                              </a>
                              <br>
                            `
                            : ""
                        }

                        ${
                          row.proof_path
                            ? `
                              <button
                                type="button"
                                class="sf-upgrade-btn secondary"
                                data-upgrade-proof="${esc(row.proof_path)}">
                                View receipt
                              </button>
                            `
                            : ""
                        }
                      </td>

                      <td>
                        ${
                          row.submitted_at
                            ? new Date(row.submitted_at).toLocaleString()
                            : "—"
                        }
                      </td>

                      <td>
                        <span class="sf-upgrade-status ${esc(row.status)}">
                          ${esc(String(row.status || "").replace(/_/g, " "))}
                        </span>

                        ${
                          pending
                            ? `
                              <textarea
                                id="sfUpgradeNote_${esc(row.id)}"
                                placeholder="Optional admin note">
                              </textarea>

                              <button
                                type="button"
                                class="sf-upgrade-btn"
                                data-upgrade-decision="approved"
                                data-upgrade-id="${esc(row.id)}">
                                Approve
                              </button>

                              <button
                                type="button"
                                class="sf-upgrade-btn secondary"
                                data-upgrade-decision="rejected"
                                data-upgrade-id="${esc(row.id)}">
                                Reject
                              </button>
                            `
                            : `
                              ${
                                row.admin_note
                                  ? `<p><small>${esc(row.admin_note)}</small></p>`
                                  : ""
                              }
                            `
                        }
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `
        : `
          <div class="sf-upgrade-admin">
            <h2>Membership upgrade requests</h2>
            <p class="sf-upgrade-muted">
              There are currently no upgrade requests.
            </p>
          </div>
        `;

      box.innerHTML =
        (typeof SF.adminTabs === "function" ? SF.adminTabs() : "") +
        content;

      /* APPROVE OR REJECT */

      box.querySelectorAll("[data-upgrade-decision]")
        .forEach(button => {
          button.addEventListener("click", async () => {
            const id = button.dataset.upgradeId;
            const decision = button.dataset.upgradeDecision;

            const noteElement = box.querySelector(
              `#sfUpgradeNote_${CSS.escape(id)}`
            );

            const note = noteElement
              ? noteElement.value.trim()
              : "";

            const confirmed = window.confirm(
              decision === "approved"
                ? "Confirm that payment has been verified and approve this membership upgrade?"
                : "Are you sure you want to reject this membership upgrade?"
            );

            if (!confirmed) return;

            button.disabled = true;
            button.textContent = "Processing…";

            try {
              const { data, error } = await db().rpc(
                "sf_admin_review_membership_upgrade",
                {
                  p_request_id: id,
                  p_decision: decision,
                  p_admin_note: note || null
                }
              );

              if (error) throw error;

              if (!data || data.success !== true) {
                throw new Error(
                  data?.message ||
                  "The review could not be completed."
                );
              }

              alert(
                decision === "approved"
                  ? "Membership upgrade approved successfully."
                  : "Membership upgrade rejected."
              );

              await renderAdminUpgrades();

            } catch (error) {
              console.error(
                "Membership upgrade review:",
                error
              );

              alert(
                error.message ||
                "Could not process this membership upgrade."
              );

              button.disabled = false;
              button.textContent =
                decision === "approved" ? "Approve" : "Reject";
            }
          });
        });

      /* VIEW PRIVATE PAYMENT RECEIPTS */

      box.querySelectorAll("[data-upgrade-proof]")
        .forEach(button => {
          button.addEventListener("click", async () => {
            const path = button.dataset.upgradeProof;

            button.disabled = true;
            button.textContent = "Opening…";

            try {
              const { data, error } = await db()
                .storage
                .from(STORAGE_BUCKET)
                .createSignedUrl(path, 300);

              if (error) throw error;

              if (!data?.signedUrl) {
                throw new Error(
                  "Receipt link could not be created."
                );
              }

              window.open(
                data.signedUrl,
                "_blank",
                "noopener,noreferrer"
              );

            } catch (error) {
              console.error("Payment receipt:", error);

              alert(
                error.message ||
                "Could not open the payment receipt."
              );

            } finally {
              button.disabled = false;
              button.textContent = "View receipt";
            }
          });
        });

    } catch (error) {
      console.error("Admin membership upgrades:", error);

      box.innerHTML =
        (typeof SF.adminTabs === "function" ? SF.adminTabs() : "") +
        `
          <p class="sf-upgrade-message error">
            ${esc(error.message || "Could not load upgrade requests.")}
          </p>
        `;
    }
  }

  /* INSTALLATION */

  function install() {
    injectStyles();
    installAdminTab();

    if (
      typeof SF.renderMemberDashboard === "function" &&
      !SF._upgradeDashboardWrapped
    ) {
      const originalRender = SF.renderMemberDashboard;

      SF.renderMemberDashboard = function (...args) {
        const result = originalRender.apply(this, args);

        Promise.resolve(result).finally(() => {
          addDashboardCard();
        });

        return result;
      };

      SF._upgradeDashboardWrapped = true;
    }

    addDashboardCard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install);
  } else {
    install();
  }

  window.addEventListener("load", () => {
    install();
    addDashboardCard();
  });

})();
