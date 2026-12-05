# HT Mignon Official

Site officiel de HT Mignon ATAHORA, artiste congolais : musique, clips, galerie, actualités et contacts.

**Site publié :** https://htmignonofficiel.github.io/ht-mignon-official/  
**Dépôt :** https://github.com/htmignonOfficiel/ht-mignon-official

## Fichiers principaux

- `index.html` : structure et sections du site.
- `style.css` : identité visuelle responsive bleu nuit, bleu électrique et or.
- `app.js` : menu mobile, recherche musicale, lecteur, durées, partage et affichage des contenus.
- `content.js` : catalogue des musiques, vidéos, photos et actualités.
- `manifest.webmanifest`, `sw.js`, `icon.svg` : base de l'application web installable (PWA).

## Ajouter une musique

1. Déposez le vrai fichier MP3 dans le dépôt GitHub (de préférence dans `assets/music/`).
2. Dans `content.js`, ajoutez un objet dans `musics` avec `title`, `artist`, `audio` et `description`.
3. Exemple :

```js
{
  title: "NOUVEAU TITRE",
  artist: "HT Mignon",
  audio: "assets/music/nouveau-titre.mp3",
  description: "Nouvelle sortie officielle"
}
```

Le lecteur affiche la durée réelle quand le navigateur charge les métadonnées audio. Les boutons de téléchargement et de partage sont générés automatiquement.

## Ajouter un clip YouTube

Dans `content.js`, ajoutez un objet dans `videos` :

```js
{
  title: "Titre du clip",
  youtubeId: "IDENTIFIANT_11_CARACTERES",
  description: "Description du clip"
}
```

L'identifiant est la partie après `v=` dans une URL YouTube ou après `youtu.be/`.

## Ajouter des photos et actualités

Photos : ajoutez les images dans le dépôt puis renseignez leur chemin dans `photos` :

```js
{ image: "assets/images/photo-01.jpg", alt: "HT Mignon en séance photo" }
```

Actualités : ajoutez un objet dans `news` avec une date au format `AAAA-MM-JJ`, un titre et une description.

## Publication et limites

Le site est statique et hébergé avec GitHub Pages. Les modifications poussées sur la branche `main` sont publiées automatiquement après le déploiement de GitHub Pages.

L'espace fans actuel permet le partage du site et l'accès aux réseaux. Il ne stocke pas de commentaires publics ni de comptes utilisateurs : cela nécessiterait un service backend et une politique de confidentialité.

Les fichiers audio de 2 octets présents dans le dépôt ne sont pas des MP3 exploitables. Le lecteur active uniquement les quatre fichiers MP3 valides actuellement présents : YOKA FLOW, ZALA PRÊT, JE SUIS DIPLÔMÉ et DANCE YA MAPUKA. MBOKA NANGA, TACTIQUE FLOW et NAO BOULEZ BA L’AR restent affichés sans bouton de lecture jusqu'à l'ajout de leurs vrais fichiers MP3 dans `assets/music/`.

Les compteurs de lecture affichent la durée et le temps écoulé du lecteur local ; aucun nombre de vues fictif n'est affiché.
