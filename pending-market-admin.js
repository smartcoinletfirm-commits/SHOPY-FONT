
/* =====================================================
   SHOPY FONT — PENDING MARKET ADMIN
   Product management + member submission approvals
===================================================== */

(() => {
  "use strict";

  const SF = window.SF = window.SF || {};

  if (SF.pendingMarketAdminInstalled) return;
  SF.pendingMarketAdminInstalled = true;

  const originalAdminTabs = SF.adminTabs;
  const originalLoadAdmin = SF.loadAdmin;

  const esc = value => SF.adminEscape(value ?? "");

  const safeImage = value => {
    try {
      const url = new URL(value);
      if (!["https:", "http:"].includes(url.protocol)) return "";
      return esc(url.href);
    } catch {
      return "";
    }
  };

  const money = value =>
    "KES " + Number(value || 0).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  /* ADD PENDING MARKET TO ADMIN NAVIGATION */

  SF.adminTabs = function () {
    let html = originalAdminTabs
      ? originalAdminTabs()
      : "";

    const active = SF.adminTab === "pending-market";

    const button = `
      <button
        type="button"
        class="btn ${active ? "sf-admin-active" : ""}"
        data-admin-tab="pending-market"
        ${active ? 'aria-current="page"' : ""}
      >Pending Market</button>
    `;

    if (html.includes("</nav>")) {
      return html.replace("</nav>", button + "</nav>");
    }

    return html + button;
  };

  /* ADMIN TAB ROUTING */

  SF.loadAdmin = async function (tab) {
    if (tab !== "pending-market") {
      return originalLoadAdmin.call(this, tab);
    }

    const box = document.getElementById("adminContent");
    if (!box) return;

    if (!SF.currentUser || !(await SF.checkAdmin())) {
      box.innerHTML = "<p>Administrator access is required.</p>";
      return;
    }

    SF.adminTab = "pending-market";
    box.innerHTML = '<p class="muted">Loading Pending Market...</p>';

    try {
      const content = await SF.adminPendingMarket();

      box.innerHTML = SF.adminTabs() + content;

      if (typeof SF.adminBindActions === "function") {
        SF.adminBindActions(box);
      }

      SF.bindPendingMarketActions(box);

    } catch (error) {
      box.innerHTML = SF.adminTabs() +
        `<p class="form-message">${esc(error.message)}</p>`;
    }
  };

  /* LOAD PRODUCTS AND SUBMISSIONS */

  SF.adminPendingMarket = async () => {
    const db = SF.getClient();

    const [productsResult, submissionsResult] = await Promise.all([
      db.from("sf_sale_products")
        .select("*")
        .order("created_at", { ascending: false }),

      db.from("sf_sale_submissions")
        .select("*")
        .order("submitted_at", { ascending: false })
    ]);

    if (productsResult.error) throw productsResult.error;
    if (submissionsResult.error) throw submissionsResult.error;

    const products = productsResult.data || [];
    const submissions = submissionsResult.data || [];

    const userIds = [
      ...new Set(submissions.map(s => s.user_id).filter(Boolean))
    ];

    let profiles = [];

    if (userIds.length) {
      const result = await db.from("profiles")
        .select("id,full_name,email,phone")
        .in("id", userIds);

      if (result.error) throw result.error;
      profiles = result.data || [];
    }

    const profileMap = new Map(
      profiles.map(p => [p.id, p])
    );

    const productMap = new Map(
      products.map(p => [p.id, p])
    );

    const pending = submissions.filter(
      s => s.status === "pending"
    );

    return `
      <section class="sf-pending-market">

        <h2>Pending Market</h2>

        <p class="muted">
          Manage market products and review member submissions.
          Each member can push a maximum of two products per day.
        </p>

        <div class="admin-row" style="
          display:flex;
          flex-wrap:wrap;
          gap:15px;
          padding:18px;
          margin:15px 0;
        ">
          <div>
            <strong>${products.length}</strong>
            <p class="muted">Total products</p>
          </div>

          <div>
            <strong>${products.filter(p => p.is_active).length}</strong>
            <p class="muted">Active products</p>
          </div>

          <div>
            <strong>${pending.length}</strong>
            <p class="muted">Awaiting review</p>
          </div>

          <div>
            <strong>${submissions.length}</strong>
            <p class="muted">Total submissions</p>
          </div>
        </div>

        <h2>Add a market product</h2>

        <form data-market-product-form="new"
          class="form-card">

          <label>Product name
            <input name="product_name"
              required maxlength="150"
              placeholder="Enter product name">
          </label>

          <label>Description
            <textarea name="description"
              rows="3"
              placeholder="Describe the product"></textarea>
          </label>

          <label>Product image URL
            <input name="image_url"
              type="url"
              placeholder="https://...">
          </label>

          <label>Original product price (KES)
            <input name="original_price_kes"
              type="number"
              min="0.01"
              step="0.01"
              required
              placeholder="Enter price">
          </label>

          <label>Product status
            <select name="is_active">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </label>

          <button class="btn btn-gold" type="submit">
            Add product
          </button>
        </form>

        <h2 style="margin-top:30px">
          Market products (${products.length})
        </h2>

        ${
          products.length
            ? products.map(p => {
                const image = safeImage(p.image_url);

                return `
                  <details class="admin-row"
                    style="display:block;padding:15px;margin:12px 0;">

                    <summary style="cursor:pointer">
                      <strong>${esc(p.product_name)}</strong>
                      <span class="status-pill">
                        ${p.is_active ? "ACTIVE" : "INACTIVE"}
                      </span>
                      <p>${money(p.original_price_kes)}</p>
                    </summary>

                    ${
                      image
                        ? `<img src="${image}"
                            alt="${esc(p.product_name)}"
                            style="width:120px;height:100px;object-fit:cover;">`
                        : ""
                    }

                    <form data-market-product-form="${esc(p.id)}"
                      class="form-card"
                      style="margin-top:12px;">

                      <label>Product name
                        <input name="product_name"
                          value="${esc(p.product_name)}"
                          required maxlength="150">
                      </label>

                      <label>Description
                        <textarea name="description"
                          rows="3">${esc(p.description || "")}</textarea>
                      </label>

                      <label>Image URL
                        <input name="image_url"
                          type="url"
                          value="${esc(p.image_url || "")}">
                      </label>

                      <label>Original price (KES)
                        <input name="original_price_kes"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value="${esc(p.original_price_kes)}"
                          required>
                      </label>

                      <label>Status
                        <select name="is_active">
                          <option value="true"
                            ${p.is_active ? "selected" : ""}>
                            Active
                          </option>
                          <option value="false"
                            ${!p.is_active ? "selected" : ""}>
                            Inactive
                          </option>
                        </select>
                      </label>

                      <button class="btn btn-gold" type="submit">
                        Save product changes
                      </button>
                    </form>
                  </details>
                `;
              }).join("")
            : `<p class="muted">No market products have been added.</p>`
        }

        <h2 style="margin-top:30px">
          Member submissions (${pending.length} pending)
        </h2>

        ${
          pending.length
            ? pending.map(s => {
                const p = profileMap.get(s.user_id) || {};
                const product = productMap.get(s.product_id) || {};
                const image = safeImage(product.image_url);

                return `
                  <article class="admin-row"
                    style="padding:17px;margin:14px 0;">

                    ${
                      image
                        ? `<img src="${image}"
                            alt="${esc(product.product_name)}"
                            style="width:130px;height:110px;object-fit:cover;">`
                        : ""
                    }

                    <h3>${esc(product.product_name || "Product")}</h3>

                    <p><strong>Member:</strong>
                      ${esc(p.full_name || "Member")}
                    </p>

                    <p><strong>Email:</strong>
                      ${esc(p.email || "Not available")}
                    </p>

                    <p><strong>Phone:</strong>
                      ${esc(p.phone || "Not available")}
                    </p>

                    <p><strong>Original price:</strong>
                      ${money(s.original_price_kes)}
                    </p>

                    <p><strong>Member reward:</strong>
                      ${money(s.reward_kes)}
                    </p>

                    <p><strong>Submitted:</strong>
                      ${esc(new Date(s.submitted_at).toLocaleString())}
                    </p>

                    <span class="status-pill">PENDING</span>

                    <div class="admin-actions"
                      style="margin-top:15px;">

                      <button class="btn btn-gold"
                        data-market-review="${esc(s.id)}"
                        data-decision="approve">
                        Approve & Pay
                      </button>

                      <button class="btn btn-outline"
                        data-market-review="${esc(s.id)}"
                        data-decision="cancel">
                        Cancel submission
                      </button>

                    </div>
                  </article>
                `;
              }).join("")
            : `<div class="sf-admin-empty">
                <h3>No pending market submissions</h3>
                <p>New member submissions will appear here.</p>
              </div>`
        }

        <h2 style="margin-top:30px">
          Reviewed submissions
        </h2>

        ${
          submissions.filter(s => s.status !== "pending").length
            ? submissions.filter(s => s.status !== "pending")
                .map(s => {
                  const p = profileMap.get(s.user_id) || {};
                  const product = productMap.get(s.product_id) || {};

                  return `
                    <div class="admin-row"
                      style="padding:14px;margin:10px 0;">

                      <strong>${esc(product.product_name || "Product")}</strong>

                      <p>${esc(p.full_name || "Member")}</p>

                      <p>Original price:
                        ${money(s.original_price_kes)}
                      </p>

                      <p>Reward:
                        ${money(s.reward_kes)}
                      </p>

                      <span class="status-pill">
                        ${esc(s.status.toUpperCase())}
                      </span>

                    </div>
                  `;
                }).join("")
            : `<p class="muted">No reviewed submissions yet.</p>`
        }

      </section>
    `;
  };

  /* SAVE NEW OR EDITED PRODUCT */

  SF.saveMarketProduct = async form => {
    const values = Object.fromEntries(
      new FormData(form).entries()
    );

    const productId =
      form.dataset.marketProductForm === "new"
        ? null
        : form.dataset.marketProductForm;

    const price = Number(values.original_price_kes);

    if (!values.product_name?.trim()) {
      throw new Error("Enter a product name.");
    }

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Enter a valid product price.");
    }

    const { error } = await SF.getClient().rpc(
      "sf_admin_save_sale_product",
      {
        p_product_id: productId,
        p_product_name: values.product_name.trim(),
        p_description: values.description || null,
        p_image_url: values.image_url || null,
        p_original_price_kes: price,
        p_is_active: values.is_active === "true"
      }
    );

    if (error) throw error;

    SF.showToast(
      productId ? "Product updated." : "Product added successfully."
    );

    await SF.loadAdmin("pending-market");
  };

  /* APPROVE OR CANCEL MEMBER SUBMISSION */

  SF.reviewMarketSubmission = async (id, decision) => {
    const approve = decision === "approve";

    const confirmed = confirm(
      approve
        ? "Approve this product and credit the member's 0.6% reward?"
        : "Cancel this submission? No reward will be paid."
    );

    if (!confirmed) return;

    const { data, error } = await SF.getClient().rpc(
      "sf_admin_review_sale_submission",
      {
        p_submission_id: id,
        p_decision: decision
      }
    );

    if (error) throw error;

    if (data?.success !== true) {
      throw new Error("The submission review was not completed.");
    }

    SF.showToast(
      approve
        ? `Approved. Reward credited: $${Number(data.reward_usd || 0).toFixed(2)}`
        : "Submission cancelled. No reward was paid."
    );

    await SF.loadAdmin("pending-market");
  };

  /* CONNECT FORM AND BUTTON ACTIONS */

  SF.bindPendingMarketActions = box => {
    box.querySelectorAll("[data-market-product-form]")
      .forEach(form => {
        form.addEventListener("submit", async event => {
          event.preventDefault();

          const submitButton = form.querySelector(
            'button[type="submit"]'
          );

          if (submitButton) submitButton.disabled = true;

          try {
            await SF.saveMarketProduct(form);
          } catch (error) {
            SF.showToast(error.message);
          } finally {
            if (submitButton) submitButton.disabled = false;
          }
        });
      });

    box.querySelectorAll("[data-market-review]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          if (button.disabled) return;

          button.disabled = true;

          try {
            await SF.reviewMarketSubmission(
              button.dataset.marketReview,
              button.dataset.decision
            );
          } catch (error) {
            SF.showToast(error.message);
          } finally {
            button.disabled = false;
          }
        });
      });
  };

})();
