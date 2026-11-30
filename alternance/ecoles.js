/* TissAlternance : création immédiate d'un espace école (essai 30 jours), puis redirection vers l'espace */
(function () {
  "use strict";
  var API = "https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-alt-plus?action=ecole_creer";
  var f = document.getElementById("ec-f"), LIB = "Créer mon espace école gratuit";
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = f.querySelector("button[type=submit]"), d = {};
    Array.prototype.forEach.call(f.elements, function (el) { if (el.name) d[el.name] = el.type === "checkbox" ? el.checked : el.value.trim(); });
    if (d.fonction) d.contact = d.contact + " (" + d.fonction + ")";
    if (!d.ecole || !d.classe || !d.contact || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(d.email)) { err("Indiquez l'établissement, la classe, votre nom et un e-mail valide."); return; }
    if (!d.accepte) { err("Merci d'accepter les conditions."); return; }
    b.disabled = true; b.textContent = "Création de votre espace…";
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Erreur " + r.status); return j; }); })
      .then(function (j) {
        try { sessionStorage.setItem("tw-ecole-new", j.prof_code); localStorage.setItem("tw-ecole-espace", j.prof_code); } catch (x) {}
        location.href = "prof.html#" + j.prof_code;
      })
      .catch(function (er) { err(er.message); b.disabled = false; b.textContent = LIB; });
  });
  // Déjà un espace sur cet appareil : raccourci
  try {
    var k = localStorage.getItem("tw-ecole-espace");
    if (k && /^[A-Za-z0-9]{12,20}$/.test(k)) {
      var p = document.createElement("p"); p.className = "ec-n";
      p.innerHTML = '👋 Vous avez déjà un espace école sur cet appareil : <a href="prof.html#' + k + '">l\'ouvrir</a>';
      f.parentNode.insertBefore(p, f);
    }
  } catch (x) {}
  function err(m) {
    var p = f.querySelector(".ec-err");
    if (!p) { p = document.createElement("p"); p.className = "ec-err"; p.setAttribute("role", "alert"); p.style.cssText = "margin:0;color:var(--bad);font-weight:600"; f.insertBefore(p, f.querySelector("button[type=submit]")); }
    p.textContent = m;
  }
})();
