
/* =====================================================
   SHOPY FONT — ADMIN ANNOUNCEMENT MANAGER
===================================================== */

(() => {
  "use strict";

  const SF = window.SF = window.SF || {};

  if (SF.announcementAdminInstalled) return;
  SF.announcementAdminInstalled = true;

  const originalTabs = SF.adminTabs;
  const originalLoad = SF.loadAdmin;

  const esc = value => SF.adminEscape(value ?? "");

  // Add Announcements tab to admin navigation
  SF.adminTabs = function () {
    let html = originalTabs ? originalTabs() : "";

    const active = SF.adminTab === "announcements";

    const button = `
      <button type="button"
        class="btn ${active ? "btn-gold" : "btn-outline"}"
        data-admin-tab="announcements">
        Announcements
      </button>
    `;

    // Keep the new tab inside the existing navigation container
    if (html.match(/<\/div>\s*$/)) {
      return html.replace(/<\/div>\s*$/, button + "</div>");
    }

    return html + button;
  };

  // Route admin tab
  SF.loadAdmin = async function (tab) {
    if (tab !== "announcements") {
      return originalLoad.call(this, tab);
    }

    const box = document.getElementById("adminContent");
    if (!box) return;

    if (!SF.currentUser || !(await SF.checkAdmin())) {
      box.innerHTML = "<p>Administrator access is required.</p>";
      return;
    }

    SF.adminTab = "announcements";
    box.innerHTML = '<p class="muted">Loading announcements...</p>';

    try {
      const content = await SF.adminAnnouncements();

      box.innerHTML = SF.adminTabs() + content;

      if (typeof SF.adminBindActions === "function") {
        SF.adminBindActions(box);
      }

      SF.bindAnnouncementActions(box);

    } catch (error) {
      box.innerHTML = SF.adminTabs() +
        `<p class="form-message">${esc(error.message)}</p>`;
    }
  };

  // Load announcement records
  SF.adminAnnouncements = async () => {
    const { data, error } = await SF.getClient()
      .from("sf_live_announcements")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) throw error;

    const rows = data || [];
    const activeCount = rows.filter(x => x.is_active).length;

    return `
      <section class="sf-announcement-admin">

        <h2>Live Announcements</h2>

        <p class="muted">
          Manage the messages displayed at the top of the
          activation page and approved member dashboard.
        </p>

        <div class="admin-row"
          style="display:flex;gap:25px;flex-wrap:wrap;padding:18px;margin:15px 0;">
          <div>
            <strong>${rows.length}</strong>
            <p class="muted">Total messages</p>
          </div>
          <div>
            <strong>${activeCount}</strong>
            <p class="muted">Active messages</p>
          </div>
          <div>
            <strong>10 seconds</strong>
            <p class="muted">Rotation interval</p>
          </div>
          <div>
            <strong>2 seconds</strong>
            <p class="muted">Sound duration</p>
          </div>
        </div>

        <h3>Add a new announcement</h3>

        <form class="form-card" data-announcement-form="new">

          <label>Announcement heading
            <input name="title" maxlength="100"
              required value="SHOPY FONT UPDATE"
              placeholder="Announcement heading">
          </label>

          <label>Announcement message
            <textarea name="message" rows="3"
              maxlength="500" required
              placeholder="Write the message members will see"></textarea>
          </label>

          <label>Display order
            <input name="sort_order" type="number"
              value="0" step="1">
          </label>

          <label>
            <input name="is_active" type="checkbox" checked>
            Activate this announcement
          </label>

          <button class="btn btn-gold" type="submit">
            Publish announcement
          </button>
        </form>

        <h3 style="margin-top:28px">
          Manage announcements (${rows.length})
        </h3>

        ${
          rows.length
          ? rows.map(item => `
            <details class="admin-row"
              style="padding:15px;margin:12px 0;">

              <summary style="cursor:pointer">
                <strong>${esc(item.title)}</strong>
                <span class="status-pill">
                  ${item.is_active ? "ACTIVE" : "INACTIVE"}
                </span>
                <p class="muted">${esc(item.message)}</p>
              </summary>

              <form class="form-card"
                data-announcement-form="${esc(item.id)}"
                style="margin-top:15px;">

                <label>Announcement heading
                  <input name="title" maxlength="100"
                    required value="${esc(item.title)}">
                </label>

                <label>Announcement message
                  <textarea name="message" rows="3"
                    maxlength="500" required>${esc(item.message)}</textarea>
                </label>

                <label>Display order
                  <input name="sort_order" type="number"
                    step="1" value="${Number(item.sort_order || 0)}">
                </label>

                <label>
                  <input name="is_active" type="checkbox"
                    ${item.is_active ? "checked" : ""}>
                  Active
                </label>

                <button class="btn btn-gold" type="submit">
                  Save changes
                </button>

                <button class="btn btn-outline"
                  type="button"
                  data-announcement-delete="${esc(item.id)}">
                  Delete announcement
                </button>

              </form>
            </details>
          `).join("")
          : '<p class="muted">No announcements have been created yet.</p>'
        }

      </section>
    `;
  };

  // Save new or edited announcement
  SF.saveAnnouncement = async form => {
    const values = new FormData(form);

    const title = String(values.get("title") || "").trim();
    const message = String(values.get("message") || "").trim();
    const sortOrder = Number(values.get("sort_order") || 0);
    const active = values.get("is_active") === "on";

    if (!title || !message) {
      throw new Error("Enter both a heading and a message.");
    }

    if (!Number.isInteger(sortOrder)) {
      throw new Error("Display order must be a whole number.");
    }

    const id = form.dataset.announcementForm;
    const db = SF.getClient();

    let result;

    if (id === "new") {
      result = await db.from("sf_live_announcements").insert({
        title,
        message,
        sort_order: sortOrder,
        is_active: active,
        created_by: SF.currentUser.id
      });
    } else {
      result = await db.from("sf_live_announcements")
        .update({
          title,
          message,
          sort_order: sortOrder,
          is_active: active,
          updated_at: new Date().toISOString()
        })
        .eq("id", id);
    }

    if (result.error) throw result.error;

    SF.showToast(id === "new"
      ? "Announcement published successfully."
      : "Announcement updated successfully.");

    await SF.loadAdmin("announcements");
  };

  // Delete announcement
  SF.deleteAnnouncement = async id => {
    if (!confirm("Delete this announcement permanently?")) return;

    const { error } = await SF.getClient()
      .from("sf_live_announcements")
      .delete()
      .eq("id", id);

    if (error) throw error;

    SF.showToast("Announcement deleted.");
    await SF.loadAdmin("announcements");
  };

  // Bind form and delete actions
  SF.bindAnnouncementActions = box => {
    box.querySelectorAll("[data-announcement-form]")
      .forEach(form => {
        form.addEventListener("submit", async event => {
          event.preventDefault();

          const button = form.querySelector(
            'button[type="submit"]'
          );

          if (button) button.disabled = true;

          try {
            await SF.saveAnnouncement(form);
          } catch (error) {
            SF.showToast(error.message);
          } finally {
            if (button) button.disabled = false;
          }
        });
      });

    box.querySelectorAll("[data-announcement-delete]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          button.disabled = true;

          try {
            await SF.deleteAnnouncement(
              button.dataset.announcementDelete
            );
          } catch (error) {
            SF.showToast(error.message);
            button.disabled = false;
          }
        });
      });
  };

})();
