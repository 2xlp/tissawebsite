/* TissAlternance : tableau de bord d'une classe pour l'équipe pédagogique (lien secret prof.html#CODE) */
(function () {
  "use strict";
  var API = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-plus?action=prof";
  var code = (location.hash || "").slice(1), box = document.getElementById("pf"), D = null, tri = "statut", q = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function jours(iso) { return Math.floor((Date.now() - new Date(iso).getTime()) / 864e5); }
  function statut(m) {
    var s = m.stats || {}, j = jours(m.maj);
    if (s.ok) return [0, "st-ok", "✅ A trouvé"];
    if (s.ent) return [1, "st-ent", "🎤 En entretien"];
    if (!s.cand) return [4, "st-0", "⚠️ Aucune candidature"];
    if (j >= 14) return [3, "st-al", "💤 Inactif depuis " + j + " j"];
    return [2, "st-act", "📨 Cherche activement"];
  }
  function charge() {
    if (!/^[A-Za-z0-9]{12,20}$/.test(code)) { box.innerHTML = '<div class="empty"><b>Lien incomplet</b>Vérifiez que vous avez copié le lien en entier.</div>'; return; }
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: code }) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Erreur"); return d; }); })
      .then(function (d) { D = d; rendu(); })
      .catch(function (e) { box.innerHTML = '<div class="empty"><b>Tableau de bord indisponible</b>' + esc(e.message) + '</div>'; });
  }
  function rendu() {
    var p = D.promo, m = D.membres.slice(), n = m.length;
    var ok = m.filter(function (x) { return x.stats && x.stats.ok; }).length, ent = m.filter(function (x) { return x.stats && x.stats.ent && !x.stats.ok; }).length;
    var al = m.filter(function (x) { return statut(x)[0] >= 3; }).length, cand = m.reduce(function (t, x) { return t + ((x.stats && x.stats.cand) || 0); }, 0);
    var lm = m.filter(function (x) { return !q || x.prenom.toLowerCase().indexOf(q) >= 0; });
    lm.sort(function (a, b) {
      if (tri === "prenom") return a.prenom.localeCompare(b.prenom);
      if (tri === "cand") return ((b.stats || {}).cand || 0) - ((a.stats || {}).cand || 0);
      if (tri === "maj") return new Date(b.maj) - new Date(a.maj);
      return statut(b)[0] - statut(a)[0] || a.prenom.localeCompare(b.prenom);
    });
    var fin = p.pack_fin ? new Date(p.pack_fin).toLocaleDateString("fr-FR") : "";
    box.innerHTML = '<h1>' + esc(p.nom) + "</h1>" +
      '<p class="sub">' + esc([p.ecole, p.actif ? (p.pack === "essai" ? "Essai gratuit jusqu'au " + fin : (p.pack === "ecole" ? "Pack École" : p.pack === "classe" ? "Pack Classe" : "Pack Réseau") + " jusqu'au " + fin) : "Pack expiré : l'offre Pro n'est plus active pour les élèves"].filter(Boolean).join(" · ")) + "</p>" +
      '<div class="pf-code">Code à donner aux élèves : <b>' + esc(p.code) + '</b><br>Dans l\'appli (tissaweb.fr/alternance) → onglet Suivi → « Ma promo » → Rejoindre. L\'offre Pro est activée automatiquement pour eux.</div>' +
      '<div class="pf-k"><div><b>' + n + '</b><span>élèves inscrits</span></div><div class="k-ok"><b>' + ok + '</b><span>ont trouvé</span></div><div><b>' + ent + '</b><span>en entretien</span></div><div class="k-al"><b>' + al + '</b><span>à relancer</span></div></div>' +
      '<p class="sub">' + cand + " candidatures envoyées par la classe · mis à jour en direct</p>" +
      '<div class="pf-bar"><input type="search" id="pf-q" placeholder="Chercher un élève…" value="' + esc(q) + '"><button class="btn btn-ghost" id="pf-csv" type="button">📊 Exporter (Excel)</button></div>' +
      (n ? '<div class="pf-w"><table><thead><tr><th data-t="prenom">Élève</th><th data-t="statut">Situation</th><th data-t="cand" class="n">Candidatures</th><th class="n">Réponses</th><th class="n">Entretiens</th><th data-t="maj">Dernière activité</th></tr></thead><tbody>' +
        lm.map(function (x) { var s = x.stats || {}, st = statut(x); return "<tr><td><b>" + esc(x.prenom) + "</b>" + (s.metier ? "<br><small>" + esc(s.metier) + "</small>" : "") + '</td><td><span class="st ' + st[1] + '">' + st[2] + '</span></td><td class="n">' + (s.cand || 0) + '</td><td class="n">' + (s.rep || 0) + '</td><td class="n">' + (s.ent || 0) + "</td><td>" + esc(new Date(x.maj).toLocaleDateString("fr-FR")) + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : '<div class="empty"><b>Aucun élève pour l\'instant</b>Donnez le code ' + esc(p.code) + ' à la classe.</div>') +
      '<h2>Entreprises partagées par la classe</h2><div class="pf-p">' + (D.pistes.length ? D.pistes.map(function (x) { var e = x.entreprise || {}; return "<div><b>" + esc(e.nom) + "</b> <small>· " + esc([e.activite, e.ville].filter(Boolean).join(" · ")) + " · partagée par " + esc(x.par) + "</small></div>"; }).join("") : '<p class="sub">Les élèves peuvent partager une entreprise avec « 🎓 Partager à ma promo ».</p>') + "</div>" +
      '<p class="sub" style="margin-top:24px">Seuls le prénom et les compteurs des élèves sont visibles ici, jamais leurs messages ni leurs coordonnées. Une question : <a href="mailto:equipe@tissaweb.fr">equipe@tissaweb.fr</a></p>';
  }
  box.addEventListener("click", function (e) {
    var th = e.target.closest("[data-t]"); if (th) { tri = th.dataset.t; rendu(); return; }
    if (e.target.closest("#pf-csv")) {
      var l = [["Élève", "Métier visé", "Situation", "Candidatures", "Réponses", "Entretiens", "Dernière activité"]].concat(D.membres.map(function (x) { var s = x.stats || {}; return [x.prenom, s.metier || "", statut(x)[2].replace(/^\S+\s/, ""), s.cand || 0, s.rep || 0, s.ent || 0, new Date(x.maj).toLocaleDateString("fr-FR")]; }));
      var csv = "﻿" + l.map(function (r) { return r.map(function (c) { c = String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(";"); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "suivi-" + D.promo.nom.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".csv"; document.body.appendChild(a); a.click(); a.remove();
    }
  });
  box.addEventListener("input", function (e) { if (e.target.id === "pf-q") { q = e.target.value.trim().toLowerCase(); var pos = e.target.selectionStart; rendu(); var i = document.getElementById("pf-q"); i.focus(); i.setSelectionRange(pos, pos); } });
  charge(); setInterval(charge, 120000);
})();
