# Installation Windows

## Prérequis

- Windows 10/11 (édition supportée par Oracle XE, pas Home)
- Compte membre direct du groupe Administrateurs si Oracle doit être installé
- Ports 1521 et 3000 libres
- Connexion Internet si Oracle ou Node.js doivent être téléchargés

Ne pas définir `ORACLE_HOME` ni `TNS_ADMIN` avant une nouvelle installation XE.

## Installation

Depuis la racine du dépôt :

```bat
setup.bat
```

Sans question :

```bat
set TICTAX_SYS_PASSWORD=mot_de_passe_sys
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup.ps1 -NonInteractive -SkipBrowser
```

Si `OracleXE213_Win64.zip` est déjà à côté de `setup.bat`, il est utilisé. Sinon le script le télécharge depuis Oracle.

Si Oracle XE est déjà installé, le script le réutilise et ne supprime que les comptes TIC-TAX.

Mot de passe SYS d'une installation neuve faite par le script : `TicTax_Sys#2026`, sauf si `TICTAX_SYS_PASSWORD` est défini.

## Relance

```bat
start.bat
```

Ouvrir [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Vérifier

1. Connexion `USER_LECTURE` / `Lecture#2026` : les comptes s'affichent, pas de formulaire d'ajout.
2. Connexion `USER_SAISIE` / `Saisie#2026` : ajouter une dépense ; le solde baisse.
3. Dépense trop grande : message `ORA-20002`.
4. Connexion `USER_GESTION` / `Gestion#2026` : budgets et audit visibles.
5. Dans SQL*Plus, `00_run_all.sql` se relance avec le mot de passe SYS.

Comptes : voir le README.

## Erreurs fréquentes

- **ORA-12541 / connexion refusée** : démarrer `OracleServiceXE` et le listener, attendre le port 1521.
- **ORA-01017** : mauvais mot de passe.
- **ORA-01031** : droit insuffisant, comportement attendu pour certains comptes.
- **ORA-20002** : solde insuffisant.
- ** accents incorrects** : le script pose `NLS_LANG=FRENCH_FRANCE.AL32UTF8`.
- **Node introuvable** : relancer `setup.bat` ; un Node portable est placé dans `.tools\node`.
- **Port 3000 occupé** : fermer l'ancien `start.bat`.
