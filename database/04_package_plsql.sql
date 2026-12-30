-- Package PL/SQL PKG_TICTAX (TICTAX_ADMIN)

PROMPT
PROMPT ===== 04. Package PKG_TICTAX =====

-- AUTHID CURRENT_USER : on garde les droits de l'utilisateur connecté
CREATE OR REPLACE PACKAGE pkg_tictax AUTHID CURRENT_USER AS

  PROCEDURE ajouter_compte (
    p_nom           IN VARCHAR2,
    p_type          IN VARCHAR2,
    p_solde_initial IN NUMBER
  );

  PROCEDURE ajouter_transaction (
    p_id_compte    IN NUMBER,
    p_id_categorie IN NUMBER,
    p_montant      IN NUMBER,
    p_type_op      IN VARCHAR2,
    p_description  IN VARCHAR2
  );

  PROCEDURE definir_budget (
    p_id_categorie IN NUMBER,
    p_mois         IN NUMBER,
    p_annee        IN NUMBER,
    p_montant_max  IN NUMBER
  );

  FUNCTION get_solde_compte (p_id_compte IN NUMBER) RETURN NUMBER;

  FUNCTION get_total_depenses_mois (
    p_id_categorie IN NUMBER,
    p_mois         IN NUMBER,
    p_annee        IN NUMBER
  ) RETURN NUMBER;

END pkg_tictax;
/

CREATE OR REPLACE PACKAGE BODY pkg_tictax AS

  PROCEDURE ajouter_compte (
    p_nom           IN VARCHAR2,
    p_type          IN VARCHAR2,
    p_solde_initial IN NUMBER
  ) IS
  BEGIN
    IF p_solde_initial IS NULL OR p_solde_initial < 0 THEN
      RAISE_APPLICATION_ERROR(-20001, 'Le solde initial doit être positif ou nul.');
    END IF;

    INSERT INTO comptes (nom_compte, type_compte, solde)
    VALUES (p_nom, UPPER(p_type), p_solde_initial);

    DBMS_OUTPUT.PUT_LINE('Compte créé : ' || p_nom);
  EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
      RAISE_APPLICATION_ERROR(-20005, 'Le compte "' || p_nom || '" existe déjà.');
    WHEN OTHERS THEN
      RAISE;
  END ajouter_compte;

  -- le solde est mis à jour par le trigger
  PROCEDURE ajouter_transaction (
    p_id_compte    IN NUMBER,
    p_id_categorie IN NUMBER,
    p_montant      IN NUMBER,
    p_type_op      IN VARCHAR2,
    p_description  IN VARCHAR2
  ) IS
    v_nb NUMBER;
  BEGIN
    IF p_montant IS NULL OR p_montant <= 0 THEN
      RAISE_APPLICATION_ERROR(-20001, 'Le montant doit être strictement positif.');
    END IF;

    SELECT COUNT(*) INTO v_nb FROM comptes WHERE id_compte = p_id_compte;
    IF v_nb = 0 THEN
      RAISE_APPLICATION_ERROR(-20003, 'Compte inconnu : ' || p_id_compte);
    END IF;

    SELECT COUNT(*) INTO v_nb FROM categories WHERE id_categorie = p_id_categorie;
    IF v_nb = 0 THEN
      RAISE_APPLICATION_ERROR(-20004, 'Catégorie inconnue : ' || p_id_categorie);
    END IF;

    INSERT INTO transactions (id_compte, id_categorie, montant, type_op, description)
    VALUES (p_id_compte, p_id_categorie, p_montant, UPPER(p_type_op), p_description);

    DBMS_OUTPUT.PUT_LINE('Transaction ajoutée : ' || p_description || ' (' || p_montant || ' MAD)');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE;
  END ajouter_transaction;

  PROCEDURE definir_budget (
    p_id_categorie IN NUMBER,
    p_mois         IN NUMBER,
    p_annee        IN NUMBER,
    p_montant_max  IN NUMBER
  ) IS
    v_type categories.type_categorie%TYPE;
  BEGIN
    IF p_montant_max IS NULL OR p_montant_max <= 0 THEN
      RAISE_APPLICATION_ERROR(-20001, 'Le montant maximum doit être strictement positif.');
    END IF;

    BEGIN
      SELECT type_categorie INTO v_type
        FROM categories
       WHERE id_categorie = p_id_categorie;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20004, 'Catégorie inconnue : ' || p_id_categorie);
    END;

    IF v_type <> 'DEPENSE' THEN
      RAISE_APPLICATION_ERROR(-20005, 'Un budget ne peut concerner qu''une catégorie de dépenses.');
    END IF;

    INSERT INTO budgets (id_categorie, mois, annee, montant_max)
    VALUES (p_id_categorie, p_mois, p_annee, p_montant_max);

    DBMS_OUTPUT.PUT_LINE('Budget défini pour ' || p_mois || '/' || p_annee || ' : ' || p_montant_max || ' MAD');
  EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
      RAISE_APPLICATION_ERROR(-20005, 'Un budget existe déjà pour cette catégorie et ce mois.');
    WHEN OTHERS THEN
      RAISE;
  END definir_budget;

  FUNCTION get_solde_compte (p_id_compte IN NUMBER) RETURN NUMBER IS
    v_solde comptes.solde%TYPE;
  BEGIN
    SELECT solde INTO v_solde
      FROM comptes
     WHERE id_compte = p_id_compte;
    RETURN v_solde;
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      RAISE_APPLICATION_ERROR(-20003, 'Compte inconnu : ' || p_id_compte);
  END get_solde_compte;

  FUNCTION get_total_depenses_mois (
    p_id_categorie IN NUMBER,
    p_mois         IN NUMBER,
    p_annee        IN NUMBER
  ) RETURN NUMBER IS
    v_total NUMBER;
  BEGIN
    SELECT NVL(SUM(montant), 0) INTO v_total
      FROM transactions
     WHERE id_categorie = p_id_categorie
       AND type_op = 'DEPENSE'
       AND EXTRACT(MONTH FROM date_op) = p_mois
       AND EXTRACT(YEAR  FROM date_op) = p_annee;
    RETURN v_total;
  END get_total_depenses_mois;

END pkg_tictax;
/

SHOW ERRORS PACKAGE pkg_tictax
SHOW ERRORS PACKAGE BODY pkg_tictax

GRANT EXECUTE ON pkg_tictax TO user_lecture;
GRANT EXECUTE ON pkg_tictax TO user_saisie;
GRANT EXECUTE ON pkg_tictax TO user_gestion;

SELECT object_name, object_type, status
  FROM user_objects
 WHERE object_name = 'PKG_TICTAX';
