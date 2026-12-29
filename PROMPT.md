# Prompt pour l'agent Windows

Copier le bloc ci-dessous et le coller dans l'agent de code.

```
Tu installes le projet TIC-TAX sur ce PC Windows. Travaille dans le dépôt, sans ajouter de fonctionnalités.

1. Si tu n'es pas déjà dans le dépôt, clone-le :
   git clone https://github.com/ITS-MSW/TICTAX-ORACLE.git
   cd TICTAX-ORACLE

2. Lis AGENTS.md, docs/setup-windows.md et docs/spec.md.

3. Vérifie si Oracle Database XE est installé. SQL Developer seul n'est pas la base. Cherche par exemple le service OracleServiceXE ou sqlplus.exe. Si Oracle XE est déjà installé, demande le mot de passe SYS à l'utilisateur et attends sa réponse avant de continuer.

4. Lance l'installation sans question, en arrière-plan ou dans un terminal séparé. setup.ps1 démarre ensuite le serveur de développement au premier plan et ne rend pas la main. Remplace MOT_DE_PASSE_SYS par le mot de passe SYS (celui donné par l'utilisateur, ou TicTax_Sys#2026 si le script installe Oracle XE pour la première fois) :
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup.ps1 -NonInteractive -SkipBrowser -SysPassword 'MOT_DE_PASSE_SYS'
   Si Oracle XE doit être installé, ce script demande un terminal Administrateur.
   Attends que http://127.0.0.1:3000 réponde avant de continuer.

5. Vérifie l'application sur http://127.0.0.1:3000 :
   - USER_LECTURE / Lecture#2026 : les comptes s'affichent, pas de formulaire d'ajout.
   - USER_SAISIE / Saisie#2026 : ajouter une dépense, le solde baisse. Une dépense trop grande affiche ORA-20002.
   - USER_GESTION / Gestion#2026 : budgets et audit visibles.

6. Laisse l'application tourner sur http://127.0.0.1:3000. Pour la relancer plus tard : start.bat

7. Ne modifie pas les scripts SQL et n'ajoute pas de fonctionnalités. Si un script d'installation échoue, corrige seulement ce qui est nécessaire en local, puis relance.

8. Termine par un court compte rendu : Oracle réutilisé ou installé, scripts SQL, démarrage de l'application, résultat des vérifications, et toute correction locale.
```
