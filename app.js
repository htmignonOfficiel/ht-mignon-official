
/* ==========================================
   HT MIGNON OFFICIAL
   APPLICATION ARTISTIQUE
========================================== */

document.addEventListener("DOMContentLoaded", function () {

  // DONNEES CENTRALES
  const data = window.HTMignonContent || {};

  const musiques = Array.isArray(data.musics) ? data.musics : [];
  const videos = Array.isArray(data.videos) ? data.videos : [];
  const photos = Array.isArray(data.photos) ? data.photos : [];
  const actualites = Array.isArray(data.news) ? data.news : [];

  // PROTECTION DU TEXTE HTML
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

  // MENU DE NAVIGATION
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

  // AFFICHAGE DES MUSIQUES
  const musicList = document.getElementById("musicList");

  if (musicList) {
    musicList.innerHTML = musiques.length
      ? musiques.map(function (music) {

          const audioPath = music.audio
  ? String(music.audio)
      .split("/")
      .map(part => encodeURIComponent(part))
      .join("/")
  : "";

          return `
            <article class="item">

              ${music.cover ? `
                <img
                  class="cover"
                  src="${escapeHTML(music.cover)}"
                  alt="${escapeHTML(music.title)}"
                  loading="lazy">
              ` : `
                <div class="cover">🎵</div>
              `}

              <h3>${escapeHTML(music.title)}</h3>

              <p>${escapeHTML(music.artist || "HT Mignon")}</p>

              <p>${escapeHTML(music.description || "")}</p>

              ${audioPath ? `
                <audio controls preload="none">
                  <source
                    src="${escapeHTML(audioPath)}"
                    type="audio/mpeg">
                  Votre navigateur ne supporte pas la lecture audio.
                </audio>
              ` : `
                <p>Audio bientôt disponible.</p>
              `}

            </article>
          `;

        }).join("")
      : "<p>Aucune musique publiée pour le moment.</p>";
  }

  // AFFICHAGE DES VIDEOS YOUTUBE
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

              ${validId ? `
                <iframe
                  width="100%"
                  height="220"
                  src="https://www.youtube-nocookie.com/embed/${id}"
                  title="${escapeHTML(video.title)}"
                  loading="lazy"
                  allowfullscreen>
                </iframe>
              ` : `
                <p>Vidéo bientôt disponible.</p>
              `}

            </article>
          `;

        }).join("")
      : "<p>Aucun clip publié pour le moment.</p>";
  }

  // AFFICHAGE DE LA GALERIE
  const galleryList = document.getElementById("galleryList");

  if (galleryList) {
    galleryList.innerHTML = photos.length
      ? photos.map(function (photo) {

          const url = typeof photo === "string"
            ? photo
            : photo.image;

          return url ? `
            <article class="item">
              <img
                class="cover"
                src="${escapeHTML(url)}"
                alt="Photo HT Mignon"
                loading="lazy">
            </article>
          ` : "";

        }).join("")
      : "<p>Mes photos seront bientôt disponibles.</p>";
  }

  // AFFICHAGE DES ACTUALITES
  const newsList = document.getElementById("newsList");

  if (newsList) {
    newsList.innerHTML = actualites.length
      ? actualites.map(function (news) {

          return `
            <article class="item">

              ${news.image ? `
                <img
                  class="cover"
                  src="${escapeHTML(news.image)}"
                  alt="${escapeHTML(news.title)}"
                  loading="lazy">
              ` : ""}

              <h3>${escapeHTML(news.title)}</h3>

              <p>${escapeHTML(news.date || "")}</p>

              <p>${escapeHTML(news.description || "")}</p>

            </article>
          `;

        }).join("")
      : "<p>Aucune actualité publiée.</p>";
  }

  // CONFIRMATION
  console.log("HT Mignon Official est opérationnel !");
  console.log("Nombre de chansons :", musiques.length);
  console.log("Vidéos :", videos.length);
  console.log("Photos :", photos.length);
  console.log("Actualités :", actualites.length);

});
