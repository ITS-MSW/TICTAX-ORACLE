-- ============================================================
-- 03_users_privileges.sql
-- Étape 3 du sujet : trois utilisateurs restreints
-- ------------------------------------------------------------
-- Exécuté par TICTAX_ADMIN.
-- Les trois utilisateurs peuvent se connecter et faire
-- uniquement des opérations DML (SELECT, INSERT, UPDATE, DELETE).
-- Ils n'ont aucun droit DDL (CREATE, ALTER, DROP).
-- ============================================================

PROMPT
PROMPT ===== 03. Création des trois utilisateurs restreints =====

CREATE USER user_lecture IDENTIFIED BY "Lecture#2026";
CREATE USER user_saisie  IDENTIFIED BY "Saisie#2026";
CREATE USER user_gestion IDENTIFIED BY "Gestion#2026";

-- Seul droit système accordé : la connexion
GRANT CREATE SESSION TO user_lecture;
GRANT CREATE SESSION TO user_saisie;
GRANT CREATE SESSION TO user_gestion;

-- USER_LECTURE : consultation uniquement
GRANT SELECT ON comptes      TO user_lecture;
GRANT SELECT ON categories   TO user_lecture;
GRANT SELECT ON transactions TO user_lecture;
GRANT SELECT ON budgets      TO user_lecture;

-- USER_SAISIE : saisie des transactions
GRANT SELECT         ON comptes      TO user_saisie;
GRANT SELECT         ON categories   TO user_saisie;
GRANT SELECT, INSERT ON transactions TO user_saisie;
GRANT SELECT         ON budgets      TO user_saisie;

-- USER_GESTION : gestion complète des données des 4 tables
GRANT SELECT, INSERT, UPDATE, DELETE ON comptes      TO user_gestion;
GRANT SELECT, INSERT, UPDATE, DELETE ON categories   TO user_gestion;
GRANT SELECT, INSERT, UPDATE, DELETE ON transactions TO user_gestion;
GRANT SELECT, INSERT, UPDATE, DELETE ON budgets      TO user_gestion;

-- Synonymes publics : les utilisateurs écrivent simplement
-- "SELECT * FROM comptes" sans préfixe
CREATE PUBLIC SYNONYM comptes      FOR tictax_admin.comptes;
CREATE PUBLIC SYNONYM categories   FOR tictax_admin.categories;
CREATE PUBLIC SYNONYM transactions FOR tictax_admin.transactions;
CREATE PUBLIC SYNONYM budgets      FOR tictax_admin.budgets;
CREATE PUBLIC SYNONYM pkg_tictax   FOR tictax_admin.pkg_tictax;

-- Vérification : privilèges système des trois utilisateurs
COLUMN grantee FORMAT A15
SELECT grantee, privilege
  FROM dba_sys_privs
 WHERE grantee IN ('USER_LECTURE', 'USER_SAISIE', 'USER_GESTION')
 ORDER BY grantee;

-- Vérification : droits sur les tables
COLUMN table_name FORMAT A15
SELECT grantee, table_name, privilege
  FROM dba_tab_privs
 WHERE grantee IN ('USER_LECTURE', 'USER_SAISIE', 'USER_GESTION')
 ORDER BY grantee, table_name, privilege;
