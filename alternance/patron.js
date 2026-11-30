/* TissAlternance : publication d'une offre par une entreprise (validée par l'admin avant mise en ligne) */
(function () {
  "use strict";
  var API = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-plus?action=offre_pub";
  var f = document.getElementById("pa-f");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = f.querySelector("button[type=submit]");
    var d = {}; Array.prototype.forEach.call(f.elements, function (el) { if (el.name) d[el.name] = el.value.trim(); });
    if (!d.entreprise || !d.ville || !d.metier || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(d.email)) { alertBox("Remplis le nom de l'entreprise, la ville, le poste et un e-mail valide."); return; }
    b.disabled = true; b.textContent = "Envoi…";
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Erreur " + r.status); return j; }); })
      .then(function () { f.hidden = true; document.getElementById("pa-ok").hidden = false; window.scrollTo(0, 0); })
      .catch(function (er) { alertBox(er.message); b.disabled = false; b.textContent = "Publier mon offre gratuitement"; });
  });
  function alertBox(m) {
    var p = f.querySelector(".pa-err");
    if (!p) { p = document.createElement("p"); p.className = "pa-err"; p.setAttribute("role", "alert"); p.style.cssText = "margin:0;color:var(--bad);font-weight:600"; f.insertBefore(p, f.querySelector("button[type=submit]")); }
    p.textContent = m;
  }
})();
