
/* =====================================================
   SHOPY FONT — MEMBER SALE POINT
   Premium product cards + swinging reward coins
===================================================== */
(() => {
  "use strict";

  const SF = window.SF = window.SF || {};
  if (SF.salePointInstalled) return;
  SF.salePointInstalled = true;

  const $ = id => document.getElementById(id);
  const CART_KEY = "sf_sale_point_trolley_v1";

  const esc = value => SF.escapeHtml(String(value ?? ""));
  const attr = value => SF.escapeAttr(String(value ?? ""));

  const kes = value => "KSh " + Number(value || 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const today = () => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]").slice(0, 2);
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart.slice(0, 2)));
    renderTrolley();
  }

  function installStyles() {
    if ($("sfSalePointStyles")) return;

    const style = document.createElement("style");
    style.id = "sfSalePointStyles";

    style.textContent = `
      #sale-pointView {
        max-width:1150px;
        margin:auto;
        padding:20px 14px 50px;
        color:#173b2e;
      }

      .sp-hero {
        position:relative;
        overflow:hidden;
        padding:28px 23px;
        border-radius:22px;
        background:linear-gradient(125deg,#0b3425,#176b46,#23885b);
        color:white;
        box-shadow:0 12px 30px rgba(13,65,42,.15);
      }

      .sp-hero:after {
        content:"";
        position:absolute;
        width:190px;
        height:190px;
        border-radius:50%;
        background:rgba(255,255,255,.07);
        right:-55px;
        top:-65px;
      }

      .sp-hero small {
        color:#ccebd6;
        font-size:10px;
        font-weight:900;
        letter-spacing:2px;
      }

      .sp-hero h1 {
        margin:8px 0;
        color:white;
        font-size:clamp(26px,5vw,38px);
      }

      .sp-hero p {
        max-width:520px;
        margin:0;
        color:#e1f2e7;
        font-size:13px;
        line-height:1.7;
      }

      .sp-stats {
        display:flex;
        flex-wrap:wrap;
        gap:9px;
        margin:17px 0;
      }

      .sp-stat {
        padding:11px 15px;
        border:1px solid #dce9df;
        border-radius:12px;
        background:#f7faf7;
        font-size:12px;
        font-weight:800;
      }

      .sp-products {
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(215px,1fr));
        gap:17px;
        margin:18px 0 25px;
      }

      .sp-product {
        position:relative;
        overflow:hidden;
        border:1px solid #e3ebe4;
        border-radius:18px;
        background:white;
        box-shadow:0 7px 22px rgba(22,58,39,.055);
        transition:transform .2s,box-shadow .2s;
      }

      .sp-product:hover {
        transform:translateY(-4px);
        box-shadow:0 13px 28px rgba(22,58,39,.11);
      }

      .sp-product-image {
        height:165px;
        display:grid;
        place-items:center;
        overflow:hidden;
        background:linear-gradient(145deg,#f2f6f1,#e9f1e9);
      }

      .sp-product-image img {
        width:100%;
        height:100%;
        object-fit:cover;
      }

      .sp-product-info {
        padding:16px;
      }

      .sp-product-info h3 {
        margin:0 0 7px;
        font-size:16px;
        color:#173b2e;
      }

      .sp-description {
        min-height:34px;
        margin:0 0 12px;
        color:#7a887e;
        font-size:11px;
        line-height:1.55;
      }

      .sp-price {
        font-size:18px;
        font-weight:900;
        color:#174b37;
      }

      .sp-reward {
        display:flex;
        align-items:center;
        gap:9px;
        margin:13px 0;
        padding:10px;
        border:1px solid #e7e8c9;
        border-radius:12px;
        background:linear-gradient(110deg,#fffdf0,#fff8d9);
      }

      .sp-reward-label {
        display:block;
        color:#8a7630;
        font-size:9px;
        font-weight:900;
        letter-spacing:.8px;
      }

      .sp-reward-value {
        display:block;
        margin-top:3px;
        color:#80600c;
        font-size:15px;
        font-weight:900;
      }

      /* SWINGING GOLD COIN */

      .sp-coin-stage {
        width:39px;
        height:43px;
        flex-shrink:0;
        position:relative;
        perspective:200px;
      }

      .sp-coin-chain {
        position:absolute;
        top:0;
        left:19px;
        width:2px;
        height:13px;
        background:linear-gradient(#b58a25,#f7dc78);
        transform-origin:top center;
        animation:spCoinSwing 2.2s ease-in-out infinite;
      }

      .sp-coin {
        position:absolute;
        top:10px;
        left:4px;
        width:32px;
        height:32px;
        display:grid;
        place-items:center;
        border:2px solid #b98719;
        border-radius:50%;
        background:radial-gradient(circle at 30% 25%,#fff5ad,#f7d75d 42%,#c18a16 100%);
        color:#81540a;
        font-size:16px;
        font-weight:1000;
        box-shadow:inset 0 0 0 2px rgba(255,255,255,.5),
                   0 3px 7px rgba(115,80,8,.2);
        animation:spCoinSwing 2.2s ease-in-out infinite;
        transform-origin:50% -12px;
      }

      .sp-coin:after {
        content:"";
        position:absolute;
        inset:4px;
        border:1px solid rgba(130,88,9,.35);
        border-radius:50%;
      }

      @keyframes spCoinSwing {
        0%,100% { transform:rotate(-17deg); }
        50% { transform:rotate(17deg); }
      }

      .sp-button {
        width:100%;
        padding:12px 14px;
        border:0;
        border-radius:10px;
        background:linear-gradient(110deg,#145638,#218052);
        color:white;
        font-size:12px;
        font-weight:900;
        cursor:pointer;
      }

      .sp-button:disabled {
        opacity:.45;
        cursor:not-allowed;
      }

      .sp-button.secondary {
        width:auto;
        background:#edf5ef;
        border:1px solid #d5e5d8;
        color:#17583a;
      }

      .sp-trolley {
        margin:23px 0;
        padding:19px;
        border:1px solid #dce9df;
        border-radius:18px;
        background:linear-gradient(145deg,#f9fcf9,#f0f7f1);
      }

      .sp-trolley h2,
      .sp-history h2 {
        margin:0 0 12px;
        font-size:19px;
      }

      .sp-trolley-row {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        padding:12px 0;
        border-bottom:1px solid #e1eae2;
      }

      .sp-trolley-row strong {
        font-size:13px;
      }

      .sp-muted {
        color:#78867c;
        font-size:11px;
        line-height:1.6;
      }

      .sp-actions {
        display:flex;
        gap:10px;
        flex-wrap:wrap;
        margin-top:15px;
      }

      .sp-actions .sp-button {
        width:auto;
        min-width:135px;
      }

      .sp-history {
        margin-top:27px;
        padding:18px;
        border:1px solid #e1eae2;
        border-radius:16px;
        background:white;
      }

      .sp-history table {
        width:100%;
        border-collapse:collapse;
        font-size:11px;
      }

      .sp-history th,
      .sp-history td {
        padding:11px 9px;
        border-bottom:1px solid #edf0ed;
        text-align:left;
        white-space:nowrap;
      }

      .sp-status {
        font-weight:900;
        text-transform:capitalize;
      }

      .sp-error {
        color:#b52e2e;
      }

      @media(max-width:520px) {
        .sp-hero {padding:21px 17px}
        .sp-products {grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .sp-product-image {height:125px}
        .sp-product-info {padding:11px}
        .sp-product-info h3 {font-size:13px}
        .sp-description {font-size:10px}
        .sp-price {font-size:15px}
        .sp-reward {padding:7px;gap:5px}
        .sp-coin-stage {transform:scale(.85)}
        .sp-reward-value {font-size:12px}
        .sp-actions .sp-button {flex:1}
        .sp-history {overflow-x:auto}
      }

      @media(prefers-reduced-motion:reduce) {
        .sp-coin,.sp-coin-chain {animation:none}
        .sp-product {transition:none}
      }
    `;

    document.head.appendChild(style);
  }

  function ensureView() {
    let view = $("sale-pointView");
    if (view) return view;

    view = document.createElement("section");
    view.id = "sale-pointView";
    view.className = "view page-view";

    view.innerHTML = `
      <div class="sp-hero">
        <small>SHOPY FONT · MEMBER MARKET</small>
        <h1>Sale Point 🛍️</h1>
        <p>Select up to two products, place them in your trolley and PUSH your selection for review. Earn a 0.6% reward when approved.</p>
      </div>
      <div id="spContent"></div>
    `;

    const host = $("marketplaceView")?.parentElement ||
                 $("approvedDashboard")?.parentElement ||
                 document.querySelector("main") ||
                 document.body;

    host.appendChild(view);
    return view;
  }

  function addDashboardCard() {
    const grid = document.querySelector(
      "#sfMemberOverview .sf-quick-grid"
    );

    if (!grid || grid.querySelector("[data-sp-dashboard-card]")) return;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "sf-quick-card";
    card.dataset.spDashboardCard = "true";

    card.innerHTML = `
      <span class="sf-quick-icon">🛍️</span>
      <strong>Sale Point</strong>
      <small>Choose products, PUSH your selection and earn 0.6% rewards when approved.</small>
    `;

    grid.prepend(card);
  }

  function installDashboardHook() {
    if (typeof SF.loadDashboard !== "function" || SF.spDashboardHook) return;

    const original = SF.loadDashboard;

    SF.loadDashboard = async function(...args) {
      const result = await original.apply(this, args);
      addDashboardCard();
      return result;
    };

    SF.spDashboardHook = true;
    addDashboardCard();
  }

  function installNavigationHooks() {
    if (typeof SF.canAccessView === "function" && !SF.spAccessHook) {
      const original = SF.canAccessView;

      SF.canAccessView = async function(view) {
        if (view === "sale-point") {
          if (!SF.currentUser) {
            SF.setAuthTab?.("login");
            await SF.navigate("auth");
            return false;
          }

          const access = await SF.getMembershipAccess();

          if (!access.approved || !access.fullMember) {
            SF.showToast("Sale Point requires an approved full SHOPY FONT membership.");
            await SF.navigate("dashboard");
            return false;
          }

          return true;
        }

        return original.call(this, view);
      };

      SF.spAccessHook = true;
    }

    if (typeof SF.navigate === "function" && !SF.spNavigateHook) {
      const original = SF.navigate;

      SF.navigate = async function(view, ...args) {
        if (view === "sale-point") ensureView();

        const result = await original.call(this, view, ...args);

        if (view === "sale-point") await SF.loadSalePoint();

        return result;
      };

      SF.spNavigateHook = true;
    }
  }

  function renderTrolley() {
    const target = $("spTrolley");
    if (!target) return;

    const cart = getCart();

    target.innerHTML = `
      <h2>My trolley (${cart.length}/2)</h2>

      ${
        cart.length
          ? cart.map(item => `
              <div class="sp-trolley-row">
                <div>
                  <strong>${esc(item.product_name)}</strong>
                  <div class="sp-muted">${kes(item.original_price_kes)}</div>
                </div>
                <button class="sp-button secondary"
                  data-sp-remove="${attr(item.id)}"
                  type="button">Remove</button>
              </div>
            `).join("")
          : `<p class="sp-muted">Your trolley is empty. Add products to get started.</p>`
      }

      <div class="sp-actions">
        <button class="sp-button" id="spPush"
          type="button" ${cart.length ? "" : "disabled"}>
          PUSH SELECTION
        </button>

        <button class="sp-button secondary" id="spClear"
          type="button" ${cart.length ? "" : "disabled"}>
          Clear trolley
        </button>
      </div>

      <p class="sp-muted">
        Maximum two product submissions per member per Nairobi calendar day.
        Cancelled submissions also count toward this limit.
      </p>
    `;

    target.querySelectorAll("[data-sp-remove]").forEach(button => {
      button.addEventListener("click", () => {
        saveCart(getCart().filter(item => item.id !== button.dataset.spRemove));
      });
    });

    $("spClear")?.addEventListener("click", () => saveCart([]));
    $("spPush")?.addEventListener("click", submitTrolley);
  }

  function renderProducts(products) {
    const grid = $("spProducts");
    if (!grid) return;

    const cartIds = new Set(getCart().map(item => item.id));

    grid.innerHTML = products.length
      ? products.map(product => {
          const reward = Number(
            product.reward_kes ??
            (Number(product.original_price_kes) * 0.006)
          );

          return `
            <article class="sp-product">

              <div class="sp-product-image">
                ${
                  product.image_url
                    ? `<img src="${attr(product.image_url)}"
                         alt="${attr(product.product_name)}"
                         loading="lazy"
                         onerror="this.remove()">`
                    : `<span class="sp-muted">Product image unavailable</span>`
                }
              </div>

              <div class="sp-product-info">
                <h3>${esc(product.product_name)}</h3>

                <p class="sp-description">
                  ${esc(product.description || "Discover this market product.")}
                </p>

                <div class="sp-price">
                  ${kes(product.original_price_kes)}
                </div>

                <div class="sp-reward">
                  <div class="sp-coin-stage">
                    <span class="sp-coin-chain"></span>
                    <span class="sp-coin">S</span>
                  </div>

                  <div>
                    <span class="sp-reward-label">POTENTIAL REWARD · 0.6%</span>
                    <span class="sp-reward-value">${kes(reward)}</span>
                  </div>
                </div>

                <button class="sp-button"
                  type="button"
                  data-sp-add="${attr(product.id)}"
                  ${cartIds.has(product.id) || cartIds.size >= 2 ? "disabled" : ""}>
                  ${cartIds.has(product.id) ? "Added ✓" : "Add to trolley"}
                </button>
              </div>
            </article>
          `;
        }).join("")
      : `<p class="sp-muted">No products are available right now. Please check again later.</p>`;

    grid.querySelectorAll("[data-sp-add]").forEach(button => {
      button.addEventListener("click", () => {
        const cart = getCart();

        if (cart.length >= 2) {
          SF.showToast("You can select a maximum of two products.");
          return;
        }

        const product = products.find(
          item => item.id === button.dataset.spAdd
        );

        if (!product || cart.some(item => item.id === product.id)) return;

        saveCart([...cart, product]);
        renderProducts(products);
      });
    });
  }

  async function loadHistory() {
    const { data, error } = await SF.getClient()
      .rpc("sf_get_my_sale_submissions");

    if (error) throw error;

    const rows = data || [];

    const countToday = rows.filter(row => {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Nairobi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(new Date(row.submitted_at)) === today();
    }).length;

    const remaining = Math.max(0, 2 - countToday);

    $("spDailyCount").textContent =
      `${countToday}/2 used today · ${remaining} remaining`;

    $("spHistory").innerHTML = `
      <h2>My submissions</h2>

      ${
        rows.length
          ? `
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Reward</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(row => `
                  <tr>
                    <td>${esc(row.product_name)}</td>
                    <td>${kes(row.original_price_kes)}</td>
                    <td>${kes(row.reward_kes)}</td>
                    <td class="sp-status">${esc(row.status)}</td>
                    <td>${esc(new Date(row.submitted_at).toLocaleString())}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          `
          : `<p class="sp-muted">You have not pushed any products yet.</p>`
      }
    `;

    return countToday;
  }

  async function submitTrolley() {
    const cart = getCart();

    if (!cart.length || cart.length > 2) return;

    const button = $("spPush");
    if (button) button.disabled = true;

    try {
      const { data, error } = await SF.getClient().rpc(
        "sf_submit_sale_products",
        { p_product_ids: cart.map(item => item.id) }
      );

      if (error) throw error;

      if (data?.success === false) {
        throw new Error(data.message || "Your selection could not be submitted.");
      }

      saveCart([]);

      SF.showToast("Your products have been PUSHED successfully for review.");

      await SF.loadSalePoint();

    } catch (error) {
      SF.showToast(error.message || "Could not PUSH your selection.");
      if (button) button.disabled = false;
    }
  }

  SF.loadSalePoint = async () => {
    installStyles();
    ensureView();

    const content = $("spContent");

    content.innerHTML = `
      <div class="sp-stats">
        <span class="sp-stat" id="spDailyCount">Checking daily limit…</span>
        <span class="sp-stat">Reward rate: 0.6%</span>
      </div>

      <section class="sp-trolley" id="spTrolley"></section>

      <h2>Available products</h2>
      <p class="sp-muted">Every product displays its potential reward.</p>

      <div class="sp-products" id="spProducts">
        <p class="sp-muted">Loading products…</p>
      </div>

      <section class="sp-history" id="spHistory"></section>
    `;

    renderTrolley();

    const [productsResult, count] = await Promise.all([
      SF.getClient().rpc("sf_get_sale_products"),
      loadHistory()
    ]);

    if (productsResult.error) throw productsResult.error;

    renderProducts(productsResult.data || []);

    if (count >= 2) {
      $("spPush")?.setAttribute("disabled", "disabled");
      $("spDailyCount")?.classList.add("sp-error");
    }
  };

  document.addEventListener("click", async event => {
    const card = event.target.closest("[data-sp-dashboard-card]");
    if (!card) return;

    event.preventDefault();
    event.stopPropagation();

    if (card.disabled) return;
    card.disabled = true;

    try {
      await SF.navigate("sale-point");
    } catch (error) {
      SF.showToast(error.message || "Unable to open Sale Point.");
    } finally {
      card.disabled = false;
    }
  }, true);

  installStyles();
  ensureView();
  installNavigationHooks();
  installDashboardHook();

    if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      ensureView();
      installStyles();
      installNavigationHooks();
      installDashboardHook();
      renderSalePoint();
    });
  } else {
    ensureView();
    installStyles();
    installNavigationHooks();
    installDashboardHook();
    renderSalePoint();
  }

  console.log("SHOPY FONT Sale Point member module loaded.");

})();
