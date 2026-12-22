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
  drums.md        ← patterns de batterie, mesures de 16 pas (facultatif)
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

Les patterns de batterie s'écrivent dans un bloc ` ```drums ` ; tout ce qui est hors du bloc est ignoré. Pour un morceau, une mesure fait 4/4 en doubles croches, soit 16 pas. Un pattern compte une ou plusieurs mesures entières (16, 32… pas), et tous ses instruments couvrent les mêmes mesures. Un rythme peut avoir une autre grille (voir « Ajouter un rythme »).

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
| `BD \| … \|`     | Un instrument et ses pas. Les `\|` (`\|\|` entre deux mesures, par exemple) et les espaces servent seulement à la lecture. |
| `x` / `X` / `.`  | Coup, coup accentué, silence.                                                                     |

Instruments : `BD` grosse caisse, `SD` caisse claire, `RS` rimshot, `CP` clap, `CH` charley fermé, `OH` charley ouvert, `LT` `MT` `HT` toms basse, médium et aigu, `CR` crash, `RD` ride, `CB` cowbell ; percussions : `SH` shaker, `TB` tambourin, `CL` clave, `HC` `LC` congas aiguë et grave, `HB` `LB` bongos aigu et grave, `TI` timbales, `GU` güiro. Seuls les instruments écrits sont affichés, dans l'ordre du fichier.

Sur la fiche, chaque pattern a une touche « Écouter » qui le joue en boucle au `bpm` du morceau (100 sans `bpm`), avec des sons de boîte à rythmes synthétisés dans le navigateur.

#### Le séquenceur

La page `/sequencer/` (le sticker boîte à rythmes de la bibliothèque) sert à écrire ces fichiers sans taper la syntaxe, un pattern à la fois : une grille de 16 pas par instrument (les percussions dans une section repliée sous la batterie, ouverte d'office si le pattern en joue), la lecture en boucle, puis le téléchargement ou la copie du `drums.md` à poser dans le dossier du morceau. Pour un fichier à plusieurs patterns, on les écrit l'un après l'autre et on les met à la suite dans le même bloc. Sur une fiche, la touche « Modifier » d'un pattern l'ouvre dans le séquenceur au tempo du morceau ; elle n'apparaît que pour un pattern d'une mesure de 4/4 en 16 pas, la seule grille du séquenceur. Le travail en cours reste dans le navigateur d'une visite à l'autre.

## Ajouter un rythme

La page `/rythmes/` (le sticker caisse claire de la bibliothèque) range les patterns de batterie par genre. Chaque rythme a sa page, `/rythmes/<rythme>/`, avec son pattern à écouter, ses exemples et ses notes.

```
src/content/rhythms/
  caraibes/
    index.md              ← le genre : title
    reggae-one-drop/      ← le nom du dossier devient l'URL : /rythmes/reggae-one-drop/
      index.md            ← métadonnées + notes personnelles
      drums.md            ← le pattern, même format que pour un morceau
```

- Le genre d'un rythme est le dossier qui le contient : il ne s'écrit pas dans le frontmatter. Déplacer un rythme d'un genre à l'autre ne change pas son URL.
- Deux rythmes ne peuvent pas porter le même nom de dossier, même dans deux genres différents : le build échoue.
- Un dossier de genre a besoin de son `index.md`. Un genre sans rythme n'apparaît pas.

### `index.md` d'un rythme

```yaml
---
title: Reggae — one drop          # obligatoire
bpm: 74                           # obligatoire, de 30 à 320
timeSignature: 4/4                # obligatoire
stepsPerBeat: 4                   # facultatif : pas par temps, 4 (doubles croches) par défaut
grouping: "2+2+3"                 # facultatif : regroupement d'une mesure irrégulière (7/8…)
swing: 30                         # facultatif, en %, 0 par défaut
examples:                         # facultatif : enregistrements où l'entendre
  - title: Stir It Up
    artist: Bob Marley & The Wailers
    youtube: xxxxxxxxxxx          # ID de la vidéo uniquement, pas l'URL
    start: "0:12"                 # facultatif : là où le rythme s'entend
---

Notes personnelles en Markdown, titres à partir de ###.
```

- La **grille** vient de la mesure et du nombre de pas par temps. Le tempo compte toujours `stepsPerBeat` pas : la noire, ou la noire pointée (trois croches) en 6/8, 9/8 et 12/8. En 7/8 groupé `2+2+3`, il compte donc des noires (4 pas) sous des temps de 4, 4 et 6 pas. Le `drums.md` compte une ou plusieurs mesures entières, et la fiche les empile, numérotées.

  | Mesure | `stepsPerBeat` | `grouping` | Une mesure |
  | :----- | :------------- | :--------- | :--------- |
  | 4/4    | 4              |            | 16 pas : 4 + 4 + 4 + 4 |
  | 3/4    | 4              |            | 12 pas : 4 + 4 + 4 |
  | 12/8   | 3 (triolets)   |            | 12 pas : 3 + 3 + 3 + 3 |
  | 7/8    | 4              | `"2+2+3"`  | 14 pas : 4 + 4 + 6 |

  Le build échoue si la grille ne tombe pas juste (une mesure composée avec 4 pas par temps, un `grouping` qui ne remplit pas la mesure…) ou si le `drums.md` ne fait pas des mesures entières.
- Le **swing** retarde les doubles-croches du contretemps (la 2ᵉ et la 4ᵉ de chaque temps) : 0 joue droit, 50 tombe sur le triolet (shuffle), 100 les retarde de deux tiers de pas. C'est l'échelle d'armonai.app, d'où viennent les grilles de départ. Il demande un nombre pair de pas par temps et par mesure. Le séquenceur, lui, joue toujours droit.
- Sur la page, chaque exemple renvoie à sa vidéo sur YouTube ; sa touche de lecture l'ouvre dans la page, au `start` donné.

### Relier un morceau à un rythme

Dans l'`index.md` d'un morceau, `rhythms` liste les rythmes qu'il joue, par nom de dossier. Le morceau apparaît alors dans la section « Dans le carnet » de chacun. Un nom inconnu fait échouer le build.

```yaml
rhythms: [reggae-one-drop]
```

### Erreurs de contenu

Le build échoue avec un message explicite si :
- un champ du frontmatter est invalide (URL YouTube au lieu de l'ID, `end` avant `start`…) ;
- un fichier `.txt` déclaré est introuvable ;
- la grille est mal formée (section inconnue dans `form:`, mesure vide…). Le message donne le numéro de ligne ;
- un pattern de batterie est mal formé (instrument inconnu, pas qui ne font pas des mesures entières, instruments de longueurs différentes…). Le message donne aussi le numéro de ligne.

## Structure du code

```
src/
  content.config.ts     schéma du frontmatter
  lib/
    tracks.ts           accès aux morceaux, chargement de chords.md et des .txt
    rhythms.ts          accès aux rythmes et à leurs genres, chargement de leur drums.md
    rhythm-library.ts   rangement par genre, ordre alphabétique, doublons, recherche (testé dans rhythm-library.test.ts)
    content-files.ts    fichiers voisins de l'index.md d'un morceau ou d'un rythme, notes
    youtube.ts          adresse du lecteur intégré d'un exemple (testé dans youtube.test.ts)
    content-syntax.ts   bloc ``` et erreurs avec numéro de ligne, communs aux deux parseurs (testé dans content-syntax.test.ts)
    grid.ts             parseur de grille (testé dans grid.test.ts)
    drums.ts            lecture et écriture des patterns de batterie (testé dans drums.test.ts)
    drum-grid.ts        grille d'un rythme (pas par temps, temps d'une mesure) tirée de sa mesure (testé dans drum-grid.test.ts)
    tab.ts              lecture, écriture et édition des tablatures ASCII (testé dans tab.test.ts)
    timecode.ts         conversion des timecodes (testé dans timecode.test.ts)
    passage.ts          règles de lecture d'un passage : fin, boucle, reprise, vitesse (testé dans passage.test.ts)
    facts.ts            infos de jeu affichées dans l'en-tête et au-dessus des relevés (testé dans facts.test.ts)
    order.ts            ordre de la bibliothèque, stable pour les ajouts du même jour (testé dans order.test.ts)
  components/           en-tête et platine, vinyle, lien retour, fiche technique (tonalité, tempo…), vidéo, relevés, lecteur, grille, batterie
  scripts/
    practice.ts         pilotage du lecteur YouTube par les touches des relevés et le lecteur
    keyboard.ts         la touche Espace qui lance et arrête la lecture, commune à la fiche et au séquenceur
    drum-machine.ts     boîte à rythmes Web Audio, partagée par les fiches et le séquenceur
    drum-sheet.ts       allume le pas joué sur une grille de batterie
    drum-patterns.ts    touches « Écouter » des patterns sur la fiche d'un morceau ou d'un rythme
    rhythm-search.ts    recherche dans la page des rythmes
    rhythm-examples.ts  lecture des exemples d'un rythme dans la page
    sequencer.ts        édition, lecture et export du séquenceur
    snare-sticker.ts    anime la caisse claire d'une fiche rythme pendant la lecture
    drum-machine-sticker.ts  allume les pads de la boîte à rythmes du séquenceur pendant la lecture (testé dans drum-machine-sticker.test.ts)
    tab-editor.ts       édition et export de l'éditeur de tablature
    guitar-sticker.ts   fait vibrer les cordes de la guitare à chaque note écrite
  layouts/BaseLayout.astro
  pages/
    index.astro         bibliothèque
    sequencer.astro     séquenceur de batterie
    tab-editor.astro    éditeur de tablature
    tracks/[slug].astro fiche morceau
    rythmes/index.astro rythmes, rangés par genre
    rythmes/[slug].astro fiche rythme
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
