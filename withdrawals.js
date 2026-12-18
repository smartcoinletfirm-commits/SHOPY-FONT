
(function () {
    "use strict";

    if (window.SFWithdrawalsInstalled) return;
    window.SFWithdrawalsInstalled = true;

    const state = {
        countries: [],
        selectedCountry: null,
        submitting: false
    };

    const $ = function (id) {
        return document.getElementById(id);
    };

    function getClient() {
        if (!window.SF || typeof window.SF.getClient !== "function") {
            throw new Error("SHOPY FONT is not ready. Please refresh the page.");
        }

        return window.SF.getClient();
    }

    function showMessage(message, type) {
        const element = $("withdrawMessage");
        if (!element) return;

        element.textContent = message;
        element.style.color = type === "error" ? "#b42318" : "#147a45";
        element.style.fontWeight = "600";
    }

    function formatMoney(amount, currency) {
        try {
            return new Intl.NumberFormat(undefined, {
                style: "currency",
                currency: currency,
                maximumFractionDigits: 2
            }).format(amount);
        } catch (error) {
            return currency + " " + Number(amount).toFixed(2);
        }
    }

    function getMethodLabel() {
        const select = $("withdrawMethod");
        return select && select.selectedOptions.length
            ? select.selectedOptions[0].textContent
            : "";
    }

    function updateDetailsPlaceholder() {
        const method = $("withdrawMethod");
        const details = $("withdrawDestinationDetails");

        if (!method || !details) return;

        const placeholders = {
            mpesa: "Enter the M-Pesa registered phone number, including country code.",
            airtel_money: "Enter the Airtel Money registered phone number, including country code.",
            mtn_momo: "Enter the MTN MoMo registered phone number, including country code.",
            minipay: "Enter the phone number registered with MiniPay or your MiniPay wallet details.",
            bank: "Enter bank name, account number and branch or other necessary bank details.",
            other: "Enter the provider name and your registered payout account or phone number."
        };

        details.placeholder = placeholders[method.value] ||
            "Enter your payout phone number or bank details.";
    }

    async function loadCountries() {
        const select = $("withdrawCountry");
        if (!select) return;

        select.innerHTML = '<option value="">Loading supported countries...</option>';

        try {
            const db = getClient();

            const { data, error } = await db
                .from("sf_available_withdrawal_countries")
                .select("country_code,country_name,currency_code,currency_name,exchange_rate_per_usd")
                .order("country_name", { ascending: true });

            if (error) throw error;

            state.countries = (data || []).filter(function (country) {
                return Number(country.exchange_rate_per_usd) > 0;
            });

            select.innerHTML = '<option value="">Choose your country</option>';

            state.countries.forEach(function (country) {
                const option = document.createElement("option");
                option.value = country.country_code;
                option.textContent =
                    country.country_name + " (" + country.currency_code + ")";
                select.appendChild(option);
            });

            if (!state.countries.length) {
                select.innerHTML =
                    '<option value="">No supported withdrawal countries available</option>';

                showMessage(
                    "Withdrawal countries are temporarily unavailable. Please contact support.",
                    "error"
                );
            }

        } catch (error) {
            console.error("Withdrawal countries error:", error);

            select.innerHTML =
                '<option value="">Could not load countries</option>';

            showMessage(
                "Could not load supported countries. Please refresh and try again.",
                "error"
            );
        }
    }

    function updateSelectedCountry() {
        const select = $("withdrawCountry");
        const currency = $("withdrawCurrency");

        if (!select || !currency) return;

        state.selectedCountry = state.countries.find(function (country) {
            return country.country_code === select.value;
        }) || null;

        if (!state.selectedCountry) {
            currency.value = "";
            updateEstimate();
            return;
        }

        currency.value =
            state.selectedCountry.currency_code +
            " — " +
            state.selectedCountry.currency_name;

        const amount = $("withdrawAmount");

        if (amount) {
            const minimumLocal =
                Number(state.selectedCountry.exchange_rate_per_usd) * 5;

            amount.min = minimumLocal.toFixed(2);
            amount.placeholder =
                "Minimum " +
                formatMoney(minimumLocal, state.selectedCountry.currency_code);
        }

        updateEstimate();
    }

    function updateEstimate() {
        const amountInput = $("withdrawAmount");
        const estimate = $("withdrawUsdEstimate");

        if (!amountInput || !estimate) return;

        const amount = Number(amountInput.value);
        const country = state.selectedCountry;

        if (!country || !Number.isFinite(amount) || amount <= 0) {
            estimate.textContent = "Estimated wallet deduction: $0.00 USD";
            return;
        }

        const rate = Number(country.exchange_rate_per_usd);
        const usd = amount / rate;

        estimate.textContent =
            "Estimated wallet deduction: $" +
            usd.toFixed(2) +
            " USD";
    }

    function setSubmitting(value) {
        state.submitting = value;

        const button = $("withdrawSubmitButton");
        if (!button) return;

        button.disabled = value;
        button.textContent = value
            ? "Submitting request..."
            : "Submit Withdrawal Request";
    }

    async function submitWithdrawal(event) {
        event.preventDefault();

        if (state.submitting) return;

        const country = state.selectedCountry;
        const method = $("withdrawMethod").value;
        const amountLocal = Number($("withdrawAmount").value);
        const accountName = $("withdrawAccountName").value.trim();
        const destinationDetails =
            $("withdrawDestinationDetails").value.trim();

        if (!country) {
            showMessage("Please select a supported destination country.", "error");
            return;
        }

        if (!method) {
            showMessage("Please select a payout method.", "error");
            return;
        }

        if (!Number.isFinite(amountLocal) || amountLocal <= 0) {
            showMessage("Please enter a valid withdrawal amount.", "error");
            return;
        }

        if (!destinationDetails) {
            showMessage("Please enter your payout details.", "error");
            return;
        }

        if (method === "bank" && !accountName) {
            showMessage("Please enter the bank account holder name.", "error");
            return;
        }

        const rate = Number(country.exchange_rate_per_usd);
        const estimatedUsd = amountLocal / rate;

        if (estimatedUsd < 5) {
            showMessage(
                "The minimum withdrawal is $5 USD equivalent. Please increase your amount.",
                "error"
            );
            return;
        }

        const confirmed = window.confirm(
            "Confirm withdrawal request:\n\n" +
            "Country: " + country.country_name + "\n" +
            "Method: " + getMethodLabel() + "\n" +
            "Amount: " + formatMoney(amountLocal, country.currency_code) + "\n" +
            "Estimated wallet deduction: $" + estimatedUsd.toFixed(2) + " USD\n\n" +
            "Your USD wallet funds will be reserved for review."
        );

        if (!confirmed) return;

        setSubmitting(true);
        showMessage("Submitting your withdrawal request...", "normal");

        try {
            const db = getClient();

            const { data, error } = await db.rpc(
                "sf_request_international_withdrawal",
                {
                    p_amount_local: amountLocal,
                    p_country_code: country.country_code,
                    p_payout_method: method,
                    p_destination_details: destinationDetails,
                    p_destination_account_name: accountName || null
                }
            );

            if (error) throw error;

            showMessage(
                "Your withdrawal request has been submitted successfully. Your funds have been reserved pending review.",
                "success"
            );

            $("withdrawalForm").reset();

            state.selectedCountry = null;
            $("withdrawCurrency").value = "";
            $("withdrawUsdEstimate").textContent =
                "Estimated wallet deduction: $0.00 USD";

            if (window.SFWalletCurrency &&
                typeof window.SFWalletCurrency.refresh === "function") {
                await window.SFWalletCurrency.refresh();
            }

            if (window.SF &&
                window.SF.wallet &&
                typeof window.SF.wallet.render === "function") {
                await window.SF.wallet.render();
            }

            console.info("Withdrawal request submitted:", data);

        } catch (error) {
            console.error("Withdrawal submission error:", error);

            const message = error && error.message
                ? error.message
                : "Something went wrong. Please try again.";

            showMessage(message, "error");

        } finally {
            setSubmitting(false);
        }
    }

    function install() {
        const form = $("withdrawalForm");

        if (!form) {
            console.warn("SHOPY FONT: Withdrawal form not found.");
            return;
        }

        const country = $("withdrawCountry");
        const method = $("withdrawMethod");
        const amount = $("withdrawAmount");

        country.addEventListener("change", updateSelectedCountry);
        method.addEventListener("change", updateDetailsPlaceholder);
        amount.addEventListener("input", updateEstimate);
        form.addEventListener("submit", submitWithdrawal);

        updateDetailsPlaceholder();
        loadCountries();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", install);
    } else {
        install();
    }

    window.SFWithdrawals = {
        reloadCountries: loadCountries
    };

    console.log("SHOPY FONT withdrawals module installed.");
})();
