
/* =====================================================
   SHOPY FONT — 2027 CAMPAIGN
   VERSION 2.0
   LIVE COUNTDOWN + MEMBER INFORMATION
   INDEPENDENT MODULE
===================================================== */

(() => {
  "use strict";

  if (window.SF2027) return;

  const LAUNCH_DATE = new Date("2027-01-01T00:00:00+03:00");

  const SF2027 = {
    version: "2.0.0",
    modal: null,
    timer: null,

    open() {
      if (this.modal) {
        this.close();
      }

      const overlay = document.createElement("div");
      overlay.id = "sf2027CampaignModal";

      overlay.innerHTML = `
        <div class="sf27-dialog"
             role="dialog"
             aria-modal="true"
             aria-labelledby="sf27Title">

          <button class="sf27-close"
                  type="button"
                  aria-label="Close">×</button>

          <div class="sf27-brand">SHOPY FONT</div>

          <div class="sf27-label">2027 NEW FLOW</div>

          <h2 id="sf27Title">
            Growing Together Into 2027
          </h2>

          <p class="sf27-intro">
            A new year. New opportunities.
            Stronger community.
          </p>

          <div class="sf27-countdown-box">

            <div class="sf27-countdown-heading">
              <span class="sf27-live-dot"></span>
              COUNTDOWN TO LAUNCH
            </div>

            <div class="sf27-countdown">

              <div class="sf27-time">
                <strong id="sf27Days">00</strong>
                <span>Days</span>
              </div>

              <div class="sf27-time">
                <strong id="sf27Hours">00</strong>
                <span>Hours</span>
              </div>

              <div class="sf27-time">
                <strong id="sf27Minutes">00</strong>
                <span>Minutes</span>
              </div>

              <div class="sf27-time">
                <strong id="sf27Seconds">00</strong>
                <span>Seconds</span>
              </div>

            </div>

            <p id="sf27CountdownMessage">
              Launching 1 January 2027 · 12:00 AM EAT
            </p>

          </div>

          <div class="sf27-section">

            <h3>What to look forward to</h3>

            <div class="sf27-item">
              <span class="sf27-number">01</span>
              <div>
                <strong>Community growth</strong>
                <p>
                  Stronger connections and
                  member development.
                </p>
              </div>
            </div>

            <div class="sf27-item">
              <span class="sf27-number">02</span>
              <div>
                <strong>Member participation</strong>
                <p>
                  Opportunities to participate
                  and make progress.
                </p>
              </div>
            </div>

            <div class="sf27-item">
              <span class="sf27-number">03</span>
              <div>
                <strong>New opportunities</strong>
                <p>
                  Stay informed about upcoming
                  platform developments.
                </p>
              </div>
            </div>

          </div>

          <div class="sf27-announcement">

            <div class="sf27-announcement-title">
              <span>ANNOUNCEMENTS</span>
              <span class="sf27-announcement-tag">2027</span>
            </div>

            <p>
              Official campaign announcements
              and updates will appear here.
            </p>

          </div>

          <div class="sf27-note">
            Your existing referral code, referral
            history, rewards and membership level
            remain unchanged.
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
          padding: 12px;
          background: rgba(9, 25, 19, .76);
          backdrop-filter: blur(5px);
          font-family: Arial, sans-serif;
        }

        #sf2027CampaignModal * {
          box-sizing: border-box;
        }

        #sf2027CampaignModal .sf27-dialog {
          width: 100%;
          max-width: 460px;
          max-height: 92vh;
          overflow-y: auto;
          padding: 22px;
          border-radius: 19px;
          background: #fff;
          color: #183528;
          box-shadow: 0 20px 70px #0005;
        }

        #sf2027CampaignModal .sf27-close {
          float: right;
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
          padding-top: 7px;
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
          font-size: 24px;
          line-height: 1.25;
        }

        #sf2027CampaignModal .sf27-intro {
          color: #718078;
          font-size: 13px;
          line-height: 1.6;
        }

        #sf2027CampaignModal .sf27-countdown-box {
          margin: 20px 0;
          padding: 17px 12px;
          border-radius: 14px;
          background: linear-gradient(135deg, #073f32, #12804c);
          color: white;
          text-align: center;
        }

        #sf2027CampaignModal .sf27-countdown-heading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        #sf2027CampaignModal .sf27-live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #8cf0ae;
          box-shadow: 0 0 10px #8cf0ae;
        }

        #sf2027CampaignModal .sf27-countdown {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 7px;
          margin-top: 17px;
        }

        #sf2027CampaignModal .sf27-time {
          padding: 10px 3px;
          border: 1px solid #ffffff25;
          border-radius: 9px;
          background: #ffffff12;
        }

        #sf2027CampaignModal .sf27-time strong {
          display: block;
          color: #fff;
          font-size: clamp(21px, 6vw, 29px);
          font-weight: 900;
          font-variant-numeric: tabular-nums;
        }

        #sf2027CampaignModal .sf27-time span {
          display: block;
          margin-top: 4px;
          color: #d8f5e3;
          font-size: 10px;
        }

        #sf2027CampaignModal #sf27CountdownMessage {
          margin: 15px 0 0;
          color: #d8f5e3;
          font-size: 10px;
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

        #sf2027CampaignModal .sf27-announcement {
          margin-top: 17px;
          padding: 13px;
          border: 1px solid #e0ebe3;
          border-radius: 10px;
          background: #f8fcf9;
        }

        #sf2027CampaignModal .sf27-announcement-title {
          display: flex;
          justify-content: space-between;
          color: #176b42;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        #sf2027CampaignModal .sf27-announcement-tag {
          color: #16834b;
        }

        #sf2027CampaignModal .sf27-announcement p {
          margin: 9px 0 0;
          color: #718078;
          font-size: 11px;
          line-height: 1.6;
        }

        #sf2027CampaignModal .sf27-note {
          margin-top: 15px;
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
          margin-top: 17px;
          border: 0;
          border-radius: 10px;
          background: #16834b;
          color: white;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }

        @media(max-width: 380px) {
          #sf2027CampaignModal .sf27-dialog {
            padding: 16px;
          }

          #sf2027CampaignModal .sf27-countdown {
            gap: 4px;
          }
        }
      `;

      document.head.appendChild(style);
      document.body.appendChild(overlay);

      this.modal = overlay;

      const closeButton = overlay.querySelector(".sf27-close");
      const understoodButton = overlay.querySelector(".sf27-understood");

      closeButton.addEventListener("click", () => this.close());
      understoodButton.addEventListener("click", () => this.close());

      overlay.addEventListener("click", event => {
        if (event.target === overlay) this.close();
      });

      this.updateCountdown();

      this.timer = window.setInterval(() => {
        this.updateCountdown();
      }, 1000);
    },

    updateCountdown() {
      if (!this.modal) return;

      const remaining = LAUNCH_DATE.getTime() - Date.now();

      if (remaining <= 0) {
        ["Days", "Hours", "Minutes", "Seconds"].forEach(unit => {
          const el = this.modal.querySelector("#sf27" + unit);
          if (el) el.textContent = "00";
        });

        const message = this.modal.querySelector("#sf27CountdownMessage");
        if (message) {
          message.textContent = "The 2027 launch date has arrived.";
        }

        return;
      }

      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      const values = {
        Days: days,
        Hours: hours,
        Minutes: minutes,
        Seconds: seconds
      };

      Object.entries(values).forEach(([unit, value]) => {
        const el = this.modal.querySelector("#sf27" + unit);
        if (el) {
          el.textContent = String(value).padStart(2, "0");
        }
      });
    },

    close() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }

      if (this.modal) {
        this.modal.remove();
        this.modal = null;
      }

      document.getElementById("sf2027CampaignStyles")?.remove();
    }
  };

  window.SF2027 = SF2027;

  document.addEventListener("sf:open-2027-flow", () => {
    SF2027.open();
  });

})();
