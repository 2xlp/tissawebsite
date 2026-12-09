(function () {
  var t = new URLSearchParams(location.search).get("t") || "", go = document.getElementById("d-go"), msg = document.getElementById("d-msg"), box = document.getElementById("d-box");
  if (!/^[0-9a-f]{32}$/.test(t)) { box.hidden = true; msg.textContent = "Ce lien est incomplet. Pour vous désinscrire, répondez simplement « stop » à notre message."; return; }
  go.addEventListener("click", function () {
    go.disabled = true; go.textContent = "Un instant…";
    fetch("https://fhfnwvhhpmvmbqmlhruk.supabase.co/functions/v1/tw-desinscription", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: t }) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (x.ok) { box.hidden = true; msg.innerHTML = "<b>C'est fait.</b> Vous ne recevrez plus aucun message de notre part. Désolés pour le dérangement."; }
        else { go.disabled = false; go.textContent = "Me désinscrire"; msg.textContent = (x.d && x.d.error) || "Une erreur est survenue. Répondez « stop » à notre message, nous vous retirerons à la main."; }
      })
      .catch(function () { go.disabled = false; go.textContent = "Me désinscrire"; msg.textContent = "Connexion impossible. Réessayez, ou répondez « stop » à notre message."; });
  });
})();
