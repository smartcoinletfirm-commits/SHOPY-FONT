
/* SHOPY FONT — ScholarBridge Task Box
   Separate module. Uses sfScholarbridge Task Box tables and RPCs.
*/
(() => {
  'use strict';

  const MODULE_ID = 'sfScholarbridgeTaskBox';
  const BUCKET = 'sf-scholarbridge-task-files';
  const STYLE_ID = 'sf-scholarbridge-taskbox-style';
  const CLAIM_MINUTES = 70;

  let db = null;
  let currentUser = null;
  let currentUserId = null;
  let countdownTimer = null;
  let activeClaim = null;
  let activeTask = null;
  let initialized = false;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

  const money = value => `$${Number(value || 0).toFixed(2)}`;

  function getClient() {
    const candidates = [
      window.SF?.getClient?.(),
      window.sfSupabase,
      window.supabaseClient,
      window.sb,
      window.supabase
    ];

    return candidates.find(client =>
      client &&
      typeof client.from === 'function' &&
      typeof client.rpc === 'function' &&
      client.auth
    ) || null;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${MODULE_ID} {
        margin:18px 0;
        width:100%;
        font-family:inherit;
        color:inherit;
      }

      #${MODULE_ID} * {
        box-sizing:border-box;
      }

      #${MODULE_ID} .sftb-head {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:12px;
        flex-wrap:wrap;
        margin-bottom:14px;
      }

      #${MODULE_ID} .sftb-title {
        font-size:1.25rem;
        font-weight:800;
        margin:0 0 5px;
      }

      #${MODULE_ID} .sftb-muted {
        opacity:.72;
        font-size:.9rem;
      }

      #${MODULE_ID} .sftb-grid {
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
        gap:14px;
      }

      #${MODULE_ID} .sftb-card {
        border:1px solid #dce5e2;
        border-radius:16px;
        padding:16px;
        background:#fff;
        color:#17211e;
        margin-bottom:14px;
        min-width:0;
      }

      #${MODULE_ID} .sftb-card h3,
      #${MODULE_ID} .sftb-card h4 {
        margin:0 0 10px;
        color:#123b2d;
      }

      #${MODULE_ID} .sftb-btn {
        border:0;
        border-radius:10px;
        padding:11px 15px;
        font-weight:750;
        cursor:pointer;
        background:#087f5b;
        color:#fff;
        margin:4px 3px 4px 0;
      }

      #${MODULE_ID} .sftb-btn.secondary {
        background:#e8f2ee;
        color:#075b43;
      }

      #${MODULE_ID} .sftb-btn.danger {
        background:#b42318;
        color:#fff;
      }

      #${MODULE_ID} .sftb-btn:disabled {
        opacity:.48;
        cursor:not-allowed;
      }

      #${MODULE_ID} input,
      #${MODULE_ID} textarea,
      #${MODULE_ID} select {
        display:block;
        width:100%;
        max-width:100%;
        padding:11px;
        border:1px solid #cbd5d1;
        border-radius:9px;
        margin:6px 0 12px;
        background:#fff;
        color:#17211e;
        font:inherit;
      }

      #${MODULE_ID} textarea {
        min-height:90px;
        resize:vertical;
      }

      #${MODULE_ID} label {
        display:block;
        font-weight:700;
        margin-top:9px;
      }

      #${MODULE_ID} .sftb-progress {
        height:10px;
        border-radius:99px;
        background:#e5ece9;
        overflow:hidden;
        margin:10px 0;
      }

      #${MODULE_ID} .sftb-progress span {
        display:block;
        height:100%;
        background:#0a966d;
      }

      #${MODULE_ID} .sftb-preview {
        width:100%;
        max-height:180px;
        object-fit:cover;
        border-radius:11px;
        margin-bottom:10px;
      }

      #${MODULE_ID} .sftb-editor {
        border:1px solid #cbd5d1;
        border-radius:10px;
        background:#fff;
        color:#17211e;
        min-height:280px;
        padding:14px;
        line-height:1.65;
        outline:none;
        overflow-wrap:anywhere;
      }

      #${MODULE_ID} .sftb-editor:focus {
        border-color:#087f5b;
        box-shadow:0 0 0 2px #087f5b22;
      }

      #${MODULE_ID} .sftb-toolbar {
        display:flex;
        gap:6px;
        flex-wrap:wrap;
        margin:9px 0;
      }

      #${MODULE_ID} .sftb-toolbar button {
        padding:8px 11px;
        border:1px solid #cbd5d1;
        border-radius:8px;
        background:#f7faf8;
        color:#123b2d;
        cursor:pointer;
      }

      #${MODULE_ID} .sftb-timer {
        position:sticky;
        top:8px;
        z-index:5;
        background:#102b24;
        color:white;
        border-radius:12px;
        padding:13px 15px;
        font-weight:800;
        display:flex;
        justify-content:space-between;
        gap:10px;
        margin-bottom:12px;
      }

      #${MODULE_ID} .sftb-alert {
        padding:11px 13px;
        border-radius:10px;
        background:#eef7f2;
        color:#075b43;
        margin:10px 0;
      }

      #${MODULE_ID} .sftb-alert.error {
        background:#fff0ee;
        color:#9d241a;
      }

      #${MODULE_ID} .sftb-tabs {
        display:flex;
        gap:8px;
        flex-wrap:wrap;
        margin:12px 0;
      }

      #${MODULE_ID} .sftb-hidden {
        display:none!important;
      }

      #${MODULE_ID} .sftb-status {
        font-size:.78rem;
        font-weight:800;
        text-transform:uppercase;
        letter-spacing:.03em;
      }

      #${MODULE_ID} .sftb-row {
        border:1px solid #e0e8e4;
        border-radius:12px;
        padding:12px;
        margin:10px 0;
        overflow-wrap:anywhere;
      }

      #${MODULE_ID} pre {
        white-space:pre-wrap;
        overflow-wrap:anywhere;
        background:#f6f8f7;
        padding:12px;
        border-radius:9px;
        max-height:350px;
        overflow:auto;
      }

      #${MODULE_ID} a {
        color:#087f5b;
        font-weight:700;
      }

      @media(max-width:520px) {
        #${MODULE_ID} .sftb-card {
          padding:13px;
        }
        #${MODULE_ID} .sftb-btn {
          max-width:100%;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function findMount() {
    let root = document.getElementById(MODULE_ID);
    if (root) return root;

    const host =
      document.getElementById('scholarbridgeView') ||
      document.getElementById('dashboardView') ||
      document.querySelector('main') ||
      document.body;

    root = document.createElement('section');
    root.id = MODULE_ID;
    root.className = 'panel';
    host.appendChild(root);

    return root;
  }

  function notify(message, isError = false) {
    const root = document.getElementById(MODULE_ID);
    if (!root) {
      alert(message);
      return;
    }

    let box = root.querySelector('[data-sftb-message]');

    if (!box) {
      box = document.createElement('div');
      box.dataset.sftbMessage = '1';
      root.prepend(box);
    }

    box.className = `sftb-alert${isError ? ' error' : ''}`;
    box.textContent = message;
  }

  function showPanel(name) {
    const root = document.getElementById(MODULE_ID);
    if (!root) return;

    root.querySelectorAll('[data-sftb-panel]').forEach(panel => {
      panel.classList.toggle(
        'sftb-hidden',
        panel.dataset.sftbPanel !== name
      );
    });
  }

  async function signedIn() {
    db = getClient();

    if (!db) {
      throw new Error(
        'Supabase client not found. Check that config.js loads before scholarbridge-tasks.js.'
      );
    }

    const { data, error } = await db.auth.getUser();

    if (error) throw error;
    if (!data?.user) throw new Error('Please sign in first.');

    currentUser = data.user;
    currentUserId = currentUser.id;

    return currentUser;
  }

  async function isAdmin() {
    const { data, error } = await db
      .from('profiles')
      .select('role,account_status')
      .eq('id', currentUserId)
      .maybeSingle();

    if (error) throw error;

    return data?.role === 'admin' &&
      data?.account_status === 'approved';
  }

  async function loadQualification() {
    const { data, error } = await db.rpc(
      'sf_scholarbridge_taskbox_qualification'
    );

    if (error) throw error;
    return data;
  }

  function rootMarkup() {
    return `
      <div class="sftb-head">
        <div>
          <h3 class="sftb-title">ScholarBridge Task Box</h3>
          <div class="sftb-muted">
            Claim tasks, complete your work within 70 minutes and submit for review.
          </div>
        </div>
        <button class="sftb-btn secondary" data-action="refresh">
          Refresh
        </button>
      </div>

      <div data-sftb-message></div>

      <div data-sftb-qualification class="sftb-card">
        Checking your Task Box qualification...
      </div>

      <div class="sftb-tabs">
        <button class="sftb-btn secondary" data-action="tab-tasks">
          Available tasks
        </button>
        <button class="sftb-btn secondary" data-action="tab-my">
          My submissions
        </button>
        <button class="sftb-btn secondary sftb-hidden" data-action="tab-admin">
          Admin manager
        </button>
      </div>

      <div data-sftb-panel="tasks">
        <div class="sftb-grid" data-sftb-tasks>
          Loading tasks...
        </div>
      </div>

      <div data-sftb-panel="my" class="sftb-hidden">
        <div class="sftb-grid" data-sftb-my></div>
      </div>

      <div data-sftb-panel="editor" class="sftb-hidden"
           data-sftb-editor></div>

      <div data-sftb-panel="admin" class="sftb-hidden"
           data-sftb-admin></div>
    `;
  }

  async function renderQualification() {
    const q = await loadQualification();

    const el = document.querySelector(
      `#${MODULE_ID} [data-sftb-qualification]`
    );

    if (!el) return q;

    const count = Number(q?.approved_referrals || 0);
    const required = Number(q?.required_referrals || 10);
    const remaining = Math.max(0, required - count);
    const pct = required > 0
      ? Math.min(100, Math.round(count / required * 100))
      : 0;

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:10px">
        <strong>Task Box qualification</strong>
        <strong>${count}/${required}</strong>
      </div>

      <div class="sftb-progress">
        <span style="width:${pct}%"></span>
      </div>

      <p class="sftb-muted">
        ${
          q?.unlocked
            ? 'Your Task Box is unlocked. You can claim available tasks.'
            : `${remaining} more approved referred members required to unlock your Task Box.`
        }
      </p>

      <div class="sftb-alert">
        Only distinct referred members who register, activate and receive admin approval count.
        Referral wallet withdrawals do not reduce this qualification progress.
      </div>
    `;

    return q;
  }

  async function signedFile(path, expires = 300) {
    if (!path) return null;

    const { data, error } = await db.storage
      .from(BUCKET)
      .createSignedUrl(path, expires);

    if (error) throw error;
    return data?.signedUrl || null;
  }

  async function renderTasks(unlocked) {
    const target = document.querySelector(
      `#${MODULE_ID} [data-sftb-tasks]`
    );

    if (!target) return;

    const { data, error } = await db
      .from('sf_scholarbridge_tasks')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data?.length) {
      target.innerHTML = `
        <div class="sftb-card">
          No tasks are currently published. Please check again later.
        </div>
      `;
      return;
    }

    target.innerHTML = '';

    for (const task of data) {
      const card = document.createElement('article');
      card.className = 'sftb-card';

      let preview = '';

      if (task.preview_image_path) {
        try {
          const url = await signedFile(task.preview_image_path);
          if (url) {
            preview = `
              <img class="sftb-preview"
                   src="${esc(url)}"
                   alt="Task preview">
            `;
          }
        } catch (error) {
          console.warn('Task preview unavailable:', error);
        }
      }

      const deadline = task.deadline
        ? new Date(task.deadline).toLocaleString()
        : 'Not specified';

      card.innerHTML = `
        ${preview}
        <div class="sftb-status">${esc(task.category || 'General')}</div>
        <h4>${esc(task.title)}</h4>
        <p>${esc(task.description || '')}</p>
        <p><strong>Reward: ${money(task.reward_usd)}</strong></p>
        <p class="sftb-muted">
          Format: ${esc(task.required_format || 'either')}
        </p>
        <p class="sftb-muted">
          Deadline: ${esc(deadline)}
        </p>

        <button class="sftb-btn"
                data-claim="${esc(task.id)}"
                ${unlocked ? '' : 'disabled'}>
          ${unlocked ? 'View & claim task' : 'Locked — qualify first'}
        </button>
      `;

      target.appendChild(card);
    }
  }

  async function renderMy() {
    const target = document.querySelector(
      `#${MODULE_ID} [data-sftb-my]`
    );

    if (!target) return;

    const [claims, submissions] = await Promise.all([
      db.from('sf_scholarbridge_task_claims')
        .select('*')
        .eq('user_id', currentUserId)
        .order('created_at', { ascending: false }),

      db.from('sf_scholarbridge_task_submissions')
        .select('*')
        .eq('user_id', currentUserId)
        .order('submitted_at', { ascending: false })
    ]);

    if (claims.error) throw claims.error;
    if (submissions.error) throw submissions.error;

    const taskIds = [...new Set([
      ...(claims.data || []).map(item => item.task_id),
      ...(submissions.data || []).map(item => item.task_id)
    ])];

    let taskMap = {};

    if (taskIds.length) {
      const result = await db
        .from('sf_scholarbridge_tasks')
        .select('id,title,reward_usd')
        .in('id', taskIds);

      if (result.error) throw result.error;

      taskMap = Object.fromEntries(
        (result.data || []).map(task => [task.id, task])
      );
    }

    const active = (claims.data || []).filter(
      claim =>
        claim.status === 'claimed' &&
        new Date(claim.expires_at).getTime() > Date.now()
    );

    const submitted = submissions.data || [];

    if (!active.length && !submitted.length) {
      target.innerHTML = `
        <div class="sftb-card">
          You have no active tasks or submissions yet.
        </div>
      `;
      return;
    }

    target.innerHTML = [
      ...active.map(claim => `
        <article class="sftb-card">
          <h4>${esc(taskMap[claim.task_id]?.title || 'Task')}</h4>
          <p class="sftb-status">Active claim</p>
          <p class="sftb-muted">
            Expires: ${esc(new Date(claim.expires_at).toLocaleString())}
          </p>
          <button class="sftb-btn"
                  data-resume="${esc(claim.id)}">
            Continue task
          </button>
        </article>
      `),

      ...submitted.map(submission => `
        <article class="sftb-card">
          <h4>${esc(taskMap[submission.task_id]?.title || 'Task')}</h4>
          <p class="sftb-status">${esc(submission.status)}</p>
          ${
            submission.status === 'approved'
              ? `<p><strong>Reward: ${money(taskMap[submission.task_id]?.reward_usd)}</strong></p>`
              : ''
          }
          ${
            submission.status === 'pending_review'
              ? '<p class="sftb-muted">Your work is awaiting admin review.</p>'
              : ''
          }
          ${
            submission.status === 'rejected'
              ? '<p class="sftb-muted">Your submission was not approved.</p>'
              : ''
          }
          ${
            submission.feedback
              ? `<p class="sftb-muted">Admin feedback: ${esc(submission.feedback)}</p>`
              : ''
          }
        </article>
      `)
    ].join('');
  }

  async function refreshAll() {
    if (!db || !currentUser) return;

    const q = await renderQualification();

    await renderTasks(Boolean(q?.unlocked));
    await renderMy();

    if (await isAdmin()) {
      await loadAdminTasks();
      await loadAdminSubmissions();
    }
  }

  function stopCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  async function openEditor(claim, task) {
    stopCountdown();

    activeClaim = claim;
    activeTask = task;

    const target = document.querySelector(
      `#${MODULE_ID} [data-sftb-editor]`
    );

    if (!target) throw new Error('Task editor could not be opened.');

    showPanel('editor');

    let source = '';

    if (task.source_file_path) {
      try {
        const url = await signedFile(task.source_file_path, 600);

        if (url) {
          source = `
            <p>
              <a href="${esc(url)}" target="_blank" rel="noopener">
                Open task source document
              </a>
            </p>
          `;
        }
      } catch (error) {
        console.warn('Could not load task source:', error);
      }
    }

    target.innerHTML = `
      ${source}

      <div class="sftb-timer">
        <span>Submission countdown</span>
        <span data-countdown>70:00</span>
      </div>

      <div class="sftb-card">
        <h3>${esc(task.title)}</h3>
        <p>${esc(task.instructions || task.description || '')}</p>
        <p><strong>Reward: ${money(task.reward_usd)}</strong></p>

        <label>Submission type</label>
        <select data-format>
          <option value="text"
            ${task.required_format === 'pdf' ? 'disabled' : ''}>
            Type or paste your work
          </option>
          <option value="pdf"
            ${task.required_format === 'text' ? 'disabled' : ''}>
            Upload PDF
          </option>
        </select>

        <div data-text-area>
          <label>Your work</label>

          <div class="sftb-toolbar">
            <button type="button" data-cmd="bold"><b>B</b></button>
            <button type="button" data-cmd="italic"><i>I</i></button>
            <button type="button" data-cmd="underline"><u>U</u></button>
            <button type="button" data-cmd="formatBlock"
                    data-value="h2">Heading</button>
            <button type="button" data-cmd="insertUnorderedList">
              Bullets
            </button>
            <button type="button" data-cmd="insertOrderedList">
              Numbering
            </button>
            <button type="button" data-cmd="justifyLeft">Left</button>
            <button type="button" data-cmd="justifyCenter">Center</button>
            <button type="button" data-cmd="justifyFull">Justify</button>
            <button type="button" data-action="print">Export PDF</button>
          </div>

          <div class="sftb-editor"
               contenteditable="true"
               data-work-editor></div>

          <p class="sftb-muted">
            Write or paste your answer in the editor. External links are not accepted.
          </p>
        </div>

        <div data-pdf-area class="sftb-hidden">
          <label>Upload PDF (maximum 10 MB)</label>
          <input type="file" accept="application/pdf,.pdf" data-pdf>
        </div>

        <div class="sftb-tabs">
          <button class="sftb-btn" data-action="submit-work">
            Submit task
          </button>
          <button class="sftb-btn secondary" data-action="back-tasks">
            Back to tasks
          </button>
        </div>
      </div>
    `;

    const format = target.querySelector('[data-format]')
