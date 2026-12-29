# TIC-TAX

Application locale de finances personnelles pour le module **Base de données avancées sous Oracle** (Oracle 21c XE, SupMTI CISI4).

La base Oracle reste le cœur du projet. L'interface web se connecte avec les vrais comptes Oracle.

## Démarrage Windows

1. Double-cliquer sur `setup.bat` (administrateur si Oracle XE n'est pas encore installé).
2. Si Oracle existe déjà, saisir le mot de passe SYS, ou le passer avant :

```bat
set TICTAX_SYS_PASSWORD=votre_mot_de_passe_sys
setup.bat -NonInteractive
```

3. Plus tard, relancer seulement l'application avec `start.bat`.

L'application écoute uniquement sur [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Comptes de démonstration

| Utilisateur | Mot de passe | Droits dans l'application |
|---|---|---|
| USER_LECTURE | Lecture#2026 | Consultation |
| USER_SAISIE | Saisie#2026 | Consultation + ajout de transactions |
| USER_GESTION | Gestion#2026 | Gestion + lecture de l'audit |
| TICTAX_ADMIN | TicTax_Admin#2026 | Tout |

Connexion : `localhost:1521/XEPDB1`.

## Contenu

- `database/scripts` : scripts SQL 00 à 06
- `app/` : interface Next.js
- `docs/` : spécification courte et guide Windows
- `AGENTS.md` : consignes pour un agent de code

Voir `docs/setup-windows.md` pour le détail. Prompt agent Windows : [PROMPT.md](PROMPT.md).
