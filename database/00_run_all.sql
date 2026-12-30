-- Lance tous les scripts dans l'ordre (il faut donner le mot de passe de SYS)

DEFINE mdp_sys = '&1'

SET DEFINE ON
SET SERVEROUTPUT ON
SET LINESIZE 160
SET PAGESIZE 100
WHENEVER SQLERROR CONTINUE

SPOOL tictax_execution.log

PROMPT
PROMPT ===== TIC-TAX : exécution complète des scripts 01 à 06 =====

CONNECT sys/&mdp_sys.@localhost:1521/XE AS SYSDBA
ALTER SESSION SET CONTAINER = XEPDB1;
SHOW CON_NAME

@@01_admin_setup.sql

CONNECT tictax_admin/TicTax_Admin#2026@localhost:1521/XEPDB1

@@02_schema_tables.sql
@@03_users_privileges.sql
@@04_package_plsql.sql
@@05_triggers_audit.sql
@@06_tests.sql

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
