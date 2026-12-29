-- ============================================================
-- 01_admin_setup.sql
-- Étape 2 du sujet : création de l'utilisateur administrateur
-- ------------------------------------------------------------
-- Exécuté par SYS dans la PDB XEPDB1.
-- TICTAX_ADMIN pourra créer les tables, le package, les
-- déclencheurs, et gérer les autres utilisateurs.
-- ============================================================

PROMPT
PROMPT ===== 01. Création de l'administrateur TICTAX_ADMIN =====

-- Suppression des anciens comptes pour pouvoir relancer le projet
BEGIN
  FOR u IN (SELECT username FROM dba_users
             WHERE username IN ('TICTAX_ADMIN', 'USER_LECTURE', 'USER_SAISIE', 'USER_GESTION',
                                'TICTAX_OPERATEUR', 'TICTAX_COMPTABLE', 'TICTAX_ANALYSTE')) LOOP
    EXECUTE IMMEDIATE 'DROP USER ' || u.username || ' CASCADE';
  END LOOP;

  FOR s IN (SELECT synonym_name FROM dba_synonyms
             WHERE owner = 'PUBLIC'
               AND synonym_name IN ('COMPTES', 'CATEGORIES', 'TRANSACTIONS', 'BUDGETS', 'PKG_TICTAX')) LOOP
    EXECUTE IMMEDIATE 'DROP PUBLIC SYNONYM ' || s.synonym_name;
  END LOOP;
END;
/

-- Création de l'administrateur dans le tablespace USERS de la PDB
CREATE USER tictax_admin IDENTIFIED BY "TicTax_Admin#2026"
  DEFAULT TABLESPACE users
  TEMPORARY TABLESPACE temp
  QUOTA UNLIMITED ON users;

-- Droit de connexion (avec ADMIN OPTION pour le donner aux autres utilisateurs)
GRANT CREATE SESSION TO tictax_admin WITH ADMIN OPTION;

-- Droits pour créer les objets de la base
GRANT CREATE TABLE    TO tictax_admin;
GRANT CREATE SEQUENCE TO tictax_admin;
GRANT CREATE PROCEDURE TO tictax_admin;
GRANT CREATE TRIGGER  TO tictax_admin;
GRANT CREATE PUBLIC SYNONYM TO tictax_admin;
GRANT DROP PUBLIC SYNONYM   TO tictax_admin;

-- Droits pour gérer les autres utilisateurs
GRANT CREATE USER TO tictax_admin;
GRANT ALTER USER  TO tictax_admin;
GRANT DROP USER   TO tictax_admin;

-- Droit de consulter le dictionnaire (liste des utilisateurs, privilèges...)
GRANT SELECT ANY DICTIONARY TO tictax_admin;

-- Vérification des privilèges obtenus
COLUMN privilege FORMAT A25
SELECT privilege
  FROM dba_sys_privs
 WHERE grantee = 'TICTAX_ADMIN'
 ORDER BY privilege;
