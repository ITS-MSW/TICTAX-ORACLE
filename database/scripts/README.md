# TIC-TAX — Projet Oracle 21c XE

Module : Base de données avancées sous Oracle (Oracle 21c XE)
SupMTI Oujda — Filière CISI4 — Prof. El Hassane LAAJI
Réalisé par : EL MOUSSAOUI Mohammed

## Présentation

TIC-TAX est une application de gestion de finances personnelles.
Ce projet en propose une version simplifiée sous Oracle 21c XE :

- 4 tables métier : COMPTES, CATEGORIES, TRANSACTIONS, BUDGETS
- 2 tables d'audit : AUDIT_DONNEES (modifications des données) et AUDIT_STRUCTURE (modifications de la structure)
- 1 administrateur : TICTAX_ADMIN
- 3 utilisateurs restreints, sans aucun droit DDL :
  - USER_LECTURE : lecture seule
  - USER_SAISIE : saisie des transactions
  - USER_GESTION : gestion complète des données et lecture de l'audit des données
- 1 package PL/SQL PKG_TICTAX : 3 procédures et 2 fonctions, avec gestion des exceptions.
  Le package est créé avec AUTHID CURRENT_USER : il s'exécute avec les droits de l'utilisateur connecté.
- 4 déclencheurs : mise à jour du solde, audit des données, audit de la structure

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| 00_run_all.sql | Script maître : exécute les scripts 01 à 06 et produit le journal |
| 01_admin_setup.sql | Supprime les anciens comptes, crée TICTAX_ADMIN (exécuté par SYS dans XEPDB1) |
| 02_schema_tables.sql | Crée les 4 tables métier |
| 03_users_privileges.sql | Crée les 3 utilisateurs, accorde les droits DML et crée les synonymes publics |
| 04_package_plsql.sql | Crée le package PKG_TICTAX et accorde EXECUTE |
| 05_triggers_audit.sql | Crée les tables d'audit et les 4 déclencheurs |
| 06_tests.sql | Données de démonstration et tests (package, exceptions, droits, audit) |
| tictax_execution.log | Journal de l'exécution complète sur Oracle 21c XE |

## Exécution

Depuis ce dossier, avec SQL*Plus et le mot de passe de SYS :

```
sqlplus -S /nolog @00_run_all.sql <mot_de_passe_SYS>
```

Le script 01 supprime les anciens utilisateurs : le projet peut être relancé autant de fois que nécessaire.

## Comptes

| Utilisateur | Mot de passe | Connexion |
|---|---|---|
| TICTAX_ADMIN | TicTax_Admin#2026 | XEPDB1 |
| USER_LECTURE | Lecture#2026 | XEPDB1 |
| USER_SAISIE | Saisie#2026 | XEPDB1 |
| USER_GESTION | Gestion#2026 | XEPDB1 |

## Résultat attendu

- Aucune erreur de compilation.
- OBJETS_INVALIDES = 0 à la fin du journal.
- Les soldes après les transactions de démonstration : Compte courant 12230, Épargne 3500, Espèces 500.
- Les erreurs métier sont interceptées : ORA-20001 à ORA-20005.
- Tout ordre DDL ou DML non autorisé des 3 utilisateurs est refusé avec ORA-01031.
- Les tables AUDIT_DONNEES et AUDIT_STRUCTURE contiennent la trace des opérations.
