-- ============================================================
-- 06_tests.sql
-- Données de démonstration et tests
-- ------------------------------------------------------------
-- T1. Données de démonstration
-- T2. Appels du package et vérification des soldes
-- T3. Gestion des exceptions
-- T4. Droits DML des trois utilisateurs
-- T5. Refus des ordres DDL (ORA-01031)
-- T6. Consultation des tables d'audit
-- ============================================================

SET SERVEROUTPUT ON
WHENEVER SQLERROR CONTINUE

-- ============================================================
PROMPT
PROMPT ===== T1. Données de démonstration (TICTAX_ADMIN) =====
-- ============================================================
CONNECT tictax_admin/TicTax_Admin#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON

BEGIN
  pkg_tictax.ajouter_compte('Compte courant', 'COURANT', 5000);
  pkg_tictax.ajouter_compte('Épargne',        'EPARGNE', 2000);
  pkg_tictax.ajouter_compte('Espèces',        'ESPECES',  500);
END;
/

INSERT INTO categories (nom_categorie, type_categorie) VALUES ('Salaire',      'REVENU');
INSERT INTO categories (nom_categorie, type_categorie) VALUES ('Freelance',    'REVENU');
INSERT INTO categories (nom_categorie, type_categorie) VALUES ('Alimentation', 'DEPENSE');
INSERT INTO categories (nom_categorie, type_categorie) VALUES ('Transport',    'DEPENSE');

BEGIN
  pkg_tictax.definir_budget(3, 12, 2026, 1500);
  pkg_tictax.definir_budget(4, 12, 2026,  400);
END;
/
COMMIT;

SELECT id_compte, nom_compte, type_compte, solde FROM comptes ORDER BY id_compte;
SELECT id_categorie, nom_categorie, type_categorie FROM categories ORDER BY id_categorie;

-- ============================================================
PROMPT
PROMPT ===== T2. Transactions et mise à jour des soldes =====
-- ============================================================
BEGIN
  pkg_tictax.ajouter_transaction(1, 1, 8000, 'REVENU',  'Salaire de décembre');
  pkg_tictax.ajouter_transaction(1, 3,  650, 'DEPENSE', 'Courses');
  pkg_tictax.ajouter_transaction(1, 4,  120, 'DEPENSE', 'Taxi');
  pkg_tictax.ajouter_transaction(2, 2, 1500, 'REVENU',  'Projet freelance');
END;
/
COMMIT;

-- Solde attendu : courant 12230, épargne 3500, espèces 500
SELECT id_compte, nom_compte, solde FROM comptes ORDER BY id_compte;

PROMPT --- Fonctions du package
SELECT pkg_tictax.get_solde_compte(1) AS solde_compte_courant,
       pkg_tictax.get_total_depenses_mois(3, 12, 2026) AS depenses_alimentation,
       pkg_tictax.get_total_depenses_mois(4, 12, 2026) AS depenses_transport
  FROM dual;

-- ============================================================
PROMPT
PROMPT ===== T3. Gestion des exceptions =====
-- ============================================================
PROMPT --- Montant négatif (ORA-20001)
BEGIN
  pkg_tictax.ajouter_transaction(1, 3, -50, 'DEPENSE', 'Montant négatif');
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- Compte inconnu (ORA-20003)
BEGIN
  pkg_tictax.ajouter_transaction(99, 3, 50, 'DEPENSE', 'Compte inconnu');
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- Catégorie inconnue (ORA-20004)
BEGIN
  pkg_tictax.ajouter_transaction(1, 99, 50, 'DEPENSE', 'Catégorie inconnue');
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- Solde insuffisant (ORA-20002, déclencheur)
BEGIN
  pkg_tictax.ajouter_transaction(3, 3, 900, 'DEPENSE', 'Dépense trop grande');
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/
ROLLBACK;

PROMPT --- Compte en double (DUP_VAL_ON_INDEX -> ORA-20005)
BEGIN
  pkg_tictax.ajouter_compte('Épargne', 'EPARGNE', 100);
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- Budget sur une catégorie de revenus (ORA-20005)
BEGIN
  pkg_tictax.definir_budget(1, 12, 2026, 1000);
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- Budget en double (DUP_VAL_ON_INDEX -> ORA-20005)
BEGIN
  pkg_tictax.definir_budget(3, 12, 2026, 2000);
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- Fonction sur un compte inconnu (NO_DATA_FOUND -> ORA-20003)
SELECT pkg_tictax.get_solde_compte(99) FROM dual;

PROMPT --- Les soldes n'ont pas changé après les erreurs
SELECT id_compte, nom_compte, solde FROM comptes ORDER BY id_compte;

-- ============================================================
PROMPT
PROMPT ===== T4. Droits DML des trois utilisateurs =====
-- ============================================================
PROMPT --- USER_LECTURE : lecture autorisée
CONNECT user_lecture/Lecture#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
SELECT id_compte, nom_compte, solde FROM comptes ORDER BY id_compte;
SELECT pkg_tictax.get_solde_compte(2) AS solde_epargne FROM dual;

PROMPT --- USER_LECTURE : insertion interdite (ORA-01031 attendu)
INSERT INTO transactions (id_compte, id_categorie, montant, type_op, description)
VALUES (1, 3, 30, 'DEPENSE', 'Interdit');

PROMPT --- USER_LECTURE : écriture via le package interdite (ORA-01031 attendu)
BEGIN
  pkg_tictax.ajouter_transaction(1, 3, 30, 'DEPENSE', 'Interdit via package');
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur interceptée : ' || SQLERRM);
END;
/

PROMPT --- USER_SAISIE : insertion autorisée
CONNECT user_saisie/Saisie#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
INSERT INTO transactions (id_compte, id_categorie, montant, type_op, description)
VALUES (1, 3, 200, 'DEPENSE', 'Courses de la semaine');
COMMIT;
SELECT id_compte, nom_compte, solde FROM comptes ORDER BY id_compte;

PROMPT --- USER_SAISIE : modification interdite (ORA-01031 attendu)
UPDATE transactions SET montant = 1 WHERE description = 'Taxi';

PROMPT --- USER_GESTION : modification et suppression autorisées
CONNECT user_gestion/Gestion#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
UPDATE categories SET nom_categorie = 'Transport et taxi' WHERE id_categorie = 4;
INSERT INTO categories (nom_categorie, type_categorie) VALUES ('Loisirs', 'DEPENSE');
DELETE FROM categories WHERE nom_categorie = 'Loisirs';
UPDATE budgets SET montant_max = 1600 WHERE id_categorie = 3;
COMMIT;
SELECT id_categorie, nom_categorie, type_categorie FROM categories ORDER BY id_categorie;
SELECT id_budget, id_categorie, mois, annee, montant_max FROM budgets ORDER BY id_budget;

-- ============================================================
PROMPT
PROMPT ===== T5. Ordres DDL refusés pour les trois utilisateurs =====
-- ============================================================
PROMPT --- USER_LECTURE
CONNECT user_lecture/Lecture#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
CREATE TABLE test_ddl (id NUMBER);
CREATE VIEW v_test AS SELECT * FROM comptes;
ALTER TABLE tictax_admin.comptes ADD colonne_test NUMBER;
DROP TABLE tictax_admin.comptes;

PROMPT --- USER_SAISIE
CONNECT user_saisie/Saisie#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
CREATE TABLE test_ddl (id NUMBER);
CREATE SEQUENCE seq_test;
ALTER TABLE tictax_admin.transactions ADD colonne_test NUMBER;
DROP TABLE tictax_admin.transactions;

PROMPT --- USER_GESTION
CONNECT user_gestion/Gestion#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
CREATE TABLE test_ddl (id NUMBER);
ALTER TABLE tictax_admin.budgets ADD colonne_test NUMBER;
DROP TABLE tictax_admin.budgets;
CREATE USER pirate IDENTIFIED BY "Pirate#2026";

-- ============================================================
PROMPT
PROMPT ===== T6. Consultation des tables d'audit =====
-- ============================================================
CONNECT tictax_admin/TicTax_Admin#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON

PROMPT --- Modification de structure par l'administrateur (autorisée)
CREATE INDEX idx_trans_date ON transactions (date_op);
DROP INDEX idx_trans_date;

PROMPT --- AUDIT_DONNEES
COLUMN details FORMAT A45
COLUMN utilisateur FORMAT A15
SELECT id_audit, nom_table, operation, utilisateur,
       TO_CHAR(date_action, 'DD/MM/YYYY HH24:MI') AS date_action, details
  FROM audit_donnees
 ORDER BY id_audit;

PROMPT --- Audit des données vu par USER_GESTION
CONNECT user_gestion/Gestion#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
SELECT COUNT(*) AS nb_lignes_audit FROM tictax_admin.audit_donnees;

PROMPT --- AUDIT_STRUCTURE
COLUMN operation FORMAT A12
COLUMN type_objet FORMAT A12
COLUMN nom_objet FORMAT A25
CONNECT tictax_admin/TicTax_Admin#2026@localhost:1521/XEPDB1
SET SERVEROUTPUT ON
SELECT id_audit, operation, type_objet, nom_objet, utilisateur,
       TO_CHAR(date_action, 'DD/MM/YYYY HH24:MI') AS date_action
  FROM audit_structure
 ORDER BY id_audit;

PROMPT
PROMPT ===== Fin des tests =====
