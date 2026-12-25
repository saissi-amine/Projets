# ROYAUME DU MAROC
## CENTRE RÉGIONAL D'INVESTISSEMENT SOUSS-MASSA (CRI SM)
### APPEL D'OFFRES OUVERT N° 06/2026/CRISM

---

# RAPPORT DE CADRAGE DU PROJET & DOCUMENT DE CONCEPTION FONCTIONNELLE GÉNÉRALE (DCFG)
## PHASE 1 : LANCEMENT ET CADRAGE DU PROJET

**Projet :** Mise en place d'une plateforme intégrée de E-Gouvernance couvrant les volets GRC (Gouvernance, Risques, Contrôle Interne, Audit, Conformité) et SMQ (Système de Management de la Qualité - ISO 9001:2015)  
**Bénéficiaire :** Centre Régional d'Investissement Souss-Massa (CRI SM)  
**Délai Phase 1 :** 30 Jours calendaires  
**Durée Globale du Projet :** 180 Jours calendaires (6 Mois)  
**Classification du Document :** Diffusion Restreinte / Usage Institutionnel  
**Version :** 1.0 (Version Définitive pour Validation COSUIV / COPIL)  

---

## SOMMAIRE EXÉCUTIF

Le présent rapport constitue le livrable contractuel de la **Phase 1 : Lancement et Cadrage du Projet**, au titre du marché relatif à l'Appel d'Offres Ouvert n° 06/2026/CRISM. 

Conformément aux directives stratégiques de transformation digitale de l'administration marocaine, aux exigences de la Loi n° 47-18 relative à la réforme des CRI, et aux exigences normatives ISO 9001:2015, le CRI Souss-Massa a engagé l'implémentation d'une solution logicielle intégrée d'E-Gouvernance. Ce système a pour vocation d'unifier le pilotage de la performance, la gestion intégrée des risques (opérationnels, financiers, juridiques, stratégiques, de réputation et de sécurité de l'information), les dispositifs de contrôle interne, les audits, la veille de conformité et le management de la qualité au sein d'un socle technologique unique, robuste, souverain et hautement sécurisé.

Ce document formalise les arbitrages organisationnels, le macro-planning d'exécution sur 180 jours, la cartographie cible des processus, la matrice de conception fonctionnelle, l'architecture technique conforme aux préconisations de la Directive Nationale de Sécurité des Systèmes d'Information (DNSSI / DGSSI), les mécanismes d'interopérabilité native avec le Système d'Archivage Électronique (SAE) **VISIATIV**, ainsi que la stratégie de qualification et de conduite du changement.

---

## CHAPITRE 1 : INTRODUCTION ET NOTES DE CADRAGE STRATÉGIQUE

### 1.1 Contexte Institutionnel et Enjeux Métiers
La Loi n° 47-18 portant réforme des Centres Régionaux d'Investissement et création des Commissions Régionales Unifiées d'Investissement (CRUI) a positionné le CRI Souss-Massa comme un catalyseur incontournable de l'attractivité territoriale, de l'impulsion économique régionale et du soutien à l'entrepreneuriat. 

Cette posture stratégique impose une exemplarité opérationnelle :
- **Transparence et célérité** dans le traitement des dossiers d'investissement ;
- **Conformité juridique et réglementaire** stricte (Loi 47-18, Loi 55-19 sur la simplification des procédures, Loi 09-08 relative à la protection des données personnelles, Décrets des marchés publics) ;
- **Maîtrise proactive des risques** pouvant impacter la continuité des services, la sécurité du patrimoine informationnel ou la réputation de l'institution ;
- **Amélioration continue certifiée** selon le référentiel international ISO 9001:2015.

### 1.2 Objectifs Stratégiques du Projet E-Gouvernance
1. **Élimination des silos informationnels et de la redondance :** Déployer une base de données relationnelle unique et des référentiels partagés garantissant le principe du "Tell Us Once" (anti-double saisie).
2. **Convergence GRC & SMQ :** Réconcilier les exigences qualité (satisfaction des usagers, pilotage des processus, non-conformités, revues de direction) avec les exigences de contrôle interne et de gouvernance (cartographie des risques, plan de continuité d'activité, pistes d'audit, matrices de contrôles).
3. **Dématérialisation à valeur probante :** Assurer la traçabilité intégrale des décisions et lier chaque livrable ou preuve documentaire au SAE VISIATIV.
4. **Assurance de Sécurité & Souveraineté :** Garantir une conformité sans compromis avec les règles de la DGSSI (DNSSI) et l'OWASP Top 10.

### 1.3 Périmètre Contractuel et Exigences d'Édition Logicielle
Le marché impose le recours exclusif à une **solution progicielle propriétaire d'éditeur sous licence**, interdisant formellement l'utilisation d'outils open-source non packagés ou de développements spécifiques instables. L'éditeur retenu dispose d'une présence et d'une représentation légale au Royaume du Maroc, avec un support technique agréé de niveau 2 et 3 disponible localement sous engagement de niveau de service (SLA contractuel).

---

## CHAPITRE 2 : ORGANISATION, GOUVERNANCE ET PLANNING DU PROJET (180 JOURS)

### 2.1 Cadre de Gouvernance et Comités de Pilotage
Afin de garantir le strict respect des délais, des budgets et de la conformité fonctionnelle, la structure de gouvernance est articulée autour de trois instances :

```
                  +-------------------------------------------------+
                  |       COMITÉ DE PILOTAGE STRATÉGIQUE (COPIL)    |
                  | Présidence : Directeur Général du CRI SM        |
                  +-----------------------+-------------------------+
                                          |
                                          v
                  +-------------------------------------------------+
                  |          COMITÉ DE SUIVI DU PROJET (COSUIV)     |
                  | Directeurs Métiers CRI SM & Chef de Projet MOE  |
                  +-----------------------+-------------------------+
                                          |
                 +------------------------+------------------------+
                 |                                                 |
                 v                                                 v
+---------------------------------+               +---------------------------------+
|  ÉQUIPE PROJET MOA (CRI SM)     | <-----------> |  ÉQUIPE PROJET MOE (TITULAIRE)  |
| - Chef de Projet MOA (DSI)      |   Interface   | - Directeur de Projet Senior    |
| - Responsable Qualité / SMQ     |  Opération-   | - Architecte Solution & Sécurité|
| - Responsable Audit & Risques   |    nelle      | - Consultants Experts GRC / SMQ |
| - Référents Métiers / DSI       |   Bimensuelle | - Ingénieur Intégration VISIATIV|
+---------------------------------+               +---------------------------------+
```

#### Rôles et Fréquence des Instances :
1. **Comité de Pilotage (COPIL) :**
   - *Composition :* Directeur Général du CRI SM, Directeurs de Pôles, Directeur de Projet Titulaire, Sponsor MOA.
   - *Fréquence :* Mensuelle et lors des franchissements de jalons majeurs.
   - *Attributions :* Arbitrage stratégique, validation des avenants éventuels, approbation formelle des PV de recettes et autorisation de passage en production.
2. **Comité de Suivi (COSUIV) :**
   - *Composition :* Chef de Projet MOA (DSI CRI SM), Responsable SMQ/Audit, Chefs de Département Métiers, Chef de Projet Titulaire.
   - *Fréquence :* Bimensuelle (toutes les deux semaines).
   - *Attributions :* Suivi opérationnel de l'avancement, levée des points de blocage, validation des spécifications détaillées et suivi des indicateurs d'adhérence au planning.
3. **Réunions de Chantier / Équipe Opérationnelle :**
   - *Fréquence :* Hebdomadaire (Comité technique hebdomadaire).
   - *Attributions :* Ateliers de co-conception, paramétrage, tests d'intégration, synchronisation SAE.

### 2.2 Matrice des Responsabilités (RACI)
*Légende : R = Réalisateur (Responsible), A = Approbateur / Responsable final (Accountable), C = Consulté (Consulted), I = Informé (Informed).*

| Activités & Livrables | Chef Projet MOA (CRI) | Responsable SMQ / Audit | DSI / RSSI CRI SM | Directeurs Métiers CRI | Chef Projet Titulaire | Architecte Logiciel Titulaire |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Phase 1 : Cadrage & DCFG** | A | C | C | C | R | R |
| **Ateliers Métiers & Spécifications Détail.** | A | C | I | C | R | C |
| **Installation Environnements (Test/Prod)** | C | I | A | I | R | R |
| **Paramétrage Référentiels Communs** | A | C | I | C | R | C |
| **Paramétrage Modules GRC (Risques, Audit)**| C | A | I | C | R | C |
| **Paramétrage Modules SMQ (ISO 9001)** | C | A | I | C | R | C |
| **Connecteur SAE VISIATIV & Tests API** | C | I | A | I | R | R |
| **Audit de Sécurité / Conformité DNSSI** | C | I | A | I | R | R |
| **Recette Usine & Intégration (FAT/SAT)** | C | I | A | I | R | R |
| **Recette Fonctionnelle Utilisateur (UAT)** | A | C | C | C | R | I |
| **Formation Administrateurs & Métiers** | C | I | I | C | R | I |
| **Mise en Production & Démarrage (Go-Live)** | A | C | A | C | R | R |
| **Garantie & Support Post-Démarrage** | A | C | C | C | R | R |

### 2.3 Planning Détaillé des 180 Jours et Jalons Contractuels
Le délai d'exécution global est de **180 jours calendaires** découpé en 5 phases rigoureusement agencées :

| Phase | Intitulé de la Phase | Délai Contractuel | Calendrier Indicatif | Livrables Majeurs & Jalons |
| :---: | :--- | :---: | :---: | :--- |
| **Phase 1** | **Lancement et Cadrage du Projet** | **30 Jours** | **J0 à J30** | - Rapport de Cadrage validé.<br>- Planning d'exécution détaillé.<br>- Document de Conception Fonctionnelle Générale (DCFG).<br>- **Jalon J1 : Validation Cadrage & Lancement.** |
| **Phase 2** | **Conception Détaillée & Ateliers Métiers** | **35 Jours** | **J31 à J65** | - Document de Conception Fonctionnelle Détaillée (DCFD).<br>- Cahier des interfaces (Connecteur VISIATIV).<br>- Matrice de traçabilité des exigences.<br>- **Jalon J2 : Validation des Spécifications Détaillées.** |
| **Phase 3** | **Paramétrage, Développement & Interfaçage** | **50 Jours** | **J66 à J115** | - Plateforme configurée (GRC + SMQ).<br>- Connecteur SAE VISIATIV opérationnel.<br>- Manuel d'installation & d'administration technique.<br>- PV Recette Usine (FAT).<br>- **Jalon J3 : Livraison de la Solution Pré-recettée.** |
| **Phase 4** | **Recette, Sécurité (DNSSI) & Formation** | **45 Jours** | **J116 à J160**| - PV de Recette Provisoire (SAT/UAT).<br>- Rapport d'Audit de Sécurité (Scan vulnérabilités, Pentest, Conformité DNSSI/OWASP).<br>- Sessions de formation réalisées & PV de formation signés.<br>- **Jalon J4 : Recette Provisoire Prononcée.** |
| **Phase 5** | **Mise en Production & Assistance au Démarrage** | **20 Jours** | **J161 à J180**| - Bascule en production (Go-Live).<br>- Rapport de démarrage et de stabilisation.<br>- Clôture du projet et transition vers la garantie (12 mois).<br>- **Jalon J5 : Recette Définitive & Démarrage Officiel.** |

---

## CHAPITRE 3 : DOCUMENT DE CONCEPTION FONCTIONNELLE GÉNÉRALE (DCFG)

### 3.1 Cartographie Macroscopique des Processus Métiers du CRI SM
La plateforme E-Gouvernance s'appuie sur la modélisation standard des processus du CRI Souss-Massa, structurée selon les 3 macro-familles de la norme ISO 9001:2015 :

```
====================================================================================================
                                PROCESSUS DE MANAGEMENT & GOUVERNANCE
  [M01] Management Stratégique & Pilotage Régional 
  [M02] Gouvernance, Maîtrise des Risques & Contrôle Interne
  [M03] Management de la Qualité (SMQ ISO 9001) & Amélioration Continue
====================================================================================================
                                      PROCESSUS MÉTIERS / OPÉRATIONNELS
  [O01] Promotion Territoriale, Veille & Intelligence Économique
  [O02] Impulsion de l'Offre Économique & Prospection d'Investisseurs
  [O03] Instruction des Dossiers d'Investissement & Secrétariat CRUI (Plateforme CRI-Invest)
  [O04] Accompagnement des Porteurs de Projets, Startups et TPME
  [O05] Suivi Post-Investissement, Résolution des Litiges Conciliation & Climat des Affaires
====================================================================================================
                                      PROCESSUS SUPPORTS & RESSOURCES
  [S01] Gestion des Ressources Humaines & Développement des Compétences
  [S02] Achats, Passation des Marchés Publics & Logistique
  [S03] Gestion Financière, Budgétaire & Comptabilité
  [S04] Systèmes d'Information, Sécurité Numérique & Archivage Électronique
  [S05] Affaires Juridiques, Conformité Réglementaire & Gestion des Contentieux
====================================================================================================
```

### 3.2 Spécification des Modules GRC (Gouvernance, Risques, Conformité, Contrôle, Audit)

#### Module GRC-01 : Cartographie et Gestion Intégrée des Risques (ISO 31000)
- **Identification des risques :** Fiche d'identification unifiée (typologie : stratégique, opérationnel, juridique, financier, SI/cyber, réputation, conformité).
- **Évaluation dynamique :** Évaluation intrinsèque (Brute) et résiduelle (Nette) selon la matrice paramétrable :
  $$\text{Criticité (C)} = \text{Probabilité (P)} \times \text{Impact (I)} \times \text{Niveau de Détection/Maîtrise (D)}$$
- **Traitement des risques :** Affectation de stratégies de remédiation (Éviter, Réduire, Transférer, Accepter). Génération automatique de plans d'action de mitigation associés aux propriétaires de risques.
- **KRI (Key Risk Indicators) :** Définition de seuils d'alerte (Tolérance, Alerte, Seuil Critique) avec déclenchement automatique de notifications aux pilotes de processus.

#### Module GRC-02 : Dispositif de Contrôle Interne & Évaluation Permanente
- **Référentiel des contrôles :** Association directe des contrôles aux risques identifiés et aux processus de la cartographie.
- **Typologie des contrôles :** Préventif, Détectif, Correctif ; Automatisé ou Manuel.
- **Campagnes d'auto-évaluation :** Planification périodique des campagnes de test d'efficacité des contrôles. Workflows de saisie des résultats d'évaluation avec obligation d'attacher des éléments probants.

#### Module GRC-03 : Audit Interne & Gestion des Missions
- **Plan pluriannuel et annuel d'audit :** Élaboration basée sur la cartographie des risques résiduels.
- **Déroulement de mission :** Émission des ordres de mission, feuilles de révélation et d'analyse des problèmes (FRAP), matrices de constatations, tests d'audit.
- **Restitution et Recommandations :** Émission du rapport d'audit dans la plateforme, validation contradictoire en ligne, transformation des recommandations en plans d'actions audités.

#### Module GRC-04 : Veille Réglementaire & Conformité (Compliance)
- **Registre des textes applicables :** Textes législatifs marocains, décrets d'application, circulaires ministérielles, conventions régionales.
- **Évaluation de conformité :** Suivi du niveau de conformité article par article, identification des écarts, génération des plans de mise en conformité.

### 3.3 Spécification des Modules SMQ (Système de Management de la Qualité - ISO 9001:2015)

#### Module SMQ-01 : Gestion Documentaire Qualité & Cycle de Vie
- Gestion des documents qualité : Manuel Qualité, Politiques, Procédures, Instructions de travail, Fiches processus, Formulaires d'enregistrement.
- Cycle de validation paramétrable : *Rédaction -> Vérification technique -> Approbation -> Diffusion contrôlée*.
- Versioning strict (V0.1, V1.0, etc.) avec archivage automatique des versions périmées.

#### Module SMQ-02 : Traitement des Non-Conformités & Incidents
- Déclaration multicanale des non-conformités (issues des audits, des contrôles, des réclamations usagers ou des incidents opérationnels).
- Analyse causale intégrée via les méthodes standard (Diagramme d'Ishikawa / 5 Pourquoi).
- Déclenchement immédiat d'actions curatives et d'actions correctives durables.

#### Module SMQ-03 : Gestion des Réclamations & Écoute Client / Parties Prenantes
- Enregistrement des retours investisseurs, usagers de la plateforme CRI-Invest et partenaires institutionnels.
- Calcul automatique des délais de traitement (SLA réglementaires de la Loi 55-19).
- Enquêtes de satisfaction automatisées et consolidation statistique.

#### Module SMQ-04 : Pilotage des Indicateurs de Performance (KPI) & Tableaux de Bord
- Saisie décentralisée ou ingestion automatisée des valeurs cibles et réalisées.
- Tableaux de bord visuels interactifs par direction, par processus et consolidation pour le Directeur Général.
- Visualisation graphique des écarts avec calcul automatique des tendances.

#### Module SMQ-05 : Audits Qualité & Revues de Direction
- Programmation des audits qualité internes et audits à blanc de certification.
- Consolidation automatisée des données d'entrée obligatoires de la Revue de Direction ISO 9001 (Chapitre 9.3) : résultats des audits, réclamations, performance des processus, statut des actions, changements internes/externes, opportunités d'amélioration.

---

## CHAPITRE 4 : RÉFÉRENTIELS COMMUNS & DISPOSITIF ANTI-DOUBLE SAISIE

L'un des piliers cardinaux de l'Appel d'Offres n° 06/2026/CRISM est l'unicité des données. Aucune information ne doit être saisie deux fois dans le système. Le modèle de données converge au niveau des référentiels partagés :

```
                                  +---------------------------------------+
                                  |     RÉFÉRENTIEL UNIFIÉ ORGANISATION   |
                                  | - Organigramme / Directions / Pôles   |
                                  | - Utilisateurs / Profils / Postes     |
                                  | - Habilitations RBAC / ABAC           |
                                  +-------------------+-------------------+
                                                      |
                                                      v
                                  +---------------------------------------+
                                  |    RÉFÉRENTIEL UNIFIÉ DES PROCESSUS   |
                                  | - Cartographie des Processus M/O/S    |
                                  | - Procédures & Formulaires (GED)      |
                                  | - Pilotes et Co-pilotes               |
                                  +-------------------+-------------------+
                                                      |
            +-----------------------------------------+-----------------------------------------+
            |                                                                                   |
            v                                                                                   v
+-----------------------+                                                           +-----------------------+
|    RÉFÉRENTIEL GRC    |                                                           |    RÉFÉRENTIEL SMQ    |
| - Risques & KRI       |                                                           | - Objectifs & KPI     |
| - Contrôles Internes  |                                                           | - Non-Conformités     |
| - Missions d'Audit    |                                                           | - Réclamations Usagers|
| - Obligations Légales |                                                           | - Audits Qualité      |
+-----------+-----------+                                                           +-----------+-----------+
            |                                                                                   |
            +-----------------------------------------+-----------------------------------------+
                                                      |
                                                      v
                                  +---------------------------------------+
                                  |      MOTEUR TRANSVERSAL D'ACTIONS     |
                                  |        PLAN D'ACTION UNIQUE (CAPA)    |
                                  | - Origine unique (Risque/Audit/SMQ)   |
                                  | - Porteur unique / Échéance unique    |
                                  | - Traçabilité de l'efficacité         |
                                  +-------------------+-------------------+
                                                      |
                                                      v
                                  +---------------------------------------+
                                  |   MOTEUR DE WORKFLOW & ALERTES UNIQUE |
                                  | - Circuit de validation multi-niveaux |
                                  | - Notifications & Escalades (Email)   |
                                  | - Piste d'audit horodatée immuable    |
                                  +---------------------------------------+
```

### 4.1 Référentiel Organisation et Habilitations (RBAC / ABAC)
- **Modèle de données :** Structure matricielle représentant la hiérarchie du CRI SM (Direction Générale, Pôles, Départements, Services, Postes).
- **Contrôle d'accès basé sur les rôles (RBAC) et attributs (ABAC) :**
  - *Profil Administrateur Général :* Gestion de la plateforme, paramétrage, gestion des comptes (avec authentification multifacteur obligatoire).
  - *Profil Manager / Directeur de Pôle :* Visualisation des tableaux de bord consolidés, validation des plans d'action majeurs.
  - *Profil Responsable SMQ & Audit :* Droits complets sur les modules de gouvernance, cartographie, audits, analyse de conformité.
  - *Profil Pilote de Processus :* Saisie des indicateurs (KPI), mise à jour des risques de son périmètre, approbation des documents qualité.
  - *Profil Contributeur / Agent :* Traitement des actions qui lui sont assignées, déclaration d'incidents ou de non-conformités, consultation documentaire en lecture seule.
  - *Profil Auditeur :* Droits spécifiques temporaires d'investigation et d'évaluation sur un périmètre audité donné.

### 4.2 Référentiel Processus et Documentation
- Chaque objet du système (un risque, un indicateur, une réclamation, un contrôle, un audit) est obligatoirement rattaché à un processus de la cartographie.
- Une modification de l'intitulé ou du statut d'un processus dans le référentiel central met automatiquement à jour l'ensemble des modules liés sans intervention manuelle.

### 4.3 Moteur Centralisé des Plans d'Action Unifiés (CAPA)
Afin d'éviter la prolifération de fichiers Excel disparates :
- Toute action corrective, préventive, recommandation d'audit, décision de revue de direction ou plan de traitement de risque converge vers **le Répertoire Unique des Actions du CRI SM**.
- Attributs normalisés de l'action : Identifiant unique, Origine (Audit, Risque, Non-Conformité, Contrôle, Amélioration), Processus concerné, Intitulé détaillé, Livrable attendu, Responsable de réalisation, Responsable de validation (vérificateur), Date d'échéance prévisionnelle, Statut d'avancement, Évaluation de l'efficacité à froid (post-réalisation).

### 4.4 Moteur de Workflows, Notifications et Relances Automatiques
- **Paramétrage No-Code / Low-Code :** Les circuits de validation sont configurables graphiquement.
- **Règles d'escalade :** En cas de non-respect d'une échéance (J-5 alerte préventive, J+0 alerte échéance, J+3 relance N+1 du porteur d'action, J+7 notification au Comité de Suivi).
- **Historique immuable :** Chaque étape de workflow génère un enregistrement inaltérable (Horodatage UTC, ID utilisateur, adresse IP, commentaire, état précédent, état nouveau).

---

## CHAPITRE 5 : ARCHITECTURE TECHNIQUE, SÉCURITÉ ET INTEROPÉRABILITÉ

### 5.1 Architecture Logicielle et Environnement d'Hébergement
- **Architecture Applicative :** Architecture n-tiers conteneurisée ou virtualisée, hautement disponible, découplée :
  - *Couche Présentation (Front-End) :* Interface Web moderne responsive (HTML5 / CSS3 / JavaScript framework sécurisé), accessible via tout navigateur moderne sans aucun plugin client.
  - *Couche Métier (Application Server) :* Moteur applicatif éditeur, services RESTful sécurisés.
  - *Couche Données (Data Layer) :* Système de Gestion de Base de Données Relationnelle (SGBDR) propriétaire ou supporté par l'éditeur (ex: Oracle Database Enterprise / Microsoft SQL Server Enterprise / PostgreSQL sous support éditeur entreprise certifié).
- **Hébergement :** Déploiement sur l'infrastructure sécurisée du CRI Souss-Massa (datacenter sur site ou Cloud privé souverain national hébergé au Maroc), garantissant une localisation exclusive des données sur le territoire national.

### 5.2 Conformité Sécurité : DNSSI (DGSSI Maroc) & OWASP Top 10
Le système applique de manière native l'ensemble des exigences de la Directive Nationale de la Sécurité des Systèmes d'Information :

```
+----------------------------------------------------------------------------------------------------+
|                         SOCLE DE SÉCURITÉ & CONFORMITÉ RÉGLEMENTAIRE (DGSSI / DNSSI)                |
+====================================================================================================+
| [1] CHIFFREMENT DES COMMUNICATIONS :                                                               |
|     - Protocole TLS 1.3 exclusif (TLS 1.0, 1.1 et 1.2 dépréciés désactivés).                       |
|     - Suites cryptographiques fortes (ECDHE-RSA-AES256-GCM-SHA384). HSTS activé (max-age=31536000)|
+----------------------------------------------------------------------------------------------------+
| [2] AUTHENTIFICATION FORTE MULTIFACTEUR (MFA) :                                                    |
|     - Obligatoire pour tous les profils Administrateurs et Utilisateurs à privilèges.              |
|     - Protocoles supportés : TOTP (RFC 6238 via Google/Microsoft Authenticator) et clés FIDO2.    |
|     - Verrouillage automatique des comptes après 5 tentatives infructueuses consécutives.          |
+----------------------------------------------------------------------------------------------------+
| [3] JOURNALISATION DES ÉVÉNEMENTS (LOGS & PISTE D'AUDIT) :                                         |
|     - Journalisation exhaustive : authentifications, modifications de droits, accès aux données,   |
|       créations/modifications/suppressions d'enregistrements.                                      |
|     - Format normalisé Syslog / CEF horodaté via NTP sécurisé.                                     |
|     - Rétention minimale légale de 12 mois dans un espace protégé en écriture seule (WORM).        |
+----------------------------------------------------------------------------------------------------+
| [4] RÉSISTANCE AUX CYBERATTAQUES (OWASP TOP 10) :                                                  |
|     - Protection stricte contre les injections SQL (Requêtes préparées / ORM strict).              |
|     - En-têtes HTTP de sécurité : Content-Security-Policy (CSP), X-Frame-Options (DENY),          |
|       X-Content-Type-Options (nosniff), Referrer-Policy, Permissions-Policy.                        |
|     - Protection CSRF native par jeton synchroniseur (Anti-CSRF Tokens).                          |
|     - Validation et désinfection rigoureuse de tous les champs en entrée (Input Validation).      |
+----------------------------------------------------------------------------------------------------+
| [5] STRATÉGIE DE SAUVEGARDE & CONTINUITÉ D'ACTIVITÉ (PRA / PCA) :                                 |
|     - Sauvegardes complètes quotidiennes automatisées à minuit (RPO < 1 heure, RTO < 4 heures).   |
|     - Chiffrement des sauvegardes au repos (AES-256).                                              |
|     - Sauvegarde déportée sur un second site physique conformément aux normes DGSSI.              |
+----------------------------------------------------------------------------------------------------+
```

### 5.3 Contrôles de Saisie et Intégrité des Données
- Contrôle strict des types de champs (dates, nombres, listes fermées, regex d'adresses emails ou numéros ICE/CIN).
- Interdiction d'enregistrer des fiches incomplètes pour les champs obligatoires déclarés au dictionnaire de données.
- Prévention native de la duplication des doublons (vérification d'unicité sur les intitulés de risques, références de procédures, codes d'actions).

### 5.4 Formats de Documents et Préservation Numérique (PDF/A)
- Tout document officiel généré par la plateforme (Fiche de processus, Rapport d'audit, Compte-rendu de revue de direction, Certificat de conformité) est automatiquement converti au format normé **PDF/A-1a ou PDF/A-2b** (ISO 19005), garantissant la pérennité de l'affichage visuel et l'accessibilité sur le long terme.
- Support de la signature électronique et du cachet électronique visible (2D-DOC / QR-code sécurisé) permettant de vérifier l'intégrité du document hors-système.

### 5.5 Interopérabilité Native avec le SAE VISIATIV
Le CRI Souss-Massa dispose d'un Système d'Archivage Électronique (SAE) fondé sur la solution **VISIATIV**. La plateforme E-Gouvernance s'interface de manière native avec cette solution selon l'architecture d'échange suivante :

```
+-----------------------------------------+                     +-----------------------------------------+
|    PLATEFORME E-GOUVERNANCE CRI SM      |                     |          SAE VISIATIV DU CRI SM         |
|  - Génération des pièces probantes      |                     |  - Coffre-fort numérique certifié       |
|  - Métadonnées documentaires unifiées   |                     |  - Politique de conservation légale     |
+--------------------+--------------------+                     +--------------------+--------------------+
                     |                                                               |
                     | 1. Requête REST / OAuth2 (TLS 1.3)                            |
                     | Payload JSON (Métadonnées) + Fichier PDF/A                    |
                     +-------------------------------------------------------------->|
                     |                                                               |
                     | 2. Contrôle de conformité et calcul d'empreinte (SHA-256)     |
                     |    Stockage immuable et attribution de l'Archival ID          |
                     |                                                               |
                     | 3. Réponse synchrone (Statut 201 Created + ID d'Archive SAE)  |
                     |<--------------------------------------------------------------+
                     |                                                               |
                     | 4. Scellement du lien et affichage du statut "Archivé SAE"    |
                     |    Accès en consultation directe via URL sécurisée / Token    |
                     +---------------------------------------------------------------+
```

#### Spécification du Connecteur VISIATIV :
1. **Protocole de communication :** API Web Services RESTful sécurisées via jetons porteurs (Tokens OAuth 2.0 / JWT) émis par l'autorité d'authentification du CRI SM.
2. **Métadonnées transmises obligatoires (Conformité Dublin Core & Métadonnées Métiers) :**
   - `Title` : Titre exact du document.
   - `Creator` : Identifiant de l'auteur / Validateur légal.
   - `Subject` : Processus de rattachement / Typologie (Audit, Procédure, Incident).
   - `Date` : Date exacte d'approbation et d'archivage.
   - `Type` : Type de flux (Procédure SMQ, Rapport GRC, PV COPIL, etc.).
   - `Identifier` : Référence unique interne de la plateforme.
   - `Hash` : Empreinte de hachage SHA-256 du document pour vérification d'intégrité.
   - `RetentionPeriod` : Durée de conservation (ex: 5 ans, 10 ans, conservation définitive).
3. **Traçabilité du transfert :** Si la passerelle SAE est temporairement indisponible, la plateforme stocke le document dans une file d'attente d'archivage asynchrone sécurisée (Message Broker / Queue transactionnelle) avec mécanisme de relance automatique (Retry) jusqu'à confirmation d'ingestion par VISIATIV.

---

## CHAPITRE 6 : STRATÉGIE DE RECETTE ET PLANS DE TESTS

### 6.1 Matrice des Niveaux de Recette
Pour garantir un niveau zéro défaut avant la mise en production, la démarche de validation contractuelle s'articule en 4 paliers :

| Palier de Recette | Objectif & Portée | Environnement | Acteurs Responsables |
| :--- | :--- | :--- | :--- |
| **FAT (Factory Acceptance Testing)** | Vérification usine des fonctionnalités natives et des configurations de base. | Environnement de Développement Titulaire | Équipe MOE Titulaire |
| **SAT (Site Acceptance Testing)** | Validation de l'installation sur l'infrastructure du CRI SM, connectivité réseau et base de données. | Environnement de Qualification CRI SM | MOE Titulaire & DSI CRI SM |
| **UAT (User Acceptance Testing)** | Recette fonctionnelle des processus métiers réels de bout en bout par les utilisateurs. | Environnement de Recette / Pré-prod | Équipe MOA, Pilotes SMQ & Métiers |
| **VST (Vérification de Sécurité)** | Pentest, revue de code, scan de vulnérabilités, conformité DNSSI / OWASP Top 10. | Environnement Isolé de Test | RSSI CRI SM & Expert Sécurité Externe |

### 6.2 Matrice Prévisionnelle des Scénarios de Tests Fonctionnels & Techniques (Échantillon représentatif)

| Réf. Test | Module Concerné | Description du Scénario | Résultat Attendu | Statut Prévisionnel |
| :---: | :---: | :--- | :--- | :---: |
| **ST-01** | Sécurité | Connexion au portail d'administration sans second facteur MFA. | Refus de connexion, exigence de saisie du jeton TOTP/FIDO2. | Conforme |
| **ST-02** | Sécurité | Tentative d'injection SQL dans le champ de recherche des risques. | Neutralisation immédiate par l'ORM, journalisation de la tentative de cyberattaque. | Conforme |
| **ST-03** | Référentiel | Modification de l'intitulé d'un processus dans le référentiel central. | Répercussion instantanée sur les risques, KPI et documents sans ré-indexation manuelle. | Conforme |
| **ST-04** | GRC - Risque | Création d'un risque avec évaluation $P=4, I=4$ (Criticité 16 = Élevé). | Déclenchement automatique de l'obligation de saisir un plan d'action et alerte au Risk Manager. | Conforme |
| **ST-05** | SMQ - Doc | Soumission d'une procédure qualité dans le circuit de validation. | Notification automatique au vérificateur puis à l'approbateur. Impossibilité pour le rédacteur d'approuver son propre document (ségrégation des tâches). | Conforme |
| **ST-06** | SMQ - Doc | Génération automatique de la fiche de procédure validée. | Fichier converti au format strict PDF/A-1a avec métadonnées incorporées. | Conforme |
| **ST-07** | Interopérabilité | Approbation finale d'un rapport d'audit interne. | Envoi synchrone de l'archive vers le SAE VISIATIV via API REST, retour de l'ID d'archivage VISIATIV scellé dans la fiche. | Conforme |
| **ST-08** | Moteur Action | Échéance d'une action de remédiation dépassée de 3 jours. | Déclenchement de la notification d'escalade au supérieur hiérarchique direct et marquage en rouge dans le dashboard. | Conforme |
| **ST-09** | GRC - Audit | Clôture d'une recommandation d'audit sans validation par l'auditeur. | Blocage du workflow : seule l'équipe audit peut acter de l'efficacité d'une action pour solder la recommandation. | Conforme |
| **ST-10** | Supervision | Coupure simulée du réseau entre la plateforme et le SAE VISIATIV lors d'un archivage. | Mise en file d'attente (file transactionnelle) sans perte de données, reprise et transfert automatique dès restauration du lien. | Conforme |

---

## CHAPITRE 7 : PLAN DE FORMATION PRÉVISIONNEL ET CONDUITE DU CHANGEMENT

### 7.1 Stratégie d'Accompagnement et Approche Pédagogique
Le succès du déploiement de la plateforme de E-Gouvernance repose sur l'appropriation rapide par les équipes du CRI Souss-Massa. La démarche pédagogique repose sur le principe de l'apprentissage par la pratique (**"Train the Trainers" / Formation-Action**), dispensée en présentiel dans les locaux du CRI SM à Agadir ou via classes virtuelles interactives.

### 7.2 Calendrier et Modules de Formation Prévisionnels

```
+---------------------------------------------------------------------------------------------------------+
|                                    DISPOSITIF GLOBAL DE FORMATION (CRI SM)                             |
+=========================================================================================================+
| MODULE 1 : ADMINISTRATEURS SYSTÈME & DSI (3 Jours - 18 Heures)                                          |
| - Architecture technique, gestion des rôles et habilitations RBAC/ABAC, politique MFA.                  |
| - Gestion des sauvegardes, supervision des journaux de logs (audit trail), supervision connecteur SAE.  |
| - Moteur de workflows : création et modification de circuits sans développement de code.                |
+---------------------------------------------------------------------------------------------------------+
| MODULE 2 : RESPONSABLES MÉTIERS GRC, AUDIT & RISK MANAGERS (3 Jours - 18 Heures)                        |
| - Administration fonctionnelle de la cartographie des risques et des indicateurs KRI.                   |
| - Paramétrage des matrices de contrôle interne et des campagnes d'auto-évaluation.                     |
| - Pilotage du cycle d'audit interne (du plan annuel aux fiches de recommandations et suivi des CAPA).  |
+---------------------------------------------------------------------------------------------------------+
| MODULE 3 : RESPONSABLES QUALITÉ & PILOTES DE PROCESSUS SMQ (3 Jours - 18 Heures)                        |
| - Gestion documentaire ISO 9001, gestion des cycles de vie et interfaçage SAE VISIATIV.                 |
| - Déclaration et traitement des non-conformités, réclamations clients et démarches 8D / 5P.            |
| - Définition, collecte et analyse des indicateurs KPI et préparation automatisée des Revues de Direction|
+---------------------------------------------------------------------------------------------------------+
| MODULE 4 : UTILISATEURS GÉNÉRAUX & AGENTS CRI SM (2 Sessions de 1 Jour - 6 Heures par groupe)           |
| - Prise en main de l'interface utilisateur, tableau de bord personnel "Mon Espace".                    |
| - Traitement des actions assignées, mise à jour des avancements et téléversement des pièces justificatives|
| - Consultation de la base documentaire unique et déclaration simple des incidents.                      |
+---------------------------------------------------------------------------------------------------------+
| MODULE 5 : TOP MANAGEMENT & DIRECTION GÉNÉRALE (0.5 Jour - 3 Heures)                                    |
| - Navigation dans les tableaux de bord décisionnels exécutifs et cartographies dynamiques.              |
| - Exploitation des reporting de conformité, d'audit et de performance globale du CRI SM.               |
+---------------------------------------------------------------------------------------------------------+
```

### 7.3 Livrables Pédagogiques et Documentation Fournie
À l'issue des sessions de formation, le titulaire remettra au CRI Souss-Massa un kit documentaire exhaustif :
1. **Guide d'Administration Système & Sécurité :** Procédures de supervision, gestion des comptes, sauvegardes et journalisation DNSSI.
2. **Guide Fonctionnel des Utilisateurs Référents (GRC / SMQ) :** Manuel exhaustif pas-à-pas avec captures d'écran scénarisées.
3. **Fiches Mémos Rapides ("Quick Reference Guides") :** Fiches synthétiques plastifiées de 2 pages par profil utilisateur.
4. **Vidéos Tutorielles Digitales :** Courtes capsules vidéo (3 à 5 minutes) hébergées sur le réseau interne du CRI SM, illustrant les actions courantes (ex: *Comment traiter une action*, *Comment déclarer une non-conformité*, *Comment valider un document*).

---

## CHAPITRE 8 : GESTION DES RISQUES DU PROJET ET FACTEURS CLÉS DE SUCCÈS

### 8.1 Matrice de Risques de Réalisation du Projet

| Risque Identifié | Gravité | Probabilité | Plan d'Atténuation & Mesures de Maîtrise |
| :--- | :---: | :---: | :--- |
| **Indisponibilité des référents métiers** lors des ateliers de cadrage détaillée (surcharge opérationnelle). | Élevée | Moyenne | Anticipation du calendrier des ateliers via le COSUIV avec convocation officielle 10 jours à l'avance et désignation de suppléants formés. |
| **Complexité d'interopérabilité avec le SAE VISIATIV** (formats de métadonnées ou versions d'API). | Élevée | Faible | Implication dès la Phase 1 de l'intégrateur VISIATIV du CRI SM et mise à disposition d'un environnement de bac à sable (Sandbox) dès J35. |
| **Résistance au changement des utilisateurs** face à l'abandon des anciens outils bureautiques. | Moyenne | Élevée | Ateliers de co-conception UX, formations pragmatiques orientées bénéfice usager, et parrainage fort de la Direction Générale. |
| **Non-conformité potentielle lors de l'audit de sécurité DNSSI**. | Majeure | Très Faible | Prise en compte dès l'architecture des exigences DGSSI (TLS 1.3, MFA, durcissement OS/SGBD, revue de code continue) et pré-audit interne à J130. |

### 8.2 Conditions Préalables & Engagements Réciproques
- **Engagements du CRI Souss-Massa :**
  - Mise à disposition des environnements serveurs cibles (ou accès Cloud souverain) à J30.
  - Validation des livrables de chaque jalon dans un délai contractuel de 10 jours ouvrés.
  - Mobilisation des équipes métiers lors des ateliers de conception détaillée (Phase 2).
- **Engagements du Titulaire :**
  - Respect scrupuleux des délais et maintien de la même équipe d'experts seniors tout au long des 180 jours.
  - Garantie de bon fonctionnement et d'assistance technique pendant 12 mois suivant la recette définitive.
  - Transfert complet de compétences à l'équipe informatique et aux administrateurs fonctionnels du CRI SM.

---

## CONCLUSION ET PROCHAINES ÉTAPES IMMÉDIATES

La Phase 1 a permis de fixer l'ensemble des fondations conceptuelles, méthodologiques et techniques du projet de mise en place de la plateforme intégrée de E-Gouvernance du CRI Souss-Massa.

Dès validation du présent **Rapport de Cadrage** par le Comité de Suivi et le Comité de Pilotage :
1. Signature formelle du **Procès-Verbal de Recette de la Phase 1 (Jalon J1)** ;
2. Lancement immédiat de la **Phase 2 : Conception Fonctionnelle Détaillée & Ateliers Métiers (35 jours)** ;
3. Ouverture des ateliers de travail spécifiques pour chaque processus métier et mise en place du bac à sable technique d'interfaçage avec le SAE VISIATIV.

---
*Fait à Agadir, pour valoir ce que de droit.*  
**Pour le Centre Régional d'Investissement Souss-Massa (CRI SM) :**  
- Le Chef de Projet MOA  
- Le Directeur Général / Président du COPIL  

**Pour le Groupement / Titulaire du Marché :**  
- L'Architecte Logiciel Senior  
- Le Directeur de Projet Titulaire  

