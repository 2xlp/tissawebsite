/* TissAlternance : accueil 2027. Boutons du haut de page et quartier en 3D, chargé après l'interface.
   Rien ici ne touche aux données : les boutons déclenchent ceux de l'appli (app.js). */
const $ = id => document.getElementById(id), hote = $('q3d-s'), corps = document.body;
let choix = 'commerce', demande = false;
const domaine = k => document.querySelector('#q-chips [data-sec="' + k + '"]');

$('acc-cv').addEventListener('click', () => $('t-cv').click());
$('acc-go').addEventListener('click', () => {
  let profil = false; try { profil = !!(JSON.parse(localStorage.getItem('tw-alt') || '{}') || {}).profil; } catch (e) {}
  if (profil) { $('t-recherche').click(); return; }
  $('quick').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  const p = domaine('commerce'); if (p) p.focus({ preventScroll: true });
});
$('q3d-go').addEventListener('click', () => { const b = domaine(choix); if (b) b.click(); });

function webgl() { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } }
async function charge() {
  if (demande || !corps.classList.contains('pg-accueil') || document.documentElement.classList.contains('cursus-jeu')) return;
  demande = true; veille.disconnect();
  if ((navigator.connection && navigator.connection.saveData) || !webgl()) return;
  try {
    const m = await import('./quartier-3d.js?v=1');
    await m.creer(hote, { choisi(k, titre) { choix = k; $('q3d-t').textContent = titre; }, perdu() { hote.classList.remove('pret'); } });
    requestAnimationFrame(() => hote.classList.add('pret'));
  } catch (e) { /* l'image fixe reste en place */ }
}
/* petit délai : à la première visite, app.js ouvre tout de suite la recherche, la 3D n'a alors rien à charger */
let minuteur; const bientot = () => { clearTimeout(minuteur); minuteur = setTimeout(() => (window.requestIdleCallback || setTimeout)(charge), 700); };
const veille = new MutationObserver(bientot);
if (hote) { veille.observe(corps, { attributes: true, attributeFilter: ['class'] }); if (document.readyState === 'complete') bientot(); else addEventListener('load', bientot); }
