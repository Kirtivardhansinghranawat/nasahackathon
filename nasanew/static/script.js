/**
 * app.js - UI improvements, small logic fixes, and interactive enhancements
 * - Preserves all backend hooks (SupabaseServices, aiAnalyzer, etc.)
 * - Does NOT modify backend logic or API names.
 *
 * Drop this in place of your previous app.js (or merge carefully).
 */

/* ---------------------------
   Minimal defensive helpers
   --------------------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ---------------------------
   AppState (keeps original shape)
   --------------------------- */
const AppState = window.AppState || {
  currentUser: null,
  charts: {},
  subscriptions: {},
  isInitialized: false
};

/* ---------------------------
   Initialize UI (run on load)
   --------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initializeUI();        // set up DOM bindings & micro-interactions
  bindFileUploadUI();    // file upload logic
  bindThemeToggle();     // theme toggle
  bindMobileMenu();      // mobile menu
  initTilt();            // tilt for elements
  safeInitCharts();      // initialize charts placeholders
  // if your backend init call exists, keep calling it:
  if (typeof initializeApp === 'function') {
    // The original initializeApp (backend heavy) will also run
    // This ensures UI is ready before backend loads data.
    initializeApp().catch(err => console.debug('initializeApp error (UI wrapper):', err));
  }
});

/* ---------------------------
   UI Initialization & bindings
   --------------------------- */
function initializeUI() {
  // Scroll-to section helper for hero buttons
  window.scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Nav link active state via scrolling
  const links = $$('.nav-link');
  links.forEach(link => link.addEventListener('click', (e) => {
    links.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  }));

  // Login button opens modal (the backend attaches to the form)
  const loginBtn = $('#loginBtn');
  if (loginBtn) loginBtn.addEventListener('click', () => {
    openAuthModal();
  });

  // Logout - keep original handler if present in your code
  const logoutBtn = $('#logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => {
    if (typeof handleLogout === 'function') handleLogout();
  });

  // AI Analyze button behavior (calls server/logic already in your backend scripts)
  const analyzeBtn = $('#analyzeBtn');
  if (analyzeBtn) {
    analyzeBtn.addEventListener('click', async () => {
      // show upload progress
      showUploadProgress(true);
      analyzeBtn.disabled = true;
      try {
        // If your code has a function to trigger analysis, call it.
        // Prefer the existing function names to preserve backend logic.
        if (typeof runAnalysis === 'function') {
          await runAnalysis();
        } else if (typeof SupabaseServices !== 'undefined' && SupabaseServices.AnalysisService) {
          // optional: if you use SupabaseServices.AnalysisService.analyze()
          await SupabaseServices.AnalysisService.analyze();
        } else {
          console.warn('No runAnalysis or SupabaseServices.AnalysisService available — analyzeBtn click will only mimic interaction.');
          // fallback animation (simulate)
          await new Promise(res => setTimeout(res, 1200));
        }
      } catch (err) {
        console.error('Analysis failed:', err);
        showNotification?.('Analysis failed: ' + (err.message || err), 'error');
      } finally {
        analyzeBtn.disabled = false;
        showUploadProgress(false);
      }
    });
  }

  // Browse link triggers file input
  const browseLink = document.getElementById('browseLink');
  const fileInput = document.getElementById('fileInput');
  if (browseLink && fileInput) {
    browseLink.addEventListener('click', () => fileInput.click());
  }
}

/* ---------------------------
   File upload UI logic (keeps upload handlers names used by your backend)
   --------------------------- */
function bindFileUploadUI() {
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');
  const analyzeBtn = document.getElementById('analyzeBtn');

  if (!uploadArea || !fileInput) return;

  // click to open file picker
  uploadArea.addEventListener('click', () => fileInput.click());

  // keyboard accessible (Enter)
  uploadArea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') fileInput.click();
  });

  // dragover visual
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', (e) => {
    uploadArea.classList.remove('dragover');
  });

  uploadArea.addEventListener('drop', async (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) {
      // call original handler if exists
      if (typeof handleFileUpload === 'function') {
        // the original handleFileUpload expects the file input change event, but we call uploadFiles if present
        try {
          if (typeof uploadFiles === 'function') {
            await uploadFiles(files);
          } else {
            // fallback: set fileInput.files and trigger change
            // NOTE: programmatically setting FileList is complex; prefer uploadFiles existing function
            console.warn('uploadFiles not present — please ensure your backend file upload handler exists.');
          }
        } catch (err) {
          console.error('Drag-drop upload handler error:', err);
        }
      }
      analyzeBtn.disabled = false;
    }
  });

  fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) {
      analyzeBtn.disabled = false;
      // keep original handler if exists
      if (typeof handleFileUpload === 'function') {
        handleFileUpload(e);
      }
    } else {
      analyzeBtn.disabled = true;
    }
  });
}

/* ---------------------------
   Show / hide upload progress (UI-only)
   --------------------------- */
function showUploadProgress(show, percent = 0, text = 'Processing...') {
  const progress = document.getElementById('uploadProgress');
  const fill = document.getElementById('progressFill');
  const ptext = document.getElementById('progressText');
  if (!progress || !fill || !ptext) return;
  if (show) {
    progress.style.display = 'block';
    fill.style.width = (percent || 6) + '%';
    ptext.textContent = text;
  } else {
    // animate to complete then hide
    fill.style.width = '100%';
    ptext.textContent = 'Done';
    setTimeout(() => {
      fill.style.width = '0%';
      progress.style.display = 'none';
      ptext.textContent = 'Processing...';
    }, 600);
  }
}

/* ---------------------------
   Theme toggle (keeps CSS variables)
   --------------------------- */
function bindThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const el = document.documentElement;
    const isLight = el.getAttribute('data-theme') === 'light';
    el.setAttribute('data-theme', isLight ? 'dark' : 'light');
    // animate hero brightness
    document.body.animate([{filter: isLight ? 'brightness(1.05)' : 'brightness(0.98)'}, {filter:'none'}], {duration:400});
  });
}

/* ---------------------------
   Mobile menu
   --------------------------- */
function bindMobileMenu() {
  const toggle = document.getElementById('mobileMenuToggle');
  const menu = document.querySelector('.nav-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    menu.classList.toggle('open');
    menu.style.display = menu.classList.contains('open') ? 'flex' : 'none';
  });
}

/* ---------------------------
   Modal controls (open/close)
   --------------------------- */
function openAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.style.display = 'flex';
}
function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.style.display = 'none';
}

/* ---------------------------
   Tilt / depth micro-interaction (pure CSS transform)
   --------------------------- */
function initTilt() {
  const tiltEls = Array.from(document.querySelectorAll('[data-tilt]'));
  tiltEls.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width/2;
      const cy = rect.top + rect.height/2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const rx = (-dy / rect.height) * 6; // tilt amount
      const ry = (dx / rect.width) * 8;
      // use template literal so values are interpolated correctly
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'none';
    });
    el.addEventListener('mouseenter', () => {
      el.style.transition = 'transform .12s ease';
    });
  });
}

/* ---------------------------
   Small safe Chart initializers (so existing chart code can update them)
   --------------------------- */
function safeInitCharts() {
  // Task chart
  const taskCtx = document.getElementById('taskChart');
  if (taskCtx && !AppState.charts.taskChart) {
    AppState.charts.taskChart = new Chart(taskCtx, {
      type: 'bar',
      data: { labels: [], datasets: [{ label: 'Tasks', data: [] }] },
      options: {
        maintainAspectRatio: false,
        plugins: { legend: { display: false }},
        scales: {
          x: { ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-secondary') }},
          y: { ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-secondary') }}
        }
      }
    });
  }

  // Confidence chart (donut)
  const confCtx = document.getElementById('confidenceChart');
  if (confCtx && !AppState.charts.confidenceChart) {
    AppState.charts.confidenceChart = new Chart(confCtx, {
      type: 'doughnut',
      data: { labels:['High','Med','Low'], datasets:[{ data:[40,30,30], backgroundColor:[getComputedStyle(document.body).getPropertyValue('--accent-primary')||'#00d4ff','#ffd700','#ef4444'] }]},
      options: { maintainAspectRatio:false, plugins:{legend:{position:'bottom'}}}
    });
  }

  // Sales & user charts used elsewhere (init placeholders)
  const salesCtx = document.getElementById('salesChart');
  if (salesCtx && !AppState.charts.salesChart) {
    AppState.charts.salesChart = new Chart(salesCtx, { type:'line', data:{labels:[],datasets:[{label:'Sales',data:[]}]}, options:{maintainAspectRatio:false} });
  }

  const userCtx = document.getElementById('userChart');
  if (userCtx && !AppState.charts.userChart) {
    AppState.charts.userChart = new Chart(userCtx, { type:'doughnut', data:{labels:[],datasets:[{data:[],backgroundColor:[]}]}, options:{maintainAspectRatio:false} });
  }
}

/* ---------------------------
   Small helpful UX utilities
   --------------------------- */
function showNotification(message, type='info', timeout = 3500) {
  // Simple ephemeral toast (UI only)
  try {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.cssText = "position:fixed;right:20px;bottom:20px;padding:10px 14px;border-radius:8px;background:rgba(2,6,23,0.9);color:white;box-shadow:0 10px 30px rgba(0,0,0,0.6);z-index:9999";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(()=> toast.style.opacity = '0', timeout - 500);
    setTimeout(()=> toast.remove(), timeout);
  } catch (err) { console.warn('toast failed', err) }
}

/* ---------------------------
   Update UI from backend state helpers
   - These functions keep names used by the original code (renderTasks, renderSales etc.)
   - They will be called by your existing backend-driven functions (loadTasks, loadSales)
   --------------------------- */

function renderTasks(tasks) {
  const tasksContainer = document.getElementById('tasksList');
  if (!tasksContainer) return;
  tasksContainer.innerHTML = (tasks || []).map(task => `
    <div class="task-item" data-id="${task.id}">
      <div>
        <strong style="color:var(--text-primary)">${escapeHtml(task.title || 'Untitled')}</strong>
        <div style="color:var(--text-secondary);font-size:.9rem">${escapeHtml(task.description || '')}</div>
      </div>
      <div style="display:flex;gap:.5rem;align-items:center">
        <span class="task-status ${task.status || 'pending'}">${task.status || 'pending'}</span>
        <button class="btn btn-small" onclick="editTask && editTask('${task.id}')">Edit</button>
      </div>
    </div>
  `).join('');
}

function renderSales(sales) {
  const container = document.getElementById('salesList');
  if (!container) return;
  container.innerHTML = (sales || []).map(s => `
    <div class="sales-item" data-id="${s.id}">
      <div>
        <strong style="color:var(--text-primary)">${escapeHtml(s.product || '')}</strong>
        <div style="color:var(--text-secondary);font-size:.9rem">Amount: $${Number(s.amount||0).toFixed(2)}</div>
      </div>
      <div>
        <button class="btn btn-small" onclick="editSale && editSale('${s.id}')">Edit</button>
      </div>
    </div>
  `).join('');
}

function renderUsers(users) {
  const container = document.getElementById('usersList');
  if (!container) return;
  container.innerHTML = (users || []).map(u => `
    <div class="team-member">
      <div class="member-avatar">${(u.name || u.email || 'U').charAt(0).toUpperCase()}</div>
      <div class="member-info">
        <div class="member-name">${escapeHtml(u.name || u.email || 'User')}</div>
        <div class="member-role" style="color:var(--text-secondary);font-size:.9rem">${new Date(u.created_at || Date.now()).toLocaleDateString()}</div>
      </div>
    </div>
  `).join('');
}

/* ---------------------------
   Utilities
   --------------------------- */
function escapeHtml(str='') {
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

/* ---------------------------
   Expose functions for compatibility if other scripts call them
   --------------------------- */
window.showUploadProgress = showUploadProgress;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;

/* ---------------------------
   End of app.js
   --------------------------- */