# Plateforme E-Gouvernance - CRI Souss-Massa (AOO n° 06/2026/CRISM)
## Socle Applicatif & Référentiels Communs - Phase 1

Système intelligent et intégré de pilotage, de suivi et d'évaluation de la gouvernance couvrant les volets **GRC** (Gouvernance, Risques, Contrôle interne, Audit, Conformité) et **SMQ** (Système de Management de la Qualité selon ISO 9001:2015).

---

### 1. Spécifications & Conformité Intégrées (Articles 40, 41, 43 du CPS)

- **Référentiels Communs & Anti-double saisie :**
  - Annuaire des utilisateurs et structure organisationnelle matricielle (Direction, Pôles, Départements).
  - Cartographie globale des 13 processus métiers du CRI SM (Management M01-M03, Opérationnels O01-O05, Support S01-S05).
  - Gestion des informations documentées et versioning des procédures.
  - Plan d'action unique consolidé (CAPA) centralisant les actions de remédiation issues des risques, audits, non-conformités et contrôles.
- **Sécurité DNSSI / DGSSI Maroc :**
  - Comptes nominatifs obligatoires pour l'administration.
  - Authentification multifacteur (MFA) obligatoire pour les accès administrateurs (TOTP / RFC 6238).
  - Journalisation complète automatique des accès aux objets documentaires (dépôt, consultation, modification, suppression).
  - Piste d'audit avec conservation sur 12 mois minimum.
  - En-têtes HTTP de sécurité stricts (OWASP Top 10 : CSP, HSTS, X-Frame-Options DENY, X-Content-Type-Options nosniff).
- **Interopérabilité SAE VISIATIV :**
  - Connecteur API REST natif pour le versement et le scellement à valeur probante vers le Système d'Archivage Électronique (SAE) VISIATIV du CRI SM.
  - Contrôle d'intégrité par hachage SHA-256 et métadonnées Dublin Core.
- **Ergonomie & Contrôles :**
  - Interface Full Web responsive (Mobile & Tablette).
  - Bilingue (Français / Arabe) avec bascule instantanée LTR / RTL.
  - Contrôle strict de saisie, datepicker calendrier et info-bulles d'aide à la saisie.
  - Sauvegarde quotidienne complète et test de restauration.

---

### 2. Démarrage de l'Application

Le projet fonctionne nativement avec **Node.js (v20+ / v22+)** sans dépendance externe npm grâce au moteur SQLite intégré (`node:sqlite`).

Pour lancer le serveur :
```bash
node server.js
```

Ouvrez ensuite votre navigateur sur :
```
http://localhost:3000
```

---

### 3. Comptes Démo Prédéfinis

| Rôle | Identifiant | Mot de Passe | MFA Requis |
| :--- | :--- | :--- | :---: |
| **Administrateur DSI & Sécurité** | `admin_secu` | `AdminCRISM2026!` | **Oui (Code: 123456)** |
| **Directrice CRI Souss-Massa** | `directrice_crism` | `Directrice2026!` | **Oui (Code: 123456)** |
| **Responsable GRC & Audit** | `resp_grc` | `AuditGRC2026!` | **Oui (Code: 123456)** |
| **Responsable SMQ ISO 9001** | `resp_smq` | `Qualite2026!` | **Oui (Code: 123456)** |
| **Pilote Instruction (CRUI)** | `pilote_crui` | `Instruction2026!` | Non |

