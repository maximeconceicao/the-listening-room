# The Listening Room

Digital garden personnel dédié à l'étude musicale : morceaux, relevés de guitare, grilles d'accords et notes.

Site statique généré avec Astro, sans backend. Tout le contenu vit dans `src/content/tracks/` et est versionné avec Git.

## Commandes

| Commande          | Action                                                  |
| :---------------- | :------------------------------------------------------ |
| `npm install`     | Installe les dépendances                                |
| `npm run dev`     | Serveur de dev sur `localhost:4321/the-listening-room/` |
| `npm run check`   | Vérification TypeScript                                 |
| `npm test`        | Tests unitaires (Vitest)                                |
| `npm run build`   | Génère le site dans `dist/`                             |
| `npm run preview` | Prévisualise le build                                   |

## Ajouter un morceau

Créer un dossier `artiste--titre` (en minuscules, avec des tirets). Ce nom devient l'URL : `/tracks/artiste--titre/`.

```
src/content/tracks/bill-evans--waltz-for-debby/
  index.md        ← métadonnées (frontmatter) + notes personnelles
  chords.md       ← grille d'accords et structure (facultatif)
  drums.md        ← patterns de batterie sur 16 pas (facultatif)
  structure.md    ← sections du morceau dans la vidéo : intro, couplet, refrain… (facultatif)
  tabs/
    theme.gp      ← source Guitar Pro (jamais publiée par le site)
    theme.txt     ← export ASCII, affiché sur la fiche
```

> Les `.gp` ne sont pas servis par le site, mais ils restent visibles dans le repo GitHub public.

### `index.md`

```yaml
---
title: Waltz for Debby            # obligatoire
artist: Bill Evans Trio           # obligatoire
added: 2026-12-09                 # obligatoire, sert au tri de la bibliothèque
album: Sunday at the Village Vanguard
year: 1961
genres: [Jazz]
tags: [jazz-waltz, à travailler]
youtube: dH3GSrCmzC8              # ID de la vidéo uniquement, pas l'URL
key: Fa majeur                    # texte libre, modulations comprises
scales: [Ionien, Lydien]
bpm: 120
timeSignature: 3/4
tuning: Standard                  # « Standard » par défaut ; rappelé au-dessus des relevés seulement
capo: 2
transcriptions:
  - title: Thème
    file: tabs/theme.txt          # chemin relatif au dossier du morceau
    start: "0:12"                 # facultatif ; m:ss ou h:mm:ss, entre guillemets
    end: "1:05"                   # facultatif ; la lecture s'arrête ici
---

Notes personnelles en Markdown.

### Titres de section à partir de ###
```

- Le corps du fichier contient les notes personnelles. **Leurs titres commencent à `###`**, car la section « Notes » de la page est déjà un titre de niveau 2.
- Les timecodes demandent un `youtube`. Sur la fiche, la touche d'un relevé lance son passage dans la vidéo intégrée, et le met en pause au second appui. Le passage s'arrête à `end`, s'il est donné.
- Pendant la lecture, un lecteur reste en bas de l'écran : passage précédent ou suivant, retour au début du passage, lecture/pause (aussi la barre d'espace), boucle sur le passage, vitesse (1×, 0,75×, 0,5×).

#### L'éditeur de tablature

La page `/tab-editor/` (le sticker guitare de la bibliothèque) sert à écrire un relevé guitare en main, sans Guitar Pro : une note à la fois, puis le téléchargement ou la copie du `.txt` à poser dans `tabs/`. Le texte n'est pas interprété : c'est une grille de caractères, une ligne par corde, et chaque insertion ou suppression de colonne s'applique à toutes les cordes pour garder l'alignement.

- Au clavier :
  - un chiffre ou un symbole (`h p b r / \ ~ x ( )`) s'écrit sous le curseur, qui avance ; `-` efface la note sous le curseur et avance ;
  - les flèches changent de corde ou de colonne, Début et Fin vont au bout de la ligne, Espace avance (au-delà de la fin, une mesure vide s'ajoute) ;
  - ⌫ efface la note précédente, Suppr celle sous le curseur ;
  - `|` insère une barre de mesure (sur une barre, le curseur la passe), `+` insère une colonne vide, Maj + ⌫ retire la colonne ;
  - ⌘ + Z (Ctrl + Z) annule, jusqu'aux 200 dernières modifications ; il n'y a pas de rétablissement ;
  - coller une tablature ASCII (un export Guitar Pro par exemple) remplace le relevé, copier depuis la feuille copie tout le relevé.
- Sur un écran tactile, un pavé de touches reste en bas de l'écran à la place du clavier : les chiffres, `h p b / \ ~ x`, `-` et `|`, l'effacement de la note précédente, les flèches, Insérer et Retirer une colonne. `r`, `(` et `)` ne s'écrivent qu'au clavier.
- Sur une fiche, la touche « Modifier » d'un relevé l'ouvre dans l'éditeur, et le fichier téléchargé garde son nom (sinon `releve.txt`). Elle n'apparaît que si l'éditeur sait lire le `.txt` : 4 à 8 cordes `e|…`, les mêmes dans chaque bloc, sans lignes de texte entre elles.
- Attention : « Modifier » remplace aussitôt le relevé en cours dans le navigateur. « Annuler » le rétablit tant que la page reste ouverte, mais il est perdu au rechargement, à l'ouverture d'un autre relevé ou après 200 modifications. Exporter le relevé en cours avant.
- Le relevé en cours reste dans ce navigateur d'une visite à l'autre, rien n'est envoyé ailleurs. À l'export, les lignes sont recoupées aux barres de mesure (80 colonnes au plus, sauf une mesure plus longue) : les notes ne changent pas, les retours à la ligne peuvent bouger.

### `chords.md`

La grille s'écrit dans un bloc ` ```grid ` ; tout ce qui est hors du bloc est ignoré.

````md
```grid
form: Intro A A B A
[Intro]
| Fmaj7 | % | Dm7 | G7 |
[A]
| Fmaj7 Dm7 | Gm7 C7 | Am7 D7 | Gm7 C7 |
> Imaj7 vi7 | ii7 V7 | iii7 VI7 | ii7 V7 |
[B]
| N.C. | Bbmaj7 | Am7b5 D7 | Gm7 |
```
````

| Syntaxe   | Signification                                                                                                                                                          |
| :-------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `form: …` | Ordre de jeu des sections. Facultatif : par défaut, l'ordre d'écriture.                                                                                                |
| `[Label]` | Début d'une section, écrite une seule fois. Label en un seul mot (`[Pont2]`, `[Solo-piano]`).                                                                          |
| `\| … \|` | Mesures. Plusieurs accords dans une mesure sont séparés par des espaces.                                                                                               |
| `%`       | Répète la mesure précédente.                                                                                                                                           |
| `N.C.`    | Pas d'accord.                                                                                                                                                          |
| `> … \|`  | Degrés de la ligne d'accords juste au-dessus (facultatif). Même nombre de mesures, un degré par accord. Sous `%` et `N.C.`, écrire `%` et `N.C.` : rien n'est affiché. |

Les altérations sont mises en forme à l'affichage : `Bbmaj7` → B♭maj7, `Am7b5` → Am7♭5, `bVII7` → ♭VII7.

Les degrés sont écrits à la main, rien n'est calculé : l'analyse reste libre (`V7/bVI`, `iiø7`…). Convention : ils se comptent depuis la tonalité de l'en-tête (`key`), en minuscules pour un accord mineur, avec les altérations relatives à la gamme majeure de la tonique (`bIIImaj7` en mineur).

### `drums.md`

Les patterns de batterie s'écrivent dans un bloc ` ```drums ` ; tout ce qui est hors du bloc est ignoré. Un pattern fait une mesure de 4/4 en doubles croches : 16 pas.

````md
```drums
[Couplet]
BD | x... | .... | X... | .... |
SD | .... | x... | .... | x... |
CH | x.x. | x.x. | x.x. | x.x. |

[Fill]
SD | .... | .... | x.x. | xxxx |
CR | X... | .... | .... | .... |
```
````

| Syntaxe          | Signification                                                                                     |
| :--------------- | :------------------------------------------------------------------------------------------------ |
| `[Label]`        | Début d'un pattern. Label en un seul mot (`[Couplet]`, `[Fill-2]`).                               |
| `BD \| … \|`     | Un instrument et ses 16 pas. Les `\|` et les espaces servent seulement à la lecture.              |
| `x` / `X` / `.`  | Coup, coup accentué, silence.                                                                     |

Instruments : `BD` grosse caisse, `SD` caisse claire, `RS` rimshot, `CP` clap, `CH` charley fermé, `OH` charley ouvert, `LT` `MT` `HT` toms basse, médium et aigu, `CR` crash, `RD` ride, `CB` cowbell. Seuls les instruments écrits sont affichés, dans l'ordre du fichier.

Sur la fiche, chaque pattern a une touche « Écouter » qui le joue en boucle au `bpm` du morceau (100 sans `bpm`), avec des sons de boîte à rythmes synthétisés dans le navigateur.

### `structure.md`

La structure s'écrit dans un bloc ` ```structure ` ; tout ce qui est hors du bloc est ignoré. Une ligne par section : où elle commence dans la vidéo, ce qu'elle est, puis une note facultative. Elle demande un `youtube`.

````md
```structure
0:00   Intro   vamp en Sol mineur
0:35   Thème   Miles, sourdine
1:55   Solo    Cannonball
7:35   Thème
8:50   Outro
10:30  Fin
```
````

| Syntaxe            | Signification                                                                                                     |
| :----------------- | :---------------------------------------------------------------------------------------------------------------- |
| `0:35`             | Début de la section (m:ss ou h:mm:ss). Chaque section finit où commence la suivante : les timecodes vont croissant. |
| `Thème`            | Ce qu'est la section : `Intro`, `Couplet`, `Pré-refrain`, `Refrain`, `Pont`, `Thème`, `Solo`, `Interlude`, `Break` ou `Outro`. Majuscules indifférentes. |
| `Miles, sourdine`  | Note libre, facultative : le reste de la ligne.                                                                   |
| `10:30 Fin`        | Dernière ligne, obligatoire : la fin de la dernière section.                                                      |

Sur la fiche, la structure suit la vidéo : une frise verticale où chaque section est aussi haute que sa part du morceau, d'une couleur par type de section, avec son début et sa note à côté. Cliquer sur une section la lance dans la vidéo ; le lecteur permet ensuite de la boucler ou de la ralentir.

#### Le séquenceur

La page `/sequencer/` sert à écrire ces fichiers sans taper la syntaxe, un pattern à la fois : une grille de 16 pas par instrument, la lecture en boucle, puis le téléchargement ou la copie du `drums.md` à poser dans le dossier du morceau. Pour un fichier à plusieurs patterns, on les écrit l'un après l'autre et on les met à la suite dans le même bloc. Sur une fiche, la touche « Modifier » d'un pattern l'ouvre dans le séquenceur au tempo du morceau. Le travail en cours reste dans le navigateur d'une visite à l'autre.

### Erreurs de contenu

Le build échoue avec un message explicite si :
- un champ du frontmatter est invalide (URL YouTube au lieu de l'ID, `end` avant `start`…) ;
- un fichier `.txt` déclaré est introuvable ;
- la grille est mal formée (section inconnue dans `form:`, mesure vide…). Le message donne le numéro de ligne ;
- un pattern de batterie est mal formé (instrument inconnu, autre chose que 16 pas…). Le message donne aussi le numéro de ligne ;
- la structure est mal formée (section inconnue, timecodes qui ne croissent pas, ligne `Fin` absente…) ou le morceau n'a pas de `youtube`. Le message donne aussi le numéro de ligne.

## Structure du code

```
src/
  content.config.ts     schéma du frontmatter
  lib/
    tracks.ts           accès aux morceaux, chargement de chords.md, drums.md, structure.md et des .txt
    content-syntax.ts   bloc ``` et erreurs avec numéro de ligne, communs aux parseurs (testé dans content-syntax.test.ts)
    grid.ts             parseur de grille (testé dans grid.test.ts)
    drums.ts            lecture et écriture des patterns de batterie (testé dans drums.test.ts)
    structure.ts        parseur de la structure (testé dans structure.test.ts)
    tab.ts              lecture, écriture et édition des tablatures ASCII (testé dans tab.test.ts)
    timecode.ts         conversion des timecodes (testé dans timecode.test.ts)
    passage.ts          règles de lecture d'un passage : fin, boucle, reprise, vitesse (testé dans passage.test.ts)
    facts.ts            infos de jeu affichées dans l'en-tête et au-dessus des relevés (testé dans facts.test.ts)
    order.ts            ordre de la bibliothèque, stable pour les ajouts du même jour (testé dans order.test.ts)
  components/           en-tête et platine, vinyle, lien retour, fiche technique (tonalité, tempo…), vidéo, structure, relevés, touche de passage, lecteur, grille, batterie
  scripts/
    practice.ts         pilotage du lecteur YouTube par les touches des sections, des relevés et le lecteur
    keyboard.ts         la touche Espace qui lance et arrête la lecture, commune à la fiche et au séquenceur
    drum-machine.ts     boîte à rythmes Web Audio, partagée par les fiches et le séquenceur
    drum-sheet.ts       allume le pas joué sur une grille de batterie
    drum-patterns.ts    touches « Écouter » des patterns sur la fiche
    sequencer.ts        édition, lecture et export du séquenceur
    snare-sticker.ts    anime la caisse claire du séquenceur pendant la lecture
    tab-editor.ts       édition et export de l'éditeur de tablature
    guitar-sticker.ts   fait vibrer les cordes de la guitare à chaque note écrite
  layouts/BaseLayout.astro
  pages/
    index.astro         bibliothèque
    sequencer.astro     séquenceur de batterie
    tab-editor.astro    éditeur de tablature
    tracks/[slug].astro fiche morceau
    404.astro           page introuvable
  styles/global.css     palette, typographie, espacements, filets
```

## Direction artistique

Une salle d'écoute calme, en lumière du jour : papier de riz, encre douce, sauge et terre cuite. La structure reste brutaliste, mais tracée en filets fins avec beaucoup d'air.

- **Structure** : angles droits, grilles en filets fins, étiquettes techniques en mono, rien de superflu.
- **Typographie** : Archivo (grotesque, titres et texte) et IBM Plex Mono (étiquettes, accords, tablatures).
- **Palette** : un seul thème clair. Papier, encre, sauge (`--color-moss`) et terre cuite (`--color-clay`). Toutes les couleurs de texte passent le contraste WCAG AA.
- **Motifs** : fiche technique en plaque d'ampli, timecodes en touches de transport, repères de section encadrés comme sur une partition.
- **Platine** : elle occupe la même place en haut de chaque page. Vide sur l'accueil, elle reçoit le disque du morceau ouvert : le disque vole de sa ligne jusqu'au plateau (View Transitions natives du navigateur, sans routeur), puis le bras se pose. Le titre de page commence toujours à la même hauteur.
- **Page 404** : sur la platine, un disque rayé saute à chaque tour, le bras sursaute avec lui et le voyant passe en terre cuite. En dessous, les derniers disques attendent dans leur pochette ; en choisir un le fait voler jusqu'au plateau, comme depuis la bibliothèque.

## Déploiement

Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) lance la vérification, les tests et le build à chaque push et pull request. Il déploie sur GitHub Pages à chaque push sur `main`.

Configuration à faire une fois dans le repo GitHub : **Settings → Pages → Source : GitHub Actions**.

Le site est servi sur https://maximeconceicao.github.io/the-listening-room/.
