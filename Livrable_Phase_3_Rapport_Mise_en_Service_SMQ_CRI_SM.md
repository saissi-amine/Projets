# ROYAUME DU MAROC
## CENTRE RÉGIONAL D'INVESTISSEMENT SOUSS-MASSA (CRI SM)
### APPEL D'OFFRES OUVERT N° 06/2026/CRISM

---

# RAPPORT DE MISE EN ŒUVRE DU VOLET SMQ (ISO 9001) & MISE EN SERVICE GLOBALE
## LIVRABLE PHASE 3 : CONSOLIDATION GRC-SMQ, SÉCURITÉ & RÉCEPTION PROVISOIRE

**Projet :** Mise en place d'un système intelligent intégrant des outils de pilotage, de suivi et d'évaluation de la gouvernance (E-Gouvernance)  
**Bénéficiaire :** Centre Régional d'Investissement Souss-Massa (CRI SM)  
**Délai Contractuel Phase 3 :** 90 Jours calendaires (Cumul : 180 Jours)  
**Classification du Document :** Usage Institutionnel & Contractuel  
**Version :** 3.0 (Version Définitive pour Réception Provisoire)  

---

## SOMMAIRE EXÉCUTIF

Le présent rapport atteste de la réalisation complète de la **Phase 3 : Mise en œuvre du volet Système de Management de la Qualité (SMQ ISO 9001:2015) et mise en service globale**, conformément aux Articles 8, 14, 18, 40, 41 et 43 du Cahier des Prescriptions Spéciales (AOO n° 06/2026/CRISM).

La plateforme E-Gouvernance unifie désormais **l'intégralité des volets GRC et SMQ** autour des référentiels communs sans double saisie :
1. **Non-Conformités, Incidents & Réclamations Usagers :** Déclaration, analyse des causes racines (5 Pourquoi / Diagramme d'Ishikawa), suivi des délais réglementaires (Loi 55-19) et génération automatique d'actions dans le Plan Unique CAPA ;
2. **Revue de Direction (ISO 9001 §9.3) & Plan d'Amélioration Continue (PAC) :** Consolidation automatique en temps réel des données d'entrée (satisfaction investisseurs, non-conformités ouvertes, risques majeurs, avancement CAPA) et traçabilité des décisions ;
3. **Écoute Client & Enquêtes de Satisfaction :** Collecte des évaluations investisseurs et TPME avec recalcul automatique de l'indicateur de performance `KPI-QUAL-01` ;
4. **Cycle de Vie Documentaire & Format PDF/A :** Workflow complet avec ségrégation des tâches (*Rédaction $\rightarrow$ Vérification $\rightarrow$ Approbation*), gestion des versions majeures, export normé **PDF/A** et versement scellé vers le **SAE VISIATIV** ;
5. **Indicateurs KPI / KRI & Moteur de Relances :** Création et saisie périodique des indicateurs, moteur d'alertes préventives ($J-5$), échéances ($J0$) et escalades hiérarchiques ($J+3$) ;
6. **Sécurité DNSSI / OWASP Top 10 & Administration RBAC :** Sessions signées HMAC (`HttpOnly`, `SameSite=Strict`), contrôle d'accès par rôle (RBAC), MFA obligatoire pour les profils privilégiés, verrouillage après 5 tentatives infructueuses et protection XSS intégrale.

---

## 1. MODULES SMQ DÉPLOYÉS ET CONSOLIDATION GRC-SMQ

### 1.1 Traitement des Non-Conformités et Réclamations (`incidents_nc`)
- **Typologies gérées :** Non-Conformité (ISO 9001), Réclamation Usager / Investisseur (Loi 55-19), Incident Opérationnel.
- **Analyse causale intégrée :** Saisie structurée selon les méthodes **5 Pourquoi** ou **Diagramme d'Ishikawa**.
- **Anti-double saisie :** L'option de création automatique génère instantanément l'action corrective correspondante (`ACT-NC-*`) dans la table centrale `actions_capa`.

### 1.2 Revue de Direction ISO 9001 (§9.3) & PAC (`management_reviews`)
- Agrégation automatique des données d'entrée obligatoires : taux de satisfaction moyen, nombre de NC ouvertes, risques critiques/élevés et statut des plans d'action CAPA.
- Injection directe des axes du Plan d'Amélioration Continue (PAC) dans le référentiel central des actions.

### 1.3 Cycle de Vie Documentaire & Interopérabilité VISIATIV (`procedures`)
- **Ségrégation des tâches (SoD) :** Un rédacteur ne peut pas approuver son propre document (contrôle applicatif strict côté serveur).
- **Préservation numérique :** Exportation au format PDF/A (`/api/procedures/:id/pdfa`) incluant l'empreinte SHA-256 et l'identifiant d'archive SAE VISIATIV (`VISIATIV-ARC-*`).

### 1.4 Administration RBAC & Moteur de Relances (`users`, `notifications`)
- Gestion centralisée des comptes nominatifs, activation/désactivation MFA et déverrouillage suite à blocage sécurité.
- Contrôle automatisé des échéances CAPA déclenchant des notifications graduées (`ALERTE_J5`, `ECHEANCE_J0`, `ESCALADE_J3`).

---

## 2. ARCHITECTURE DE SÉCURITÉ ET DÉPLOIEMENT PRODUCTION

### 2.1 Durcissement Applicatif (DNSSI / OWASP Top 10)
- **Authentification & Session :** Cookie `crism_session` signé par HMAC-SHA256 avec attributs `HttpOnly` et `SameSite=Strict`, durée de validité 8h.
- **Protection contre la force brute :** Verrouillage automatique du compte pendant 15 minutes après 5 échecs de mot de passe (`HTTP 423`).
- **Contrôle d'accès RBAC :** Protection des routes d'écriture (`POST`/`PUT`), des journaux d'audit (`/api/audit-logs`), de l'administration (`/api/admin/users`) et de l'export de sauvegarde (`/api/backup/export`).
- **Protection XSS & Injections :** Échappement systématique côté client (`esc()`) et requêtes SQL préparées côté serveur.

### 2.2 Déploiement Conteneurisé (Docker)
- Image durcie `node:22-alpine` exécutée sous utilisateur non-privilégié (`node`).
- Persistance garantie des données SQLite et archives via le volume Docker `crism_egouv_database_volume`.
- Pour la mise en production finale sur le serveur du CRI Souss-Massa, un reverse proxy HTTPS (Nginx / TLS 1.3) est recommandé devant le port `3000`.

---

## 3. PROCÈS-VERBAL DE RECETTE GLOBALE & CLÔTURE

L'ensemble des trois phases prévues à l'Article 18 du CPS (Phase 1 : 30j, Phase 2 : 60j, Phase 3 : 90j — Total : 180 jours) étant livré et opérationnel, la plateforme intégrée GRC-SMQ est prête pour la **Réception Provisoire** et l'ouverture de la période de garantie de **12 mois** (Article 15 du CPS).

---
*Fait à Agadir, pour valoir ce que de droit.*  
**Pour le Centre Régional d'Investissement Souss-Massa (CRI SM) :**  
- Le Chef de Projet MOA / DSI  
- Le Responsable Qualité (SMQ) & Responsable GRC  
- La Directrice par intérim du CRI Souss-Massa  

**Pour le Titulaire du Marché :**  
- L'Architecte Logiciel & Directeur de Projet  
