/* Page écoles : l'école en 3D, chargée après la page. L'image fixe reste si la 3D n'est pas possible. */
const h = document.getElementById('ec-s');
async function charge() {
  if (navigator.connection && navigator.connection.saveData) return;
  try {
    const g = document.createElement('canvas').getContext('webgl2'); if (!g) return;
    const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    await (await import('./quartier-3d.js?v=1')).creer(h, { scene: 'ecole', perdu() { h.classList.remove('pret'); } });
    requestAnimationFrame(() => h.classList.add('pret'));
  } catch (e) { /* image fixe */ }
}
const go = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(charge, { timeout: 1500 });
if (h) { if (document.readyState === 'complete') go(); else addEventListener('load', go); }
