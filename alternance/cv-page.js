/* TissAlternance : page publique d'un CV partagé (tissaweb.fr/alternance/cv.html#ID) */
(function () {
  "use strict";
  var API = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-push";
  var id = (location.hash || "").slice(1);
  var t = document.getElementById("cvp-t"), s = document.getElementById("cvp-s");
  function erreur(m) { t.textContent = "CV introuvable"; s.textContent = m; }
  if (!/^[A-Za-z0-9_-]{16,32}$/.test(id)) { erreur("Le lien est incomplet. Vérifie que tu l'as copié en entier."); return; }
  fetch(API + "?action=cv&id=" + encodeURIComponent(id)).then(function (r) {
    if (!r.ok) throw new Error(r.status === 404 ? "Ce CV n'est plus en ligne : la personne a peut-être retiré son lien." : "Le CV n'a pas pu être chargé, réessaie dans un instant.");
    var nom = ""; try { nom = decodeURIComponent(r.headers.get("x-nom") || ""); } catch (e) {}
    return r.blob().then(function (b) { return { b: b, nom: nom }; });
  }).then(function (o) {
    var u = URL.createObjectURL(new Blob([o.b], { type: "application/pdf" }));
    var nom = (o.nom || "CV").replace(/^CV\s*/i, "").trim();
    t.textContent = nom ? "CV de " + nom : "CV";
    s.textContent = "Candidat(e) en recherche d'alternance ou d'emploi.";
    document.title = (nom ? "CV de " + nom : "CV") + " · TissAlternance";
    var a = document.getElementById("cvp-o"), d = document.getElementById("cvp-d");
    a.href = u; a.hidden = false;
    d.href = u; d.download = (o.nom || "CV").replace(/[^\w .-]/g, "").trim() + ".pdf"; d.hidden = false;
  }).catch(function (e) { erreur(e.message); });
})();
