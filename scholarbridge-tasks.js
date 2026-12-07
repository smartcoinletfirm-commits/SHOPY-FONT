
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

    
    const format = target.querySelector('[data-format]');
    const textArea = target.querySelector('[data-text-area]');
    const pdfArea = target.querySelector('[data-pdf-area]');

    function updateFormat() {
      const isPdf = format.value === 'pdf';
      textArea.classList.toggle('sftb-hidden', isPdf);
      pdfArea.classList.toggle('sftb-hidden', !isPdf);
    }

    format.addEventListener('change', updateFormat);
    updateFormat();

    target.querySelectorAll('[data-cmd]').forEach(button => {
      button.addEventListener('click', () => {
        target.querySelector('[data-work-editor]').focus();

        document.execCommand(
          button.dataset.cmd,
          false,
          button.dataset.value || null
        );
      });
    });

    target.querySelector('[data-action="print"]')
      .addEventListener('click', () => {
        const editor = target.querySelector('[data-work-editor]');
        const content = editor.innerHTML;

        if (!editor.innerText.trim()) {
          notify('Write your work before exporting it.', true);
          return;
        }

        const printWindow = window.open('', '_blank');

        if (!printWindow) {
          notify('Allow pop-ups to export your work as PDF.', true);
          return;
        }

        printWindow.document.write(`
          <!doctype html>
          <html>
            <head>
              <title>${esc(task.title)}</title>
              <style>
                body {
                  font:12pt/1.65 Arial,sans-serif;
                  padding:22mm;
                  color:#111;
                }
                img { max-width:100%; }
              </style>
            </head>
            <body>
              <h1>${esc(task.title)}</h1>
              ${content}
            </body>
          </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
      });

    const countdown = target.querySelector('[data-countdown]');
    const submitButton = target.querySelector(
      '[data-action="submit-work"]'
    );

    const tick = () => {
      const remaining = Math.max(
        0,
        new Date(claim.expires_at).getTime() - Date.now()
      );

      const seconds = Math.floor(remaining / 1000);
      const minutes = Math.floor(seconds / 60);
      const remainder = seconds % 60;

      countdown.textContent =
        `${String(minutes).padStart(2, '0')}:` +
        `${String(remainder).padStart(2, '0')}`;

      if (remaining <= 0) {
        stopCountdown();
        countdown.textContent = 'EXPIRED';
        submitButton.disabled = true;

        notify(
          'Your 70-minute claim has expired. This task can no longer be submitted.',
          true
        );

        db.rpc('sf_scholarbridge_expire_my_task_claims')
          .then(() => refreshAll())
          .catch(error => console.error(error));
      }
    };

    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  async function claimTask(taskId) {
    const { data, error } = await db.rpc(
      'sf_scholarbridge_claim_task',
      { p_task_id: taskId }
    );

    if (error) throw error;

    if (!data?.success) {
      throw new Error(data?.message || 'Could not claim this task.');
    }

    const [taskResult, claimResult] = await Promise.all([
      db.from('sf_scholarbridge_tasks')
        .select('*')
        .eq('id', taskId)
        .single(),

      db.from('sf_scholarbridge_task_claims')
        .select('*')
        .eq('id', data.claim_id)
        .single()
    ]);

    if (taskResult.error) throw taskResult.error;
    if (claimResult.error) throw claimResult.error;

    await openEditor(claimResult.data, taskResult.data);
  }

  async function resumeClaim(claimId) {
    const { data: claim, error: claimError } = await db
      .from('sf_scholarbridge_task_claims')
      .select('*')
      .eq('id', claimId)
      .eq('user_id', currentUserId)
      .single();

    if (claimError) throw claimError;

    if (claim.status !== 'claimed') {
      throw new Error('This task claim is no longer active.');
    }

    if (new Date(claim.expires_at).getTime() <= Date.now()) {
      await db.rpc('sf_scholarbridge_expire_my_task_claims');
      throw new Error('Your 70-minute task claim has expired.');
    }

    const { data: task, error: taskError } = await db
      .from('sf_scholarbridge_tasks')
      .select('*')
      .eq('id', claim.task_id)
      .single();

    if (taskError) throw taskError;

    await openEditor(claim, task);
  }

  async function submitWork() {
    if (!activeClaim || !activeTask) {
      throw new Error('No active task was found.');
    }

    if (new Date(activeClaim.expires_at).getTime() <= Date.now()) {
      await db.rpc('sf_scholarbridge_expire_my_task_claims');
      throw new Error('Your 70-minute task claim has expired.');
    }

    const target = document.querySelector(
      `#${MODULE_ID} [data-sftb-editor]`
    );

    const format = target.querySelector('[data-format]');
    const submitButton = target.querySelector(
      '[data-action="submit-work"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';

    try {
      let args;

      if (format.value === 'text') {
        const editor = target.querySelector('[data-work-editor]');
        const content = editor.innerText.trim();

        if (content.length < 20) {
          throw new Error('Please enter your complete work.');
        }

        if (/(https?:\/\/|www\.)/i.test(content)) {
          throw new Error(
            'External links are not accepted. Submit your actual work as text or PDF.'
          );
        }

        args = {
          p_claim_id: activeClaim.id,
          p_submission_type: 'text',
          p_content_text: content,
          p_pdf_file_path: null
        };
      } else {
        const file = target.querySelector('[data-pdf]').files[0];

        if (!file) {
          throw new Error('Choose your PDF file first.');
        }

        if (
          file.type !== 'application/pdf' ||
          file.size > 10 * 1024 * 1024
        ) {
          throw new Error('Choose a valid PDF no larger than 10 MB.');
        }

        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        );

        const path =
          `submissions/${currentUserId}/${activeClaim.id}/` +
          `${Date.now()}-${safeName}`;

        const { error: uploadError } = await db.storage
          .from(BUCKET)
          .upload(path, file, {
            contentType: 'application/pdf',
            upsert: false
          });

        if (uploadError) throw uploadError;

        args = {
          p_claim_id: activeClaim.id,
          p_submission_type: 'pdf',
          p_content_text: null,
          p_pdf_file_path: path
        };
      }

      const { data, error } = await db.rpc(
        'sf_scholarbridge_submit_task',
        args
      );

      if (error) throw error;

      if (!data?.success) {
        throw new Error(
          data?.message || 'Your submission could not be completed.'
        );
      }

      stopCountdown();
      activeClaim = null;
      activeTask = null;

      notify('Your task has been submitted successfully and is awaiting admin review.');

      await refreshAll();
      showPanel('my');

    } catch (error) {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit task';
      throw error;
    }
  }

  async function renderAdmin() {
    const target = document.querySelector(
      `#${MODULE_ID} [data-sftb-admin]`
    );

    if (!target) return;

    target.innerHTML = `
      <div class="sftb-card">
        <h3>Create ScholarBridge task</h3>

        <form data-create-task>
          <label>Task title</label>
          <input name="title" required maxlength="180">

          <label>Category</label>
          <input name="category" value="General">

          <label>Description</label>
          <textarea name="description" required></textarea>

          <label>Instructions</label>
          <textarea name="instructions" required></textarea>

          <label>Reward (USD)</label>
          <input name="reward_usd"
                 type="number"
                 min="0.01"
                 step="0.01"
                 required>

          <label>Deadline</label>
          <input name="deadline"
                 type="datetime-local"
                 required>

          <label>Maximum claims</label>
          <input name="max_claims"
                 type="number"
                 min="1"
                 value="10"
                 required>

          <label>Required submission format</label>
          <select name="required_format">
            <option value="either">PDF or typed text</option>
            <option value="pdf">PDF only</option>
            <option value="text">Typed text only</option>
          </select>

          <label>Task source document (optional PDF)</label>
          <input name="source_file"
                 type="file"
                 accept="application/pdf,.pdf">

          <label>Task preview image (optional)</label>
          <input name="preview_image"
                 type="file"
                 accept="image/png,image/jpeg,image/webp">

          <button class="sftb-btn" type="submit">
            Create and publish task
          </button>
        </form>
      </div>

      <div class="sftb-card">
        <h3>Manage ScholarBridge tasks</h3>
        <div data-admin-task-list>Loading tasks...</div>
      </div>

      <div class="sftb-card">
        <h3>Review member submissions</h3>
        <div data-admin-submission-list>Loading submissions...</div>
      </div>
    `;

    const createForm = target.querySelector('[data-create-task]');

    createForm.addEventListener('submit', async event => {
      event.preventDefault();

      const button = createForm.querySelector('[type="submit"]');
      button.disabled = true;
      button.textContent = 'Creating task...';

      let createdTaskId = null;

      try {
        const form = new FormData(createForm);

        const title = String(form.get('title') || '').trim();
        const category = String(form.get('category') || 'General').trim();
        const description = String(form.get('description') || '').trim();
        const instructions = String(form.get('instructions') || '').trim();
        const reward = Number(form.get('reward_usd'));
        const deadlineValue = form.get('deadline');
        const deadline = new Date(deadlineValue);
        const maxClaims = Number(form.get('max_claims'));
        const requiredFormat = String(
          form.get('required_format') || 'either'
        );

        if (!title || !description || !instructions) {
          throw new Error('Complete the title, description and instructions.');
        }

        if (!Number.isFinite(reward) || reward <= 0) {
          throw new Error('Enter a valid task reward.');
        }

        if (!Number.isInteger(maxClaims) || maxClaims < 1) {
          throw new Error('Maximum claims must be at least 1.');
        }

        if (
          !deadlineValue ||
          Number.isNaN(deadline.getTime()) ||
          deadline.getTime() <= Date.now()
        ) {
          throw new Error('Choose a future deadline.');
        }

        if (!['either', 'pdf', 'text'].includes(requiredFormat)) {
          throw new Error('Choose a valid submission format.');
        }

        const { data: task, error: insertError } = await db
          .from('sf_scholarbridge_tasks')
          .insert({
            title,
            category: category || 'General',
            description,
            instructions,
            reward_usd: reward,
            deadline: deadline.toISOString(),
            max_claims: maxClaims,
            required_format: requiredFormat,
            status: 'draft',
            created_by: currentUserId
          })
          .select()
          .single();

        if (insertError) throw insertError;

        createdTaskId = task.id;

        const sourceFile = form.get('source_file');
        const previewImage = form.get('preview_image');

        if (sourceFile && sourceFile.size > 0) {
          if (
            sourceFile.type !== 'application/pdf' ||
            sourceFile.size > 10 * 1024 * 1024
          ) {
            throw new Error('Source document must be a PDF up to 10 MB.');
          }

          const sourcePath =
            `tasks/${task.id}/source-${Date.now()}.pdf`;

          const { error } = await db.storage
            .from(BUCKET)
            .upload(sourcePath, sourceFile, {
              contentType: 'application/pdf',
              upsert: false
            });

          if (error) throw error;

          const { error: updateError } = await db
            .from('sf_scholarbridge_tasks')
            .update({ source_file_path: sourcePath })
            .eq('id', task.id);

          if (updateError) throw updateError;
        }

        if (previewImage && previewImage.size > 0) {
          if (
            !['image/jpeg', 'image/png', 'image/webp']
              .includes(previewImage.type) ||
            previewImage.size > 5 * 1024 * 1024
          ) {
            throw new Error('Preview must be JPG, PNG or WEBP up to 5 MB.');
          }

          const extension =
            previewImage.type === 'image/png'
              ? 'png'
              : previewImage.type === 'image/webp'
                ? 'webp'
                : 'jpg';

          const previewPath =
            `tasks/${task.id}/preview-${Date.now()}.${extension}`;

          const { error } = await db.storage
            .from(BUCKET)
            .upload(previewPath, previewImage, {
              contentType: previewImage.type,
              upsert: false
            });

          if (error) throw error;

          const { error: updateError } = await db
            .from('sf_scholarbridge_tasks')
            .update({ preview_image_path: previewPath })
            .eq('id', task.id);

          if (updateError) throw updateError;
        }

        const { error: publishError } = await db
          .from('sf_scholarbridge_tasks')
          .update({ status: 'published' })
          .eq('id', task.id);

        if (publishError) throw publishError;

        notify('Task created and published successfully.');
        createForm.reset();

        await loadAdminTasks();
        await renderTasks(true);

      } catch (error) {
        console.error('ScholarBridge task creation failed:', error);

        notify(
          createdTaskId
            ? `Task was not published. A draft may remain in the admin manager. ${error.message}`
            : error.message || 'Could not create the task.',
          true
        );

        await loadAdminTasks();

      } finally {
        button.disabled = false;
        button.textContent = 'Create and publish task';
      }
    });

    await loadAdminTasks();
    await loadAdminSubmissions();
  }

  async function loadAdminTasks() {
    const list = document.querySelector(
      `#${MODULE_ID} [data-admin-task-list]`
    );

    if (!list) return;

    const { data, error } = await db
      .from('sf_scholarbridge_tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      list.textContent = `Could not load tasks: ${error.message}`;
      return;
    }

    if (!data?.length) {
      list.textContent = 'No tasks have been created yet.';
      return;
    }

    list.innerHTML = data.map(task => `
      <div class="sftb-row">
        <strong>${esc(task.title)}</strong>
        <p>${esc(task.category || 'General')}</p>
        <p>Reward: ${money(task.reward_usd)}</p>
        <p>Status: <strong>${esc(task.status)}</strong></p>
        <p>Deadline: ${esc(new Date(task.deadline).toLocaleString())}</p>

        <div>
          ${
            task.status === 'published'
              ? `<button class="sftb-btn secondary"
                         data-task-action="paused"
                         data-task-id="${esc(task.id)}">Pause</button>`
              : ''
          }

          ${
            task.status === 'paused'
              ? `<button class="sftb-btn"
                         data-task-action="published"
                         data-task-id="${esc(task.id)}">Publish</button>`
              : ''
          }

          ${
            task.status !== 'closed'
              ? `<button class="sftb-btn danger"
                         data-task-action="closed"
                         data-task-id="${esc(task.id)}">Close</button>`
              : ''
          }
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-task-action]').forEach(button => {
      button.addEventListener('click', async () => {
        const taskId = button.dataset.taskId;
        const newStatus = button.dataset.taskAction;

        if (!confirm(`Change this task status to ${newStatus}?`)) {
          return;
        }

        button.disabled = true;

        const { error: updateError } = await db
          .from('sf_scholarbridge_tasks')
          .update({ status: newStatus })
          .eq('id', taskId);

        if (updateError) {
          notify(updateError.message, true);
          button.disabled = false;
          return;
        }

        notify(`Task status changed to ${newStatus}.`);

        await loadAdminTasks();
        await renderTasks(true);
      });
    });
  }

  
  async function loadAdminSubmissions() {
    const list = document.querySelector(
      `#${MODULE_ID} [data-admin-submission-list]`
    );

    if (!list) return;

    const { data, error } = await db
      .from('sf_scholarbridge_task_submissions')
      .select(`
        id,
        task_id,
        user_id,
        submission_type,
        content_text,
        pdf_file_path,
        status,
        feedback,
        submitted_at,
        sf_scholarbridge_tasks(title,reward_usd)
      `)
      .order('submitted_at', { ascending: false });

    if (error) {
      list.textContent = `Could not load submissions: ${error.message}`;
      return;
    }

    if (!data?.length) {
      list.textContent = 'No submissions have been received.';
      return;
    }

    list.innerHTML = data.map(submission => `
      <div class="sftb-row">
        <strong>
          ${esc(submission.sf_scholarbridge_tasks?.title || 'ScholarBridge task')}
        </strong>

        <p>Member ID: ${esc(submission.user_id)}</p>
        <p>Type: ${esc(submission.submission_type)}</p>
        <p>Status: ${esc(submission.status)}</p>

        <p>Submitted: ${
          submission.submitted_at
            ? esc(new Date(submission.submitted_at).toLocaleString())
            : 'Not available'
        }</p>

        ${
          submission.submission_type === 'text'
            ? `<pre>${esc(submission.content_text || '')}</pre>`
            : `<button class="sftb-btn secondary"
                       data-view-pdf="${esc(submission.pdf_file_path || '')}">
                 View submitted PDF
               </button>`
        }

        ${
          submission.status === 'pending_review'
            ? `
              <label>Feedback</label>
              <textarea data-feedback="${esc(submission.id)}"
                placeholder="Feedback (required when rejecting)"></textarea>

              <button class="sftb-btn"
                data-review="approved"
                data-submission-id="${esc(submission.id)}">
                Approve and pay
              </button>

              <button class="sftb-btn danger"
                data-review="rejected"
                data-submission-id="${esc(submission.id)}">
                Reject
              </button>
            `
            : `<p>Feedback: ${esc(submission.feedback || 'None')}</p>`
        }
      </div>
    `).join('');

    list.querySelectorAll('[data-view-pdf]').forEach(button => {
      button.addEventListener('click', async () => {
        const path = button.dataset.viewPdf;

        if (!path) {
          notify('PDF file not found.', true);
          return;
        }

        try {
          button.disabled = true;
          button.textContent = 'Opening...';

          const { data, error } = await db.storage
            .from(BUCKET)
            .createSignedUrl(path, 300);

          if (error) throw error;
          if (!data?.signedUrl) {
            throw new Error('Could not generate PDF link.');
          }

          window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
        } catch (error) {
          notify(error.message || 'Unable to open PDF.', true);
        } finally {
          button.disabled = false;
          button.textContent = 'View submitted PDF';
        }
      });
    });
  }

  // Main Task Box refresh
  async function refreshAll() {
    if (!db || !currentUser) return;

    try {
      const q = await renderQualification();

      await renderTasks(Boolean(q?.unlocked));
      await renderMy();

      const adminButton = document.querySelector(
        `#${MODULE_ID} [data-action="tab-admin"]`
      );

      const admin = await isAdmin();

      if (adminButton) {
        adminButton.classList.toggle('sftb-hidden', !admin);
      }

      if (admin) {
        await loadAdminTasks();
        await loadAdminSubmissions();
      }
    } catch (error) {
      console.error('Task Box refresh failed:', error);
      notify(error.message || 'Could not refresh Task Box.', true);
    }
  }

  // All Task Box buttons
  function attachTaskBoxEvents(root) {
    if (root.dataset.eventsAttached === 'yes') return;

    root.dataset.eventsAttached = 'yes';

    root.addEventListener('click', async event => {
      const button = event.target.closest('button');

      if (!button || !root.contains(button)) return;

      const action = button.dataset.action;

      try {
        if (action === 'refresh') {
          button.disabled = true;
          await refreshAll();
          button.disabled = false;
          return;
        }

        if (action === 'tab-tasks') {
          showPanel('tasks');
          return;
        }

        if (action === 'tab-my') {
          await renderMy();
          showPanel('my');
          return;
        }

        if (action === 'tab-admin') {
          if (!(await isAdmin())) {
            throw new Error('Administrator access required.');
          }

          await renderAdmin();
          showPanel('admin');
          return;
        }

        if (action === 'back-tasks') {
          showPanel('tasks');
          return;
        }

        if (action === 'submit-work') {
          button.disabled = true;

          try {
            await submitWork();
          } catch (error) {
            notify(error.message || 'Submission failed.', true);
          } finally {
            if (button.isConnected) {
              button.disabled = false;
            }
          }

          return;
        }

        if (button.dataset.claim) {
          button.disabled = true;

          try {
            await claimTask(button.dataset.claim);
          } finally {
            button.disabled = false;
          }

          return;
        }

        if (button.dataset.resume) {
          button.disabled = true;

          try {
            await resumeClaim(button.dataset.resume);
          } finally {
            button.disabled = false;
          }

          return;
        }

        if (button.dataset.review) {
          if (!(await isAdmin())) {
            throw new Error('Administrator access required.');
          }

          const submissionId = button.dataset.submissionId;
          const decision = button.dataset.review;

          const feedbackField = root.querySelector(
            `[data-feedback="${submissionId}"]`
          );

          const feedback = feedbackField?.value.trim() || '';

          if (decision === 'rejected' && !feedback) {
            throw new Error('Enter feedback before rejecting a submission.');
          }

          const confirmation = decision === 'approved'
            ? 'Approve this submission and credit the member wallet?'
            : 'Reject this submission?';

          if (!confirm(confirmation)) return;

          button.disabled = true;
          button.textContent = 'Processing...';

          const { data, error } = await db.rpc(
            'sf_scholarbridge_review_submission',
            {
              p_submission_id: submissionId,
              p_decision: decision,
              p_feedback: feedback || null
            }
          );

          if (error) throw error;

          if (data?.success === false) {
            throw new Error(data.message || 'Review was not completed.');
          }

          notify(
            decision === 'approved'
              ? 'Submission approved. Wallet credit processed.'
              : 'Submission rejected.'
          );

          await loadAdminSubmissions();
          await renderMy();

          return;
        }
      } catch (error) {
        console.error('Task Box action failed:', error);
        notify(error.message || 'Something went wrong.', true);
      }
    });
  }

  // Initialize Task Box
  async function start() {
    try {
      if (initialized) return;

      db = getClient();

      if (!db) {
        throw new Error(
          'Supabase client not found. Check config.js.'
        );
      }

      const root = findMount();

      injectStyles();

      root.innerHTML = rootMarkup();

      attachTaskBoxEvents(root);

      const { data, error } = await db.auth.getUser();

      if (error) throw error;

      if (!data?.user) {
        root.innerHTML = `
          <div class="sftb-card">
            Please sign in to access ScholarBridge Task Box.
          </div>
        `;
        return;
      }

      currentUser = data.user;
      currentUserId = currentUser.id;

      initialized = true;

      const admin = await isAdmin();

      const adminButton = root.querySelector(
        '[data-action="tab-admin"]'
      );

      if (adminButton) {
        adminButton.classList.toggle('sftb-hidden', !admin);
      }

      await refreshAll();

      console.log(
        'ScholarBridge Task Box initialized.',
        admin ? 'Admin access enabled.' : 'Member access enabled.'
      );

    } catch (error) {
      console.error('ScholarBridge Task Box startup error:', error);
      notify(error.message || 'Task Box could not start.', true);
    }
  }

  // Start when the page is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }

})();
