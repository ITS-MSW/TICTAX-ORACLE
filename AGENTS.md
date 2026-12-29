# TIC-TAX — consignes agent

Projet local, simple. Ne pas ajouter d'ORM, de graphiques, ni de fonctions hors sujet.

## Lire d'abord

- `docs/spec.md` : écrans, schéma, droits, package, triggers
- `docs/setup-windows.md` : installation Windows pas à pas
- `database/scripts/` : SQL Oracle

## Règles

- Chaque requête web se connecte avec le compte Oracle saisi à la connexion.
- Les écritures passent par `PKG_TICTAX`.
- `PKG_TICTAX` est `AUTHID CURRENT_USER` : les droits de l'appelant s'appliquent.
- Interface en français, tableaux et formulaires seulement.
- L'application écoute sur `127.0.0.1` uniquement.
- Ne pas publier l'application.

## Setup non interactif (Windows)

```bat
set TICTAX_SYS_PASSWORD=...
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup.ps1 -NonInteractive -SkipBrowser
```

Paramètres utiles : `-SysPassword`, `-OracleZip`, `-SkipSql`, `-SkipBrowser`, `-NonInteractive`.

Relance : `start.bat` ou `scripts\start.ps1 -SkipBrowser`.
