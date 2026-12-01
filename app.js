
// HT MIGNON OFFICIAL
// Application artistique officielle

document.addEventListener("DOMContentLoaded", function () {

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

  // DONNÉES MUSICALES
  const musiques = [
    {
      titre: "ZALA PRÊT",
      artiste: "HT Mignon",
      description: "Nouvelle musique"
    },
    {
      titre: "ESPOIR",
      artiste: "HT Mignon",
      description: "Un message d'espoir"
    },
    {
      titre: "TAC TIC FLOW",
      artiste: "HT Mignon",
      description: "Univers Drill"
    }
  ];

  // DONNÉES VIDÉOS
  const videos = [];

  // GALERIE PHOTOS
  const photos = [];

  // ACTUALITÉS
  const actualites = [
    {
      titre: "Bienvenue dans mon univers",
      contenu: "Suivez mes projets, mes chansons et mes prochaines sorties."
    }
  ];

  // AFFICHAGE DES ACTUALITÉS
  const newsList = document.getElementById("newsList");

  if (newsList) {
    newsList.innerHTML = actualites.map(function (news) {
      return `
        <article class="item">
          <h3>${news.titre}</h3>
          <p>${news.contenu}</p>
        </article>
      `;
    }).join("");
  }

  // INFORMATIONS POUR LES PROCHAINES FONCTIONNALITÉS
  console.log("Bienvenue dans HT Mignon Official !");
  console.log("Musiques :", musiques);
  console.log("Vidéos :", videos);
  console.log("Photos :", photos);

});
