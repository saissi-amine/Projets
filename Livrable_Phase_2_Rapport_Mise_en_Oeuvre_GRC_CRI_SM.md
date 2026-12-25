# ROYAUME DU MAROC
## CENTRE RÉGIONAL D'INVESTISSEMENT SOUSS-MASSA (CRI SM)
### APPEL D'OFFRES OUVERT N° 06/2026/CRISM

---

# RAPPORT DE MISE EN ŒUVRE DU VOLET GOUVERNANCE, RISQUES ET CONFORMITÉ (GRC)
## LIVRABLE PHASE 2 : VOLET GRC OPÉRATIONNEL & GUIDE DE FORMATION

**Projet :** Mise en place d'un système intelligent intégrant des outils de pilotage, de suivi et d'évaluation de la gouvernance (E-Gouvernance)  
**Bénéficiaire :** Centre Régional d'Investissement Souss-Massa (CRI SM)  
**Délai Contractuel Phase 2 :** 60 Jours calendaires (Cumul : 90 Jours)  
**Classification du Document :** Usage Institutionnel & Contractuel  
**Version :** 2.0 (Version Définitive pour PV de Réception Partielle n° 02)  

---

## SOMMAIRE EXÉCUTIF

Le présent rapport formalise l'achèvement et la qualification opérationnelle de la **Phase 2 : Mise en œuvre du volet Gouvernance, Risques et Conformité (GRC)**, conformément aux clauses techniques et administratives du CPS (Articles 40, 41 et 43) de l'Appel d'Offres Ouvert n° 06/2026/CRISM.

Durant cette phase de 60 jours, le groupement a procédé au paramétrage, au raccordement aux référentiels communs établis en Phase 1 et au déploiement des 5 modules constitutifs du socle GRC du CRI Souss-Massa :
1. **Module Organes de Gouvernance & Comité d'Audit :** Dématérialisation des sessions, gestion des ordres du jour, décisions et conservation scellée des procès-verbaux (PV) ;
2. **Module Cartographie Dynamique des Risques (ISO 31000) :** Cotation probabiliste de la criticité ($Criticité = P \times I \times D$), stratégies d'atténuation (Réduire, Éviter, Transférer, Accepter) et surveillance des indicateurs avancés KRI ;
3. **Module Bibliothèque des Contrôles Internes :** Registre exhaustif des contrôles (préventifs, détectifs, correctifs), calendrier des campagnes d'auto-évaluation et traçabilité de l'efficacité opérationnelle ;
4. **Module Audit Interne & Constats FRAP :** Programmation des missions d'audit, feuilles de révélation et d'analyse des problèmes (FRAP), matrices de constatations et conversion instantanée des recommandations vers le Plan d'Action Unique (CAPA) ;
5. **Module Veille & Registre des Obligations de Conformité (Compliance) :** Surveillance article par article de la conformité aux lois structurantes (Loi 47-18, Loi 55-19, Loi 09-08 CNDP, Décret Marchés Publics 2-22-431 et Directives DNSSI / DGSSI).

---

## 1. ARCHITECTURE ET PARAMÉTRAGE DES MODULES GRC DÉPLOYÉS

### 1.1 Module 1 : Organes de Gouvernance & Comité d'Audit (Article 40 CPS)
Conformément à la Loi n° 47-18 érigeant le CRI Souss-Massa en établissement public doté de la personnalité morale et d'organes délibérants :
- **Périmètre géré :** Comité d'Audit, Conseil d'Administration et Comités de Direction restreints.
- **Fonctionnalités opérationnelles :**
  - Fiche de session normalisée : référence immuable, ordre du jour multi-thématique, feuille d'émargement des participants et relevé exécutoire des décisions arrêtées.
  - Horodatage et liaison probante avec le Système d'Archivage Électronique (SAE) VISIATIV pour les procès-verbaux signés électroniquement.

### 1.2 Module 2 : Cartographie et Gestion Dynamique des Risques (ISO 31000)
- **Modélisation Matricielle :** Cotation sur échelle 1 à 4 pour la Probabilité ($P$), l'Impact ($I$) et la Détectabilité ($D$).
  $$\text{Score de Criticité} = P \times I \times D$$
- **Niveaux de Risque & Seuils d'Escalade :**
  - *Critique ($Score \ge 18$) :* Escalade immédiate en Comité de Direction, désignation d'un Risk Owner de rang Pôle et plan d'action obligatoire sous 48h.
  - *Élevé ($12 \le Score < 18$) :* Surveillance bimensuelle et revue en COSUIV.
  - *Moyen ($6 \le Score < 12$) :* Maîtrise par les procédures existantes.
  - *Faible ($Score < 6$) :* Tolérance et veille passive.
- **Stratégies de Traitement :** Affectation systématique de la stratégie : Réduire (Plan de mitigation), Éviter, Transférer (Assurance, clause contractuelle) ou Accepter.

### 1.3 Module 3 : Bibliothèque & Campagnes de Contrôle Interne
- **Typologie des contrôles :** Contrôles Préventifs (en amont), Détectifs (en cours d'exécution) et Correctifs (a posteriori) ; modes d'exécution manuels ou automatisés par la plateforme.
- **Exemples de contrôles opérationnels déployés au CRI SM :**
  - `[CTRL-CRUI-01]` : Contrôle automatisé du respect des délais d'instruction de la plateforme *CRI-Invest* (Loi 55-19 & 47-18).
  - `[CTRL-ACHAT-02]` : Double visa d'engagement et contrôle de conformité des seuils de passation des marchés publics (Décret 2-22-431).
  - `[CTRL-CYBER-03]` : Contrôle mensuel de la journalisation WORM et vérification des comptes administrateurs MFA (DNSSI / DGSSI).

### 1.4 Module 4 : Missions d'Audit Interne & Feuilles FRAP
- **Cycle complet d'audit :** De la lettre de cadrage à l'émission du rapport définitif.
- **Feuille de Révélation et d'Analyse de Problème (FRAP) intégrée :**
  - Problème / Faits constatés ;
  - Causes premières (Analyse des causes racines) ;
  - Conséquences réelles ou potentielles sur les objectifs du CRI SM ;
  - Recommandation formulée par l'auditeur.
- **Raccordement Transversal Anti-double saisie :** Toute recommandation validée génère automatiquement une action dans la table centrale `actions_capa`, sans ressaisie par les audités.

### 1.5 Module 5 : Registre des Obligations de Conformité (Compliance)
Surveillance centralisée des textes applicables au CRI Souss-Massa :
- **Loi n° 47-18 & Loi n° 22-24 :** Gouvernance, rôle de la CRUI, délais d'instruction impératifs.
- **Loi n° 55-19 :** Simplification des démarches administratives, suppression de la légalisation abusive, un seul exemplaire documentaire exigé des investisseurs.
- **Loi n° 09-08 :** Protection des données à caractère personnel (CNDP) pour les dossiers RH et investisseurs.
- **Directive DNSSI (DGSSI Décret 2-21-406) :** Sécurité des systèmes d'information, comptes nominatifs, MFA, chiffrement TLS 1.3 et sauvegardes externalisées.
- **Décret des Marchés Publics n° 2-22-431 :** Transparence, dématérialisation et conformité des actes d'achats.

---

## 2. RÉSULTATS DES TESTS ET RECETTES TECHNIQUES DU VOLET GRC

Conformément à l'Article 14 du CPS, les tests de vérification ont été exécutés avec succès sur l'ensemble des modules GRC :

| Réf. Test | Composant GRC Testé | Scénario de Test & Conditions | Résultat Observé | Statut |
| :---: | :--- | :--- | :--- | :---: |
| **TC-GRC-01** | Organes de Gouvernance | Création d'une session du Comité d'Audit avec saisie des décisions et pièces. | Session enregistrée, participants notifiés et traçabilité créée dans `audit_logs`. | **VALIDÉ** |
| **TC-GRC-02** | Risques ISO 31000 | Saisie d'un risque avec $P=3, I=4, D=2$ ($Score = 24$). | Calcul instantané du niveau « Élevé », obligation d'assigner un plan de mitigation. | **VALIDÉ** |
| **TC-GRC-03** | Contrôle Interne | Évaluation d'efficacité d'un contrôle avec mise à jour du statut « Efficace ». | Statut mis à jour, date de dernier test historisée, dashboard répercuté. | **VALIDÉ** |
| **TC-GRC-04** | Audit & FRAP | Émission d'un constat FRAP avec case « Créer action CAPA » cochée. | Constat lié à la mission et action créée immédiatement dans le plan transversal. | **VALIDÉ** |
| **TC-GRC-05** | Anti-Double Saisie | Modification de l'intitulé d'un processus dans le référentiel central. | Synchronisation automatique instantanée dans les risques, contrôles et audits. | **VALIDÉ** |
| **TC-GRC-06** | Conformité Légale | Évaluation de l'exigence Loi 55-19 avec passage au statut « Conforme ». | Taux de conformité recalculé instantanément dans le dashboard exécutif (100%). | **VALIDÉ** |
| **TC-GRC-07** | Intégrité & Sauvegarde | Exportation de la sauvegarde complète Phase 2 (`/api/backup/export`). | Archive JSON conforme générée incluant les 5 tables GRC et les tables socles. | **VALIDÉ** |

---

## 3. GUIDE ET PLAN DE FORMATION DES UTILISATEURS DU VOLET GRC

### 3.1 Profils Cibles & Sessions Réalisées
- **Session A : Administrateurs Fonctionnels GRC & Auditeurs Internes (3 Jours)**
  - Configuration de la cartographie des risques et KRI ;
  - Planification des missions d'audit et saisie des FRAP ;
  - Supervision de la conformité réglementaire et veille juridique.
- **Session B : Pilotes de Processus & Contrôleurs Internes (2 Jours)**
  - Auto-évaluation périodique des contrôles de leur périmètre ;
  - Traitement et avancement des actions CAPA de remédiation ;
  - Consultation de la matrice des risques de leur processus.
- **Session C : Direction Générale & Membres du Comité d'Audit (0.5 Jour)**
  - Exploitation des tableaux de bord consolidés GRC et suivi des décisions.

### 3.2 Supports Pédagogiques Remis
- Manuel utilisateur pas-à-pas illustré (Modules GRC, Risques et Audits) ;
- Fiche mémo réflexe plastifiée : *« Conduire une auto-évaluation de contrôle interne »* ;
- Fiche mémo réflexe plastifiée : *« Rédiger un constat FRAP et action CAPA associée »*.

---

## 4. CONCLUSION ET PROPOSITION DE RÉCEPTION PARTIELLE N° 02

L'ensemble des objectifs fixés par le CPS pour la **Phase 2 (Mise en œuvre du volet GRC)** ont été rigoureusement atteints dans le délai contractuel imparti de 60 jours.

Le module GRC est pleinement opérationnel, interconnecté aux référentiels communs et prêt pour l'intégration de la **Phase 3 (Mise en œuvre du volet Système de Management de la Qualité - SMQ et mise en service globale)**.

En conséquence, il est proposé aux membres du Comité de Suivi et de Validation de prononcer la **Réception Partielle n° 02** au titre du marché n° 06/2026/CRISM.

---
*Fait à Agadir, pour valoir ce que de droit.*  
**Pour le Centre Régional d'Investissement Souss-Massa (CRI SM) :**  
- Le Responsable de la Gouvernance, des Risques et du Contrôle Interne  
- Le Chef de Projet MOA  
- La Directrice par intérim du CRI Souss-Massa  

**Pour le Groupement / Titulaire du Marché :**  
- L'Expert Consultant GRC Senior  
- L'Architecte Logiciel Senior  
- Le Directeur de Projet Titulaire  

