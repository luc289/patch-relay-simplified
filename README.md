# patch-relay-simplified

Démo : un pipeline génère une pull request de release, et la livraison en production passe par un changement **ServiceNow DevOps** (modèle **DevOps Simplified**), créé avec l'action du Marketplace [`ServiceNow/servicenow-devops-change`](https://github.com/marketplace/actions/servicenow-devops-change-automation).

Le service est volontairement minimal (`/health`, `/version`, sans dépendance). Ce qui compte, c'est le flux.

## Flux

| Étape | Workflow | Détail |
|---|---|---|
| PR de release | `release-pr.yml` | Manuel ou chaque lundi : incrémente la version, met à jour le CHANGELOG, ouvre la PR `release/vX.Y.Z` |
| Contrôles PR | `ci.yml` | Tests (`node --test`) |
| Livraison | `deploy.yml` | Fusion sur `main` → Build → dev → préprod → **ServiceNow Change** → prod |

Le job **ServiceNow Change** crée le changement DevOps et attend son approbation (jusqu'à 60 min) avant de laisser passer **Deploy prod**. Le changement est fermé automatiquement à la fin (`autoCloseChange`).

## Configuration

### GitHub

- **Settings › Actions › General › Workflow permissions** : cocher *Allow GitHub Actions to create and approve pull requests* (sinon `release-pr.yml` ne peut pas ouvrir la PR).
- **Settings › Secrets and variables › Actions** :

| Type | Nom | Valeur |
|---|---|---|
| Variable | `SN_DEVOPS_USER` | utilisateur d'intégration ServiceNow (rôle `sn_devops.integration`), ex. `github.devops` |
| Secret | `SN_DEVOPS_PASSWORD` | mot de passe de cet utilisateur (authentification basique) |
| Variable | `SN_INSTANCE_URL` | `https://<instance>.service-now.com` |
| Variable | `SN_ORCHESTRATION_TOOL_ID` | sys_id de l'outil GitHub (`sn_devops_tool`) |

- **Environments** : `dev`, `preprod`, `prod` (créés automatiquement au premier run).

### ServiceNow

1. L'outil GitHub (DevOps › Tools) doit voir ce dépôt : relancer la découverte si besoin.
2. Après le premier run, ouvrir le pipeline `luc289/patch-relay-simplified/Deploy`, étape **ServiceNow Change** : cocher *Change control* et choisir le modèle **DevOps Simplified**.

## Limites (volontaires pour la démo)

- Les déploiements sont simulés (démarrage du service + sonde `/health` sur le runner).
- Une PR ouverte avec `GITHUB_TOKEN` ne déclenche pas `ci.yml` : `release-pr.yml` lance les tests lui-même avant d'ouvrir la PR.
Demo 2026-12-01 05:42
Demo 2026-12-01 05:42
Demo 2026-12-01 05:44
