
/* SHOPY FONT — ScholarBridge Task Box */
(() => {
  'use strict';

  const MODULE_ID = 'sfScholarbridgeTaskBox';
  const BUCKET = 'sf-scholarbridge-task-files';
  const STYLE_ID = 'sf-scholarbridge-taskbox-style';

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[ch]));

  const money = value => `$${Number(value || 0).toFixed(2)}`;

  function getClient() {
    const candidates = [
      window.SF?.getClient?.(),
      window.supabaseClient,
      window.sb,
      window.supabase
    ];

    return candidates.find(client =>
      client &&
      typeof client.from === 'function' &&
      typeof client.rpc === 'function'
    ) || null;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${MODULE_ID}{margin:18px 0;font-family:inherit}
      #${MODULE_ID} .sftb-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
      #${MODULE_ID} .sftb-title{font-size:1.2rem;font-weight:800}
      #${MODULE_ID} .sftb-muted{opacity:.72;font-size:.9rem}
      #${MODULE_ID} .sftb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
      #${MODULE_ID} .sftb-card{border:1px solid #dce5e2;border-radius:16px;padding:15px;background:#fff;color:#17211e}
      #${MODULE_ID} .sftb-card h4{margin:0 0 8px}
      #${MODULE_ID} .sftb-btn{border:0;border-radius:10px;padding:10px 14px;font-weight:700;cursor:pointer;background:#087f5b;color:white}
      #${MODULE_ID} .sftb-btn.secondary{background:#e8f2ee;color:#075b43}
      #${MODULE_ID} .sftb-btn.danger{background:#b42318;color:white}
      #${MODULE_ID} .sftb-btn:disabled{opacity:.5;cursor:not-allowed}
      #${MODULE_ID} input,#${MODULE_ID} textarea,#${MODULE_ID} select{box-sizing:border-box;width:100%;padding:10px;border:1px solid #cbd5d1;border-radius:9px;margin:5px 0 11px}
      #${MODULE_ID} label{display:block;font-weight:700;margin-top:8px}
      #${MODULE_ID} .sftb-progress{height:9px;border-radius:99px;background:#e5ece9;overflow:hidden;margin:8px 0}
      #${MODULE_ID} .sftb-progress span{display:block;height:100%;background:#0a966d}
      #${MODULE_ID} .sftb-preview{width:100%;max-height:170px;object-fit:cover;border-radius:11px;margin-bottom:10px}
      #${MODULE_ID} .sftb-editor{border:1px solid #cbd5d1;border-radius:10px;background:white;color:#17211e;min-height:260px;padding:14px;line-height:1.6}
      #${MODULE_ID} .sftb-toolbar{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
      #${MODULE_ID} .sftb-toolbar button{padding:7px 10px;border:1px solid #cbd5d1;border-radius:8px;background:#f7faf8;cursor:pointer}
      #${MODULE_ID} .sftb-timer{position:sticky;top:8px;z-index:3;background:#102b24;color:white;border-radius:12px;padding:12px 15px;font-weight:800;display:flex;justify-content:space-between;margin-bottom:12px}
      #${MODULE_ID} .sftb-alert{padding:11px 13px;border-radius:10px;background:#eef7f2;margin:10px 0}
      #${MODULE_ID} .sftb-alert.error{background:#fff0ee;color:#9d241a}
      #${MODULE_ID} .sftb-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
      #${MODULE_ID} .sftb-hidden{display:none!important}
      #${MODULE_ID} .sftb-status{font-size:.78rem;font-weight:800;text-transform:uppercase}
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
    if (!root) return alert(message);

    let box = root.querySelector('[data-sftb-message]');
    if (!box) {
      box = document.createElement('div');
      box.dataset.sftbMessage = '1';
      root.prepend(box);
    }

    box.className = `sftb-alert${isError ? ' error' : ''}`;
    box.textContent = message;
  }

  function requireClient() {
    const client = getClient();
    if (!client) {
      throw new Error('Supabase client not found. Check config.js script order.');
    }
    return client;
  }

  async function signedIn() {
    const client = requireClient();
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    if (!data?.user) throw new Error('Please sign in first.');
    return { client, user: data.user };
  }

  async function isAdmin(client, user) {
    const { data, error } = await client
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;
    return data?.role === 'admin';
  }

  async function loadQualification(client) {
    const { data, error } = await client.rpc(
      'sf_scholarbridge_taskbox_qualification'
    );
    if (error) throw error;
    return data;
  }

  async function signedFile(client, path) {
    if (!path) return null;
    const { data, error } = await client.storage
      .from(BUCKET)
      .createSignedUrl(path, 300);
    if (error) throw error;
    return data?.signedUrl || null;
  }

  function rootMarkup() {
    return `
      <div class="sftb-head">
        <div>
          <h3 class="sftb-title">ScholarBridge Task Box</h3>
          <div class="sftb-muted">Complete tasks within 70 minutes and submit for review.</div>
        </div>
        <button class="sftb-btn secondary" data-action="refresh">Refresh</button>
      </div>
      <div data-sftb-message></div>
      <div data-sftb-qualification class="sftb-card">Checking eligibility…</div>
      <div class="sftb-tabs">
        <button class="sftb-btn secondary" data-action="tab-tasks">Available tasks</button>
        <button class="sftb-btn secondary" data-action="tab-my">My submissions</button>
        <button class="sftb-btn secondary sftb-hidden" data-action="tab-admin">Admin manager</button>
      </div>
      <div data-sftb-panel="tasks"><div class="sftb-grid" data-sftb-tasks>Loading tasks…</div></div>
      <div data-sftb-panel="my" class="sftb-hidden"><div class="sftb-grid" data-sftb-my></div></div>
      <div data-sftb-panel="editor" class="sftb-hidden" data-sftb-editor></div>
      <div data-sftb-panel="admin" class="sftb-hidden" data-sftb-admin></div>
    `;
  }

  function showPanel(name) {
    document.querySelectorAll(`#${MODULE_ID} [data-sftb-panel]`)
      .forEach(el => el.classList.toggle('sftb-hidden', el.dataset.sftbPanel !== name));
  }

  async function renderQualification(client) {
    const q = await loadQualification(client);
    const el = document.querySelector(`#${MODULE_ID} [data-sftb-qualification]`);
    const count = Number(q.approved_referrals || 0);
    const required = Number(q.required_referrals || 10);
    const pct = Math.min(100, Math.round(count / required * 100));

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between">
        <strong>Task Box qualification</strong>
        <strong>${count}/${required}</strong>
      </div>
      <div class="sftb-progress"><span style="width:${pct}%"></span></div>
      <p class="sftb-muted">
        ${q.unlocked ? 'Your Task Box is unlocked.' :
          `${q.remaining} more approved referrals required.`}
      </p>
      <div class="sftb-alert">
        Referral rewards remain separate from Task Box qualification.
      </div>
    `;
    return q;
  }

  async function renderTasks(client, unlocked) {
    const target = document.querySelector(`#${MODULE_ID} [data-sftb-tasks]`);
    const { data, error } = await client
      .from('sf_scholarbridge_tasks')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data?.length) {
      target.innerHTML = '<div class="sftb-card">No tasks are currently published.</div>';
      return;
    }

    target.innerHTML = '';

    for (const task of data) {
      const card = document.createElement('article');
      card.className = 'sftb-card';

      let preview = '';
      if (task.preview_image_path) {
        try {
          const url = await signedFile(client, task.preview_image_path);
          if (url) preview = `<img class="sftb-preview" src="${esc(url)}" alt="Task preview">`;
        } catch (_) {}
      }

      card.innerHTML = `
        ${preview}
        <div class="sftb-status">${esc(task.category)}</div>
        <h4>${esc(task.title)}</h4>
        <p>${esc(task.description || '')}</p>
        <strong>${money(task.reward_usd)}</strong>
        <p class="sftb-muted">${esc(task.required_format)} submission</p>
        <button class="sftb-btn" data-claim="${esc(task.id)}" ${unlocked ? '' : 'disabled'}>
          ${unlocked ? 'View & claim task' : 'Locked — qualify first'}
        </button>
      `;
      target.appendChild(card);
    }
  }

  async function renderMy(client, user) {
    const target = document.querySelector(`#${MODULE_ID} [data-sftb-my]`);
    const [claims, submissions] = await Promise.all([
      client.from('sf_scholarbridge_task_claims')
        .select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      client.from('sf_scholarbridge_task_submissions')
        .select('*').eq('user_id', user.id).order('submitted_at', { ascending: false })
    ]);

    if (claims.error) throw claims.error;
    if (submissions.error) throw submissions.error;

    const taskIds = [...new Set([
      ...(claims.data || []).map(x => x.task_id),
      ...(submissions.data || []).map(x => x.task_id)
    ])];

    let taskMap = {};
    if (taskIds.length) {
      const result = await client.from('sf_scholarbridge_tasks')
        .select('id,title,reward_usd').in('id', taskIds);
      if (result.error) throw result.error;
      taskMap = Object.fromEntries((result.data || []).map(x => [x.id, x]));
    }

    const active = (claims.data || []).filter(x => x.status === 'claimed');
    const submitted = submissions.data || [];

    if (!active.length && !submitted.length) {
      target.innerHTML = '<div class="sftb-card">You have no tasks or submissions yet.</div>';
      return;
    }

    target.innerHTML = [
      ...active.map(c => `
        <article class="sftb-card">
          <h4>${esc(taskMap[c.task_id]?.title || 'Task')}</h4>
          <p class="sftb-status">Active claim</p>
          <p class="sftb-muted">Expires: ${esc(new Date(c.expires_at).toLocaleString())}</p>
          <button class="sftb-btn" data-resume="${esc(c.id)}">Open editor</button>
        </article>
      `),
      ...submitted.map(s => `
        <article class="sftb-card">
          <h4>${esc(taskMap[s.task_id]?.title || 'Task')}</h4>
          <p class="sftb-status">${esc(s.status)}</p>
          <p>${s.status === 'approved' ? `Reward: ${money(taskMap[s.task_id]?.reward_usd)}` : 'Awaiting / reviewed by administration'}</p>
          ${s.feedback ? `<p class="sftb-muted">${esc(s.feedback)}</p>` : ''}
        </article>
      `)
    ].join('');
  }

  let currentUserId = null;
  let countdownTimer = null;

  async function openEditor(client, claim, task) {
    if (countdownTimer) clearInterval(countdownTimer);

    const target = document.querySelector(`#${MODULE_ID} [data-sftb-editor]`);
    showPanel('editor');

    let source = '';
    if (task.source_file_path) {
      const url = await signedFile(client, task.source_file_path);
      if (url) source = `<p><a href="${esc(url)}" target="_blank" rel="noopener">Open task source document</a></p>`;
    }

    target.innerHTML = `
      ${source}
      <div class="sftb-timer">
        <span>Submission countdown</span><span data-countdown></span>
      </div>
      <div class="sftb-card">
        <h3>${esc(task.title)}</h3>
        <p>${esc(task.instructions || task.description || '')}</p>
        <p><strong>Reward: ${money(task.reward_usd)}</strong></p>
        <label>Submission type</label>
        <select data-format>
          <option value="text" ${task.required_format === 'pdf' ? 'disabled' : ''}>Type / paste work</option>
          <option value="pdf" ${task.required_format === 'text' ? 'disabled' : ''}>Upload PDF</option>
        </select>
        <div data-text-area>
          <label>Your work</label>
          <div class="sftb-toolbar">
            <button type="button" data-cmd="bold"><b>B</b></button>
            <button type="button" data-cmd="italic"><i>I</i></button>
            <button type="button" data-cmd="underline"><u>U</u></button>
            <button type="button" data-cmd="formatBlock" data-value="h2">Heading</button>
            <button type="button" data-cmd="insertUnorderedList">Bullets</button>
            <button type="button" data-cmd="justifyLeft">Left</button>
            <button type="button" data-cmd="justifyCenter">Center</button>
            <button type="button" data-cmd="justifyFull">Justify</button>
            <button type="button" data-action="print">Export PDF</button>
          </div>
          <div class="sftb-editor" contenteditable="true" data-work-editor></div>
        </div>
        <div data-pdf-area class="sftb-hidden">
          <label>Upload PDF (maximum 10 MB)</label>
          <input type="file" accept="application/pdf,.pdf" data-pdf>
        </div>
        <div class="sftb-tabs">
          <button class="sftb-btn" data-action="submit-work">Submit task</button>
          <button class="sftb-btn secondary" data-action="back-tasks">Back</button>
        </div>
      </div>
    `;

    const format = target.querySelector('[data-format]');
    const textArea = target.querySelector('[data-text-area]');
    const pdfArea = target.querySelector('[data-pdf-area]');

    const updateFormat = () => {
      const pdf = format.value === 'pdf';
      textArea.classList.toggle('sftb-hidden', pdf);
      pdfArea.classList.toggle('sftb-hidden', !pdf);
    };

    format.addEventListener('change', updateFormat);
    updateFormat();

    target.querySelectorAll('[data-cmd]').forEach(button => {
      button.addEventListener('click', () => {
        target.querySelector('[data-work-editor]').focus();
        document.execCommand(button.dataset.cmd, false, button.dataset.value || null);
      });
    });

    target.querySelector('[data-action="print"]').addEventListener('click', () => {
      const content = target.querySelector('[data-work-editor]').innerHTML;
      const w = window.open('', '_blank');
      if (!w) return notify('Allow pop-ups to export PDF.', true);

      w.document.write(`
        <!doctype html><html><head><title>${esc(task.title)}</title>
        <style>body{font:12pt/1.6 Arial;padding:25mm}</style></head>
        <body><h1>${esc(task.title)}</h1>${content}</body></html>
      `);
      w.document.close();
      w.print();
    });

    const countdown = target.querySelector('[data-countdown]');
    const submitButton = target.querySelector('[data-action="submit-work"]');

    const tick = () => {
      const remaining = Math.max(0, new Date(claim.expires_at).getTime() - Date.now());
      const seconds = Math.floor(remaining / 1000);
      countdown.textContent =
        `${String(Math.floor(seconds / 60)).padStart(2, '0')}:` +
        `${String(seconds % 60).padStart(2, '0')}`;

      if (remaining <= 0) {
        clearInterval(countdownTimer);
        countdown.textContent = 'EXPIRED';
        submitButton.disabled = true;
        notify('Your 70-minute claim has expired.', true);
        client.rpc('sf_scholarbridge_expire_my_task_claims');
      }
    };

    tick();
    countdownTimer = setInterval(tick, 1000);

    target.querySelector('[data-action="back-tasks"]').addEventListener('click', () => {
      clearInterval(countdownTimer);
      showPanel('tasks');
    });

    submitButton.addEventListener('click', async () => {
      submitButton.disabled = true;

      try {
        let args;

        if (format.value === 'text') {
          const content = target.querySelector('[data-work-editor]').innerText.trim();
          if (content.length < 20) throw new Error('Please enter your complete work.');

          args = {
            p_claim_id: claim.id,
            p_submission_type: 'text',
            p_content_text: content,
            p_pdf_file_path: null
          };
        } else {
          const file = target.querySelector('[data-pdf]').files[0];
          if (!file) throw new Error('Choose a PDF file first.');
          if (file.type !== 'application/pdf' || file.size > 10 * 1024 * 1024) {
            throw new Error('Choose a PDF no larger than 10 MB.');
          }

          const path = `submissions/${currentUserId}/${claim.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

          const upload = await client.storage.from(BUCKET).upload(path, file, {
            contentType: 'application/pdf',
            upsert: false
          });
          if (upload.error) throw upload.error;

          args = {
            p_claim_id: claim.id,
            p_submission_type: 'pdf',
            p_content_text: null,
            p_pdf_file_path: path
          };
        }

        const result = await client.rpc('sf_scholarbridge_submit_task', args);
        if (result.error) throw result.error;
        if (result.data?.success === false) throw new Error(result.data.message || 'Submission failed.');

        clearInterval(countdownTimer);
        notify('Task submitted successfully. It is awaiting review.');
        await refreshAll();
        showPanel('my');
      } catch (error) {
        notify(error.message || 'Could not submit task.', true);
        submitButton.disabled = false;
      }
    });
  }

  async function claimTask(client, taskId) {
    const { data, error } = await client.rpc(
      'sf_scholarbridge_claim_task',
      { p_task_id: taskId }
    );
    if (error) throw error;
    if (!data?.success) throw new Error(data?.message || 'Could not claim task.');

    const taskResult = await client.from('sf_scholarbridge_tasks')
      .select('*').eq('id', taskId).single();
    if (taskResult.error) throw taskResult.error;

    const claimResult = await client.from('sf_scholarbridge_task_claims')
      .select('*').eq('id', data.claim_id).single();
    if (claimResult.error) throw claimResult.error;

    await openEditor(client, claimResult.data, taskResult.data);
  }

  async function resumeClaim(client, claimId) {
    const claimResult = await client.from('sf_scholarbridge_task_claims')
      .select('*').eq('id', claimId).single();
    if (claimResult.error) throw claimResult.error;

    const taskResult = await client.from('sf_scholarbridge_tasks')
      .select('*').eq('id', claimResult.data.task_id).single();
    if (taskResult.error) throw taskResult.error;

    await openEditor(client, claimResult.data, taskResult.data);
  }

  async function renderAdmin(client) {
    const target = document.querySelector(`#${MODULE_ID} [data-sftb-admin]`);

    const tasks = await client.from('sf_scholarbridge_tasks')
      .select('*').order('created_at', { ascending: false });
    if (tasks.error) throw tasks.error;

    const submissions = await client.from('sf_scholarbridge_task_submissions')
      .select('id,task_id,user_id,submission_type,status,content_text,pdf_file_path,submitted_at')
      .eq('status', 'pending_review').order('submitted_at', { ascending: true });
    if (submissions.error) throw submissions.error;

    target.innerHTML = `
      <div class="sftb-card">
        <h3>Create ScholarBridge task</h3>
        <form data-create-task>
          <label>Task title</label><input name="title" required>
          <label>Category</label><input name="category" value="General">
          <label>Description</label><textar
