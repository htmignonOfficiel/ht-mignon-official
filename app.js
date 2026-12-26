document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  const data = window.HTMignonContent || {};
  const tracks = Array.isArray(data.musics) ? data.musics : [];
  const videos = Array.isArray(data.videos) ? data.videos : [];
  const photos = Array.isArray(data.photos) ? data.photos : [];
  const news = Array.isArray(data.news) ? data.news : [];
  const $ = (id) => document.getElementById(id);

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[char]);
  }
  function safeURL(value) {
    if (!value) return "";
    try {
      const url = new URL(value, window.location.href);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  }
  function audioURL(value) {
    if (!value) return "";
    if (/^https?:\/\//i.test(value)) return safeURL(value);
    return "./" + String(value).split("/").map(part => encodeURIComponent(part)).join("/");
  }
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins + ":" + String(secs).padStart(2, "0");
  }
  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // Menu accessible sur téléphone.
  const menuBtn = $("menuBtn");
  const navigation = $("navigation");
  if (menuBtn && navigation) {
    menuBtn.addEventListener("click", () => {
      const opened = navigation.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(opened));
      menuBtn.setAttribute("aria-label", opened ? "Fermer le menu" : "Ouvrir le menu");
      menuBtn.textContent = opened ? "×" : "☰";
    });
    navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Ouvrir le menu");
      menuBtn.textContent = "☰";
    }));
  }


  // Recherche générale dans les titres, vidéos et actualités.
  const siteSearch = $("siteSearch");
  const siteSearchResults = $("siteSearchResults");
  siteSearch?.addEventListener("input", () => {
    const term = siteSearch.value.trim().toLocaleLowerCase("fr");
    if (!siteSearchResults) return;
    if (!term) { siteSearchResults.hidden = true; siteSearchResults.innerHTML = ""; return; }
    const matches = [];
    tracks.forEach(item => {
      if ([item.title, item.artist, item.description].join(" ").toLocaleLowerCase("fr").includes(term))
        matches.push({type:"Musique", title:item.title, detail:item.artist, href:"#musique"});
    });
    videos.forEach(item => {
      if ([item.title, item.description].join(" ").toLocaleLowerCase("fr").includes(term))
        matches.push({type:"Vidéo", title:item.title, detail:item.description || "Clip officiel", href:"#videos"});
    });
    news.forEach(item => {
      if ([item.title, item.description].join(" ").toLocaleLowerCase("fr").includes(term))
        matches.push({type:"Actualité", title:item.title, detail:item.description, href:"#actualites"});
    });
    siteSearchResults.innerHTML = matches.length
      ? matches.slice(0,12).map(item => '<a class="search-result" href="' + item.href + '"><small>' + escapeHTML(item.type) + '</small><strong>' + escapeHTML(item.title) + '</strong><span>' + escapeHTML(item.detail) + '</span></a>').join("")
      : '<p class="search-no-result">Aucun résultat. Essaie un autre mot-clé.</p>';
    siteSearchResults.hidden = false;
  });

  // Bibliothèque musicale, recherche, téléchargement et minutage réel du lecteur.
  const musicList = $("musicList");
  const musicSearch = $("musicSearch");
  const musicCount = $("musicCount");
  const nowPlaying = $("nowPlaying");
  let activeAudio = null;
  const FAVORITES_KEY = "htmignon-favorites-v1";
  const RECENT_KEY = "htmignon-recent-v1";
  let libraryMode = "all";
  const PLAYLISTS_KEY = "htmignon-playlists-v1";
  const defaultPlaylists = [
    {id:"motivation",name:"Motivation",tracks:tracks.map((t,i)=>/diplômé|espoir/i.test(t.title||"")?i:-1).filter(i=>i>=0)},
    {id:"ambiance",name:"Ambiance & danse",tracks:tracks.map((t,i)=>/dance|mapuka|kussogo/i.test(t.title||"")?i:-1).filter(i=>i>=0)},
    {id:"afro-rap",name:"Afrobeat & Rap",tracks:tracks.map((t,i)=>/afro|rap|flow|mboka|nao/i.test((t.style||"")+" "+(t.title||""))?i:-1).filter(i=>i>=0)}
  ];
  function readPlaylists(){
    try { const saved=JSON.parse(localStorage.getItem(PLAYLISTS_KEY)||"null"); if(Array.isArray(saved)) return saved; } catch(_){}
    try { localStorage.setItem(PLAYLISTS_KEY,JSON.stringify(defaultPlaylists)); } catch(_){}
    return defaultPlaylists.map(p=>({...p,tracks:[...p.tracks]}));
  }
  let playlists=readPlaylists();
  let activePlaylistId=null;
  function savePlaylists(){try{localStorage.setItem(PLAYLISTS_KEY,JSON.stringify(playlists));}catch(_){}}
  function renderPlaylists(){
    const host=$("playlistCollection"); if(!host)return;
    host.innerHTML=playlists.map(p=>`<div class="playlist-chip-wrap"><button type="button" class="playlist-chip ${activePlaylistId===p.id?"active":""}" data-playlist-id="${escapeHTML(p.id)}"><span>♫</span><strong>${escapeHTML(p.name)}</strong><small>${p.tracks.length} titre(s)</small></button>${!["motivation","ambiance","afro-rap"].includes(p.id)?`<button class="playlist-delete" type="button" data-delete-playlist="${escapeHTML(p.id)}" aria-label="Supprimer ${escapeHTML(p.name)}">×</button>`:""}</div>`).join("")+`<button type="button" class="playlist-chip playlist-all ${activePlaylistId===null?"active":""}" data-playlist-id="">＋ Toutes les playlists</button>`;
  }
  function readStoredArray(key) { try { const value=JSON.parse(localStorage.getItem(key)||"[]"); return Array.isArray(value)?value:[]; } catch (_) { return []; } }
  let favorites=readStoredArray(FAVORITES_KEY).filter(i=>Number.isInteger(i)&&i>=0&&i<tracks.length);
  let recentTracks=readStoredArray(RECENT_KEY).filter(i=>Number.isInteger(i)&&i>=0&&i<tracks.length);
  function saveFavorites(){ try{localStorage.setItem(FAVORITES_KEY,JSON.stringify(favorites));}catch(_){} if($("favoriteCount")) $("favoriteCount").textContent=String(favorites.length); }
  function saveRecent(index){ recentTracks=[index,...recentTracks.filter(item=>item!==index)].slice(0,20); try{localStorage.setItem(RECENT_KEY,JSON.stringify(recentTracks));}catch(_){} }
  function setLibraryMode(mode){ libraryMode=mode; [["showAllTracks","all"],["showFavoriteTracks","favorites"],["showRecentTracks","recent"]].forEach(([id,value])=>$(id)?.classList.toggle("active",mode===value)); renderMusic(musicSearch?.value||""); }
  function renderMusic(query = "") {
    if (!musicList) return;
    const term = query.trim().toLocaleLowerCase("fr");
    let filtered=tracks.map((track,index)=>({track,index})).filter(({track,index})=>
      [track.title,track.artist,track.description,track.style,track.version].join(" ").toLocaleLowerCase("fr").includes(term) &&
      (libraryMode!=="favorites"||favorites.includes(index)) &&
      (libraryMode!=="recent"||recentTracks.includes(index)) &&
      (!activePlaylistId || playlists.some(p=>p.id===activePlaylistId&&p.tracks.includes(index)))
    );
    if(libraryMode==="recent") filtered.sort((x,y)=>recentTracks.indexOf(x.index)-recentTracks.indexOf(y.index));
    if (musicCount) musicCount.textContent = filtered.length + " titre(s)";
    saveFavorites();
    musicList.innerHTML = filtered.length ? filtered.map(({track,index}) => {
      const src = audioURL(track.audio);
      const title = escapeHTML(track.title || "Titre sans nom");
      const artist = escapeHTML(track.artist || "HT Mignon");
      const description = escapeHTML(track.description || "");
      return `<article class="music-card">
        <button class="favorite-track ${favorites.includes(index) ? "is-favorite" : ""}" type="button" data-track-index="${index}" aria-label="${favorites.includes(index) ? "Retirer des favoris" : "Ajouter aux favoris"}" aria-pressed="${favorites.includes(index)}">${favorites.includes(index) ? "♥" : "♡"}</button>
        <div class="music-art" aria-hidden="true">♫</div>
        <h3>${title}</h3><p class="artist">${artist}</p>
        ${track.version ? `<span class="version-tag">${escapeHTML(track.version)}</span>` : ""}
        ${track.style ? `<p class="genre-tag">Style : ${escapeHTML(track.style)}</p>` : ""}
        <p class="description">${description}</p>
        ${src ? `<audio class="audio-player" controls preload="metadata" src="${escapeHTML(src)}" aria-label="Écouter ${title}"></audio>
          <div class="track-meta"><span class="duration">Durée : chargement…</span><span class="remaining">Restant : --:--</span></div>
          <div class="track-actions"><select class="mini-button add-playlist-select" aria-label="Choisir une playlist" data-track-index="${index}"><option value="">Ajouter à…</option>${playlists.map(p=>`<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`).join("")}</select><button class="mini-button add-to-playlist" type="button" data-track-index="${index}">＋</button><a class="mini-button download-track" href="${escapeHTML(src)}" download="${title}.mp3">Télécharger ↓</a><button class="mini-button offline-track" type="button" data-audio="${escapeHTML(src)}" data-title="${title}">Garder hors ligne</button><button class="mini-button share-track" type="button" data-title="${title}">Partager ↗</button></div>
          <p class="audio-status" aria-live="polite"></p>`
        : `<p class="audio-status">Audio original à ajouter pour activer l'écoute.</p>`}
      </article>`;
    }).join("") : '<p class="muted">Aucun titre ne correspond à votre recherche.</p>';

    musicList.querySelectorAll("audio").forEach(player => {
      const card = player.closest(".music-card");
      const duration = card.querySelector(".duration");
      const remaining = card.querySelector(".remaining");
      const status = card.querySelector(".audio-status");
      player.addEventListener("loadedmetadata", () => {
        duration.textContent = "Durée : " + formatTime(player.duration);
      });
      player.addEventListener("timeupdate", () => {
        remaining.textContent = "Restant : " + formatTime(Math.max(0, player.duration - player.currentTime));
        if (activeAudio === player) {
          $("npElapsed").textContent = formatTime(player.currentTime);
          $("npRemaining").textContent = "−" + formatTime(Math.max(0, player.duration - player.currentTime));
        }
      });
      player.addEventListener("play", () => {
        const trackIndex=tracks.findIndex(item=>item.audio&&audioURL(item.audio)===player.currentSrc);
        if(trackIndex>=0) saveRecent(trackIndex);
        musicList.querySelectorAll("audio").forEach(other => { if (other !== player) other.pause(); });
        activeAudio = player;
        nowPlaying.hidden = false;
        $("npTitle").textContent = card.querySelector("h3").textContent;
        $("npArtist").textContent = card.querySelector(".artist").textContent;
        $("npElapsed").textContent = formatTime(player.currentTime);
        $("npRemaining").textContent = "−" + formatTime(Math.max(0, player.duration - player.currentTime));
      });
      player.addEventListener("canplay", () => {
        status.textContent = "Fichier audio prêt à être écouté.";
      });
      player.addEventListener("error", () => {
        const code = player.error ? player.error.code : 0;
        const details = code === 4 ? "format ou adresse du fichier non reconnu" : "fichier absent ou illisible";
        status.textContent = "Lecture impossible : " + details + ". Le MP3 original doit être vérifié.";
        duration.textContent = "Durée : indisponible";
      });
      player.addEventListener("ended", () => {
        if (activeAudio === player) nowPlaying.hidden = true;
      });
      card.querySelector(".share-track")?.addEventListener("click", async () => {
        const shareData = { title: card.querySelector("h3").textContent, text: "Écoutez ce titre de HT Mignon", url: window.location.href.split("#")[0] + "#musique" };
        try {
          if (navigator.share) await navigator.share(shareData);
          else if (navigator.clipboard) { await navigator.clipboard.writeText(shareData.url); showToast("Lien de la musique copié."); }
          else showToast("Copiez l'adresse du site pour partager.");
        } catch (_) { /* L'utilisateur a annulé le partage. */ }
      });
    });
  }
  renderPlaylists();
  renderMusic();
  $("createPlaylist")?.addEventListener("click",()=>{
    const field=$("playlistName"); const name=(field?.value||"").trim();
    if(!name){showToast("Donne un nom à ta playlist.");field?.focus();return;}
    if(playlists.some(p=>p.name.toLocaleLowerCase("fr")===name.toLocaleLowerCase("fr"))){showToast("Cette playlist existe déjà.");return;}
    playlists.push({id:"custom-"+Date.now().toString(36),name,tracks:[]}); savePlaylists(); renderPlaylists(); renderMusic(musicSearch?.value||""); field.value=""; showToast("Playlist créée !");
  });
  $("playlistCollection")?.addEventListener("click",event=>{
    const del=event.target.closest("[data-delete-playlist]");
    if(del){const id=del.dataset.deletePlaylist;const p=playlists.find(x=>x.id===id);if(!p||!confirm("Supprimer la playlist « "+p.name+" » ?"))return;playlists=playlists.filter(x=>x.id!==id);if(activePlaylistId===id)activePlaylistId=null;savePlaylists();renderPlaylists();renderMusic(musicSearch?.value||"");return;}
    const btn=event.target.closest("[data-playlist-id]");if(!btn)return;
    activePlaylistId=btn.dataset.playlistId||null;renderPlaylists();renderMusic(musicSearch?.value||"");
  });
  musicList?.addEventListener("click",event=>{
    const add=event.target.closest(".add-to-playlist");if(!add)return;
    const card=add.closest(".music-card");const select=card?.querySelector(".add-playlist-select");
    const id=select?.value;const index=Number(add.dataset.trackIndex);const p=playlists.find(x=>x.id===id);
    if(!p){showToast("Choisis d'abord une playlist.");return;}
    if(!p.tracks.includes(index))p.tracks.push(index);
    savePlaylists();renderPlaylists();renderMusic(musicSearch?.value||"");showToast("Ajouté à « "+p.name+" » !");
  });
  $("showAllTracks")?.addEventListener("click",()=>setLibraryMode("all"));
  $("showFavoriteTracks")?.addEventListener("click",()=>setLibraryMode("favorites"));
  $("showRecentTracks")?.addEventListener("click",()=>setLibraryMode("recent"));
  $("shuffleTracks")?.addEventListener("click",()=>{
    setLibraryMode("all");
    const candidates=[...musicList.querySelectorAll("audio")];
    if(!candidates.length){showToast("Aucun morceau disponible.");return;}
    const player=candidates[Math.floor(Math.random()*candidates.length)];
    player.play().then(()=>player.scrollIntoView({behavior:"smooth",block:"center"})).catch(()=>showToast("Appuie sur Lecture pour démarrer."));
  });
  musicList?.addEventListener("click",event=>{
    const button=event.target.closest(".favorite-track"); if(!button)return;
    const index=Number(button.dataset.trackIndex); if(!Number.isInteger(index)||!tracks[index])return;
    favorites=favorites.includes(index)?favorites.filter(item=>item!==index):[...favorites,index];
    saveFavorites(); showToast(favorites.includes(index)?"Ajouté à tes favoris ♥":"Retiré de tes favoris."); renderMusic(musicSearch?.value||"");
  });
  musicSearch?.addEventListener("input",event=>renderMusic(event.target.value));


  // Enregistrer un titre sur le téléphone pour l'écoute hors connexion.
  musicList?.addEventListener("click", async (event) => {
    const button = event.target.closest(".offline-track");
    if (!button) return;
    const audioUrl = button.dataset.audio;
    const title = button.dataset.title || "ce titre";
    if (!("caches" in window)) {
      showToast("Le stockage hors ligne n'est pas disponible sur ce navigateur.");
      return;
    }
    if (!window.confirm("Autoriser l'enregistrement de « " + title + " » sur cet appareil pour l'écouter hors connexion ?")) return;
    const oldLabel = button.textContent;
    button.disabled = true;
    button.textContent = "Enregistrement…";
    try {
      const cache = await caches.open("ht-mignon-audio-v5");
      const existing = await cache.match(audioUrl);
      if (!existing) {
        const response = await fetch(audioUrl, { cache: "no-store" });
        const type = response.headers.get("content-type") || "";
        if (!response.ok || response.status !== 200 || type.includes("text/html")) {
          throw new Error("Le fichier audio n'est pas disponible.");
        }
        await cache.put(audioUrl, response.clone());
      }
      button.textContent = "Disponible hors ligne ✓";
      const status = button.closest(".music-card")?.querySelector(".audio-status");
      if (status) status.textContent = "Ce titre est enregistré sur cet appareil et pourra être écouté sans Internet.";
      showToast("Titre enregistré pour l'écoute hors connexion.");
    } catch (error) {
      button.textContent = oldLabel;
      showToast("Échec de l'enregistrement : vérifie ta connexion Internet.");
      console.warn("Cache audio impossible :", error);
    } finally {
      button.disabled = false;
    }
  });

  // Demander l'accord avant de lancer un téléchargement ou d'ouvrir un site externe.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    if (link.hasAttribute("download")) {
      const fileName = link.getAttribute("download") || "ce fichier";
      if (!window.confirm("Autoriser le téléchargement de « " + fileName + " » sur cet appareil ?")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    const rawHref = link.getAttribute("href") || "";
    if (rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      if (!window.confirm("Autoriser l'ouverture de cette application externe ?")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    try {
      const target = new URL(link.href, window.location.href);
      if ((target.protocol === "https:" || target.protocol === "http:") && target.origin !== window.location.origin) {
        if (!window.confirm("Tu vas ouvrir un site ou une chaîne externe : " + target.hostname + ". Continuer ?")) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }
    } catch (_) {}
  }, true);

  // Les vidéos sont intégrées uniquement lorsqu'un véritable identifiant YouTube est fourni.
  const videoList = $("videoList");
  if (videoList) {
    const available = videos.filter(video => /^[a-zA-Z0-9_-]{11}$/.test(String(video.youtubeId || "")));
    videoList.innerHTML = available.length ? available.map(video => `
      <article class="video-card">
        <iframe width="100%" height="210" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}" title="${escapeHTML(video.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        <h3>${escapeHTML(video.title)}</h3><p>${escapeHTML(video.description || "")}</p>
      </article>`).join("") : `<article class="video-card"><div class="video-placeholder"><span>▶</span></div><h3>Retrouvez mes clips officiels</h3><p>Les vidéos seront intégrées ici au fur et à mesure. En attendant, retrouvez-les sur ma chaîne YouTube.</p></article>`;
  }

  // Galerie photo : images locales compatibles hors ligne + visionneuse plein écran.
  const galleryList = $("galleryList");
  if (galleryList) {
    const validPhotos = photos.map(photo => typeof photo === "string" ? { image: photo, alt: "Photo HT Mignon" } : photo)
      .filter(photo => photo && photo.image && (safeURL(photo.image) || !/^[a-z]+:/i.test(photo.image)));
    galleryList.innerHTML = validPhotos.length ? validPhotos.map((photo, index) => {
      const src = safeURL(photo.image) || audioURL(photo.image);
      const alt = escapeHTML(photo.alt || "Photo officielle HT Mignon");
      return `<button class="gallery-item" type="button" data-gallery-index="${index}" aria-label="Agrandir : ${alt}">
        <img src="${escapeHTML(src)}" alt="${alt}" loading="lazy" decoding="async">
        <span class="gallery-image-fallback" aria-hidden="true">HT<br><small>MIGNON OFFICIEL</small></span>
        <span class="gallery-item-caption">${alt}<b>⤢</b></span>
      </button>`;
    }).join("") : '<div class="gallery-empty"><strong>Galerie en préparation</strong><p>Les affiches et photos officielles seront visibles ici, y compris hors connexion après leur premier chargement sur cet appareil.</p><span>HT MIGNON · GALERIE OFFICIELLE</span></div>';

    galleryList.querySelectorAll(".gallery-item img").forEach(img => {
      img.addEventListener("error", () => {
        img.classList.add("image-unavailable");
        img.closest(".gallery-item")?.classList.add("has-image-error");
      }, { once: true });
    });
    let lightbox = document.getElementById("galleryLightbox");
    if (!lightbox) {
      lightbox = document.createElement("dialog");
      lightbox.id = "galleryLightbox";
      lightbox.className = "gallery-lightbox";
      lightbox.innerHTML = '<button class="lightbox-close" type="button" aria-label="Fermer">×</button><button class="lightbox-prev" type="button" aria-label="Photo précédente">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lightbox-next" type="button" aria-label="Photo suivante">›</button>';
      document.body.appendChild(lightbox);
    }
    let currentPhoto = 0;
    const openPhoto = index => {
      currentPhoto = index;
      const photo = validPhotos[currentPhoto];
      if (!photo) return;
      const img = lightbox.querySelector("figure img");
      img.src = safeURL(photo.image) || audioURL(photo.image);
      img.alt = photo.alt || "Photo officielle HT Mignon";
      lightbox.querySelector("figcaption").textContent = img.alt;
      if (!lightbox.open) lightbox.showModal();
    };
    galleryList.addEventListener("click", event => {
      const tile = event.target.closest("[data-gallery-index]");
      if (tile) openPhoto(Number(tile.dataset.galleryIndex));
    });
    lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => openPhoto((currentPhoto - 1 + validPhotos.length) % validPhotos.length));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => openPhoto((currentPhoto + 1) % validPhotos.length));
    lightbox.addEventListener("click", event => { if (event.target === lightbox) lightbox.close(); });
    document.addEventListener("keydown", event => {
      if (!lightbox.open) return;
      if (event.key === "ArrowRight") openPhoto((currentPhoto + 1) % validPhotos.length);
      if (event.key === "ArrowLeft") openPhoto((currentPhoto - 1 + validPhotos.length) % validPhotos.length);
    });
  }

  // Actualités et dates formatées en français.
  const newsList = $("newsList");
  if (newsList) {
    newsList.innerHTML = news.length ? news.map(item => {
      const date = item.date && !Number.isNaN(Date.parse(item.date))
        ? new Intl.DateTimeFormat("fr-FR", { day:"numeric", month:"long", year:"numeric" }).format(new Date(item.date + "T12:00:00"))
        : "";
      return `<article class="news-card"><time>${escapeHTML(date)}</time><h3>${escapeHTML(item.title || "Actualité HT Mignon")}</h3><p>${escapeHTML(item.description || "")}</p></article>`;
    }).join("") : '<div class="gallery-empty">Les prochaines actualités seront publiées ici.</div>';
  }

  // Liens sociaux officiels communiqués par l'artiste.
  const socials = [
    ["Facebook · HT Mignon", "https://www.facebook.com/HTMignon"],
    ["Facebook · HTmignon243", "https://www.facebook.com/HTmignon243"],
    ["Facebook · Page", "https://www.facebook.com/profile.php?id=61594809815158"],
    ["Facebook · Profil", "https://www.facebook.com/profile.php?id=100082989048852"],
    ["TikTok officiel · @art_ht_mignon", "https://www.tiktok.com/@art_ht_mignon"],
    ["TikTok · @htmignonofficiel", "https://www.tiktok.com/@htmignonofficiel"],
    ["YouTube", "https://www.youtube.com/@HTMignonATAHORA"]
  ];
  const socialLinks = $("socialLinks");
  if (socialLinks) socialLinks.innerHTML = socials.map(([label, url]) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} ↗</a>`).join("");

  $("shareButton")?.addEventListener("click", async () => {
    const shareData = { title: "HT Mignon Officiel", text: "Découvrez l'univers musical de HT Mignon ATAHORA.", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) { await navigator.clipboard.writeText(shareData.url); showToast("Lien du site copié."); }
      else showToast("Partagez : " + shareData.url);
    } catch (_) { /* Partage annulé. */ }
  });
  $("year").textContent = new Date().getFullYear();

  // Installation PWA : bouton toujours visible sur les appareils compatibles.
  let deferredInstallPrompt = null;
  const installButton = $("installAppButton");
  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;

  if (installButton) {
    if (isStandalone()) {
      installButton.hidden = true;
    } else {
      installButton.hidden = false;
      installButton.textContent = "⬇ Installer l’application";
    }
    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      deferredInstallPrompt = event;
      installButton.hidden = false;
    });
    installButton.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        showToast("Sur Android : ouvre le menu ⋮ de Chrome, puis choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
        return;
      }
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice && choice.outcome === "accepted") {
        installButton.hidden = true;
        showToast("Installation acceptée. Retrouve HT Mignon dans tes applications.");
      }
    });
    window.addEventListener("appinstalled", () => {
      installButton.hidden = true;
      deferredInstallPrompt = null;
      showToast("HT Mignon est installé sur cet appareil.");
    });
  }

  // Enregistrement du service worker pour la base PWA.
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(registration => registration.update()).catch(error => console.warn("PWA non activée :", error)));
  }
  console.info("HT Mignon Officiel initialisé.");
});