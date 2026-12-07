# Operation Chronos — Cyber Investigation

Application web pédagogique inspirée de l'affaire LockBit et de l'opération internationale Cronos (2024), avec un scénario fictif centré sur HexaTech Industries.

## Démarrer en local

Pré-requis : Node.js 20 ou supérieur.

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse locale indiquée par Vite.

## Vérifier la version de production

```bash
npm run build
npm run preview
```

## Déploiement Vercel

Importer le dépôt GitHub dans Vercel. Le framework Vite est détecté automatiquement. Commande de build : `npm run build`. Dossier de sortie : `dist`.

## Fonctionnalités du prototype

- Landing page immersive Operation Chronos.
- Dashboard de l'affaire HexaTech.
- Cinq missions avec objectifs cochables et progression sauvegardée localement.
- Messagerie simulée et lecture du message vocal fourni dans les assets.
- Salle des preuves, chronologie, explorateur OSINT de démonstration, terminal pédagogique et éditeur de rapport.
- Interface responsive desktop / tablette / mobile.

## Notes

- Les données d'OSINT et les commandes du terminal sont fictives et locales : aucune requête réseau ni commande système n'est exécutée.
- Le dossier `public/evidence/` contient les pièces E-002 à E-003 et E-005 à E-009 (rapports, journaux CSV, note expurgée et fiche de renseignement). Les liens sont accessibles depuis la salle des preuves.
- La progression est stockée dans le navigateur via LocalStorage.
- L'ancienne application Python est conservée dans le dépôt pour permettre un retour arrière pendant la migration.
- Le scénario HexaTech est fictif. Les événements LockBit sont une inspiration historique, et non une reconstitution factuelle exacte.
