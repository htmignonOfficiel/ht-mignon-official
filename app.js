
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  const data = window.HTMignonContent || {};

  const musiques = Array.isArray(data.musics) ? data.musics : [];
  const videos = Array.isArray(data.videos) ? data.videos : [];
  const photos = Array.isArray(data.photos) ? data.photos : [];
  const actualites = Array.isArray(data.news) ? data.news : [];

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  // Préparer correctement le chemin du fichier audio.
  function audioURL(filename) {
    if (!filename) return "";

    let name = String(filename).trim();

    if (/^https?:\/\//i.test(name)) {
      return name;
    }

    try {
      name = decodeURIComponent(name);
    } catch (error) {
      // Conserver le nom original si le décodage échoue.
    }

    name = name.replace(/^\.\/+/, "");

    return "./" + name.split("/").map(function (part) {
      return encodeURIComponent(part);
    }).join("/");
  }

  // Menu mobile
  const menuBtn = document.getElementById("menuBtn");
  const navigation = document.getElementById("navigation");

  if (menuBtn && navigation) {
    menuBtn.addEventListener("click", function () {
      navigation.classList.toggle("active");
    });

    navigation.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navigation.classList.remove("active");
      });
    });
  }

  // Musiques
  const musicList = document.getElementById("musicList");

  if (musicList) {
    musicList.innerHTML = musiques.length
      ? musiques.map(function (music) {
          const src = audioURL(music.audio);

          return `
            <article class="item">
              ${music.cover
                ? `<img class="cover" src="${escapeHTML(music.cover)}"
                    alt="${escapeHTML(music.title)}" loading="lazy">`
                : `<div class="cover">🎵</div>`}

              <h3>${escapeHTML(music.title || "Titre sans nom")}</h3>
              <p>${escapeHTML(music.artist || "HT Mignon")}</p>
              <p>${escapeHTML(music.description || "")}</p>

              ${src
                ? `<audio controls preload="metadata"
                    class="audio-player" style="width:100%">
                    <source src="${escapeHTML(src)}" type="audio/mpeg">
                    Votre navigateur ne peut pas lire ce fichier audio.
                   </audio>
                   <p class="audio-status" aria-live="polite"></p>`
                : `<p class="audio-status">Fichier audio à ajouter.</p>`}
            </article>
          `;
        }).join("")
      : "<p>Aucune musique disponible.</p>";

    musicList.querySelectorAll("audio").forEach(function (player) {
      player.addEventListener("error", function () {
        const status = player.parentElement.querySelector(".audio-status");

        if (status) {
          status.textContent =
            "Fichier introuvable : vérifiez le nom exact du MP3 sur GitHub.";
        }
      });

      player.addEventListener("playing", function () {
        const status = player.parentElement.querySelector(".audio-status");
        if (status) status.textContent = "";
      });
    });
  }

  // Vidéos
  const videoList = document.getElementById("videoList");

  if (videoList) {
    videoList.innerHTML = videos.length
      ? videos.map(function (video) {
          const id = String(video.youtubeId || "");
          const validId = /^[a-zA-Z0-9_-]{11}$/.test(id);

          return `
            <article class="item">
              <h3>${escapeHTML(video.title)}</h3>
              <p>${escapeHTML(video.description || "")}</p>
              ${validId
                ? `<iframe width="100%" height="220"
                    src="https://www.youtube-nocookie.com/embed/${id}"
                    title="${escapeHTML(video.title)}"
                    loading="lazy" allowfullscreen></iframe>`
                : `<p>Vidéo bientôt disponible.</p>`}
            </article>
          `;
        }).join("")
      : "<p>Aucun clip disponible.</p>";
  }

  // Galerie
  const galleryList = document.getElementById("galleryList");

  if (galleryList) {
    galleryList.innerHTML = photos.length
      ? photos.map(function (photo) {
          const url = typeof photo === "string" ? photo : photo.image;

          return url
            ? `<article class="item">
                <img class="cover" src="${escapeHTML(url)}"
                alt="Photo HT Mignon" loading="lazy">
               </article>`
            : "";
        }).join("")
      : "<p>Mes photos seront bientôt disponibles.</p>";
  }

  // Actualités
  const newsList = document.getElementById("newsList");

  if (newsList) {
    newsList.innerHTML = actualites.length
      ? actualites.map(function (news) {
          return `
            <article class="item">
              ${news.image
                ? `<img class="cover" src="${escapeHTML(news.image)}"
                    alt="${escapeHTML(news.title)}" loading="lazy">`
                : ""}
              <h3>${escapeHTML(news.title)}</h3>
              <p>${escapeHTML(news.date || "")}</p>
              <p>${escapeHTML(news.description || "")}</p>
            </article>
          `;
        }).join("")
      : "<p>Aucune actualité disponible.</p>";
  }

  console.log("HT Mignon Official chargé.");
  console.log("Chansons :", musiques.length);
  console.log("Vidéos :", videos.length);
  console.log("Photos :", photos.length);
  console.log("Actualités :", actualites.length);
});
