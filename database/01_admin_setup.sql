-- Création de l'administrateur, à lancer avec SYS dans XEPDB1

PROMPT
PROMPT ===== 01. Création de l'administrateur TICTAX_ADMIN =====

-- attention, ça supprime les anciens comptes et leurs données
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

CREATE USER tictax_admin IDENTIFIED BY "TicTax_Admin#2026"
  DEFAULT TABLESPACE users
  TEMPORARY TABLESPACE temp
  QUOTA UNLIMITED ON users;

-- il faut ADMIN OPTION pour pouvoir donner la connexion aux autres users
GRANT CREATE SESSION TO tictax_admin WITH ADMIN OPTION;

GRANT CREATE TABLE    TO tictax_admin;
GRANT CREATE SEQUENCE TO tictax_admin;
GRANT CREATE PROCEDURE TO tictax_admin;
GRANT CREATE TRIGGER  TO tictax_admin;
GRANT CREATE PUBLIC SYNONYM TO tictax_admin;
GRANT DROP PUBLIC SYNONYM   TO tictax_admin;

GRANT CREATE USER TO tictax_admin;
GRANT ALTER USER  TO tictax_admin;
GRANT DROP USER   TO tictax_admin;

GRANT SELECT ANY DICTIONARY TO tictax_admin;

COLUMN privilege FORMAT A25
SELECT privilege
  FROM dba_sys_privs
 WHERE grantee = 'TICTAX_ADMIN'
 ORDER BY privilege;
