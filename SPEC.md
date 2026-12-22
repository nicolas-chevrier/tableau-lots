# Tableau de bord des lots – Spécification

## 1. Objectif

Visualiser d'un coup d'œil l'avancement d'un projet livré en plusieurs **lots** : pour chaque lot, savoir s'il est livré ou non dans chacun des cinq environnements, dans l'ordre du circuit de livraison :

| Ordre | Identifiant technique | Libellé affiché | Rôle |
|---|---|---|---|
| 1 | `dev` | Dev | Développement |
| 2 | `ia` | IA | 1er environnement de recette |
| 3 | `iia` | IIA | 2e environnement de recette |
| 4 | `preprod` | Préprod | Préproduction |
| 5 | `prod` | Prod | Production |

Cette liste est fixe (non modifiable dans l'application) et l'ordre ci-dessus est toujours respecté à l'affichage (colonnes, listes, synthèse).

## 2. Utilisateurs

Chef de projet, responsable de livraison ou membre de l'équipe qui tient à jour l'état des livraisons et le consulte. Un seul utilisateur par navigateur, pas de compte ni de connexion.

## 3. Pile technique

- Vite + React + TypeScript, tests avec Vitest (+ Testing Library pour les composants).
- Scripts npm : `npm run dev`, `npm run build`, `npm test` (exécute Vitest une fois, sans mode watch).
- Pas de back-end : les données sont stockées dans le `localStorage` du navigateur.
- Langue de l'interface : français. Dates affichées au format `JJ/MM/AAAA`.
- Une seule page, à l'adresse `/`.

## 4. Données

### 4.1 Modèle

```ts
type EnvironnementId = 'dev' | 'ia' | 'iia' | 'preprod' | 'prod';

interface Livraison {
  livre: boolean;          // livré / non livré
  datePrevue?: string;     // date prévue, format ISO 'AAAA-MM-JJ', facultative
  date?: string;           // date de livraison, format ISO 'AAAA-MM-JJ', facultative
  version?: string;        // numéro de version libre, ex. '1.2.0', facultatif
}

interface Lot {
  id: string;              // identifiant unique généré (ex. crypto.randomUUID())
  nom: string;             // obligatoire, non vide après suppression des espaces, 60 caractères max
  description: string;     // facultative (chaîne vide possible), 200 caractères max
  livraisons: Record<EnvironnementId, Livraison>; // toujours les 5 clés
}

interface Projet {
  nom: string;             // obligatoire, 80 caractères max
  lots: Lot[];             // dans l'ordre de création
}
```

Règles :
- Un lot nouvellement créé a ses 5 livraisons à `{ livre: false }`.
- Quand une livraison est `livre: false`, elle ne porte ni date de livraison ni version (elles sont effacées à l'enregistrement). La date prévue est conservée dans tous les cas.
- Aucune contrainte d'ordre entre environnements : on peut marquer un lot livré en Prod sans qu'il le soit en Préprod (pas d'alerte).

### 4.2 Persistance

- Clé `localStorage` : `tableau-lots:v1`.
- Contenu : `{ "version": 1, "projet": Projet }` en JSON.
- Chaque modification (renommage, ajout / modification / suppression de lot, modification d'une livraison, import) est enregistrée immédiatement ; après rechargement de la page (F5), l'état affiché est identique.
- Si la clé est absente au démarrage : projet vide `{ nom: "Mon projet", lots: [] }`.
- Si la clé contient des données illisibles (JSON invalide ou structure non conforme) : voir l'état d'erreur au § 5.6.

### 4.3 Données d'exemple

Le bouton « Charger des données d'exemple » remplace le projet par :

- Nom du projet : `Projet exemple`
- `Lot 1` – description « Socle et authentification » : livré en Dev (2026-09-01, 1.0.0), IA (2026-09-15, 1.0.0), IIA (2026-10-01, 1.0.1), Préprod (2026-10-15, 1.0.1), Prod (2026-11-02, 1.0.1).
- `Lot 2` – description « Gestion des dossiers » : livré en Dev (2026-10-20, 2.0.0), IA (2026-11-05, 2.0.0), IIA (2026-11-25, 2.0.2) ; non livré en Préprod (prévu le 2027-01-11) et Prod (prévu le 2027-02-01).
- `Lot 3` – description « Tableaux de bord » : livré en Dev (2026-12-01, 3.0.0-rc1) ; non livré en IA (prévu le 2027-02-15), IIA (2027-03-15), Préprod (2027-04-12) et Prod (2027-05-10).

### 4.4 Format d'import / export

Fichier JSON identique au contenu du `localStorage` : `{ "version": 1, "projet": { ... } }`.

Un fichier est **valide** si : c'est du JSON, `version` vaut `1`, `projet.nom` est une chaîne non vide, `projet.lots` est un tableau dont chaque élément a un `id` (chaîne), un `nom` (chaîne non vide), une `description` (chaîne), et un objet `livraisons` contenant les 5 clés d'environnement, chacune avec `livre` booléen et éventuellement `datePrevue` et `date` (chaînes `AAAA-MM-JJ`) et `version` (chaîne).

## 5. Écran unique : `/`

### 5.1 En-tête

- Titre `h1` : le nom du projet (ex. « Mon projet »).
- Bouton « Renommer le projet » : remplace le titre par un champ texte prérempli + boutons « Valider » et « Annuler ». Valider avec un nom vide (ou seulement des espaces) affiche le message « Le nom du projet est obligatoire. » et ne valide pas. La touche Entrée valide, Échap annule.
- Boutons « Exporter » et « Importer » (voir § 5.5).
- Le titre de l'onglet du navigateur est « Tableau des lots – {nom du projet} ».

### 5.2 Bandeau de synthèse (au-dessus du tableau)

Visible uniquement s'il y a au moins un lot. Il contient :

- Une phrase de synthèse : « {x} lot(s) sur {n} en production » (x = nombre de lots livrés en Prod, n = nombre total de lots). Exemple avec les données d'exemple : « 1 lot sur 3 en production ». Accord : « 0 lot sur 1 », « 2 lots sur 3 ».
- Pour chacun des 5 environnements, dans l'ordre, une tuile avec :
  - le libellé de l'environnement (« Dev », « IA », …) ;
  - le texte « {x} / {n} » (lots livrés dans cet environnement / total) ;
  - une barre de progression (élément `progress` ou `role="progressbar"` avec `aria-valuenow` = pourcentage arrondi) remplie proportionnellement.
- Exemple avec les données d'exemple : Dev 3 / 3, IA 2 / 3, IIA 2 / 3, Préprod 1 / 3, Prod 1 / 3.
- Responsive : en largeur ≥ 768 px les 5 tuiles sont sur une seule ligne ; en dessous, elles passent à la ligne (pas de défilement horizontal de la page).

### 5.3 Tableau des lots

**Bouton « Ajouter un lot »** toujours visible au-dessus du tableau (et dans l'état vide).

**Affichage large (≥ 768 px)** : un élément `table` avec :
- En-têtes de colonnes, dans l'ordre : « Lot », « Dev », « IA », « IIA », « Préprod », « Prod », « Actions ».
- Une ligne par lot, dans l'ordre de création.
- Colonne « Lot » : nom du lot en gras, description en dessous en texte plus petit (rien si description vide).
- Colonne de chaque environnement : une **case de livraison** (voir ci-dessous).
- Colonne « Actions » : boutons « Modifier » et « Supprimer » (pour le lot de la ligne ; leur nom accessible inclut le nom du lot, ex. `aria-label="Modifier Lot 1"`).

**Affichage étroit (< 768 px)** : pas de tableau ; une **carte** par lot empilées verticalement, contenant : nom, description, puis la liste des 5 environnements dans l'ordre (libellé de l'environnement à gauche, case de livraison à droite), puis les boutons « Modifier » et « Supprimer ». À 390 px de large, aucun défilement horizontal de la page.

**Case de livraison** (même rendu dans le tableau et les cartes) — c'est un bouton cliquable :
- Livré : pastille verte avec le texte « Livré », et en dessous la date au format `JJ/MM/AAAA` et la version préfixée de « v » (ex. « 15/09/2026 » et « v1.0.0 ») ; si date ou version absente, la ligne correspondante n'est pas affichée.
- Non livré : pastille grise avec le texte « Non livré » et, si elle est renseignée, la date prévue (« prévu le 11/01/2027 »).
- La couleur n'est pas la seule information (le texte « Livré » / « Non livré » est toujours présent).
- Nom accessible du bouton : « {nom du lot} – {environnement} : {Livré|Non livré} » (ex. « Lot 2 – Préprod : Non livré »).
- Un clic ouvre la fenêtre « Modifier une livraison » (§ 5.4.3).

### 5.3 bis Vue chronogramme

Un sélecteur « Tableau » / « Chronogramme », à côté de « Ajouter un lot », remplace le tableau par un chronogramme (visible dès qu'il y a au moins un lot ; « Tableau » par défaut au chargement).

- Une ligne par lot, une colonne par sprint de 3 semaines (du lundi au dimanche). Repère fixe : le sprint 10 débute le 21/12/2026, donc le sprint 1 le 15/06/2026.
- Les colonnes des sprints sans livraison, faite ou prévue, sont plus étroites (sauf en vue d'ensemble).
- Du sprint 1 au sprint 45 (qui débute le 25/12/2028 et contient la fin de 2028) ; le début recule jusqu'à la première livraison si elle est antérieure ; les colonnes d'avant le sprint 1 n'ont pas de numéro. Les sprints sont regroupés par trimestre, d'après leur premier jour.
- Chaque livraison faite apparaît dans le sprint de sa date, avec l'environnement et la version ; chaque livraison non faite ayant une date prévue apparaît dans le sprint de cette date, en contour pointillé avec la mention « prévu ». La date exacte est dans l'infobulle et le nom accessible. La production est en vert plein, les autres environnements en vert clair. Une ligne pleine relie la première à la dernière livraison faite du lot, un pointillé va jusqu'à la dernière prévue.
- Le sprint en cours est mis en évidence et visible à l'ouverture ; « Sprint en cours » y ramène. Le défilement horizontal se fait dans le chronogramme, pas dans la page.
- « Vue d'ensemble » resserre les colonnes : chaque livraison devient un point.
- Un clic sur une livraison ouvre la fenêtre « Modifier une livraison » (§ 5.4.3).
- « Mode édition » : une livraison se glisse (souris ou doigt) vers un autre sprint, ou se déplace d'un sprint avec les flèches gauche et droite. Sa date (réelle si elle est faite, prévue sinon) est décalée d'autant de fois 3 semaines, donc garde le même jour dans le sprint, et est enregistrée aussitôt. Échap, ou lâcher hors des sprints, annule. Un simple clic ouvre toujours la fenêtre.
- Les livraisons faites sans date, et celles datées de plus de 3 ans avant le sprint 1 ou après le sprint 45, sont listées sous le chronogramme.

### 5.4 Fenêtres de saisie (boîtes de dialogue modales)

Toutes les fenêtres : `role="dialog"` avec un titre ; fermeture par « Annuler », par la touche Échap ; le focus est placé sur le premier champ à l'ouverture. Rien n'est modifié si on annule.

#### 5.4.1 « Ajouter un lot » / « Modifier le lot »

- Titre : « Ajouter un lot » ou « Modifier le lot ».
- Champs : « Nom du lot » (texte, obligatoire, 60 caractères max) et « Description » (zone de texte, facultative, 200 caractères max). En modification, les champs sont préremplis.
- Boutons : « Enregistrer » et « Annuler ».
- Enregistrer avec un nom vide affiche sous le champ « Le nom du lot est obligatoire. » et la fenêtre reste ouverte.
- Après enregistrement : la fenêtre se ferme ; un nouveau lot apparaît en dernière position, tout « Non livré » ; un lot modifié garde ses livraisons.

#### 5.4.2 Suppression d'un lot

- Le bouton « Supprimer » ouvre une fenêtre de confirmation titrée « Supprimer le lot » avec le texte « Supprimer définitivement le lot « {nom} » ? » et les boutons « Supprimer » et « Annuler ».
- « Supprimer » retire le lot du tableau et de la synthèse.

#### 5.4.3 « Modifier une livraison »

- Titre : « Modifier une livraison », sous-titre « {nom du lot} – {environnement} ».
- Champs :
  - « Date prévue » (champ `type="date"`, facultatif, toujours modifiable) ;
  - case à cocher « Livré » (cochée si livré ; reçoit le focus à l'ouverture) ;
  - « Date de livraison » (champ `type="date"`, facultatif) ;
  - « Version » (texte, facultatif, 30 caractères max, ex. « 1.2.0 »).
- Quand « Livré » est décoché, les champs Date et Version sont désactivés.
- Cocher « Livré » quand la date est vide préremplit la date avec la date du jour (modifiable).
- Boutons « Enregistrer » et « Annuler ». Enregistrer met à jour la case, la synthèse et le stockage. Si « Livré » est décoché, date et version sont effacées.
- La version saisie est enregistrée sans espaces de début/fin ; si l'utilisateur saisit « v1.2 », elle est enregistrée « 1.2 » (le « v » initial est retiré pour éviter « vv1.2 » à l'affichage).

### 5.5 Import / export

- **Exporter** : télécharge un fichier `tableau-lots.json` au format du § 4.4 contenant le projet actuel. Fonctionne aussi avec 0 lot.
- **Importer** : ouvre le sélecteur de fichiers (accepte `.json`).
  - Fichier valide : une fenêtre de confirmation « Importer des données » affiche « Les données actuelles seront remplacées par celles du fichier ({n} lot(s)). Continuer ? » avec les boutons « Remplacer » et « Annuler ». « Remplacer » remplace le projet (nom + lots) et l'enregistre.
  - Fichier invalide : un message d'erreur visible (`role="alert"`) « Fichier invalide : impossible d'importer ces données. » s'affiche sous l'en-tête, avec un bouton « Fermer » ; les données actuelles sont inchangées.
- Un export suivi d'un import du même fichier redonne exactement le même affichage.

### 5.6 États

- **Vide** (0 lot) : à la place du tableau et du bandeau de synthèse, le texte « Aucun lot pour le moment. » et deux boutons : « Ajouter un lot » et « Charger des données d'exemple ». (« Charger des données d'exemple » n'apparaît que dans l'état vide.)
- **Chargement** : les données sont lues de façon synchrone dans le `localStorage` ; il n'y a pas d'indicateur de chargement.
- **Erreur de stockage** : si le contenu de `tableau-lots:v1` est illisible, la page affiche, à la place du contenu, un message `role="alert"` : « Les données enregistrées sont illisibles. » et un bouton « Réinitialiser les données ». Ce bouton (sans autre confirmation) remplace le contenu par le projet vide « Mon projet » et affiche l'état vide. Tant qu'on ne clique pas, le contenu corrompu n'est pas écrasé.
- **Erreur d'import** : voir § 5.5.

### 5.7 Responsive et accessibilité

- Largeurs testées : 390 px, 768 px, 1280 px. Aucun défilement horizontal de la page à ces largeurs.
- Tous les boutons et champs ont un nom accessible (libellé visible ou `aria-label`).
- Tout est utilisable au clavier (Tab, Entrée, Espace, Échap).

## 6. Parcours utilisateur

### P1 – Premier lancement et découverte
1. L'utilisateur ouvre `/` avec un `localStorage` vide.
2. Il voit le titre « Mon projet », le texte « Aucun lot pour le moment. » et les boutons « Ajouter un lot » et « Charger des données d'exemple ».
3. Il clique sur « Charger des données d'exemple » : le titre devient « Projet exemple », le bandeau affiche « 1 lot sur 3 en production » et le tableau montre 3 lots.

### P2 – Créer un lot et suivre sa livraison
1. Il clique sur « Ajouter un lot », saisit « Lot 4 » et la description « Exports », clique « Enregistrer ».
2. Une nouvelle ligne « Lot 4 » apparaît en bas avec 5 cases « Non livré ». La tuile Dev du bandeau passe à « 3 / 4 ».
3. Il clique sur la case « Lot 4 – Dev : Non livré », coche « Livré », règle la date au 10/12/2026, saisit la version « 4.0.0 », clique « Enregistrer ».
4. La case affiche « Livré », « 10/12/2026 », « v4.0.0 » ; la tuile Dev affiche « 4 / 4 ».
5. Il recharge la page : tout est identique.

### P3 – Corriger et supprimer
1. Il clique sur la case Dev du Lot 4, décoche « Livré », enregistre : la case revient à « Non livré » sans date ni version.
2. Il clique « Modifier » sur le Lot 4, renomme en « Lot 4 bis », enregistre : le nom est mis à jour.
3. Il clique « Supprimer » sur le Lot 4 bis, confirme : la ligne disparaît.

### P4 – Partager l'état
1. Il clique « Exporter » : un fichier `tableau-lots.json` est téléchargé.
2. Sur un autre navigateur, il clique « Importer », choisit le fichier, confirme « Remplacer » : le même tableau s'affiche.

## 7. Hors périmètre

- Plusieurs projets, comptes utilisateurs, partage en temps réel, back-end ou API.
- Personnalisation de la liste des environnements.
- États intermédiaires (« en cours », « en échec ») et commentaires.
- Réordonnancement des lots (glisser-déposer), tri, filtres, recherche.
- Historique des livraisons (seul l'état courant est conservé), annulation (undo).
- Contrôle de cohérence entre environnements (ex. livré en Prod sans Préprod).
- Alertes de retard.
- Mode sombre, internationalisation.

## 8. Hypothèses

- Données saisies dans l'application et stockées dans le navigateur ; l'import/export JSON sert de sauvegarde et de partage (réponse de l'humain : 1a).
- Deux états seulement : Livré / Non livré (réponse 2b) ; par case : date et numéro de version (3b), facultatifs.
- Un lot = nom + description courte (4a) ; un seul projet dont le nom est modifiable (5a) ; un bandeau de synthèse au-dessus du tableau (6a).
- Le numéro de version est un texte libre (pas de validation de format semver).
- Le nom d'un lot n'a pas à être unique.
- L'import remplace intégralement les données (pas de fusion).
- Seuil responsive : 768 px (tableau à partir de 768 px inclus, cartes en dessous).
