/* Espace admin : si une erreur empêche la page de s'afficher, on l'écrit à l'écran au lieu d'une page blanche */
(function () {
  function montre(m) {
    var b = document.getElementById("ad"); if (!b) return;
    b.innerHTML = '<div class="ad-card ad-empty" style="background:#fff;border-radius:16px;padding:20px"><b>La page admin n\'a pas pu s\'afficher</b><p style="word-break:break-word">' + String(m).replace(/[<>&]/g, "") + '</p><p>Envoie une capture de ce message à Hugo. Essaie aussi Ctrl + F5.</p><button type="button" id="ad-reload">Recharger</button></div>';
    var r = document.getElementById("ad-reload"); if (r) r.addEventListener("click", function () { location.reload(); });
  }
  window.addEventListener("error", function (e) { montre((e.message || "Erreur") + (e.filename ? " · " + e.filename.split("/").pop() + ":" + e.lineno : "")); });
  window.addEventListener("unhandledrejection", function (e) { montre("Promesse : " + (e.reason && e.reason.message || e.reason)); });
  setTimeout(function () { var b = document.getElementById("ad"); if (b && /Chargement de l'espace admin/.test(b.textContent)) montre("La page est restée bloquée au chargement (navigateur : " + navigator.userAgent + ")"); }, 12000);
})();
