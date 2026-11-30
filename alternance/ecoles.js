/* TissAlternance : demande d'essai pour une école (traitée par l'admin, qui crée la classe et le tableau de bord) */
(function () {
  "use strict";
  var API = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-plus?action=ecole_demande";
  var f = document.getElementById("ec-f");
  Array.prototype.forEach.call(document.querySelectorAll("[data-pk]"), function (a) {
    a.addEventListener("click", function () { f.elements.pack.value = a.dataset.pk; });
  });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = f.querySelector("button[type=submit]"), d = {};
    Array.prototype.forEach.call(f.elements, function (el) { if (el.name) d[el.name] = el.value.trim(); });
    if (d.fonction) d.contact = d.contact + " (" + d.fonction + ")";
    if (!d.ecole || !d.contact || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(d.email)) { err("Indiquez l'établissement, votre nom et un e-mail valide."); return; }
    b.disabled = true; b.textContent = "Envoi…";
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Erreur " + r.status); return j; }); })
      .then(function () { f.hidden = true; document.getElementById("ec-ok").hidden = false; document.getElementById("ec-ok").scrollIntoView({ block: "center" }); })
      .catch(function (er) { err(er.message); b.disabled = false; b.textContent = "Recevoir mon accès d'essai"; });
  });
  function err(m) {
    var p = f.querySelector(".ec-err");
    if (!p) { p = document.createElement("p"); p.className = "ec-err"; p.setAttribute("role", "alert"); p.style.cssText = "margin:0;color:var(--bad);font-weight:600"; f.insertBefore(p, f.querySelector("button[type=submit]")); }
    p.textContent = m;
  }
})();
