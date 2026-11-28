# Le Bocage aux Sorts — La Sorcière du Val de Rouvre

Un petit RPG de sorcière, dans l'esprit de Skyrim. Printemps 1833, dans le bocage normand : vous êtes la nouvelle apprentie de la Mère Hamel, la vieille sorcière du marais. Vous ne connaissez ni le pays ni ses histoires : le jeu vous les raconte. Aucune connaissance préalable n'est nécessaire.

La carte est le **vrai territoire** d'Athis-Val de Rouvre et des environs, reconstitué d'après OpenStreetMap. Une case vaut environ 110 m.

**Jouer en ligne :** https://presto-opai.github.io/sorciere-du-bocage/

**Jouer en local :** ouvrir `index.html` dans un navigateur (ou le fichier unique `Le Bocage aux Sorts.html`, voir plus bas). Sur téléphone ou tablette, des boutons tactiles apparaissent. La partie se sauvegarde toute seule : en dormant, en changeant de carte, en terminant une quête, et toutes les 2 minutes.

## Commandes

| Touche | Action |
|---|---|
| ZQSD / flèches | Marcher (les haies bloquent, les chemins passent) |
| Espace | Parler, cueillir, ramasser, utiliser. Face à un homme hostile : parlementer. Face à un dormeur : le ligoter |
| F | Coup de bâton (bien plus fort par surprise) |
| 1 à 4 | Raccourcis : sorts, potions, vivres, sel bénit, poudre d'ortie |
| I | La besace et l'équipement (6 emplacements) |
| K | Les cinq voies (placer ses points) et le grimoire |
| J | Journal des quêtes, et l'onglet « Savoirs » (le pays, les créatures, le lexique) |
| M | Carte du Val de Rouvre |
| P | Réputation auprès des cinq factions, et soupçon |
| H | Aide |
| V | Balai magique (une fois gagné) |
| Échap | Fermer un menu ; en jeu, sauvegarder |

## Les cinq voies

Au départ, on choisit son origine (fille d'apothicaire, gardeuse de vaches, septième fille, fille d'aubergiste, braconnière), qui donne un premier pas dans deux voies. Ensuite, chaque niveau donne **2 points de savoir**.

| Voie | Ce qu'elle donne | Talents (niveaux 3, 6, 9) |
|---|---|---|
| Herbes & Potions | Potions et projectiles plus forts, recettes savantes | Main verte · Double brassée · Grand œuvre |
| Bâton | +1 dégât et +6 Vie par niveau | Coup d'arrêt · Garde · Moulinet |
| Sortilèges | +6 Fluide par niveau, sorts plus puissants | Économe · Longue haleine · Sorcière accomplie |
| Parole | Meilleurs prix, persuasion, parlementer avec les ennemis | Bagou · Bonne renommée · Voix des morts |
| Discrétion | On vous remarque de moins loin, coup par surprise | Pas de loup · Ombre des haies · Fille de la nuit |

On ne peut pas tout apprendre : en fin d'aventure, on a de quoi mener **deux voies très loin**, ou cinq voies à mi-chemin. Les épreuves difficiles et les meilleurs talents demandent des niveaux élevés, donc tout monter un peu ferme plus de portes que ça n'en ouvre. La Mère Hamel peut vous faire reprendre vos points (gratuit la première fois).

## Des quêtes à plusieurs issues

Presque toutes les quêtes se résolvent de plusieurs façons. Les choix entre crochets, comme `[Parole 5]`, `[Sortilèges 4]` ou `[Sel bénit]`, dépendent de votre voie, de vos sorts ou de votre besace. Quelques exemples :

- **Libérer la Mère Hamel** : réunir trois garants (réputation, Parole ou remèdes), la faire évader de nuit (Discrétion, sort, onguent), ou rendre service au brigadier (Bâton).
- **Le battant gardé par les chauffeurs** : se battre, endormir les gardes et les ligoter, parlementer avec leur chef, ou se glisser là sans être vue.
- **Le varou** : l'affronter, le suivre sans bruit, lui jeter le mauvais œil, lui parler, ou tracer une ligne de sel.
- **Le conseil municipal** : il faut des preuves contre Lecœur, et chaque voie a sa manière d'en trouver.

## Le reste du jeu

- **La cabane du Bois de la Mousse** : on la répare, puis on l'agrandit (15 améliorations : potager, séchoir, chaudron de cuivre, ruche, poulailler, mare, alambic…).
- **Potions** : 12 recettes. On cueille les herbes selon les vrais milieux (lisières, haies, marais, berges, vergers, landes, abords des églises), on brasse au chaudron, et on peut découvrir des recettes en expérimentant.
- **Sorts de sorcière** (pas de boule de feu) : Œil de la mare, Fièvre au saule, Mauvais œil, Sel du seuil, Écheveau de brume, Chat de la veillée, Sommeil du lavoir, Danse des fourolles.
- **Le monde** : cycle jour et nuit, chauffeurs sur les routes, varous, noyés, goubelins chapardeurs, chiens noirs, fourolles. Si on s'évanouit, on se réveille chez soi le lendemain.
- **Soupçon** : jeter des sorts devant témoins, voler en balai ou porter le chapeau pointu le fait monter. À 50, des marchands vous ferment leur porte ; à 75, les gendarmes vous cherchent. La messe du dimanche matin le fait baisser.

## Quêtes

- **Quête principale « Hazéline »** (5 actes) : l'apprentissage, le filateur de Flers, l'arrestation de la Mère Hamel, le battant, la nuit de la Saint-Jean. Plusieurs fins.
- **Quêtes majeures** : le balai de genêt, le varou de Ronfeugerai, la rivale de la Croix, les chauffeurs du Houlme, le familier.
- **9 petites quêtes**, et **6 quêtes de recettes** après la fin de l'histoire.

## Partager le jeu

`node outils/assembler.js` fabrique `Le Bocage aux Sorts.html` : tout le jeu dans un seul fichier, à envoyer tel quel. Il faut le relancer après chaque modification du code.

## Fichiers

`js/geo.js` (la carte réelle), `data.js` (objets, équipement, recettes, sorts, voies, origines, ennemis, cabane, savoirs), `npcs.js` (22 personnages), `quests.js` (quêtes et moteur), `world.js` (monde, combat, sorts, cabane), `render.js` et `sprites.js` (dessin), `ui.js` (HUD, boussole, menus), `cinematic.js` (titre, origine, cinématique, épilogue), `main.js` (boucle, clavier, tactile). `outils/gen_geo.py` régénère la carte, `outils/assembler.js` fabrique le fichier unique.

La version précédente du jeu est archivée dans le dossier voisin `Le Bocage aux Sorts - RPG (archive v1 - 2026-11-10)`.

Données cartographiques © contributeurs OpenStreetMap, licence ODbL.
