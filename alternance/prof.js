/* TissAlternance : espace école (lien secret prof.html#CODE) — inviter les élèves, suivre la classe */
(function () {
  "use strict";
  var BASE = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-plus?action=";
  var code = (location.hash || "").slice(1).split("?")[0], box = document.getElementById("pf"), D = null, tri = "statut", q = "", filtre = "tous", modeInv = "mail", envMail = true, APERCU = [], qrP = null;
  var bienvenue = false;
  try { bienvenue = sessionStorage.getItem("tw-ecole-new") === code; sessionStorage.removeItem("tw-ecole-new"); } catch (e) {}
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function jours(iso) { return Math.floor((Date.now() - new Date(iso).getTime()) / 864e5); }
  /* compteurs venus du serveur : toujours des nombres avant d'être additionnés ou affichés */
  function num(v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function compteursNum(d) {
    (d.membres || []).forEach(function (m) {
      var s = m.stats, f = m.fiche;
      if (s) { s.cand = num(s.cand); s.rep = num(s.rep); s.ent = num(s.ent); }
      if (f) { f.arel = num(f.arel); f.semaine = num(f.semaine); f.obj = num(f.obj); f.gardees = num(f.gardees); }
    });
    return d;
  }
  function dateFr(iso) { return iso ? new Date(iso).toLocaleDateString("fr-FR") : ""; }
  /* équipe TissaWeb sur l'espace d'une école : lecture seule, sauf si l'école a demandé de l'aide */
  var EQUIPE = (function () {
    var L = ["hugo.thirion21@gmail.com", "parislucas39600@gmail.com", "lucasparis3939@gmail.com", "clemxnce@gmail.com"], e = "";
    try { var a = JSON.parse(localStorage.getItem("tw-admin") || "null"); if (a && a.email) e = a.email; } catch (x) {}
    if (!e) try { var s = JSON.parse(localStorage.getItem("tw-alt") || "null"); if (s && s.compte && s.compte.email) e = s.compte.email; } catch (x) {}
    e = String(e).toLowerCase(); return L.indexOf(e) >= 0 || /@tissaweb\.fr$/.test(e);
  })();
  function lecture() { try { return EQUIPE && !sessionStorage.getItem("tw-prof-edit-" + code); } catch (x) { return EQUIPE; } }
  var MODIF = ["prof_inviter", "prof_codes", "prof_retirer", "prof_relancer", "prof_domaine", "creer"];
  function api(action, body) {
    if (lecture() && MODIF.indexOf(action) >= 0) return Promise.reject(new Error("Vue équipe en lecture seule : activez la modification si l'école vous l'a demandé"));
    return fetch(BASE + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ code: code }, body || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur " + r.status); return d; }); });
  }
  function toast(m) {
    var t = document.getElementById("pf-toast");
    if (!t) { t = document.createElement("div"); t.id = "pf-toast"; t.className = "pf-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("on"); }, 4200);
  }
  /* entreprise(s) qui ont recruté l'élève (candidature passée à « acceptée ») */
  function recrute(m) { return (m.cands || []).filter(function (c) { return c.s === "accepte"; }); }
  function statut(m) {
    var s = m.stats || {}, j = jours(m.maj);
    if (s.ok || recrute(m).length) { var r = recrute(m)[0]; return [0, "st-ok", "✅ A trouvé" + (r ? " chez " + r.n : "")]; }
    if (s.ent) return [1, "st-ent", "🎤 En entretien"];
    if (!s.cand) return [4, "st-0", "⚠️ Aucune candidature"];
    if (j >= 14) return [3, "st-al", "💤 Inactif depuis " + j + " j"];
    return [2, "st-act", "📨 Cherche activement"];
  }
  var lienClasse = function () { return "https://tissaweb.fr/alternance/?promo=" + D.promo.code + "&classe=1#suivi"; };
  function qrLib() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    return qrP || (qrP = new Promise(function (ok, ko) { var sc = document.createElement("script"); sc.src = "vendor/qrcode.js"; sc.onload = function () { ok(window.qrcode); }; sc.onerror = function () { qrP = null; ko(new Error("QR code indisponible")); }; document.head.appendChild(sc); }));
  }
  /* --- rapport d'insertion PDF (packs payants) --- */
  var pdfP = null;
  function pdfLib() {
    if (window.jspdf) return Promise.resolve(window.jspdf);
    return pdfP || (pdfP = new Promise(function (ok, ko) { var sc = document.createElement("script"); sc.src = "vendor/jspdf.umd.min.js"; sc.onload = function () { ok(window.jspdf); }; sc.onerror = function () { pdfP = null; ko(new Error("PDF indisponible")); }; document.head.appendChild(sc); }));
  }
  function rapportPdf() {
    return pdfLib().then(function (lib) {
      var p = D.promo, m = D.membres || [], doc = new lib.jsPDF({ unit: "mm", format: "a4" }), W = 210, y = 18;
      var n = m.length, ok = m.filter(function (x) { return x.stats && x.stats.ok; }).length;
      var ent = m.filter(function (x) { return x.stats && x.stats.ent && !x.stats.ok; }).length;
      var cand = m.reduce(function (t, x) { return t + ((x.stats && x.stats.cand) || 0); }, 0);
      var rep = m.reduce(function (t, x) { return t + ((x.stats && x.stats.rep) || 0); }, 0);
      var entT = m.reduce(function (t, x) { return t + ((x.stats && x.stats.ent) || 0); }, 0);
      var al = m.filter(function (x) { return statut(x)[0] >= 3; }).length;
      var txt = function (s) { return String(s == null ? "" : s).replace(/[\u2019]/g, "'").replace(/[\u2013\u2014]/g, "-").replace(/[^\x20-\x7E\u00A0-\u00FF\u20AC]/g, ""); };
      doc.setFillColor(11, 27, 51); doc.rect(0, 0, W, 34, "F");
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text(txt("Rapport d'insertion - " + p.nom), 14, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.text(txt((p.ecole || "") + " - au " + new Date().toLocaleDateString("fr-FR") + " - TissAlternance"), 14, y + 8);
      y = 46; doc.setTextColor(20, 30, 40);
      var k = [[n, "élèves inscrits"], [ok, "ont trouvé"], [n ? Math.round(ok * 100 / n) + " %" : "-", "taux d'insertion"], [ent, "en entretien"]];
      k.forEach(function (c, i) { var x = 14 + i * 46; doc.setDrawColor(210, 220, 228); doc.roundedRect(x, y, 42, 22, 3, 3); doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text(String(c[0]), x + 21, y + 10, { align: "center" }); doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.text(txt(c[1]), x + 21, y + 17, { align: "center" }); });
      y += 32; doc.setFontSize(10.5);
      doc.text(txt(cand + " candidatures envoyées, " + rep + " réponses reçues, " + entT + " entretiens obtenus. " + al + " élève" + (al > 1 ? "s" : "") + " à relancer (aucune candidature ou inactif depuis 14 jours)."), 14, y, { maxWidth: W - 28 });
      y += 14; doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text(txt("Détail par élève"), 14, y); y += 6;
      var cols = [14, 50, 108, 140, 162, 184], head = ["Élève", "Métier visé", "Situation", "Cand.", "Rép.", "Entr."];
      var ligne = function (vals, bold) { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(9); vals.forEach(function (v, i) { doc.text(txt(v).slice(0, i === 1 ? 32 : 24), cols[i], y); }); y += 6.5; };
      doc.setFillColor(236, 243, 240); doc.rect(12, y - 4.5, W - 24, 7, "F"); ligne(head, true);
      m.slice().sort(function (a, b) { return statut(a)[0] - statut(b)[0] || a.prenom.localeCompare(b.prenom); }).forEach(function (x) {
        if (y > 280) { doc.addPage(); y = 18; doc.setFillColor(236, 243, 240); doc.rect(12, y - 4.5, W - 24, 7, "F"); ligne(head, true); }
        var s = x.stats || {}; ligne([x.prenom, s.metier || "", statut(x)[2].replace(/^\S+\s/, ""), s.cand || 0, s.rep || 0, s.ent || 0]);
      });
      if (!n) { doc.setFont("helvetica", "italic"); doc.text(txt("Aucun élève inscrit pour l'instant."), 14, y); }
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(110, 120, 130);
      doc.text(txt("Données déclarées par les élèves dans TissAlternance (prénoms et compteurs uniquement). tissaweb.fr/alternance"), 14, 290);
      doc.save("rapport-insertion-" + p.nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".pdf");
      toast("📄 Rapport téléchargé");
    });
  }

  /* --- plusieurs classes dans le même espace école --- */
  var CL = null;
  function apiCl(action, body) {
    return fetch(BASE.replace("tw-alt-plus", "tw-alt-classes") + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ code: code }, body || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur " + r.status); return d; }); });
  }
  function dessineClasses() {
    var el = document.getElementById("pf-classes"); if (!el || !CL) return;
    el.innerHTML = '<span class="pf-cls-t">Vos classes</span>' + CL.classes.map(function (c) {
      return '<button type="button" class="pf-cl' + (c.actuelle ? " on" : "") + '" data-classe="' + esc(c.prof_code) + '"' + (c.actuelle ? ' aria-current="page"' : "") + ">" + esc(c.nom) + " <small>" + num(c.membres) + "</small></button>";
    }).join("") + '<button type="button" class="pf-cl pf-cl-new" data-classe-new>＋ Nouvelle classe</button>' +
      '<form class="pf-cl-form" id="pf-cl-form" hidden><input id="pf-cl-nom" maxlength="60" placeholder="Nom de la classe (ex. BTS MCO 2e année)" required><button class="btn btn-accent" type="submit">Créer</button><button class="btn btn-ghost" type="button" data-classe-annule>Annuler</button></form>' +
      (CL.peut_creer ? "" : '<p class="pf-cl-info" id="pf-cl-info" hidden>' + (CL.essai ? "✨ " : "") + esc(CL.raison || "") + (CL.essai ? ' <a href="mailto:equipe@tissaweb.fr?subject=' + encodeURIComponent("Pack École TissAlternance – " + ((D && D.promo && D.promo.ecole) || "")) + '">En savoir plus</a>' : "") + "</p>");
  }
  function classes() { apiCl("liste").then(function (d) { CL = d; dessineClasses(); }).catch(function () {}); }
  function allerClasse(pc) { if (!pc || pc === code) return; location.hash = pc; }
  window.addEventListener("hashchange", function () { var c = (location.hash || "").slice(1).split("?")[0]; if (c && c !== code) { code = c; D = null; CL = null; q = ""; APERCU = []; box.innerHTML = '<div class="empty">Chargement…</div>'; window.scrollTo(0, 0); charge(); } });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-classe]"); if (b) { allerClasse(b.dataset.classe); return; }
    if (e.target.closest("[data-classe-new]")) {
      if (CL && !CL.peut_creer) { var inf = document.getElementById("pf-cl-info"); if (inf) inf.hidden = false; return; }
      var f = document.getElementById("pf-cl-form"); f.hidden = false; document.getElementById("pf-cl-nom").focus(); return;
    }
    if (e.target.closest("[data-classe-annule]")) { document.getElementById("pf-cl-form").hidden = true; }
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id !== "pf-cl-form") return;
    e.preventDefault();
    var nom = document.getElementById("pf-cl-nom").value.trim(), bt = e.target.querySelector("button[type=submit]");
    bt.disabled = true; bt.textContent = "Création…";
    apiCl("creer", { classe: nom }).then(function (d) {
      try { if (!EQUIPE) localStorage.setItem("tw-ecole-espace", d.prof_code); } catch (x) {}
      toast("✅ Classe « " + nom + " » créée · code " + d.code); allerClasse(d.prof_code);
    }).catch(function (er) { toast(er.message); bt.disabled = false; bt.textContent = "Créer"; });
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id !== "pf-siret") return;
    e.preventDefault();
    var v = document.getElementById("pf-siret-v").value.replace(/\D/g, ""), bt = e.target.querySelector("button");
    bt.disabled = true; bt.textContent = "Vérification…";
    apiCl("verifier", { siret: v }).then(function (d) {
      if (d.statut === "actif") { toast("✅ Essai activé ! Vous pouvez inviter vos élèves."); charge(); }
      else { e.target.innerHTML = "<b>✅ Merci, c'est noté</b><span>" + (d.nom ? "Établissement trouvé : " + esc(d.nom) + ". " : "") + "On vérifie votre établissement et on active votre essai très vite (en général sous 24 h). Vous recevrez un mail.</span>"; }
    }).catch(function (er) { toast(er.message); bt.disabled = false; bt.textContent = "Activer mon essai"; });
  });
  function charge() {
    if (!/^[A-Za-z0-9]{12,20}$/.test(code)) { box.innerHTML = '<div class="empty"><b>Lien incomplet</b>Vérifiez que vous avez copié le lien en entier, ou <a href="ecoles.html#essai">créez votre espace école</a>.</div>'; return; }
    api("prof").then(function (d) { D = compteursNum(d); try { if (!EQUIPE) localStorage.setItem("tw-ecole-espace", code); } catch (x) {} rendu(); classes(); }).catch(function (e) { box.innerHTML = '<div class="empty"><b>Espace école indisponible</b>' + esc(e.message) + "</div>"; });
  }

  /* --- lecture d'une liste collée (Excel, CSV, ou une adresse par ligne) --- */
  var RE_MAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  function cap(w) { return w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ""; }
  function lireListe(txt) {
    var out = [], vus = {};
    String(txt || "").split(/\r?\n/).forEach(function (l) {
      var m = l.match(RE_MAIL); if (!m) return;
      var email = m[0].toLowerCase(); if (vus[email]) return; vus[email] = 1;
      var reste = l.replace(m[0], " ").replace(/[;,\t|"<>()]+/g, " ").replace(/\s+/g, " ").trim();
      var mots = reste ? reste.split(" ").filter(function (w) { return !/^(nom|prénom|prenom|email|e-mail|mail)$/i.test(w); }) : [];
      var prenom = "", nom = "";
      if (mots.length >= 2) {
        var majs = mots.filter(function (w) { return w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w); });
        if (majs.length && majs.length < mots.length) { nom = majs.join(" "); prenom = mots.filter(function (w) { return majs.indexOf(w) < 0; }).join(" "); }
        else { prenom = mots[0]; nom = mots.slice(1).join(" "); }
      } else if (mots.length === 1) prenom = mots[0];
      else { var loc = email.split("@")[0].split(/[._-]/); if (loc.length >= 2 && /^[a-z]{2,}$/i.test(loc[0])) { prenom = cap(loc[0]); nom = cap(loc[1]); } }
      out.push({ prenom: prenom.slice(0, 40), nom: nom.slice(0, 60), email: email });
    });
    return out;
  }

  /* candidatures d'un élève : entreprise, date, moyen, où ça en est (jamais le contenu des messages) */
  var ST_C = { envoye: ["Envoyée", "st-act"], relance: ["Relancée", "st-act"], entretien: ["🎤 Entretien", "st-ent"], accepte: ["🏆 Acceptée", "st-ok"], refus: ["Refusée", "st-al"] };
  function candsHtml(cs) {
    return '<div class="pf-w"><table class="pf-ct"><thead><tr><th>Entreprise</th><th>Envoyée le</th><th>Par</th><th>Où ça en est</th></tr></thead><tbody>' + cs.map(function (c) {
      var t = ST_C[c.s] || [c.s || "", ""];
      return "<tr><td><b>" + esc(c.n) + "</b>" + (c.v || c.a ? "<br><small>" + esc([c.a, c.v].filter(Boolean).join(" · ")) + "</small>" : "") + "</td><td>" + esc(dateFr(c.d)) + (c.r ? "<br><small>relancée le " + esc(dateFr(c.r)) + "</small>" : "") + "</td><td>" + esc({ mail: "✉️ Mail", appel: "📞 Appel", visite: "🚶 Visite" }[c.m] || "") + '</td><td><span class="st ' + t[1] + '">' + esc(t[0]) + "</span></td></tr>";
    }).join("") + "</tbody></table></div>";
  }
  /* ---------- fiche élève : tout ce qui aide l'école à l'accompagner (jamais le contenu des messages) ---------- */
  var CTR = { alternance: "Alternance", stage: "Stage", cdd: "CDD", cdi: "CDI" };
  function alertes(x) {
    var f = x.fiche || {}, a = [];
    if (f.arel) a.push("🔁 " + f.arel + " à relancer");
    if (x.fiche && !f.cv) a.push("📄 Pas de CV");
    return a.length ? '<br><small class="pf-al">' + a.join(" · ") + "</small>" : "";
  }
  function ficheHtml(x) {
    var s = x.stats || {}, f = x.fiche || {}, cs = x.cands || [];
    var parSt = {}; cs.forEach(function (c) { parSt[c.s] = (parSt[c.s] || 0) + 1; });
    var taux = s.cand ? Math.round((s.rep || 0) / s.cand * 100) : 0;
    var ob = f.obj || 5, sem = f.semaine || 0;
    var it = function (ic, lab, val, cls) { return '<div class="pf-fi' + (cls ? " " + cls : "") + '"><span>' + ic + "</span><div><small>" + lab + "</small><b>" + val + "</b></div></div>"; };
    var conseils = [];
    if (x.fiche && !f.cv) conseils.push("Son CV n'est pas encore fait : proposez-lui de le créer dans l'appli (onglet CV), ça prend 5 minutes.");
    if (!s.cand) conseils.push("Aucune candidature : aidez-le à choisir ses 5 premières entreprises, l'appli écrit les lettres.");
    if (f.arel) conseils.push(f.arel + " candidature" + (f.arel > 1 ? "s attendent" : " attend") + " une relance : rappelez-lui de relancer (l'appli prépare le message).");
    if (s.cand >= 10 && !s.rep) conseils.push("Beaucoup d'envois sans réponse : regardez ensemble son CV et ses cibles (taille d'entreprise, secteur).");
    if (s.ent && !s.ok) conseils.push("Il a des entretiens : proposez une simulation, et la préparation aux entretiens de l'appli.");
    if (x.fiche && sem < ob && s.cand) conseils.push("Cette semaine : " + sem + " / " + ob + " candidatures de son objectif.");
    return '<div class="pf-fiche">' +
      '<div class="pf-fh"><div><b>' + esc(x.nom || x.prenom) + "</b>" + (s.metier ? " · " + esc(s.metier) : "") + "<br><small>" + esc([f.ville, CTR[f.contrat] || "", f.rythme, f.duree].filter(Boolean).join(" · ") || "Profil pas encore rempli") + (x.inscrit_le ? " · inscrit le " + esc(dateFr(x.inscrit_le)) : "") + "</small></div>" +
        (x.email ? '<a class="btn btn-ghost" href="mailto:' + esc(x.email) + "?subject=" + encodeURIComponent("Ta recherche d'alternance") + '">✉️ Lui écrire</a>' : "") + "</div>" +
      (x.fiche ? '<div class="pf-fg">' +
        it("📄", "CV", f.cv ? "✅ Prêt" : "❌ Pas encore", f.cv ? "" : "warn") +
        it("🎯", "Objectif de la semaine", sem + " / " + ob, sem >= ob ? "" : "warn") +
        it("🔁", "À relancer", f.arel || 0, f.arel ? "warn" : "") +
        it("💬", "Taux de réponse", taux + " %") +
        it("❤️", "Entreprises gardées", f.gardees || 0) +
        it("🔐", "Compte", f.compte ? "✅ Créé" : "Sur son téléphone seulement") +
        it("📅", "Dernier envoi", f.der ? dateFr(f.der) : "—") +
        it("📊", "Candidatures", (s.cand || 0) + " · " + (parSt.entretien || 0) + " entretien" + ((parSt.entretien || 0) > 1 ? "s" : "") + " · " + (parSt.refus || 0) + " refus") +
      "</div>" : '<p class="sub">Sa fiche détaillée apparaîtra à sa prochaine ouverture de l\'appli.</p>') +
      (conseils.length ? '<div class="pf-cons"><b>💡 Comment l\'aider</b><ul>' + conseils.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>" : "") +
      (cs.length ? "<h4>Ses candidatures</h4>" + candsHtml(cs) : "") +
    "</div>";
  }
  function blocRecrute() {
    var l = [];
    (D.membres || []).forEach(function (m) { recrute(m).forEach(function (c) { l.push({ e: c, p: m.prenom }); }); });
    var sansNom = (D.membres || []).filter(function (m) { return (m.stats || {}).ok && !recrute(m).length; }).map(function (m) { return m.prenom; });
    if (!l.length && !sansNom.length) return '<h2>🏆 Qui a recruté</h2><p class="sub">Dès qu\'un élève passe une candidature en « Acceptée » dans l\'appli, l\'entreprise qui l\'a recruté apparaît ici.</p>';
    l.sort(function (a, b) { return (b.e.d || "") < (a.e.d || "") ? -1 : 1; });
    return '<h2>🏆 Qui a recruté</h2><div class="pf-w"><table class="pf-ct"><thead><tr><th>Entreprise</th><th>Élève recruté</th><th>Candidature envoyée le</th></tr></thead><tbody>' +
      l.map(function (x) { return "<tr><td><b>" + esc(x.e.n) + "</b>" + (x.e.a || x.e.v ? "<br><small>" + esc([x.e.a, x.e.v].filter(Boolean).join(" · ")) + "</small>" : "") + "</td><td>" + esc(x.p) + "</td><td>" + esc(dateFr(x.e.d)) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      (sansNom.length ? '<p class="sub">' + esc(sansNom.join(", ")) + " " + (sansNom.length > 1 ? "ont" : "a") + " trouvé, mais l\'entreprise n\'est pas encore renseignée dans l\'appli.</p>" : "");
  }
  var lienEleve = function (jeton) { return "https://tissaweb.fr/alternance/?promo=" + D.promo.code + "&inv=" + jeton + "#suivi"; };
  function nomInv(x) { return [x.prenom, x.nom].filter(Boolean).join(" ") || "—"; }
  /* noms seuls (un par ligne, ou « NOM Prénom ; mail » : on garde le nom) */
  function lireNoms(txt) {
    var out = [], vus = {};
    String(txt || "").split(/\r?\n/).forEach(function (l) {
      l = l.replace(/[^\s;,\t]+@[^\s;,\t]+/g, " ").replace(/[;,\t|]+/g, " ").replace(/\s+/g, " ").trim();
      if (!l || /^(nom|prénom|prenom|élève|eleve)s?( (nom|prénom|prenom))?$/i.test(l)) return;
      var mots = l.split(" "), majs = mots.filter(function (w) { return w.length > 1 && w === w.toUpperCase() && /[A-ZÀ-Ý]/.test(w); });
      var nom = "", prenom = l;
      if (majs.length && majs.length < mots.length) { nom = majs.join(" "); prenom = mots.filter(function (w) { return majs.indexOf(w) < 0; }).join(" "); }
      else if (mots.length > 1) { prenom = mots[0]; nom = mots.slice(1).join(" "); }
      var k = (prenom + "|" + nom).toLowerCase(); if (vus[k]) return; vus[k] = 1;
      out.push({ prenom: cap(prenom).slice(0, 40), nom: nom.slice(0, 60) });
    });
    return out.slice(0, 200);
  }
  function blocInviter() {
    var iv = D.invitations || [], ins = iv.filter(function (x) { return x.statut === "inscrit"; }).length;
    var att = iv.filter(function (x) { return x.statut === "invite" && x.email; }).length;
    var aDonner = iv.filter(function (x) { return x.statut !== "inscrit" && x.jeton; });
    var onglets = '<div class="pf-tabs" role="tablist"><button type="button" role="tab" data-minv="mail" aria-selected="' + (modeInv === "mail") + '">✉️ Avec leurs adresses mail <small>ils sont ajoutés dès qu\'ils se connectent</small></button><button type="button" role="tab" data-minv="lien" aria-selected="' + (modeInv === "lien") + '">🔗 Sans adresse mail <small>un lien perso ou un QR code par élève</small></button></div>';
    var parLien = '<p class="sub"><b>Le plus simple :</b> tapez ou collez juste les noms de vos élèves, <b>un par ligne</b> (pas besoin de leur adresse mail). Chacun reçoit un <b>lien perso et un QR code</b> : imprimez la feuille et distribuez-la en classe, ou envoyez le lien par Teams, Pronote ou WhatsApp.</p>' +
      '<textarea id="pf-noms" rows="6" placeholder="Léa Martin&#10;DUPONT Hugo&#10;Sarah Benali"></textarea>' +
      '<div class="pf-bar"><button class="btn btn-accent" type="button" data-codes>🔗 Créer les liens</button><span class="sub" id="pf-nn" style="margin:0"></span></div>';
    var parMail = '<div class="pf-box"><b>✅ Activation automatique</b><span>Collez les adresses mail de vos élèves (depuis Excel, Pronote, un mail…), <b>une ligne par élève</b>, avec son prénom si vous l\'avez. Dès qu\'un élève se connecte à TissAlternance avec son adresse, <b>il entre tout seul dans la classe</b> et l\'offre Pro s\'active. Pas besoin qu\'il clique sur quoi que ce soit.</span></div>' +
        '<textarea id="pf-liste" rows="6" placeholder="Léa Martin ; lea.martin@exemple.fr&#10;DUPONT Hugo	hugo.dupont@exemple.fr&#10;sarah.ben@exemple.fr"></textarea>' +
        '<div class="pf-bar"><label class="btn btn-ghost pf-file">📄 Importer un fichier (.csv, .txt)<input type="file" id="pf-file" accept=".csv,.txt,text/csv,text/plain" hidden></label><span class="sub" id="pf-n" style="margin:0"></span></div>' +
        '<label class="pf-ok"><input type="checkbox" id="pf-envmail"' + (envMail ? " checked" : "") + '><span>Leur envoyer aussi un <b>mail d\'invitation</b> (avec leur lien perso). Décochez si les adresses ne sont pas encore créées ou si vous préférez les prévenir vous-même.</span></label>' +
        '<div id="pf-apercu"></div>';
    var lienCl = '<div class="pf-box pf-box-l"><b>🎓 Lien de la classe</b><span>Un seul lien (ou QR code) à afficher au tableau ou à envoyer à toute la classe. <b>Seuls les élèves de votre liste</b>' + (D.promo.domaine ? " et les adresses <b>@" + esc(D.promo.domaine) + "</b>" : "") + ' peuvent entrer avec : ils se connectent avec leur adresse, et ceux qui ne sont pas dans la liste sont refusés. Impossible d\'y inviter des amis.</span>' +
      '<div class="pf-bar"><input id="pf-lien" readonly value="' + esc(lienClasse()) + '"><button class="btn btn-ghost" type="button" data-copie>📋 Copier</button><button class="btn btn-ghost" type="button" data-qrvoir>🔳 QR code</button></div><div id="pf-qr" hidden></div>' +
      '<form class="pf-dom" id="pf-dom"><span>Vos élèves ont une adresse de l\'école ? Acceptez-les toutes :</span><div class="pf-bar"><span class="pf-at">@</span><input name="d" placeholder="monecole.fr" value="' + esc(D.promo.domaine || "") + '" autocomplete="off"><button class="btn btn-ghost" type="submit">' + (D.promo.domaine ? "Modifier" : "Accepter ce domaine") + "</button>" + (D.promo.domaine ? '<button class="linklike" type="button" data-domx>Retirer</button>' : "") + "</div></form></div>";
    return '<section class="pf-sec" id="inviter"><h2>📩 Inviter mes élèves</h2>' +
      (D.promo.actif ? lienCl + onglets + (modeInv === "lien" ? parLien : parMail) : (D.promo.pack === "attente" ? '<p class="pf-warn">Les invitations s\'activent dès que votre essai est validé (juste au-dessus).</p>' : '<p class="pf-warn">Votre essai ou votre pack est terminé : les invitations sont en pause. Écrivez-nous à <a href="mailto:equipe@tissaweb.fr">equipe@tissaweb.fr</a> pour le prolonger.</p>')) +
      '<p class="pf-warn">🔒 Classe réservée à vos élèves : seuls les élèves de votre liste (par leur adresse mail, ou leur lien perso / QR code) peuvent la rejoindre. Chaque lien perso ne marche qu\'une fois, et chaque élève crée son compte en rejoignant.</p>' +
      (iv.length ? '<h3 class="pf-h3">Invitations · <b>' + ins + "</b> inscrit" + (ins > 1 ? "s" : "") + " sur " + iv.length + '</h3>' +
        '<div class="pf-bar">' + (aDonner.length ? '<button class="btn btn-accent" type="button" data-imprime>🖨️ Imprimer les QR codes (' + aDonner.length + ')</button>' : "") + (att ? '<button class="btn btn-ghost" type="button" data-relance>🔁 Relancer par mail ceux qui ne sont pas inscrits (' + att + ')</button>' : "") + '</div>' +
        '<div class="pf-w"><table class="pf-iv"><thead><tr><th>Élève</th><th>Invitation</th><th>Situation</th><th></th></tr></thead><tbody>' +
        iv.map(function (x) {
          var st = x.statut === "inscrit" ? '<span class="st st-ok">✅ Inscrit le ' + esc(dateFr(x.inscrit_le)) + "</span>"
            : x.statut === "stop" ? '<span class="st st-0">⛔ Ne souhaite plus de mails</span>'
            : x.statut === "erreur" ? '<span class="st st-0">❌ Adresse en erreur</span>'
            : x.statut === "autorise" ? '<span class="st st-act">🔓 Autorisé · entre dès qu\'il se connecte</span>'
            : x.email ? '<span class="st st-act">✉️ Invité' + (x.dernier_envoi ? " le " + esc(dateFr(x.dernier_envoi)) : "") + (x.envois > 1 ? " · " + (x.envois - 1) + " rappel" + (x.envois > 2 ? "s" : "") : "") + "</span>"
            : '<span class="st st-act">🔗 Lien à lui donner</span>';
          return "<tr><td><b>" + esc(nomInv(x)) + "</b></td><td><small>" + (x.email ? esc(x.email) : "Lien perso / QR code") + "</small></td><td>" + st + '</td><td class="n">' + (x.jeton ? '<button class="linklike" type="button" data-lien="' + esc(x.jeton) + '">🔗 Copier son lien</button> · ' : "") + '<button class="linklike" type="button" data-retire="' + esc(x.id) + '" aria-label="Retirer">Retirer</button></td></tr>';
        }).join("") + "</tbody></table></div>" : "") +
      "</section>";
  }
  /* feuille à imprimer : un QR code par élève, à découper */
  function imprimeQr() {
    var l = (D.invitations || []).filter(function (x) { return x.statut !== "inscrit" && x.jeton; });
    if (!l.length) return;
    var w = window.open("", "_blank"); if (!w) { toast("Autorisez les fenêtres pour imprimer"); return; }
    w.document.write("<p style='font-family:sans-serif'>Préparation…</p>");
    qrLib().then(function (qr) {
      var cartes = l.map(function (x) {
        var q = qr(0, "M"); q.addData(lienEleve(x.jeton)); q.make();
        return '<div class="c"><div class="q">' + q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }) + '</div><div class="t"><b>' + esc(nomInv(x)) + "</b><span>" + esc(D.promo.nom) + "</span><ol><li>Scanne ce QR code avec l'appareil photo</li><li>Crée ton compte (gratuit)</li><li>Rejoins ta classe : l'offre Pro t'est offerte</li></ol><small>Code perso, ne le donne à personne · marche une seule fois</small></div></div>";
      }).join("");
      w.document.open();
      w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>QR codes · ' + esc(D.promo.nom) + '</title><style>body{font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;margin:12mm;color:#16211d}h1{font-size:16px;margin:0 0 8px}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.c{display:flex;gap:4mm;border:1px dashed #9aa;border-radius:3mm;padding:4mm;break-inside:avoid}.q{width:34mm;height:34mm;flex:none}.q svg{width:100%;height:100%}.t{font-size:11px;display:flex;flex-direction:column;gap:1mm}.t b{font-size:14px}.t span{color:#0B7A55;font-weight:600}.t ol{margin:1mm 0 0;padding-left:4mm}.t small{color:#667;margin-top:auto}@media print{.np{display:none}body{margin:8mm}}</style></head><body><p class="np"><button onclick="print()" style="font-size:15px;padding:8px 16px">🖨️ Imprimer</button> Découpez ensuite chaque carte et donnez-la à l\'élève.</p><h1>TissAlternance · ' + esc(D.promo.nom) + (D.promo.ecole ? " · " + esc(D.promo.ecole) : "") + '</h1><div class="g">' + cartes + "</div></body></html>");
      w.document.close();
    }).catch(function (er) { w.close(); toast(er.message); });
  }

  /* ---------- à faire cette semaine : qui aider, avec un message prêt à coller ---------- */
  var MSG = {
    rien: function (p) { return "Bonjour,\n\nJe vois que tu n'as pas encore envoyé de candidature sur TissAlternance. C'est le bon moment pour démarrer : ouvre l'appli, choisis 5 entreprises près de chez toi et envoie ta première candidature, la lettre est écrite pour toi.\n\nTu peux venir me voir si tu bloques.\n\n" + p; },
    inactif: function (p) { return "Bonjour,\n\nÇa fait quelques jours que tu n'as pas avancé dans ta recherche. Les entreprises recrutent maintenant : fixe-toi un objectif de 5 candidatures cette semaine sur TissAlternance et pense à relancer celles qui n'ont pas répondu.\n\nOn en parle si tu as besoin d'aide.\n\n" + p; },
    entretien: function (p) { return "Bonjour,\n\nBravo pour ton entretien ! Pour bien le préparer, utilise la préparation aux entretiens dans TissAlternance, et passe me voir si tu veux qu'on fasse une simulation ensemble.\n\nBonne chance !\n\n" + p; }
  };
  function groupes(m) {
    var g = { rien: [], inactif: [], entretien: [] };
    m.forEach(function (x) { var k = statut(x)[0]; if (k === 4) g.rien.push(x); else if (k === 3) g.inactif.push(x); else if (k === 1) g.entretien.push(x); });
    return g;
  }
  function blocAFaire(m) {
    var g = groupes(m), L = [["rien", "⚠️", "N'ont rien envoyé", "Un petit mot pour les lancer"], ["inactif", "💤", "Inactifs depuis 2 semaines", "Un rappel pour les remotiver"], ["entretien", "🎤", "En entretien", "Aidez-les à se préparer"]];
    var on = L.filter(function (l) { return g[l[0]].length; });
    if (!on.length) return m.length ? '<div class="pf-todo pf-todo-ok">✅ <span><b>Rien d\'urgent cette semaine.</b> Tous vos élèves avancent dans leur recherche.</span></div>' : "";
    return '<h2>🎯 À faire cette semaine</h2><div class="pf-todo">' + on.map(function (l) {
      return '<div class="pf-td"><div class="pf-td-h"><span>' + l[1] + "</span><b>" + l[2] + " (" + g[l[0]].length + ")</b></div><p>" + g[l[0]].map(function (x) { return esc(x.prenom); }).join(", ") + '</p><button type="button" class="btn btn-ghost pf-td-b" data-msg="' + l[0] + '">📋 Copier un message</button><small>' + l[3] + " : collez-le dans Pronote, Teams ou un mail.</small></div>";
    }).join("") + "</div>";
  }
  /* entreprises démarchées par plusieurs élèves (doublons à éviter, contacts pour l'école) */
  function blocEntreprises(m) {
    var c = {};
    m.forEach(function (x) { var vu = {}; (x.cands || []).forEach(function (e) { var k = (e.n || "").trim().toLowerCase(); if (!k || vu[k]) return; vu[k] = 1; (c[k] = c[k] || { n: e.n, a: e.a, v: e.v, el: [], ok: 0 }).el.push(x.prenom); if (e.s === "accepte") c[k].ok++; }); });
    var l = Object.keys(c).map(function (k) { return c[k]; }).filter(function (e) { return e.el.length >= 2; }).sort(function (a, b) { return b.el.length - a.el.length; }).slice(0, 10);
    if (!l.length) return "";
    return '<h2>🏢 Entreprises contactées par plusieurs élèves</h2><p class="sub">Pour éviter que toute la classe écrive à la même entreprise, et repérer les entreprises à contacter directement.</p><div class="pf-w"><table class="pf-ct"><thead><tr><th>Entreprise</th><th class="n">Élèves</th><th>Qui</th></tr></thead><tbody>' +
      l.map(function (e) { return "<tr><td><b>" + esc(e.n) + "</b>" + (e.a || e.v ? "<br><small>" + esc([e.a, e.v].filter(Boolean).join(" · ")) + "</small>" : "") + (e.ok ? ' <span class="pf-rec">🏆 a recruté</span>' : "") + '</td><td class="n">' + e.el.length + "</td><td>" + esc(e.el.join(", ")) + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  /* ---------- annonces du jour autour de l'école + annonces recommandées à la classe (fonction tw-alt-ecole-annonces) ---------- */
  /* L'école recommande une annonce : elle apparaît en tête de l'onglet « Annonces du jour » de ses élèves.
     « Qui a postulé » : d'après les candidatures que les élèves notent dans leur suivi (même entreprise), rien de plus n'est collecté. */
  var AN = { items: [], recos: null, page: 0, pages: 0, data: null, loading: false, ouvert: {}, pret: false, ville: "", rayon: 10, sec: "toutes", jours: 0, q: "" };
  var AN_SEC = [["toutes", "Tous les secteurs"], ["marketing", "Marketing / communication"], ["audiovisuel", "Audiovisuel / photo / édition"], ["design", "Design / graphisme"], ["culture", "Culture / spectacle"], ["commerce", "Commerce / vente"], ["ecommerce", "E-commerce"], ["informatique", "Informatique / développement"], ["compta", "Comptabilité / gestion"], ["rh", "Ressources humaines"], ["banque", "Banque / assurance"], ["immobilier", "Immobilier"], ["juridique", "Juridique"], ["conseil", "Conseil / études"], ["hotellerie", "Hôtellerie / restauration"], ["tourisme", "Tourisme / événementiel"], ["beaute", "Coiffure / esthétique"], ["sport", "Sport / loisirs"], ["industrie", "Industrie / production"], ["maintenance", "Maintenance"], ["btp", "BTP / construction"], ["electricite", "Électricité / plomberie"], ["auto", "Automobile"], ["logistique", "Transport / logistique"], ["sante", "Pharmacie / optique / dentaire"], ["hopital", "Hôpitaux / médical"], ["social", "Petite enfance / social"], ["education", "Éducation / formation"], ["securite", "Sécurité"], ["public", "Services publics"], ["association", "Associations"]];
  function apiEa(action, body) {
    if (lecture() && (action === "prof_recommander" || action === "prof_reco_retirer")) return Promise.reject(new Error("Vue équipe en lecture seule : activez la modification si l'école vous l'a demandé"));
    return fetch(BASE.replace("tw-alt-plus", "tw-alt-ecole-annonces") + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ code: code }, body || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur " + r.status); return d; }); });
  }
  function anNorm(v) { return String(v || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function anQuand(iso) { if (!iso) return ""; var j = jours(iso); return j <= 0 ? "aujourd'hui" : j === 1 ? "hier" : j < 60 ? "il y a " + j + " jours" : "le " + dateFr(iso); }
  function anReco(id) { return (AN.recos || []).filter(function (x) { return x.id === id; })[0] || null; }
  function anFind(id) { return anReco(id) || AN.items.filter(function (x) { return x.id === id; })[0] || null; }
  var AN_ST = { envoye: "candidature envoyée", relance: "relancée", entretien: "🎤 entretien", accepte: "🏆 recruté(e)", refus: "refus" };
  /* élèves qui ont une candidature dans leur suivi pour l'entreprise de l'annonce */
  function anQui(x) {
    var k = anNorm(x.nom), l = [];
    if (!k) return l;
    ((D && D.membres) || []).forEach(function (m) { var c = (m.cands || []).filter(function (e) { return anNorm(e.n) === k; })[0]; if (c) l.push({ p: m.nom || m.prenom, c: c }); });
    return l;
  }
  function anCard(x, reco) {
    var ouvert = !!AN.ouvert[x.id], dj = !!anReco(x.id), lieu = [x.ville || "", x.cp ? "(" + x.cp + ")" : ""].filter(Boolean).join(" ");
    var tags = [x.activite].concat(x.contrat || [], [x.niveau ? "🎓 " + x.niveau : "", x.duree, x.km != null ? (x.km < 1 ? "moins de 1 km" : String(x.km).replace(".", ",") + " km") : ""]).filter(Boolean);
    var ct = x.ct && ((x.ct.mails || []).length || x.ct.tel) ? '<span class="pf-an-tag ok">📇 Contact connu</span>' : "";
    var u = (x.apply && x.apply.url) || x.lba_url || "", qui = reco ? anQui(x) : [];
    return '<article class="pf-an-c' + (dj ? " on" : "") + '" data-an="' + esc(x.id) + '">' +
      '<div class="pf-an-h"><div><b>' + esc(x.titre) + "</b><span>" + esc(x.nom || "Entreprise non précisée") + (lieu ? " · 📍 " + esc(lieu) : "") + "</span></div>" + (x.publie ? "<small>" + esc(anQuand(x.publie)) + "</small>" : "") + "</div>" +
      '<div class="pf-an-m">' + tags.map(function (t) { return '<span class="pf-an-tag">' + esc(t) + "</span>"; }).join("") + ct + "</div>" +
      (reco && x.reco && x.reco.note ? '<p class="pf-an-n">💬 Votre mot : ' + esc(x.reco.note) + "</p>" : "") +
      (ouvert ? '<p class="pf-an-d">' + esc(x.description || "Le descriptif n'est pas fourni : ouvrez l'offre d'origine.") + "</p>" + (u ? '<p class="pf-an-l"><a href="' + esc(u) + '" target="_blank" rel="noopener">Voir l\'offre d\'origine ↗</a></p>' : "") : "") +
      (reco ? '<p class="pf-an-q">' + (qui.length ? "👥 <b>" + qui.length + " élève" + (qui.length > 1 ? "s" : "") + "</b> " + (qui.length > 1 ? "ont" : "a") + " cette entreprise dans " + (qui.length > 1 ? "leur" : "son") + " suivi : " + qui.map(function (q) { return esc(q.p) + " (" + esc(AN_ST[q.c.s] || "candidature envoyée") + (q.c.d ? ", le " + esc(dateFr(q.c.d)) : "") + ")"; }).join(", ")
        : "Aucun élève n'a encore noté de candidature pour cette entreprise.") + "</p>" : "") +
      '<div class="pf-bar pf-an-a">' + (dj ? '<span class="st st-ok">⭐ Recommandée' + (reco && x.reco ? " le " + esc(dateFr(x.reco.le)) : "") + '</span><button type="button" class="linklike" data-an-retire>Retirer</button>' : '<button type="button" class="btn btn-accent" data-an-reco>⭐ Recommander à ma classe</button>') +
      '<button type="button" class="btn btn-ghost" data-an-voir aria-expanded="' + ouvert + '">' + (ouvert ? "Replier" : "Voir l'annonce") + "</button></div></article>";
  }
  function anRecosRendu() {
    var el = document.getElementById("pf-an-recos"); if (!el) return;
    var l = AN.recos;
    el.innerHTML = l == null ? "" : l.length ? '<h3 class="pf-h3">Recommandées à la classe · ' + l.length + '</h3><div class="pf-an-g">' + l.map(function (x) { return anCard(x, true); }).join("") + '</div><p class="sub pf-an-i">« Qui a postulé » vient des candidatures que vos élèves notent dans leur suivi (même entreprise). Une annonce retirée ou expirée disparaît de leur onglet.</p>'
      : '<p class="sub">Aucune annonce recommandée pour l\'instant : choisissez-en une ci-dessous.</p>';
  }
  function anListeRendu() {
    var el = document.getElementById("pf-an-list"), rs = document.getElementById("pf-an-res"), mo = document.getElementById("pf-an-more"); if (!el) return;
    var d = AN.data;
    if (!d) return;
    rs.innerHTML = "<b>" + num(d.total) + "</b> annonce" + (d.total > 1 ? "s" : "") + " d'alternance à moins de " + num(d.rayon) + " km de " + esc(d.commune.nom) + (d.nouveaux && !d.jours ? ", dont <b>" + num(d.nouveaux) + "</b> de moins de 48 h" : "") + ", les plus récentes d'abord.";
    el.innerHTML = AN.items.length ? AN.items.map(function (x) { return anCard(x, false); }).join("") : '<div class="empty">Aucune annonce ici pour ces critères. Élargissez le rayon ou choisissez « Tous les secteurs ».</div>';
    mo.hidden = AN.page >= AN.pages;
  }
  function anCharge(page) {
    var f = document.getElementById("pf-an-f"); if (!f || AN.loading) return;
    AN.ville = f.ville.value.trim(); AN.rayon = +f.rayon.value || 10; AN.sec = f.sec.value || "toutes"; AN.q = f.q.value.trim(); AN.jours = +f.jours.value || 0;
    if (AN.ville.length < 2) { toast("Indiquez la ville ou le code postal de l'école"); f.ville.focus(); return; }
    AN.loading = true;
    var el = document.getElementById("pf-an-list"), rs = document.getElementById("pf-an-res");
    if (page === 1) { AN.items = []; AN.ouvert = {}; AN.data = null; el.innerHTML = ""; rs.textContent = "Recherche des annonces…"; document.getElementById("pf-an-more").hidden = true; }
    apiEa("prof_annonces", { ville: AN.ville, rayon: AN.rayon, secteur: AN.sec, jours: AN.jours, q: AN.q, page: page }).then(function (d) {
      AN.data = d; AN.page = d.page; AN.pages = d.pages;
      var vus = {}; AN.items.forEach(function (x) { vus[x.id] = 1; });
      (d.results || []).forEach(function (x) { if (!vus[x.id]) AN.items.push(x); });
      try { localStorage.setItem("tw-ecole-an-" + D.promo.code, JSON.stringify({ ville: AN.ville, rayon: AN.rayon, sec: AN.sec })); } catch (x) {}
      anListeRendu();
    }).catch(function (er) { if (page === 1) rs.textContent = er.message; else toast(er.message); })
      .then(function () { AN.loading = false; });
  }
  function anRecos() {
    return apiEa("prof_recos").then(function (d) {
      AN.recos = d.recos || []; anRecosRendu(); if (AN.data) anListeRendu();
      // première ouverture : on part de la ville de l'école
      var f = document.getElementById("pf-an-f");
      if (f && !AN.pret) { if (!f.ville.value.trim() && d.ville) f.ville.value = d.ville; if (f.ville.value.trim().length >= 2) { AN.pret = true; anCharge(1); } }
    }).catch(function () { if (AN.recos == null) { AN.recos = []; anRecosRendu(); } });
  }
  /* le bloc est construit une seule fois par classe puis remis en place à chaque rafraîchissement du tableau de bord (on garde la saisie et la liste) */
  var AN_EL = null;
  function anBloc() {
    var el = AN_EL;
    if (el && el.dataset.promo === D.promo.code) return el;
    AN = { items: [], recos: null, page: 0, pages: 0, data: null, loading: false, ouvert: {}, pret: false, ville: "", rayon: 10, sec: "toutes", jours: 0, q: "" };
    try { var sv = JSON.parse(localStorage.getItem("tw-ecole-an-" + D.promo.code) || "null"); if (sv) { AN.ville = sv.ville || AN.ville; AN.rayon = sv.rayon || 10; AN.sec = sv.sec || "toutes"; } } catch (x) {}
    el = document.createElement("section"); el.className = "pf-sec"; el.id = "pf-an"; el.dataset.promo = D.promo.code;
    el.innerHTML = "<h2>⭐ Annonces à recommander à la classe</h2>" +
      '<p class="sub">Les vraies offres d\'alternance publiées autour de l\'école (La bonne alternance, service public), les plus récentes d\'abord. Touchez <b>« Recommander à ma classe »</b> : l\'annonce s\'affiche en tête de l\'onglet « Annonces du jour » de vos élèves, avec la mention <b>« Recommandée par ton école »</b>.</p>' +
      '<div id="pf-an-recos"></div>' +
      '<h3 class="pf-h3">Annonces du jour autour de l\'école</h3>' +
      '<form class="pf-an-f" id="pf-an-f" autocomplete="off"><label>Ville ou code postal<input name="ville" maxlength="60" placeholder="ex. Paris ou 75014" value="' + esc(AN.ville) + '"></label>' +
      '<label>Rayon<select name="rayon">' + [5, 10, 20, 30, 50].map(function (r) { return '<option value="' + r + '"' + (r === AN.rayon ? " selected" : "") + ">" + r + " km</option>"; }).join("") + "</select></label>" +
      '<label>Secteur<select name="sec">' + AN_SEC.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === AN.sec ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>" +
      '<label>Publiées<select name="jours"><option value="0">Toutes</option><option value="1">Depuis 24 h</option><option value="2">Depuis 48 h</option><option value="7">Cette semaine</option><option value="30">Ce mois-ci</option></select></label>' +
      '<label>Mot-clé <input name="q" maxlength="60" placeholder="ex. communication, montage"></label>' +
      '<button class="btn btn-accent" type="submit">Voir les annonces</button></form>' +
      '<p class="sub" id="pf-an-res" aria-live="polite"></p><div id="pf-an-list" class="pf-an-g"></div>' +
      '<button class="btn btn-ghost btn-wide" id="pf-an-more" type="button" hidden>Voir plus d\'annonces</button>';
    el.addEventListener("submit", function (e) { e.preventDefault(); anCharge(1); });
    el.addEventListener("change", function (e) { if (e.target.name === "rayon" || e.target.name === "sec" || e.target.name === "jours") anCharge(1); });
    el.addEventListener("click", function (e) {
      if (e.target.closest("#pf-an-more")) { anCharge(AN.page + 1); return; }
      var art = e.target.closest("[data-an]"); if (!art) return;
      var x = anFind(art.dataset.an); if (!x) return;
      if (e.target.closest("[data-an-voir]")) { AN.ouvert[x.id] = !AN.ouvert[x.id]; anRecosRendu(); anListeRendu(); return; }
      var b = e.target.closest("[data-an-reco]");
      if (b) {
        var note = prompt("Un mot pour vos élèves ? (facultatif, 200 caractères au plus)\nEx. « Entreprise partenaire de l'école, postulez vite. »", "");
        if (note === null) return;
        b.disabled = true;
        apiEa("prof_recommander", { annonce: x, note: note.trim().slice(0, 200) }).then(function () { toast("⭐ Annonce recommandée : vos élèves la voient en tête de leurs annonces"); return anRecos(); })
          .catch(function (er) { toast(er.message); b.disabled = false; });
        return;
      }
      if (e.target.closest("[data-an-retire]")) {
        if (!confirm("Retirer cette annonce des recommandations ? Vos élèves ne la verront plus en tête de liste.")) return;
        apiEa("prof_reco_retirer", { id: x.id }).then(function () { toast("Recommandation retirée"); return anRecos(); }).catch(function (er) { toast(er.message); });
      }
    });
    return (AN_EL = el);
  }
  function anPose() {
    var slot = document.getElementById("pf-an-slot"); if (!slot) return;
    var neuf = !(AN_EL && AN_EL.dataset.promo === D.promo.code), el = anBloc();
    slot.parentNode.replaceChild(el, slot);
    if (neuf) anRecos(); else anRecosRendu();
  }
  function filtreOk(x) {
    var k = statut(x)[0];
    return filtre === "tous" || (filtre === "aider" && k >= 3) || (filtre === "ent" && k === 1) || (filtre === "ok" && k === 0) || (filtre === "act" && k === 2);
  }
  function bandeauEquipe() {
    document.body.classList.toggle("pf-lecture", lecture());
    var b = document.getElementById("pf-eq");
    if (!EQUIPE) { if (b) b.remove(); return; }
    try { localStorage.removeItem("tw-ecole-espace"); } catch (x) {}
    if (!b) { b = document.createElement("div"); b.id = "pf-eq"; b.className = "pf-eq"; document.body.insertBefore(b, document.body.firstChild); }
    var retour = '<a class="pf-eq-r" href="equipe.html#ecoles" data-eqret>← Espace équipe</a>';
    b.innerHTML = retour + (lecture() ? '👁 <span><b>Vue équipe TissaWeb : lecture seule.</b> Vous voyez l\'espace de l\'école sans pouvoir rien modifier.</span><button type="button" data-eqmod>✏️ L\'école m\'a demandé de l\'aide : modifier</button>'
      : '✏️ <span><b>Modification activée</b> (à la demande de l\'école). Tout ce que vous faites est au nom de l\'école.</span><button type="button" data-eqlec>👁 Repasser en lecture seule</button>');
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-eqmod]")) { if (!confirm("L'école vous a bien demandé de l'aide ? Tout ce que vous modifiez (invitations, mails, classes) sera fait au nom de l'école.")) return; try { sessionStorage.setItem("tw-prof-edit-" + code, "1"); } catch (x) {} rendu(); return; }
    if (e.target.closest("[data-eqret]") && /\/alternance\/equipe\.html/.test(document.referrer) && history.length > 1) { e.preventDefault(); history.back(); return; }
    if (e.target.closest("[data-eqlec]")) { try { sessionStorage.removeItem("tw-prof-edit-" + code); } catch (x) {} rendu(); }
  });
  function rendu() {
    bandeauEquipe();
    var p = D.promo, m = D.membres.slice(), n = m.length;
    var ok = m.filter(function (x) { return x.stats && x.stats.ok; }).length, ent = m.filter(function (x) { return x.stats && x.stats.ent && !x.stats.ok; }).length;
    var al = m.filter(function (x) { return statut(x)[0] >= 3; }).length, cand = m.reduce(function (t, x) { return t + ((x.stats && x.stats.cand) || 0); }, 0);
    var lm = m.filter(function (x) { return (!q || x.prenom.toLowerCase().indexOf(q) >= 0) && filtreOk(x); });
    var nb = function (f) { var s = filtre; filtre = f; var r = m.filter(filtreOk).length; filtre = s; return r; };
    var pct = n ? Math.round(ok / n * 100) : 0;
    lm.sort(function (a, b) {
      if (tri === "prenom") return a.prenom.localeCompare(b.prenom);
      if (tri === "cand") return ((b.stats || {}).cand || 0) - ((a.stats || {}).cand || 0);
      if (tri === "maj") return new Date(b.maj) - new Date(a.maj);
      return statut(b)[0] - statut(a)[0] || a.prenom.localeCompare(b.prenom);
    });
    var fin = dateFr(p.pack_fin), reste = p.pack_fin ? Math.max(0, Math.ceil((new Date(p.pack_fin) - Date.now()) / 864e5)) : 0;
    var nomPack = p.pack === "essai" ? "Essai gratuit" : p.pack === "ecole" ? "Pack École" : p.pack === "classe" ? "Pack Classe" : "Pack Réseau";
    var garde = document.activeElement && document.activeElement.id === "pf-liste" ? (document.getElementById("pf-liste") || {}).value : null, gardeN = (document.getElementById("pf-noms") || {}).value || "";
    box.innerHTML = (bienvenue ? '<div class="pf-hello"><b>🎉 Votre espace école est prêt !</b>On vous a aussi envoyé ce lien par mail : gardez-le, c\'est votre accès (pas de mot de passe). Première étape : invitez vos élèves juste en dessous.</div>' : "") +
      '<div id="pf-classes" class="pf-cls"></div>' +
      (p.pack === "attente" ? '<form class="pf-siret" id="pf-siret"><b>🔐 Dernière étape : activez votre essai gratuit</b><span>Comme vous avez utilisé une adresse Gmail, Outlook ou équivalent, indiquez le SIRET de votre établissement. On vérifie qu\'il s\'agit bien d\'une école ou d\'un organisme de formation, et l\'essai démarre tout de suite.</span><div><input id="pf-siret-v" inputmode="numeric" maxlength="17" placeholder="SIRET (14 chiffres)" required><button class="btn btn-accent" type="submit">Activer mon essai</button></div><small>Pas de SIRET sous la main ? Écrivez-nous à <a href="mailto:equipe@tissaweb.fr">equipe@tissaweb.fr</a>, on valide à la main.</small></form>' : "") +
      "<h1>" + esc(p.nom) + "</h1>" +
      '<p class="sub">' + esc([p.ecole, p.pack === "attente" ? "Essai gratuit en attente d'activation" : p.actif ? nomPack + " · " + (p.pack === "essai" ? "encore " + reste + " jour" + (reste > 1 ? "s" : "") + " (jusqu'au " + fin + ")" : "jusqu'au " + fin) : "Pack terminé : l'offre Pro n'est plus active pour les élèves"].filter(Boolean).join(" · ")) + "</p>" +
      (p.actif && p.pack === "essai" ? '<div class="pf-pack">🚀 <span>Ça vous plaît ? Gardez l\'espace après l\'essai : <b>Pack Classe 99 € / an</b> ou <b>Pack École 299 € / an</b> (toutes vos classes), tarif de lancement.</span><a class="btn btn-accent" href="mailto:equipe@tissaweb.fr?subject=' + encodeURIComponent("Pack TissAlternance – " + (p.ecole || p.nom)) + '&body=' + encodeURIComponent("Bonjour,\n\nNous souhaitons continuer avec TissAlternance après l'essai.\nÉtablissement : " + (p.ecole || "") + "\nClasse : " + p.nom + " (code " + p.code + ")\nPack souhaité : \n\nMerci !") + '">Choisir mon pack</a></div>' : "") +
      '<div class="pf-k"><div><b>' + n + '</b><span>élèves inscrits</span></div><div class="k-ok"><b>' + ok + '</b><span>ont trouvé</span></div><div><b>' + ent + '</b><span>en entretien</span></div><div class="k-al"><b>' + al + '</b><span>à relancer</span></div></div>' +
      (n ? '<div class="pf-ins"><div class="pf-ins-h"><b>Taux d\'insertion : ' + pct + ' %</b><span>' + ok + " / " + n + " élève" + (n > 1 ? "s" : "") + ' ont trouvé</span></div><div class="pf-ins-b"><i style="width:' + pct + '%"></i></div></div>' : "") +
      '<p class="sub">' + cand + " candidatures envoyées par la classe · mis à jour en direct</p>" +
      blocAFaire(m) +
      blocInviter() +
      '<div id="pf-an-slot"></div>' +
      '<h2>📊 Suivi de la classe</h2>' +
      '<div class="pf-bar"><input type="search" id="pf-q" placeholder="Chercher un élève…" value="' + esc(q) + '"><button class="btn btn-ghost" id="pf-csv" type="button">📊 Exporter (Excel)</button><button class="btn btn-ghost" id="pf-pdf" type="button">📄 Rapport d\'insertion (PDF)' + (p.pack === "essai" ? " ✨" : "") + '</button></div>' +
      (n ? '<div class="pf-f" role="group" aria-label="Filtrer">' + [["tous", "Tous"], ["aider", "⚠️ À aider"], ["act", "📨 Cherchent"], ["ent", "🎤 En entretien"], ["ok", "✅ Ont trouvé"]].map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filtre === f[0]) + '">' + f[1] + " <small>" + nb(f[0]) + "</small></button>"; }).join("") + "</div>" : "") +
      '<p class="pf-cl-info" id="pf-pdf-info" hidden>✨ Le rapport d\'insertion en PDF (taux d\'insertion, candidatures, entretiens, détail par élève) est inclus dans le Pack Classe et le Pack École : idéal pour votre direction et vos indicateurs Qualiopi. <a href="mailto:equipe@tissaweb.fr?subject=' + encodeURIComponent("Pack TissAlternance – " + (p.ecole || p.nom)) + '">En savoir plus</a></p>' +
      (n ? '<div class="pf-w"><table><thead><tr><th data-t="prenom">Élève</th><th data-t="statut">Situation</th><th data-t="cand" class="n">Candidatures</th><th class="n">Réponses</th><th class="n">Entretiens</th><th data-t="maj">Dernière activité</th></tr></thead><tbody>' +
        lm.map(function (x, i) { var s = x.stats || {}, st = statut(x), cs = x.cands || []; return '<tr class="pf-row" data-vc="' + i + '"><td><b>' + esc(x.nom || x.prenom) + "</b>" + (s.metier ? "<br><small>" + esc(s.metier) + "</small>" : "") + '<br><button type="button" class="pf-vc" data-vc="' + i + '">👁 Voir sa fiche</button></td><td><span class="st ' + st[1] + '">' + esc(st[2]) + '</span>' + alertes(x) + '</td><td class="n">' + (s.cand || 0) + '</td><td class="n">' + (s.rep || 0) + '</td><td class="n">' + (s.ent || 0) + "</td><td>" + esc(dateFr(x.maj)) + "</td></tr>" + '<tr class="pf-cd" id="pf-cd-' + i + '" hidden><td colspan="6">' + ficheHtml(x) + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : '<div class="empty"><b>Aucun élève inscrit pour l\'instant</b>Invitez-les juste au-dessus : seuls les élèves invités par mail peuvent rejoindre la classe.</div>') +
      (n && !lm.length ? '<div class="empty">Aucun élève dans ce filtre.</div>' : "") +
      blocRecrute() + blocEntreprises(m) +
      '<h2>🤝 Entreprises partagées par la classe</h2><div class="pf-p">' + (D.pistes.length ? D.pistes.map(function (x) { var e = x.entreprise || {}; return "<div><b>" + esc(e.nom) + "</b> <small>· " + esc([e.activite, e.ville].filter(Boolean).join(" · ")) + " · partagée par " + esc(x.par) + "</small></div>"; }).join("") : '<p class="sub">Les élèves peuvent partager une entreprise avec « 🎓 Partager à ma promo ».</p>') + "</div>" +
      '<p class="sub" style="margin-top:26px">Une autre classe ? Ajoutez-la avec « ＋ Nouvelle classe » en haut de la page. · Vous voyez la fiche de chaque élève (candidatures, relances, CV prêt ou non, objectif, entreprises gardées), jamais le contenu de ses messages ni de son CV. La liste se met à jour quand l\'élève ouvre l\'appli. Une question : <a href="mailto:equipe@tissaweb.fr">equipe@tissaweb.fr</a></p>';
    anPose();
    var tn = document.getElementById("pf-noms"); if (tn && gardeN && !tn.value) tn.value = gardeN;
    if (garde != null) { var ta = document.getElementById("pf-liste"); if (ta) { ta.value = garde; apercu(); ta.focus(); } }
  }
  function apercu() {
    var ta = document.getElementById("pf-liste"), b = document.getElementById("pf-apercu"), nn = document.getElementById("pf-n"); if (!ta || !b) return;
    APERCU = lireListe(ta.value);
    var deja = {}; (D.invitations || []).forEach(function (x) { deja[x.email] = 1; });
    var neufs = APERCU.filter(function (x) { return !deja[x.email]; });
    nn.textContent = APERCU.length ? APERCU.length + " adresse" + (APERCU.length > 1 ? "s" : "") + " trouvée" + (APERCU.length > 1 ? "s" : "") + (APERCU.length - neufs.length ? " · " + (APERCU.length - neufs.length) + " déjà invitée" + (APERCU.length - neufs.length > 1 ? "s" : "") : "") : "";
    APERCU = neufs;
    b.innerHTML = neufs.length ? '<div class="pf-ap">' + neufs.slice(0, 8).map(function (x) { return "<span><b>" + esc(x.prenom || "?") + "</b> " + esc(x.email) + "</span>"; }).join("") + (neufs.length > 8 ? "<span>… et " + (neufs.length - 8) + " autres</span>" : "") + "</div>" +
      '<label class="pf-ok"><input type="checkbox" id="pf-acc"><span>Ces élèves ont été informés que leur adresse est transmise à TissAlternance pour recevoir cette invitation (<a href="/confidentialite.html#ecoles-invitations" target="_blank" rel="noopener">confidentialité</a>).</span></label>' +
      '<button class="btn btn-accent btn-wide" type="button" data-envoi>' + (envMail ? "📩 Ajouter et inviter " : "✅ Ajouter ") + neufs.length + " élève" + (neufs.length > 1 ? "s" : "") + "</button>" : "";
  }
  box.addEventListener("input", function (e) {
    if (e.target.id === "pf-q") { q = e.target.value.trim().toLowerCase(); var pos = e.target.selectionStart; rendu(); var i = document.getElementById("pf-q"); i.focus(); i.setSelectionRange(pos, pos); return; }
    if (e.target.id === "pf-liste") apercu();
    if (e.target.id === "pf-noms") { var nn = document.getElementById("pf-nn"), k = lireNoms(e.target.value).length; if (nn) nn.textContent = k ? k + " élève" + (k > 1 ? "s" : "") : ""; }
  });
  box.addEventListener("submit", function (e) {
    if (e.target.id !== "pf-dom") return;
    e.preventDefault(); var dv = e.target.d.value.trim(), bt = e.target.querySelector("button[type=submit]"); bt.disabled = true;
    api("prof_domaine", { domaine: dv }).then(function (d) { toast(d.domaine ? "✅ Toutes les adresses @" + d.domaine + " sont acceptées" : "Domaine retiré"); charge(); }).catch(function (er) { toast(er.message); bt.disabled = false; });
  });
  box.addEventListener("change", function (e) {
    if (e.target.id === "pf-envmail") { envMail = e.target.checked; apercu(); return; }
    if (e.target.id !== "pf-file" || !e.target.files[0]) return;
    var f = e.target.files[0]; if (f.size > 2e6) { toast("Fichier trop lourd (2 Mo max)"); return; }
    var r = new FileReader(); r.onload = function () { var ta = document.getElementById("pf-liste"); ta.value = (ta.value ? ta.value + "\n" : "") + r.result; apercu(); }; r.readAsText(f);
  });
  box.addEventListener("click", function (e) {
    var vc = e.target.closest("[data-vc]");
    if (vc && !e.target.closest("a")) { var r = document.getElementById("pf-cd-" + vc.dataset.vc); if (r) { r.hidden = !r.hidden; var bt = document.querySelector('button[data-vc="' + vc.dataset.vc + '"]'); if (bt) bt.textContent = r.hidden ? "👁 Voir sa fiche" : "🔼 Fermer la fiche"; } return; }
    var th = e.target.closest("th[data-t]"); if (th) { tri = th.dataset.t; rendu(); return; }
    var fb = e.target.closest("[data-f]"); if (fb) { filtre = fb.dataset.f; rendu(); return; }
    if (e.target.closest("[data-qrvoir]")) {
      var qb = document.getElementById("pf-qr"); if (!qb) return;
      if (!qb.hidden) { qb.hidden = true; return; }
      qrLib().then(function (qr) { var q = qr(0, "M"); q.addData(lienClasse()); q.make(); qb.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) + '<button class="btn btn-ghost" type="button" data-qrdl>⬇️ Télécharger le QR code</button>'; qb.hidden = false; }).catch(function (er) { toast(er.message); });
      return;
    }
    if (e.target.closest("[data-domx]")) { api("prof_domaine", { domaine: "" }).then(function () { toast("Domaine retiré"); charge(); }).catch(function (er) { toast(er.message); }); return; }
    var mi = e.target.closest("[data-minv]"); if (mi) { modeInv = mi.dataset.minv; APERCU = []; rendu(); return; }
    if (e.target.closest("[data-imprime]")) { imprimeQr(); return; }
    var li = e.target.closest("[data-lien]");
    if (li) { var u2 = lienEleve(li.dataset.lien); (navigator.clipboard ? navigator.clipboard.writeText(u2) : Promise.reject()).then(function () { toast("Lien copié ✓ envoyez-le à l'élève (Teams, Pronote, WhatsApp…)"); }, function () { prompt("Lien de l'élève :", u2); }); return; }
    var cb = e.target.closest("[data-codes]");
    if (cb) {
      var noms = lireNoms((document.getElementById("pf-noms") || {}).value);
      if (!noms.length) { toast("Tapez au moins un nom (un par ligne)"); return; }
      cb.disabled = true; cb.textContent = "Création…";
      api("prof_codes", { eleves: noms }).then(function (d) {
        toast("✅ " + d.crees + " lien" + (d.crees > 1 ? "s" : "") + " créé" + (d.crees > 1 ? "s" : "") + " : imprimez les QR codes ou copiez chaque lien");
        charge();
      }).catch(function (er) { toast(er.message); cb.disabled = false; cb.textContent = "🔗 Créer les liens"; });
      return;
    }
    var mb = e.target.closest("[data-msg]");
    if (mb) { var t = MSG[mb.dataset.msg]((D.promo.ecole ? "L'équipe de " + D.promo.ecole : "Votre école")); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast("Message copié ✓ collez-le dans Pronote, Teams ou un mail"); }, function () { prompt("Copiez ce message :", t); }); return; }
    if (e.target.closest("#pf-pdf")) {
      if (!D.promo.actif || D.promo.pack === "essai") { var pi = document.getElementById("pf-pdf-info"); if (pi) pi.hidden = !pi.hidden; return; }
      rapportPdf().catch(function (er) { toast(er.message || "Rapport indisponible"); });
      return;
    }
    if (e.target.closest("#pf-csv")) {
      var l = [["Élève", "Nom", "Mail", "Métier visé", "Situation", "Candidatures", "Réponses", "Entretiens", "À relancer", "CV prêt", "Objectif semaine", "Recruté par", "Dernière activité"]].concat(D.membres.map(function (x) { var s = x.stats || {}; var f = x.fiche || {}; return [x.prenom, x.nom || "", x.email || "", s.metier || "", statut(x)[2].replace(/^\S+\s/, ""), s.cand || 0, s.rep || 0, s.ent || 0, f.arel || 0, x.fiche ? (f.cv ? "oui" : "non") : "", x.fiche ? (f.semaine || 0) + " / " + (f.obj || 5) : "", recrute(x).map(function (c) { return c.n + (c.v ? " (" + c.v + ")" : ""); }).join(", "), dateFr(x.maj)]; }));
      var csv = "﻿" + l.map(function (r) { return r.map(function (c) { c = String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(";"); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "suivi-" + D.promo.nom.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".csv"; document.body.appendChild(a); a.click(); a.remove();
      return;
    }
    if (e.target.closest("[data-copie]")) { var u = lienClasse(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast("Lien copié ✓"); }, function () { var i = document.getElementById("pf-lien"); i.select(); }); return; }
    if (e.target.closest("[data-qrdl]")) {
      var svg = document.querySelector("#pf-qr svg"); if (!svg) return;
      var a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob([svg.outerHTML], { type: "image/svg+xml" })); a2.download = "qr-classe-" + D.promo.code + ".svg"; document.body.appendChild(a2); a2.click(); a2.remove();
      return;
    }
    var env = e.target.closest("[data-envoi]");
    if (env) {
      if (!document.getElementById("pf-acc").checked) { toast("Cochez la case d'information des élèves"); return; }
      env.disabled = true; env.textContent = "Envoi en cours…";
      api("prof_inviter", { eleves: APERCU, sans_mail: !envMail }).then(function (d) {
        var n = d.autorises != null ? d.autorises : d.envoyes;
        toast("✅ " + n + " élève" + (n > 1 ? "s" : "") + " ajouté" + (n > 1 ? "s" : "") + (envMail ? " · " + d.envoyes + " mail" + (d.envoyes > 1 ? "s" : "") + " envoyé" + (d.envoyes > 1 ? "s" : "") : " · ils entrent dans la classe dès qu'ils se connectent") + (d.erreurs ? " · " + d.erreurs + " en erreur" : ""));
        document.getElementById("pf-liste").value = ""; APERCU = []; charge();
      }).catch(function (er) { toast(er.message); env.disabled = false; env.textContent = "📩 Réessayer"; });
      return;
    }
    var rl = e.target.closest("[data-relance]");
    if (rl) {
      rl.disabled = true;
      api("prof_relancer").then(function (d) { toast("🔁 " + d.envoyes + " rappel" + (d.envoyes > 1 ? "s" : "") + " envoyé" + (d.envoyes > 1 ? "s" : "")); charge(); })
        .catch(function (er) { toast(er.message); rl.disabled = false; });
      return;
    }
    var rt = e.target.closest("[data-retire]");
    if (rt) {
      if (!confirm("Retirer cette invitation ? L'adresse sera supprimée.")) return;
      api("prof_retirer", { id: rt.dataset.retire }).then(charge).catch(function (er) { toast(er.message); });
    }
  });
  charge();
  setInterval(function () { var a = document.activeElement; if (!(a && (a.id === "pf-liste" || a.id === "pf-q" || a.id === "pf-noms" || (a.closest && a.closest("#pf-an-f")))) && !APERCU.length) charge(); }, 120000);
})();
