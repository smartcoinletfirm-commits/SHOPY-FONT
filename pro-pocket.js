
/* =====================================================
   SHOPY FONT — PRO POCKET
   Client registration, login, wallet and payments
===================================================== */

(() => {
  "use strict";

  const SF = window.SF = window.SF || {};

  const db = () => SF.getClient();

  const $ = id => document.getElementById(id);

  const money = value =>
    "$" + Number(value || 0).toFixed(2);

  const message = (id, text, success = false) => {
    const el = $(id);
    if (!el) return;

    el.textContent = text;
    el.style.color = success ? "#16834b" : "#b42318";
  };

  const showView = id => {
    document.querySelectorAll(".view").forEach(view => {
      view.classList.toggle("active", view.id === id);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setClientTab = tab => {
    const register = $("ppClientRegisterForm");
    const login = $("ppClientLoginForm");

    if (!register || !login) return;

    register.classList.toggle("hidden", tab !== "register");
    login.classList.toggle("hidden", tab !== "login");

    document.querySelectorAll("[data-client-tab]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.clientTab === tab
      );
    });
  };

  const getClientAccount = async userId => {
    const { data, error } = await db()
      .from("sf_pro_pocket_accounts")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const initializeClientWallet = async () => {
    const { error } = await db().rpc(
      "sf_pro_pocket_initialize_wallet"
    );

    if (error) throw error;
  };

  const loadClientWallet = async () => {
    const { data, error } = await db()
      .from("sf_pro_pocket_wallets")
      .select("balance_usd,total_sent_usd")
      .eq("user_id", SF.currentUser.id)
      .maybeSingle();

    if (error) throw error;

    const balance = Number(data?.balance_usd || 0);
    const sent = Number(data?.total_sent_usd || 0);

    if ($("ppClientBalance")) {
      $("ppClientBalance").textContent = money(balance);
    }

    if ($("ppWalletAvailable")) {
      $("ppWalletAvailable").textContent = money(balance);
    }

    if ($("ppClientTotalSent")) {
      $("ppClientTotalSent").textContent = money(sent);
    }
  };

  const loadClientHistory = async () => {
    const container = $("ppClientTransactionHistory");
    if (!container) return;

    const { data, error } = await db()
      .from("sf_pro_pocket_wallet_transactions")
      .select("id,transaction_type,amount_usd,counterparty_email,description,created_at,reference_id")
      .eq("user_id", SF.currentUser.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) throw error;

    if (!data?.length) {
      container.innerHTML =
        '<p class="muted">No payments have been made yet.</p>';
      return;
    }

    container.innerHTML = data.map(item => `
      <div class="pp-history-item">
        <strong>${money(item.amount_usd)}</strong>
        <span>${SF.escapeHtml(item.counterparty_email || "")}</span>
        <small>${SF.escapeHtml(item.description || "Project payment")}</small>
        <small>${new Date(item.created_at).toLocaleString()}</small>
        <small>Reference: ${SF.escapeHtml(item.reference_id || "")}</small>
      </div>
    `).join("");
  };

  const updateVerification = account => {
    const status = account.verification_status || "pending";

    const labels = {
      pending: "Verification pending",
      approved: "Verified client",
      rejected: "Verification rejected"
    };

    const badge = $("ppClientVerification");
    const accountStatus = $("ppClientAccountStatus");

    if (badge) {
      badge.textContent = labels[status] || status;
      badge.className = "pp-status " + status;
    }

    if (accountStatus) {
      accountStatus.textContent =
        labels[status] || status;
    }

    const paymentForm = $("ppClientPaymentForm");

    if (paymentForm) {
      const button = paymentForm.querySelector('[type="submit"]');

      if (button) {
        button.disabled = status !== "approved";
        button.textContent = status === "approved"
          ? "Confirm and send payment"
          : "Verification required before payment";
      }
    }
  };

  const openClientDashboard = async () => {
    if (!SF.currentUser) {
      showView("clientAuthView");
      return;
    }

    const account = await getClientAccount(SF.currentUser.id);

    if (!account || account.account_type !== "client") {
      throw new Error(
        "This login is not registered as a PRO POCKET client account."
      );
    }

    SF.proPocketClient = account;

    if ($("ppClientName")) {
      $("ppClientName").textContent =
        account.full_name || "Client";
    }

    updateVerification(account);
    showView("clientDashboardView");

    try {
      await initializeClientWallet();
      await loadClientWallet();
      await loadClientHistory();
    } catch (error) {
      console.error("Client wallet loading failed:", error);
      message(
        "ppClientPaymentMessage",
        error.message || "Unable to load client wallet."
      );
    }
  };

  /* CLIENT REGISTRATION */

  $("ppClientRegisterForm")?.addEventListener(
    "submit",
    async event => {
      event.preventDefault();

      const form = event.currentTarget;
      if (form.dataset.submitting === "true") return;

      form.dataset.submitting = "true";

      const button = form.querySelector('[type="submit"]');
      const oldText = button?.textContent;

      if (button) {
        button.disabled = true;
        button.textContent = "Creating account...";
      }

      message("ppClientRegisterMessage", "");

      try {
        const fd = new FormData(form);

        const fullName = String(fd.get("full_name") || "").trim();
        const businessName = String(fd.get("business_name") || "").trim();
        const phone = String(fd.get("phone") || "").trim();
        const email = String(fd.get("email") || "").trim().toLowerCase();
        const password = String(fd.get("password") || "");
        const confirmPassword = String(fd.get("confirm_password") || "");

        if (password.length < 8) {
          throw new Error("Password must contain at least 8 characters.");
        }

        if (password !== confirmPassword) {
          throw new Error("Your passwords do not match.");
        }

        if (phone.replace(/\D/g, "").length < 7) {
          throw new Error("Enter a valid phone number.");
        }

        const { data, error } = await db().auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              account_type: "client"
            }
          }
        });

        if (error) throw error;
        if (!data.user) {
          throw new Error("Client registration could not be completed.");
        }

        if (!data.session) {
          message(
            "ppClientRegisterMessage",
            "Your account was created. Confirm your email if requested, then use Client login. Your client profile will be completed after sign-in.",
            true
          );
          return;
        }

        SF.currentUser = data.user;

        const { error: insertError } = await db()
          .from("sf_pro_pocket_accounts")
          .insert({
            user_id: data.user.id,
            account_type: "client",
            full_name: fullName,
            business_name: businessName || null,
            phone,
            verification_status: "pending"
          });

        if (insertError) throw insertError;

        form.reset();

        await openClientDashboard();

      } catch (error) {
        console.error("Client registration failed:", error);
        message(
          "ppClientRegisterMessage",
          error.message || "Unable to create client account."
        );
      } finally {
        form.dataset.submitting = "false";
        if (button) {
          button.disabled = false;
          button.textContent = oldText || "Create client account";
        }
      }
    }
  );

  /* CLIENT LOGIN */

  $("ppClientLoginForm")?.addEventListener(
    "submit",
    async event => {
      event.preventDefault();

      const form = event.currentTarget;
      if (form.dataset.submitting === "true") return;

      form.dataset.submitting = "true";

      const button = form.querySelector('[type="submit"]');
      const oldText = button?.textContent;

      if (button) {
        button.disabled = true;
        button.textContent = "Signing in...";
      }

      message("ppClientLoginMessage", "");

      try {
        const fd = new FormData(form);

        const { data, error } = await db().auth.signInWithPassword({
          email: String(fd.get("email") || "").trim().toLowerCase(),
          password: String(fd.get("password") || "")
        });

        if (error) throw error;

        SF.currentUser = data.user;
        SF.profile = null;

        const account = await getClientAccount(data.user.id);

        if (!account || account.account_type !== "client") {
          await db().auth.signOut();
          SF.currentUser = null;

          throw new Error(
            "This is not a PRO POCKET client account. Use the normal member login instead."
          );
        }

        await openClientDashboard();

      } catch (error) {
        console.error("Client login failed:", error);
        message(
          "ppClientLoginMessage",
          error.message || "Unable to sign in."
        );
      } finally {
        form.dataset.submitting = "false";
        if (button) {
          button.disabled = false;
          button.textContent = oldText || "Log in to PRO POCKET";
        }
      }
    }
  );

  /* CLIENT PAYMENT */

  $("ppClientPaymentForm")?.addEventListener(
    "submit",
    async event => {
      event.preventDefault();

      const form = event.currentTarget;
      if (form.dataset.submitting === "true") return;

      form.dataset.submitting = "true";

      const button = form.querySelector('[type="submit"]');
      const oldText = button?.textContent;

      if (button) {
        button.disabled = true;
        button.textContent = "Processing payment...";
      }

      message("ppClientPaymentMessage", "");

      try {
        const account = await getClientAccount(SF.currentUser.id);

        if (account?.verification_status !== "approved") {
          throw new Error(
            "Your client account must be verified before sending payments."
          );
        }

        const fd = new FormData(form);

        const email = String(fd.get("recipient_email") || "")
          .trim()
          .toLowerCase();

        const amount = Number(fd.get("amount_usd"));
        const description = String(fd.get("description") || "").trim();

        if (!email || !Number.isFinite(amount) || amount <= 0) {
          throw new Error("Enter a valid recipient Gmail and amount.");
        }

        if (!confirm(
          `Send ${money(amount)} to ${email}? This payment is instant.`
        )) {
          return;
        }

        const { data, error } = await db().rpc(
          "sf_pro_pocket_send_payment",
          {
            p_recipient_email: email,
            p_amount_usd: amount,
            p_description: description || null
          }
        );

        if (error) throw error;

        if (!data?.success) {
          throw new Error(data?.message || "Payment was not completed.");
        }

        form.reset();

        message(
          "ppClientPaymentMessage",
          `Payment sent successfully. Reference: ${data.reference}`,
          true
        );

        await loadClientWallet();
        await loadClientHistory();

      } catch (error) {
        console.error("PRO POCKET payment failed:", error);
        message(
          "ppClientPaymentMessage",
          error.message || "Payment could not be completed."
        );
      } finally {
        form.dataset.submitting = "false";
        if (button) {
          button.disabled = false;
          button.textContent = oldText || "Confirm and send payment";
        }
      }
    }
  );

  /* CLIENT LOGOUT */

  document.addEventListener("click", async event => {
    const button = event.target.closest(
      '[data-action="pp-client-logout"]'
    );

    if (!button) return;

    try {
      await db().auth.signOut();

      SF.currentUser = null;
      SF.profile = null;
      SF.proPocketClient = null;

      if (typeof SF.updateNavigation === "function") {
        SF.updateNavigation();
      }

      showView("homeView");
      window.location.hash = "";

    } catch (error) {
      console.error("Client logout failed:", error);
      alert(error.message || "Unable to log out.");
    }
  });

  /* CLIENT AUTH TABS */

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-client-tab]");
    if (!button) return;

    setClientTab(button.dataset.clientTab);
  });

  /* MEMBER INTERESTS */

  $("ppInterestForm")?.addEventListener(
    "submit",
    async event => {
      event.preventDefault();

      if (!SF.currentUser) {
        message("ppInterestMessage", "Please log in first.");
        return;
      }

      const interests = [
        ...event.currentTarget.querySelectorAll(
          'input[name="interests"]:checked'
        )
      ].map(input => input.value);

      if (!interests.length) {
        message("ppInterestMessage", "Select at least one interest.");
        return;
      }

      try {
        const { error: deleteError } = await db()
          .from("sf_pro_pocket_interests")
          .delete()
          .eq("user_id", SF.currentUser.id);

        if (deleteError) throw deleteError;

        const rows = interests.map(interest => ({
          user_id: SF.currentUser.id,
          interest
        }));

        const { error: insertError } = await db()
          .from("sf_pro_pocket_interests")
          .insert(rows);

        if (insertError) throw insertError;

        message(
          "ppInterestMessage",
          "Your professional interests have been saved.",
          true
        );

      } catch (error) {
        console.error("Interest saving failed:", error);
        message(
          "ppInterestMessage",
          error.message || "Unable to save interests."
        );
      }
    }
  );

  /* MEMBER WORKSPACE TABS */

  document.querySelectorAll("[data-pp-tab]").forEach(button => {
    button.addEventListener("click", () => {
      const tab = button.dataset.ppTab;

      document.querySelectorAll("[data-pp-tab]").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      const ids = {
        office: "ppOfficeTab",
        clients: "ppClientsTab",
        tasks: "ppTasksTab",
        interests: "ppInterestsTab"
      };

      Object.values(ids).forEach(id => {
        $(id)?.classList.add("hidden");
      });

      $(ids[tab])?.classList.remove("hidden");
    });
  });

  /* EXPOSE CLIENT DASHBOARD ROUTE */

  SF.openProPocketClient = openClientDashboard;

  SF.openClientLogin = () => {
    setClientTab("login");
    showView("clientAuthView");
  };

  SF.openClientRegistration = () => {
    setClientTab("register");
    showView("clientAuthView");
  };
/* PRO POCKET NAVIGATION */

document.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  if (button.dataset.action === "pp-open-client") {

  const passcode = prompt(
    "Enter the PRO POCKET client access passcode:"
  );

  if (passcode === null) return;

  if (passcode.trim() !== "6540") {
    alert("Incorrect passcode. Client access denied.");
    return;
  }

  SF.openClientRegistration();
  return;
  }

  if (button.dataset.action === "pp-open-member") {
    try {
      if (!SF.currentUser) {
        throw new Error("Please log in using your member account.");
      }

      const profile = await SF.loadProfile();

      if (profile.account_status !== "approved") {
        throw new Error("Approved membership is required.");
      }

      showView("proPocketView");

    } catch (error) {
      alert(error.message);
    }
  }
});
})();
    
