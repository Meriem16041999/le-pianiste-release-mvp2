# Le Pianiste — Release MVP

Prototype Next.js pour :
- choisir majeur / mineur ;
- saisir les informations ;
- prendre une photo depuis un téléphone ;
- signer au doigt ;
- injecter les données dans un PDF existant avec pdf-lib ;
- générer un PDF final.

## Installation

```bash
npm install
npm run dev
```

Puis ouvrir :
http://localhost:3000

## IMPORTANT — modèles PDF

Place dans :

- `public/templates/adult.pdf`
- `public/templates/minor.pdf`

des versions **vierges et juridiquement validées** des formulaires.

Les PDF d'exemple remplis avec des données personnelles ne sont volontairement PAS inclus dans ce projet.

## Calibration

Les positions sont dans :

`lib/pdfTemplates.ts`

Exemple :

```ts
fullName: {
  page: 0,
  x: 130,
  y: 700,
  size: 10
}
```

Les coordonnées présentes sont seulement un point de départ. Il faut les régler sur vos PDF vierges.

## Avant usage production

Le MVP n'inclut pas encore :
- SSO Fremantle ;
- chiffrement applicatif spécifique ;
- base PostgreSQL ;
- Azure Blob Storage ;
- journal d'audit persistant ;
- workflow de double signature parentale ;
- affichage complet/acceptation du texte juridique avant signature ;
- offline IndexedDB / synchronisation ;
- politique de rétention ;
- signature électronique qualifiée / intégration Yousign, DocuSign ou Adobe Sign.

Ces points doivent être ajoutés et validés avec IT / juridique / DPO avant usage réel.
