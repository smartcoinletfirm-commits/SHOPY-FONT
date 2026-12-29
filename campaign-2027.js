
/* =====================================================
   SHOPY FONT — 2027 CAMPAIGN MODULE
   INDEPENDENT MODULE — VERSION 1
   Does not modify wallet, referrals or membership levels.
===================================================== */

(() => {
  "use strict";

  if (window.SF2027) return;

  const SF2027 = {
    version: "1.0.0",
    active: false,
    modal: null,

    open() {
      if (this.modal) {
        this.modal.remove();
        this.modal = null;
      }

      const overlay = document.createElement("div");
      overlay.id = "sf2027CampaignModal";

      overlay.innerHTML = `
        <div class="sf27-dialog" role="dialog"
             aria-modal="true"
             aria-labelledby="sf27Title">

          <button class="sf27-close"
                  type="button"
                  aria-label="Close">
            ×
          </button>

          <div class="sf27-brand">
            SHOPY FONT
          </div>

          <div class="sf27-label">
            2027 NEW FLOW
          </div>

          <h2 id="sf27Title">
            Growing Together Into 2027
          </h2>

          <p class="sf27-intro">
            A new member development and rewards programme.
          </p>

          <div class="sf27-status">
            <span class="sf27-dot"></span>
            Campaign preparation
          </div>

          <div class="sf27-section">
            <h3>Your 2027 opportunities</h3>

            <div class="sf27-item">
              <span class="sf27-number">01</span>
              <div>
                <strong>Member progress</strong>
                <p>Track your campaign achievements.</p>
              </div>
            </div>

            <div class="sf27-item">
              <span class="sf27-number">02</span>
              <div>
                <strong>Weekly task bonus</strong>
                <p>
                  Eligible members can earn 10 additional
                  writing task credits per week.
                </p>
              </div>
            </div>

            <div class="sf27-item">
              <span class="sf27-number">03</span>
              <div>
                <strong>Trust and development</strong>
                <p>
                  Build consistency through verified
                  participation and eligible activities.
                </p>
              </div>
            </div>
          </div>

          <div class="sf27-note">
            Your existing referral code, referral history,
            rewards and membership level remain unchanged.

            Existing ScholarBridge qualification requirements
            also remain in force.
          </div>

          <button class="sf27-understood" type="button">
            Understood
          </button>

        </div>
      `;

      const style = document.createElement("style");
      style.id = "sf2027CampaignStyles";

      style.textContent = `
        #sf2027CampaignModal {
          position: fixed;
          inset: 0;
          z-index: 999999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          background: rgba(9, 25, 19, .72);
          backdrop-filter: blur(5px);
          font-family: Arial, sans-serif;
        }

        #sf2027CampaignModal * {
          box-sizing: border-box;
        }

        #sf2027CampaignModal .sf27-dialog {
          position: relative;
          width: 100%;
          max-width: 460px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 23px;
          border-radius: 19px;
          background: #fff;
          color: #183528;
          box-shadow: 0 20px 70px #0005;
        }

        #sf2027CampaignModal .sf27-close {
          position: absolute;
          top: 12px;
          right: 14px;
          width: 34px;
          height: 34px;
          border: 0;
          border-radius: 50%;
          background: #edf6ef;
          color: #176b42;
          font-size: 24px;
          cursor: pointer;
        }

        #sf2027CampaignModal .sf27-brand {
          color: #176b42;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        #sf2027CampaignModal .sf27-label {
          display: inline-block;
          margin-top: 20px;
          padding: 7px 11px;
          border-radius: 7px;
          background: #e8f5ec;
          color: #16834b;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        #sf2027CampaignModal h2 {
          margin: 13px 0 7px;
          color: #173c2b;
          font-size: 25px;
          line-height: 1.25;
        }

        #sf2027CampaignModal .sf27-intro {
          color: #718078;
          font-size: 13px;
          line-height: 1.6;
        }

        #sf2027CampaignModal .sf27-status {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 18px 0;
          padding: 11px;
          border: 1px solid #e0ebe3;
          border-radius: 10px;
          background: #f8fcf9;
          color: #537361;
          font-size: 12px;
          font-weight: 700;
        }

        #sf2027CampaignModal .sf27-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #d39b32;
        }

        #sf2027CampaignModal .sf27-section h3 {
          margin: 0 0 12px;
          font-size: 14px;
        }

        #sf2027CampaignModal .sf27-item {
          display: flex;
          gap: 12px;
          margin: 10px 0;
          padding: 12px;
          border: 1px solid #e5eee7;
          border-radius: 11px;
          background: #fbfdfb;
        }

        #sf2027CampaignModal .sf27-number {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: #e5f3e9;
          color: #16834b;
          font-size: 12px;
          font-weight: 900;
        }

        #sf2027CampaignModal .sf27-item strong {
          font-size: 12px;
        }

        #sf2027CampaignModal .sf27-item p {
          margin: 4px 0 0;
          color: #748078;
          font-size: 11px;
          line-height: 1.5;
        }

        #sf2027CampaignModal .sf27-note {
          margin-top: 17px;
          padding: 12px;
          border-left: 3px solid #16834b;
          border-radius: 7px;
          background: #f0f8f2;
          color: #526c5b;
          font-size: 11px;
          line-height: 1.6;
        }

        #sf2027CampaignModal .sf27-understood {
          width: 100%;
          min-height: 44px;
          margin-top: 18px;
          border: 0;
          border-radius: 10px;
          background: #16834b;
          color: white;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }

        @media(max-width: 420px) {
          #sf2027CampaignModal .sf27-dialog {
            padding: 18px;
          }

          #sf2027CampaignModal h2 {
            font-size: 22px;
          }
        }
      `;

      document.head.appendChild(style);
      document.body.appendChild(overlay);

      this.modal = overlay;

      const close = () => {
        overlay.remove();
        style.remove();
        this.modal = null;
      };

      overlay.querySelector(".sf27-close")
        .addEventListener("click", close);

      overlay.querySelector(".sf27-understood")
        .addEventListener("click", close);

      overlay.addEventListener("click", event => {
        if (event.target === overlay) close();
      });
    }
  };

  window.SF2027 = SF2027;

  document.addEventListener("sf:open-2027-flow", () => {
    SF2027.open();
  });

})();
