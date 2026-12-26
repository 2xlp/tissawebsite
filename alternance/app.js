/* TissaWeb — appli alternance.
   Profil, textes et suivi : dans ce navigateur (localStorage, clé tw-alt) + sauvegarde dans le compte (alt_comptes, actions compte / compte_save).
   Serveur (fonction tw-alternance) : reçoit seulement secteur + ville + mot-clé pour la recherche.
   Si la rédaction IA est activée côté serveur, le profil est envoyé pour écrire le texte (rien n'est stocké). */
(function () {
  "use strict";
  var API = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alternance";
  /* version Cursus (classe du Bachelor) : ?cursus=1 ouvre seulement Tissa Cards, dans un monde à part (joueurs, classement, salon, enchères) */
  // appli installée (écran d'accueil) : elle rouvre la dernière version utilisée (Cursus ou TissAlternance)
  var CURSUS = (function () {
    var q = /[?&]cursus=1/.test(location.search) || /cursus/i.test(location.hash);
    // lien venu de l'appli Cursus (même sans ?cursus=1) : on reste dans le jeu de la classe
    try { if (!q && /cursus-pigier-dijon\.netlify\.app/.test(document.referrer)) q = true; } catch (e) {}
    try {
      var appli = /[?&]source=appli/.test(location.search) || matchMedia("(display-mode: standalone)").matches || navigator.standalone;
      if (q) { sessionStorage.setItem("tw-cursus", "1"); localStorage.setItem("tw-mode", "cursus"); }
      else if (/[?&]cursus=0/.test(location.search)) { sessionStorage.removeItem("tw-cursus"); localStorage.setItem("tw-mode", "alt"); return false; }
      if (!q && appli && !sessionStorage.getItem("tw-cursus") && localStorage.getItem("tw-mode") === "cursus") { sessionStorage.setItem("tw-cursus", "1"); return true; }
      var c = q || sessionStorage.getItem("tw-cursus") === "1";
      if (!c && !appli) localStorage.setItem("tw-mode", "alt");
      return c;
    } catch (e) { return q; }
  })();
  if (CURSUS) { try { var mf = document.querySelector('link[rel="manifest"]'); if (mf) mf.href = "manifest-cursus.webmanifest"; } catch (e) {} }
  if (CURSUS) { var c27 = document.getElementById("css27"); if (c27) c27.remove(); } // le look 2027 est celui de TissAlternance : Cursus garde le sien
  if (CURSUS) document.documentElement.classList.add("cursus-jeu", "tc-on"); if (CURSUS) { var dN = new Date(); if (dN.getMonth() === 11 || (dN.getMonth() === 0 && dN.getDate() <= 6)) document.documentElement.classList.add("tc-noel"); }
  // version Cursus : d'autres cartes (univers du Bachelor) sur les mêmes numéros, le serveur ne change pas
  // LA carte ultime de Cursus : 1 seule existe, 1 chance sur 200 millions par carte (ou 5 éclats)
  var ULTIME = 2211361;
  // calendrier de l'Avent (Cursus) : 24 cartes de Noël + la carte Père Noël (10 cadeaux)
  var AVENT_ID = [2196791, 2198071, 2199351, 2200631, 2201911, 2203191, 2204471, 2205751, 2207031, 2208311, 2209591, 2210871, 2196792, 2198072, 2199352, 2200632, 2201912, 2203192, 2204472, 2205752, 2207032, 2208312, 2209592, 2197111], PERE_NOEL = 2197432, DIPLOME = 2198712;
  var ETER_ID = [2397431, 2397432, 2397433, 2397434, 2397435], ETERNELLES = [["Le Diamant Hope", "Le joyau maudit", "💎", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/The_Hope_Diamond_-_SIA.jpg/330px-The_Hope_Diamond_-_SIA.jpg"], ["La Pierre de Rosette", "La clé des hiéroglyphes", "🪨", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Rosetta_Stone.JPG/330px-Rosetta_Stone.JPG"], ["Le Masque d'Agamemnon", "L'or de Mycènes", "🎭", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Athens_%E2%80%94_Mask_of_Agamemnon.jpg/330px-Athens_%E2%80%94_Mask_of_Agamemnon.jpg"], ["Joyeuse", "L'épée des rois de France", "🗡️", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/%C3%89p%C3%A9e_du_sacre_des_rois_de_France%2C_dite_Joyeuse_-_Mus%C3%A9e_du_Louvre_Objets_d%27art_MS_84.jpg/330px-%C3%89p%C3%A9e_du_sacre_des_rois_de_France%2C_dite_Joyeuse_-_Mus%C3%A9e_du_Louvre_Objets_d%27art_MS_84.jpg"], ["Le Disque de Nebra", "La plus vieille carte du ciel", "🌙", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Himmelsscheibe_von_Nebra_-_Landesmuseum_f%C3%BCr_Vorgeschichte_in_Halle_-_HD.jpg/330px-Himmelsscheibe_von_Nebra_-_Landesmuseum_f%C3%BCr_Vorgeschichte_in_Halle_-_HD.jpg"]];
  var AVENT_C = [["Mozart", "Le génie de la musique", "🎼"], ["Beethoven", "Le maître de la symphonie", "🎹"], ["Shakespeare", "Le roi du théâtre", "🎭"], ["Jeanne d'Arc", "La guerrière de France", "⚔️"], ["Louis XIV", "Le Roi-Soleil", "☀️"], ["Christophe Colomb", "L'explorateur des océans", "⛵"], ["Isaac Newton", "Le maître de la gravité", "🍎"], ["Galilée", "Le regard vers les étoiles", "🔭"], ["Marie-Antoinette", "La reine de Versailles", "👸"], ["Charlemagne", "Le père de l'Europe", "🛡️"], ["Alexandre le Grand", "Le conquérant invaincu", "🏹"], ["Molière", "Le roi de la comédie", "🎪"], ["Gengis Khan", "Le maître des steppes", "🐎"], ["Marco Polo", "Le voyageur de la soie", "🧭"], ["Michel-Ange", "Le sculpteur divin", "🗿"], ["Van Gogh", "Le peintre des étoiles", "🌻"], ["Rembrandt", "Le maître de la lumière", "🖌️"], ["Toutânkhamon", "Le pharaon d'or", "🏺"], ["Jules César", "Le dictateur de Rome", "🏛️"], ["Copernic", "Celui qui a bougé la Terre", "🌍"], ["Henri IV", "Le bon roi", "🐓"], ["Élisabeth Ire", "La reine vierge", "👑"], ["Bach", "Le père de la musique", "🎻"], ["Cléopâtre", "La dernière reine d'Égypte", "🐍"]];
  if (CURSUS && window.TC && window.TC_CURSUS) { TC.SECTEURS = TC_CURSUS.SECTEURS; TC.EMOS = TC_CURSUS.EMOS; TC.SPECIALES = {}; TC.EDITIONS = TC.EDITIONS.slice(); TC.EDITIONS[7] = "Signée Cursus"; TC.SPECIALES[ULTIME] = { metier: "Le Boss de la promo", modele: "Diplôme en or massif", emo: "👑", img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Swedish_Crown_%28Polish_Crown_Jewels%29.jpg/330px-Swedish_Crown_%28Polish_Crown_Jewels%29.jpg", imgCr: "Wikimedia Commons (licence libre)", atk: 1000, def: 1000, pv: 1000, edition: "Unique au monde", secteur: "Légende", ultime: true, r: 5, rarete: "Ultime", points: 50000 };
    var AVENT_IMG = ["https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Mozart_%28unfinished%29_by_Lange_1782.jpg/330px-Mozart_%28unfinished%29_by_Lange_1782.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Beethoven.jpg/330px-Beethoven.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Shakespeare.jpg/330px-Shakespeare.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Contemporaine_afb_jeanne_d_arc.png/330px-Contemporaine_afb_jeanne_d_arc.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Portrait_of_Louis_XIV_of_France_in_Coronation_Robes_%28by_Hyacinthe_Rigaud%29_-_Louvre_Museum.jpg/330px-Portrait_of_Louis_XIV_of_France_in_Coronation_Robes_%28by_Hyacinthe_Rigaud%29_-_Louvre_Museum.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Ridolfo_del_Ghirlandaio_-_Ritratto_di_Cristoforo_Colombo_%281520%29.jpg/330px-Ridolfo_del_Ghirlandaio_-_Ritratto_di_Cristoforo_Colombo_%281520%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/GodfreyKneller-IsaacNewton-1689.jpg/330px-GodfreyKneller-IsaacNewton-1689.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Justus_Sustermans_-_Portrait_of_Galileo_Galilei%2C_1636.jpg/330px-Justus_Sustermans_-_Portrait_of_Galileo_Galilei%2C_1636.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Marie-Antoinette%3B_koningin_der_FransenFXD.jpg/330px-Marie-Antoinette%3B_koningin_der_FransenFXD.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Charlemagne_denier_Mayence_812_814.jpg/330px-Charlemagne_denier_Mayence_812_814.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Alexander_the_Great%2C_from_Alexandria%2C_Egypt%2C_3rd_cent._BCE%2C_Ny_Carlsberg_Glyptotek%2C_Copenhagen_%285%29_%2836375553176%29.jpg/330px-Alexander_the_Great%2C_from_Alexandria%2C_Egypt%2C_3rd_cent._BCE%2C_Ny_Carlsberg_Glyptotek%2C_Copenhagen_%285%29_%2836375553176%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Moli%C3%A8re_-_Nicolas_Mignard_%281658%29.jpg/330px-Moli%C3%A8re_-_Nicolas_Mignard_%281658%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/YuanEmperorAlbumGenghisPortrait.jpg/330px-YuanEmperorAlbumGenghisPortrait.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Marco_Polo_Mosaic_from_Palazzo_Tursi.jpg/330px-Marco_Polo_Mosaic_from_Palazzo_Tursi.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Michelangelo_Daniele_da_Volterra_%28dettaglio%29.jpg/330px-Michelangelo_Daniele_da_Volterra_%28dettaglio%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Self-Portrait_with_a_Straw_Hat_%28obverse-_The_Potato_Peeler%29_MET_DT1502_cropped2.jpg/330px-Self-Portrait_with_a_Straw_Hat_%28obverse-_The_Potato_Peeler%29_MET_DT1502_cropped2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg/330px-Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Mask_of_Tutankhamun_2003-12-07.jpg/330px-Mask_of_Tutankhamun_2003-12-07.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg/330px-Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Nikolaus_Kopernikus.jpg/330px-Nikolaus_Kopernikus.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Henri_IV_portant_la_croix_du_Saint-Esprit_-_Frans_Pourbus_le_Jeune.jpg/330px-Henri_IV_portant_la_croix_du_Saint-Esprit_-_Frans_Pourbus_le_Jeune.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Elizabeth1England.jpg/330px-Elizabeth1England.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Johann_Sebastian_Bach.jpg/330px-Johann_Sebastian_Bach.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Cleopatra_VII%2C_dalla_via_appia_tra_ariccia_e_genzano%2C_40-30_ac_ca._02.JPG/330px-Cleopatra_VII%2C_dalla_via_appia_tra_ariccia_e_genzano%2C_40-30_ac_ca._02.JPG"];
    AVENT_C.forEach(function (x, i) { TC.SPECIALES[AVENT_ID[i]] = { metier: x[0], modele: x[1], emo: x[2], img: AVENT_IMG[i], imgCr: "Wikimedia Commons (licence libre)", edition: "Calendrier · " + (i + 1) + " déc.", secteur: "Légende", noel: true, ultime: true, r: 5, rarete: "Ultime", points: 10000, atk: 820 + (i * 37) % 160, def: 780 + (i * 53) % 190, pv: 850 + (i * 29) % 140 }; });
    TC.SPECIALES[DIPLOME] = { metier: "Léonard de Vinci", modele: "Le génie absolu", emo: "🎨", secteur: "Légende", ultime: true, img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Francesco_Melzi_-_Portrait_of_Leonardo.png/330px-Francesco_Melzi_-_Portrait_of_Leonardo.png", imgCr: "Wikimedia Commons (licence libre)", atk: 980, def: 900, pv: 960, edition: "Sortie 4 déc.", rarete: "Ultime", r: 5, points: 10000, diplome: true };
    TC.SPECIALES[PERE_NOEL] = { metier: "Napoléon", modele: "L'Empereur", emo: "🦅", secteur: "Légende", ultime: true, img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project_2.jpg/330px-Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project_2.jpg", imgCr: "Wikimedia Commons (licence libre)", atk: 950, def: 950, pv: 950, edition: "10 cadeaux", rarete: "Ultime", r: 5, points: 10000, noel: true };
    ETERNELLES.forEach(function (x, i) { TC.SPECIALES[ETER_ID[i]] = { metier: x[0], modele: x[1], emo: x[2], img: x[3], imgCr: "Wikimedia Commons (licence libre)", secteur: "Trésor du monde", edition: "Unique au monde", rarete: "Éternelle", eternelle: true, r: 5, points: 75000, atk: 990 + i * 2, def: 985 + i * 3, pv: 995 + i }; });
    TC.SPECIALES[ULTIME].eternelle = true; TC.SPECIALES[ULTIME].ultime = false; TC.SPECIALES[ULTIME].rarete = "Éternelle"; TC.SPECIALES[ULTIME].secteur = "Trésor du monde"; }
  // Cursus : 26 collections × 72 sujets, chaque sujet a son nom et sa vraie photo (Wikipédia / Wikimedia Commons)
  if (CURSUS && window.TC && window.TC_CURSUS) TC.total = function () { return 28 * TC.NM * TC.NK * TC.NE * TC.NS; };
  if (CURSUS && window.TC && window.TC_CURSUS && TC_CURSUS.SUJETS) { var tcC0 = TC.carte; TC.carte = function (id) { var c = tcC0(id); if (c && !c.speciale) { var x = (TC_CURSUS.SUJETS[c.s] || [])[c.m * 12 + c.k]; if (x) { c.metier = x[0]; c.modele = c.secteur; if (c.s === 24 && x[2]) { c.ville = (x[2] === "fr" ? "🇫🇷 " : "🇺🇸 ") + (x[3] || ""); } if (x[1]) { c.img = x[1]; c.imgCr = "Wikimedia Commons (licence libre)"; } } } return c; };
    // photo introuvable : on remet l'emoji du thème
    document.addEventListener("error", function (e) { var t = e.target; if (t && t.classList && t.classList.contains("jc-photo")) { var sp = document.createElement("span"); sp.className = "jc-emo"; var k = t.closest("[data-jc]"), c = k ? TC.carte(+k.dataset.jc) : null; sp.textContent = c ? c.emoS : "🃏"; t.replaceWith(sp); } }, true); }
  var BST_EMO = CURSUS ? "📞 🤝 📣 📱 🎓 💼" : "🚗 ✈️ 🥐 💻 🏦 🏗️";
  var KEY = CURSUS ? "tw-cursus-jeu" : "tw-alt";
  var RELANCE_J = 7;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- état ---------- */
  var S = { profil: null, suivi: {}, masques: {}, likes: {}, zone: "ville" };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved) S = Object.assign(S, saved); } catch (e) {}
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function save() { S.maj = Date.now(); store(); if (S.compte) { clearTimeout(save.t); save.t = setTimeout(pousse, 2500); } if (S.push && S.push.on) { clearTimeout(save.p); save.p = setTimeout(function () { syncPush(); }, 4000); } }
  var R = { data: null, page: 1, items: [], taille: "tout", loading: false };
  var IA = false, FL = {}, infoP = null;
  function keyOf(x) { return x.siret || x.id || x.siren; }
  function getInfo() { return infoP || (infoP = api("info").then(function (d) { FL = d || {}; IA = !!FL.ia; majSource(); majGmail(); majPass(); return FL; }).catch(function () { return FL; })); }

  /* ---------- outils ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* Compteur anonyme (sans cookie ni identifiant, exempté de consentement CNIL) */
  var CNT = (function () {
    var off = false; try { off = localStorage.getItem("tw-admin") === "1" || localStorage.getItem("tw-noaudience") === "1"; } catch (e) {}
    if (/^(localhost|127\.|file)/.test(location.hostname || "file") || navigator.webdriver) off = true;
    var q = new URLSearchParams(location.search), ref = "", src = "direct";
    try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (h && h !== location.hostname.replace(/^www\./, "")) ref = h.slice(0, 80); } } catch (e) {}
    if (q.get("utm_source")) src = q.get("utm_source"); else if (q.get("fbclid") || /facebook|fb\./.test(ref)) src = "facebook"; else if (/instagram/.test(ref)) src = "instagram";
    else if (/google\./.test(ref)) src = "google"; else if (/tiktok/.test(ref)) src = "tiktok"; else if (ref) src = "autre site";
    var dev = /iPad|Tablet/i.test(navigator.userAgent) ? "tablette" : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "ordinateur";
    var vu = {};
    return function (ev) {
      if (off || (ev !== "view" && vu[ev])) return; vu[ev] = 1;
      try { fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/rest/v1/visites", { method: "POST", keepalive: true, headers: { apikey: "sb_publishable_THAhHaBkdN8wkeFG7BculA_EgfjV6QV", "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ event: ev, page: "/alternance/", source: String(src).slice(0, 40), ref: ref, lang: "fr", device: dev, session: null }) }).catch(function () {}); } catch (e) {}
    };
  })();
  CNT("view");
  function msgReseau(t) { return /^(Failed to fetch|Load failed|NetworkError)/.test(t) ? "Pas de connexion. Vérifie ton réseau et réessaie." : t; }
  function toast(t) { var el = $("#toast"); el.textContent = msgReseau(t); el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 2600); }
  /* ---------- animations "en direct" ---------- */
  var CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function compte(el, fin, ms) {
    if (!el) return; fin = +fin || 0;
    if (CALME || fin < 2) { el.textContent = fin.toLocaleString("fr-FR"); return; }
    var t0 = performance.now(); ms = ms || 900;
    (function f(t) { var k = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(fin * e).toLocaleString("fr-FR"); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  var TAPE = null;
  function tapeFin() { if (TAPE) { TAPE.el.value = TAPE.txt; var r = TAPE.res; TAPE = null; r(); } }
  function tape(el, txt) {
    tapeFin();
    if (CALME) { el.value = txt; return Promise.resolve(); }
    return new Promise(function (res) {
      var T = TAPE = { el: el, txt: txt, res: res }, i = 0, pas = Math.max(2, Math.ceil(txt.length / 70));
      el.value = ""; el.classList.add("tape");
      (function f() {
        if (TAPE !== T) { el.classList.remove("tape"); return; }
        i += pas; el.value = txt.slice(0, i); el.scrollTop = el.scrollHeight;
        if (i >= txt.length) { el.classList.remove("tape"); TAPE = null; el.scrollTop = 0; res(); } else requestAnimationFrame(f);
      })();
    });
  }
  function confettis() {
    if (CALME) return;
    var c = ["#12A585", "#2BC6A0", "#7FE0C4", "#FFD23F", "#0B1B33", "#fff"], box = document.createElement("div");
    box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 60; i++) {
      var p = document.createElement("i");
      p.style.cssText = "left:" + (Math.random() * 100) + "%;background:" + c[i % c.length] + ";--d:" + (1.6 + Math.random() * 1.4) + "s;--x:" + (Math.random() * 160 - 80) + "px;--r:" + (Math.random() * 720 - 360) + "deg;animation-delay:" + (Math.random() * .25) + "s;width:" + (6 + Math.random() * 6) + "px;height:" + (8 + Math.random() * 8) + "px";
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 3400);
  }
  function jours(iso) { return Math.floor((Date.now() - new Date(iso).getTime()) / 864e5); }
  /* compteurs venus du serveur : toujours des nombres avant d'être additionnés ou affichés */
  function num(v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function dateFr(iso) { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); }
  function nomCourt(n) { var s = String(n || "").replace(/\s*\((?:[^()]|\([^()]*\))*\)\s*$/, "").trim(); return s || n; }
  function hash(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function low1(s) { s = String(s || ""); return s.charAt(0).toLowerCase() + s.slice(1); }
  async function api(action, body) {
    var r = await fetch(API + "?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error(d.error || "Erreur " + r.status); e.status = r.status; throw e; }
    return d;
  }

  /* ---------- onglets ---------- */
  /* ---------- pages (une page par onglet) ---------- */
  var PH = { accueil: "", profil: "#profil", cv: "#cv", recherche: "#entreprises", annonces: "#annonces", suivi: "#suivi" };
  function pageDeHash(h) { for (var k in PH) if (PH[k] && PH[k] === h) return k; return h === "#app" ? null : null; }
  var PAGE = null;
  function page(name, depuisHisto) {
    var av = PAGE; PAGE = name;
    document.body.classList.toggle("pg-accueil", name === "accueil");
    document.body.classList.toggle("pg-app", name !== "accueil");
    if (name === "accueil") $$(".tabs [data-tab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === "accueil")); b.tabIndex = b.dataset.tab === "accueil" ? 0 : -1; });
    if (!depuisHisto && av !== name) {
      var url = location.pathname + location.search + PH[name];
      if (av === null || (history.state && history.state.fiche)) history.replaceState({ pg: name }, "", url); else history.pushState({ pg: name }, "", url);
    }
    if (av !== name) scrollTo(0, 0);
    if (av !== null && av !== name) CNT("alt_page_" + name);
  }
  addEventListener("popstate", function (e) {
    var n = e.state && e.state.pg ? e.state.pg : pageDeHash(location.hash);
    if (!n) return;
    if (n === "accueil") page("accueil", true); else tab(n, false, true);
  });
  function tab(name, focus, depuisHisto) {
    if (name === "accueil") { page("accueil", depuisHisto); return; }
    page(name, depuisHisto);
    $$(".tabs [data-tab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === name)); b.tabIndex = b.dataset.tab === name ? 0 : -1; });
    $$(".view").forEach(function (v) { v.hidden = v.id !== "v-" + name; });
    if (name === "suivi") renderSuivi();
    if (name === "cv") renderCv();
    if (name === "recherche" && (S.profil || S.quick) && !R.data && !R.loading) search(1);
    if (name === "annonces") ojOuvre();
  }
  $$(".tabs [data-tab]").forEach(function (b) { b.addEventListener("click", function () { tab(b.dataset.tab, true); }); });
  $("#t-suivi").addEventListener("click", function () { setTimeout(function () { $$("#s-stats .stat b").forEach(function (b) { compte(b, parseInt(b.textContent, 10) || 0, 700); }); }, 30); });
  $$("[data-go]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); tab(!S.profil ? "profil" : !S.cvMode ? "cv" : "recherche", true); }); });

  /* ---------- profil ---------- */
  var F = $("#f-profil");
  /* ---------- recherche rapide depuis l'accueil (sans profil) ---------- */
  (function () {
    var qf = $("#quick"); if (!qf) return;
    var sel = $("#q-secteur");
    [].forEach.call(F.secteur.options, function (o) { if (o.value && o.value !== "autre") sel.appendChild(new Option(o.textContent, o.value)); });
    if (S.profil) { sel.value = S.profil.secteur || ""; $("#q-ville").value = S.profil.ville || ""; }
    qf.addEventListener("submit", function (e) {
      e.preventDefault();
      var sec = sel.value, vil = $("#q-ville").value.trim();
      sel.toggleAttribute("aria-invalid", !sec); $("#q-ville").toggleAttribute("aria-invalid", !vil);
      if (!sec) { toast("Choisis ton domaine"); sel.focus(); return; }
      if (!vil) { toast("Indique ta ville"); $("#q-ville").focus(); return; }
      CNT("alt_rapide");
      if (S.profil) { S.profil.secteur = sec; S.profil.ville = vil; save(); }
      else { S.quick = { contrat: "alternance", secteur: sec, ville: vil, q: "" }; }
      try { if (!F.secteur.value) F.secteur.value = sec; if (!F.ville.value) F.ville.value = vil; } catch (x) {}
      R.data = null; R.loading = false; tab("recherche", true); if (!R.loading) search(1);
    });
    /* Un tap sur un domaine = résultats tout de suite (ville facultative) */
    var chips = $("#q-chips");
    if (chips) chips.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-sec]"); if (!b) return;
      var sec = b.dataset.sec, vil = $("#q-ville").value.trim() || (S.profil && S.profil.ville) || "";
      sel.value = sec; CNT("alt_chip"); try { setTimeout(majRdom, 0); } catch (x) {}
      if (S.profil) { S.profil.secteur = sec; if (vil) S.profil.ville = vil; save(); }
      else { S.quick = { contrat: "alternance", secteur: sec, ville: vil, q: "" }; }
      if (!vil) { S.zone = "france"; $$("[data-zone]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.zone === "france")); }); }
      try { if (!F.secteur.value) F.secteur.value = sec; if (vil && !F.ville.value) F.ville.value = vil; } catch (x) {}
      R.data = null; R.loading = false; tab("recherche", true); if (!R.loading) search(1);
    });
    /* Barre de domaines dans les résultats (visiteurs sans profil) */
    var rdom = $("#r-dom");
    function majRdom() { if (!rdom) return; rdom.hidden = !!S.profil; var cur = (S.quick && S.quick.secteur) || ""; $$("[data-rsec]", rdom).forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.rsec === cur)); }); }
    if (rdom) rdom.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-rsec]"); if (!b || S.profil) return;
      S.quick = Object.assign({ contrat: "alternance", ville: "", q: "" }, S.quick || {}, { secteur: b.dataset.rsec });
      sel.value = b.dataset.rsec; CNT("alt_rdom"); majRdom(); R.data = null; search(1);
    });
    /* Première visite sans profil : on arrive direct sur le swipe */
    setTimeout(function () {
      var qs = new URLSearchParams(location.search), autres = false;
      qs.forEach(function (v, k) { if (!/^(utm_|ttclid|fbclid|gclid|source|lang)/.test(k)) autres = true; });
      if (S.profil || S.quick || autres || (location.hash && location.hash !== "#") || CURSUS) { majRdom(); return; }
      S.quick = { contrat: "alternance", secteur: "commerce", ville: "", q: "" };
      S.zone = "france"; $$("[data-zone]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.zone === "france")); });
      sel.value = "commerce"; window.__twAuto = true; CNT("alt_auto"); majRdom();
      R.data = null; R.loading = false; tab("recherche"); if (!R.loading) search(1);
      (function va(n) { setTimeout(function () { try { var l = $("#r-swipe"), st = $("#sw-stack"); if (l && l.offsetParent && st && st.children.length && !R.loading) { window.scrollTo({ top: l.getBoundingClientRect().top + scrollY - 70, behavior: "smooth" }); return; } } catch (x) {} if (n < 30) va(n + 1); }, 300); })(0);
    }, 250);
    /* Sans profil : une action sur une entreprise demande d'abord le profil */
    $("#r-list").addEventListener("click", function (e) {
      if (S.profil) return;
      var b = e.target.closest && e.target.closest("button,a"); if (!b || b.dataset.unlike) return;
      e.preventDefault(); e.stopPropagation();
      toast("Remplis ton profil (1 min) pour postuler à cette entreprise");
      tab("profil", true);
    }, true);
  })();
  function fillForm() {
    var p = S.profil || {};
    $$("input,select,textarea", F).forEach(function (el) {
      if (!(el.name in p)) return;
      if (el.type === "radio") el.checked = p[el.name] === el.value;
      else if (el.type === "checkbox") el.checked = !!p[el.name];
      else el.value = p[el.name];
    });
    kw(); majContrat();
  }
  function kw() { $(".kw", F).hidden = F.secteur.value !== "autre"; }
  var CT_INFO = { alternance: "Tes mails, ta lettre et ton CV parlent d'alternance.", cdi: "Tes mails, ta lettre et ton CV parlent d'un CDI. Pas besoin d'être en formation.", cdd: "Tes mails, ta lettre et ton CV parlent d'un CDD. Pas besoin d'être en formation.", stage: "Tes mails, ta lettre et ton CV parlent d'un stage avec convention de ton école." };
  function ctForm() { var r = $('input[name="contrat"]:checked', F); return r ? r.value : "alternance"; }
  function majContrat() {
    var c = ctForm(), etu = c === "alternance" || c === "stage";
    $("#ct-info").textContent = CT_INFO[c];
    $("#lg-form").textContent = etu ? "Ta formation" : "Ta formation et tes dispos";
    $("#lb-form").textContent = etu ? "Diplôme préparé" : "Dernier diplôme";
    $("#op-form").hidden = etu; F.formation.required = etu;
    F.formation.placeholder = etu ? "ex. BTS MCO, Bachelor RH" : "ex. Bac pro, CAP, BTS";
    $("#lb-debut").textContent = c === "alternance" ? "Début de l'alternance" : c === "stage" ? "Début du stage" : "Disponible à partir de";
    F.debut.placeholder = c === "alternance" ? "ex. septembre 2027" : c === "stage" ? "ex. avril 2027" : "ex. tout de suite, janvier 2027";
    $("#w-duree").hidden = c === "cdi";
    $("#lb-duree").textContent = c === "cdd" ? "Durée souhaitée" : "Durée";
    F.duree.placeholder = c === "stage" ? "ex. 8 semaines" : c === "cdd" ? "ex. 6 mois" : "ex. 2 ans";
    $("#w-rythme").hidden = c !== "alternance";
  }
  $$('input[name="contrat"]', F).forEach(function (r) { r.addEventListener("change", majContrat); });
  F.secteur.addEventListener("change", kw);
  F.addEventListener("submit", function (e) {
    CNT("alt_profil");
    e.preventDefault();
    var p = {}, bad = [];
    $$("input,select,textarea", F).forEach(function (el) {
      if (el.type === "radio") { if (el.checked) p[el.name] = el.value; return; }
      p[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
      var ko = el.required && !p[el.name] || el.type === "email" && p[el.name] && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p[el.name]);
      el.setAttribute("aria-invalid", ko ? "true" : "false");
      if (ko) bad.push(el);
    });
    if (p.secteur === "autre" && !p.q) { bad.push(F.q); F.q.setAttribute("aria-invalid", "true"); }
    var err = $("#err-profil");
    if (bad.length) { err.textContent = "Il manque quelques infos (en rouge)."; err.hidden = false; bad[0].focus(); return; }
    err.hidden = true;
    var changed = !S.profil || ["secteur", "ville", "q", "contrat"].some(function (k) { return S.profil[k] !== p[k]; });
    if (p.contrat === "cdi") p.duree = "";
    if (p.contrat !== "alternance") p.rythme = "";
    if (S.cv && S.cv.titre && /^(Alternance|Recherche CDI|Recherche CDD|Stage) – /.test(S.cv.titre)) S.cv.titre = CTR[p.contrat || "alternance"].titre + " – " + cap1(p.metier);
    S.profil = p; save();
    if (changed) R.data = null;
    tab(S.cvMode ? "recherche" : "cv", true);
  });

  /* ---------- recherche ---------- */
  /* secteur choisi dans les filtres de recherche (par défaut : celui du profil) */
  (function () {
    var rs = $("#r-sec"); if (!rs) return;
    [].forEach.call(F.secteur.options, function (o) { if (o.value && o.value !== "autre") rs.appendChild(new Option(o.textContent, o.value)); });
    rs.value = S.rsec || "";
    rs.addEventListener("change", function () { S.rsec = rs.value || ""; save(); R.data = null; CNT("alt_rsec"); search(1); });
  })();
  $$("[data-zone]").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.zone === S.zone));
    b.addEventListener("click", function () { S.zone = b.dataset.zone; save(); R.data = null; $$("[data-zone]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); search(1); });
  });
  $$("[data-taille]").forEach(function (b) {
    b.addEventListener("click", function () { R.taille = b.dataset.taille; $$("[data-taille]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); renderList(); });
  });
  $("#r-more").addEventListener("click", function () { search(R.page + 1); });
  R.tri = "match";
  $$("[data-tri]").forEach(function (b) { b.addEventListener("click", function () { R.tri = b.dataset.tri; $$("[data-tri]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); renderList(); }); });
  function source() { return FL.lba && S.source !== "sirene" && K(S.profil) === "alternance" ? "lba" : "sirene"; }
  function majSource() {
    $("#src-chips").hidden = !!R.nom || !FL.lba || K(S.profil) !== "alternance";
    var vu = source() === "lba" && (S.source === "offre" || S.source === "recrute") ? S.source : source();
    $$("[data-source]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.source === vu)); });
    $("#tip-src").innerHTML = source() === "lba" ? "<b>Entreprises qui recrutent en alternance</b> (service public La bonne alternance) : offres publiées et entreprises qui embauchent souvent des alternants." : "<b>Astuce :</b> les PME répondent plus souvent aux candidatures spontanées. Les grands groupes passent plutôt par leur site carrières.";
  }
  $$("[data-source]").forEach(function (b) { b.addEventListener("click", function () { if (R.nom) { $("#nom-q").value = ""; modeNom(""); R.data = null; } var av = source(); S.source = b.dataset.source; save(); majSource(); if (R.data && av === source()) { renderList(); return; } search(1); }); });

  /* recherche d'une entreprise par son nom (fonction tw-alt-nom) */
  async function apiNom(body) {
    if (R.ecole && R.nom) body.ecole = true;
    var r = await fetch(API.replace("tw-alternance", "tw-alt-nom"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(d.error || "Erreur " + r.status);
    return d;
  }
  function modeNom(v) {
    R.nom = v || "";
    $("#nom-back").hidden = !R.nom;
    $("#src-chips").hidden = !!R.nom || !FL.lba || K(S.profil) !== "alternance";
    var z = $("[data-zone]"); if (z) z.parentNode.hidden = !!(R.nom && R.ecole);
    $("#tip-src").hidden = !!R.nom;
    $(".r-mode").hidden = !!(R.nom && R.ecole);
    var rsw = $("#r-sec-w"); if (rsw) rsw.hidden = !!R.nom;
    $$(".filters .chips").forEach(function (c) { c.hidden = !!(R.nom && R.ecole); });
  }
  R.ecole = false;
  $$("[data-nomk]").forEach(function (b) {
    b.addEventListener("click", function () {
      R.ecole = b.dataset.nomk === "ecole";
      $$("[data-nomk]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $("#nom-q").placeholder = R.ecole ? "🔎 Nom de l'école, « CFA »… (vide = toutes près de toi)" : "🔎 Nom ou activité (ex. studio de musique 21)";
      if (R.ecole) { modeNom($("#nom-q").value.trim() || " "); R.data = null; search(1); }
      else if (R.nom) { if ($("#nom-q").value.trim().length >= 2) { modeNom($("#nom-q").value.trim()); R.data = null; search(1); } else { modeNom(""); R.data = null; search(1); } }
    });
  });
  $("#nom-f").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("#nom-q").value.trim();
    if (R.ecole && v.length < 2) { modeNom(" "); R.data = null; search(1); return; }
    if (v.length < 2) { toast("Tape au moins 2 lettres du nom"); $("#nom-q").focus(); return; }
    try { $("#nom-q").blur(); } catch (x) {}
    modeNom(v); R.data = null; search(1);
  });
  $("#nom-back").addEventListener("click", function () { $("#nom-q").value = ""; R.ecole = false; $$("[data-nomk]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.nomk === "ent")); }); $("#nom-q").placeholder = "🔎 Nom ou activité (ex. studio de musique 21)"; modeNom(""); R.data = null; search(1); });

  /* --- après quelques recherches sans compte : proposer le compte gratuit (sans bloquer) --- */
  function pousseCompte() {
    if (S.compte) return;
    S.nbRech = (S.nbRech || 0) + 1; store();
    var n = S.nbRech, pause = S.pousseLe && Date.now() - S.pousseLe < 3 * 86400000;
    if (pause || !(n === 3 || n === 8 || (n > 8 && n % 10 === 0))) return;
    S.pousseLe = Date.now(); store();
    var nb = (R.items || []).length, el = $("#pousse");
    if (!el) { el = document.createElement("div"); el.id = "pousse"; el.className = "pousse"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Créer un compte"); document.body.appendChild(el); }
    el.innerHTML = '<button type="button" class="x" data-pousse-x aria-label="Fermer">×</button><b>💾 Ne perds pas tes recherches</b>' +
      "<p>Crée ton compte gratuit en 10 secondes : tes entreprises, ton CV et ton suivi sont gardés, sur ton téléphone et ton ordi" + (nb ? ", et tu retrouves les " + nb + " entreprises de cette recherche" : "") + ".</p>" +
      '<div class="pousse-a"><button type="button" class="btn btn-accent" data-pousse-go>Créer mon compte gratuit</button><button type="button" class="linklike" data-pousse-x>Plus tard</button></div>';
    el.hidden = false; requestAnimationFrame(function () { el.classList.add("on"); });
    CNT("alt_pousse_vu");
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest("#pousse")) return;
    var el = $("#pousse");
    if (e.target.closest("[data-pousse-go]")) { el.classList.remove("on"); el.hidden = true; CNT("alt_pousse_clic"); S.sansCompte = false; store(); ouvreCompte(); return; }
    if (e.target.closest("[data-pousse-x]")) { el.classList.remove("on"); setTimeout(function () { el.hidden = true; }, 250); }
  });
  async function search(page) {
    var p = S.profil || S.quick; if (!p && !R.nom) { tab("profil"); return; }
    p = p || {};
    if (S.rsec && !R.nom) p = Object.assign({}, p, { secteur: S.rsec }); // secteur choisi dans les filtres (sinon celui du profil)
    CNT("alt_rech");
    R.loading = true;
    await getInfo();
    var list = $("#r-list");
    if (page === 1) { R.items = []; scan(true, p.ville); $("#r-resume").textContent = "Recherche en cours…"; }
    $("#r-more").disabled = true;
    try {
      var d = R.nom ? await apiNom({ nom: R.nom.trim(), ville: p.ville || "", page: page, partout: S.zone === "france", zone: S.zone })
        : S.zone === "france" || S.zone === "region" ? await apiNom({ secteur: p.secteur, q: p.secteur === "autre" ? p.q : "", ville: p.ville || "", page: page, zone: S.zone })
        : await api("search", { source: source(), secteur: p.secteur, ville: p.ville, q: p.secteur === "autre" ? p.q : "", zone: S.zone, page: page });
      R.data = d; R.page = d.page;
      var seen = {}; R.items.forEach(function (x) { seen[keyOf(x)] = 1; });
      d.results.forEach(function (x) { if (!seen[keyOf(x)]) R.items.push(x); });
      chargeStats(d.results);
      if (!d.ecole) chargeContacts(d.results);
      if (page === 1 && !R.nom && d.commune && d.commune.dep) chargeOffresTissa(d.commune.dep);
      var nOff = d.results.filter(function (x) { return x.type === "offre"; }).length;
      $("#r-resume").innerHTML = d.ecole ? "<b>" + d.total.toLocaleString("fr-FR") + "</b> école" + (d.total > 1 ? "s" : "") + " et organisme" + (d.total > 1 ? "s" : "") + " de formation" + (d.nom ? " pour « " + esc(d.nom) + " »" : "") + (d.dep ? " dans le département " + esc(d.dep) : " dans toute la France") + ", les plus proches d'abord." :
        d.france ? (d.total >= 10000 ? "Plus de <b>10 000</b>" : "<b>" + d.total.toLocaleString("fr-FR") + "</b>") + " entreprise" + (d.total > 1 ? "s" : "") + " en " + esc(low1(d.secteur)) + (d.region ? " dans la région " + esc(d.regionNom || d.region) + ", les plus proches d'abord." : " dans toute la France.") :
        d.parnom ? (d.total >= 10000 ? "Plus de <b>10 000</b>" : "<b>" + d.total.toLocaleString("fr-FR") + "</b>") + (d.activite ? " entreprise" + (d.total > 1 ? "s" : "") + " pour l'activité « " : " résultat" + (d.total > 1 ? "s" : "") + " pour « ") + esc(d.nom) + " »" + (d.lieu ? " autour de " + esc(d.lieu) + " (25 km)" : d.region ? " dans la région " + esc(d.regionNom || d.region) : d.dep ? " dans le département " + esc(d.depNom ? d.depNom + " (" + d.dep + ")" : d.dep) : " dans toute la France") + (d.activite ? ", les plus proches d'abord." : ".") :
        d.source === "lba" ? "<b>" + d.total + "</b> entreprise" + (d.total > 1 ? "s" : "") + " qui recrute" + (d.total > 1 ? "nt" : "") + " en alternance" + (nOff ? " (dont <b>" + nOff + "</b> offre" + (nOff > 1 ? "s" : "") + " publiée" + (nOff > 1 ? "s" : "") + ")" : "") + (S.zone === "dep" ? " autour de " : " près de ") + esc(d.commune.nom) + ", les offres d'abord." : "<b>" + d.total.toLocaleString("fr-FR") + "</b> entreprise" + (d.total > 1 ? "s" : "") + " en " + esc(low1(d.secteur)) + (S.zone === "dep" ? " dans le département " + esc(d.commune.dep) : " à " + esc(d.commune.nom)) + ", classées de la plus proche à la plus loin.";
      $("#r-more").hidden = d.page >= d.pages;
      if (page === 1) {
        scan(false);
        var h = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
        $("#r-resume").insertAdjacentHTML("afterbegin", '<span class="live"><i class="live-dot"></i>EN DIRECT · ' + h + "</span>");
        compte($("#r-resume > b"), d.total);
      }
      renderList();
      if (page === 1) pousseCompte();
    } catch (e) {
      scan(false);
      if (page === 1) list.innerHTML = '<div class="empty"><b>Oups</b>' + esc(msgReseau(e.message)) + '</div>';
      else toast(e.message);
      $("#r-resume").textContent = "La recherche n'a pas marché.";
    } finally { R.loading = false; $("#r-more").disabled = false; }
  }

  function scan(on, ville) {
    clearInterval(scan.t);
    var el = $("#r-scan");
    if (!on) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "r-scan"; el.className = "scan"; $("#r-list").parentNode.insertBefore(el, $("#r-list")); }
    var M = ["Je fouille " + esc(ville || "ta ville") + "…", "Je regarde les offres publiées…", "Je repère les boîtes qui prennent des alternants…", "Je trie de la plus proche à la plus loin…"], i = 0;
    el.innerHTML = '<div class="scan-radar"><span></span><span></span><span></span><img src="/img/tissa.webp" alt="" width="90" height="59"></div><p class="scan-t"><i class="live-dot"></i><b>' + M[0] + "</b></p>";
    $("#r-list").innerHTML = ""; $("#sw-stack").innerHTML = "";
    scan.t = setInterval(function () { var b = $(".scan-t b", el); if (!b) return; i = (i + 1) % M.length; b.classList.remove("in"); void b.offsetWidth; b.innerHTML = M[i]; b.classList.add("in"); }, 1300);
  }
  /* écoles / organismes de formation qui publient des « offres » pour recruter des élèves */
  function ecole(x) {
    return x.type === "offre" && (/^85/.test(String(x.naf || "").replace(/\D/g, "")) ||
      /\b(e?cole|campus|cfa|academy|academie|acad[ée]mie|business school|institut de formation|formations?|iscod|studi|alternance[- ]?(pro|jobs?))\b/i.test(String(x.nom || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
  }
  var ECOLE_TIP = "Cette offre vient peut-être d'une école ou d'un organisme de formation : certaines publient des offres pour recruter des élèves. Vérifie que c'est un vrai employeur avant de candidater.";
  function cardHtml(x, mode) {
    var id = keyOf(x), s = S.suivi[id];
    var court = nomCourt(x.nom);
    var tags = [];
    if (mode !== "suivi") { var mm = match(x); tags.push('<span class="tag mtag mt-' + mm.niv + '" title="' + esc(mm.why.join(", ")) + '">' + mm.pct + " % pour toi</span>"); }
    if (x.tissa) tags.push('<span class="tag hot">⭐ Offre publiée sur TissAlternance</span>');
    else if (x.type === "offre") tags.push('<span class="tag hot">Offre d\'alternance</span>');
    var st = mode !== "suivi" && x.siren && R.stats && R.stats[String(x.siren).slice(0, 9)];
    if (st && st.envois >= 3) tags.push('<span class="tag g" title="D\'après ' + st.envois + ' candidatures d\'élèves TissAlternance' + (st.delai != null ? ", réponse en " + st.delai + " jours en moyenne" : "") + '">📊 Répond à ' + Math.round(st.reponses / st.envois * 100) + " % des élèves</span>");
    if (st && st.acceptes) tags.push('<span class="tag g">🏆 A déjà pris un élève TissAlternance</span>');
    if (ecole(x)) tags.push('<span class="tag warn" title="' + esc(ECOLE_TIP) + '">⚠️ Peut-être une école</span>');
    if (x.type === "recrute") tags.push('<span class="tag g">Recrute des alternants</span>');
    if (x.debut) tags.push('<span class="tag">Début ' + esc(new Date(x.debut).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })) + "</span>");
    if (x.duree) tags.push('<span class="tag">' + esc(x.duree) + "</span>");
    if (x.km != null) tags.push('<span class="tag">' + (x.km < 1 ? "moins de 1 km" : String(x.km).replace(".", ",") + " km") + "</span>");
    if (x.effectif) tags.push('<span class="tag">' + esc(x.effectif) + "</span>");
    if (!x.groupe && x.type !== "recrute") tags.push('<span class="tag g">PME</span>');
    if (s && mode !== "suivi") tags.push('<span class="tag g">' + esc(LABELS[s.statut] || "Postulé") + "</span>");
    return '<article class="card' + (s ? " done" : "") + '" data-id="' + esc(id) + '">' +
      (x.titre ? "<div><h3>" + esc(x.titre) + '</h3><p class="full"><b>' + esc(court) + "</b></p></div>" : "<div><h3>" + esc(court) + "</h3>" + (court !== x.nom ? '<p class="full">' + esc(x.nom) + "</p>" : "") + "</div>") +
      '<div class="meta"><span class="tag">' + esc(x.activite) + "</span>" + tags.join("") + "</div>" +
      '<p class="addr">' + esc(x.adresse) + "</p>" +
      (x.description && mode !== "suivi" ? '<p class="desc">' + esc(x.description) + "</p>" : "") +
      (x.dirigeant ? '<p class="who">Dirigeant : <b>' + esc(x.dirigeant.nom) + "</b>" + (x.dirigeant.qualite ? ", " + esc(low1(x.dirigeant.qualite)) : "") + "</p>" : "") +
      (mode !== "suivi" ? '<div class="oj-ct" data-ctbox="' + esc(id) + '">' + ctBloc(x, id) + "</div>" : "") +
      (mode === "suivi" ? suiviBloc(id, s) :
        '<div class="card-act"><button class="btn btn-accent" data-open="' + esc(id) + '">' + (s ? "Revoir ma candidature" : "Préparer ma candidature") + '</button><button class="btn btn-ghost" data-hide="' + esc(id) + '" aria-label="Masquer ' + esc(court) + '">Masquer</button></div>') +
      "</article>";
  }
  function renderList() {
    var list = $("#r-list");
    S.likes = S.likes || {};
    majVue();
    if (modeR() === "fav") { renderFav(); return; }
    var items = R.items.filter(function (x) {
      if (S.masques[keyOf(x)]) return false;
      if (S.cachePost && S.suivi[keyOf(x)]) return false;
      if (R.data && R.data.source === "lba" && (S.source === "offre" || S.source === "recrute") && x.type !== S.source) return false;
      if (R.taille === "petit") return !x.groupe;
      if (R.taille === "groupe") return x.groupe;
      return true;
    });
    items = items.map(function (x, i) { return [R.tri === "km" ? -(x.km == null ? 999 : x.km) : match(x).pct, i, x]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).map(function (a) { return a[2]; });
    if (R.nom && R.ecole) { $("#r-swipe").hidden = true; $("#r-map").hidden = true; $("#tip-src").hidden = true; list.hidden = false; renderEcoles(items); if (R.data) $("#r-more").hidden = R.data.page >= R.data.pages; return; }
    if (modeR() === "carte") { renderCarte(items); return; }
    if (modeR() === "swipe") { renderSwipe(items.filter(function (x) { var k = keyOf(x); return !S.likes[k] && !S.suivi[k]; })); return; }
    list.innerHTML = items.length ? items.map(function (x, i) { return cardHtml(x).replace('<article class="card', '<article style="--n:' + Math.min(i, 10) + '" class="card'); }).join("") :
      (R.data && R.data.source === "lba" && S.source === "offre" ? '<div class="empty"><b>Aucune offre publiée en ce moment ici</b>Regarde « Prennent souvent des alternants » : ces entreprises acceptent les candidatures spontanées.' + (S.zone === "ville" ? " Ou essaie « Mon département »." : "") + "</div>" :
      (R.nom ? '<div class="empty"><b>Aucune entreprise trouvée' + (R.data && R.data.dep ? " dans le département " + esc(R.data.depNom || R.data.dep) : "") + "</b>" + (R.data && R.data.dep ? "Essaie « Partout en France », un département voisin (ex. « " + esc(R.nom.replace(/\s+\S+$/, "")) + " 71 »), ou un autre mot." : "Vérifie l\'orthographe, tape seulement une partie du nom, ou décris l\'activité (ex. « studio de musique »).") + "</div>" :
      '<div class="empty"><b>Aucune entreprise ici</b>' + (S.zone === "ville" ? "Essaie « Mon département » ou « Partout en France » pour élargir." : S.zone === "dep" ? "Essaie « Ma région » ou « Partout en France » pour élargir." : S.zone === "region" ? "Essaie « Partout en France » pour élargir." : "Essaie un autre secteur ou un mot-clé.") + "</div>"));
  }
  $("#f-postule").setAttribute("aria-pressed", String(!!S.cachePost));
  $("#f-postule").addEventListener("click", function () { S.cachePost = !S.cachePost; save(); this.setAttribute("aria-pressed", String(S.cachePost)); renderList(); });

  /* ---------- écoles / CFA ---------- */
  function renderEcoles(items) {
    $("#r-list").innerHTML = items.length ? '<p class="tip">🎓 Vérifie qu\'une école délivre un <b>diplôme reconnu</b> (titre RNCP) avant de t\'inscrire : cherche son nom sur <a href="https://www.francecompetences.fr/recherche_certificationprofessionnelle/" target="_blank" rel="noopener">France compétences ↗</a>.</p>' + items.map(function (x) {
      var id = keyOf(x);
      return '<article class="eco" data-eco="' + esc(id) + '"><h3>' + esc(nomCourt(x.nom)) + "</h3>" +
        (x.adresse ? "<p>" + esc(x.adresse) + "</p>" : "") +
        '<p class="eco-m">' + esc([x.activite, x.effectif, x.km != null ? (x.km < 1 ? "moins de 1 km" : String(x.km).replace(".", ",") + " km") : ""].filter(Boolean).join(" · ")) + "</p>" +
        '<div class="eco-c" id="eco-c-' + esc(id) + '"></div>' +
        '<div class="eco-a"><button type="button" data-ecoc="' + esc(id) + '">📇 Coordonnées</button>' +
        (x.siren ? '<a href="https://annuaire-entreprises.data.gouv.fr/entreprise/' + encodeURIComponent(x.siren) + '" target="_blank" rel="noopener">Fiche officielle ↗</a>' : "") +
        '<a href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(x.adresse || nomCourt(x.nom)) + '" target="_blank" rel="noopener">Y aller ↗</a></div></article>';
    }).join("") : '<div class="empty"><b>Aucune école trouvée</b>Essaie avec juste « CFA », le nom du réseau (ex. « Pigier », « CCI ») ou laisse vide pour voir toutes les écoles près de toi.</div>';
  }
  $("#r-list").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-ecoc]"); if (!b) return;
    var x = findItem(b.dataset.ecoc), box = document.getElementById("eco-c-" + b.dataset.ecoc); if (!x || !box) return;
    b.disabled = true; box.innerHTML = '<i class="live-dot"></i> Je cherche…';
    try {
      var c = CT[keyOf(x)];
      if (!c) {
        var r = await fetch(API.replace("tw-alternance", "tw-alt-contact"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siret: x.siret || "", siren: x.siren || "", nom: nomCourt(x.nom), ville: x.ville || "", lat: x.lat, lon: x.lon, osm: await osmContact(x) }) });
        c = await r.json(); if (!r.ok) throw new Error(c.error || "Erreur"); CT[keyOf(x)] = c;
      }
      var l = (c.mails || []).map(function (m) { return '<a href="mailto:' + esc(m) + '">✉️ ' + esc(m) + "</a>"; });
      if (c.tel) l.push('<a href="tel:' + esc(c.tel.replace(/[^\d+]/g, "")) + '">📞 ' + esc(c.tel) + "</a>");
      if (c.site) l.push('<a href="' + esc(c.site) + '" target="_blank" rel="noopener">🌐 Site ↗</a>');
      box.innerHTML = l.length ? l.join(" ") : "Pas de coordonnées trouvées, essaie la fiche officielle.";
    } catch (er) { box.textContent = er.message; b.disabled = false; }
  });

  /* ---------- carte (Leaflet + OpenStreetMap, chargés seulement à l'ouverture) ---------- */
  var MAP = null, MAPL = null, leafletP = null;
  function leaflet() {
    if (window.L) return Promise.resolve(window.L);
    return leafletP || (leafletP = new Promise(function (ok, ko) {
      var c = document.createElement("link"); c.rel = "stylesheet"; c.href = "vendor/leaflet/leaflet.css"; document.head.appendChild(c);
      var sc = document.createElement("script"); sc.src = "vendor/leaflet/leaflet.js"; sc.onload = function () { ok(window.L); }; sc.onerror = function () { leafletP = null; ko(new Error("Carte indisponible")); }; document.head.appendChild(sc);
    }));
  }
  async function renderCarte(items) {
    var pts = items.filter(function (x) { return x.lat && x.lon; });
    $("#r-map-n").innerHTML = (pts.length >= 2 ? '<button type="button" class="btn btn-ghost btn-wide" data-tour style="margin-bottom:8px">🚶 Faire une tournée CV dans ce coin</button>' : "") + esc(pts.length ? pts.length + " entreprise" + (pts.length > 1 ? "s" : "") + " sur la carte" + (items.length > pts.length ? " (" + (items.length - pts.length) + " sans adresse précise)" : "") + ". Touche un point pour voir l'entreprise." : (R.loading ? "Chargement…" : "Aucune entreprise avec une adresse précise ici."));
    var L;
    try { L = await leaflet(); } catch (e) { $("#r-map-n").textContent = e.message; return; }
    if (modeR() !== "carte") return;
    if (!MAP) {
      MAP = L.map("r-map-c", { zoomControl: true, attributionControl: true }).setView([46.6, 2.5], 6);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(MAP);
      MAPL = L.layerGroup().addTo(MAP);
    }
    setTimeout(function () { MAP.invalidateSize(); }, 50);
    MAPL.clearLayers();
    var COUL = { top: "#12A585", bon: "#E0A800", ok: "#8A97A6" }, b = [];
    pts.forEach(function (x) {
      var m = match(x), id = keyOf(x), s = S.suivi[id];
      var c = L.circleMarker([x.lat, x.lon], { radius: x.type === "offre" ? 10 : 8, color: "#fff", weight: 2, fillColor: s ? "#5B5BD6" : (COUL[m.niv] || "#12A585"), fillOpacity: .95 });
      c.bindPopup('<div class="rmap-p"><b>' + esc(nomCourt(x.nom)) + "</b><small>" + esc([x.activite, x.km != null ? String(x.km).replace(".", ",") + " km" : "", m.pct + " % pour toi"].filter(Boolean).join(" · ")) + "</small>" +
        '<button class="btn btn-accent" data-open="' + esc(id) + '">' + (s ? "Revoir ma candidature" : "Préparer ma candidature") + "</button>" +
        '<a href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(x.adresse || nomCourt(x.nom)) + '" target="_blank" rel="noopener">Y aller en bus / tram ↗</a></div>');
      c.addTo(MAPL); b.push([x.lat, x.lon]);
    });
    if (b.length) MAP.fitBounds(b, { padding: [30, 30], maxZoom: 15 });
  }
  $("#r-map").addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) openSheet(findItem(o.dataset.open), S.suivi[o.dataset.open] ? (S.suivi[o.dataset.open].doc || "mail") : "mail");
  });
  $("#r-list").addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]"), h = e.target.closest("[data-hide]");
    if (o) openSheet(findItem(o.dataset.open), S.suivi[o.dataset.open] ? (S.suivi[o.dataset.open].doc || "mail") : "mail");
    if (h) { S.masques[h.dataset.hide] = 1; save(); renderList(); toast("Entreprise masquée"); }
    var u = e.target.closest("[data-unlike]");
    if (u) { veilleDel(S.likes[u.dataset.unlike] && S.likes[u.dataset.unlike].e); delete S.likes[u.dataset.unlike]; save(); renderList(); toast("Retirée de tes gardées"); }
    var pw = e.target.closest("[data-pw]"); if (pw) paywall(pw.dataset.pw);
    var eb = e.target.closest("[data-blanc]");
    if (eb) ouvreBlanc(eb.dataset.blanc);
  });
  function findItem(id) {
    for (var i = 0; i < R.items.length; i++) if (keyOf(R.items[i]) === id) return R.items[i];
    if (S.likes && S.likes[id]) return S.likes[id].e;
    return S.suivi[id] && S.suivi[id].e;
  }

  /* ---------- coordonnées sur les fiches entreprises (mail, téléphone, site) ---------- */
  /* Sources : données de l'offre (La bonne alternance), coordonnées publiques déjà trouvées (alt_contacts, lues par tw-alt-annonces?action=contacts),
     puis recherche à la demande (tw-alt-contact : OpenStreetMap + site de l'entreprise, IA seulement si l'élève le demande). Rien n'est inventé. Gratuit pour tous. */
  var API_OJ = API.replace("tw-alternance", "tw-alt-annonces");
  async function apiOj(action, body) {
    var r = await fetch(API_OJ + "?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error(d.error || "Erreur " + r.status); e.status = r.status; throw e; }
    return d;
  }
  function ctConnu(x) {
    var k = keyOf(x), c = CT[k] || x.ct || null;
    if (!c && S.likes) { var lk = Object.keys(S.likes).find(function (i) { return S.likes[i] && S.likes[i].ct && S.likes[i].e && keyOf(S.likes[i].e) === k; }); if (lk) c = S.likes[lk].ct; }
    var mails = ((c && c.mails) || []).slice(0, 4);
    if (x.mail && mails.indexOf(x.mail) < 0) mails.unshift(x.mail);
    return { mails: mails, tel: (c && c.tel) || (x.apply && x.apply.phone) || "", site: (c && c.site) || x.site || "", cherche: !!CT[k], ia: !!(CT[k] && (CT[k].ia || CT[k].fin)), sources: (c && c.sources) || [] };
  }
  function ctBloc(x, ref) {
    if (!x.nom) return '<p class="oj-ctn">L\'entreprise n\'est pas nommée dans cette offre : ses coordonnées ne sont pas publiées. Postule depuis l\'offre d\'origine.</p>';
    var c = ctConnu(x), l = c.mails.map(function (m) { return '<a href="mailto:' + esc(m) + '">✉️ ' + esc(m) + "</a>"; });
    if (c.tel) l.push('<a href="tel:' + esc(c.tel.replace(/[^\d+]/g, "")) + '">📞 ' + esc(c.tel) + "</a>");
    if (c.site && /^https?:\/\//i.test(c.site)) l.push('<a href="' + esc(c.site) + '" target="_blank" rel="noopener">🌐 ' + esc(c.site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "")) + " ↗</a>");
    var h = l.join("");
    if (!c.mails.length) {
      if (!c.cherche) h += '<button type="button" data-ctc="' + esc(ref) + '">📇 ' + (l.length ? "Chercher son mail" : "Chercher ses coordonnées") + "</button>";
      else {
        var n = nomCourt(x.nom), ou = x.ville || x.cp || "";
        if (!l.length) h = '<span class="oj-ctn">Pas de coordonnées publiques trouvées.</span>';
        if (!c.ia) h += '<button type="button" data-ctc="' + esc(ref) + '" data-ia="1">🔎 Chercher son mail avec l\'IA</button>';
        h += '<a href="https://www.google.com/search?q=' + encodeURIComponent('"' + n + '" ' + ou + " contact") + '" target="_blank" rel="noopener">Google ↗</a>' +
          '<a href="https://www.pagesjaunes.fr/annuaire/chercherlespros?quoiqui=' + encodeURIComponent(n) + "&ou=" + encodeURIComponent(ou) + '" target="_blank" rel="noopener">Pages Jaunes ↗</a>';
      }
    }
    return h;
  }
  function ctItem(ref) { return ref.indexOf("oj:") === 0 ? ojFind(ref.slice(3)) : findItem(ref); }
  function ctMaj(x) {
    var k = keyOf(x);
    $$("[data-ctbox]").forEach(function (b) { var y = ctItem(b.dataset.ctbox); if (y && keyOf(y) === k) b.innerHTML = ctBloc(y, b.dataset.ctbox); });
  }
  async function ctCherche(x, ia) {
    var k = keyOf(x);
    var r = await fetch(API.replace("tw-alternance", "tw-alt-contact"), { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siret: x.siret || "", siren: x.siren || "", nom: nomCourt(x.nom), ville: x.ville || "", lat: x.lat, lon: x.lon, site: x.site || "", activite: x.activite || "", ia: !!ia, osm: await osmContact(x) }) });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(d.error || "Erreur");
    if (ia) d.fin = 1;
    CT[k] = d; return d;
  }
  document.addEventListener("click", async function (e) {
    var b = e.target.closest && e.target.closest("[data-ctc]"); if (!b) return;
    var x = ctItem(b.dataset.ctc), box = b.closest("[data-ctbox]"); if (!x || !box) return;
    var ia = b.dataset.ia === "1";
    box.innerHTML = '<span class="oj-ctn"><i class="live-dot"></i> ' + (ia ? "L'IA cherche son mail public (jusqu'à 30 secondes)…" : "Je cherche ses coordonnées…") + "</span>";
    CNT(ia ? "alt_ct_ia" : "alt_ct");
    try { await ctCherche(x, ia); } catch (er) { toast(er.message); if (!CT[keyOf(x)]) { box.innerHTML = ctBloc(x, b.dataset.ctc); return; } }
    ctMaj(x);
  });
  var ctDem = {};
  function chargeContacts(l) {
    var cles = [];
    (l || []).forEach(function (x) { var k = x.siret || x.siren; if (k && !ctDem[k] && !x.ct) { ctDem[k] = 1; cles.push(k); } });
    if (!cles.length) return;
    apiOj("contacts", { cles: cles.slice(0, 300) }).then(function (d) {
      var c = d.contacts || {}, n = 0;
      R.items.forEach(function (x) { var v = c[x.siret] || c[x.siren]; if (v && !x.ct) { x.ct = v; n++; } });
      if (n && (modeR() === "liste" || modeR() === "fav")) renderList();
    }).catch(function () {});
  }

  /* ---------- Annonces du jour (fonction tw-alt-annonces) ---------- */
  /* Vraies offres d'alternance publiées (La bonne alternance), de la plus récente à la plus ancienne. Toujours gratuites, sans compte ni Pass. */
  var OJ = { items: [], recos: [], page: 0, pages: 0, data: null, loading: false, ouvert: {}, pret: false, le: 0 };
  var OJ_PART = { offres_emploi_lba: "La bonne alternance", ATS_Hellowork: "Hellowork" }, OJ_TT = { onsite: "Sur site", hybrid: "Télétravail partiel", remote: "Télétravail" };
  function ojFind(id) { var l = ojRecos().concat(OJ.items); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  /* annonces recommandées par l'école de l'élève (chargées par ecoleMaj), affichées en tête de la liste */
  function ojRecos() { var n = new Date().toISOString(); return S.promo ? (OJ.recos || []).filter(function (x) { return !x.expire || x.expire > n; }) : []; }
  function ojRecosHtml() {
    var l = ojRecos(); if (!l.length) return "";
    return '<div class="oj-reco-h"><b>⭐ Recommandée' + (l.length > 1 ? "s" : "") + " par ton école</b><span>" + l.length + " annonce" + (l.length > 1 ? "s" : "") + " choisie" + (l.length > 1 ? "s" : "") + " pour ta classe</span></div>" +
      l.map(ojCard).join("") + '<div class="oj-reco-f">Toutes les annonces</div>';
  }
  function ojJours(iso) { var d = new Date(iso), n = new Date(); return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
  function ojQuand(iso) {
    if (!iso) return "";
    var j = ojJours(iso);
    return j <= 0 ? "aujourd'hui" : j === 1 ? "hier" : j < 60 ? "il y a " + j + " jours" : "le " + dateFr(iso);
  }
  function ojNeuf(iso) { return !!iso && Date.now() - new Date(iso).getTime() < 48 * 3600000; }
  function ojSecLabel(k) { var o = $('#oj-sec option[value="' + k + '"]'); return o ? o.textContent : ""; }
  /* version courte de l'annonce pour le panneau candidature et le suivi (sauvegardés dans le navigateur et le compte) */
  function ojLeger(x) {
    var o = {};
    ["type", "id", "siren", "siret", "nom", "activite", "naf", "effectif", "groupe", "adresse", "cp", "ville", "lat", "lon", "km", "site", "titre", "debut", "duree", "partenaire", "apply", "dirigeant", "ct", "publie"].forEach(function (k) { if (x[k] !== undefined) o[k] = x[k]; });
    o.description = String(x.description || "").slice(0, 900);
    if (!o.nom) o.nom = "Entreprise non précisée";
    if (!o.activite) o.activite = "Offre d'alternance";
    return o;
  }
  function ojDetail(x) {
    var ul = function (t, l) { return l && l.length ? "<h4>" + t + '</h4><ul class="oj-ul">' + l.map(function (v) { return "<li>" + esc(v) + "</li>"; }).join("") + "</ul>" : ""; };
    var part = OJ_PART[x.partenaire] || String(x.partenaire || "").replace(/_/g, " ");
    var infos = [x.adresse, x.effectif, x.publie ? "Publiée le " + dateFr(x.publie) + (part ? " via " + part : "") : "", x.expire ? "jusqu'au " + dateFr(x.expire) : ""].filter(Boolean);
    var u = x.apply && x.apply.url, lba = x.lba_url && x.lba_url !== u ? x.lba_url : "";
    return '<div class="oj-x">' +
      "<h4>La mission</h4>" + '<p class="oj-t">' + esc(x.description || "Le descriptif n'est pas fourni : ouvre l'offre d'origine.") + "</p>" +
      ul("Qualités attendues", x.competences) + ul("Ce que tu vas apprendre", x.acquis) +
      (x.entreprise_desc ? "<h4>L'entreprise</h4>" + '<p class="oj-t">' + esc(x.entreprise_desc) + "</p>" : "") +
      (infos.length ? '<p class="oj-i">' + esc(infos.join(" · ")) + "</p>" : "") +
      "<h4>Contact</h4>" +
      (x.apply && x.apply.recipient_id && FL.postuler && x.nom ? '<p class="oj-i">✉️ Cette entreprise reçoit les candidatures par La bonne alternance : touche « Postuler », ta candidature lui est transmise.</p>' : "") +
      (x.dirigeant && x.dirigeant.nom ? '<p class="who">👤 Dirigeant : <b>' + esc(x.dirigeant.nom) + "</b>" + (x.dirigeant.qualite ? ", " + esc(low1(x.dirigeant.qualite)) : "") + ' <span class="who-src">(annuaire officiel des entreprises)</span></p>' : "") +
      '<div class="oj-ct" data-ctbox="oj:' + esc(x.id) + '">' + ctBloc(x, "oj:" + x.id) + "</div>" +
      '<div class="links oj-lk">' +
      (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">Voir l\'offre d\'origine ↗</a>' : "") +
      (lba ? '<a href="' + esc(lba) + '" target="_blank" rel="noopener">Sur La bonne alternance ↗</a>' : "") +
      (x.adresse ? '<a href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(x.adresse) + (S.profil && S.profil.ville ? "&origin=" + encodeURIComponent(S.profil.ville) : "") + '" target="_blank" rel="noopener">Y aller en bus / tram ↗</a>' : "") +
      (x.siren ? '<a href="https://annuaire-entreprises.data.gouv.fr/entreprise/' + encodeURIComponent(x.siren) + '" target="_blank" rel="noopener">Fiche officielle ↗</a>' : "") +
      "</div></div>";
  }
  function ojCard(x, i) {
    var s = S.suivi[keyOf(x)], ouvert = !!OJ.ouvert[x.id], neuf = ojNeuf(x.publie);
    var nom = x.nom ? nomCourt(x.nom) : "Entreprise non précisée", lieu = [x.ville || "", x.cp ? "(" + x.cp + ")" : ""].filter(Boolean).join(" ");
    var tags = [];
    if (x.reco) tags.push('<span class="tag reco">⭐ Recommandée par ton école</span>');
    if (neuf) tags.push('<span class="tag hot">Nouveau</span>');
    (x.contrat || []).forEach(function (c) { tags.push('<span class="tag g">' + esc(c) + "</span>"); });
    if (x.niveau) tags.push('<span class="tag">🎓 ' + esc(x.niveau) + "</span>");
    if (x.duree) tags.push('<span class="tag">' + esc(x.duree) + "</span>");
    if (x.debut && !isNaN(new Date(x.debut))) tags.push('<span class="tag">Début ' + esc(new Date(x.debut).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })) + "</span>");
    if (x.km != null) tags.push('<span class="tag">' + (x.km < 1 ? "moins de 1 km" : String(x.km).replace(".", ",") + " km") + "</span>");
    if (x.postes > 1) tags.push('<span class="tag">' + x.postes + " postes</span>");
    if (OJ_TT[x.teletravail]) tags.push('<span class="tag">' + OJ_TT[x.teletravail] + "</span>");
    if (ecole(x)) tags.push('<span class="tag warn" title="' + esc(ECOLE_TIP) + '">⚠️ Peut-être une école</span>');
    if (s) tags.push('<span class="tag g">✓ Dans ton suivi</span>');
    var c = ctConnu(x);
    if (!ouvert && x.nom && (c.mails.length || c.tel)) tags.push('<span class="tag g">📇 Contact connu</span>');
    var u = x.apply && x.apply.url;
    return '<article class="card oj-c' + (x.reco ? " reco" : "") + (s ? " done" : "") + (ouvert ? " on" : "") + '" data-oj="' + esc(x.id) + '" style="--n:' + Math.min(i, 10) + '">' +
      '<div class="oj-h"><div><h3 data-oj-open>' + esc(x.titre) + '</h3><p class="full"><b>' + esc(nom) + "</b>" + (lieu ? " · 📍 " + esc(lieu) : "") + "</p></div>" +
      (x.publie ? '<span class="oj-d' + (neuf ? " neuf" : "") + '">' + esc(ojQuand(x.publie)) + "</span>" : "") + "</div>" +
      '<div class="meta">' + (x.activite ? '<span class="tag">' + esc(x.activite) + "</span>" : "") + tags.join("") + "</div>" +
      (x.reco && x.reco.note ? '<p class="oj-note">💬 <b>Ton école :</b> ' + esc(x.reco.note) + "</p>" : "") +
      (ouvert ? ojDetail(x) : '<p class="desc">' + esc(String(x.description || "").replace(/\s+/g, " ").slice(0, 280)) + "</p>") +
      '<div class="card-act oj-act">' +
      (x.nom || !u ? '<button type="button" class="btn btn-accent" data-oj-post>' + (s ? "Revoir ma candidature" : "Postuler") + "</button>" : '<a class="btn btn-accent" href="' + esc(u) + '" target="_blank" rel="noopener">Postuler sur le site ↗</a>') +
      '<button type="button" class="btn btn-ghost" data-oj-open aria-expanded="' + ouvert + '">' + (ouvert ? "Replier" : "Voir l'annonce") + "</button>" +
      '<button type="button" class="btn btn-ghost" data-oj-suivi title="J\'ai postulé : ajouter cette annonce à mon suivi" aria-label="J\'ai postulé : ajouter à mon suivi"' + (s ? " disabled" : "") + ">" + (s ? "✓ Suivie" : "＋ Suivi") + "</button>" +
      "</div></article>";
  }
  function ojRender() {
    var list = $("#oj-list"), d = OJ.data, st = S.oj || {}, rh = ojRecosHtml(), ids = {};
    if (!d) {
      // pas encore de recherche : les annonces de l'école s'affichent quand même
      if (!OJ.loading) { $$("#oj-list .oj-reco-h, #oj-list .oj-reco-f, #oj-list .oj-c.reco").forEach(function (el) { el.remove(); }); if (rh) list.insertAdjacentHTML("afterbegin", rh); }
      return;
    }
    ojRecos().forEach(function (x) { ids[x.id] = 1; });
    var items = OJ.items.filter(function (x) { return !ids[x.id]; });
    if (!OJ.items.length) {
      list.innerHTML = rh + (d.jours && d.total_tout ? '<div class="empty"><b>Aucune annonce publiée ' + (d.jours === 1 ? "depuis 24 h" : d.jours === 2 ? "depuis 48 h" : d.jours === 7 ? "cette semaine" : "ce mois-ci") + " ici</b>Il y en a " + d.total_tout + " plus ancienne" + (d.total_tout > 1 ? "s" : "") + " : touche « Toutes ».</div>"
        : '<div class="empty"><b>Aucune annonce en ce moment ici</b>' + (d.rayon < 100 ? "Élargis le rayon (50 ou 100 km)" : "Essaie une autre ville") + (st.sec && st.sec !== "toutes" ? ", choisis « Tous les secteurs »" : "") + ". Beaucoup d'alternances se trouvent aussi en candidature spontanée : regarde l'onglet Entreprises.</div>");
    } else list.innerHTML = rh + items.map(ojCard).join("");
    $("#oj-more").hidden = OJ.page >= OJ.pages;
  }
  function ojMaj() { var v = $("#v-annonces"); if (v && !v.hidden) ojRender(); }
  function ojUne(x) { var el = $('#oj-list [data-oj="' + x.id + '"]'); if (el) el.outerHTML = ojCard(x, 0); }
  async function ojCharge(page) {
    var ville = $("#oj-ville").value.trim();
    $("#oj-ville").toggleAttribute("aria-invalid", ville.length < 2);
    if (ville.length < 2) { toast("Indique une ville ou un code postal"); $("#oj-ville").focus(); return; }
    if (OJ.loading) return;
    OJ.loading = true;
    var st = S.oj = S.oj || {};
    st.ville = ville; st.rayon = +$("#oj-rayon").value || 30; st.sec = $("#oj-sec").value || "toutes"; store();
    var list = $("#oj-list");
    if (page === 1) {
      OJ.items = []; OJ.ouvert = {}; OJ.data = null;
      list.innerHTML = '<div class="empty"><b><i class="live-dot"></i> Je cherche les annonces…</b>Offres d\'alternance publiées autour de ' + esc(ville) + ".</div>";
      $("#oj-more").hidden = true; $("#oj-resume").textContent = "Recherche en cours…";
    }
    $("#oj-more").disabled = true;
    try {
      var d = await apiOj("annonces", { ville: ville, rayon: st.rayon, secteur: st.sec, jours: st.jours || 0, page: page });
      OJ.data = d; OJ.page = d.page; OJ.pages = d.pages; OJ.le = Date.now();
      var vus = {}, lab = st.sec !== "toutes" ? ojSecLabel(st.sec) : "";
      OJ.items.forEach(function (x) { vus[x.id] = 1; });
      (d.results || []).forEach(function (x) {
        if (vus[x.id]) return;
        if (!x.activite && lab) x.activite = lab;
        if (x.ct && (x.ct.mails || []).length && !CT[keyOf(x)]) CT[keyOf(x)] = x.ct;
        OJ.items.push(x);
      });
      var h = new Date(d.maj || Date.now()).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      $("#oj-resume").innerHTML = '<span class="live"><i class="live-dot"></i>EN DIRECT · ' + h + "</span><b>" + d.total.toLocaleString("fr-FR") + "</b> annonce" + (d.total > 1 ? "s" : "") + " d'alternance" +
        (d.jours === 1 ? " depuis 24 h" : d.jours === 2 ? " depuis 48 h" : d.jours === 7 ? " cette semaine" : d.jours === 30 ? " ce mois-ci" : "") +
        " à moins de " + d.rayon + " km de " + esc(d.commune.nom) + (lab ? " en " + esc(low1(lab)) : "") +
        (!d.jours && d.nouveaux ? ", dont <b>" + d.nouveaux + "</b> nouvelle" + (d.nouveaux > 1 ? "s" : "") + " (moins de 48 h)" : "") + ", les plus récentes d'abord.";
      if (page === 1) { compte($("#oj-resume > b"), d.total); var bg = $("#badge-annonces"); if (bg && !d.jours) { bg.hidden = !d.nouveaux; bg.textContent = d.nouveaux > 99 ? "99+" : d.nouveaux; } CNT("alt_oj"); }
      ojRender();
    } catch (e) {
      if (page === 1) { list.innerHTML = ojRecosHtml() + '<div class="empty"><b>Oups</b>' + esc(e.message) + "</div>"; $("#oj-resume").textContent = "Les annonces n'ont pas pu être chargées."; }
      else toast(e.message);
    } finally { OJ.loading = false; $("#oj-more").disabled = false; }
  }
  function ojOuvre() {
    var st = S.oj = S.oj || {};
    if (!OJ.pret) {
      OJ.pret = true;
      var sel = $("#oj-sec");
      [].forEach.call(F.secteur.options, function (o) { if (o.value && o.value !== "autre" && o.value !== "toutes") sel.appendChild(new Option(o.textContent, o.value)); });
      sel.value = st.sec || "toutes"; if (!sel.value) sel.value = "toutes";
      $("#oj-rayon").value = String(st.rayon || 30); if (!$("#oj-rayon").value) $("#oj-rayon").value = "30";
      $("#oj-ville").value = st.ville || (S.profil && S.profil.ville) || (S.quick && S.quick.ville) || "";
      $$("[data-ojj]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.ojj === (st.jours || 0))); });
    }
    if ($("#oj-ville").value.trim().length >= 2) { if (!OJ.loading && (!OJ.data || Date.now() - OJ.le > 30 * 60000)) ojCharge(1); else ojRender(); }
    else if (!OJ.data) $("#oj-list").innerHTML = ojRecosHtml() + '<div class="empty"><b>Où cherches-tu ?</b>Indique ta ville ou ton code postal pour voir les annonces d\'alternance du moment.</div>';
    if (S.promo && Date.now() - (ecoleMaj.le || 0) > 5 * 60000) ecoleMaj();
  }
  $("#oj-f").addEventListener("submit", function (e) { e.preventDefault(); try { $("#oj-ville").blur(); } catch (x) {} OJ.loading || ojCharge(1); });
  $("#oj-rayon").addEventListener("change", function () { if ($("#oj-ville").value.trim().length >= 2) ojCharge(1); });
  $("#oj-sec").addEventListener("change", function () { if ($("#oj-ville").value.trim().length >= 2) ojCharge(1); });
  $$("[data-ojj]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (OJ.loading) return;
      (S.oj = S.oj || {}).jours = +b.dataset.ojj || 0; store();
      $$("[data-ojj]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      if ($("#oj-ville").value.trim().length >= 2) ojCharge(1);
    });
  });
  $("#oj-more").addEventListener("click", function () { ojCharge(OJ.page + 1); });
  $("#oj-list").addEventListener("click", function (e) {
    var art = e.target.closest("[data-oj]"); if (!art) return;
    var x = ojFind(art.dataset.oj); if (!x) return;
    if (e.target.closest("[data-oj-open]")) {
      OJ.ouvert[x.id] = !OJ.ouvert[x.id]; ojUne(x);
      if (OJ.ouvert[x.id]) {
        CNT("alt_oj_vue");
        /* à l'ouverture : on cherche tout de suite ses coordonnées publiques (sans IA) si on ne les a pas */
        if (x.nom && !ctConnu(x).mails.length && !CT[keyOf(x)]) {
          var box = $('[data-ctbox="oj:' + x.id + '"]'); if (box) box.innerHTML = '<span class="oj-ctn"><i class="live-dot"></i> Je cherche ses coordonnées…</span>';
          ctCherche(x, false).catch(function () {}).then(function () { ctMaj(x); });
        }
      } else { var el = $('#oj-list [data-oj="' + x.id + '"]'); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" }); }
      return;
    }
    if (e.target.closest("[data-oj-post]")) {
      if (!S.profil) { toast("Remplis ton profil (1 min) pour préparer ta candidature"); tab("profil", true); return; }
      CNT("alt_oj_post");
      var id = keyOf(x);
      openSheet(S.suivi[id] ? S.suivi[id].e : ojLeger(x), S.suivi[id] ? (S.suivi[id].doc || "mail") : "mail");
      return;
    }
    if (e.target.closest("[data-oj-suivi]")) {
      if (!S.profil) { toast("Remplis ton profil (1 min) pour suivre tes candidatures"); tab("profil", true); return; }
      var k = keyOf(x);
      if (S.suivi[k]) { toast("Déjà dans ton suivi"); return; }
      if (suiviPlein()) { paywall("suivi"); return; }
      var lg = ojLeger(x);
      S.suivi[k] = { e: lg, statut: "envoye", date: new Date().toISOString(), textes: {}, via: "annonce" }; statEvt(lg, "envoi");
      save(); badge(); ojUne(x); CNT("alt_oj_suivi");
      toast("Ajoutée à ton suivi. On te rappelle de relancer dans " + RELANCE_J + " jours.");
    }
  });

  /* ---------- swipe ---------- */
  var SW = { hist: [] };
  function modeR() { return S.vue || (innerWidth < 860 ? "swipe" : "liste"); }
  function majVue() {
    var v = modeR(), n = Object.keys(S.likes || {}).length;
    $$("[data-rmode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.rmode === v)); });
    $("#fav-n").textContent = n; majLk();
    $("#r-swipe").hidden = v !== "swipe";
    $("#r-list").hidden = v === "swipe" || v === "carte";
    $("#r-map").hidden = v !== "carte";
    $("#tip-src").hidden = v !== "liste";
    if (v !== "liste" && v !== "carte") $("#r-more").hidden = true;
    else if (R.data) $("#r-more").hidden = R.data.page >= R.data.pages;
  }
  $$("[data-rmode]").forEach(function (b) { b.addEventListener("click", function () { S.vue = b.dataset.rmode; save(); renderList(); }); });
  function initiale(n) { var m = String(n || "?").replace(/^(sarl|sas|sasu|eurl|sa|sci|ets|ste|société)\s+/i, "").match(/[A-Za-zÀ-ÿ0-9]/); return m ? m[0].toUpperCase() : "?"; }
  var TEINTES = [["#0B1B33", "#12A585"], ["#0E2A4A", "#2BC6A0"], ["#0B6B58", "#3FD1A9"], ["#123A5E", "#1FA88A"], ["#0A4D47", "#5CC4A8"]];
  /* ---------- gardées par jour ---------- */
  var LIKES_J = { gratuit: 20, essentiel: 60, pro: Infinity };
  function likesMax() { if (!FL.pay || (S.pass && S.pass.admin)) return Infinity; return LIKES_J[tier() || "gratuit"] || 20; }
  function jourCle() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function likesAuj() { var j = S.lj || {}; return j.d === jourCle() ? j.n : 0; }
  function majLk() {
    var m = likesMax(), el = $("#lk-left"); if (!el) return;
    if (m === Infinity) { el.hidden = true; return; }
    var r = Math.max(0, m - likesAuj());
    el.hidden = false; el.textContent = r + " ♥ restant" + (r > 1 ? "s" : "") + " aujourd'hui";
    el.classList.toggle("low", r <= 5);
  }

  /* ---------- fonctions Pro (tw-alt-pro) ---------- */
  var API2 = API.replace("tw-alternance", "tw-alt-pro"), FLP = {}, VEILLE = [];
  async function api2(action, body) {
    var r = await fetch(API2 + "?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error(d.error || "Erreur " + r.status); e.status = r.status; throw e; }
    return d;
  }
  function veilleOk() { return FLP.veille && isPro() && S.pass && S.pass.v && S.profil && S.profil.email; }
  function veilleBody(x) { return { pass: S.pass.v, email: S.profil.email, prenom: S.profil.prenom, siret: x.siret || x.siren || "", nom: nomCourt(x.nom), secteur: S.profil.secteur, ville: S.profil.ville }; }
  function veilleAdd(x) { if (!veilleOk() || !x || x.type === "offre" || !(x.siret || x.siren)) return; api2("veille_add", veilleBody(x)).catch(function () {}); }
  function veilleDel(x) { if (!veilleOk() || !x) return; api2("veille_del", veilleBody(x)).catch(function () {}); }
  function majVeille() {
    if (!veilleOk()) { $("#veille-bar").hidden = true; return; }
    S.vsync = S.vsync || {};
    var n = 0;
    Object.keys(S.likes || {}).forEach(function (id) { if (!S.vsync[id] && n < 40) { S.vsync[id] = 1; n++; veilleAdd(S.likes[id].e); } });
    if (n) save();
    api2("veille_list", { pass: S.pass.v, email: S.profil.email }).then(function (d) {
      VEILLE = (d.veilles || []).filter(function (v) { return v.notified_at; });
      var vues = S.avues || {}, neuves = VEILLE.filter(function (v) { return !vues[v.siret]; });
      var bar = $("#veille-bar");
      bar.hidden = !neuves.length;
      if (neuves.length) bar.innerHTML = '<i class="live-dot"></i><b>' + neuves.length + " entreprise" + (neuves.length > 1 ? "s" : "") + " que Tissa surveille " + (neuves.length > 1 ? "viennent" : "vient") + " de publier une offre !</b><span>Voir →</span>";
      if (modeR() === "fav") renderFav();
    }).catch(function () {});
  }
  $("#veille-bar").addEventListener("click", function () {
    S.avues = S.avues || {}; VEILLE.forEach(function (v) { S.avues[v.siret] = 1; }); save();
    $("#veille-bar").hidden = true; S.vue = "fav"; save(); renderList();
  });
  api2("info").then(function (d) { FLP = d || {}; if (FLP.ia) IA = true; getInfo().then(function () { if (FLP.ia) IA = true; majVeille(); }); }).catch(function () {});

  /* ---------- score "pour toi" ---------- */
  var MOIS = ["janv", "f\u00e9v", "mars", "avr", "mai", "juin", "juil", "ao\u00fbt", "sept", "oct", "nov", "d\u00e9c"];
  function moisDe(t) {
    t = String(t || "").toLowerCase().replace(/fevr|fév/, "fév").replace(/aout|août/, "août").replace(/dec|déc/, "déc");
    var y = (t.match(/20\d\d/) || [])[0], m = -1;
    MOIS.forEach(function (n, i) { if (t.indexOf(n) >= 0) m = i; });
    if (m < 0 || !y) return null;
    return +y * 12 + m;
  }
  function mots(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z]+/).filter(function (w) { return w.length > 3 && !/^(pour|dans|avec|alternance|alternant|alternante|poste|charge|chargee|assistant|assistante)$/.test(w); }); }
  function match(x) {
    var p = S.profil || S.quick || {}, sc = 48, why = [];
    if (x.type === "offre") { sc += 22; why.push("recrute maintenant"); }
    else if (x.type === "recrute") { sc += 14; why.push("prend souvent des alternants"); }
    if (x.km != null) {
      if (x.km <= 2) { sc += 18; why.push("tout près de chez toi"); }
      else if (x.km <= 5) { sc += 14; why.push("à moins de 5 km"); }
      else if (x.km <= 10) sc += 9;
      else if (x.km <= 20) sc += 4;
      else if (x.km > 30) sc -= 6;
    }
    var a = moisDe(p.debut), b = x.debut ? (function (d) { d = new Date(d); return d.getFullYear() * 12 + d.getMonth(); })(x.debut) : null;
    if (a != null && b != null) { if (Math.abs(a - b) <= 2) { sc += 10; why.push("la date de début colle"); } else sc -= 8; }
    if (p.metier && x.titre) { var mp = mots(p.metier), mt = mots(x.titre); if (mp.some(function (w) { return mt.some(function (v) { return v.indexOf(w.slice(0, 5)) === 0; }); })) { sc += 9; why.push("le poste correspond à ce que tu cherches"); } }
    if (!x.groupe) { sc += 4; if (x.type !== "offre") why.push("PME : elles répondent plus"); }
    if (x.dirigeant) { sc += 2; why.push("on connaît le nom du patron"); }
    sc = Math.max(32, Math.min(98, Math.round(sc)));
    return { pct: sc, why: why.slice(0, 3), niv: sc >= 80 ? "top" : sc >= 65 ? "bon" : "ok" };
  }
  function swCard(x, i) {
    var id = keyOf(x), court = nomCourt(x.nom), t = TEINTES[hash(court) % TEINTES.length];
    var tags = [];
    if (x.type === "offre") tags.push(ecole(x) ? '<span class="sw-t warn" title="' + esc(ECOLE_TIP) + '">⚠️ Peut-être une école</span>' : '<span class="sw-t hot">🔥 Offre publiée</span>');
    if (x.type === "recrute") tags.push('<span class="sw-t alt">Recrute des alternants</span>');
    if (!x.groupe && x.type !== "recrute") tags.push('<span class="sw-t">PME</span>');
    if (x.debut) tags.push('<span class="sw-t">Début ' + esc(new Date(x.debut).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })) + "</span>");
    if (x.duree) tags.push('<span class="sw-t">' + esc(x.duree) + "</span>");
    if (x.effectif) tags.push('<span class="sw-t">' + esc(x.effectif) + "</span>");
    var km = x.km != null ? (x.km < 1 ? "< 1 km" : String(x.km).replace(".", ",") + " km") : "";
    return '<article class="sw-card" data-id="' + esc(id) + '" style="--a:' + t[0] + ";--b:" + t[1] + ";--i:" + i + '"' + (i ? ' aria-hidden="true"' : "") + ">" +
      '<div class="sw-top"><span class="sw-av">' + esc(initiale(court)) + "</span>" + (km ? '<span class="sw-km">📍 ' + km + "</span>" : "") +
      (function (m) { return '<span class="mt mt-' + m.niv + '" style="--p:' + m.pct + '"><b>' + m.pct + '<small>%</small></b><em>pour toi</em></span>'; })(match(x)) +
      '<span class="sw-stamp yes">GARDÉE</span><span class="sw-stamp no">PASSE</span></div>' +
      '<div class="sw-body">' +
      (x.titre ? '<p class="sw-job">' + esc(x.titre) + "</p>" : "") +
      "<h3>" + esc(court) + "</h3>" +
      '<p class="sw-act">' + esc(x.activite || "") + "</p>" +
      (function (m) { return m.why.length ? '<p class="sw-why"><b>Pourquoi ' + m.pct + " % :</b> " + esc(m.why.join(" · ")) + "</p>" : ""; })(match(x)) +
      '<div class="sw-tags">' + tags.join("") + "</div>" +
      (x.description ? '<p class="sw-desc">' + esc(x.description) + "</p>" : "") +
      '<p class="sw-addr">' + esc(x.adresse || "") + "</p>" +
      (x.dirigeant ? '<p class="sw-who">👤 ' + esc(x.dirigeant.nom) + (x.dirigeant.qualite ? ", " + esc(low1(x.dirigeant.qualite)) : "") + "</p>" : "") +
      (function (c) { var l = []; if (c.mails[0]) l.push("✉️ " + c.mails[0]); if (c.tel) l.push("📞 " + c.tel); if (!l.length && c.site) l.push("🌐 " + c.site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "")); return l.length ? '<p class="sw-who">' + esc(l.join(" · ")) + "</p>" : ""; })(ctConnu(x)) +
      "</div></article>";
  }
  function renderSwipe(items) {
    SW.items = items;
    var st = $("#sw-stack");
    $("#sw-undo").disabled = !SW.hist.length;
    if (!items.length) {
      var plus = R.data && R.data.page < R.data.pages;
      if (plus && !R.loading) { st.innerHTML = '<div class="sw-end"><div class="skel"></div></div>'; search(R.page + 1); return; }
      var n = Object.keys(S.likes).length;
      st.innerHTML = '<div class="sw-end"><img src="/img/tissa.webp" alt="" width="140" height="92"><b>' + (R.loading ? "Je cherche d'autres entreprises…" : R.data ? "T'as tout vu par ici !" : "Lance une recherche") + "</b>" +
        (R.data && !R.loading ? "<span>" + (n ? "Tu as gardé <b>" + n + "</b> entreprise" + (n > 1 ? "s" : "") + ". Va dans « Gardées » pour postuler." : "") + (S.zone === "ville" ? " Ou passe sur « Mon département » pour en voir plus." : "") + "</span>" +
        (n ? '<button class="btn btn-accent" data-rmode-go="fav">Voir mes gardées</button>' : "") : "") + "</div>";
      $("#sw-ctl").classList.add("off");
      return;
    }
    $("#sw-ctl").classList.remove("off");
    st.innerHTML = items.slice(0, 3).map(swCard).reverse().join("");
    drag(st.lastElementChild);
  }
  $("#sw-stack").addEventListener("click", function (e) { var g = e.target.closest("[data-rmode-go]"); if (g) { S.vue = g.dataset.rmodeGo; save(); renderList(); } });
  function topCard() { var c = $("#sw-stack").lastElementChild; return c && c.classList.contains("sw-card") ? c : null; }
  function swAct(dir, card) {
    card = card || topCard(); if (!card || card.dataset.gone) return;
    var id = card.dataset.id, x = findItem(id); if (!x) return;
    if (dir === "go" && !S.profil) { toast("Remplis ton profil (1 min) pour postuler"); tab("profil", true); return; }
    if (dir === "yes" && likesAuj() >= likesMax()) {
      card.style.transition = "transform .3s cubic-bezier(.3,1.5,.5,1)"; card.style.transform = ""; card.style.setProperty("--yes", 0);
      if (FL.pay) paywall("likes"); else toast("Reviens demain pour garder d'autres entreprises");
      return;
    }
    card.dataset.gone = "1";
    var dx = dir === "no" ? -1 : 1;
    card.classList.add(dir === "no" ? "is-no" : "is-yes");
    card.style.transition = "transform .38s cubic-bezier(.3,.7,.3,1), opacity .38s";
    card.style.transform = "translate(" + dx * 130 + "%," + (dir === "go" ? -30 : 10) + "%) rotate(" + dx * 22 + "deg)";
    card.style.opacity = "0";
    SW.hist.push({ id: id, dir: dir });
    if (SW.hist.length > 20) SW.hist.shift();
    if (dir === "no") S.masques[id] = 1;
    else {
      S.likes[id] = { e: x, t: new Date().toISOString() }; coeur(card); mailAuto(x, id);
      if (dir === "yes") { S.lj = { d: jourCle(), n: likesAuj() + 1 }; var rest = likesMax() - S.lj.n; if (rest > 0 && rest <= 3) setTimeout(function () { toast("Plus que " + rest + " ♥ aujourd'hui"); }, 500); }
      veilleAdd(x); if (S.vsync) S.vsync[id] = 1;
      if (!isPro() && FL.pay && Object.keys(S.likes).length === 10 && !S.up10) { S.up10 = 1; setTimeout(function () { paywall("like10"); }, 1100); }
    }
    CNT(dir === "no" ? "alt_swipe_no" : "alt_swipe_yes");
    save();
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    setTimeout(function () { renderList(); if (dir === "go") openSheet(x, "mail"); }, 300);
  }
  $("#sw-no").addEventListener("click", function () { swAct("no"); });
  $("#sw-yes").addEventListener("click", function () { swAct("yes"); });
  $("#sw-go").addEventListener("click", function () { swAct("go"); });
  $("#sw-undo").addEventListener("click", function () {
    var h = SW.hist.pop(); if (!h) return;
    delete S.masques[h.id]; delete S.likes[h.id]; save(); renderList(); toast("Entreprise remise");
  });
  addEventListener("keydown", function (e) {
    if (modeR() !== "swipe" || $("#r-swipe").hidden || !$("#sheet").hidden || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
    if ($("#v-recherche").hidden) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); swAct("no"); }
    if (e.key === "ArrowRight") { e.preventDefault(); swAct("yes"); }
    if (e.key === "ArrowUp") { e.preventDefault(); swAct("go"); }
  });
  function drag(card) {
    if (!card || !card.classList.contains("sw-card")) return;
    var x0 = 0, y0 = 0, dx = 0, dy = 0, on = false, t0 = 0;
    card.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      on = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t0 = Date.now();
      card.style.transition = "none";
      try { card.setPointerCapture(e.pointerId); } catch (er) {}
    });
    card.addEventListener("pointermove", function (e) {
      if (!on) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      card.style.transform = "translate(" + dx + "px," + dy * 0.35 + "px) rotate(" + dx / 18 + "deg)";
      var k = Math.min(Math.abs(dx) / 110, 1);
      card.style.setProperty("--yes", dx > 0 ? k : 0);
      card.style.setProperty("--no", dx < 0 ? k : 0);
    });
    function fin() {
      if (!on) return; on = false;
      var v = Math.abs(dx) / Math.max(Date.now() - t0, 1);
      if (Math.abs(dx) > 110 || (v > 0.6 && Math.abs(dx) > 40)) { swAct(dx > 0 ? "yes" : "no", card); return; }
      card.style.transition = "transform .3s cubic-bezier(.3,1.5,.5,1)";
      card.style.transform = ""; card.style.setProperty("--yes", 0); card.style.setProperty("--no", 0);
    }
    card.addEventListener("pointerup", fin);
    card.addEventListener("pointercancel", fin);
  }
  function coeur(card) {
    if (CALME) return;
    var n = $("#fav-n"), r = card.getBoundingClientRect();
    setTimeout(function () { n.classList.remove("bump"); void n.offsetWidth; n.classList.add("bump"); }, 320);
    for (var i = 0; i < 7; i++) {
      var h = document.createElement("i"); h.className = "heart"; h.textContent = "♥"; h.setAttribute("aria-hidden", "true");
      h.style.cssText = "left:" + (r.left + r.width * (.3 + Math.random() * .4)) + "px;top:" + (r.top + r.height * .45) + "px;--x:" + (Math.random() * 120 - 60) + "px;--s:" + (.8 + Math.random() * .9) + ";animation-delay:" + (i * 50) + "ms";
      document.body.appendChild(h); setTimeout(function (el) { el.remove(); }.bind(null, h), 1500);
    }
  }
  function renderFav() {
    var list = $("#r-list"), ids = Object.keys(S.likes).sort(function (a, b) { return S.likes[b].t < S.likes[a].t ? -1 : 1; });
    var al = {}; VEILLE.forEach(function (v) { al[v.siret] = v; });
    var tete = veilleOk() ? '<p class="fav-h fav-pro"><i class="live-dot"></i>Tissa surveille tes gardées et te prévient dès qu\'une publie une offre.</p>'
      : (FL.pay && ids.length ? '<button type="button" class="fav-lock" data-pw="veille"><b>🔔 Tissa peut surveiller tes ' + ids.length + " gardée" + (ids.length > 1 ? "s" : "") + '</b><span>Dès qu\'une publie une offre d\'alternance, tu es prévenu avant les autres.</span><em class="lock">Pro</em></button>' : '<p class="fav-h">Les entreprises que t\'as gardées. Prépare ta candidature quand tu veux.</p>');
    if (ids.length >= 2) tete += '<button type="button" class="btn btn-accent btn-wide" data-tour style="margin-bottom:12px">🚶 Faire une tournée CV avec mes gardées</button>';
    list.innerHTML = ids.length ? tete + ids.map(function (id) {
      var x = S.likes[id].e, a = al[x.siret || ""];
      return cardHtml(x).replace('data-hide="', 'data-unlike="' + esc(id) + '" data-x="').replace('aria-label="Masquer', 'aria-label="Retirer')
        .replace('<div class="card-act">', (a ? '<p class="alerte">🔔 <b>Offre publiée</b> : ' + esc(a.offre_titre || "offre d'alternance") + "</p>" : "") + '<div class="card-act">')
        .replace("</div></article>", '<button class="btn btn-ghost btn-blanc" data-blanc="' + esc(id) + '" aria-label="S\'entraîner à l\'entretien">🎤</button></div></article>');
    }).join("").replace(/>Masquer</g, ">Retirer<") :
      '<div class="empty"><b>Rien de gardé pour l\'instant</b>Passe en mode Swipe et glisse à droite les entreprises qui te plaisent.</div>';
  }

  /* ---------- textes ---------- */
  function T(p) {
    var f = p.genre === "f";
    return {
      inscrit: f ? "inscrite" : "inscrit", etudiant: f ? "Étudiante" : "Étudiant", ravi: f ? "ravie" : "ravi",
      motive: f ? "motivée" : "motivé", disponible: "disponible",
    };
  }
  function ecoleTxt(p) { return p.ecole ? " à " + p.ecole : ""; }
  var CTR = {
    alternance: { un: "un contrat en alternance", obj: "Candidature en alternance", titre: "Alternance" },
    cdi: { un: "un CDI", obj: "Candidature – CDI", titre: "Recherche CDI" },
    cdd: { un: "un CDD", obj: "Candidature – CDD", titre: "Recherche CDD" },
    stage: { un: "un stage", obj: "Candidature de stage", titre: "Stage" },
  };
  function K(p) { return p && CTR[p.contrat] ? p.contrat : "alternance"; }
  function unCt(p) { var k = K(p); return CTR[k].un + (k !== "alternance" && k !== "cdi" && p.duree ? " de " + p.duree : ""); }
  function formaTxt(p) { return p.formation ? "Côté formation : " + p.formation + ecoleTxt(p) + "." : ""; }
  function signature(p) { return p.prenom + " " + p.nom + "\n" + p.tel + "\n" + p.email; }
  function qualitesTxt(p) {
    var q = (p.qualites || "").split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
    if (!q.length) return "";
    return q.length === 1 ? q[0] : q.slice(0, -1).join(", ") + " et " + q[q.length - 1];
  }
  function phraseExp(p) {
    var x = (p.experience || "").trim().replace(/[.\s]+$/, "");
    if (!x) return "";
    return /^(j'|je |j’)/i.test(x) ? x.charAt(0).toUpperCase() + x.slice(1) + "." : "Mon expérience : " + low1(x) + ".";
  }
  function ouverture(x) { return x.dirigeant ? "À l'attention de " + x.dirigeant.nom + "\n\nMadame, Monsieur," : "Madame, Monsieur,"; }
  var GENERIQUE = /^(commerce|banque, assurance|industrie|construction)$|\//i;
  function actPrecise(x) { return x.activite && !GENERIQUE.test(x.activite) ? low1(x.activite) : ""; }

  function texteMail(p, x) {
    if (K(p) !== "alternance") return texteMailEmploi(p, x);
    var t = T(p), n = nomCourt(x.nom), act = actPrecise(x), v = x.ville || "";
    var intros = [
      "Actuellement " + t.inscrit + " en " + p.formation + ecoleTxt(p) + ", je recherche une entreprise pour effectuer mon alternance à partir de " + p.debut + ", sur un poste de " + p.metier + ". " + n + (v ? ", à " + v + "," : "") + " correspond exactement au type d'entreprise dans laquelle je souhaite progresser.",
      "Je me permets de vous adresser ma candidature pour un contrat en alternance en tant que " + p.metier + ", dans le cadre de ma formation " + p.formation + ecoleTxt(p) + ", à partir de " + p.debut + ". " + (act ? "Votre activité (" + act + ") m'intéresse particulièrement" : "Votre entreprise m'intéresse particulièrement") + ", et j'aimerais apprendre le métier au sein de " + n + ".",
      t.etudiant + " en " + p.formation + ecoleTxt(p) + ", je souhaite rejoindre " + n + " pour mon alternance" + (p.duree ? " de " + p.duree : "") + " à partir de " + p.debut + ", sur un poste de " + p.metier + ". Une entreprise comme la vôtre" + (v ? ", implantée à " + v + "," : "") + " est l'endroit idéal pour apprendre sur le terrain.",
    ];
    if (x.type === "offre" && x.titre) intros = ["Je vous adresse ma candidature pour votre offre d'alternance « " + x.titre + " ». Actuellement " + t.inscrit + " en " + p.formation + ecoleTxt(p) + ", je suis disponible à partir de " + p.debut + " et ce poste correspond exactement à ce que je souhaite apprendre."];
    var parts = [ouverture(x), "", intros[hash(keyOf(x)) % intros.length]];
    var mid = [];
    if (p.rythme) mid.push("Le rythme de ma formation est le suivant : " + low1(p.rythme).replace(/[.\s]+$/, "") + ".");
    var e = phraseExp(p); if (e) mid.push(e);
    var q = qualitesTxt(p);
    mid.push(q ? "On me décrit comme " + q + ", et j'ai envie de m'investir concrètement auprès de votre équipe." : "Je suis " + t.motive + " et j'ai envie de m'investir concrètement auprès de votre équipe.");
    if (p.permis) mid.push("Je suis titulaire du permis B.");
    parts.push("", mid.join(" "));
    parts.push("", "Pour vous, l'alternance est aussi un moyen de former une personne à vos méthodes : le coût de la formation est pris en charge par votre OPCO, et une aide de l'État à l'embauche d'un alternant peut s'appliquer selon les conditions en vigueur.");
    parts.push("", "Vous trouverez mon CV en pièce jointe. Je serais " + t.ravi + " d'échanger avec vous, par téléphone ou dans vos locaux, au moment qui vous conviendra.");
    parts.push("", "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.", "", signature(p));
    return parts.join("\n");
  }
  function texteMailEmploi(p, x) {
    var t = T(p), k = K(p), n = nomCourt(x.nom), act = actPrecise(x), v = x.ville || "", un = unCt(p), intros;
    if (k === "stage") intros = [
      "Actuellement " + t.inscrit + " en " + p.formation + ecoleTxt(p) + ", je recherche " + un + " à partir de " + p.debut + ", sur un poste de " + p.metier + ". " + n + (v ? ", à " + v + "," : "") + " correspond exactement au type d'entreprise dans laquelle je souhaite apprendre.",
      "Je me permets de vous adresser ma candidature pour " + un + " en tant que " + p.metier + ", dans le cadre de ma formation " + p.formation + ecoleTxt(p) + ", à partir de " + p.debut + ". " + (act ? "Votre activité (" + act + ") m'intéresse particulièrement" : "Votre entreprise m'intéresse particulièrement") + ".",
    ];
    else intros = [
      "Je me permets de vous adresser ma candidature pour " + un + " en tant que " + p.metier + ", à partir de " + p.debut + ". " + (act ? "Votre activité (" + act + ") m'intéresse particulièrement" : "Votre entreprise m'intéresse particulièrement") + ", et j'aimerais mettre mon énergie au service de " + n + ".",
      "Je recherche " + un + " sur un poste de " + p.metier + ", à partir de " + p.debut + ". " + n + (v ? ", à " + v + "," : "") + " correspond exactement au type d'entreprise que je souhaite rejoindre.",
      "Disponible à partir de " + p.debut + ", je souhaite rejoindre " + n + " en tant que " + p.metier + (k === "cdi" ? " en CDI" : " en CDD" + (p.duree ? " (" + p.duree + ")" : "")) + ". Une entreprise comme la vôtre" + (v ? ", implantée à " + v + "," : "") + " est l'endroit idéal pour " + (k === "cdi" ? "m'investir sur la durée." : "être utile rapidement."),
    ];
    if (x.type === "offre" && x.titre) intros = ["Je vous adresse ma candidature pour votre offre « " + x.titre + " ». Je suis " + t.disponible + " à partir de " + p.debut + " et ce poste correspond exactement à ce que je recherche."];
    var parts = [ouverture(x), "", intros[hash(keyOf(x)) % intros.length]];
    var mid = [];
    if (k !== "stage") { var fo = formaTxt(p); if (fo) mid.push(fo); }
    var e = phraseExp(p); if (e) mid.push(e);
    var q = qualitesTxt(p);
    mid.push(q ? "On me décrit comme " + q + ", et j'ai envie de m'investir concrètement auprès de votre équipe." : "Je suis " + t.motive + " et j'ai envie de m'investir concrètement auprès de votre équipe.");
    if (p.permis) mid.push("Je suis titulaire du permis B.");
    parts.push("", mid.join(" "));
    if (k === "stage") parts.push("", "La convention de stage est établie avec mon école : de votre côté, il n'y a qu'à la signer.");
    parts.push("", "Vous trouverez mon CV en pièce jointe. Je serais " + t.ravi + " d'échanger avec vous, par téléphone ou dans vos locaux, au moment qui vous conviendra.");
    parts.push("", "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.", "", signature(p));
    return parts.join("\n");
  }
  function texteLettre(p, x) {
    var t = T(p), n = nomCourt(x.nom), act = actPrecise(x), v = x.ville || "";
    var q = qualitesTxt(p), e = phraseExp(p);
    var d = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    return [
      p.prenom + " " + p.nom, p.tel, p.email, "",
      n, x.adresse || "", "",
      (v || p.ville) + ", le " + d, "",
      "Objet : candidature pour " + unCt(p) + " – " + p.metier, "",
      ouverture(x), "",
      "Votre entreprise, " + n + (v ? ", installée à " + v : "") + (act ? " (activité : " + act + ")" : "") + ", est précisément le type de structure dans laquelle je souhaite " + (K(p) === "cdi" || K(p) === "cdd" ? "exercer" : "apprendre") + " le métier de " + p.metier + " : au contact des clients, des équipes et des vraies situations du quotidien.",
      "",
      (K(p) === "alternance" ? "Actuellement " + t.inscrit + " en " + p.formation + ecoleTxt(p) + ", je recherche une entreprise pour une alternance" + (p.duree ? " de " + p.duree : "") + " à partir de " + p.debut + "." + (p.rythme ? " Le rythme prévu est le suivant : " + low1(p.rythme).replace(/[.\s]+$/, "") + "." : "")
        : K(p) === "stage" ? "Actuellement " + t.inscrit + " en " + p.formation + ecoleTxt(p) + ", je recherche " + unCt(p) + " à partir de " + p.debut + "."
        : "Je recherche " + unCt(p) + " sur un poste de " + p.metier + ", à partir de " + p.debut + "." + (p.formation ? " " + formaTxt(p) : "")) + (e ? " " + e : "") + (q ? " Je suis " + q + ", des qualités que je souhaite mettre au service de votre équipe." : "") + (p.permis ? " Je suis titulaire du permis B." : ""),
      "",
      K(p) === "alternance" ? "Rejoindre " + n + " me permettrait de mettre en pratique ma formation et de vous apporter une aide réelle, tout en me formant à vos méthodes. Le coût de ma formation est pris en charge par votre OPCO, et une aide de l'État à l'embauche d'un alternant peut s'appliquer selon les conditions en vigueur."
        : K(p) === "stage" ? "Ce stage me permettrait de mettre en pratique ma formation et de vous apporter une aide réelle sur le terrain. La convention de stage est établie avec mon école."
        : K(p) === "cdi" ? "Rejoindre " + n + " me permettrait de m'investir durablement dans une équipe et de vous apporter une aide concrète dès mon arrivée."
        : "Rejoindre " + n + " me permettrait de vous apporter une aide concrète et rapidement opérationnelle, sur toute la durée du contrat.",
      "",
      "Je serais " + t.ravi + " de vous présenter ma motivation lors d'un entretien, à la date qui vous conviendra.",
      "",
      "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.",
      "", p.prenom + " " + p.nom,
    ].join("\n");
  }
  function texteAppel(p, x) {
    var n = nomCourt(x.nom), ct = unCt(p);
    return [
      "📞 AU TÉLÉPHONE",
      "",
      "« Bonjour, je m'appelle " + p.prenom + " " + p.nom + ". Je vous appelle car je recherche " + ct + " comme " + p.metier + (p.debut ? " à partir de " + p.debut : "") + ".",
      (p.formation ? "Je suis en " + p.formation + ecoleTxt(p) + ". " : "") + "Est-ce que je pourrais parler à la personne qui s'occupe du recrutement, ou au responsable ? »",
      "",
      "Si on te passe la bonne personne :",
      "« " + n + " m'intéresse beaucoup" + (x.activite ? " pour son activité (" + low1(x.activite) + ")" : "") + ". Est-ce que vous prenez " + (K(p) === "alternance" ? "des alternants" : "du monde") + " en ce moment, ou prévoyez-vous d'en prendre ? Je peux vous envoyer mon CV aujourd'hui : à quelle adresse ? »",
      "",
      "Si on te dit « pas pour l'instant » :",
      "« Je comprends. Est-ce que je peux quand même vous laisser mon CV, au cas où une place se libère ? »",
      "",
      "✅ Note le nom de la personne et l'adresse mail, puis envoie ta candidature dans l'heure en rappelant votre appel.",
      "",
      "🚶 EN VISITE (avec 2-3 CV imprimés)",
      "",
      "Passe en dehors des heures de rush (souvent entre 10 h et 11 h 30 ou entre 14 h et 16 h).",
      "« Bonjour, je suis " + p.prenom + ", je recherche " + ct + " comme " + p.metier + ". Est-ce que je pourrais laisser mon CV au responsable, ou le rencontrer quelques minutes ? »",
      "",
      "Souris, tiens-toi droit, et demande le prénom du responsable et le meilleur moment pour le rappeler.",
    ].join("\n");
  }
  function texteRelance(p, x, s, auto) {
    var n = nomCourt(x.nom);
    return [ouverture(x), "",
      "Je me permets de revenir vers vous au sujet de ma candidature pour " + unCt(p) + " au poste de " + p.metier + ", que je vous ai adressée le " + dateFr(s.date) + ".",
      "", "Mon intérêt pour " + n + " est toujours le même, et je reste " + T(p).disponible + " pour un échange, même court, par téléphone ou dans vos locaux." + (auto ? "" : " Je vous joins à nouveau mon CV."),
      "", "Je vous remercie par avance pour votre retour et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.",
      "", signature(p)].join("\n");
  }
  function objet(p, doc, x) {
    return (doc === "relance" ? "Relance – " : "") + CTR[K(p)].obj + " – " + (x && x.titre ? x.titre : p.metier) + " – " + p.prenom + " " + p.nom;
  }

  /* ---------- panneau ---------- */
  var cur = null, curDoc = "mail";
  function openSheet(x, doc) {
    if (!x) return;
    if (!S.profil) { toast("Remplis ton profil (1 min) pour postuler"); tab("profil", true); return; }
    cur = x; var id = keyOf(x), s = S.suivi[id];
    $("#sh-title").textContent = nomCourt(x.nom);
    $("#sh-sub").textContent = [x.activite, x.ville].filter(Boolean).join(" · ");
    $("#sh-to").value = s && s.to || x.mail || "";
    $('[data-doc="relance"]').hidden = !s;
    var q = encodeURIComponent('"' + nomCourt(x.nom) + '" ' + (x.ville || "") + " contact");
    $("#sh-links").innerHTML =
      '<a href="https://www.google.com/search?q=' + q + '" target="_blank" rel="noopener">Trouver son mail ou son site ↗</a>' +
      '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(nomCourt(x.nom) + " " + (x.adresse || "")) + '" target="_blank" rel="noopener">Voir sur la carte ↗</a>' +
      '<a href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(x.adresse || nomCourt(x.nom)) + (S.profil && S.profil.ville ? "&origin=" + encodeURIComponent(S.profil.ville) : "") + '" target="_blank" rel="noopener">Y aller en bus / tram ↗</a>' +
      (x.siren ? '<a href="https://annuaire-entreprises.data.gouv.fr/entreprise/' + encodeURIComponent(x.siren) + '" target="_blank" rel="noopener">Fiche officielle ↗</a>' : "") +
      (x.apply && x.apply.url ? '<a href="' + esc(x.apply.url) + '" target="_blank" rel="noopener">' + (x.type === "offre" ? "Voir l'offre ↗" : "Sa page La bonne alternance ↗") + "</a>" : "") +
      (x.apply && x.apply.phone ? '<a href="tel:' + esc(x.apply.phone.replace(/[^\d+]/g, "")) + '">Appeler ' + esc(x.apply.phone) + "</a>" : "");
    if (navigator.share) $("#sh-links").insertAdjacentHTML("beforeend", '<a href="#" data-partage>Partager à un ami ↗</a>');
    if (S.promo) $("#sh-links").insertAdjacentHTML("beforeend", '<a href="#" data-promo-piste>🎓 Partager à ma promo</a>');
    chargeContact(x);
    $("#sh-done").textContent = s ? "Enregistrer" : "J'ai envoyé ma candidature moi-même";
    $("#sheet").hidden = false; document.body.style.overflow = "hidden";
    if (!(history.state && history.state.fiche)) history.pushState({ pg: PAGE, fiche: 1 }, "", location.href);
    setDoc(doc || "mail").then(prepare);
    setTimeout(function () { $(".x", $("#sheet")).focus(); }, 50);
  }
  /* OpenStreetMap (Nominatim) depuis l'appareil : site, téléphone, horaires */
  function sansAcc(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  async function osmContact(x) {
    try {
      var nom = nomCourt(x.nom).replace(/\(.*?\)/g, " ").trim();
      var mots = sansAcc(nom).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (m) { return m.length >= 3 && !/^(sarl|sas|sasu|eurl|ets|societe|les|des|aux|chez|maison|groupe|france)$/.test(m); });
      if (!mots.length) return {};
      var ctl = new AbortController(); setTimeout(function () { ctl.abort(); }, 6000);
      var r = await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&extratags=1&limit=6&countrycodes=fr&accept-language=fr&q=" + encodeURIComponent(nom + " " + (x.ville || x.cp || "")), { signal: ctl.signal });
      if (!r.ok) return {};
      var l = await r.json(), siret = String(x.siret || "");
      var ok = (l || []).filter(function (e) { var n = sansAcc(e.name); return n && mots.some(function (m) { return n.indexOf(m) >= 0; }); });
      var best = siret && ok.filter(function (e) { return String((e.extratags || {})["ref:FR:SIRET"] || "").replace(/\D/g, "") === siret; })[0];
      if (!best && x.lat) best = ok.map(function (e) { return [Math.hypot((+e.lat - x.lat) * 111, (+e.lon - x.lon) * 75), e]; }).filter(function (a) { return a[0] < 1.5; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (a) { return a[1]; })[0];
      if (!best) return {};
      var t = best.extratags || {}, o = {};
      ["website", "contact:website", "phone", "contact:phone", "email", "contact:email", "opening_hours"].forEach(function (k) { if (t[k]) o[k] = String(t[k]).slice(0, 300); });
      return o;
    } catch (e) { return {}; }
  }
  /* coordonnées de l'entreprise (fonction tw-alt-contact : OpenStreetMap + site public) */
  var CT = {};
  /* ❤️ = l'IA cherche tout de suite le mail public de l'entreprise (site, mentions légales, recherche web) */
  async function mailAuto(x, lid) {
    var k = keyOf(x); if (CT[k] && (CT[k].mails || []).length) return;
    try {
      var r = await fetch(API.replace("tw-alternance", "tw-alt-contact"), { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siret: x.siret || "", siren: x.siren || "", nom: nomCourt(x.nom), ville: x.ville || "", lat: x.lat, lon: x.lon, site: x.site || "", activite: x.activite || "", ia: true, osm: await osmContact(x) }) });
      var d = await r.json().catch(function () { return {}; }); if (!r.ok) return;
      CT[k] = d;
      if (S.likes[lid]) { S.likes[lid].ct = { mails: d.mails || [], tel: d.tel || "", site: d.site || "", sources: d.sources || [] }; store(); }
      if ((d.mails || []).length) {
        CNT("alt_mail_ok");
        var popOk = FL.gmail && !gmailOk() && !mailAuto.vu && (S.gmPop || 0) < 4;
        if (popOk) {
          mailAuto.vu = true; S.gmPop = (S.gmPop || 0) + 1; store(); CNT("alt_gmpop");
          $("#gmp-nom").textContent = nomCourt(x.nom); $("#gmp-mail").textContent = d.mails[0]; $("#gm-pop").hidden = false;
        } else toast("✉️ Mail trouvé pour " + nomCourt(x.nom) + " : " + d.mails[0]);
      }
      else CNT("alt_mail_ko");
    } catch (e) {}
  }
  async function chargeContact(x) {
    var box = $("#sh-contact"), id = keyOf(x);
    if (!CT[id]) { var lk = Object.keys(S.likes || {}).find(function (k) { return S.likes[k] && S.likes[k].ct && keyOf(S.likes[k].e) === id; }); if (lk && (S.likes[lk].ct.mails || []).length) CT[id] = S.likes[lk].ct; }
    function aff(c) {
      if (cur !== x) return;
      var mails = (c && c.mails) || [], to = $("#sh-to").value.trim().toLowerCase();
      var l = mails.map(function (m) { return '<button type="button" class="cnt-m" data-ctm="' + esc(m) + '" aria-pressed="' + (to === m) + '">✉️ ' + esc(m) + "</button>"; });
      if (c && c.tel) l.push('<a href="tel:' + esc(c.tel.replace(/[^\d+]/g, "")) + '">📞 ' + esc(c.tel) + "</a>");
      if (c && c.site) l.push('<a href="' + esc(c.site) + '" target="_blank" rel="noopener">🌐 ' + esc(c.site.replace(/^https?:\/\/(www\.)?/, "")) + " ↗</a>");
      if (!l.length) { box.innerHTML = '<p class="cnt-t">📇 Pas de coordonnées trouvées</p><p class="cnt-s">Essaie « Trouver son mail ou son site » juste en dessous, ou passe directement les voir avec ton CV.</p>'; return; }
      box.innerHTML = '<p class="cnt-t">📇 Coordonnées trouvées</p><div class="cnt-l">' + l.join("") + "</div>" +
        (c.horaires ? '<p class="cnt-s">Horaires : ' + esc(c.horaires) + "</p>" : "") +
        '<p class="cnt-s">' + (mails.length ? "Touche une adresse pour l'utiliser. " : "") + "Trouvé sur " + esc((c.sources || []).join(" et ") || "des sources publiques") + ". Vérifie avant d'envoyer.</p>";
      if (mails.length && !$("#sh-to").value.trim()) { $("#sh-to").value = mails[0]; $("#sh-to").dispatchEvent(new Event("input", { bubbles: true })); aff(c); }
    }
    if (CT[id] && ((CT[id].mails || []).length || CT[id].ia || CT[id].fin)) { aff(CT[id]); return; }
    box.innerHTML = '<p class="cnt-t"><i class="live-dot"></i>Je cherche ses coordonnées…</p>';
    try {
      var r = await fetch(API.replace("tw-alternance", "tw-alt-contact"), { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siret: x.siret || "", siren: x.siren || "", nom: nomCourt(x.nom), ville: x.ville || "", lat: x.lat, lon: x.lon, site: x.site || "", activite: x.activite || "", ia: true, osm: await osmContact(x) }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(d.error || "Erreur");
      d.fin = 1; CT[id] = d; aff(d); ctMaj(x);
    } catch (e) { if (cur === x) box.innerHTML = ""; }
  }
  $("#sh-links").addEventListener("click", function (e) {
    var pp = e.target.closest("[data-promo-piste]");
    if (pp && cur && S.promo) { e.preventDefault(); api4("promo_piste", { membre: S.promo.membre, entreprise: { nom: nomCourt(cur.nom), activite: cur.activite, adresse: cur.adresse, ville: cur.ville, siren: cur.siren, siret: cur.siret, lat: cur.lat, lon: cur.lon } }).then(function () { toast("Partagée avec ta promo 🎓"); }, function (er) { toast(er.message); }); return; }
    var a = e.target.closest("[data-partage]"); if (!a || !cur) return; e.preventDefault();
    navigator.share({ title: nomCourt(cur.nom), text: nomCourt(cur.nom) + (cur.adresse ? " – " + cur.adresse : "") + "\nTrouvée avec TissAlternance, l'appli pour trouver une alternance :", url: "https://tissaweb.fr/alternance/" }).catch(function () {});
  });
  $("#sh-contact").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ctm]"); if (!b) return;
    $("#sh-to").value = b.dataset.ctm; $("#sh-to").dispatchEvent(new Event("input", { bubbles: true }));
    $$("[data-ctm]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    toast("Adresse ajoutée");
  });
  function cacheSheet() { tapeFin(); $("#sheet").hidden = true; document.body.style.overflow = ""; cur = null; PJ = { cv: null, lettre: null }; ojMaj(); }
  var ficheRetour = false;
  function closeSheet() { cacheSheet(); if (history.state && history.state.fiche) { ficheRetour = true; history.back(); } }
  /* bouton Retour : il ferme la fiche, sans changer la page derrière (en capture : avant les autres écouteurs) */
  addEventListener("popstate", function (e) {
    var fermee = ficheRetour; ficheRetour = false;
    if (!fermee && ($("#sheet").hidden || (e.state && e.state.fiche))) return;
    if (!fermee) cacheSheet();
    e.stopImmediatePropagation();
  }, true);
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", closeSheet); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
  $$("[data-doc]").forEach(function (b) { b.addEventListener("click", function () { setDoc(b.dataset.doc).then(prepare); }); });

  async function setDoc(doc) {
    curDoc = doc;
    $$("[data-doc]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.doc === doc)); });
    var p = S.profil, x = cur, id = keyOf(x), s = S.suivi[id] || {};
    $("#sh-kind").textContent = doc === "relance" ? "Relance" : doc === "lettre" ? "Lettre de motivation" : doc === "appel" ? "Appel ou visite" : "Candidature par mail";
    $$(".sheet-actions, #sh-done, #sh-pj").forEach(function (el) { el.hidden = doc === "appel"; });
    if (doc === "appel") { $("#sh-auto").hidden = true; $("#sh-objet").closest("label").hidden = true; $("#sh-texte").value = texteAppel(p, x); $("#sh-gen").innerHTML = "Ton script pour appeler <b>" + esc(nomCourt(x.nom)) + "</b> ou passer le voir. Garde-le sous les yeux."; return; }
    $("#sh-objet").closest("label").hidden = false;
    $("#sh-objet").value = objet(p, doc, x);
    var saved = s.textes && s.textes[doc];
    if (saved) { $("#sh-texte").value = saved; $("#sh-gen").innerHTML = "Ton texte enregistré."; majMail(); return; }
    var modele = doc === "lettre" ? texteLettre(p, x) : doc === "relance" ? texteRelance(p, x, s) : texteMail(p, x);
    $("#sh-gen").innerHTML = '<i class="live-dot"></i>Tissa écrit pour <b>' + esc(nomCourt(x.nom)) + "</b>…";
    await tape($("#sh-texte"), modele);
    if (cur !== x || curDoc !== doc) return;
    $("#sh-gen").innerHTML = "Écrit pour <b>" + esc(nomCourt(x.nom)) + "</b> avec ton profil. Relis-le avant d'envoyer.";
    majMail();
    if (IA) {
      $("#sh-gen").innerHTML = "<b>L'IA écrit ton texte…</b>";
      try {
        var d = await (FLP.ia ? api2 : api)("rediger", { type: doc, profil: p, entreprise: { nom: nomCourt(x.nom), activite: x.activite, ville: x.ville, effectif: x.effectif, dirigeant: x.dirigeant, titre: x.titre || "", description: x.description || "" } });
        if (cur === x && curDoc === doc && d.texte) { await tape($("#sh-texte"), d.texte + (doc !== "lettre" && d.texte.indexOf(p.tel) < 0 ? "\n" + p.tel + "\n" + p.email : "")); if (cur !== x || curDoc !== doc) return; $("#sh-gen").innerHTML = "<b>Rédigé par l'IA</b> pour " + esc(nomCourt(x.nom)) + ". Relis-le avant d'envoyer."; majMail(); }
      } catch (e) { if (cur === x) $("#sh-gen").innerHTML = "Écrit pour <b>" + esc(nomCourt(x.nom)) + "</b> avec ton profil. Relis-le avant d'envoyer."; }
    }
  }
  function majMail() {
    var to = $("#sh-to").value.trim();
    var body = $("#sh-texte").value;
    if (curDoc === "lettre") body = "Madame, Monsieur,\n\nVeuillez trouver ci-joint ma candidature (CV et lettre de motivation) pour " + unCt(S.profil) + ".\n\nJe vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.\n\n" + signature(S.profil);
    $("#sh-mail").href = "mailto:" + encodeURIComponent(to).replace(/%40/g, "@") + "?subject=" + encodeURIComponent($("#sh-objet").value) + "&body=" + encodeURIComponent(body);
  }
  ["focus", "pointerdown", "keydown"].forEach(function (ev) { $("#sh-texte").addEventListener(ev, tapeFin); });
  ["#sh-to", "#sh-texte", "#sh-objet"].forEach(function (s) { $(s).addEventListener("input", majMail); });
  $("#sh-to").addEventListener("input", function () { majAuto(); });
  $("#sh-texte").addEventListener("input", function () { clearTimeout(prepare.t); prepare.t = setTimeout(prepare, 600); });

  /* pièces jointes prêtes à l'avance : le partage doit partir tout de suite au toucher */
  var PJ = { cv: null, lettre: null }, canFiles = false;
  try { canFiles = !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "t.pdf", { type: "application/pdf" })] })); } catch (e) {}
  async function prepare() {
    if (!cur) return;
    var x = cur, pj = $("#sh-pj");
    pj.innerHTML = "<span>Préparation des PDF…</span>";
    try {
      var r = await Promise.all([cvFichier(), lettreFichier()]);
      if (cur !== x) return;
      PJ = { cv: r[0], lettre: r[1] };
      pj.innerHTML = (PJ.cv ? "<span>CV : " + esc(PJ.cv.name) + "</span>" : '<span class="ko">Pas de CV : ajoute-le dans l\'onglet CV</span>') + "<span>Lettre : " + esc(PJ.lettre.name) + "</span>";
    } catch (e) { pj.innerHTML = '<span class="ko">' + esc(e.message) + "</span>"; }
    $("#sh-share").hidden = !canFiles;
    majAuto();
    $("#sh-share").textContent = PJ.cv ? "Envoyer avec mon CV et ma lettre" : "Envoyer avec ma lettre";
  }
  $("#sh-share").addEventListener("click", function () {
    var files = [PJ.cv, PJ.lettre].filter(Boolean);
    if (!files.length) return toast("Les PDF sont en préparation, réessaie dans une seconde");
    var body = decodeURIComponent(($("#sh-mail").href.split("&body=")[1] || ""));
    navigator.share({ files: files, title: $("#sh-objet").value, text: body })
      .then(function () { toast("Envoyé ? Clique sur « J'ai envoyé ma candidature »"); })
      .catch(function (e) { if (e && e.name !== "AbortError") toast("Partage impossible ici : télécharge les PDF"); });
  });
  $("#sh-dl-lettre").addEventListener("click", async function () { try { var f = PJ.lettre || await lettreFichier(); dl(f, f.name); } catch (e) { toast(e.message); } });
  $("#sh-dl-cv").addEventListener("click", async function () { try { var f = PJ.cv || await cvFichier(); if (!f) { cacheSheet(); tab("cv", true); return toast("Ajoute d'abord ton CV"); } dl(f, f.name); } catch (e) { toast(e.message); } });
  $("#sh-copy-objet").addEventListener("click", async function () { try { await navigator.clipboard.writeText($("#sh-objet").value); toast("Objet copié"); } catch (e) { toast("Copie impossible"); } });
  $("#sh-copy").addEventListener("click", async function () {
    var t = $("#sh-texte").value;
    try { await navigator.clipboard.writeText(t); toast("Texte copié"); }
    catch (e) { $("#sh-texte").select(); document.execCommand && document.execCommand("copy"); toast("Texte sélectionné, copie-le"); }
  });
  $("#sh-mail").addEventListener("click", function () { if (!$("#sh-to").value.trim()) toast("Ajoute l'adresse de l'entreprise dans ta boîte mail"); });
  $("#sh-done").addEventListener("click", function () {
    tapeFin();
    var x = cur, id = keyOf(x), s = S.suivi[id], nouveau = !s;
    if (!s && suiviPlein()) { paywall("suivi"); return; }
    if (!s) { s = S.suivi[id] = { e: x, statut: "envoye", date: new Date().toISOString(), textes: {} }; statEvt(x, "envoi"); }
    s.to = $("#sh-to").value.trim();
    s.doc = curDoc === "relance" ? "mail" : curDoc;
    s.textes = s.textes || {}; s.textes[curDoc] = $("#sh-texte").value;
    if (curDoc === "relance") { s.relance = new Date().toISOString(); s.statut = "relance"; }
    save(); closeSheet(); renderList(); badge();
    if (nouveau || curDoc === "relance") confettis();
    if (nouveau && FL.pay && !isPro() && !S.up3 && Object.keys(S.suivi).length === 3) { S.up3 = 1; save(); setTimeout(function () { paywall("bravo3"); }, 1800); }
    toast(curDoc === "relance" ? "Relance notée" : s.date && jours(s.date) === 0 ? "Bravo ! On te rappelle de relancer dans " + RELANCE_J + " jours." : "Enregistré");
  });




  /* ---------- Pass payant (Essentiel 4,99 € / Pro 9,99 €) ---------- */
  var SUIVI_MAX = 10;
  function tier() { return S.pass && S.pass.v ? S.pass.tier : ""; }
  function isEss() { return !FL.pay || tier() === "essentiel" || tier() === "pro"; }
  function isPro() { return !FL.pay || tier() === "pro"; }
  function lienPay(u) { if (!u) return "#"; var em = (S.profil && S.profil.email) || ""; return u + (u.indexOf("?") < 0 ? "?" : "&") + (em ? "prefilled_email=" + encodeURIComponent(em) + "&" : "") + "locale=fr"; }
  var PW_WHY = {
    modele: "Ce modèle fait partie des 8 modèles premium, inclus dès l'offre Essentiel.",
    suivi: "Tu suis déjà " + SUIVI_MAX + " candidatures, le maximum de l'offre gratuite.",
    envoi: "Tu as utilisé tes 3 envois automatiques du mois. Tu peux continuer à envoyer toi-même sans limite (copie le mail ou ouvre-le dans ta boîte mail). Avec Pro, l'appli envoie et relance pour toi sans limite.",
    menu: "Garde l'offre gratuite ou passe à la vitesse supérieure.",
    export: "L'export Excel de ton suivi est inclus dès l'offre Essentiel.",
    kit: "Le kit entretien fait partie de l'offre Pro.",
    likes: "T'as gardé toutes tes entreprises du jour 🔥 Reviens demain pour en garder d'autres, ou passe Pro : gardées illimitées et Tissa les surveille pour toi.",
    like10: "10 entreprises gardées 👀 Avec Pro, Tissa les surveille et te prévient dès qu'une d'elles publie une offre d'alternance.",
    bravo3: "🎉 3 candidatures envoyées, t'es lancé ! Avec Pro, Tissa envoie et relance pour toi sans limite, surveille tes gardées et t'entraîne aux entretiens.",
    veille: "« Tissa surveille pour toi » fait partie de l'offre Pro : dès qu'une entreprise que tu as gardée publie une offre, tu es prévenu.",
    blanc: "Tu as utilisé ton entretien blanc offert. Avec Pro, entraîne-toi autant que tu veux avant chaque entretien.",
  };
  var OFFRES = { gratuit: { n: "Gratuit", p: "0 €", r: 0 }, essentiel: { n: "Essentiel", p: "4,99 €", r: 1 }, pro: { n: "Pro", p: "9,99 €", r: 2 } };
  var ofChoix = "pro", ofWhy = "menu";
  function ofRang() { return S.pass && S.pass.admin ? 2 : OFFRES[tier() || "gratuit"].r; }
  function ofMaj() {
    var r = ofRang();
  $$(".of-plan").forEach(function (c) {
      var k = c.dataset.plan, o = OFFRES[k];
      var bloque = o.r < r || (k === "essentiel" && (ofWhy === "envoi" || ofWhy === "kit"));
      c.setAttribute("aria-checked", String(k === ofChoix));
      c.disabled = bloque && o.r !== r;
      c.classList.toggle("is-cur", o.r === r);
      $(".of-cur", c).hidden = o.r !== r;
      var tag = $(".of-tag:not(.of-cur)", c); if (tag) tag.hidden = o.r === r;
    });
    $$("[data-col]").forEach(function (el) { el.classList.toggle("sel", el.dataset.col === ofChoix); });
    var o = OFFRES[ofChoix], go = $("#of-go");
    $("#of-sum-n").textContent = o.n;
    if (o.r <= r) {
      $("#of-sum-p").textContent = o.r === r ? "C'est ton offre actuelle" : "Déjà inclus dans ton offre";
      go.textContent = "Continuer"; go.removeAttribute("href"); go.dataset.close = "1";
    } else {
      $("#of-sum-p").textContent = o.p + " · une fois, à vie";
      go.textContent = "Payer " + o.p; go.href = lienPay(FL.links && FL.links[ofChoix]); delete go.dataset.close;
    }
  }
  function paywall(why) {
    if (!FL.pay) return;
    ofWhy = why || "menu";
    $("#pw-why").textContent = PW_WHY[ofWhy] || PW_WHY.menu;
    var r = ofRang();
    ofChoix = r >= 2 ? "pro" : ofWhy === "envoi" || ofWhy === "kit" || r === 1 ? "pro" : ofWhy === "modele" || ofWhy === "suivi" || ofWhy === "export" ? "essentiel" : "pro";
    if (ofWhy === "menu" && r === 0) ofChoix = "pro";
    $("#pw-err").hidden = true; $("#pw-restore-box").hidden = true;
    $("#of-warn").hidden = !!S.compte;
    ofMaj();
    $("#paywall").hidden = false; document.body.style.overflow = "hidden";
  }
  $("#of-compte").addEventListener("click", function () { $("#paywall").hidden = true; ouvreCompte(); });
  $$(".of-plan").forEach(function (c) { c.addEventListener("click", function () { if (c.disabled) return; ofChoix = c.dataset.plan; ofMaj(); }); });
  $("#of-go").addEventListener("click", function (e) { if (this.dataset.close) { e.preventDefault(); $("#paywall").hidden = true; document.body.style.overflow = ""; } });
  $$("[data-close-pw]").forEach(function (b) { b.addEventListener("click", function () { $("#paywall").hidden = true; document.body.style.overflow = ""; }); });
  $("#pw-restore").addEventListener("click", function () { $("#pw-restore-box").hidden = false; $("#pw-mail").value = (S.profil && S.profil.email) || ""; $("#pw-mail").focus(); });
  $("#pw-restore-go").addEventListener("click", async function () {
    var b = this; b.disabled = true; $("#pw-err").hidden = true;
    try { var d = await api("restaurer", { email: $("#pw-mail").value.trim() }); S.pass = { tier: d.tier, email: d.email, v: d.jeton }; save(); majPass(); $("#paywall").hidden = true; document.body.style.overflow = ""; toast("Offre " + (d.tier === "pro" ? "Pro" : "Essentiel") + " récupérée ✓"); }
    catch (e) { $("#pw-err").textContent = e.message; $("#pw-err").hidden = false; } finally { b.disabled = false; }
  });
  function majPass() {
    var b = $("#pass-btn"); if (!b) return;
    b.hidden = !FL.pay;
    if (FL.pay) { $("#free").hidden = true; var t = tier(); b.textContent = S.pass && S.pass.admin ? "Admin ✓" : S.pass && S.pass.promo ? "Offert par ton école ✓" : S.pass && S.pass.invite ? "Accès offert ✓" : t === "pro" ? "Offre Pro ✓" : t === "essentiel" ? "Offre Essentiel ✓" : "Voir les offres"; b.classList.toggle("on", !!t); }
    if (galFait) galerie();
    if (cur) majAuto();
    majOutils();
  }
  $("#pass-btn").addEventListener("click", function () { paywall("menu"); });
  function suiviPlein() { return !isEss() && Object.keys(S.suivi).length >= SUIVI_MAX; }
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get("pass") === "ok") { history.replaceState(null, "", location.pathname + location.hash); setTimeout(function () { toast(S.pass ? "Merci ! Pass " + (S.pass.tier === "pro" ? "Pro" : "Essentiel") + " activé ✓" : "Pass activé"); }, 400); }
  })();

  /* ---------- envoi automatique ---------- */
  /* ---------- Gmail de l'étudiant ---------- */
  var GREDIR = "https://tissaweb.fr/alternance/google.html";
  function gmailOk() { return !!(FL.gmail && S.gmail && S.gmail.v); }
  function gmailConnect() {
    if (!FL.gclient) { toast("Connexion Gmail indisponible pour le moment"); return; }
    var st = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    try { sessionStorage.setItem("tw-alt-gstate", st); } catch (e) {}
    var em = (S.profil && S.profil.email) || "";
    location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
      client_id: FL.gclient, redirect_uri: GREDIR, response_type: "code", access_type: "offline", prompt: "consent", include_granted_scopes: "true",
      scope: "openid email https://www.googleapis.com/auth/gmail.send", state: st, login_hint: /@(gmail|googlemail)\.com$/i.test(em) ? em : "" }).toString();
  }
  function majGmail() {
    var box = $("#gm-box"); if (!box) return;
    box.hidden = !FL.gmail;
    var on = gmailOk();
    box.classList.toggle("on", on);
    $("#gm-go").hidden = on; $("#gm-off").hidden = !on; $("#gm-alt").hidden = on; if (on) $("#gm-alt-box").hidden = true;
    $("#gm-etat").innerHTML = on ? "Connecté : tes candidatures et relances partent de <b>" + esc(S.gmail.email) + "</b>. L'appli peut seulement envoyer, jamais lire tes mails."
      : "Connecte ton Gmail : l'appli envoie tes candidatures et tes relances depuis ta propre adresse. Elle peut seulement envoyer, jamais lire tes mails.";
    if (cur) majAuto();
  }
  $("#gm-go").addEventListener("click", gmailConnect);
  $("#gmp-go").addEventListener("click", function () { CNT("alt_gmpop_go"); toast("Connexion à Google…"); gmailConnect(); });
  $$("[data-close-gmp]").forEach(function (b) { b.addEventListener("click", function () { $("#gm-pop").hidden = true; }); });
  $("#gm-alt").addEventListener("click", function () { var bx = $("#gm-alt-box"); bx.hidden = !bx.hidden; if (!bx.hidden) { $("#gm-alt-mail").value = $("#gm-alt-mail").value || (S.profil && S.profil.email) || ""; $("#gm-alt-mail").focus(); } });
  $("#gm-alt-go").addEventListener("click", async function () {
    var b = this; b.disabled = true; b.textContent = "Vérification…";
    try {
      var d = await api("gsmtp", { email: $("#gm-alt-mail").value.trim(), mdp: $("#gm-alt-mdp").value });
      S.gmail = { email: d.email, v: d.jeton }; save(); $("#gm-alt-mdp").value = ""; majGmail(); toast("Gmail connecté ✓");
    } catch (e) { toast(e.message); } finally { b.disabled = false; b.textContent = "Connecter mon Gmail"; }
  });
  $("#sh-gmail").addEventListener("click", function () { toast("Connexion à Google…"); gmailConnect(); });
  $("#gm-off").addEventListener("click", async function () {
    var b = this; b.disabled = true;
    try { await api("gdeconnect", { jeton: S.gmail.v }); } catch (e) {}
    delete S.gmail; save(); majGmail(); b.disabled = false; toast("Gmail déconnecté");
  });
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get("gmail") === "ok") { history.replaceState(null, "", location.pathname + location.hash); setTimeout(function () { toast(S.gmail ? "Gmail connecté : " + S.gmail.email : "Gmail connecté"); }, 400); }
  })();

  function modeAuto() {
    if (!cur) return "";
    if (cur.apply && cur.apply.recipient_id && FL.postuler) return "lba";
    if ((FL.envoi || gmailOk()) && /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test($("#sh-to").value.trim())) return "mail";
    return "";
  }
  function majAuto() {
    var m = modeAuto(), box = $("#sh-auto"), lba = cur && cur.apply && cur.apply.recipient_id && FL.postuler;
    var besoinGmail = !lba && FL.gmail && !gmailOk() && !FL.envoi;
    box.hidden = curDoc === "appel" || (!m && !((FL.envoi || FL.gmail) && cur && !lba));
    $("#sh-auto-go").hidden = !m;
    $("#sh-gmail").hidden = !besoinGmail;
    $("#sh-auto-rel").hidden = m !== "mail";
    var adr = gmailOk() ? S.gmail.email : S.profil.email;
    $("#sh-auto-info").innerHTML = m === "lba" ? "Ta candidature (texte + CV) part directement chez le recruteur par <b>La bonne alternance</b>. Il te répondra sur <b>" + esc(S.profil.email) + "</b>."
      : m === "mail" && gmailOk() ? "L'appli envoie ton mail avec ton CV et ta lettre en PDF depuis <b>ton Gmail (" + esc(adr) + ")</b>. Tu le retrouveras dans tes « Envoyés » et les réponses arrivent directement chez toi." + (isPro() ? "" : " <br><small>" + ((FL.gratuit && FL.gratuit.envois) || 3) + " envois automatiques gratuits par mois, illimités avec le Pass Pro.</small>")
      : m === "mail" ? "L'appli envoie ton mail avec ton CV et ta lettre en PDF depuis <b>candidatures@tissaweb.fr</b>, à ton nom. Les réponses arrivent sur <b>" + esc(adr) + "</b>."
      : besoinGmail ? "Connecte ton Gmail une fois : ensuite, l'appli envoie tes candidatures depuis ta propre adresse, avec relance automatique au bout de 7 jours."
      : "Ajoute l'adresse mail de l'entreprise ci-dessus et l'appli enverra ta candidature à ta place, avec relance automatique.";
  }
  function dataUrl(f) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).replace(/^data:[^;]*;/, "data:application/pdf;")); }; r.onerror = function () { ko(r.error); }; r.readAsDataURL(f); }); }
  function corpsMail() {
    return curDoc === "lettre" ? "Madame, Monsieur,\n\nVeuillez trouver ci-joint ma candidature (CV et lettre de motivation) pour " + unCt(S.profil) + ".\n\nJe vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.\n\n" + signature(S.profil) : $("#sh-texte").value;
  }
  /* vérification de l'adresse de l'étudiant */
  var verifOk = null;
  function jetonValide() { return S.jeton && S.jeton.email === (S.profil.email || "").toLowerCase() ? S.jeton.v : null; }
  function demanderVerif() {
    return new Promise(function (ok) {
      verifOk = ok;
      $("#vf-mail").textContent = S.profil.email; $("#vf-code").value = ""; $("#vf-step2").hidden = true; $("#vf-err").hidden = true;
      $("#verif").hidden = false; setTimeout(function () { $("#vf-send").focus(); }, 50);
    });
  }
  function finVerif(v) { $("#verif").hidden = true; if (verifOk) { var f = verifOk; verifOk = null; f(v); } }
  $$("[data-close-verif]").forEach(function (b) { b.addEventListener("click", function () { finVerif(null); }); });
  $("#vf-send").addEventListener("click", async function () {
    var b = this; b.disabled = true;
    try { await api("code", { email: S.profil.email }); $("#vf-step2").hidden = false; $("#vf-code").focus(); toast("Code envoyé sur " + S.profil.email); }
    catch (e) { $("#vf-err").textContent = e.message; $("#vf-err").hidden = false; } finally { b.disabled = false; }
  });
  $("#vf-ok").addEventListener("click", async function () {
    var b = this; b.disabled = true;
    try { var d = await api("verif", { email: S.profil.email, code: $("#vf-code").value.trim() }); S.jeton = { email: S.profil.email.toLowerCase(), v: d.jeton }; save(); finVerif(d.jeton); }
    catch (e) { $("#vf-err").textContent = e.message; $("#vf-err").hidden = false; } finally { b.disabled = false; }
  });
  $("#sh-auto-go").addEventListener("click", async function () {
    var m = modeAuto(), btn = this, x = cur; if (!m) return;
    if (!PJ.cv) { toast("Ajoute d'abord ton CV (onglet CV)"); return; }
    if (!S.suivi[keyOf(x)] && suiviPlein()) { paywall("suivi"); return; }
    btn.disabled = true; var old = btn.textContent; btn.textContent = "Envoi en cours…";
    try {
      var id = keyOf(x), s = S.suivi[id] || { e: x, statut: "envoye", date: new Date().toISOString(), textes: {} }, relance = curDoc === "relance";
      if (m === "lba") {
        var msg = curDoc === "lettre" ? $("#sh-texte").value : (s.textes && s.textes.lettre) || texteLettre(S.profil, x);
        CNT("alt_envoi");
        await api("postuler", { recipient_id: x.apply.recipient_id, profil: S.profil, cv: { name: PJ.cv.name, content: await dataUrl(PJ.cv) }, message: $("#sh-texte").value || msg });
        s.via = "lba";
      } else {
        var j = gmailOk() ? S.gmail.v : jetonValide() || await demanderVerif();
        if (!j) throw new Error("Adresse non vérifiée, envoi annulé");
        var rel = $("#sh-auto-rel-cb").checked ? { subject: "Relance – " + $("#sh-objet").value, text: texteRelance(S.profil, x, { date: new Date().toISOString() }, true) } : null;
        CNT("alt_envoi");
        var d = await api("envoyer", { jeton: j, profil: S.profil, to: $("#sh-to").value.trim(), to_name: nomCourt(x.nom), subject: $("#sh-objet").value, text: corpsMail(), pass: S.pass && S.pass.v,
          attachments: [{ name: PJ.cv.name, content: await dataUrl(PJ.cv) }, { name: PJ.lettre.name, content: await dataUrl(PJ.lettre) }], relance: rel });
        s.via = d.via === "gmail" ? "gmail" : "auto"; s.envoiId = d.id; s.relanceAuto = d.relance_at || null;
      }
      S.suivi[id] = s; statEvt(x, "envoi"); // inscrit au suivi seulement si l'envoi a réussi
      if (relance) { s.relance = new Date().toISOString(); s.statut = "relance"; } else s.statut = "envoye";
      s.date = s.date || new Date().toISOString(); s.to = $("#sh-to").value.trim();
      s.doc = curDoc === "relance" ? "mail" : curDoc; s.textes = s.textes || {}; s.textes[curDoc] = $("#sh-texte").value;
      save(); closeSheet(); renderList(); badge();
      toast(m === "lba" ? "Candidature envoyée ! Le recruteur te répondra par mail." : "Candidature envoyée" + (s.via === "gmail" ? " depuis ton Gmail" : "") + " !" + (s.relanceAuto ? " Relance auto dans 7 jours." : ""));
    } catch (e) {
      if (e.status === 402) { if (S.pass && S.pass.invite) { delete S.pass; save(); majPass(); } paywall("envoi"); return; }
      if (/reconnecte ton gmail/i.test(e.message)) { delete S.gmail; save(); majGmail(); }
      else if (e.status === 401 || /vérifie à nouveau/i.test(e.message)) { if (gmailOk()) delete S.gmail; else delete S.jeton; save(); majGmail(); }
      toast(e.message);
    } finally { btn.disabled = false; btn.textContent = old; }
  });

  /* ---------- CV ---------- */
  var CV = window.TACV;
  S.cv = S.cv || { modele: "emeraude", couleur: "violet", exps: [{}], forms: [] };
  if (!S.cv.modele || S.cv.modele === "moderne") S.cv.modele = "emeraude";
  if (!CV.COULEURS[S.cv.couleur]) S.cv.couleur = "vert";
  var vue = "moi";
  function cap1(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  function ascii(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function cvNom() { return "CV-" + ascii(S.profil.prenom + " " + S.profil.nom) + ".pdf"; }
  function dl(blob, name) {
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
  }
  function cvDefaults() {
    var p = S.profil; if (!p) return;
    if (!S.cv.forms || !S.cv.forms.length) S.cv.forms = [{ diplome: p.formation, ecole: p.ecole, ville: p.ville, debut: "", fin: "En cours" }];
    if (!S.cv.exps || !S.cv.exps.length) S.cv.exps = [{}];
    if (!S.cv.titre) S.cv.titre = CTR[K(p)].titre + " – " + cap1(p.metier);
  }
  function accroche(p) {
    var q = qualitesTxt(p);
    var k = K(p);
    if (k === "cdi" || k === "cdd") return "Je recherche " + unCt(p) + " en tant que " + p.metier + ", à partir de " + p.debut + ". " + (q ? cap1(q) + ", j'ai" : "J'ai") + " envie de m'investir pleinement dans une équipe et d'être utile dès le premier jour.";
    return (p.genre === "f" ? "Étudiante" : "Étudiant") + " en " + p.formation + ecoleTxt(p) + ", je recherche " + (k === "stage" ? "un stage" : "une alternance") + (p.duree ? " de " + p.duree : "") + " en tant que " + p.metier + " à partir de " + p.debut + ". " +
      (q ? cap1(q) + ", j'ai" : "J'ai") + " envie d'apprendre sur le terrain et de m'investir pleinement dans une équipe.";
  }
  var FIELDS = {
    exps: [["poste", "Poste", "ex. Vendeur en boulangerie"], ["entreprise", "Entreprise", "ex. Maison Martin"], ["ville", "Ville", "ex. Dijon"], ["debut", "Début", "ex. juin 2025"], ["fin", "Fin", "ex. août 2025"], ["missions", "Missions (une par ligne)", "Accueil et conseil des clients\nEncaissement\nMise en rayon"]],
    forms: [["diplome", "Diplôme", "ex. Bac STMG"], ["ecole", "Établissement", "ex. Lycée Carnot"], ["ville", "Ville", "ex. Dijon"], ["debut", "Début", "ex. 2022"], ["fin", "Fin", "ex. 2025"]],
  };
  function renderReps(kind) {
    var box = $(kind === "exps" ? "#cv-exps" : "#cv-forms");
    box.innerHTML = (S.cv[kind] || []).map(function (it, i) {
      var f = FIELDS[kind], inp = function (d) {
        var v = esc(it[d[0]] || "");
        return d[0] === "missions" ? '<label>' + d[1] + '<textarea rows="3" data-k="' + kind + '" data-i="' + i + '" data-f="' + d[0] + '" placeholder="' + esc(d[2]) + '">' + v + "</textarea></label>"
          : '<label>' + d[1] + '<input data-k="' + kind + '" data-i="' + i + '" data-f="' + d[0] + '" value="' + v + '" placeholder="' + esc(d[2]) + '"></label>';
      };
      return '<div class="item"><button type="button" class="del" data-del="' + kind + '" data-i="' + i + '">Supprimer</button>' +
        inp(f[0]) + '<div class="row2">' + inp(f[1]) + inp(f[2]) + "</div>" + '<div class="row2">' + inp(f[3]) + inp(f[4]) + "</div>" + (f[5] ? inp(f[5]) : "") + "</div>";
    }).join("") || '<p class="opt">Rien pour l\'instant.</p>';
  }
  function setPressed(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset[attr] === val)); }); }
  async function renderCv() {
    if (!S.profil) { $("#cv-genere").hidden = $("#cv-import").hidden = true; $(".choix").hidden = true; $("#cv-next").hidden = true; $("#v-cv .vhead p").textContent = "Remplis d'abord ton profil (onglet 1)."; return; }
    $(".choix").hidden = false; $("#v-cv .vhead p").textContent = "Mets ton CV ou crée-le ici en 5 minutes. Il sera joint à tes candidatures.";
    setPressed("[data-mode]", "mode", S.cvMode || "");
    $("#cv-import").hidden = S.cvMode !== "import";
    $("#cv-genere").hidden = S.cvMode !== "genere";
    $("#cv-next").hidden = !S.cvMode;
    if (S.cvMode === "import") fileInfo();
    if (S.cvMode === "genere") {
      cvDefaults();
      var f = $("#f-cv");
      ["titre", "accroche", "competences", "langues", "logiciels", "interets"].forEach(function (n) { f[n].value = S.cv[n] || ""; });
      renderReps("exps"); renderReps("forms");
      setPressed("[data-couleur]", "couleur", S.cv.couleur);
      galerie(); thumb(); preview();
    }
  }
  $$("[data-mode]").forEach(function (b) { b.addEventListener("click", function () { S.cvMode = b.dataset.mode; save(); renderCv(); }); });
  $("#cv-next").addEventListener("click", function () { tab("recherche", true); });

  /* CV importé */
  async function fileInfo() {
    var rec = await CV.fichiers.get("cv"), box = $("#cv-file-info");
    box.innerHTML = rec ? '<div class="file"><span class="file-ic">PDF</span><div><b>' + esc(rec.name) + "</b><small>" + Math.round(rec.size / 1024) + ' Ko · ajouté le ' + dateFr(rec.date) + '</small></div><button class="btn btn-ghost btn-sm" id="cv-voir">Voir</button><button class="linklike" id="cv-suppr">Supprimer</button></div>'
      : "<p class=\"opt\">Aucun CV pour l'instant. Choisis ton fichier PDF (8 Mo maximum).</p>";
    if (!rec) return;
    $("#cv-voir").onclick = function () { var u = URL.createObjectURL(rec.blob); window.open(u, "_blank"); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); };
    $("#cv-suppr").onclick = async function () { await CV.fichiers.del("cv"); fileInfo(); toast("CV supprimé"); };
  }
  $("#cv-file").addEventListener("change", async function () {
    var f = this.files[0]; this.value = "";
    if (!f) return;
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) return toast("Choisis un fichier PDF");
    if (f.size > 8 * 1024 * 1024) return toast("Fichier trop lourd (8 Mo maximum)");
    try { await CV.fichiers.put("cv", { name: f.name, size: f.size, date: new Date().toISOString(), blob: f }); toast("CV enregistré"); fileInfo(); }
    catch (e) { toast("Impossible d'enregistrer le fichier sur cet appareil"); }
  });

  /* CV créé */
  var pvT = null, pvN = 0;
  function preview() { clearTimeout(pvT); pvT = setTimeout(async function () {
    var n = ++pvN;
    try {
      var src = vue === "exemple" ? CV.exemple() : { p: S.profil, cv: S.cv };
      if (vue === "exemple") { src.cv.modele = S.cv.modele; src.cv.couleur = S.cv.couleur; }
      var r = await CV.cvPdf(src.p, src.cv); if (n === pvN) await CV.draw($("#cv-prev"), r);
    }
    catch (e) { $("#cv-prev").innerHTML = '<div class="empty"><b>Aperçu indisponible</b>' + esc(e.message) + "</div>"; }
  }, 300); }
  function thumb() { var t = $("#cv-photo-prev"); t.style.backgroundImage = S.cv.photo ? "url(" + S.cv.photo + ")" : ""; t.textContent = S.cv.photo ? "" : "Photo"; $("#cv-photo-del").hidden = !S.cv.photo; }
  $("#f-cv").addEventListener("input", function (e) {
    var el = e.target;
    if (el.dataset.k) S.cv[el.dataset.k][+el.dataset.i][el.dataset.f] = el.value;
    else if (el.name) S.cv[el.name] = el.value;
    else return;
    save(); preview();
  });
  $("#f-cv").addEventListener("click", function (e) {
    var d = e.target.closest("[data-del]"), a = e.target.closest("[data-add]");
    if (d) { S.cv[d.dataset.del].splice(+d.dataset.i, 1); save(); renderReps(d.dataset.del); preview(); }
    if (a) { var k = a.dataset.add; (S.cv[k] = S.cv[k] || []).push({}); save(); renderReps(k); var ins = $$("[data-k=" + k + "]"); if (ins.length) ins[ins.length - FIELDS[k].length].focus(); }
  });
  $("#cv-accroche").addEventListener("click", function () { S.cv.accroche = accroche(S.profil); $("#f-cv").accroche.value = S.cv.accroche; save(); preview(); toast("Accroche écrite, tu peux la modifier"); });
  $("#cv-photo").addEventListener("change", async function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    try { S.cv.photo = await CV.photo(f); save(); thumb(); preview(); } catch (e) { toast(e.message); }
  });
  $("#cv-photo-del").addEventListener("click", function () { delete S.cv.photo; save(); thumb(); preview(); });
  var galFait = false;
  async function galerie() {
    var box = $("#cv-gal");
    if (!galFait) {
      galFait = true;
      box.innerHTML = CV.MODELES.map(function (m) { return '<button class="tpl" role="radio" data-tpl="' + m.id + '"><span class="ph"></span><b>' + esc(m.nom) + "</b><small>" + esc(m.desc) + "</small></button>"; }).join("");
      for (var i = 0; i < CV.MODELES.length; i++) {
        var m = CV.MODELES[i], ex = CV.exemple(); ex.cv.modele = m.id; ex.cv.couleur = m.couleur;
        try { var c = await CV.vignette(ex.p, ex.cv, 140); var ph = $('[data-tpl="' + m.id + '"] .ph', box); if (ph) ph.replaceWith(c); } catch (e) {}
      }
    }
    $$(".tpl", box).forEach(function (b) {
      b.setAttribute("aria-checked", String(b.dataset.tpl === S.cv.modele));
      var m = CV.MODELES.filter(function (x) { return x.id === b.dataset.tpl; })[0];
      b.classList.toggle("locked", !!(m && m.premium && !isEss()));
    });
  }
  $("#cv-gal").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tpl]"); if (!b) return;
    var m = CV.MODELES.filter(function (x) { return x.id === b.dataset.tpl; })[0];
    if (m && m.premium && !isEss()) { paywall("modele"); return; }
    S.cv.modele = b.dataset.tpl;
    if (!S.cv.couleurChoisie && m) S.cv.couleur = m.couleur;
    save(); galerie(); setPressed("[data-couleur]", "couleur", S.cv.couleur); preview();
  });
  $$("[data-vue]").forEach(function (b) { b.addEventListener("click", function () { vue = b.dataset.vue; setPressed("[data-vue]", "vue", vue); $("#cv-ex-note").hidden = vue !== "exemple"; preview(); }); });
  $$("[data-couleur]").forEach(function (b) { b.addEventListener("click", function () { S.cv.couleur = b.dataset.couleur; S.cv.couleurChoisie = true; save(); setPressed("[data-couleur]", "couleur", S.cv.couleur); preview(); }); });
  $("#cv-voir-haut").addEventListener("click", function () { $("#cv-prev").scrollIntoView({ behavior: "smooth", block: "start" }); });
  $("#cv-dl").addEventListener("click", async function () {
    var btn = this; btn.disabled = true;
    try { var r = await CV.cvPdf(S.profil, S.cv); if (!isEss()) CV.marque(r.doc); dl(r.doc.output("blob"), cvNom()); toast(r.pages > 1 ? "CV téléchargé (" + r.pages + " pages : raccourcis un peu pour tenir sur 1 page)" : "CV téléchargé"); }
    catch (e) { toast(e.message); } finally { btn.disabled = false; }
  });

  /* ---------- CV en lien + QR code ---------- */
  var API3 = API.replace("tw-alternance", "tw-alt-push");
  function api3(action, body) {
    return fetch(API3 + "?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur " + r.status); return d; }); });
  }
  var qrP = null;
  function qrLib() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    return qrP || (qrP = new Promise(function (ok, ko) { var sc = document.createElement("script"); sc.src = "vendor/qrcode.js"; sc.onload = function () { ok(window.qrcode); }; sc.onerror = function () { qrP = null; ko(new Error("QR code indisponible")); }; document.head.appendChild(sc); }));
  }
  function b64(file) { return new Promise(function (ok, ko) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = ko; f.readAsDataURL(file); }); }
  async function afficheLien() {
    var L = S.cvLien, box = $("#cv-lien");
    if (!L) { box.hidden = true; $("#cv-share").textContent = "🔗 Partager mon CV (lien + QR code)"; return; }
    $("#cv-share").textContent = "🔄 Mettre à jour mon CV en ligne";
    var qr = "";
    try { var Q = await qrLib(); var q = Q(0, "M"); q.addData(L.url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) {}
    box.innerHTML = '<b>Ton CV est en ligne</b><div class="cvl-qr">' + qr + "</div>" +
      '<div class="cvl-u"><input readonly value="' + esc(L.url) + '" aria-label="Lien de ton CV"><button type="button" class="btn btn-accent" data-cvl="copier">Copier</button></div>' +
      '<div class="cvl-a"><button type="button" class="btn btn-ghost" data-cvl="partager">Partager</button><button type="button" class="btn btn-ghost" data-cvl="qr">Télécharger le QR code</button><button type="button" class="linklike" data-cvl="suppr">Retirer le lien</button></div>' +
      '<p class="cvl-v" id="cvl-v"></p>' +
      (S.push && S.push.on ? "" : '<small>🔔 Active les notifications (onglet Suivi) pour savoir quand un recruteur ouvre ton CV.</small>') +
      "<small>Mis à jour le " + esc(new Date(L.maj).toLocaleDateString("fr-FR")) + ". Seules les personnes qui ont le lien ou le QR code peuvent voir ton CV. Mets le QR code sur ta lettre, ton profil LinkedIn ou montre-le en salon.</small>";
    box.hidden = false;
    api3("cv_vues", { id: L.id }).then(function (d) { var v = $("#cvl-v"); if (v) v.innerHTML = d.vues ? "👀 Ton CV a été ouvert <b>" + d.vues + " fois</b>" : "👀 Pas encore ouvert : partage ton lien !"; }).catch(function () {});
  }
  $("#cv-share").addEventListener("click", async function () {
    var b = this; b.disabled = true; var t0 = b.textContent; b.textContent = "Envoi du CV…";
    try {
      var f = await cvFichier();
      if (!f) { toast("Crée ou importe ton CV d'abord"); return; }
      var d = await api3("cv_pub", { pdf: await b64(f), nom: S.profil ? ("CV " + (S.profil.prenom || "") + " " + (S.profil.nom || "")).trim() : "CV", ancien: S.cvLien && S.cvLien.id });
      S.cvLien = { id: d.id, url: d.url, maj: new Date().toISOString() }; save(); await afficheLien(); syncPush();
      toast(t0.indexOf("Mettre") >= 0 ? "CV en ligne mis à jour" : "Ton CV a son lien ✅");
    } catch (e) { toast(e.message); } finally { b.disabled = false; if (b.textContent === "Envoi du CV…") b.textContent = t0; }
  });
  $("#cv-lien").addEventListener("click", async function (e) {
    var a = e.target.closest("[data-cvl]"); if (!a || !S.cvLien) return;
    var L = S.cvLien;
    if (a.dataset.cvl === "copier") { try { await navigator.clipboard.writeText(L.url); toast("Lien copié"); } catch (x) { $("#cv-lien input").select(); } }
    if (a.dataset.cvl === "partager") { if (navigator.share) navigator.share({ title: "Mon CV", url: L.url }).catch(function () {}); else { try { await navigator.clipboard.writeText(L.url); toast("Lien copié"); } catch (x) {} } }
    if (a.dataset.cvl === "qr") {
      try {
        var Q = await qrLib(), q = Q(0, "M"); q.addData(L.url); q.make();
        var n = q.getModuleCount(), k = 12, m = 4, c = document.createElement("canvas"); c.width = c.height = (n + m * 2) * k;
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000";
        for (var r = 0; r < n; r++) for (var co = 0; co < n; co++) if (q.isDark(r, co)) g.fillRect((co + m) * k, (r + m) * k, k, k);
        c.toBlob(function (bl) { dl(bl, "qr-code-cv.png"); });
      } catch (x) { toast(x.message); }
    }
    if (a.dataset.cvl === "suppr") {
      try { await api3("cv_suppr", { id: L.id }); } catch (x) {}
      S.cvLien = null; save(); afficheLien(); toast("Lien retiré : ton CV n'est plus en ligne");
    }
  });
  afficheLien();

  /* ---------- notifications ---------- */
  function pushOk() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function urlB64(b) { var p = "=".repeat((4 - b.length % 4) % 4), r = atob((b + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, function (c) { return c.charCodeAt(0); }); }
  function majNotif() {
    var on = S.push && S.push.on && pushOk() && Notification.permission === "granted";
    $("#s-notif-t").textContent = on ? "Notifications activées ✅" : "Me prévenir sur mon téléphone";
    $("#s-notif-s").textContent = on ? "Touche pour les couper" : "Relances, objectif de la semaine, entretiens";
  }
  function a18(t, h, m) { var d = new Date(t); d.setHours(h == null ? 18 : h, m || 0, 0, 0); return d; }
  function rappels() {
    var out = [], now = Date.now(), J = 86400000, aRel = 0;
    Object.keys(S.suivi || {}).forEach(function (id) {
      var s = S.suivi[id], nom = nomCourt((s.e && s.e.nom) || "l'entreprise");
      if (s.statut === "envoye" && !s.relanceAuto && s.date) {
        var q = a18(new Date(s.date).getTime() + RELANCE_J * J);
        if (q.getTime() > now) out.push({ id: "rel-" + id, quand: q.toISOString(), titre: "Relance " + nom + " 📩", corps: "Ça fait " + RELANCE_J + " jours sans réponse : une relance polie double souvent tes chances.", url: "/alternance/#suivi" });
        else aRel++;
      }
      if (s.statut === "entretien" && s.entLe) {
        var e = new Date(s.entLe).getTime();
        var veille = a18(e - J, 19);
        if (veille.getTime() > now) out.push({ id: "entv-" + id, quand: veille.toISOString(), titre: "Entretien demain avec " + nom + " 💪", corps: "Relis l'offre, prépare 2 questions et fais l'entretien blanc avec Tissa.", url: "/alternance/#suivi" });
        if (e - 2 * 3600000 > now) out.push({ id: "ent2-" + id, quand: new Date(e - 2 * 3600000).toISOString(), titre: "Entretien dans 2 h avec " + nom, corps: "Prends ton CV, vérifie ton trajet. Tu vas gérer !", url: "/alternance/#suivi" });
      }
    });
    if (aRel) { var dm = a18(now + J); out.push({ id: "relx", quand: dm.toISOString(), titre: aRel + " candidature" + (aRel > 1 ? "s" : "") + " à relancer", corps: "Une relance prend 30 secondes dans TissAlternance.", url: "/alternance/#suivi" }); }
    // objectif : jeudi 18 h et dimanche 11 h, si pas encore atteint
    var but = S.objectif || 5, sem = lundi(now), fait = Object.keys(S.suivi || {}).filter(function (id) { var d = S.suivi[id].date; return d && lundi(d) === sem; }).length;
    if (fait < but) {
      [[3, 18, 0], [6, 11, 0]].forEach(function (j) { var q = new Date(sem + j[0] * J); q.setHours(j[1], j[2], 0, 0); if (q.getTime() > now) out.push({ id: "obj-" + j[0], quand: q.toISOString(), titre: "🎯 Encore " + (but - fait) + " candidature" + (but - fait > 1 ? "s" : "") + " cette semaine", corps: "Ton objectif : " + but + " par semaine. 5 minutes suffisent avec le swipe.", url: "/alternance/#entreprises" }); });
    }
    // relance douce si l'appli n'est pas ouverte pendant 4 jours
    out.push({ id: "retour", quand: a18(now + 4 * J).toISOString(), titre: "Des nouvelles entreprises t'attendent 👀", corps: "Fais un tour dans TissAlternance : 3 swipes et peut-être ta future boîte.", url: "/alternance/#entreprises" });
    return out.sort(function (a, b) { return a.quand < b.quand ? -1 : 1; }).slice(0, 40);
  }
  async function syncPush() {
    if (!S.push || !S.push.on || !pushOk()) return;
    try {
      var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      if (!sub) return;
      await api3("abo", { sub: sub.toJSON(), rappels: rappels(), cv: S.cvLien && S.cvLien.id });
    } catch (e) {}
  }
  $("#s-notif").addEventListener("click", async function () {
    if (!pushOk()) {
      var ios = /iP(hone|ad|od)/.test(navigator.userAgent);
      toast(ios ? "Sur iPhone : ajoute d'abord l'appli à ton écran d'accueil (Partager → Sur l'écran d'accueil), puis ouvre-la depuis l'icône." : "Ton navigateur ne gère pas les notifications");
      return;
    }
    var reg = await navigator.serviceWorker.ready;
    if (S.push && S.push.on && Notification.permission === "granted") {
      var sub0 = await reg.pushManager.getSubscription();
      if (sub0) { api3("stop", { endpoint: sub0.endpoint }).catch(function () {}); await sub0.unsubscribe().catch(function () {}); }
      S.push = { on: false }; save(); majNotif(); toast("Notifications coupées"); return;
    }
    try {
      var perm = await Notification.requestPermission();
      if (perm !== "granted") { toast("Autorise les notifications dans les réglages de ton navigateur"); return; }
      var cle = (await api3("cle")).cle;
      var sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(cle) });
      await api3("abo", { sub: sub.toJSON(), rappels: rappels(), cv: S.cvLien && S.cvLien.id });
      S.push = { on: true }; store(); majNotif();
      api3("test", { endpoint: sub.endpoint }).catch(function () {});
      toast("C'est activé ! Tu vas recevoir une notification d'essai.");
    } catch (e) { toast("Activation impossible : " + e.message); }
  });
  majNotif();
  if (S.push && S.push.on) setTimeout(syncPush, 3000);

  /* fichiers joints aux candidatures */
  async function cvFichier() {
    if (S.cvMode === "import") { var rec = await CV.fichiers.get("cv"); return rec ? new File([rec.blob], rec.name, { type: "application/pdf" }) : null; }
    if (S.cvMode === "genere") { cvDefaults(); var r = await CV.cvPdf(S.profil, S.cv); if (!isEss()) CV.marque(r.doc); return new File([r.doc.output("blob")], cvNom(), { type: "application/pdf" }); }
    return null;
  }
  function lettreTexte() {
    var id = keyOf(cur), s = S.suivi[id];
    if (curDoc === "lettre") return $("#sh-texte").value;
    return (s && s.textes && s.textes.lettre) || texteLettre(S.profil, cur);
  }
  async function lettreFichier() {
    var d = await CV.lettrePdf(lettreTexte(), S.profil, S.cvMode === "genere" ? S.cv : null);
    if (!isEss()) CV.marque(d);
    return new File([d.output("blob")], "Lettre-motivation-" + ascii(S.profil.prenom + " " + S.profil.nom) + "-" + ascii(nomCourt(cur.nom)).slice(0, 40) + ".pdf", { type: "application/pdf" });
  }

  /* ---------- suivi ---------- */
  var LABELS = { envoye: "Envoyée", relance: "Relancée", entretien: "Entretien", refus: "Refus", accepte: "Acceptée 🎉" };
  function aRelancer(s) { if (s.relanceAuto) return false; return (s.statut === "envoye" && jours(s.date) >= RELANCE_J) || (s.statut === "relance" && s.relance && jours(s.relance) >= 14); }
  function suiviBloc(id, s) {
    var info = "Envoyée le " + dateFr(s.date) + (s.via === "lba" ? " via La bonne alternance" : s.via === "auto" ? " par l'appli" : s.via === "gmail" ? " depuis ton Gmail" : "") + (s.relance ? " · relancée le " + dateFr(s.relance) : "");
    if (s.relanceAuto) info += new Date(s.relanceAuto) > new Date() ? ' · <b>relance auto le ' + dateFr(s.relanceAuto) + '</b> <button class="linklike" data-annuler="' + esc(id) + '">annuler</button>' : " · relance auto envoyée le " + dateFr(s.relanceAuto);
    var opts = Object.keys(LABELS).map(function (k) { return '<option value="' + k + '"' + (k === s.statut ? " selected" : "") + ">" + LABELS[k] + "</option>"; }).join("");
    return '<p class="who">' + info + (aRelancer(s) ? ' · <b style="color:var(--warn)">à relancer</b>' : "") + "</p>" +
      '<div class="card-act">' + (aRelancer(s) ? '<button class="btn btn-accent" data-relance="' + esc(id) + '">Relancer</button>' : '<button class="btn btn-ghost" data-voir="' + esc(id) + '">Voir</button>') +
      '<select class="status" style="flex:1" aria-label="Statut de la candidature" data-statut="' + esc(id) + '">' + opts + "</select></div>" +
      '<textarea class="note-c" rows="1" data-note="' + esc(id) + '" placeholder="📝 Mes notes (nom du contact, ce qu\'on m\'a dit…)" aria-label="Mes notes">' + esc(s.note || "") + "</textarea>" +
      (s.statut === "entretien" ? '<div class="ent-cal"><label>📅 Date de l\'entretien <input type="datetime-local" data-entdate="' + esc(id) + '" value="' + esc(s.entLe || "") + '"></label>' + (s.entLe ? '<button type="button" class="btn btn-ghost" data-ics="' + esc(id) + '">Ajouter à mon agenda</button>' : "") + "</div>" : "");
  }
  /* ---------- objectif de la semaine ---------- */
  function lundi(d) { d = new Date(d); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  function renderObjectif(arr) {
    var but = S.objectif || 5, sem = lundi(Date.now()), W = 7 * 86400000;
    var parSem = {}; arr.forEach(function (a) { if (a[1].date) { var k = lundi(a[1].date); parSem[k] = (parSem[k] || 0) + 1; } });
    var n = parSem[sem] || 0, serie = 0;
    for (var k = sem - W; parSem[k] >= but; k -= W) serie++;
    if (n >= but) serie++;
    var reste = Math.max(0, but - n), jours = 7 - ((new Date().getDay() + 6) % 7);
    var rep = arr.filter(function (a) { return ["entretien", "accepte", "refus"].indexOf(a[1].statut) >= 0; }).length;
    var taux = arr.length ? Math.round(rep / arr.length * 100) : 0;
    var aRel = arr.filter(function (a) { return aRelancer(a[1]); }).length;
    var pme = arr.filter(function (a) { return a[1].e && !a[1].e.groupe; }), gr = arr.filter(function (a) { return a[1].e && a[1].e.groupe; });
    var tx = function (l) { return l.length ? l.filter(function (a) { return ["entretien", "accepte", "refus"].indexOf(a[1].statut) >= 0; }).length / l.length : 0; };
    var conseil = !arr.length ? "Commence par 3 candidatures cette semaine : les premières sont les plus dures."
      : aRel ? "Tu as " + aRel + " candidature" + (aRel > 1 ? "s" : "") + " à relancer : une relance double souvent les chances de réponse."
      : arr.length >= 8 && taux < 10 ? "Peu de réponses pour l'instant : essaie les PME près de chez toi et personnalise la première phrase de ton mail."
      : pme.length >= 4 && gr.length >= 4 && tx(pme) > tx(gr) ? "Les PME te répondent mieux que les grands groupes : vise-les en priorité."
      : n >= but ? "Objectif atteint, bravo ! Garde le rythme jusqu'à dimanche."
      : "Encore " + reste + " candidature" + (reste > 1 ? "s" : "") + " et ton objectif est atteint.";
    $("#s-obj").innerHTML = '<p class="obj-h">🎯 Objectif de la semaine <small>' + (serie ? "🔥 " + serie + " semaine" + (serie > 1 ? "s" : "") + " de suite" : jours + " jour" + (jours > 1 ? "s" : "") + " restant" + (jours > 1 ? "s" : "")) + "</small></p>" +
      '<div class="obj-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + but + '" aria-valuenow="' + Math.min(n, but) + '"><i style="width:' + Math.min(100, Math.round(n / but * 100)) + '%"></i></div>' +
      '<p class="obj-t"><b>' + n + " / " + but + "</b> candidature" + (but > 1 ? "s" : "") + " cette semaine" + (arr.length >= 5 ? " · " + taux + " % de réponses au total" : "") + "</p>" +
      '<div class="obj-c" role="group" aria-label="Mon objectif">' + [3, 5, 10, 15].map(function (v) { return '<button type="button" data-obj="' + v + '" aria-pressed="' + (v === but) + '">' + v + " / semaine</button>"; }).join("") + "</div>" +
      '<p class="obj-i">💡 ' + esc(conseil) + "</p>";
  }
  $("#s-obj").addEventListener("click", function (e) { var b = e.target.closest("[data-obj]"); if (!b) return; S.objectif = +b.dataset.obj; save(); renderSuivi(); toast("Objectif : " + b.dataset.obj + " par semaine"); });
  function renderSuivi() {
    var ids = Object.keys(S.suivi);
    var arr = ids.map(function (id) { return [id, S.suivi[id]]; });
    var n = arr.length, rel = arr.filter(function (a) { return aRelancer(a[1]); }).length;
    var ent = arr.filter(function (a) { return a[1].statut === "entretien"; }).length;
    var ok = arr.filter(function (a) { return a[1].statut === "accepte"; }).length;
    $("#s-stats").innerHTML =
      '<div class="stat"><b>' + n + "</b><span>envoyées</span></div>" +
      '<div class="stat' + (rel ? " hot" : "") + '"><b>' + rel + "</b><span>à relancer</span></div>" +
      '<div class="stat"><b>' + ent + "</b><span>entretiens</span></div>" +
      '<div class="stat win"><b>' + ok + "</b><span>acceptées</span></div>";
    renderObjectif(arr); renderTissa(); promoSync();
    var ordre = { relance: 1, envoye: 1, entretien: 0, accepte: 0, refus: 3 };
    arr.sort(function (a, b) { return (aRelancer(b[1]) - aRelancer(a[1])) || (ordre[a[1].statut] - ordre[b[1].statut]) || (new Date(b[1].date) - new Date(a[1].date)); });
    $("#s-list").innerHTML = n ? arr.map(function (a) { return cardHtml(a[1].e, "suivi"); }).join("") :
      '<div class="empty"><b>Pas encore de candidature</b>Va dans « Entreprises », prépare ta première candidature et clique sur « J\'ai envoyé ».</div>';
  }
  $("#s-list").addEventListener("click", function (e) {
    var r = e.target.closest("[data-relance]"), v = e.target.closest("[data-voir]"), an = e.target.closest("[data-annuler]");
    if (an) { var sv = S.suivi[an.dataset.annuler]; api("annuler", { jeton: (sv.via === "gmail" && S.gmail ? S.gmail.v : null) || jetonValide() || (S.gmail && S.gmail.v), id: sv.envoiId }).then(function () { sv.relanceAuto = null; save(); renderSuivi(); badge(); toast("Relance automatique annulée"); }).catch(function (er) { toast(er.message); }); return; }
    if (r) openSheet(S.suivi[r.dataset.relance].e, "relance");
    if (v) openSheet(S.suivi[v.dataset.voir].e, S.suivi[v.dataset.voir].doc || "mail");
  });
  function ics(id) {
    var s = S.suivi[id]; if (!s || !s.entLe) return;
    var d = new Date(s.entLe), f = function (x) { return x.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""); };
    var nom = nomCourt((s.e && s.e.nom) || "l'entreprise"), lieu = (s.e && (s.e.adresse || s.e.ville)) || "";
    var t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TissaWeb//TissAlternance//FR", "BEGIN:VEVENT", "UID:" + Date.now() + "@tissaweb.fr", "DTSTAMP:" + f(new Date()), "DTSTART:" + f(d), "DTEND:" + f(new Date(d.getTime() + 3600000)),
      "SUMMARY:Entretien " + nom.replace(/[,;\\]/g, " "), "LOCATION:" + lieu.replace(/[,;\\]/g, " "), "DESCRIPTION:Prépare-toi avec l'entretien blanc de Tissa : https://tissaweb.fr/alternance/#suivi",
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Entretien dans 2 h", "END:VALARM", "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Entretien demain", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/calendar" })); a.download = "entretien-" + nom.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".ics"; document.body.appendChild(a); a.click(); a.remove();
    toast("Ouvre le fichier pour l'ajouter à ton agenda (rappel la veille et 2 h avant)");
  }
  $("#s-list").addEventListener("click", function (e) { var b = e.target.closest("[data-ics]"); if (b) ics(b.dataset.ics); });
  $("#s-list").addEventListener("input", function (e) {
    var n = e.target.closest("[data-note]"); if (!n || !S.suivi[n.dataset.note]) return;
    S.suivi[n.dataset.note].note = n.value.slice(0, 1000); save();
  });
  $("#s-list").addEventListener("change", function (e) {
    var dt = e.target.closest("[data-entdate]"); if (dt) { S.suivi[dt.dataset.entdate].entLe = dt.value; save(); renderSuivi(); return; }
    var sel = e.target.closest("[data-statut]"); if (!sel) return;
    var sv0 = S.suivi[sel.dataset.statut]; sv0.statut = sel.value;
    if (["entretien", "accepte", "refus"].indexOf(sel.value) >= 0) statEvt(sv0.e, "reponse", sv0.date ? jours(sv0.date) : null);
    if (sel.value === "entretien" || sel.value === "accepte") statEvt(sv0.e, "entretien");
    if (sel.value === "accepte") statEvt(sv0.e, "accepte");
    save(); renderSuivi(); badge();
    if (sel.value === "accepte") toast("Félicitations ! 🎉");
    if (sel.value === "entretien") toast(isPro() ? "Bien joué ! Ouvre le kit entretien pour te préparer" : "Bien joué, prépare-toi bien !");
  });
  function majOutils() { $$(".tool .lock").forEach(function (l) { l.hidden = !FL.pay || (l.dataset.lock === "pro" ? isPro() : isEss()); }); 
    var bl = $("#s-blanc .lock"); if (bl && !isPro()) { bl.textContent = S.ebEssai ? "Pro" : "1 essai offert"; bl.classList.toggle("gift", !S.ebEssai); }
  }
  function csvCell(v) { v = String(v == null ? "" : v).replace(/\s+/g, " ").trim(); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  var STATUTS = { envoye: "Envoyée", relance: "Relancée", entretien: "Entretien", accepte: "Acceptée", refus: "Refusée" };
  $("#s-export").addEventListener("click", function () {
    if (!isEss()) { paywall("export"); return; }
    var ids = Object.keys(S.suivi); if (!ids.length) { toast("Ton suivi est vide pour l'instant"); return; }
    var lignes = [["Entreprise", "Activité", "Ville", "Adresse", "Contact", "Date d'envoi", "Statut", "Relance"].join(";")];
    ids.forEach(function (id) { var a = S.suivi[id], e = a.e || {};
      lignes.push([nomCourt(e.nom), e.activite, e.ville, e.adresse, e.dirigeant ? e.dirigeant.nom : "", a.date ? new Date(a.date).toLocaleDateString("fr-FR") : "", STATUTS[a.statut] || a.statut, a.relanceAuto ? "Automatique" : ""].map(csvCell).join(";")); });
    dl(new Blob(["\ufeff" + lignes.join("\r\n")], { type: "text/csv;charset=utf-8" }), "Suivi-alternance.csv");
    toast("Tableau téléchargé : ouvre-le avec Excel");
  });
  function kitMail() {
    var p = S.profil || {};
    return "Objet : Merci pour notre entretien\n\nMadame, Monsieur,\n\nJe vous remercie pour le temps que vous m'avez accordé aujourd'hui. Notre échange m'a confirmé mon envie de rejoindre votre équipe" + (K(p) === "alternance" ? " en alternance" + (p.formation ? " dans le cadre de mon " + p.formation : "") : K(p) === "stage" ? " pour mon stage" : "") + ".\n\nJe reste disponible pour tout complément d'information et serais ravi(e) de mettre ma motivation au service de votre entreprise.\n\nBien cordialement,\n" + ((p.prenom || "") + " " + (p.nom || "")).trim() + (p.tel ? "\n" + p.tel : "");
  }
  $("#s-kit").addEventListener("click", function () {
    if (!isPro()) { paywall("kit"); return; }
    $("#kit-mail").value = kitMail(); $("#kit").hidden = false; document.body.style.overflow = "hidden";
  });
  $$("[data-close-kit]").forEach(function (b) { b.addEventListener("click", function () { $("#kit").hidden = true; document.body.style.overflow = ""; }); });
  $("#kit-copy").addEventListener("click", function () { navigator.clipboard.writeText($("#kit-mail").value).then(function () { toast("Mail copié ✓"); }, function () { $("#kit-mail").select(); }); });
  function badge() {
    var n = Object.keys(S.suivi).filter(function (id) { return aRelancer(S.suivi[id]); }).length;
    var b = $("#badge-suivi"); b.hidden = !n; b.textContent = n;
  }

  $("#reset").addEventListener("click", function () {
    if (!confirm(S.compte ? "Supprimer ton compte et toutes tes données (profil, CV, textes, suivi) ? C'est définitif." : "Effacer ton profil, ton CV, tes textes et ton suivi de cet appareil ?")) return;
    var fin = function () { try { localStorage.removeItem(KEY); } catch (e) {} CV.fichiers.del("cv").finally(function () { location.reload(); }); };
    if (S.compte) api("compte_suppr", { cjeton: S.compte.cj }).then(fin, function (e) { toast(e.message); }); else fin();
  });

  /* ---------- compte (sauvegarde sur le serveur) ---------- */
  function donnees() { var d = JSON.parse(JSON.stringify(S)); delete d.compte; delete d.pass; delete d.maj; delete d.parr; return d; }
  function localVide() { return !S.profil && !Object.keys(S.suivi || {}).length && !S.cvMode; }
  function appliquePass(p) {
    if (!p || !p.v) return;
    if (S.pass && S.pass.v === p.v && !!S.pass.admin === !!p.admin) return;
    S.pass = { tier: p.tier, email: p.email, v: p.v, invite: !!p.invite, admin: !!p.admin }; store(); majPass(); if (S.compte) majCompte();
  }
  function syncTxt(t) { var el = $("#cp-sync"); if (el) el.textContent = t; }
  async function pousse() {
    if (!S.compte) return;
    syncTxt("Sauvegarde…");
    try {
      var d = await api("compte_save", { cjeton: S.compte.cj, data: donnees(), pass: S.pass && S.pass.v });
      S.maj = Date.parse(d.maj) || S.maj; store(); appliquePass(d.pass); syncTxt("Tout est sauvegardé ✓");
    } catch (e) { if (e.status === 401) deconnexion(true); else syncTxt("Pas de connexion : sauvegarde au prochain changement"); }
  }
  // arrivée d'un compte (connexion ou ouverture de l'appli) : on garde la version la plus récente
  function recoit(d, nouveau) {
    S.compte = { email: d.email, cj: d.cjeton || S.compte.cj, google: !!d.google };
    if (d.parrainage) S.parr = d.parrainage;
    try { localStorage.removeItem("tw-alt-ref"); } catch (e) {}
    // Tissa Cards : le joueur du compte passe avant celui de l'appareil (mêmes cartes partout)
    if (d.data && d.data.jeuTok && d.data.jeuTok !== S.jeuTok) { S.jeuTok = d.data.jeuTok; store(); if (typeof JEU !== "undefined" && JEU) { JEU.etat = null; JEU.cosmo = {}; jeuProfil().catch(function () {}); } }
    var serveur = d.maj ? Date.parse(d.maj) : 0;
    var pleine = d.data && (d.data.profil || Object.keys(d.data.suivi || {}).length || d.data.cvMode);
    if (pleine && (localVide() || serveur > (S.maj || 0) + 1000) && !sessionStorage.getItem("tw-alt-rl")) {
      sessionStorage.setItem("tw-alt-rl", "1");
      var garde = { compte: S.compte, pass: S.pass };
      S = Object.assign({ profil: null, suivi: {}, masques: {}, likes: {}, zone: "ville" }, d.data, garde, { maj: serveur });
      appliquePass(d.pass); store();
      sessionStorage.setItem("tw-alt-toast", nouveau ? "Content de te revoir ! Tes données sont récupérées ✓" : "");
      location.replace(location.pathname + location.hash); return true;
    }
    sessionStorage.removeItem("tw-alt-rl");
    if (d.maj && serveur > (S.maj || 0)) S.maj = serveur;
    if (!d.pass && S.pass && (S.pass.invite || S.pass.admin)) { delete S.pass; majPass(); }
    store(); appliquePass(d.pass); majCompte();
    if (typeof autoClasse === "function" && !S.promo) setTimeout(function () {
      autoClasse(true).then(function (ok) {
        if (ok || typeof INVP === "undefined" || !INVP || S.promo) return;
        fermeCompte(); renderPromo(); ouvre("promo"); toast("C'est bon, tu peux rejoindre ta classe 🎓");
      });
    }, 300);
    if (nouveau || !d.data || (S.maj || 0) > serveur + 1000) pousse();
    return false;
  }
  function deconnexion(expire) {
    try { localStorage.removeItem(KEY); } catch (e) {}
    CV.fichiers.del("cv").finally(function () {
      if (expire) sessionStorage.setItem("tw-alt-toast", "Ta session a expiré, reconnecte-toi");
      location.replace(location.pathname);
    });
  }
  var cpMode = "new";
  function majCompte() {
    var on = !!S.compte;
    $("#acc-btn").hidden = false; $("#acc-btn").textContent = on ? "Mon compte" : "Se connecter";
    $("#adm-btn").hidden = !(on && S.pass && S.pass.admin);
    $("#cp-out").hidden = on; $("#cp-on").hidden = !on; $("#cp-reset").hidden = true;
    $("#cp-x").hidden = !on && !S.sansCompte; $(".cp-skip").hidden = on || !!S.sansCompte || !!(typeof INVP !== "undefined" && INVP && (INVP.inv || INVP.ecole) && !S.promo);
    $("#cp-t").textContent = on ? "Ton compte" : cpMode === "login" ? "Content de te revoir" : "Crée ton compte, c'est gratuit";
    $("#cp-sub").hidden = on;
    if (on) { $("#cp-email").textContent = S.compte.email; $("#cp-av").textContent = S.compte.email.charAt(0).toUpperCase(); }
    majParr(); ecoEspaces();
  }
  /* ---------- prof connecté avec l'adresse de son espace école : accès direct ---------- */
  function ecoEspaces() {
    var b = $("#eco-btn"); if (!b) return;
    if (!S.compte) { b.hidden = true; return; }
    if (ecoEspaces.pour === S.compte.email) return; ecoEspaces.pour = S.compte.email;
    fetch(API.replace("tw-alternance", "tw-alt-classes") + "?action=mes_espaces", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cjeton: S.compte.cj }) })
      .then(function (r) { return r.ok ? r.json() : { espaces: [] }; })
      .then(function (d) {
        var l = (d && d.espaces) || []; if (!l.length) { b.hidden = true; return; }
        var e = l[0]; b.href = "prof.html#" + encodeURIComponent(e.prof_code); b.hidden = false;
        try { localStorage.setItem("tw-ecole-espace", e.prof_code); } catch (x) {}
        majEleveEcole();
        if (!sessionStorage.getItem("tw-eco-vu")) {
          try { sessionStorage.setItem("tw-eco-vu", "1"); } catch (x) {}
          CNT("alt_eco_login");
          toast("🎓 Espace école " + (e.ecole || "") + " trouvé : bouton « Espace école » en haut");
        }
      }).catch(function () {});
  }
  /* ---------- parrainage ---------- */
  function majParr() {
    var p = S.compte && S.parr, box = $("#parr"); if (!box) return;
    box.hidden = !p; if (!p) return;
    $("#parr-url").value = "https://tissaweb.fr/alternance/?p=" + p.code;
    $("#parr-s").textContent = p.gagne ? "Bravo ! " + p.n + " amis inscrits : ton offre Pro est activée ✓" : p.n + " / " + p.but + " amis inscrits" + (p.n ? ", plus que " + (p.but - p.n) + " !" : "");
    $("#parr-bar").style.width = Math.min(100, Math.round(p.n / p.but * 100)) + "%";
  }
  $("#parr-share").addEventListener("click", function () {
    var u = $("#parr-url").value, t = "Je cherche mon alternance / mon taf avec TissAlternance : elle trouve les entreprises, fait le CV et la lettre et envoie pour toi. Inscris-toi avec mon lien 👉 ";
    if (navigator.share) navigator.share({ title: "TissAlternance", text: t, url: u }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(t + u).then(function () { toast("Lien copié ✓"); });
  });
  $("#of-parr").addEventListener("click", function () { $("#paywall").hidden = true; ouvreCompte(); });
  (function () {
    var q = new URLSearchParams(location.search), c = (q.get("p") || "").toUpperCase();
    if (/^[A-Z0-9]{5,8}$/.test(c)) {
      try { if (!S.compte) localStorage.setItem("tw-alt-ref", c); } catch (e) {}
      q.delete("p"); history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    }
  })();
  function refCode() { try { return localStorage.getItem("tw-alt-ref") || ""; } catch (e) { return ""; } }
  function ouvreCompte() { $("#cp-err").hidden = true; majCompte(); $("#compte").hidden = false; document.body.style.overflow = "hidden"; }
  function fermeCompte() { if (!S.compte && !S.sansCompte) return; $("#compte").hidden = true; document.body.style.overflow = ""; }
  $$("[data-close-cp]").forEach(function (b) { b.addEventListener("click", fermeCompte); });
  $("#acc-btn").addEventListener("click", ouvreCompte);
  $$("[data-cpm]").forEach(function (b) { b.addEventListener("click", function () {
    cpMode = b.dataset.cpm;
    $$("[data-cpm]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    $("#cp-go").textContent = cpMode === "login" ? "Se connecter" : "Créer mon compte";
    $("#cp-hint").hidden = cpMode === "login"; $("#cp-oubli").hidden = cpMode !== "login";
    $("#cp-mdp").autocomplete = cpMode === "login" ? "current-password" : "new-password";
    $("#cp-err").hidden = true; majCompte();
  }); });
  $("#cp-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var b = $("#cp-go"); b.disabled = true; $("#cp-err").hidden = true;
    try {
      var d = await api(cpMode === "login" ? "connexion" : "inscription", { parrain: refCode(), email: $("#cp-mail").value.trim(), mdp: $("#cp-mdp").value, nom: S.profil ? ((S.profil.prenom || "") + " " + (S.profil.nom || "")).trim() : "" });
      if (!recoit(d, true)) { $("#compte").hidden = true; document.body.style.overflow = ""; toast(cpMode === "login" ? "Connecté ✓" : "Compte créé ✓ Tout est sauvegardé"); }
    } catch (err) { $("#cp-err").textContent = err.message; $("#cp-err").hidden = false; }
    finally { b.disabled = false; }
  });
  $("#cp-google").addEventListener("click", async function () {
    await getInfo();
    if (!FL.gclient) { $("#cp-err").textContent = "Connexion Google indisponible pour le moment, utilise ton adresse mail"; $("#cp-err").hidden = false; return; }
    var st = "L" + Array.from(crypto.getRandomValues(new Uint8Array(16)), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    try { sessionStorage.setItem("tw-alt-gstate", st); } catch (e) {}
    location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: FL.gclient, redirect_uri: GREDIR, response_type: "code", scope: "openid email profile", state: st, prompt: "select_account" }).toString();
  });
  function vueReset(on) {
    $("#cp-out").hidden = on; $("#cp-reset").hidden = !on; $("#cp-err").hidden = true;
    $("#cp-t").textContent = on ? "Nouveau mot de passe" : cpMode === "login" ? "Content de te revoir" : "Crée ton compte, c'est gratuit";
    $("#cp-sub").hidden = on;
    if (on) { $("#cp-r1").hidden = false; $("#cp-r2").hidden = true; $("#cp-r-mail").value = $("#cp-mail").value; $("#cp-r-mail").focus(); }
  }
  function cpErr(m) { $("#cp-err").textContent = m; $("#cp-err").hidden = false; }
  $("#cp-oubli-go").addEventListener("click", async function () {
    await getInfo();
    if (!FL.mail) { cpErr("Pour récupérer ton compte, écris à contact@tissaweb.fr depuis l'adresse de ton compte."); return; }
    vueReset(true);
  });
  $("#cp-r-back").addEventListener("click", function () { vueReset(false); });
  function resetAvecCode(mail, code) {
    $("#cp-r-mail").value = mail || $("#cp-r-mail").value;
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test($("#cp-r-mail").value.trim())) { cpErr("Entre d'abord l'adresse de ton compte"); $("#cp-r-mail").focus(); return; }
    $("#cp-r2-txt").textContent = "Compte : " + $("#cp-r-mail").value.trim() + ". Entre le code que l'équipe TissAlternance t'a donné, puis ton nouveau mot de passe.";
    $("#cp-r-code").value = code || "";
    $("#cp-r1").hidden = true; $("#cp-r2").hidden = false; $("#cp-err").hidden = true;
    (code ? $("#cp-r-mdp") : $("#cp-r-code")).focus();
  }
  $("#cp-r-deja").addEventListener("click", function () { resetAvecCode(); });
  (function () {
    var m = /^#reset=([A-Za-z0-9_-]+)$/.exec(location.hash || ""); if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    var t = ""; try { t = decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))); } catch (e) { return; }
    var i = t.lastIndexOf("|"), mail = t.slice(0, i), code = t.slice(i + 1);
    if (!/^\d{6}$/.test(code) || mail.indexOf("@") < 1) return;
    setTimeout(function () { ouvreCompte(); vueReset(true); resetAvecCode(mail, code); }, 700);
  })();
  $("#cp-r1").addEventListener("submit", async function (e) {
    e.preventDefault(); var b = $("#cp-r1-go"); b.disabled = true; $("#cp-err").hidden = true;
    try {
      var m = $("#cp-r-mail").value.trim();
      await api("mdp_oubli", { email: m });
      $("#cp-r2-txt").textContent = "Si un compte existe avec " + m + ", un code vient d'y être envoyé (regarde aussi dans les spams).";
      $("#cp-r1").hidden = true; $("#cp-r2").hidden = false; $("#cp-r-code").focus();
    } catch (err) { cpErr(err.message); } finally { b.disabled = false; }
  });
  $("#cp-r2").addEventListener("submit", async function (e) {
    e.preventDefault(); var b = $("#cp-r2-go"); b.disabled = true; $("#cp-err").hidden = true;
    try {
      var d = await api("mdp_reset", { email: $("#cp-r-mail").value.trim(), code: $("#cp-r-code").value, mdp: $("#cp-r-mdp").value });
      if (!recoit(d, true)) { $("#compte").hidden = true; document.body.style.overflow = ""; toast("Mot de passe changé, tu es connecté ✓"); }
    } catch (err) { cpErr(err.message); } finally { b.disabled = false; }
  });
  $("#cp-skip").addEventListener("click", function () { S.sansCompte = true; store(); fermeCompte(); majCompte(); toast("OK, tes infos restent sur ce téléphone"); });
  $("#cp-logout").addEventListener("click", function () {
    if (!confirm("Te déconnecter ? Tes données restent sauvegardées dans ton compte et seront retirées de cet appareil.")) return;
    deconnexion(false);
  });
  /* ---------- espace admin ---------- */
  var ADM = { list: [], f: "tous", ec: {} };
  /* élèves d'une classe d'école : Pro offert par le pack de l'école (pas un compte « gratuit ») */
  function admEcoles() {
    return api4("admin_ecoles", { cjeton: S.compte.cj }).then(function (d) {
      return Promise.all((d.promos || []).filter(function (p) { return p.prof_code && p.membres; }).map(function (p) {
        return api4("prof", { code: p.prof_code }).then(function (x) { return { p: p, x: x }; }).catch(function () { return null; });
      }));
    }).then(function (arr) {
      var m = {};
      arr.forEach(function (r) { if (r) (r.x.membres || []).forEach(function (mb) { if (mb.email) m[mb.email.toLowerCase()] = { ecole: r.p.ecole || r.p.nom, actif: !!r.p.actif }; }); });
      return m;
    }).catch(function () { return {}; });
  }
  function dateCourte(d) { return d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : ""; }
  function admRender() {
    var q = $("#adm-q").value.trim().toLowerCase();
    var l = ADM.list.filter(function (c) {
      if (ADM.f === "gratuit" && (c.offert || c.paye || c.admin || ADM.ec[c.email])) return false;
      if (ADM.f === "offert" && !c.offert) return false;
      if (ADM.f === "paye" && !c.paye) return false;
      return !q || (c.email + " " + c.nom + " " + c.ville + " " + c.formation).toLowerCase().indexOf(q) >= 0;
    });
    $("#adm-list").innerHTML = l.length ? l.map(function (c) {
      var statut = c.admin ? '<span class="tag g">Admin</span>' : c.paye ? '<span class="tag hot">Payé ' + (c.paye === "pro" ? "Pro" : "Essentiel") + "</span>" : c.offert ? '<span class="tag g">Offert ' + (c.offert === "pro" ? "Pro" : "Essentiel") + "</span>" : ADM.ec[c.email] ? (ADM.ec[c.email].actif ? '<span class="tag g">🏫 Pro offert · ' + esc(ADM.ec[c.email].ecole) + "</span>" : '<span class="tag">🏫 ' + esc(ADM.ec[c.email].ecole) + " · pack terminé</span>") : '<span class="tag">Gratuit</span>';
      return '<div class="adm-c" data-ac="' + esc(c.email) + '"><div class="adm-h"><span class="cp-av">' + esc((c.nom || c.email).charAt(0).toUpperCase()) + '</span><div><b>' + esc(c.nom || "Sans nom") + '</b><small>' + esc(c.email) + "</small></div></div>" +
        '<div class="meta">' + statut + (c.google ? '<span class="tag">Google</span>' : "") + (c.ville ? '<span class="tag">' + esc(c.ville) + "</span>" : "") + (c.formation ? '<span class="tag">' + esc(c.formation) + "</span>" : "") + '<span class="tag">' + c.suivi + " candidature" + (c.suivi > 1 ? "s" : "") + '</span><span class="tag">Inscrit le ' + esc(dateCourte(c.cree)) + "</span></div>" +
        '<button type="button" class="adm-voir" data-av2="' + esc(c.email) + '">👀 Voir ses candidatures</button><div class="adm-det" hidden></div>' +
        (c.admin ? "" : '<div class="adm-seg" role="group" aria-label="Offre offerte à ' + esc(c.email) + '">' + ["", "essentiel", "pro"].map(function (t) { return '<button type="button" data-ae="' + esc(c.email) + '" data-at="' + t + '" aria-pressed="' + String((c.offert || "") === t) + '">' + (t === "" ? "Rien d'offert" : t === "pro" ? "Offrir Pro" : "Offrir Essentiel") + "</button>"; }).join("") + "</div>") + "</div>";
    }).join("") : '<div class="empty"><b>Aucun compte</b>Personne ne correspond.</div>';
  }
  async function admOuvre() {
    $("#admin").hidden = false; document.body.style.overflow = "hidden"; $("#adm-stats").textContent = "Chargement…";
    try {
      var d = await api("admin_comptes", { cjeton: S.compte.cj }); ADM.list = d.comptes || [];
      var n = ADM.list.length, of = ADM.list.filter(function (c) { return c.offert; }).length, pa = ADM.list.filter(function (c) { return c.paye; }).length;
      var sem = ADM.list.filter(function (c) { return Date.now() - Date.parse(c.cree) < 7 * 86400000; }).length;
      $("#adm-stats").textContent = n + " compte" + (n > 1 ? "s" : "") + " · " + sem + " cette semaine · " + pa + " payé" + (pa > 1 ? "s" : "") + " · " + of + " offert" + (of > 1 ? "s" : "");
      admRender();
      admEcoles().then(function (m) { ADM.ec = m; admRender(); });
    } catch (e) { $("#adm-stats").textContent = e.message; }
  }
  $("#adm-btn").addEventListener("click", admOuvre);
  var PAY = [];
  function payRender() {
    var l = PAY.filter(function (p) { return !p.test; });
    var tot = l.filter(function (p) { return !p.rembourse; }).reduce(function (a, p) { return a + (p.montant || 0); }, 0);
    $("#adm-pay").innerHTML = '<p class="adm-tot">' + l.length + " paiement" + (l.length > 1 ? "s" : "") + " · <b>" + (tot / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" }) + "</b> encaissés (hors remboursés)</p>" +
      (l.length ? l.map(function (p) {
        var m = ((p.montant || 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
        var vir = /^virement_/.test(p.id || "");
        return '<div class="adm-c"><div class="adm-h"><span class="cp-av">' + (vir ? "🏫" : "€") + '</span><div><b>' + (vir ? "Pack École" : p.tier === "pro" ? "Pro" : "Essentiel") + " · " + m + '</b><small>' + esc(p.email) + "</small></div></div>" +
          '<div class="meta"><span class="tag">Payé le ' + esc(dateCourte(p.le)) + "</span>" + (vir ? '<span class="tag">Virement · facture ' + esc(p.id.replace(/^virement_/, "")) + "</span>" : "") + (p.rembourse ? '<span class="tag">Remboursé le ' + esc(dateCourte(p.rembourse)) + "</span>" : "") + "</div>" +
          (p.rembourse || vir ? "" : '<button type="button" class="btn btn-wide adm-rb" data-rb="' + esc(p.id) + '" data-rbm="' + esc(m) + '" data-rbe="' + esc(p.email) + '">Rembourser ' + esc(m) + "</button>") + "</div>";
      }).join("") : '<div class="empty"><b>Aucun paiement</b>Les achats Essentiel et Pro apparaîtront ici.</div>');
  }
  async function payCharge() {
    $("#adm-pay").innerHTML = '<div class="skel"></div>';
    try { var d = await api("admin_paiements", { cjeton: S.compte.cj }); PAY = d.paiements || []; payRender(); } catch (e) { $("#adm-pay").innerHTML = '<div class="empty"><b>Erreur</b>' + esc(e.message) + "</div>"; }
  }
  $$("[data-at2]").forEach(function (b) { b.addEventListener("click", function () {
    $$("[data-at2]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var t = b.dataset.at2, p = t === "paiements"; $("#adm-pay").hidden = !p; $("#adm-off").hidden = t !== "offres"; $("#adm-eco").hidden = t !== "ecoles"; $("#adm-cpt").hidden = t !== "comptes";
    $("#adm-t").textContent = p ? "Les paiements" : t === "offres" ? "Les offres des patrons" : t === "ecoles" ? "Les écoles" : "Les comptes";
    if (t === "ecoles") ecoCharge();
    if (p) payCharge();
    if (t === "offres") offCharge();
  }); });
  $("#adm-pay").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-rb]"); if (!b) return;
    if (!confirm("Rembourser " + b.dataset.rbm + " à " + b.dataset.rbe + " ?\n\nL'argent revient sur sa carte (5 à 10 jours) et son offre est retirée. C'est définitif.")) return;
    b.disabled = true; b.textContent = "Remboursement…";
    try { await api("admin_rembourser", { cjeton: S.compte.cj, id: b.dataset.rb }); toast("Remboursé ✓ " + b.dataset.rbm + " à " + b.dataset.rbe); payCharge(); }
    catch (er) { toast(er.message); b.disabled = false; b.textContent = "Rembourser " + b.dataset.rbm; }
  });
  $$("[data-close-adm]").forEach(function (b) { b.addEventListener("click", function () { $("#admin").hidden = true; document.body.style.overflow = ""; }); });
  $("#adm-q").addEventListener("input", admRender);
  $$("[data-af]").forEach(function (b) { b.addEventListener("click", function () { ADM.f = b.dataset.af; $$("[data-af]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); admRender(); }); });
  var ST = { envoye: "Envoyée", relance: "Relancée", relance_prevue: "Relance prévue", entretien: "Entretien", accepte: "Acceptée", refus: "Refusée" };
  $("#adm-list").addEventListener("click", async function (e) {
    var v = e.target.closest("[data-av2]");
    if (v) {
      var box = v.nextElementSibling;
      if (!box.hidden) { box.hidden = true; v.textContent = "👀 Voir ses candidatures"; return; }
      v.textContent = "Chargement…";
      try {
        var d = await rpc("alt_admin_suivi", { cjeton: S.compte.cj, email_cible: v.dataset.av2 });
        if (!d || d.error) throw new Error((d && d.error) || "Erreur");
        var p = d.profil || {}, fr = function (iso) { return iso ? new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""; };
        box.innerHTML = '<p class="adm-p">🎯 ' + esc([p.metier, p.contrat, p.debut, p.ville].filter(Boolean).join(" · ")) + (d.cv ? " · CV " + (d.cv === "import" ? "importé" : "créé dans l'appli") : " · pas de CV") + "</p>" +
          "<b>Candidatures (" + d.suivi.length + ")</b>" + (d.suivi.length ? '<ul class="adm-ul">' + d.suivi.map(function (x) {
            return "<li><b>" + esc(nomCourt(x.nom)) + "</b>" + (x.titre ? " · " + esc(x.titre) : "") + '<small>' + esc(ST[x.statut] || x.statut || "") + " le " + fr(x.date) + " · par " + (x.doc === "lettre" ? "lettre" : "mail") + (x.mail_entreprise ? " · adresse de la boîte trouvée" : " · sans adresse de la boîte") + "</small></li>";
          }).join("") + "</ul>" : "<p class='adm-p'>Aucune pour l'instant.</p>") +
          "<b>Gardées (" + d.gardees.length + ")</b>" + (d.gardees.length ? '<ul class="adm-ul">' + d.gardees.map(function (x) { return "<li>" + esc(nomCourt(x.nom)) + (x.titre ? " · " + esc(x.titre) : "") + (x.km ? "<small>" + esc(String(x.km).replace(".", ",")) + " km</small>" : "") + "</li>"; }).join("") + "</ul>" : "") +
          '<p class="adm-p adm-priv">🔒 Les lettres et le CV ne sont pas affichés, par respect de sa vie privée.</p>';
        box.hidden = false; v.textContent = "Masquer";
      } catch (er) { v.textContent = "👀 Voir ses candidatures"; toast(er.message); }
      return;
    }
    var b = e.target.closest("[data-ae]"); if (!b || b.getAttribute("aria-pressed") === "true") return;
    var em = b.dataset.ae, t = b.dataset.at;
    try {
      await api("admin_offrir", { cjeton: S.compte.cj, email: em, tier: t });
      ADM.list.forEach(function (c) { if (c.email === em) c.offert = t; }); admRender();
      toast(t ? "Offre " + (t === "pro" ? "Pro" : "Essentiel") + " offerte à " + em + " ✓" : "Offre retirée pour " + em);
    } catch (er) { toast(er.message); }
  });

  function demarreCompte() {
    var t = sessionStorage.getItem("tw-alt-toast"); if (t) { sessionStorage.removeItem("tw-alt-toast"); setTimeout(function () { toast(t); }, 500); }
    var g = sessionStorage.getItem("tw-alt-login");
    if (g) { sessionStorage.removeItem("tw-alt-login"); try { if (recoit(JSON.parse(g), true)) return; toast("Connecté avec Google ✓"); } catch (e) {} }
    majCompte();
    if (!S.compte) return;   // plus de fenêtre de compte à l'arrivée : proposée après le profil
    api("compte", { cjeton: S.compte.cj, pass: S.pass && S.pass.v }).then(function (d) { recoit(d, false); })
      .catch(function (e) { if (e.status === 401) deconnexion(true); });
  }

  /* ---------- entretien blanc avec Tissa ---------- */
  var EB = null;
  function ebCibles() {
    var out = {}, l = [];
    Object.keys(S.likes || {}).forEach(function (id) { out[id] = S.likes[id].e; });
    Object.keys(S.suivi || {}).forEach(function (id) { if (S.suivi[id].e) out[id] = S.suivi[id].e; });
    Object.keys(out).forEach(function (id) { l.push([id, out[id]]); });
    return l.slice(0, 40);
  }
  function ebPeut() { return isPro() || !S.ebEssai; }
  function ouvreBlanc(id) {
    if (!S.profil) { toast("Remplis ton profil (1 min) pour t'entraîner"); tab("profil", true); return; }
    if (!ebPeut()) { paywall("blanc"); return; }
    var l = ebCibles();
    if (!l.length) { toast("Garde ou postule d'abord à une entreprise, puis entraîne-toi pour elle"); tab("recherche", true); return; }
    $("#eb").hidden = false; document.body.style.overflow = "hidden";
    $("#eb-sub").textContent = isPro() ? "Tissa joue le recruteur et te note sur 20" : "🎁 1 entretien blanc offert";
    if (id) { var x = (S.likes[id] && S.likes[id].e) || (S.suivi[id] && S.suivi[id].e); if (x) return ebDebut(x); }
    $("#eb-pick").hidden = false; $("#eb-chat").hidden = $("#eb-form").hidden = $("#eb-prog").hidden = true;
    $("#eb-list").innerHTML = l.map(function (p) { return '<button type="button" class="eb-co" data-eb="' + esc(p[0]) + '"><b>' + esc(nomCourt(p[1].nom)) + "</b><small>" + esc(p[1].titre || p[1].activite || "") + "</small></button>"; }).join("");
  }
  $("#eb-list").addEventListener("click", function (e) { var b = e.target.closest("[data-eb]"); if (!b) return; var id = b.dataset.eb; ebDebut((S.likes[id] && S.likes[id].e) || S.suivi[id].e); });
  function ebFerme() { $("#eb").hidden = true; document.body.style.overflow = ""; EB = null; }
  $$("[data-eb-close]").forEach(function (b) { b.addEventListener("click", ebFerme); });
  $("#s-blanc").addEventListener("click", function () { ouvreBlanc(); });
  /* ---------- vidéo de présentation animée ---------- */
  (function () {
    var d = $("#demo"); if (!d) return;
    var sc = $$(".dsc", d), dots = $$("#demo-dots i"), T = ["Dis ce que tu cherches", "Tissa trouve qui recrute", "Swipe celles qui te plaisent", "L'IA écrit ta lettre", "Envoie et laisse-toi guider"], DUR = [3600, 3200, 4000, 3800, 3800];
    var i = -1, t = null, pause = false, vue = true;
    function ecrit(el) { var s = el.dataset.t, k = 0; el.textContent = ""; (function f() { if (k <= s.length) { el.textContent = s.slice(0, k++); setTimeout(f, 75); } })(); }
    function suiv() {
      if (pause || !vue) return;
      var p = sc[i]; i = (i + 1) % sc.length;
      if (p) { p.classList.remove("on"); p.classList.add("out"); setTimeout(function () { p.classList.remove("out"); }, 500); }
      sc[i].classList.add("on"); $("#demo-t").textContent = T[i];
      dots.forEach(function (x, k) { x.classList.toggle("on", k === i); x.classList.toggle("fait", k < i); x.style.setProperty("--d", DUR[i] + "ms"); });
      if (i === 0) $$(".d-type", sc[0]).forEach(function (el, k) { setTimeout(function () { ecrit(el); }, 300 + k * 1100); });
      if (i === 1) compte($(".d-n", sc[1]), 42);
      t = setTimeout(suiv, DUR[i]);
    }
    function compte(el, n) { var k = 0; (function f() { el.textContent = k; if (k++ < n) setTimeout(f, 28); })(); }
    $("#demo-pp").addEventListener("click", function () { pause = !pause; d.classList.toggle("pause", pause); this.textContent = pause ? "▶" : "❚❚"; this.setAttribute("aria-label", pause ? "Lire" : "Mettre en pause"); if (!pause) { clearTimeout(t); t = setTimeout(suiv, 800); } else clearTimeout(t); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !vue) { vue = true; clearTimeout(t); suiv(); } else if (!v) { vue = false; clearTimeout(t); } }).observe(d);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { pause = true; d.classList.add("pause"); sc[2].classList.add("on"); $("#demo-t").textContent = T[2]; $("#demo-pp").textContent = "▶"; return; }
    suiv();
  })();
  /* ---------- simulateur de salaire alternance (barème légal) ---------- */
  var SMIC = 1867.02, SMIC_LE = "1er juin 2026";
  var GRILLE = { a: [27, 39, 55], b: [43, 51, 67], c: [53, 61, 78], d: [100, 100, 100] };
  function salCalc() {
    var age = +$("#sal-age").value || 20, an = +$("#sal-an").value || 1;
    var t = age < 18 ? "a" : age < 21 ? "b" : age < 26 ? "c" : "d", p = GRILLE[t][an - 1], brut = SMIC * p / 100;
    var eur = function (v) { return Math.round(v).toLocaleString("fr-FR") + " €"; };
    $("#sal-out").innerHTML = '<p class="sal-big"><b>' + eur(brut) + '</b> brut / mois</p><p class="sal-sub">' + p + " % du Smic · environ <b>" + eur(brut * 12) + "</b> sur l'année" +
      '</p><div class="sal-bars">' + [1, 2, 3].map(function (a) { var v = GRILLE[t][a - 1]; return '<span class="' + (a === an ? "on" : "") + '"><i style="height:' + v + '%"></i><em>' + a + "e année<br><b>" + eur(SMIC * v / 100) + "</b></em></span>"; }).join("") + "</div>" +
      '<p class="sal-note">C\'est le <b>minimum légal</b> en contrat d\'apprentissage (Smic du ' + SMIC_LE + "). L'entreprise peut payer plus, et ta convention collective peut prévoir mieux. Ton salaire d'apprenti n'est pas imposable jusqu'au Smic annuel. Le net dépend des cotisations.</p>";
  }
  /* ================= fonctions maison (tw-alt-plus) ================= */
  var API4 = API.replace("tw-alternance", "tw-alt-plus");
  function api4(action, body) {
    return fetch(API4 + "?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || "Erreur " + r.status); e.status = r.status; e.data = d; throw e; } return d; }); });
  }
  function devId() { if (!S.dev) { var a = new Uint8Array(16); crypto.getRandomValues(a); S.dev = Array.from(a, function (b) { return (b % 36).toString(36); }).join("") + Date.now().toString(36); store(); } return S.dev; }
  function xKm(a, b, c, d) { var r = Math.PI / 180, x = Math.pow(Math.sin((c - a) * r / 2), 2) + Math.cos(a * r) * Math.cos(c * r) * Math.pow(Math.sin((d - b) * r / 2), 2); return 12742 * Math.asin(Math.sqrt(x)); }

  /* --- statistiques anonymes : « répond à X % des élèves » --- */
  function statEvt(x, evt, j) {
    var sir = x && String(x.siren || x.siret || "").replace(/\D/g, "").slice(0, 9); if (!sir || sir.length !== 9) return;
    S.statSent = S.statSent || {}; var k = sir + evt; if (S.statSent[k]) return; S.statSent[k] = 1;
    api4("stat", { dev: devId(), siren: sir, evt: evt, jours: j }).catch(function () { delete S.statSent[k]; });
  }
  R.stats = {}; var statsDem = {};
  function chargeStats(l) {
    var sir = (l || []).map(function (x) { return String(x.siren || "").slice(0, 9); }).filter(function (x) { return x.length === 9 && !statsDem[x]; });
    if (!sir.length) return; sir.forEach(function (x) { statsDem[x] = 1; });
    api4("stats", { sirens: sir.slice(0, 200) }).then(function (d) { var n = 0; Object.keys(d.stats || {}).forEach(function (k) { R.stats[k] = d.stats[k]; n++; }); if (n) renderList(); }).catch(function () {});
  }

  /* --- offres publiées par les patrons --- */
  var offresDep = {};
  function chargeOffresTissa(dep) {
    var go = function (l) {
      if (!l.length) return;
      var vus = {}; R.items.forEach(function (x) { vus[keyOf(x)] = 1; });
      var ref = R.items.filter(function (x) { return x.lat && x.km != null; })[0];
      l.slice().reverse().forEach(function (o) {
        var x = { type: "offre", tissa: true, id: "to-" + o.id, siret: o.siret || "", siren: (o.siret || "").slice(0, 9), nom: o.entreprise, titre: o.metier + (o.contrat && o.contrat !== "alternance" ? " (" + o.contrat.toUpperCase() + ")" : " en alternance"),
          activite: "Offre publiée par l'entreprise", adresse: o.ville + (o.cp ? " (" + o.cp + ")" : ""), cp: o.cp || "", ville: o.ville, lat: o.lat, lon: o.lon,
          km: ref && o.lat ? Math.round(xKm(ref.lat, ref.lon, o.lat, o.lon) * 10) / 10 : null, description: o.description || "", debut: "", mail: o.email, site: o.site || "", apply: { phone: o.tel || "", url: "" }, groupe: false, dirigeant: null };
        if (!vus[keyOf(x)]) R.items.unshift(x);
      });
      renderList();
    };
    if (offresDep[dep]) { go(offresDep[dep]); return; }
    api4("offres", { dep: dep }).then(function (d) { offresDep[dep] = d.offres || []; go(offresDep[dep]); }).catch(function () {});
  }
  // admin : validation des offres
  async function offCharge() {
    var box = $("#adm-off"); box.innerHTML = '<p class="obj-t">Chargement…</p>';
    try {
      var d = await api4("admin_offres", { cjeton: S.compte.cj }), l = d.offres || [];
      box.innerHTML = l.length ? l.map(function (o) {
        return '<div class="ao"><b>' + esc(o.entreprise) + " · " + esc(o.metier) + '</b><span>' + esc([o.ville, o.contrat, o.debut].filter(Boolean).join(" · ")) + "</span>" +
          (o.description ? "<span>" + esc(o.description).slice(0, 400) + "</span>" : "") + "<span>✉️ " + esc(o.email) + (o.tel ? " · 📞 " + esc(o.tel) : "") + (o.siret ? " · SIRET " + esc(o.siret) : "") + "</span>" +
          '<span class="obj-t">' + (o.statut === "ok" ? "✅ En ligne" : "⏳ À vérifier") + " · reçue le " + esc(new Date(o.created_at).toLocaleDateString("fr-FR")) + "</span>" +
          '<div class="ao-a">' + (o.statut !== "ok" ? '<button type="button" data-ao="' + esc(o.id) + '" data-st="ok">✅ Mettre en ligne</button><button type="button" data-ao="' + esc(o.id) + '" data-st="refus">❌ Refuser</button>' : "") + '<button type="button" data-ao="' + esc(o.id) + '" data-st="supprimer">🗑️ Supprimer</button></div></div>';
      }).join("") : '<div class="empty"><b>Aucune offre</b>Les offres envoyées depuis tissaweb.fr/alternance/patron.html arrivent ici.</div>';
    } catch (e) { box.innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; }
  }
  $("#adm-off").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-ao]"); if (!b) return;
    if (b.dataset.st === "supprimer" && !confirm("Supprimer cette offre ?")) return;
    b.disabled = true;
    try { await api4("admin_offre", { cjeton: S.compte.cj, id: b.dataset.ao, statut: b.dataset.st }); offresDep = {}; offCharge(); } catch (er) { toast(er.message); b.disabled = false; }
  });

  // admin : écoles (demandes d'essai, packs, liens prof)
  var PKN = { essai: "Essai 30 j", classe: "Pack Classe", ecole: "Pack École", reseau: "Pack Réseau" };
  async function ecoCharge() {
    var box = $("#adm-eco"); box.innerHTML = '<p class="obj-t">Chargement…</p>';
    try {
      var d = await api4("admin_ecoles", { cjeton: S.compte.cj });
      var dem = (d.demandes || []).filter(function (x) { return x.statut === "nouvelle"; });
      var pr = (d.promos || []).filter(function (x) { return x.prof_code || x.pack; });
      var lib = (d.promos || []).filter(function (x) { return !x.prof_code && !x.pack; });
      box.innerHTML = '<p class="chk-g">Demandes d\'essai (' + dem.length + ")</p>" + (dem.length ? dem.map(function (x) {
        return '<div class="ao"><b>' + esc(x.ecole) + (x.ville ? " · " + esc(x.ville) : "") + "</b><span>" + esc(x.contact) + " · " + esc(x.email) + (x.tel ? " · " + esc(x.tel) : "") + "</span><span>" + esc([x.formation, x.nb_eleves ? x.nb_eleves + " élèves" : "", PKN[x.pack] || x.pack].filter(Boolean).join(" · ")) + "</span>" + (x.message ? "<span>« " + esc(x.message) + " »</span>" : "") +
          '<div class="ao-a"><button type="button" data-eco-go="' + esc(x.id) + '" data-nom="' + esc(((x.formation || "Classe") + " · " + x.ecole).slice(0, 60)) + '" data-ecole="' + esc(x.ecole) + '" data-mail="' + esc(x.email) + '">🚀 Créer la classe + essai 30 j</button></div></div>';
      }).join("") : '<p class="obj-t">Aucune nouvelle demande. La page : tissaweb.fr/alternance/ecoles.html</p>') +
        '<p class="chk-g">Classes avec un pack</p>' + (pr.length ? pr.map(function (x) {
          var lien = "https://tissaweb.fr/alternance/prof.html#" + x.prof_code;
          return '<div class="ao"><b>' + esc(x.nom) + "</b><span>" + (x.actif ? "✅ " + esc(PKN[x.pack] || x.pack) + " jusqu'au " + esc(new Date(x.pack_fin).toLocaleDateString("fr-FR")) : "⛔ Pas de pack actif") + " · " + x.membres + " élève" + (x.membres > 1 ? "s" : "") + "</span>" +
            "<span>Code élèves : <b>" + esc(x.code) + "</b>" + (x.prof_email ? " · prof : " + esc(x.prof_email) : "") + "</span>" + (x.prof_code ? '<span>Lien prof : <a href="' + esc(lien) + '" target="_blank" rel="noopener">' + esc(lien) + "</a></span>" : "") +
            '<div class="ao-a">' + ["essai", "classe", "ecole"].map(function (k) { return '<button type="button" data-eco-pk="' + k + '" data-code="' + esc(x.code) + '">' + (k === "essai" ? "Essai 30 j" : PKN[k] + " 1 an") + "</button>"; }).join("") + '<button type="button" data-eco-pk="aucun" data-code="' + esc(x.code) + '">Couper</button>' + (x.prof_code ? '<button type="button" data-eco-copy="' + esc(x.code) + "|" + esc(lien) + "|" + esc(x.nom) + '">📋 Copier le mail à envoyer</button>' : "") + "</div></div>";
        }).join("") : '<p class="obj-t">Aucune classe avec un pack.</p>') +
        (lib.length ? '<p class="chk-g">Promos créées par des élèves (sans pack)</p>' + lib.slice(0, 30).map(function (x) { return '<div class="ao"><span><b>' + esc(x.nom) + "</b> · code " + esc(x.code) + " · " + x.membres + ' élève(s)</span><div class="ao-a"><button type="button" data-eco-pk="essai" data-code="' + esc(x.code) + '">Offrir l\'essai 30 j</button></div></div>'; }).join("") : "");
    } catch (e) { box.innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; }
  }
  function mailProf(code, lien, nom) {
    return "Bonjour,\n\nVotre accès TissAlternance pour « " + nom + " » est prêt.\n\nVotre espace école (lien personnel, à ne pas partager) :\n" + lien + "\n\n1. Invitez vos élèves : collez leurs adresses mail dans l'espace école. Chacun reçoit un lien d'invitation personnel, et l'offre Pro est activée pour lui. La classe est réservée à vos élèves : personne ne peut la rejoindre sans invitation.\n\n2. Suivez la classe : vous y voyez qui a trouvé, qui est en entretien et qui a besoin d'un coup de pouce, avec un export Excel.\n\nLa présentation en vidéo : https://tissaweb.fr/alternance/presentation.html\n\nBonne journée,";
  }
  $("#adm-eco").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-eco-go],[data-eco-no],[data-eco-pk],[data-eco-copy]"); if (!b) return;
    if (b.dataset.ecoCopy) { var c = b.dataset.ecoCopy.split("|"); try { await navigator.clipboard.writeText(mailProf(c[0], c[1], c[2])); toast("Mail copié : colle-le dans un mail au prof"); } catch (x) { toast("Copie impossible"); } return; }
    b.disabled = true;
    try {
      if (b.dataset.ecoGo) { var r = await api4("admin_pack", { cjeton: S.compte.cj, nom: b.dataset.nom, ecole: b.dataset.ecole, pack: "essai", demande: b.dataset.ecoGo, prof_email: b.dataset.mail }); try { await navigator.clipboard.writeText(mailProf(r.promo.code, r.lien_prof, r.promo.nom)); toast("Classe créée ✓ Mail pour le prof copié"); } catch (x) { toast("Classe créée ✓ Code " + r.promo.code); } }
      else { await api4("admin_pack", { cjeton: S.compte.cj, promo: b.dataset.code, pack: b.dataset.ecoPk, jours: 365 }); toast(b.dataset.ecoPk === "aucun" ? "Pack coupé" : "Pack activé ✓"); }
      ecoCharge();
    } catch (er) { toast(er.message); b.disabled = false; }
  });

  /* --- fenêtres simples --- */
  var TC_Y = 0;
  function ouvre(id) { if (id === "cartes") setTimeout(function () { SON.fond(true); }, 0);
    if (id === "cartes" && !document.documentElement.classList.contains("tc-on")) { TC_Y = scrollY; document.documentElement.classList.add("tc-on"); }
    $("#" + id).hidden = false; document.body.style.overflow = "hidden"; }
  function ferme(id) { if (id === "cartes" && CURSUS) { location.href = CUR_RET || "https://cursus-pigier-dijon.netlify.app/"; return; } // Cursus : fermer le jeu = retour aux cours (sinon écran vide)
    $("#" + id).hidden = true; document.body.style.overflow = ""; if (id === "cartes") SON.fond(false);
    if (id === "cartes" && document.documentElement.classList.contains("tc-on")) { document.documentElement.classList.remove("tc-on"); scrollTo(0, TC_Y); } }
  $$("[data-x-close]").forEach(function (b) { b.addEventListener("click", function () { ferme(b.dataset.xClose); }); });

  /* --- Tissa qui grandit --- */
  var NIV = [[0, "Œuf de Tissa", "🥚"], [30, "Bébé Tissa", "🍼"], [80, "Tissa curieuse", "🔍"], [160, "Tissa tisseuse", "🧶"], [300, "Tissa chasseuse", "🎯"], [500, "Tissa pro", "💼"], [800, "Tissa légendaire", "👑"]];
  function compteurs() {
    var l = Object.keys(S.suivi || {}).map(function (k) { return S.suivi[k]; });
    return { cand: l.length, rel: l.filter(function (s) { return s.relance || s.statut === "relance"; }).length, ent: l.filter(function (s) { return s.statut === "entretien" || s.statut === "accepte"; }).length,
      ok: l.filter(function (s) { return s.statut === "accepte"; }).length, rep: l.filter(function (s) { return ["entretien", "accepte", "refus"].indexOf(s.statut) >= 0; }).length,
      visite: l.filter(function (s) { return s.via === "visite"; }).length, chk: Object.keys(S.chk || {}).length, likes: Object.keys(S.likes || {}).length };
  }
  function xp() { var c = compteurs(); return c.cand * 10 + c.rel * 5 + c.ent * 30 + c.ok * 150 + c.visite * 8 + c.chk * 5 + Math.min(c.likes, 30) + (S.cvMode ? 20 : 0) + (S.cvLien ? 15 : 0) + (S.promo ? 10 : 0); }
  function niveau() { var x = xp(), i = 0; while (i < NIV.length - 1 && x >= NIV[i + 1][0]) i++; return { i: i, x: x, n: NIV[i], suiv: NIV[i + 1] }; }
  function badges() {
    var c = compteurs();
    return [["📨", "Première candidature", c.cand >= 1], ["🔟", "10 candidatures", c.cand >= 10], ["🔁", "Première relance", c.rel >= 1], ["🚶", "CV déposé en vrai", c.visite >= 1],
      ["🔗", "CV en ligne", !!S.cvLien], ["🎤", "Premier entretien", c.ent >= 1], ["🎓", "Dans une promo", !!S.promo], ["🏆", "Contrat trouvé", c.ok >= 1]];
  }
  function renderTissa() {
    var v = niveau(), pc = v.suiv ? Math.round((v.x - v.n[0]) / (v.suiv[0] - v.n[0]) * 100) : 100;
    $("#s-tissa").innerHTML = '<div class="tl-av"><img src="/img/tissa.webp" alt="" width="84" height="55"><i aria-hidden="true">' + v.n[2] + '</i></div><div class="tl-t"><b>' + esc(v.n[1]) + "</b>" +
      '<div class="tl-bar"><i style="width:' + pc + '%"></i></div><small>' + v.x + " XP" + (v.suiv ? " · encore " + (v.suiv[0] - v.x) + " pour devenir " + esc(v.suiv[1]) : " · niveau max, respect 👑") + "</small>" +
      '<div class="tl-bd">' + badges().map(function (b) { return '<span class="' + (b[2] ? "on" : "") + '" title="' + esc(b[1]) + (b[2] ? " ✓" : " (à débloquer)") + '">' + b[0] + "</span>"; }).join("") + "</div></div>";
    if (S.niv != null && v.i > S.niv) toast("🎉 Tissa grandit : " + v.n[1] + " " + v.n[2]);
    if (S.niv !== v.i) { S.niv = v.i; store(); }
    try { cartesCheck(); } catch (e) {}
    try { packsMaj(); } catch (e) {}
  }

  /* --- Cartes Tissa : le jeu de cartes de ta recherche --- */
  var RAR = [
    { id: "commune", nom: "Commune", et: 1, txt: "Entreprise gardée" },
    { id: "peu", nom: "Peu commune", et: 2, txt: "Candidature envoyée" },
    { id: "rare", nom: "Rare", et: 3, txt: "Relance faite" },
    { id: "epique", nom: "Épique", et: 4, txt: "Entretien décroché" },
    { id: "legende", nom: "Légendaire", et: 5, txt: "Alternance trouvée" }];
  var TYPES = [[/inform|logiciel|program|numér|web|données|telecom|télécom/i, "💻", "Tech"], [/restau|bar\b|hôtel|hotel|traiteur|cuisine/i, "🍽️", "Saveur"], [/boulang|pâtiss|boucher|charcut|alimenta|épicer|primeur|fromag/i, "🥖", "Saveur"],
    [/coiff|beauté|esthét|parfum|bien-être/i, "💇", "Style"], [/vêtement|mode|bijou|chauss|maroquin/i, "👗", "Style"], [/banque|assurance|crédit|courtage/i, "🏦", "Finance"], [/compta|gestion|juridique|avocat|notaire|conseil/i, "📊", "Stratège"],
    [/immobil/i, "🏠", "Bâtisseur"], [/bâtiment|btp|construct|maçon|menuis|plomb|électri|chauff|charpent|travaux/i, "🏗️", "Bâtisseur"], [/automobile|garage|carross|moto|véhicule/i, "🚗", "Moteur"],
    [/transport|logisti|livraison|entrepos|fret|taxi/i, "🚚", "Moteur"], [/santé|pharma|médic|clinique|hôpital|optic|dentaire|infirm|kiné/i, "🩺", "Soin"], [/enfan|crèche|social|aide à domicile|ehpad|personnes/i, "🤝", "Soin"],
    [/industri|fabrication|usinage|métallur|mécanique|chimie|plasturg|production/i, "⚙️", "Forge"], [/agric|vitic|paysag|élevage|jardin|fleur/i, "🌿", "Nature"], [/sport|loisir|fitness|club/i, "🏆", "Énergie"],
    [/publicité|communication|marketing|design|graphi|audiovis|photo|édition|presse/i, "🎨", "Créatif"], [/commerce|magasin|vente|supermarch|boutique|distrib/i, "🛒", "Marchand"], [/enseign|formation|école/i, "🎓", "Savoir"]];
  function typeDe(x) { var t = (x.activite || "") + " " + (x.nom || ""); for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0].test(t)) return TYPES[i]; return [null, "🏢", "Entreprise"]; }
  function graine(k) { var h = 0; k = String(k || "x"); for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; }
  function tailleDe(x) { var m = String(x.effectif || "").replace(/\s/g, "").match(/(\d+)/g); return m ? Number(m[m.length - 1]) : (x.groupe ? 250 : 5); }
  function rangSuivi(s) { return !s ? 0 : s.statut === "accepte" ? 4 : s.statut === "entretien" ? 3 : (s.statut === "relance" || s.relance) ? 2 : 1; }
  function cartes() {
    var m = {}, l = [];
    Object.keys(S.likes || {}).forEach(function (k) { var x = S.likes[k] && S.likes[k].e; if (x) m[k] = { k: k, e: x, r: 0 }; });
    Object.keys(S.suivi || {}).forEach(function (k) { var s = S.suivi[k]; if (!s || !s.e) return; m[k] = { k: k, e: s.e, r: rangSuivi(s), refus: s.statut === "refus" }; });
    Object.keys(m).forEach(function (k) {
      var c = m[k], g = graine(k), t = tailleDe(c.e), ty = typeDe(c.e);
      c.ty = ty; c.boss = t >= 250 || !!c.e.groupe && t >= 100;
      c.atk = Math.min(99, 12 + Math.round(Math.log(t + 1) * 11) + g % 13);
      c.def = Math.max(10, Math.min(99, 95 - Math.round((c.e.km == null ? 25 : c.e.km) * 3) - (g >> 3) % 9));
      c.pv = 40 + c.r * 25 + g % 20;
      l.push(c);
    });
    return l.sort(function (a, b) { return b.r - a.r || (b.boss - a.boss) || b.atk - a.atk; });
  }
  function carteHtml(c, grande) {
    var R = RAR[c.r], e = c.e;
    return '<div class="tc tc-' + R.id + (c.boss ? " tc-boss" : "") + (c.refus ? " tc-refus" : "") + (grande ? " tc-xl" : "") + '" data-carte="' + esc(c.k) + '">' +
      '<div class="tc-h"><b>' + esc(nomCourt(e.nom || "").slice(0, 30)) + '</b><span class="tc-pv">' + c.pv + " PV</span></div>" +
      '<div class="tc-art"><span class="tc-emo">' + c.ty[1] + "</span>" + (c.boss ? '<span class="tc-bossb">👑 BOSS</span>' : "") + (c.refus ? '<span class="tc-ref">Forgée par un refus</span>' : "") + "</div>" +
      '<div class="tc-ty">Type ' + esc(c.ty[2]) + (e.ville ? " · " + esc(e.ville) : "") + "</div>" +
      '<div class="tc-st"><span>⚔️ <b>' + c.atk + "</b></span><span>🛡️ <b>" + c.def + "</b></span></div>" +
      '<div class="tc-f"><span>' + "★".repeat(R.et) + '</span><small>' + esc(R.nom) + "</small></div></div>";
  }
  function tissaCartes() {
    var v = niveau(), l = NIV.map(function (n, i) { return { nom: n[1], emo: n[2], on: v.i >= i, txt: i ? n[0] + " XP" : "Départ", niv: true }; });
    badges().forEach(function (b) { l.push({ nom: b[1], emo: b[0], on: !!b[2], txt: "Exploit", niv: false }); });
    return l;
  }
  function tissaHtml(t) {
    return '<div class="tc tc-tissa' + (t.on ? "" : " tc-lock") + '"><div class="tc-h"><b>' + (t.on ? esc(t.nom) : "???") + '</b></div><div class="tc-art"><img src="/img/tissa.webp" alt="" width="90" height="59" loading="lazy"><span class="tc-temo">' + (t.on ? t.emo : "🔒") + "</span></div>" +
      '<div class="tc-ty">' + (t.niv ? "Évolution de Tissa" : "Carte exploit") + '</div><div class="tc-f"><span>' + esc(t.on ? t.txt : "À débloquer") + "</span></div></div>";
  }
  var CARTE_F = "tout", CARTE_T = "boosters";
  function renderCartes() {
    var t = function (v, lb) { return '<button type="button" data-ct="' + v + '" aria-pressed="' + (CARTE_T === v) + '">' + lb + "</button>"; };
    var nb = nbBoost();
    var sc = $(".tc-tabs") ? $(".tc-tabs").scrollLeft : 0;
    $("#cartes-b").innerHTML = '<div class="tc-tabs" role="tablist">' + t("boosters", "🎴 Boosters" + (JEU.etat && JEU.etat.illimite ? " (∞)" : nb ? " (" + nb + ")" : "")) + (CURSUS ? t("events", "🎉 Événements") : "") + t("combat", "⚔️ Combat") + t("boutique", "🛒 Boutique") + t("encheres", "🔨 Enchères") + t("collection", "📚 Collection") + (CURSUS ? t("album", "📖 Album") : "") + t("vitrine", "🖼️ Vitrine") + t("echanges", "🔄 Échanges") + t("salon", "🌍 Salon") + t("messages", "💬 Messages" + (JEU.etat && JEU.etat.non_lus ? " (" + JEU.etat.non_lus + ")" : "")) + t("classement", "🏆 Classement") + t("entreprises", "🏢 Mes entreprises") + '</div><div id="cartes-c"></div>';
    if (CARTE_T === "boosters") renderBoosters(); else if (CARTE_T === "events") renderEvents(); else if (CARTE_T === "album") renderAlbum(); else if (CARTE_T === "vitrine") renderVitrine(); else if (CARTE_T === "collection") renderCollection(); else if (CARTE_T === "classement") renderClassement(); else if (CARTE_T === "echanges") renderEchanges(); else if (CARTE_T === "messages") renderMessages(); else if (CARTE_T === "boutique") renderBoutique(); else if (CARTE_T === "encheres") renderEncheres(); else if (CARTE_T === "salon") renderSalon(); else if (CARTE_T === "combat") renderCombat(); else renderMesEntreprises();
    var tb = $(".tc-tabs"); if (tb && !tb.dataset.wh) { tb.dataset.wh = 1; tb.addEventListener("wheel", function (ev) { if (tb.scrollWidth > tb.clientWidth && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) { tb.scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false }); }
    if (tb) { tb.scrollLeft = sc; var on = tb.querySelector('[aria-pressed="true"]'); if (on && (on.offsetLeft < tb.scrollLeft || on.offsetLeft + on.offsetWidth > tb.scrollLeft + tb.clientWidth)) tb.scrollLeft = on.offsetLeft - 16; }
  }
  function renderMesEntreprises() {
    var l = cartes(), t = tissaCartes(), n = [0, 0, 0, 0, 0];
    l.forEach(function (c) { n[c.r]++; });
    var tOn = t.filter(function (x) { return x.on; }).length, boss = l.filter(function (c) { return c.boss; }).length;
    var vis = l.filter(function (c) { return CARTE_F === "tout" || (CARTE_F === "boss" ? c.boss : RAR[c.r].id === CARTE_F); });
    var f = function (v, lb) { return '<button type="button" data-cf="' + v + '" aria-pressed="' + (CARTE_F === v) + '">' + lb + "</button>"; };
    $("#cartes-c").innerHTML = '<p class="obj-t">Chaque entreprise devient une carte. Plus tu avances avec elle, plus la carte monte : ♥ gardée, candidature, relance, entretien… et <b>Légendaire</b> quand tu décroches ton alternance. Les grosses boîtes sont des <b>👑 Boss</b>.</p>' +
      '<div class="tc-sum">' + RAR.map(function (R, i) { return '<span class="tc-pill tc-' + R.id + '"><b>' + n[i] + "</b> " + esc(R.nom) + "</span>"; }).join("") + '<span class="tc-pill"><b>' + boss + "</b> Boss 👑</span></div>" +
      '<div class="adm-f tc-filt">' + f("tout", "Toutes") + f("legende", "★5") + f("epique", "★4") + f("rare", "★3") + f("peu", "★2") + f("commune", "★1") + f("boss", "👑 Boss") + "</div>" +
      (vis.length ? '<div class="tc-grid">' + vis.map(function (c) { return carteHtml(c); }).join("") + "</div>"
        : '<div class="empty"><b>' + (l.length ? "Aucune carte ici pour l'instant" : "Ta collection est vide") + "</b>" + (l.length ? "Continue, ça vient !" : "Garde une entreprise avec ♥ ou envoie ta première candidature pour obtenir ta première carte.") + "</div>") +
      '<p class="chk-g">Cartes Tissa · ' + tOn + " / " + t.length + '</p><div class="tc-grid">' + t.map(tissaHtml).join("") + "</div>";
  }
  $("#s-cartes").addEventListener("click", function () { ouvreCartes(); });
  $("#cartes-b").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cf]"); if (b) { CARTE_F = b.dataset.cf; renderCartes(); return; }
    if ((b = e.target.closest("[data-ct]"))) { if (CURSUS && b.dataset.ct !== CARTE_T) { try { history.pushState({ tcb: 1, ct: b.dataset.ct }, "", location.pathname + location.search + "#cartes"); } catch (x) {} } CARTE_T = b.dataset.ct; renderCartes(); var sh = $("#cartes .sheet-in"); if (sh && !b.closest(".tc-tabs")) sh.scrollTop = 0; return; }
    if ((b = e.target.closest("[data-pk-open]"))) { ouvrePack(b.dataset.pkOpen, +(b.dataset.nb || 1)); return; }
    var c = e.target.closest(".tc[data-carte]"); if (c) { var x = cartes().filter(function (y) { return y.k === c.dataset.carte; })[0]; if (x) revele([{ c: x, vue: true }]); }
  });
  /* révélation d'une nouvelle carte (ou d'une carte qui monte) */
  var FILE = [];
  function cartesCheck() {
    var l = cartes(), vu = S.cartesVues;
    if (!vu) { S.cartesVues = {}; l.forEach(function (c) { S.cartesVues[c.k] = c.r; }); store(); return; }
    var neuf = [];
    l.forEach(function (c) { var av = vu[c.k]; if (av == null ? c.r >= 1 : c.r > av) neuf.push({ c: c, neuf: av == null }); vu[c.k] = Math.max(av == null ? -1 : av, c.r); });
    if (neuf.length) { store(); revele(neuf.sort(function (a, b) { return b.c.r - a.c.r; }).slice(0, 3)); }
  }
  function revele(l) {
    FILE = FILE.concat(l); if ($("#reveal") && !$("#reveal").hidden) return;
    suivante();
  }
  function revEl() {
    var el = $("#reveal"); if (el) return el;
    el = document.createElement("div"); el.id = "reveal"; el.className = "reveal"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.hidden = true; document.body.appendChild(el);
    el.addEventListener("click", function (e) { if (e.target.closest("[data-rv-ok]") || e.target === el) suivante(); if (e.target.closest("[data-rv-col]")) { el.hidden = true; FILE = []; ouvreCartes(false, "entreprises"); } });
    return el;
  }
  function suivante() {
    var o = FILE.shift(), el = $("#reveal");
    if (!o) { if (el) el.hidden = true; return; }
    if (!el) el = revEl();
    var R = RAR[o.c.r], titre = o.vue ? R.nom : !o.neuf ? (o.c.r >= 4 ? "🏆 Ta carte devient LÉGENDAIRE !" : "⬆️ Ta carte passe " + R.nom + " !") : (o.c.r >= 4 ? "🏆 Carte LÉGENDAIRE !" : o.c.r === 3 ? "✨ Carte Épique !" : "Nouvelle carte " + R.nom.toLowerCase() + " !");
    el.innerHTML = '<div class="rv-in"><p class="rv-k">' + esc(o.vue ? "Ta carte" : R.txt) + '</p><h3>' + esc(titre) + '</h3><div class="rv-flip"><div class="rv-dos"><img src="/img/tissa.webp" alt="" width="110" height="72"><b>TISSA</b></div><div class="rv-face">' + carteHtml(o.c, true) + "</div></div>" +
      '<div class="rv-a"><button type="button" class="btn btn-accent" data-rv-ok>' + (FILE.length ? "Carte suivante (" + FILE.length + ")" : "Trop bien") + '</button><button type="button" class="linklike" data-rv-col>Voir ma collection</button></div></div>';
    el.hidden = false; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    if (o.c.r >= 3 && navigator.vibrate) try { navigator.vibrate([30, 40, 60]); } catch (x) {}
  }

  /* --- Tissa Cards : boosters (tirés par le serveur), collection de 2 211 840 cartes, classement --- */
  var JEU = { etat: null, col: [], page: 0, fr: "", fs: "", fin: false, t: null, admin: false, cosmo: {} };
  var JR = ["Commune", "Rare", "Très rare", "Épique", "Légendaire", "Mythique"];
  // Cursus : la clé du compte est aussi gardée dans un cookie de secours (si le stockage du navigateur est vidé)
  function cookieCle(t) { if (!CURSUS) return ""; try { if (t) document.cookie = "twcj=" + t + "; max-age=31536000; path=/; SameSite=Lax; Secure"; var m = document.cookie.match(/(?:^|; )twcj=([A-Za-z0-9]{24,64})/); return m ? m[1] : ""; } catch (e) { return ""; } }
  if (CURSUS && !S.jeuTok && cookieCle()) { S.jeuTok = cookieCle(); store(); }
  function jeuTok() { if (!S.jeuTok) { S.jeuTok = Array.from(crypto.getRandomValues(new Uint8Array(24)), function (x) { return "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"[x % 56]; }).join(""); save(); } if (CURSUS && !jeuTok.c) { jeuTok.c = 1; cookieCle(S.jeuTok); } return S.jeuTok; }
  function api5(action, body) {
    return fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-jeu?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ token: jeuTok() }, CURSUS ? { monde: "cursus" } : S.compte && S.compte.cj ? { cjeton: S.compte.cj } : {}, body || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur " + r.status); return d; }); });
  }
  function jeuProfil() {
    var pr = (S.profil && S.profil.prenom) ? S.profil.prenom + " " + ((S.profil.nom || "").charAt(0) || "") : "";
    return api5("profil", { pseudo: pr.trim() }).then(function (d) { JEU.etat = d.etat; JEU.admin = !!d.admin; JEU.perso = d.perso || null; majPackBtn(); setTimeout(connexionJour, 1500); return d.etat; });
  }
  function nbBoost() { var e = JEU.etat; return e ? (JEU.admin ? Math.max(10, e.stock) : e.stock) + e.bonus + e.dore + (e.leg || 0) + (e.myth || 0) : 0; }
  function majPackBtn() {
    var e = JEU.etat, n = nbBoost(), el = $("#s-cartes-s");
    if (el) el.textContent = e ? (e.illimite ? "Boosters illimités 🎴" : n ? n + " booster" + (n > 1 ? "s" : "") + " à ouvrir 🎴" : "+1 booster " + dans(e.recharge)) + " · " + fmtN(e.uniques) + " cartes" : "1 booster gratuit toutes les 15 min · 2 millions de cartes à collectionner";
    var bt = $("#s-cartes"); if (bt) bt.classList.toggle("tool-dot", !!n);
    var ml = e ? e.non_lus || 0 : 0, tot = n + ml;
    var bg = $("#badge-cartes"); if (bg) { bg.hidden = !tot; bg.textContent = ml ? "💬" + (ml > 9 ? "9+" : ml) : (n > 99 ? "99+" : n); }
  }
  // le jeu a sa propre page plein écran, avec son adresse (#cartes) : le bouton retour du téléphone la ferme
  /* glisser à gauche / à droite pour changer d'onglet */
  var ONGLETS = ["boosters", "combat", "boutique", "encheres", "collection"].concat(CURSUS ? ["album"] : []).concat(["vitrine", "echanges", "salon", "messages", "classement", "entreprises"]);
  if (CURSUS) ONGLETS.pop();
  (function () {
    // le contenu suit le doigt, puis l'onglet suivant arrive du côté opposé
    var x0 = 0, y0 = 0, t0 = 0, etat = 0, dx = 0, c = null, zone = $("#cartes-b"), W = 1;
    function bloque(t) { return t.closest(".tc-tabs,input,textarea,select,.po-cards,.enc-f,.sal-chips,.jc-filt,[data-noswipe]"); }
    zone.addEventListener("touchstart", function (e) {
      etat = 0; if (e.touches.length !== 1 || bloque(e.target)) return;
      c = $("#cartes-c"); if (!c) return; etat = 1; dx = 0; W = c.offsetWidth || 360;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    zone.addEventListener("touchmove", function (e) {
      if (!etat) return; var t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
      if (etat === 1) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; if (Math.abs(my) > Math.abs(mx)) { etat = 0; return; } etat = 2; c.style.transition = "none"; c.style.willChange = "transform"; }
      var i = ONGLETS.indexOf(CARTE_T), bord = (mx > 0 && i <= 0) || (mx < 0 && i >= ONGLETS.length - 1);
      dx = bord ? mx * 0.25 : mx;
      c.style.transform = "translate3d(" + dx + "px,0,0)"; c.style.opacity = String(1 - Math.min(0.5, Math.abs(dx) / W * 0.7));
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function fin() {
      if (etat !== 2) { etat = 0; return; } etat = 0;
      var i = ONGLETS.indexOf(CARTE_T), v = Math.abs(dx) / Math.max(1, Date.now() - t0), n = i + (dx < 0 ? 1 : -1);
      var part = (Math.abs(dx) > W * 0.28 || (v > 0.45 && Math.abs(dx) > 40)) && n >= 0 && n < ONGLETS.length;
      c.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1), opacity .22s";
      if (!part) { c.style.transform = ""; c.style.opacity = ""; return; }
      var sens = dx < 0 ? -1 : 1;
      c.style.transform = "translate3d(" + (sens * W) + "px,0,0)"; c.style.opacity = "0";
      setTimeout(function () {
        CARTE_T = ONGLETS[n]; renderCartes();
        var si = $("#cartes .sheet-in"); if (si) si.scrollTop = 0;
        var nc = $("#cartes-c"); if (nc && nc.animate) nc.animate([{ transform: "translate3d(" + (-sens * W * 0.6) + "px,0,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
      }, 170);
    }
    zone.addEventListener("touchend", fin, { passive: true }); zone.addEventListener("touchcancel", fin, { passive: true });
  })();
  // musique : démarre au premier toucher si le navigateur l'a bloquée, se coupe quand l'appli passe en arrière-plan
  document.addEventListener("pointerdown", function () { if (!$("#cartes").hidden) SON.fond(true); }, { passive: true });
  document.addEventListener("visibilitychange", function () { if (document.hidden) SON.fond(false); else if (!$("#cartes").hidden) SON.fond(true); });
  function majSonBtn() { var b = $("#tc-son"); if (b) b.textContent = SON.on() ? "🔊" : "🔇"; }
  $("#tc-son").addEventListener("click", function () { SON.bascule(); majSonBtn(); });
  // 🔄 forcer la dernière version (vide le cache de l'appli et recharge)
  var majB = $("#tc-maj"); if (majB) { if (!CURSUS) majB.hidden = true; majB.addEventListener("click", function () {
    majB.textContent = "⏳"; majB.disabled = true;
    var fin = function () { location.replace(location.pathname + location.search.replace(/([?&])maj=\d+/, "$1").replace(/[?&]$/, "") + (location.search ? "&" : "?") + "maj=" + Date.now() + location.hash); };
    var p = [];
    try { if (window.caches) p.push(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); })); } catch (er) {}
    try { if (navigator.serviceWorker) p.push(navigator.serviceWorker.getRegistrations().then(function (r) { return Promise.all(r.map(function (x) { return x.update().catch(function () {}); })); })); } catch (er) {}
    Promise.all(p).then(fin, fin); setTimeout(fin, 2500);
  }); }
  /* --- qui est en ligne : le jeu signale sa présence toutes les 45 s tant qu'il est ouvert et visible --- */
  var ONL = { t: null, d: null };
  function onlApi() {
    return fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-enligne", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: jeuTok() }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur " + r.status); return d; }); });
  }
  function onlTxt(n) { return n + " joueur" + (n > 1 ? "s" : "") + " en ligne"; }
  function onlListe() {
    var p = $("#tc-onp"), d = ONL.d; if (!p || !d) return;
    p.innerHTML = '<b class="onl-t">🟢 ' + onlTxt(d.n) + '</b>' + (d.n <= 1 ? '<p class="onl-v">Personne d\'autre pour l\'instant. Reviens un peu plus tard 👋</p>' : "") +
      '<ul class="onl-l">' + d.joueurs.map(function (j) {
        var a = j.moi || !j.code ? "" : '<span class="onl-a"><button type="button" data-onl-msg="' + esc(j.code) + '" aria-label="Écrire à ' + esc(j.pseudo) + '">💬</button><button type="button" data-onl-ech="' + esc(j.code) + '" aria-label="Proposer un échange à ' + esc(j.pseudo) + '">🔄</button></span>';
        return '<li><span class="msg-av">' + esc((j.pseudo || "?").charAt(0).toUpperCase()) + '</span><span class="onl-n"><b>' + esc(j.moi ? "Toi" : j.pseudo) + "</b><small>" + fmtN(j.points) + " pts · " + fmtN(j.uniques) + " cartes</small></span>" + a + "</li>";
      }).join("") + "</ul>";
  }
  function onlMaj() {
    if ($("#cartes").hidden || document.hidden) return;
    onlApi().then(function (d) {
      ONL.d = d; var b = $("#tc-onl"); b.hidden = false; b.querySelector("b").textContent = d.n;
      if (!$("#tc-onp").hidden) onlListe();
      var s = $("#sal-onl"); if (s) { s.hidden = false; s.textContent = "🟢 " + onlTxt(d.n); }
    }).catch(function () { /* silencieux : le reste du jeu marche sans */ });
  }
  function onlDemarre() { clearInterval(ONL.t); onlMaj(); ONL.t = setInterval(function () { if ($("#cartes").hidden) { clearInterval(ONL.t); ONL.t = null; onlFerme(); return; } onlMaj(); }, 45000); }
  function onlFerme() { var p = $("#tc-onp"); if (p) p.hidden = true; var b = $("#tc-onl"); if (b) b.setAttribute("aria-expanded", "false"); }
  function onlOuvre() { if (!ONL.d) return; onlListe(); $("#tc-onp").hidden = false; $("#tc-onl").setAttribute("aria-expanded", "true"); }
  $("#tc-onl").addEventListener("click", function (e) { e.stopPropagation(); if ($("#tc-onp").hidden) onlOuvre(); else onlFerme(); });
  $("#tc-onp").addEventListener("click", function (e) {
    e.stopPropagation(); var b;
    if ((b = e.target.closest("[data-onl-msg]"))) { onlFerme(); ouvreMsg(b.dataset.onlMsg); return; }
    if ((b = e.target.closest("[data-onl-ech]"))) { var c = b.dataset.onlEch; onlFerme(); CARTE_T = "echanges"; renderCartes(); echAmi(c).catch(function (er) { toast(er.message); }); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("#tc-onp,#tc-onl")) onlFerme(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !$("#cartes").hidden) onlMaj(); });
  function ouvreCartes(sansHisto, onglet) {
    if (sansJeux()) { if (location.hash === "#cartes") history.replaceState({ pg: PAGE }, "", location.pathname + location.search); return; }
    if (onglet) CARTE_T = onglet; else if (!sansHisto) CARTE_T = "boosters";
    renderCartes(); ouvre("cartes"); majSonBtn(); CNT("alt_cartes_ouv"); onlDemarre();
    if (!sansHisto && location.hash !== "#cartes") history.pushState({ pg: PAGE, cartes: 1 }, "", location.pathname + location.search + "#cartes");
  }
  function fermeCartes() { if (location.hash === "#cartes" && history.state && history.state.cartes) history.back(); else { ferme("cartes"); if (location.hash === "#cartes") history.replaceState({ pg: PAGE }, "", location.pathname + location.search + (PH[PAGE] || "")); } }
  addEventListener("popstate", function () { if (CURSUS && location.hash !== "#cartes") { location.replace(CUR_RET || "https://cursus-pigier-dijon.netlify.app/"); return; } // Cursus : la flèche retour du téléphone ramène aux cours (sinon écran blanc)
    if (location.hash !== "#cartes" && !$("#cartes").hidden) ferme("cartes"); else if (location.hash === "#cartes" && $("#cartes").hidden) ouvreCartes(true); });
  $$('[data-x-close="cartes"]').forEach(function (b) { b.addEventListener("click", function (e) { e.stopImmediatePropagation(); if (CURSUS) { e.preventDefault(); location.href = CUR_RET || "https://cursus-pigier-dijon.netlify.app/"; return; } fermeCartes(); }, true); });
  if (location.hash === "#cartes") setTimeout(function () { ouvreCartes(true); }, 300);
  $("#t-cartes").addEventListener("click", function () { ouvreCartes(); });
  /* TissAlternance : les cartes restent un bonus discret (pas d'annonce plein écran) */
  if (!CURSUS) {
    document.body.classList.add("tw-sobre");
    var tcN = Array.prototype.find.call($("#t-cartes").childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); });
    if (tcN) tcN.textContent = "Bonus "; $("#t-cartes").setAttribute("aria-label", "Bonus : tes boosters Tissa Cards");
    var br = $("#bonus-row"); if (br) { br.hidden = false; br.addEventListener("click", function () { CNT("alt_bonus_row"); ouvreCartes(); }); }
  }
  /* annonce une seule fois */
  setTimeout(function () {
    if (!CURSUS || S.vuCartes || window.__twAuto || !$("#compte").hidden || ($("#reveal") && !$("#reveal").hidden)) return;
    var ouverte = $$(".sheet").some(function (x) { return !x.hidden; }); if (ouverte) return;
    S.vuCartes = 1; store();
    var el = document.createElement("div"); el.className = "annonce"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "an-t");
    el.innerHTML = '<div class="an-in"><button type="button" class="x" data-an-x aria-label="Fermer">✕</button><span class="an-new">NOUVEAU</span>' +
      '<div class="an-bst"><div class="bst bst-stock"><span class="bst-top">' + (CURSUS ? "CURSUS CARDS" : "TISSA CARDS") + '</span>' + (CURSUS ? '<span class="bst-logo" style="--w:90px">🎓</span>' : '<img src="/img/tissa.webp" alt="" width="90" height="59">') + '<b>×10</b></div></div>' +
      '<h3 id="an-t">Les Tissa Cards sont là ! 🎴</h3><p>Plus de <b>2 millions de cartes</b> à collectionner : tous les métiers jusqu\'au <b>PDG</b>, de la Clio à la <b>Rolls-Royce</b>, en Holo, Or, Diamant ou Cosmique.</p>' +
      '<ul><li>🎁 <b>1 booster gratuit toutes les 15 min</b></li><li>📨 Chaque candidature envoyée = 1 booster en plus</li><li>🏆 Un classement pour devenir n°1</li></ul>' +
      '<button type="button" class="btn btn-accent btn-wide" data-an-go>Ouvrir mes 10 boosters gratuits</button><button type="button" class="linklike" data-an-x>Plus tard (bouton « Cartes » en bas)</button></div>';
    document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add("on"); });
    el.addEventListener("click", function (e) {
      if (e.target.closest("[data-an-go]")) { el.remove(); ouvreCartes(); return; }
      if (e.target.closest("[data-an-x]") || e.target === el) el.remove();
    });
  }, 3500);
  function fmtN(n) { return Number(n || 0).toLocaleString("fr-FR"); }
  function dans(iso) {
    if (!iso) return "bientôt"; var ms = Date.parse(iso) - Date.now(); if (ms <= 0) return "maintenant";
    var h = Math.floor(ms / 3600000), m = Math.ceil((ms % 3600000) / 60000); if (m === 60) { h++; m = 0; }
    return "dans " + (h ? h + " h " : "") + (h && m < 10 ? "0" : "") + m + " min";
  }
  // gains : candidatures, relances, entretiens, alternance trouvée, compte
  function packsMaj() {
    var c = compteurs(), z = S.jeuCpt;
    if (!z) { S.jeuCpt = { cand: c.cand, rel: c.rel, ent: c.ent, ok: c.ok, compte: !!S.compte }; store(); return; }
    var n = 0, g = 0;
    if (c.cand > z.cand) n += c.cand - z.cand; if (c.rel > z.rel) n += c.rel - z.rel;
    if (c.ent > z.ent) g += c.ent - z.ent; if (c.ok > z.ok) g += 3 * (c.ok - z.ok);
    if (S.compte && !z.compte) n += 2;
    z.cand = Math.max(z.cand, c.cand); z.rel = Math.max(z.rel, c.rel); z.ent = Math.max(z.ent, c.ent); z.ok = Math.max(z.ok, c.ok); z.compte = z.compte || !!S.compte; store();
    if (sansJeux()) return;
    if (n) api5("bonus", { type: "normal", n: n }).then(function (d) { JEU.etat = d.etat; majPackBtn(); if (d.ajoutes) setTimeout(function () { toast("🎴 +" + d.ajoutes + " booster" + (d.ajoutes > 1 ? "s" : "") + " gagné" + (d.ajoutes > 1 ? "s" : "") + " !"); }, 1200); }).catch(function () {});
    if (g) api5("bonus", { type: "dore", n: g }).then(function (d) { JEU.etat = d.etat; majPackBtn(); if (d.ajoutes) setTimeout(function () { toast("🌟 +" + d.ajoutes + " booster" + (d.ajoutes > 1 ? "s" : "") + " doré" + (d.ajoutes > 1 ? "s" : "") + " !"); }, 1600); }).catch(function () {});
  }
  /* une carte */
  // Cursus : carte façon jeu de cartes à collectionner (cadre, type, attaques, faiblesse, illustration)
  var TG_TY = [["Feu", "🔥", "Flamme express", "Fournaise"], ["Plante", "🌿", "Racine solide", "Tempête de feuilles"], ["Foudre", "⚡", "Décharge", "Orage total"], ["Eau", "💧", "Vague froide", "Raz-de-marée"]];
  function jcTcg(c, opt) {
    var t = TG_TY[c.s % 4], fb = TG_TY[(c.s + 3) % 4], sp = Math.round(c.atk * 1.8);
    return '<div class="jc tcg jr' + c.r + " je" + c.e + " tg-t" + (c.s % 4) + (c.n === 159 && !c.cosmique && c.img ? " tg-alt" : "") + (c.cosmique ? " jc-cosmo" : "") + (c.ultime ? " tg-ult" : "") + (c.eternelle ? " tg-eter" : "") + (opt.xl ? " jc-xl" : "") + (opt.sel ? " jc-sel" : "") + '" data-jc="' + c.id + '">' +
      '<div class="tg-in">' +
      '<div class="tg-top"><span class="tg-sub">' + esc(c.secteur) + '</span><b class="tg-nom">' + esc(c.metier) + '</b><span class="tg-pv"><small>PV</small>' + c.pv + '<i>' + t[1] + "</i></span></div>" +
      '<div class="tg-art">' + (c.img ? '<img class="jc-photo" src="' + c.img + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '<span class="tg-emo">' + c.emo + "</span>") + '<i class="tg-holo"></i>' +
      (opt.n > 1 ? '<span class="tc-x">×' + opt.n + "</span>" : "") + (opt.neuf ? '<span class="po-new">NOUVEAU</span>' : "") + (c.cosmique && !c.speciale ? '<span class="jc-cnum">' + (opt.cosmo ? "N° " + opt.cosmo + " / 50" : "1 sur 50") + "</span>" : "") + "</div>" +
      '<div class="tg-bar">' + esc(c.edition) + (c.eternelle ? " · ♾️ 1 SEULE AU MONDE" : c.ultime ? " · ULTIME" : " · série " + String(c.serie).padStart(3, "0") + "/160") + "</div>" +
      '<div class="tg-box">' +
      '<div class="tg-atk"><span class="tg-cost">' + t[1] + '</span><b>' + t[2] + '</b><em>' + c.atk + "</em></div>" +
      '<div class="tg-atk"><span class="tg-cost">' + t[1] + t[1] + '</span><b>' + t[3] + '</b><em>' + sp + "</em></div>" +
      '<div class="tg-def">🛡️ Défense <b>' + c.def + "</b></div>" +
      "</div>" +
      '<div class="tg-bas"><span>faiblesse ' + fb[1] + '</span><span class="tg-rs">' + (c.eternelle ? "♾️" : c.ultime ? "👑" : c.cosmique ? "🌌" : "★".repeat(c.r + 1)) + " " + esc(c.rarete) + "</span></div>" +
      (opt.xl ? '<div class="tg-num">N° ' + fmtN(c.id) + " / " + fmtN(TC.total()) + (c.cosmique && !c.speciale ? " · seulement 50 Cosmiques" : "") + "</div>" : "") +
      "</div></div>";
  }
  function jc(id, opt) {
    var c = TC.carte(id); if (!c) return "";
    opt = opt || {};
    if (CURSUS && (!c.speciale || c.ultime || c.eternelle)) return jcTcg(c, opt);
    return '<div class="jc jr' + c.r + " je" + c.e + (c.cosmique ? " jc-cosmo" : "") + (c.perso ? " jc-perso" : "") + (opt.xl ? " jc-xl" : "") + (opt.sel ? " jc-sel" : "") + (CURSUS && !c.speciale ? " jv" + (c.n % 8) : "") + '" data-jc="' + c.id + '" style="--h:' + (c.s * 15 + c.k * 3) % 360 + '">' +
      '<div class="jc-h"><b>' + esc(c.metier) + '</b><span class="jc-pv"><small>PV</small>' + c.pv + "</span></div>" +
      '<div class="jc-art"><span class="jc-bokeh"></span><span class="jc-sol"></span><span class="jc-halo"></span><span class="jc-ombre"></span>' + (c.ville ? '<span class="jc-ville">🎤 ' + esc(c.ville) + '</span>' : '') + (c.img ? '<img class="jc-photo" src="' + c.img + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"' + (c.imgCr ? ' title="Photo : ' + esc(c.imgCr) + '"' : "") + ">" : '<span class="jc-emo">' + c.emo + '</span><span class="jc-refl" aria-hidden="true">' + c.emo + "</span>") + (c.e === 7 ? '<img class="jc-sig" src="/img/tissa.webp" alt="" width="46" height="30"><i class="jc-sigt">' + (CURSUS ? "Cursus" : "Tissa") + '</i>' : "") +
      '<span class="jc-mod">' + esc(c.modele) + "</span>" + (opt.n > 1 ? '<span class="tc-x">×' + opt.n + "</span>" : "") + (opt.neuf ? '<span class="po-new">NOUVEAU</span>' : "") + (c.cosmique && !c.speciale ? '<span class="jc-cnum">' + (opt.cosmo ? "N° " + opt.cosmo + " / 10" : "1 sur 10") + "</span>" : "") + "</div>" +
      '<div class="jc-ty">' + esc(c.secteur) + " · " + esc(c.edition) + (CURSUS && !c.speciale ? " · " + ["Classique", "Rétro", "Noir & blanc", "Néon", "Pop art", "Nuit", "Zoom", "Miroir"][c.n % 8] : "") + "</div>" +
      '<div class="jc-st"><span><i>⚔️</i><b>' + c.atk + '</b><small>ATQ</small></span><span><i>🛡️</i><b>' + c.def + "</b><small>DÉF</small></span></div>" +
      '<div class="jc-f"><span class="jc-rs">' + (c.cosmique ? "🌌" : "★".repeat(c.r + 1)) + "</span><small>" + esc(c.rarete) + '</small><span class="jc-se">' + String(c.serie).padStart(3, "0") + "/160</span></div>" +
      (opt.xl && c.cosmique && !c.speciale ? '<div class="jc-num">🌌 Seulement 50 Cosmiques existent dans tout le jeu</div>' : "") + (opt.xl ? '<div class="jc-num">N° ' + fmtN(c.id) + " / " + fmtN(TC.total()) + "</div>" : "") + "</div>";
  }
  // Cursus : 5 € pour le premier de la classe qui tire une Cosmique (prime versée à la main par Hugo)
  var PRIME = null, PRIME_T = 0;
  function primeHtml() {
    if (Date.now() - PRIME_T > 20000) { PRIME_T = Date.now(); fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-cursus-prime", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: jeuTok() }) }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return; var avant = PRIME && PRIME.gagnant; PRIME = d; var el = $("#prime"); if (el) el.innerHTML = primeHtml();
      if (!avant && d.gagnant && d.gagnant.moi) { toast("🏆 Tu es le premier à tirer une Cosmique : tu gagnes 5 € ! Va voir Hugo 💶"); try { confettis(); } catch (e) {} }
    }).catch(function () {}); }
    var g = PRIME && PRIME.gagnant, m = (PRIME && PRIME.montant) || 5;
    return primeCosmo(g, m) + primeUltime(PRIME && PRIME.ultime);
  }
  function primeUltime(U) {
    U = U || {}; var g = U.gagnant;
    if (g) return '<div class="prime-2"><b>👑 ' + (g.moi ? "C'est toi qui as LA carte ultime !" : esc(g.pseudo) + " a LA carte ultime") + "</b><small>" + (g.moi ? "Elle est à toi pour toujours, bravo ! 🎉" : "Elle est visible dans la Vitrine.") + "</small></div>";
    return '<div class="prime-2 prime-ult"><div class="prime-ult-c" data-jc-voir="' + ULTIME + '">' + jc(ULTIME, {}) + '</div><div><b>👑 LA carte ultime : une seule pour toute la classe</b><small>1 chance sur 200 millions par carte, ou 5 éclats 💎 à trouver dans les packs ultimes (1 chance sur 80). Touche-la pour la voir en grand.</small></div></div>';
  }
  function primeMyth(M) {
    M = M || { montant: 10, objectif: 10, moi: 0, top: [] };
    var g = M.gagnant;
    if (g) return '<div class="prime-2"><b>🏆 ' + (g.moi ? "Bravo, tu as les " + M.objectif + " Mythiques !" : esc(g.pseudo) + " a gagné les " + M.montant + " €") + "</b><small>" + (g.moi ? "Va voir Hugo pour tes " + M.montant + " € 💶" : "Défi des " + M.objectif + " Mythiques terminé.") + "</small></div>";
    var pr = Math.min(100, (M.moi || 0) / M.objectif * 100);
    return '<div class="prime-2"><b>💗 ' + M.montant + " € pour le premier à " + M.objectif + " Mythiques différentes</b><small>Seules les Mythiques tirées depuis le lancement du défi comptent. Toi : <b>" + (M.moi || 0) + " / " + M.objectif + "</b>" +
      (M.top && M.top.length ? " · En tête : " + M.top.map(function (x) { return esc(x.pseudo) + " (" + x.n + ")"; }).join(", ") : "") + '</small><div class="tl-bar"><i style="width:' + pr + '%"></i></div></div>';
  }
  function primeCosmo(g, m) {
    if (g) return '<b>🏆 ' + (g.moi ? "Bravo, c'est toi !" : esc(g.pseudo) + " a gagné les " + m + " €") + "</b><small>" + (g.moi ? "Tu as tiré la première Cosmique de la classe : va voir Hugo pour tes " + m + " € 💶" : "Première Cosmique de la classe tirée. Le défi est terminé, merci d'avoir joué !") + "</small>";
    return "<b>💶 " + m + " € pour le premier qui tire une Cosmique 🌌</b><small>Le premier de la classe qui tombe sur une carte Cosmique gagne " + m + " € par virement. Les boosters sont gratuits et illimités : à toi de jouer !</small>";
  }
  // Cursus : chaque booster est un objet de la vie d'étudiant / d'entreprise
  var PK_TH = { stock: ["", "BOOSTER"], bonus: ["", "BOOSTER BONUS"], dore: ["", "BOOSTER DORÉ"], leg: ["", "BOOSTER LÉGENDAIRE"], myth: ["", "BOOSTER MYTHIQUE"] };
  function pkCorps(type, lbl, sous, n, infini) { var th = PK_TH[type] || PK_TH.stock;
    return (n != null ? '<span class="bst-n">' + (infini ? "∞" : "×" + n) + "</span>" : "") + '<span class="pk-nom">' + (pkCorps.nom || th[1]) + '</span><span class="pk-sous">' + (sous || lbl || "") + '</span><span class="pk-dents" aria-hidden="true"></span>'; }
  function booster(type, n, lbl, sous, infini) {
    if (CURSUS) return '<div class="bst-w"><button type="button" class="bst pk pk-' + type + " bst-" + type + (n ? "" : " bst-vide") + '" data-pk-open="' + type + '"' + (n ? "" : " disabled") + ">" + pkCorps(type, lbl, sous, n, infini) + "</button>" +
      (n > 1 ? '<button type="button" class="btn btn-ghost bst-all" data-pk-open="' + type + '" data-nb="' + Math.min(10, n) + '">Ouvrir les ' + Math.min(10, n) + " d'un coup</button>" : "") + "</div>";
    return '<div class="bst-w"><button type="button" class="bst bst-' + type + (n ? "" : " bst-vide") + '" data-pk-open="' + type + '"' + (n ? "" : " disabled") + ">" +
      '<span class="bst-n">' + (infini ? "∞" : "×" + n) + '</span><span class="bst-top">' + (CURSUS ? "CURSUS CARDS" : "TISSA CARDS") + '</span>' + (CURSUS ? '<span class="bst-logo" style="--w:108px">🎓</span>' : '<img src="/img/tissa.webp" alt="" width="108" height="71">') + '<span class="bst-emo">' + BST_EMO + '</span><b>' + lbl + "</b><small>" + sous + "</small></button>" +
      (n > 1 ? '<button type="button" class="btn btn-ghost bst-all" data-pk-open="' + type + '" data-nb="' + Math.min(10, n) + '">Ouvrir les ' + Math.min(10, n) + " d'un coup</button>" : "") + "</div>";
  }
  // Cursus : la Cosmique ne tombe plus entière, seulement en 5 morceaux à réunir
  // Cursus : la Cosmique ne tombe plus entière, elle est déchirée en 5 morceaux à recoller (chaque morceau ne s'obtient qu'une fois)
  var DECHIR = [
    "0% 0%,52% 0%,47% 9%,54% 18%,48% 27%,50% 36%,40% 32%,30% 38%,20% 31%,10% 37%,0% 33%",
    "52% 0%,100% 0%,100% 34%,90% 38%,80% 33%,70% 37%,60% 30%,50% 36%,48% 27%,54% 18%,47% 9%",
    "0% 33%,10% 37%,20% 31%,30% 38%,40% 32%,50% 36%,60% 30%,70% 37%,80% 33%,90% 38%,100% 34%,100% 67%,90% 70%,80% 65%,70% 72%,60% 66%,50% 69%,40% 64%,30% 70%,20% 65%,10% 71%,0% 66%",
    "0% 66%,10% 71%,20% 65%,30% 70%,40% 64%,45% 74%,38% 82%,46% 91%,41% 100%,0% 100%",
    "40% 64%,50% 69%,60% 66%,70% 72%,80% 65%,90% 70%,100% 67%,100% 100%,41% 100%,46% 91%,38% 82%,45% 74%"];
  var DECAL = [[-7, -6, -4], [7, -6, 4], [0, 0, 0], [-7, 7, 3], [7, 7, -3]];
  /* animation quand on trouve un nouveau morceau : il arrive en tournoyant et se colle à sa place dans la carte */
  /* mini classement (total de points gagnés) sur la page des boosters */
  function majBcl() {
    if (!CURSUS || majBcl.t && Date.now() - majBcl.t < 20000) return; majBcl.t = Date.now();
    plusApi("ev2").then(function (d) {
      var l = ((d.stats || {}).totaux || []).map(function (x) { return { p: x.p, t: Number(x.total), moi: x.moi }; }).sort(function (a, b) { return b.t - a.t; });
      var mi = l.findIndex(function (x) { return x.moi; }), aff = l.slice(0, 5); if (mi >= 5) aff.push(l[mi]);
      if (mi >= 0) { JEU.ptsTot = l[mi].t; var bt = $("#bst-tot"); if (bt) bt.textContent = fmtN(Math.max(JEU.ptsTot, (JEU.etat && JEU.etat.points) || 0)); }
      JEU.bcl = '<div class="bcl-h"><b>💰 Classement · total gagné</b><button type="button" data-ct="classement">Tout voir ›</button></div>' + aff.map(function (x) { var i = l.indexOf(x); return '<div class="bcl-l' + (x.moi ? " moi" : "") + '"><span>' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : "#" + (i + 1)) + "</span><b>" + esc(x.p) + (x.moi ? " (toi)" : "") + "</b><em>" + fmtN(x.t) + "</em></div>"; }).join("");
      var b = $("#bcl"); if (b) b.innerHTML = JEU.bcl;
    }).catch(function () { var b = $("#bcl"); if (b && !JEU.bcl) b.remove(); });
  }
  function morcCarte(k, xl) { var face = '<span class="dc-face"><em>🌌 COSMIQUE</em><i>?</i><small>N° ? / 50</small></span>'; var cc = [[25, 18], [75, 18], [50, 51], [22, 83], [74, 83]][k - 1]; return '<div class="mc-c' + (xl ? " xl" : "") + '"><span class="mc-p"><span class="dc-i" style="--cx:' + cc[0] + '%;--cy:' + cc[1] + '%;clip-path:polygon(' + DECHIR[k - 1] + ')">' + face + '</span></span><b class="mc-n">🧩 MORCEAU N°' + k + "</b></div>"; }
  function morcFx(nv, m) {
    var po = $("#packo"); if (po && !po.hidden) { setTimeout(function () { morcFx(nv, m); }, 600); return; }
    m = (m || JEU.cri || [0, 0, 0, 0, 0]).slice(); var nb = m.filter(function (n) { return n > 0; }).length;
    var face = '<span class="dc-face"><em>🌌 COSMIQUE</em><i>?</i><small>N° ? / 50</small></span>';
    var ov = document.createElement("div"); ov.id = "tc-morc";
    ov.innerHTML = '<p class="mf-k">🧩 NOUVEAU MORCEAU</p><p class="mf-t">Morceau n°' + nv.join(" et n°") + " de la Cosmique</p>" +
      '<div class="mf-carte">' + m.map(function (n, i) { var neuf = nv.indexOf(i + 1) >= 0; return '<span class="mf-p' + (n && !neuf ? " a" : "") + (neuf ? " neuf" : "") + '" style="--o:' + i + '"><span class="dc-i" style="clip-path:polygon(' + DECHIR[i] + ')">' + face + "</span></span>"; }).join("") + '<i class="mf-flash"></i></div>' +
      '<p class="mf-n">' + nb + " / 5 morceaux" + (nb >= 5 ? " · tu peux recoller ta Cosmique ! ✨" : "") + '</p><button type="button" class="btn btn-accent">Super !</button>';
    document.body.appendChild(ov); try { SON.apparait(); navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (x) {}
    setTimeout(function () { ov.classList.add("pose"); try { SON.coup(true); } catch (x) {} }, 1500);
    setTimeout(function () { ov.classList.add("fin"); try { if (nb >= 5) { confettis(); SON.victoire(); } } catch (x) {} }, 1900);
    ov.addEventListener("click", function (e) { if (e.target.closest("button") || ov.classList.contains("fin")) { ov.remove(); if (CARTE_T === "boosters" && !$("#cartes").hidden) renderCartes(); } });
  }
  function morceauxHtml(m) {
    JEU.cri = m.slice();
    var ok = m.every(function (n) { return n > 0; }), nb = m.filter(function (n) { return n > 0; }).length;
    var face = '<span class="dc-face"><em>🌌 COSMIQUE</em><i>?</i><small>N° ? / 50</small></span>';
    return '<div class="morc dech' + (ok ? " morc-ok" : "") + '"><b>🌌 Cosmique déchirée</b><small>Les Cosmiques ne tombent plus entières : elles sont <b>déchirées en 5 morceaux</b>. Trouve chaque morceau dans tes boosters, puis recolle la carte. Chaque morceau ne s\'obtient qu\'<b>une seule fois</b>. Le n°1 tombe souvent, le n°5 presque jamais. 50 Cosmiques dans tout le jeu !</small>' +
      '<div class="dc-zone"><div class="dc-carte">' + m.map(function (n, i) { var d = DECAL[i]; return '<span class="dc-p' + (n ? " a" : "") + '" style="--x:' + d[0] + 'px;--y:' + d[1] + 'px;--r:' + d[2] + 'deg;--d:' + (i * -0.7) + 's"><span class="dc-i" style="clip-path:polygon(' + DECHIR[i] + ')">' + face + '</span><b class="dc-n" style="' + ["left:22%;top:15%", "left:76%;top:15%", "left:50%;top:51%", "left:20%;top:84%", "left:74%;top:84%"][i] + '">' + (n ? "✓" : (i + 1)) + "</b></span>"; }).join("") + "</div></div>" +
      (ok ? '<button type="button" class="btn btn-accent btn-wide" data-assembler>✨ Recoller la Cosmique</button>' : '<p class="morc-k">' + nb + " / 5 morceaux</p>") + "</div>";
  }
  // Cursus : pack ultime (payé en pièces) avec 1 chance sur 80 d'un éclat ; 10 éclats = la carte ultime
  function ultimeHtml(e) {
    var n = e.eclats || 0, max = e.eclats_max || 10, prix = e.prix_ultime || 100000, peut = (e.points || 0) >= prix;
    return '<div class="pult"><div class="pult-h"><span>👑</span><div><b>PACK ULTIME · ' + fmtN(prix) + ' points</b><small>Payé avec tes <b>points de score</b> (tu redescends au classement). 5 grosses cartes (1 Légendaire garantie) et <b>1 chance sur ' + (e.chance_eclat || 80) + '</b> d\'un <b>éclat de la carte ultime</b> 💎. Réunis ' + max + " éclats pour forger LA carte ultime avant tout le monde.</small></div></div>" +
      '<div class="pult-e">' + Array.apply(null, Array(max)).map(function (_, i) { return '<i class="' + (i < n ? "a" : "") + '" style="animation-delay:' + (i * 0.25) + 's">💎</i>'; }).join("") + "</div>" +
      '<p class="morc-k">' + n + " / " + max + " éclats · tu as " + fmtN(e.points || 0) + " points</p>" +
      (n >= max ? '<button type="button" class="btn btn-accent btn-wide" data-forger>👑 Forger la carte ultime</button>' : '<button type="button" class="btn btn-accent btn-wide" data-pk-ultime' + (peut ? "" : " disabled") + ">" + (peut ? "Ouvrir ×1 (−" + fmtN(prix) + " points)" : "Pas assez de points : il t'en faut " + fmtN(prix)) + "</button>" + ((e.points || 0) >= prix * 10 ? '<button type="button" class="btn btn-accent btn-wide" data-pk-ultime="10" style="margin-top:8px">⚡ Ouvrir ×10 (−' + fmtN(prix * 10) + " points)</button>" : "")) + (JEU.admin ? '<p class="morc-k">Compte admin : tu peux ouvrir le pack, mais sans éclat (la carte ultime reste pour la classe).</p>' : "") + "</div>";
  }
  function ouvrePackUltime(nb) {
    nb = nb > 1 ? 10 : 1;
    ouvrePack("myth", 1, function () { return api5("pack_ultime", { nb: nb }).then(function (d) { toast("👑 −" + fmtN(d.depense || d.etat.prix_ultime || 100000) + " points · il te reste " + fmtN(d.etat.points) + " points"); if (d.eclat) ECLAT_FX = { k: d.eclats_gagnes || 1, n: d.etat.eclats, max: d.etat.eclats_max || 5 }; return d; }); }, "PACK ULTIME" + (nb > 1 ? " ×" + nb : ""));
    var po = $("#packo"); if (po) po.dataset.ult = nb;
  }
  // 💎 animation des éclats de la carte ultime (jouée quand on referme le tirage du pack ultime)
  var ECLAT_FX = null;
  function eclatFx(o) {
    if (!o) return; ECLAT_FX = null;
    var ov = document.createElement("div"); ov.id = "eclat-fx"; ov.setAttribute("role", "dialog");
    var slots = ""; for (var i = 0; i < o.max; i++) slots += '<i class="' + (i < o.n - o.k ? "a" : i < o.n ? "a nv" : "") + '" style="animation-delay:' + (1.1 + i * 0.12) + 's">💎</i>';
    var eclats = ""; for (var j = 0; j < 14; j++) eclats += '<b style="--a:' + (j * 360 / 14) + 'deg;--d:' + (90 + Math.random() * 90) + 'px"></b>';
    ov.innerHTML = '<div class="ef-in"><div class="ef-rayons"></div><div class="ef-cri">💎' + eclats + '</div><p class="ef-t">' + (o.k > 1 ? o.k + " ÉCLATS" : "ÉCLAT") + ' DE LA CARTE ULTIME !</p><div class="ef-slots">' + slots + '</div><p class="ef-s">' + o.n + " / " + o.max + (o.n >= o.max ? " · tu peux forger LA carte ultime 👑" : " · encore " + (o.max - o.n) + " pour la forger") + '</p><button type="button" class="btn btn-accent">Trop bien !</button></div>';
    document.body.appendChild(ov);
    try { SON.victoire(); confettis(); } catch (x) {}
    var fin = function () { ov.classList.add("out"); setTimeout(function () { ov.remove(); renderBoosters(); }, 300); };
    ov.querySelector("button").onclick = fin; setTimeout(function () { if (ov.isConnected) fin(); }, 9000);
  }
  // 🎓 nouvelle carte : le Major de promo (sort le 4 décembre à 9 h)
  function diplomeHtml(e) {
    var dt = e.diplome_sortie - Date.now(), sortie = dt <= 0, h = Math.floor(dt / 3600000), m = Math.floor(dt % 3600000 / 60000);
    if (!sortie) { clearTimeout(diplomeHtml.t); diplomeHtml.t = setTimeout(function () { if (CARTE_T === "boosters" && !$("#cartes").hidden) renderBoosters(); }, Math.min(dt + 500, 60000)); }
    return '<div class="dipl' + (sortie ? " dipl-on" : "") + '"><div class="dipl-c" data-jc-voir="' + DIPLOME + '">' + (sortie ? jc(DIPLOME, {}) : '<b>🎓</b><span>?</span>') + '</div><div><p class="dipl-k">' + (sortie ? "NOUVELLE CARTE · DISPONIBLE" : "NOUVELLE CARTE · BIENTÔT") + '</p><b>' + (sortie ? "🎨 Léonard de Vinci, carte ULTIME" : "🎓 Une carte mystère arrive demain à 9 h") + "</b><small>" +
      (sortie ? "Elle peut tomber dans n'importe quel booster : 1 chance sur " + fmtN(e.diplome_chance || 5000) + " par booster. Dur, mais pas impossible !" : "Sortie le 4 décembre à 9 h · encore " + h + " h " + (m < 10 ? "0" : "") + m + " min. Ensuite, 1 chance sur " + fmtN(e.diplome_chance || 5000) + " par booster.") + "</small></div></div>";
  }
  /* ---------- 🎄 calendrier de l'Avent (Cursus) ---------- */
  var AV_RATES = [];
  function ouvreAvent() {
    var ov = $("#avent-ov"); if (ov) ov.remove();
    ov = document.createElement("div"); ov.id = "avent-ov"; ov.className = "cn-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="cn-box av-box"><p class="rv-k">Chargement du calendrier…</p></div>';
    document.body.appendChild(ov);
    ov.addEventListener("click", function (ev) { if (ev.target === ov || ev.target.closest("[data-av-x]")) { ov.remove(); return; } var v = ev.target.closest("[data-jc-voir]"); if (v) { ov.remove(); montreJc(+v.dataset.jcVoir, 0); } });
    Promise.all([api5("avent"), plusApi("avent_rates").catch(function () { return { jours: [] }; })]).then(function (r) { AV_RATES = r[1].jours || []; rendAvent(r[0].avent); }).catch(function (x) { toast(x.message); ov.remove(); });
  }
  function barreAv(o, quel) {
    if (!o) return "";
    var pc = Math.round(100 * o.progres / Math.max(1, o.obj)), ok = o.progres >= o.obj;
    return '<div class="av-defi' + (quel === "pn" ? " av-pn" : "") + '"><p class="av-dk">' + (quel === "pn" ? "🎅 DÉFI DU PÈRE NOËL" : "⭐ DÉFI DU JOUR") + '</p><b>' + esc(o.titre) + '</b><div class="av-bar"><i style="width:' + pc + '%"></i></div><small>' + fmtN(o.progres) + " / " + fmtN(o.obj) + " · gain : " + esc(o.gain) + "</small>" +
      (o.fait ? '<p class="av-fait">✅ Récompense récupérée</p>' : '<button type="button" class="btn btn-accent" data-av-defi="' + quel + '"' + (ok ? "" : " disabled") + ">" + (ok ? "Récupérer 🎁" : "En cours…") + "</button>") + "</div>";
  }
  function rendAvent(a) {
    var ov = $("#avent-ov"); if (!ov) return; var box = ov.querySelector(".av-box");
    var cases = a.cases.map(function (c) {
      var auj = c.jour === a.jour;
      if (c.ouvert && AV_RATES.indexOf(c.jour) >= 0) return '<div class="av-case ouv rate' + (auj ? " auj" : "") + '" data-jc-voir="' + c.carte + '"><span>' + c.jour + "</span>" + jc(c.carte, {}) + "<em>Ratée</em></div>";
      if (c.ouvert) return '<div class="av-case ouv' + (auj ? " auj" : "") + '" data-jc-voir="' + c.carte + '"><span>' + c.jour + "</span>" + jc(c.carte, {}) + "</div>";
      return '<button type="button" class="av-case' + (c.dispo ? " dispo" : "") + (auj ? " auj" : "") + '" data-av-case="' + c.jour + '"' + (c.dispo ? "" : " disabled") + "><span>" + c.jour + "</span><b>" + (c.dispo ? "🎁" : "🔒") + "</b></button>";
    }).join("");
    var cad = ""; for (var i = 0; i < a.cadeaux_max; i++) cad += '<i class="' + (i < a.cadeaux ? "a" : "") + '">🎁</i>';
    var auj = a.jour >= 1 && a.jour <= 24, ouvAuj = auj && a.cases[a.jour - 1].ouvert;
    box.innerHTML = '<button type="button" class="av-x" data-av-x aria-label="Fermer">✕</button><p class="cn-k">CURSUS · NOËL 2026</p><h3>🎄 Calendrier de l\'Avent</h3>' +
      '<p>' + (!a.jour ? "Il commence le 1er décembre !" : a.jour > 24 ? "Le calendrier est fini, joyeux Noël ! 🎅" : "Ouvre une case par jour : 1 chance sur 10 de décrocher sa légende ULTIME, sinon un booster légendaire. Tu as raté des jours ? Les cases passées s\'ouvrent encore.") + "</p>" +
      '<div class="av-grille">' + cases + "</div>" +
      (auj ? (ouvAuj ? barreAv(a.defi, "jour") + barreAv(a.pn, "pn") : '<p class="av-info">👉 Ouvre la case du ' + a.jour + " pour lancer le défi du jour et le défi du Père Noël.</p>") : "") +
      '<div class="av-hotte"><div class="av-hc" data-jc-voir="' + a.pere_noel + '">' + jc(a.pere_noel, {}) + '</div><div><b>🦅 Napoléon, carte ULTIME</b><small>Réussis ' + a.cadeaux_max + " défis du Père Noël pour la débloquer. Dur, mais faisable !</small><div class=\"av-cad\">" + cad + "</div><small>" + a.cadeaux + " / " + a.cadeaux_max + " cadeaux</small>" +
      (a.a_pn ? '<p class="av-fait">✅ Tu l\'as déjà !</p>' : a.cadeaux >= a.cadeaux_max ? '<button type="button" class="btn btn-accent" data-av-pn>🦅 Débloquer Napoléon</button>' : "") + "</div></div>";
    box.querySelectorAll("[data-av-case]").forEach(function (b) { b.onclick = function () {
      b.disabled = true; b.classList.add("av-ouvre");
      var jr = +b.dataset.avCase;
      plusApi("avent_ouvrir2", { jour: jr }).then(function (d) { return Promise.all([api5("profil"), api5("avent")]).then(function (r) { d.etat = r[0].etat; d.avent = r[1].avent; if (!d.gagne) AV_RATES.push(jr); return d; }); }).then(function (d) {
        JEU.etat = d.etat; majPackBtn();
        if (!d.gagne) { toast("😢 Pas de carte Cosmique cette fois… Lot de consolation : 1 booster légendaire"); rendAvent(d.avent); return; }
        var fx = document.createElement("div"); fx.id = "assemble-fx"; document.body.appendChild(fx);
        var c = document.createElement("div"); c.dataset.r = String(d.r); c.dataset.id = d.carte;
        fxCarte(c, fx).then(function () { fx.remove(); rendAvent(d.avent); });
      }).catch(function (x) { toast(x.message); b.disabled = false; b.classList.remove("av-ouvre"); });
    }; });
    box.querySelectorAll("[data-av-defi]").forEach(function (b) { b.onclick = function () {
      b.disabled = true;
      api5("avent_defi", { quel: b.dataset.avDefi === "pn" ? "pn" : "jour" }).then(function (d) { JEU.etat = d.etat; majPackBtn(); toast(d.gain); try { SON.victoire(); confettis(); } catch (x) {} rendAvent(d.avent); }).catch(function (x) { toast(x.message); b.disabled = false; });
    }; });
    var pn = box.querySelector("[data-av-pn]"); if (pn) pn.onclick = function () {
      pn.disabled = true;
      api5("avent_pn").then(function (d) {
        JEU.etat = d.etat; majPackBtn();
        var fx = document.createElement("div"); fx.id = "assemble-fx"; document.body.appendChild(fx);
        var c = document.createElement("div"); c.dataset.r = "5"; c.dataset.id = d.carte;
        fxCarte(c, fx).then(function () { fx.remove(); rendAvent(d.avent); });
      }).catch(function (x) { toast(x.message); pn.disabled = false; });
    };
  }
  function forgerUltime(bt) {
    bt.disabled = true; bt.textContent = "Forge en cours…";
    api5("forger").then(function (d) {
      JEU.etat = d.etat; majPackBtn();
      var ov = document.createElement("div"); ov.id = "assemble-fx"; document.body.appendChild(ov);
      var c = document.createElement("div"); c.dataset.r = "5"; c.dataset.id = d.carte;
      fxCarte(c, ov).then(function () { ov.remove(); renderBoosters(); });
    }).catch(function (x) { toast(x.message); bt.disabled = false; bt.textContent = "👑 Forger la carte ultime"; });
  }
  function assemblerCosmo(bt) {
    bt.disabled = true; bt.textContent = "Assemblage…";
    api5("assembler").then(function (d) {
      JEU.etat = d.etat; majPackBtn();
      var ov = document.createElement("div"); ov.id = "assemble-fx"; document.body.appendChild(ov);
      var c = document.createElement("div"); c.dataset.r = "6"; c.dataset.id = d.carte; c.dataset.cosmo = d.cosmo;
      try { confettis(); } catch (x) {}
      fxCarte(c, ov).then(function () { ov.remove(); renderBoosters(); });
    }).catch(function (x) { toast(x.message); bt.disabled = false; bt.textContent = "✨ Assembler ma Cosmique"; });
  }
  function renderBoosters() {
    var e = JEU.etat, box = $("#cartes-c");
    if (!e) { box.innerHTML = '<p class="obj-t">Chargement de tes boosters…</p>'; jeuProfil().then(renderBoosters).catch(function (er) { box.innerHTML = '<div class="empty"><b>Boosters indisponibles</b>' + esc(er.message) + "</div>"; }); return; }
    majBcl();
    box.innerHTML = (CURSUS ? '<button type="button" class="gr-btn" data-guide-rar>💎 Comprendre les raretés</button>' : "") + '<div class="bst-head"><div><b>' + fmtN(e.uniques) + "</b><small>cartes sur " + fmtN(TC.total()) + '</small></div><div><b>' + fmtN(e.points) + '</b><small>points' + (CURSUS ? " actuels" : "") + '</small></div>' + (CURSUS ? '<div class="bst-tot"><b id="bst-tot">' + fmtN(JEU.ptsTot != null ? Math.max(JEU.ptsTot, e.points) : e.points) + '</b><small>points total gagnés</small></div>' : "") + '<div><b>#' + e.rang + "</b><small>sur " + fmtN(e.joueurs) + ' joueurs</small></div><div><b>🎴 ' + fmtN(e.packs) + '</b><small>boosters ouverts</small></div><div class="bst-pc"><b>🪙 ' + fmtN(e.pieces) + "</b><small>pièces</small></div></div>" +
      (JEU.admin ? '<p class="bst-adm">🛠️ Mode admin : boosters illimités, mais taux de drop beaucoup plus durs</p>' : "") +
      (CURSUS && JEU.admin ? '<button type="button" class="mode-sw" data-mode-sw="joueur">👤 Passer en mode joueur<small>Ton compte normal, comme les autres : vrais taux, classement, équipes</small></button>' : "") +
      (CURSUS && !JEU.admin && S.jeuTokAdmin && S.jeuTokAdmin !== S.jeuTok ? '<button type="button" class="mode-sw adm" data-mode-sw="admin">🛠️ Repasser en mode admin<small>Tu es sur ton compte joueur</small></button>' : "") +
      (e.illimite && !JEU.admin ? '<p class="bst-adm">♾️ Boosters gratuits illimités pour la classe : ouvre autant que tu veux !</p>' : "") +
      (CURSUS ? '<button type="button" class="cle-btn' + (e.protege ? "" : " cle-alerte") + '" data-garde><span>' + (e.protege ? "✅" : "🔒") + "</span><b>" + (e.protege ? "Compte protégé · code joueur " + esc(e.code || "") : "Protège ton compte !") + "</b><small>" + (e.protege ? "Sur un autre téléphone : ton code joueur + ton code secret" : "Choisis un code secret à 4 chiffres pour ne jamais perdre tes cartes") + "</small><i>›</i></button>" : "") +
      (CURSUS && JEU.admin ? '<button type="button" class="cle-btn adm-btn" data-adm><span>🛠️</span><b>Panneau admin</b><small>Joueurs, blagues, boosters, suppression</small><i>›</i></button>' : "") +
      (CURSUS ? '<button type="button" class="cle-btn avent-btn" data-avent><span>🎄</span><b>Calendrier de l\'Avent</b><small>1 carte de Noël par jour · défi du jour · défi du Père Noël 🎅</small><i>›</i></button>' : "") +
      (CURSUS ? '<div class="prime" id="prime">' + primeHtml() + "</div>" : "") +
      (CURSUS ? '<div class="bcl" id="bcl">' + (JEU.bcl || '<p class="obj-t">Chargement du classement…</p>') + "</div>" : "") +
      (CURSUS && e.morceaux ? morceauxHtml(e.morceaux) : "") +
      (CURSUS && e.diplome_sortie ? diplomeHtml(e) : "") +
      (CURSUS && e.eclats != null ? ultimeHtml(e) : "") +
      ('<div class="demo-fx"><span>🎬 Aperçu des animations · faux boosters, rien n\'est ajouté</span><button type="button" data-demo="4">🏆 Légendaire</button><button type="button" data-demo="5">💗 Mythique</button>' + (CURSUS ? '<button type="button" data-demo="7">👑 Ultime</button>' + (JEU.admin ? '<button type="button" data-demo="8">😈 Blague</button><button type="button" data-scream>😱 Screamer</button>' : "") : "") + '<button type="button" data-demo="6">🌌 Cosmique</button></div>') +
      (JEU.perso ? '<button type="button" class="bst-perso" data-pk-perso' + (JEU.perso.dispo ? "" : " disabled") + '><span class="bp-c">' + (JEU.perso.emo || "👑") + '</span><span class="bp-t"><b>PACK ' + esc((JEU.perso.nom || "Sai'").toUpperCase()) + '</b><small>' + (JEU.perso.dispo ? "Ton pack perso du jour est prêt · 35 % de chance d'une carte de ta collection" : "Déjà ouvert aujourd'hui · reviens demain") + '</small></span><span class="bp-go">' + (JEU.perso.dispo ? "Ouvrir" : "✓") + "</span></button>" : "") +
      (JEU.perso && JEU.perso.mega ? '<button type="button" class="bst-perso bst-mega" data-pk-mega' + (JEU.perso.mega.dispo ? "" : " disabled") + '><span class="bp-c">📦</span><span class="bp-t"><b>MÉGA PACK · ' + fmtN(JEU.perso.mega.n || 200) + ' CARTES</b><small>' + (JEU.perso.mega.dispo ? "Plein de petites cartes d'un coup · 1 par jour" : "Déjà ouvert aujourd'hui · reviens demain") + '</small></span><span class="bp-go">' + (JEU.perso.mega.dispo ? "Ouvrir" : "✓") + "</span></button>" : "") +
      (JEU.perso && JEU.perso.cadeau ? '<button type="button" class="bst-perso bst-cadeau" data-pk-cadeau><span class="bp-c">🎁</span><span class="bp-t"><b>PACK EXCLUSIF · ' + esc(JEU.perso.cadeau.nom.toUpperCase()) + '</b><small>Un seul au monde, rien que pour toi · carte photo garantie</small></span><span class="bp-go">Ouvrir</span></button>' : "") +
      '<div class="bst-zone">' + (JEU.admin ? booster("stock", 10, "BOOSTER ADMIN", "Illimité · taux durs") : e.illimite ? booster("stock", 10, "BOOSTER GRATUIT", "♾️ Illimité · ouvre sans compter", true) : booster("stock", e.stock, "BOOSTER GRATUIT", e.stock + " / 10 · +1 toutes les 15 min")) +
      (e.bonus ? booster("bonus", e.bonus, "BOOSTER GAGNÉ", CURSUS ? "Grâce à tes cours sur Cursus" : "Grâce à tes candidatures") : "") + (e.dore ? booster("dore", e.dore, "BOOSTER DORÉ", "1 Épique minimum") : "") +
      (e.leg ? booster("leg", e.leg, "BOOSTER LÉGENDAIRE", "1 Légendaire garantie") : "") + (e.myth ? booster("myth", e.myth, "BOOSTER MYTHIQUE", "1 Mythique garantie") : "") + "</div>" +
      (e.paliers ? '<div class="pal"><b>🎁 Paliers de boosters</b>' +
        '<div class="pal-i"><span>🎴</span><small>Booster légendaire dans <b>' + e.paliers.norm + "</b> booster" + (e.paliers.norm > 1 ? "s" : "") + ' normaux</small><i style="--p:' + (150 - e.paliers.norm) * 100 / 150 + '%"></i></div>' +
        '<div class="pal-i"><span>🌟</span><small>Booster légendaire dans <b>' + e.paliers.dore + "</b> booster" + (e.paliers.dore > 1 ? "s" : "") + ' dorés</small><i style="--p:' + (10 - e.paliers.dore) * 10 + '%"></i></div>' +
        '<div class="pal-i"><span>💗</span><small>Booster mythique dans <b>' + e.paliers.leg + "</b> booster" + (e.paliers.leg > 1 ? "s" : "") + ' légendaires</small><i style="--p:' + (30 - e.paliers.leg) * 100 / 30 + '%"></i></div></div>' : "") +
      '<div class="qt df" id="df"></div>' +
      (JEU.admin ? "" : e.stock < 10 ? '<p class="bst-timer" id="bst-timer">⏳ +1 booster gratuit ' + esc(dans(e.recharge)) + "</p>" : '<p class="bst-timer">✨ Réserve pleine : 10 boosters prêts</p>') +
      (JEU.admin || e.pity == null ? "" : '<div class="pity"><div><b>🏆 Légendaire garantie</b><small>dans ' + e.pity + " booster" + (e.pity > 1 ? "s" : "") + " au plus</small></div><div class=\"pity-bar\"><i style=\"width:" + Math.max(2, (200 - e.pity) / 2) + '%"></i></div></div>') +
      '<div class="qt" id="qt"></div>' +
      '<button type="button" class="bst-shop" data-ct="boutique"><span>🛒</span><b>Boutique du jour</b><small>Nouveaux articles chaque jour · tu as ' + fmtN(e.pieces) + " 🪙</small><i>›</i></button>" +
      '<div class="pk-gain"><b>Gagne encore plus de boosters</b><span>📨 1 candidature envoyée = <b>1 booster</b></span><span>🔁 1 relance = <b>1 booster</b></span><span>🎤 1 entretien = <b>1 booster doré</b></span><span>🏆 Alternance trouvée = <b>3 boosters dorés</b></span>' + (S.compte ? "" : "<span>👤 Créer ton compte = <b>2 boosters</b></span>") + "</div>" +
      '<div class="pk-gain" style="margin-top:10px"><b>Les raretés</b><span>' + JR.map(function (r, i) { return '<i class="jr-dot jr' + i + '"></i>' + r; }).join(" · ") + "</span><small>🌌 <b>Cosmique</b> : seulement <b>50 cartes dans tout le jeu</b>, 10 000 points chacune. " + (CURSUS ? "Ici elles se trouvent en 5 morceaux à assembler." : "Qui les trouvera ?") + "<br>" + TC.SECTEURS.length + " secteurs, 6 métiers chacun jusqu'au <b>PDG</b>, 12 modèles par secteur (de la Clio à la Rolls-Royce), 8 éditions (Standard, Brillante, Holo, Or, Arc-en-ciel, Diamant, Cosmique, Signée " + (CURSUS ? "Cursus" : "Tissa") + ") et 160 séries.</small></div>";
    var qb = $("#qt"); if (qb) renderQuetes(qb);
    var db = $("#df"); if (db) renderDefis(db);
    var gb = box.querySelector("[data-garde]"); if (gb) gb.onclick = function () { garderCompte(); };
    var ab = box.querySelector("[data-adm]"); if (ab) ab.onclick = function () { panneauAdmin(); };
    var av = box.querySelector("[data-avent]"); if (av) av.onclick = function () { ouvreAvent(); };
    var asb = box.querySelector("[data-assembler]"); if (asb) asb.onclick = function () { assemblerCosmo(asb); };
    box.querySelectorAll("[data-pk-ultime]").forEach(function (pub) { pub.onclick = function () { ouvrePackUltime(+pub.dataset.pkUltime || 1); }; });
    var fgb = box.querySelector("[data-forger]"); if (fgb) fgb.onclick = function () { forgerUltime(fgb); };
    clearInterval(JEU.t); JEU.t = setInterval(function () { var t = $("#bst-timer"); if (!t || $("#cartes").hidden) { clearInterval(JEU.t); return; } if (JEU.etat.recharge && Date.parse(JEU.etat.recharge) <= Date.now()) { clearInterval(JEU.t); jeuProfil().then(renderBoosters); return; } t.textContent = "⏳ +1 booster gratuit " + dans(JEU.etat.recharge); }, 20000);
  }
  function renderCollection(plus) {
    var box = $("#cartes-c");
    if (!plus) { JEU.page = 0; JEU.col = []; JEU.fin = false; box.innerHTML = '<p class="obj-t">Chargement de ta collection…</p>'; }
    api5("collection", { r: JEU.fr, s: JEU.fs, tri: JEU.tri || "rarete", page: JEU.page, dbl: JEU.dbl ? 1 : 0 }).then(function (d) {
      JEU.etat = d.etat; JEU.col = JEU.col.concat(d.cartes); JEU.fin = d.cartes.length < 60; Object.assign(JEU.cosmo, d.cosmo || {});
      var e = d.etat, pr = Math.max(0.2, e.uniques / TC.total() * 100);
      box.innerHTML = '<div class="tc-prog"><b>' + fmtN(e.uniques) + '</b><div class="tl-bar"><i style="width:' + pr + '%"></i></div><small>/ ' + fmtN(TC.total()) + "</small></div>" +
        '<div class="tc-sum">' + JR.map(function (r, i) { return '<span class="tc-pill jrp' + i + '"><b>' + fmtN(d.parR[i]) + "</b> " + r + "</span>"; }).join("") + "</div>" +
        '<div class="jc-filt"><select id="jc-fr" aria-label="Rareté"><option value="">Toutes les raretés</option>' + JR.map(function (r, i) { return '<option value="' + i + '"' + (String(JEU.fr) === String(i) ? " selected" : "") + ">" + r + "</option>"; }).reverse().join("") + "</select>" +
        '<select id="jc-fs" aria-label="Secteur"><option value="">Tous les secteurs</option>' + TC.SECTEURS.slice(0, CURSUS ? 28 : 99).map(function (x, i) { return CURSUS && i === 26 ? "" : '<option value="' + i + '"' + (String(JEU.fs) === String(i) ? " selected" : "") + ">" + x[1] + " " + esc(x[0]) + "</option>"; }).join("") + "</select>" +
        '<select id="jc-tri" aria-label="Trier par">' + [["rarete", "Trier : rareté"], ["puissance", "Trier : ⚡ puissance"], ["recent", "Trier : plus récentes"]].map(function (o) { return '<option value="' + o[0] + '"' + ((JEU.tri || "rarete") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>" +
        '<div class="jc-dbl-bar"><button type="button" class="chip' + (JEU.dbl ? " on" : "") + '" id="jc-dbl" aria-pressed="' + (JEU.dbl ? "true" : "false") + '">👯 Mes doubles · ' + fmtN(d.nbDbl || 0) + "</button>" + (JEU.dbl ? '<small>Touche ♻️ sous une carte pour vendre ses doubles. Tu gardes toujours 1 exemplaire.</small>' : "") + "</div>" +
        '<button type="button" class="btn btn-ghost btn-wide vend-all" id="vend-all">♻️ Vendre tous mes doubles contre des pièces 🪙</button>' +
        (JEU.col.length ? '<div class="jc-grid">' + JEU.col.map(function (x) { var h = jc(x.carte, { n: x.n, cosmo: JEU.cosmo[x.carte] });
          if (JEU.dbl) { var kd = TC.carte(x.carte), nd = x.n - 1; if (kd && !kd.cosmique && !kd.perso && nd > 0) h = '<div class="jc-dw">' + h + '<button type="button" class="jc-v1" data-vend-dbl="' + x.carte + '">♻️ ×' + nd + " · +" + fmtN(nd * VALEUR[kd.r]) + " 🪙</button></div>"; } if (JEU.tri === "puissance") { var c = TC.carte(x.carte); h = '<div class="jc-pw-w">' + h + '<span class="jc-pw">⚡ ' + (c ? c.atk + c.def + c.pv : x.puissance) + "</span></div>"; } return h; }).join("") + "</div>" + (JEU.fin ? "" : '<button type="button" class="btn btn-ghost btn-wide" id="jc-plus" style="margin-top:12px">Voir plus</button>')
          : JEU.dbl ? '<div class="empty"><b>Aucun double ici</b>Ouvre des boosters : les cartes que tu as déjà apparaîtront ici.</div>' : '<div class="empty"><b>Aucune carte ici</b>Ouvre des boosters pour remplir ta collection.</div>');
    }).catch(function (er) { box.innerHTML = '<div class="empty"><b>Collection indisponible</b>' + esc(er.message) + "</div>"; });
  }
  function plusApi(action, body) { return fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-album?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ token: jeuTok() }, body || {})) }).then(function (r) { return r.json(); }).then(function (d) { if (!d.ok) throw new Error(d.error || "Erreur, réessaie"); return d; }); }
  function fusFx() { var f = document.createElement("div"); f.className = "fus-fx"; f.innerHTML = "<b>🔥</b>"; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1300); }
  // cartes 3D : la grande carte suit l'inclinaison du téléphone (gyroscope) ou la souris, avec un reflet holo
  (function () {
    var rx = 0, ry = 0, on = false;
    function pose() { $$(".rv-one .jc-xl, .vt-ult-c .jc-xl").forEach(function (c) { c.style.setProperty("--rx", rx.toFixed(1) + "deg"); c.style.setProperty("--ry", ry.toFixed(1) + "deg"); c.style.setProperty("--sx", (50 + ry * 2.2).toFixed(0) + "%"); c.style.setProperty("--sy", (50 - rx * 2.2).toFixed(0) + "%"); }); }
    function ori(e) { if (e.beta == null) return; rx = Math.max(-18, Math.min(18, (e.beta - 45) / 2)); ry = Math.max(-18, Math.min(18, e.gamma / 2)); pose(); }
    function demande() { if (on) return; on = true; try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") DeviceOrientationEvent.requestPermission().then(function (r) { if (r === "granted") addEventListener("deviceorientation", ori); }).catch(function () {}); else addEventListener("deviceorientation", ori); } catch (er) {} }
    if (CURSUS) {
      document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".jc")) demande(); }, true);
      document.addEventListener("pointermove", function (e) { var c = e.target.closest && e.target.closest(".jc-xl"); if (!c || e.pointerType === "touch") return; var b = c.getBoundingClientRect(); ry = ((e.clientX - b.left) / b.width - .5) * 30; rx = -((e.clientY - b.top) / b.height - .5) * 30; pose(); });
    }
  })();
  /* Cursus : album de collection — chaque collection se complète sujet par sujet, puis édition par édition (Holo, Or, Diamant, Signée) */
  var ALB = { s: null, d: null, t: 0 };
  var ALB_PAL = [["🥉", "Bronze", -1, "les 72 sujets"], ["🥈", "Argent", 2, "les 72 en Holo"], ["🥇", "Or", 3, "les 72 en Or"], ["💎", "Diamant", 5, "les 72 en Diamant"], ["✍️", "Légende", 7, "les 72 Signées " + (CURSUS ? "Cursus" : "Tissa") + ""]];
  function albCharge(force) {
    if (ALB.d && !force && Date.now() - ALB.t < 60000) return Promise.resolve(ALB.d);
    return fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-album", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: jeuTok() }) }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error || "Album indisponible");
      var m = {}; d.album.forEach(function (v) { m[Math.floor(v / 256)] = v % 256; }); ALB.d = m; ALB.t = Date.now(); return m; });
  }
  function albStats(m, s) {
    var o = { suj: 0, pal: [0, 0, 0, 0, 0] };
    for (var i = 0; i < 72; i++) { var b = m[s * 72 + i] || 0; if (!b) continue; o.suj++; ALB_PAL.forEach(function (p, j) { if (j && b & (1 << p[2])) o.pal[j]++; }); }
    o.pal[0] = o.suj; return o;
  }
  function renderAlbum() {
    var box = $("#cartes-c"); box.innerHTML = '<p class="obj-t">📖 Chargement de ton album…</p>';
    albCharge().then(function (m) {
      if (CARTE_T !== "album") return;
      if (ALB.s == null) {
        var tot = 0, med = [0, 0, 0, 0, 0];
        var rows = TC.SECTEURS.slice(0, 28).map(function (S, s) { if (s === 26) return ""; var st = albStats(m, s); tot += st.suj; st.pal.forEach(function (n, j) { if (n >= 72) med[j]++; });
          var best = -1; st.pal.forEach(function (n, j) { if (n >= 72) best = j; });
          return '<button type="button" class="alb-c" data-alb="' + s + '"><span class="alb-e">' + S[1] + '</span><span class="alb-n"><b>' + esc(S[0]) + '</b><small>' + st.suj + ' / 72 sujets' + (best >= 0 ? " · " + ALB_PAL[best][0] + " " + ALB_PAL[best][1] : "") + '</small><i class="alb-bar"><i style="width:' + Math.round(st.suj / 72 * 100) + '%"></i></i></span><span class="alb-m">' + ALB_PAL.map(function (p, j) { return '<em class="' + (st.pal[j] >= 72 ? "on" : "") + '" title="' + p[1] + " : " + p[3] + '">' + p[0] + "</em>"; }).join("") + "</span></button>"; }).join("");
        box.innerHTML = '<div class="alb-top"><b>📖 Ton album</b><span>' + fmtN(tot) + " / " + fmtN(27 * 72) + ' sujets trouvés</span><small>Complète chaque collection pour gagner ses médailles : ' + ALB_PAL.map(function (p) { return p[0] + " " + p[1] + " (" + p[3] + ")"; }).join(" · ") + '</small><div class="alb-med">' + ALB_PAL.map(function (p, j) { return "<span>" + p[0] + " <b>" + med[j] + "</b></span>"; }).join("") + '</div></div><button type="button" class="alb-c alb-cours" data-quiz><span class="alb-e">🎓</span><span class="alb-n"><b>Cartes des cours du Bachelor</b><small>Exclusives : réussis le quiz d\'un cours (4/5 = Holo, 5/5 = Or). Introuvables dans les boosters !</small></span><span class="alb-m"><em class="on">📝</em></span></button><div class="alb-l">' + rows + "</div>";
        return;
      }
      var s = ALB.s, S = TC.SECTEURS[s], st = albStats(m, s), cases = [];
      for (var mm = 5; mm >= 0; mm--) for (var k = 0; k < 12; k++) { var i = mm * 12 + k, b = m[s * 72 + i] || 0, e = -1; for (var q = 7; q >= 0; q--) if (b & (1 << q)) { e = q; break; }
        var x = (TC_CURSUS.SUJETS[s] || [])[i] || ["?"];
        cases.push(b ? '<div class="alb-case">' + jc(TC.id(s, mm, k, e, 0), {}) + '<div class="alb-dots">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (q) { return '<i class="' + (b & (1 << q) ? "on" : "") + '" title="' + esc(TC.EDITIONS[q]) + '"></i>'; }).join("") + "</div></div>"
          : '<div class="alb-case alb-vide"><div class="alb-sil"><span>?</span><small>' + esc(x[0]) + "</small><em>Rang " + (mm + 1) + "</em></div></div>"); }
      box.innerHTML = '<button type="button" class="btn btn-ghost" data-alb="-1">← Toutes les collections</button><div class="alb-top"><b>' + S[1] + " " + esc(S[0]) + "</b><span>" + st.suj + ' / 72 sujets</span><div class="alb-med">' + ALB_PAL.map(function (p, j) { return '<span class="' + (st.pal[j] >= 72 ? "on" : "") + '">' + p[0] + " " + p[1] + " <b>" + st.pal[j] + "/72</b></span>"; }).join("") + '</div><small>Les cases grises : sujets qu\'il te manque. Les petits points sous chaque carte : les éditions que tu as (Standard → Signée).</small></div><div class="alb-g">' + cases.join("") + "</div>";
    }).catch(function (er) { box.innerHTML = '<p class="obj-t">' + esc(er.message) + "</p>"; });
  }
  // quiz des cours : 5 questions, carte exclusive à gagner
  var QZ = { k: null, q: null, rep: [] };
  function renderQuiz() {
    var box = $("#cartes-c"); box.innerHTML = '<p class="obj-t">🎓 Chargement des cours…</p>';
    if (QZ.k == null) return plusApi("quiz").then(function (d) { if (CARTE_T !== "album") return;
      box.innerHTML = '<button type="button" class="btn btn-ghost" data-alb="-1">← Album</button><div class="alb-top"><b>🎓 Cartes des cours</b><small>Chaque cours a sa carte exclusive. 4/5 au quiz = carte Holo, 5/5 = carte Or. Un essai par heure et par cours : révise sur Cursus avant !</small></div><div class="qz-l">' +
        d.cours.map(function (c) { var e = c.meilleur >= 5 ? 3 : c.meilleur >= 4 ? 2 : -1, id = TC.id(26, 5, c.k, e < 0 ? 0 : e, 0);
          return '<div class="qz-c' + (e < 0 ? " qz-off" : "") + '"><div class="qz-k">' + (e < 0 ? '<div class="alb-sil"><span>🎓</span><small>' + esc(c.nom) + "</small></div>" : jc(id, {})) + '</div><b>' + esc(c.nom) + "</b><small>" + (c.essais ? "Meilleur score : " + c.meilleur + "/5" : "Pas encore tenté") + "</small>" +
            (c.fini ? '<span class="qz-ok">✅ Carte Or gagnée</span>' : c.attente_ms > 0 ? '<span class="qz-att">⏳ Nouvel essai dans ' + Math.ceil(c.attente_ms / 60000) + " min</span>" : '<button type="button" class="btn btn-accent" data-qz="' + c.k + '">📝 Passer le quiz</button>') + "</div>"; }).join("") + "</div>";
    }).catch(function (er) { box.innerHTML = '<button type="button" class="btn btn-ghost" data-alb="-1">← Album</button><p class="obj-t">' + esc(er.message) + "</p>"; });
    plusApi("quiz_q", { k: QZ.k }).then(function (d) { QZ.q = d; QZ.rep = [];
      box.innerHTML = '<button type="button" class="btn btn-ghost" data-quiz>← Les cours</button><div class="alb-top"><b>📝 Quiz : ' + esc(d.nom) + "</b><small>Réponds aux 5 questions puis valide.</small></div>" +
        d.questions.map(function (q, i) { return '<fieldset class="qz-q"><legend>' + (i + 1) + ". " + esc(q.q) + "</legend>" + q.o.map(function (o) { return '<label><input type="radio" name="qz' + i + '" value="' + esc(o) + '"> ' + esc(o) + "</label>"; }).join("") + "</fieldset>"; }).join("") +
        '<button type="button" class="btn btn-accent btn-wide" data-qz-ok>✅ Valider mes réponses</button>';
    }).catch(function (er) { toast(er.message); QZ.k = null; renderQuiz(); });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("[data-quiz]")) { QZ.k = null; renderQuiz(); return; }
    var qb = e.target.closest("[data-qz]"); if (qb) { QZ.k = +qb.dataset.qz; renderQuiz(); return; }
    var ok = e.target.closest("[data-qz-ok]"); if (ok && QZ.q) {
      var rep = QZ.q.questions.map(function (q, i) { var r = document.querySelector('input[name="qz' + i + '"]:checked'); return r ? r.value : ""; });
      if (rep.some(function (r) { return !r; })) { toast("Réponds aux 5 questions 🙂"); return; }
      ok.disabled = true;
      plusApi("quiz_rep", { k: QZ.k, reponses: rep }).then(function (d) {
        var box = $("#cartes-c"); ALB.d = null;
        box.innerHTML = '<div class="alb-top qz-res"><b>' + (d.score >= 5 ? "🏆 " : d.score >= 4 ? "🎉 " : "📚 ") + d.score + "/" + d.sur + "</b><small>" + (d.carte ? "Tu gagnes la carte du cours en " + TC.carte(d.carte).edition + " !" : d.score >= 4 ? "Tu as déjà mieux sur ce cours." : "Il faut 4/5 pour gagner la carte. Révise et réessaie dans 1 h.") + "</small></div>" +
          (d.carte ? '<div class="rv-one qz-win">' + jc(d.carte, { xl: true }) + "</div>" : "") +
          '<div class="qz-cor"><b>Les bonnes réponses</b>' + QZ.q.questions.map(function (q, i) { var bon = rep[i] === d.corrige[i]; return '<p class="' + (bon ? "qz-bon" : "ko") + '">' + (bon ? "✅ " : "❌ ") + esc(q.q) + "<br><small>" + esc(d.corrige[i]) + "</small></p>"; }).join("") + '</div><button type="button" class="btn btn-ghost btn-wide" data-quiz>← Les cours</button>';
        if (d.carte) fusFx();
      }).catch(function (er) { toast(er.message); ok.disabled = false; });
    }
  });
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-alb]"); if (!b) return; var v = +b.dataset.alb; ALB.s = v < 0 ? null : v; renderAlbum(); var c = $("#cartes-c"); if (c) c.scrollIntoView({ block: "start" }); });
  /* vitrine : tout le catalogue (2 211 840 cartes), par secteur, métier, édition et série */
  var VIT = { s: 0, m: "", e: CURSUS ? 0 : "", n: 0, nb: 60 };
  function renderVitrine(plus) {
    var box = $("#cartes-c"); if (!plus) VIT.nb = 60;
    var spec = VIT.s === "spec", ids = [];
    if (spec) ids = Object.keys(TC.SPECIALES).map(Number).filter(function (id) { var c = TC.carte(id); return c && !c.perso; });
    else for (var m = 0; m < TC.NM; m++) { if (VIT.m !== "" && +VIT.m !== m) continue;
      for (var e = 0; e < TC.NE; e++) { if (VIT.e !== "" && +VIT.e !== e) continue; for (var k = 0; k < TC.NK; k++) ids.push(TC.id(+VIT.s, m, k, e, VIT.n)); } }
    ids.sort(function (a, b) { var x = TC.carte(a), y = TC.carte(b); return y.r - x.r || y.e - x.e || y.m - x.m || x.k - y.k; });
    var sel = function (id, lb, val, opts) { return '<select id="' + id + '" aria-label="' + lb + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(val) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>"; };
    var S = TC.SECTEURS[spec ? 0 : +VIT.s];
    var ult = CURSUS ? '<div class="vt-ult"><div class="vt-ult-c">' + jc(ULTIME, { xl: true }) + '</div><div class="vt-ult-t"><b>♾️ Les cartes Éternelles</b><small>Nouvelle rareté, au-dessus de tout : 6 cartes qui n\'existent qu\'en 1 exemplaire au monde (la Couronne, le Diamant Hope, la Pierre de Rosette, le Masque d\'Agamemnon, Joyeuse, le Disque de Nebra). Le premier qui en tire une la garde pour toujours. Les 5 trésors se trouvent dans le coffre éternel (Événements) et, très rarement, dans les boosters d\'événement. Pour la Couronne : Deux façons : 1 chance sur 200 millions par carte, ou forger 5 éclats 💎 (1 chance sur 80 par pack ultime à 100 000 points de score).</small>' +
      '<small class="vt-ult-g">' + (PRIME && PRIME.ultime && PRIME.ultime.gagnant ? "🏆 Tirée par " + esc(PRIME.ultime.gagnant.pseudo) : "Personne ne l'a encore tirée…") + "</small></div></div>" : "";
    if (CURSUS) primeHtml();
    var holo = "";
    if (CURSUS) { var dj = new Date(), jr = dj.getMonth() === 11 ? Math.min(dj.getDate(), 24) : 0;
      var HL = [[ULTIME, "♾️ Éternelle", "1 seule au monde"]].concat(ETER_ID.map(function (id) { return [id, "♾️ Éternelle", "1 seule au monde"]; })).concat([ [DIPLOME, "👑 Ultime", "1 sur 5 000"], [PERE_NOEL, "👑 Ultime", "10 cadeaux"]]);
      if (jr) HL.push([AVENT_ID[jr - 1], "👑 Ultime du jour", "1 sur 10 · case " + jr]);
      [[0, 5, 0, 3], [9, 5, 2, 41], [27, 5, 1, 77], [12, 4, 6, 120]].forEach(function (x) { HL.push([TC.id(x[0], x[1], x[2], 6, x[3]), "🌌 Cosmique", "50 exemplaires"]); });
      var hc = function (x) { return '<div class="holo-c">' + jc(x[0], {}) + '</div><i class="holo-faisceau"></i><i class="holo-socle"></i><b class="holo-l">' + esc(x[1]) + "<small>" + esc(x[2]) + "</small></b>"; };
      holo = '<div class="holo-sc" aria-label="Hologramme : cartes ultimes et cosmiques">' + [0, 1, 2].map(function (i) { return '<div class="holo-p" data-hp="' + i + '" style="--d:' + (i * -2.3) + 's">' + hc(HL[i]) + "</div>"; }).join("") + '<p class="holo-t">👑 Ultimes & 🌌 Cosmiques</p></div>';
      clearInterval(renderVitrine.ht); var hk = 0; renderVitrine.ht = setInterval(function () { var sc = $(".holo-sc"); if (!sc) { clearInterval(renderVitrine.ht); return; } hk++; var p = sc.querySelector('[data-hp="' + (hk % 3) + '"]'); if (!p) return; p.classList.add("holo-sw"); setTimeout(function () { p.innerHTML = hc(HL[(hk + 2) % HL.length]); p.classList.remove("holo-sw"); }, 350); }, 2600); }
    box.innerHTML = (CURSUS ? '<div class="vt-nav"><button type="button" data-ct="collection">← Mes cartes</button><button type="button" data-ct="boosters">🎴 Boosters</button></div><button type="button" class="gr-btn" data-guide-rar>💎 Comprendre les raretés</button><button type="button" class="vt-fab" data-ct="collection">← Retour à mes cartes</button>' : "") + ult + holo + '<p class="obj-t">🖼️ <b>La vitrine</b> : toutes les cartes qui existent dans ' + (CURSUS ? "Cursus Cards" : "Tissa Cards") + ', ' + fmtN(TC.total()) + " en tout (" + (CURSUS ? TC.SECTEURS.length + " collections × 72 sujets" : "24 secteurs × 6 métiers × 12 modèles") + " × 8 éditions × 160 séries). " + (CURSUS ? "Choisis une collection : en édition Standard tu vois ses 72 sujets avec leur photo. " : "") + "Touche une carte pour la voir en grand.</p>" +
      '<div class="jc-filt">' + sel("vt-s", CURSUS ? "Collection" : "Secteur", VIT.s, TC.SECTEURS.slice(0, CURSUS ? 28 : 99).map(function (x, i) { return [i, x[1] + " " + x[0]]; }).filter(function (o) { return !(CURSUS && o[0] === 26); }).concat([["spec", "⭐ Cartes spéciales"]])) +
      (spec ? "" : sel("vt-m", CURSUS ? "Rang" : "Métier", VIT.m, [["", CURSUS ? "Tous les rangs" : "Tous les métiers"]].concat(S[3].map(function (x, i) { return [i, CURSUS ? "Rang " + (i + 1) + (i === 0 ? " (les plus courants)" : i === 5 ? " (les plus rares)" : "") : x]; }))) +
        sel("vt-e", "Édition", VIT.e, [["", "Toutes les éditions"]].concat(TC.EDITIONS.map(function (x, i) { return [i, x + (i === TC.COSMIQUE ? " (10 dans le monde)" : "")]; })))) + "</div>" +
      (spec ? "" : '<div class="vt-n"><label><span>Série <b id="vt-nv">' + (VIT.n + 1) + "</b> / " + TC.NS + '</span><input type="range" id="vt-n" min="0" max="' + (TC.NS - 1) + '" value="' + VIT.n + '"></label><small>Chaque carte existe en ' + TC.NS + " séries : même dessin, stats un peu différentes.</small></div>") +
      '<p class="obj-t">' + fmtN(ids.length) + " carte" + (ids.length > 1 ? "s" : "") + " affichée" + (ids.length > 1 ? "s" : "") + (spec ? "" : " pour ce choix") + "</p>" +
      '<div class="jc-grid">' + ids.slice(0, VIT.nb).map(function (id) { return jc(id, {}); }).join("") + "</div>" +
      (ids.length > VIT.nb ? '<button type="button" class="btn btn-ghost btn-wide" id="vt-plus">Voir plus (' + fmtN(ids.length - VIT.nb) + " restantes)</button>" : "");
  }
  $("#cartes-b").addEventListener("change", function (e) {
    var t = e.target; if (!t.id || t.id.indexOf("vt-") !== 0) return;
    if (t.id === "vt-s") { VIT.s = t.value === "spec" ? "spec" : +t.value; VIT.m = ""; } else if (t.id === "vt-m") VIT.m = t.value; else if (t.id === "vt-e") VIT.e = t.value; else if (t.id === "vt-n") VIT.n = +t.value;
    renderVitrine();
  });
  $("#cartes-b").addEventListener("input", function (e) { if (e.target.id === "vt-n") { var v = $("#vt-nv"); if (v) v.textContent = +e.target.value + 1; } });
  $("#cartes-b").addEventListener("click", function (e) { if (e.target.closest("#vt-plus")) { VIT.nb += 60; renderVitrine(true); } });

  /* ===== Cursus : cartes de la classe (une carte unique créée par chaque joueur) ===== */
  if (CURSUS && window.TC) { TC.SECTEURS[28] = ["Cartes de la classe", "🃏", Array(12).fill("Cartes de la classe"), Array(6).fill("Cartes de la classe")]; if (TC.EMOS) TC.EMOS[28] = Array(12).fill("🃏"); }
  var CLASSE_OK = false;
  function chargeClasse(fn) { if (!CURSUS) return; plusApi("cartes_classe").then(function (d) { (d.cartes || []).forEach(function (x) { TC.SPECIALES[Number(x.carte)] = { metier: x.titre || x.nom, modele: "Carte de " + x.nom, emo: x.emo || "⭐", edition: "Carte de classe", rarete: "Carte de classe", r: 4, atk: 400, def: 400, pv: 400, classe: true }; }); CLASSE_OK = true; if (fn) fn(); }).catch(function () {}); }
  /* ===== Cursus : alertes (happy hour, marché noir, défi de duel) pendant que l'appli est ouverte ===== */
  var ALERTE = { t: null, vu: {} };
  function alerte(cle, titre, texte) {
    if (ALERTE.vu[cle] || localStorage.getItem("tw-al-" + cle)) return; ALERTE.vu[cle] = 1; try { localStorage.setItem("tw-al-" + cle, "1"); } catch (x) {}
    toast(titre + " · " + texte); try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (x) {}
    if (window.Notification && Notification.permission === "granted" && document.hidden) { try { navigator.serviceWorker && navigator.serviceWorker.ready ? navigator.serviceWorker.ready.then(function (r) { r.showNotification(titre, { body: texte, icon: "/img/tissa.webp", tag: cle }); }) : new Notification(titre, { body: texte }); } catch (x) {} }
  }
  function verifAlertes() {
    if (!CURSUS || !jeuTok()) return; var j = new Date().toISOString().slice(0, 10);
    plusApi("ev").then(function (d) { if (d.happy && d.happy.active && !d.happy.pris) alerte("happy" + j, "⚡ Happy hour !", "Booster gratuit avec Légendaire 2× plus fréquente, jusqu'à " + (d.happy.heure + 1) + " h"); }).catch(function () {});
    plusApi("ev2").then(function (d) { if (d.marche && d.marche.actif) alerte("marche" + j, "🕶️ Marché noir ouvert", "3 cartes rares, un seul exemplaire chacune"); (d.cadeaux || []).forEach(function (c) { alerte("cad" + c.id, "🎁 Pack mystère", c.de + " t'a offert un pack !"); }); }).catch(function () {});
    plusApi("duel_liste").then(function (d) { (d.duels || []).forEach(function (x) { if (x.recu && x.statut === "attente") alerte("duel" + x.id, "⚔️ Défi en duel", x.avec + " te défie ! Va dans Événements"); }); }).catch(function () {});
  }
  /* nouveau message privé : bannière cliquable + vibration + notification du téléphone si l'appli est en arrière-plan */
  /* ===== admin : bascule entre le compte admin et un compte joueur normal (2 comptes séparés sur ce téléphone) ===== */
  function changeMode(vers) {
    var nouveauTok = function () { return Array.from(crypto.getRandomValues(new Uint8Array(24)), function (x) { return "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"[x % 56]; }).join(""); };
    var bascule = function (t) { S.jeuTok = t; store(); jeuTok.c = 0; cookieCle(t); toast(vers === "joueur" ? "👤 Mode joueur…" : "🛠️ Mode admin…"); setTimeout(function () { location.reload(); }, 700); };
    if (vers === "admin") { if (S.jeuTokAdmin) bascule(S.jeuTokAdmin); return; }
    if (!JEU.admin) return;
    var ps = (JEU.etat && JEU.etat.pseudo) || "Joueur";
    S.jeuTokAdmin = S.jeuTok; store();
    if (S.jeuTokJoueur) return bascule(S.jeuTokJoueur);
    var t = nouveauTok(), old = S.jeuTok; S.jeuTok = t; jeuTok.c = 1;
    api5("profil", { pseudo: ps }).then(function () { return api5("pseudo", { pseudo: ps }).catch(function () { return api5("pseudo", { pseudo: ps + " ⭐" }).catch(function () {}); }); }).then(function () { S.jeuTokJoueur = t; bascule(t); })
      .catch(function (er) { S.jeuTok = old; store(); toast(er.message || "Impossible de créer le compte joueur"); });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-mode-sw]"); if (b) { b.disabled = true; changeMode(b.dataset.modeSw); } });
  function bannMsg(titre, texte, code) {
    var b = $("#tc-notif"); if (b) b.remove();
    b = document.createElement("button"); b.type = "button"; b.id = "tc-notif"; b.innerHTML = "<b>" + esc(titre) + "</b><small>" + esc(texte) + "</small><i>Ouvrir ›</i>"; document.body.appendChild(b);
    b.addEventListener("click", function () { b.remove(); if ($("#cartes").hidden) ouvreCartes(true); CARTE_T = "messages"; renderCartes(); if (code) setTimeout(function () { try { ouvreMsg(code); } catch (x) {} }, 300); });
    clearTimeout(bannMsg.t); bannMsg.t = setTimeout(function () { b.remove(); }, 9000);
    try { SON.apparait(); navigator.vibrate && navigator.vibrate([90, 50, 90]); } catch (x) {}
    if (window.Notification && Notification.permission === "granted" && document.hidden) { try { navigator.serviceWorker && navigator.serviceWorker.ready ? navigator.serviceWorker.ready.then(function (r) { r.showNotification(titre, { body: texte, icon: "/alternance/icon-192.png", tag: "msg-" + code, data: { u: "/alternance/?cursus=1#cartes" } }); }) : new Notification(titre, { body: texte }); } catch (x) {} }
  }
  function verifMessages() {
    if (!CURSUS || !jeuTok()) return;
    api5("convs").then(function (d) {
      var nl = 0; (d.convs || []).forEach(function (c) {
        if (!c.non_lus || c.de_moi) return; nl += c.non_lus; var cle = "tw-msg-" + c.code + "-" + c.at;
        try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, "1"); } catch (x) {}
        if (CARTE_T === "messages" && !$("#cartes").hidden && !document.hidden) return;
        bannMsg("💬 Message de " + c.pseudo, String(c.texte || "").slice(0, 90), c.code);
      });
      if (JEU.etat && JEU.etat.non_lus !== nl) { JEU.etat.non_lus = nl; var tb = document.querySelector('.tc-tabs [data-ct="messages"]'); if (tb) tb.textContent = "💬 Messages" + (nl ? " (" + nl + ")" : ""); }
    }).catch(function () {});
  }
  if (CURSUS) { setTimeout(function () { chargeClasse(); verifAlertes(); verifMessages(); }, 4000); ALERTE.t = setInterval(verifAlertes, 60000); setInterval(function () { if (!document.hidden) verifMessages(); }, 25000); document.addEventListener("visibilitychange", function () { if (!document.hidden) verifMessages(); }); }
  /* ===== Cursus : Événements (booster de Noël, happy hour, roue, tournoi, duels en direct, badges, profil) ===== */
  var EV = { d: null, t: null, duel: null, dt: null };
  function evPack(action, type, titre) { pkCorps.nom = titre; setTimeout(function () { pkCorps.nom = null; }, 1500); ouvrePack(type, 1, function () { return plusApi(action).then(function (d) { return api5("profil").then(function (p) { d.etat = p.etat; return d; }); }); }, titre); setTimeout(function () { if (CARTE_T === "events") renderEvents(); }, 4000); }
  function renderEvents() {
    var box = $("#cartes-c"); if (!box) return;
    if (!EV.d) box.innerHTML = '<p class="obj-t">Chargement des événements…</p>';
    Promise.all([plusApi("ev"), plusApi("tournoi"), plusApi("badges"), plusApi("duel_liste"), plusApi("ev2"), plusApi("eternelles").catch(function () { return { cartes: [], coffre_pris: true }; })]).then(function (r) {
      if (CARTE_T !== "events") return;
      var ev = r[0], to = r[1], bd = r[2], du = r[3]; EV.d = ev;
      var h = ev.happy, hb = h.active ? (h.pris ? '<div class="ev-happy on pris"><b>⚡ HAPPY HOUR EN COURS</b><small>Tu as déjà pris ton booster · encore ' + h.reste_min + ' min pour les autres</small></div>' : '<button type="button" class="ev-happy on" data-ev-happy><b>⚡ HAPPY HOUR · ' + h.reste_min + ' min restantes</b><small>Ton booster Happy Hour gratuit : 1 Épique minimum, Légendaire 2× plus fréquente</small><i>Ouvrir ›</i></button>')
        : '<div class="ev-happy"><b>⚡ Happy hour</b><small>' + (h.fini ? "Celle d'aujourd'hui est passée. Demain, une nouvelle heure surprise !" : "Aujourd'hui à " + h.heure + " h, pendant 1 heure. Reviens à ce moment-là !") + "</small></div>";
      var noel = ev.noel.dispo ? '<div class="ev-noel"><button type="button" class="bst pk pk-dore ev-noel-pk" data-ev-noel' + (ev.noel.pris ? " disabled" : "") + '>' + (pkCorps.nom = "BOOSTER DE NOËL", "") + pkCorps("dore", "BOOSTER DE NOËL", ev.noel.pris ? "Reviens demain 🎄" : "1 par jour · touche pour ouvrir") + (pkCorps.nom = null, "") + '</button><div><b>🎄 Booster de Noël</b><small>1 gratuit par jour jusqu\'au 25 décembre. 1 Épique minimum et une petite chance (2 %) d\'avoir une légende ULTIME du calendrier.</small></div></div>' : "";
      var L = ev.roue.lots, n = L.length, cols = ["#ff4d5a", "#ffd166", "#2ee07a", "#4cc3ff", "#b388ff", "#ff8fd1", "#ff9f43", "#7cf5ff"];
      var roue = '<div class="ev-roue"><div class="rw"><div class="rw-d" id="rw-d" style="background:conic-gradient(' + L.map(function (x, i) { return cols[i % 8] + " " + (i * 360 / n) + "deg " + ((i + 1) * 360 / n) + "deg"; }).join(",") + ')">' + L.map(function (x, i) { return '<span style="--a:' + ((i + 0.5) * 360 / n) + 'deg">' + esc(x) + "</span>"; }).join("") + '</div><i class="rw-p"></i></div><div><b>🎡 Roue de la chance</b><small>1 tour gratuit par jour : pièces, boosters dorés, légendaires, morceaux de Cosmique… et parfois un booster mythique !</small><button type="button" class="btn btn-accent" data-ev-roue' + (ev.roue.pris ? " disabled" : "") + ">" + (ev.roue.pris ? "Reviens demain" : "Tourner la roue") + "</button></div></div>";
      var j = Math.floor(to.fin_ms / 86400000), hh = Math.floor(to.fin_ms % 86400000 / 3600000);
      var tour = '<div class="ev-sec"><h4>🏆 Tournoi de la semaine</h4><small>Celui qui gagne le plus de points d\'ici dimanche minuit remporte 1 000 🪙 et le badge 🥇 Champion. Fin dans ' + j + " j " + hh + ' h.</small><div class="ev-to">' + to.top.slice(0, 15).map(function (x, i) { return '<button type="button" class="ev-tl' + (x.moi ? " moi" : "") + '" data-ev-profil="' + esc(x.code || "") + '"><span>' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : "#" + (i + 1)) + "</span><b>" + esc(x.pseudo) + (x.moi ? " (toi)" : "") + "</b><em>+" + fmtN(x.gain) + "</em></button>"; }).join("") + "</div></div>";
      var duels = '<div class="ev-sec"><h4>⚔️ Duel en direct</h4><small>Défie quelqu\'un de la classe avec son code joueur : vos 3 meilleures cartes s\'affrontent, chacun joue son tour depuis son téléphone. Le gagnant prend 40 🪙.</small><form class="ev-df" id="ev-df"><input name="c" maxlength="6" placeholder="Code joueur" required autocomplete="off"><button class="btn btn-accent">Défier</button></form>' +
        (du.duels.length ? du.duels.map(function (x) { return '<div class="ev-du"><span>' + (x.statut === "en_cours" ? "🔴 En cours avec " : x.recu ? "📩 " : "⏳ En attente de ") + "<b>" + esc(x.avec) + "</b>" + (x.recu && x.statut === "attente" ? " te défie !" : "") + "</span>" + (x.statut === "en_cours" ? '<button type="button" class="btn btn-accent" data-ev-duel="' + x.id + '">Jouer</button>' : x.recu ? '<button type="button" class="btn btn-accent" data-ev-acc="' + x.id + '">Accepter</button><button type="button" class="btn btn-ghost" data-ev-ref="' + x.id + '">Non</button>' : "") + "</div>"; }).join("") : "") + "</div>";
      var bad = '<div class="ev-sec"><h4>🎖️ Badges · ' + bd.liste.filter(function (x) { return x.ok; }).length + " / " + bd.liste.length + '</h4><small>Chaque badge débloqué rapporte des pièces, une seule fois.</small><div class="ev-bd">' + bd.liste.map(function (x) { return '<div class="ev-b' + (x.ok ? " on" : "") + '"><span>' + x.emo + "</span><b>" + esc(x.nom) + "</b><small>" + esc(x.desc) + " · +" + x.p + " 🪙</small></div>"; }).join("") + "</div></div>";
      if (bd.neufs && bd.neufs.length) { toast("🎖️ " + bd.neufs.length + " nouveau" + (bd.neufs.length > 1 ? "x badges" : " badge") + " débloqué" + (bd.neufs.length > 1 ? "s" : "") + " ! Pièces ajoutées"); try { confettis(); } catch (x) {} }
      var prof = '<div class="ev-sec"><h4>👤 Mon profil</h4><small>Choisis ton titre et tes 3 plus belles cartes : les autres les voient en touchant ton pseudo dans le tournoi.</small><button type="button" class="btn btn-ghost btn-wide" data-ev-profil="">Voir et modifier mon profil</button></div>';
      var e2 = r[4], NOMS = ["Commune", "Rare", "Très rare", "Épique", "Légendaire", "Mythique"];
      var sr = e2.serie, nS = sr.n % 7 || (sr.n ? 7 : 0);
      var serie = '<div class="ev-sec"><h4>📅 Série de connexion · ' + sr.n + ' jour' + (sr.n > 1 ? "s" : "") + '</h4><small>Connecte-toi chaque jour : pièces qui grossissent, booster doré au 7e jour, et une carte Épique ou mieux garantie au 7e jour d\'affilée.</small><div class="ev-serie">' + [1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<span class="' + (k <= nS ? "on" : "") + '">' + (k === 7 ? "🎁" : k) + "</span>"; }).join("") + "</div>" + (sr.carte_dispo ? '<button type="button" class="btn btn-accent btn-wide" data-ev-serie>🎁 Récupérer ma carte du 7e jour</button>' : "") + "</div>";
      var cad = '<div class="ev-sec"><h4>🎁 Pack mystère entre potes</h4><small>Offre 1 pack mystère par jour à quelqu\'un de la classe : il l\'ouvre et tout le salon voit ce qui sort. Il peut contenir une carte de la classe !</small>' + (e2.cadeaux.length ? e2.cadeaux.map(function (c) { return '<div class="ev-du"><span>🎁 Cadeau de <b>' + esc(c.de) + '</b></span><button type="button" class="btn btn-accent" data-ev-cad="' + c.id + '">Ouvrir</button></div>'; }).join("") : "") + (e2.cadeau_envoye ? '<p class="obj-t">Tu as déjà offert ton pack aujourd\'hui ✅</p>' : '<form class="ev-df" id="ev-cf"><input name="c" maxlength="6" placeholder="Code joueur" required autocomplete="off"><button class="btn btn-accent">Offrir</button></form>') + "</div>";
      var mk = e2.marche, marche = '<div class="ev-sec ev-noir"><h4>🕶️ Marché noir</h4>' + (mk.actif ? "<small>Ouvert encore " + mk.reste_min + " min · tu as " + fmtN(mk.pieces) + ' 🪙 · un seul exemplaire de chaque carte, premier arrivé premier servi</small><div class="ev-mk">' + mk.cartes.map(function (c) { return '<div class="ev-mkc' + (c.vendu ? " vendu" : "") + '">' + jc(c.id, {}) + "<b>" + NOMS[c.r] + "</b>" + (c.vendu ? "<em>Vendue</em>" : '<button type="button" class="btn btn-accent" data-ev-mk="' + c.slot + '">' + fmtN(c.prix) + " 🪙</button>") + "</div>"; }).join("") + "</div>" : "<small>" + (mk.fini ? "Le marchand est déjà passé aujourd'hui. Il revient demain, à une heure surprise." : "Le marchand passe aujourd'hui à " + mk.heure + " h, pendant 1 heure. Une alerte te préviendra !") + "</small>") + "</div>";
      var defis = '<div class="ev-sec"><h4>🧩 Défis de collection de la semaine</h4><small>Nouveaux défis chaque lundi. La récompense tombe toute seule quand c\'est réussi.</small>' + e2.defis.map(function (d) { var t = d.s != null ? d.titre.replace(/ en \d+$/, " en " + (TC.SECTEURS[d.s] ? TC.SECTEURS[d.s][1] + " " + TC.SECTEURS[d.s][0] : "")) : d.titre; return '<div class="ev-dc' + (d.ok ? " fait" : "") + '"><b>' + (d.ok ? "✅ " : "") + esc(t) + "</b><small>" + d.n + " / " + d.obj + " · " + esc(d.gain) + '</small><i class="ev-hp"><i style="width:' + Math.round(d.n / d.obj * 100) + '%"></i></i></div>'; }).join("") + "</div>";
      var eq = e2.equipes, tot = eq.liste.reduce(function (a, x) { return a + x.total; }, 0) || 1;
      var equipes = '<div class="ev-sec"><h4>👥 Équipes du mois</h4><small>La classe est coupée en 2 équipes. Les points gagnés ce mois-ci s\'additionnent. Tu es chez les <b>' + esc(eq.liste[eq.moi] ? eq.liste[eq.moi].nom : "?") + '</b>.</small><div class="ev-eq">' + eq.liste.map(function (x, i) { return '<div class="ev-eqb' + (i === eq.moi ? " moi" : "") + '" style="--c:' + x.coul + '"><b>' + esc(x.nom) + "</b><small>" + fmtN(x.total) + " pts · " + x.membres + ' joueurs</small><i class="ev-hp"><i style="width:' + Math.round(x.total / tot * 100) + '%;background:' + x.coul + '"></i></i><ul class="ev-eqm">' + ((e2.stats && e2.stats.membres) || []).filter(function (m) { return m.e === i; }).map(function (m) { return '<li class="' + (m.moi ? "moi" : "") + '"><span>' + esc(m.p) + (m.moi ? " (toi)" : "") + "</span><b>" + fmtN(m.g) + "</b></li>"; }).join("") + "</ul></div>"; }).join("") + "</div></div>";
      var mc = e2.ma_carte, carteC = '<div class="ev-sec"><h4>🃏 Ma carte de classe</h4>' + (mc ? '<small>Ta carte unique. Les autres peuvent la trouver dans les packs mystères.</small><div class="ev-mc">' + (CLASSE_OK ? jc(Number(mc.carte), {}) : "") + "</div>" : '<small>Crée UNE carte unique à ton nom (emoji + titre). Tu la reçois en Légendaire, et les autres pourront la trouver dans les packs mystères.</small><form class="ev-cc" id="ev-cc"><select name="e">' + ["⭐", "🦊", "🐺", "🦁", "🐉", "🦄", "🐧", "🔥", "⚡", "👑", "😎", "🤖", "👻", "🍕", "🎮", "🎧"].map(function (x) { return "<option>" + x + "</option>"; }).join("") + '</select><input name="t" maxlength="30" placeholder="Ton titre (ex : Le roi du closing)" required><button class="btn btn-accent">Créer</button></form>') + "</div>";
      var code = '<div class="ev-sec"><h4>🎟️ Code secret</h4><small>Un code donné en cours ? Tape-le ici pour ta récompense.</small><form class="ev-df" id="ev-code"><input name="c" maxlength="20" placeholder="CODE" required autocomplete="off"><button class="btn btn-accent">Valider</button></form>' + (e2.admin ? '<form class="ev-adm" id="ev-codeadm"><b>🛠️ Créer un code (admin)</b><input name="c" maxlength="20" placeholder="NOEL2026" required><select name="t"><option value="dore">Boosters dorés</option><option value="leg">Boosters légendaires</option><option value="myth">Boosters mythiques</option><option value="pieces">Pièces</option></select><input name="n" type="number" min="1" value="1" placeholder="Quantité"><input name="m" type="number" min="1" value="30" placeholder="Nb d\'utilisations"><button class="btn btn-ghost">Créer le code</button></form>' : "") + "</div>";
      var st = e2.stats || {}, cnt = function (l) { var o = [0, 0, 0, 0, 0, 0]; (l || []).forEach(function (x) { o[x.r] = Number(x.n); }); return o; }, sm = cnt(st.moi), scl = cnt(st.classe), tm = sm.reduce(function (a, b) { return a + b; }, 0) || 1, tc = scl.reduce(function (a, b) { return a + b; }, 0) || 1;
      var chance = ((sm[3] + sm[4] + sm[5]) / tm) / (((scl[3] + scl[4] + scl[5]) / tc) || 1);
      var stats = '<div class="ev-sec"><h4>📊 Mes stats</h4><small>Ta chance : <b>' + (chance >= 1 ? "×" + chance.toFixed(2) + " par rapport à la classe 🍀" : "×" + chance.toFixed(2) + " (un peu moins que la moyenne)") + '</b></small><div class="ev-st">' + NOMS.map(function (n, i) { return '<div><span>' + n + "</span><b>" + fmtN(sm[i]) + "</b><small>" + (sm[i] / tm * 100).toFixed(1) + " % · classe " + (scl[i] / tc * 100).toFixed(1) + " %</small></div>"; }).join("") + "</div></div>";
      var xp = '<div class="ev-sec"><h4>🐣 Cartes vétéranes</h4><small>Tes cartes gagnent 1 XP à chaque duel gagné. Tous les 3 XP, elles montent d\'un niveau : +5 % d\'attaque, de défense et de PV en duel.</small>' + (e2.xp.length ? '<div class="ev-xp">' + e2.xp.map(function (x) { return '<div>' + jc(x.carte, {}) + "<b>Niv. " + x.niv + "</b><small>" + x.xp + " XP</small></div>"; }).join("") + "</div>" : '<p class="obj-t">Gagne un duel pour faire évoluer tes cartes.</p>') + "</div>";
      var notif = window.Notification && Notification.permission !== "granted" ? '<button type="button" class="btn btn-ghost btn-wide ev-notif" data-ev-notif>🔔 Activer les alertes (messages, happy hour, marché noir, défis)</button>' : "";
      var et5 = r[5], libres = et5.cartes.filter(function (x) { return !x.a; }).length;
      var coffre = '<div class="ev-sec ev-eter"><h4>♾️ Coffre éternel</h4><small>1 essai gratuit par jour. Une toute petite chance de trouver une des <b>' + libres + ' cartes Éternelles</b> encore libres : chacune n\'existe qu\'en 1 seul exemplaire au monde. Sinon, quelques pièces.</small><div class="ev-eterl">' + et5.cartes.map(function (x) { return '<span class="' + (x.a ? "prise" : "") + '" data-jc-voir="' + x.id + '">' + esc(TC.carte(x.id).metier) + "<em>" + (x.a ? (x.moi ? "✅ à toi" : "🔒 " + esc(x.a)) : "libre") + "</em></span>"; }).join("") + '</div>' + (et5.coffre_pris ? '<p class="obj-t">Déjà ouvert aujourd\'hui, reviens demain ♾️</p>' : '<button type="button" class="btn btn-accent btn-wide" data-ev-coffre>♾️ Ouvrir le coffre éternel</button>') + "</div>";
      box.innerHTML = notif + hb + coffre + marche + noel + roue + serie + cad + duels + tour + equipes + defis + carteC + code + prof + xp + stats + bad;
      if (!CLASSE_OK && mc) chargeClasse(function () { if (CARTE_T === "events") renderEvents(); });

    }).catch(function (er) { box.innerHTML = '<div class="empty"><b>Événements indisponibles</b>' + esc(er.message) + "</div>"; });
  }
  /* ===== Guide des raretés : un exemple de chaque cadre ===== */
  function guideRar() {
    var L = [
      [TC.id(0, 0, 0, 0, 0), "Commune", "★", "#9aa3ad", "Cadre simple, sans reflet. La plupart des cartes."],
      [TC.id(0, 1, 1, 1, 0), "Rare", "★★", "#4cc38a", "Cadre vert. Fréquente."],
      [TC.id(0, 2, 2, 2, 0), "Très rare", "★★★", "#4aa8ff", "Cadre bleu. Moins fréquente."],
      [TC.id(0, 3, 3, 3, 0), "Épique", "★★★★", "#b06cff", "Cadre violet + reflet holographique."],
      [TC.id(0, 4, 4, 4, 0), "Légendaire", "★★★★★", "#ffb020", "Cadre orange doré + reflet holographique."],
      [TC.id(0, 5, 5, 5, 0), "Mythique", "★★★★★★", "#ff2d95", "Cadre rose néon + gros reflet. Très dure à avoir."],
      [TC.id(0, 5, 0, 6, 3), "Cosmique", "🌌", "#22d3ee", "Fond galaxie étoilé, cadre cyan-violet. Exemplaires numérotés, ultra rare."],
      [DIPLOME, "Ultime", "👑", "#ffd76a", "Cadre en or qui tourne, fond noir et or. Les légendes de l'histoire : calendrier (1 sur 10), Léonard de Vinci (1 sur 5 000), Napoléon (10 cadeaux)."],
      [ETER_ID[0], "Éternelle", "♾️", "#e9d8ff", "Cadre arc-en-ciel nacré qui tourne. 1 seul exemplaire au monde : le premier qui la tire la garde pour toujours."]];
    var m = document.createElement("div"); m.className = "ev-modal"; m.innerHTML = '<div class="ev-mbox gr-box"><button type="button" class="ev-x" data-ev-x>✕</button><h3 class="gr-h">💎 Les raretés</h3><p class="obj-t">De la plus courante à la plus rare. Regarde le <b>cadre</b> et le <b>bas de la carte</b> pour savoir ce que tu as.</p>' +
      L.map(function (x, i) { return '<div class="gr-l" style="--rc:' + x[3] + '"><div class="gr-c">' + jc(x[0], {}) + '</div><div class="gr-t"><span class="gr-n">' + (i + 1) + "</span><b>" + x[2] + " " + x[1] + "</b><small>" + esc(x[4]) + "</small></div></div>"; }).join("") + "</div>";
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest("[data-ev-x]")) m.remove(); }); document.body.appendChild(m);
  }
  document.addEventListener("click", function (e) { if (e.target.closest("[data-guide-rar]")) { e.preventDefault(); guideRar(); } });
  /* ===== ♾️ ouverture du coffre éternel : le coffre tremble, se fend de lumière, s'ouvre ===== */
  function coffreFx() {
    var ov = document.createElement("div"); ov.id = "tc-coffre"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="cf-ciel"><i></i><i></i><i></i></div><p class="cf-k">COFFRE ÉTERNEL</p><p class="cf-t">Touche le coffre pour l\'ouvrir</p>' +
      '<button type="button" class="cf-box" aria-label="Ouvrir le coffre"><span class="cf-halo"></span><span class="cf-cou"><i></i></span><span class="cf-corps"><b>♾️</b></span><span class="cf-fentes"></span></button><div class="cf-res"></div>';
    document.body.appendChild(ov); document.body.style.overflow = "hidden"; try { SON.fond(true); SON.apparait(); } catch (x) {}
    var req = plusApi("coffre"), ouvert = false;
    req.catch(function (er) { toast(er.message); ov.remove(); document.body.style.overflow = ""; });
    var box = ov.querySelector(".cf-box");
    box.addEventListener("click", function () {
      if (ouvert) return; ouvert = true; ov.querySelector(".cf-t").textContent = "…";
      var coups = 0, tape = function () { coups++; box.classList.remove("cf-sec"); void box.offsetWidth; box.classList.add("cf-sec"); try { SON.coup(coups === 3); navigator.vibrate && navigator.vibrate(coups * 40); } catch (x) {} ov.dataset.f = coups; };
      tape(); setTimeout(tape, 650); setTimeout(tape, 1300);
      Promise.all([req, new Promise(function (ok) { setTimeout(ok, 1900); })]).then(function (r) {
        var d = r[0]; ov.classList.add("cf-ouvre", d.eternelle ? "cf-gagne" : "cf-rate"); try { if (d.eternelle) SON.myth(true); else SON.charge(2); } catch (x) {}
        var res = ov.querySelector(".cf-res");
        setTimeout(function () {
          if (d.eternelle) {
            var c = d.packs[0][0]; ov.querySelector(".cf-k").textContent = "♾️ CARTE ÉTERNELLE ♾️"; ov.querySelector(".cf-t").textContent = "La seule au monde · elle est à toi pour toujours !";
            res.innerHTML = '<div class="cf-carte">' + jc(c.id, { xl: true }) + '</div><button type="button" class="btn btn-accent" data-cf-x>Ajouter à ma collection</button>'; try { confettis(); SON.victoire(); } catch (x) {}
          } else {
            ov.querySelector(".cf-k").textContent = "PAS D'ÉTERNELLE CETTE FOIS"; ov.querySelector(".cf-t").textContent = "Le coffre était rempli de pièces. Reviens demain !";
            res.innerHTML = '<div class="cf-pieces">' + Array.apply(null, Array(14)).map(function (_, i) { return '<i style="--i:' + i + ';--x:' + (Math.random() * 240 - 120).toFixed(0) + 'px">🪙</i>'; }).join("") + "<b>+" + d.pieces + ' 🪙</b></div><button type="button" class="btn btn-accent" data-cf-x>OK</button>';
          }
          res.classList.add("on");
        }, 900);
      }).catch(function () {});
    });
    ov.addEventListener("click", function (e) { if (e.target.closest("[data-cf-x]")) { ov.remove(); document.body.style.overflow = $("#cartes").hidden ? "" : "hidden"; try { if ($("#cartes").hidden) SON.fond(false); } catch (x) {} jeuProfil().catch(function () {}); renderEvents(); } });
  }
  function evProfil(code) {
    var m = document.createElement("div"); m.className = "ev-modal"; m.innerHTML = '<div class="ev-mbox"><p class="obj-t">Chargement…</p></div>'; document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest("[data-ev-x]")) m.remove(); });
    plusApi("profil_voir", code ? { code: code } : {}).then(function (p) {
      var b = m.querySelector(".ev-mbox");
      b.innerHTML = '<button type="button" class="ev-x" data-ev-x>✕</button><div class="ev-ph"><b>' + esc(p.pseudo) + "</b>" + (p.titre ? '<em>« ' + esc(p.titre) + " »</em>" : "") + "<small>" + fmtN(p.points) + " points · " + fmtN(p.uniques) + " cartes · " + fmtN(p.packs) + ' boosters</small></div><div class="ev-p3">' + p.cartes.map(function (id) { return jc(id, {}); }).join("") + "</div>" +
        (p.badges.length ? '<div class="ev-pb">' + p.badges.map(function (x) { return '<span title="' + esc(x.nom) + '">' + x.emo + " " + esc(x.nom) + "</span>"; }).join("") + "</div>" : '<p class="obj-t">Pas encore de badge.</p>') +
        (p.moi ? '<div class="ev-pe"><h4>Modifier</h4><label>Titre <select id="ev-tit"><option value="">Aucun</option>' + p.titres.concat([(CURSUS ? "Fan de Cursus" : "Fan de Tissa"), "Collectionneur fou", "Roi des boosters", "Chasseur de Cosmiques"]).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return "<option" + (x === p.titre ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + '</select></label><p class="obj-t">Touche 3 cartes parmi tes meilleures :</p><div class="ev-pick" id="ev-pick"><p class="obj-t">Chargement…</p></div><button type="button" class="btn btn-accent btn-wide" data-ev-save>Enregistrer mon profil</button></div>' : "");
      if (p.moi) { var sel = p.cartes.slice(); api5("collection", { tri: "puissance" }).then(function (d) { var pk = m.querySelector("#ev-pick"); if (!pk) return; var ids = d.cartes.slice(0, 24).map(function (x) { return Number(x.carte); }); p.cartes.forEach(function (id) { if (ids.indexOf(id) < 0) ids.unshift(id); });
        var dessine = function () { pk.innerHTML = ids.map(function (id) { return '<div class="ev-pc' + (sel.indexOf(id) >= 0 ? " on" : "") + '" data-ev-pc="' + id + '">' + jc(id, {}) + "</div>"; }).join(""); }; dessine();
        pk.addEventListener("click", function (e) { var c = e.target.closest("[data-ev-pc]"); if (!c) return; e.stopPropagation(); var id = +c.dataset.evPc, i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else { if (sel.length >= 3) sel.shift(); sel.push(id); } dessine(); }, true); });
        b.querySelector("[data-ev-save]").addEventListener("click", function () { plusApi("profil_set", { cartes: sel, titre: b.querySelector("#ev-tit").value }).then(function () { toast("✅ Profil enregistré"); m.remove(); }).catch(function (er) { toast(er.message); }); }); }
    }).catch(function (er) { m.querySelector(".ev-mbox").innerHTML = '<button type="button" class="ev-x" data-ev-x>✕</button><p>' + esc(er.message) + "</p>"; });
  }
  function evDuel(id) {
    var m = $(".ev-duelm"); if (!m) { m = document.createElement("div"); m.className = "ev-modal ev-duelm"; document.body.appendChild(m); }
    m.innerHTML = '<div class="ev-mbox"><p class="obj-t">Connexion au duel…</p></div>';
    var stop = function () { clearInterval(EV.dt); EV.dt = null; m.remove(); };
    var bar = function (c) { return '<i class="ev-hp"><i style="width:' + Math.max(0, Math.round(c.pv / c.max * 100)) + '%"></i></i>'; };
    var vue = function (d) {
      var D = d.duel, M = D.moi[D.i_moi], L = D.lui[D.i_lui], b = m.querySelector(".ev-mbox"); if (!b) return;
      b.innerHTML = '<button type="button" class="ev-x" data-ev-x>✕</button><div class="ev-dh"><b>⚔️ Duel contre ' + esc(D.adv) + "</b><small>" + (D.statut === "fini" ? (D.gagne ? "🏆 Tu as gagné ! +40 🪙" : "😵 Tu as perdu…") : D.mon_tour ? "🟢 À toi de jouer !" : "⏳ Tour de " + esc(D.adv) + "…") + "</small></div>" +
        '<div class="ev-arene"><div class="ev-cb lui">' + (L ? jc(L.id, {}) + bar(L) + "<small>" + L.pv + " / " + L.max + " PV</small>" : "") + "</div><div class=\"ev-vs\">VS</div><div class=\"ev-cb moi\">" + (M ? jc(M.id, {}) + bar(M) + "<small>" + M.pv + " / " + M.max + " PV</small>" : "") + "</div></div>" +
        '<div class="ev-log">' + D.log.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" +
        (D.statut === "en_cours" ? '<div class="ev-coups"><button type="button" class="btn btn-accent" data-ev-coup="attaque"' + (D.mon_tour ? "" : " disabled") + '>⚔️ Attaque</button><button type="button" class="btn btn-accent" data-ev-coup="special"' + (D.mon_tour && M && M.sp > 0 ? "" : " disabled") + ">💥 Spécial (" + (M ? M.sp : 0) + ')</button><button type="button" class="btn btn-ghost" data-ev-coup="garde"' + (D.mon_tour ? "" : " disabled") + '>🛡️ Garde</button><button type="button" class="btn btn-ghost" data-ev-coup="fuir">🏳️ Abandon</button></div><small class="ev-tip">90 s sans jouer = défaite</small>' : "");
      if (D.statut === "fini" && EV.dt) { clearInterval(EV.dt); EV.dt = null; if (D.gagne) { try { confettis(); } catch (x) {} } }
    };
    var maj = function () { plusApi("duel_etat", { id: id }).then(vue).catch(function () {}); };
    m.onclick = function (e) { if (e.target === m || e.target.closest("[data-ev-x]")) { stop(); if (CARTE_T === "events") renderEvents(); return; } var c = e.target.closest("[data-ev-coup]"); if (c && !c.disabled) { m.querySelectorAll("[data-ev-coup]").forEach(function (x) { x.disabled = true; }); plusApi("duel_jouer", { id: id, coup: c.dataset.evCoup }).then(vue).catch(function (er) { toast(er.message); maj(); }); } };
    clearInterval(EV.dt); EV.dt = setInterval(maj, 2000); maj();
  }
  $("#cartes-b").addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest("[data-ev-happy]")) return evPack("happy_ouvre", "leg", "BOOSTER HAPPY HOUR");
    if (t.closest("[data-ev-coffre]")) { coffreFx(); return; }
    var vj = t.closest("#cartes-b .ev-eterl [data-jc-voir]"); if (vj) return montreJc(+vj.dataset.jcVoir, 0);
    if (t.closest("[data-ev-serie]")) return evPack("serie_carte", "dore", "CARTE DU 7e JOUR");
    var cd = t.closest("[data-ev-cad]"); if (cd) { var idc = +cd.dataset.evCad; pkCorps.nom = "PACK MYSTÈRE"; setTimeout(function () { pkCorps.nom = null; }, 1500); ouvrePack("myth", 1, function () { return plusApi("cadeau_ouvrir", { id: idc }).then(function (d) { return api5("profil").then(function (p) { d.etat = p.etat; return d; }); }); }, "PACK MYSTÈRE"); setTimeout(renderEvents, 4000); return; }
    var mk = t.closest("[data-ev-mk]"); if (mk) { var sl = +mk.dataset.evMk; if (!confirm("Acheter cette carte au marché noir ?")) return; pkCorps.nom = "MARCHÉ NOIR"; setTimeout(function () { pkCorps.nom = null; }, 1500); ouvrePack("leg", 1, function () { return plusApi("marche_acheter", { slot: sl }).then(function (d) { return api5("profil").then(function (p) { d.etat = p.etat; return d; }); }); }, "MARCHÉ NOIR"); setTimeout(renderEvents, 4000); return; }
    if (t.closest("[data-ev-notif]")) { Notification.requestPermission().then(function (p) { toast(p === "granted" ? "🔔 Alertes activées !" : "Alertes refusées"); renderEvents(); }); return; }
    if (t.closest("[data-ev-noel]") && !t.closest("[data-ev-noel]").disabled) return evPack("noel_ouvre", "dore", "BOOSTER DE NOËL");
    var pr = t.closest("[data-ev-profil]"); if (pr) return evProfil(pr.dataset.evProfil);
    var du = t.closest("[data-ev-duel]"); if (du) return evDuel(+du.dataset.evDuel);
    var ac = t.closest("[data-ev-acc]"); if (ac) { plusApi("duel_accepter", { id: +ac.dataset.evAcc }).then(function () { evDuel(+ac.dataset.evAcc); }).catch(function (er) { toast(er.message); renderEvents(); }); return; }
    var rf = t.closest("[data-ev-ref]"); if (rf) { plusApi("duel_accepter", { id: +rf.dataset.evRef, non: 1 }).then(renderEvents).catch(function (er) { toast(er.message); }); return; }
    var rw = t.closest("[data-ev-roue]"); if (rw && !rw.disabled) { rw.disabled = true; plusApi("roue").then(function (d) { var n = d.lots.length, dk = $("#rw-d"), fin = 360 * 6 + (360 - (d.k + 0.5) * 360 / n);
      if (dk) { dk.style.transition = "transform 4.2s cubic-bezier(.15,.85,.2,1)"; dk.style.transform = "rotate(" + fin + "deg)"; }
      try { SON.apparait(); } catch (x) {}
      setTimeout(function () { toast("🎡 Tu gagnes : " + d.lot + " !"); try { confettis(); } catch (x) {} jeuProfil().then(function () { if (CARTE_T === "events") renderEvents(); }); }, 4400); }).catch(function (er) { toast(er.message); rw.disabled = false; }); }
  });
  $("#cartes-b").addEventListener("submit", function (e) {
    if (e.target.id === "ev-cf") { e.preventDefault(); plusApi("cadeau_envoyer", { code: e.target.c.value }).then(function () { toast("🎁 Pack mystère envoyé !"); renderEvents(); }).catch(function (er) { toast(er.message); }); return; }
    if (e.target.id === "ev-cc") { e.preventDefault(); pkCorps.nom = "MA CARTE DE CLASSE"; setTimeout(function () { pkCorps.nom = null; }, 1500); var emo = e.target.e.value, tit = e.target.t.value; ouvrePack("leg", 1, function () { return plusApi("carte_classe", { emo: emo, titre: tit }).then(function (d) { return new Promise(function (ok) { chargeClasse(function () { ok(d); }); }).then(function () { return api5("profil"); }).then(function (p) { d.etat = p.etat; return d; }); }); }, "MA CARTE DE CLASSE"); setTimeout(renderEvents, 4500); return; }
    if (e.target.id === "ev-code") { e.preventDefault(); plusApi("code", { code: e.target.c.value }).then(function (d) { var r = d.recompense || {}, k = Object.keys(r)[0]; toast("🎟️ Code validé : +" + r[k] + " " + ({ dore: "booster(s) doré(s)", leg: "booster(s) légendaire(s)", myth: "booster(s) mythique(s)", pieces: "🪙", bonus: "booster(s)" }[k] || k)); try { confettis(); } catch (x) {} jeuProfil(); renderEvents(); }).catch(function (er) { toast(er.message); }); return; }
    if (e.target.id === "ev-codeadm") { e.preventDefault(); var f = e.target; plusApi("code_creer", { code: f.c.value, type: f.t.value, n: +f.n.value, max: +f.m.value }).then(function () { toast("✅ Code " + f.c.value.toUpperCase() + " créé"); f.reset(); }).catch(function (er) { toast(er.message); }); return; }
    if (e.target.id !== "ev-df") return; e.preventDefault();
    plusApi("duel_defier", { code: e.target.c.value }).then(function (d) { toast("⚔️ Défi envoyé ! Le duel commence dès qu'il accepte"); renderEvents(); var att = setInterval(function () { plusApi("duel_etat", { id: d.id }).then(function (x) { if (x.duel.statut === "en_cours") { clearInterval(att); evDuel(d.id); } else if (x.duel.statut !== "attente") clearInterval(att); }).catch(function () { clearInterval(att); }); }, 3000); setTimeout(function () { clearInterval(att); }, 600000); }).catch(function (er) { toast(er.message); });
  });
  function renderClassement() {
    var box = $("#cartes-c"); box.innerHTML = '<p class="obj-t">Chargement du classement…</p>';
    Promise.all([api5("classement"), CURSUS ? plusApi("ev2").catch(function () { return {}; }) : Promise.resolve({})]).then(function (rr) {
      var d = rr[0], tx = ((rr[1].stats || {}).totaux) || [];
      d.top.forEach(function (x) { var t = tx.find(function (y) { return x.moi ? y.moi : y.p === x.pseudo && Number(y.pts) === Number(x.points); }); x.total = t ? Number(t.total) : Number(x.points); });
      JEU.etat = d.etat; var e = d.etat, moiDedans = d.top.some(function (x) { return x.moi; });
      var ligne = function (x, i) { var m = x.meilleure ? TC.carte(x.meilleure) : null; return '<div class="cl-l' + (x.moi ? " moi" : "") + '"><span class="cl-r">' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : "#" + (i + 1)) + '</span><div class="cl-n"><b>' + esc(x.pseudo) + (x.moi ? " (toi)" : "") + "</b><small>" + fmtN(x.uniques) + " cartes" + (m ? " · meilleure : " + esc(m.metier) + " " + esc(m.rarete.toLowerCase()) : "") + '</small></div><b class="cl-p">' + (JEU.clT === "cartes" ? fmtN(x.uniques) + "<small>cartes</small>" : JEU.clT === "total" ? fmtN(x.total) + "<small>points gagnés</small>" : fmtN(x.points) + "<small>points actuels</small>") + (JEU.clT !== "cartes" && x.total > x.points ? '<small class="cl-alt">' + (JEU.clT === "total" ? "actuels : " + fmtN(x.points) : "total : " + fmtN(x.total)) + "</small>" : "") + "</b></div>"; };
      var top = d.top.slice(); if (JEU.clT === "total") top.sort(function (a, b) { return (b.total || 0) - (a.total || 0); }); if (JEU.clT === "cartes") top.sort(function (a, b) { return (b.uniques || 0) - (a.uniques || 0) || (b.points || 0) - (a.points || 0); });
      var co = d.cosmiques || { trouvees: 0, max: 50, liste: [] };
      box.innerHTML = '<div class="cosmo-box"><b>🌌 Cosmiques trouvées : ' + co.trouvees + " / " + co.max + "</b><small>Seulement 50 dans tout le jeu. Une fois toutes trouvées, il faudra les échanger.</small>" +
        (co.liste.length ? '<div class="cosmo-l">' + co.liste.map(function (x) { var c = TC.carte(x.carte); return '<button type="button" class="cosmo-i" data-jc-voir="' + x.carte + '" data-cosmo="' + x.num + '"><b>N° ' + x.num + "</b> " + esc(c ? c.metier + " · " + c.secteur : "") + "<small>" + (x.pseudo === "—" ? "Pas encore attribuée" : esc(x.pseudo) + (x.moi ? " (toi)" : "")) + "</small></button>"; }).join("") + "</div>" : "") + "</div>" +
        '<div class="cl-tabs" role="tablist"><button type="button" data-cl-t="points" aria-pressed="' + (!JEU.clT || JEU.clT === "points") + '">🏆 Points actuels</button><button type="button" data-cl-t="total" aria-pressed="' + (JEU.clT === "total") + '">💰 Total gagné</button><button type="button" data-cl-t="cartes" aria-pressed="' + (JEU.clT === "cartes") + '">🃏 Nombre de cartes</button></div>' +
        (JEU.clT === "cartes" ? '<p class="obj-t">Classement par nombre de cartes différentes (les doubles ne comptent pas).</p>' : JEU.clT === "total" ? '<p class="obj-t">Total gagné = tous les points gagnés depuis le début, même ceux dépensés dans le pack ultime.</p>' : '<p class="obj-t">Classement par points : Commune 1 · Rare 4 · Très rare 15 · Épique 60 · Légendaire 300 · Mythique 2 000 · Cosmique 10 000 · Ultime 10 000 · Éternelle 75 000 (chaque carte compte une fois).</p>') +
        '<div class="cl">' + top.map(ligne).join("") + (moiDedans ? "" : '<div class="cl-sep">…</div>' + ligne({ pseudo: e.pseudo, points: e.points, total: (function () { var t = tx.find(function (y) { return y.moi; }); return t ? Number(t.total) : e.points; })(), uniques: e.uniques, meilleure: e.meilleure, moi: true }, JEU.clT === "points" || !JEU.clT ? e.rang - 1 : top.length)) + "</div>" +
        '<form class="pr-f" id="cl-ps" style="margin-top:14px"><h4>Ton pseudo dans le classement</h4><input name="p" maxlength="20" value="' + esc(e.pseudo) + '" required><button class="btn btn-ghost">Changer</button></form>';
    }).catch(function (er) { box.innerHTML = '<div class="empty"><b>Classement indisponible</b>' + esc(er.message) + "</div>"; });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-cl-t]"); if (b) { JEU.clT = b.dataset.clT; renderClassement(); } });
  $("#cartes-b").addEventListener("change", function (e) {
    if (e.target.id === "jc-fr") { JEU.fr = e.target.value; renderCollection(); }
    if (e.target.id === "jc-fs") { JEU.fs = e.target.value; renderCollection(); }
    if (e.target.id === "jc-tri") { JEU.tri = e.target.value; renderCollection(); }
  });
  $("#cartes-b").addEventListener("submit", function (e) {
    if (e.target.id !== "cl-ps") return; e.preventDefault();
    api5("pseudo", { pseudo: e.target.p.value }).then(function () { toast("Pseudo changé ✓"); renderClassement(); }).catch(function (er) { toast(er.message); });
  });
  $("#cartes-b").addEventListener("click", function (e) {
    if (e.target.closest("#jc-plus")) { JEU.page++; renderCollection(true); return; }
    if (e.target.closest("#jc-dbl")) { JEU.dbl = !JEU.dbl; renderCollection(); return; }
    var vd = e.target.closest("[data-vend-dbl]");
    if (vd) {
      vd.disabled = true;
      api5("vendre", { carte: +vd.dataset.vendDbl }).then(function (d) {
        if (d.vendues) compteQ("vend"); JEU.etat = d.etat; majPackBtn(); toast("+" + fmtN(d.gain) + " pièces 🪙");
        var w = vd.closest(".jc-dw"); if (w) { w.classList.add("jc-vendu"); setTimeout(function () { w.remove(); }, 350); }
        JEU.col = JEU.col.filter(function (y) { return +y.carte !== +vd.dataset.vendDbl; });
        var ch = $("#jc-dbl"); if (ch) { var m = ch.textContent.match(/(\d[\d\s\u202f]*)$/); var nn = m ? +m[1].replace(/\D/g, "") - 1 : 0; ch.textContent = "👯 Mes doubles · " + fmtN(Math.max(0, nn)); }
      }).catch(function (er) { toast(er.message); vd.disabled = false; });
      return;
    }
    var va = e.target.closest("#vend-all");
    if (va) {
      if (!va.dataset.ok) { va.dataset.ok = "1"; va.textContent = "Sûr ? Tu gardes 1 exemplaire de chaque carte (les Cosmiques ne se vendent pas). Touche pour confirmer"; va.classList.add("vend-c"); return; }
      va.disabled = true;
      api5("vendre", {}).then(function (d) { if (d.vendues) compteQ("vend"); JEU.etat = d.etat; majPackBtn(); toast(d.vendues ? d.vendues + " double" + (d.vendues > 1 ? "s" : "") + " vendu" + (d.vendues > 1 ? "s" : "") + " · +" + fmtN(d.gain) + " pièces 🪙" : "Aucun double à vendre pour l'instant"); renderCollection(); }).catch(function (er) { toast(er.message); va.disabled = false; });
      return;
    }
    if (e.target.closest("[data-scream]")) { screamer(); return; }
    var dm = e.target.closest("[data-demo]");
    if (dm) { var r = +dm.dataset.demo; ouvrePack(r === 4 ? "leg" : "myth", 1, function () { return Promise.resolve(demoPack(r)); }, "DÉMO " + (r === 4 ? "LÉGENDAIRE" : r === 5 ? "MYTHIQUE" : r === 7 ? "CARTE ULTIME" : r === 8 ? "BLAGUE" : "COSMIQUE")); var po = $("#packo"); if (po) po.dataset.demo = "1"; return; }
    if (e.target.closest("[data-pk-mega]")) { ouvrePack("stock", 1, function () { return api5("pack_perso", { mega: 1 }); }, "MÉGA PACK"); return; }
    if (e.target.closest("[data-pk-cadeau]")) { ouvrePack("myth", 1, function () { return api5("pack_perso", { cadeau: 1 }); }, "PACK EXCLUSIF"); return; }
    if (e.target.closest("[data-pk-perso]")) { ouvrePack("dore", 1, function () { return api5("pack_perso"); }, "PACK " + String((JEU.perso && JEU.perso.nom) || "Sai'").toUpperCase()); return; }
    var ach = e.target.closest("[data-acheter]");
    if (ach) { ach.disabled = true; api5("acheter", { type: ach.dataset.acheter }).then(function (d) { compteQ("shop"); JEU.etat = d.etat; majPackBtn(); toast(ach.dataset.acheter === "dore" ? "🌟 Booster doré acheté !" : "🎴 Booster acheté !"); renderCartes(); }).catch(function (er) { toast(er.message); ach.disabled = false; }); return; }
    var v = e.target.closest("[data-jc-voir]"); if (v) { montreJc(+v.dataset.jcVoir, +v.dataset.cosmo || 0); return; }
    if (e.target.closest(".ech-pick")) return;
    var c = e.target.closest(".jc[data-jc]"); if (c && !e.target.closest(".packo")) montreJc(+c.dataset.jc, JEU.cosmo[c.dataset.jc]);
  });
  var VALEUR = [1, 2, 5, 20, 100, 500];
  function montreJc(id, cosmo) {
    var el = revEl(); FILE = [];
    var x = JEU.col.filter(function (y) { return +y.carte === +id; })[0], k = TC.carte(id), dbl = x && x.n > 1 && !k.cosmique ? x.n - 1 : 0;
    el.innerHTML = '<div class="rv-in"><p class="rv-k">' + esc(k.edition) + '</p><h3>' + esc(k.rarete) + '</h3><div class="rv-one">' + jc(id, { xl: true, cosmo: cosmo }) + '</div><div class="rv-a">' +
      (dbl ? '<button type="button" class="btn btn-ghost vend-1" data-vend="' + id + '">♻️ Vendre ' + (dbl > 1 ? "les " + dbl + " doubles" : "le double") + " · +" + fmtN(dbl * VALEUR[k.r]) + " 🪙</button>" : "") +
      (CURSUS && x && x.n >= 6 && !k.cosmique && !k.speciale && k.e !== 7 && k.s !== 26 ? '<button type="button" class="btn btn-accent vend-1 fus-btn" data-fusion>🔥 Fusionner 5 doubles → ' + esc(TC.EDITIONS[k.e === 5 ? 7 : k.e + 1]) + "</button>" : "") +
      (x ? '<button type="button" class="btn btn-ghost vend-1" data-ench-mettre>🔨 Mettre aux enchères</button>' : "") +
      '<button type="button" class="btn btn-accent" data-rv-ok>Fermer</button></div>' +
      (x ? '<form class="enc-new" id="enc-new" hidden><label>Prix de départ<input type="number" name="p" min="1" value="' + Math.max(1, VALEUR[k.r] * (k.cosmique ? 50 : 2)) + '" inputmode="numeric"></label><label>Durée<select name="h"><option value="1">1 heure</option><option value="6">6 heures</option><option value="24" selected>24 heures</option></select></label><small class="enc-taxe">Taxe de 10 % prélevée sur le prix de vente.</small><button class="btn btn-accent">Lancer l\'enchère</button></form>' : "") + "</div>";
    el.hidden = false;
    var me = el.querySelector("[data-ench-mettre]"), fe = el.querySelector("#enc-new");
    if (me) me.onclick = function (ev) { ev.stopPropagation(); fe.hidden = false; me.hidden = true; };
    if (fe) { fe.onclick = function (ev) { ev.stopPropagation(); }; fe.onsubmit = function (ev) { ev.preventDefault(); var bt = fe.querySelector("button"); bt.disabled = true; api5("mettre", { carte: id, prix: +fe.p.value, heures: +fe.h.value }).then(function () { toast("🔨 Enchère lancée !"); el.hidden = true; ENC.vue = "miennes"; CARTE_T = "encheres"; renderCartes(); }).catch(function (er) { toast(er.message); bt.disabled = false; }); }; }
    var fu = el.querySelector("[data-fusion]");
    if (fu) fu.onclick = function (ev) { ev.stopPropagation(); fu.disabled = true; fu.textContent = "🔥 Fusion en cours…";
      plusApi("fusion", { carte: id }).then(function (d) { x.n -= 5; var y = JEU.col.filter(function (z) { return +z.carte === +d.carte; })[0]; if (y) y.n++; else JEU.col.unshift({ carte: d.carte, n: 1, r: d.r }); ALB.d = null; toast("🔥 Fusion réussie : " + TC.carte(d.carte).edition + " !"); fusFx(); montreJc(d.carte, 0); if (CARTE_T === "collection") renderCollection(); }).catch(function (er) { toast(er.message); fu.disabled = false; fu.textContent = "🔥 Réessayer la fusion"; }); };
    var v = el.querySelector("[data-vend]");
    if (v) v.onclick = function (ev) { ev.stopPropagation(); v.disabled = true; api5("vendre", { carte: id }).then(function (d) { if (d.vendues) compteQ("vend"); JEU.etat = d.etat; majPackBtn(); toast("+" + fmtN(d.gain) + " pièces 🪙"); el.hidden = true; if (CARTE_T === "collection") renderCollection(); }).catch(function (er) { toast(er.message); v.disabled = false; }); };
  }
  /* --- ouverture --- */
  // faux booster pour voir la musique et les animations (rien n'est envoyé au serveur)
  function demoPack(r) {
    var id = function (s, m, k, e, n) { return ((((s * 6 + m) * 12 + k) * 8 + e) * 160 + n) + 1; }, R = function (n) { return Math.floor(Math.random() * n); };
    var p = [0, 0, 1, 2].map(function (x) { var m = x ? 1 : 0, e = x === 2 ? 3 : x; return { id: id(R(24), m, R(12), e, R(160)), r: x, neuf: false }; });
    if (r === 4) p.push({ id: id(R(24), 4, R(12), 4, R(160)), r: 4, neuf: true });
    else if (r === 5) p.push({ id: id(R(24), 5, R(12), 5, R(160)), r: 5, neuf: true });
    else if (r === 7) p.push({ id: ULTIME, r: 5, neuf: true });
    else if (r === 8) p.push({ id: id(R(24), 1, R(12), 1, R(160)), r: 1, neuf: true, troll: 1 + R(TROLLS.length) });
    else p.push({ id: id(R(24), R(6), R(12), 6, R(160)), r: 5, neuf: true, cosmo: 1 + R(10) });
    return { ok: true, demo: true, packs: [p], etat: JEU.etat };
  }
  /* ---------- 😱 mode enfer (Cursus, réglé par l'admin pour un joueur) : screamers et petites galères, tout est faux ---------- */
  var ACX = null;
  document.addEventListener("pointerdown", function () { try { if (!ACX) ACX = new (window.AudioContext || window.webkitAudioContext)(); if (ACX.state === "suspended") ACX.resume(); } catch (x) {} });
  function enferOn() { return CURSUS && JEU.etat && JEU.etat.troll >= 100 && !JEU.admin; }
  function cri() {
    try {
      var a = ACX; if (!a) return; var t = a.currentTime, g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3); g.connect(a.destination);
      [1, 1.5, 2.02].forEach(function (k) { var o = a.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(820 * k, t); o.frequency.exponentialRampToValueAtTime(180 * k, t + 1.2); o.connect(g); o.start(t); o.stop(t + 1.3); });
      var n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * 1.2, a.sampleRate), dd = b.getChannelData(0); for (var i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length); n.buffer = b; var gn = a.createGain(); gn.gain.value = 0.25; n.connect(gn); gn.connect(g); n.start(t);
    } catch (x) {}
  }
  var SCREAM = ["👹", "💀", "👺", "🧟", "👻", "🤡"];
  function screamer() {
    if ($(".scream")) return;
    var el = document.createElement("div"); el.className = "scream";
    el.innerHTML = '<div class="sc-face">' + SCREAM[Math.floor(Math.random() * SCREAM.length)] + '</div><p class="sc-fin" hidden>😂 MDR T\'AS EU PEUR<small>Touche pour continuer</small></p>';
    document.body.appendChild(el); cri(); if (navigator.vibrate) try { navigator.vibrate([200, 60, 400]); } catch (x) {}
    setTimeout(function () { el.classList.add("sc-ok"); el.querySelector(".sc-fin").hidden = false; el.onclick = function (e) { e.stopPropagation(); el.remove(); }; }, 1400);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 6000);
  }
  var GALERES = [
    function () { document.documentElement.classList.add("g-envers"); toast("🙃 Oups, ton écran s'est retourné"); setTimeout(function () { document.documentElement.classList.remove("g-envers"); }, 3500); },
    function () { toast("🔋 Batterie critique : 1 %… branche vite ton téléphone !"); setTimeout(function () { toast("😂 Nan, elle va très bien ta batterie"); }, 4000); },
    function () { toast("🦠 Virus détecté sur ton téléphone ! Analyse en cours…"); setTimeout(function () { toast("🤡 Le seul virus ici c'est toi"); }, 4000); },
    function () { toast("⚠️ Ton compte sera supprimé dans 10 secondes…"); setTimeout(function () { toast("😈 …ou pas. Respire."); }, 4500); },
    function () { document.documentElement.classList.add("g-secoue"); setTimeout(function () { document.documentElement.classList.remove("g-secoue"); }, 1200); toast("🌋 Tremblement de terre !"); },
    function () { var p = document.createElement("div"); p.className = "g-pluie"; for (var i = 0; i < 24; i++) p.insertAdjacentHTML("beforeend", '<i style="left:' + Math.random() * 100 + "%;animation-delay:" + (Math.random() * 1.5).toFixed(2) + 's">💩</i>'); document.body.appendChild(p); setTimeout(function () { p.remove(); }, 4500); },
    function () { document.documentElement.classList.add("g-flou"); toast("👓 T'as besoin de lunettes ?"); setTimeout(function () { document.documentElement.classList.remove("g-flou"); }, 3500); },
    function () { toast("🎴 Toutes tes cartes ont été données à Hugo ✅"); setTimeout(function () { toast("😂 Mais non, elles sont toujours là"); }, 4000); },
    screamer
  ];
  function galere() {
    if (!enferOn() || document.hidden || $("#cartes").hidden) return;
    GALERES[Math.floor(Math.random() * GALERES.length)]();
  }
  setInterval(function () { if (enferOn() && Math.random() < 0.5) galere(); }, 40000);
  // Cursus : vraie déchirure du booster — le haut s'arrache, la lumière jaillit, les cartes sortent, le sachet tombe
  function pkDechire(btn, el, type) {
    var b = btn.getBoundingClientRect(), box = el.querySelector(".po-in"), bb = box.getBoundingClientRect();
    var img = getComputedStyle(btn).backgroundImage.replace(/"/g, "'");
    var sc = document.createElement("div"); sc.className = "pk-scene pk-sc-" + type;
    sc.style.cssText = "left:" + (b.left - bb.left) + "px;top:" + (b.top - bb.top + box.scrollTop) + "px;width:" + b.width + "px;height:" + b.height + "px";
    var dents = "0% 100%"; for (var i = 0; i <= 20; i++) dents += "," + (i * 5) + "% " + (i % 2 ? 15 : 19) + "%"; // ligne de déchirure en zigzag
    var haut = "0 0,100% 0"; for (var j = 20; j >= 0; j--) haut += "," + (j * 5) + "% " + (j % 2 ? 15 : 19) + "%";
    sc.innerHTML = '<i class="pk-rayon"></i><span class="pk-sort"><i></i><i></i><i></i></span>' +
      '<span class="pk-corps" style="background-image:' + img + ";clip-path:polygon(" + dents.replace("0% 100%,", "") + ",100% 100%,0% 100%)" + '"></span>' +
      '<span class="pk-haut" style="background-image:' + img + ";clip-path:polygon(" + haut + ')"></span><i class="pk-flash"></i>';
    box.style.position = "relative"; box.appendChild(sc); btn.style.visibility = "hidden";
    if (navigator.vibrate) try { navigator.vibrate([20, 60, 20, 60, 80]); } catch (x) {}
  }
  function ouvrePack(type, nb, reqFn, titre) {
    if (enferOn() && !reqFn && Math.random() < 0.35) setTimeout(screamer, 800 + Math.random() * 1800);
    if (JEU.ouvre && Date.now() - JEU.ouvre < 4000) return; // la requête précédente n'est pas finie : on ignore ce clic
    var e = JEU.etat; if (!reqFn && (!e || (!e[type] && !(JEU.admin && type === "stock")))) return;
    JEU.ouvre = Date.now();
    nb = reqFn ? 1 : Math.max(1, Math.min(10, nb || 1, JEU.admin && type === "stock" ? 10 : e[type]));
    var el = $("#packo");
    if (!el) { el = document.createElement("div"); el.id = "packo"; el.className = "packo"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el); }
    el.className = "packo"; delete el.dataset.demo; delete el.dataset.ult; document.body.style.overflow = "hidden";
    el.innerHTML = '<div class="po-in"><p class="rv-k" id="po-k">' + (nb > 1 ? nb + " boosters · touche pour tout ouvrir" : "Touche le booster pour l'ouvrir") + '</p>' +
      (CURSUS ? '<button type="button" class="bst pk pk-' + type + " bst-" + type + (titre && /ULTIME/.test(titre) ? " pk-ult" : "") + ' po-bst" id="po-pack" aria-label="Ouvrir">' + (function () { var o = pkCorps.nom; if (titre) pkCorps.nom = titre; var h = pkCorps(type, null, nb > 1 ? "×" + nb + " · touche pour ouvrir" : "touche pour ouvrir"); pkCorps.nom = o; return h; })() + '<i class="po-tear"></i></button>' : '<button type="button" class="bst bst-' + type + ' po-bst" id="po-pack" aria-label="Ouvrir"><span class="bst-top">' + (CURSUS ? "CURSUS CARDS" : "TISSA CARDS") + '</span>' + (CURSUS ? '<span class="bst-logo" style="--w:130px">🎓</span>' : '<img src="/img/tissa.webp" alt="" width="130" height="85">') + '<span class="bst-emo">' + BST_EMO + '</span><b>' + esc(titre || ({ dore: "BOOSTER DORÉ", leg: "BOOSTER LÉGENDAIRE", myth: "BOOSTER MYTHIQUE" }[type] || "BOOSTER")) + (nb > 1 ? " ×" + nb : "") + '</b><i class="po-tear"></i></button>') + '<i class="po-halo" aria-hidden="true"></i><div id="po-res"></div><div class="rv-a" id="po-a"></div></div><div class="po-ciel" aria-hidden="true"></div>';
    el.insertAdjacentHTML("beforeend", '<button type="button" class="po-son" id="po-son" aria-label="Son">' + (SON.on() ? "🔊" : "🔇") + "</button>");
    if (CURSUS) { var FONDS = ["aurore", "nebuleuse", "soleil", "ocean", "lave", "foret", "tempete", "cristal"], fd; do { fd = FONDS[Math.floor(Math.random() * FONDS.length)]; } while (FONDS.length > 1 && fd === window.__poFond); window.__poFond = fd; el.dataset.fond = fd; el.insertAdjacentHTML("afterbegin", '<div class="po-fond" aria-hidden="true"><i></i><i></i><i></i><b></b></div>'); }
    el.hidden = false; SON.fond(true); SON.apparait();
    var req = (reqFn ? reqFn() : api5("ouvrir", { type: type, nb: nb })).then(function (d) { if (!reqFn) compteQPacks(nb); JEU.etat = d.etat; if (d.morceaux && d.morceaux.length) { var avant = (JEU.cri || [0, 0, 0, 0, 0]), nv = d.morceaux.filter(function (k, i, a) { return !avant[k - 1] && a.indexOf(k) === i; }); if (nv.length) { d._morc = nv; d._morcN = ((d.etat && d.etat.morceaux) || []).filter(function (n) { return n > 0; }).length; } } if (!reqFn) JEU.admin = !!d.admin; if (d.perso) JEU.perso = Object.assign({}, JEU.perso, d.perso); majPackBtn();
      if (d.gains && (d.gains.leg || d.gains.myth)) setTimeout(function () { toast(d.gains.myth ? "💗 Palier atteint : booster MYTHIQUE gagné !" : "🏆 Palier atteint : booster LÉGENDAIRE gagné !"); }, 1500); CNT("alt_pack"); return d; });
    req.then(function () { JEU.ouvre = 0; }, function () { JEU.ouvre = 0; });
    req.catch(function (er) { if (!/doucement/i.test(er.message)) toast(er.message); if ($("#cartes").hidden) SON.fond(false); el.hidden = true; document.body.style.overflow = ""; });
    var ouvert = false;
    el.dataset.type = type;
    el.onclick = function (ev) {
      if (ev.target.closest("#po-son")) { ev.target.closest("#po-son").textContent = SON.bascule() ? "🔊" : "🔇"; majSonBtn(); return; }
      if (!ouvert && !ev.target.closest("button:not(#po-pack)")) {
        ouvert = true; var pkb = $("#po-pack"); if (CURSUS && pkb.classList.contains("pk")) pkDechire(pkb, el, type); else pkb.classList.add("dechire"); SON.dechire();
        Promise.all([req, new Promise(function (ok) { setTimeout(ok, CURSUS ? 1650 : 200); })]).then(function (r) { var sc = el.querySelector(".pk-scene"); if (sc) sc.remove(); montreTirage(r[0], el); });
        return;
      }
      var c = ev.target.closest(".po-c");
      if (c && c.classList.contains("on")) { var z = c.classList.contains("po-zoom"); $$(".po-zoom", el).forEach(function (x) { x.classList.remove("po-zoom"); }); if (!z) c.classList.add("po-zoom"); return; }
      if (c) { retourneC(c, el); return; }
      if (!ev.target.closest("button")) {
        var zz = $$(".po-zoom", el); zz.forEach(function (x) { x.classList.remove("po-zoom"); });
        // toucher n'importe où : retourne la carte suivante
        var nx = !zz.length && el.querySelector(".po-c:not(.on):not(.po-charge)"); if (nx && !el.querySelector(".fx")) { retourneC(nx, el); return; }
        // tout est retourné : toucher n'importe où ouvre le booster suivant (on peut spammer)
        var enc = !el.dataset.ult && !zz.length && !nx && !el.querySelector(".fx") && !el.querySelector(".po-charge") && el.querySelector("#po-encore");
        if (enc) { enc.click(); return; }
        var sv = !zz.length && !nx && !el.querySelector(".fx") && el.querySelector("#po-next"); if (sv) { sv.click(); return; }
      }
      if (ev.target.closest("#po-all")) {
        $("#po-a").innerHTML = ""; toutRetourner(el);
        return;
      }
      if (ev.target.closest("#po-next")) { packSuivant(el); return; }
      if (ev.target.closest("#po-skip")) { passeFin(el); return; }
      if (ev.target.closest("#po-encore") && el.dataset.ult) { if (ECLAT_FX) { el.hidden = true; eclatFx(ECLAT_FX); return; } var nu = +el.dataset.ult, pu = (JEU.etat.prix_ultime || 100000) * nu; if ((JEU.etat.points || 0) < pu) { toast("Plus assez de points pour un autre pack ultime"); return; } ouvrePackUltime(nu); return; }
      if (ev.target.closest("#po-encore")) { var t = JEU.etat.myth ? "myth" : JEU.etat.leg ? "leg" : JEU.etat.dore ? "dore" : JEU.etat.bonus ? "bonus" : "stock"; ouvrePack(t, JEU.admin && t === "stock" ? 10 : Math.min(10, JEU.etat[t])); return; }
      if (ev.target.closest("#po-fin")) { if ($("#cartes").hidden) SON.fond(false); el.hidden = true; document.body.style.overflow = $("#cartes").hidden ? "" : "hidden"; renderCartes(); if (ECLAT_FX) eclatFx(ECLAT_FX); }
    };
  }
  /* tirage : booster par booster (5 cartes), puis récap si plusieurs boosters */
  function montreTirage(d, el) {
    var packs = d.packs.map(function (p) { return p.slice().sort(function (a, b) { return (a.cosmo ? 6 : a.r) - (b.cosmo ? 6 : b.r); }); });
    // morceau de Cosmique trouvé : il apparaît dans le booster comme une carte, avec l'animation Cosmique
    if (CURSUS && d._morc && packs.length) d._morc.forEach(function (k) { packs[packs.length - 1].push({ id: 0, r: 5, morc: k, morcN: d._morcN }); });
    var tout = [].concat.apply([], packs);
    tout.forEach(function (x) { if (x.cosmo) JEU.cosmo[x.id] = x.cosmo; });
    $("#po-pack").hidden = true; var ha = el.querySelector(".po-halo"); if (ha) ha.hidden = true; el.classList.add("po-ouvert");
    if (CURSUS && !el.dataset.demo && !d.demo && Math.random() < (JEU.etat && JEU.etat.troll ? JEU.etat.troll / 100 : 1 / 25)) { var pk = packs[0], vic = pk[pk.length - 1]; if (vic && !vic.cosmo && vic.r < 4 && vic.id !== ULTIME) vic.troll = 1 + Math.floor(Math.random() * TROLLS.length); }
    el._tir = { packs: packs, i: 0, tout: tout };
    // rapide : plusieurs boosters → direct au récap (les rares gardent leur animation) ; un seul booster → toutes les cartes d'un coup
    if (packs.length > 1) { montrePack(el); passeFin(el); return; }
    montrePack(el); toutRetourner(el);
  }
  function toutRetourner(el) {
    var l = $$(".po-c:not(.on)", el), rares = [];
    l.forEach(function (x) { if (+x.dataset.r >= 4) rares.push(x); else retourneC(x, el); });
    var i = 0; (function suite() { if (i >= rares.length) return; Promise.resolve(retourneC(rares[i++], el)).then(function () { setTimeout(suite, 60); }); })();
  }
  function montrePack(el) {
    var T = el._tir, cartes = T.packs[T.i], n = T.packs.length, multi = n > 1;
    $("#po-k").textContent = multi ? "Booster " + (T.i + 1) + " / " + n : "Touche chaque carte pour la retourner";
    $("#po-res").innerHTML = (multi ? '<div class="po-dots">' + T.packs.map(function (p, i) { var best = Math.max.apply(null, p.map(function (x) { return x.cosmo ? 6 : x.r; })); return '<i class="' + (i < T.i ? "fait po-dr" + best : i === T.i ? "cours" : "") + '"></i>'; }).join("") + "</div>" : "") +
      '<div class="po-cards">' + cartes.map(function (x, i) {
        var cz = !!x.cosmo;
        if (x.morc) return '<div class="po-c po-r5 po-cz po-morc" style="--i:' + i + '" data-r="6" data-id="0" data-morc="' + x.morc + '" data-morcn="' + (x.morcN || 0) + '"><div class="po-dos"><img src="/img/tissa.webp" alt="" width="54" height="35"></div><div class="po-face">' + morcCarte(x.morc) + "</div></div>";
        return '<div class="po-c po-r' + x.r + (cz ? " po-cz" : "") + '" style="--i:' + i + '" data-r="' + (cz ? 6 : x.troll ? 5 : x.r) + '" data-id="' + x.id + '"' + (cz ? ' data-cosmo="' + x.cosmo + '"' : "") + (x.troll ? ' data-troll="' + x.troll + '"' : "") + '><div class="po-dos"><img src="/img/tissa.webp" alt="" width="54" height="35"></div><div class="po-face">' + jc(x.id, { neuf: x.neuf, cosmo: x.cosmo }) + "</div></div>";
      }).join("") + "</div>";
    $("#po-a").innerHTML = '<button type="button" class="btn btn-accent" id="po-all">Tout retourner</button>' + (multi && T.i < n - 1 ? '<button type="button" class="linklike po-skip" id="po-skip">⏭ Passer à la fin</button>' : "");
    el.dataset.reste = cartes.length;
  }
  function packSuivant(el) {
    var T = el._tir, res = $("#po-cards") || el.querySelector(".po-cards");
    $("#po-a").innerHTML = "";
    if (res) res.classList.add("po-part");
    setTimeout(function () {
      T.i++;
      $("#po-res").innerHTML = '<div class="po-mini bst bst-' + esc(el.dataset.type || "stock") + '"><span class="bst-top">' + (CURSUS ? "CURSUS CARDS" : "TISSA CARDS") + '</span>' + (CURSUS ? '<span class="bst-logo" style="--w:80px">🎓</span>' : '<img src="/img/tissa.webp" alt="" width="80" height="52">') + '<b>' + (T.i + 1) + " / " + T.packs.length + "</b></div>";
      $("#po-k").textContent = "Booster " + (T.i + 1) + " / " + T.packs.length;
      setTimeout(function () { el.classList.remove("po-ouvert"); void el.offsetWidth; el.classList.add("po-ouvert"); montrePack(el); }, 280);
    }, 140);
  }
  function passeFin(el) {
    var T = el._tir; $("#po-a").innerHTML = "";
    var gros = [].concat.apply([], T.packs.slice(T.i)).filter(function (x) { return x.cosmo || x.r >= 4 || x.troll; });
    $$(".po-c:not(.on)", el).forEach(function (c) { c.classList.add("on"); });
    var k = 0;
    (function suite() {
      if (k >= gros.length) { recap(el); return; }
      var x = gros[k++], c = document.createElement("div"); c.dataset.r = x.cosmo ? 6 : x.troll ? 5 : x.r; c.dataset.id = x.id; if (x.cosmo) c.dataset.cosmo = x.cosmo; if (x.troll) c.dataset.troll = x.troll;
      el.classList.remove("po-leg", "po-myth", "po-cosmo"); void el.offsetWidth; el.classList.add(x.cosmo ? "po-cosmo" : x.r >= 5 ? "po-myth" : "po-leg");
      (CURSUS && !x.troll && !(TC.carte(x.id) || {}).speciale ? fxCursus(c, el, x.cosmo ? 6 : x.r) : fxCarte(c, el)).then(suite);
    })();
  }
  function recap(el) {
    var T = el._tir, tout = T.tout.filter(function (x) { return !x.morc; }), nbR = [0, 0, 0, 0, 0, 0, 0];
    tout.forEach(function (x) { nbR[x.cosmo ? 6 : x.r]++; });
    var neuves = tout.filter(function (x) { return x.neuf; }), pts = neuves.reduce(function (a, x) { return a + TC.carte(x.id).points; }, 0);
    var tri = tout.slice().sort(function (a, b) { return (b.cosmo ? 6 : b.r) - (a.cosmo ? 6 : a.r) || (b.neuf ? 1 : 0) - (a.neuf ? 1 : 0); });
    var best = tri.filter(function (x) { return x.cosmo || x.r >= 3; }); if (!best.length) best = tri.slice(0, 3);
    var noms = JR.concat(["Cosmique"]);
    $("#po-k").textContent = "Récap · " + T.packs.length + " boosters · " + tout.length + " cartes";
    $("#po-res").innerHTML = '<div class="po-recap"><div class="po-rh"><div><b>' + neuves.length + "</b><small>nouvelles cartes</small></div><div><b>+" + fmtN(pts) + "</b><small>points</small></div></div>" +
      '<div class="po-rr">' + nbR.map(function (v, i) { return v ? '<span class="tc-pill ' + (i === 6 ? "jrp6" : "jrp" + i) + '"><b>' + v + "</b> " + noms[i] + "</span>" : ""; }).join("") + "</div>" +
      '<p class="po-rt">🏆 Tes meilleures cartes tirées</p><div class="po-rg po-best">' + best.slice(0, 12).map(function (x, i) { return '<div class="po-rc" style="--i:' + i + '">' + jc(x.id, { neuf: x.neuf, cosmo: x.cosmo }) + "</div>"; }).join("") + "</div>" + (best.length > 12 ? '<p class="po-rt">+ ' + (best.length - 12) + " autres dans ta collection</p>" : "") + "</div>";
    var n = el.dataset.ult ? Math.floor((JEU.etat.points || 0) / ((JEU.etat.prix_ultime || 100000) * (+el.dataset.ult))) : nbBoost();
    $("#po-a").innerHTML = '<button type="button" class="btn btn-accent" id="po-fin">' + (el.dataset.demo ? "Fermer la démo" : "Ajouter à ma collection") + "</button>" + (n && !el.dataset.demo ? '<button type="button" class="linklike" id="po-encore" style="color:#cfe">Ouvrir encore (' + n + " dispo)" + (el.dataset.ult ? "" : " · ou touche n'importe où") + "</button>" : '<p class="rv-k">Prochain booster ' + esc(dans(JEU.etat.recharge)) + "</p>");
  }
  /* --- sons du jeu (synthétisés, aucun fichier) --- */
  var SON = (function () {
    var ctx = null, bus = null, fb = null, rev = null, boucle = null;
    function impulsion(sec, dec) { var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, dec); } return b; }
    function ac() {
      if (S.sonOff) return null;
      if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (e) { return null; }
        var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
        bus = ctx.createGain(); bus.gain.value = 0.7; bus.connect(comp);
        rev = ctx.createConvolver(); rev.buffer = impulsion(3, 2.6); var rg = ctx.createGain(); rg.gain.value = 0.55; rev.connect(rg); rg.connect(comp);
        fb = ctx.createGain(); fb.gain.value = 0.55; fb.connect(comp); var fr = ctx.createGain(); fr.gain.value = 0.8; fb.connect(fr); fr.connect(rev); }
      if (ctx.state === "suspended") ctx.resume(); return ctx;
    }
    var H = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
    // chants de Noël du domaine public (Jingle Bells, We Wish You a Merry Christmas, Deck the Halls) : clochettes, grelots, basse
    var NOEL_CH = [
      [[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]],
      [[67,1],[72,1],[72,.5],[74,.5],[72,.5],[71,.5],[69,1],[69,1],[69,1],[74,1],[74,.5],[76,.5],[74,.5],[72,.5],[71,1],[67,1],[67,1],[76,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[67,.5],[69,1],[74,1],[71,1],[72,3]],
      [[79,1.5],[77,.5],[76,1],[74,1],[72,1],[74,1],[76,1],[72,1],[74,.5],[76,.5],[77,.5],[74,.5],[76,1.5],[74,.5],[72,1],[71,1],[72,2],[0,2],[79,1.5],[77,.5],[76,1],[74,1],[72,1],[74,1],[76,1],[72,1],[74,.5],[76,.5],[77,.5],[74,.5],[76,1.5],[74,.5],[72,1],[71,1],[72,2]]
    ];
    var noelT = null, noelProchain = 0, noelCh = 0, noelI = 0, noelBeat = 0, noelG = null, BT = 0.36;
    function grelot(t, v) { var n = Math.floor(ctx.sampleRate * 0.12), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); var src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = b; hp.type = "highpass"; hp.frequency.value = 6500; g.gain.value = v; src.connect(hp); hp.connect(g); g.connect(noelG); src.start(t); }
    function racine(m) { var p = ((m % 12) + 12) % 12; return p === 5 || p === 9 ? 41 : p === 2 || p === 11 ? 43 : 36; }
    function noelPlanifie() {
      if (!ctx || !noelG) return;
      while (noelProchain < ctx.currentTime + 0.6) {
        var ch = NOEL_CH[noelCh], x = ch[noelI], t = noelProchain, d = x[1] * BT;
        if (x[0]) { note(H(x[0]), t, Math.max(0.35, d * 1.6), { type: "sine", vol: 0.16, att: 0.004, dst: noelG, rv: 0.25 }); note(H(x[0] + 12), t, 0.6, { type: "triangle", vol: 0.05, att: 0.002, dst: noelG, rv: 0.35 }); }
        for (var k = 0; k < x[1] * 2; k++) { var tb = t + k * BT / 2, beat = noelBeat + k / 2; grelot(tb, beat % 1 === 0 ? 0.11 : 0.06); if (beat % 2 === 0 && x[0]) note(H(racine(x[0])), tb, BT * 1.6, { type: "triangle", vol: 0.13, att: 0.01, dst: noelG }); }
        noelBeat += x[1]; noelProchain += d; noelI++;
        if (noelI >= ch.length) { noelI = 0; noelCh = (noelCh + 1) % NOEL_CH.length; noelProchain += BT * 2; noelBeat = 0; }
      }
    }
    function noelMusique(oui) {
      if (!oui) { if (noelT) { clearInterval(noelT); noelT = null; } if (noelG && ctx) { noelG.gain.setTargetAtTime(0, ctx.currentTime, 0.2); } return; }
      if (noelT || !ac()) return;
      if (!noelG) { noelG = ctx.createGain(); noelG.connect(bus); }
      noelG.gain.cancelScheduledValues(ctx.currentTime); noelG.gain.setTargetAtTime(0.75, ctx.currentTime, 0.3);
      noelProchain = Math.max(noelProchain, ctx.currentTime + 0.1); noelT = setInterval(noelPlanifie, 200); noelPlanifie();
    }
    function sortie(n, o) { var d = o.dst || bus; n.connect(d); if (o.rv) { var g = ctx.createGain(); g.gain.value = o.rv; n.connect(g); g.connect(rev); } }
    function note(f, t, d, o) {
      o = o || {}; var osc = ctx.createOscillator(), g = ctx.createGain(), v = o.vol || 0.2, a = o.att || 0.01, src = osc;
      osc.type = o.type || "sine"; osc.frequency.setValueAtTime(f, t); if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + d); if (o.det) osc.detune.value = o.det;
      if (o.vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + d + 0.1); }
      if (o.lp) { var fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.Q.value = o.q || 0.7; fl.frequency.setValueAtTime(o.lp0 || o.lp, t); if (o.lp0) fl.frequency.exponentialRampToValueAtTime(o.lp, t + (o.lpt || 0.08)); osc.connect(fl); src = fl; }
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); if (o.sus) g.gain.setValueAtTime(v, Math.max(t + a, t + d - (o.rel || 0.3))); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.connect(g); sortie(g, o); osc.start(t); osc.stop(t + d + 0.05);
    }
    function bruitBuf(d, fn) { var n = Math.floor(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), x = buf.getChannelData(0); for (var i = 0; i < n; i++) x[i] = fn ? fn(i, n) : Math.random() * 2 - 1; return buf; }
    function joue(buf, t, o) {
      o = o || {}; var s = ctx.createBufferSource(), g = ctx.createGain(), last = s; s.buffer = buf;
      (o.filtres || []).forEach(function (f) { var b = ctx.createBiquadFilter(); b.type = f[0]; if (f[0] === "peaking") b.gain.value = 9; b.frequency.setValueAtTime(f[1], t); if (f[2]) b.frequency.exponentialRampToValueAtTime(f[2], t + buf.duration); b.Q.value = f[3] || 0.7; last.connect(b); last = b; });
      g.gain.value = o.vol || 0.3; last.connect(g); sortie(g, o); s.start(t);
    }
    function bruit(t, d, o) { o = o || {}; var buf = bruitBuf(d, function (i, n) { return (Math.random() * 2 - 1) * Math.pow(1 - i / n, o.dec || 2); }); joue(buf, t, { vol: o.vol, rv: o.rv, dst: o.dst, filtres: [[o.type || "bandpass", o.f || 1200, o.f2, o.q]] }); }
    // déchirure de papier : craquements serrés (grains), qui accélèrent puis s'arrêtent net
    function papier(t, d, vol) {
      var sr = ctx.sampleRate, n = Math.floor(sr * d), env = new Float32Array(n), k = 0;
      while (k < n) { var u = k / n, dens = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.15)), a = (0.3 + Math.random() * 0.7) * dens, len = Math.floor(sr * (0.002 + Math.random() * 0.006));
        for (var i = 0; i < len && k + i < n; i++) env[k + i] = Math.max(env[k + i], a * Math.exp(-i / (len * 0.35))); k += Math.floor(sr * (0.0015 + Math.random() * 0.006) / (0.4 + dens)); }
      var buf = bruitBuf(d, function (i, m) { var fin = i > m * 0.92 ? (m - i) / (m * 0.08) : 1; return (Math.random() * 2 - 1) * (0.25 + env[i]) * fin; });
      joue(buf, t, { vol: vol || 0.9, rv: 0.08, filtres: [["highpass", 700], ["peaking", 2600, 4200, 0.9], ["lowpass", 9000]] });
      joue(bruitBuf(d, function (i, m) { return (Math.random() * 2 - 1) * env[i] ; }), t, { vol: (vol || 0.9) * 0.4, filtres: [["bandpass", 900, 1400, 1.2]] });
    }
    function boum(t, v) { note(110, t, 0.9, { slide: 45, vol: v || 0.6, rv: 0.3 }); bruit(t, 0.25, { type: "lowpass", f: 220, vol: (v || 0.6) * 0.5 }); }
    function cymb(t, d, v) { bruit(t, d || 2, { type: "highpass", f: 7000, vol: v || 0.12, dec: 3, rv: 0.4 }); }
    function cuivres(ms, t, d, v) { ms.forEach(function (m) { [-7, 7].forEach(function (dt) { note(H(m), t, d, { type: "sawtooth", det: dt, vol: (v || 0.05), att: 0.06, lp0: 400, lp: m > 64 ? 2600 : 1800, lpt: 0.12, sus: 1, rel: 0.4, rv: 0.35 }); }); }); }
    function cordes(ms, t, d, v) { ms.forEach(function (m) { [-9, 0, 9].forEach(function (dt) { note(H(m), t, d, { type: "sawtooth", det: dt, vol: (v || 0.03), att: 0.5, lp: 1500, sus: 1, rel: 0.9, vib: 1, rv: 0.6 }); }); }); }
    function choeur(ms, t, d, v) { ms.forEach(function (m) { note(H(m), t, d, { type: "triangle", vol: v || 0.06, att: 0.7, sus: 1, rel: 1, vib: 1, rv: 0.8, lp: 2000 }); }); }
    function cloche(m, t, v, dst) { note(H(m), t, 2.4, { vol: v || 0.1, rv: 0.6, dst: dst }); note(H(m) * 3, t, 0.8, { vol: (v || 0.1) * 0.12, rv: 0.6, dst: dst }); }
    function roulement(t, d, v) { for (var x = 0; x < d; x += 0.06) note(95, t + x, 0.25, { slide: 60, vol: (v || 0.3) * (0.25 + 0.75 * x / d), rv: 0.2 }); }
    function toile(t) { bruit(t, 0.18, { f: 3500, f2: 900, vol: 0.45, q: 1.5, rv: 0.2 }); }
    function baisseFond(s) { if (fondEl) { fondEl.volume = 0.12; clearTimeout(baisseFond.t); baisseFond.t = setTimeout(function () { if (fondEl) fondEl.volume = 0.45; }, s * 1000); } if (!fb) return; var t = ctx.currentTime; fb.gain.cancelScheduledValues(t); fb.gain.setTargetAtTime(0.04, t, 0.2); fb.gain.setTargetAtTime(0.55, t + s, 1.2); }
    // musiques Suno (fichiers dans /alternance/sons/), avec les sons synthétisés en secours
    var FICH = "/alternance/sons/", bufs = {}, encours = null, fondEl = null, sortieF = null;
    function charge(n) {
      if (bufs[n] || !ac()) return bufs[n] || Promise.resolve(null);
      bufs[n] = fetch(FICH + n + ".mp3").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { return new Promise(function (ok, ko) { ctx.decodeAudioData(a, ok, ko); }); }).catch(function () { bufs[n] = null; return null; });
      return bufs[n];
    }
    function fichier(n, vol, secours) {
      if (!ac()) return;
      var p = charge(n), t0 = Date.now();
      p.then(function (b) {
        if (S.sonOff) return;
        if (!b || Date.now() - t0 > 900) { if (secours) secours(); return; }
        if (!sortieF) { sortieF = ctx.createGain(); sortieF.gain.value = 0.9; sortieF.connect(ctx.destination); }
        if (encours) try { encours.stop(); } catch (e) {}
        var src = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol || 1; src.buffer = b; src.connect(g); g.connect(sortieF); src.start(); encours = src;
      });
    }
    return {
      on: function () { return !S.sonOff; },
      bascule: function () { S.sonOff = !S.sonOff; store(); if (S.sonOff) { this.fond(false); if (ctx) ctx.suspend(); } else { if (ctx) ctx.resume(); this.fond(true); } return !S.sonOff; },
      dechire: function () { if (!ac()) return; var t = ctx.currentTime; papier(t, 0.42, 0.42); papier(t + 0.36, 0.2, 0.26); },
      finPack: function (best) { if (best === 0) fichier("commune", 0.8); else if (best === 1) fichier("rare", 0.8); },
      precharge: function () { if (!ac()) return; ["commune", "rare", "tresrare", "epique", "legendaire", "mythique", "cosmique"].forEach(function (n, i) { setTimeout(function () { charge(n); }, i * 400); }); },
      coup: function (fort) { if (!ac()) return; var t = ctx.currentTime; bruit(t, 0.22, { type: "lowpass", f: fort ? 900 : 600, vol: fort ? 0.5 : 0.32, dec: 5, rv: 0.15 }); note(fort ? 90 : 120, t, 0.25, { type: "triangle", slide: 40, vol: fort ? 0.4 : 0.25 }); },
      victoire: function () { if (!ac()) return; var t = ctx.currentTime; [523, 659, 784, 1047].forEach(function (f, i) { note(f, t + i * 0.12, 0.5, { type: "triangle", vol: 0.18 }); }); },
      apparait: function () { if (!ac()) return; var t = ctx.currentTime; bruit(t, 0.5, { f: 400, f2: 2500, vol: 0.12, dec: 1, rv: 0.4 }); },
      carte: function (r) {
        if (!ac()) return; var t = ctx.currentTime;
        bruit(t, 0.06, { type: "highpass", f: 2500, vol: 0.22 });
        if (r === 2) fichier("tresrare", 0.8, function () { cloche(84, t + 0.03, 0.06); });
        if (r === 3) { baisseFond(6); fichier("epique", 0.9, function () { [76, 83, 88].forEach(function (m, i) { cloche(m, t + 0.03 + i * 0.07, 0.07); }); }); }
      },
      charge: function (r) { if (!ac()) return; var t = ctx.currentTime, d = r >= 6 ? 1.1 : 0.75; bruit(t, d, { f: 300, f2: 4000, vol: 0.14, dec: 0.3, rv: 0.4 }); cordes([r >= 5 ? 57 : 60], t, d + 0.2, 0.025); },
      leg: function () { if (!ac()) return; baisseFond(11); var self = this; fichier("legendaire", 1, function () { self.legSynth(); }); },
      legSynth: function () {
        if (!ac()) return; var t = ctx.currentTime;
        bruit(t, 0.9, { f: 250, f2: 1800, vol: 0.12, dec: 0.5, rv: 0.3 }); roulement(t + 0.1, 0.8, 0.3);
        toile(t + 0.85); toile(t + 0.95);
        var f = t + 1.1; boum(f, 0.8); cymb(f, 2.5, 0.12);
        cuivres([60, 64, 67, 72], f, 0.45, 0.045); cordes([48, 60, 64, 67], f, 1.0, 0.02);
        cuivres([62, 67, 71, 74], f + 0.5, 0.45, 0.045);
        boum(f + 1.0, 0.6); cuivres([56, 60, 63, 68], f + 1.0, 0.4, 0.05); boum(f + 1.4, 0.6); cuivres([58, 62, 65, 70], f + 1.4, 0.4, 0.05);
        boum(f + 1.8, 0.9); cymb(f + 1.8, 3, 0.15); cuivres([60, 64, 67, 72, 76], f + 1.8, 2.6, 0.05); cordes([36, 48, 55, 64, 72], f + 1.8, 3.2, 0.025);
        [84, 88, 91, 96].forEach(function (m, i) { cloche(m, f + 1.85 + i * 0.1, 0.05); });
      },
      myth: function (cosmique) { if (!ac()) return; baisseFond(13); var self = this; fichier(cosmique ? "cosmique" : "mythique", 1, function () { self.mythSynth(cosmique); }); },
      mythSynth: function (cosmique) {
        if (!ac()) return; var t = ctx.currentTime;
        choeur([57, 64, 69, 72], t, 2.8, 0.045); cordes([45, 57], t, 2.8, 0.02);
        for (var i = 0; i < 22; i++) cloche([69, 72, 76, 81, 84, 88][i % 6] + (i >= 12 ? 2 : 0), t + 0.3 + i * 0.1, 0.045);
        roulement(t + 1.8, 0.8, 0.35);
        var f = t + 2.6; boum(f, 1); cymb(f, 4, 0.18);
        cuivres([57, 61, 64, 69, 73], f, 0.55, 0.05); choeur([57, 61, 64, 69, 73, 76], f, 4, 0.05); cordes([33, 45, 57, 64, 69], f, 4.2, 0.025);
        cuivres([53, 57, 60, 65], f + 0.6, 0.4, 0.045); boum(f + 0.6, 0.6); cuivres([55, 59, 62, 67], f + 1.0, 0.4, 0.045); boum(f + 1.0, 0.6);
        boum(f + 1.4, 1); cymb(f + 1.4, 3.5, 0.15); cuivres([57, 61, 64, 69, 73, 76], f + 1.4, 3, 0.05);
        [81, 85, 88, 93].forEach(function (m, i) { cloche(m, f + 1.45 + i * 0.13, 0.07); });
        if (cosmique) { for (var k = 0; k < 14; k++) cloche(88 + (k * 7) % 15, f + 2 + k * 0.11, 0.04); note(H(33), f + 1.4, 3.5, { type: "sine", vol: 0.15, sus: 1, rel: 1.2 }); }
      },
      // musique de fond Suno en boucle (élément audio : pas de gros décodage en mémoire) ; en période de Noël : chants de Noël joués en direct
      fond: function (oui) {
        if (document.documentElement.classList.contains("tc-noel")) { if (fondEl) fondEl.pause(); noelMusique(oui && !S.sonOff); return; }
        if (!oui) { if (fondEl) fondEl.pause(); return; }
        if (S.sonOff) return;
        if (!fondEl) { fondEl = new Audio(FICH + "fond.mp3"); fondEl.loop = true; fondEl.preload = "auto"; fondEl.volume = 0.45; }
        if (fondEl.paused) { var pr = fondEl.play(); if (pr && pr.catch) pr.catch(function () {}); }
        this.precharge();
      },
    };
  })();
  /* scènes de Tissa : Légendaire (elle se balance et tire ses toiles), Mythique (elle tisse la carte) */
  function boite(n, haut) { var x = 0, y = 0, m = n; while (m && m !== haut) { x += m.offsetLeft; y += m.offsetTop; m = m.offsetParent; } return { x: x, y: y, w: n.offsetWidth, h: n.offsetHeight }; }
  var SVGNS = "http://www.w3.org/2000/svg";
  function ligne(svg, x1, y1, x2, y2, cl) { var l = document.createElementNS(SVGNS, "line"); l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); l.setAttribute("pathLength", "1"); l.setAttribute("class", cl || "fx-fil"); svg.appendChild(l); return l; }
  function trace(n, delai, duree) { return n.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: delai, duration: duree, fill: "both", easing: "linear" }); }
  function sceneLeg(fx) {
    if (!fx.animate) return 0;
    var card = fx.querySelector(".fx-card"), W = fx.clientWidth, H2 = fx.clientHeight, b = boite(card, fx), ax = W / 2, hy = Math.max(60, b.y - 54);
    fx.classList.add("fx-sc");
    var svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("class", "fx-webs"); svg.setAttribute("width", W); svg.setAttribute("height", H2); svg.setAttribute("viewBox", "0 0 " + W + " " + H2); fx.appendChild(svg);
    var pend = document.createElement("div"); pend.className = "fx-pend"; pend.style.left = ax + "px"; pend.style.height = hy + "px";
    pend.innerHTML = '<i class="fx-fil2"></i><img class="fx-tis" src="/img/tissa.webp" alt="" width="96" height="63">'; fx.appendChild(pend);
    pend.animate([{ transform: "rotate(85deg)" }, { transform: "rotate(-16deg)", offset: 0.6 }, { transform: "rotate(7deg)", offset: 0.82 }, { transform: "rotate(0deg)" }], { duration: 900, easing: "ease-in-out" });
    var sx = ax, sy = hy + 14, c1 = [b.x + 14, b.y + 10], c2 = [b.x + b.w - 14, b.y + 10];
    [c1, c2].forEach(function (c, i) {
      var l = ligne(svg, sx, sy, c[0], c[1]); trace(l, 850 + i * 90, 170); l.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 1650, duration: 300, fill: "forwards" });
      var s = document.createElementNS(SVGNS, "circle"); s.setAttribute("cx", c[0]); s.setAttribute("cy", c[1]); s.setAttribute("r", 9); s.setAttribute("class", "fx-splat"); svg.appendChild(s);
      s.animate([{ opacity: 0, transform: "scale(0)" }, { opacity: 1, transform: "scale(1.3)", offset: 0.5 }, { opacity: 0, transform: "scale(1)" }], { delay: 1010 + i * 90, duration: 700, fill: "both" });
    });
    card.animate([{ transform: "translateY(" + (H2 - b.y) + "px) scale(.45) rotate(-28deg)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "translateY(-22px) scale(1.07) rotate(4deg)", offset: 0.72 }, { transform: "none", opacity: 1 }], { delay: 1080, duration: 620, easing: "cubic-bezier(.2,.9,.3,1)", fill: "backwards" });
    pend.animate([{ transform: "translateY(0)" }, { transform: "translateY(-" + (hy + 160) + "px)" }], { delay: 1550, duration: 420, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" });
    fx.animate([{ transform: "none" }, { transform: "translate(6px,-4px)" }, { transform: "translate(-5px,3px)" }, { transform: "none" }], { delay: 1600, duration: 220 });
    return 1600;
  }
  function sceneMyth(fx) {
    if (!fx.animate) return 0;
    var card = fx.querySelector(".fx-card"), jc = card.querySelector(".jc");
    fx.classList.add("fx-sc", "fx-sc5");
    var w = document.createElement("div"); w.className = "fx-weave";
    var svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none"); w.appendChild(svg);
    for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; trace(ligne(svg, 50, 50, 50 + 60 * Math.cos(a), 50 + 60 * Math.sin(a), "fx-fil fx-rayon"), 250 + i * 45, 260); }
    var pts = [], tour = 5;
    for (var k = 0; k <= 120; k++) { var u = k / 120, an = -Math.PI / 2 + u * tour * Math.PI * 2, r = 47 * (1 - u * 0.9); pts.push([50 + r * Math.cos(an), 50 + r * Math.sin(an)]); }
    var sp = document.createElementNS(SVGNS, "polyline"); sp.setAttribute("points", pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ")); sp.setAttribute("pathLength", "1"); sp.setAttribute("class", "fx-fil fx-spirale"); svg.appendChild(sp);
    trace(sp, 850, 1650);
    var tis = document.createElement("img"); tis.className = "fx-tis fx-tis2"; tis.src = "/img/tissa.webp"; tis.alt = ""; w.appendChild(tis);
    card.appendChild(w);
    var kf = [{ left: "50%", top: "-40%", transform: "translate(-50%,-50%) scale(.6)", offset: 0 }, { left: "50%", top: "50%", transform: "translate(-50%,-50%) scale(1)", offset: 0.24 }];
    for (var j = 0; j <= 30; j++) { var p = pts[j * 4]; kf.push({ left: p[0] + "%", top: p[1] + "%", transform: "translate(-50%,-50%) rotate(" + (j * 60) + "deg) scale(.9)", offset: 0.3 + 0.55 * j / 30 }); }
    kf.push({ left: "130%", top: "-30%", transform: "translate(-50%,-50%) rotate(1900deg) scale(.4)", offset: 1 });
    tis.animate(kf, { duration: 3000, easing: "linear", fill: "both" });
    jc.animate([{ clipPath: "inset(0 0 100% 0)", filter: "brightness(2) saturate(0)" }, { clipPath: "inset(0 0 0% 0)", filter: "brightness(1.4) saturate(.6)", offset: 0.85 }, { clipPath: "inset(0 0 0% 0)", filter: "none" }], { delay: 900, duration: 1750, easing: "steps(16, end)", fill: "both" });
    w.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 2600, duration: 450, fill: "forwards" });
    var fl = document.createElement("div"); fl.className = "fx-flash fx-flash2"; fx.appendChild(fl); fl.animate([{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }], { delay: 2600, duration: 700, fill: "both" });
    fx.animate([{ transform: "none" }, { transform: "translate(7px,-5px)" }, { transform: "translate(-6px,4px)" }, { transform: "none" }], { delay: 2620, duration: 260 });
    return 2700;
  }
  /* grosse animation : Légendaire, Mythique, Cosmique */
  var FX_T = { 3: ["ÉPIQUE !", "Une très belle carte"], 4: ["LÉGENDAIRE !", "Une carte d'exception"], 5: ["MYTHIQUE !!", "Presque personne ne l'a"], 6: ["COSMIQUE !!!", "Une des 50 cartes les plus rares du jeu"] };
  // 😈 blagues (Cursus, environ 1 ouverture sur 120) : c'est que de l'affichage, la vraie carte reste celle tirée par le serveur
  // [classe, titre avant, texte avant, titre après, texte après]
  var TROLLS = [
    ["", "", "", "😈 J'T'AI NIQUÉ !", "C'est pas la bonne… 🤡"],
    ["", "", "", "😈 J'T'AI NIQUÉ !", "Une Cosmique ? Mdr non 🤡"],
    ["fx-vol", "🚨 ALERTE VOL !", "Un bot vient de te voler cette carte…", "😂 J'RIGOLE", "Personne t'a rien volé"],
    ["fx-bug", "💀 ERREUR FATALE", "Ta collection vient d'être effacée…", "😂 T'AS EU PEUR ?", "Rien n'est effacé, tout est là"],
    ["fx-prof", "📸 GRILLÉ !", "Le prof t'a vu jouer en plein cours…", "😴 MAIS NON", "Il dort. Continue d'ouvrir 🤫"],
    ["fx-envers", "🙃 OH NON…", "Ta carte s'est retournée à l'envers", "🤪 POISSON D'AVRIL", "(en décembre, oui)"]
  ];
  function fxCarte(c, el) {
    return new Promise(function (fini) {
      var r = +c.dataset.r, id = +c.dataset.id, cosmo = +c.dataset.cosmo || 0, morc = +c.dataset.morc || 0, k = morc ? { metier: "Morceau n°" + morc, modele: "Cosmique déchirée", points: 0, perso: true, edition: "" } : TC.carte(id), t = morc ? ["🧩 MORCEAU DE COSMIQUE 🧩", (+c.dataset.morcn >= 5 ? "Les 5 morceaux sont réunis : recolle ta Cosmique !" : "Encore " + (5 - (+c.dataset.morcn || 0)) + (5 - (+c.dataset.morcn || 0) > 1 ? " morceaux" : " morceau") + " pour recoller ta Cosmique")] : k.perso ? [String(k.edition).toUpperCase(), "Une carte rien qu'à toi"] : FX_T[r], parts = "";
      var tv = CURSUS ? +c.dataset.troll || 0 : 0, troll = tv > 0, TR = TROLLS[tv - 1] || TROLLS[0], vraie = id;
      if (tv === 1) { id = ULTIME; k = TC.carte(ULTIME); }
      if (tv === 2) { id = ((((Math.floor(Math.random() * 24) * 6 + Math.floor(Math.random() * 6)) * 12 + Math.floor(Math.random() * 12)) * 8 + 6) * 160 + Math.floor(Math.random() * 160)) + 1; k = TC.carte(id); r = 6; t = FX_T[6]; }
      if (tv >= 3) t = [TR[1], TR[2]];
      if (k.diplome) t = ["👑 CARTE ULTIME 👑", "Léonard de Vinci · 1 chance sur 5 000 par booster !"];
      if (k.noel) t = id === PERE_NOEL ? ["👑 CARTE ULTIME 👑", "Napoléon · la plus dure à avoir"] : ["👑 CARTE ULTIME 👑", k.metier + " · " + k.modele];
      var ult = CURSUS && (id === ULTIME || (k && k.eternelle)); if (ult) { r = 6; t = ["♾️ CARTE ÉTERNELLE ♾️", (k && k.metier ? k.metier + " · " : "") + "la seule au monde · elle est à toi pour toujours !"]; }
      for (var i = 0; i < (ult ? 90 : r >= 6 ? 46 : r >= 5 ? 36 : 26); i++) parts += '<i style="--a:' + Math.round(Math.random() * 360) + "deg;--d:" + Math.round(120 + Math.random() * 260) + "px;--s:" + (4 + Math.round(Math.random() * 7)) + "px;--t:" + (0.7 + Math.random() * 0.9).toFixed(2) + "s;--w:" + (Math.random() * 0.25).toFixed(2) + 's"></i>';
      var fx = document.createElement("div"); fx.className = "fx fx-r" + r + (ult ? " fx-ult" : "") + (TR && troll && TR[0] ? " " + TR[0] : ""); fx.setAttribute("role", "dialog"); fx.setAttribute("aria-label", t[0]);
      fx.innerHTML = '<div class="fx-flash"></div><div class="fx-rays"></div><div class="fx-glow"></div>' + (r >= 6 ? '<div class="fx-stars"></div>' : "") + '<div class="fx-parts">' + parts + "</div>" +
        '<div class="fx-in"><p class="fx-t">' + t[0] + '</p><div class="fx-card">' + (morc ? morcCarte(morc, true) : jc(id, { xl: true, cosmo: cosmo })) + '</div><p class="fx-s">' + esc(k.metier) + " · " + esc(k.modele) + "<small>" + esc(t[1]) + (k.perso ? "" : " · +" + fmtN(k.points) + " points") + '</small></p><p class="fx-go">Touche pour continuer</p></div>';
      el.appendChild(fx);
      var sc = 0, red = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (CURSUS && !ult) red = true;
      if (!red && r === 4) sc = sceneLeg(fx); else if (!red && r >= 5) sc = sceneMyth(fx);
      if (sc) fx.style.setProperty("--sd", sc / 1000 + "s");
      if (r === 4) SON.leg(); else SON.myth(r >= 6);
      if (navigator.vibrate) try { navigator.vibrate(r >= 6 ? [60, 50, 60, 50, 300] : r >= 5 ? [50, 60, 200] : [40, 60, 140]); } catch (x) {}
      if (ult) { fx.insertAdjacentHTML("afterbegin", '<div class="fx-ult-cour">👑</div><div class="fx-ult-pluie">' + ["💶", "✨", "👑", "✨", "💶", "✨", "👑", "✨", "💶", "✨"].map(function (x, i) { return '<i style="--i:' + i + ";left:" + (5 + i * 9) + '%">' + x + "</i>"; }).join("") + "</div>"); try { confettis(); setTimeout(confettis, 900); setTimeout(confettis, 1800); } catch (x) {} if (navigator.vibrate) try { navigator.vibrate([100, 60, 100, 60, 100, 60, 600]); } catch (x) {} }
      var pret = false; setTimeout(function () {
        if (troll) {
          // 😈 la blague : ce n'était pas la vraie
          fx.classList.add("fx-troll");
          var ti = fx.querySelector(".fx-t"), ca = fx.querySelector(".fx-card"), su = fx.querySelector(".fx-s"), kv = TC.carte(vraie);
          if (TR[0]) fx.classList.add("fx-revele");
          if (ti) ti.textContent = TR[3];
          if (ca) ca.innerHTML = jc(vraie, { xl: true });
          if (su) su.innerHTML = esc(TR[4]) + "<small>T'as eu « " + esc(kv.metier) + " · " + esc(kv.modele) + " », elle est bien dans ta collection." + (tv === 1 ? " La vraie carte ultime t'attend toujours (1 sur 200 millions)." : tv === 2 ? " Il reste toujours de vraies Cosmiques à trouver." : "") + "</small>";
          try { SON.finPack(0); } catch (x) {} if (navigator.vibrate) try { navigator.vibrate([30, 40, 30]); } catch (x) {}
          setTimeout(function () { pret = true; fx.classList.add("fx-ok"); }, 1400);
          return;
        }
        pret = true; fx.classList.add("fx-ok");
      }, ult ? 2600 : troll ? (sc ? sc + 300 : 1000) + 1600 : sc ? sc + 300 : r >= 6 ? 1000 : 600);
      fx.addEventListener("click", function (e) { e.stopPropagation(); if (!pret) return; fx.classList.add("fx-out"); setTimeout(function () { fx.remove(); fini(); }, 260); });
    });
  }
  // Cursus : 3 scènes vraiment différentes (Légendaire = trésor, Mythique = portail, Cosmique = big bang), courtes
  function fxCursus(c, el, r) {
    return new Promise(function (fini) {
      var id = +c.dataset.id, cosmo = +c.dataset.cosmo || 0, morc = +c.dataset.morc || 0, mn = +c.dataset.morcn || 0, k = morc ? { metier: "Morceau n°" + morc + " de la Cosmique", points: 0 } : TC.carte(id);
      var th = morc ? ["fxc-cosmo", "🧩 MORCEAU DE COSMIQUE 🧩", mn >= 5 ? "Les 5 morceaux sont réunis : recolle ta Cosmique !" : mn + " / 5 · encore " + (5 - mn) + (5 - mn > 1 ? " morceaux" : " morceau") + " pour recoller ta Cosmique"] : r >= 6 ? ["fxc-cosmo", "🌌 COSMIQUE 🌌", "Une des 50 seules cartes du jeu"] : r >= 5 ? ["fxc-myth", "MYTHIQUE", "Presque personne ne l'a"] : ["fxc-leg", "LÉGENDAIRE", "Une carte d'exception"];
      var deco = "";
      if (r === 4) for (var i = 0; i < 18; i++) deco += '<i style="left:' + Math.round(Math.random() * 100) + "%;--t:" + (0.6 + Math.random() * 0.9).toFixed(2) + "s;--d:" + (Math.random() * 0.5).toFixed(2) + 's">' + ["🪙", "💰", "✨"][i % 3] + "</i>";
      if (r === 5) for (var j = 0; j < 6; j++) deco += '<i style="--a:' + j * 60 + 'deg">⚡</i>';
      if (r >= 6) for (var q = 0; q < 40; q++) deco += '<i style="--a:' + Math.round(Math.random() * 360) + "deg;--t:" + (0.4 + Math.random() * 0.6).toFixed(2) + 's"></i>';
      var fx = document.createElement("div"); fx.className = "fx fxc " + th[0];
      fx.innerHTML = '<div class="fxc-fond"></div><div class="fxc-deco">' + deco + '</div><div class="fxc-in"><p class="fxc-t">' + th[1] + '</p><div class="fxc-carte">' + (morc ? morcCarte(morc, true) : jc(id, { xl: true, cosmo: cosmo })) + '</div><p class="fxc-s">' + esc(k.metier) + "<small>" + th[2] + (morc ? "" : " · +" + fmtN(k.points) + " points") + '</small></p><p class="fxc-go">Touche pour continuer</p></div>';
      el.appendChild(fx);
      try { if (r === 4) SON.leg(); else SON.myth(r >= 6); } catch (x) {}
      if (navigator.vibrate) try { navigator.vibrate(r >= 6 ? [60, 40, 60, 40, 200] : r >= 5 ? [40, 50, 150] : [30, 40, 90]); } catch (x) {}
      var pret = false; setTimeout(function () { pret = true; fx.classList.add("fx-ok"); }, r >= 6 ? 1300 : r >= 5 ? 1000 : 700);
      fx.addEventListener("click", function (e) { e.stopPropagation(); if (!pret) return; fx.classList.add("fxc-out"); setTimeout(function () { fx.remove(); fini(); }, 220); });
    });
  }
  function retourneC(c, el) {
    if (c.classList.contains("on") || c.classList.contains("po-charge")) return;
    var r = +c.dataset.r;
    var kc = TC.carte(+c.dataset.id);
    if (CURSUS && r >= 4 && !c.dataset.troll && !(kc && (kc.speciale || kc.noel || kc.diplome))) { c.classList.add("po-charge"); return new Promise(function (ok) { setTimeout(function () { c.classList.remove("po-charge"); ok(); }, 350); }).then(function () { retourneC2(c, el, r); return fxCursus(c, el, r); }); }
    if (r >= 4) {
      c.classList.add("po-charge"); SON.charge(r);
      return new Promise(function (ok) { setTimeout(function () { c.classList.remove("po-charge"); ok(); }, r >= 6 ? 700 : 450); }).then(function () { retourneC2(c, el, r); return fxCarte(c, el); });
    }
    retourneC2(c, el, r);
    return r === 3 ? new Promise(function (ok) { setTimeout(ok, 200); }) : null;
  }
  function retourneC2(c, el, r) {
    if (r < 4) SON.carte(r);
    c.classList.add("on"); if (r === 3) c.classList.add("po-ep");
    if (r >= 3) { el.classList.remove("po-flash", "po-leg", "po-myth", "po-cosmo"); void el.offsetWidth; el.classList.add(r >= 6 ? "po-cosmo" : r >= 5 ? "po-myth" : r >= 4 ? "po-leg" : "po-flash"); if (r === 3 && navigator.vibrate) try { navigator.vibrate(50); } catch (x) {} }
    var reste = +el.dataset.reste - 1; el.dataset.reste = reste;
    var T = el._tir;
    if (!reste && T && T.packs[T.i]) { var best = Math.max.apply(null, T.packs[T.i].map(function (x) { return x.cosmo ? 6 : x.r; })); if (best <= 1) SON.finPack(best); }
    if (!reste && T && T.packs.length > 1) {
      if (T.i < T.packs.length - 1) $("#po-a").innerHTML = '<button type="button" class="btn btn-accent" id="po-next">Booster suivant (' + (T.i + 2) + " / " + T.packs.length + ') →</button><button type="button" class="linklike po-skip" id="po-skip">⏭ Passer à la fin</button>';
      else setTimeout(function () { recap(el); }, 350);
      return;
    }
    if (!reste) {
      var n = el.dataset.ult ? Math.floor((JEU.etat.points || 0) / ((JEU.etat.prix_ultime || 100000) * (+el.dataset.ult))) : nbBoost();
      var nv = T ? T.tout.filter(function (x) { return x.neuf; }) : [];
      el.dataset.resume = nv.length + " nouvelle" + (nv.length > 1 ? "s" : "") + " carte" + (nv.length > 1 ? "s" : "") + " · +" + fmtN(nv.reduce(function (a, x) { return a + TC.carte(x.id).points; }, 0)) + " points";
      $("#po-k").textContent = el.dataset.demo ? "Démo terminée · rien n'a été ajouté à ta collection" : el.dataset.resume;
      $("#po-a").innerHTML = '<button type="button" class="btn btn-accent" id="po-fin">' + (el.dataset.demo ? "Fermer la démo" : "Ajouter à ma collection") + "</button>" + (n && !el.dataset.demo ? '<button type="button" class="linklike" id="po-encore" style="color:#cfe">Ouvrir encore (' + n + " dispo)" + (el.dataset.ult ? "" : " · ou touche n'importe où") + "</button>" : '<p class="rv-k">Prochains boosters ' + esc(dans(JEU.etat.recharge)) + "</p>");
    }
  }
  /* --- échanges entre joueurs (code ami, offres 5 cartes max de chaque côté) --- */
  var ECH = { ami: null, amiC: [], mes: [], donne: [], demande: [], offres: null };
  var STAT = { attente: "En attente", acceptee: "Acceptée ✓", refusee: "Refusée", annulee: "Annulée", expiree: "Expirée (carte plus dispo)" };
  function echPick(x, side) {
    var on = ECH[side].indexOf(x.carte) >= 0;
    return '<div class="ech-pick" data-side="' + side + '" data-id="' + x.carte + '">' + jc(x.carte, { n: x.n, sel: on, cosmo: JEU.cosmo[x.carte] }) + "</div>";
  }
  function echMini(l) { return '<div class="ech-mini">' + (l.length ? l.map(function (id) { return jc(id, { cosmo: JEU.cosmo[id] }); }).join("") : '<span class="ech-rien">rien</span>') + "</div>"; }
  function renderEchanges() {
    var box = $("#cartes-c"), e = JEU.etat;
    if (!e) { box.innerHTML = '<p class="obj-t">Chargement…</p>'; jeuProfil().then(renderEchanges).catch(function (er) { box.innerHTML = '<div class="empty"><b>Échanges indisponibles</b>' + esc(er.message) + "</div>"; }); return; }
    var h = '<div class="ech-code"><div><small>Ton code joueur</small><b id="ech-moi">' + esc(e.code || "…") + '</b></div><button type="button" class="btn btn-ghost" id="ech-copie">Copier</button></div>' +
      '<p class="obj-t">Donne ton code à un pote, il voit tes cartes et te fait une offre. Jusqu\'à <b>5 cartes</b> de chaque côté, l\'échange se fait d\'un coup quand vous êtes d\'accord.</p>' +
      '<form class="pr-f ech-f" id="ech-f"><h4>Échanger avec un ami</h4><input name="c" maxlength="6" placeholder="Code de ton ami (ex. 4AG6GL)" value="' + esc(ECH.ami ? ECH.ami.code : "") + '" autocapitalize="characters" required><button class="btn btn-accent">Voir ses cartes</button></form>';
    if (ECH.ami) {
      h += '<div class="ech-z"><h4>🎯 Tu demandes à ' + esc(ECH.ami.pseudo) + " <small>" + ECH.demande.length + " / 5</small></h4>" +
        (ECH.amiC.length ? '<div class="jc-grid ech-grid">' + ECH.amiC.map(function (x) { return echPick(x, "demande"); }).join("") + "</div>" : '<div class="empty"><b>Sa collection est vide</b></div>') +
        '<h4>🎁 Tu donnes <small>' + ECH.donne.length + " / 5</small></h4>" +
        (ECH.mes.length ? '<div class="jc-grid ech-grid">' + ECH.mes.map(function (x) { return echPick(x, "donne"); }).join("") + "</div>" : '<div class="empty"><b>Ouvre des boosters d\'abord</b></div>') +
        '<button type="button" class="btn btn-accent btn-wide" id="ech-go"' + (ECH.donne.length ? "" : " disabled") + ">Envoyer l'offre (" + ECH.donne.length + " ↔ " + ECH.demande.length + ")</button></div>";
    }
    h += '<h4 class="chk-g">Tes offres</h4><div id="ech-l"><p class="obj-t">Chargement…</p></div>';
    box.innerHTML = h;
    api5("offres").then(function (d) {
      ECH.offres = d.offres || []; Object.assign(JEU.cosmo, d.cosmo || {});
      var l = $("#ech-l"); if (!l) return;
      l.innerHTML = ECH.offres.length ? ECH.offres.map(function (o) {
        var att = o.statut === "attente";
        return '<div class="ech-o' + (att && o.recue ? " ech-new" : "") + '"><div class="ech-oh"><b>' + (o.recue ? "📩 " + esc(o.avec) + " te propose" : "📤 Ton offre à " + esc(o.avec)) + "</b><span>" + esc(STAT[o.statut] || o.statut) + (o.code ? ' <button type="button" class="linklike" data-msg="' + esc(o.code) + '">💬</button>' : "") + "</span></div>" +
          '<div class="ech-2"><div><small>Tu reçois</small>' + echMini(o.recoit) + '</div><div><small>Tu donnes</small>' + echMini(o.donne) + "</div></div>" +
          (att ? '<div class="rv-a">' + (o.recue ? '<button type="button" class="btn btn-accent" data-ech-ok="' + o.id + '">Accepter</button><button type="button" class="btn btn-ghost" data-ech-non="' + o.id + '">Refuser</button>' : '<button type="button" class="btn btn-ghost" data-ech-ann="' + o.id + '">Annuler</button>') + "</div>" : "") + "</div>";
      }).join("") : '<div class="empty"><b>Aucune offre pour l\'instant</b>Entre le code d\'un ami pour lui proposer un échange.</div>';
    }).catch(function (er) { var l = $("#ech-l"); if (l) l.innerHTML = '<div class="empty"><b>Offres indisponibles</b>' + esc(er.message) + "</div>"; });
  }
  function echAmi(code) {
    ECH.donne = []; ECH.demande = [];
    return Promise.all([api5("ami", { code: code }), api5("collection", { page: 0 })]).then(function (r) {
      ECH.ami = r[0].ami; ECH.amiC = r[0].cartes || []; ECH.mes = r[1].cartes || []; JEU.etat = r[1].etat;
      Object.assign(JEU.cosmo, r[0].cosmo || {}, r[1].cosmo || {}); renderEchanges();
    });
  }
  $("#cartes-b").addEventListener("submit", function (e) {
    if (e.target.id !== "ech-f") return; e.preventDefault();
    var b = e.target.querySelector("button"); b.disabled = true;
    echAmi(e.target.c.value.trim().toUpperCase()).catch(function (er) { toast(er.message); b.disabled = false; });
  });
  $("#cartes-b").addEventListener("click", function (e) {
    var p = e.target.closest(".ech-pick");
    if (p) {
      var side = p.dataset.side, id = +p.dataset.id, l = ECH[side], i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else if (l.length >= 5) { toast("5 cartes maximum de chaque côté"); return; } else l.push(id);
      p.firstElementChild.classList.toggle("jc-sel", i < 0);
      var go = $("#ech-go"); if (go) { go.disabled = !ECH.donne.length; go.textContent = "Envoyer l'offre (" + ECH.donne.length + " ↔ " + ECH.demande.length + ")"; }
      $$(".ech-z h4 small").forEach(function (s, k) { s.textContent = (k ? ECH.donne : ECH.demande).length + " / 5"; });
      return;
    }
    var b;
    if (e.target.closest("#ech-copie")) { var c = JEU.etat && JEU.etat.code; if (c) (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(function () { toast("Code copié ✓"); }, function () { toast("Ton code : " + c); }); return; }
    if ((b = e.target.closest("#ech-go"))) {
      b.disabled = true;
      api5("offre", { code: ECH.ami.code, donne: ECH.donne, demande: ECH.demande }).then(function () { toast("Offre envoyée à " + ECH.ami.pseudo + " ✓"); ECH.ami = null; ECH.donne = []; ECH.demande = []; renderEchanges(); }).catch(function (er) { toast(er.message); b.disabled = false; });
      return;
    }
    if ((b = e.target.closest("[data-ech-ok]"))) {
      b.disabled = true;
      api5("repondre", { id: b.dataset.echOk, ok: true }).then(function (d) { JEU.etat = d.etat || JEU.etat; majPackBtn(); toast("Échange fait ✓ Les cartes sont dans ta collection"); renderEchanges(); }).catch(function (er) { toast(er.message); renderEchanges(); });
      return;
    }
    if ((b = e.target.closest("[data-ech-non]"))) { b.disabled = true; api5("repondre", { id: b.dataset.echNon, ok: false }).then(function () { toast("Offre refusée"); renderEchanges(); }).catch(function (er) { toast(er.message); }); return; }
    if ((b = e.target.closest("[data-ech-ann]"))) { b.disabled = true; api5("annuler", { id: b.dataset.echAnn }).then(function () { toast("Offre annulée"); renderEchanges(); }).catch(function (er) { toast(er.message); }); return; }
  });
  /* --- messages entre joueurs (par code joueur, sans liens ni numéros) --- */
  var MSG = { code: "", t: null, n: 0 };
  function heure(iso) { var d = new Date(iso), j = new Date(); return d.toDateString() === j.toDateString() ? d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); }
  function renderMessages() {
    clearInterval(MSG.t);
    if (MSG.code) return renderFil();
    var box = $("#cartes-c");
    box.innerHTML = '<form class="pr-f msg-new" id="msg-new"><h4>💬 Écrire à un joueur</h4><input name="c" maxlength="6" placeholder="Son code joueur (ex. 4AG6GL)" autocapitalize="characters" required><button class="btn btn-accent">Ouvrir la discussion</button></form>' +
      '<p class="obj-t">Parle échanges avec les joueurs dont tu as le code. Pas de liens, de numéros ni de réseaux : pour la sécurité de tout le monde. Tu peux bloquer ou signaler n\'importe qui.</p><div id="msg-l"><p class="obj-t">Chargement…</p></div>';
    api5("convs").then(function (d) {
      var l = $("#msg-l"); if (!l) return;
      l.innerHTML = (d.convs || []).length ? '<div class="msg-cs">' + d.convs.map(function (c) {
        return '<button type="button" class="msg-c' + (c.non_lus ? " msg-nl" : "") + '" data-msg="' + esc(c.code || "") + '"><span class="msg-av">' + esc((c.pseudo || "?").charAt(0).toUpperCase()) + '</span><span class="msg-ct"><b>' + esc(c.pseudo) + "</b><small>" + (c.de_moi ? "Toi : " : "") + esc(c.texte) + '</small></span><span class="msg-cm"><small>' + heure(c.at) + "</small>" + (c.non_lus ? "<i>" + c.non_lus + "</i>" : "") + "</span></button>";
      }).join("") + "</div>" : '<div class="empty"><b>Aucune discussion</b>Entre le code d\'un joueur pour lui écrire.</div>';
    }).catch(function (er) { var l = $("#msg-l"); if (l) l.innerHTML = '<div class="empty"><b>Messages indisponibles</b>' + esc(er.message) + "</div>"; });
  }
  function renderFil(maj) {
    var box = $("#cartes-c");
    if (!maj) box.innerHTML = '<p class="obj-t">Chargement…</p>';
    return api5("fil", { code: MSG.code }).then(function (d) {
      if (CARTE_T !== "messages" || !MSG.code || $("#cartes").hidden) return;
      if (maj && d.messages.length === MSG.n) return; MSG.n = d.messages.length;
      var saisie = $("#msg-t") ? $("#msg-t").value : "";
      box.innerHTML = '<div class="msg-top"><button type="button" class="linklike" id="msg-back">← Discussions</button><b>' + esc(d.ami.pseudo) + '</b><span><button type="button" class="linklike" id="msg-bl" data-on="' + (d.bloque ? "0" : "1") + '">' + (d.bloque ? "Débloquer" : "Bloquer") + '</button> · <button type="button" class="linklike" id="msg-sig">Signaler</button></span></div>' +
        '<div class="msg-fil" id="msg-fil">' + (d.messages.length ? d.messages.map(function (m) { return '<div class="msg-b' + (m.moi ? " moi" : "") + '"><p>' + esc(m.texte) + "</p><small>" + heure(m.at) + "</small></div>"; }).join("") : '<p class="obj-t" style="text-align:center">Dis bonjour à ' + esc(d.ami.pseudo) + " 👋</p>") + "</div>" +
        (d.bloque ? '<p class="obj-t">Tu as bloqué ce joueur.</p>' : '<form class="msg-f" id="msg-f"><input id="msg-t" maxlength="280" placeholder="Ton message…" autocomplete="off" value="' + esc(saisie) + '"><button class="btn btn-accent" aria-label="Envoyer">➤</button></form>');
      var f = $("#msg-fil"); f.scrollTop = f.scrollHeight;
      if (!maj) { JEU.etat && (JEU.etat.non_lus = 0); majPackBtn(); clearInterval(MSG.t); MSG.t = setInterval(function () { if (CARTE_T !== "messages" || !MSG.code || $("#cartes").hidden) { clearInterval(MSG.t); return; } renderFil(true).catch(function () {}); }, 7000); }
    }).catch(function (er) { if (!maj) { MSG.code = ""; toast(er.message); renderMessages(); } });
  }
  /* --- salon public : tout le monde parle, sans code --- */
  var SAL = { der: 0, t: null, msgs: [], ouvert: "" };
  function salBulle(m) {
    return '<div class="sal-m' + (m.moi ? " moi" : "") + '" data-sid="' + m.id + '"><button type="button" class="sal-p" data-sal-p="' + esc(m.code || "") + '" data-sal-n="' + esc(m.pseudo) + '"' + (m.moi || !m.code ? " disabled" : "") + '><span class="msg-av">' + esc((m.pseudo || "?").replace(/^🤖\s*/, "").charAt(0).toUpperCase() || "?") + "</span><b>" + esc(m.moi ? "Toi" : m.pseudo) + "</b><small>" + heure(m.at) + '</small></button><p>' + esc(m.texte) + "</p></div>";
  }
  function salAjoute(l) {
    var f = $("#sal-fil"); if (!f) return;
    var enBas = f.scrollHeight - f.scrollTop - f.clientHeight < 60;
    l.forEach(function (m) { if (m.id > SAL.der) { SAL.der = m.id; f.insertAdjacentHTML("beforeend", salBulle(m)); } });
    if (f.querySelector(".sal-vide") && f.querySelector(".sal-m")) f.querySelector(".sal-vide").remove();
    if (enBas || l.some(function (m) { return m.moi; })) f.scrollTop = f.scrollHeight;
  }

  /* --- combats façon Pokémon : 3 cartes contre 3, tour par tour --- */
  var CB = { info: null, c: null, sel: null, choix: false, anim: false };
  function cbType(id) { var c = TC.carte(id); return TC.TYPES[c.s % 4]; }
  function cbBarre(x) { var p = Math.max(0, Math.round(x.pv / x.max * 100)); return '<div class="cb-pv"><i style="width:' + p + '%" class="' + (p < 25 ? "bas" : p < 55 ? "moy" : "") + '"></i></div><small class="cb-pvt">' + x.pv + " / " + x.max + " PV</small>"; }
  function cbBanc(l, act, moi) {
    return '<div class="cb-banc">' + l.map(function (x, i) { var c = TC.carte(x.id); return '<span class="cb-b' + (i === act ? " on" : "") + (x.pv <= 0 ? " ko" : "") + '"' + (moi ? ' data-cb-vers="' + i + '"' : "") + ">" + (c.img && !c.imgCr ? "🤝" : c.emo) + "<i>" + Math.max(0, Math.round(x.pv / x.max * 100)) + "%</i></span>"; }).join("") + "</div>";
  }
  function renderCombat() {
    var box = $("#cartes-c");
    if (CB.c && !CB.c.fini) return cbArene();
    box.innerHTML = '<p class="obj-t">Chargement de l\'arène…</p>';
    api5("combat").then(function (d) {
      CB.info = d;
      if (d.en_cours) { CB.c = d.en_cours; return cbArene(); }
      CB.c = null;
      if (!CB.sel) return api5("collection", { tri: "puissance", page: 0 }).then(function (c) { CB.liste = c.cartes; CB.sel = c.cartes.slice(0, 3).map(function (x) { return Number(x.carte); }); cbLobby(); });
      cbLobby();
    }).catch(function (er) { box.innerHTML = '<div class="empty"><b>Arène indisponible</b>' + esc(er.message) + "</div>"; });
  }
  function cbLobby() {
    var d = CB.info || {}, g = d.niveaux || {}, box = $("#cartes-c"); if (CARTE_T !== "combat") return;
    var sel = CB.sel || [];
    box.innerHTML = '<div class="cb-lob" data-noswipe>' +
      '<div class="cb-h"><b>⚔️ Arène ' + (CURSUS ? "Cursus" : "Tissa") + '</b><small>Ton équipe de 3 cartes contre celle d\'en face. Le premier qui met K.O. les 3 cartes adverses gagne.</small>' +
      '<div class="cb-sc"><span>🏆 ' + (d.victoires || 0) + ' victoires</span><span>💀 ' + (d.defaites || 0) + ' défaites</span><span>🪙 ' + (d.gains_restants != null ? d.gains_restants : 6) + ' victoires payées restantes aujourd\'hui</span></div></div>' +
      '<div class="cb-eq"><div class="cb-eqh"><b>Ton équipe</b><button type="button" class="btn btn-ghost" data-cb-choix>' + (CB.choix ? "✓ Valider" : "✏️ Changer") + "</button></div>" +
      '<div class="cb-eqc">' + (sel.length ? sel.map(function (id) { return '<div class="cb-mini">' + jc(id) + "</div>"; }).join("") : '<p class="obj-t">Ouvre des boosters pour avoir 3 cartes.</p>') + "</div>" +
      (CB.choix ? '<p class="obj-t">Touche 3 cartes (tes plus fortes en premier) :</p><div class="cb-pick">' + (CB.liste || []).map(function (x) { var id = Number(x.carte); return '<div class="cb-mini' + (sel.indexOf(id) >= 0 ? " cb-on" : "") + '" data-cb-pick="' + id + '">' + jc(id) + "</div>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="cb-adv"><b>Choisis ton adversaire</b>' +
      '<button type="button" class="cb-n cb-n0" data-cb-go="facile"><span>🐣</span><b>Stagiaire IA</b><small>Cartes communes et rares · +' + (g.facile || 10) + ' 🪙</small></button>' +
      '<button type="button" class="cb-n cb-n1" data-cb-go="normal"><span>💼</span><b>Manager IA</b><small>Rares à épiques · +' + (g.normal || 25) + ' 🪙</small></button>' +
      '<button type="button" class="cb-n cb-n2" data-cb-go="dur"><span>👔</span><b>PDG IA</b><small>Épiques et légendaires · +' + (g.dur || 60) + ' 🪙</small></button>' +
      '<form class="cb-code" id="cb-code"><input name="c" maxlength="6" placeholder="Code d\'un joueur" autocomplete="off"><button class="btn btn-accent">Défier · +' + (g.joueur || 40) + ' 🪙</button></form><small class="obj-t">Contre un joueur, tu affrontes ses 3 cartes les plus puissantes (jouées par l\'IA).</small></div>' +
      '<div class="cb-regles"><b>Les types</b><span>🔥 Feu bat 🌿 Plante · 🌿 Plante bat ⚡ Foudre · ⚡ Foudre bat 💧 Eau · 💧 Eau bat 🔥 Feu</span><small>Le type dépend du secteur de la carte. Bon type : dégâts ×1,5 · mauvais : ×0,7. ⚔️ Attaque · 💥 Spécial (×1,8, 2 fois par carte) · 🛡️ Garde (–60 % de dégâts reçus, +8 % PV).</small></div></div>';
  }
  function cbArene(ev, avant) {
    var c = CB.c, box = $("#cartes-c"); if (!c || CARTE_T !== "combat") return;
    var A = c.moi[c.a], B = c.lui[c.b], tA = cbType(A.id), tB = cbType(B.id);
    var fin = c.fini ? '<div class="cb-fin ' + c.fini + '"><b>' + (c.fini === "gagne" ? "🏆 VICTOIRE !" : "💀 Défaite…") + "</b><small>" + (c.fini === "gagne" ? (c.gain ? "+" + c.gain + " 🪙 gagnées" : "Plus de victoires payées aujourd'hui, mais bravo !") : "Change d'équipe ou de type et retente ta chance") + '</small><div><button type="button" class="btn btn-accent" data-cb-re="' + esc(c.niveau) + '">🔁 Rejouer</button><button type="button" class="btn btn-ghost" data-cb-lobby>Retour</button></div></div>' : "";
    var act = c.fini ? "" : c.changer ? '<p class="cb-msg">💥 Ta carte est K.O. ! Choisis la suivante :</p>' + cbBanc(c.moi, c.a, true) :
      '<div class="cb-act"><button type="button" data-cb="attaque">⚔️<b>Attaque</b></button><button type="button" data-cb="special"' + (A.sp > 0 ? "" : " disabled") + ">💥<b>Spécial ×" + A.sp + '</b></button><button type="button" data-cb="garde">🛡️<b>Garde</b></button><button type="button" data-cb-chg>🔄<b>Changer</b></button><button type="button" data-cb="fuir" class="cb-fuir">🏳️</button></div><div id="cb-chg" hidden><p class="cb-msg">Quelle carte envoyer ? (ça prend ton tour)</p>' + cbBanc(c.moi, c.a, true) + "</div>";
    box.innerHTML = '<div class="cb-arene" data-noswipe>' +
      '<div class="cb-cote cb-lui"><div class="cb-inf"><b>' + esc(c.adv) + "</b>" + cbBanc(c.lui, c.b) + '<span class="cb-ty">' + tB[1] + " " + tB[0] + "</span>" + cbBarre(B) + '</div><div class="cb-c" id="cb-cb">' + jc(B.id) + (B.garde ? '<span class="cb-g">🛡️</span>' : "") + "</div></div>" +
      '<div class="cb-log" id="cb-log">' + (CB.log || "Le combat commence !") + "</div>" +
      '<div class="cb-cote cb-moi"><div class="cb-c" id="cb-ca">' + jc(A.id) + (A.garde ? '<span class="cb-g">🛡️</span>' : "") + '</div><div class="cb-inf"><b>Toi</b>' + cbBanc(c.moi, c.a) + '<span class="cb-ty">' + tA[1] + " " + tA[0] + "</span>" + cbBarre(A) + "</div></div>" +
      fin + act + "</div>";
  }
  function cbTexte(e, c) {
    var nomA = function (qui) { var l = qui === "moi" ? c.moi : c.lui; return TC.carte(l[qui === "moi" ? c.a : c.b].id).metier; };
    if (e.coup === "fuir") return "🏳️ Tu as fui le combat.";
    if (e.coup === "changer") return "🔄 Tu envoies " + TC.carte(c.moi[e.vers].id).metier + " !";
    if (e.coup === "entre") return "➡️ " + esc(c.adv) + " envoie " + TC.carte(c.lui[e.vers].id).metier + " !";
    if (e.coup === "garde") return (e.qui === "moi" ? "🛡️ Tu te mets en garde" : "🛡️ L'adversaire se met en garde") + " (+" + e.soin + " PV)";
    return (e.qui === "moi" ? "" : "👊 ") + esc(nomA(e.qui)) + (e.coup === "special" ? " lance son coup SPÉCIAL" : " attaque") + " : " + e.dmg + " dégâts" + (e.crit ? " · COUP CRITIQUE !" : "") + (e.t > 1 ? " · super efficace !" : e.t < 1 ? " · pas très efficace…" : "") + (e.ko ? " · K.O. !" : "");
  }
  function cbJoue(d) {
    var ev = d.ev || [], av = CB.c, i = 0; CB.anim = true;
    // on rejoue les événements un par un sur l'ancien état, puis on affiche l'état final
    var etat = JSON.parse(JSON.stringify(av));
    function pas() {
      if (i >= ev.length || CARTE_T !== "combat") { CB.anim = false; CB.c = d.combat; cbArene(); if (d.combat.fini === "gagne") { SON.victoire(); CNT("alt_combat_win"); } if (d.combat.gain) { JEU.etat && (JEU.etat.pieces += d.combat.gain); } return; }
      var e = ev[i++];
      if (e.coup === "changer") etat.a = e.vers; else if (e.coup === "entre") etat.b = e.vers;
      else if (e.coup === "garde") { var g = e.qui === "moi" ? etat.moi[etat.a] : etat.lui[etat.b]; g.pv = Math.min(g.max, g.pv + e.soin); g.garde = true; }
      else if (e.dmg != null) { var cible = e.qui === "moi" ? etat.lui[etat.b] : etat.moi[etat.a]; cible.pv = Math.max(0, cible.pv - e.dmg); }
      CB.log = cbTexte(e, etat); CB.c = etat; cbArene();
      if (e.dmg != null) {
        SON.coup(e.coup === "special" || e.crit);
        var el = $(e.qui === "moi" ? "#cb-cb" : "#cb-ca"), at = $(e.qui === "moi" ? "#cb-ca" : "#cb-cb");
        if (at) at.classList.add(e.qui === "moi" ? "cb-fr-h" : "cb-fr-b");
        if (el) { el.classList.add("cb-touche"); if (e.ko) el.classList.add("cb-ko"); el.insertAdjacentHTML("beforeend", '<span class="cb-dmg' + (e.coup === "special" || e.crit ? " fort" : "") + '">-' + e.dmg + "</span>"); }
      }
      setTimeout(pas, e.dmg != null ? 900 : 650);
    }
    pas();
  }
  function cbGo(niv, code) {
    if ((CB.sel || []).length < 3) { toast("Il te faut 3 cartes dans ton équipe"); return; }
    api5("combat_debut", { niveau: niv, code: code, cartes: CB.sel }).then(function (d) { CB.c = d.combat; CB.log = "⚔️ " + esc(d.combat.adv) + " te défie !"; CB.choix = false; cbArene(); }).catch(function (er) { toast(er.message); });
  }
  function cbTour(coup, vers) {
    if (CB.anim || !CB.c) return;
    CB.anim = true; $$(".cb-act button,.cb-b").forEach(function (b) { b.disabled = true; });
    api5("combat_tour", { id: CB.c.id, coup: coup, vers: vers }).then(cbJoue).catch(function (er) { CB.anim = false; toast(er.message); cbArene(); });
  }
  $("#cartes-b").addEventListener("click", function (e) {
    if (CARTE_T !== "combat") return;
    var b;
    if ((b = e.target.closest("[data-cb-choix]"))) { if (CB.choix && CB.sel.length !== 3) { toast("Choisis 3 cartes"); return; } CB.choix = !CB.choix; cbLobby(); return; }
    if ((b = e.target.closest("[data-cb-pick]"))) { var id = Number(b.dataset.cbPick), k = CB.sel.indexOf(id); if (k >= 0) CB.sel.splice(k, 1); else if (CB.sel.length < 3) CB.sel.push(id); else toast("3 cartes maximum : retire-en une"); cbLobby(); return; }
    if ((b = e.target.closest("[data-cb-go]"))) { cbGo(b.dataset.cbGo); return; }
    if ((b = e.target.closest("[data-cb-re]"))) { CB.c = null; cbGo(b.dataset.cbRe === "joueur" ? "normal" : b.dataset.cbRe); return; }
    if (e.target.closest("[data-cb-lobby]")) { CB.c = null; CB.log = ""; renderCombat(); return; }
    if (e.target.closest("[data-cb-chg]")) { var z = $("#cb-chg"); if (z) z.hidden = !z.hidden; return; }
    if ((b = e.target.closest("[data-cb-vers]"))) { var v = Number(b.dataset.cbVers); if (b.classList.contains("ko") || v === CB.c.a) return; cbTour("changer", v); return; }
    if ((b = e.target.closest("[data-cb]"))) { if (b.dataset.cb === "fuir" && !confirm("Abandonner ce combat ? Ça compte comme une défaite.")) return; cbTour(b.dataset.cb); }
  });
  $("#cartes-b").addEventListener("submit", function (e) { if (e.target.id !== "cb-code") return; e.preventDefault(); cbGo("joueur", e.target.c.value.trim()); });
  function renderSalon() {
    clearInterval(SAL.t); SAL.der = 0;
    var box = $("#cartes-c");
    box.innerHTML = '<div class="sal-h"><b>🌍 Salon de tous les joueurs</b><button type="button" class="sal-onl" id="sal-onl"' + (ONL.d ? ">🟢 " + onlTxt(ONL.d.n) : " hidden>") + '</button><small>Cherche une carte, propose un échange, discute. Pas de liens, numéros ni réseaux. Touche un pseudo pour lui écrire en privé ou lui proposer un échange.</small></div>' +
      '<div class="msg-fil sal-fil" id="sal-fil"><p class="obj-t sal-vide" style="text-align:center">Chargement…</p></div>' +
      '<div class="sal-chips"><button type="button" data-sal-pre="🔍 Je cherche ">🔍 Je cherche…</button><button type="button" data-sal-pre="🔄 J\'échange ">🔄 J\'échange…</button><button type="button" data-sal-pre="🔨 Je vends aux enchères ">🔨 Je vends…</button></div>' +
      '<form class="msg-f" id="sal-f"><input id="sal-t" maxlength="280" placeholder="Écris à tout le monde…" autocomplete="off"><button class="btn btn-accent" aria-label="Envoyer">➤</button></form>';
    api5("salon").then(function (d) {
      var f = $("#sal-fil"); if (!f || CARTE_T !== "salon") return;
      f.innerHTML = d.messages.length ? "" : '<p class="obj-t sal-vide" style="text-align:center">Personne n\'a encore parlé. Lance-toi 👋</p>';
      salAjoute(d.messages); f.scrollTop = f.scrollHeight;
      SAL.t = setInterval(function () {
        if (CARTE_T !== "salon" || $("#cartes").hidden || !$("#sal-fil")) { clearInterval(SAL.t); return; }
        if (document.hidden) return;
        api5("salon", { apres: SAL.der }).then(function (d2) { salAjoute(d2.messages); }).catch(function () {});
      }, 4000);
    }).catch(function (er) { var f = $("#sal-fil"); if (f) f.innerHTML = '<div class="empty"><b>Salon indisponible</b>' + esc(er.message) + "</div>"; });
  }
  $("#cartes-b").addEventListener("click", function (e) {
    var b;
    if (e.target.closest("#sal-onl")) { e.stopPropagation(); onlOuvre(); return; }
    if ((b = e.target.closest("[data-sal-pre]"))) { var i = $("#sal-t"); i.value = b.dataset.salPre; i.focus(); return; }
    if ((b = e.target.closest("[data-sal-p]"))) {
      var m = b.closest(".sal-m"), ex = m.querySelector(".sal-act"); $$(".sal-act").forEach(function (x) { x.remove(); }); if (ex) return;
      m.insertAdjacentHTML("beforeend", '<div class="sal-act"><button type="button" data-msg="' + esc(b.dataset.salP) + '">💬 Écrire en privé</button><button type="button" data-sal-ech="' + esc(b.dataset.salP) + '">🔄 Proposer un échange</button><button type="button" data-sal-sig="' + esc(b.dataset.salP) + '">🚩 Signaler</button></div>');
      return;
    }
    if ((b = e.target.closest("[data-sal-ech]"))) { var c = b.dataset.salEch; CARTE_T = "echanges"; renderCartes(); echAmi(c).catch(function (er) { toast(er.message); }); return; }
    if ((b = e.target.closest("[data-sal-sig]"))) { if (!confirm("Signaler ce joueur ? Il sera aussi bloqué pour toi.")) return; api5("signaler", { code: b.dataset.salSig }).then(function () { toast("Merci, c'est signalé. Joueur bloqué."); renderSalon(); }).catch(function (er) { toast(er.message); }); }
  });
  $("#cartes-b").addEventListener("submit", function (e) {
    if (e.target.id !== "sal-f") return; e.preventDefault();
    var i = $("#sal-t"), t = i.value.trim(), bt = e.target.querySelector("button"); if (!t) return;
    bt.disabled = true;
    api5("salon_ecrire", { texte: t, apres: SAL.der }).then(function (d) { i.value = ""; salAjoute(d.messages); }).catch(function (er) { toast(er.message); }).then(function () { bt.disabled = false; });
  });
  function ouvreMsg(code) { MSG.code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); MSG.n = -1; CARTE_T = "messages"; renderCartes(); }
  $("#cartes-b").addEventListener("submit", function (e) {
    if (e.target.id === "msg-new") { e.preventDefault(); ouvreMsg(e.target.c.value); return; }
    if (e.target.id !== "msg-f") return; e.preventDefault();
    var i = $("#msg-t"), t = i.value.trim(); if (!t) return;
    var b = e.target.querySelector("button"); b.disabled = true;
    api5("ecrire", { code: MSG.code, texte: t }).then(function () { i.value = ""; MSG.n = -1; return renderFil(true); }).catch(function (er) { toast(er.message); }).then(function () { var bb = $("#msg-f button"); if (bb) bb.disabled = false; var ii = $("#msg-t"); if (ii) ii.focus(); });
  });
  $("#cartes-b").addEventListener("click", function (e) {
    var b = e.target.closest("[data-msg]"); if (b) { ouvreMsg(b.dataset.msg); return; }
    if (e.target.closest("#msg-back")) { MSG.code = ""; clearInterval(MSG.t); renderMessages(); return; }
    if ((b = e.target.closest("#msg-bl"))) { var on = b.dataset.on === "1"; api5("bloquer", { code: MSG.code, on: on }).then(function () { toast(on ? "Joueur bloqué" : "Joueur débloqué"); MSG.n = -1; renderFil(); }).catch(function (er) { toast(er.message); }); return; }
    if ((b = e.target.closest("#msg-sig"))) {
      if (!b.dataset.ok) { b.dataset.ok = "1"; b.textContent = "Confirmer le signalement ?"; return; }
      api5("signaler", { code: MSG.code }).then(function () { toast("Merci, c'est signalé. Le joueur est bloqué."); MSG.n = -1; renderFil(); }).catch(function (er) { toast(er.message); }); return;
    }
  });
  /* --- boutique du jour --- */
  function dureeTxt(ms) { var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000); return h ? h + " h " + String(m).padStart(2, "0") : m + " min"; }
  function renderBoutique() {
    var box = $("#cartes-c"); box.innerHTML = '<p class="obj-t">Ouverture de la boutique…</p>';
    api5("boutique").then(function (d) {
      JEU.etat = d.etat; majPackBtn(); var e = d.etat;
      var fin = Date.now() + d.reste_ms;
      var carteIt = function (x) {
        return '<div class="bq-i bq-carte' + (x.achete ? " bq-pris" : "") + '"><div class="bq-c">' + jc(x.carte) + '</div><div class="bq-t"><b>' + esc(TC.carte(x.carte).rarete) + "</b><small>" + esc(x.sous) + "</small></div>" +
          '<button type="button" class="bq-b" data-item="' + x.item + '"' + (x.achete || e.pieces < x.prix ? " disabled" : "") + ">" + (x.achete ? "Acheté ✓" : fmtN(x.prix) + " 🪙") + "</button></div>";
      };
      var packIt = function (x) {
        var sec = x.secteur != null ? TC.SECTEURS[x.secteur] : null, cls = x.type === "dore" ? "bst-dore" : x.type === "mega" ? "bst-bonus" : "bst-stock";
        return '<div class="bq-i bq-pack' + (x.achete ? " bq-pris" : "") + '"><span class="bq-sachet ' + cls + '">' + (sec ? sec[1] : x.type === "mega" ? "×3" : "★") + '</span><div class="bq-t"><b>' + esc(x.titre) + (sec ? " · " + esc(sec[0]) : "") + "</b><small>" + esc(x.sous) + "</small></div>" +
          '<button type="button" class="bq-b" data-item="' + x.item + '" data-type="' + x.type + '"' + (x.achete || e.pieces < x.prix ? " disabled" : "") + ">" + (x.achete ? "Acheté ✓" : fmtN(x.prix) + " 🪙") + "</button></div>";
      };
      box.innerHTML = '<div class="bq-h"><div><span class="bq-k">BOUTIQUE DU JOUR</span><b>Les offres changent à minuit</b><small id="bq-t">Nouvelle boutique dans ' + dureeTxt(d.reste_ms) + '</small></div><div class="bq-solde">🪙<b>' + fmtN(e.pieces) + "</b><small>pièces</small></div></div>" +
        '<div class="bq-or"><div class="bq-or-h"><b>💎 Recharger des pièces</b><small>Paiement sécurisé par carte bancaire (Stripe)</small></div>' +
          '<div class="bq-or-l">' + [["petit", 200, "1,99 €", ""], ["moyen", 600, "4,49 €", "+20 %"], ["grand", 1500, "8,99 €", "+50 %"]].map(function (o) { return '<button type="button" class="bq-or-i" data-payer="' + o[0] + '">' + (o[3] ? "<i>" + o[3] + "</i>" : "") + "<span>🪙</span><b>" + fmtN(o[1]) + "</b><small>pièces</small><em>" + o[2] + "</em></button>"; }).join("") + "</div>" +
          '<label class="bq-ck"><input type="checkbox" id="ok-age"> J\'ai 18 ans ou plus, ou l\'accord d\'un parent pour ce paiement.</label>' +
          '<label class="bq-ck"><input type="checkbox" id="ok-retract"> Je veux mes pièces tout de suite et je renonce à mon droit de rétractation de 14 jours (contenu numérique).</label>' +
          "<small>30 € maximum par mois. Les pièces n'ont aucune valeur en argent réel et ne sont ni remboursables ni échangeables contre de l'argent. Les taux de chaque rareté sont affichés dans l'onglet Boosters.</small></div>" +
        '<h4 class="bq-s">✨ Cartes du jour</h4><div class="bq-cartes">' + d.items.filter(function (x) { return x.type === "carte"; }).map(carteIt).join("") + "</div>" +
        '<h4 class="bq-s">🎴 Boosters du jour</h4><div class="bq-packs">' + d.items.filter(function (x) { return x.type !== "carte"; }).map(packIt).join("") + "</div>" +
        '<h4 class="bq-s">🏪 Toujours en rayon</h4><div class="bq-packs">' +
          '<div class="bq-i bq-pack"><span class="bq-sachet bst-bonus">🎴</span><div class="bq-t"><b>Booster</b><small>5 cartes, ajouté à tes boosters</small></div><button type="button" class="bq-b" data-acheter="normal"' + (e.pieces >= 60 ? "" : " disabled") + ">60 🪙</button></div>" +
          '<div class="bq-i bq-pack"><span class="bq-sachet bst-dore">★</span><div class="bq-t"><b>Booster doré</b><small>1 Épique minimum</small></div><button type="button" class="bq-b" data-acheter="dore"' + (e.pieces >= 500 ? "" : " disabled") + ">500 🪙</button></div></div>" +
        '<p class="obj-t bq-astuce">💡 Gagne des pièces en vendant tes doubles (Collection) ou en mettant tes cartes aux enchères. Doubles : Commune 1 · Rare 3 · Très rare 10 · Épique 40 · Légendaire 200 · Mythique 1 000.</p>';
      clearInterval(JEU.tb); JEU.tb = setInterval(function () { var t = $("#bq-t"); if (!t) { clearInterval(JEU.tb); return; } var r = fin - Date.now(); if (r <= 0) { clearInterval(JEU.tb); renderBoutique(); return; } t.textContent = "Nouvelle boutique dans " + dureeTxt(r); }, 30000);
    }).catch(function (er) { box.innerHTML = '<div class="empty"><b>Boutique indisponible</b>' + esc(er.message) + "</div>"; });
  }
  $("#cartes-b").addEventListener("click", function (e) {
    var pb = e.target.closest("[data-payer]");
    if (pb) {
      var a1 = $("#ok-age"), a2 = $("#ok-retract");
      if (!a1.checked || !a2.checked) { toast("Coche les deux cases avant de payer"); return; }
      pb.disabled = true;
      api5("payer", { offre: pb.dataset.payer, ok_age: true, ok_retract: true }).then(function (d) { CNT("alt_jeu_payer"); location.href = d.url; }).catch(function (er) { toast(er.message); pb.disabled = false; });
      return;
    }
    var b = e.target.closest("[data-item]"); if (!b) return;
    var it = +b.dataset.item, ty = b.dataset.type;
    if (ty === "mega" || ty === "dore") {
      b.disabled = true;
      api5("acheter_item", { item: it }).then(function (d) { compteQ("shop"); JEU.etat = d.etat; majPackBtn(); toast(ty === "mega" ? "🎴 3 boosters ajoutés !" : "🌟 Booster doré ajouté !"); renderBoutique(); }).catch(function (er) { toast(er.message); b.disabled = false; });
      return;
    }
    ouvrePack(ty === "secteur" ? "bonus" : "dore", 1, function () { return api5("acheter_item", { item: it }).then(function (d) { compteQ("shop"); return d; }); }, ty === "secteur" ? "BOOSTER SECTEUR" : "CARTE DU JOUR");
  });

  /* --- enchères --- */
  var ENC = { vue: "toutes", t: null };
  function resteTxt(iso) { var ms = Date.parse(iso) - Date.now(); if (ms <= 0) return "terminée"; var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000); return h ? h + " h " + String(m).padStart(2, "0") : m ? m + " min " + String(sec).padStart(2, "0") : sec + " s"; }
  var EST = { ouverte: "En cours", vendue: "Vendue", invendue: "Pas de mise : carte rendue", annulee: "Retirée" };
  function renderEncheres() {
    var box = $("#cartes-c");
    box.innerHTML = '<div class="enc-tabs"><button type="button" data-encv="toutes" aria-pressed="' + (ENC.vue === "toutes") + '">🔨 Toutes les enchères</button><button type="button" data-encv="miennes" aria-pressed="' + (ENC.vue === "miennes") + '">👤 Mes enchères</button></div>' +
      '<p class="obj-t">Pour vendre une carte : ouvre-la dans ta <b>Collection</b> puis « Mettre aux enchères ». Tes pièces misées sont bloquées et rendues si quelqu\'un mise plus. Une mise dans les 2 dernières minutes rallonge de 2 min. Le vendeur paie une <b>taxe de 10 %</b> sur le prix de vente.</p><div id="enc-l"><p class="obj-t">Chargement…</p></div>';
    api5("encheres", { vue: ENC.vue }).then(function (d) {
      JEU.etat = d.etat; Object.assign(JEU.cosmo, d.cosmo || {}); majPackBtn();
      var l = $("#enc-l"); if (!l) return;
      l.innerHTML = '<p class="enc-solde">Tu as <b>' + fmtN(d.etat.pieces) + " 🪙</b></p>" + (d.encheres.length ? d.encheres.map(function (x) {
        var k = TC.carte(x.carte), ouv = x.statut === "ouverte" && Date.parse(x.fin) > Date.now();
        var act = !ouv ? '<span class="enc-st">' + esc(x.statut === "vendue" ? (x.a_moi ? "Vendue " + fmtN(x.prix) + " 🪙 ✓" : x.je_mene ? "Gagnée ✓ Carte dans ta collection" : "Vendue") : EST[x.statut] || x.statut) + "</span>"
          : x.a_moi ? (x.nb_mises ? '<span class="enc-st">Ta carte · ' + x.nb_mises + " mise" + (x.nb_mises > 1 ? "s" : "") + "</span>" : '<button type="button" class="btn btn-ghost" data-enc-ret="' + x.id + '">Retirer</button>')
          : x.je_mene ? '<span class="enc-st enc-top">👑 Tu mènes</span>'
          : '<form class="enc-f" data-enc="' + x.id + '"><input type="number" name="m" min="' + x.mini + '" value="' + x.mini + '" inputmode="numeric" aria-label="Ta mise"><button class="btn btn-accent">Miser</button></form>';
        return '<div class="enc-i' + (x.je_mene && ouv ? " enc-mene" : "") + '"><div class="enc-c">' + jc(x.carte, { cosmo: JEU.cosmo[x.carte] }) + '</div><div class="enc-d"><b>' + esc(k.metier) + " · " + esc(k.rarete) + "</b><small>" + esc(k.modele) + " · " + esc(k.edition) + "</small>" +
          '<div class="enc-p"><span><small>' + (x.nb_mises ? "Mise actuelle" : "Prix de départ") + "</small><b>" + fmtN(x.prix) + ' 🪙</b></span><span><small>Fin</small><b class="enc-t" data-fin="' + esc(x.fin) + '">' + (ouv ? resteTxt(x.fin) : "—") + "</b></span></div>" +
          "<small>Vendeur : " + esc(x.vendeur) + (x.meilleur ? " · Meilleure mise : " + esc(x.meilleur) : "") + "</small>" + act + "</div></div>";
      }).join("") : '<div class="empty"><b>' + (ENC.vue === "miennes" ? "Aucune enchère pour toi" : "Aucune enchère en cours") + "</b>Mets une carte aux enchères depuis ta Collection.</div>");
      clearInterval(ENC.t); ENC.t = setInterval(function () { var ts = $$(".enc-t[data-fin]"); if (!ts.length || $("#cartes").hidden || CARTE_T !== "encheres") { clearInterval(ENC.t); return; } ts.forEach(function (t) { t.textContent = resteTxt(t.dataset.fin); }); }, 1000);
    }).catch(function (er) { var l = $("#enc-l"); if (l) l.innerHTML = '<div class="empty"><b>Enchères indisponibles</b>' + esc(er.message) + "</div>"; });
  }
  $("#cartes-b").addEventListener("click", function (e) {
    var b = e.target.closest("[data-encv]"); if (b) { ENC.vue = b.dataset.encv; renderEncheres(); return; }
    if ((b = e.target.closest("[data-enc-ret]"))) { b.disabled = true; api5("retirer", { id: b.dataset.encRet }).then(function () { toast("Carte retirée et rendue ✓"); renderEncheres(); }).catch(function (er) { toast(er.message); b.disabled = false; }); }
  });
  $("#cartes-b").addEventListener("submit", function (e) {
    var f = e.target.closest("[data-enc]"); if (!f) return; e.preventDefault();
    var bt = f.querySelector("button"); bt.disabled = true;
    api5("miser", { id: f.dataset.enc, montant: +f.m.value }).then(function (d) { compteQ("mise"); JEU.etat = d.etat; majPackBtn(); toast("Mise posée ✓ Tu mènes l'enchère"); renderEncheres(); }).catch(function (er) { toast(er.message); bt.disabled = false; });
  });
  (function () {
    var q = new URLSearchParams(location.search), sid = q.get("jeu_paye");
    if (!sid && !q.get("jeu_annule")) return;
    history.replaceState(null, "", location.pathname + location.hash);
    if (!sid) { toast("Paiement annulé, rien n'a été débité"); return; }
    var essai = 0;
    (function credit() {
      api5("crediter", { session_id: sid }).then(function (d) { JEU.etat = d.etat; majPackBtn(); ouvreCartes(false, "boutique"); toast("💎 +" + fmtN(d.pieces) + " pièces ajoutées, merci !"); })
        .catch(function (er) { if (++essai < 4 && /pas encore/.test(er.message)) setTimeout(credit, 4000); else toast(er.message); });
    })();
  })();
  /* --- quêtes du jour (liées à la recherche d'alternance) + connexion quotidienne --- */
  function jourLoc() { return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }); }
  function quetesBase() {
    var j = jourLoc(), c = compteurs();
    if (!S.jeuQ || S.jeuQ.jour !== j) { S.jeuQ = { jour: j, cand: c.cand, rel: c.rel, like: c.likes, pack: 0 }; store(); }
    return S.jeuQ;
  }
  function progresQ(id) { var b = quetesBase(), c = compteurs(); return id === "cand" ? c.cand - b.cand : id === "rel" ? c.rel - b.rel : id === "like" ? c.likes - b.like : id === "pack" ? b.pack : (b[id] || 0); }
  function compteQ(id) { var b = quetesBase(); b[id] = (b[id] || 0) + 1; store(); }
  function compteQPacks(n) { var b = quetesBase(); b.pack += n; store(); }
  var QDEF = { cand: "📨", rel: "🔁", like: "♥", pack: "🎴", vend: "♻️", mise: "🔨", shop: "🛒" };
  function renderQuetes(box) {
    api5("quetes").then(function (d) {
      var tout = d.quetes.every(function (q) { return q.reclamee; });
      box.innerHTML = '<div class="qt-h"><b>🎯 Quêtes du jour</b><small>Nouvelles quêtes à minuit</small></div>' + d.quetes.map(function (q) {
        var p = Math.max(0, Math.min(q.obj, progresQ(q.id))), fini = p >= q.obj;
        return '<div class="qt-i' + (q.reclamee ? " qt-ok" : "") + '"><span class="qt-e">' + QDEF[q.id] + '</span><div class="qt-t"><b>' + esc(q.titre) + '</b><div class="qt-bar"><i style="width:' + (p / q.obj * 100) + '%"></i></div><small>' + p + " / " + q.obj + " · +" + q.pieces + " 🪙</small></div>" +
          (q.reclamee ? '<span class="qt-fait">✓</span>' : '<button type="button" class="qt-b" data-quete="' + q.id + '" data-p="' + p + '"' + (fini ? "" : " disabled") + ">" + (fini ? "Récupérer" : "En cours") + "</button>") + "</div>";
      }).join("") +
        '<div class="qt-i qt-bonus' + (d.bonus.reclame ? " qt-ok" : "") + '"><span class="qt-e">🌟</span><div class="qt-t"><b>Les 4 quêtes terminées</b><small>Récompense : 1 booster doré</small></div>' +
        (d.bonus.reclame ? '<span class="qt-fait">✓</span>' : '<button type="button" class="qt-b" data-quete="tout"' + (tout ? "" : " disabled") + ">" + (tout ? "Récupérer" : "🔒") + "</button>") + "</div>";
    }).catch(function () { box.innerHTML = ""; });
  }
  $("#cartes-b").addEventListener("click", function (e) {
    var b = e.target.closest("[data-quete]"); if (!b) return;
    b.disabled = true;
    api5("quete", { id: b.dataset.quete, progres: +b.dataset.p || 0 }).then(function (d) {
      JEU.etat = d.etat; majPackBtn(); toast(d.dore ? "🌟 Booster doré gagné !" : "+" + d.pieces + " pièces 🪙"); renderCartes();
    }).catch(function (er) { toast(er.message); b.disabled = false; });
  });
  try { quetesBase(); } catch (e) {}
  function renderDefis(box) {
    api5("defis").then(function (d) {
      var l = d.defis.slice().sort(function (a, b) { return (a.fait - b.fait) || ((b.progres >= b.obj) - (a.progres >= a.obj)) || (b.progres / b.obj - a.progres / a.obj); });
      box.innerHTML = '<div class="qt-h"><b>🏆 Défis</b><small>Pièces, boosters dorés et légendaires</small></div>' + l.slice(0, 6).map(function (x) {
        var fini = x.progres >= x.obj;
        return '<div class="qt-i' + (x.fait ? " qt-ok" : "") + '"><span class="qt-e df-e">🏆</span><div class="qt-t"><b>' + esc(x.titre) + '</b><div class="qt-bar"><i style="width:' + (x.progres / x.obj * 100) + '%"></i></div><small>' + fmtN(x.progres) + " / " + fmtN(x.obj) + " · " + esc(x.gain || "") + "</small></div>" +
          (x.fait ? '<span class="qt-fait">✓</span>' : '<button type="button" class="qt-b" data-defi="' + x.id + '"' + (fini ? "" : " disabled") + ">" + (fini ? "Récupérer" : "🔒") + "</button>") + "</div>";
      }).join("") + (l.length > 6 ? '<p class="obj-t" style="text-align:center">+ ' + (l.length - 6) + " autres défis à débloquer</p>" : "");
    }).catch(function () { box.innerHTML = ""; });
  }
  $("#cartes-b").addEventListener("click", function (e) {
    var b = e.target.closest("[data-defi]"); if (!b) return;
    b.disabled = true;
    api5("defi", { id: b.dataset.defi }).then(function (d) { JEU.etat = d.etat; majPackBtn(); toast("🏆 Gagné : " + (d.gain || "récompense")); renderCartes(); }).catch(function (er) { toast(er.message); b.disabled = false; });
  });
  function connexionJour() {
    var j = jourLoc(); if (S.jeuCo === j) return; 
    api5("connexion").then(function (d) {
      S.jeuCo = j; store();
      if (d.deja || !d.pieces) return;
      JEU.etat = d.etat || JEU.etat; majPackBtn();
      var el = document.createElement("div"); el.className = "annonce serie"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
      el.innerHTML = '<div class="an-in"><span class="an-new">🔥 SÉRIE DE ' + d.serie + " JOUR" + (d.serie > 1 ? "S" : "") + '</span><div class="se-l">' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<span class="' + (i < d.jourSerie ? "fait" : i === d.jourSerie ? "auj" : "") + '"><b>J' + i + "</b>" + (i === 7 ? "🌟" : "🪙") + "</span>"; }).join("") + "</div>" +
        "<h3>+" + d.pieces + " pièces" + (d.dore ? " + 1 booster doré" : "") + " !</h3><p>Reviens demain pour continuer ta série. Au 7e jour : un booster doré.</p><button type=\"button\" class=\"btn btn-accent btn-wide\" data-an-x>Super</button></div>";
      document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add("on"); });
      el.addEventListener("click", function (e) { if (e.target.closest("[data-an-x]") || e.target === el) el.remove(); });
    }).catch(function () {});
  }
  if (S.jeuTok) jeuProfil().catch(function () {}); else majPackBtn();

  /* --- tournée CV --- */
  var TOUR = { sel: {} };
  function tourCandidats() {
    var m = {}, out = [];
    Object.keys(S.likes || {}).forEach(function (k) { var x = S.likes[k].e; if (x && x.lat && x.lon && !m[k]) { m[k] = 1; out.push(x); } });
    (R.items || []).forEach(function (x) { var k = keyOf(x); if (x.lat && x.lon && !m[k] && !S.masques[k]) { m[k] = 1; out.push(x); } });
    return out.slice(0, 40);
  }
  function tourOrdre(l) {
    if (l.length < 2) return l;
    var reste = l.slice().sort(function (a, b) { return (a.km == null ? 999 : a.km) - (b.km == null ? 999 : b.km); }), ord = [reste.shift()];
    while (reste.length) { var d = ord[ord.length - 1], bi = 0, bd = Infinity; reste.forEach(function (x, i) { var k = xKm(d.lat, d.lon, x.lat, x.lon); if (k < bd) { bd = k; bi = i; } }); ord.push(reste.splice(bi, 1)[0]); }
    return ord;
  }
  function renderTour() {
    var b = $("#tour-b");
    if (S.tour && S.tour.l && S.tour.l.length) {
      var l = S.tour.l, tot = 0, h = "";
      l.forEach(function (x, i) {
        var k = keyOf(x), fait = S.suivi[k] && S.suivi[k].via === "visite";
        if (i) { var d = xKm(l[i - 1].lat, l[i - 1].lon, x.lat, x.lon); tot += d; h += '<p class="tr-leg">↓ ' + (d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1).replace(".", ",") + " km") + " · environ " + Math.max(1, Math.round(d * 13)) + " min à pied</p>"; }
        h += '<div class="tr-i' + (fait ? " fait" : "") + '"><span class="tr-n">' + (fait ? "✓" : i + 1) + '</span><div style="flex:1;min-width:0"><b>' + esc(nomCourt(x.nom)) + "</b><small>" + esc(x.adresse || x.ville || "") + "</small><br>" +
          (fait ? '<small>✅ CV déposé</small>' : '<button type="button" class="btn btn-accent" data-tdep="' + esc(k) + '">✅ CV déposé</button> <button type="button" class="btn btn-ghost" data-tscript="' + esc(k) + '">📜 Que dire</button>') + "</div></div>";
      });
      var pts = l.map(function (x) { return encodeURIComponent(x.adresse || (x.lat + "," + x.lon)); });
      var url = "https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=" + pts[0] + "&destination=" + pts[pts.length - 1] + (pts.length > 2 ? "&waypoints=" + pts.slice(1, -1).join("%7C") : "");
      var faits = l.filter(function (x) { var s = S.suivi[keyOf(x)]; return s && s.via === "visite"; }).length;
      b.innerHTML = '<p class="obj-t"><b>' + l.length + " arrêts</b> · " + tot.toFixed(1).replace(".", ",") + " km · environ " + Math.round(tot * 13 + l.length * 5) + " min avec les visites · " + faits + " / " + l.length + " CV déposés</p>" +
        '<a class="btn btn-accent btn-wide" href="' + url + '" target="_blank" rel="noopener">🗺️ Lancer l\'itinéraire à pied</a>' +
        '<p class="tip">Prends ' + (l.length + 2) + " CV imprimés, passe entre 10 h et 11 h 30 ou entre 14 h et 16 h, et demande le prénom du responsable.</p>" + h +
        '<button type="button" class="btn btn-ghost btn-wide" data-tnew>Préparer une nouvelle tournée</button>';
      return;
    }
    var c = tourCandidats();
    if (c.length < 2) { b.innerHTML = '<div class="empty"><b>Il faut au moins 2 entreprises</b>Garde des entreprises (♥ en Swipe) ou fais une recherche, puis reviens ici.</div>'; return; }
    var nsel = Object.keys(TOUR.sel).length;
    if (!nsel) c.slice(0, 8).forEach(function (x) { TOUR.sel[keyOf(x)] = 1; });
    b.innerHTML = '<p class="obj-t">Choisis jusqu\'à <b>10 entreprises</b> à visiter avec ton CV. Tissa trace le trajet le plus court.</p>' +
      c.map(function (x) { var k = keyOf(x); return '<label class="tr-i"><input type="checkbox" data-tsel="' + esc(k) + '"' + (TOUR.sel[k] ? " checked" : "") + '><span><b>' + esc(nomCourt(x.nom)) + "</b><small>" + esc([x.activite, x.km != null ? String(x.km).replace(".", ",") + " km" : ""].filter(Boolean).join(" · ")) + "</small></span></label>"; }).join("") +
      '<button type="button" class="btn btn-accent btn-wide" data-tgo>🚶 Tracer ma tournée</button>';
  }
  document.addEventListener("click", function (e) { if (e.target.closest("[data-tour]")) { TOUR.sel = {}; renderTour(); ouvre("tour"); } });
  $("#tour-b").addEventListener("change", function (e) {
    var c = e.target.closest("[data-tsel]"); if (!c) return;
    if (c.checked && Object.keys(TOUR.sel).length >= 10) { c.checked = false; toast("10 entreprises maximum par tournée"); return; }
    if (c.checked) TOUR.sel[c.dataset.tsel] = 1; else delete TOUR.sel[c.dataset.tsel];
  });
  $("#tour-b").addEventListener("click", function (e) {
    if (e.target.closest("[data-tgo]")) {
      var l = tourCandidats().filter(function (x) { return TOUR.sel[keyOf(x)]; });
      if (l.length < 2) { toast("Choisis au moins 2 entreprises"); return; }
      S.tour = { l: tourOrdre(l), cree: Date.now() }; save(); renderTour(); return;
    }
    if (e.target.closest("[data-tnew]")) { S.tour = null; TOUR.sel = {}; save(); renderTour(); return; }
    var sc = e.target.closest("[data-tscript]");
    if (sc) { var x0 = S.tour.l.filter(function (x) { return keyOf(x) === sc.dataset.tscript; })[0]; if (x0 && S.profil) { ferme("tour"); openSheet(x0, "appel"); } else toast("Remplis ton profil d'abord"); return; }
    var d = e.target.closest("[data-tdep]"); if (!d) return;
    var x = S.tour.l.filter(function (y) { return keyOf(y) === d.dataset.tdep; })[0]; if (!x) return;
    var k = keyOf(x);
    if (!S.suivi[k]) { S.suivi[k] = { e: x, statut: "envoye", date: new Date().toISOString(), textes: {}, via: "visite" }; statEvt(x, "envoi"); }
    else S.suivi[k].via = "visite";
    save(); renderTour(); badge(); toast("CV déposé chez " + nomCourt(x.nom) + " 💪 (+8 XP)");
  });

  /* --- ma promo --- */
  function mesStats() { var c = compteurs(); return { cand: c.cand, rep: c.rep, ent: c.ent, ok: c.ok ? 1 : 0, niv: niveau().i, metier: S.profil && S.profil.metier || "" }; }
  /* classe d'école : l'école voit la liste des candidatures (entreprise, date, statut), jamais le contenu des messages */
  function mesCands() {
    return Object.keys(S.suivi || {}).map(function (k) { var s = S.suivi[k], e = s.e || {}; return { n: e.nom || "", v: e.ville || "", a: e.activite || "", d: s.date || "", s: s.statut || "envoye", m: s.via === "visite" ? "visite" : s.doc === "appel" ? "appel" : "mail", r: s.relance || "" }; })
      .sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 300);
  }
  /* classe d'école : l'avancée de l'élève pour que l'école puisse l'aider (jamais le contenu des messages) */
  function mesFiche() {
    var p = S.profil || {}, ids = Object.keys(S.suivi || {}), sem = Date.now() - 7 * 86400000, der = "";
    ids.forEach(function (k) { var d = S.suivi[k].date || ""; if (d > der) der = d; });
    return { ville: p.ville || "", contrat: p.contrat || "", rythme: p.rythme || "", duree: p.duree || "", cv: !!S.cvMode, compte: !!S.compte,
      gardees: Object.keys(S.likes || {}).length, obj: S.objectif || 5,
      semaine: ids.filter(function (k) { var d = S.suivi[k].date; return d && Date.parse(d) >= sem; }).length,
      arel: ids.filter(function (k) { return aRelancer(S.suivi[k]); }).length, der: der };
  }
  function promoSync() { if (!S.promo) return; clearTimeout(promoSync.t); promoSync.t = setTimeout(function () { api4("promo_sync", Object.assign({ membre: S.promo.membre, stats: mesStats() }, S.promo.ferme ? { cands: mesCands(), fiche: mesFiche() } : {})).catch(function (e) { if (e.status === 404) { S.promo = null; store(); majPromo(); } }); }, 8000); }
  function majPromo() { $("#s-promo-t").textContent = S.promo ? "Ma promo : " + S.promo.nom : "Ma promo"; $("#s-promo-s").textContent = S.promo ? (S.promo.ferme ? "Classe de ton école · classement et pistes" : "Code " + S.promo.code + " · voir le classement et les pistes") : "Cherchez ensemble avec ta classe et partagez vos pistes"; }
  var PISTES = [];
  var INVP = null;
  /* élève d'une classe d'école : pas de recherche d'autres écoles, pas de jeu bonus */
  /* élève d'une classe d'école, ou appareil de l'école (directeur, prof : espace école ouvert ici) → pas de recherche d'écoles ni de bonus */
  function equipeEcole() { try { return !!localStorage.getItem("tw-ecole-espace"); } catch (x) { return false; } }
  function eleveEcole() { return !CURSUS && (!!(S.promo && S.promo.ferme) || equipeEcole()); }
  /* options choisies par l'école pour sa classe (alt_promos.options, lues par tw-alt-ecole-annonces) : sans jeu bonus, sans recherche d'écoles */
  function optEcole(k) { return !CURSUS && !!(S.promo && S.promo.opt && S.promo.opt[k]); }
  function sansJeux() { return eleveEcole() || optEcole("sans_jeux"); }
  function sansEcoles() { return eleveEcole() || optEcole("sans_ecoles"); }
  function majEleveEcole() {
    var on = eleveEcole(), sj = sansJeux(), se = sansEcoles(); document.body.classList.toggle("eleve-ecole", on); majClasse();
    // en plus du CSS (au cas où une ancienne feuille de style serait en cache sur le téléphone)
    [["#t-cartes", sj], ["#bonus-row", sj], ["#s-cartes", sj], ["[data-nomk=\"ecole\"]", se], [".pill-btn.pill-eco", se], [".eco-band", se]].forEach(function (c) {
      document.querySelectorAll(c[0]).forEach(function (el) { if (c[1]) el.style.setProperty("display", "none", "important"); else el.style.removeProperty("display"); });
    });
    // 6 onglets sans les cartes : Accueil, Profil, CV, Entreprises, Annonces, Suivi
    var tb = $(".tabs"); if (tb) { if (sj) tb.style.gridTemplateColumns = "repeat(6,minmax(0,1fr))"; else tb.style.removeProperty("grid-template-columns"); }
    var ck = $("#s-check-s"); if (ck && on && /^Contrat, école/.test(ck.textContent)) ck.textContent = "Contrat, aides, logement… rien oublier";
    if (se && R.ecole) { R.ecole = false; var nb = $("#nom-back"); if (nb) nb.click(); }
    if (sj && !$("#cartes").hidden) ferme("cartes");
  }
  /* annonces recommandées par l'école à la classe + options de l'école (fonction tw-alt-ecole-annonces, identifiant de membre de la promo) */
  function ecoleMaj() {
    if (CURSUS || !S.promo || !S.promo.membre) return;
    ecoleMaj.le = Date.now();
    fetch(API.replace("tw-alternance", "tw-alt-ecole-annonces") + "?action=eleve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ membre: S.promo.membre }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !S.promo) return;
        var o = d.options || {}, av = S.promo.opt || {};
        if (!!o.sans_jeux !== !!av.sans_jeux || !!o.sans_ecoles !== !!av.sans_ecoles) { S.promo.opt = { sans_jeux: !!o.sans_jeux, sans_ecoles: !!o.sans_ecoles }; store(); majEleveEcole(); }
        OJ.recos = (d.recos || []).filter(function (x) { return x && x.id && x.titre; });
        OJ.recos.forEach(function (x) { if (x.ct && (x.ct.mails || []).length && !CT[keyOf(x)]) CT[keyOf(x)] = x.ct; });
        var der = OJ.recos.reduce(function (m, x) { return x.reco && x.reco.le > m ? x.reco.le : m; }, ""), n = ojRecos().length;
        if (n && der && der > (S.promo.recoVu || "")) {
          S.promo.recoVu = der; store();
          if ($("#v-annonces").hidden) toast("⭐ Ton école te recommande " + n + " annonce" + (n > 1 ? "s" : "") + " : regarde l'onglet Annonces");
        }
        ojMaj();
      }).catch(function () {});
  }
  (function () {
    var q = new URLSearchParams(location.search), c = (q.get("promo") || "").toUpperCase(), inv = q.get("inv") || "";
    if (!/^[A-Z0-9]{5,8}$/.test(c)) {
      // invitation en attente (l'élève est parti se connecter / créer son compte)
      try { var sv = JSON.parse(sessionStorage.getItem("tw-inv") || "null"); if (sv && sv.code && !S.promo) { INVP = sv; setTimeout(function () { renderPromo(); ouvre("promo"); }, 900); } } catch (x) {}
      return;
    }
    q.delete("promo"); q.delete("inv"); q.delete("classe"); history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    if (S.promo && S.promo.code === c) return;
    INVP = { code: c, inv: /^[A-Za-z0-9]{16,40}$/.test(inv) ? inv : "", ecole: q.get("classe") === "1" };
    try { sessionStorage.setItem("tw-inv", JSON.stringify(INVP)); } catch (x) {}
    setTimeout(function () {
      if (S.promo) toast("Tu es déjà dans la promo « " + S.promo.nom + " » : quitte-la d'abord pour rejoindre celle de ton école");
      renderPromo(); ouvre("promo");
    }, 900);
  })();
  async function renderPromo() {
    var b = $("#promo-b"), pr = (S.profil && S.profil.prenom) || "";
    if (!S.promo && VERIF) {
      b.innerHTML = '<p class="tip">🏫 <b>' + (VERIF.classe ? esc(VERIF.classe) + " t'attend dans sa classe." : "Ta classe t'attend.") + "</b> L'offre Pro t'est offerte.</p>" +
        '<form class="pr-co" id="pr-vf"><h4>📧 Vérifie ton adresse</h4><p class="obj-t">On t\'a envoyé un code à 6 chiffres sur <b>' + esc(VERIF.email) + '</b> (regarde aussi les spams). C\'est pour être sûr que c\'est bien toi.</p>' +
        '<input name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" required style="font-size:22px;letter-spacing:6px;text-align:center">' +
        '<button class="btn btn-accent">Valider</button><button type="button" class="linklike" data-vfre>Renvoyer le code</button></form>';
      return;
    }
    if (!S.promo && INVP && (INVP.inv || INVP.ecole) && !S.compte) {
      b.innerHTML = '<p class="tip">🏫 <b>Ton école t\'invite dans sa classe.</b> L\'offre Pro t\'est offerte.</p>' +
        '<div class="pr-co"><h4>🔐 Connecte-toi d\'abord</h4><p class="obj-t">Pour rejoindre la classe de ton école, il faut un compte TissAlternance (gratuit, 30 secondes, ou avec Google). Comme ça tu retrouves tes candidatures sur ton téléphone et ton ordi, et tu ne perds rien.' + (INVP.ecole && !INVP.inv ? ' <b>Utilise l\'adresse mail que tu as donnée à ton école</b> : c\'est elle qui t\'ouvre la classe.' : "") + '</p>' +
        '<button type="button" class="btn btn-accent" data-prco>Me connecter ou créer mon compte</button></div>';
      return;
    }
    if (!S.promo) {
      b.innerHTML = '<p class="obj-t">Toute ta classe sur TissAlternance : vous voyez qui a trouvé, combien chacun a envoyé, et vous vous partagez les entreprises qui recrutent. Seuls ton prénom et tes compteurs sont partagés.</p>' +
        (INVP ? '<p class="tip">🏫 <b>Ton école t\'invite dans sa classe.</b> Rejoins-la : l\'offre Pro t\'est offerte. Ton école suivra ton avancée pour t\'aider (candidatures, relances, CV, objectif), jamais le contenu de tes messages.</p>' : "") +
        '<form class="pr-f" data-pr="rejoindre"><h4>Rejoindre ma promo</h4><input name="code" placeholder="Code (ex. K7P2QX)" maxlength="8" required autocomplete="off" style="text-transform:uppercase" value="' + esc(INVP ? INVP.code : "") + '"><input name="prenom" placeholder="Ton prénom" value="' + esc(pr) + '" required maxlength="30"><button class="btn btn-accent">Rejoindre</button></form>' +
        '<form class="pr-f" data-pr="creer"><h4>Créer la promo de ma classe</h4><input name="nom" placeholder="Nom (ex. BTS MCO 2026 Pigier Dijon)" required maxlength="60"><input name="ecole" placeholder="École (facultatif)" maxlength="80"><input name="prenom" placeholder="Ton prénom" value="' + esc(pr) + '" required maxlength="30"><button class="btn btn-ghost">Créer et avoir un code</button></form>';
      return;
    }
    b.innerHTML = '<p class="obj-t">Chargement…</p>';
    try {
      var d = await api4("promo", { membre: S.promo.membre });
      d.membres.forEach(function (x) { var s = x.stats = x.stats || {}; s.cand = num(s.cand); s.ent = num(s.ent); s.niv = num(s.niv); });
      passPromo(d); majFerme(d);
      var m = d.membres.slice().sort(function (a, c) { return (c.stats.ok - a.stats.ok) || (c.stats.cand - a.stats.cand); });
      var trouve = m.filter(function (x) { return x.stats.ok; }).length;
      PISTES = d.pistes || [];
      b.innerHTML = (d.promo && d.promo.ferme ? '<p class="tip">🔒 Classe de ton école : seuls les élèves invités par l\'école peuvent la rejoindre. Ton école suit ton avancée pour t\'aider (candidatures, relances, CV, objectif), jamais le contenu de tes messages.</p>' : '<div class="pr-code"><small>Code de la promo</small><b>' + esc(S.promo.code) + '</b><button type="button" class="btn btn-accent" data-prshare style="margin-top:8px">Inviter ma classe</button></div>') +
        (d.promo && d.promo.pack ? '<p class="tip">🏫 Ton école offre l\'<b>offre Pro</b> à toute la promo' + (d.promo.pack_fin ? " jusqu'au " + esc(new Date(d.promo.pack_fin).toLocaleDateString("fr-FR")) : "") + ".</p>" : "") +
        '<p class="obj-t"><b>' + m.length + "</b> dans la promo · <b>" + trouve + "</b> " + (trouve > 1 ? "ont" : "a") + " trouvé · <b>" + m.reduce(function (t, x) { return t + (x.stats.cand || 0); }, 0) + "</b> candidatures en tout</p>" +
        '<p class="chk-g">Classement</p>' + m.map(function (x, i) {
          return '<div class="pr-m' + (x.moi ? " moi" : "") + '"><span class="pr-r">' + (x.stats.ok ? "🏆" : "#" + (i + 1)) + "</span><b>" + esc(x.prenom) + (x.moi ? " (toi)" : "") + " " + (NIV[x.stats.niv || 0] || NIV[0])[2] + "</b><small>📨 " + (x.stats.cand || 0) + " · 🎤 " + (x.stats.ent || 0) + "</small></div>";
        }).join("") +
        '<p class="chk-g">Pistes partagées</p>' + (PISTES.length ? PISTES.map(function (p, i) {
          var e = p.entreprise || {};
          return '<div class="pr-p"><div><b>' + esc(e.nom) + "</b><small>" + esc([e.activite, e.ville].filter(Boolean).join(" · ")) + " · par " + esc(p.par) + '</small></div><button type="button" class="btn btn-ghost" data-prp="' + i + '">Voir</button></div>';
        }).join("") : '<p class="obj-t">Aucune piste pour l\'instant. Ouvre une entreprise → « 🎓 Partager à ma promo ».</p>') +
        '<button type="button" class="linklike" data-prquit>Quitter la promo</button>';
    } catch (e) { b.innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; if (e.status === 404) { S.promo = null; save(); majPromo(); } }
  }
  function passPromo(d) {
    if (d && d.pass && d.pass.v) {
      if (S.pass && !S.pass.promo && tier() === "pro") return;
      var neuf = !(S.pass && S.pass.promo);
      S.pass = { tier: "pro", email: "", v: d.pass.v, promo: true, fin: d.pass.fin }; store(); majPass();
      if (neuf) toast("🏫 Ton école t'offre l'offre Pro !");
    } else if (d && S.pass && S.pass.promo) { delete S.pass; store(); majPass(); }
  }
  function majFerme(d) {
    if (!S.promo || !d || !d.promo) return; var f = !!d.promo.ferme; if (!!S.promo.ferme !== f) { S.promo.ferme = f; store(); }
    if (f && d.membres) {
      var m = d.membres.slice().sort(function (a, c) { return ((c.stats.ok ? 1 : 0) - (a.stats.ok ? 1 : 0)) || ((c.stats.cand || 0) - (a.stats.cand || 0)); });
      var rg = 0; m.forEach(function (x, i) { if (x.moi) rg = i + 1; });
      S.promo.res = { n: m.length, ok: m.filter(function (x) { return x.stats.ok; }).length, rg: rg, ecole: d.promo.ecole || "", nom: d.promo.nom || S.promo.nom }; store();
    }
    majEleveEcole(); majPromo(); if (f && !majFerme.fait) { majFerme.fait = 1; promoSync(); }
  }
  /* l'école a mis l'adresse de l'élève dans sa liste : il entre tout seul dans la classe dès qu'il est connecté */
  function autoClasse(force) {
    if (CURSUS || !S.compte || S.promo) return Promise.resolve(false);
    try { if (!force && sessionStorage.getItem("tw-auto-cl")) return Promise.resolve(false); sessionStorage.setItem("tw-auto-cl", "1"); } catch (x) {}
    var body = { cjeton: S.compte.cj, prenom: (S.profil && S.profil.prenom) || "", stats: mesStats() };
    return api4("promo_auto", body).then(function (d) { return entreClasse(d); })
      .catch(function (e) { if (e.status === 428 && e.data && e.data.verif) { demandeCode("promo_auto", body, e.data); return true; } return false; });
  }
  /* l'élève vient d'entrer dans une classe d'école */
  function entreClasse(d) {
    if (!d || !d.code || S.promo) return false;
    S.promo = { code: d.code, membre: d.membre, nom: d.nom, ferme: !!d.ferme }; INVP = null; VERIF = null; try { sessionStorage.removeItem("tw-inv"); } catch (x) {}
    save(); majPromo(); majEleveEcole(); renderTissa(); promoSync(); ecoleMaj();
    try { fermeCompte(); } catch (x) {}
    toast("🏫 Bienvenue dans la classe « " + d.nom + " » : l'offre Pro t'est offerte !");
    setTimeout(function () { renderPromo(); ouvre("promo"); }, 800);
    return true;
  }
  /* adresse à prouver : code à 6 chiffres reçu par mail (sinon un ami pourrait utiliser l'adresse d'un élève) */
  var VERIF = null;
  function demandeCode(action, body, d) {
    VERIF = { action: action, body: body, email: d.verif, classe: d.classe || "" };
    try { fermeCompte(); } catch (x) {}
    renderPromo(); ouvre("promo");
  }
  setTimeout(function () { autoClasse(false); }, 3000);
  /* bandeau « ma classe » (élève d'une classe d'école) */
  function majClasse() {
    var on = eleveEcole() && !!S.promo, b = $("#classe-band"), hb = $("#cl-btn");
    if (hb) hb.hidden = !on;
    if (!b) return; b.hidden = !on; if (!on) return;
    var r = S.promo.res || {};
    b.innerHTML = '<span class="cb-i" aria-hidden="true">🏫</span><span class="cb-t"><b>' + esc(r.nom || S.promo.nom) + "</b><small>" +
      (r.n ? esc(r.ecole ? r.ecole + " · " : "") + r.ok + " / " + r.n + " ont trouvé" + (r.rg ? " · tu es <b>#" + r.rg + "</b>" : "") : "Ta classe et ton école") + '</small></span><span class="cb-go">Voir ›</span>';
  }
  majEleveEcole();
  if (S.promo) setTimeout(function () { api4("promo", { membre: S.promo.membre }).then(function (d) { passPromo(d); majFerme(d); }).catch(function () {}); if (Date.now() - (ecoleMaj.le || 0) > 60000) ecoleMaj(); }, 2500);
  $("#s-promo").addEventListener("click", function () { renderPromo(); ouvre("promo"); });
  ["#classe-band", "#cl-btn"].forEach(function (s) { var x = $(s); if (x) x.addEventListener("click", function () { CNT("alt_classe"); renderPromo(); ouvre("promo"); }); });
  $("#promo-b").addEventListener("submit", async function (e) {
    e.preventDefault(); var f = e.target, t = f.dataset.pr, btn = f.querySelector("button"); btn.disabled = true;
    try {
      var cv = f.code && f.code.value.trim().toUpperCase(), inv = INVP && INVP.code === cv ? INVP.inv : "";
      if (t === "rejoindre" && (inv || (INVP && INVP.ecole)) && !S.compte) { btn.disabled = false; renderPromo(); ferme("promo"); ouvreCompte(); return; }
      var d = await api4(t === "creer" ? "promo_creer" : "promo_rejoindre", { code: f.code && f.code.value, nom: f.nom && f.nom.value, ecole: f.ecole && f.ecole.value, prenom: f.prenom.value, stats: mesStats(), inv: inv, cjeton: S.compte && S.compte.cj });
      INVP = null; try { sessionStorage.removeItem("tw-inv"); } catch (x) {}
      S.promo = { code: d.code, membre: d.membre, nom: d.nom, ferme: !!d.ferme }; save(); majEleveEcole(); majPromo(); renderTissa(); renderPromo(); ecoleMaj();
      toast(t === "creer" ? "Promo créée ! Partage le code à ta classe" : "Bienvenue dans " + d.nom + " 🎓");
    } catch (er) {
      if (er.status === 428 && er.data && er.data.verif) { demandeCode("promo_rejoindre", { code: f.code && f.code.value, prenom: f.prenom.value, stats: mesStats(), inv: "", cjeton: S.compte && S.compte.cj }, er.data); return; }
      toast(er.message); btn.disabled = false;
    }
  });
  $("#promo-b").addEventListener("submit", function (e) {
    if (e.target.id !== "pr-vf") return;
    e.preventDefault(); e.stopImmediatePropagation(); var bt = e.target.querySelector("button"); bt.disabled = true;
    api4(VERIF.action, Object.assign({}, VERIF.body, { vcode: e.target.c.value.trim() }))
      .then(function (d) { if (!entreClasse(d)) { VERIF = null; toast("Code bon ✓ mais aucune classe ne t'attend avec cette adresse"); renderPromo(); } })
      .catch(function (er) { toast(er.message); bt.disabled = false; });
  }, true);
  $("#promo-b").addEventListener("click", function (e) {
    if (e.target.closest("[data-vfre]")) { var x = VERIF; api4(x.action, x.body).then(entreClasse).catch(function (er) { toast(er.status === 428 ? "Nouveau code envoyé ✓" : er.message); }); return; }
    if (e.target.closest("[data-prco]")) { CNT("alt_inv_co"); S.sansCompte = false; store(); ferme("promo"); ouvreCompte(); return; }
    if (e.target.closest("[data-prshare]")) {
      var t = "Rejoins notre promo « " + S.promo.nom + " » sur TissAlternance pour chercher nos alternances ensemble ! Code : " + S.promo.code;
      if (navigator.share) navigator.share({ title: "Ma promo TissAlternance", text: t, url: "https://tissaweb.fr/alternance/" }).catch(function () {});
      else navigator.clipboard.writeText(t + " https://tissaweb.fr/alternance/").then(function () { toast("Invitation copiée"); }, function () {});
      return;
    }
    var p = e.target.closest("[data-prp]");
    if (p) { var en = (PISTES[+p.dataset.prp] || {}).entreprise; if (en && S.profil) { var x = { type: "entreprise", nom: en.nom, activite: en.activite, adresse: en.adresse, ville: en.ville, siren: en.siren, siret: en.siret, lat: en.lat, lon: en.lon, km: null, groupe: false, dirigeant: null }; ferme("promo"); openSheet(x, "mail"); } else toast("Remplis ton profil d'abord"); return; }
    if (e.target.closest("[data-prquit]")) {
      if (!confirm("Quitter la promo « " + S.promo.nom + " » ?")) return;
      api4("promo_quitter", { membre: S.promo.membre }).catch(function () {});
      if (S.pass && S.pass.promo) { delete S.pass; majPass(); }
      S.promo = null; OJ.recos = []; save(); majPromo(); renderPromo(); ojMaj();
    }
  });
  majPromo();

  /* --- Ma toile : l'image signature de Tissa --- */
  function chargeImg(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  async function dessineToile() {
    var W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    var g = c.getContext("2d"), cx = W / 2, cy = 900, R0 = 430;
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0B1B33"); bg.addColorStop(1, "#1d1752"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var l = Object.keys(S.suivi || {}).map(function (k) { return S.suivi[k]; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var n = Math.max(12, Math.min(48, l.length)), ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / n; };
    // fils radiaux et anneaux
    g.strokeStyle = "rgba(169,184,214,.28)"; g.lineWidth = 2;
    for (var i = 0; i < n; i++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang(i)) * R0, cy + Math.sin(ang(i)) * R0); g.stroke(); }
    for (var r = 1; r <= 5; r++) { g.beginPath(); for (i = 0; i <= n; i++) { var rr = R0 * r / 5 * (i % 2 ? .97 : 1), a = ang(i % n); var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
    // chaque candidature : un nœud, plus près du centre quand ça avance
    var RING = { accepte: 1.6, entretien: 2.4, relance: 3.4, envoye: 4.2, refus: 5 }, COL = { accepte: "#FFD23F", entretien: "#9B8CFF", relance: "#FFB86B", envoye: "#2BC6A0", refus: "#5B6B85" };
    l.slice(-48).forEach(function (s, i) {
      var a = ang(i % n), rr = R0 * (RING[s.statut] || 4.2) / 5, px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr, big = s.statut === "accepte" ? 26 : s.statut === "entretien" ? 20 : 13;
      g.shadowColor = COL[s.statut] || "#2BC6A0"; g.shadowBlur = s.statut === "refus" ? 0 : 24;
      g.fillStyle = COL[s.statut] || "#2BC6A0"; g.beginPath(); g.arc(px, py, big, 0, 7); g.fill(); g.shadowBlur = 0;
      if (s.statut === "accepte" || s.statut === "entretien") { g.font = "600 30px system-ui, sans-serif"; g.fillStyle = "#fff"; g.textAlign = px < cx ? "right" : "left"; g.fillText(nomCourt((s.e && s.e.nom) || "").slice(0, 22), px + (px < cx ? -34 : 34), py + 10); }
    });
    var im = await chargeImg("/img/tissa.webp"); g.textAlign = "center";
    if (im) { var iw = 300, ih = iw * im.height / im.width; g.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih); }
    var v = niveau(), c0 = compteurs();
    g.fillStyle = "#fff"; g.font = "800 84px system-ui, sans-serif"; g.fillText("Ma toile", cx, 190);
    g.fillStyle = "#9BE7CF"; g.font = "600 40px system-ui, sans-serif"; g.fillText((S.profil && S.profil.metier ? "Recherche " + S.profil.metier : "Ma recherche d'alternance"), cx, 260);
    var cases = [[c0.cand, "candidatures"], [c0.ent, "entretiens"], [c0.ok ? "✓" : c0.rep, c0.ok ? "contrat trouvé" : "réponses"]];
    cases.forEach(function (k, i) { var x = W / 6 + i * W / 3; g.fillStyle = "#fff"; g.font = "800 96px system-ui, sans-serif"; g.fillText(String(k[0]), x, 1500); g.fillStyle = "#A9B8D6"; g.font = "500 34px system-ui, sans-serif"; g.fillText(k[1], x, 1552); });
    g.fillStyle = "#fff"; g.font = "700 44px system-ui, sans-serif"; g.fillText(v.n[2] + " " + v.n[1] + " · " + v.x + " XP", cx, 1660);
    g.fillStyle = "#9BE7CF"; g.font = "600 36px system-ui, sans-serif"; g.fillText("Tisse la tienne sur tissaweb.fr/alternance", cx, 1820);
    return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
  }
  var TOILE = null;
  $("#s-toile").addEventListener("click", async function () {
    $("#toile-b").innerHTML = '<p class="obj-t"><i class="live-dot"></i> Tissa tisse ta toile…</p>'; ouvre("toile");
    var bl = await dessineToile(); TOILE = bl; var u = URL.createObjectURL(bl);
    $("#toile-b").innerHTML = '<img class="toile-img" src="' + u + '" alt="Ma toile TissAlternance">' +
      '<p class="obj-t">Chaque point est une candidature : plus il est près de Tissa, plus elle avance (🟢 envoyée, 🟠 relancée, 🟣 entretien, 🟡 contrat).</p>' +
      '<button type="button" class="btn btn-accent btn-wide" data-tpart>Partager en story</button><button type="button" class="btn btn-ghost btn-wide" data-tdl>Télécharger l\'image</button>';
  });
  $("#toile-b").addEventListener("click", function (e) {
    if (!TOILE) return;
    if (e.target.closest("[data-tdl]")) { dl(TOILE, "ma-toile-tissalternance.png"); return; }
    if (e.target.closest("[data-tpart]")) {
      var f = new File([TOILE], "ma-toile-tissalternance.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: "Ma toile TissAlternance", text: "Ma recherche d'alternance avec TissAlternance 🕸️ tissaweb.fr/alternance" }).catch(function () {});
      else { dl(TOILE, "ma-toile-tissalternance.png"); toast("Image téléchargée : poste-la depuis ta galerie"); }
    }
  });

  /* ---------- mes démarches ---------- */
  var CHK = [
    ["Trouver mon entreprise", [
      ["cv", "Avoir un CV à jour", "Onglet CV : un modèle propre et une photo souriante."],
      ["cand", "Envoyer au moins 20 candidatures", "Plus tu en envoies, plus tu as de réponses. Relance après 7 jours."],
      ["appel", "Appeler ou passer voir 5 entreprises", "Ouvre une entreprise → « 📞 Appel / visite » pour ton script."],
      ["entretien", "Préparer mes entretiens", "Entretien blanc avec Tissa + kit entretien dans l'onglet Suivi."],
    ]],
    ["Signer mon contrat", [
      ["ecole", "Confirmer mon inscription à l'école / CFA", "Demande-lui le calendrier de l'alternance (rythme école / entreprise) pour le donner à l'entreprise."],
      ["cerfa", "Signer le contrat d'apprentissage (CERFA)", "L'entreprise et l'école s'en occupent souvent : demande où ça en est et relis ton salaire et tes dates."],
      ["tuteur", "Connaître mon maître d'apprentissage", "Note son nom, son téléphone et ton planning des premières semaines."],
    ]],
    ["Les aides à demander", [
      ["mobili", "Aide au loyer Mobili-Jeune (Action Logement)", "Pour les alternants de moins de 30 ans dans une entreprise privée non agricole, sous conditions de salaire : <a href=\"https://www.service-public.gouv.fr/particuliers/vosdroits/F33173\" target=\"_blank\" rel=\"noopener\">tester mon droit ↗</a>"],
      ["apl", "APL de la CAF si je loue un logement", "Cumulable avec Mobili-Jeune : <a href=\"https://www.caf.fr/\" target=\"_blank\" rel=\"noopener\">faire la demande ↗</a>"],
      ["visale", "Garantie Visale pour la caution", "Gratuite, elle remplace un garant pour louer : <a href=\"https://www.visale.fr/\" target=\"_blank\" rel=\"noopener\">visale.fr ↗</a>"],
      ["permis", "Chercher une aide pour le permis", "L'aide nationale de 500 € pour les apprentis n'existe plus depuis 2026, mais ta région, ta ville ou ton CFA en ont parfois une : <a href=\"https://www.info.gouv.fr/actualite/1jeune-1permis-le-service-pour-tout-savoir-sur-les-aides-au-permis-de-conduire\" target=\"_blank\" rel=\"noopener\">1jeune1permis ↗</a>"],
      ["carte", "Ma carte d'étudiant des métiers", "Ton CFA te la donne : réductions comme les étudiants (cinéma, transports, resto…)."],
    ]],
    ["Le premier jour", [
      ["medic", "Visite médicale", "L'entreprise doit l'organiser : demande quand elle est prévue."],
      ["banque", "Donner mon RIB et ma carte Vitale", "Pour être payé à la fin du mois."],
      ["trajet", "Tester mon trajet avant le jour J", "Pour ne pas être en retard le premier matin."],
    ]],
  ];
  function renderChk() {
    S.chk = S.chk || {};
    var tous = [].concat.apply([], CHK.map(function (g) { return g[1]; })), fait = tous.filter(function (i) { return S.chk[i[0]]; }).length;
    $("#chk-b").innerHTML = '<div class="chk-p" role="progressbar" aria-valuemin="0" aria-valuemax="' + tous.length + '" aria-valuenow="' + fait + '"><i style="width:' + Math.round(fait / tous.length * 100) + '%"></i></div><p class="obj-t"><b>' + fait + " / " + tous.length + "</b> étapes faites</p>" +
      CHK.map(function (g) {
        return '<p class="chk-g">' + esc(g[0]) + "</p>" + g[1].map(function (i) {
          return '<label class="chk-i' + (S.chk[i[0]] ? " chk-ok" : "") + '"><input type="checkbox" data-chk="' + i[0] + '"' + (S.chk[i[0]] ? " checked" : "") + "><span><b>" + esc(i[1]) + "</b><small>" + i[2] + "</small></span></label>";
        }).join("");
      }).join("");
    $("#s-check-s").textContent = fait ? fait + " / " + tous.length + " étapes faites" : (eleveEcole() ? "Contrat, aides, logement… rien oublier" : "Contrat, école, aides au logement… rien oublier");
  }
  $("#s-check").addEventListener("click", function () { renderChk(); $("#chk").hidden = false; document.body.style.overflow = "hidden"; });
  $$("[data-chk-close]").forEach(function (b) { b.addEventListener("click", function () { $("#chk").hidden = true; document.body.style.overflow = ""; }); });
  $("#chk-b").addEventListener("change", function (e) {
    var c = e.target.closest("[data-chk]"); if (!c) return;
    S.chk = S.chk || {}; if (c.checked) S.chk[c.dataset.chk] = 1; else delete S.chk[c.dataset.chk]; save();
    renderChk();
  });
  renderChk();
  function ouvreSalaire() {
    var pr = S.profil || {};
    if (pr.age && !$("#sal-age").dataset.init) { $("#sal-age").value = Math.min(30, Math.max(15, +pr.age || 20)); }
    $("#sal-age").dataset.init = 1; salCalc(); $("#sal").hidden = false; document.body.style.overflow = "hidden";
  }
  $("#s-sal").addEventListener("click", ouvreSalaire);
  $$("[data-sal-open]").forEach(function (b) { b.addEventListener("click", ouvreSalaire); });
  $$("[data-sal-close]").forEach(function (b) { b.addEventListener("click", function () { $("#sal").hidden = true; document.body.style.overflow = ""; }); });
  $("#sal-age").addEventListener("input", function () { $("#sal-age-v").textContent = this.value + " ans"; salCalc(); });
  $("#sal-an").addEventListener("change", salCalc);
  function ebBulle(role, txt) {
    var d = document.createElement("div"); d.className = "eb-m " + (role === "assistant" ? "eb-r" : "eb-u");
    d.innerHTML = esc(txt).replace(/\n/g, "<br>").replace(/^NOTE : (\d+)\/20/m, '<span class="eb-note"><b>$1</b>/20</span>');
    $("#eb-chat").appendChild(d); d.scrollIntoView({ block: "end", behavior: CALME ? "auto" : "smooth" });
    return d;
  }
  function ebQuestions(x) {
    var n = nomCourt(x.nom), act = low1(x.activite || "votre domaine"), p = S.profil || {};
    return [
      "Bonjour " + (p.prenom || "") + " ! Merci d'être venu(e) chez " + n + ". Pour commencer, présentez-vous en quelques phrases.",
      "Pourquoi avez-vous envie de faire votre " + (p.contrat && p.contrat !== "alternance" ? p.contrat.toUpperCase() : "alternance") + " chez " + n + " plutôt qu'ailleurs ?",
      "Que savez-vous de notre activité, " + act + " ? Qu'est-ce qui vous attire dans ce métier ?",
      "Mise en situation : on vous confie une tâche que vous n'avez jamais faite et votre tuteur n'est pas là. Comment vous réagissez ?",
      "Citez-moi deux qualités qui vous serviront chez nous, et un défaut sur lequel vous travaillez.",
      "Dernière question : comment s'organise votre rythme école / entreprise, et avez-vous des questions pour nous ?",
    ];
  }
  function ebNoteLocale(x, reps) {
    var n = nomCourt(x.nom).toLowerCase().split(/\s+/)[0], mk = mots(x.activite + " " + (x.titre || "")), tot = 0, forts = [], faible = [];
    var court = 0, exemples = 0, cite = 0, flou = 0;
    reps.forEach(function (r, i) {
      var t = r.toLowerCase(), w = t.split(/\s+/).filter(Boolean).length, sc = 0;
      sc += w >= 40 ? 1.4 : w >= 20 ? 1 : w >= 8 ? .5 : 0; if (w < 12) court++;
      if (/(par exemple|j'ai|lors de|quand j|pendant mon|en stage|mon expérience|j'avais)/.test(t)) { sc += .7; exemples++; }
      if ((i === 1 || i === 2) && (t.indexOf(n) >= 0 || mk.some(function (m) { return t.indexOf(m.slice(0, 5)) >= 0; }))) { sc += .7; cite++; }
      if (/(je sais pas|je ne sais pas|aucune idée|bof|jsp)/.test(t)) { sc -= .8; flou++; }
      if (i === 5 && /\?/.test(r)) sc += .5;
      tot += Math.max(0, sc);
    });
    var note = Math.max(4, Math.min(19, Math.round(tot / 6 / 2.4 * 20)));
    if (exemples >= 2) forts.push("tu donnes des exemples concrets, c'est ce que les recruteurs adorent"); else faible.push("appuie chaque réponse sur un exemple vécu (stage, job, projet)");
    if (cite) forts.push("tu montres que tu connais l'entreprise"); else faible.push("cite l'entreprise et son activité : renseigne-toi 5 min avant");
    if (court <= 1) forts.push("tes réponses sont développées"); else faible.push("développe plus : vise 3 ou 4 phrases par réponse");
    if (flou) faible.push("évite « je sais pas » : dis plutôt ce que tu ferais pour trouver");
    if (!/\?/.test(reps[5] || "")) faible.push("prépare toujours 1 ou 2 questions à poser à la fin");
    if (!forts.length) forts.push("tu as été jusqu'au bout, c'est déjà un bon entraînement");
    return "NOTE : " + note + "/20\n✅ Points forts :\n- " + forts.slice(0, 2).join("\n- ") + "\n🔧 À travailler :\n- " + (faible.slice(0, 2).join("\n- ") || "continue comme ça, entraîne-toi pour une autre entreprise") + "\n💡 Conseil de Tissa : souris, parle posément, et regarde ton interlocuteur. T'as les bases 🕷️";
  }
  function ebDebut(x) {
    EB = { x: x, hist: [], ia: !!(FLP.entretien && isPro() && S.pass && S.pass.v), q: ebQuestions(x), reps: [] };
    if (!isPro()) { S.ebEssai = 1; save(); }
    CNT("alt_blanc");
    $("#eb-pick").hidden = true; $("#eb-chat").hidden = false; $("#eb-chat").innerHTML = ""; $("#eb-form").hidden = false; $("#eb-prog").hidden = false;
    $("#eb-t").textContent = "Entretien chez " + nomCourt(x.nom);
    ebSuite();
  }
  function ebProg() { var n = EB.reps.length; $("#eb-prog").innerHTML = n >= 6 ? "Entretien terminé" : "Question <b>" + (n + 1) + "</b> / 6"; }
  async function ebSuite() {
    var E = EB; if (!E) return;
    ebProg();
    var att = ebBulle("assistant", "…"); att.classList.add("eb-wait");
    $("#eb-send").disabled = true;
    var txt = "";
    if (E.ia) {
      try {
        var d = await api2("entretien", { pass: S.pass.v, profil: S.profil, entreprise: { nom: nomCourt(E.x.nom), activite: E.x.activite, ville: E.x.ville, effectif: E.x.effectif, titre: E.x.titre, description: E.x.description }, historique: E.hist });
        txt = d.texte;
      } catch (e) { E.ia = false; }
    }
    if (!E.ia || !txt) {
      await new Promise(function (r) { setTimeout(r, CALME ? 0 : 700); });
      var n = E.reps.length, R = ["D'accord, merci.", "Très bien.", "Je vois.", "Intéressant.", "Merci pour votre réponse."];
      txt = n >= 6 ? ebNoteLocale(E.x, E.reps) : (n ? R[n % R.length] + " " : "") + E.q[n];
    }
    if (EB !== E) return;
    att.remove();
    E.hist.push({ role: "assistant", content: txt });
    ebBulle("assistant", txt);
    $("#eb-send").disabled = false;
    if (E.reps.length >= 6) {
      $("#eb-form").hidden = true;
      var m = txt.match(/NOTE : (\d+)/); if (m && +m[1] >= 14) confettis();
      var fin = document.createElement("div"); fin.className = "eb-fin";
      fin.innerHTML = isPro() ? '<button class="btn btn-accent" data-eb-redo>Recommencer</button>' : '<p>Ça t\'a aidé ? Avec <b>Pro</b>, entraîne-toi autant que tu veux avant chaque entretien.</p><button class="btn btn-accent" data-eb-pro>Passer Pro · 9,99 € une fois</button>';
      $("#eb-chat").appendChild(fin); fin.scrollIntoView({ block: "end" });
    } else $("#eb-in").focus();
    ebProg();
  }
  $("#eb-chat").addEventListener("click", function (e) {
    if (e.target.closest("[data-eb-redo]")) ebDebut(EB.x);
    if (e.target.closest("[data-eb-pro]")) { ebFerme(); paywall("blanc"); }
  });
  $("#eb-form").addEventListener("submit", function (e) {
    e.preventDefault(); if (!EB || $("#eb-send").disabled) return;
    var v = $("#eb-in").value.trim(); if (!v) return;
    $("#eb-in").value = "";
    EB.reps.push(v); EB.hist.push({ role: "user", content: v }); ebBulle("user", v);
    ebSuite();
  });
  $("#eb-in").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#eb-form").requestSubmit(); } });

  /* ---------- vrai compteur public (7 derniers jours) ---------- */
  fetch(API.replace(/functions\/v1\/.*/, "rest/v1/rpc/alt_stats_public"), { method: "POST", headers: { apikey: "sb_publishable_THAhHaBkdN8wkeFG7BculA_EgfjV6QV", "Content-Type": "application/json" }, body: "{}" })
    .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || d.entreprises_7j < 300) return;
      $("#live-stat").hidden = false;
      var el = $("#ls-n"), go = function () { compte(el, d.entreprises_7j, 1400); };
      if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); go(); } }); io.observe(el); } else go();
    }).catch(function () {});

  /* ---------- messages de Hugo (alt_messages) ---------- */
  var RPC = API.replace(/functions\/v1\/.*/, "rest/v1/rpc/"), PUB = "sb_publishable_THAhHaBkdN8wkeFG7BculA_EgfjV6QV", HM = null;
  function rpc(nom, body) { return fetch(RPC + nom, { method: "POST", headers: { apikey: PUB, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }).then(function (r) { return r.ok ? r.json() : []; }); }
  function messages(marquer) {
    if (!S.compte || !S.compte.cj) return;
    rpc("alt_mes_messages", { cjeton: S.compte.cj, marquer: marquer || null }).then(function (l) {
      if (marquer || !l || !l.length) return;
      HM = l[0];
      $("#hm-t").textContent = HM.titre; $("#hm-txt").textContent = HM.texte;
      var a = $("#hm-cta"); a.hidden = !HM.cta_url; if (HM.cta_url) { a.href = HM.cta_url; a.textContent = HM.cta_label || "Ouvrir"; if (HM.cta_url === "#avis") a.removeAttribute("target"); }
      $("#hm").hidden = false; document.body.style.overflow = "hidden";
      if (!CALME) setTimeout(confettis, 300);
    }).catch(function () {});
  }
  function hmFerme() { $("#hm").hidden = true; document.body.style.overflow = ""; if (HM) { messages(HM.id); HM = null; } }
  $$("[data-hm-close]").forEach(function (b) { b.addEventListener("click", hmFerme); });
  $("#hm-cta").addEventListener("click", function (e) { CNT("alt_msg_cta"); if (HM && HM.cta_url === "#avis") { e.preventDefault(); hmFerme(); ouvreAvis(); return; } setTimeout(hmFerme, 200); });
  setTimeout(messages, 1500);

  /* ---------- avis rapide (table demandes, offre = avis) ---------- */
  function ouvreAvis() {
    if (S.avisFait) { toast("Merci, ton avis est déjà envoyé 🕷️"); return; }
    $("#av").hidden = false; document.body.style.overflow = "hidden"; $("#av-err").hidden = true;
    $(".av-pro").hidden = true;
    if (S.compte && S.compte.email) rpc("alt_avis_pro_restants", {}).then(function (n) { n = +n || 0; if (n > 0) { $("#av-rest").textContent = n; $(".av-pro").hidden = false; } }).catch(function () {});
  }
  function avFerme() { $("#av").hidden = true; document.body.style.overflow = ""; }
  $$("[data-av-close]").forEach(function (b) { b.addEventListener("click", avFerme); });
  $$("[data-avis-open]").forEach(function (b) { b.addEventListener("click", ouvreAvis); });
  $("#s-avis").addEventListener("click", ouvreAvis);
  $("#av-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $('input[name="avn"]:checked'), err = $("#av-err");
    if (!n) { err.textContent = "Choisis une note en touchant les étoiles."; err.hidden = false; return; }
    var p = S.profil || {}, em = (S.compte && S.compte.email) || p.email || "";
    $("#av-go").disabled = true;
    fetch(RPC.replace("rpc/", "demandes"), { method: "POST", headers: { apikey: PUB, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ nom: ((p.prenom || "") + " " + (p.nom || "")).trim() || "Utilisateur TissAlternance", email: em || "sans-adresse@tissaweb.fr", activite: "Avis TissAlternance : " + n.value + "/5", offre: "avis",
        message: ($("#av-txt").value.trim() || "(pas de commentaire)") + ($("#av-pub").checked ? "\n\n[Publication autorisée]" : "\n\n[Ne pas publier]") + "\n[Envoyé depuis l'appli]", langue: "fr" }) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        S.avisFait = 1; save(); avFerme(); confettis(); CNT("alt_avis");
        if (S.compte && S.compte.cj) {
          toast("Merci pour ton avis ! 🕷️");
          setTimeout(function () { api("compte", { cjeton: S.compte.cj, pass: S.pass && S.pass.v }).then(function (d) { recoit(d, false); majPass(); renderList(); if (tier() === "pro") toast("🎁 Offre Pro débloquée, merci pour ton avis !"); }).catch(function () {}); }, 1200);
        } else toast("Merci pour ton avis ! 🕷️");
      })
      .catch(function () { err.textContent = "Oups, l'envoi n'a pas marché. Réessaie dans un instant."; err.hidden = false; })
      .finally(function () { $("#av-go").disabled = false; });
  });

  /* ---------- démarrage ---------- */
  if (CURSUS) {
    document.title = "Cursus Cards"; try { var mf = document.querySelector('link[rel="manifest"]'); if (mf) mf.href = "manifest-cursus.webmanifest"; var at = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (at) at.content = "Cursus Cards"; } catch (x) {}
    var CUR_RET = "https://cursus-pigier-dijon.netlify.app/";
    var vus = (location.search.match(/[?&]vus=([^&#]*)/) || [])[1];
    vus = vus ? decodeURIComponent(vus).split(",").filter(function (x) { return /^[\w-]{1,40}$/.test(x); }).slice(0, 200) : [];
    // on garde ?cursus=1 dans l'adresse : recharger la page ou l'ajouter à l'écran d'accueil reste sur Cursus
    history.replaceState({ tcb: 1, ct: "boosters" }, "", location.pathname + "?cursus=1#cartes");
    // flèche retour du téléphone : revient à l'onglet précédent du jeu au lieu de quitter
    window.addEventListener("popstate", function (e) { if (!e.state || !e.state.tcb) return; e.stopImmediatePropagation(); var po = $("#packo"); if (po && !po.hidden) return; $$(".ev-modal").forEach(function (m) { m.remove(); }); CARTE_T = e.state.ct || "boosters"; renderCartes(); }, true);
    $(".tc-retour").setAttribute("aria-label", "Retour à Cursus");
    $$('[data-x-close="cartes"]').forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); e.stopImmediatePropagation(); location.href = CUR_RET; }, true); });
    var h3 = $("#cartes-t"); if (h3) h3.textContent = "🎴 Cursus Cards"; var sk = $("#cartes .sheet-k"); if (sk) sk.textContent = "Cursus · le jeu de la classe";
    ouvreCartes(true);
    (JEU.etat ? Promise.resolve() : jeuProfil()).then(function () { return api5("cursus", { vus: vus }); }).then(function (d) {
      if (d && d.etat) { JEU.etat = d.etat; majPackBtn(); renderCartes(); }
      var m = []; if (d && d.quotidien) m.push("+" + d.quotidien + " boosters du jour"); if (d && d.cours) m.push("+" + d.cours + " booster" + (d.cours > 1 ? "s" : "") + " pour tes cours ouverts");
      if (m.length) { toast("🎁 " + m.join(" · ")); try { SON.victoire(); } catch (e) {} }
      demandeNomCursus();
    }).catch(function () {});
    return;
  }
  // Cursus : chacun met son prénom pour qu'on se reconnaisse dans la classe (obligatoire)
  function demandeNomCursus(force) {
    var e = JEU.etat; if (!e) return;
    var fait = false; try { fait = localStorage.getItem("tw-cursus-nom") === "1"; } catch (x) {}
    if (!force && fait && !/^Joueur \d+$/.test(e.pseudo || "")) return;
    var el = $("#cursus-nom"); if (el) el.remove();
    el = document.createElement("div"); el.id = "cursus-nom"; el.className = "cn-ov"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = '<form class="cn-box"><p class="cn-k">CURSUS · LE JEU DE LA CLASSE</p><h3>Qui es-tu ? 👋</h3><p>Mets ton prénom pour que la classe te reconnaisse dans le classement, le salon et les échanges.</p>' +
      '<label>Prénom<input name="p" required maxlength="20" autocomplete="given-name"></label>' +
      '<small class="cn-err" hidden></small><button class="btn btn-accent btn-wide">C\'est moi, on joue !</button>' +
      (JEU.etat && JEU.etat.packs ? "" : '<button type="button" class="cn-lien" data-recup>🔑 J\'ai déjà un compte</button>') + "</form>";
    document.body.appendChild(el);
    var f = el.querySelector("form"), er = el.querySelector(".cn-err");
    var rc = el.querySelector("[data-recup]"); if (rc) rc.onclick = function () { el.remove(); garderCompte(true); };
    setTimeout(function () { f.p.focus(); }, 50);
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var maj = function (t) { t = t.trim().replace(/\s+/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); };
      var p = maj(f.p.value);
      if (p.length < 2) { er.textContent = "Mets ton prénom"; er.hidden = false; return; }
      var ps = p.slice(0, 20); if (ps.length < 3) ps = ps + ".";
      var bt = f.querySelector("button"); bt.disabled = true;
      api5("pseudo", { pseudo: ps }).then(function (d) {
        JEU.etat = d.etat; try { localStorage.setItem("tw-cursus-nom", "1"); } catch (x) {}
        el.remove(); toast("Salut " + p + " ! 🎴"); renderCartes();
        if (!d.etat.protege) setTimeout(function () { garderCompte(); }, 900);
      }).catch(function (x) { er.textContent = x.message; er.hidden = false; bt.disabled = false; });
    };
  }
  // Cursus : garder son compte = code joueur (6 caractères) + code secret à 4 chiffres
  function garderCompte(recup) {
    var e = JEU.etat || {};
    var el = $("#cursus-cle"); if (el) el.remove();
    el = document.createElement("div"); el.id = "cursus-cle"; el.className = "cn-ov"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    var pinIn = '<input name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="••••" autocomplete="off" required class="pin-in">';
    el.innerHTML = '<div class="cn-box"><p class="cn-k">CURSUS · TON COMPTE</p>' + (recup
      ? '<h3>🔑 Retrouver mon compte</h3><p>Mets ton <b>code joueur</b> et ton <b>code secret</b>.</p><form class="cle-f"><label>Code joueur (6 caractères)<input name="code" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="ABC123" required></label><label>Code secret<' + pinIn.slice(1) + '</label><small class="cn-err" hidden></small><button class="btn btn-accent btn-wide">Retrouver mon compte</button></form>'
      : '<h3>🔒 ' + (e.protege ? "Changer mon code secret" : "Protège ton compte") + '</h3><p>Choisis un code secret à 4 chiffres. Sur un autre téléphone, tu retrouves toutes tes cartes avec :</p><div class="cle-code">Code joueur <b>' + esc(e.code || "…") + '</b> + ton code secret</div><form class="cle-f"><label>Mon code secret<' + pinIn.slice(1) + '</label><small class="cn-err" hidden></small><button class="btn btn-accent btn-wide">C\'est noté ✓</button></form><p class="cle-warn">📸 Fais une capture ou note ton code joueur.</p><button type="button" class="cn-lien" data-autre>J\'ai déjà un compte sur un autre téléphone</button>' + (e.admin ? "" : '<button type="button" class="cn-lien cn-rouge" data-suppr>🗑️ Supprimer mon compte</button>')) +
      '<button type="button" class="cn-lien" data-fermer>Fermer</button></div>';
    document.body.appendChild(el);
    el.querySelector("[data-fermer]").onclick = function () { el.remove(); if (recup && !(JEU.etat && JEU.etat.packs)) demandeNomCursus(true); };
    var au = el.querySelector("[data-autre]"); if (au) au.onclick = function () { garderCompte(true); };
    var sp = el.querySelector("[data-suppr]"); if (sp) sp.onclick = function () {
      var c = prompt("Toutes tes cartes seront perdues pour toujours.\nÉcris SUPPRIMER pour confirmer :");
      if (c == null) return; if (c.trim().toUpperCase() !== "SUPPRIMER") { toast("Pas supprimé (il fallait écrire SUPPRIMER)"); return; }
      api5("supprimer", { confirme: "SUPPRIMER" }).then(function () {
        delete S.jeuTok; store(); try { document.cookie = "twcj=; max-age=0; path=/"; localStorage.removeItem("tw-cursus-nom"); } catch (x) {}
        toast("Compte supprimé"); setTimeout(function () { location.reload(); }, 800);
      }).catch(function (x) { toast(x.message); });
    };
    var f = el.querySelector(".cle-f"), er = f.querySelector(".cn-err"), bt = f.querySelector("button");
    setTimeout(function () { (f.code || f.pin).focus(); }, 50);
    var faux = function (x) { er.textContent = x.message; er.hidden = false; bt.disabled = false; };
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var pin = f.pin.value.trim();
      if (!/^\d{4}$/.test(pin)) return faux(new Error("4 chiffres"));
      bt.disabled = true;
      if (!recup) return api5("pin", { pin: pin }).then(function (d) { JEU.etat = d.etat; el.remove(); toast("Compte protégé ✓ Code joueur " + (d.etat.code || "") + " + ton code secret"); renderCartes(); }).catch(faux);
      var nv = Array.from(crypto.getRandomValues(new Uint8Array(24)), function (x) { return "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"[x % 56]; }).join("");
      api5("recup", { code: f.code.value.trim(), pin: pin, nouveau: nv }).then(function (d) {
        S.jeuTok = nv; store(); jeuTok.c = 0; cookieCle(nv);
        try { localStorage.setItem("tw-cursus-nom", "1"); } catch (x) {}
        toast("Re " + d.pseudo + " ! Tes " + fmtN(d.uniques) + " cartes sont là ✓");
        setTimeout(function () { location.reload(); }, 900);
      }).catch(faux);
    };
  }
  // Cursus : panneau admin (comptes admin) : liste des joueurs, blagues forcées, boosters, blocage, suppression
  function panneauAdmin() {
    var el = $("#cursus-cle"); if (el) el.remove();
    el = document.createElement("div"); el.id = "cursus-cle"; el.className = "cn-ov"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = '<div class="cn-box adm-box"><p class="cn-k">CURSUS · ADMIN</p><h3>🛠️ Les joueurs</h3><div class="adm-l"><p>Chargement…</p></div><button type="button" class="cn-lien" data-fermer>Fermer</button></div>';
    document.body.appendChild(el);
    el.querySelector("[data-fermer]").onclick = function () { el.remove(); };
    var l = el.querySelector(".adm-l");
    var NIV = [[0, "😇 Normal"], [20, "😈 Un peu"], [50, "😈😈 Beaucoup"], [99, "👹 À chaque fois"], [100, "😱 Mode enfer (screamers + galères)"]];
    var charge = function () {
      api5("admin", { op: "liste" }).then(function (d) {
        l.innerHTML = d.joueurs.map(function (j) {
          return '<div class="adm-j" data-c="' + esc(j.code) + '"><div class="adm-n"><b>' + esc(j.pseudo) + (j.admin ? " 🛠️" : "") + (j.banni ? " 🚫" : "") + '</b><small>' + esc(j.code || "") + " · " + fmtN(j.uniques) + " cartes · " + fmtN(j.packs) + " boosters · " + fmtN(j.points) + " pts" + (j.protege ? " · 🔒" : "") + (j.bloque ? " · ⛔ bloqué" : "") + "</small></div>" +
            '<form class="adm-don"><select name="t" aria-label="Quoi donner"><option value="points">⭐ Points de score</option><option value="myth">💗 Boosters mythiques</option><option value="leg">🏆 Boosters légendaires</option><option value="dore">🌟 Boosters dorés</option><option value="bonus">🎴 Boosters normaux</option><option value="pieces">🪙 Pièces</option></select><input name="n" type="text" inputmode="numeric" placeholder="ex : 250000, 5k, 2M" aria-label="Combien" autocomplete="off"><button>🎁 Donner</button></form>' +
            (j.admin ? "" : '<select data-op="troll" aria-label="Blagues">' + NIV.map(function (n) { return '<option value="' + n[0] + '"' + (j.troll === n[0] ? " selected" : "") + ">" + n[1] + "</option>"; }).join("") + (NIV.some(function (n) { return n[0] === j.troll; }) ? "" : '<option selected value="' + j.troll + '">😈 ' + j.troll + " %</option>") + "</select>" +
              '<div class="adm-b">' + (j.bloque ? '<button type="button" data-op="debloquer">🔓 Débloquer</button>' : "") + '<button type="button" data-op="bannir">' + (j.banni ? "✅ Débannir" : "🚫 Bannir") + '</button><button type="button" data-op="supprimer" class="adm-x">🗑️</button></div>') + "</div>";
        }).join("") || "<p>Aucun joueur</p>";
      }).catch(function (x) { l.innerHTML = "<p>" + esc(x.message) + "</p>"; });
    };
    var nbLibre = function (v) { v = String(v || "").toLowerCase().replace(/[\s\u00a0\u202f']/g, "").replace(",", "."); var m = v.match(/^(-?\d+(?:\.\d+)?)(k|m|md|b)?$/); if (!m) return 0; return Math.round(+m[1] * ({ k: 1e3, m: 1e6, md: 1e9, b: 1e9 }[m[2]] || 1)); };
    var agit = function (code, op, n, msg) { return api5("admin", { op: op, code: code, n: n }).then(function () { toast(msg); charge(); }).catch(function (x) { toast(x.message); }); };
    l.addEventListener("change", function (ev) { var s2 = ev.target.closest("select[data-op]"); if (!s2) return; var c = s2.closest(".adm-j").dataset.c; agit(c, "troll", +s2.value, +s2.value ? "😈 Blagues activées pour " + c : "Blagues remises à la normale"); });
    l.addEventListener("submit", function (ev) {
      var f = ev.target.closest(".adm-don"); if (!f) return; ev.preventDefault();
      var j = f.closest(".adm-j"), c = j.dataset.c, nom = j.querySelector("b").textContent, t = f.t.value, n = nbLibre(f.n.value);
      if (!n) { toast("Mets un nombre (ex : 250000, 5k, 2M)"); return; }
      var lib = { points: "points de score", myth: "boosters mythiques", leg: "boosters légendaires", dore: "boosters dorés", bonus: "boosters normaux", pieces: "pièces" }[t];
      if (!confirm("Donner " + fmtN(n) + " " + lib + " à " + nom + " ?\n(Ce sera annoncé dans le salon.)")) return;
      var op = t === "points" ? "points" : t === "pieces" ? "pieces" : "boosters";
      api5("admin", { op: op, code: c, n: n, type: t }).then(function () { toast("🎁 " + fmtN(n) + " " + lib + " pour " + nom); charge(); }).catch(function (x) { toast(x.message); });
    });
    l.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-op]"); if (!b) return;
      var j = b.closest(".adm-j"), c = j.dataset.c, nom = j.querySelector("b").textContent, op = b.dataset.op;
      if (op === "supprimer" && !confirm("Supprimer le compte de " + nom + " ? Toutes ses cartes seront perdues.")) return;
      if (op === "bannir" && !confirm((b.textContent.indexOf("Débannir") >= 0 ? "Débannir " : "Bannir ") + nom + " ?")) return;
      agit(c, op, 10, { boosters: "🎁 10 boosters mythiques pour " + nom, debloquer: "🔓 " + nom + " débloqué", bannir: "Fait pour " + nom, supprimer: "🗑️ Compte de " + nom + " supprimé" }[op]);
    });
    charge();
  }
  fillForm(); badge();
  var start = location.hash === "#suivi" ? "suivi" : location.hash === "#annonces" ? "annonces" : location.hash === "#entreprises" && (S.profil || S.quick) ? "recherche" : !S.profil ? "profil" : location.hash === "#cv" || !S.cvMode ? "cv" : "recherche";
  if (location.hash === "#cv" && !S.profil) toast("Remplis d'abord ton profil, ensuite on fait ton CV");
  var direct = pageDeHash(location.hash) || location.hash === "#app";
  if (direct || S.profil) tab(start); else { tab(start); PAGE = null; page("accueil"); }
  $(".logo").addEventListener("click", function (e) { e.preventDefault(); page("accueil"); });
  getInfo();
  demarreCompte();

  /* ---------- appli installable ---------- */
  /* mise à jour automatique : dès qu'une nouvelle version est en ligne, l'appli se recharge toute seule (sans rien perdre : tout est sauvegardé en local) */
  if ("serviceWorker" in navigator) {
    var avaitSW = !!navigator.serviceWorker.controller, majDispo = false;
    var occupe = function () { var a = document.activeElement; return (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.value) || document.querySelector("[role=dialog]:not([hidden]):not(#cartes)") || document.querySelector(".fx, .scream"); };
    var recharge = function () { if (!majDispo) return; if (document.visibilityState === "hidden" || !occupe()) { majDispo = false; try { store(); } catch (_) { /* rien */ } location.reload(); } };
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (!avaitSW) { avaitSW = true; return; } majDispo = true; recharge(); });
    navigator.serviceWorker.register("/alternance/sw.js", { scope: "/alternance/", updateViaCache: "none" }).then(function (reg) {
      var verif = function () { reg.update().catch(function () {}); };
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") verif(); else recharge(); });
      window.addEventListener("focus", verif); window.addEventListener("online", verif);
      setInterval(function () { if (document.visibilityState === "visible") verif(); }, 120000);
      setInterval(recharge, 15000);
    }).catch(function () {});
  }
  var promptEv = null;
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function showInstall(on) { $("#install").hidden = !on; $("#free").hidden = on || !!FL.pay; }
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); promptEv = e; showInstall(true); });
  addEventListener("appinstalled", function () { showInstall(false); toast("TissAlternance est installée"); });
  if (ios && !standalone) showInstall(true);
  $("#install").addEventListener("click", function () {
    if (promptEv) { promptEv.prompt(); promptEv.userChoice.finally(function () { promptEv = null; showInstall(false); }); }
    else if (ios) { $("#ios-help").hidden = false; }
  });
  $$("[data-close-ios]").forEach(function (b) { b.addEventListener("click", function () { $("#ios-help").hidden = true; }); });
})();
