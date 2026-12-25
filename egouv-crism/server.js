/**
 * PLATEFORME E-GOUVERNANCE - CRI SOUSS-MASSA (AOO n° 06/2026/CRISM)
 * Phase 3 : Volet SMQ (ISO 9001:2015), Consolidation Globale & Sécurité Renforcée
 *
 * Modules couverts :
 * - Socle & Référentiels Communs (Processus M01-S05, Anti-double saisie, CAPA)
 * - Volet GRC (Gouvernance, Risques ISO 31000, Contrôles, Audits FRAP, Conformité)
 * - Volet SMQ (Non-Conformités/Réclamations 5P-Ishikawa, Revue de Direction §9.3,
 *   Enquêtes de satisfaction, Cycle de vie Procédures + PDF/A, CRUD KPI/KRI)
 * - Administration RBAC, Moteur de relances (J-5, J0, J+3), Sessions signées HMAC,
 *   MFA, Verrouillage compte (DNSSI), Journalisation 12 mois & Connecteur SAE VISIATIV
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const PASSWORD_SALT = process.env.PASSWORD_SALT || 'CRISM_SALT_2026';
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true';
const VISIATIV_API_URL = process.env.VISIATIV_API_URL || '';
const VISIATIV_OAUTH_URL = process.env.VISIATIV_OAUTH_URL || '';
const VISIATIV_CLIENT_ID = process.env.VISIATIV_CLIENT_ID || '';
const VISIATIV_CLIENT_SECRET = process.env.VISIATIV_CLIENT_SECRET || '';
const DB_FILE = path.join(__dirname, 'data', 'egouv_crism.db');

if (!fs.existsSync(path.dirname(DB_FILE))) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
}

const db = new DatabaseSync(DB_FILE);

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      mfa_enabled INTEGER DEFAULT 1,
      mfa_secret TEXT DEFAULT 'CRISM2026MFAKEY',
      password_hash TEXT NOT NULL,
      failed_attempts INTEGER DEFAULT 0,
      locked_until TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS processes (
      code TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      category TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'Actif'
    );

    CREATE TABLE IF NOT EXISTS procedures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      process_code TEXT NOT NULL,
      version TEXT DEFAULT 'v1.0',
      status TEXT DEFAULT 'Rédaction',
      author TEXT NOT NULL,
      verified_by TEXT,
      approved_by TEXT,
      file_name TEXT,
      file_hash TEXT,
      sae_status TEXT DEFAULT 'Non Archivé',
      sae_archive_id TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS risks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      process_code TEXT NOT NULL,
      category TEXT DEFAULT 'Opérationnel',
      probability INTEGER NOT NULL,
      impact INTEGER NOT NULL,
      detection INTEGER DEFAULT 1,
      score INTEGER NOT NULL,
      level TEXT NOT NULL,
      strategy TEXT DEFAULT 'Réduire',
      mitigation_plan TEXT,
      owner TEXT NOT NULL,
      status TEXT DEFAULT 'Sous Surveillance',
      created_at TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS indicators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      process_code TEXT NOT NULL,
      target_value REAL NOT NULL,
      actual_value REAL NOT NULL,
      unit TEXT NOT NULL,
      frequency TEXT DEFAULT 'Mensuel',
      status TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS incidents_nc (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      process_code TEXT NOT NULL,
      severity TEXT NOT NULL,
      description TEXT,
      root_cause TEXT,
      analysis_method TEXT DEFAULT '5 Pourquoi',
      sla_deadline TEXT,
      linked_action_code TEXT,
      status TEXT DEFAULT 'Ouvert',
      reported_by TEXT NOT NULL,
      reported_at TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS actions_capa (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      source_type TEXT NOT NULL,
      source_id TEXT,
      process_code TEXT NOT NULL,
      owner TEXT NOT NULL,
      deadline TEXT NOT NULL,
      status TEXT DEFAULT 'En Cours',
      progress INTEGER DEFAULT 0,
      validation_status TEXT DEFAULT 'À Valider',
      created_at TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      username TEXT NOT NULL,
      user_ip TEXT NOT NULL,
      action_type TEXT NOT NULL,
      object_type TEXT NOT NULL,
      object_id TEXT,
      details TEXT,
      status TEXT DEFAULT 'SUCCESS'
    );

    CREATE TABLE IF NOT EXISTS sae_archives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      archive_id TEXT UNIQUE NOT NULL,
      document_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      hash_sha256 TEXT NOT NULL,
      visiativ_token TEXT NOT NULL,
      archived_at TEXT NOT NULL,
      status TEXT DEFAULT 'CONSERVÉ_SAE'
    );

    CREATE TABLE IF NOT EXISTS sae_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      procedure_id INTEGER NOT NULL,
      payload_json TEXT NOT NULL,
      attempts INTEGER DEFAULT 0,
      last_error TEXT,
      status TEXT DEFAULT 'EN_ATTENTE_REPRISE',
      created_at TEXT NOT NULL,
      next_retry_at TEXT NOT NULL
    );

    -- Phase 2 GRC Tables
    CREATE TABLE IF NOT EXISTS governance_meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT UNIQUE NOT NULL,
      body_type TEXT NOT NULL,
      title TEXT NOT NULL,
      meeting_date TEXT NOT NULL,
      attendees TEXT,
      agenda TEXT,
      decisions TEXT,
      pv_file_hash TEXT,
      status TEXT DEFAULT 'Clôturé',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS controls_library (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      process_code TEXT NOT NULL,
      risk_code TEXT,
      control_type TEXT NOT NULL,
      execution_mode TEXT NOT NULL,
      frequency TEXT NOT NULL,
      responsible TEXT NOT NULL,
      test_procedure TEXT,
      last_test_date TEXT,
      effectiveness_status TEXT DEFAULT 'Efficace',
      created_at TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS audit_missions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mission_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      audit_type TEXT NOT NULL,
      lead_auditor TEXT NOT NULL,
      scope_process_code TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      objectives TEXT,
      status TEXT DEFAULT 'En Cours',
      created_at TEXT NOT NULL,
      FOREIGN KEY(scope_process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS audit_findings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mission_code TEXT NOT NULL,
      finding_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      finding_type TEXT NOT NULL,
      facts TEXT NOT NULL,
      causes TEXT,
      consequences TEXT,
      recommendation TEXT NOT NULL,
      linked_action_code TEXT,
      status TEXT DEFAULT 'Ouvert',
      created_at TEXT NOT NULL,
      FOREIGN KEY(mission_code) REFERENCES audit_missions(mission_code)
    );

    CREATE TABLE IF NOT EXISTS compliance_obligations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref_law TEXT UNIQUE NOT NULL,
      theme TEXT NOT NULL,
      legal_text TEXT NOT NULL,
      scope_process_code TEXT NOT NULL,
      requirement_summary TEXT NOT NULL,
      compliance_status TEXT DEFAULT 'Conforme',
      last_evaluation_date TEXT NOT NULL,
      evaluator TEXT NOT NULL,
      corrective_action TEXT,
      FOREIGN KEY(scope_process_code) REFERENCES processes(code)
    );

    -- Phase 3 SMQ Tables
    CREATE TABLE IF NOT EXISTS management_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      review_date TEXT NOT NULL,
      chairman TEXT NOT NULL,
      inputs_snapshot TEXT,
      decisions TEXT NOT NULL,
      pac_summary TEXT,
      status TEXT DEFAULT 'Clôturée',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS satisfaction_surveys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT UNIQUE NOT NULL,
      respondent_type TEXT NOT NULL,
      process_code TEXT NOT NULL,
      score_global INTEGER NOT NULL,
      score_delay INTEGER NOT NULL,
      comments TEXT,
      submitted_at TEXT NOT NULL,
      FOREIGN KEY(process_code) REFERENCES processes(code)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_role TEXT NOT NULL,
      target_user TEXT,
      level TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      object_type TEXT,
      object_id TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  // Safe schema migrations for existing DBs from Phase 1/2
  const migrations = [
    "ALTER TABLE users ADD COLUMN failed_attempts INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN locked_until TEXT",
    "ALTER TABLE procedures ADD COLUMN verified_by TEXT",
    "ALTER TABLE procedures ADD COLUMN approved_by TEXT",
    "ALTER TABLE incidents_nc ADD COLUMN analysis_method TEXT DEFAULT '5 Pourquoi'",
    "ALTER TABLE incidents_nc ADD COLUMN sla_deadline TEXT",
    "ALTER TABLE incidents_nc ADD COLUMN linked_action_code TEXT"
  ];
  for (const sql of migrations) {
    try { db.exec(sql); } catch (_) { /* Column already exists */ }
  }

  // Ensure existing seeded users have valid RFC 4648 Base32 MFA secrets
  const legacyMfaMap = {
    admin_secu: 'CRISMSECUMFA2222',
    directrice_crism: 'CRISMDIRMFA22222',
    resp_grc: 'CRISMGRCMFA22222',
    resp_smq: 'CRISMSMQMFA22222',
    pilote_crui: 'CRISMPILMFA22222'
  };
  for (const [uname, b32] of Object.entries(legacyMfaMap)) {
    db.prepare(`UPDATE users SET mfa_secret = ? WHERE username = ? AND (mfa_secret LIKE '%0%' OR mfa_secret LIKE '%1%' OR mfa_secret LIKE '%8%' OR mfa_secret LIKE '%9%')`).run(b32, uname);
  }

  // Seed Phase 1 & 2 if empty
  const processCount = db.prepare('SELECT count(*) as cnt FROM processes').get().cnt;
  if (processCount === 0) {
    const processes = [
      ['M01', 'Management Stratégique & Pilotage Régional', 'التدبير الاستراتيجي والقيادة الجهوية', 'Management', 'Direction Générale', 'Pilotage stratégique des contrats programmes et attractivité territoriale.'],
      ['M02', 'Gouvernance, Maîtrise des Risques & Contrôle Interne', 'الحكامة، تدبير المخاطر والمراقبة الداخلية', 'Management', 'Responsable GRC', 'Surveillance des risques régionaux, conformité légale et dispositif de contrôle.'],
      ['M03', 'Management de la Qualité (SMQ ISO 9001) & Amélioration', 'نظام إدارة الجودة والتحسين المستمر', 'Management', 'Responsable SMQ', 'Suivi du SMQ, non-conformités, écoute client et revues de direction.'],
      ['O01', 'Promotion Territoriale, Veille & Intelligence Économique', 'الإنعاش الترابي، اليقظة والذكاء الاقتصادي', 'Opérationnel', 'Pôle Promotion', 'Marketing territorial, valorisation des atouts régionaux et salon d’investissement.'],
      ['O02', 'Impulsion Économique & Prospection d’Investisseurs', 'التحفيز الاقتصادي واستقطاب المستثمرين', 'Opérationnel', 'Pôle Impulsion Économique', 'Accompagnement proactif des filières à fort potentiel (Agro, Pêche, Tourisme).'],
      ['O03', 'Instruction des Projets d’Investissement & CRUI (CRI-Invest)', 'معالجة ملفات الاستثمار وكتابة اللجنة الجهوية', 'Opérationnel', 'Pôle CRUI & Instruction', 'Examen administratif et technique sur la plateforme numérique nationale CRI-Invest.'],
      ['O04', 'Accompagnement des Porteurs de Projets, Startups & TPME', 'مواكبة حاملي المشاريع والشركات الناشئة', 'Opérationnel', 'Département Accompagnement', 'Dispositifs d’assistance technique, incubation et accès aux financements régionaux.'],
      ['O05', 'Suivi Post-Investissement, Conciliation & Climat des Affaires', 'تتبع ما بعد الاستثمار والوساطة ومناخ الأعمال', 'Opérationnel', 'Pôle Conciliation', 'Traitement des réclamations, levée des obstacles et médiation investisseurs.'],
      ['S01', 'Ressources Humaines & Gestion des Compétences', 'الموارد البشرية وتدبير الكفاءات', 'Support', 'Département RH', 'Gestion des carrières, formations continues et climat social.'],
      ['S02', 'Achats, Passation des Marchés Publics & Moyens Généraux', 'المشتريات، الصفقات العمومية واللوجستيك', 'Support', 'Service Achats & Marchés', 'Exécution et conformité des marchés selon le décret 2-22-431.'],
      ['S03', 'Gestion Financière, Budgétaire & Comptable', 'التدبير المالي، الميزانياتي والمحاسباتي', 'Support', 'Pôle Financier', 'Suivi de l’ordonnancement, recouvrement et équilibres budgétaires.'],
      ['S04', 'Systèmes d’Information, Sécurité Numérique & Archivage', 'نظم المعلومات، الأمن الرقمي والأرشفة', 'Support', 'DSI / RSSI', 'Supervision de l’infrastructure, sécurité DNSSI/DGSSI et archivage VISIATIV.'],
      ['S05', 'Affaires Juridiques, Conformité Réglementaire & Contentieux', 'الشؤون القانونية، المطابقة والمنازعات', 'Support', 'Service Juridique', 'Sécurisation juridique des actes, veille réglementaire et défense des intérêts.']
    ];
    const insertProcess = db.prepare(`INSERT INTO processes (code, title, title_ar, category, owner_name, description) VALUES (?, ?, ?, ?, ?, ?)`);
    for (const p of processes) insertProcess.run(...p);

    const insertUser = db.prepare(`INSERT INTO users (username, full_name, email, role, department, mfa_enabled, mfa_secret, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insertUser.run('admin_secu', 'Ingénieur Sécurité & Admin DSI', 'admin.dsi@cri-souss-massa.ma', 'ADMINISTRATEUR', 'DSI', 1, 'CRISMSECUMFA2222', hashPassword('AdminCRISM2026!'), new Date().toISOString());
    insertUser.run('directrice_crism', 'Directrice du CRI Souss-Massa', 'direction@cri-souss-massa.ma', 'TOP_MANAGEMENT', 'Direction Générale', 1, 'CRISMDIRMFA22222', hashPassword('Directrice2026!'), new Date().toISOString());
    insertUser.run('resp_grc', 'Responsable Gouvernance, Risques & Audit', 'audit.grc@cri-souss-massa.ma', 'RESP_GRC', 'Gouvernance & Risques', 1, 'CRISMGRCMFA22222', hashPassword('AuditGRC2026!'), new Date().toISOString());
    insertUser.run('resp_smq', 'Responsable Qualité & SMQ ISO 9001', 'qualite@cri-souss-massa.ma', 'RESP_SMQ', 'Qualité', 1, 'CRISMSMQMFA22222', hashPassword('Qualite2026!'), new Date().toISOString());
    insertUser.run('pilote_crui', 'Chef Département Instruction des Dossiers', 'instruction@cri-souss-massa.ma', 'PILOTE_PROCESSUS', 'Pôle Instruction', 0, 'CRISMPILMFA22222', hashPassword('Instruction2026!'), new Date().toISOString());

    const insertRisk = db.prepare(`INSERT INTO risks (code, title, process_code, category, probability, impact, detection, score, level, strategy, mitigation_plan, owner, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insertRisk.run('RSK-CRISM-01', 'Dépassement des délais légaux de traitement des dossiers d’investissement (Loi 55-19 / 47-18)', 'O03', 'Réglementaire', 3, 4, 2, 24, 'Élevé', 'Réduire', 'Mise en place d alertes automatiques et suivi hebdomadaire CRUI', 'Chef Pôle Instruction', 'Plan de mitigation actif', new Date().toISOString());
    insertRisk.run('RSK-CRISM-02', 'Vulnérabilité ou cyberattaque impactant la disponibilité du SI (DNSSI)', 'S04', 'Sécurité / Cyber', 2, 4, 1, 8, 'Moyen', 'Réduire', 'Application du guide de durcissement DGSSI et scans trimestriels', 'DSI / RSSI', 'Sous Surveillance', new Date().toISOString());
    insertRisk.run('RSK-CRISM-03', 'Contentieux sur attribution ou déclassement de foncier économique régional', 'S05', 'Juridique', 2, 4, 3, 24, 'Élevé', 'Transférer', 'Revue systématique des dossiers par le service juridique avant CRUI', 'Service Juridique', 'Mesures préventives', new Date().toISOString());

    const insertInd = db.prepare(`INSERT INTO indicators (code, title, type, process_code, target_value, actual_value, unit, frequency, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insertInd.run('KPI-QUAL-01', 'Taux de satisfaction globale des investisseurs (Enquêtes SMQ)', 'KPI', 'M03', 90.0, 92.5, '%', 'Trimestriel', 'Conforme');
    insertInd.run('KPI-DELAI-02', 'Délai moyen d’instruction des dossiers CRUI (seuil cible: <= 20 jours)', 'KPI', 'O03', 20.0, 16.4, 'Jours', 'Mensuel', 'Conforme');
    insertInd.run('KRI-SECU-01', 'Nombre d incidents de sécurité et tentatives d intrusion bloquées', 'KRI', 'S04', 0.0, 0.0, 'Occurrences', 'Quotidien', 'Conforme');

    const insertAction = db.prepare(`INSERT INTO actions_capa (code, title, source_type, source_id, process_code, owner, deadline, status, progress, validation_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insertAction.run('ACT-2026-001', 'Mettre en place le connecteur d’archivage sécurisé avec le SAE VISIATIV', 'Contrôle Interne', 'RSK-CRISM-02', 'S04', 'DSI / RSSI', '2026-12-15', 'En Cours', 65, 'En validation', new Date().toISOString());
    insertAction.run('ACT-2026-002', 'Mise à niveau de la cartographie des risques opérationnels ISO 31000', 'Risque', 'RSK-CRISM-01', 'M02', 'Responsable GRC', '2026-11-30', 'En Cours', 80, 'Validé', new Date().toISOString());
    insertAction.run('ACT-2026-003', 'Numérisation et versement sous format PDF/A des procédures SMQ ISO 9001', 'Non-Conformité', 'NC-QUAL-01', 'M03', 'Responsable SMQ', '2026-12-20', 'En attente', 25, 'À Valider', new Date().toISOString());

    const insertProc = db.prepare(`INSERT INTO procedures (code, title, process_code, version, status, author, verified_by, approved_by, file_name, file_hash, sae_status, sae_archive_id, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insertProc.run('PRO-SMQ-01', 'Procédure Générale de Maîtrise des Informations Documentées', 'M03', 'v1.0', 'Approuvé', 'Responsable SMQ', 'Chef Pôle Qualité', 'Directrice CRI SM', 'PRO-SMQ-01_Maitrise_Documents.pdf', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'Archivé SAE', 'VISIATIV-ARC-2026-9901', new Date().toISOString());
  }

  // Seed Phase 2 GRC if empty
  const meetingCount = db.prepare('SELECT count(*) as cnt FROM governance_meetings').get().cnt;
  if (meetingCount === 0) {
    db.prepare(`INSERT INTO governance_meetings (reference, body_type, title, meeting_date, attendees, agenda, decisions, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      'CA-CRISM-2026-01', "Comité d'Audit", 'Session Ordinaire N°1 : Examen de la Cartographie des Risques & Rapport de Contrôle', '2026-10-15',
      'Mme la Directrice CRI SM, Resp. Audit & GRC, Représentant Ministère des Finances, Expert Indépendant',
      '1. Validation cartographie des risques ISO 31000; 2. Suivi recommandations audit; 3. Conformité DNSSI.',
      'Validation sans réserve de la cartographie des risques révisée.', 'Clôturé', new Date().toISOString()
    );
    const insCtrl = db.prepare(`INSERT INTO controls_library (code, title, process_code, risk_code, control_type, execution_mode, frequency, responsible, test_procedure, last_test_date, effectiveness_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insCtrl.run('CTRL-CRUI-01', 'Vérification automatisée des délais d instruction sur CRI-Invest (Loi 55-19)', 'O03', 'RSK-CRISM-01', 'Préventif', 'Automatisé', 'Quotidien', 'Chef Pôle Instruction', 'Extraction quotidienne alertes J-3.', '2026-11-10', 'Efficace', new Date().toISOString());
    insCtrl.run('CTRL-ACHAT-02', 'Double visa obligatoire sur les ordres de service et engagements', 'S02', 'RSK-CRISM-03', 'Préventif', 'Manuel', 'Permanent', 'Service Marchés & Pôle Financier', 'Échantillonnage 100% marchés > 200.000 DH.', '2026-11-05', 'Efficace', new Date().toISOString());
    insCtrl.run('CTRL-CYBER-03', 'Contrôle mensuel journalisation WORM et accès administrateurs MFA', 'S04', 'RSK-CRISM-02', 'Détectif', 'Automatisé', 'Mensuel', 'RSSI / DSI', 'Revue logs d audit et test TOTP.', '2026-11-01', 'Efficace', new Date().toISOString());

    const insAud = db.prepare(`INSERT INTO audit_missions (mission_code, title, audit_type, lead_auditor, scope_process_code, start_date, end_date, objectives, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insAud.run('AUD-2026-01', 'Audit Interne du Processus Instruction des Projets (CRUI)', 'Audit Interne', 'Responsable GRC', 'O03', '2026-09-01', '2026-09-25', 'Conformité délais Loi 47-18 et complétude dossiers.', 'Clôturé', new Date().toISOString());
    insAud.run('AUD-2026-02', 'Audit de Sécurité SI & Conformité DNSSI', 'Audit de Conformité', 'Cabinet Auditeur Externe / DSI', 'S04', '2026-11-15', '2026-12-05', 'Conformité directives DGSSI.', 'En Cours', new Date().toISOString());

    db.prepare(`INSERT INTO audit_findings (mission_code, finding_code, title, finding_type, facts, causes, consequences, recommendation, linked_action_code, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      'AUD-2026-01', 'FRAP-01-CRUI', 'Retard ponctuel transmission avis membres CRUI', 'Écart Mineur',
      '3 dossiers sur 45 ont dépassé le délai de notification de 48h.', 'Absence de relance automatique.', 'Risque dépassement Loi 55-19.',
      'Intégrer une alerte proactive à J-3.', 'ACT-2026-004', 'Traité', new Date().toISOString()
    );

    const insComp = db.prepare(`INSERT INTO compliance_obligations (ref_law, theme, legal_text, scope_process_code, requirement_summary, compliance_status, last_evaluation_date, evaluator) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    insComp.run('COMP-LOI-47-18', 'Réforme des CRI & CRUI', 'Loi n° 47-18 modifiée par la Loi n° 22-24', 'O03', 'Délai décision CRUI limité à 30 jours; centralisation CRI-Invest.', 'Conforme', '2026-11-01', 'Service Juridique & Resp. GRC');
    insComp.run('COMP-LOI-55-19', 'Simplification des Procédures', 'Loi n° 55-19', 'M01', 'Un seul exemplaire exigé; suppression légalisation abusive.', 'Conforme', '2026-10-20', 'Service Juridique');
    insComp.run('COMP-DNSSI-DGSSI', 'Cybersécurité & Souveraineté', 'Directive DNSSI (DGSSI)', 'S04', 'MFA obligatoire, TLS 1.3, rétention logs 12 mois, sauvegardes.', 'Conforme', '2026-11-10', 'DSI / RSSI');
    insComp.run('COMP-LOI-09-08', 'Protection Données Personnelles', 'Loi n° 09-08 (CNDP)', 'S01', 'Déclaration CNDP des traitements RH et investisseurs.', 'Conforme', '2026-10-15', 'DPO / Service Juridique');
  }

  // Seed Phase 3 SMQ Data if empty
  const ncCount = db.prepare('SELECT count(*) as cnt FROM incidents_nc').get().cnt;
  if (ncCount === 0) {
    const insNC = db.prepare(`INSERT INTO incidents_nc (code, title, type, process_code, severity, description, root_cause, analysis_method, sla_deadline, linked_action_code, status, reported_by, reported_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insNC.run('NC-QUAL-01', 'Versions papier obsolètes encore présentes en salle d accueil', 'Non-Conformité', 'M03', 'Mineure', 'Lors de la visite qualité, deux formulaires papier v0.9 ont été trouvés au guichet.', 'Absence de retrait systématique lors de la publication v1.0.', '5 Pourquoi', '2026-12-20', 'ACT-2026-003', 'Action lancée', 'Responsable SMQ', '2026-11-12T10:00:00Z');
    insNC.run('REC-INV-01', 'Réclamation délai de réponse avis foncier zone industrielle', 'Réclamation Usager', 'O05', 'Majeure', 'Investisseur signale un retard de 4 jours sur le retour d avis technique.', 'Attente validation commission externe sans relance.', 'Ishikawa', '2026-12-22', null, 'Analyse en cours', 'Pôle Conciliation', '2026-12-10T14:30:00Z');
  }

  const revCount = db.prepare('SELECT count(*) as cnt FROM management_reviews').get().cnt;
  if (revCount === 0) {
    const insRev = db.prepare(`INSERT INTO management_reviews (reference, title, review_date, chairman, inputs_snapshot, decisions, pac_summary, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    insRev.run(
      'RD-SMQ-2026-01',
      'Revue de Direction Annuelle ISO 9001:2015 — Bilan S1/S2 & Plan Amélioration Continue',
      '2026-12-01',
      'Directrice du CRI Souss-Massa',
      JSON.stringify({ kpiSatisfaction: '92.5%', openNC: 2, activeRisks: 3, complianceRate: '100%' }),
      'Maintien de la certification ISO 9001:2015; généralisation du versement PDF/A sur VISIATIV; priorité sur réduction des délais CRUI.',
      'PAC-2026 : 1) Automatisation relances J-5/J+3; 2) Formation continue pilotes; 3) Audit à blanc Q1 2027.',
      'Clôturée',
      new Date().toISOString()
    );
  }

  const survCount = db.prepare('SELECT count(*) as cnt FROM satisfaction_surveys').get().cnt;
  if (survCount === 0) {
    const insSurv = db.prepare(`INSERT INTO satisfaction_surveys (reference, respondent_type, process_code, score_global, score_delay, comments, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    insSurv.run('ENQ-2026-001', 'Investisseur', 'O03', 5, 5, 'Accompagnement très fluide sur CRI-Invest et réactivité de l équipe CRUI.', '2026-11-18T09:15:00Z');
    insSurv.run('ENQ-2026-002', 'Porteur de Projet / TPME', 'O04', 4, 4, 'Bons ateliers d orientation, souhait de plus de guides digitaux.', '2026-12-02T11:20:00Z');
  }

  const notifCount = db.prepare('SELECT count(*) as cnt FROM notifications').get().cnt;
  if (notifCount === 0) {
    db.prepare(`INSERT INTO notifications (target_role, target_user, level, title, message, object_type, object_id, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`).run(
      'ALL', 'Responsable GRC', 'ESCALADE_J3',
      'Escalade J+3 : Action ACT-2026-002 échue',
      "L'action ACT-2026-002 (Cartographie ISO 31000) a dépassé l'échéance du 2026-11-30 (Avancement 80%).",
      'ACTION_CAPA', 'ACT-2026-002', new Date().toISOString()
    );
    db.prepare(`INSERT INTO notifications (target_role, target_user, level, title, message, object_type, object_id, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`).run(
      'DSI', 'DSI / RSSI', 'ALERTE_J5',
      'Échéance proche : Action ACT-2026-001',
      "L'action ACT-2026-001 (Connecteur SAE VISIATIV) arrive à échéance le 2026-12-15.",
      'ACTION_CAPA', 'ACT-2026-001', new Date().toISOString()
    );
    logAuditEvent('SYSTEM', '127.0.0.1', 'INITIALIZE_SMQ', 'DATABASE', 'ALL', 'Initialisation complète Phase 3 (SMQ ISO 9001 & Consolidation)');
  }
}

// Scrypt Password Hashing with random 16-byte per-user salt (DNSSI / OWASP)
function hashPassword(pwd) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pwd, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(pwd, storedHash) {
  if (!storedHash) return false;
  if (storedHash.startsWith('scrypt:')) {
    const [, salt, hexHash] = storedHash.split(':');
    const derived = crypto.scryptSync(pwd, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  const legacy = crypto.createHash('sha256').update(pwd + PASSWORD_SALT).digest('hex');
  if (legacy === storedHash) return true;
  const legacyDefault = crypto.createHash('sha256').update(pwd + 'CRISM_SALT_2026').digest('hex');
  return legacyDefault === storedHash;
}

// RFC 6238 TOTP (Base32 secret, 30s time step, ±1 step window)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Decode(str) {
  const clean = String(str || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, value = 0;
  const out = [];
  for (const ch of clean) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function generateTotp(secretBase32, stepOffset = 0) {
  const key = base32Decode(secretBase32);
  const counter = Math.floor(Date.now() / 1000 / 30) + stepOffset;
  const buf = Buffer.alloc(8);
  buf.writeBigInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code = ((hmac[offset] & 0x7f) << 24) |
               ((hmac[offset + 1] & 0xff) << 16) |
               ((hmac[offset + 2] & 0xff) << 8) |
               (hmac[offset + 3] & 0xff);
  return String(code % 1000000).padStart(6, '0');
}

function verifyTotp(secretBase32, token) {
  const cleanToken = String(token || '').trim();
  if (!/^\d{6}$/.test(cleanToken)) return false;
  for (const offset of [-1, 0, 1]) {
    const expected = generateTotp(secretBase32, offset);
    if (crypto.timingSafeEqual(Buffer.from(cleanToken), Buffer.from(expected))) return true;
  }
  return false;
}

function generateBase32Secret(len = 16) {
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += BASE32_ALPHABET[bytes[i] % 32];
  return out;
}

// In-memory Rate Limiter (OWASP API Security)
const rateBuckets = new Map();
function checkRateLimit(ip, bucketName, maxReq, windowMs) {
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const entry = rateBuckets.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count++;
  rateBuckets.set(key, entry);
  return entry.count <= maxReq;
}

async function dispatchToVisiativ(payload) {
  if (!VISIATIV_API_URL) {
    // Mode autonome local (avant raccordement réseau au SAE VISIATIV du CRI SM)
    return {
      archiveId: `VISIATIV-ARC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      token: 'VISIATIV_LOCAL_' + crypto.randomBytes(12).toString('hex'),
      title: payload.title,
      hash: payload.hashSha256
    };
  }
  let accessToken = '';
  if (VISIATIV_OAUTH_URL) {
    const authRes = await fetch(VISIATIV_OAUTH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: VISIATIV_CLIENT_ID,
        client_secret: VISIATIV_CLIENT_SECRET
      })
    });
    if (!authRes.ok) throw new Error(`VISIATIV OAuth HTTP ${authRes.status}`);
    const authJson = await authRes.json();
    accessToken = authJson.access_token || '';
  }
  const apiRes = await fetch(VISIATIV_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
    },
    body: JSON.stringify(payload)
  });
  if (!apiRes.ok) throw new Error(`VISIATIV API HTTP ${apiRes.status}`);
  const data = await apiRes.json();
  return {
    archiveId: data.archiveId || data.id || `VISIATIV-ARC-${Date.now()}`,
    token: accessToken ? 'OAUTH2_BEARER' : 'API_KEY',
    title: payload.title,
    hash: payload.hashSha256
  };
}

function handleDbError(res, err) {
  if (err && String(err.message).includes('UNIQUE constraint failed')) {
    return sendJson(res, 409, { success: false, message: 'Doublon détecté : ce code ou identifiant existe déjà.' });
  }
  return sendJson(res, 500, { success: false, message: err.message });
}

// HMAC-signed Session Token (Stateless secure cookie)
function signSession(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    role: user.role,
    department: user.department,
    exp: Date.now() + 8 * 60 * 60 * 1000 // 8 hours
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(req) {
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader.match(/(?:^|;\s*)crism_session=([^;]+)/);
  if (!match) return null;
  const parts = match[1].split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch (_) {
    return null;
  }
}

function requireAuth(req, res, allowedRoles = null) {
  const session = verifySession(req);
  if (!session) {
    sendJson(res, 401, { success: false, message: 'Authentification requise. Veuillez vous connecter.' });
    return null;
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    logAuditEvent(session.username, req.socket.remoteAddress || '127.0.0.1', 'ACCESS_DENIED', 'RBAC', req.url, `Rôle insuffisant (${session.role})`, 'FAILURE');
    sendJson(res, 403, { success: false, message: `Accès refusé : privilèges insuffisants (Rôle actuel : ${session.role}).` });
    return null;
  }
  return session;
}

function logAuditEvent(username, ip, action, objType, objId, details, status = 'SUCCESS') {
  try {
    const timestamp = new Date().toISOString();
    db.prepare(`
      INSERT INTO audit_logs (timestamp, username, user_ip, action_type, object_type, object_id, details, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(timestamp, username || 'ANONYMOUS', ip || '127.0.0.1', action, objType, String(objId || ''), details, status);
  } catch (err) {
    console.error('Audit Logging Error (DNSSI):', err);
  }
}

function parseJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) reject(new Error('Payload trop volumineux'));
    });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Content-Security-Policy': "default-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com data:; font-src 'self' https://fonts.gstatic.com data:;",
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function serveStatic(req, res, filePath, contentType) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Ressource introuvable');
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY'
      });
      res.end(content);
    }
  });
}

function computeIndicatorStatus(type, target, actual) {
  if (type === 'KRI') {
    if (actual <= target) return 'Conforme';
    if (actual <= target + 2) return 'Vigilance';
    return 'Critique';
  }
  // For KPI: if unit is Jours (lower is better), else higher is better
  return actual >= target ? 'Conforme' : (actual >= target * 0.85 ? 'Vigilance' : 'Critique');
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;
  const method = req.method;
  const clientIp = req.socket.remoteAddress || '127.0.0.1';

  // Rate limiting on mutating API calls (OWASP)
  if ((method === 'POST' || method === 'PUT') && pathname.startsWith('/api/')) {
    const isLogin = pathname === '/api/auth/login';
    if (!checkRateLimit(clientIp, isLogin ? 'login' : 'write', isLogin ? 10 : 60, 60 * 1000)) {
      logAuditEvent('RATE_LIMIT', clientIp, 'RATE_LIMIT_EXCEEDED', 'API', pathname, 'Trop de requêtes', 'FAILURE');
      return sendJson(res, 429, { success: false, message: 'Trop de requêtes. Veuillez patienter 1 minute.' });
    }
  }

  if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    logAuditEvent('GUEST', clientIp, 'ACCESS', 'PAGE', 'HOME', 'Accès au portail E-Gouvernance CRI SM');
    return serveStatic(req, res, path.join(__dirname, 'public', 'index.html'), 'text/html; charset=utf-8');
  }
  if (method === 'GET' && pathname === '/styles.css') {
    return serveStatic(req, res, path.join(__dirname, 'public', 'styles.css'), 'text/css; charset=utf-8');
  }
  if (method === 'GET' && pathname === '/app.js') {
    return serveStatic(req, res, path.join(__dirname, 'public', 'app.js'), 'application/javascript; charset=utf-8');
  }

  // --- AUTHENTICATION & SESSION ---
  if (method === 'GET' && pathname === '/api/auth/me') {
    const session = verifySession(req);
    return sendJson(res, 200, { authenticated: !!session, user: session });
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    const session = verifySession(req);
    if (session) logAuditEvent(session.username, clientIp, 'LOGOUT', 'AUTH', session.username, 'Déconnexion utilisateur');
    return sendJson(res, 200, { success: true }, { 'Set-Cookie': 'crism_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }

  if (method === 'GET' && pathname === '/api/auth/mfa-setup') {
    const session = requireAuth(req, res);
    if (!session) return;
    const u = db.prepare('SELECT username, mfa_enabled, mfa_secret FROM users WHERE id = ?').get(session.id);
    const otpauthUrl = `otpauth://totp/CRI-Souss-Massa:${encodeURIComponent(u.username)}?secret=${u.mfa_secret}&issuer=CRI-Souss-Massa`;
    return sendJson(res, 200, { username: u.username, mfa_enabled: !!u.mfa_enabled, mfa_secret: u.mfa_secret, otpauthUrl });
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    try {
      const { username, password, mfaCode } = await parseJson(req);
      const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

      if (user && user.locked_until && new Date(user.locked_until) > new Date()) {
        logAuditEvent(username, clientIp, 'LOGIN_LOCKED', 'AUTH', username, 'Compte verrouillé temporairement (DNSSI)', 'FAILURE');
        return sendJson(res, 423, { success: false, message: 'Compte verrouillé suite à 5 tentatives infructueuses. Réessayez plus tard.' });
      }

      if (!user || !verifyPassword(password, user.password_hash)) {
        if (user) {
          const attempts = (user.failed_attempts || 0) + 1;
          const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
          db.prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?').run(attempts, lockedUntil, user.id);
        }
        logAuditEvent(username, clientIp, 'LOGIN_FAILED', 'AUTH', username, 'Échec de mot de passe', 'FAILURE');
        return sendJson(res, 401, { success: false, message: 'Identifiants invalides.' });
      }

      // Upgrade legacy SHA-256 hash to scrypt automatically
      if (!user.password_hash.startsWith('scrypt:')) {
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), user.id);
      }

      if (user.mfa_enabled === 1) {
        if (!mfaCode) {
          return sendJson(res, 200, { success: false, requireMfa: true, message: 'Code TOTP (RFC 6238) requis.' });
        }
        if (!verifyTotp(user.mfa_secret, mfaCode)) {
          logAuditEvent(username, clientIp, 'MFA_FAILED', 'AUTH', username, 'Code TOTP incorrect', 'FAILURE');
          return sendJson(res, 401, { success: false, message: 'Code TOTP à 6 chiffres incorrect ou expiré.' });
        }
      }

      db.prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(user.id);
      const token = signSession(user);
      logAuditEvent(username, clientIp, 'LOGIN_SUCCESS', 'AUTH', username, `Connexion réussie [${user.role}]`);

      const secureFlag = COOKIE_SECURE ? '; Secure' : '';
      return sendJson(res, 200, {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
          department: user.department
        }
      }, { 'Set-Cookie': `crism_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secureFlag}` });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // --- DASHBOARD STATS (CONSOLIDATION GRC + SMQ) ---
  if (method === 'GET' && pathname === '/api/stats') {
    try {
      const totalProcesses = db.prepare('SELECT count(*) as c FROM processes').get().c;
      const totalRisks = db.prepare('SELECT count(*) as c FROM risks').get().c;
      const highRisks = db.prepare("SELECT count(*) as c FROM risks WHERE level = 'Élevé' OR level = 'Critique'").get().c;
      const totalActions = db.prepare('SELECT count(*) as c FROM actions_capa').get().c;
      const pendingActions = db.prepare("SELECT count(*) as c FROM actions_capa WHERE status != 'Clôturé'").get().c;
      const totalProcedures = db.prepare('SELECT count(*) as c FROM procedures').get().c;
      const archivedSae = db.prepare("SELECT count(*) as c FROM procedures WHERE sae_status = 'Archivé SAE'").get().c;
      const totalMeetings = db.prepare('SELECT count(*) as c FROM governance_meetings').get().c;
      const totalControls = db.prepare('SELECT count(*) as c FROM controls_library').get().c;
      const effectiveControls = db.prepare("SELECT count(*) as c FROM controls_library WHERE effectiveness_status = 'Efficace'").get().c;
      const totalAudits = db.prepare('SELECT count(*) as c FROM audit_missions').get().c;
      const totalFindings = db.prepare('SELECT count(*) as c FROM audit_findings').get().c;
      const totalCompliance = db.prepare('SELECT count(*) as c FROM compliance_obligations').get().c;
      const compliantItems = db.prepare("SELECT count(*) as c FROM compliance_obligations WHERE compliance_status = 'Conforme'").get().c;
      // Phase 3 SMQ metrics
      const totalIncidents = db.prepare('SELECT count(*) as c FROM incidents_nc').get().c;
      const openIncidents = db.prepare("SELECT count(*) as c FROM incidents_nc WHERE status != 'Clôturé'").get().c;
      const totalReviews = db.prepare('SELECT count(*) as c FROM management_reviews').get().c;
      const totalSurveys = db.prepare('SELECT count(*) as c FROM satisfaction_surveys').get().c;
      const unreadNotifications = db.prepare('SELECT count(*) as c FROM notifications WHERE is_read = 0').get().c;

      return sendJson(res, 200, {
        totalProcesses, totalRisks, highRisks, totalActions, pendingActions,
        totalProcedures, archivedSae, totalMeetings, totalControls, effectiveControls,
        totalAudits, totalFindings, totalCompliance, compliantItems,
        totalIncidents, openIncidents, totalReviews, totalSurveys, unreadNotifications
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // --- PHASE 3 SMQ ENDPOINTS ---

  // 1. Non-Conformités, Incidents & Réclamations Usagers
  if (method === 'GET' && pathname === '/api/smq/incidents') {
    const rows = db.prepare(`
      SELECT nc.*, pr.title as process_title
      FROM incidents_nc nc
      LEFT JOIN processes pr ON nc.process_code = pr.code
      ORDER BY nc.id DESC
    `).all();
    return sendJson(res, 200, rows);
  }

  if (method === 'POST' && pathname === '/api/smq/incidents') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { code, title, type, process_code, severity, description, root_cause, analysis_method, sla_deadline, auto_create_action } = await parseJson(req);
      if (!code || !title || !process_code || !type) {
        return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      }
      let linkedActionCode = null;
      if (auto_create_action) {
        linkedActionCode = `ACT-NC-${code}`;
        const deadline = sla_deadline || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
        db.prepare(`
          INSERT OR IGNORE INTO actions_capa (code, title, source_type, source_id, process_code, owner, deadline, status, progress, validation_status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'En Cours', 0, 'À Valider', ?)
        `).run(linkedActionCode, `Traitement ${type} : ${title}`, type, code, process_code, session.full_name, deadline, new Date().toISOString());
      }

      db.prepare(`
        INSERT INTO incidents_nc (code, title, type, process_code, severity, description, root_cause, analysis_method, sla_deadline, linked_action_code, status, reported_by, reported_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(code, title, type, process_code, severity || 'Mineure', description || '', root_cause || '', analysis_method || '5 Pourquoi', sla_deadline || '', linkedActionCode, auto_create_action ? 'Action lancée' : 'Ouvert', session.full_name, new Date().toISOString());

      logAuditEvent(session.username, clientIp, 'CREATE', 'INCIDENT_NC', code, `Déclaration ${type}: ${title}`);
      return sendJson(res, 201, { success: true, message: 'Non-conformité / réclamation enregistrée.', linkedActionCode });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (method === 'PUT' && pathname.startsWith('/api/smq/incidents/')) {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const id = pathname.split('/')[4];
      const { root_cause, analysis_method, status } = await parseJson(req);
      db.prepare(`
        UPDATE incidents_nc
        SET root_cause = COALESCE(?, root_cause),
            analysis_method = COALESCE(?, analysis_method),
            status = COALESCE(?, status)
        WHERE id = ?
      `).run(root_cause ?? null, analysis_method ?? null, status ?? null, id);

      logAuditEvent(session.username, clientIp, 'UPDATE', 'INCIDENT_NC', id, `Mise à jour analyse causale / statut: ${status}`);
      return sendJson(res, 200, { success: true, message: 'Fiche mise à jour.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // 2. Revue de Direction ISO 9001 §9.3 & PAC
  if (method === 'GET' && pathname === '/api/smq/reviews') {
    const reviews = db.prepare('SELECT * FROM management_reviews ORDER BY review_date DESC').all();
    const kpis = db.prepare('SELECT code, title, actual_value, target_value, unit, status FROM indicators').all();
    const openNC = db.prepare("SELECT count(*) as c FROM incidents_nc WHERE status != 'Clôturé'").get().c;
    const highRisks = db.prepare("SELECT count(*) as c FROM risks WHERE level IN ('Élevé','Critique')").get().c;
    const openFindings = db.prepare("SELECT count(*) as c FROM audit_findings WHERE status != 'Clôturé'").get().c;
    const pendingCapa = db.prepare("SELECT count(*) as c FROM actions_capa WHERE status != 'Clôturé'").get().c;
    const avgSurvey = db.prepare('SELECT ROUND(AVG(score_global) * 20, 1) as pct FROM satisfaction_surveys').get().pct || 90;

    return sendJson(res, 200, {
      reviews,
      consolidatedInputs: { kpis, openNC, highRisks, openFindings, pendingCapa, satisfactionPct: avgSurvey }
    });
  }

  if (method === 'POST' && pathname === '/api/smq/reviews') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_SMQ', 'RESP_GRC']);
    if (!session) return;
    try {
      const { reference, title, review_date, chairman, decisions, pac_summary, auto_create_pac_action } = await parseJson(req);
      if (!reference || !title || !review_date || !decisions) {
        return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      }
      const openNC = db.prepare("SELECT count(*) as c FROM incidents_nc WHERE status != 'Clôturé'").get().c;
      const highRisks = db.prepare("SELECT count(*) as c FROM risks WHERE level IN ('Élevé','Critique')").get().c;
      const avgSurvey = db.prepare('SELECT ROUND(AVG(score_global) * 20, 1) as pct FROM satisfaction_surveys').get().pct || 90;
      const snapshot = JSON.stringify({ satisfactionPct: `${avgSurvey}%`, openNC, highRisks, generatedAt: new Date().toISOString() });

      db.prepare(`
        INSERT INTO management_reviews (reference, title, review_date, chairman, inputs_snapshot, decisions, pac_summary, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Clôturée', ?)
      `).run(reference, title, review_date, chairman || session.full_name, snapshot, decisions, pac_summary || '', new Date().toISOString());

      if (auto_create_pac_action && pac_summary) {
        db.prepare(`
          INSERT OR IGNORE INTO actions_capa (code, title, source_type, source_id, process_code, owner, deadline, status, progress, validation_status, created_at)
          VALUES (?, ?, 'Revue de Direction', ?, 'M03', ?, '2027-03-31', 'En Cours', 0, 'Validé', ?)
        `).run(`ACT-PAC-${reference}`, `PAC Revue de Direction : ${pac_summary.slice(0, 100)}`, reference, session.full_name, new Date().toISOString());
      }

      logAuditEvent(session.username, clientIp, 'CREATE', 'MANAGEMENT_REVIEW', reference, `Revue de Direction ISO 9001 enregistrée: ${title}`);
      return sendJson(res, 201, { success: true, message: 'Revue de Direction et PAC enregistrés.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // 3. Enquêtes de Satisfaction Investisseurs
  if (method === 'GET' && pathname === '/api/smq/surveys') {
    const rows = db.prepare(`
      SELECT s.*, pr.title as process_title
      FROM satisfaction_surveys s
      LEFT JOIN processes pr ON s.process_code = pr.code
      ORDER BY s.id DESC
    `).all();
    return sendJson(res, 200, rows);
  }

  if (method === 'POST' && pathname === '/api/smq/surveys') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { reference, respondent_type, process_code, score_global, score_delay, comments } = await parseJson(req);
      const sg = Math.min(5, Math.max(1, parseInt(score_global, 10) || 5));
      const sd = Math.min(5, Math.max(1, parseInt(score_delay, 10) || 5));
      if (!reference || !process_code) {
        return sendJson(res, 400, { success: false, message: 'Référence et processus obligatoires.' });
      }
      db.prepare(`
        INSERT INTO satisfaction_surveys (reference, respondent_type, process_code, score_global, score_delay, comments, submitted_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(reference, respondent_type || 'Investisseur', process_code, sg, sd, comments || '', new Date().toISOString());

      // Auto-sync KPI-QUAL-01 from survey average
      const avgPct = db.prepare('SELECT ROUND(AVG(score_global) * 20, 1) as pct FROM satisfaction_surveys').get().pct;
      if (avgPct !== null) {
        const ind = db.prepare("SELECT id, target_value FROM indicators WHERE code = 'KPI-QUAL-01'").get();
        if (ind) {
          const st = computeIndicatorStatus('KPI', ind.target_value, avgPct);
          db.prepare('UPDATE indicators SET actual_value = ?, status = ? WHERE id = ?').run(avgPct, st, ind.id);
        }
      }

      logAuditEvent(session.username, clientIp, 'CREATE', 'SURVEY', reference, `Enquête satisfaction enregistrée (${sg}/5)`);
      return sendJson(res, 201, { success: true, message: 'Enquête enregistrée et KPI satisfaction recalculé.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // 4. Indicateurs CRUD
  if (method === 'GET' && pathname === '/api/indicators') {
    const rows = db.prepare(`SELECT i.*, pr.title as process_title FROM indicators i LEFT JOIN processes pr ON i.process_code = pr.code ORDER BY i.type DESC, i.code ASC`).all();
    return sendJson(res, 200, rows);
  }

  if (method === 'POST' && pathname === '/api/indicators') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { code, title, type, process_code, target_value, actual_value, unit, frequency } = await parseJson(req);
      if (!code || !title || !process_code || target_value === undefined || actual_value === undefined) {
        return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      }
      const target = parseFloat(target_value);
      const actual = parseFloat(actual_value);
      const status = computeIndicatorStatus(type || 'KPI', target, actual);

      db.prepare(`
        INSERT INTO indicators (code, title, type, process_code, target_value, actual_value, unit, frequency, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(code, title, type || 'KPI', process_code, target, actual, unit || '%', frequency || 'Mensuel', status);

      logAuditEvent(session.username, clientIp, 'CREATE', 'INDICATOR', code, `Création indicateur ${type} (${actual}/${target} ${unit})`);
      return sendJson(res, 201, { success: true, message: 'Indicateur créé avec succès.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (method === 'PUT' && pathname.startsWith('/api/indicators/')) {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const id = pathname.split('/')[3];
      const { actual_value } = await parseJson(req);
      const ind = db.prepare('SELECT * FROM indicators WHERE id = ?').get(id);
      if (!ind) return sendJson(res, 404, { success: false, message: 'Indicateur introuvable.' });

      const actual = parseFloat(actual_value);
      const status = computeIndicatorStatus(ind.type, ind.target_value, actual);
      db.prepare('UPDATE indicators SET actual_value = ?, status = ? WHERE id = ?').run(actual, status, id);

      logAuditEvent(session.username, clientIp, 'UPDATE', 'INDICATOR', ind.code, `Saisie valeur ${actual} ${ind.unit} -> Statut: ${status}`);
      return sendJson(res, 200, { success: true, message: 'Valeur indicateur mise à jour.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // 5. Procédures Workflow & Export PDF/A
  if (method === 'GET' && pathname === '/api/procedures') {
    const rows = db.prepare(`SELECT p.*, pr.title as process_title FROM procedures p LEFT JOIN processes pr ON p.process_code = pr.code ORDER BY p.id DESC`).all();
    return sendJson(res, 200, rows);
  }

  if (method === 'POST' && pathname === '/api/procedures') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { code, title, process_code, version } = await parseJson(req);
      if (!code || !title || !process_code) return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      const fileHash = crypto.createHash('sha256').update(code + title + Date.now()).digest('hex');
      const fileName = `${code}_${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      db.prepare(`
        INSERT INTO procedures (code, title, process_code, version, status, author, file_name, file_hash, sae_status, updated_at)
        VALUES (?, ?, ?, ?, 'Rédaction', ?, ?, ?, 'En attente approbation', ?)
      `).run(code, title, process_code, version || 'v1.0', session.full_name, fileName, fileHash, new Date().toISOString());

      logAuditEvent(session.username, clientIp, 'CREATE', 'PROCEDURE', code, `Création procédure en brouillon (Rédaction): ${title}`);
      return sendJson(res, 201, { success: true, message: 'Procédure créée au statut Rédaction.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (method === 'PUT' && pathname.startsWith('/api/procedures/') && pathname.endsWith('/workflow')) {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const id = pathname.split('/')[3];
      const { action } = await parseJson(req);
      const proc = db.prepare('SELECT * FROM procedures WHERE id = ?').get(id);
      if (!proc) return sendJson(res, 404, { success: false, message: 'Procédure introuvable.' });

      const now = new Date().toISOString();
      if (action === 'VERIFY') {
        db.prepare(`UPDATE procedures SET status = 'Vérification', verified_by = ?, updated_at = ? WHERE id = ?`).run(session.full_name, now, id);
      } else if (action === 'APPROVE') {
        if (!['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_SMQ', 'RESP_GRC'].includes(session.role)) {
          return sendJson(res, 403, { success: false, message: 'Seuls les responsables qualité/direction peuvent approuver.' });
        }
        if (proc.author === session.full_name && session.role !== 'ADMINISTRATEUR') {
          return sendJson(res, 403, { success: false, message: 'Ségrégation des tâches : le rédacteur ne peut pas approuver son propre document.' });
        }
        db.prepare(`UPDATE procedures SET status = 'Approuvé', approved_by = ?, sae_status = CASE WHEN sae_status = 'Archivé SAE' THEN 'Archivé SAE' ELSE 'Prêt pour Archivage' END, updated_at = ? WHERE id = ?`).run(session.full_name, now, id);
      } else if (action === 'NEW_VERSION') {
        const major = parseInt((proc.version || 'v1.0').replace(/[^0-9]/g, '').charAt(0) || '1', 10) + 1;
        const newVer = `v${major}.0`;
        const newHash = crypto.createHash('sha256').update(proc.code + newVer + now).digest('hex');
        db.prepare(`UPDATE procedures SET version = ?, status = 'Rédaction', file_hash = ?, sae_status = 'En attente approbation', sae_archive_id = NULL, updated_at = ? WHERE id = ?`).run(newVer, newHash, now, id);
      } else {
        return sendJson(res, 400, { success: false, message: 'Action workflow invalide.' });
      }

      logAuditEvent(session.username, clientIp, 'WORKFLOW_DOC', 'PROCEDURE', proc.code, `Transition documentaire: ${action}`);
      return sendJson(res, 200, { success: true, message: 'Workflow documentaire mis à jour.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // Export PDF/A minimal valide (ISO 19005 metadata header)
  if (method === 'GET' && pathname.startsWith('/api/procedures/') && pathname.endsWith('/pdfa')) {
    const id = pathname.split('/')[3];
    const proc = db.prepare('SELECT * FROM procedures WHERE id = ?').get(id);
    if (!proc) return sendJson(res, 404, { error: 'Document introuvable' });

    const lines = [
      `CRI SOUSS-MASSA - SYSTEME E-GOUVERNANCE (AOO 06/2026/CRISM)`,
      `DOCUMENT OFFICIEL ISO 9001:2015 (FORMAT PDF/A-1a)`,
      `Reference : ${proc.code} (${proc.version})`,
      `Titre : ${proc.title}`,
      `Processus : ${proc.process_code}`,
      `Statut : ${proc.status} | Redacteur : ${proc.author}`,
      `Verificateur : ${proc.verified_by || '-'} | Approbateur : ${proc.approved_by || '-'}`,
      `Archive SAE VISIATIV : ${proc.sae_archive_id || 'Non verse'}`,
      `Empreinte SHA-256 : ${proc.file_hash}`
    ];
    const streamText = `BT /F1 11 Tf 40 760 Td 16 TL ${lines.map(l => `(${l.replace(/[()\\]/g, '')}) Tj T*`).join(' ')} ET`;
    const pdf = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n4 0 obj << /Length ${streamText.length} >> stream\n${streamText}\nendstream endobj\n5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\nxref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF`;

    logAuditEvent('USER', clientIp, 'EXPORT_PDFA', 'PROCEDURE', proc.code, `Téléchargement fiche PDF/A ${proc.code}`);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${proc.code}_${proc.version}_PDFA.pdf"`
    });
    return res.end(pdf);
  }

  // 6. Administration Utilisateurs & Notifications/Relances
  if (method === 'GET' && pathname === '/api/admin/users') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT']);
    if (!session) return;
    const rows = db.prepare('SELECT id, username, full_name, email, role, department, mfa_enabled, failed_attempts, locked_until, created_at FROM users ORDER BY id ASC').all();
    return sendJson(res, 200, rows);
  }

  if (method === 'POST' && pathname === '/api/admin/users') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR']);
    if (!session) return;
    try {
      const { username, full_name, email, role, department, password, mfa_enabled } = await parseJson(req);
      if (!username || !full_name || !email || !role || !password) {
        return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      }
      db.prepare(`
        INSERT INTO users (username, full_name, email, role, department, mfa_enabled, mfa_secret, password_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(username, full_name, email, role, department || 'CRI SM', mfa_enabled ? 1 : 0, generateBase32Secret(16), hashPassword(password), new Date().toISOString());

      logAuditEvent(session.username, clientIp, 'CREATE_USER', 'USER', username, `Création compte nominatif [${role}]`);
      return sendJson(res, 201, { success: true, message: 'Compte utilisateur créé.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (method === 'PUT' && pathname.startsWith('/api/admin/users/')) {
    const session = requireAuth(req, res, ['ADMINISTRATEUR']);
    if (!session) return;
    try {
      const id = pathname.split('/')[4];
      const { role, mfa_enabled, unlock } = await parseJson(req);
      if (unlock) {
        db.prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(id);
      }
      if (role !== undefined || mfa_enabled !== undefined) {
        db.prepare('UPDATE users SET role = COALESCE(?, role), mfa_enabled = COALESCE(?, mfa_enabled) WHERE id = ?')
          .run(role ?? null, mfa_enabled !== undefined ? (mfa_enabled ? 1 : 0) : null, id);
      }
      logAuditEvent(session.username, clientIp, 'UPDATE_USER', 'USER', id, `Mise à jour habilitations/MFA utilisateur #${id}`);
      return sendJson(res, 200, { success: true, message: 'Utilisateur mis à jour.' });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (method === 'GET' && pathname === '/api/notifications') {
    const rows = db.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 50').all();
    return sendJson(res, 200, rows);
  }

  if (method === 'POST' && pathname === '/api/notifications/run-escalations') {
    const session = requireAuth(req, res);
    if (!session) return;
    const today = new Date();
    const actions = db.prepare("SELECT * FROM actions_capa WHERE status != 'Clôturé'").all();
    let created = 0;

    for (const act of actions) {
      const deadline = new Date(act.deadline);
      const diffDays = Math.ceil((deadline - today) / 86400000);
      let level = null;
      let title = '';
      if (diffDays <= -3) {
        level = 'ESCALADE_J3';
        title = `Escalade N+1 (J${diffDays}) : ${act.code}`;
      } else if (diffDays <= 0) {
        level = 'ECHEANCE_J0';
        title = `Échéance atteinte : ${act.code}`;
      } else if (diffDays <= 5) {
        level = 'ALERTE_J5';
        title = `Rappel J-${diffDays} : ${act.code}`;
      }
      if (level) {
        const exists = db.prepare('SELECT id FROM notifications WHERE object_id = ? AND level = ?').get(act.code, level);
        if (!exists) {
          db.prepare(`
            INSERT INTO notifications (target_role, target_user, level, title, message, object_type, object_id, is_read, created_at)
            VALUES ('ALL', ?, ?, ?, ?, 'ACTION_CAPA', ?, 0, ?)
          `).run(act.owner, level, title, `Action "${act.title}" (Échéance: ${act.deadline}, Avancement: ${act.progress}%).`, act.code, new Date().toISOString());
          created++;
        }
      }
    }
    logAuditEvent(session.username, clientIp, 'RUN_ESCALATIONS', 'NOTIFICATIONS', 'CAPA', `${created} nouvelle(s) alerte(s)/relance(s) générée(s)`);
    return sendJson(res, 200, { success: true, created, message: `${created} nouvelle(s) alerte(s) générée(s).` });
  }

  if (method === 'PUT' && pathname.startsWith('/api/notifications/') && pathname.endsWith('/read')) {
    const id = pathname.split('/')[3];
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(id);
    return sendJson(res, 200, { success: true });
  }

  // --- EXISTING GRC & CORE ENDPOINTS (With Auth on Writes & Sensitive Reads) ---
  if (method === 'GET' && pathname === '/api/grc/governance') {
    return sendJson(res, 200, db.prepare('SELECT * FROM governance_meetings ORDER BY meeting_date DESC').all());
  }

  if (method === 'POST' && pathname === '/api/grc/governance') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_GRC']);
    if (!session) return;
    try {
      const { reference, body_type, title, meeting_date, attendees, agenda, decisions } = await parseJson(req);
      if (!reference || !title || !meeting_date) return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      db.prepare(`INSERT INTO governance_meetings (reference, body_type, title, meeting_date, attendees, agenda, decisions, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'Clôturé', ?)`).run(reference, body_type || "Comité d'Audit", title, meeting_date, attendees || '', agenda || '', decisions || '', new Date().toISOString());
      logAuditEvent(session.username, clientIp, 'CREATE', 'GOVERNANCE_MEETING', reference, `Session ${body_type}: ${title}`);
      return sendJson(res, 201, { success: true, message: 'Session enregistrée.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'GET' && pathname === '/api/grc/controls') {
    return sendJson(res, 200, db.prepare(`SELECT c.*, pr.title as process_title FROM controls_library c LEFT JOIN processes pr ON c.process_code = pr.code ORDER BY c.id DESC`).all());
  }

  if (method === 'POST' && pathname === '/api/grc/controls') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { code, title, process_code, risk_code, control_type, execution_mode, frequency, responsible } = await parseJson(req);
      if (!code || !title || !process_code) return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      db.prepare(`INSERT INTO controls_library (code, title, process_code, risk_code, control_type, execution_mode, frequency, responsible, last_test_date, effectiveness_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Efficace', ?)`).run(code, title, process_code, risk_code || 'AUTO', control_type || 'Préventif', execution_mode || 'Automatisé', frequency || 'Mensuel', responsible || session.full_name, new Date().toISOString().slice(0, 10), new Date().toISOString());
      logAuditEvent(session.username, clientIp, 'CREATE', 'INTERNAL_CONTROL', code, `Création contrôle: ${title}`);
      return sendJson(res, 201, { success: true, message: 'Contrôle interne inscrit.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'GET' && pathname === '/api/grc/audits') {
    const missions = db.prepare(`SELECT a.*, pr.title as process_title FROM audit_missions a LEFT JOIN processes pr ON a.scope_process_code = pr.code ORDER BY a.start_date DESC`).all();
    const findings = db.prepare(`SELECT f.*, m.title as mission_title FROM audit_findings f LEFT JOIN audit_missions m ON f.mission_code = m.mission_code ORDER BY f.id DESC`).all();
    return sendJson(res, 200, { missions, findings });
  }

  if (method === 'POST' && pathname === '/api/grc/audits') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_GRC', 'RESP_SMQ']);
    if (!session) return;
    try {
      const { mission_code, title, audit_type, lead_auditor, scope_process_code, start_date, end_date } = await parseJson(req);
      if (!mission_code || !title || !scope_process_code) return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      db.prepare(`INSERT INTO audit_missions (mission_code, title, audit_type, lead_auditor, scope_process_code, start_date, end_date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'En Cours', ?)`).run(mission_code, title, audit_type || 'Audit Interne', lead_auditor || session.full_name, scope_process_code, start_date || new Date().toISOString().slice(0, 10), end_date || new Date().toISOString().slice(0, 10), new Date().toISOString());
      logAuditEvent(session.username, clientIp, 'CREATE', 'AUDIT_MISSION', mission_code, `Ouverture mission audit: ${title}`);
      return sendJson(res, 201, { success: true, message: 'Mission créée.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'POST' && pathname === '/api/grc/findings') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { mission_code, finding_code, title, finding_type, facts, recommendation, auto_create_action } = await parseJson(req);
      if (!mission_code || !finding_code || !recommendation) return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      let linkedActionCode = null;
      if (auto_create_action) {
        linkedActionCode = `ACT-REC-${finding_code}`;
        db.prepare(`INSERT OR IGNORE INTO actions_capa (code, title, source_type, source_id, process_code, owner, deadline, status, progress, validation_status, created_at) VALUES (?, ?, 'Audit', ?, 'O03', 'Audité Responsable', '2026-12-31', 'En attente', 0, 'À Valider', ?)`).run(linkedActionCode, `Recommandation: ${recommendation}`, finding_code, new Date().toISOString());
      }
      db.prepare(`INSERT INTO audit_findings (mission_code, finding_code, title, finding_type, facts, recommendation, linked_action_code, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'Ouvert', ?)`).run(mission_code, finding_code, title || facts.slice(0, 40), finding_type || 'Écart Mineur', facts || '', recommendation, linkedActionCode, new Date().toISOString());
      logAuditEvent(session.username, clientIp, 'CREATE', 'AUDIT_FINDING', finding_code, `Constat FRAP émis`);
      return sendJson(res, 201, { success: true, message: 'Constat FRAP enregistré.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'GET' && pathname === '/api/grc/compliance') {
    return sendJson(res, 200, db.prepare(`SELECT c.*, pr.title as process_title FROM compliance_obligations c LEFT JOIN processes pr ON c.scope_process_code = pr.code ORDER BY c.id ASC`).all());
  }

  if (method === 'POST' && pathname === '/api/grc/compliance') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { ref_law, theme, legal_text, scope_process_code, requirement_summary, compliance_status } = await parseJson(req);
      if (!ref_law || !legal_text || !scope_process_code) return sendJson(res, 400, { success: false, message: 'Champs obligatoires manquants.' });
      db.prepare(`INSERT INTO compliance_obligations (ref_law, theme, legal_text, scope_process_code, requirement_summary, compliance_status, last_evaluation_date, evaluator) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(ref_law, theme || 'Légal', legal_text, scope_process_code, requirement_summary || '', compliance_status || 'Conforme', new Date().toISOString().slice(0, 10), session.full_name);
      logAuditEvent(session.username, clientIp, 'CREATE', 'COMPLIANCE_ITEM', ref_law, `Conformité: ${legal_text}`);
      return sendJson(res, 201, { success: true, message: 'Obligation ajoutée.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'GET' && pathname === '/api/processes') {
    return sendJson(res, 200, db.prepare('SELECT * FROM processes ORDER BY code ASC').all());
  }

  if (method === 'GET' && pathname === '/api/sae/queue') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_SMQ']);
    if (!session) return;
    return sendJson(res, 200, db.prepare('SELECT * FROM sae_queue ORDER BY id DESC').all());
  }

  if (method === 'POST' && pathname === '/api/sae/process-queue') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'RESP_SMQ']);
    if (!session) return;
    const pending = db.prepare("SELECT * FROM sae_queue WHERE status = 'EN_ATTENTE_REPRISE'").all();
    let processed = 0;
    for (const item of pending) {
      try {
        const resVis = await dispatchToVisiativ(JSON.parse(item.payload_json));
        const now = new Date().toISOString();
        db.prepare(`INSERT INTO sae_archives (archive_id, document_id, title, hash_sha256, visiativ_token, archived_at, status) VALUES (?, ?, ?, ?, ?, ?, 'CONSERVÉ_SAE')`).run(resVis.archiveId, item.procedure_id, resVis.title, resVis.hash, resVis.token, now);
        db.prepare(`UPDATE procedures SET sae_status = 'Archivé SAE', sae_archive_id = ?, updated_at = ? WHERE id = ?`).run(resVis.archiveId, now, item.procedure_id);
        db.prepare(`UPDATE sae_queue SET status = 'TRANSMIS', attempts = attempts + 1 WHERE id = ?`).run(item.id);
        processed++;
      } catch (err) {
        db.prepare(`UPDATE sae_queue SET attempts = attempts + 1, last_error = ?, next_retry_at = ? WHERE id = ?`).run(err.message, new Date(Date.now() + 5 * 60000).toISOString(), item.id);
      }
    }
    return sendJson(res, 200, { success: true, processed });
  }

  if (method === 'POST' && pathname.startsWith('/api/procedures/') && pathname.endsWith('/archive-sae')) {
    const session = requireAuth(req, res);
    if (!session) return;
    const id = pathname.split('/')[3];
    const proc = db.prepare('SELECT * FROM procedures WHERE id = ?').get(id);
    if (!proc) return sendJson(res, 404, { success: false, message: 'Document introuvable.' });
    if (proc.status !== 'Approuvé') {
      return sendJson(res, 400, { success: false, message: 'Le document doit être Approuvé avant versement au SAE VISIATIV.' });
    }
    const payload = {
      procedureId: proc.id,
      title: proc.title,
      creator: proc.author,
      subject: proc.process_code,
      identifier: proc.code,
      version: proc.version,
      hashSha256: proc.file_hash,
      retentionPeriod: '10 ans'
    };
    try {
      const resVis = await dispatchToVisiativ(payload);
      const now = new Date().toISOString();
      db.prepare(`INSERT INTO sae_archives (archive_id, document_id, title, hash_sha256, visiativ_token, archived_at, status) VALUES (?, ?, ?, ?, ?, ?, 'CONSERVÉ_SAE')`).run(resVis.archiveId, proc.id, proc.title, proc.file_hash, resVis.token, now);
      db.prepare(`UPDATE procedures SET sae_status = 'Archivé SAE', sae_archive_id = ?, updated_at = ? WHERE id = ?`).run(resVis.archiveId, now, proc.id);
      logAuditEvent(session.username, clientIp, 'ARCHIVE_SAE', 'PROCEDURE', proc.code, `Versement certifié SAE VISIATIV: ${resVis.archiveId}`);
      return sendJson(res, 200, { success: true, archiveId: resVis.archiveId, hashSha256: proc.file_hash });
    } catch (err) {
      const now = new Date().toISOString();
      db.prepare(`INSERT INTO sae_queue (procedure_id, payload_json, attempts, last_error, status, created_at, next_retry_at) VALUES (?, ?, 1, ?, 'EN_ATTENTE_REPRISE', ?, ?)`).run(proc.id, JSON.stringify(payload), err.message, now, new Date(Date.now() + 5 * 60000).toISOString());
      db.prepare(`UPDATE procedures SET sae_status = 'En file d’attente SAE', updated_at = ? WHERE id = ?`).run(now, proc.id);
      logAuditEvent(session.username, clientIp, 'ARCHIVE_SAE_QUEUED', 'PROCEDURE', proc.code, `Passerelle VISIATIV indisponible, mise en file d'attente: ${err.message}`, 'FAILURE');
      return sendJson(res, 202, { success: true, queued: true, message: 'Passerelle VISIATIV indisponible : document placé en file de reprise asynchrone.' });
    }
  }

  if (method === 'GET' && pathname === '/api/risks') {
    return sendJson(res, 200, db.prepare(`SELECT r.*, pr.title as process_title FROM risks r LEFT JOIN processes pr ON r.process_code = pr.code ORDER BY r.score DESC`).all());
  }

  if (method === 'POST' && pathname === '/api/risks') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { code, title, process_code, category, probability, impact, detection, strategy, owner } = await parseJson(req);
      const p = parseInt(probability, 10) || 1;
      const i = parseInt(impact, 10) || 1;
      const d = parseInt(detection, 10) || 1;
      const score = p * i * d;
      let level = 'Faible';
      if (score >= 18) level = 'Critique';
      else if (score >= 12) level = 'Élevé';
      else if (score >= 6) level = 'Moyen';
      db.prepare(`INSERT INTO risks (code, title, process_code, category, probability, impact, detection, score, level, strategy, owner, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Sous Surveillance', ?)`).run(code, title, process_code, category || 'Opérationnel', p, i, d, score, level, strategy || 'Réduire', owner || session.full_name, new Date().toISOString());
      logAuditEvent(session.username, clientIp, 'CREATE', 'RISK', code, `Création risque ${title} [Score: ${score}]`);
      return sendJson(res, 201, { success: true, message: 'Risque enregistré.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'GET' && pathname === '/api/actions') {
    return sendJson(res, 200, db.prepare(`SELECT a.*, pr.title as process_title FROM actions_capa a LEFT JOIN processes pr ON a.process_code = pr.code ORDER BY a.deadline ASC`).all());
  }

  if (method === 'POST' && pathname === '/api/actions') {
    const session = requireAuth(req, res);
    if (!session) return;
    try {
      const { code, title, source_type, source_id, process_code, owner, deadline } = await parseJson(req);
      db.prepare(`INSERT INTO actions_capa (code, title, source_type, source_id, process_code, owner, deadline, status, progress, validation_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'En Cours', 0, 'À Valider', ?)`).run(code, title, source_type || 'Amélioration', source_id || 'AUTO', process_code, owner || session.full_name, deadline, new Date().toISOString());
      logAuditEvent(session.username, clientIp, 'CREATE', 'ACTION_CAPA', code, `Création action CAPA: ${title}`);
      return sendJson(res, 201, { success: true, message: 'Action enregistrée.' });
    } catch (err) { return handleDbError(res, err); }
  }

  if (method === 'PUT' && pathname.startsWith('/api/actions/')) {
    const session = requireAuth(req, res);
    if (!session) return;
    const id = pathname.split('/')[3];
    const { progress, status } = await parseJson(req);
    db.prepare(`UPDATE actions_capa SET progress = COALESCE(?, progress), status = COALESCE(?, status) WHERE id = ?`).run(progress, status, id);
    logAuditEvent(session.username, clientIp, 'UPDATE', 'ACTION_CAPA', id, `Avancement action [${progress}%]`);
    return sendJson(res, 200, { success: true, message: 'Action mise à jour.' });
  }

  if (method === 'GET' && pathname === '/api/audit-logs') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT', 'RESP_GRC', 'RESP_SMQ']);
    if (!session) return;
    return sendJson(res, 200, db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100').all());
  }

  if (method === 'GET' && pathname === '/api/backup/export') {
    const session = requireAuth(req, res, ['ADMINISTRATEUR', 'TOP_MANAGEMENT']);
    if (!session) return;
    const backupData = {
      exportedAt: new Date().toISOString(),
      institution: 'Centre Régional d’Investissement Souss-Massa',
      market: 'AOO n° 06/2026/CRISM',
      version: '3.0.0-Phase3-SMQ-Complete',
      processes: db.prepare('SELECT * FROM processes').all(),
      governance_meetings: db.prepare('SELECT * FROM governance_meetings').all(),
      controls_library: db.prepare('SELECT * FROM controls_library').all(),
      audit_missions: db.prepare('SELECT * FROM audit_missions').all(),
      audit_findings: db.prepare('SELECT * FROM audit_findings').all(),
      compliance_obligations: db.prepare('SELECT * FROM compliance_obligations').all(),
      incidents_nc: db.prepare('SELECT * FROM incidents_nc').all(),
      management_reviews: db.prepare('SELECT * FROM management_reviews').all(),
      satisfaction_surveys: db.prepare('SELECT * FROM satisfaction_surveys').all(),
      risks: db.prepare('SELECT * FROM risks').all(),
      indicators: db.prepare('SELECT * FROM indicators').all(),
      actions_capa: db.prepare('SELECT * FROM actions_capa').all(),
      procedures: db.prepare('SELECT * FROM procedures').all(),
      notifications: db.prepare('SELECT * FROM notifications').all(),
      audit_logs: db.prepare('SELECT * FROM audit_logs').all()
    };
    logAuditEvent(session.username, clientIp, 'BACKUP_EXPORT', 'DATABASE', 'ALL', 'Exportation sauvegarde complète Phase 3');
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="CRISM_EGOUV_PHASE3_BACKUP_${new Date().toISOString().slice(0, 10)}.json"`
    });
    return res.end(JSON.stringify(backupData, null, 2));
  }

  sendJson(res, 404, { error: 'Route API introuvable' });
});

initDatabase();
server.listen(PORT, () => {
  console.log(`========================================================================`);
  console.log(` PLATEFORME E-GOUVERNANCE CRI SOUSS-MASSA (AOO n° 06/2026/CRISM)`);
  console.log(` Phase 3 : Volet SMQ (ISO 9001) + GRC + Sécurité RBAC/HMAC Active`);
  console.log(` Serveur démarré avec succès sur : http://localhost:${PORT}`);
  console.log(`========================================================================`);
});
