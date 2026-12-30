# TIC-TAX

Projet du module Base de données avancées sous Oracle (SupMTI Oujda, CISI4), encadré par le Prof. El Hassane LAAJI.

Réalisé par EL MOUSSAOUI Mohammed et NABIL BOUCHNAIF.

TIC-TAX permet de gérer des comptes, des revenus, des dépenses et des budgets mensuels. Les données sont stockées dans Oracle 21c XE et on peut les consulter et les modifier depuis une petite application web faite avec Next.js.

## Contenu

- `Rapport_Projet_Oracle_21c_TICTAX.pdf` et `.docx` : le rapport du projet
- `database/` : les scripts SQL, les diagrammes et le journal d'exécution
- `app/` : l'application web

## Base de données

Il faut avoir Oracle 21c XE installé (base `XEPDB1`, port 1521).

Dans SQL Developer, exécuter les scripts avec F5 dans cet ordre :

1. `01_admin_setup.sql` : avec SYS AS SYSDBA
2. `02_schema_tables.sql` : avec TICTAX_ADMIN
3. `03_users_privileges.sql` : avec TICTAX_ADMIN
4. `04_package_plsql.sql` : avec TICTAX_ADMIN
5. `05_triggers_audit.sql` : avec TICTAX_ADMIN
6. `06_tests.sql` : avec TICTAX_ADMIN

Pour l'étape 1, la connexion SYS doit être sur `XEPDB1`. Si elle est sur `XE`, lancer d'abord `ALTER SESSION SET CONTAINER = XEPDB1;`.

On peut aussi tout lancer d'un coup avec SQL*Plus, depuis le dossier `database` :

```bash
sqlplus -S /nolog @00_run_all.sql mot_de_passe_SYS
```

Attention : le premier script supprime les utilisateurs TIC-TAX s'ils existent déjà, avec toutes leurs données.

## Application web

Il faut Node.js. Depuis la racine du projet :

```bash
cd app
npm install
npm run dev
```

Puis ouvrir http://127.0.0.1:3000.

Par défaut, l'application se connecte à `127.0.0.1:1521/XEPDB1`. Pour changer d'adresse, copier `app/.env.example` vers `app/.env.local` et modifier `ORACLE_CONNECT`.

## Utilisateurs de test

| Utilisateur | Mot de passe | Droits |
|---|---|---|
| USER_LECTURE | Lecture#2026 | Consultation |
| USER_SAISIE | Saisie#2026 | Consultation et ajout de transactions |
| USER_GESTION | Gestion#2026 | Gestion des données et consultation de l'audit des données |
| TICTAX_ADMIN | TicTax_Admin#2026 | Administrateur |
