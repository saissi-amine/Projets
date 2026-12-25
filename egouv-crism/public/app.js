/**
 * LOGIQUE APPLICATIVE - PORTAIL E-GOUVERNANCE CRI SOUSS-MASSA
 * AOO n° 06/2026/CRISM - Phase 3 (GRC + SMQ ISO 9001 + Sécurité RBAC/XSS)
 */

let currentUser = null;
let currentLang = 'fr';
let processesList = [];
let auditMissionsList = [];

const i18n = {
  fr: {
    nav_menu: "PILOTAGE & TABLEAUX DE BORD",
    tab_dashboard: "Tableau de Bord",
    tab_processes: "Cartographie Processus",
    tab_documents: "Procédures & SAE VISIATIV",
    tab_risks: "Cartographie des Risques",
    tab_indicators: "Indicateurs (KPI / KRI)",
    tab_actions: "Plan Unique (CAPA)",
    tab_audit: "Journal DNSSI (12 Mois)",
    tab_backup: "Sauvegarde & PRA",
    dash_title: "Tableau de Bord Intégré — GRC & SMQ ISO 9001:2015",
    dash_subtitle: "Consolidation temps réel : Risques, Contrôles, Audits, Non-Conformités, Satisfaction & SAE VISIATIV"
  },
  ar: {
    nav_menu: "القائمة الرئيسية",
    tab_dashboard: "لوحة القيادة التنفيذية",
    tab_processes: "خريطة المساطر والعمليات",
    tab_documents: "الإجراءات والأرشفة الإلكترونية",
    tab_risks: "خريطة المخاطر (ISO 31000)",
    tab_indicators: "مؤشرات الأداء والمخاطر",
    tab_actions: "خطة العمل الموحدة (CAPA)",
    tab_audit: "سجل التدقيق والأمن الرقمي",
    tab_backup: "النسخ الاحتياطي والاسترجاع",
    dash_title: "لوحة القيادة المندمجة - الحكامة ونظام إدارة الجودة",
    dash_subtitle: "تتبع المخاطر، المراقبة الداخلية، عدم المطابقة، رضا المستثمرين والأرشفة الإلكترونية"
  }
};

// OWASP XSS Sanitizer
function esc(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Unified API helper with RBAC/Session handling
async function apiFetch(url, options = {}) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (res.status === 401) {
    showToast(data?.message || 'Veuillez vous connecter pour effectuer cette action.', 'error');
    openModal('loginModal');
    throw new Error('AUTH_REQUIRED');
  }
  if (res.status === 403) {
    showToast(data?.message || 'Accès refusé (privilèges insuffisants).', 'error');
    throw new Error('FORBIDDEN');
  }
  if (!res.ok) {
    showToast(data?.message || data?.error || 'Erreur serveur', 'error');
    throw new Error(data?.message || 'SERVER_ERROR');
  }
  return data;
}

document.addEventListener('DOMContentLoaded', async () => {
  initLanguage();
  await checkSession();
  loadAllData();
});

function loadAllData() {
  loadDashboardStats();
  loadProcesses();
  loadProcedures();
  loadRisks();
  loadIndicators();
  loadActions();
  loadGovernanceMeetings();
  loadControls();
  loadAudits();
  loadCompliance();
  // Phase 3 SMQ
  loadIncidents();
  loadReviews();
  loadSurveys();
  loadNotifications();
  if (currentUser && ['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_GRC', 'RESP_SMQ'].includes(currentUser.role)) {
    loadAuditLogs();
  }
  if (currentUser && ['ADMINISTRATEUR', 'TOP_MANAGEMENT'].includes(currentUser.role)) {
    loadUsers();
  }
}

async function checkSession() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.authenticated && data.user) {
      applyLoggedInUser(data.user);
    }
  } catch (_) {}
}

function applyLoggedInUser(user) {
  currentUser = user;
  document.getElementById('userFullName').textContent = user.full_name;
  document.getElementById('userRole').textContent = user.role;
  document.getElementById('userRole').className = 'user-role badge-success';
  document.getElementById('logoutBtn').classList.remove('hidden');
}

function switchTab(tabId) {
  document.querySelectorAll('.content-tab').forEach(tab => tab.classList.add('hidden'));
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  const targetTab = document.getElementById(`tab-${tabId}`);
  if (targetTab) targetTab.classList.remove('hidden');
  const activeLink = document.querySelector(`.nav-item[href="#${tabId}"]`);
  if (activeLink) activeLink.classList.add('active');

  if (tabId === 'audit') loadAuditLogs();
  if (tabId === 'admin') loadUsers();
  if (tabId === 'reviews') loadReviews();
  if (tabId === 'notifications') loadNotifications();
}

function initLanguage() {
  const btn = document.getElementById('langToggleBtn');
  btn.addEventListener('click', () => {
    currentLang = currentLang === 'fr' ? 'ar' : 'fr';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('langLabel').textContent = currentLang === 'fr' ? 'العربية' : 'Français';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (i18n[currentLang]?.[key]) el.textContent = i18n[currentLang][key];
    });
    renderProcessesTable();
  });
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toastMessage');
  toast.textContent = message;
  toast.className = `toast-message toast-${type}`;
  setTimeout(() => { toast.className = 'toast-message hidden'; }, 4500);
}

// 1. Dashboard Stats
async function loadDashboardStats() {
  try {
    const data = await (await fetch('/api/stats')).json();
    document.getElementById('statRisks').textContent = data.totalRisks || 0;
    document.getElementById('statControls').textContent = data.totalControls || 0;
    document.getElementById('statIncidents').textContent = data.openIncidents || 0;
    document.getElementById('statReviews').textContent = data.totalReviews || 0;
    document.getElementById('statCompliance').textContent = data.compliantItems || 0;
    document.getElementById('notifBadgeCount').textContent = data.unreadNotifications || 0;
    const saeBadge = document.getElementById('statSaeBadge');
    if (saeBadge) saeBadge.textContent = `${data.archivedSae || 0} Archivé(s) SAE`;
  } catch (err) { console.error(err); }
}

// --- PHASE 3: SMQ NON-CONFORMITÉS & RÉCLAMATIONS ---
async function loadIncidents() {
  try {
    const list = await (await fetch('/api/smq/incidents')).json();
    const tbody = document.getElementById('incidentsTableBody');
    tbody.innerHTML = '';
    list.forEach(item => {
      const tr = document.createElement('tr');
      const sevClass = item.severity === 'Critique' ? 'badge-danger' : item.severity === 'Majeure' ? 'badge-warning' : 'badge-info';
      const stClass = item.status === 'Clôturé' ? 'badge-success' : 'badge-warning';
      tr.innerHTML = `
        <td><strong>${esc(item.code)}</strong></td>
        <td><span class="badge badge-info">${esc(item.type)}</span></td>
        <td>${esc(item.title)}</td>
        <td><small>[${esc(item.process_code)}]</small></td>
        <td><span class="badge ${sevClass}">${esc(item.severity)}</span></td>
        <td><small><strong>${esc(item.analysis_method || '5P')}:</strong> ${esc(item.root_cause || 'À analyser')}</small></td>
        <td><strong>${esc(item.sla_deadline || '-')}</strong></td>
        <td><span class="badge badge-sae">${esc(item.linked_action_code || '-')}</span></td>
        <td><span class="badge ${stClass}">${esc(item.status)}</span></td>
        <td>
          ${item.status !== 'Clôturé'
            ? `<button class="btn btn-sm btn-secondary" onclick="updateIncident(${item.id})">✏️ Traiter</button>`
            : `<span class="badge badge-success">✓ Soldée</span>`}
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewIncident() {
  const body = {
    code: document.getElementById('incCode').value.trim(),
    type: document.getElementById('incType').value,
    title: document.getElementById('incTitle').value.trim(),
    process_code: document.getElementById('incProcess').value,
    severity: document.getElementById('incSeverity').value,
    analysis_method: document.getElementById('incMethod').value,
    root_cause: document.getElementById('incCause').value.trim(),
    sla_deadline: document.getElementById('incSla').value,
    auto_create_action: document.getElementById('incAutoCapa').checked
  };
  if (!body.code || !body.title) return alert('Code et intitulé obligatoires.');
  try {
    await apiFetch('/api/smq/incidents', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    showToast('Non-conformité / Réclamation enregistrée.');
    closeModal('newIncidentModal');
    loadIncidents(); loadActions(); loadDashboardStats();
  } catch (_) {}
}

async function updateIncident(id) {
  const root_cause = prompt('Cause racine identifiée (5 Pourquoi / Ishikawa) :');
  if (root_cause === null) return;
  const closeIt = confirm('Marquer cette fiche comme Clôturée ? (Annuler pour passer en "Action lancée")');
  const status = closeIt ? 'Clôturé' : 'Action lancée';
  try {
    await apiFetch(`/api/smq/incidents/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ root_cause, status })
    });
    showToast('Fiche mise à jour.');
    loadIncidents(); loadDashboardStats();
  } catch (_) {}
}

// --- PHASE 3: REVUE DE DIRECTION ISO 9001 §9.3 ---
async function loadReviews() {
  try {
    const data = await (await fetch('/api/smq/reviews')).json();
    const inp = data.consolidatedInputs || {};
    const grid = document.getElementById('reviewInputsGrid');
    if (grid) {
      grid.innerHTML = `
        <div class="stat-card"><div class="stat-icon bg-emerald">⭐</div><div><div class="stat-value">${esc(inp.satisfactionPct)}%</div><div class="stat-label">Satisfaction Moyenne</div></div></div>
        <div class="stat-card"><div class="stat-icon bg-rose">🚨</div><div><div class="stat-value">${esc(inp.openNC)}</div><div class="stat-label">NC / Réclamations Ouvertes</div></div></div>
        <div class="stat-card"><div class="stat-icon bg-amber">⚠️</div><div><div class="stat-value">${esc(inp.highRisks)}</div><div class="stat-label">Risques Élevés / Critiques</div></div></div>
        <div class="stat-card"><div class="stat-icon bg-blue">🎯</div><div><div class="stat-value">${esc(inp.pendingCapa)}</div><div class="stat-label">Actions CAPA En Cours</div></div></div>
      `;
    }
    const tbody = document.getElementById('reviewsTableBody');
    tbody.innerHTML = '';
    (data.reviews || []).forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${esc(r.reference)}</strong></td>
        <td>${esc(r.title)}</td>
        <td><strong>${esc(r.review_date)}</strong></td>
        <td>${esc(r.chairman)}</td>
        <td><small>${esc(r.decisions)}</small></td>
        <td><small>${esc(r.pac_summary)}</small></td>
        <td><span class="badge badge-success">${esc(r.status)}</span></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewReview() {
  const body = {
    reference: document.getElementById('revRef').value.trim(),
    title: document.getElementById('revTitle').value.trim(),
    review_date: document.getElementById('revDate').value,
    decisions: document.getElementById('revDecisions').value.trim(),
    pac_summary: document.getElementById('revPac').value.trim(),
    auto_create_pac_action: document.getElementById('revAutoPac').checked
  };
  if (!body.reference || !body.title || !body.decisions) return alert('Champs obligatoires manquants.');
  try {
    await apiFetch('/api/smq/reviews', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    showToast('Revue de Direction clôturée et PAC enregistré.');
    closeModal('newReviewModal');
    loadReviews(); loadActions(); loadDashboardStats();
  } catch (_) {}
}

// --- PHASE 3: ENQUÊTES SATISFACTION ---
async function loadSurveys() {
  try {
    const list = await (await fetch('/api/smq/surveys')).json();
    const tbody = document.getElementById('surveysTableBody');
    tbody.innerHTML = '';
    list.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${esc(s.reference)}</strong></td>
        <td><span class="badge badge-info">${esc(s.respondent_type)}</span></td>
        <td><small>[${esc(s.process_code)}] ${esc(s.process_title)}</small></td>
        <td><strong>${'⭐'.repeat(s.score_global)} (${esc(s.score_global)}/5)</strong></td>
        <td>${esc(s.score_delay)}/5</td>
        <td><small>${esc(s.comments)}</small></td>
        <td><small>${esc((s.submitted_at || '').slice(0, 10))}</small></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewSurvey() {
  const body = {
    reference: document.getElementById('survRef').value.trim(),
    respondent_type: document.getElementById('survType').value,
    process_code: document.getElementById('survProcess').value,
    score_global: document.getElementById('survGlobal').value,
    score_delay: document.getElementById('survDelay').value,
    comments: document.getElementById('survComments').value.trim()
  };
  if (!body.reference) return alert('Référence obligatoire.');
  try {
    await apiFetch('/api/smq/surveys', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    showToast('Enquête enregistrée & KPI satisfaction recalculé.');
    closeModal('newSurveyModal');
    loadSurveys(); loadIndicators(); loadReviews();
  } catch (_) {}
}

// --- PHASE 3: NOTIFICATIONS & RELANCES ---
async function loadNotifications() {
  try {
    const list = await (await fetch('/api/notifications')).json();
    const tbody = document.getElementById('notificationsTableBody');
    tbody.innerHTML = '';
    list.forEach(n => {
      const tr = document.createElement('tr');
      const lvClass = n.level.includes('ESCALADE') ? 'badge-danger' : n.level.includes('ECHEANCE') ? 'badge-warning' : 'badge-info';
      tr.innerHTML = `
        <td><span class="badge ${lvClass}">${esc(n.level)}</span></td>
        <td><strong>${esc(n.title)}</strong></td>
        <td><small>${esc(n.message)}</small></td>
        <td>${esc(n.target_user)}</td>
        <td><code>${esc(n.object_id)}</code></td>
        <td><small>${esc((n.created_at || '').slice(0, 10))}</small></td>
        <td>
          ${n.is_read
            ? '<span class="badge badge-success">Lu</span>'
            : `<button class="btn btn-sm btn-secondary" onclick="markNotifRead(${n.id})">✓ Marquer lu</button>`}
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function runEscalations() {
  try {
    const data = await apiFetch('/api/notifications/run-escalations', { method: 'POST' });
    showToast(data.message);
    loadNotifications(); loadDashboardStats();
  } catch (_) {}
}

async function markNotifRead(id) {
  await fetch(`/api/notifications/${id}/read`, { method: 'PUT' });
  loadNotifications(); loadDashboardStats();
}

// --- PHASE 3: ADMINISTRATION UTILISATEURS RBAC ---
async function loadUsers() {
  try {
    const res = await fetch('/api/admin/users');
    if (!res.ok) return;
    const list = await res.json();
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    list.forEach(u => {
      const isLocked = u.locked_until && new Date(u.locked_until) > new Date();
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${esc(u.username)}</strong></td>
        <td>${esc(u.full_name)}</td>
        <td><small>${esc(u.email)}</small></td>
        <td><span class="badge badge-info">${esc(u.role)}</span></td>
        <td>${esc(u.department)}</td>
        <td><span class="badge ${u.mfa_enabled ? 'badge-success' : 'badge-warning'}">${u.mfa_enabled ? 'MFA Actif' : 'Inactif'}</span></td>
        <td><span class="badge ${isLocked ? 'badge-danger' : 'badge-success'}">${isLocked ? 'Verrouillé' : 'Actif'}</span></td>
        <td>
          <button class="btn btn-sm btn-secondary" onclick="toggleUserMfa(${u.id}, ${u.mfa_enabled ? 0 : 1})">${u.mfa_enabled ? 'Désactiver MFA' : 'Activer MFA'}</button>
          ${isLocked ? `<button class="btn btn-sm btn-primary" onclick="unlockUser(${u.id})">🔓 Débloquer</button>` : ''}
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (_) {}
}

async function submitNewUser() {
  const body = {
    username: document.getElementById('usrName').value.trim(),
    full_name: document.getElementById('usrFull').value.trim(),
    email: document.getElementById('usrEmail').value.trim(),
    role: document.getElementById('usrRole').value,
    department: document.getElementById('usrDept').value.trim(),
    password: document.getElementById('usrPass').value,
    mfa_enabled: document.getElementById('usrMfa').checked
  };
  if (!body.username || !body.full_name || !body.email) return alert('Champs obligatoires manquants.');
  try {
    await apiFetch('/api/admin/users', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    showToast('Compte nominatif créé.');
    closeModal('newUserModal');
    loadUsers();
  } catch (_) {}
}

async function toggleUserMfa(id, newVal) {
  try {
    await apiFetch(`/api/admin/users/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mfa_enabled: !!newVal })
    });
    showToast('Politique MFA mise à jour.');
    loadUsers();
  } catch (_) {}
}

async function unlockUser(id) {
  try {
    await apiFetch(`/api/admin/users/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ unlock: true })
    });
    showToast('Compte déverrouillé.');
    loadUsers();
  } catch (_) {}
}

// --- PHASE 2 GRC ---
async function loadGovernanceMeetings() {
  try {
    const list = await (await fetch('/api/grc/governance')).json();
    const tbody = document.getElementById('governanceTableBody');
    tbody.innerHTML = '';
    list.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(item.reference)}</strong></td><td><span class="badge badge-info">${esc(item.body_type)}</span></td><td>${esc(item.title)}</td><td><strong>${esc(item.meeting_date)}</strong></td><td><small>${esc(item.attendees)}</small></td><td><small>${esc(item.decisions)}</small></td><td><span class="badge badge-success">${esc(item.status)}</span></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewMeeting() {
  const body = {
    reference: document.getElementById('meetRef').value.trim(),
    body_type: document.getElementById('meetBody').value,
    title: document.getElementById('meetTitle').value.trim(),
    meeting_date: document.getElementById('meetDate').value,
    decisions: document.getElementById('meetDecisions').value.trim(),
    attendees: 'Direction Générale, Membres du Comité'
  };
  try {
    await apiFetch('/api/grc/governance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Session enregistrée.');
    closeModal('newMeetingModal');
    loadGovernanceMeetings();
  } catch (_) {}
}

async function loadControls() {
  try {
    const list = await (await fetch('/api/grc/controls')).json();
    const tbody = document.getElementById('controlsTableBody');
    tbody.innerHTML = '';
    list.forEach(c => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(c.code)}</strong></td><td>${esc(c.title)}</td><td><small>[${esc(c.process_code)}]</small></td><td><small>${esc(c.risk_code || 'Général')}</small></td><td><span class="badge badge-info">${esc(c.control_type)} (${esc(c.execution_mode)})</span></td><td>${esc(c.frequency)}</td><td>${esc(c.responsible)}</td><td><small>${esc(c.last_test_date || '-')}</small></td><td><span class="badge badge-success">${esc(c.effectiveness_status)}</span></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewControl() {
  const body = {
    code: document.getElementById('ctrlCode').value.trim(),
    title: document.getElementById('ctrlTitle').value.trim(),
    process_code: document.getElementById('ctrlProcess').value,
    control_type: document.getElementById('ctrlType').value,
    execution_mode: document.getElementById('ctrlMode').value,
    frequency: document.getElementById('ctrlFreq').value,
    responsible: document.getElementById('ctrlResp').value.trim()
  };
  try {
    await apiFetch('/api/grc/controls', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Contrôle inscrit.');
    closeModal('newControlModal');
    loadControls(); loadDashboardStats();
  } catch (_) {}
}

async function loadAudits() {
  try {
    const { missions, findings } = await (await fetch('/api/grc/audits')).json();
    auditMissionsList = missions;
    const tbodyMissions = document.getElementById('auditMissionsTableBody');
    tbodyMissions.innerHTML = '';
    missions.forEach(m => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(m.mission_code)}</strong></td><td>${esc(m.title)}</td><td><span class="badge badge-info">${esc(m.audit_type)}</span></td><td>${esc(m.lead_auditor)}</td><td><small>[${esc(m.scope_process_code)}]</small></td><td><small>${esc(m.start_date)} au ${esc(m.end_date)}</small></td><td><span class="badge ${m.status === 'Clôturé' ? 'badge-success' : 'badge-warning'}">${esc(m.status)}</span></td>`;
      tbodyMissions.appendChild(tr);
    });
    const frapSelect = document.getElementById('frapMission');
    if (frapSelect) {
      frapSelect.innerHTML = '';
      missions.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.mission_code;
        opt.textContent = `[${m.mission_code}] ${m.title}`;
        frapSelect.appendChild(opt);
      });
    }
    const tbodyFindings = document.getElementById('auditFindingsTableBody');
    tbodyFindings.innerHTML = '';
    findings.forEach(f => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(f.finding_code)}</strong></td><td><small>${esc(f.mission_code)}</small></td><td>${esc(f.facts)}</td><td><span class="badge ${f.finding_type === 'Écart Majeur' ? 'badge-danger' : 'badge-warning'}">${esc(f.finding_type)}</span></td><td><strong>${esc(f.recommendation)}</strong></td><td><span class="badge badge-info">${esc(f.linked_action_code || 'Manuel')}</span></td><td><span class="badge badge-success">${esc(f.status)}</span></td>`;
      tbodyFindings.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewAudit() {
  const body = {
    mission_code: document.getElementById('audCode').value.trim(),
    title: document.getElementById('audTitle').value.trim(),
    audit_type: document.getElementById('audType').value,
    scope_process_code: document.getElementById('audProcess').value,
    lead_auditor: document.getElementById('audLead').value.trim()
  };
  try {
    await apiFetch('/api/grc/audits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Mission ouverte.');
    closeModal('newAuditModal');
    loadAudits(); loadDashboardStats();
  } catch (_) {}
}

async function submitNewFinding() {
  const body = {
    mission_code: document.getElementById('frapMission').value,
    finding_code: document.getElementById('frapCode').value.trim(),
    facts: document.getElementById('frapFacts').value.trim(),
    finding_type: document.getElementById('frapType').value,
    recommendation: document.getElementById('frapRec').value.trim(),
    auto_create_action: document.getElementById('frapAutoAction').checked
  };
  try {
    await apiFetch('/api/grc/findings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Constat FRAP enregistré.');
    closeModal('newFindingModal');
    loadAudits(); loadActions(); loadDashboardStats();
  } catch (_) {}
}

async function loadCompliance() {
  try {
    const list = await (await fetch('/api/grc/compliance')).json();
    const tbody = document.getElementById('complianceTableBody');
    tbody.innerHTML = '';
    list.forEach(c => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(c.ref_law)}</strong></td><td><span class="badge badge-info">${esc(c.theme)}</span></td><td><strong>${esc(c.legal_text)}</strong></td><td><small>[${esc(c.scope_process_code)}]</small></td><td><small>${esc(c.requirement_summary)}</small></td><td><span class="badge ${c.compliance_status === 'Conforme' ? 'badge-success' : 'badge-warning'}">${esc(c.compliance_status)}</span></td><td><small>${esc(c.evaluator)}</small></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewCompliance() {
  const body = {
    ref_law: document.getElementById('compRef').value.trim(),
    theme: document.getElementById('compTheme').value.trim(),
    legal_text: document.getElementById('compLaw').value.trim(),
    scope_process_code: document.getElementById('compProcess').value,
    requirement_summary: document.getElementById('compReq').value.trim(),
    compliance_status: document.getElementById('compStatus').value
  };
  try {
    await apiFetch('/api/grc/compliance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Obligation enregistrée.');
    closeModal('newComplianceModal');
    loadCompliance(); loadDashboardStats();
  } catch (_) {}
}

// --- PROCESSES, PROCEDURES (WORKFLOW + PDF/A), RISKS, INDICATORS, CAPA ---
async function loadProcesses() {
  try {
    processesList = await (await fetch('/api/processes')).json();
    renderProcessesTable();
    populateProcessSelects();
  } catch (err) { console.error(err); }
}

function renderProcessesTable() {
  const tbody = document.getElementById('processesTableBody');
  tbody.innerHTML = '';
  processesList.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><strong>${esc(p.code)}</strong></td><td>${esc(p.title)}</td><td dir="rtl">${esc(p.title_ar)}</td><td><span class="badge ${p.category === 'Management' ? 'badge-info' : p.category === 'Opérationnel' ? 'badge-success' : 'badge-warning'}">${esc(p.category)}</span></td><td>${esc(p.owner_name)}</td><td><span class="badge badge-success">${esc(p.status)}</span></td>`;
    tbody.appendChild(tr);
  });
}

function populateProcessSelects() {
  const selects = ['procProcess', 'riskProcess', 'actProcess', 'ctrlProcess', 'audProcess', 'compProcess', 'incProcess', 'survProcess', 'indProcess'];
  selects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    processesList.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.code;
      opt.textContent = `[${p.code}] ${p.title}`;
      el.appendChild(opt);
    });
  });
}

async function loadProcedures() {
  try {
    const list = await (await fetch('/api/procedures')).json();
    const tbody = document.getElementById('proceduresTableBody');
    tbody.innerHTML = '';
    list.forEach(item => {
      const isArchived = item.sae_status === 'Archivé SAE';
      const stClass = item.status === 'Approuvé' ? 'badge-success' : item.status === 'Vérification' ? 'badge-info' : 'badge-warning';
      let wfBtns = '';
      if (item.status === 'Rédaction') {
        wfBtns = `<button class="btn btn-sm btn-secondary" onclick="workflowDoc(${item.id}, 'VERIFY')">🔍 Vérifier</button>`;
      } else if (item.status === 'Vérification') {
        wfBtns = `<button class="btn btn-sm btn-primary" onclick="workflowDoc(${item.id}, 'APPROVE')">✅ Approuver</button>`;
      } else if (!isArchived) {
        wfBtns = `<button class="btn btn-sm btn-primary" onclick="archiveToSae(${item.id})">🏛️ Verser SAE</button> <button class="btn btn-sm btn-secondary" onclick="workflowDoc(${item.id}, 'NEW_VERSION')">↻ v+1</button>`;
      } else {
        wfBtns = `<button class="btn btn-sm btn-secondary" onclick="workflowDoc(${item.id}, 'NEW_VERSION')">↻ Nouvelle version</button>`;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${esc(item.code)}</strong></td>
        <td>${esc(item.title)}</td>
        <td><small>[${esc(item.process_code)}]</small></td>
        <td><code>${esc(item.version)}</code></td>
        <td><span class="badge ${stClass}">${esc(item.status)}</span></td>
        <td><span class="badge ${isArchived ? 'badge-sae' : 'badge-warning'}">${isArchived ? `🏛️ ${esc(item.sae_archive_id)}` : esc(item.sae_status)}</span></td>
        <td><code title="${esc(item.file_hash)}">${item.file_hash ? esc(item.file_hash.substring(0, 10)) + '...' : '-'}</code></td>
        <td style="display:flex;gap:4px;flex-wrap:wrap;">
          ${wfBtns}
          <a class="btn btn-sm btn-secondary" href="/api/procedures/${item.id}/pdfa" target="_blank">📄 PDF/A</a>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewProcedure() {
  const body = {
    code: document.getElementById('procCode').value.trim(),
    title: document.getElementById('procTitle').value.trim(),
    process_code: document.getElementById('procProcess').value,
    version: document.getElementById('procVersion').value.trim()
  };
  try {
    await apiFetch('/api/procedures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Procédure créée au statut Rédaction.');
    closeModal('newProcedureModal');
    loadProcedures();
  } catch (_) {}
}

async function workflowDoc(id, action) {
  try {
    await apiFetch(`/api/procedures/${id}/workflow`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
    showToast('Workflow documentaire mis à jour.');
    loadProcedures();
  } catch (_) {}
}

async function archiveToSae(id) {
  if (!confirm("Confirmez-vous le versement probant vers le SAE VISIATIV ?")) return;
  try {
    const data = await apiFetch(`/api/procedures/${id}/archive-sae`, { method: 'POST' });
    showToast(`Document versé au SAE VISIATIV : ${data.archiveId}`);
    loadProcedures(); loadDashboardStats();
  } catch (_) {}
}

async function loadRisks() {
  try {
    const list = await (await fetch('/api/risks')).json();
    const tbody = document.getElementById('risksTableBody');
    tbody.innerHTML = '';
    list.forEach(r => {
      const badgeClass = r.level === 'Critique' ? 'badge-danger' : r.level === 'Élevé' ? 'badge-warning' : r.level === 'Moyen' ? 'badge-info' : 'badge-success';
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(r.code)}</strong></td><td>${esc(r.title)}</td><td><small>[${esc(r.process_code)}]</small></td><td><span class="badge badge-info">${esc(r.category)}</span></td><td>P=${esc(r.probability)}</td><td>I=${esc(r.impact)}</td><td><strong>${esc(r.score)}</strong></td><td><span class="badge ${badgeClass}">${esc(r.level)}</span></td><td><small>${esc(r.strategy)}</small></td><td>${esc(r.owner)}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewRisk() {
  const body = {
    code: document.getElementById('riskCode').value.trim(),
    title: document.getElementById('riskTitle').value.trim(),
    category: document.getElementById('riskCat').value,
    process_code: document.getElementById('riskProcess').value,
    probability: document.getElementById('riskP').value,
    impact: document.getElementById('riskI').value,
    strategy: document.getElementById('riskStrat').value,
    owner: document.getElementById('riskOwner').value.trim()
  };
  try {
    await apiFetch('/api/risks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Risque enregistré.');
    closeModal('newRiskModal');
    loadRisks(); loadDashboardStats();
  } catch (_) {}
}

async function loadIndicators() {
  try {
    const list = await (await fetch('/api/indicators')).json();
    const tbody = document.getElementById('indicatorsTableBody');
    tbody.innerHTML = '';
    list.forEach(ind => {
      const stClass = ind.status === 'Conforme' ? 'badge-success' : ind.status === 'Vigilance' ? 'badge-warning' : 'badge-danger';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${esc(ind.code)}</strong></td>
        <td>${esc(ind.title)}</td>
        <td><span class="badge ${ind.type === 'KPI' ? 'badge-success' : 'badge-danger'}">${esc(ind.type)}</span></td>
        <td><small>${esc(ind.process_code)}</small></td>
        <td>${esc(ind.target_value)} ${esc(ind.unit)}</td>
        <td><strong>${esc(ind.actual_value)} ${esc(ind.unit)}</strong></td>
        <td>${esc(ind.frequency)}</td>
        <td><span class="badge ${stClass}">${esc(ind.status)}</span></td>
        <td><button class="btn btn-sm btn-secondary" onclick="updateIndicatorValue(${ind.id}, ${ind.actual_value})">✏️ Saisir</button></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function submitNewIndicator() {
  const body = {
    code: document.getElementById('indCode').value.trim(),
    title: document.getElementById('indTitle').value.trim(),
    type: document.getElementById('indType').value,
    process_code: document.getElementById('indProcess').value,
    target_value: document.getElementById('indTarget').value,
    actual_value: document.getElementById('indActual').value,
    unit: document.getElementById('indUnit').value.trim(),
    frequency: document.getElementById('indFreq').value
  };
  try {
    await apiFetch('/api/indicators', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Indicateur créé.');
    closeModal('newIndicatorModal');
    loadIndicators();
  } catch (_) {}
}

async function updateIndicatorValue(id, currentVal) {
  const val = prompt('Nouvelle valeur réalisée :', currentVal);
  if (val === null) return;
  try {
    await apiFetch(`/api/indicators/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ actual_value: val }) });
    showToast('Valeur indicateur mise à jour.');
    loadIndicators(); loadReviews();
  } catch (_) {}
}

async function loadActions() {
  try {
    const list = await (await fetch('/api/actions')).json();
    const tbody = document.getElementById('actionsTableBody');
    tbody.innerHTML = '';
    list.forEach(act => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(act.code)}</strong></td><td>${esc(act.title)}</td><td><span class="badge badge-info">${esc(act.source_type)}</span></td><td><small>${esc(act.process_code)}</small></td><td>${esc(act.owner)}</td><td><strong>${esc(act.deadline)}</strong></td><td><progress value="${Number(act.progress)}" max="100" style="width:65px;"></progress> <small>${Number(act.progress)}%</small></td><td><span class="badge ${act.status === 'Clôturé' ? 'badge-success' : 'badge-warning'}">${esc(act.status)}</span></td><td><button class="btn btn-sm btn-secondary" onclick="updateActionProgress(${act.id}, ${Number(act.progress)})">✏️ Avancer</button></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

async function updateActionProgress(id, currentProg) {
  const newProg = prompt("Nouveau pourcentage d'avancement (0 à 100) :", Math.min(currentProg + 25, 100));
  if (newProg === null) return;
  const num = parseInt(newProg, 10);
  if (isNaN(num) || num < 0 || num > 100) return alert('Pourcentage invalide');
  try {
    await apiFetch(`/api/actions/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ progress: num, status: num === 100 ? 'Clôturé' : 'En Cours' }) });
    showToast('Action mise à jour.');
    loadActions(); loadDashboardStats();
  } catch (_) {}
}

async function submitNewAction() {
  const body = {
    code: document.getElementById('actCode').value.trim(),
    title: document.getElementById('actTitle').value.trim(),
    source_type: document.getElementById('actSource').value,
    process_code: document.getElementById('actProcess').value,
    owner: document.getElementById('actOwner').value.trim(),
    deadline: document.getElementById('actDeadline').value
  };
  try {
    await apiFetch('/api/actions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    showToast('Action enregistrée.');
    closeModal('newActionModal');
    loadActions(); loadDashboardStats();
  } catch (_) {}
}

async function loadAuditLogs() {
  try {
    const res = await fetch('/api/audit-logs');
    const tbody = document.getElementById('auditLogsTableBody');
    if (res.status === 401 || res.status === 403) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#991b1b;">🔒 Connectez-vous avec un profil Administrateur / Direction / GRC / SMQ pour consulter les logs DNSSI.</td></tr>';
      return;
    }
    const logs = await res.json();
    tbody.innerHTML = '';
    logs.forEach(log => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${esc(log.timestamp.replace('T', ' ').substring(0, 19))}</td><td><strong>${esc(log.username)}</strong></td><td>${esc(log.user_ip)}</td><td><span class="badge ${log.action_type.includes('FAIL') || log.action_type.includes('DENIED') ? 'badge-danger' : 'badge-info'}">${esc(log.action_type)}</span></td><td>${esc(log.object_type)}:${esc(log.object_id)}</td><td>${esc(log.details)}</td><td><span class="badge ${log.status === 'SUCCESS' ? 'badge-success' : 'badge-danger'}">${esc(log.status)}</span></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

// Generic Modal Helpers
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

let tempLoginUsername = '';
let tempLoginPassword = '';

function openLoginModal() {
  openModal('loginModal');
  document.getElementById('loginFormStep1').classList.remove('hidden');
  document.getElementById('loginFormStep2').classList.add('hidden');
}

async function submitLogin() {
  const step1Visible = !document.getElementById('loginFormStep1').classList.contains('hidden');
  if (step1Visible) {
    tempLoginUsername = document.getElementById('loginUsername').value.trim();
    tempLoginPassword = document.getElementById('loginPassword').value.trim();
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: tempLoginUsername, password: tempLoginPassword })
    });
    const data = await res.json();
    if (data.requireMfa) {
      document.getElementById('loginFormStep1').classList.add('hidden');
      document.getElementById('loginFormStep2').classList.remove('hidden');
      return;
    }
    if (data.success) handleLoginSuccess(data.user);
    else alert(data.message || 'Identifiants invalides');
  } else {
    const mfaCode = document.getElementById('loginMfaCode').value.trim();
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: tempLoginUsername, password: tempLoginPassword, mfaCode })
    });
    const data = await res.json();
    if (data.success) handleLoginSuccess(data.user);
    else alert(data.message || 'Code MFA invalide');
  }
}

function handleLoginSuccess(user) {
  applyLoggedInUser(user);
  closeModal('loginModal');
  showToast(`Connecté : ${user.full_name} (${user.role})`);
  loadAllData();
}

async function logoutUser() {
  await fetch('/api/auth/logout', { method: 'POST' });
  currentUser = null;
  document.getElementById('userFullName').textContent = 'Non Connecté';
  document.getElementById('userRole').textContent = 'Visiteur';
  document.getElementById('userRole').className = 'user-role badge-guest';
  document.getElementById('logoutBtn').classList.add('hidden');
  showToast('Déconnexion effectuée.');
  loadAllData();
}
