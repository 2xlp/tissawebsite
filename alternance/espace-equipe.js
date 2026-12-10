/* TissAlternance : page admin (stats, comptes, mots de passe, paiements, écoles, offres, journal) */
(function () {
  "use strict";
  var F = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/";
  var main = document.getElementById("ad"), tabs = document.getElementById("ad-tabs");
  var CJ = "", MOI = "", ONGLET = "bord", D = {}, Q = "", FILTRE = "tous", N = 60, SERIE = "i";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dt(iso, h) { if (!iso) return ""; var d = new Date(iso); return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit" }) + (h ? " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""); }
  function eur(c) { return ((c || 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" }); }
  function nb(n) { return (n || 0).toLocaleString("fr-FR"); }
  function toast(m) { var t = document.getElementById("ad-toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("on"); }, 3800); }
  function api(fn, action, body) {
    return fetch(F + fn + "?action=" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ cjeton: CJ }, body || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || "Erreur " + r.status); e.status = r.status; throw e; } return d; }); });
  }
  var A = function (a, b) { return api("tw-alternance", a, b); }, P = function (a, b) { return api("tw-alt-plus", a, b); };
  function note(action, cible, detail) { P("admin_note", { action: action, cible: cible, detail: detail || "" }).catch(function () {}); }
  function copie(t, m) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(m || "Copié ✓"); }, function () { prompt("Copie :", t); }); }

  /* ---------- connexion : on reprend le compte de l'appli ---------- */
  // 1) connexion propre à la page admin (Google), 2) sinon le compte de l'appli sur ce navigateur
  try { var AD = JSON.parse(localStorage.getItem("tw-admin") || "null"); if (AD && AD.cj) { CJ = AD.cj; MOI = AD.email || ""; } } catch (e) {}
  if (!CJ) try { var S = JSON.parse(localStorage.getItem("tw-alt") || "null"); if (S && S.compte && S.compte.cj) { CJ = S.compte.cj; MOI = S.compte.email || ""; } } catch (e) {}
  function refuse(m) {
    main.innerHTML = '<div class="ad-card ad-empty"><b style="font:800 20px var(--display);color:var(--ink)">Espace réservé aux admins</b><p>' + esc(m) + "</p>" +
      '<button type="button" class="btn btn-accent" id="ad-google">Se connecter avec Google</button>' +
      '<p class="ad-sub" style="margin-top:12px">Utilise l\'adresse Gmail qui a été mise en admin.</p></div>';
    document.getElementById("ad-google").onclick = connexionGoogle;
  }
  function connexionGoogle() {
    var b = document.getElementById("ad-google"); if (b) { b.disabled = true; b.textContent = "Ouverture de Google…"; }
    fetch(F + "tw-alternance?action=info", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.gclient) throw new Error("Connexion Google indisponible");
      var st = "L" + Array.from(crypto.getRandomValues(new Uint8Array(16)), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      try { sessionStorage.setItem("tw-alt-gstate", st); sessionStorage.setItem("tw-alt-retour", "admin"); } catch (e) {}
      location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: d.gclient, redirect_uri: "https://tissaweb.fr/alternance/google.html", response_type: "code", scope: "openid email profile", state: st, prompt: "select_account" }).toString();
    }).catch(function (e) { toast(e.message); if (b) { b.disabled = false; b.textContent = "Se connecter avec Google"; } });
  }
  function deconnexion() { try { localStorage.removeItem("tw-admin"); } catch (e) {} CJ = ""; MOI = ""; tabs.hidden = true; document.getElementById("ad-who").textContent = ""; refuse("Tu es déconnecté de l'espace admin."); }
  if (!CJ) { refuse("Tu n'es pas encore connecté sur ce navigateur."); return; }
  document.getElementById("ad-who").innerHTML = esc(MOI) + ' · <button type="button" class="linklike" id="ad-out" style="color:#A9B8D6">Se déconnecter</button>';
  document.getElementById("ad-out").onclick = deconnexion;

  /* ---------- onglets ---------- */
  tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-t]"); if (!b) return; ouvre(b.dataset.t); });
  function ouvre(t) {
    ONGLET = t; Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute("aria-selected", String(b.dataset.t === t)); });
    try { history.replaceState(null, "", "#" + t); } catch (e) {}
    main.innerHTML = '<p class="ad-sub">Chargement…</p>';
    ({ bord: bord, comptes: comptes, paiements: paiements, ecoles: ecoles, offres: offres, journal: journal, jeu: jeu })[t]();
  }
  function erreur(e) { if (e.status === 401 || e.status === 403) { tabs.hidden = true; try { localStorage.removeItem("tw-admin"); } catch (x) {} refuse(e.message + (MOI ? " (connecté en tant que " + MOI + ")" : "")); } else main.innerHTML = '<div class="ad-card ad-empty"><b>Erreur</b><p>' + esc(e.message) + "</p></div>"; }

  /* ---------- tableau de bord ---------- */
  function k(v, l, s, hl) { return '<div' + (hl ? ' class="ad-hl"' : "") + "><b>" + v + "</b><span>" + esc(l) + "</span>" + (s ? "<small>" + esc(s) + "</small>" : "") + "</div>"; }
  function graphe(jours, cle) {
    var W = 600, H = 170, m = Math.max(1, Math.max.apply(null, jours.map(function (j) { return j[cle] || 0; }))), bw = W / jours.length;
    var bars = jours.map(function (j, i) {
      var v = j[cle] || 0, h = Math.round((v / m) * (H - 30)), x = i * bw;
      return '<rect x="' + (x + 2).toFixed(1) + '" y="' + (H - 18 - h) + '" width="' + (bw - 4).toFixed(1) + '" height="' + Math.max(h, v ? 2 : 0) + '" rx="3" fill="#0E9476"><title>' + esc(dt(j.d)) + " : " + v + "</title></rect>" +
        (v && (v === m || jours.length < 15) ? '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 22 - h) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1b2420">' + v + "</text>" : "");
    }).join("");
    var lab = [0, Math.floor(jours.length / 2), jours.length - 1].map(function (i) { return '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" font-size="11" fill="#7a8580">' + esc(new Date(jours[i].d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })) + "</text>"; }).join("");
    return '<svg class="ad-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Graphique sur 30 jours">' + bars + lab + "</svg>";
  }
  function top(l) { var m = Math.max.apply(null, [1].concat(l.map(function (x) { return x.n; }))); return l.length ? '<div class="ad-top5">' + l.map(function (x) { return '<div><i style="width:' + Math.round(x.n / m * 100) + '%"></i><span>' + esc(x.v) + "</span><b>" + x.n + "</b></div>"; }).join("") + "</div>" : '<p class="ad-sub">Pas encore de données</p>'; }
  function bord() {
    P("admin_stats").then(function (d) {
      tabs.hidden = false; D.stats = d; var s = d.stats, p = s.prospection || {};
      var tot30 = (s.jours || []).reduce(function (a, j) { return a + (j[SERIE] || 0); }, 0);
      main.innerHTML = '<h2>Élèves</h2><div class="ad-k">' +
        k(nb(s.comptes), "comptes", "+" + nb(s.comptes_7j) + " cette semaine", true) + k(nb(s.comptes_30j), "nouveaux sur 30 jours") + k(nb(s.actifs_7j), "actifs cette semaine") +
        k(nb(s.profils), "profils remplis") + k(nb(s.comptes_google), "comptes Google") + k(nb(s.recherches_7j), "recherches (7 j)", nb(s.recherches_30j) + " sur 30 j") +
        k(nb(s.envois_7j), "candidatures envoyées (7 j)", nb(s.envois_30j) + " sur 30 j") + k(nb(s.relances_prevues), "relances prévues") + k(nb(s.gmail), "Gmail connectés") +
        k(nb(s.cv_liens), "CV en ligne", nb(s.cv_vues) + " ouvertures") + k(nb(s.notifs), "notifications activées") + k(nb(s.avis), "avis laissés") + "</div>" +
        '<h2>Argent</h2><div class="ad-k">' + k(eur(s.ca), "encaissé (Stripe)", nb(s.paiements) + " paiement" + (s.paiements > 1 ? "s" : ""), true) + k(nb(s.offerts), "offres offertes") + k(nb(s.rembourses), "remboursés") +
        k(nb(s.ecoles_payantes), "écoles payantes") + "</div>" +
        '<h2>Écoles</h2><div class="ad-k">' + k(nb(s.ecoles_espaces), "espaces école", nb(s.ecoles_actives) + " actifs", true) + k(nb(s.invitations), "élèves invités", nb(s.invites_inscrits) + " inscrits") +
        k(nb(s.promos), "promos (classes)") + k(nb(s.membres), "élèves dans une promo") + k(nb(p.envoye), "écoles démarchées", nb(s.prospection_jour) + " aujourd'hui") + k(nb(p.attente), "écoles à démarcher") +
        k(nb(p.stop), "« stop » reçus") + k(nb(s.offres_attente), "offres patrons à valider", nb(s.offres_ligne) + " en ligne") + "</div>" +
        '<h2>Les 30 derniers jours</h2><div class="ad-card"><div class="ad-ch" id="ad-ch"><button type="button" data-s="i" aria-pressed="' + (SERIE === "i") + '">Inscriptions</button><button type="button" data-s="r" aria-pressed="' + (SERIE === "r") + '">Recherches</button><button type="button" data-s="e" aria-pressed="' + (SERIE === "e") + '">Candidatures envoyées</button></div>' +
        '<p class="ad-sub" style="margin:0 0 4px">' + nb(tot30) + " sur 30 jours</p>" + graphe(s.jours || [], SERIE) + "</div>" +
        '<div class="ad-2"><div class="ad-card"><b>Villes les plus cherchées (30 j)</b><br><br>' + top(s.top_villes || []) + '</div><div class="ad-card"><b>Secteurs les plus cherchés (30 j)</b><br><br>' + top(s.top_secteurs || []) + "</div></div>" +
        '<p class="ad-sub">Admins : ' + esc((d.admins || []).join(" · ")) + " · mis à jour le " + esc(dt(new Date().toISOString(), true)) + "</p>";
    }).catch(erreur);
  }
  main.addEventListener("click", function (e) { var b = e.target.closest("#ad-ch [data-s]"); if (b) { SERIE = b.dataset.s; bord(); } });

  /* ---------- comptes ---------- */
  function comptes() {
    A("admin_comptes").then(function (d) { tabs.hidden = false; D.comptes = d.comptes || []; rendComptes(); }).catch(erreur);
    // élèves des classes d'école : Pro offert par le pack (sinon ils auraient l'air « gratuits »)
    P("admin_ecoles").then(function (d) {
      return Promise.all((d.promos || []).filter(function (p) { return p.prof_code && p.membres; }).map(function (p) { return P("prof", { code: p.prof_code }).then(function (x) { return { p: p, x: x }; }).catch(function () { return null; }); }));
    }).then(function (arr) {
      var m = {}; arr.forEach(function (r) { if (r) (r.x.membres || []).forEach(function (mb) { if (mb.email) m[mb.email.toLowerCase()] = { ecole: r.p.ecole || r.p.nom, actif: !!r.p.actif }; }); });
      D.ec = m; if (ONGLET === "comptes") rendComptes();
    }).catch(function () {});
  }
  function rendComptes() {
    var l = D.comptes.filter(function (c) {
      if (FILTRE === "paye" && !c.paye) return false; if (FILTRE === "offert" && !c.offert) return false; if (FILTRE === "ecole" && !(D.ec || {})[c.email]) return false; if (FILTRE === "google" && !c.google) return false; if (FILTRE === "mdp" && c.google) return false;
      return !Q || (c.email + " " + c.nom + " " + c.ville + " " + c.formation).toLowerCase().indexOf(Q) >= 0;
    });
    var f = function (v, t) { return '<button type="button" data-f="' + v + '" aria-pressed="' + (FILTRE === v) + '">' + t + "</button>"; };
    main.innerHTML = "<h2>" + nb(D.comptes.length) + " comptes</h2>" +
      '<div class="ad-bar"><input type="search" id="ad-q" placeholder="Chercher un nom, une adresse, une ville, une formation…" value="' + esc(Q) + '" autocomplete="off"></div>' +
      '<div class="ad-ch">' + f("tous", "Tous") + f("mdp", "Mot de passe") + f("google", "Google") + f("paye", "Payé") + f("offert", "Offert") + f("ecole", "🏫 Élèves d'école") + "</div>" +
      '<p class="ad-sub">' + nb(l.length) + " résultat" + (l.length > 1 ? "s" : "") + " · « 🔑 Code » crée un code pour changer le mot de passe, à envoyer à la personne par SMS ou WhatsApp.</p>" +
      '<div class="ad-list">' + (l.slice(0, N).map(function (c) {
        var ec = (D.ec || {})[c.email], off = c.offert ? '<span class="ad-tag b">' + (c.offert === "pro" ? "Pro" : "Essentiel") + " offert</span>" : ec ? '<span class="ad-tag ' + (ec.actif ? "v" : "r") + '">🏫 ' + (ec.actif ? "Pro offert · " : "Pack terminé · ") + esc(ec.ecole) + "</span>" : (c.paye || c.admin ? "" : '<span class="ad-tag">Gratuit</span>');
        return '<div class="ad-row"><div><b>' + esc(c.nom || "Sans nom") + "</b><small>" + esc(c.email) + (c.ville || c.formation ? " · " + esc([c.ville, c.formation].filter(Boolean).join(" · ")) : "") + "</small>" +
          '<span class="ad-tag">' + (c.google ? "Google" : "Mot de passe") + "</span>" + (c.paye ? '<span class="ad-tag v">' + (c.paye === "pro" ? "Pro" : "Essentiel") + " payé</span>" : "") + off + (c.admin ? '<span class="ad-tag o">Admin</span>' : "") +
          '<span class="ad-tag">Créé le ' + esc(dt(c.cree)) + "</span>" + (c.maj ? '<span class="ad-tag">Vu le ' + esc(dt(c.maj)) + "</span>" : "") + (c.suivi ? '<span class="ad-tag">' + c.suivi + " candidature" + (c.suivi > 1 ? "s" : "") + "</span>" : "") + "</div>" +
          '<div class="ad-acts">' + (c.google ? "" : '<button type="button" class="ad-go" data-reset="' + esc(c.email) + '">🔑 Code mot de passe</button>') +
          (c.offert === "pro" ? '<button type="button" class="ad-ko" data-offre="" data-mail="' + esc(c.email) + '">Retirer l\'offert</button>' : '<button type="button" data-offre="pro" data-mail="' + esc(c.email) + '">🎁 Offrir Pro</button>') + "</div></div>";
      }).join("") || '<div class="ad-empty">Aucun compte</div>') + "</div>" +
      (l.length > N ? '<button type="button" class="btn btn-ghost ad-more" data-plus>Voir plus (' + (l.length - N) + ")</button>" : "");
  }
  main.addEventListener("input", function (e) {
    if (e.target.id !== "ad-q") return;
    Q = e.target.value.trim().toLowerCase(); N = 60; var pos = e.target.selectionStart; rendComptes(); var i = document.getElementById("ad-q"); i.focus(); i.setSelectionRange(pos, pos);
  });
  main.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest(".ad-ch [data-f]"))) { FILTRE = b.dataset.f; N = 60; rendComptes(); return; }
    if (e.target.closest("[data-plus]")) { N += 100; rendComptes(); return; }
    if ((b = e.target.closest("[data-reset]"))) {
      var m = b.dataset.reset;
      if (!confirm("Créer un code pour changer le mot de passe de " + m + " ?\n\nLe code est valable 24 h. L'ancien mot de passe reste valable tant que la personne n'a pas choisi le nouveau.")) return;
      b.disabled = true;
      P("admin_reset", { email: m }).then(function (d) { b.disabled = false; modaleReset(d); }).catch(function (er) { b.disabled = false; toast(er.message); });
      return;
    }
    if ((b = e.target.closest("[data-offre]"))) {
      var t = b.dataset.offre, mail = b.dataset.mail;
      if (!confirm(t ? "Offrir l'offre Pro à " + mail + " ?" : "Retirer l'offre offerte à " + mail + " ?")) return;
      b.disabled = true;
      A("admin_offrir", { email: mail, tier: t }).then(function () {
        D.comptes.forEach(function (c) { if (c.email === mail) c.offert = t; }); note("offrir", mail, t || "retiré"); toast(t ? "Pro offert ✓" : "Offre retirée"); rendComptes();
      }).catch(function (er) { b.disabled = false; toast(er.message); });
      return;
    }
    if ((b = e.target.closest("[data-rb]"))) {
      if (!confirm("Rembourser " + b.dataset.m + " à " + b.dataset.e + " ?\n\nL'argent revient sur sa carte (5 à 10 jours) et son offre est retirée. C'est définitif.")) return;
      b.disabled = true; b.textContent = "Remboursement…";
      A("admin_rembourser", { id: b.dataset.rb }).then(function () { note("rembourser", b.dataset.e, b.dataset.m); toast("Remboursé ✓"); paiements(); }).catch(function (er) { toast(er.message); b.disabled = false; b.textContent = "Rembourser"; });
      return;
    }
    if ((b = e.target.closest("[data-pack]"))) {
      var pk = b.dataset.pack, nom = pk === "classe" ? "Pack Classe (1 an)" : pk === "ecole" ? "Pack École (1 an)" : pk === "essai" ? "30 jours d'essai en plus" : "aucun pack";
      if (!confirm("Mettre « " + b.dataset.nom + " » en " + nom + " ?")) return;
      b.disabled = true;
      P("admin_pack", { promo: b.dataset.promo, pack: pk }).then(function () { note("pack", b.dataset.promo, pk); toast("C'est fait ✓"); ecoles(); }).catch(function (er) { b.disabled = false; toast(er.message); });
      return;
    }
    if ((b = e.target.closest("[data-off]"))) {
      var st = b.dataset.st;
      if (st === "supprimer" && !confirm("Supprimer cette offre ?")) return;
      b.disabled = true;
      P("admin_offre", { id: b.dataset.off, statut: st }).then(function () { note("offre", b.dataset.nom, st); toast("C'est fait ✓"); offres(); }).catch(function (er) { b.disabled = false; toast(er.message); });
      return;
    }
    if ((b = e.target.closest("[data-copie]"))) copie(b.dataset.copie, "Lien copié ✓");
  });
  function modaleReset(d) {
    var msg = "Bonjour, voici ton code pour choisir un nouveau mot de passe sur TissAlternance : " + d.code + "\nTouche ce lien, il te suffit d'écrire ton nouveau mot de passe : " + d.lien + "\n(valable 24 h)";
    document.getElementById("ad-modal-c").innerHTML = "<h3>🔑 Code pour " + esc(d.email) + "</h3><p class=\"ad-sub\">Valable jusqu'au " + esc(dt(d.fin, true)) + ". Envoie-le à la personne (SMS, WhatsApp, Insta…). Elle choisit elle-même son nouveau mot de passe : personne d'autre ne le connaît.</p>" +
      '<div class="ad-code">' + esc(d.code) + "</div><label class=\"ad-sub\" style=\"display:block;margin:0\">Message prêt à envoyer :</label><textarea id=\"ad-msg\" rows=\"5\" readonly>" + esc(msg) + "</textarea>" +
      '<button type="button" class="btn btn-accent btn-wide" id="ad-cp-msg">Copier le message</button>' + (navigator.share ? '<button type="button" class="btn btn-ghost btn-wide" id="ad-sh-msg">Partager (SMS, WhatsApp…)</button>' : "") +
      '<p class="ad-sub" style="margin-top:10px">Sinon, dans l\'appli : « Se connecter » → « Mot de passe oublié ? » → « J\'ai déjà un code ».</p>';
    var mo = document.getElementById("ad-modal"); mo.hidden = false;
    document.getElementById("ad-cp-msg").onclick = function () { copie(msg, "Message copié ✓"); };
    var sh = document.getElementById("ad-sh-msg"); if (sh) sh.onclick = function () { navigator.share({ text: msg }).catch(function () {}); };
  }
  document.getElementById("ad-modal").addEventListener("click", function (e) { if (e.target === this || e.target.closest("[data-fermer]")) this.hidden = true; });

  /* ---------- paiements ---------- */
  function paiements() {
    A("admin_paiements").then(function (d) {
      tabs.hidden = false; var l = (d.paiements || []).filter(function (p) { return !p.test; });
      var tot = l.filter(function (p) { return !p.rembourse; }).reduce(function (a, p) { return a + (p.montant || 0); }, 0);
      main.innerHTML = "<h2>Paiements</h2><p class=\"ad-sub\">" + l.length + " paiement" + (l.length > 1 ? "s" : "") + " · <b>" + eur(tot) + "</b> encaissés (hors remboursés)</p><div class=\"ad-list\">" +
        (l.map(function (p) {
          var vir = /^virement_/.test(p.id || "");
          return '<div class="ad-row"><div><b>' + (vir ? "🏫 Pack École" : p.tier === "pro" ? "Pro" : "Essentiel") + " · " + eur(p.montant) + "</b><small>" + esc(p.email) + '</small><span class="ad-tag">Payé le ' + esc(dt(p.le, true)) + "</span>" + (vir ? '<span class="ad-tag v">Virement · facture ' + esc(p.id.replace(/^virement_/, "")) + "</span>" : "") + (p.rembourse ? '<span class="ad-tag r">Remboursé le ' + esc(dt(p.rembourse)) + "</span>" : "") + "</div>" +
            '<div class="ad-acts">' + (p.rembourse || vir ? "" : '<button type="button" class="ad-ko" data-rb="' + esc(p.id) + '" data-m="' + esc(eur(p.montant)) + '" data-e="' + esc(p.email) + '">Rembourser</button>') + "</div></div>";
        }).join("") || '<div class="ad-empty">Aucun paiement pour l\'instant</div>') + "</div>";
    }).catch(erreur);
  }

  /* ---------- écoles ---------- */
  function ecoles() {
    P("admin_ecoles").then(function (d) {
      tabs.hidden = false; var l = (d.promos || []).filter(function (p) { return p.prof_code || p.pack; });
      main.innerHTML = "<h2>Espaces école</h2><p class=\"ad-sub\">" + l.length + " espace" + (l.length > 1 ? "s" : "") + " · un clic sur « Pack » quand une école a payé (virement sur facture).</p><div class=\"ad-list\">" +
        (l.map(function (p) {
          var fin = p.pack_fin ? dt(p.pack_fin) : "", lien = "https://tissaweb.fr/alternance/prof.html#" + p.prof_code;
          var tag = p.actif ? '<span class="ad-tag ' + (p.pack === "essai" ? "o" : "v") + '">' + (p.pack === "essai" ? "Essai" : p.pack === "ecole" ? "Pack École" : p.pack === "classe" ? "Pack Classe" : "Pack Réseau") + " jusqu'au " + esc(fin) + "</span>" : '<span class="ad-tag r">Terminé' + (fin ? " le " + esc(fin) : "") + "</span>";
          var bt = function (pk, t) { return '<button type="button" data-pack="' + pk + '" data-promo="' + esc(p.code) + '" data-nom="' + esc(p.nom) + '">' + t + "</button>"; };
          return '<div class="ad-row"><div><b>' + esc(p.ecole || "—") + " · " + esc(p.nom) + "</b><small>" + esc(p.prof_email || "") + " · code " + esc(p.code) + "</small>" + tag + '<span class="ad-tag">' + (p.membres || 0) + " élève" + ((p.membres || 0) > 1 ? "s" : "") + '</span><span class="ad-tag">Créé le ' + esc(dt(p.created_at)) + "</span></div>" +
            '<div class="ad-acts">' + (p.prof_code && p.membres ? '<button type="button" data-eleves="' + esc(p.prof_code) + '" data-actif="' + (p.actif ? 1 : 0) + '" data-pk="' + esc(p.pack || "") + '">👥 Voir les ' + p.membres + " élève" + (p.membres > 1 ? "s" : "") + "</button>" : "") + (p.prof_code ? '<a href="' + esc(lien) + '">Ouvrir l\'espace</a><button type="button" data-copie="' + esc(lien) + '">Copier le lien</button>' : "") + bt("classe", "Pack Classe") + bt("ecole", "Pack École") + bt("essai", "+30 j d'essai") + "</div>" + (p.prof_code ? '<div class="ad-el" data-el="' + esc(p.prof_code) + '" hidden></div>' : "") + "</div>";
        }).join("") || '<div class="ad-empty">Aucun espace école pour l\'instant</div>') + "</div>";
    }).catch(erreur);
  }

  /* ---------- offres des patrons ---------- */
  function offres() {
    P("admin_offres").then(function (d) {
      tabs.hidden = false; var l = d.offres || [];
      main.innerHTML = "<h2>Offres des patrons</h2><div class=\"ad-list\">" + (l.map(function (o) {
        return '<div class="ad-row"><div><b>' + esc(o.entreprise) + " · " + esc(o.metier) + "</b><small>" + esc([o.contrat, o.ville, o.email, o.tel].filter(Boolean).join(" · ")) + "</small>" +
          (o.description ? '<small style="color:var(--ink-2);margin-top:4px;word-break:normal">' + esc(o.description.slice(0, 260)) + (o.description.length > 260 ? "…" : "") + "</small>" : "") +
          '<span class="ad-tag ' + (o.statut === "ok" ? "v" : "o") + '">' + (o.statut === "ok" ? "En ligne jusqu'au " + esc(dt(o.expire_le)) : "À valider") + '</span><span class="ad-tag">Reçue le ' + esc(dt(o.created_at)) + "</span></div>" +
          '<div class="ad-acts">' + (o.statut !== "ok" ? '<button type="button" class="ad-go" data-off="' + esc(o.id) + '" data-st="ok" data-nom="' + esc(o.entreprise) + '">Valider</button><button type="button" data-off="' + esc(o.id) + '" data-st="refus" data-nom="' + esc(o.entreprise) + '">Refuser</button>' : "") +
          '<button type="button" class="ad-ko" data-off="' + esc(o.id) + '" data-st="supprimer" data-nom="' + esc(o.entreprise) + '">Supprimer</button></div></div>';
      }).join("") || '<div class="ad-empty">Aucune offre</div>') + "</div>";
    }).catch(erreur);
  }

  /* ---------- journal ---------- */
  var ACT = { code_mdp: "🔑 Code mot de passe", offrir: "🎁 Offre", rembourser: "💶 Remboursement", offre: "📢 Offre patron", pack: "🏫 Pack école", bannir: "🚫 Bannir joueur", debannir: "✅ Débannir joueur", pieces: "🪙 Pièces données" };
  function journal() {
    P("admin_stats").then(function (d) {
      tabs.hidden = false;
      main.innerHTML = "<h2>Journal des actions admin</h2><p class=\"ad-sub\">Qui a fait quoi, pour garder une trace (les 40 dernières).</p><div class=\"ad-list\">" + ((d.journal || []).map(function (j) {
        return '<div class="ad-row"><div><b>' + esc(ACT[j.action] || j.action) + " · " + esc(j.cible || "") + "</b><small>par " + esc(j.admin) + " le " + esc(dt(j.created_at, true)) + (j.detail ? " · " + esc(j.detail) : "") + "</small></div></div>";
      }).join("") || '<div class="ad-empty">Rien pour l\'instant</div>') + "</div>";
    }).catch(erreur);
  }

  /* ---------- Tissa Cards ---------- */
  var J = function (a, b) { return api("tw-alt-jeu", a, b); }, JQ = "";
  function jeu() {
    J("admin_jeu").then(function (d) {
      tabs.hidden = false; var s = d.stats;
      var jl = d.joueurs.filter(function (x) { return !JQ || (x.pseudo + " " + x.code).toLowerCase().indexOf(JQ.toLowerCase()) >= 0; });
      main.innerHTML = '<h2>Tissa Cards</h2><div class="ad-k">' + k(nb(s.joueurs), "joueurs", nb(s.actifs) + " actifs sur 24 h", true) + k(nb(s.packs), "boosters ouverts") + k(eur(s.ventes), "pièces vendues", nb(s.nb_ventes) + " paiement" + (s.nb_ventes > 1 ? "s" : ""), true) + k(nb(s.pieces), "pièces en circulation") + k(nb(s.messages), "messages") + k(nb(s.encheres), "enchères en cours") + k(nb(s.signalements), "signalements") + "</div>" +
        "<h2>🚩 Signalements</h2><div class=\"ad-list\">" + (d.signalements.map(function (x) {
          return '<div class="ad-row"><div><b>' + esc(x.cible) + " (" + esc(x.code) + ") signalé par " + esc(x.par) + "</b><small>" + esc(dt(x.created_at, true)) + "</small>" + (x.banni ? '<span class="ad-tag r">Banni</span>' : "") + '<p class="ad-extrait">' + esc(x.extrait || "(aucun message)") + "</p></div>" +
            '<div class="ad-acts">' + (x.code ? '<button type="button" class="' + (x.banni ? "" : "ad-ko") + '" data-jban="' + esc(x.code) + '" data-on="' + (x.banni ? "0" : "1") + '">' + (x.banni ? "Débannir" : "Bannir") + "</button>" : "") + "</div></div>";
        }).join("") || '<div class="ad-empty">Aucun signalement 👍</div>') + "</div>" +
        "<h2>💎 Achats de pièces</h2><div class=\"ad-list\">" + (d.paiements.map(function (p) {
          return '<div class="ad-row"><div><b>' + esc(p.joueur) + " · " + nb(p.pieces) + " pièces · " + eur(p.montant) + "</b><small>" + esc(dt(p.created_at, true)) + " · " + esc(p.session_id.slice(0, 18)) + "…</small><span class=\"ad-tag " + (p.statut === "credite" ? "v" : "o") + '">' + (p.statut === "credite" ? "Payé et crédité" : "Non payé / abandonné") + "</span></div></div>";
        }).join("") || '<div class="ad-empty">Aucun achat pour l\'instant</div>') + "</div>" +
        '<h2>🎴 Joueurs</h2><input class="ad-q" id="jq" placeholder="Chercher un pseudo ou un code" value="' + esc(JQ) + '"><div class="ad-list">' + jl.map(function (x) {
          return '<div class="ad-row"><div><b>' + esc(x.pseudo) + " · " + esc(x.code || "") + "</b><small>" + nb(x.points) + " pts · " + nb(x.uniques) + " cartes · " + nb(x.packs) + " boosters · " + nb(x.pieces) + " 🪙 · vu le " + esc(dt(x.maj, true)) + "</small>" + (x.banni ? '<span class="ad-tag r">Banni</span>' : "") + "</div>" +
            '<div class="ad-acts">' + (x.code ? '<button type="button" data-jpc="' + esc(x.code) + '">🪙 Donner des pièces</button><button type="button" class="' + (x.banni ? "" : "ad-ko") + '" data-jban="' + esc(x.code) + '" data-on="' + (x.banni ? "0" : "1") + '">' + (x.banni ? "Débannir" : "Bannir") + "</button>" : "") + "</div></div>";
        }).join("") + "</div>";
      var q = document.getElementById("jq"); if (q) q.oninput = function () { JQ = q.value; clearTimeout(q._t); q._t = setTimeout(function () { jeu(); }, 400); };
    }).catch(erreur);
  }
  /* élèves d'un espace école : qui est inscrit, avec quelle adresse, et s'il a bien le Pro offert par le pack */
  main.addEventListener("click", function (e) {
    var b = e.target.closest("[data-eleves]"); if (!b) return;
    var box = main.querySelector('[data-el="' + b.dataset.eleves + '"]'); if (!box) return;
    if (!box.hidden) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = '<p class="ad-sub">Chargement…</p>';
    var actif = b.dataset.actif === "1", pk = b.dataset.pk === "ecole" ? "Pack École" : b.dataset.pk === "classe" ? "Pack Classe" : b.dataset.pk === "essai" ? "essai" : "pack";
    P("prof", { code: b.dataset.eleves }).then(function (d) {
      var l = (d.membres || []).slice().sort(function (x, y) { return String(y.inscrit_le || y.maj || "").localeCompare(String(x.inscrit_le || x.maj || "")); });
      box.innerHTML = '<table class="ad-elt"><thead><tr><th>Élève</th><th>Inscrit le</th><th>Pro</th><th>Dernière activité</th></tr></thead><tbody>' + l.map(function (m) {
        var f = m.fiche || {};
        return "<tr><td><b>" + esc(m.nom || m.prenom) + "</b>" + (m.email ? "<small>" + esc(m.email) + "</small>" : "<small>sans invitation (ancien lien)</small>") + "</td><td>" + (m.inscrit_le ? esc(dt(m.inscrit_le, true)) : "—") + "</td><td>" +
          (actif ? '<span class="ad-tag v">✅ Pro offert (' + esc(pk) + ")</span>" : '<span class="ad-tag r">❌ Pack terminé</span>') + (f.compte ? '<span class="ad-tag">Compte créé</span>' : "") + "</td><td>" + esc(dt(m.maj, true)) + "</td></tr>";
      }).join("") + "</tbody></table>" + ((d.invitations || []).filter(function (i) { return i.statut !== "inscrit"; }).length ? '<p class="ad-sub">' + d.invitations.filter(function (i) { return i.statut !== "inscrit"; }).length + " invitation(s) pas encore utilisée(s).</p>" : "");
    }).catch(function (er) { box.innerHTML = '<p class="ad-sub">' + esc(er.message) + "</p>"; });
  });
  main.addEventListener("click", function (e) {
    var b = e.target.closest("[data-jban]");
    if (b) { var on = b.dataset.on === "1"; if (on && !confirm("Bannir ce joueur ? Il ne pourra plus écrire, échanger ni miser, et disparaît du classement.")) return; b.disabled = true; J("admin_joueur", { code: b.dataset.jban, bannir: on }).then(function () { toast(on ? "Joueur banni" : "Joueur débanni"); jeu(); }).catch(function (er) { toast(er.message); b.disabled = false; }); return; }
    if ((b = e.target.closest("[data-jpc]"))) { var n = prompt("Combien de pièces donner ? (négatif pour en retirer)", "100"); if (!n) return; J("admin_joueur", { code: b.dataset.jpc, pieces: +n }).then(function () { toast("Pièces ajoutées ✓"); jeu(); }).catch(function (er) { toast(er.message); }); }
  });

  var h = (location.hash || "").slice(1);
  ouvre({ bord: 1, comptes: 1, paiements: 1, ecoles: 1, offres: 1, journal: 1, jeu: 1 }[h] ? h : "bord");
})();
