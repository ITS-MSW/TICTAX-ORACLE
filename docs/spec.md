# Spécification TIC-TAX

Application web locale au-dessus du projet Oracle 21c XE. L'utilisateur se connecte avec un compte Oracle. Chaque page ouvre une session avec ce compte, donc les droits et l'audit Oracle s'appliquent.

## Écrans

- **Connexion** : utilisateur + mot de passe Oracle. Un compte de démonstration remplit le formulaire.
- **Comptes** : liste, soldes (`get_solde_compte`) et total. Création via `ajouter_compte` si le compte a le droit.
- **Transactions** : liste. Ajout via `ajouter_transaction` pour USER_SAISIE, USER_GESTION, TICTAX_ADMIN. Le type d'opération suit la catégorie choisie.
- **Budgets** : liste, dépenses du mois (`get_total_depenses_mois`) et barre d'utilisation. Création via `definir_budget` pour USER_GESTION et TICTAX_ADMIN.
- **Audit** : lecture de `AUDIT_DONNEES` pour USER_GESTION et TICTAX_ADMIN. TICTAX_ADMIN voit aussi `AUDIT_STRUCTURE`.

Les erreurs Oracle (ex. `ORA-20002`, `ORA-01031`) sont affichées telles quelles.

## Schéma

- `COMPTES` : id, nom, type (`COURANT`/`EPARGNE`/`ESPECES`), solde
- `CATEGORIES` : id, nom, type (`REVENU`/`DEPENSE`)
- `TRANSACTIONS` : compte, catégorie, montant, type, description, date
- `BUDGETS` : catégorie de dépense, mois, année, montant max
- `AUDIT_DONNEES` : traces INSERT/UPDATE/DELETE sur COMPTES et TRANSACTIONS
- `AUDIT_STRUCTURE` : traces DDL du schéma

## Utilisateurs

| Compte | Droits |
|---|---|
| TICTAX_ADMIN | propriétaire du schéma, DDL |
| USER_LECTURE | SELECT sur les 4 tables, EXECUTE sur le package |
| USER_SAISIE | SELECT + INSERT sur TRANSACTIONS |
| USER_GESTION | DML complet + SELECT sur AUDIT_DONNEES |

## Package PKG_TICTAX

Créé avec `AUTHID CURRENT_USER`.

- `ajouter_compte(nom, type, solde_initial)`
- `ajouter_transaction(id_compte, id_categorie, montant, type_op, description)`
- `definir_budget(id_categorie, mois, annee, montant_max)`
- `get_solde_compte(id_compte)`
- `get_total_depenses_mois(id_categorie, mois, annee)`

## Triggers

- `TRG_MAJ_SOLDE` : met à jour le solde après INSERT sur TRANSACTIONS ; refuse un solde négatif (`ORA-20002`)
- `TRG_AUDIT_TRANSACTIONS` / `TRG_AUDIT_COMPTES` : écrivent dans `AUDIT_DONNEES` avec `USER`
- `TRG_AUDIT_DDL` : écrit dans `AUDIT_STRUCTURE`
