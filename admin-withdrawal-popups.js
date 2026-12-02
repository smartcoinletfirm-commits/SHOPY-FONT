
/* =====================================================
   SHOPY FONT — ADMIN WITHDRAWAL POPUP MANAGER
   Member-specific notification image assignments
   ===================================================== */

window.SF = window.SF || {};

(() => {
  const SF = window.SF;

  if (SF.withdrawalPopupAdminInstalled) return;
  SF.withdrawalPopupAdminInstalled = true;

  const BUCKET = "sf-withdrawal-notifications";

  const esc = value =>
    SF.adminEscape
      ? SF.adminEscape(value)
      : String(value ?? "");

  /* --------------------------------------------------
     ADD ADMIN TAB
  -------------------------------------------------- */

  const originalAdminTabs = SF.adminTabs;

  SF.adminTabs = function () {
    const html = originalAdminTabs();

    return html.replace(
      "</div>",
      `
        <button
          class="btn ${
            SF.adminTab === "withdrawal-popups"
              ? "btn-gold"
              : "btn-outline"
          }"
          data-admin-tab="withdrawal-popups">
          Withdrawal Popups
        </button>
      </div>
      `
    );
  };

  /* --------------------------------------------------
     LOAD MEMBERS AND EXISTING ASSIGNMENTS
  -------------------------------------------------- */

  SF.adminWithdrawalPopups = async function () {
    const db = SF.getClient();

    const [membersResult, popupResult] =
      await Promise.all([

        db.from("profiles")
          .select("id,full_name,email,phone,country,account_status,role")
          .eq("role", "member")
          .order("full_name", { ascending: true })
          .limit(1000),

        db.from("sf_withdrawal_popups")
          .select(`
            id,
            user_id,
            image_url,
            title,
            message,
            min_amount_usd,
            max_amount_usd,
            display_mode,
            is_active,
            shown_at,
            created_at
          `)
          .order("created_at", { ascending: false })
          .limit(200)

      ]);

    if (membersResult.error) throw membersResult.error;
    if (popupResult.error) throw popupResult.error;

    const members = membersResult.data || [];
    const popups = popupResult.data || [];

    const memberMap = new Map(
      members.map(member => [member.id, member])
    );

    const memberOptions = members.map(member => `
      <option value="${esc(member.id)}">
        ${esc(member.full_name || "Unnamed member")}
        — ${esc(member.email || member.phone || member.id)}
        (${esc(member.account_status || "unknown")})
      </option>
    `).join("");

    const popupCards = popups.map(popup => {
      const member = memberMap.get(popup.user_id) || {};

      const range =
        popup.max_amount_usd === null
          ? `Minimum $${Number(popup.min_amount_usd).toFixed(2)}`
          : `$${Number(popup.min_amount_usd).toFixed(2)} – $${Number(popup.max_amount_usd).toFixed(2)}`;

      return `
        <article class="admin-row"
          style="
            display:block;
            margin:14px 0;
            padding:16px;
            border-radius:15px;
          ">

          <div style="
            display:flex;
            gap:15px;
            align-items:flex-start;
            flex-wrap:wrap;
          ">

            <img
              src="${esc(popup.image_url)}"
              alt="Notification image"
              loading="lazy"
              style="
                width:115px;
                height:145px;
                object-fit:contain;
                background:#f1f5f9;
                border-radius:10px;
                border:1px solid #e2e8f0;
              ">

            <div style="flex:1;min-width:190px;">

              <h3 style="margin:0 0 8px;">
                ${esc(popup.title || "SHOPY FONT Notification")}
              </h3>

              <p>
                <strong>Member:</strong>
                ${esc(member.full_name || "Member not found")}
              </p>

              <p class="muted">
                ${esc(member.email || "")}
                ${member.phone ? " · " + esc(member.phone) : ""}
              </p>

              <p>
                <strong>Withdrawal condition:</strong>
                ${esc(range)}
              </p>

              <p>
                <strong>Display:</strong>
                ${popup.display_mode === "once"
                  ? "Once only"
                  : "Every qualifying withdrawal"}
              </p>

              <p>
                <strong>Status:</strong>
                ${popup.is_active ? "Active" : "Inactive"}
              </p>

              <p class="muted">
                ${
                  popup.shown_at
                    ? "First shown: " +
                      esc(new Date(popup.shown_at).toLocaleString())
                    : "Not shown yet"
                }
              </p>

              <div class="admin-actions">
                <button
                  type="button"
                  class="btn ${popup.is_active ? "btn-outline" : "btn-gold"}"
                  data-toggle-withdrawal-popup="${esc(popup.id)}"
                  data-next-active="${popup.is_active ? "false" : "true"}">

                  ${popup.is_active ? "Deactivate" : "Activate"}

                </button>
              </div>

            </div>
          </div>
        </article>
      `;
    }).join("");

    return `
      <section style="max-width:900px;margin:auto;">

        <h2>Withdrawal notification manager</h2>

        <p class="muted">
          Assign a notification image to an individual member.
          The image is checked after a successful qualifying withdrawal
          and appears after an eight-second delay.
        </p>

        <form
          id="sfWithdrawalPopupAdminForm"
          class="form-card"
          style="margin:20px 0;padding:20px;">

          <h3>Create a member notification</h3>

          <label>
            Select member

            <select name="user_id" required>
              <option value="">Choose a member</option>
              ${memberOptions}
            </select>
          </label>

          <label>
            Notification title

            <input
              type="text"
              name="title"
              maxlength="120"
              value="SHOPY FONT Notification"
              required>
          </label>

          <label>
            Notification message

            <textarea
              name="message"
              rows="3"
              maxlength="1000"
              placeholder="Enter the message the member should see"></textarea>
          </label>

          <label>
            Notification image

            <input
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              required>
          </label>

          <p class="muted">
            Accepted formats: JPG, PNG and WEBP.
            Maximum image size: 5 MB.
          </p>

          <div class="form-grid">

            <label>
              Minimum withdrawal (USD)

              <input
                type="number"
                name="min_amount_usd"
                min="0"
                step="0.01"
                value="0"
                required>
            </label>

            <label>
              Maximum withdrawal (USD)

              <input
                type="number"
                name="max_amount_usd"
                min="0"
                step="0.01"
                placeholder="Leave empty for no maximum">
            </label>

          </div>

          <label>
            Display frequency

            <select name="display_mode" required>
              <option value="once">Show once only</option>
              <option value="every_time">
                Show after every qualifying withdrawal
              </option>
            </select>
          </label>

          <button
            type="submit"
            class="btn btn-gold"
            style="width:100%;">

            Upload and assign notification

          </button>

          <p
            id="sfWithdrawalPopupAdminMessage"
            class="form-message"
            role="status">
          </p>

        </form>

        <h2 style="margin-top:30px;">
          Assigned notifications (${popups.length})
        </h2>

        ${
          popupCards ||
          `<p class="muted">No withdrawal notifications have been assigned yet.</p>`
        }

      </section>
    `;
  };

  /* --------------------------------------------------
     CREATE AND UPLOAD NOTIFICATION
  -------------------------------------------------- */

  async function createWithdrawalPopup(form) {
    const db = SF.getClient();
    const formData = new FormData(form);

    const userId = String(
      formData.get("user_id") || ""
    ).trim();

    const title = String(
      formData.get("title") || ""
    ).trim();

    const message = String(
      formData.get("message") || ""
    ).trim();

    const image = formData.get("image");

    const minAmount = Number(
      formData.get("min_amount_usd")
    );

    const maxRaw = String(
      formData.get("max_amount_usd") || ""
    ).trim();

    const maxAmount =
      maxRaw === "" ? null : Number(maxRaw);

    const displayMode = String(
      formData.get("display_mode")
    );

    if (!userId) {
      throw new Error("Select a member.");
    }

    if (!image || !image.size) {
      throw new Error("Choose a notification image.");
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(image.type)) {
      throw new Error("Use a JPG, PNG or WEBP image.");
    }

    if (image.size > 5 * 1024 * 1024) {
      throw new Error("The image must not exceed 5 MB.");
    }

    if (!Number.isFinite(minAmount) || minAmount < 0) {
      throw new Error("Enter a valid minimum amount.");
    }

    if (
      maxAmount !== null &&
      (!Number.isFinite(maxAmount) || maxAmount < minAmount)
    ) {
      throw new Error(
        "The maximum must be greater than or equal to the minimum."
      );
    }

    if (!["once", "every_time"].includes(displayMode)) {
      throw new Error("Select a valid display frequency.");
    }

    const extensionMap = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    };

    const extension = extensionMap[image.type];

    const filePath =
      userId + "/" +
      Date.now() + "-" +
      crypto.randomUUID() + "." +
      extension;

    const uploadResult = await db.storage
      .from(BUCKET)
      .upload(filePath, image, {
        cacheControl: "3600",
        upsert: false,
        contentType: image.type
      });

    if (uploadResult.error) {
      throw uploadResult.error;
    }

    const { data: publicData } = db.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

    const imageUrl = publicData?.publicUrl;

    if (!imageUrl) {
      throw new Error("Could not create the image URL.");
    }

    const { error: insertError } = await db
      .from("sf_withdrawal_popups")
      .insert({
        user_id: userId,
        image_url: imageUrl,
        title: title || "SHOPY FONT Notification",
        message: message || null,
        min_amount_usd: minAmount,
        max_amount_usd: maxAmount,
        display_mode: displayMode,
        is_active: true,
        created_by: SF.currentUser.id
      });

    if (insertError) {
      // Remove the uploaded file if saving the assignment fails.
      await db.storage
        .from(BUCKET)
        .remove([filePath]);

      throw insertError;
    }
  }

  /* --------------------------------------------------
     ACTIVATE / DEACTIVATE ASSIGNMENT
  -------------------------------------------------- */

  async function togglePopup(button) {
    const id = button.dataset.toggleWithdrawalPopup;
    const nextActive =
      button.dataset.nextActive === "true";

    button.disabled = true;

    try {
      const { error } = await SF.getClient()
        .from("sf_withdrawal_popups")
        .update({
          is_active: nextActive,
          updated_at: new Date().toISOString()
        })
        .eq("id", id);

      if (error) throw error;

      SF.showToast(
        nextActive
          ? "Withdrawal notification activated."
          : "Withdrawal notification deactivated."
      );

      await SF.loadAdmin("withdrawal-popups");

    } catch (error) {
      SF.showToast(
        error.message || "Unable to update notification."
      );

      button.disabled = false;
    }
  }

  /* --------------------------------------------------
     BIND ADMIN CONTROLS
  -------------------------------------------------- */

  function bindPopupControls(box) {
    const form = box.querySelector(
      "#sfWithdrawalPopupAdminForm"
    );

    if (form) {
      form.addEventListener("submit", async event => {
        event.preventDefault();

        const button = form.querySelector(
          '[type="submit"]'
        );

        const message = form.querySelector(
          "#sfWithdrawalPopupAdminMessage"
        );

        if (button) {
          button.disabled = true;
          button.textContent = "Uploading image...";
        }

        if (message) {
          message.textContent = "";
        }

        try {
          await createWithdrawalPopup(form);

          SF.showToast(
            "Notification uploaded and assigned successfully."
          );

          await SF.loadAdmin("withdrawal-popups");

        } catch (error) {
          console.error(
            "Withdrawal popup administration error:",
            error
          );

          if (message) {
            message.textContent =
              error.message ||
              "Unable to create notification.";
          }

          if (button) {
            button.disabled = false;
            button.textContent =
              "Upload and assign notification";
          }
        }
      });
    }

    box.querySelectorAll(
      "[data-toggle-withdrawal-popup]"
    ).forEach(button => {
      button.addEventListener("click", () => {
        togglePopup(button);
      });
    });
  }

  /* --------------------------------------------------
     EXTEND EXISTING ADMIN LOADER
  -------------------------------------------------- */

  const previousLoadAdmin = SF.loadAdmin;

  SF.loadAdmin = async function (
    tab = SF.adminTab || "notifications"
  ) {
    if (tab !== "withdrawal-popups") {
      return previousLoadAdmin.apply(this, arguments);
    }

    const box = document.getElementById("adminContent");

    if (!box) return;

    if (
      !SF.currentUser ||
      !(await SF.checkAdmin())
    ) {
      box.innerHTML =
        "<p>Administrator access is required.</p>";
      return;
    }

    SF.adminTab = "withdrawal-popups";

    box.innerHTML = `
      <p class="muted">Loading withdrawal notification manager...</p>
    `;

    try {
      box.innerHTML =
        SF.adminTabs() +
        await SF.adminWithdrawalPopups();

      SF.adminBindActions(box);
      bindPopupControls(box);

    } catch (error) {
      console.error(error);

      box.innerHTML =
        SF.adminTabs() +
        `<p class="form-message">
          ${esc(error.message || "Unable to load notification manager.")}
        </p>`;
    }
  };

  console.log(
    "SHOPY FONT admin withdrawal popup manager loaded."
  );

})();
                          
