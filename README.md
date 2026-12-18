# Sumidashi (墨出し) — anciennement Plans Chantier

Une appli web installable (PWA) qui sert à consulter les plans du chantier hors connexion, avec les fonctions suivantes :

- Plans SS1 → R+5 de tous les lots, affichés en défilement continu.
- Passage d'un corps d'état à l'autre au même endroit du plan.
- Mesures de longueurs et de surfaces.
- Pings reportés sur tous les niveaux.
- Constats avec photos et pénalités sécurité.
- Gestion des indices.
- Rapports PDF par sous-traitant et récap Excel des pénalités.
- Synchronisation entre le PC et l'iPhone via un dépôt GitHub privé.

## 1. Mise en ligne (une seule fois, environ 10 min)

1. Créez un compte sur github.com si vous n'en avez pas.
2. **Dépôt de l'appli** : cliquez sur *New repository*, appelez-le `plans-chantier` et mettez-le en **Public**. GitHub Pages gratuit l'exige ; ce dépôt ne contient que le code, aucune donnée.
3. Déposez-y tout le contenu de ce dossier : *Add file › Upload files*, puis glissez les fichiers et les dossiers `vendor` et `icons`.
4. Allez dans *Settings › Pages*, choisissez *Source : Deploy from a branch*, puis *main* et */ (root)*, et enregistrez.
   L'appli sera disponible à l'adresse `https://VOTRE-COMPTE.github.io/plans-chantier/`.
5. **Dépôt de données** : créez un second dépôt `plans-chantier-data` en **Private**, en cochant *Add a README*. C'est lui qui stocke les plans, les photos et les constats.
6. **Jeton d'accès** : allez dans *Settings (du compte) › Developer settings › Personal access tokens › Fine-grained tokens › Generate new token*.
   - Repository access : *Only select repositories* › `plans-chantier-data`.
   - Permissions : *Contents* › **Read and write**.
   - Copiez le jeton (`github_pat_…`).

## 2. Configuration sur chaque appareil

Ouvrez l'appli, puis *Menu › Synchronisation*, et renseignez :

- le compte GitHub ;
- `plans-chantier-data` ;
- `main` ;
- le jeton.

Sur un nouvel appareil, passez ensuite par *Menu › Chantiers › Récupérer depuis la synchro*.

**iPhone** : ouvrez l'adresse dans **Safari**, puis *Partager › Sur l'écran d'accueil*. Lancez toujours l'appli depuis cette icône : c'est ce qui permet le fonctionnement hors connexion et un stockage durable.

## 3. Paramétrage (sur PC)

1. *Chantier* : nom, niveaux, lots et émetteur des rapports.
2. *Sous-traitants* : lots, e-mail, référence du contrat et pénalités prévues au contrat.
3. *Barème* : montants repris des contrats.
4. *Plans & indices* : importez un PDF combiné par lot, puis associez chaque page à un niveau.
5. *Calage* : touchez **le même point de référence** sur tous les plans (par exemple l'intersection d'axes A/1), puis indiquez l'échelle (1/100) ou mesurez une cote connue.
   Pour un nouvel indice au même format, le calage est repris automatiquement.

## 4. Mise à jour de l'appli

Remplacez les fichiers dans le dépôt `plans-chantier`. Changez aussi le numéro dans `sw.js` (`CACHE = 'plans-chantier-v…'`) pour que les téléphones prennent la nouvelle version.
