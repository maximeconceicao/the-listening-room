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

### Erreurs de contenu

Le build échoue avec un message explicite si :
- un champ du frontmatter est invalide (URL YouTube au lieu de l'ID, `end` avant `start`…) ;
- un fichier `.txt` déclaré est introuvable ;
- la grille est mal formée (section inconnue dans `form:`, mesure vide…). Le message donne le numéro de ligne.

## Structure du code

```
src/
  content.config.ts     schéma du frontmatter
  lib/
    tracks.ts           accès aux morceaux, chargement de chords.md et des .txt
    grid.ts             parseur de grille (testé dans grid.test.ts)
    timecode.ts         conversion des timecodes (testé dans timecode.test.ts)
    passage.ts          règles de lecture d'un passage : fin, boucle, reprise, vitesse (testé dans passage.test.ts)
    facts.ts            infos de jeu affichées dans l'en-tête et au-dessus des relevés (testé dans facts.test.ts)
    order.ts            ordre de la bibliothèque, stable pour les ajouts du même jour (testé dans order.test.ts)
    view-transition.ts  nom partagé par le disque d'un morceau sur l'accueil et sur sa fiche (testé dans view-transition.test.ts)
  components/           en-tête et platine, vinyle, lien retour, fiche technique (tonalité, tempo…), vidéo, relevés, lecteur, grille
  scripts/practice.ts   pilotage du lecteur YouTube par les touches des relevés et le lecteur
  layouts/BaseLayout.astro
  pages/
    index.astro         bibliothèque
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
