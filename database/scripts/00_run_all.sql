-- ============================================================
-- 00_run_all.sql : script maître du projet TIC-TAX
-- Module : Base de données avancées sous Oracle (Oracle 21c XE)
-- SupMTI Oujda - CISI4 - Prof. El Hassane LAAJI
-- ------------------------------------------------------------
-- Exécute les scripts 01 à 06 dans l'ordre et enregistre
-- tout le résultat dans tictax_execution.log.
--
-- Lancement, depuis le dossier scripts :
--   sqlplus -S /nolog @00_run_all.sql <mot_de_passe_SYS>
-- ============================================================

DEFINE mdp_sys = '&1'

SET DEFINE ON
SET SERVEROUTPUT ON
SET LINESIZE 160
SET PAGESIZE 100
WHENEVER SQLERROR CONTINUE

SPOOL tictax_execution.log

PROMPT
PROMPT ===== TIC-TAX : exécution complète des scripts 01 à 06 =====

-- Connexion en SYSDBA, puis passage dans la PDB XEPDB1
CONNECT sys/&mdp_sys.@localhost:1521/XE AS SYSDBA
ALTER SESSION SET CONTAINER = XEPDB1;
SHOW CON_NAME

@@01_admin_setup.sql

-- Les étapes suivantes sont réalisées par l'administrateur TICTAX_ADMIN
CONNECT tictax_admin/TicTax_Admin#2026@localhost:1521/XEPDB1

@@02_schema_tables.sql
@@03_users_privileges.sql
@@04_package_plsql.sql
@@05_triggers_audit.sql
@@06_tests.sql

-- Contrôle final : aucun objet ne doit être invalide
CONNECT tictax_admin/TicTax_Admin#2026@localhost:1521/XEPDB1
PROMPT
PROMPT ===== Contrôle final : objets du schéma TICTAX_ADMIN =====
COLUMN object_name FORMAT A28
COLUMN object_type FORMAT A16
SELECT object_type, object_name, status
  FROM user_objects
 ORDER BY object_type, object_name;

SELECT COUNT(*) AS objets_invalides
  FROM user_objects
 WHERE status <> 'VALID';

SPOOL OFF
EXIT
