# HT Mignon Official

Site officiel de HT Mignon ATAHORA : musique, clips, galerie, actualités et contacts.

**Site publié :** https://htmignonofficiel.github.io/ht-mignon-official/  
**Dépôt :** https://github.com/htmignonOfficiel/ht-mignon-official

## Catalogue musical

Le catalogue est alimenté par `content.js`. Les 11 entrées musicales affichées sont :

- YOKA FLOW
- ZALA PRÊT
- JE SUIS DIPLÔMÉ
- DANCE YA MAPUKA
- MBOKA NANGA
- TACTIQUE FLOW
- NAO BOULEZ BA L’AR — version audio chantée avec G BOY 47
- NAO BOULEZ BA L’AR — version instrumentale
- ESPOIR
- JE T’AIME — CHALLENGE NORD-UBANGI
- KUSSOGO — LA VIE QU’ON MÈNE

Les sept nouveaux fichiers MP3 sont placés dans `assets/music/`. Les quatre titres historiques valides sont conservés à la racine du dépôt. Les anciens fichiers de 2 octets à la racine ne sont pas utilisés par le catalogue.

## Ajouter une musique

1. Déposez le fichier MP3 dans `assets/music/`.
2. Ajoutez un objet dans le tableau `musics` de `content.js` avec `title`, `artist`, `audio`, `style` et `description`.
3. Utilisez le chemin exact du fichier, par exemple :

```js
{
  title: "NOUVEAU TITRE",
  artist: "HT Mignon",
  audio: "assets/music/nouveau-titre.mp3",
  style: "Afrobeat",
  description: "Nouvelle sortie officielle"
}
```

## Photos

La galerie ne doit afficher que les images réellement présentes dans le dépôt. Pour ajouter une photo, téléversez-la dans `assets/covers/` puis ajoutez son chemin exact dans le tableau `photos` de `content.js`. En attendant, la galerie affiche un message au lieu d'images cassées.

## Publication et mode hors connexion

Le site est hébergé avec GitHub Pages. Les modifications poussées sur la branche `main` sont publiées automatiquement après le déploiement.

L'application web installable (PWA) met en cache les fichiers essentiels. Les morceaux doivent être enregistrés avec le bouton « Garder hors ligne » pendant qu'une connexion Internet est disponible. Les pages et les morceaux enregistrés peuvent ensuite être consultés hors connexion. Les vidéos et les liens vers des plateformes externes nécessitent une connexion.

Le lecteur affiche les durées réelles des fichiers audio ; aucun compteur d'écoute fictif n'est utilisé. Les boutons de téléchargement et d'ouverture externe demandent une confirmation.
