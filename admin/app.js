/* TissaWeb Admin — appli de gestion reliée à Supabase.
   Tout est chargé en mémoire (petit volume), puis mis à jour à chaque action
   et en temps réel pour les nouvelles demandes du site. */
(function () {
"use strict";

/* ================= utilitaires ================= */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function eur(n) { n = Math.round((+n || 0) * 100) / 100; const neg = n < 0; n = Math.abs(n); const p = n.toFixed(2).split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, " "); return (neg ? "-" : "") + p[0] + "," + p[1] + " €"; }
const eur0 = (n) => eur(n).replace(",00 €", " €");
function iso(d) { d = d || new Date(); const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
const today = () => iso(new Date());
function addDays(s, n) { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + (+n || 0)); return iso(d); }
function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function frDate(s) { if (!s) return ""; const d = new Date(String(s).slice(0, 10) + "T12:00:00"); return d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear(); }
function sDate(s) { if (!s) return ""; const p = String(s).slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
function ago(ts) { const m = Math.round((Date.now() - new Date(ts).getTime()) / 60000); if (m < 1) return "à l'instant"; if (m < 60) return "il y a " + m + " min"; const h = Math.round(m / 60); if (h < 24) return "il y a " + h + " h"; return "le " + sDate(ts); }
function toast(t, ms) { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (el.hidden = true), ms || 2600); }
const monthKey = (d) => iso(d || new Date()).slice(0, 7);
function copy(txt, el) { try { navigator.clipboard.writeText(txt).then(() => toast("Copié"), () => fallbackCopy(el)); } catch (e) { fallbackCopy(el); } }
function fallbackCopy(el) { if (!el) return; const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Texte sélectionné : copie-le"); }
const mailto = (to, sub, body) => "mailto:" + encodeURIComponent(to || "") + "?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);

/* ================= état ================= */
const TABLES = ["demandes", "clients", "prospects", "pieces", "projets", "abonnements", "journal", "messages"];
const VAPID_PUBLIC = "BBd2CAw93yLsDm4146CkDdM-THfBBAN6JlXxJYMbEnhYZbtUieKxtIJyuDgCsjLD-ckPuifNBormBdf03bSiQcg";
const D = { demandes: [], clients: [], prospects: [], pieces: [], projets: [], abonnements: [], journal: [], messages: [], notes: [], rdv: [], pub: null, equipe: [], config: null };
const S = { me: null, who: "tous", view: "accueil", param: null };
let sb = null;
const DEF_CFG = {
  emetteurs: {
    hugo: { nom: "Hugo Thirion", siret: "13178802800010", adresse: "8 rue Docteur Parizot\n21000 Dijon", email: "contact@tissaweb.fr", tel: "06 40 38 50 45", iban: "", bic: "", lien: "", acre: true, periodicite: "trimestrielle" },
    lucas: { nom: "Lucas Paris", siret: "131829095", adresse: "6 rue Catherine Sauvage\n21800 Chevigny-Saint-Sauveur", email: "contact@tissaweb.fr", tel: "06 63 18 96 15", iban: "", bic: "", lien: "", acre: true, periodicite: "trimestrielle" }
  },
  validite: 30, delai: 15, acompte: 50, relance_prospect: 5
};
const cfg = () => Object.assign({}, DEF_CFG, (D.config && D.config.data) || {});
const em = (k) => Object.assign({}, DEF_CFG.emetteurs[k] || DEF_CFG.emetteurs.hugo, (cfg().emetteurs || {})[k] || {});
const first = (k) => em(k).nom.split(" ")[0];
const isAvis = (d) => d && d.offre === "avis";
const dems = () => D.demandes.filter((d) => !isAvis(d));
const byId = (t, id) => D[t].find((x) => x.id === id) || null;
const client = (id) => byId("clients", id);
const cname = (id) => { const c = client(id); return c ? c.entreprise || c.nom || "Client" : "Client supprimé"; };
const mine = (x) => S.who === "tous" || !x.emetteur || x.emetteur === S.who;
const idLab = (v) => { const d = String(v || "").replace(/\D/g, ""); return d.length === 9 ? "SIREN" : "SIRET"; };
const idVal = (v) => { const d = String(v || "").replace(/\D/g, ""); return d.length === 9 ? d.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : d.length === 14 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{5})/, "$1 $2 $3 $4") : v; };
const total = (p) => (p.lignes || []).reduce((a, l) => a + (+l.qte || 0) * (+l.pu || 0), 0);
const rate = (k) => (em(k).acre ? 19.2 : 25.6);

const QUICK = [
  { l: "Essentiel 450 €", d: "Site vitrine Essentiel : site d'une page sur-mesure, adapté mobile, bouton d'appel, formulaire de contact, optimisation Google de base, mise en ligne", p: 450 },
  { l: "Professionnel 850 €", d: "Site vitrine Professionnel : jusqu'à 5 pages sur-mesure, galerie photos, avis, plan d'accès, formulaire de devis, référencement local, fiche Google Business", p: 850 },
  { l: "Remise lancement −30 %", d: "Remise offre de lancement (-30 %) : réservée à nos 5 premiers clients", p: "remise" },
  { l: "Maintenance 30 €/mois", d: "Maintenance mensuelle : hébergement, sécurité, sauvegardes et modifications", p: 30 },
  { l: "Nom de domaine 1 an", d: "Nom de domaine (1 an), enregistré au nom du client", p: 10 },
  { l: "Logo", d: "Création de logo et identité visuelle simple", p: 150 }
];
const ETAPES = ["Acompte reçu", "Infos et photos reçues", "Maquette envoyée", "Retours du client intégrés", "Nom de domaine acheté", "Site mis en ligne", "Fiche Google configurée", "Solde payé"];

/* ================= base de données ================= */
function dbErr(e) { console.error(e); toast(e && e.message ? "Erreur : " + e.message : "Erreur d'enregistrement"); throw e; }
// Supabase ne renvoie jamais plus de 1 000 lignes par requête : on charge par paquets de 1 000 (prospects : plus de 10 000)
async function loadTable(t, max = 50000) {
  const out = [];
  for (let from = 0; from < max; from += 1000) {
    const r = await sb.from(t).select("*").order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, from + 999);
    if (r.error) return r;
    out.push(...(r.data || []));
    if (!r.data || r.data.length < 1000) break;
  }
  return { data: out, error: null };
}
async function loadAll() {
  const res = await Promise.all(TABLES.map((t) => loadTable(t)));
  res.forEach((r, i) => { if (r.error) throw r.error; D[TABLES[i]] = r.data || []; });
  const c = await sb.from("config").select("*").eq("id", "main").maybeSingle();
  D.config = c.data || { id: "main", data: DEF_CFG };
  const eq = await sb.from("equipe").select("*");
  D.equipe = eq.data || [];
  try { await loadExtras(); } catch (e) { console.warn(e); S.needSql4 = true; }
  S._idx = S._convs = null;
}
async function ins(t, row) { const { data, error } = await sb.from(t).insert(row).select().single(); if (error) dbErr(error); D[t].unshift(data); S._idx = S._convs = null; return data; }
async function upd(t, id, patch) {
  if (t === "pieces") patch.updated_at = new Date().toISOString();
  const { data, error } = await sb.from(t).update(patch).eq("id", id).select().single(); if (error) dbErr(error);
  const i = D[t].findIndex((x) => x.id === id); if (i >= 0) D[t][i] = data; S._idx = S._convs = null; return data;
}
async function del(t, id) { const { error } = await sb.from(t).delete().eq("id", id); if (error) dbErr(error); D[t] = D[t].filter((x) => x.id !== id); S._idx = S._convs = null; }
async function saveCfg(data) { const { data: r, error } = await sb.from("config").upsert({ id: "main", data }).select().single(); if (error) dbErr(error); D.config = r; }
async function log(type, texte, ids) { try { await ins("journal", Object.assign({ type, texte, auteur: S.me ? S.me.nom.split(" ")[0] : "" }, ids || {})); } catch (e) {} }

/* ================= statuts ================= */
function pState(p) {
  const t = today();
  if (p.type === "devis") {
    if (p.statut === "envoye" && p.date && addDays(p.date, cfg().validite) < t) return { k: "expire", l: "Expiré", c: "warn" };
    return ({ brouillon: { k: "brouillon", l: "Brouillon", c: "" }, envoye: { k: "envoye", l: "Envoyé", c: "info" }, accepte: { k: "accepte", l: "Accepté", c: "ok" }, refuse: { k: "refuse", l: "Refusé", c: "bad" } })[p.statut] || { k: p.statut, l: p.statut, c: "" };
  }
  if (p.statut === "payee") return { k: "payee", l: "Payée", c: "ok" };
  if (p.statut === "envoye" && p.echeance && p.echeance < t) return { k: "retard", l: "En retard", c: "bad" };
  if (p.statut === "envoye") return { k: "envoye", l: "Envoyée", c: "info" };
  if (p.statut === "annulee") return { k: "annulee", l: "Annulée", c: "" };
  return { k: "brouillon", l: "Brouillon", c: "" };
}
const chip = (p) => { const s = pState(p); return `<span class="chip ${s.c}">${s.l}</span>`; };
const kindLabel = (p) => p.type === "devis" ? "Devis" : ({ acompte: "Facture d'acompte", solde: "Facture de solde", abonnement: "Facture de maintenance" })[p.kind] || "Facture";
const PSTAT = { a_contacter: ["À contacter", ""], contacte: ["Contacté", "info"], interesse: ["Intéressé", "ok"], pas_interesse: ["Pas intéressé", "bad"], client: ["Devenu client", "ok"] };
function prState(p) {
  if (p.statut === "contacte" && p.prochaine_action && p.prochaine_action <= today()) return ["À relancer", "warn"];
  return PSTAT[p.statut] || [p.statut, ""];
}
const DSTAT = { nouvelle: ["Nouvelle", "info"], repondu: ["Répondu", ""], convertie: ["Devis créé", "ok"], archivee: ["Archivée", ""], spam: ["Spam", "bad"] };
function nextNumber(type, emetteur, date) {
  const y = (date || today()).slice(0, 4), pre = (type === "devis" ? "D" : "F") + (emetteur === "lucas" ? "L" : "H") + "-" + y + "-";
  let max = 0; D.pieces.forEach((p) => { if (p.numero && p.numero.indexOf(pre) === 0) { const n = parseInt(p.numero.slice(pre.length), 10); if (n > max) max = n; } });
  return pre + String(max + 1).padStart(3, "0");
}
async function insPiece(row) {
  for (let i = 0; i < 3; i++) {
    row.numero = nextNumber(row.type, row.emetteur, row.date);
    const { data, error } = await sb.from("pieces").insert(row).select().single();
    if (!error) { D.pieces.unshift(data); return data; }
    if (error.code === "23505") { const r = await sb.from("pieces").select("*"); if (r.data) D.pieces = r.data; continue; }
    dbErr(error);
  }
  dbErr({ message: "numérotation impossible, réessaie" });
}

/* ================= automatisations ================= */
async function devisAccepte(p) {
  await upd("pieces", p.id, { statut: "accepte" });
  await log("devis", `Devis ${p.numero} accepté (${eur(total(p))})`, { client_id: p.client_id });
  // 1. projet créé automatiquement
  let pj = D.projets.find((x) => x.devis_id === p.id);
  if (!pj) {
    const pro = (p.lignes || []).some((l) => /Professionnel/.test(l.desc));
    pj = await ins("projets", { client_id: p.client_id, devis_id: p.id, emetteur: p.emetteur, titre: "Site " + cname(p.client_id), date_debut: today(), date_prevue: addDays(today(), pro ? 10 : 7), etapes: ETAPES.map((t) => ({ t, done: false, date: null })) });
  }
  // 2. facture d'acompte préparée automatiquement
  let fa = D.pieces.find((f) => f.devis_id === p.id);
  if (!fa && cfg().acompte > 0) fa = await makeInvoice(p, "acompte", pj.id);
  toast("Projet créé et facture d'acompte prête à envoyer");
  return fa;
}
async function makeInvoice(d, kind, projetId) {
  const date = today(), t = total(d), pct = cfg().acompte; let lignes;
  if (kind === "acompte") lignes = [{ desc: `Acompte de ${pct} % sur le devis ${d.numero} : ${(d.lignes[0] ? d.lignes[0].desc.split(":")[0] : "prestation")}`, qte: 1, pu: Math.round(t * pct) / 100 }];
  else if (kind === "solde") { lignes = d.lignes.slice(); D.pieces.filter((f) => f.devis_id === d.id && f.kind === "acompte" && f.statut !== "annulee").forEach((f) => lignes.push({ desc: `Acompte déjà facturé (${f.numero})`, qte: 1, pu: -total(f) })); }
  else lignes = d.lignes.slice();
  const pj = projetId || (D.projets.find((x) => x.devis_id === d.id) || {}).id || null;
  const f = await insPiece({ type: "facture", kind, emetteur: d.emetteur, client_id: d.client_id, date, echeance: addDays(date, kind === "acompte" ? 0 : cfg().delai), lignes, note: d.note || "", devis_id: d.id, devis_ref: d.numero, projet_id: pj, statut: "brouillon" });
  await log("facture", `${kindLabel(f)} ${f.numero} préparée (${eur(total(f))})`, { client_id: d.client_id });
  return f;
}
async function facturePayee(f, date, moyen) {
  await upd("pieces", f.id, { statut: "payee", paye_le: date, moyen });
  await log("paiement", `Paiement reçu : ${f.numero}, ${eur(total(f))} (${moyen})`, { client_id: f.client_id });
  const pj = f.projet_id ? byId("projets", f.projet_id) : D.projets.find((x) => f.devis_id && x.devis_id === f.devis_id);
  if (pj) {
    const etapes = (pj.etapes || []).map((e) => Object.assign({}, e));
    const mark = (name) => { const e = etapes.find((x) => x.t === name); if (e && !e.done) { e.done = true; e.date = date; } };
    if (f.kind === "acompte") mark("Acompte reçu");
    if (f.kind === "solde" || f.kind === "totale") { mark("Solde payé"); }
    const patch = { etapes };
    if ((f.kind === "solde" || f.kind === "totale")) { patch.statut = "termine"; patch.date_livraison = patch.date_livraison || date; }
    await upd("projets", pj.id, patch);
  }
}
async function etapeCochee(pj, idx, done) {
  const etapes = (pj.etapes || []).map((e) => Object.assign({}, e));
  etapes[idx].done = done; etapes[idx].date = done ? today() : null;
  const patch = { etapes };
  if (etapes[idx].t === "Site mis en ligne" && done) patch.date_livraison = today();
  await upd("projets", pj.id, patch);
  if (done) await log("projet", `${pj.titre} : ${etapes[idx].t}`, { client_id: pj.client_id });
  // mise en ligne cochée : facture de solde préparée automatiquement
  if (done && etapes[idx].t === "Site mis en ligne" && pj.devis_id) {
    const d = byId("pieces", pj.devis_id);
    const has = D.pieces.some((f) => f.devis_id === pj.devis_id && (f.kind === "solde" || f.kind === "totale") && f.statut !== "annulee");
    if (d && !has) { await makeInvoice(d, D.pieces.some((f) => f.devis_id === d.id && f.kind === "acompte") ? "solde" : "totale", pj.id); toast("Site en ligne : facture de solde prête à envoyer"); }
  }
}
async function abonnementsDuMois() {
  const mk = monthKey(), created = [];
  for (const a of D.abonnements) {
    if (!a.actif || (a.debut && a.debut.slice(0, 7) > mk) || a.dernier_mois === mk) continue;
    if (D.pieces.some((p) => p.abonnement_id === a.id && p.periode === mk)) { await upd("abonnements", a.id, { dernier_mois: mk }); continue; }
    const date = today(), m = new Date();
    const f = await insPiece({ type: "facture", kind: "abonnement", emetteur: a.emetteur, client_id: a.client_id, date, echeance: addDays(date, cfg().delai), lignes: [{ desc: `${a.libelle} – ${MOIS[m.getMonth()]} ${m.getFullYear()}`, qte: 1, pu: +a.montant }], abonnement_id: a.id, periode: mk, statut: "brouillon" });
    await upd("abonnements", a.id, { dernier_mois: mk });
    created.push(f);
  }
  if (created.length) toast(created.length + " facture(s) de maintenance préparée(s) pour ce mois");
}
async function demandeVersDevis(dm) {
  let c = D.clients.find((x) => x.email && dm.email && x.email.toLowerCase() === dm.email.toLowerCase());
  if (!c) c = await ins("clients", { nom: dm.nom, email: dm.email, tel: dm.telephone || "", activite: dm.activite || "", source: "Site tissaweb.fr" });
  const lignes = [], o = (dm.offre || "").toLowerCase();
  if (/essentiel|lancement/.test(o)) lignes.push({ desc: QUICK[0].d, qte: 1, pu: 450 });
  if (/professionnel/.test(o)) lignes.push({ desc: QUICK[1].d, qte: 1, pu: 850 });
  if (/lancement/.test(o)) lignes.push({ desc: QUICK[2].d, qte: 1, pu: -135 });
  const emk = S.me ? S.me.emetteur : "hugo";
  const p = await insPiece({ type: "devis", emetteur: emk, client_id: c.id, date: today(), lignes, statut: "brouillon", demande: [dm.activite, dm.message].filter(Boolean).join(" · ") });
  await upd("demandes", dm.id, { statut: "convertie", client_id: c.id, traite_par: S.me ? S.me.nom : "" });
  await log("demande", `Demande reçue du site, devis ${p.numero} créé`, { client_id: c.id });
  return p;
}
async function prospectVersClient(pr) {
  let c = pr.client_id ? client(pr.client_id) : null;
  if (!c) c = await ins("clients", { entreprise: pr.entreprise, email: pr.email || "", tel: pr.tel || "", adresse: pr.adresse || "", activite: pr.activite || "", source: "Prospection", notes: pr.notes || "" });
  await upd("prospects", pr.id, { statut: "client", client_id: c.id });
  await log("prospect", `${pr.entreprise} devient client`, { client_id: c.id, prospect_id: pr.id });
  return c;
}

/* ================= mails ================= */
// La signature pro (logo, nom complet, coordonnées) est ajoutée automatiquement à l'envoi par la fonction serveur
function sig() { return "\n\nBien à vous,"; }
function mailPiece(p, kind) {
  const c = client(p.client_id) || {}, e = em(p.emetteur), hello = "Bonjour" + (c.nom ? " " + c.nom : "") + ",";
  if (kind === "relance") return { to: c.email, sub: "Rappel – facture " + p.numero, body: `${hello}\n\nSauf erreur de notre part, la facture ${p.numero} de ${eur(total(p))}, arrivée à échéance le ${frDate(p.echeance)}, n'a pas encore été réglée.\n\nVous la trouverez à nouveau en pièce jointe. Si le paiement est déjà parti, merci de ne pas tenir compte de ce message.${e.iban ? "\n\nIBAN : " + e.iban : ""}${e.lien ? "\nPaiement par carte : " + e.lien : ""}${sig(p.emetteur)}` };
  if (kind === "merci") return { to: c.email, sub: "Paiement bien reçu – " + p.numero, body: `${hello}\n\nNous avons bien reçu votre paiement de ${eur(total(p))} pour la facture ${p.numero}. Merci !${p.kind === "acompte" ? "\n\nOn lance la création de votre site. Pour avancer vite, envoyez-nous si possible votre logo, quelques photos et vos horaires." : ""}${sig(p.emetteur)}` };
  if (p.type === "devis") return { to: c.email, sub: "Votre devis TissaWeb – " + p.numero, body: `${hello}\n\nComme convenu, voici votre devis ${p.numero} d'un montant de ${eur(total(p))} (prix fixe, sans TVA).\n\nPour valider, il suffit de nous le renvoyer signé ou de répondre « Bon pour accord » à ce mail. Nous vous envoyons alors la facture d'acompte de ${cfg().acompte} % et nous démarrons.\n\nLe devis est valable jusqu'au ${frDate(addDays(p.date, cfg().validite))}. Nos conditions générales de vente et le formulaire de rétractation sont joints au devis (aussi sur tissaweb.fr/cgv.html).\n\nSi vous êtes un particulier ou une entreprise de 5 salariés au plus et que vous souhaitez que l'on démarre tout de suite, sans attendre la fin du délai de rétractation de 14 jours, cochez simplement les cases prévues sur le devis.${sig(p.emetteur)}` };
  return { to: c.email, sub: kindLabel(p) + " " + p.numero + " – TissaWeb", body: `${hello}\n\nVous trouverez ci-joint la ${kindLabel(p).toLowerCase()} ${p.numero} d'un montant de ${eur(total(p))}, à régler ${p.echeance && p.echeance > p.date ? "avant le " + frDate(p.echeance) : "à réception"}.${e.iban ? `\n\nPar virement : IBAN ${e.iban}${e.bic ? " · BIC " + e.bic : ""}\nRéférence à indiquer : ${p.numero}` : ""}${e.lien ? "\nOu par carte : " + e.lien : ""}${sig(p.emetteur)}` };
}
const PMODELES = [
  ["auto", "Automatique (selon l'avancement)"],
  ["premier", "1er contact"],
  ["relance1", "Relance (après 5 jours)"],
  ["relance2", "Dernière relance"],
  ["maquette", "Proposer une maquette gratuite"],
  ["apres_echange", "Après un appel ou une visite"],
];
function sigEquipe() { return "\n\nBien à vous,"; }
const STOPLINE = "\n\nSi vous ne souhaitez plus recevoir de message de notre part, répondez simplement « STOP ».";
function mailProspect(pr, kind) {
  const n = pr.nb_contacts || 0, me = S.me ? S.me.nom.split(" ")[0] : "Hugo";
  const metier = (pr.activite || "").toLowerCase(), avis = pr.notes && /avis/.test(pr.notes) ? "vos très bons avis sur Google" : "votre activité";
  const accroche = pr.angle ? pr.angle.replace(/\.$/, "") : "";
  const direct = /\b(vous|votre|vos)\b/i.test(pr.angle || "");
  const exemple = /boulang|pâtiss/.test(metier) ? "notre site de démonstration pour une boulangerie" : /barb|coiff/.test(metier) ? "notre démo pour un barbier, avec la prise de rendez-vous" : /plomb|électri|artisan|garage/.test(metier) ? "notre démo pour un artisan, avec le bouton d'appel et la demande de devis" : "nos sites de démonstration";
  if (kind === "auto") kind = n === 0 ? "premier" : n === 1 ? "relance1" : "relance2";
  const apercu = window.TWEssai ? `\n\nJ'ai préparé un aperçu de ce que pourrait être le site de ${pr.entreprise}, à votre nom : ${TWEssai.lien(pr.entreprise, (S.pvm && S.pvm[pr.id]) || TWEssai.metier(pr.activite))}` : "";
  const M = {
    premier: direct ? [`${pr.entreprise} – votre site internet`, `Bonjour,\n\nJe m'appelle ${me}, je crée des sites internet pour les commerces et artisans de Dijon avec mon associé, chez TissaWeb.\n\n${pr.angle.trim()}${apercu}\n\nNos sites sont livrés en 7 jours, à prix fixe : à partir de 315 € au lieu de 450 € (-30 % pour nos 5 premiers clients). Vous pouvez voir ${exemple} sur tissaweb.fr.\n\nSeriez-vous d'accord pour que je vous montre à quoi pourrait ressembler le vôtre ? C'est gratuit et sans engagement.${sigEquipe()}${STOPLINE}`] : [`Un site internet pour ${pr.entreprise} ?`, `Bonjour,\n\nJe m'appelle ${me}, je crée des sites internet pour les commerces et artisans de Dijon avec mon associé, chez TissaWeb.\n\nEn cherchant ${pr.entreprise} sur Google, j'ai vu ${avis}, mais pas de site pour présenter ce que vous faites.${accroche ? "\n\nPar exemple : " + accroche.charAt(0).toLowerCase() + accroche.slice(1) + "." : ""}${apercu}\n\nNos sites sont livrés en 7 jours, à prix fixe : à partir de 315 € au lieu de 450 € (-30 % pour nos 5 premiers clients). Vous pouvez voir ${exemple} sur tissaweb.fr.\n\nSeriez-vous d'accord pour que je vous montre à quoi ressemblerait le vôtre ? C'est gratuit et sans engagement.${sigEquipe()}${STOPLINE}`],
    relance1: [`${pr.entreprise} – petite relance`, `Bonjour,\n\nJe me permets de revenir vers vous suite à mon message de la semaine dernière au sujet d'un site internet pour ${pr.entreprise}.\n\nJe peux vous montrer en 5 minutes à quoi ressemblerait votre site, sans engagement. Des exemples sont visibles sur tissaweb.fr.\n\nUn simple « oui » en réponse suffit, et je vous envoie une proposition.${sigEquipe()}${STOPLINE}`],
    relance2: [`Dernier message – ${pr.entreprise}`, `Bonjour,\n\nC'est mon dernier message, promis : je ne voudrais pas vous déranger.\n\nSi un jour vous souhaitez un site pour ${pr.entreprise} (horaires, photos, contact, avis Google réunis au même endroit), vous pouvez me répondre à tout moment, même dans plusieurs mois. L'offre de lancement à -30 % reste valable pour nos 5 premiers clients.\n\nBonne continuation !${sigEquipe()}`],
    maquette: [`Une maquette gratuite pour ${pr.entreprise}`, `Bonjour,\n\nPour vous rendre les choses concrètes, je vous propose de préparer gratuitement une maquette de la page d'accueil de ${pr.entreprise}, avec vos vraies informations (horaires, adresse, avis).\n\nVous la regardez, et si elle ne vous plaît pas, vous ne nous devez rien. Ça vous tente ?\n\nIl me suffit de votre accord en réponse à ce mail.${sigEquipe()}${STOPLINE}`],
    apres_echange: [`Suite à notre échange – ${pr.entreprise}`, `Bonjour,\n\nMerci pour le temps que vous m'avez accordé.\n\nComme convenu, voici en résumé ce que nous vous proposons pour ${pr.entreprise} :\n- un site clair et rapide, parfait sur téléphone ;\n- vos horaires, vos services, vos photos et vos avis Google ;\n- un bouton pour vous appeler ou vous écrire en un geste ;\n- la mise en ligne et le référencement local inclus.\n\nLe tout livré en 7 jours, à prix fixe. Je vous envoie le devis détaillé dès votre accord.${sigEquipe()}`],
  };
  const r = M[kind] || M.premier;
  return { to: pr.email, sub: r[0], body: r[1], kind };
}
function mailDemande(dm) {
  return { to: dm.email, sub: "Votre demande de site – TissaWeb", body: `Bonjour ${dm.nom},\n\nMerci pour votre demande sur tissaweb.fr !${dm.activite ? `\n\nPour votre activité (${dm.activite.toLowerCase()}), ` : "\n\n"}nous vous proposons ${/professionnel/i.test(dm.offre || "") ? "notre offre Professionnel (jusqu'à 5 pages)" : /essentiel|lancement/i.test(dm.offre || "") ? "notre offre Essentiel (site d'une page)" : "un site adapté à vos besoins"}. Vous trouverez notre devis en pièce jointe.\n\nPour bien le personnaliser, pouvez-vous nous dire en deux mots ce que vous aimeriez mettre en avant (services, horaires, photos, prise de rendez-vous…) ?\n\nOn peut aussi s'appeler 10 minutes si c'est plus simple.${sig()}` };
}
function mailBlock(m, ctx) {
  S.mailCtx = Object.assign({}, ctx || {}, { m });
  return `<div class="card"><h2>Mail prêt à envoyer</h2>
  <p class="note" style="margin:-6px 0 10px">À : <b>${esc(m.to || "adresse à compléter")}</b><br>Objet : <b>${esc(m.sub)}</b></p>
  <div class="mailbox" id="mailBody">${esc(m.body)}</div>
  <div class="actions" style="margin-top:10px">${m.to ? `<button class="btn primary" type="button" data-compose>${ctx && ctx.kind === "piece" ? "Envoyer avec le PDF" : "Envoyer depuis l'appli"}</button><a class="btn ghost" href="${esc(mailto(m.to, m.sub, m.body))}">Ouvrir dans ma boîte mail</a>` : ""}<button class="btn ghost" type="button" data-copy="body">Copier le message</button></div></div>`;
}

/* ================= rendu commun ================= */
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
S.fold = {}; S.drafts = {}; S.composers = {};
const phone = () => matchMedia("(max-width:900px)").matches;
const TITLES = { accueil: "Aujourd'hui", messages: "Mails", prospects: "Prospects", demandes: "Demandes du site", agenda: "Agenda", clients: "Clients", client: "Client", pieces: "Devis et factures", projets: "Sites en cours", abonnements: "Maintenance", urssaf: "URSSAF", notes: "Notes", avis: "Avis reçus", stats: "Visites du site", perfs: "Pubs et réseaux", ecoles: "TissAlternance", reglages: "Réglages" };
/* clavier du téléphone : on mesure sa hauteur pour garder la zone de saisie et les boutons juste au-dessus */
if (window.visualViewport) {
  const vv = window.visualViewport, kb = () => { const k = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)), on = k > 80; document.documentElement.style.setProperty("--kb", (on ? k : 0) + "px"); document.body.classList.toggle("kb", on); };
  vv.addEventListener("resize", kb); vv.addEventListener("scroll", kb);
}
function setBadges() {
  S._idx = null; S._convs = null;
  const n = dems().filter((d) => d.statut === "nouvelle").length; $("bDem").textContent = n; $("bDem").hidden = !n;
  const na = D.demandes.filter((d) => isAvis(d) && d.statut === "nouvelle").length; if ($("bAvis")) { $("bAvis").textContent = na; $("bAvis").hidden = !na; }
  const r = D.prospects.filter((p) => !isEcole(p) && prState(p)[0] === "À relancer").length; $("bPro").textContent = r; $("bPro").hidden = !r; const ie = D.prospects.filter((p) => isEcole(p) && p.statut === "interesse").length; if ($("bEco")) { $("bEco").textContent = ie; $("bEco").hidden = !ie; }
  const f = D.pieces.filter((p) => mine(p) && (pState(p).k === "retard" || (p.type === "facture" && p.statut === "brouillon"))).length; $("bFac").textContent = f; $("bFac").hidden = !f;
  const u = unread(); $("bMsg").textContent = u; $("bMsg").hidden = !u;
  document.title = (n + u ? `(${n + u}) ` : "") + "TissaWeb Admin";
  extraBadges();
  document.querySelectorAll("[data-badge]").forEach((b) => { const s = $(b.dataset.badge); if (s) { b.textContent = s.textContent; b.hidden = s.hidden; } });
}
function closeMenu() { $("side").classList.remove("open"); $("scrim").hidden = true; $("menuBtn").setAttribute("aria-expanded", "false"); }
function route() {
  const h = (location.hash || "#accueil").slice(1).split("/");
  const was = S.view + "/" + (S.param || "");
  // on quitte les Réglages avec des changements : on les enregistre plutôt que de les perdre
  if (S.view === "reglages" && S.setDirty && $("saveCfg") && (location.hash || "#accueil").slice(1).split("/")[0] !== "reglages") saveSettings(true).catch(() => {});
  if (S.view === "reglages" && !S.setDirty) S.tplEdit = null;
  if (S.view === "messages" && !S.param) S.mlY = window.scrollY;
  S.view = h[0] || "accueil"; S.param = null;
  if (h[1]) { try { S.param = decodeURIComponent(h.slice(1).join("/")); } catch (e) { S.param = h[1]; } }
  S._moved = was !== S.view + "/" + (S.param || ""); if (S._moved) S.replying = false;
  const cur = S.view === "client" ? "clients" : S.view;
  document.querySelectorAll("#nav a, #tabbar a").forEach((a) => { if (a.dataset.v === cur) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  closeMenu();
  render();
}
/* garde le curseur et la position de défilement quand l'écran se redessine */
function keepUi(root) {
  const a = document.activeElement, on = a && root.contains(a) && (a.id || a.dataset.fk);
  let sel = null; if (on) { sel = { id: a.id, fk: a.dataset.fk }; try { sel.s = a.selectionStart; sel.e = a.selectionEnd; } catch (e) {} }
  const sc = {}; root.querySelectorAll("[data-sc]").forEach((x) => (sc[x.dataset.sc] = x.scrollTop));
  return () => {
    root.querySelectorAll("[data-sc]").forEach((x) => { if (sc[x.dataset.sc]) x.scrollTop = sc[x.dataset.sc]; });
    if (!sel) return;
    const n = sel.id ? $(sel.id) : Array.from(root.querySelectorAll("[data-fk]")).find((x) => x.dataset.fk === sel.fk);
    if (n && root.contains(n)) { try { n.focus({ preventScroll: true }); if (sel.s != null) n.setSelectionRange(sel.s, sel.e); } catch (e) {} }
  };
}
function render() {
  setBadges();
  const name = VIEWS[S.view] ? S.view : "accueil", v = VIEWS[name];
  const el = $("view"), changed = S._lastView !== S.view; S._lastView = S.view;
  const moved = S._moved; S._moved = false;
  const back = keepUi(el);
  el.dataset.view = document.body.dataset.view = name; el.dataset.sub = document.body.dataset.sub = S.param ? "1" : "0";
  document.body.dataset.reply = S.replying && name === "messages" && S.param ? "1" : "0";
  $("topTitle").textContent = name === "messages" && S.msgArch ? "Archives" : TITLES[name] || "";
  // sur téléphone c'est toute la page qui défile : on garde la hauteur le temps de redessiner, sinon la lecture saute
  const y0 = window.scrollY; el.style.minHeight = el.offsetHeight + "px";
  el.innerHTML = v();
  el.style.minHeight = "";
  back();
  if (!moved && Math.abs(window.scrollY - y0) > 1) window.scrollTo(0, y0);
  if (changed) { el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); }
  if (moved) window.scrollTo(0, name === "messages" && !S.param ? S.mlY || 0 : 0);
  if (S.after) { const f = S.after; S.after = null; f(); }
}
/* blocs repliables : on retient ce qui est ouvert pour ne pas le refermer au prochain rafraîchissement */
document.addEventListener("toggle", (e) => { const d = e.target; if (d && d.dataset && d.dataset.fold) S.fold[d.dataset.fold] = d.open; }, true);
const foldOpen = (k, def) => (S.fold[k] == null ? !!def : S.fold[k]) ? " open" : "";
/* raccourcis de l'accueil : ouvrir une page avec le bon filtre déjà choisi */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-preset]"); if (!b) return;
  const [k, v] = b.dataset.preset.split(":");
  if (k === "pro") { S.fPro = v; S.proMode = "liste"; S.qPro = ""; S.proMax = 100; }
  if (k === "pie") { S.fType = v === "retard" ? "facture" : ""; S.fStat = v; S.qPie = ""; }
  if (k === "msg") { S.msgCat = v; S.msgArch = false; S.msgScope = ""; S.qMsg = ""; }
});
/* bouton « Nouveau » : tout ce qu'on peut créer, au même endroit */
function sheetCreate() {
  const b = (attr, icon, t, s) => `<button class="pick" type="button" ${attr}>${ic(icon)}<span><b>${t}</b><small>${s}</small></span></button>`;
  openSheet("Nouveau", () => `<div class="picks">
    ${b("data-compose-new", "mail", "Écrire un mail", "À un client, un prospect ou n'importe qui")}
    ${b('data-new="devis"', "file", "Créer un devis", "La facture d'acompte se prépare ensuite toute seule")}
    ${b("data-newprospect", "prospect", "Ajouter un prospect", "Un commerce à démarcher")}
    ${b("data-newclient", "users", "Ajouter un client", "Quelqu'un qui a déjà dit oui")}
    ${b("data-rdvnew", "cal", "Planifier un rendez-vous", "Appel, visite en boutique, rendez-vous")}
    <a class="pick" href="#notes" data-close>${ic("pen")}<span><b>Écrire une note</b><small>Bloc-notes partagé avec l'équipe</small></span></a>
  </div>`);
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-create]")) sheetCreate(); if (e.target.id === "scrim") closeMenu(); });

/* ---------- Aperçu du futur site du prospect (même générateur que tissaweb.fr) ---------- */
S.pvm = S.pvm || {};
function pvMetier(p) { return S.pvm[p.id] || (window.TWEssai ? TWEssai.metier(p.activite) : "boutique"); }
function pvBlock(p) {
  if (!window.TWEssai) return "";
  const m = pvMetier(p), lien = TWEssai.lien(p.entreprise, m), tel = (p.tel || "").replace(/[^\d+]/g, "");
  const me = S.me ? S.me.nom.split(" ")[0] : "Hugo";
  const sms = `Bonjour, c'est ${me} de TissaWeb (Dijon). J'ai préparé un aperçu du site que pourrait avoir ${p.entreprise} : ${lien} Je peux vous le faire en 7 jours. Bonne journée !`;
  return `<section class="pv">
    <div class="pv-stage"><div class="pv-browser"><div class="pv-bar"><i></i><i></i><i></i><span>${esc(TWEssai.slug(p.entreprise))}.fr</span></div><div class="pv-screen"><div data-pv="${p.id}" data-pvm="${m}" data-pvn="${esc(p.entreprise)}"></div></div></div>
      <div class="pv-phone"><div class="pv-screen"><div data-pv="${p.id}" data-pvm="${m}" data-pvn="${esc(p.entreprise)}"></div></div></div></div>
    <div class="pv-side"><span class="eyebrow">Son futur site</span><h3>Montre-lui, il signe.</h3>
      <p class="note">Le prospect ouvre ce lien et voit son site à son nom sur tissaweb.fr, avec le bouton pour te demander un devis.</p>
      <div class="pv-ms">${Object.keys(TWEssai.T).map((k) => `<button type="button" class="${k === m ? "on" : ""}" data-pvset="${k}" data-id="${p.id}">${TWEssai.T[k].label}</button>`).join("")}</div>
      <div class="pv-act"><button class="btn pv-3d" type="button" data-pv3d="${p.id}">Voir la construction du site</button><button class="btn primary" type="button" data-pvcopy="${esc(lien)}">Copier son lien perso</button>${tel ? `<a class="btn" href="sms:${tel}?&body=${encodeURIComponent(sms)}">Envoyer par SMS</a>` : ""}<a class="btn ghost" href="${esc(lien)}" target="_blank" rel="noopener">Voir</a></div></div>
  </section>`;
}
function hydratePv(root) {
  if (!window.TWEssai || !root) return;
  root.querySelectorAll("[data-pv]").forEach((el) => TWEssai.render(el, el.dataset.pvm, el.dataset.pvn));
}
document.addEventListener("click", (ev) => {
  const b3 = ev.target.closest("[data-pv3d]");
  if (b3 && TWEssai.cinema) { const p = byId("prospects", b3.dataset.pv3d); const m = pvMetier(p), lien = TWEssai.lien(p.entreprise, m);
    return TWEssai.cinema({ nom: p.entreprise, metier: m, cta: { text: "Copier son lien perso", onClick: () => { (navigator.clipboard ? navigator.clipboard.writeText(lien) : Promise.reject()).then(() => toast("Lien copié : il verra la même construction sur tissaweb.fr"), () => prompt("Copie ce lien :", lien)); } } }); }
  const b = ev.target.closest("[data-pvset],[data-pvcopy]"); if (!b) return;
  if (b.dataset.pvset) { S.pvm[b.dataset.id] = b.dataset.pvset; return S.sheetRender && S.sheetRender(); }
  const url = b.dataset.pvcopy;
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast("Lien copié : colle-le dans un mail, un SMS ou un DM Insta"), () => prompt("Copie ce lien :", url));
});

/* ---------- Tableau des prospects (glisser-déposer) ---------- */
const COLS = [["a_contacter", "À contacter"], ["contacte", "Contactés"], ["interesse", "Intéressés"], ["client", "Clients"], ["pas_interesse", "Pas intéressés"]];
const isEcole = (p) => /tissalternance/i.test((p.activite || "") + " " + (p.notes || ""));
const proBase = () => D.prospects.filter((p) => (S.proScope === "ecoles" ? isEcole(p) : !isEcole(p)));
const proTitle = () => (S.proScope === "ecoles" ? "TissAlternance · écoles" : "Prospects");
const proActions = () => `<div class="actions"><div class="seg-light" role="group" aria-label="Affichage"><button type="button" data-promode="liste" aria-pressed="${S.proMode !== "tableau"}">Liste</button><button type="button" data-promode="tableau" aria-pressed="${S.proMode === "tableau"}">Tableau</button></div><button class="btn" type="button" data-bulk>${ic("send")}Envoi groupé</button><button class="btn primary" type="button" data-newprospect>${ic("plus")}Prospect</button></div>`;
function proBoard(q) {
  const MAX = 40, list = proBase().filter((p) => !q || (p.entreprise + " " + (p.activite || "") + " " + (p.adresse || "")).toLowerCase().includes(q));
  const card = (p) => { const s = prState(p); return `<article class="pc" draggable="true" data-prospect="${p.id}" data-drag="${p.id}"><b>${esc(p.entreprise)}</b><small>${esc(p.activite || "")}</small><div class="pc-f">${p.email ? `<span class="pc-t on">mail</span>` : `<span class="pc-t">pas de mail</span>`}${p.tel ? `<span class="pc-t on">tél</span>` : ""}${s[0] === "À relancer" ? `<span class="pc-t warn">à relancer</span>` : ""}${p.nb_contacts ? `<span class="pc-t">${p.nb_contacts} mail${p.nb_contacts > 1 ? "s" : ""}</span>` : ""}</div></article>`; };
  return `<div class="head"><div><h1>${proTitle()}</h1><p>Glisse une carte d'une colonne à l'autre pour changer son statut. Clique dessus pour ouvrir la fiche.</p></div>${proActions()}</div>
  <div class="filters"><input id="qPro" type="search" placeholder="Chercher un commerce, une activité, une ville" value="${esc(S.qPro || "")}"></div>
  <div class="board">${COLS.map(([k, label]) => { const items = list.filter((p) => p.statut === k).sort((a, b) => (a.priorite || 50) - (b.priorite || 50)); return `<section class="col" data-col="${k}"><header><span>${label}</span><b class="num">${items.length}</b></header><div class="col-body">${items.slice(0, MAX).map(card).join("") || `<p class="col-empty">Dépose une carte ici</p>`}${items.length > MAX ? `<p class="col-empty">+ ${items.length - MAX} autres : utilise la recherche ou l'affichage « Liste ».</p>` : ""}</div></section>`; }).join("")}</div>`;
}
document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-promode]"); if (!b) return; S.proMode = b.dataset.promode; S._lastView = null; render(); });
document.addEventListener("dragstart", (e) => { const c = e.target.closest && e.target.closest("[data-drag]"); if (!c) return; e.dataTransfer.setData("text/plain", c.dataset.drag); e.dataTransfer.effectAllowed = "move"; c.classList.add("dragging"); document.body.classList.add("is-dragging"); });
document.addEventListener("dragend", (e) => { document.querySelectorAll(".dragging,.col.over").forEach((x) => x.classList.remove("dragging", "over")); document.body.classList.remove("is-dragging"); });
document.addEventListener("dragover", (e) => { const col = e.target.closest && e.target.closest("[data-col]"); if (!col) return; e.preventDefault(); document.querySelectorAll(".col.over").forEach((x) => x !== col && x.classList.remove("over")); col.classList.add("over"); });
document.addEventListener("drop", async (e) => {
  const col = e.target.closest && e.target.closest("[data-col]"); if (!col) return; e.preventDefault();
  const id = e.dataTransfer.getData("text/plain"), p = byId("prospects", id), st = col.dataset.col; col.classList.remove("over");
  if (!p || p.statut === st) return;
  const patch = { statut: st }; if (st !== "contacte") patch.prochaine_action = null;
  const r = await upd("prospects", id, patch); await log("prospect", `${r.entreprise} : ${PSTAT[st][0].toLowerCase()}`, { prospect_id: id });
  S._lastView = null; render();
  if (st === "client") celebrate("Nouveau client : " + r.entreprise + " !"); else if (st === "interesse") celebrate(r.entreprise + " est intéressé !", true); else toast(`${r.entreprise} → ${PSTAT[st][0]}`);
});

/* ---------- Bonnes nouvelles : un simple message, sans animation ---------- */
function celebrate(msg) { toast(msg, 3200); }

/* mise à jour venue du serveur (nouveau mail, autre appareil…) : on ne redessine pas ce que tu es en train d'écrire */
function dirty(root) { return Array.from(root.querySelectorAll("input,textarea")).some((x) => !x.closest("[data-composer]") && !["checkbox", "hidden", "search", "radio"].includes(x.type) && x.value !== x.defaultValue); }
function bgRender() {
  if (dirty($("view"))) setBadges(); else render();
  if (!$("sheet").hidden && S.sheetRender && !dirty($("sheet"))) S.sheetRender();
}
function rerender() { render(); if (!$("sheet").hidden && S.sheetRender) S.sheetRender(); }

/* ================= vues ================= */
const VIEWS = {};
/* ---------- Accueil « Aujourd'hui » : ce qu'il y a à faire, puis les chiffres ---------- */
function autoState() {
  const c = cfg(), on = c.auto_prospect === true, max = c.auto_par_jour || 5;
  const auto = D.messages.filter((m) => m.direction === "out" && m.auteur === "Auto").sort((a, b) => new Date(b.date) - new Date(a.date));
  const d0 = new Date(Date.now() - 20 * 3600000), sentToday = auto.filter((m) => new Date(m.date) > d0).length;
  return { on, max, auto, sentToday, next: autoNext(on, sentToday, max) };
}
VIEWS.accueil = function () {
  const mk = monthKey(), list = D.pieces.filter(mine), me = S.me ? S.me.nom.split(" ")[0] : "";
  const encMois = list.filter((p) => p.type === "facture" && p.statut === "payee" && (p.paye_le || "").slice(0, 7) === mk).reduce((s, p) => s + total(p), 0);
  const prev = new Date(); prev.setDate(1); prev.setMonth(prev.getMonth() - 1); const pk = monthKey(prev);
  const encPrev = list.filter((p) => p.type === "facture" && p.statut === "payee" && (p.paye_le || "").slice(0, 7) === pk).reduce((s, p) => s + total(p), 0);
  const due = list.filter((p) => p.type === "facture" && p.statut === "envoye"), late = due.filter((p) => pState(p).k === "retard");
  const qs = list.filter((p) => p.type === "devis" && p.statut === "envoye" && pState(p).k !== "expire");
  const nbDevis = list.filter((p) => p.type === "devis").length, acc = list.filter((p) => p.type === "devis" && ["accepte", "facture"].includes(p.statut)).length;
  const abos = D.abonnements.filter((a) => a.actif && mine(a)), mrr = abos.reduce((s, a) => s + (+a.montant || 0), 0);
  const newDem = dems().filter((d) => d.statut === "nouvelle"), un = unread(), unConv = convs().filter((c) => c.unread);
  const relances = D.prospects.filter((p) => !isEcole(p) && prState(p)[0] === "À relancer").sort((a, b) => (a.prochaine_action || "").localeCompare(b.prochaine_action || ""));
  const lateSum = late.reduce((s, p) => s + total(p), 0);
  // ---- liste « à faire », du plus urgent au moins urgent ----
  const todo = [], add = (w, x) => todo.push(Object.assign({ w }, x));
  newDem.forEach((d) => add(1, { c: "info", t: `Répondre à la demande de ${d.nom}`, s: `${d.activite || "Demande du site"}${d.offre ? " · " + d.offre : ""} · reçue ${ago(d.created_at)}`, a: `<button class="btn sm primary" type="button" data-dem="${d.id}">Traiter</button>` }));
  unConv.slice(0, 4).forEach((c) => add(2, { c: "info", t: `Lire le mail de ${c.name}`, s: `${c.last.subject || "(sans objet)"} · ${ago(c.last.date)}`, a: `<button class="btn sm primary" type="button" data-conv="${esc(c.email)}">Lire</button>` }));
  if (unConv.length > 4) add(2, { c: "info", t: `${unConv.length - 4} autre${unConv.length > 5 ? "s" : ""} conversation${unConv.length > 5 ? "s" : ""} non lue${unConv.length > 5 ? "s" : ""}`, s: unConv.slice(4, 7).map((c) => c.name).join(", "), a: `<a class="btn sm" href="#messages" data-preset="msg:nonlus">Voir</a>` });
  list.forEach((p) => {
    const st = pState(p).k;
    if (st === "retard") add(3, { c: "bad", t: `Relancer ${cname(p.client_id)} : facture en retard`, s: `${p.numero} · ${eur(total(p))} · à payer avant le ${sDate(p.echeance)}`, a: `<button class="btn sm" type="button" data-piece="${p.id}">Relancer</button>` });
    if (st === "brouillon") add(5, { c: "", t: `Envoyer ${p.type === "devis" ? "le devis" : "la " + kindLabel(p).toLowerCase()} à ${cname(p.client_id)}`, s: `${p.numero} · ${eur(total(p))} · prêt, pas encore envoyé`, a: `<button class="btn sm" type="button" data-piece="${p.id}">Ouvrir</button>` });
    if (st === "envoye" && p.type === "devis" && p.envoye_le && daysBetween(p.envoye_le, today()) >= 5) add(6, { c: "warn", t: `Devis sans réponse : ${cname(p.client_id)}`, s: `${p.numero} envoyé le ${sDate(p.envoye_le)}`, a: `<button class="btn sm" type="button" data-piece="${p.id}">Ouvrir</button>` });
    if (st === "expire") add(6, { c: "warn", t: `Devis expiré : ${cname(p.client_id)}`, s: p.numero, a: `<button class="btn sm" type="button" data-piece="${p.id}">Ouvrir</button>` });
  });
  relances.slice(0, 3).forEach((p) => add(4, { c: "warn", t: `Relancer ${p.entreprise}`, s: `${p.activite || "Prospect"}${p.dernier_contact ? " · dernier mail le " + sDate(p.dernier_contact) : ""}`, a: `<button class="btn sm" type="button" data-prospect="${p.id}">Ouvrir</button>` }));
  if (relances.length > 3) add(4, { c: "warn", t: `${relances.length - 3} autre${relances.length > 4 ? "s" : ""} prospect${relances.length > 4 ? "s" : ""} à relancer`, s: relances.slice(3, 6).map((p) => p.entreprise).join(", "), a: `<a class="btn sm" href="#prospects" data-preset="pro:a_relancer">Voir</a>` });
  D.projets.filter((x) => x.statut === "en_cours" && mine(x)).forEach((pj) => {
    const next = (pj.etapes || []).find((e) => !e.done), lt = pj.date_prevue && pj.date_prevue < today();
    add(lt ? 3 : 7, { c: lt ? "bad" : "ok", t: `${pj.titre} : ${next ? next.t.toLowerCase() : "à terminer"}`, s: lt ? `En retard, prévu le ${sDate(pj.date_prevue)}` : `Livraison prévue le ${sDate(pj.date_prevue)}`, a: `<button class="btn sm" type="button" data-projet="${pj.id}">Ouvrir</button>` });
  });
  ["hugo", "lucas"].forEach((k) => { if ((S.who === "tous" || S.who === k) && !em(k).siret) add(8, { c: "warn", t: `SIRET de ${first(k)} à compléter`, s: "Obligatoire sur les factures.", a: `<a class="btn sm" href="#reglages">Réglages</a>` }); });
  const dl = nextDeadline(); if (dl && daysBetween(today(), dl.date) <= 15) add(8, { c: "info", t: `Déclaration URSSAF avant le ${frDate(dl.date)}`, s: dl.label, a: `<a class="btn sm" href="#urssaf">Voir les montants</a>` });
  todo.sort((a, b) => a.w - b.w);
  const shown = S.todoAll ? todo : todo.slice(0, 8);
  // ---- en-tête + 4 cases ----
  const h = new Date().getHours(), hello = h < 5 ? "Bonne nuit" : h < 18 ? "Bonjour" : "Bonsoir";
  const jour = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const nUrg = newDem.length + unConv.length + relances.length + late.length;
  const tile = (n, icon, label, sub, href, preset, tone) => `<a class="tile ${n ? tone : "zero"}" href="${href}"${preset ? ` data-preset="${preset}"` : ""}><span class="tile-top">${ic(icon)}<b class="num">${n}</b></span><span class="tile-l">${label}</span><small>${esc(sub)}</small></a>`;
  const A = autoState(), recent = D.journal.slice(0, 8);
  const t0 = today(), rdvs = D.rdv.filter((r) => iso(new Date(r.debut)) === t0).sort((a, b) => new Date(a.debut) - new Date(b.debut));
  return `<header class="today">
    <p class="eyebrow">${esc(jour)}</p>
    <h1>${hello}${me ? " " + esc(me) : ""}</h1>
    <p class="lead">${nUrg ? `Voici ce qui t'attend aujourd'hui. Commence par la première case qui n'est pas à zéro.` : "Rien d'urgent : tout est à jour."}</p>
  </header>
  <div class="tiles">
    ${tile(un, "mail", un > 1 ? "Mails non lus" : "Mail non lu", un ? unConv.slice(0, 2).map((c) => c.name).join(", ") + (unConv.length > 2 ? "…" : "") : "Tout est lu", "#messages", un ? "msg:nonlus" : "", "info")}
    ${tile(relances.length, "prospect", relances.length > 1 ? "Prospects à relancer" : "Prospect à relancer", relances.length ? relances.slice(0, 2).map((p) => p.entreprise).join(", ") + (relances.length > 2 ? "…" : "") : "Personne à relancer", "#prospects", relances.length ? "pro:a_relancer" : "", "warn")}
    ${tile(newDem.length, "inbox", newDem.length > 1 ? "Demandes du site" : "Demande du site", newDem.length ? newDem.slice(0, 2).map((d) => d.nom).join(", ") + (newDem.length > 2 ? "…" : "") : "Aucune nouvelle demande", "#demandes", "", "info")}
    ${tile(late.length, "euro", late.length > 1 ? "Factures en retard" : "Facture en retard", late.length ? eur0(lateSum) + " à réclamer" : "Aucun retard de paiement", "#pieces", late.length ? "pie:retard" : "", "bad")}
  </div>
  <div class="quickbar" aria-label="Actions rapides">
    <button class="btn" type="button" data-compose-new>${ic("mail")}<span>Écrire un mail</span></button>
    <button class="btn" type="button" data-new="devis">${ic("file")}<span>Créer un devis</span></button>
    <button class="btn" type="button" data-newprospect>${ic("prospect")}<span>Ajouter un prospect</span></button>
    <button class="btn" type="button" data-rdvnew>${ic("cal")}<span>Planifier un rendez-vous</span></button>
    <a class="btn" href="#notes">${ic("pen")}<span>Écrire une note</span></a>
  </div>
  <div class="grid2">
    <div class="card"><div class="card-h"><h2>À faire, dans l'ordre</h2><span class="chip">${todo.length}</span></div>
      <ul class="list">${todo.length ? shown.map((x) => `<li class="item ${x.c}"><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div>${x.a || ""}</li>`).join("") : `<li class="item ok"><div><b>Tout est à jour</b><small>Les prochaines choses à faire s'afficheront ici toutes seules.</small></div></li>`}</ul>
      ${todo.length > 8 ? `<div class="actions more"><button class="btn sm ghost" type="button" data-todoall>${S.todoAll ? "Voir moins" : `Tout voir (${todo.length})`}</button></div>` : ""}</div>
    <div class="stack">
      <div class="card"><div class="card-h"><h2>Rendez-vous du jour</h2><a class="btn ghost sm" href="#agenda">Agenda</a></div>${rdvs.length ? `<ul class="list">${rdvs.map((r) => `<li class="item"><div><b>${hhmm(r.debut)} · ${esc(r.titre)}</b><small>${esc(RDV_TYPES[r.type] || "")}${rdvLink(r) ? " · " + esc(rdvLink(r)) : ""}${r.lieu ? " · " + esc(r.lieu) : ""}</small></div><button class="btn sm" type="button" data-rdv="${r.id}">Ouvrir</button></li>`).join("")}</ul>` : `<p class="note">Aucun rendez-vous aujourd'hui.</p>`}</div>
      <div class="card"><div class="card-h"><h2>Envoi automatique</h2><span class="chip ${A.on ? "ok" : ""}">${A.on ? "Activé" : "Coupé"}</span></div>
        <p class="note">${A.on ? `${A.sentToday} mail${A.sentToday > 1 ? "s" : ""} sur ${A.max} parti${A.sentToday > 1 ? "s" : ""} aujourd'hui. ${esc(A.next)}.` : "L'appli n'envoie aucun mail toute seule en ce moment."}</p>
        <div class="actions"><a class="btn sm" href="#prospects">Voir le détail</a><a class="btn sm ghost" href="#reglages">${A.on ? "Régler ou couper" : "Activer"}</a></div></div>
    </div>
  </div>
  <h2 class="sec-t">Les chiffres</h2>
  <div class="kpis">
    <div class="kpi"><span>Encaissé en ${MOIS[new Date().getMonth()]}</span><b class="num">${eur0(encMois)}</b><span>Mois dernier : ${eur0(encPrev)}</span></div>
    <div class="kpi"><span>À encaisser</span><b class="num">${eur0(due.reduce((s, p) => s + total(p), 0))}</b><span>${due.length ? due.length + " facture(s) envoyée(s)" + (late.length ? " · " + late.length + " en retard" : "") : "Rien en attente"}</span></div>
    <div class="kpi"><span>Devis en attente</span><b class="num">${eur0(qs.reduce((s, p) => s + total(p), 0))}</b><span>${qs.length} devis envoyé(s)${nbDevis ? ` · ${Math.round(acc / nbDevis * 100)} % acceptés` : ""}</span></div>
    <div class="kpi"><span>Maintenance</span><b class="num">${eur0(mrr)}</b><span>par mois · ${abos.length} abonnement(s) · ${D.clients.length} client(s)</span></div>
  </div>
  ${dashCharts()}
  <div class="grid2 even dash">${goalsCard()}
    <div class="card"><h2>Activité récente</h2>${recent.length ? `<ul class="timeline">${recent.map((j) => `<li><time>${ago(j.created_at)}</time><div>${esc(j.texte)}${j.auteur ? ` <small class="note">· ${esc(j.auteur)}</small>` : ""}</div></li>`).join("")}</ul>` : `<p class="note">L'historique de ce que vous faites tous les deux s'affichera ici.</p>`}</div>
  </div>`;
};
document.addEventListener("click", (e) => { if (e.target.closest("[data-todoall]")) { S.todoAll = !S.todoAll; render(); } });
VIEWS.avis = function () {
  const rows = D.demandes.filter(isAvis);
  const note = (d) => { const m = /(\d)\/5/.exec(d.activite || ""); return m ? +m[1] : 0; };
  const moy = rows.length ? (rows.reduce((a, d) => a + note(d), 0) / rows.length).toFixed(1).replace(".", ",") : "–";
  return `<div class="head"><div><h1>Avis reçus</h1><p>Les avis laissés sur tissaweb.fr et dans l'appli TissAlternance. Moyenne : <b>${moy}/5</b> sur ${rows.length} avis.</p></div></div>
  <ul class="list">${rows.length ? rows.map((d) => `<li class="item ${d.statut === "nouvelle" ? "info" : ""}"><div><b>${esc(d.nom)}</b> <span class="chip">${"★".repeat(note(d))}${"☆".repeat(5 - note(d))}</span> <small class="note">${esc((d.activite || "").replace(/ : \d\/5$/, ""))} · ${ago(d.created_at)}</small><p style="margin:6px 0 0;white-space:pre-line">${esc(d.message || "")}</p><small class="note">${esc(d.email || "")}</small></div>${d.statut === "nouvelle" ? `<button class="btn" type="button" data-avislu="${d.id}">Lu</button>` : ""}</li>`).join("") : `<li class="item"><div>Aucun avis pour l'instant.</div></li>`}</ul>`;
};
/* réponse à une demande du site, adaptée à l'offre choisie */
function demReply(d) {
  const o = (d.offre || "").toLowerCase(), lanc = !D.pub || +D.pub.places_restantes > 0, pn = prenomDe(d.nom, null, true);
  const dv = d.client_id ? D.pieces.find((p) => p.client_id === d.client_id && p.type === "devis") : null;
  const pro = /professionnel/.test(o), ess = /essentiel|lancement/.test(o);
  const offre = pro ? `Vous avez choisi notre offre Professionnel à 850 € : jusqu'à 5 pages sur-mesure, galerie photos, avis, plan d'accès et référencement local.${lanc ? " Avec l'offre de lancement (-30 %), elle revient à 595 €." : ""}`
    : ess ? `Vous avez choisi notre offre Essentiel à 450 € : un site d'une page sur-mesure, adapté au téléphone, avec bouton d'appel et formulaire de contact.${lanc ? " Avec l'offre de lancement (-30 %), elle revient à 315 €." : ""}`
    : `Nous avons deux formules à prix fixe : Essentiel à 450 € et Professionnel à 850 €${lanc ? " (315 € et 595 € avec l'offre de lancement)" : ""}. Le détail est ici : https://tissaweb.fr/#tarifs`;
  const body = `Bonjour${pn ? " " + pn : ""},\n\nMerci pour votre demande sur tissaweb.fr, elle est bien arrivée.\n\n${offre} Le site est livré en ${pro ? 10 : 7} jours.${dv ? `\n\nVous trouverez notre devis ${dv.numero} en pièce jointe.` : ""}\n\nPour bien le personnaliser${d.activite ? ` (${d.activite.toLowerCase()})` : ""}, pouvez-vous me dire en deux mots ce que vous aimeriez mettre en avant : services, horaires, photos, prise de rendez-vous… ?\n\nNous pouvons aussi nous appeler dix minutes si c'est plus simple : quel moment vous arrangerait ?\n\nBien à vous,`;
  sheetCompose({ key: "ctx:demande:" + d.id, to: d.email || "", subject: "Votre demande de site – TissaWeb", body, client_id: d.client_id || null, pieceId: dv ? dv.id : "", ctx: { kind: "demande", id: d.id }, tpl: { prenom: pn, cat: "question" } }, true);
}
function demActs(d, cls) {
  const dv = d.client_id ? D.pieces.find((p) => p.client_id === d.client_id && p.type === "devis") : null;
  return `${d.email ? `<button class="${cls} primary" type="button" data-demreply="${d.id}">${ic("reply")}Répondre</button>` : ""}${d.statut !== "convertie" ? `<button class="${cls}" type="button" data-dem2devis="${d.id}">${ic("file")}Créer le devis</button>` : dv ? `<button class="${cls}" type="button" data-piece="${dv.id}">Devis ${esc(dv.numero)}</button>` : ""}${d.client_id && client(d.client_id) ? `<a class="${cls}" href="#client/${d.client_id}" data-close>Fiche client</a>` : `<button class="${cls}" type="button" data-dem2client="${d.id}">${ic("users")}Créer le client</button>`}`;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-demreply],[data-dem2client]"); if (!b) return;
  try {
    if (b.dataset.demreply) return demReply(byId("demandes", b.dataset.demreply));
    const d = byId("demandes", b.dataset.dem2client); if (!d) return;
    let c = D.clients.find((x) => x.email && d.email && x.email.toLowerCase() === d.email.toLowerCase());
    if (!c) c = await ins("clients", { nom: d.nom, email: d.email, tel: d.telephone || "", activite: d.activite || "", source: "Site tissaweb.fr" });
    await upd("demandes", d.id, { client_id: c.id }); await log("demande", `Client créé depuis une demande du site`, { client_id: c.id });
    toast("Client créé : " + (c.entreprise || c.nom || "")); rerender();
  } catch (err) { console.error(err); }
});
VIEWS.demandes = function () {
  const f = S.fDem || "ouvertes", all = dems(), n = (k) => all.filter((d) => (k === "ouvertes" ? ["nouvelle", "repondu"].includes(d.statut) : d.statut === k)).length;
  const rows = all.filter((d) => f === "toutes" || (f === "ouvertes" ? ["nouvelle", "repondu"].includes(d.statut) : d.statut === f));
  const tab = (k, l, c) => `<button type="button" class="tab${f === k ? " on" : ""}" data-fdem="${k}" aria-pressed="${f === k}">${l}${c != null ? ` <b>${c}</b>` : ""}</button>`;
  return `<div class="head"><div><h1>Demandes du site</h1><p>Chaque formulaire rempli sur tissaweb.fr arrive ici tout seul, en temps réel. Réponds, puis crée le devis.</p></div><div class="actions"><button class="btn" type="button" data-pushon>Notifications</button>${D.demandes.some((d) => ["archivee", "spam", "convertie"].includes(d.statut)) ? `<button class="btn ghost danger" type="button" data-danger data-purgedem>Vider les traitées</button>` : ""}</div></div>
  <div class="tabs" role="group" aria-label="Filtrer les demandes">${tab("ouvertes", "À traiter", n("ouvertes"))}${tab("convertie", "Devis créé", n("convertie"))}${tab("archivee", "Archivées", n("archivee"))}${tab("toutes", "Toutes", all.length)}</div>
  ${rows.length ? `<ul class="list dem">${rows.map((d) => `<li class="item click dem-it ${d.statut === "nouvelle" ? "info" : ""}" data-dem="${d.id}"><div><b>${esc(d.nom)}</b> <span class="chip ${DSTAT[d.statut] ? DSTAT[d.statut][1] : ""}">${DSTAT[d.statut] ? DSTAT[d.statut][0] : esc(d.statut)}</span>${d.offre ? ` <span class="chip">${esc(d.offre)}</span>` : ""}<small>${esc([d.activite, d.email, d.telephone].filter(Boolean).join(" · "))} · ${ago(d.created_at)}${d.langue && d.langue !== "fr" ? " · site en " + esc(d.langue.toUpperCase()) : ""}</small>${d.message ? `<p class="dem-msg">« ${esc(d.message.slice(0, 220))}${d.message.length > 220 ? "…" : ""} »</p>` : ""}</div><div class="actions dem-act">${demActs(d, "btn sm")}</div></li>`).join("")}</ul>` : `<div class="card empty"><h3>${f === "ouvertes" ? "Aucune demande à traiter" : "Aucune demande ici"}</h3>Dès qu'un visiteur remplit le formulaire de tissaweb.fr, sa demande apparaît ici et sur la page « Aujourd'hui ».</div>`}`;
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-fdem]"); if (b) { S.fDem = b.dataset.fdem; render(); } });

/* ---------- Pilote auto : progression + mails envoyés automatiquement ---------- */
function autoQueue() {
  const ok = (p) => p.email && (p.priorite ?? 50) < 50 && (/\b(vous|votre|vos)\b/i.test(p.angle || "") || !(p.site_actuel || /a déjà un site|site wix|site [a-z0-9.-]+\.(fr|com|net)/i.test(p.notes || "")));
  const t = today();
  const rel = D.prospects.filter((p) => ok(p) && p.statut === "contacte" && (p.nb_contacts || 0) === 1 && p.prochaine_action && p.prochaine_action <= t);
  const neu = D.prospects.filter((p) => ok(p) && p.statut === "a_contacter" && !(p.nb_contacts || 0)).sort((a, b) => (a.priorite || 50) - (b.priorite || 50));
  return rel.concat(neu);
}
function autoNext(on, sentToday, max) {
  if (!on) return "Envoi auto coupé";
  const now = new Date(), P = (d) => Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", hour: "numeric", hour12: false }).formatToParts(d).map((x) => [x.type, x.value]));
  const p = P(now), h = +p.hour, we = /samedi|dimanche/.test(p.weekday);
  if (!we && h >= 9 && h < 11 && sentToday < max) return "En cours : 1 mail toutes les 20 min";
  for (let i = (we || h >= 9) ? 1 : 0; i < 8; i++) { const d = new Date(now.getTime() + i * 86400000), q = P(d); if (!/samedi|dimanche/.test(q.weekday)) return "Prochain envoi : " + (i === 0 ? "aujourd'hui" : i === 1 ? "demain" : q.weekday) + " à 9 h"; }
  return "";
}
function autoPanel() {
  const A = autoState(), on = A.on, max = A.max, auto = A.auto, sentToday = A.sentToday;
  const withMail = D.prospects.filter((p) => p.email && p.statut !== "pas_interesse");
  const touched = withMail.filter((p) => (p.nb_contacts || 0) > 0 || ["interesse", "client"].includes(p.statut)).length;
  const pct = withMail.length ? Math.round(touched / withMail.length * 100) : 0;
  const n = (s) => D.prospects.filter((p) => p.statut === s).length;
  const steps = [["À contacter", n("a_contacter")], ["Contactés", n("contacte")], ["Intéressés", n("interesse")], ["Clients", n("client")]];
  const top = Math.max(1, ...steps.map((x) => x[1]));
  const q = autoQueue(), I = idx();
  const pr = (m) => I.proId.get(m.prospect_id) || I.proMail.get((m.to_email || "").toLowerCase()) || {};
  return `<details class="card fold" data-fold="auto"${foldOpen("auto", false)}>
    <summary><span class="fold-t"><b>Envoi automatique</b> <span class="chip ${on ? "ok" : ""}">${on ? "Activé" : "Coupé"}</span></span><span class="fold-s">${on ? `${sentToday}/${max} aujourd'hui` : `${q.length} en file`}<span class="ml-x">${on ? ` · ${q.length} en file` : ""} · ${pct} % des prospects avec mail déjà contactés</span></span></summary>
    <div class="pilot">
      <div class="pilot-auto"><p><b>${esc(A.next)}</b></p>
        <div class="pa-stats"><div><b class="num">${sentToday}/${max}</b><small>aujourd'hui</small></div><div><b class="num">${auto.length}</b><small>envoyés au total</small></div><div><b class="num">${q.length}</b><small>en file d'attente</small></div></div>
        ${q.length ? `<p class="note">Prochains : ${q.slice(0, 3).map((p) => esc(p.entreprise)).join(", ")}${q.length > 3 ? "…" : ""}</p>` : ""}
        <div class="actions"><a class="btn sm" href="#reglages">${on ? "Régler ou couper" : "Activer"}</a></div></div>
      <div class="funnel">${steps.map((x) => `<div class="fn"><span>${x[0]}</span><div class="fbar"><i style="width:${Math.max(x[1] ? 3 : 0, Math.round((x[1] * 100) / top))}%"></i></div><b class="num">${x[1]}</b></div>`).join("")}</div>
    </div>
    <h3 class="fold-h">Derniers mails envoyés automatiquement <span class="chip">${auto.length}</span></h3>
    ${auto.length ? `<ul class="list">${auto.slice(0, 30).map((m) => { const p = pr(m); const rel = /relance/i.test(m.subject || ""); const rep = p.statut === "interesse" || p.statut === "client"; return `<li class="item click" data-conv="${esc(convKey(m))}"><div><b>${esc(p.entreprise || m.to_email)}</b> <span class="chip ${rel ? "warn" : "info"}">${rel ? "Relance" : "1er mail"}</span>${rep ? ` <span class="chip ok">A répondu</span>` : p.statut === "pas_interesse" ? ` <span class="chip bad">Stop</span>` : ""}<small>${esc(m.subject || "")} · ${ago(m.date)}</small></div></li>`; }).join("")}</ul>` : `<p class="note">Rien encore. Les premiers mails partiront ${esc(A.next.replace(/^Prochain envoi : /, "").toLowerCase())}.</p>`}
    <h3 class="fold-h">Réponses triées automatiquement</h3>
    <p class="note">Chaque réponse est lue et rangée toute seule (accepte, question, refus, absence, adresse invalide). Le prospect change de statut et tu reçois une notification.</p>
    ${Object.keys(triCounts()).length ? triBar() : ""}
  </details>`;
}
VIEWS.prospects = function () {
  S.proScope = S.view === "ecoles" ? "ecoles" : "sites";
  const f = S.fPro || "actifs", q = (S.qPro || "").toLowerCase(), base = proBase();
  if (S.proMode === "tableau") return proBoard(q);
  const kOf = (p) => (prState(p)[0] === "À relancer" ? "a_relancer" : p.statut);
  const order = { a_relancer: 0, a_contacter: 1, interesse: 2, contacte: 3, client: 4, pas_interesse: 5 };
  const cnt = {}; base.forEach((p) => { const k = kOf(p); cnt[k] = (cnt[k] || 0) + 1; });
  const actifs = base.length - (cnt.client || 0) - (cnt.pas_interesse || 0);
  const rows = base.filter((p) => {
    const k = kOf(p);
    if (f === "actifs" && ["client", "pas_interesse"].includes(p.statut)) return false;
    if (f === "contacte" ? p.statut !== "contacte" : f !== "actifs" && f !== "tous" && k !== f) return false;
    return !q || (p.entreprise + " " + (p.activite || "") + " " + (p.adresse || "")).toLowerCase().includes(q);
  }).sort((a, b) => (order[kOf(a)] - order[kOf(b)]) || ((a.priorite || 50) - (b.priorite || 50)));
  const max = S.proMax || 100;
  const tab = (k, l, n, tone) => `<button type="button" class="tab${f === k ? " on" : ""}${tone && n ? " " + tone : ""}" data-fpro="${k}" aria-pressed="${f === k}">${l}${n != null ? ` <b>${n}</b>` : ""}</button>`;
  return `<div class="head"><div><h1>${S.proScope === "ecoles" ? proTitle() : "Prospects"}</h1><p>Les commerces à démarcher. Une relance se programme toute seule ${cfg().relance_prospect} jours après chaque mail.</p></div>${proActions()}</div>
  ${autoPanel()}
  <div class="tabs" role="group" aria-label="Filtrer les prospects">${tab("actifs", "En cours", actifs)}${tab("a_relancer", "À relancer", cnt.a_relancer || 0, "warn")}${tab("a_contacter", "À contacter", cnt.a_contacter || 0)}${tab("contacte", "Contactés", (cnt.contacte || 0) + (cnt.a_relancer || 0))}${tab("interesse", "Intéressés", cnt.interesse || 0, "ok")}${tab("client", "Devenus clients", cnt.client || 0)}${tab("pas_interesse", "Pas intéressés", cnt.pas_interesse || 0)}${tab("tous", "Tous", base.length)}</div>
  <div class="filters"><input id="qPro" type="search" placeholder="Chercher un commerce, une activité, une ville" value="${esc(S.qPro || "")}"></div>
  <div class="tablewrap stack"><table><thead><tr><th>Commerce</th><th>Activité</th><th>Contact</th><th>Statut</th><th>Prochaine action</th></tr></thead><tbody>
  ${rows.length ? rows.slice(0, max).map((p) => { const s = prState(p); return `<tr class="click" data-prospect="${p.id}"><td><b>${esc(p.entreprise)}</b><br><small>${esc(p.adresse || "")}</small></td><td>${esc(p.activite || "")}</td><td><small>${esc(p.email || "pas de mail")}${p.tel ? "<br>" + esc(p.tel) : ""}</small></td><td><span class="chip ${s[1]}">${s[0]}</span>${p.nb_contacts ? ` <small class="ml-x">${p.nb_contacts} mail${p.nb_contacts > 1 ? "s" : ""} envoyé${p.nb_contacts > 1 ? "s" : ""}</small>` : ""}</td><td class="num">${p.prochaine_action ? (s[0] === "À relancer" ? "Relance prévue le " : "") + sDate(p.prochaine_action) : p.statut === "a_contacter" ? "À contacter maintenant" : ""}</td></tr>`; }).join("") : `<tr><td colspan="5"><div class="empty"><h3>${q ? "Aucun prospect ne correspond" : f === "a_relancer" ? "Personne à relancer aujourd'hui" : "Aucun prospect ici"}</h3>${q ? "Essaie un autre mot, ou change de filtre." : f === "a_relancer" ? "Les relances apparaissent ici quand leur date arrive." : "Ajoute un commerce avec le bouton « Prospect »."}</div></td></tr>`}
  </tbody></table></div>
  ${rows.length > max ? `<div class="actions more"><button class="btn" type="button" data-promore>Voir plus (${rows.length - max} autres)</button></div>` : ""}`;
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-fpro]"); if (b) { S.fPro = b.dataset.fpro; S.proMax = 100; return render(); }
  if (e.target.closest("[data-promore]")) { S.proMax = (S.proMax || 100) + 200; render(); }
});
async function loadEcoles() {
  S.ecoLoading = true;
  try { const { data, error } = await sb.rpc("admin_ecoles_synthese"); if (error) throw error; S.eco = data; S.eco._t = Date.now(); S.ecoErr = null; }
  catch (e) { S.ecoErr = e.message || "Erreur"; }
  S.ecoLoading = false; if (S.view === "ecoles") render();
}
document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ecomode]"); if (!b) return; S.ecoMode = b.dataset.ecomode; S._lastView = null; render(); });
VIEWS.ecoles = function () {
  S.proScope = "ecoles";
  const seg = `<div class="seg-light" role="group" aria-label="Affichage"><button type="button" data-ecomode="synthese" aria-pressed="${S.ecoMode !== "detail"}">Synthèse</button><button type="button" data-ecomode="detail" aria-pressed="${S.ecoMode === "detail"}">Toutes les écoles</button></div>`;
  if (S.ecoMode === "detail") return VIEWS.prospects().replace('<div class="actions">', '<div class="actions">' + seg);
  if ((!S.eco || Date.now() - S.eco._t > 60000) && !S.ecoLoading && !S.ecoErr) loadEcoles();
  const E = S.eco || { file: {}, espaces: [] }, P = D.prospects.filter(isEcole);
  const now = Date.now(), J = 86400000;
  const esp = (E.espaces || []).map((e) => { const fin = e.fin ? Date.parse(e.fin) : 0, j = fin ? Math.ceil((fin - now) / J) : null;
    const k = e.pack === "attente" ? ["En attente SIRET", "warn"] : !fin || fin < now ? ["Terminé", "bad"] : e.pack === "essai" ? ["Essai · J-" + j, j <= 7 ? "warn" : "info"] : [e.pack === "ecole" ? "Pack École" : e.pack === "classe" ? "Pack Classe" : "Pack " + e.pack, "ok"];
    return Object.assign({}, e, { j, k, payant: ["classe", "ecole", "reseau"].includes(e.pack) && fin > now }); });
  const essais = esp.filter((e) => e.pack === "essai" && e.j > 0), clients = esp.filter((e) => e.payant);
  const PRIX = { classe: 99, ecole: 299, reseau: 990 }, ca = clients.reduce((s, e) => s + (PRIX[e.pack] || 0), 0);
  const dom = (m) => (m || "").split("@")[1] || "~";
  const inter = P.filter((p) => p.statut === "interesse"), nbInter = inter.length + esp.filter((e) => !inter.some((p) => dom(p.email) === dom(e.email))).length, contactes = (E.file.envoyes || 0) || P.filter((p) => p.statut !== "a_contacter").length;
  const pct = (a, b) => (b ? Math.round((a * 100) / b) : 0);
  const todo = [];
  esp.filter((e) => e.pack === "attente").forEach((e) => todo.push({ c: "warn", t: `Valider l'essai de ${e.ecole}`, s: `${e.email} · a donné son SIRET ou attend` , h: e.prof_code }));
  essais.filter((e) => e.j <= 7).forEach((e) => todo.push({ c: "warn", t: `${e.ecole} : essai fini dans ${e.j} j`, s: `${e.eleves} élève(s) · proposer le pack`, h: e.prof_code }));
  inter.filter((p) => !esp.some((e) => dom(e.email) === dom(p.email))).forEach((p) => todo.push({ c: "info", t: `${p.entreprise} intéressé`, s: "pas encore d'espace école · rappeler", pid: p.id }));
  essais.filter((e) => !e.eleves && e.j > 7).forEach((e) => todo.push({ c: "", t: `${e.ecole} : 0 élève inscrit`, s: "l'aider à inviter sa classe", h: e.prof_code }));
  const fn = [["Contactées", contactes], ["Intéressées", nbInter], ["Espace école", esp.length], ["Clients", clients.length]];
  const max = Math.max(1, ...fn.map((x) => x[1]));
  return `<div class="head"><div><h1>TissAlternance · écoles</h1><p>${S.ecoLoading && !S.eco ? "Chargement…" : `Envoi auto : ${(E.file.semaine || 0)} école(s) contactée(s) cette semaine · ${(E.file.attente || 0).toLocaleString("fr-FR")} en file d'attente.`}</p></div><div class="actions">${seg}</div></div>
  ${S.ecoErr ? `<p class="chip bad">${esc(S.ecoErr)}</p>` : ""}
  <div class="kpis">
    <div class="kpi"><span>Écoles contactées</span><b class="num">${contactes}</b><span>mails automatiques</span></div>
    <div class="kpi"><span>Intéressées</span><b class="num">${nbInter}</b><span>${pct(nbInter, contactes)} % des contactées</span></div>
    <div class="kpi"><span>Essais en cours</span><b class="num">${essais.length}</b><span>${esp.filter((e) => e.pack === "attente").length} en attente SIRET</span></div>
    <div class="kpi"><span>Clients payants</span><b class="num">${clients.length}</b><span>${ca.toLocaleString("fr-FR")} € / an</span></div>
  </div>
  <div class="grid2 even">
    <div class="card"><h2>À faire</h2>${todo.length ? `<ul class="list">${todo.slice(0, 6).map((t) => `<li class="item ${t.c}${t.pid ? " click" : ""}"${t.pid ? ` data-prospect="${t.pid}"` : ""}><div><b>${esc(t.t)}</b><small>${esc(t.s)}</small></div>${t.h ? `<a class="btn sm" href="/alternance/prof.html#${esc(t.h)}" target="_blank" rel="noopener">Ouvrir</a>` : ""}</li>`).join("")}</ul>` : `<div class="empty"><h3>Rien d'urgent 👌</h3>Les mails partent tout seuls.</div>`}</div>
    <div class="card"><h2>Tunnel</h2><div class="funnel">${fn.map((x) => `<div class="fn"><span>${x[0]}</span><div class="fbar"><i style="width:${Math.max(3, Math.round((x[1] * 100) / max))}%"></i></div><b class="num">${x[1]}</b></div>`).join("")}</div></div>
  </div>
  <div class="card" style="margin-top:16px"><h2>Espaces école</h2>${esp.length ? `<ul class="list">${esp.map((e) => `<li class="item ${e.k[1]}"><div><b>${esc(e.ecole || e.email)}</b><small>${esc(e.contact || "")} · ${e.classes} classe${e.classes > 1 ? "s" : ""} · ${e.eleves} élève${e.eleves > 1 ? "s" : ""}</small></div><span class="chip ${e.k[1]}">${esc(e.k[0])}</span><a class="btn sm ghost" href="/alternance/prof.html#${esc(e.prof_code)}" target="_blank" rel="noopener">Voir</a></li>`).join("")}</ul>` : `<div class="empty"><h3>Aucun espace école</h3>Ils apparaissent ici dès qu'une école crée son essai.</div>`}</div>`;
};
VIEWS.clients = function () {
  const q = (S.qCli || "").toLowerCase(), sum = (c, st) => D.pieces.filter((p) => p.client_id === c.id && p.type === "facture" && p.statut === st).reduce((s, p) => s + total(p), 0);
  const all = D.clients.map((c) => ({ c, paye: sum(c, "payee"), du: sum(c, "envoye"), late: D.pieces.some((p) => p.client_id === c.id && pState(p).k === "retard") }));
  const rows = all.filter(({ c }) => !q || ((c.entreprise || "") + " " + (c.nom || "") + " " + (c.email || "")).toLowerCase().includes(q)).sort((a, b) => (a.c.entreprise || a.c.nom || "").localeCompare(b.c.entreprise || b.c.nom || ""));
  const tp = all.reduce((s, x) => s + x.paye, 0), td = all.reduce((s, x) => s + x.du, 0);
  return `<div class="head"><div><h1>Clients</h1><p>Chaque fiche regroupe ses demandes, devis, factures, projet et maintenance. Clique sur une ligne pour l'ouvrir.</p></div><button class="btn primary" type="button" data-newclient>${ic("plus")}Client</button></div>
  <div class="kpis three"><div class="kpi"><span>Clients</span><b class="num">${all.length}</b></div><div class="kpi"><span>Total payé</span><b class="num">${eur0(tp)}</b></div><div class="kpi"><span>Reste à encaisser</span><b class="num${td ? " warn" : ""}">${eur0(td)}</b><span>${all.filter((x) => x.du).length} client(s) concerné(s)</span></div></div>
  <div class="filters"><input id="qCli" type="search" placeholder="Chercher un client" value="${esc(S.qCli || "")}"></div>
  <div class="tablewrap stack"><table><thead><tr><th>Client</th><th>Contact</th><th>Origine</th><th class="r">Payé</th><th class="r">Reste à encaisser</th><th></th></tr></thead><tbody>
  ${rows.length ? rows.map(({ c, paye, du, late }) => `<tr class="click" data-goclient="${c.id}"><td><b>${esc(c.entreprise || c.nom)}</b>${c.entreprise && c.nom ? `<br><small>${esc(c.nom)}</small>` : ""}</td><td><small>${esc(c.email || "")}${c.tel ? "<br>" + esc(c.tel) : ""}</small></td><td><small>${esc(c.source || "")}</small></td><td class="r num">${paye ? `<b class="amt ok">${eur(paye)}</b><small class="lbl"> payé</small>` : `<span class="note">—</span>`}</td><td class="r num">${du ? `<b class="amt ${late ? "bad" : "warn"}">${eur(du)}</b><small class="lbl"> à encaisser</small>${late ? ` <span class="chip bad">En retard</span>` : ""}` : `<span class="note">—</span>`}</td><td class="r"><button class="btn sm ghost danger" type="button" data-danger data-delclient="${c.id}">Supprimer</button></td></tr>`).join("") : `<tr><td colspan="6"><div class="empty"><h3>${q ? "Aucun client ne correspond" : "Aucun client"}</h3>${q ? "Essaie un autre mot." : "Les clients se créent tout seuls depuis une demande du site ou un prospect intéressé."}</div></td></tr>`}
  </tbody></table></div>`;
};
VIEWS.client = function () {
  const c = client(S.param); if (!c) return `<div class="empty"><h3>Client introuvable</h3><a href="#clients">Retour aux clients</a></div>`;
  const ps = D.pieces.filter((p) => p.client_id === c.id), pj = D.projets.filter((x) => x.client_id === c.id), ab = D.abonnements.filter((a) => a.client_id === c.id), jr = D.journal.filter((j) => j.client_id === c.id);
  const paid = ps.filter((p) => p.type === "facture" && p.statut === "payee").reduce((s, p) => s + total(p), 0);
  return `<div class="head"><div><a href="#clients" class="note">← Clients</a><h1>${esc(c.entreprise || c.nom)}</h1><p>${esc([c.nom && c.entreprise ? c.nom : "", c.email, c.tel].filter(Boolean).join(" · "))}</p></div>
  <div class="actions"><button class="btn primary" type="button" data-new="devis" data-cid="${c.id}">+ Devis</button><button class="btn" type="button" data-editclient="${c.id}">Modifier</button><button class="btn ghost danger" type="button" data-danger data-delclient="${c.id}">Supprimer</button>${c.email ? `<a class="btn ghost" href="mailto:${esc(c.email)}">Écrire</a>` : ""}</div></div>
  <div class="kpis"><div class="kpi"><span>Payé au total</span><b class="num">${eur0(paid)}</b></div><div class="kpi"><span>Documents</span><b class="num">${ps.length}</b></div><div class="kpi"><span>Projet</span><b>${pj.length ? (pj[0].statut === "termine" ? "Livré" : "En cours") : "—"}</b></div><div class="kpi"><span>Maintenance</span><b class="num">${ab.filter((a) => a.actif).length ? eur0(ab.filter((a) => a.actif).reduce((s, a) => s + +a.montant, 0)) + "/mois" : "—"}</b></div></div>
  <div class="grid2"><div style="display:grid;gap:16px;min-width:0">
    <div class="card"><h2>Devis &amp; factures</h2><ul class="list">${ps.length ? ps.map((p) => `<li class="item click" data-piece="${p.id}"><div><b>${kindLabel(p)} ${esc(p.numero)}</b><small>${sDate(p.date)} · ${eur(total(p))}</small></div>${chip(p)}</li>`).join("") : `<li class="note">Aucun document.</li>`}</ul></div>
    <div class="card"><h2>Projet</h2>${pj.length ? pj.map((x) => projetMini(x)).join("") : `<p class="note">Le projet se crée automatiquement quand un devis est accepté.</p>`}</div>
    <div class="card"><h2>Maintenance</h2>${ab.length ? `<ul class="list">${ab.map((a) => `<li class="item click" data-abo="${a.id}"><div><b>${esc(a.libelle)}</b><small>${eur(a.montant)} / mois · depuis ${sDate(a.debut)}</small></div><span class="chip ${a.actif ? "ok" : ""}">${a.actif ? "Active" : "Arrêtée"}</span></li>`).join("")}</ul>` : `<button class="btn" type="button" data-newabo="${c.id}">+ Ajouter la maintenance 30 €/mois</button>`}</div>
  </div><div style="display:grid;gap:16px;min-width:0">
    <div class="card"><h2>Coordonnées</h2><p style="margin:0;white-space:pre-line">${esc([c.entreprise, c.nom, c.adresse, c.siren ? "SIREN " + c.siren : "", c.email, c.tel].filter(Boolean).join("\n"))}</p>${c.notes ? `<p class="note" style="margin-top:10px;white-space:pre-line">${esc(c.notes)}</p>` : ""}</div>
    <div class="card"><h2>Historique</h2>${jr.length ? `<ul class="timeline">${jr.map((j) => `<li><time>${sDate(j.created_at)}</time><div>${esc(j.texte)}${j.auteur ? ` <small class="note">· ${esc(j.auteur)}</small>` : ""}</div></li>`).join("")}</ul>` : `<p class="note">Rien pour l'instant.</p>`}</div>
  </div></div>`;
};
function projetMini(pj) {
  const et = pj.etapes || [], done = et.filter((e) => e.done).length, next = et.find((e) => !e.done), late = pj.statut === "en_cours" && pj.date_prevue && pj.date_prevue < today();
  return `<div class="mini" data-projet="${pj.id}"><b>${esc(pj.titre)}</b><small>${next ? "Prochaine étape : " + esc(next.t) : "Toutes les étapes sont faites"}</small><div class="progress"><i style="width:${et.length ? Math.round((done / et.length) * 100) : 0}%"></i></div><small>${done}/${et.length} · ${pj.statut === "termine" ? "Livré le " + sDate(pj.date_livraison) : late ? "En retard (prévu " + sDate(pj.date_prevue) + ")" : "Prévu le " + sDate(pj.date_prevue)}</small></div>`;
}
VIEWS.projets = function () {
  const ps = D.projets.filter(mine), cols = [["À démarrer", (p) => p.statut === "en_cours" && !(p.etapes || []).some((e) => e.done)], ["En création", (p) => p.statut === "en_cours" && (p.etapes || []).some((e) => e.done) && !(p.etapes || []).some((e) => e.t === "Site mis en ligne" && e.done)], ["En ligne, à finaliser", (p) => p.statut === "en_cours" && (p.etapes || []).some((e) => e.t === "Site mis en ligne" && e.done)], ["Terminés", (p) => p.statut === "termine"]];
  return `<div class="head"><div><h1>Sites en cours</h1><p>Un projet se crée tout seul quand un devis est accepté. Coche les étapes au fur et à mesure : la facture de solde se prépare dès que le site est en ligne.</p></div></div>
  ${ps.length ? `<div class="board">${cols.map(([t, fn]) => { const it = ps.filter(fn); return `<div class="col"><h3>${t}<span class="chip">${it.length}</span></h3>${it.map(projetMini).join("") || `<p class="note">Aucun</p>`}</div>`; }).join("")}</div>` : `<div class="card empty"><h3>Aucun projet pour l'instant</h3>Quand un client accepte un devis, son projet apparaît ici avec les étapes à suivre.</div>`}`;
};
VIEWS.pieces = function () {
  const ft = S.fType || "", fs = S.fStat || "", q = (S.qPie || "").toLowerCase(), mk = monthKey(), all = D.pieces.filter(mine);
  const isDu = (p) => p.type === "facture" && p.statut === "envoye", isMois = (p) => p.type === "facture" && p.statut === "payee" && (p.paye_le || "").slice(0, 7) === mk;
  const isAtt = (p) => p.type === "devis" && pState(p).k === "envoye", isLate = (p) => pState(p).k === "retard";
  const sum = (fn) => { const l = all.filter(fn); return [l.reduce((s, p) => s + total(p), 0), l.length]; };
  const K = { mois: sum(isMois), du: sum(isDu), retard: sum(isLate), attente: sum(isAtt) };
  const rows = all.filter((p) => {
    if (ft && p.type !== ft) return false;
    if (fs === "du" ? !isDu(p) : fs === "mois" ? !isMois(p) : fs && pState(p).k !== fs) return false;
    return !q || (cname(p.client_id) + " " + p.numero).toLowerCase().includes(q);
  }).sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.numero || "").localeCompare(a.numero || ""));
  const opt = (v, l, cur) => `<option value="${v}"${cur === v ? " selected" : ""}>${l}</option>`;
  const on = { mois: fs === "mois", du: fs === "du", retard: fs === "retard", attente: ft === "devis" && fs === "envoye" };
  const kpi = (k, label, sub, tone) => `<button type="button" class="kpi kbtn${on[k] ? " on" : ""}" data-pkpi="${k}" aria-pressed="${on[k]}"><span>${label}</span><b class="num${tone && K[k][0] ? " " + tone : ""}">${eur0(K[k][0])}</b><span>${sub(K[k][1])}</span></button>`;
  return `<div class="head"><div><h1>Devis et factures</h1><p>Les factures d'acompte, de solde et de maintenance se préparent automatiquement. Il ne reste qu'à les envoyer.</p></div><button class="btn primary" type="button" data-new="devis">${ic("plus")}Nouveau devis</button></div>
  <div class="kpis" role="group" aria-label="Filtrer par chiffre">
    ${kpi("mois", "Encaissé en " + MOIS[new Date().getMonth()], (n) => n ? `${n} facture${n > 1 ? "s" : ""} payée${n > 1 ? "s" : ""}` : "Rien encore ce mois-ci")}
    ${kpi("du", "Reste à encaisser", (n) => n ? `${n} facture${n > 1 ? "s" : ""} envoyée${n > 1 ? "s" : ""}` : "Rien en attente", "warn")}
    ${kpi("retard", "En retard", (n) => n ? `${n} facture${n > 1 ? "s" : ""} à relancer` : "Aucun retard", "bad")}
    ${kpi("attente", "Devis en attente", (n) => n ? `${n} devis sans réponse` : "Aucun devis en attente")}
  </div>
  <div class="filters"><select id="fType" aria-label="Type">${opt("", "Tous les types", ft)}${opt("devis", "Devis", ft)}${opt("facture", "Factures", ft)}</select><select id="fStat" aria-label="Statut">${opt("", "Tous les statuts", fs)}${opt("brouillon", "À envoyer", fs)}${opt("envoye", "Envoyé", fs)}${opt("accepte", "Accepté", fs)}${opt("du", "À encaisser", fs)}${opt("retard", "En retard", fs)}${opt("payee", "Payée", fs)}${opt("mois", "Payée ce mois-ci", fs)}${opt("refuse", "Refusé", fs)}</select><input id="qPie" type="search" placeholder="Client ou numéro" value="${esc(S.qPie || "")}">${ft || fs || q ? `<button class="btn ghost sm" type="button" data-pkpi="">Tout afficher</button>` : ""}</div>
  <div class="tablewrap stack"><table><thead><tr><th>Numéro</th><th>Client</th><th>Date</th><th>Par</th><th>Statut</th><th class="r">Montant</th><th class="r"><span class="sr">Actions</span></th></tr></thead><tbody>
  ${rows.length ? rows.map((p) => `<tr class="click" data-piece="${p.id}"><td class="num"><b>${esc(p.numero)}</b><br><small>${kindLabel(p)}</small></td><td>${esc(cname(p.client_id))}</td><td class="num">${sDate(p.date)}</td><td>${first(p.emetteur)}</td><td>${chip(p)}</td><td class="r num"><b>${eur(total(p))}</b></td><td class="r pq"><span class="pq-in">${pieceActs(p, "btn sm")}</span><button class="iconbtn pq-more" type="button" data-pqmenu="${p.id}" aria-label="Actions pour ${esc(p.numero)}">${ic("dots")}</button></td></tr>`).join("") : `<tr><td colspan="7"><div class="empty"><h3>${ft || fs || q ? "Aucun document ne correspond" : "Aucun document"}</h3>${ft || fs || q ? "Clique sur « Tout afficher » pour revoir toute la liste." : "Crée un devis, ou traite une demande du site : le devis se remplit tout seul."}</div></td></tr>`}
  </tbody></table></div>`;
};
/* actions rapides d'un devis ou d'une facture (ligne du tableau, ou menu « … » sur téléphone) */
function pieceActs(p, cls) {
  const st = pState(p).k, isF = p.type === "facture", due = isF && (st === "envoye" || st === "retard"), rel = due || (!isF && (st === "envoye" || st === "expire"));
  return `${due ? `<button class="${cls}" type="button" data-pqpay="${p.id}">${ic("check")}<span>Marquer payée</span></button>` : ""}${rel ? `<button class="${cls}" type="button" data-pqrel="${p.id}">${ic("mail")}<span>Relancer</span></button>` : ""}${!isF ? `<button class="${cls}" type="button" data-pqdup="${p.id}">${ic("file")}<span>Dupliquer</span></button>` : ""}<button class="${cls}" type="button" data-pdf="${p.id}">${ic("arrow")}<span>PDF</span></button>`;
}
function relancePiece(p) {
  const c = client(p.client_id) || {}, isF = p.type === "facture";
  const m = isF ? mailPiece(p, "relance") : { to: c.email, sub: "Votre devis TissaWeb – " + p.numero, body: `Bonjour${c.nom ? " " + c.nom : ""},\n\nJe me permets de revenir vers vous au sujet du devis ${p.numero} (${eur(total(p))}) envoyé le ${frDate(p.envoye_le || p.date)}. Vous le trouverez à nouveau en pièce jointe.\n\nAvez-vous eu le temps de le regarder ? Je reste disponible si vous avez des questions ou si vous souhaitez l'ajuster.\n\nPour valider, il suffit de répondre « Bon pour accord » à ce mail.\n\nBien à vous,` };
  sheetCompose({ key: "ctx:relance:" + p.id, to: m.to || "", subject: m.sub, body: m.body, pieceId: p.id, client_id: p.client_id, ctx: { kind: "piece", id: p.id } }, true);
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-pkpi],[data-pqpay],[data-pqrel],[data-pqdup],[data-pqmenu]"); if (!b) return; const ds = b.dataset;
  try {
    if (ds.pkpi != null) {
      const k = ds.pkpi, cur = S.fStat === k || (k === "attente" && S.fType === "devis" && S.fStat === "envoye");
      S.qPie = k ? S.qPie : ""; S.fType = !k || cur ? "" : k === "attente" ? "devis" : "facture"; S.fStat = !k || cur ? "" : k === "attente" ? "envoye" : k; return render();
    }
    if (ds.pqpay) { sheetPiece(ds.pqpay); const pb = $("payBox"); if (pb) { pb.hidden = false; pb.scrollIntoView({ block: "center" }); } return; }
    if (ds.pqrel) return relancePiece(byId("pieces", ds.pqrel));
    if (ds.pqdup) { const p = byId("pieces", ds.pqdup); const r = await insPiece({ type: "devis", emetteur: p.emetteur, client_id: p.client_id, date: today(), lignes: JSON.parse(JSON.stringify(p.lignes || [])), note: p.note || "", statut: "brouillon" }); await log("devis", `Devis ${r.numero} créé (copie de ${p.numero})`, { client_id: p.client_id }); toast("Copie créée : " + r.numero); render(); return sheetEditor(r.id); }
    if (ds.pqmenu) { const id = ds.pqmenu; return openSheet(() => { const p = byId("pieces", id); return p ? kindLabel(p) + " " + p.numero : "Document"; }, () => { const p = byId("pieces", id); if (!p) return "<p>Introuvable.</p>"; return `<p class="note">${esc(cname(p.client_id))} · ${eur(total(p))} · ${pState(p).l}</p><div class="picks slim"><button class="pick" type="button" data-piece="${p.id}">${ic("file")}<span>Ouvrir</span></button>${pieceActs(p, "pick")}</div>`; }); }
  } catch (err) { console.error(err); }
});
VIEWS.abonnements = function () {
  const ab = D.abonnements.filter(mine), act = ab.filter((a) => a.actif);
  return `<div class="head"><div><h1>Maintenance</h1><p>Chaque 1er du mois, la facture de chaque abonnement actif est préparée automatiquement. ${act.length} abonnement(s) actif(s) · ${eur0(act.reduce((s, a) => s + +a.montant, 0))} par mois.</p></div><button class="btn primary" type="button" data-newabo="">+ Abonnement</button></div>
  <ul class="list">${ab.length ? ab.map((a) => `<li class="item click ${a.actif ? "ok" : ""}" data-abo="${a.id}"><div><b>${esc(cname(a.client_id))}</b><small>${esc(a.libelle)} · ${eur(a.montant)} / mois · ${first(a.emetteur)} · depuis ${sDate(a.debut)}${a.dernier_mois ? " · dernière facture : " + a.dernier_mois : ""}</small></div><span class="chip ${a.actif ? "ok" : ""}">${a.actif ? "Active" : "Arrêtée"}</span></li>`).join("") : `<li class="item"><div class="empty"><h3>Aucun abonnement</h3>Propose la maintenance à 30 €/mois à chaque site livré : c'est ton revenu récurrent.</div></li>`}</ul>`;
};
function nextDeadline() {
  const t = new Date(); let best = null;
  ["hugo", "lucas"].forEach((k) => {
    if (S.who !== "tous" && S.who !== k) return; const e = em(k); let d, label;
    if (e.periodicite === "mensuelle") { d = new Date(t.getFullYear(), t.getMonth() + 1, 0); const pm = new Date(t.getFullYear(), t.getMonth() - 1, 1); label = `${first(k)} : chiffre d'affaires de ${MOIS[pm.getMonth()]}`; }
    else { const q = Math.floor(t.getMonth() / 3); d = new Date(t.getFullYear(), q * 3 + 1, 0); label = `${first(k)} : chiffre d'affaires du trimestre ${q === 0 ? 4 : q}`; }
    if (!best || iso(d) < best.date) best = { date: iso(d), label };
  });
  return best;
}
const enc = (a, b, k) => D.pieces.filter((p) => p.type === "facture" && p.statut === "payee" && p.paye_le >= a && p.paye_le <= b && p.emetteur === k).reduce((s, p) => s + total(p), 0);
VIEWS.urssaf = function () {
  const now = new Date();
  const cards = ["hugo", "lucas"].filter((k) => S.who === "tous" || S.who === k).map((k) => {
    const e = em(k), r = rate(k), rows = [];
    for (let i = 0; i < 4; i++) {
      let a, b, lab, lim;
      if (e.periodicite === "mensuelle") { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); a = iso(d); b = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); lab = MOIS[d.getMonth()] + " " + d.getFullYear(); lim = iso(new Date(d.getFullYear(), d.getMonth() + 2, 0)); }
      else { const d = new Date(now.getFullYear(), now.getMonth() - 3 * i, 1), q = Math.floor(d.getMonth() / 3); a = iso(new Date(d.getFullYear(), q * 3, 1)); b = iso(new Date(d.getFullYear(), q * 3 + 3, 0)); lab = "T" + (q + 1) + " " + d.getFullYear(); lim = iso(new Date(d.getFullYear(), q * 3 + 4, 0)); }
      const ca = enc(a, b, k); rows.push([lab, ca, (ca * r) / 100, lim, i === 0]);
    }
    const yr = enc(now.getFullYear() + "-01-01", now.getFullYear() + "-12-31", k);
    return `<div class="card"><h2>${esc(e.nom)}</h2><p class="note" style="margin:-6px 0 12px">Déclaration ${e.periodicite} · taux ${String(r).replace(".", ",")} %${e.acre ? " (ACRE)" : ""} · ${eur0(yr)} encaissés en ${now.getFullYear()} (plafond 83 600 €)</p>
    <div class="tablewrap"><table style="min-width:420px"><thead><tr><th>Période</th><th class="r">CA encaissé</th><th class="r">Cotisations</th><th>Avant le</th></tr></thead><tbody>${rows.map((x) => `<tr><td>${x[0]}${x[4] ? ' <span class="chip info">en cours</span>' : ""}</td><td class="r num"><b>${eur(x[1])}</b></td><td class="r num">≈ ${eur(Math.round(x[2]))}</td><td class="num">${sDate(x[3])}</td></tr>`).join("")}</tbody></table></div></div>`;
  }).join("");
  return `<div class="head"><div><h1>URSSAF</h1><p>Montants encaissés à déclarer sur autoentrepreneur.urssaf.fr, chacun pour sa micro-entreprise. À déclarer même à 0 €.</p></div><a class="btn" href="https://autoentrepreneur.urssaf.fr" target="_blank" rel="noopener">Ouvrir le site URSSAF</a></div><div class="grid2 even">${cards}</div><p class="note" style="margin-top:14px">Estimation : 25,6 % (BNC 2026) ou environ 19,2 % avec l'ACRE. Le montant exact est calculé par l'URSSAF.</p>`;
};
VIEWS.reglages = function () {
  if (!S.tplEdit) S.tplEdit = JSON.parse(JSON.stringify(modeles()));
  const field = (k, f, l, h, t, attr) => `<label class="f${t === "area" ? " full" : ""}">${l}${h ? ` <span class="h">${h}</span>` : ""}${t === "area" ? `<textarea data-k="${k}" data-f="${f}">${esc(em(k)[f])}</textarea>` : `<input data-k="${k}" data-f="${f}" value="${esc(em(k)[f])}"${attr || ""}>`}</label>`;
  const n = D.pub ? +D.pub.places_restantes : 5;
  const SEC = [["set-ent", "Mon entreprise"], ["set-doc", "Devis et factures"], ["set-auto", "Envois automatiques"], ["set-tpl", "Modèles de réponse"], ["set-notif", "Notifications"], ["set-site", "Site"], ["set-team", "Équipe"], ["set-save", "Sauvegarde"]];
  return `<div class="head"><div><h1>Réglages</h1><p>Tout se règle ici. Rien n'est enregistré tant que tu n'as pas cliqué sur « Enregistrer », en bas.</p></div></div>
  <div class="set">
  <nav class="set-nav" aria-label="Sommaire des réglages">${SEC.map((s) => `<button type="button" data-setgo="${s[0]}">${s[1]}</button>`).join("")}</nav>
  <div class="set-body">
    <section class="card set-sec" id="set-ent"><h2>Mon entreprise</h2><p class="note">Repris sur les devis, les factures et les mails. Chacun a sa micro-entreprise.</p>
      <div class="set-2">${["hugo", "lucas"].map((k) => `<div class="set-em"><h3>${esc(em(k).nom)} EI</h3><div class="fgrid">${field(k, "nom", "Nom")}${field(k, "siret", "SIRET / SIREN", "9 chiffres en attendant les 14 du SIRET", "", ' inputmode="numeric"')}${field(k, "email", "Email", "", "", ' type="email" inputmode="email" autocapitalize="off"')}${field(k, "tel", "Téléphone", "facultatif", "", ' type="tel" inputmode="tel"')}${field(k, "adresse", "Adresse de l'entreprise", "", "area")}${field(k, "iban", "IBAN")}${field(k, "bic", "BIC")}
        <label class="f full">Lien de paiement par carte <span class="h">SumUp, Stripe ou PayPal, facultatif</span><input data-k="${k}" data-f="lien" value="${esc(em(k).lien)}" placeholder="https://" inputmode="url" autocapitalize="off"></label>
        <label class="f">Déclaration URSSAF<select data-k="${k}" data-f="periodicite"><option value="trimestrielle"${em(k).periodicite !== "mensuelle" ? " selected" : ""}>Trimestrielle</option><option value="mensuelle"${em(k).periodicite === "mensuelle" ? " selected" : ""}>Mensuelle</option></select></label>
        <label class="f">ACRE la 1re année<select data-k="${k}" data-f="acre"><option value="1"${em(k).acre ? " selected" : ""}>Oui (≈ 19,2 %)</option><option value="0"${!em(k).acre ? " selected" : ""}>Non (25,6 %)</option></select></label></div></div>`).join("")}</div></section>
    <section class="card set-sec" id="set-doc"><h2>Devis et factures</h2><p class="note">Règles appliquées à chaque nouveau document.</p><div class="fgrid three">
      <label class="f">Validité des devis <span class="h">en jours</span><input id="sValid" type="number" inputmode="numeric" min="1" value="${cfg().validite}"></label>
      <label class="f">Délai de paiement des factures <span class="h">en jours</span><input id="sDelay" type="number" inputmode="numeric" min="0" value="${cfg().delai}"></label>
      <label class="f">Acompte à la commande <span class="h">en %</span><input id="sDeposit" type="number" inputmode="numeric" min="0" max="100" value="${cfg().acompte}"></label></div></section>
    <section class="card set-sec" id="set-auto"><h2>Envois automatiques</h2><p class="note">Du lundi au vendredi entre 9 h et 11 h, l'appli envoie toute seule le 1er mail aux prospects « à contacter » qui ont une adresse (priorité sous 50), puis une seule relance s'ils n'ont pas répondu. Un prospect qui répond n'est plus relancé, et « STOP » l'arrête. Les mails partent de equipe@tissaweb.fr, signés Hugo.</p><div class="fgrid">
      <label class="f">Envoi automatique<select id="sAuto"><option value="1"${cfg().auto_prospect === true ? " selected" : ""}>Activé</option><option value="0"${cfg().auto_prospect !== true ? " selected" : ""}>Coupé</option></select></label>
      <label class="f">Mails automatiques par jour <span class="h">maximum</span><input id="sAutoN" type="number" inputmode="numeric" min="1" max="20" value="${cfg().auto_par_jour || 5}"></label>
      <label class="f">Relance automatique après <span class="h">en jours</span><input id="sAutoR" type="number" inputmode="numeric" min="2" max="30" value="${cfg().auto_relance_jours || 7}"></label>
      <label class="f">Rappel « à relancer » après un mail envoyé à la main <span class="h">en jours</span><input id="sRel" type="number" inputmode="numeric" min="1" value="${cfg().relance_prospect}"></label></div></section>
    <section class="card set-sec" id="set-tpl"><h2>Modèles de réponse</h2><p class="note">Les boutons « Réponses prêtes » qui apparaissent quand tu réponds à un mail. Tu peux écrire <code>{prenom}</code>, <code>{entreprise}</code> et <code>{lien}</code> (lien de l'aperçu du site) : ils sont remplacés tout seuls quand l'information est connue. La signature est ajoutée à l'envoi.</p><div id="tplBox">${tplEditHTML()}</div></section>
    <section class="card set-sec" id="set-notif"><h2>Notifications</h2><p class="note">Reçois une notification pour chaque nouvelle demande, chaque nouveau mail, et un résumé chaque matin à 8 h. À activer sur chaque appareil (iPhone : depuis l'icône de l'écran d'accueil).</p><div class="actions"><button class="btn" type="button" data-pushon>Activer sur cet appareil</button></div></section>
    <section class="card set-sec" id="set-site"><h2>Site</h2><p class="note">Nombre de places encore disponibles à −30 %. Le compteur s'affiche sur tissaweb.fr (à 0, il disparaît).</p><div class="fgrid three"><label class="f">Places restantes<input id="sPlaces" type="number" inputmode="numeric" min="0" max="20" value="${isNaN(n) ? 5 : n}"></label></div></section>
    <section class="card set-sec" id="set-team"><h2>Équipe</h2><ul class="list">${D.equipe.map((u) => `<li class="item"><div><b>${esc(u.nom)}</b><small>${esc(u.email)}</small></div></li>`).join("")}</ul></section>
    <section class="card set-sec" id="set-save"><h2>Sauvegarde</h2><p class="note">Télécharge toutes vos données (clients, prospects, devis, factures, agenda, notes, mails) dans un fichier Excel. Pratique pour garder une copie ou pour ton comptable.</p><div class="actions"><button class="btn" type="button" data-export>Télécharger en Excel</button></div></section>
  </div></div>
  <div class="savebar"><span class="note" id="saveState">${S.setDirty ? "Changements non enregistrés" : "Aucun changement à enregistrer"}</span><button class="btn primary" type="button" id="saveCfg"${S.setDirty ? "" : " disabled"}>Enregistrer</button></div>`;
};

/* ================= panneaux ================= */
function openSheet(title, renderFn) { S.sheetRender = () => { const back = keepUi($("sheetBody")); $("sheetTitle").textContent = typeof title === "function" ? title() : title; $("sheetBody").innerHTML = renderFn(); hydratePv($("sheetBody")); back(); }; S.sheetRender(); $("sheet").hidden = false; document.body.style.overflow = "hidden"; document.body.classList.add("has-sheet"); $("sheet").querySelector("section").scrollTop = 0; }
function closeSheet() { $("sheet").hidden = true; S.sheetRender = null; S.mail = null; document.body.style.overflow = ""; document.body.classList.remove("has-sheet"); }

function sheetDemande(id) {
  openSheet("Demande du site", () => {
    const d = byId("demandes", id); if (!d) return "<p>Introuvable.</p>";
    return `<div class="row"><span class="chip ${DSTAT[d.statut] ? DSTAT[d.statut][1] : ""}">${DSTAT[d.statut] ? DSTAT[d.statut][0] : esc(d.statut)}</span><span class="note">Reçue ${ago(d.created_at)}${d.traite_par ? " · traitée par " + esc(d.traite_par) : ""}</span></div>
    <div class="card"><h2>${esc(d.nom)}</h2><div class="fgrid"><div><span class="eyebrow">Email</span><br><a href="mailto:${esc(d.email)}">${esc(d.email)}</a></div><div><span class="eyebrow">Téléphone</span><br>${d.telephone ? `<a href="tel:${esc(d.telephone.replace(/\s/g, ""))}">${esc(d.telephone)}</a>` : "—"}</div><div><span class="eyebrow">Activité</span><br>${esc(d.activite || "—")}</div><div><span class="eyebrow">Offre</span><br>${esc(d.offre || "—")}</div>${d.message ? `<div class="full"><span class="eyebrow">Message</span><p style="margin:4px 0 0;white-space:pre-line">${esc(d.message)}</p></div>` : ""}</div></div>
    <div class="actions">${demActs(d, "btn")}${d.statut === "nouvelle" ? `<button class="btn" type="button" data-demstat="repondu" data-id="${d.id}">Marquer comme répondu</button>` : ""}${d.statut !== "archivee" ? `<button class="btn ghost" type="button" data-demstat="archivee" data-id="${d.id}">Archiver</button>` : ""}<button class="btn ghost danger" type="button" data-demstat="spam" data-id="${d.id}">Spam</button><button class="btn ghost danger" type="button" data-danger data-deldem="${d.id}">Supprimer</button></div>
`;
  });
}
const PDF = ["pEnt", "pAct", "pTel", "pMail", "pAdr", "pAng", "pNotes"], PDK = (id) => "tw-pdraft-" + (id || "new");
function pDraft(id) { try { return JSON.parse(localStorage.getItem(PDK(id)) || "null"); } catch (e) { return null; } }
function pDraftDel(id) { try { localStorage.removeItem(PDK(id)); } catch (e) {} }
document.addEventListener("input", (e) => {
  if (!PDF.includes(e.target.id)) return;
  const sv = document.querySelector("[data-prsave]"), id = sv ? sv.dataset.prsave : "";
  const d = { entreprise: $("pEnt").value, activite: $("pAct").value, tel: $("pTel").value, email: $("pMail").value, adresse: $("pAdr").value, angle: $("pAng").value, notes: $("pNotes").value };
  try { localStorage.setItem(PDK(id), JSON.stringify(d)); } catch (err) {}
});
/* fiche d'une école TissAlternance (pas de maquette de site ici) */
function sheetEcole(id) {
  openSheet("École · TissAlternance", () => {
    const p = byId("prospects", id); if (!p) return "<p>Introuvable.</p>";
    const s = prState(p), dom = (m) => (m || "").split("@")[1] || "~";
    const e = ((S.eco && S.eco.espaces) || []).find((x) => dom(x.email) === dom(p.email));
    const fin = e && e.fin ? Date.parse(e.fin) : 0, j = fin ? Math.ceil((fin - Date.now()) / 86400000) : null;
    const espace = e ? `<div class="item ${e.pack === "essai" ? "info" : e.pack === "attente" ? "warn" : "ok"}"><div><b>Espace école créé</b><small>${e.classes} classe${e.classes > 1 ? "s" : ""} · ${e.eleves} élève${e.eleves > 1 ? "s" : ""} · ${e.pack === "essai" ? "essai, encore " + j + " j" : e.pack === "attente" ? "en attente du SIRET" : "Pack " + esc(e.pack) + (fin ? " jusqu'au " + sDate(new Date(fin).toISOString().slice(0, 10)) : "")}</small></div><a class="btn sm" href="/alternance/prof.html#${esc(e.prof_code)}" target="_blank" rel="noopener">Ouvrir son espace</a></div>`
      : `<div class="item"><div><b>Pas encore d'espace école</b><small>Envoie-lui le lien pour créer son essai gratuit en 1 minute.</small></div><a class="btn sm" href="https://tissaweb.fr/alternance/ecoles.html#essai" target="_blank" rel="noopener">Lien essai</a></div>`;
    const sujet = "TissAlternance pour vos élèves – " + p.entreprise;
    const corps = `Bonjour,\n\nJe me permets de revenir vers vous au sujet de TissAlternance, l'appli qui aide vos élèves à trouver leur alternance (CV, entreprises qui recrutent autour d'eux, candidatures envoyées depuis leur propre adresse) avec un tableau de bord pour suivre toute la classe.\n\nVous pouvez tester gratuitement pendant 30 jours, sans engagement : https://tissaweb.fr/alternance/ecoles.html#essai\n\nSeriez-vous disponible pour une courte visio de 15 minutes cette semaine ?\n\nBien à vous,\nHugo Thirion – TissAlternance`;
    return `<div class="row"><span class="chip ${s[1]}">${s[0]}</span><span class="note">${p.nb_contacts || 0} mail(s) envoyé(s)${p.dernier_contact ? " · dernier le " + sDate(p.dernier_contact) : ""}</span></div>
    <div class="actions">${["contacte", "interesse", "client", "pas_interesse"].filter((k) => k !== p.statut).map((k) => `<button class="btn${k === "client" ? " primary" : ""}" type="button" data-prstat="${k}" data-id="${p.id}">${PSTAT[k][0]}</button>`).join("")}</div>
    ${espace}
    <div class="card"><h2>${esc(p.entreprise)}</h2><p class="note">${esc(p.adresse || "")}</p>
      <div class="actions">${p.email ? `<a class="btn" href="mailto:${esc(p.email)}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps.replace(/\\n/g, "\n"))}">✉️ Relancer par mail</a>` : ""}${p.tel ? `<a class="btn" href="tel:${esc(p.tel.replace(/\s/g, ""))}">📞 Appeler ${esc(p.tel)}</a>` : ""}</div>
      <div class="fgrid" style="margin-top:12px">
      <label class="f full">École<input id="pEnt" value="${esc(p.entreprise)}"></label>
      <label class="f">Email<input id="pMail" type="email" value="${esc(p.email)}"></label>
      <label class="f">Téléphone<input id="pTel" value="${esc(p.tel)}"></label>
      <label class="f full">Notes <span class="h">appel, nom du contact, prochaine étape</span><textarea id="pNotes">${esc(p.notes)}</textarea></label>
      <input id="pAct" type="hidden" value="${esc(p.activite)}"><input id="pAdr" type="hidden" value="${esc(p.adresse)}"><input id="pAng" type="hidden" value="${esc(p.angle)}"></div>
      <div class="actions" style="margin-top:12px"><button class="btn" type="button" data-prsave="${p.id}">Enregistrer</button><button class="btn ghost danger" type="button" data-prdel="${p.id}">Supprimer</button></div></div>
    ${prospectHistory(p)}`;
  });
}
function sheetProspect(id) {
  if (id) { const pp = byId("prospects", id); if (pp && isEcole(pp)) return sheetEcole(id); }
  if (S.pModeleFor !== id) { S.pModele = "auto"; S.pModeleFor = id; }
  const blank = { id: null, entreprise: "", activite: "", adresse: "", email: "", tel: "", angle: "", notes: "", statut: "a_contacter" };
  openSheet(() => (id ? "Prospect" : "Nouveau prospect"), () => {
    const base = id ? byId("prospects", id) : blank; if (!base) return "<p>Introuvable.</p>";
    const dr = pDraft(id), p = dr ? Object.assign({}, base, dr) : base;
    const m = id && p.email ? mailProspect(p, S.pModele || "auto") : null; S.mail = m; const s = prState(p);
    const tel = (p.tel || "").replace(/[^\d+]/g, ""), maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([p.entreprise, p.adresse].filter(Boolean).join(" "));
    const hasConv = !!p.email && D.messages.some((x) => convKey(x) === p.email.toLowerCase()), wide = !phone();
    const ico = (attr, icon, label, tag) => `<${tag || "button"} class="ico" ${tag ? "" : 'type="button" '}${attr}>${ic(icon)}<span>${label}</span></${tag || "button"}>`;
    const main = tel ? `<a class="btn primary big" href="tel:${tel}">${ic("phone")}Appeler ${esc(p.tel)}</a>` : m ? `<button class="btn primary big" type="button" data-compose>${ic("mail")}Écrire à ${esc(p.entreprise)}</button>` : `<a class="btn primary big" href="${esc(maps)}" target="_blank" rel="noopener">${ic("pin")}Y aller (itinéraire)</a>`;
    const stat = p.statut !== "client"
      ? `${p.email && p.statut !== "pas_interesse" ? `<button class="btn" type="button" data-prsent="${p.id}">J'ai envoyé le mail</button>` : ""}<button class="btn" type="button" data-prstat="interesse" data-id="${p.id}">Intéressé</button><button class="btn" type="button" data-pr2devis="${p.id}">Devenu client → devis</button><button class="btn" type="button" data-prstat="pas_interesse" data-id="${p.id}">Pas intéressé</button>`
      : p.client_id ? `<a class="btn" href="#client/${p.client_id}" data-close>Voir la fiche client</a>` : "";
    const sec = (k, title, html, open) => `<details class="sec" data-fold="${k}"${foldOpen(k, open)}><summary>${title}</summary><div class="sec-in">${html}</div></details>`;
    return `${id ? `<div class="pr-top"><div><b class="pr-name">${esc(p.entreprise)}</b><small>${esc([p.activite, p.adresse].filter(Boolean).join(" · "))}</small></div><span class="chip ${s[1]}">${s[0]}</span></div>
    <p class="note">${p.nb_contacts || 0} mail${(p.nb_contacts || 0) > 1 ? "s" : ""} envoyé${(p.nb_contacts || 0) > 1 ? "s" : ""}${p.dernier_contact ? " · dernier le " + sDate(p.dernier_contact) : ""}${p.prochaine_action ? " · relance prévue le " + sDate(p.prochaine_action) : ""}</p>
    ${main}
    <div class="icos">${tel && m ? ico("data-compose", "mail", "Écrire") : ""}${hasConv ? ico(`data-conv="${esc(p.email.toLowerCase())}"`, "inbox", "Ses mails") : ""}${tel && /^(\+33|0)[67]/.test(tel) ? ico(`href="sms:${tel}"`, "send", "SMS", "a") : ""}${tel || m ? ico(`href="${esc(maps)}" target="_blank" rel="noopener"`, "pin", "Itinéraire", "a") : ""}${ico(`data-rdvnew data-pid="${p.id}"`, "cal", "Rendez-vous")}</div>
    ${stat ? `<details class="menu"><summary class="btn">${ic("check")}Changer le statut<span class="menu-cur">${s[0]}</span></summary><div class="menu-list">${stat}</div></details>` : ""}` : ""}
    ${p.statut !== "client" && id && !p.email ? `<p class="alert warn">Pas d'adresse mail : passe en boutique ou appelle, puis note le résultat ici.</p>` : ""}
    ${m ? sec("pr-mail", "Mail prêt à envoyer", `<label class="f">Modèle de mail<select id="pModele">${PMODELES.map(([k, l]) => `<option value="${k}"${(S.pModele || "auto") === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>` + mailBlock(m, { kind: "prospect", id: p.id }), wide) : ""}
    ${id ? sec("pr-site", "Aperçu de son futur site", pvBlock(p), wide) + prospectShort(p) : ""}
    ${dr ? `<p class="alert warn">Ce que tu avais écrit a été récupéré (pas encore enregistré). <button class="btn sm ghost" type="button" data-pdraftclear="${id || ""}">Effacer</button></p>` : ""}
    ${((form) => (id ? sec("pr-form", "Coordonnées et notes", form, wide || !!dr) : form))(`<div class="card"><div class="fgrid">
      <label class="f full">Commerce<input id="pEnt" value="${esc(p.entreprise)}" autocapitalize="words"></label>
      <label class="f">Activité<input id="pAct" value="${esc(p.activite)}"></label>
      <label class="f">Téléphone<input id="pTel" type="tel" inputmode="tel" autocomplete="off" value="${esc(p.tel)}"></label>
      <label class="f">Email<input id="pMail" type="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(p.email)}"></label>
      <label class="f">Adresse<input id="pAdr" value="${esc(p.adresse)}"></label>
      <label class="f full">Argument pour le mail <span class="h">ce qui manque à ce commerce</span><textarea id="pAng">${esc(p.angle)}</textarea></label>
      <label class="f full">Notes<textarea id="pNotes">${esc(p.notes)}</textarea></label></div>
      <div class="actions${id ? "" : " stick"}" style="margin-top:12px"><button class="btn ${id ? "" : "primary"}" type="button" data-prsave="${id || ""}">Enregistrer</button>${id ? `<button class="btn ghost danger" type="button" data-prdel="${id}">Supprimer</button>` : ""}</div></div>`)}
    ${id ? prospectHistory(p) : ""}`;
  });
}
function sheetClient(id, after) {
  openSheet(id ? "Modifier le client" : "Nouveau client", () => {
    const c = id ? client(id) : {};
    return `<div class="fgrid"><label class="f full">Entreprise<input id="cEnt" value="${esc(c.entreprise)}"></label><label class="f">Nom du contact<input id="cNom" value="${esc(c.nom)}"></label><label class="f">Email<input id="cMail" type="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(c.email)}"></label><label class="f">Téléphone<input id="cTel" type="tel" inputmode="tel" value="${esc(c.tel)}"></label><label class="f">SIREN <span class="h">pour les clients pros</span><input id="cSiren" value="${esc(c.siren)}"></label><label class="f full">Adresse<textarea id="cAdr">${esc(c.adresse)}</textarea></label><label class="f full">Notes<textarea id="cNotes">${esc(c.notes)}</textarea></label></div>
    <div class="actions stick"><button class="btn primary" type="button" id="cSave">Enregistrer</button>${id ? `<button class="btn ghost danger" type="button" id="cDel">Supprimer</button>` : ""}</div><p class="alert bad" id="cDelAsk" hidden>Supprimer ce client ? Ses documents restent. <button class="btn sm danger" type="button" id="cDelYes">Oui, supprimer</button></p>`;
  });
  $("cSave").onclick = async () => {
    const d = { entreprise: $("cEnt").value.trim(), nom: $("cNom").value.trim(), email: $("cMail").value.trim(), tel: $("cTel").value.trim(), siren: $("cSiren").value.trim(), adresse: $("cAdr").value.trim(), notes: $("cNotes").value.trim() };
    if (!d.entreprise && !d.nom) return toast("Indique l'entreprise ou le nom");
    const c = id ? await upd("clients", id, d) : await ins("clients", Object.assign(d, { source: "Ajout manuel" }));
    toast("Client enregistré"); if (after) after(c); else { closeSheet(); location.hash = "#client/" + c.id; rerender(); }
  };
  if (id) { $("cDel").onclick = () => ($("cDelAsk").hidden = false); $("cDelYes").onclick = async () => { await del("clients", id); closeSheet(); location.hash = "#clients"; }; }
}
function sheetAbo(id, cid) {
  openSheet(id ? "Abonnement de maintenance" : "Nouvel abonnement", () => {
    const a = id ? byId("abonnements", id) : { client_id: cid || "", emetteur: S.me ? S.me.emetteur : "hugo", libelle: "Maintenance mensuelle", montant: 30, debut: today(), actif: true };
    return `<div class="fgrid"><label class="f full">Client<select id="aCli">${clientOptions(a.client_id)}</select></label><label class="f">Facturé par<select id="aEm"><option value="hugo"${a.emetteur === "hugo" ? " selected" : ""}>Hugo</option><option value="lucas"${a.emetteur === "lucas" ? " selected" : ""}>Lucas</option></select></label><label class="f">Montant mensuel (€)<input id="aMt" type="number" step="0.01" inputmode="decimal" value="${a.montant}"></label><label class="f full">Libellé sur la facture<input id="aLib" value="${esc(a.libelle)}"></label><label class="f">Début<input id="aDeb" type="date" value="${a.debut}"></label><label class="f">État<select id="aAct"><option value="1"${a.actif ? " selected" : ""}>Active</option><option value="0"${!a.actif ? " selected" : ""}>Arrêtée</option></select></label></div>
    <p class="note">La facture du mois est préparée automatiquement à l'ouverture de l'appli, à partir du mois de début.</p>
    <div class="actions stick"><button class="btn primary" type="button" id="aSave">Enregistrer</button>${id ? `<button class="btn ghost danger" type="button" id="aDel">Supprimer</button>` : ""}</div>`;
  });
  $("aSave").onclick = async () => {
    const d = { client_id: $("aCli").value || null, emetteur: $("aEm").value, montant: +$("aMt").value || 0, libelle: $("aLib").value.trim() || "Maintenance mensuelle", debut: $("aDeb").value || today(), actif: $("aAct").value === "1" };
    if (!d.client_id) return toast("Choisis un client");
    if (id) await upd("abonnements", id, d); else { await ins("abonnements", d); await log("abonnement", `Maintenance ${eur(d.montant)}/mois ajoutée`, { client_id: d.client_id }); }
    await abonnementsDuMois(); closeSheet(); toast("Abonnement enregistré"); rerender();
  };
  if (id) $("aDel").onclick = async () => { await del("abonnements", id); closeSheet(); rerender(); };
}
function sheetProjet(id) {
  S.curProjet = id;
  openSheet(() => (byId("projets", id) || {}).titre || "Projet", () => {
    const pj = byId("projets", id); if (!pj) return "<p>Introuvable.</p>";
    const d = pj.devis_id ? byId("pieces", pj.devis_id) : null, fs = D.pieces.filter((f) => f.type === "facture" && ((pj.devis_id && f.devis_id === pj.devis_id) || f.projet_id === pj.id));
    return `${projetMini(pj)}<div class="steps">${(pj.etapes || []).map((e, i) => `<label class="${e.done ? "done" : ""}"><input type="checkbox" data-step="${i}" ${e.done ? "checked" : ""}><span>${esc(e.t)}</span><small>${e.date ? sDate(e.date) : ""}</small></label>`).join("")}</div>
    <div class="card"><div class="fgrid"><label class="f">Livraison prévue<input id="jPrev" type="date" value="${pj.date_prevue || ""}"></label><label class="f">Adresse du site <span class="h">une fois en ligne</span><input id="jUrl" value="${esc(pj.url_site)}" placeholder="https://"></label><label class="f full">Notes <span class="h">accès, couleurs, demandes du client…</span><textarea id="jNotes">${esc(pj.notes)}</textarea></label></div><div class="actions" style="margin-top:12px"><button class="btn" type="button" id="jSave">Enregistrer</button><a class="btn ghost" href="#client/${pj.client_id}">Fiche client</a>${pj.statut === "termine" && !D.abonnements.some((a) => a.client_id === pj.client_id) ? `<button class="btn primary" type="button" data-newabo="${pj.client_id}">Proposer la maintenance</button>` : ""}<button class="btn ghost danger" type="button" data-danger data-delprojet="${pj.id}">Supprimer le projet</button></div></div>
    <div class="card"><h2>Documents</h2><ul class="list">${[d].concat(fs).filter(Boolean).map((p) => `<li class="item click" data-piece="${p.id}"><div><b>${kindLabel(p)} ${esc(p.numero)}</b><small>${eur(total(p))}</small></div>${chip(p)}</li>`).join("") || "<li class='note'>Aucun</li>"}</ul></div>`;
  });
}
function clientOptions(sel) {
  return `<option value="">Choisir un client…</option>` + D.clients.slice().sort((a, b) => (a.entreprise || a.nom || "").localeCompare(b.entreprise || b.nom || "")).map((c) => `<option value="${c.id}"${c.id === sel ? " selected" : ""}>${esc((c.entreprise || c.nom) + (c.entreprise && c.nom ? " · " + c.nom : ""))}</option>`).join("") + `<option value="__new">+ Nouveau client…</option>`;
}
function lineHTML(l) { return `<div class="line"><textarea class="ld" rows="2" aria-label="Désignation" placeholder="Désignation">${esc(l.desc || "")}</textarea><input class="lq num" type="number" step="1" inputmode="numeric" aria-label="Quantité" value="${l.qte == null ? 1 : l.qte}"><input class="lp num" type="number" step="0.01" inputmode="decimal" aria-label="Prix unitaire" value="${l.pu == null ? "" : l.pu}" placeholder="Prix €"><button type="button" class="btn sm ghost" data-rmline aria-label="Supprimer la ligne">✕</button></div>`; }
function edLines() { return Array.from(document.querySelectorAll("#eLines .line")).map((r) => ({ desc: r.querySelector(".ld").value.trim(), qte: parseFloat(r.querySelector(".lq").value) || 0, pu: parseFloat(r.querySelector(".lp").value) || 0 })).filter((l) => l.desc || l.pu); }
function edTotal() { $("eTotal").textContent = eur(edLines().reduce((a, l) => a + l.qte * l.pu, 0)); }
function sheetEditor(id, cid) {
  const p = id ? byId("pieces", id) : null;
  openSheet(p ? "Modifier " + p.numero : "Nouveau devis", () => `${p && p.demande ? `<p class="alert info">Demande du client : ${esc(p.demande)}</p>` : ""}
    <div class="fgrid"><label class="f">Émis par<select id="eEm" ${p ? "disabled" : ""}><option value="hugo">Hugo Thirion</option><option value="lucas">Lucas Paris</option></select></label><label class="f">Date<input id="eDate" type="date" value="${p ? p.date : today()}"></label><label class="f full">Client<select id="eCli">${clientOptions(p ? p.client_id : cid)}</select></label></div>
    <div><span class="eyebrow">Prestations</span><div class="quick" style="margin-top:8px">${QUICK.map((q, i) => `<button type="button" class="btn sm" data-q="${i}">+ ${esc(q.l)}</button>`).join("")}</div><div class="lines" id="eLines" style="margin-top:10px">${(p ? p.lignes : []).map(lineHTML).join("")}</div><button class="btn sm" type="button" id="addLine" style="margin-top:8px">+ Ligne libre</button></div>
    <div class="totalbar"><span>Total</span><span class="num" id="eTotal">0,00 €</span></div>
    <label class="f">Note sur le document <span class="h">facultatif</span><textarea id="eNote">${esc(p ? p.note : "")}</textarea></label>
    <div class="actions stick"><button class="btn primary" type="button" id="eSave">Enregistrer le devis</button></div>`);
  $("eEm").value = p ? p.emetteur : (S.me ? S.me.emetteur : "hugo"); edTotal();
  $("eLines").addEventListener("input", edTotal);
  $("addLine").onclick = () => { $("eLines").insertAdjacentHTML("beforeend", lineHTML({ qte: 1 })); };
  $("eCli").onchange = function () { if (this.value === "__new") { this.value = ""; const keep = { lignes: edLines(), note: $("eNote").value }; sheetClient(null, (c) => { sheetEditor(id, c.id); $("eLines").innerHTML = keep.lignes.map(lineHTML).join(""); $("eNote").value = keep.note; edTotal(); }); } };
  $("eSave").onclick = async () => {
    const lignes = edLines(), cli = $("eCli").value; if (!cli) return toast("Choisis un client"); if (!lignes.length) return toast("Ajoute au moins une prestation");
    let r;
    if (p) { const patch = { date: $("eDate").value || today(), client_id: cli, lignes, note: $("eNote").value.trim() }; if (p.type === "facture") patch.echeance = addDays(patch.date, p.kind === "acompte" ? 0 : cfg().delai); r = await upd("pieces", p.id, patch); }
    else { r = await insPiece({ type: "devis", emetteur: $("eEm").value, client_id: cli, date: $("eDate").value || today(), lignes, note: $("eNote").value.trim(), statut: "brouillon" }); await log("devis", `Devis ${r.numero} créé (${eur(total(r))})`, { client_id: cli }); }
    toast("Enregistré"); sheetPiece(r.id); render();
  };
}
function paperHTML(p) {
  const e = em(p.emetteur), c = client(p.client_id) || {}, isF = p.type === "facture";
  return `<div class="paper"><div class="ph"><div><div class="pt">Tissa<em>Web</em></div><div style="margin-top:8px"><b>${esc(e.nom)} EI</b><br>${esc(e.adresse || "Adresse à compléter").replace(/\n/g, "<br>")}<br>${e.siret ? idLab(e.siret) + " : " + esc(idVal(e.siret)) : "SIRET : en cours d'attribution"}<br>${esc(e.email)}</div></div><div class="meta"><span class="lbl">${kindLabel(p)}</span><b class="num">${esc(p.numero)}</b>Date : ${frDate(p.date)}${isF ? "<br>Échéance : " + (p.echeance > p.date ? frDate(p.echeance) : "à réception") : ""}${p.devis_ref ? "<br>Réf. devis : " + esc(p.devis_ref) : ""}</div></div>
  <div style="margin-bottom:16px"><div class="lbl">Client</div><b>${esc(c.entreprise || c.nom || "")}</b>${c.entreprise && c.nom ? "<br>" + esc(c.nom) : ""}${c.adresse ? "<br>" + esc(c.adresse).replace(/\n/g, "<br>") : ""}${c.siren ? "<br>SIREN : " + esc(c.siren) : ""}</div>
  <div style="overflow-x:auto"><table><thead><tr><th>Désignation</th><th class="r">Qté</th><th class="r">Prix unit.</th><th class="r">Total</th></tr></thead><tbody>${(p.lignes || []).map((l) => `<tr><td>${esc(l.desc)}</td><td class="r num">${String(l.qte).replace(".", ",")}</td><td class="r num">${eur(l.pu)}</td><td class="r num">${eur(l.qte * l.pu)}</td></tr>`).join("")}</tbody></table></div>
  <div class="ptotal"><div class="num">Total à payer : ${eur(total(p))}</div></div><div class="legal">${legalLines(p).map((x) => `<div>${esc(x)}</div>`).join("")}</div></div>`;
}
function legalLines(p) {
  const e = em(p.emetteur), L = ["TVA non applicable, art. 293 B du CGI."];
  if (p.type === "facture") {
    L.push(`Catégorie de l'opération : prestation de services. Paiement ${p.echeance > p.date ? "avant le " + frDate(p.echeance) : "à réception"}. Pas d'escompte pour paiement anticipé.`);
    L.push("En cas de retard de paiement : pénalités au taux de 3 fois le taux d'intérêt légal et, pour les professionnels, indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 du Code de commerce).");
    if (e.iban) L.push(`Règlement par virement : IBAN ${e.iban}${e.bic ? " · BIC " + e.bic : ""} · Référence : ${p.numero}`);
    if (e.lien) L.push("Paiement par carte : " + e.lien);
  } else L.push(`Devis valable ${cfg().validite} jours, jusqu'au ${frDate(addDays(p.date, cfg().validite))}. Acompte de ${cfg().acompte} % à la commande, solde à la livraison.`);
  return L;
}
function sheetPiece(id) {
  openSheet(() => { const p = byId("pieces", id); return p ? kindLabel(p) + " " + p.numero : "Document"; }, () => {
    const p = byId("pieces", id); if (!p) return "<p>Introuvable.</p>";
    const st = pState(p).k, isF = p.type === "facture", e = em(p.emetteur), a = [];
    a.push(`<button class="btn primary" type="button" data-pdf="${p.id}">Télécharger le PDF</button>`);
    if (st === "brouillon") a.push(`<button class="btn" type="button" data-edit="${p.id}">Modifier</button>`, `<button class="btn" type="button" data-sent="${p.id}">Marquer comme envoyé${isF ? "e" : ""}</button>`);
    if (p.type === "devis" && (st === "envoye" || st === "expire")) a.push(`<button class="btn dark" type="button" data-accept="${p.id}">Accepté par le client</button>`, `<button class="btn ghost" type="button" data-refuse="${p.id}">Refusé</button>`);
    if (p.type === "devis" && st === "accepte" && !D.pieces.some((f) => f.devis_id === p.id)) a.push(`<button class="btn" type="button" data-inv="acompte" data-id="${p.id}">Facture d'acompte</button>`);
    if (isF && (st === "envoye" || st === "retard")) a.push(`<button class="btn dark" type="button" data-payask="${p.id}">Marquer comme payée</button>`);
    if (st === "brouillon" || (p.type === "devis" && !D.pieces.some((f) => f.devis_id === p.id))) a.push(`<button class="btn ghost danger" type="button" data-pdel="${p.id}">Supprimer</button>`);
    const kind = st === "retard" ? "relance" : st === "payee" ? "merci" : "envoi"; const m = mailPiece(p, kind); S.mail = m;
    const linked = D.pieces.filter((f) => f.id !== p.id && ((p.devis_id && (f.id === p.devis_id || f.devis_id === p.devis_id)) || f.devis_id === p.id));
    const pj = D.projets.find((x) => x.devis_id === (p.devis_id || p.id));
    let warn = "";
    if (isF && !e.siret) warn += `<p class="alert warn">Le SIRET de ${esc(e.nom)} est vide : obligatoire sur une facture. Complète-le dans Réglages avant d'envoyer.</p>`;
    if (isF && !e.iban && !e.lien) warn += `<p class="alert warn">Ajoute ton IBAN ou un lien de paiement dans Réglages pour que le client sache comment payer.</p>`;
    if (st !== "brouillon" && st !== "accepte") warn += `<p class="alert info">${isF ? "Facture émise : elle n'est plus modifiable. En cas d'erreur, fais un avoir puis une nouvelle facture." : "Devis envoyé : il n'est plus modifiable."}</p>`;
    return `<div class="row">${chip(p)}<span class="note">${first(p.emetteur)} · <a href="#client/${p.client_id}">${esc(cname(p.client_id))}</a>${p.paye_le ? " · payée le " + sDate(p.paye_le) + (p.moyen ? " (" + esc(p.moyen) + ")" : "") : ""}</span></div>${warn}
    <div class="actions">${a.join("")}</div><p class="alert bad" id="pDelAsk" hidden>Supprimer définitivement ce document ? <button class="btn sm danger" type="button" data-pdelyes="${p.id}">Oui, supprimer</button></p>
    <div class="card" id="payBox" hidden><h2>Paiement reçu</h2><div class="fgrid"><label class="f">Date<input type="date" id="payDate" value="${today()}"></label><label class="f">Moyen<select id="payHow"><option>Virement</option><option>Carte</option><option>Espèces</option><option>Chèque</option></select></label></div><div class="actions" style="margin-top:12px"><button class="btn primary" type="button" data-payok="${p.id}">Confirmer le paiement</button></div></div>
    ${linked.length || pj ? `<div><span class="eyebrow">Lié</span><div class="actions" style="margin-top:6px">${linked.map((f) => `<button type="button" class="btn sm" data-piece="${f.id}">${kindLabel(f)} ${esc(f.numero)} ${chip(f)}</button>`).join("")}${pj ? `<button type="button" class="btn sm" data-projet="${pj.id}">Projet</button>` : ""}</div></div>` : ""}
    ${paperHTML(p)}${mailBlock(m, { kind: "piece", id: p.id })}`;
  });
}

/* ================= PDF ================= */
function clientRef(id) {
  const list = D.clients.slice().sort((a, b) => (a.created_at || "").localeCompare(b.created_at || ""));
  const i = list.findIndex((c) => c.id === id); return "C-" + String(i >= 0 ? i + 1 : 0).padStart(5, "0");
}
const CGV = [
  ["I. GÉNÉRALITÉS", "Les présentes conditions générales de vente (ci-après les « CGV ») régissent de manière exclusive les relations commerciales entre l'entrepreneur individuel émetteur du devis, exerçant sous le nom commercial TissaWeb (ci-après le « Prestataire »), et ses clients professionnels ou particuliers (ci-après le « Client »), pour toute prestation de conception, de réalisation, de mise en ligne, de référencement et de maintenance de sites internet (ci-après les « Prestations »). Toute commande implique l'adhésion entière et sans réserve du Client aux CGV, qui prévalent sur tout autre document, sauf conditions particulières expressément acceptées par écrit par le Prestataire. Les CGV applicables sont celles en vigueur à la date de la commande."],
  ["II. COMMANDES", "La commande est formée à la réception par le Prestataire du devis signé et revêtu de la mention « Bon pour accord », ou de son acceptation écrite par courrier électronique, et du paiement de l'acompte prévu. Le devis est valable pendant la durée indiquée ; au-delà, le Prestataire n'est plus tenu par les prix et délais proposés. Toute demande de modification ou d'extension de la commande après acceptation fait l'objet d'un devis complémentaire ou d'un avenant."],
  ["III. PRIX", "Les prix sont fixes, forfaitaires et exprimés en euros. TVA non applicable, article 293 B du Code général des impôts. Ils sont établis sur la base des informations fournies par le Client et du périmètre décrit au devis. Le nom de domaine, les licences, extensions, photographies ou services tiers ne sont pas compris, sauf mention expresse au devis."],
  ["IV. CONDITIONS DE RÈGLEMENT", "Sauf stipulation contraire du devis, un acompte de cinquante pour cent (50 %) du montant total est exigible à la commande et le solde est exigible à la livraison, avant la mise en ligne définitive du site. Les factures sont payables à réception ou à l'échéance indiquée, par virement bancaire ou par carte bancaire via le lien de paiement fourni. Aucun escompte n'est accordé en cas de paiement anticipé. Le paiement ne peut en aucun cas être suspendu ni faire l'objet d'une compensation."],
  ["V. RETARDS ET DÉFAUT DE PAIEMENT", "En cas de retard ou de défaut de paiement total ou partiel à l'échéance, toutes les sommes dues deviennent immédiatement exigibles. Le Prestataire peut suspendre l'exécution des Prestations en cours ainsi que la mise en ligne ou la maintenance du site jusqu'au complet paiement. Conformément à l'article L441-10 du Code de commerce, sont dues de plein droit, sans rappel préalable : des pénalités de retard calculées au taux égal à trois fois le taux d'intérêt légal, à compter du lendemain de la date d'échéance ; et, pour les clients professionnels, une indemnité forfaitaire pour frais de recouvrement de quarante euros (40 €) par facture impayée, susceptible d'être augmentée sur justificatif."],
  ["VI. CONTESTATION DE LA FACTURE", "Toute contestation relative à une facture doit être adressée par écrit au Prestataire dans un délai de quinze (15) jours à compter de sa réception. À défaut, la facture est réputée acceptée. La contestation d'une partie de la facture ne dispense pas le Client de régler la partie non contestée."],
  ["VII. DÉLAIS DE RÉALISATION", "Les délais indiqués au devis sont exprimés en jours ouvrés et donnés de bonne foi. Ils ne courent qu'à compter de la réception de l'acompte et de l'ensemble des éléments demandés au Client (textes, logo, photographies, horaires, accès techniques). Tout retard du Client dans la fourniture de ces éléments ou dans ses validations décale d'autant la date de livraison. Le dépassement d'un délai ne peut donner lieu à aucune pénalité ni à l'annulation de la commande."],
  ["VIII. OBLIGATIONS DU CLIENT – CONTENUS", "Le Client s'engage à collaborer activement à la réalisation du site et à fournir des contenus exacts, licites et dont il détient les droits d'utilisation (textes, images, marques, logos). Il garantit le Prestataire contre toute réclamation d'un tiers à ce titre. Le Client demeure seul responsable des informations publiées sur son site, notamment de ses mentions légales, de ses prix et de sa politique de confidentialité."],
  ["IX. VALIDATION – RECETTE – LIVRAISON", "Une maquette est soumise au Client pour validation. Deux (2) séries de modifications sont comprises dans le prix. À la livraison, le Client dispose d'un délai de sept (7) jours pour signaler par écrit toute anomalie ou non-conformité au devis. À défaut de réserve dans ce délai, ou dès la mise en ligne à la demande du Client, la Prestation est réputée acceptée sans réserve. Les corrections d'anomalies relevant du devis sont réalisées sans frais."],
  ["X. MODIFICATIONS ET PRESTATIONS SUPPLÉMENTAIRES", "Toute demande excédant le périmètre du devis (pages, fonctionnalités, séries de modifications supplémentaires, refonte de la maquette validée) fait l'objet d'un devis complémentaire. Le Prestataire peut refuser une modification incompatible avec les délais ou le budget convenus."],
  ["XI. CLAUSE DE RÉSERVE DE PROPRIÉTÉ", "Le transfert de propriété du site et des droits d'utilisation qui y sont attachés est subordonné au paiement intégral du prix. Jusqu'à ce paiement, le Prestataire conserve la propriété de ses créations et peut suspendre l'accès au site mis en ligne."],
  ["XII. PROPRIÉTÉ INTELLECTUELLE", "Après paiement intégral, le Client devient propriétaire du site réalisé spécifiquement pour lui et des éléments graphiques créés à cette fin, pour une utilisation dans le monde entier et pour la durée légale de protection. Les outils, méthodes, bibliothèques de code et éléments génériques utilisés par le Prestataire restent sa propriété ou celle de leurs auteurs, le Client bénéficiant d'un droit d'utilisation pour son site."],
  ["XIII. NOM DE DOMAINE ET HÉBERGEMENT", "Le nom de domaine est enregistré au nom du Client, qui en reste propriétaire et en supporte le coût de renouvellement annuel. Lorsque le Prestataire se charge des démarches, il agit en qualité de mandataire du Client. L'hébergement est assuré par un prestataire tiers ; le Prestataire ne saurait être tenu responsable de ses interruptions ou défaillances."],
  ["XIV. MAINTENANCE", "La maintenance est une option souscrite sans engagement de durée et facturée mensuellement à terme à échoir. Elle comprend l'hébergement, les mises à jour de sécurité, les sauvegardes et les petites modifications de contenu (horaires, textes, photos, offres), dans une limite raisonnable. Elle peut être résiliée par chacune des parties par écrit, avec effet à la fin du mois en cours. À la résiliation, le Prestataire remet au Client, à sa demande, les fichiers de son site."],
  ["XV. GARANTIES – RESPONSABILITÉ", "Le Prestataire est tenu d'une obligation de moyens. Il garantit la conformité du site au devis lors de sa livraison. Sa responsabilité ne peut être engagée en cas de mauvaise utilisation du site, de modification réalisée par le Client ou un tiers, de défaillance de l'hébergeur, du registre de noms de domaine ou des réseaux, ni au titre des résultats commerciaux ou de positionnement dans les moteurs de recherche, qui ne peuvent être garantis. En tout état de cause, la responsabilité du Prestataire est limitée au montant effectivement payé par le Client au titre de la commande concernée."],
  ["XVI. FORCE MAJEURE", "Aucune des parties ne pourra être tenue responsable d'un manquement à ses obligations résultant d'un cas de force majeure au sens de l'article 1218 du Code civil. Les obligations sont suspendues pendant la durée de l'événement. Si celui-ci se prolonge au-delà de trente (30) jours, chaque partie peut résilier la commande par écrit, les Prestations déjà réalisées restant dues."],
  ["XVII. RÉSOLUTION – RÉSILIATION", "En cas de manquement grave de l'une des parties à ses obligations, non réparé dans un délai de quinze (15) jours après mise en demeure écrite, l'autre partie peut résoudre la commande de plein droit. En cas d'annulation de la commande par le Client après son acceptation, l'acompte reste acquis au Prestataire et les travaux réalisés au-delà de l'acompte sont facturés au prorata."],
  ["XVIII. DONNÉES PERSONNELLES", "Les données personnelles du Client sont traitées par le Prestataire pour la gestion de la relation commerciale, la facturation et le respect de ses obligations légales, et conservées pour la durée nécessaire à ces finalités (dix ans pour les pièces comptables). Conformément au RGPD, le Client dispose d'un droit d'accès, de rectification, d'effacement, de limitation et d'opposition, qu'il peut exercer à l'adresse contact@tissaweb.fr, ainsi que du droit d'introduire une réclamation auprès de la CNIL. Lorsque le site du Client collecte des données de ses visiteurs, le Client en est le responsable de traitement."],
  ["XIX. CONFIDENTIALITÉ", "Chaque partie s'engage à garder confidentielles les informations non publiques communiquées par l'autre partie, notamment les accès techniques, et à ne les utiliser que pour l'exécution des Prestations."],
  ["XX. RÉFÉRENCES COMMERCIALES", "Sauf refus écrit du Client, le Prestataire peut mentionner le nom du Client et présenter le site réalisé à titre de référence sur ses supports de communication, et apposer une mention discrète « Site réalisé par TissaWeb » en pied de page du site."],
  ["XXI. DROIT DE RÉTRACTATION ET MÉDIATION", "Le Client consommateur dispose d'un délai de quatorze (14) jours à compter de la signature du devis pour se rétracter d'un contrat conclu à distance ou hors établissement, sans motif ni frais (art. L.221-18 C. conso). Ce droit bénéficie également au Client professionnel employant cinq salariés au plus, lorsque le contrat est conclu hors établissement et que son objet n'entre pas dans le champ de son activité principale (art. L.221-3). La rétractation s'exerce par toute déclaration claire adressée à contact@tissaweb.fr ou par courrier, notamment au moyen du formulaire joint au devis. Les sommes versées sont remboursées dans les quatorze (14) jours, par le même moyen de paiement (art. L.221-24). Si le Client a expressément demandé, en cochant la case prévue au devis, que la Prestation commence avant la fin du délai, il reste redevable d'un montant proportionnel au service fourni jusqu'à sa rétractation (art. L.221-25). S'il a en outre reconnu expressément perdre son droit de rétractation, ce droit ne peut plus être exercé une fois la Prestation pleinement exécutée, c'est-à-dire le site livré et mis en ligne (art. L.221-28, 1°). En cas de litige, le Client consommateur peut recourir gratuitement au médiateur de la consommation indiqué sur tissaweb.fr/mentions-legales.html (art. L.612-1). Détails : tissaweb.fr/retractation.html."],
  ["XXII. DROIT APPLICABLE ET ATTRIBUTION DE JURIDICTION", "Les présentes CGV et les relations entre les parties sont soumises au droit français. En cas de différend, les parties rechercheront une solution amiable avant toute action judiciaire. À défaut, et lorsque le Client est un professionnel, compétence exclusive est attribuée aux tribunaux du ressort de Dijon, nonobstant pluralité de défendeurs ou appel en garantie. Le Client consommateur peut saisir, à son choix, la juridiction du lieu où il demeurait au moment de la conclusion du contrat."],
];
function pdfFor(p) {
  const J = window.jspdf && window.jspdf.jsPDF; if (!J) return null;
  const doc = new J({ unit: "mm", format: "a4" }), e = em(p.emetteur), c = client(p.client_id) || {}, isF = p.type === "facture";
  const W = 210, H = 297, M = 16, R = W - M;
  const T = (s) => String(s == null ? "" : s).replace(/[\u2212\u2013\u2014]/g, "-").replace(/[\u202f\u00a0]/g, " ").replace(/≈/g, "~").replace(/[\u{1F300}-\u{1FAFF}]/gu, "");
  const INK = [12, 19, 16], MUT = [101, 112, 106], LINE = [214, 220, 227], SOFT = [241, 244, 242], ACC = [11, 122, 85];
  const col = (c) => doc.setTextColor(c[0], c[1], c[2]), fill = (c) => doc.setFillColor(c[0], c[1], c[2]), draw = (c) => doc.setDrawColor(c[0], c[1], c[2]);
  const font = (st, sz) => { doc.setFont("helvetica", st); doc.setFontSize(sz); };
  const title = p.type === "devis" ? "DEVIS" : ({ acompte: "FACTURE D'ACOMPTE", solde: "FACTURE DE SOLDE", abonnement: "FACTURE" })[p.kind] || "FACTURE";
  const ded = (p.lignes || []).filter((l) => l.pu < 0 && /^Acompte déjà facturé/.test(l.desc));
  const lines = (p.lignes || []).filter((l) => !ded.includes(l));
  const gross = lines.reduce((a, l) => a + l.qte * l.pu, 0), net = total(p);

  function footer(page, pages) {
    draw(LINE); doc.setLineWidth(0.3); doc.line(M, H - 22, R, H - 22);
    font("normal", 7); col(MUT);
    doc.text(T(`${e.nom} EI – TissaWeb · ${(e.adresse || "Adresse à compléter").replace(/\n/g, ", ")} · ${e.siret ? idLab(e.siret) + " " + idVal(e.siret) : "SIRET en cours d'attribution"}`), W / 2, H - 17.5, { align: "center" });
    doc.text(T(`${e.email} · tissaweb.fr · TVA non applicable, art. 293 B du CGI`), W / 2, H - 14, { align: "center" });
    doc.text(T(`${p.numero} · ${page} sur ${pages}`), R, H - 8, { align: "right" });
  }
  // ---- logo (même dessin que sur tissaweb.fr) ----
  fill(INK); doc.roundedRect(M, 14, 16, 16, 3, 3, "F");
  const L = (x1, y1, x2, y2, rgb) => { doc.setDrawColor(rgb[0], rgb[1], rgb[2]); doc.setLineWidth(1.6); doc.setLineCap("round"); doc.line(M + x1 * 0.8, 14 + y1 * 0.8, M + x2 * 0.8, 14 + y2 * 0.8); };
  L(3, 5, 17, 5, [255, 255, 255]); L(10, 5, 10, 17, [255, 255, 255]); L(5.5, 10.5, 8.5, 10.5, [146, 151, 149]); L(11.5, 10.5, 14.5, 10.5, [146, 151, 149]); L(5.5, 14.5, 8.5, 14.5, [85, 91, 88]); L(11.5, 14.5, 14.5, 14.5, [85, 91, 88]);
  font("bold", 19); col(INK); doc.text("Tissa", M + 20, 25.5); col(ACC); doc.text("Web", M + 20 + doc.getTextWidth("Tissa"), 25.5);
  font("normal", 8); col(MUT); doc.text("Sites web pour artisans, commerces et indépendants", M + 20, 30);
  // ---- cadre titre + références ----
  draw(INK); doc.setLineWidth(0.5); doc.rect(R - 72, 14, 72, 13);
  font("bold", 15); col(INK); doc.text(T(title), R - 36, 22.6, { align: "center" });
  const refs = [["Référence", p.numero], ["Date", sDate(p.date)]];
  if (isF) refs.push(["Échéance", p.echeance > p.date ? sDate(p.echeance) : "À réception"]); else refs.push(["Valable jusqu'au", sDate(addDays(p.date, cfg().validite))]);
  if (p.devis_ref) refs.push(["Devis", p.devis_ref]);
  refs.push(["Référence client", clientRef(p.client_id)]);
  font("normal", 8.5); refs.forEach((r, i) => { col(MUT); doc.text(T(r[0] + " :"), R - 30, 33 + i * 4.6, { align: "right" }); col(INK); doc.setFont("helvetica", "bold"); doc.text(T(r[1]), R, 33 + i * 4.6, { align: "right" }); doc.setFont("helvetica", "normal"); });
  // ---- émetteur / client ----
  let y = 33 + refs.length * 4.6 + 8;
  font("bold", 11); col(INK); doc.text(T(e.nom + " EI"), M, y); font("normal", 9); col([51, 64, 58]);
  const emL = ["TissaWeb"].concat((e.adresse || "Adresse à compléter").split("\n")).concat([e.siret ? idLab(e.siret) + " : " + idVal(e.siret) : "SIRET : en cours d'attribution"]).concat(e.tel ? ["Tél. : " + e.tel] : []).concat([e.email]);
  emL.forEach((l, i) => doc.text(T(l), M, y + 5.5 + i * 4.3));
  col(ACC); doc.text("tissaweb.fr", M, y + 5.5 + emL.length * 4.3);
  const cx = W / 2 + 6, cw = R - cx;
  const clL = [].concat(c.entreprise && c.nom ? [c.nom] : []).concat((c.adresse || "").split("\n").filter(Boolean)).concat(c.siren ? ["SIREN : " + c.siren] : []).concat(c.tel ? ["Tél. : " + c.tel] : []).concat(c.email ? [c.email] : []);
  const ch = 12 + Math.max(2, clL.length) * 4.3;
  fill(SOFT); doc.rect(cx, y - 5, cw, ch, "F");
  font("bold", 7.5); col(MUT); doc.text("CLIENT", cx + 4, y - 0.5);
  font("bold", 11); col(INK); doc.text(T(c.entreprise || c.nom || ""), cx + 4, y + 4.8);
  font("normal", 9); col([51, 64, 58]); clL.forEach((l, i) => doc.text(T(l), cx + 4, y + 9.6 + i * 4.3));
  y = Math.max(y + 5.5 + (emL.length + 1) * 4.3, y - 5 + ch) + 5;
  if (p.type === "devis") {
    font("normal", 9); col(INK);
    if (c.nom) { doc.text(T("À l'attention de " + c.nom), M, y); y += 6; }
    font("bold", 9.5); doc.text(T(p.demande ? "En réponse à votre demande, nous avons le plaisir de vous adresser notre meilleure offre pour :" : "Nous avons le plaisir de vous adresser notre meilleure offre de prix et de délai pour :"), M, y); y += 5;
    const pro = lines.some((l) => /Professionnel/.test(l.desc));
    fill(SOFT); doc.rect(M, y, R - M, 7, "F"); font("bold", 8.2); col(INK);
    doc.text(T(`Validité de l'offre : ${cfg().validite} jours (jusqu'au ${sDate(addDays(p.date, cfg().validite))})   ·   Délai de réalisation : ${pro ? 10 : 7} jours ouvrés   ·   Prix fixe et forfaitaire`), M + 3, y + 4.7); y += 11;
  }
  if (p.note) { font("italic", 9); col(MUT); const n = doc.splitTextToSize(T("Objet : " + p.note), R - M); doc.text(n, M, y); y += n.length * 4.3 + 3; }
  // ---- tableau ----
  const X = { d: M + 2, pu: R - 66, q: R - 40, t: R - 2 };
  draw(INK); doc.setLineWidth(0.5); doc.line(M, y, R, y);
  font("bold", 9); col(INK); doc.text("Description", X.d, y + 5.5); doc.text("Prix unit. HT", X.pu, y + 5.5, { align: "right" }); doc.text("Quantité", X.q, y + 5.5, { align: "right" }); doc.text("Total HT", X.t, y + 5.5, { align: "right" });
  y += 8.5; draw(LINE); doc.setLineWidth(0.3); doc.line(M, y, R, y);
  const pages = []; let page = 1;
  lines.forEach((l) => {
    const parts = String(l.desc || "").split(/\s:\s|:\s/), head = parts.length > 1 ? parts.shift() : l.desc, rest = parts.length ? parts.join(" : ") : "";
    font("normal", 8.6); const dl = rest ? doc.splitTextToSize(T(rest.charAt(0).toUpperCase() + rest.slice(1)), X.pu - X.d - 26) : [];
    const h = 6.5 + dl.length * 3.9 + 3;
    if (y + h > H - 70) { pages.push(page); doc.addPage(); page++; y = 20; }
    font("bold", 9.5); col(INK); doc.text(T(head), X.d, y + 5.2);
    font("normal", 8.6); col([76, 87, 82]); if (dl.length) doc.text(dl, X.d, y + 9.6);
    font("normal", 9.5); col(INK); doc.text(T(eur(l.pu)), X.pu, y + 5.2, { align: "right" }); doc.text(String(l.qte).replace(".", ","), X.q, y + 5.2, { align: "right" }); doc.text(T(eur(l.qte * l.pu)), X.t, y + 5.2, { align: "right" });
    y += h; draw(LINE); doc.line(M, y, R, y);
  });
  // ---- bloc paiement (gauche) + totaux (droite) ----
  y += 8; if (y > H - 95) { doc.addPage(); page++; y = 20; }
  const tx = W / 2 + 6, tR = R; let ty = y;
  const row = (label, val, opt) => { opt = opt || {}; font(opt.bold ? "bold" : "normal", opt.size || 9.5); col(opt.color || INK); doc.text(T(label), tx, ty); doc.text(T(val), tR, ty, { align: "right" }); if (opt.sub) { font("normal", 7.5); col(MUT); doc.text(T(opt.sub), tx, ty + 3.8); ty += 3.8; } ty += opt.gap || 6; };
  if (ded.length) { row("Total du projet HT", eur(gross)); ded.forEach((l) => { const ref = (l.desc.match(/\((.*?)\)/) || [])[1] || ""; const fa = D.pieces.find((f) => f.numero === ref); row("Acompte déjà facturé", eur(l.qte * l.pu), { sub: ref + (fa && fa.paye_le ? " · réglé le " + sDate(fa.paye_le) : "") }); }); }
  row("Total HT", eur(net)); row("TVA", "Non applicable", { sub: "Art. 293 B du CGI" });
  draw(INK); doc.setLineWidth(0.5); doc.line(tx, ty - 3, tR, ty - 3); ty += 2;
  fill(ACC); doc.roundedRect(tx - 2, ty - 5.5, tR - tx + 2, 10, 1.5, 1.5, "F"); font("bold", 11.5); col([255, 255, 255]); doc.text(isF ? "Net à payer" : "Total TTC", tx + 1, ty + 1); doc.text(T(eur(net)), tR - 3, ty + 1, { align: "right" }); ty += 11;
  if (p.type === "devis" && cfg().acompte > 0) { font("normal", 8.5); col(MUT); doc.text(T(`Acompte à la commande (${cfg().acompte} %) : ${eur(Math.round(net * cfg().acompte) / 100)}`), tR, ty, { align: "right" }); ty += 4.4; doc.text(T(`Solde à la livraison : ${eur(net - Math.round(net * cfg().acompte) / 100)}`), tR, ty, { align: "right" }); ty += 4; }
  // paiement
  let ly = y; font("bold", 10.5); col(INK); doc.text(isF ? "Règlement" : "Modalités de paiement", M, ly); ly += 6;
  font("normal", 8.6);
  const pay = [];
  if (isF) pay.push(["Échéance", p.echeance > p.date ? frDate(p.echeance) : "À réception de la facture"]);
  else pay.push(["Acompte", `${cfg().acompte} % à la signature`], ["Solde", "À la livraison, avant mise en ligne"]);
  pay.push(["Mode", "Virement" + (e.lien ? " ou carte bancaire" : "")]);
  pay.push(["Titulaire", e.nom + " EI"]); pay.push(["IBAN", e.iban || "à compléter"]); if (e.bic) pay.push(["BIC", e.bic]);
  if (isF) pay.push(["Référence", p.numero]);
  pay.forEach((r) => { col(MUT); doc.setFont("helvetica", "bold"); doc.text(T(r[0]), M, ly); col(INK); doc.setFont("helvetica", "normal"); const v = doc.splitTextToSize(T(r[1]), 62); doc.text(v, M + 22, ly); ly += 4.6 * v.length; });
  if (e.lien) { col(ACC); const v = doc.splitTextToSize(T("Payer par carte : " + e.lien), 84); doc.text(v, M, ly + 1); ly += 4.6 * v.length + 1; }
  y = Math.max(ly, ty) + 5;
  // ---- conditions + signature ----
  const cond = [];
  if (p.type === "devis") {
    const pro = lines.some((l) => /Professionnel/.test(l.desc));
    cond.push(`Le délai de ${pro ? 10 : 7} jours ouvrés court à compter de la réception de l'acompte et des contenus (textes, logo, photos).`);
    cond.push("Inclus : maquette, deux séries de modifications, adaptation mobile, mise en ligne et bases du référencement Google.");
    cond.push("Non inclus : nom de domaine (environ 10 € par an, au nom du client), maintenance mensuelle (option), photos professionnelles.");
    cond.push("Paiement : acompte de " + cfg().acompte + " % à la commande, solde à la livraison avant mise en ligne, par virement ou carte bancaire. Aucun escompte pour paiement anticipé.");
    cond.push("Cette offre est établie sur la base des informations transmises par le client et du périmètre décrit ci-dessus. Toute demande supplémentaire fera l'objet d'un devis complémentaire.");
    cond.push("Le site et son contenu deviennent la propriété du client après paiement intégral (clause de réserve de propriété, art. XI des CGV).");
  } else {
    cond.push("Pas d'escompte pour paiement anticipé. Catégorie de l'opération : prestation de services.");
    cond.push("En cas de retard de paiement : pénalités au taux de trois fois le taux d'intérêt légal et, pour les professionnels, indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 du Code de commerce).");
  }
  const cw2 = p.type === "devis" ? R - M - 80 : R - M - 6;
  font("normal", 7.2); const cl = cond.map((x) => doc.splitTextToSize(T(x), cw2 - 6)); const chH = cl.reduce((a, x) => a + x.length * 3.2 + 0.8, 0) + 9;
  if (y + Math.max(chH, 36) > H - 23) { doc.addPage(); page++; y = 20; }
  draw(LINE); doc.setLineWidth(0.3); doc.rect(M, y - 4, cw2, chH, "S");
  font("bold", 8); col(INK); doc.text(p.type === "devis" ? "CONDITIONS PARTICULIÈRES" : "CONDITIONS DE RÈGLEMENT", M + 3, y + 0.5); let cy = y + 4.8; font("normal", 7.2); col([76, 87, 82]);
  cl.forEach((x) => { doc.text(x, M + 3, cy); cy += x.length * 3.2 + 0.8; });
  if (p.type === "devis") { font("italic", 7.6); col(MUT); const pol = doc.splitTextToSize(T(`Conditions générales de vente au verso. Merci de rappeler la référence ${p.numero} lors de votre commande et dans toute correspondance. Nous vous prions d'agréer, Madame, Monsieur, l'expression de nos salutations distinguées.`), cw2); doc.text(pol, M, y - 4 + chH + 5); }
  if (p.type === "devis") {
    const bx = R - 72; draw(LINE); doc.setLineWidth(0.4); doc.roundedRect(bx, y - 4, 72, 36, 2, 2, "S");
    font("bold", 9); col(INK); doc.text("Bon pour accord", bx + 4, y + 1.5); font("normal", 7.3); col(MUT);
    doc.text(doc.splitTextToSize("Date, nom et signature du client, précédés de la mention « Bon pour accord »", 64), bx + 4, y + 6);
    doc.text("Date :", bx + 4, y + 17); doc.text("Signature :", bx + 4, y + 23);
    font("italic", 6.6); doc.text(T("Démarrage immédiat : cases en page 2"), bx + 4, y + 29.5);
  }
  // ---- CGV (devis) : page « verso » ----
  if (p.type === "devis") {
    doc.addPage(); page++; let gy = 16;
    { // Démarrage anticipé : cases NON cochées (art. L.221-25 et L.221-28 1° C. conso)
      const rw = R - M, items = [
        "Je demande expressément que TissaWeb commence la réalisation avant la fin du délai de rétractation de 14 jours. Si je me rétracte, je paierai la part déjà réalisée (art. L.221-25 du Code de la consommation).",
        "Je reconnais qu'une fois mon site entièrement livré et mis en ligne à ma demande, je perds mon droit de rétractation (art. L.221-28, 1° du Code de la consommation).",
      ];
      font("normal", 7.2); const il = items.map((x) => doc.splitTextToSize(T(x), rw - 14));
      const bh = 12 + il.reduce((a, x) => a + x.length * 3.2 + 2.2, 0), ry = gy;
      draw(INK); doc.setLineWidth(0.4); doc.rect(M, ry - 4, rw, bh, "S");
      font("bold", 8); col(INK); doc.text(T("DÉMARRAGE AVANT 14 JOURS (facultatif) : particuliers et entreprises de 5 salariés au plus"), M + 3, ry + 0.5);
      font("normal", 6.8); col(MUT); doc.text(T("Ne cochez que si vous voulez que le travail commence tout de suite. Sans case cochée, nous démarrons après le délai de 14 jours."), M + 3, ry + 4.2);
      let iy = ry + 9.5; font("normal", 7.2); col([40, 50, 46]);
      il.forEach((x) => { draw(INK); doc.setLineWidth(0.35); doc.rect(M + 3.5, iy - 2.7, 3.4, 3.4, "S"); doc.text(x, M + 10, iy); iy += x.length * 3.2 + 2.2; });
      gy = ry - 4 + bh + 9;
    }
    font("bold", 12); col(INK); doc.text("CONDITIONS GÉNÉRALES DE VENTE", W / 2, gy, { align: "center" });
    font("normal", 7); col(MUT); doc.text(T(`TissaWeb · ${e.nom} EI · ${e.siret ? idLab(e.siret) + " " + idVal(e.siret) : "SIRET en cours d'attribution"} · version applicable au ${frDate(p.date)}`), W / 2, gy + 4.5, { align: "center" });
    draw(INK); doc.setLineWidth(0.4); doc.line(M, gy + 7, R, gy + 7); gy += 12;
    const gap = 6, colW = (R - M - gap) / 2, LH = 2.85, top = gy, bottom = H - 30; let colX = M;
    const next = () => { if (colX === M) { colX = M + colW + gap; gy = top; } else { doc.addPage(); page++; colX = M; gy = 16; } };
    CGV.forEach(([h, txt]) => {
      font("bold", 6.9); col(INK); if (gy + LH * 3 > bottom) next(); doc.text(T(h), colX, gy); gy += LH + 0.4;
      font("normal", 6.6); col([40, 50, 46]);
      doc.splitTextToSize(T(txt), colW).forEach((ln) => { if (gy > bottom) next(); doc.text(ln, colX, gy); gy += LH; });
      gy += 1.8;
    });
    font("normal", 7); col(MUT); doc.text("Lu et approuvé, paraphe du Client :", R - 52, H - 26);
  }
  // ---- Formulaire type de rétractation (annexe à l'art. R.221-1 C. conso) ----
  if (p.type === "devis") {
    doc.addPage(); page++; let fy = 22;
    font("bold", 12); col(INK); doc.text(T("FORMULAIRE DE RÉTRACTATION"), W / 2, fy, { align: "center" });
    font("normal", 7.5); col(MUT); doc.text(T("Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat."), W / 2, fy + 5, { align: "center" });
    fy += 16; font("normal", 9.5); col(INK);
    const fl = (t) => { doc.splitTextToSize(T(t), R - M).forEach((ln) => { doc.text(ln, M, fy); fy += 5; }); fy += 2; };
    fl(`À l'attention de ${e.nom} EI (TissaWeb), ${String(e.adresse || "").replace(/\n/g, ", ")}, contact@tissaweb.fr :`);
    fl(`Je vous notifie par la présente ma rétractation du contrat portant sur la prestation de services ci-dessous (devis ${p.numero}) :`);
    const ligne = (lab) => { doc.text(T(lab), M, fy); draw(LINE); doc.setLineWidth(0.3); doc.line(M + doc.getTextWidth(T(lab)) + 2, fy + 0.8, R, fy + 0.8); fy += 10; };
    ligne("Prestation :"); ligne("Commandée le :"); ligne("Nom du client :"); ligne("Adresse du client :"); fy += 0; ligne("");
    ligne("Signature du client (en cas d'envoi papier) :"); ligne("Date :");
    font("italic", 7.5); col(MUT); doc.text(T("Vous pouvez aussi remplir ce formulaire en ligne : tissaweb.fr/retractation.html"), M, fy + 4);
  }
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); footer(i, n); }
  return doc;
}

/* ================= messagerie ================= */
const unread = () => D.messages.filter((m) => m.direction === "in" && !m.lu && !m.archive).length;
function peerOf(m) { return String((m.direction === "in" ? m.from_email : m.to_email) || "").toLowerCase(); }
const mdate = (m) => String(m.date || m.created_at || "");
/* index par adresse mail (refait à chaque affichage : 10 000 prospects, on évite de les parcourir à chaque ligne) */
function idx() {
  if (S._idx) return S._idx;
  const I = { proId: new Map(), proMail: new Map(), cliMail: new Map(), demMail: new Map() };
  D.prospects.forEach((p) => { I.proId.set(p.id, p); const e = (p.email || "").toLowerCase(); if (e && !I.proMail.has(e)) I.proMail.set(e, p); });
  D.clients.forEach((c) => { const e = (c.email || "").toLowerCase(); if (e && !I.cliMail.has(e)) I.cliMail.set(e, c); });
  D.demandes.forEach((d) => { const e = (d.email || "").toLowerCase(); if (e && !I.demMail.has(e)) I.demMail.set(e, d); });
  return (S._idx = I);
}
function nameFor(email, m) {
  const I = idx(), c = I.cliMail.get(email); if (c) return c.entreprise || c.nom || email;
  const pr = I.proMail.get(email); if (pr) return pr.entreprise || email;
  const d = I.demMail.get(email); if (d) return d.nom || email;
  return (m && m.direction === "in" && m.from_name) || email;
}
/* une conversation = une personne. Un mail rattaché à un prospect rejoint sa conversation, même s'il répond depuis une autre adresse. */
function convKey(m) {
  if (m.prospect_id) { const p = idx().proId.get(m.prospect_id); if (p && p.email) return p.email.toLowerCase(); }
  return peerOf(m);
}
function convAll() {
  if (S._convs) return S._convs;
  const map = new Map();
  D.messages.forEach((m) => {
    const e = convKey(m); if (!e) return;
    let c = map.get(e); if (!c) map.set(e, (c = { email: e, msgs: [], unread: 0, archived: true, last: null }));
    c.msgs.push(m); if (m.direction === "in" && !m.lu && !m.archive) c.unread++; if (!m.archive) c.archived = false;
    if (!c.last || mdate(m) > mdate(c.last)) c.last = m;
  });
  map.forEach((c) => { c.msgs.sort((a, b) => mdate(a).localeCompare(mdate(b))); c.name = nameFor(c.email, c.msgs.find((x) => x.direction === "in" && x.from_name)); c.cat = catOf(c); });
  return (S._convs = map);
}
function convs(withArchived) { return Array.from(convAll().values()).filter((c) => (withArchived ? c.archived : !c.archived)).sort((a, b) => mdate(b.last).localeCompare(mdate(a.last))); }
const convMsgs = (key) => { S._convs = null; return (convAll().get(key) || { msgs: [] }).msgs; };
function openConv(email) {
  email = String(email || "").toLowerCase(); if (!email) return;
  if (!$("sheet").hidden) closeSheet(); closeSearch();
  const h = "#messages/" + encodeURIComponent(email);
  S._convShown = null; S.replying = false;
  if (location.hash === h) render(); else location.hash = h;
}
async function callFn(action, body) {
  const C = window.TW_CONFIG, { data } = await sb.auth.getSession();
  let saved = null; try { saved = localStorage.getItem("tw-fn"); } catch (e) {}
  const noms = [...new Set([saved, C.fn, "tw", "smart-function"].filter(Boolean))];
  if (action === "send" && body) { try { const e = em((S.me && S.me.emetteur) || "hugo"); body.signer_tel = body.signer_tel || e.tel || ""; body.signer_titre = body.signer_titre || e.titre || ""; } catch (e) {} }
  let r = null, out = {}, lastErr = null;
  for (const nom of noms) {
    try {
      r = await fetch(`${C.url}/functions/v1/${nom}?action=${action}`, { method: "POST", headers: { "Content-Type": "application/json", apikey: C.key, Authorization: "Bearer " + (data.session ? data.session.access_token : "") }, body: JSON.stringify(body || {}) });
    } catch (e) { lastErr = e; r = null; console.warn("[TW] fonction injoignable :", nom, e); continue; }
    out = await r.json().catch(() => ({}));
    if (r.status !== 404) { try { localStorage.setItem("tw-fn", nom); } catch (e) {} break; }
    console.warn("[TW] fonction introuvable :", nom);
  }
  if (!r) { try { localStorage.removeItem("tw-fn"); } catch (e) {} throw new Error("Fonction serveur injoignable (" + noms.join(", ") + ") : vérifie qu'elle est déployée et que « Verify JWT » est désactivé."); }
  if (!r.ok) throw new Error(out.error || out.message || "Erreur " + r.status);
  return out;
}
async function syncMail(manual) {
  try {
    const r = await callFn("sync");
    const { data } = await sb.from("messages").select("*").order("date", { ascending: false }).limit(5000);
    if (data) D.messages = data;
    S.mailError = null; bgRender();
    if (manual) toast(r.added ? r.added + " nouveau(x) mail(s)" : "Aucun nouveau mail");
  } catch (e) { S.mailError = e.message; if (manual) toast("Mails : " + e.message); if (S.view === "messages") bgRender(); }
}
/* ---------- Dates lisibles ---------- */
function whenShort(d) {
  const t = new Date(d); if (isNaN(t)) return ""; const k = iso(t), td = today();
  if (k === td) return t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  if (k === addDays(td, -1)) return "Hier";
  return t.getFullYear() === new Date().getFullYear() ? t.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : sDate(k);
}
function whenLong(d) {
  const t = new Date(d); if (isNaN(t)) return ""; const k = iso(t), td = today(), hm = t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const day = k === td ? "Aujourd'hui" : k === addDays(td, -1) ? "Hier" : t.toLocaleDateString("fr-FR", Object.assign({ weekday: "long", day: "numeric", month: "long" }, t.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }));
  return day.charAt(0).toUpperCase() + day.slice(1) + " à " + hm;
}

/* ---------- Tri automatique des réponses (fait par la base à chaque mail reçu) ---------- */
const CAT = { accepte: ["Accepte", "ok"], question: ["Question", "info"], refus: ["Refus", "bad"], absence: ["Absence", "warn"], non_distribue: ["Adresse invalide", "bad"], pub: ["Publicité", ""], spam: ["Spam", "bad"] };
const catOf = (c) => { const m = c.msgs.filter((x) => x.direction === "in" && x.categorie).sort((a, b) => mdate(b).localeCompare(mdate(a)))[0]; return m ? m.categorie : null; };
const catChip = (k) => k && CAT[k] ? ` <span class="chip ${CAT[k][1]}">${CAT[k][0]}</span>` : "";
function triCounts() { const n = {}; D.messages.forEach((m) => { if (m.direction === "in" && m.categorie) n[m.categorie] = (n[m.categorie] || 0) + 1; }); return n; }
function triBar() {
  const n = triCounts(), f = S.msgCat || "";
  return `<div class="tabs">${Object.keys(CAT).filter((k) => n[k]).map((k) => `<button type="button" class="tab${f === k ? " on" : ""}" data-msgcat="${k}">${CAT[k][0]} <b>${n[k]}</b></button>`).join("")}</div>`;
}

/* ---------- Lecture d'un mail : on transforme le texte brut en quelque chose de lisible ----------
   Tout passe par esc() : rien de ce que contient un mail n'est interprété comme du HTML. */
const IMG_URL = /\.(png|jpe?g|gif|webp|bmp|svg|ico)(\?|#|$)/i, IMG_HOST = /googleusercontent\.com|gstatic\.com|\/signature[s]?\/|emailsignature|mail-signature/i;
const isImgUrl = (u) => IMG_URL.test(u) || IMG_HOST.test(u);
function mailClean(t) {
  t = String(t == null ? "" : t).replace(/\r\n?/g, "\n").replace(/[\u200B-\u200D\uFEFF\u00AD\u2060]/g, "").replace(/[\u00A0\u202F]/g, " ");
  // images de signature et logos : [cid:…], [image: …], [https://…png], <https://…googleusercontent…>
  t = t.replace(/\[(?:cid:[^\]\n]*|image\s*:[^\]\n]*|inline image[^\]\n]*|logo[^\]\n]{0,40})\]/gi, "");
  t = t.replace(/[\[<](https?:\/\/[^\]>\s]+)[\]>]/g, (all, u) => (isImgUrl(u) ? "" : all));
  t = t.replace(/^[ \t]*(https?:\/\/\S+)[ \t]*$/gm, (all, u) => (isImgUrl(u) ? "" : all));
  // « adresse<mailto:adresse> » et « site.fr<https://site.fr> » : on ne garde qu'une fois
  t = t.replace(/([\w.+-]+@[\w.-]+\.\w+)\s*[<\[]mailto:[^>\]\n]+[>\]]/gi, "$1").replace(/[<\[]mailto:([^>\]\s?]+)[^>\]\n]*[>\]]/gi, "$1");
  t = t.replace(/((?:https?:\/\/)?(?:www\.)?[\w-]+(?:\.[\w-]+)+[^\s<\[]*)\s?[<\[](https?:\/\/[^>\]\s]+)[>\]]/gi, (all, w, u) => (u.toLowerCase().includes(w.toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "")) ? "<" + u + ">" : all));
  return t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
/* coupe le mail en 3 : ce que la personne a écrit, sa signature, et le rappel du message d'avant */
const Q_INLINE = /\s(Le\s(?:lun|mar|mer|jeu|ven|sam|dim)[^\n]{4,160}?\ba\s+écrit\s*:|Le\s\d{1,2}[\/ ][^\n]{4,160}?\ba\s+écrit\s*:|On\s(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[^\n]{4,160}?\bwrote\s*:|-{2,}\s*(?:Message d['’]origine|Original Message|Message transféré|Forwarded message)\s*-{2,}|De\s*:\s[^\n]{3,140}?\sEnvoy[ée]\s*:|From\s*:\s[^\n]{3,140}?\sSent\s*:)/;
function mailSplit(text) {
  const L = text.split("\n"); let cut = -1;
  for (let i = 0; i < L.length && cut < 0; i++) {
    const l = L[i], nx = L[i + 1] || "", two = l + " " + nx;
    if (/^\s*(le|on)\s.{4,220}\b(a\s+écrit|wrote)\s*:?\s*$/i.test(l) && /\d/.test(l)) cut = i;
    else if (/^\s*(le|on)\s/i.test(l) && /\d/.test(l) && l.length < 200 && nx.trim().length < 90 && /\b(a\s+écrit|wrote)\s*:?\s*$/i.test(two)) cut = i;
    else if (/^\s*-{2,}\s*(message d['’]origine|original message|message transféré|forwarded message|mail d['’]origine)\s*-{2,}\s*$/i.test(l)) cut = i;
    else if (/^\s*\**(de|from)\s*:\**\s*\S/i.test(l) && L.slice(i + 1, i + 6).some((x) => /^\s*\**(envoy[ée]|sent|date)\s*:/i.test(x))) cut = i;
    else if (/^\s*>/.test(l)) { const rest = L.slice(i).filter((x) => x.trim()); if (rest.filter((x) => /^\s*>/.test(x)).length >= rest.length * 0.6) cut = i; }
  }
  if (cut > 0 && /^\s*[_\-=]{5,}\s*$/.test(L[cut - 1])) cut--;
  let main = text, quoted = "";
  if (cut >= 0) { main = L.slice(0, cut).join("\n"); quoted = L.slice(cut).join("\n"); }
  else { const m = Q_INLINE.exec(text); if (m) { main = text.slice(0, m.index); quoted = text.slice(m.index + 1); } }
  quoted = quoted.replace(/^[ \t]*(?:>[ \t]?)+/gm, "").replace(/\n{3,}/g, "\n\n").trim(); main = main.trim();
  if (!main && quoted) { main = quoted; quoted = ""; }
  return { main, quoted };
}
const SIG_CUT = /^(envoy[ée] (de|depuis|à partir de) (mon|ma|l['’ ])|sent from my|(obtenir|télécharge[rz]) outlook|provenance : courrier|get outlook for)/i;
const BYE = /^(bien )?(cordialement|sincèrement|amicalement|respectueusement)\b|^bien à vous\b|^(sincères |meilleures |cordiales )?salutations\b|^bonne (journée|soirée|réception|fin de journée|continuation|semaine)\b|^à (bientôt|très vite)\b|^(best|kind) regards\b|^cdlt\b|^cdt\b/i;
function mailSig(main) {
  const L = main.split("\n"); let cut = L.findIndex((l) => /^--\s?$/.test(l) || SIG_CUT.test(l.trim()));
  if (cut >= 0) return { main: L.slice(0, cut).join("\n").trim(), sig: L.slice(/^--\s?$/.test(L[cut]) ? cut + 1 : cut).join("\n").trim() };
  let bye = -1; for (let i = L.length - 1; i >= 1; i--) { const l = L[i].trim(); if (l.length < 60 && BYE.test(l)) { bye = i; break; } }
  if (bye < 0) return { main, sig: "" };
  const after = []; for (let i = bye + 1; i < L.length; i++) if (L[i].trim()) after.push(i);
  if (after.length <= 2 || after.length > 14) return { main, sig: "" };
  const keep = L[after[0]].trim().length <= 40 ? after[0] : bye; // on garde le nom juste après la formule de politesse
  return { main: L.slice(0, keep + 1).join("\n").trim(), sig: L.slice(keep + 1).join("\n").trim() };
}
const M_PARTS = new Map();
function mailParts(m) {
  const k = m.id || m.message_id, body = m.body || "", hit = k && M_PARTS.get(k);
  if (hit && hit.len === body.length) return hit;
  const a = mailSplit(mailClean(body)), b = mailSig(mailUnflat(a.main)), r = { len: body.length, main: b.main, sig: b.sig, quoted: a.quoted };
  if (!r.main && r.sig) { r.main = r.sig; r.sig = ""; }
  if (k) { if (M_PARTS.size > 4000) M_PARTS.clear(); M_PARTS.set(k, r); }
  return r;
}
/* recolle les lignes coupées à 70-80 caractères, et redonne des paragraphes à un mail arrivé sur une seule ligne */
function mailUnflat(t) {
  if (/\n/.test(t) || t.length <= 300) return t;
  t = t.replace(/^((?:bonjour|bonsoir|madame|monsieur|hello|salut|cher|chère)[^,.!?]{0,40}[,!])\s+/i, "$1\n\n").replace(/\s+((?:bien )?cordialement|bien à vous|bonne (?:journée|soirée|réception|fin de journée)|(?:sincères |meilleures )?salutations)\b/gi, "\n\n$1").replace(/\s+(envoy[ée] (?:de|depuis|à partir de) (?:mon|ma)\b|sent from my\b)/i, "\n$1");
  return t.split("\n\n").map((p) => {
    if (p.length < 420) return p; let out = "", n = 0;
    p.replace(/([.!?…])\s+(?=[A-ZÀ-Ý«"])/g, "$1\u0001").split("\u0001").forEach((s) => { if (n > 260) { out += "\n\n"; n = 0; } else if (out) out += " "; out += s; n += s.length; });
    return out;
  }).join("\n\n");
}
function mailFlow(t) {
  const L = t.split("\n"), out = [];
  for (let i = 0; i < L.length; i++) {
    let l = L[i], seg = l.length;
    while (i + 1 < L.length && seg >= 58 && seg <= 100 && !/[.!?:;…»)]\s*$/.test(l) && /^[a-zà-ÿ0-9(«»"'’]/.test(L[i + 1]) && !/^\s*([-*•]|\d+[.)])\s/.test(L[i + 1])) { seg = L[i + 1].length; l = l.replace(/\s+$/, "") + " " + L[++i].trim(); }
    out.push(l);
  }
  return out.join("\n");
}
function shortUrl(u) {
  try { const x = new URL(u), h = x.hostname.replace(/^www\./, ""), p = x.pathname.replace(/\/+$/, ""); if (!p && !x.search) return h; return h + (p.length <= 20 && !x.search ? p : "/…"); }
  catch (e) { return u.length > 40 ? u.slice(0, 38) + "…" : u; }
}
/* *texte* (gras de Gmail) → gras, seulement pour une paire nette sur la même ligne ; tout reste échappé */
function mtxt(s) {
  const re = /(^|[\s(«"'’:;,.!?–—-])\*([^\s*](?:[^*]{0,120}?[^\s*])?)\*(?=$|[\s)»"'’:;,.!?–—-])/g; let out = "", last = 0, m;
  while ((m = re.exec(s))) { out += esc(s.slice(last, m.index) + m[1]) + "<b>" + esc(m[2]) + "</b>"; last = re.lastIndex; }
  return out + esc(s.slice(last));
}
function mailInline(s) {
  const re = /([\[<])?(https?:\/\/[^\s<>\[\]"]+)([\]>])?|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g; let out = "", last = 0, m;
  while ((m = re.exec(s))) {
    out += mtxt(s.slice(last, m.index)); last = re.lastIndex;
    if (m[2]) {
      let u = m[2], tail = ""; const tm = !m[3] && /[.,;:!?)»'’]+$/.exec(u); if (tm) { tail = tm[0]; u = u.slice(0, -tail.length); }
      if (m[1] && out && !/[\s(«]$/.test(out)) out += " ";
      out += `<a class="mlink" href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="${esc(u)}">${esc(shortUrl(u))}</a>${esc(tail)}`;
    } else out += `<a class="mlink" href="mailto:${esc(m[4])}">${esc(m[4])}</a>`;
  }
  return out + mtxt(s.slice(last));
}
function mailTextHTML(t) { return mailFlow(t).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${mailInline(p).replace(/\n/g, "<br>")}</p>`).join(""); }
function mailBodyHTML(m) {
  const P = mailParts(m);
  return `<div class="mbody">${mailTextHTML(P.main) || `<p class="note">(message sans texte)</p>`}</div>`
    + (P.sig ? `<div class="msig" aria-label="Signature">${mailTextHTML(P.sig)}</div>` : "")
    + (P.quoted ? `<details class="mquote" data-fold="q:${esc(m.id)}"${foldOpen("q:" + m.id, false)}><summary>Voir le message d'origine</summary><div class="mbody">${mailTextHTML(P.quoted)}</div></details>` : "");
}
function mailSnippet(m, n) { const s = mailParts(m).main.replace(/[\[<]?https?:\/\/\S+[\]>]?/g, " ").replace(/\*([^*\n]{1,120})\*/g, "$1").replace(/\s+/g, " ").trim(); return s.length > (n || 120) ? s.slice(0, n || 120) + "…" : s; }
function attHTML(m) {
  const names = (Array.isArray(m.pieces_jointes) ? m.pieces_jointes : []).map((x) => (typeof x === "string" ? x : (x && (x.name || x.filename || x.nom)) || "")).filter(Boolean);
  if (!names.length && !m.has_attachments) return "";
  return `<div class="atts">${(names.length ? names : ["Pièce jointe"]).map((n) => `<span class="att">${ic("clip")}${esc(n)}</span>`).join("")}${m.direction === "in" ? `<small class="note">Pour ouvrir une pièce jointe reçue, passe par ta boîte mail.</small>` : ""}</div>`;
}
const subjNorm = (s) => String(s || "").replace(/^\s*((re|tr|fw|fwd|rép|réf)\s*:\s*)+/i, "").trim().toLowerCase();
function avatar(name, key, cls) {
  const w = String(name || "?").replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/), ini = ((w[0] || "?").charAt(0) + (w[1] ? w[1].charAt(0) : "")).toUpperCase();
  let h = 0; for (const ch of String(key || name || "")) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `<span class="av${cls ? " " + cls : ""}" style="--h:${h}" aria-hidden="true">${esc(ini)}</span>`;
}

/* conversation avec une école (prospection TissAlternance) ou avec un commerçant / client TissaWeb */
function convEcole(c) { const p = idx().proMail.get(c.email); return !!(p && isEcole(p)) || /^(re:\s*)?un outil gratuit pour aider vos élèves/i.test((c.last && c.last.subject) || ""); }
document.addEventListener("click", (e) => { if (e.target.closest("[data-msgplus]")) { S.msgMax = (S.msgMax || 80) + 80; render(); } });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-msgcat]"); if (!b) return; S.msgCat = b.dataset.msgcat; S.msgMax = 80; if (S.view !== "messages") { location.hash = "#messages"; } else render(); });
document.addEventListener("change", (e) => { if (e.target.id === "fMsgScope") { S.msgScope = e.target.value; S.msgMax = 80; render(); } });

VIEWS.messages = function () {
  const key = S.param ? S.param.toLowerCase() : null, arch = !!S.msgArch, f = S.msgCat || "", q = norm(S.qMsg || "").trim();
  const base = convs(arch || ["pub", "spam"].includes(f)), sc = S.msgScope || "";
  const nEco = base.filter(convEcole).length;
  const scoped = base.filter((c) => !sc || (sc === "ecoles" ? convEcole(c) : !convEcole(c)));
  const all = Array.from(convAll().values()), cnt = {}; all.forEach((c) => { if (c.cat) cnt[c.cat] = (cnt[c.cat] || 0) + 1; });
  const nUn = scoped.filter((c) => c.unread).length;
  const list = scoped.filter((c) => (f === "nonlus" ? c.unread : !f || c.cat === f) && (!q || norm(c.name + " " + c.email + " " + c.msgs.map((m) => (m.subject || "") + " " + (m.from_name || "") + " " + (m.from_email || "")).join(" ")).includes(q)));
  const max = S.msgMax || 80;
  const tab = (k, l, n, tone) => `<button type="button" class="tab${f === k ? " on" : ""}${tone && n ? " " + tone : ""}" data-msgcat="${k}" aria-pressed="${f === k}">${l}${n ? ` <b>${n}</b>` : ""}</button>`;
  const item = (c) => {
    const m = c.last, att = c.msgs.some((x) => x.has_attachments || (x.pieces_jointes || []).length);
    const tags = `${catChip(c.cat).trim()}${c.unread > 1 ? `<span class="chip info ml-x">${c.unread} non lus</span>` : ""}${m.boite === "equipe" ? `<span class="chip ml-x">equipe@</span>` : ""}${c.msgs.length > 1 ? `<span class="ml-n ml-x">${c.msgs.length} messages</span>` : ""}${att ? `<span class="ml-n">${ic("clip")}</span>` : ""}`;
    return `<li class="ml-li"><span class="ml-swipe" aria-hidden="true">${ic("archive")}${arch ? "Désarchiver" : "Archiver"}</span><a class="ml-it${c.unread ? " un" : ""}${c.email === key ? " sel" : ""}${!key && c.email === S.msgCur ? " cur" : ""}" data-key="${esc(c.email)}" href="#messages/${encodeURIComponent(c.email)}"${c.email === key ? ' aria-current="true"' : ""}>
      ${avatar(c.name, c.email)}
      <span class="ml-main"><span class="ml-top">${c.unread ? `<i class="dot" role="img" aria-label="Non lu"></i>` : ""}<b>${esc(c.name)}</b><time>${whenShort(m.date)}</time></span>
        <span class="ml-subj">${m.direction === "out" ? `<i>Vous : </i>` : ""}${esc(m.subject || "(sans objet)")}</span>
        <span class="ml-snip">${esc(mailSnippet(m, 110))}</span>${tags ? `<span class="ml-tags">${tags}</span>` : ""}</span></a></li>`;
  };
  const empty = q ? ["Aucun mail ne correspond", "Essaie un autre mot."] : f === "nonlus" ? ["Tout est lu", "Aucun mail en attente de lecture."] : f ? ["Aucun mail dans cette catégorie", "Choisis « Tous » pour revoir toute la boîte."] : arch ? ["Aucune archive", "Les conversations archivées se rangent ici."] : ["Aucun mail pour l'instant", "Les mails reçus sur contact@ et equipe@ arrivent ici toutes les 2 minutes."];
  return `<div class="mail${key ? " reading" : ""}">
  <section class="mail-list" aria-label="Conversations">
    <div class="ml-head">
      <div class="ml-title"><h1>${arch ? "Archives" : "Mails"}</h1><button class="iconbtn kb-q" type="button" data-kbhelp title="Raccourcis clavier" aria-label="Raccourcis clavier">?</button></div>
      <div class="ml-search"><input id="qMsg" type="search" placeholder="Chercher un nom, un objet" value="${esc(S.qMsg || "")}" aria-label="Chercher dans les mails" enterkeyhint="search"><button class="iconbtn" type="button" data-syncmail title="Relever les mails maintenant" aria-label="Relever les mails maintenant">${ic("refresh")}</button><button class="btn primary" type="button" data-compose-new aria-label="Écrire un mail">${ic("pen")}<span>Écrire</span></button></div>
      <div class="ml-filters"><select id="fMsgScope" aria-label="Afficher les mails de"><option value=""${!sc ? " selected" : ""}>Tout le monde</option><option value="sites"${sc === "sites" ? " selected" : ""}>Commerçants (${base.length - nEco})</option><option value="ecoles"${sc === "ecoles" ? " selected" : ""}>Écoles (${nEco})</option></select>
        <div class="tabs scroll" role="group" aria-label="Filtrer les mails">${tab("", "Tous")}${tab("nonlus", "Non lus", nUn, "info")}${["accepte", "question", "refus", "absence", "non_distribue", "pub", "spam"].filter((k) => cnt[k]).map((k) => tab(k, CAT[k][0], cnt[k])).join("")}<button type="button" class="tab${arch ? " on" : ""}" data-msgarch aria-pressed="${arch}">${ic("archive")}Archives</button></div></div>
      ${S.mailError ? `<p class="alert warn">Impossible de relever les mails : ${esc(S.mailError)}. Vérifie les secrets dans Supabase.</p>` : ""}
    </div>
    ${list.length ? `<ul class="ml-items" data-sc="ml">${list.slice(0, max).map(item).join("")}${list.length > max ? `<li class="ml-more"><button class="btn" type="button" data-msgplus>Voir plus (${list.length - max} autres)</button></li>` : ""}</ul>` : `<div class="empty"><h3>${empty[0]}</h3>${empty[1]}</div>`}
  </section>
  <section class="mail-read" data-sc="mr" aria-label="Lecture">${key ? convReader(key) : `<div class="mr-empty">${ic("mail")}<h2>Choisis une conversation</h2><p>Clique sur une personne à gauche pour lire ses mails et lui répondre.${nUn ? ` Il y a ${nUn} conversation${nUn > 1 ? "s" : ""} non lue${nUn > 1 ? "s" : ""}.` : ""}</p></div>`}</section>
  </div>`;
};
function convReader(key) {
  const c = convAll().get(key);
  if (!c) return `<div class="mr-empty"><h2>Conversation introuvable</h2><p>Elle a peut-être été supprimée.</p><a class="btn" href="#messages">Retour aux mails</a></div>`;
  const msgs = c.msgs, last = msgs[msgs.length - 1], lastIn = msgs.filter((m) => m.direction === "in").pop();
  const I = idx(), cli = I.cliMail.get(key) || (msgs.find((m) => m.client_id) ? client(msgs.find((m) => m.client_id).client_id) : null), pro = I.proMail.get(key);
  const firstNew = msgs.find((m) => m.direction === "in" && !m.lu);
  if (S._convShown !== key) {
    S._convShown = key;
    S.after = () => showMsg(document.getElementById("msg-" + (firstNew || last).id));
  }
  if (!document.hidden) setTimeout(() => markRead(key), 0);
  let prevSubj = null;
  const one = (m, i) => {
    const isIn = m.direction === "in", sn = subjNorm(m.subject), newSubj = sn !== prevSubj; prevSubj = sn;
    const who = isIn ? (m.from_name || c.name || m.from_email) : m.auteur === "Auto" ? "Envoi automatique" : (m.auteur || "TissaWeb");
    const def = i === msgs.length - 1 || (isIn && !m.lu) || msgs.length <= 2;
    if (def && S.fold["m:" + m.id] == null) S.fold["m:" + m.id] = true;
    const to = isIn ? `${esc(m.from_email || "")}${m.boite ? ` · reçu sur ${esc(m.boite)}@tissaweb.fr` : ""}` : `TissaWeb · envoyé à ${esc(m.to_email || "")}${m.boite ? ` depuis ${esc(m.boite)}@` : ""}`;
    return `${newSubj ? `<h3 class="msubj">${esc(String(m.subject || "(sans objet)").replace(/^\s*((re|tr|fw|fwd)\s*:\s*)+/i, ""))}</h3>` : ""}
    <details class="msg ${isIn ? "in" : "out"}" id="msg-${esc(m.id)}" data-fold="m:${esc(m.id)}"${foldOpen("m:" + m.id, def)}>
      <summary>${isIn ? avatar(who, key) : `<span class="av tw" aria-hidden="true">TW</span>`}
        <span class="msg-who"><b>${esc(who)}</b>${isIn ? catChip(m.categorie) : ""}<small>${to}</small></span>
        <time datetime="${esc(m.date || "")}">${whenLong(m.date)}</time>
        <span class="msg-snip">${esc(mailSnippet(m, 140))}</span></summary>
      <div class="msg-in">${mailBodyHTML(m)}${attHTML(m)}
        <div class="msg-act"><button class="linkbtn danger" type="button" data-danger data-delmsg="${esc(m.id)}">Supprimer ce message</button></div></div>
    </details>`;
  };
  const reSubj = /^re\s*:/i.test(last.subject || "") ? last.subject : "Re: " + (last.subject || "");
  return `<header class="mr-head">
      <a class="iconbtn mr-back" href="#messages" aria-label="Retour à la liste des mails">${ic("back")}</a>
      ${avatar(c.name, key, "lg")}
      <div class="mr-id"><h2>${esc(c.name)}</h2><p>${c.name.toLowerCase() === key ? `${msgs.length} message${msgs.length > 1 ? "s" : ""}` : esc(key)}${pro ? ` · <span class="chip ${prState(pro)[1]}">Prospect : ${prState(pro)[0].toLowerCase()}</span>` : ""}${cli ? ` · <span class="chip ok">Client</span>` : ""}</p></div>
      <div class="actions"><button class="btn sm primary" type="button" data-goreply>${ic("reply")}Répondre</button>${pro ? `<button class="btn sm" type="button" data-prospect="${pro.id}">Fiche prospect</button>` : ""}${cli ? `<a class="btn sm" href="#client/${cli.id}">Fiche client</a>` : `<button class="btn sm" type="button" data-conv2client="${esc(key)}">Créer le client</button>`}<button class="btn sm ghost" type="button" data-convarch="${esc(key)}">${ic("archive")}${c.archived ? "Désarchiver" : "Archiver"}</button><button class="btn sm ghost danger" type="button" data-danger data-convdel="${esc(key)}">Supprimer</button></div>
    </header>
    <div class="mr-thread">${msgs.map(one).join("")}</div>
    <section class="reply" id="reply"><h3>${ic("reply")}<span>Répondre à ${esc(c.name)}</span><button class="iconbtn reply-x" type="button" data-replyclose aria-label="Fermer la réponse">${ic("x")}</button></h3>
      ${composerHTML({ key: "conv:" + key, to: (lastIn && lastIn.from_email) || (last.direction === "out" ? last.to_email : "") || key, from: (lastIn || last).boite || "contact", subject: reSubj, body: "", client_id: cli ? cli.id : null, prospect_id: pro ? pro.id : null, in_reply_to: lastIn ? lastIn.message_id : null, tpl: { cat: (lastIn && lastIn.categorie) || c.cat || "", prenom: /no-?reply|notification|mailer-daemon|postmaster|newsletter/.test(key) ? "" : cli ? prenomDe(cli.nom, cli.entreprise, true) : prenomDe(lastIn && lastIn.from_name, pro && pro.entreprise), entreprise: (cli && cli.entreprise) || (pro && pro.entreprise) || "", lien: pro && window.TWEssai ? TWEssai.lien(pro.entreprise, pvMetier(pro)) : cli && cli.entreprise && window.TWEssai ? TWEssai.lien(cli.entreprise, TWEssai.metier(cli.activite)) : "" } }, true)}
    </section>
    <nav class="mr-bar" aria-label="Actions sur la conversation"><button class="btn primary" type="button" data-goreply>${ic("reply")}Répondre</button><button class="btn" type="button" data-convarch="${esc(key)}">${ic("archive")}${c.archived ? "Désarchiver" : "Archiver"}</button><button class="btn" type="button" data-convmenu="${esc(key)}" aria-label="Autres actions">${ic("dots")}</button></nav>`;
}
/* amène un message en haut de la zone de lecture (sous l'en-tête), sans faire bouger le reste de l'appli */
function showMsg(t) {
  const r = t && t.closest(".mail-read"); if (!r) return;
  const head = r.querySelector(".mr-head"), hh = head ? head.offsetHeight : 0, firstOne = t === r.querySelector(".msg");
  const inner = getComputedStyle(r).overflowY !== "visible", dy = t.getBoundingClientRect().top - (inner ? r.getBoundingClientRect().top : 0) - hh - 12;
  if (inner) r.scrollTop = firstOne ? 0 : r.scrollTop + dy; else window.scrollTo(0, firstOne ? 0 : window.scrollY + dy);
}
function markRead(key) {
  const ids = convMsgs(key).filter((m) => m.direction === "in" && !m.lu).map((m) => m.id); if (!ids.length || S._marking) return;
  S._marking = true;
  sb.from("messages").update({ lu: true }).in("id", ids).then(() => { S._marking = false; D.messages.forEach((m) => { if (ids.includes(m.id)) m.lu = true; }); bgRender(); }, () => { S._marking = false; });
}
/* ---------- Écrire / répondre ---------- */
/* ---------- Réponses toutes prêtes (modifiables dans Réglages, enregistrées dans config.main.data.modeles_reponse) ---------- */
const DEF_MODELES = [
  { id: "rdv", nom: "Proposer un rendez-vous", cat: "accepte", texte: "Bonjour {prenom},\n\nMerci pour votre réponse, cela me fait très plaisir !\n\nJe vous propose de passer vous voir pour vous montrer à quoi pourrait ressembler le site de {entreprise}. Cela prend une vingtaine de minutes, sans engagement.\n\nSeriez-vous disponible :\n- [jour] à [heure] ;\n- ou [jour] à [heure] ?\n\nSi un autre moment vous arrange, dites-le-moi simplement.\n\nBien à vous," },
  { id: "appel", nom: "Proposer un appel", cat: "accepte", texte: "Bonjour {prenom},\n\nMerci pour votre réponse !\n\nLe plus simple est que je vous appelle pour en parler : dix minutes suffisent.\n\nQuel moment vous arrange le mieux ?\n- [jour] vers [heure] ;\n- ou [jour] vers [heure].\n\nÀ quel numéro puis-je vous joindre ?\n\nBien à vous," },
  { id: "tarifs", nom: "Donner les tarifs", cat: "question", texte: "Bonjour {prenom},\n\nMerci pour votre message.\n\nNos tarifs sont fixes, sans surprise :\n- Essentiel : 450 € (315 € avec l'offre de lancement). Un site d'une page sur-mesure, adapté au téléphone, avec bouton d'appel et formulaire de contact ;\n- Professionnel : 850 € (595 € avec l'offre de lancement). Jusqu'à 5 pages, galerie photos, avis, plan d'accès et référencement local.\n\nLe détail est ici : https://tissaweb.fr/#tarifs\n\nLe site est livré en 7 jours. Souhaitez-vous que je vous prépare gratuitement un aperçu pour {entreprise} ?\n\nBien à vous," },
  { id: "refus", nom: "Remercier (refus)", cat: "refus", texte: "Bonjour {prenom},\n\nMerci d'avoir pris le temps de me répondre. C'est bien noté, je ne vous relancerai pas.\n\nSi un jour vous avez besoin d'un site pour {entreprise}, vous pouvez m'écrire à tout moment.\n\nBonne continuation," },
  { id: "merci", nom: "Merci, je reviens vers vous", cat: "", texte: "Bonjour {prenom},\n\nMerci pour votre message, je l'ai bien reçu.\n\nJe regarde cela et je reviens vers vous très vite.\n\nBien à vous," },
  { id: "apercu", nom: "Envoyer le lien de l'aperçu", cat: "", texte: "Bonjour {prenom},\n\nVoici un aperçu de ce que pourrait être le site de {entreprise}, à votre nom :\n{lien}\n\nCe n'est qu'une première idée : les couleurs, les textes et les photos seront les vôtres.\n\nQu'en pensez-vous ?\n\nBien à vous," }
];
function modeles() { const m = cfg().modeles_reponse; return Array.isArray(m) && m.length ? m : DEF_MODELES; }
const PRENOM_NON = /^(salon|institut|garage|boulangerie|restaurant|contact|accueil|service|direction|secr[ée]tariat|sarl|sas|eurl|les?|la|chez|mail|info|admin|admissions?|[ée]quipe|cabinet|agence|soci[ée]t[ée]|ets|mairie|[ée]cole|lyc[ée]e|cfa|centre|atelier|pizzeria|plomberie|boutique|maison|team|support|notification|no-?reply|mr|mme|monsieur|madame|dr|microsoft|google|apple|netlify|supabase|facebook|meta|linkedin|instagram|tiktok|mail)$/i;
/* prénom probable d'après le nom affiché (« Nathalie Perrin » → Nathalie) ; rien si ça ressemble à un nom de commerce */
function prenomDe(nom, entreprise, seul) {
  nom = String(nom || "").trim(); if (!nom || /[@\d]/.test(nom) || (entreprise && nom.toLowerCase() === String(entreprise).toLowerCase())) return "";
  const w = nom.split(/\s+/); if (w.length > 4 || (w.length < 2 && !seul)) return "";
  const p = w[0].replace(/[^\p{L}-]/gu, ""); if (p.length < 3 || PRENOM_NON.test(p)) return "";
  return p.toLowerCase().replace(/(^|-)\p{L}/gu, (c) => c.toUpperCase());
}
function tplFill(t, x) {
  x = x || {};
  return String(t || "").replace(/[ \t]*\{prenom\}/g, x.prenom ? " " + x.prenom : "").replace(/\{entreprise\}/g, x.entreprise || "votre entreprise").replace(/\{lien\}/g, x.lien || "https://tissaweb.fr/#essai").replace(/\{moi\}/g, S.me ? S.me.nom.split(" ")[0] : "");
}
function tplRow(o) {
  const cat = (o.tpl && o.tpl.cat) || "", rank = (m) => (cat && m.cat === cat ? 0 : !m.cat ? 1 : 2);
  const list = modeles().map((m, i) => [m, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  return `<div class="tpl" role="group" aria-label="Réponses toutes prêtes"><span class="tpl-l">Réponses prêtes</span><div class="tpl-s">${list.map((m) => `<button type="button" class="tab${cat && m.cat === cat ? " ok sug" : ""}" data-tpl="${esc(m.id)}">${esc(m.nom)}</button>`).join("")}</div></div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tpl]"); if (!b) return;
  const root = b.closest("[data-composer]"); if (!root) return;
  const key = root.dataset.composer, o = S.composers[key] || {}, m = modeles().find((x) => String(x.id) === b.dataset.tpl), ta = root.querySelector('[data-m="body"]'); if (!m || !ta) return;
  const txt = tplFill(m.texte, o.tpl), cur = ta.value.trim(); S.tplLast = S.tplLast || {};
  if (cur && cur !== S.tplLast[key] && !b.dataset.sure) { // tu as déjà écrit quelque chose : on demande avant d'écraser
    b.dataset.sure = "1"; const l = b.textContent; b.textContent = "Remplacer mon texte ?"; b.classList.add("ask");
    setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = l; b.classList.remove("ask"); } }, 3000); return;
  }
  ta.value = txt; (S.drafts[key] = S.drafts[key] || {}).body = txt; S.tplLast[key] = txt.trim();
  root.querySelectorAll("[data-tpl]").forEach((x) => x.classList.toggle("on", x === b));
  ta.focus({ preventScroll: true }); const i = txt.indexOf("["), j = i >= 0 ? txt.indexOf("]", i) : -1;
  try { if (j > 0) ta.setSelectionRange(i, j + 1); else ta.setSelectionRange(txt.length, txt.length); } catch (x) {}
  ta.scrollTop = 0; if (!phone()) ta.style.height = Math.min(380, ta.scrollHeight + 6) + "px";
});
/* éditeur des modèles (page Réglages) */
const TPL_CATS = [["", "Toujours proposé"], ["accepte", "Quand le mail est classé « Accepte »"], ["question", "Quand le mail est classé « Question »"], ["refus", "Quand le mail est classé « Refus »"], ["absence", "Quand le mail est classé « Absence »"]];
function tplEditHTML() {
  return `${S.tplEdit.map((m, i) => `<div class="tpl-ed"><div class="fgrid"><label class="f">Nom du bouton<input data-ti="${i}" data-tf="nom" value="${esc(m.nom)}"></label><label class="f">Mis en avant<select data-ti="${i}" data-tf="cat">${TPL_CATS.map(([k, l]) => `<option value="${k}"${(m.cat || "") === k ? " selected" : ""}>${l}</option>`).join("")}</select></label><label class="f full">Texte<textarea data-ti="${i}" data-tf="texte" rows="7">${esc(m.texte)}</textarea></label></div><div class="actions"><button class="btn sm ghost danger" type="button" data-danger data-tpldel="${i}">Supprimer ce modèle</button></div></div>`).join("")}
  <div class="actions"><button class="btn sm" type="button" data-tpladd>${ic("plus")}Ajouter un modèle</button><button class="btn sm ghost" type="button" data-danger data-tplreset>Remettre les modèles d'origine</button></div>`;
}
function setTouched() { S.setDirty = true; const b = $("saveCfg"); if (b) { b.disabled = false; $("saveState").textContent = "Changements non enregistrés"; } }
document.addEventListener("input", (e) => { const t = e.target; if (t.dataset && t.dataset.tf && S.tplEdit && S.tplEdit[+t.dataset.ti]) S.tplEdit[+t.dataset.ti][t.dataset.tf] = t.value; });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tpladd],[data-tpldel],[data-tplreset]"); if (!b || !S.tplEdit) return;
  if (b.hasAttribute("data-tpladd")) S.tplEdit.push({ id: "m" + Date.now().toString(36), nom: "Nouveau modèle", cat: "", texte: "Bonjour {prenom},\n\n\n\nBien à vous," });
  else if (b.dataset.tpldel != null) S.tplEdit.splice(+b.dataset.tpldel, 1);
  else S.tplEdit = JSON.parse(JSON.stringify(DEF_MODELES));
  $("tplBox").innerHTML = tplEditHTML(); setTouched();
});
const setDirtyOn = (e) => { if (S.view === "reglages" && e.target.closest && e.target.closest(".set-body") && e.target.matches("input,select,textarea")) setTouched(); };
document.addEventListener("input", setDirtyOn); document.addEventListener("change", setDirtyOn);
window.addEventListener("beforeunload", (e) => { if (S.setDirty) { e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-setgo]"); if (!b) return; const s = $(b.dataset.setgo); if (s) s.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
/* un seul enregistrement pour toute la page Réglages */
async function saveSettings(quiet) {
  const c = JSON.parse(JSON.stringify(cfg())); c.emetteurs = { hugo: em("hugo"), lucas: em("lucas") };
  document.querySelectorAll("[data-k][data-f]").forEach((i) => { let v = i.value.trim(); if (i.dataset.f === "acre") v = v === "1"; c.emetteurs[i.dataset.k][i.dataset.f] = v; });
  if ($("sValid")) { c.validite = +$("sValid").value || 30; c.delai = Math.max(0, +$("sDelay").value || 0); c.acompte = Math.min(100, Math.max(0, +$("sDeposit").value || 0)); c.relance_prospect = +$("sRel").value || 5; }
  if ($("sAuto")) { c.auto_prospect = $("sAuto").value === "1"; c.auto_par_jour = Math.min(20, Math.max(1, +$("sAutoN").value || 5)); c.auto_relance_jours = Math.min(30, Math.max(2, +$("sAutoR").value || 7)); }
  if (S.tplEdit) {
    const clean = S.tplEdit.map((m) => ({ id: String(m.id), nom: String(m.nom || "").trim() || "Modèle", cat: m.cat || "", texte: String(m.texte || "") })).filter((m) => m.texte.trim());
    if (Array.isArray((D.config.data || {}).modeles_reponse) || JSON.stringify(clean) !== JSON.stringify(DEF_MODELES)) c.modeles_reponse = clean;
  }
  const places = $("sPlaces") ? Math.max(0, Math.min(20, parseInt($("sPlaces").value, 10) || 0)) : null, old = D.pub ? +D.pub.places_restantes : null;
  S.setDirty = false; S.tplEdit = null;
  await saveCfg(c);
  if (places != null && places !== old) { const { data, error } = await sb.from("config").upsert({ id: "public", data: Object.assign({}, D.pub || {}, { places_restantes: places }) }).select().single(); if (error) dbErr(error); D.pub = data.data; }
  toast("Réglages enregistrés"); if (!quiet) render();
}
function composerHTML(o, compact) {
  const key = o.key || "new"; S.composers[key] = o;
  const d = Object.assign({ from: o.from || (o.ctx && o.ctx.kind === "prospect" ? "equipe" : "contact"), to: o.to || "", subject: o.subject || "", body: o.body || "", att: o.pieceId || "" }, S.drafts[key] || {});
  const ps = o.client_id ? D.pieces.filter((p) => p.client_id === o.client_id) : [], me = S.me ? S.me.nom.split(" ")[0] : "";
  const fFrom = `<label class="f full">Envoyer depuis<select data-m="from"><option value="contact"${d.from === "contact" ? " selected" : ""}>TissaWeb &lt;contact@tissaweb.fr&gt;</option><option value="equipe"${d.from === "equipe" ? " selected" : ""}>TissaWeb – Hugo &amp; Lucas &lt;equipe@tissaweb.fr&gt;</option></select></label>`;
  const fTo = `<label class="f full">À<input data-m="to" type="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(d.to)}" placeholder="adresse@client.fr" autocomplete="off"></label>`;
  const fSub = `<label class="f full">Objet<input data-m="subject" value="${esc(d.subject)}"></label>`;
  const fAtt = ps.length ? `<label class="f full">Joindre un document<select data-m="att"><option value="">Aucun</option>${ps.map((p) => `<option value="${p.id}"${p.id === d.att ? " selected" : ""}>${kindLabel(p)} ${esc(p.numero)} · ${eur(total(p))}</option>`).join("")}</select></label>` : "";
  const fBody = `<label class="f full">${compact ? `<span class="sr">Ta réponse</span>` : "Message"}<textarea data-m="body" data-fk="body:${esc(key)}" placeholder="${compact ? "Écris ta réponse ici…" : ""}" style="min-height:${compact ? (d.body && d.body.length > 200 ? 260 : 130) : d.body ? 260 : 160}px">${esc(d.body)}</textarea></label>`;
  return `<div class="composer" data-composer="${esc(key)}">${compact
    ? `${o.tpl ? tplRow(o) : ""}<div class="fgrid">${fBody}</div><details class="more" data-fold="cmp:${esc(key)}"${foldOpen("cmp:" + key, false)}><summary>Changer l'objet, le destinataire${ps.length ? ", joindre un devis ou une facture" : ""}</summary><div class="fgrid">${fTo}${fSub}${fFrom}${fAtt}</div></details>`
    : `<div class="fgrid">${fFrom}${fTo}${fSub}${o.tpl ? `<div class="full">${tplRow(o)}</div>` : ""}${fBody}${fAtt}</div>`}
  <div class="composer-foot"><button class="btn primary" type="button" data-sendmail>${ic("send")}${compact ? "Envoyer la réponse" : "Envoyer"}</button><p class="note">Signé ${esc(me || "TissaWeb")} : ta signature (logo, nom, coordonnées) est ajoutée toute seule à l'envoi.</p></div></div>`;
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-replyclose]")) { S.replying = false; document.body.dataset.reply = "0"; if (document.activeElement) document.activeElement.blur(); return; }
  const m = e.target.closest("[data-convmenu]"); if (m) return sheetConvMenu(m.dataset.convmenu);
  if (!e.target.closest("[data-goreply]")) return;
  const t = document.querySelector("#reply textarea"), r = t && t.closest(".mail-read"); if (!t) return;
  if (phone()) { S.replying = true; document.body.dataset.reply = "1"; t.focus(); return; } // même geste que le toucher : le clavier iOS s'ouvre
  if (getComputedStyle(r).overflowY !== "visible") r.scrollTop = r.scrollHeight; else window.scrollTo(0, document.documentElement.scrollHeight); t.focus({ preventScroll: true });
});
/* menu « … » de la conversation (téléphone) : tout ce qui n'est pas Répondre ou Archiver */
function sheetConvMenu(key) {
  openSheet(() => (convAll().get(key) || {}).name || "Conversation", () => {
    const c = convAll().get(key); if (!c) return "<p>Conversation introuvable.</p>";
    const I = idx(), pro = I.proMail.get(key), cm = c.msgs.find((m) => m.client_id), cli = I.cliMail.get(key) || (cm ? client(cm.client_id) : null);
    return `<p class="note">${esc(key)} · ${c.msgs.length} message${c.msgs.length > 1 ? "s" : ""}</p><div class="picks">
      ${pro ? `<button class="pick" type="button" data-prospect="${pro.id}">${ic("prospect")}<span><b>Fiche prospect</b><small>${esc(prState(pro)[0])}</small></span></button>` : ""}
      ${cli ? `<a class="pick" href="#client/${cli.id}" data-close>${ic("users")}<span><b>Fiche client</b><small>Devis, factures, projet</small></span></a>` : `<button class="pick" type="button" data-conv2client="${esc(key)}">${ic("users")}<span><b>Créer le client</b><small>Pour lui faire un devis</small></span></button>`}
      <button class="pick" type="button" data-convarch="${esc(key)}">${ic("archive")}<span><b>${c.archived ? "Désarchiver" : "Archiver"}</b><small>${c.archived ? "Remettre dans la boîte de réception" : "Sortir de la boîte de réception, sans supprimer"}</small></span></button>
      <button class="pick danger" type="button" data-danger data-convdel="${esc(key)}">Supprimer la conversation</button></div>`;
  });
}
async function archiveConv(key) {
  const ids = convMsgs(key).map((m) => m.id); if (!ids.length) return;
  const v = !D.messages.filter((m) => ids.includes(m.id)).every((m) => m.archive);
  const { error } = await sb.from("messages").update({ archive: v, lu: true }).in("id", ids); if (error) return toast(error.message);
  D.messages.forEach((m) => { if (ids.includes(m.id)) { m.archive = v; m.lu = true; } });
  if (!$("sheet").hidden) closeSheet();
  toast(v ? "Conversation archivée" : "Conversation remise dans la boîte");
  if (v && S.view === "messages" && S.param) { location.hash = "#messages"; return; }
  render();
}
/* balayer une ligne vers la gauche pour archiver (téléphone) */
(function () {
  let st = null; const reset = (a) => { a.classList.remove("swiping"); a.style.transform = ""; a.parentNode.classList.remove("go"); };
  document.addEventListener("touchstart", (e) => { const a = e.target.closest && e.target.closest(".ml-it"); st = a && e.touches.length === 1 ? { a, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, on: false } : null; }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!st) return; const dx = e.touches[0].clientX - st.x, dy = e.touches[0].clientY - st.y;
    if (!st.on) { if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { st = null; return; } if (dx < -14 && Math.abs(dx) > Math.abs(dy) * 1.5) { st.on = true; st.a.classList.add("swiping"); } else return; }
    st.dx = Math.max(-220, Math.min(0, dx)); st.a.style.transform = `translateX(${st.dx}px)`; st.a.parentNode.classList.toggle("go", st.dx < -96);
  }, { passive: true });
  document.addEventListener("touchend", () => { if (!st) return; const s = st; st = null; if (!s.on) return; S._swiped = Date.now(); const go = s.dx < -96; if (s.a.isConnected) reset(s.a); if (go) archiveConv(s.a.dataset.key); });
  document.addEventListener("touchcancel", () => { if (st && st.on && st.a.isConnected) reset(st.a); st = null; });
  document.addEventListener("click", (e) => { if (S._swiped && Date.now() - S._swiped < 450 && e.target.closest(".ml-it")) e.preventDefault(); }, true);
})();
const draftKeep = (e) => { const r = e.target.closest && e.target.closest("[data-composer]"); if (!r || !e.target.dataset.m) return; const k = r.dataset.composer; (S.drafts[k] = S.drafts[k] || {})[e.target.dataset.m] = e.target.value; };
document.addEventListener("input", draftKeep); document.addEventListener("change", draftKeep);
function sheetCompose(o, fresh) { o = Object.assign({ key: "new" }, o); if (fresh) delete S.drafts[o.key]; openSheet("Nouveau mail", () => composerHTML(o)); }
function pdfBase64(p) { const d = pdfFor(p); if (!d) return null; return { name: `${p.numero}_${cname(p.client_id).replace(/[^\w\-]+/g, "-").slice(0, 40)}.pdf`, content: d.output("datauristring").split(",")[1] }; }
async function sendFromComposer(btn) {
  const root = btn.closest("[data-composer]"); if (!root) return;
  const key = root.dataset.composer, o = S.composers[key] || {}, g = (k) => { const n = root.querySelector(`[data-m="${k}"]`); return n ? n.value : null; };
  const to = (g("to") || "").trim(), subject = (g("subject") || "").trim(), text = (g("body") || "").trim();
  if (!text) return toast("Écris ton message avant d'envoyer");
  if (!to || !subject) { const d = root.querySelector("details.more"); if (d) d.open = true; return toast("Indique l'adresse et l'objet"); }
  const pid = g("att") != null ? g("att") : o.pieceId || "", piece = pid ? byId("pieces", pid) : null;
  const attachments = []; if (piece) { const a = pdfBase64(piece); if (a) attachments.push(a); }
  const label = btn.innerHTML; btn.disabled = true; btn.textContent = "Envoi…";
  try {
    const r = await callFn("send", { to, subject, text, attachments, from: g("from") || "contact", client_id: o.client_id || (piece && piece.client_id) || null, in_reply_to: o.in_reply_to || null, prospect_id: o.prospect_id || null });
    if (r.message && !D.messages.some((m) => m.id === r.message.id)) D.messages.unshift(r.message);
    delete S.drafts[key];
    // suites automatiques selon ce qu'on vient d'envoyer
    const ctx = o.ctx || {};
    if (piece && piece.statut === "brouillon") { await upd("pieces", piece.id, { statut: "envoye", envoye_le: today() }); await log(piece.type, `${kindLabel(piece)} ${piece.numero} envoyé${piece.type === "facture" ? "e" : ""} par mail`, { client_id: piece.client_id }); }
    if (ctx.kind === "prospect") { const pr = byId("prospects", ctx.id); if (pr) { await upd("prospects", pr.id, { statut: pr.statut === "a_contacter" || pr.statut === "contacte" ? "contacte" : pr.statut, dernier_contact: today(), prochaine_action: (pr.nb_contacts || 0) >= 2 ? null : addDays(today(), cfg().relance_prospect), nb_contacts: (pr.nb_contacts || 0) + 1 }); await log("prospect", `Mail envoyé à ${pr.entreprise}`, { prospect_id: pr.id }); } }
    if (ctx.kind === "demande") { const d = byId("demandes", ctx.id); if (d && d.statut === "nouvelle") await upd("demandes", d.id, { statut: "repondu", traite_par: S.me ? S.me.nom : "" }); }
    if (!piece && !ctx.kind) await log("mail", `Mail envoyé à ${to} : ${subject}`, { client_id: o.client_id || null });
    toast("Mail envoyé"); if (key.indexOf("conv:") === 0) { S._convShown = null; S.replying = false; if (document.activeElement) document.activeElement.blur(); } else closeSheet(); render();
  } catch (e) { toast("Envoi impossible : " + e.message, 5000); btn.disabled = false; btn.innerHTML = label; }
}

/* ================= envoi groupé ================= */
function bulkTargets() {
  const t = today();
  return D.prospects.filter((p) => p.email && ((p.statut === "a_contacter") || (p.statut === "contacte" && p.prochaine_action && p.prochaine_action <= t && (p.nb_contacts || 0) < 3))).sort((a, b) => (a.priorite || 50) - (b.priorite || 50));
}
function sheetBulk() {
  S.bulkSel = S.bulkSel || {};
  openSheet("Envoi groupé", () => {
    const list = bulkTargets();
    if (!list.length) return `<div class="empty"><h3>Personne à contacter pour l'instant</h3>Ajoute des prospects avec une adresse mail, ou attends les prochaines relances.</div>`;
    return `<p class="note">Chaque commerce reçoit un mail personnalisé à son nom, envoyé depuis <b>equipe@tissaweb.fr</b> et signé ${esc(S.me ? S.me.nom.split(" ")[0] : "")}. 1er contact pour les nouveaux, relance pour les autres. Les relances suivantes se programment toutes seules.</p>
    <ul class="list">${list.map((p) => { const m = mailProspect(p, "auto"); const on = S.bulkSel[p.id] !== false; return `<li class="item"><label class="row" style="flex:1;cursor:pointer"><input type="checkbox" data-bulkpick="${p.id}" ${on ? "checked" : ""}><span><b>${esc(p.entreprise)}</b><small class="note" style="display:block">${esc(p.email)} · ${esc(m.sub)}</small></span></label><button class="btn sm ghost" type="button" data-prospect="${p.id}">Voir le mail</button></li>`; }).join("")}</ul>
    <p class="alert info">Conseil : 10 à 20 mails par jour maximum, pour ne pas être classé en spam.</p>
    <div class="actions"><button class="btn primary" type="button" data-bulkgo>Envoyer ${list.filter((p) => S.bulkSel[p.id] !== false).length} mail(s)</button></div><p class="note" id="bulkProg"></p>`;
  });
}
async function bulkSend(btn) {
  const list = bulkTargets().filter((p) => S.bulkSel[p.id] !== false); if (!list.length) return;
  btn.disabled = true; let ok = 0, ko = 0;
  for (const p of list) {
    const m = mailProspect(p, "auto"); $("bulkProg").textContent = `Envoi ${ok + ko + 1}/${list.length} : ${p.entreprise}…`;
    try {
      const r = await callFn("send", { to: p.email, subject: m.sub, text: m.body, from: "equipe", prospect_id: p.id });
      if (r.message) D.messages.unshift(r.message);
      await upd("prospects", p.id, { statut: "contacte", dernier_contact: today(), prochaine_action: m.kind === "relance2" ? null : addDays(today(), cfg().relance_prospect), nb_contacts: (p.nb_contacts || 0) + 1 });
      await log("prospect", `${m.kind === "premier" ? "1er mail" : "Relance"} envoyé à ${p.entreprise}`, { prospect_id: p.id }); ok++;
    } catch (e) { ko++; console.error(e); }
    await new Promise((r) => setTimeout(r, 1500));
  }
  toast(`${ok} mail(s) envoyé(s)${ko ? ", " + ko + " échec(s)" : ""}`); closeSheet(); render();
}

/* ================= notifications ================= */
function urlB64(s) { const p = "=".repeat((4 - (s.length % 4)) % 4), b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...b].map((c) => c.charCodeAt(0))); }
function localNotify(title, body, tag, url) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const opt = { body: body || "", icon: "icon-180.png", badge: "icon-180.png", tag: tag || "tw", renotify: true, data: { url: url || location.href } };
    if (navigator.serviceWorker && navigator.serviceWorker.controller && !/electron/i.test(navigator.userAgent)) navigator.serviceWorker.ready.then((r) => r.showNotification(title, opt)).catch(() => new Notification(title, opt));
    else { const n = new Notification(title, opt); n.onclick = () => { window.focus(); if (url) location.href = url; n.close(); }; }
  } catch (e) { console.warn(e); }
}
const appAway = () => document.hidden || !document.hasFocus();
async function registerSW() { try { if ("serviceWorker" in navigator) await navigator.serviceWorker.register("sw.js"); } catch (e) {} }
async function pushOn() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = window.navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (ios && !standalone) return openSheet("Activer les notifications", () => `<p>Sur iPhone, les notifications marchent seulement depuis l'appli installée sur l'écran d'accueil.</p><ol><li>Dans Safari, appuie sur <b>Partager</b> puis <b>Sur l'écran d'accueil</b>.</li><li>Ouvre TissaWeb depuis la nouvelle icône.</li><li>Reviens ici et appuie à nouveau sur <b>Notifications</b>.</li></ol>`);
  const electron = /electron/i.test(navigator.userAgent);
  if (!("Notification" in window)) return toast("Cet appareil ne gère pas les notifications");
  const perm = await Notification.requestPermission(); if (perm !== "granted") return toast("Notifications bloquées : autorise-les dans les réglages du navigateur (icône 🔒 à gauche de l'adresse)");
  if (electron || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    try { localStorage.setItem("tw-localnotif", "1"); } catch (e) {}
    localNotify("Notifications activées ✅", electron ? "L'appli Windows te prévient tant qu'elle est ouverte (même réduite)." : "Tu seras prévenu tant que l'appli est ouverte.", "test");
    return toast(electron ? "Activé : l'appli Windows te prévient tant qu'elle est ouverte. Pour tout recevoir, active aussi sur ton téléphone." : "Activé tant que l'appli est ouverte");
  }
  try {
    const reg = await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(VAPID_PUBLIC) });
    const j = sub.toJSON(), dev = /iphone/i.test(navigator.userAgent) ? "iPhone" : /android/i.test(navigator.userAgent) ? "Android" : /windows/i.test(navigator.userAgent) ? "PC Windows" : /mac/i.test(navigator.userAgent) ? "Mac" : "Appareil";
    const { error } = await sb.from("push_subs").upsert({ endpoint: j.endpoint, sub: j, email: S.me ? S.me.email : "", appareil: dev }, { onConflict: "endpoint" });
    if (error) throw error;
    const r = await callFn("testpush");
    if (r && r.sent > 0) toast("Notifications activées ✅ Une notification de test arrive.");
    else toast("Appareil enregistré, mais le test n'est pas parti : " + ((r && r.errors && r.errors[0]) || "aucun appareil trouvé") + ". Envoie-moi ce message.", 9000);
  } catch (e) { toast("Activation impossible : " + (e.message || e)); }
}

/* ---------- boutons à confirmer (suppression) ---------- */
document.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-danger]"); if (!t) return;
  if (t.dataset.armed) return; // 2e clic : on laisse passer
  ev.preventDefault(); ev.stopImmediatePropagation();
  t.dataset.armed = "1"; t.dataset.label = t.textContent; t.textContent = "Confirmer ?"; t.classList.add("armed");
  setTimeout(() => { if (t.isConnected) { delete t.dataset.armed; t.textContent = t.dataset.label; t.classList.remove("armed"); } }, 3500);
}, true);
document.addEventListener("click", async (ev) => {
  const t = ev.target.closest("[data-bulk],[data-bulkgo],[data-conv],[data-compose],[data-compose-new],[data-syncmail],[data-msgarch],[data-sendmail],[data-delmsg],[data-convdel],[data-convarch],[data-conv2client],[data-deldem],[data-purgedem],[data-delprojet],[data-delclient],[data-pushon]"); if (!t) return;
  const ds = t.dataset;
  try {
    if (t.hasAttribute("data-bulk")) return sheetBulk();
    if (t.hasAttribute("data-bulkgo")) return bulkSend(t);
    if (ds.conv) return openConv(ds.conv);
    if (t.hasAttribute("data-compose-new")) return sheetCompose({ key: "new", to: "", subject: "", body: "", tpl: {} });
    if (t.hasAttribute("data-compose")) { const c = S.mailCtx || {}, m = c.m || {}; const piece = c.kind === "piece" ? byId("pieces", c.id) : null; const pr = c.kind === "prospect" ? byId("prospects", c.id) : null; return sheetCompose({ key: "ctx:" + (c.kind || "") + ":" + (c.id || ""), to: m.to, subject: m.sub, body: m.body, pieceId: piece ? piece.id : "", client_id: piece ? piece.client_id : (c.kind === "demande" ? (byId("demandes", c.id) || {}).client_id : null), prospect_id: pr ? pr.id : null, ctx: c }, true); }
    if (t.hasAttribute("data-syncmail")) { t.disabled = true; t.classList.add("busy"); await syncMail(true); if (t.isConnected) { t.disabled = false; t.classList.remove("busy"); } return; }
    if (t.hasAttribute("data-msgarch")) { S.msgArch = !S.msgArch; S.msgCat = ""; S.msgMax = 80; return render(); }
    if (t.hasAttribute("data-sendmail")) return sendFromComposer(t);
    if (ds.delmsg) { await del("messages", ds.delmsg); toast("Message supprimé de l'appli"); if (S.view === "messages" && S.param && !convMsgs(S.param.toLowerCase()).length) { location.hash = "#messages"; return; } return rerender(); }
    if (ds.convdel) { const ids = convMsgs(ds.convdel).map((m) => m.id); const { error } = await sb.from("messages").delete().in("id", ids); if (error) return toast(error.message); D.messages = D.messages.filter((m) => !ids.includes(m.id)); if (!$("sheet").hidden) closeSheet(); toast("Conversation supprimée de l'appli"); if (S.view === "messages" && S.param) { location.hash = "#messages"; return; } return render(); }
    if (ds.convarch) return archiveConv(ds.convarch);
    if (ds.conv2client) { const m = convMsgs(ds.conv2client).find((x) => x.direction === "in") || {}; const c = await ins("clients", { nom: m.from_name || "", email: ds.conv2client, source: "Mail reçu" }); await sb.from("messages").update({ client_id: c.id }).ilike(m.direction === "in" ? "from_email" : "to_email", ds.conv2client); if (!$("sheet").hidden) closeSheet(); toast("Client créé"); return render(); }
    if (ds.deldem) { await del("demandes", ds.deldem); closeSheet(); toast("Demande supprimée"); return render(); }
    if (t.hasAttribute("data-purgedem")) { const ids = D.demandes.filter((d) => ["archivee", "spam", "convertie"].includes(d.statut)).map((d) => d.id); const { error } = await sb.from("demandes").delete().in("id", ids); if (error) return toast(error.message); D.demandes = D.demandes.filter((d) => !ids.includes(d.id)); toast(ids.length + " demande(s) supprimée(s)"); return render(); }
    if (ds.delclient) {
      const id = ds.delclient, c = client(id);
      for (const t of ["projets", "abonnements", "messages", "journal", "demandes"]) { const ids = D[t].filter((x) => x.client_id === id).map((x) => x.id); if (ids.length) { const { error } = await sb.from(t).delete().in("id", ids); if (!error) D[t] = D[t].filter((x) => !ids.includes(x.id)); } }
      const pr = D.prospects.filter((x) => x.client_id === id); for (const x of pr) await upd("prospects", x.id, { client_id: null, statut: "interesse" });
      const brouillons = D.pieces.filter((x) => x.client_id === id && x.statut === "brouillon").map((x) => x.id); if (brouillons.length) { await sb.from("pieces").delete().in("id", brouillons); D.pieces = D.pieces.filter((x) => !brouillons.includes(x.id)); }
      await del("clients", id); closeSheet(); toast((c ? (c.entreprise || c.nom) : "Client") + " supprimé"); if (S.view === "client") location.hash = "#clients"; return render();
    }
    if (ds.delprojet) { await del("projets", ds.delprojet); closeSheet(); toast("Projet supprimé"); return render(); }
    if (t.hasAttribute("data-pushon")) return pushOn();
  } catch (e) { console.error(e); }
});

/* ================= événements ================= */
document.addEventListener("click", async (ev) => {
  const t = ev.target.closest("button,a,[data-dem],[data-prospect],[data-goclient],[data-piece],[data-projet],[data-abo]"); if (!t) return;
  const ds = t.dataset;
  try {
    if (t.hasAttribute("data-close")) return closeSheet();
    if (ds.who) { S.who = ds.who; document.querySelectorAll("[data-who]").forEach((b) => b.setAttribute("aria-pressed", b === t ? "true" : "false")); try { localStorage.setItem("tw-who", S.who); } catch (e) {} return render(); }
    if (ds.dem) return sheetDemande(ds.dem);
    if (ds.prospect) return sheetProspect(ds.prospect);
    if (t.hasAttribute("data-newprospect")) return sheetProspect(null);
    if (ds.goclient) { location.hash = "#client/" + ds.goclient; return; }
    if (t.hasAttribute("data-newclient")) return sheetClient(null);
    if (ds.editclient) return sheetClient(ds.editclient);
    if (ds.piece) return sheetPiece(ds.piece);
    if (ds.projet) return sheetProjet(ds.projet);
    if (ds.abo) return sheetAbo(ds.abo);
    if (t.hasAttribute("data-newabo")) return sheetAbo(null, ds.newabo);
    if (ds.new === "devis") return sheetEditor(null, ds.cid);
    if (ds.edit) return sheetEditor(ds.edit);
    if (ds.q) { const q = QUICK[+ds.q]; let pu = q.p; if (pu === "remise") { const base = edLines().filter((l) => l.pu > 0 && /^Site vitrine/.test(l.desc)).reduce((a, l) => a + l.qte * l.pu, 0); if (!base) return toast("Ajoute d'abord un site Essentiel ou Professionnel"); pu = -Math.round(base * 0.3); } $("eLines").insertAdjacentHTML("beforeend", lineHTML({ desc: q.d, qte: 1, pu })); return edTotal(); }
    if (t.hasAttribute("data-rmline")) { t.closest(".line").remove(); return edTotal(); }
    if (ds.copy) { if (!S.mail) return; return copy(ds.copy === "sub" ? S.mail.sub : S.mail.body, $("mailBody")); }
    if (ds.pdf) { const p = byId("pieces", ds.pdf), d = pdfFor(p); if (!d) return toast("Le générateur de PDF n'a pas chargé"); d.save(`${p.numero}_${cname(p.client_id).replace(/[^\w\-]+/g, "-").slice(0, 40)}.pdf`); return; }
    if (ds.sent) { const p = await upd("pieces", ds.sent, { statut: "envoye", envoye_le: today() }); await log(p.type, `${kindLabel(p)} ${p.numero} envoyé${p.type === "facture" ? "e" : ""} au client`, { client_id: p.client_id }); toast("Marqué comme envoyé"); return rerender(); }
    if (ds.accept) { const fa = await devisAccepte(byId("pieces", ds.accept)); celebrate("Devis accepté !"); render(); return fa ? sheetPiece(fa.id) : rerender(); }
    if (ds.refuse) { const p = await upd("pieces", ds.refuse, { statut: "refuse" }); await log("devis", `Devis ${p.numero} refusé`, { client_id: p.client_id }); return rerender(); }
    if (ds.inv) { const f = await makeInvoice(byId("pieces", ds.id), ds.inv); render(); return sheetPiece(f.id); }
    if (ds.payask) { $("payBox").hidden = false; $("payBox").scrollIntoView({ block: "nearest" }); return; }
    if (ds.payok) { await facturePayee(byId("pieces", ds.payok), $("payDate").value || today(), $("payHow").value); celebrate("Paiement encaissé !"); return rerender(); }
    if (ds.pdel) { $("pDelAsk").hidden = false; return; }
    if (ds.pdelyes) { await del("pieces", ds.pdelyes); closeSheet(); toast("Supprimé"); return render(); }
    if (ds.dem2devis) { const p = await demandeVersDevis(byId("demandes", ds.dem2devis)); render(); return sheetEditor(p.id); }
    if (ds.demstat) { await upd("demandes", ds.id, { statut: ds.demstat, traite_par: S.me ? S.me.nom : "" }); toast("Demande mise à jour"); if (ds.demstat !== "repondu") closeSheet(); return rerender(); }
    if (ds.prsent) { const p = byId("prospects", ds.prsent); await upd("prospects", p.id, { statut: "contacte", dernier_contact: today(), prochaine_action: addDays(today(), cfg().relance_prospect), nb_contacts: (p.nb_contacts || 0) + 1 }); await log("prospect", `Mail ${(p.nb_contacts || 0) ? "de relance " : ""}envoyé à ${p.entreprise}`, { prospect_id: p.id }); toast(`Relance programmée dans ${cfg().relance_prospect} jours`); return rerender(); }
    if (ds.prstat) { const p = await upd("prospects", ds.id, { statut: ds.prstat, prochaine_action: null }); await log("prospect", `${p.entreprise} : ${PSTAT[ds.prstat][0].toLowerCase()}`, { prospect_id: p.id }); if (ds.prstat === "client") celebrate("Nouveau client : " + p.entreprise + " !"); else if (ds.prstat === "interesse") celebrate(p.entreprise + " est intéressé !", true); return rerender(); }
    if (ds.pr2devis) { const c = await prospectVersClient(byId("prospects", ds.pr2devis)); render(); return sheetEditor(null, c.id); }
    if (t.hasAttribute("data-pdraftclear")) { pDraftDel(ds.pdraftclear); return sheetProspect(ds.pdraftclear || null); }
    if (t.hasAttribute("data-prsave")) {
      const d = { entreprise: $("pEnt").value.trim(), activite: $("pAct").value.trim(), tel: $("pTel").value.trim(), email: $("pMail").value.trim(), adresse: $("pAdr").value.trim(), angle: $("pAng").value.trim(), notes: $("pNotes").value.trim() };
      if (!d.entreprise) return toast("Indique le nom du commerce");
      const r = ds.prsave ? await upd("prospects", ds.prsave, d) : await ins("prospects", d); pDraftDel(ds.prsave); toast("Prospect enregistré"); render(); return sheetProspect(r.id);
    }
    if (ds.prdel) { await del("prospects", ds.prdel); closeSheet(); return render(); }
    if (t.id === "saveCfg") return saveSettings();
    if (t.id === "notifBtn") { if (!("Notification" in window)) return toast("Notifications non disponibles sur cet appareil"); const r = await Notification.requestPermission(); return toast(r === "granted" ? "Notifications activées" : "Notifications refusées"); }
    if (t.id === "menuBtn") { const o = $("side").classList.toggle("open"); $("scrim").hidden = !o; t.setAttribute("aria-expanded", o ? "true" : "false"); return; }
    if (t.id === "logout") { await sb.auth.signOut(); location.reload(); }
  } catch (e) { console.error(e); }
});
document.addEventListener("change", async (ev) => {
  const t = ev.target;
  if (t.id === "pModele") { S.pModele = t.value; if (S.sheetRender) S.sheetRender(); return; }
  if (t.dataset.bulkpick) { S.bulkSel[t.dataset.bulkpick] = t.checked; const b = document.querySelector("[data-bulkgo]"); if (b) b.textContent = `Envoyer ${bulkTargets().filter((p) => S.bulkSel[p.id] !== false).length} mail(s)`; return; }
  if (t.id === "fDem") { S.fDem = t.value; render(); }
  if (t.id === "fPro") { S.fPro = t.value; render(); }
  if (t.id === "fType") { S.fType = t.value; render(); }
  if (t.id === "fStat") { S.fStat = t.value; render(); }
  if (t.dataset.step != null && S.curProjet) { const pj = byId("projets", S.curProjet); if (pj) { try { await etapeCochee(pj, +t.dataset.step, t.checked); rerender(); } catch (e) {} } }
});
document.addEventListener("input", (ev) => {
  const t = ev.target, keep = (k) => { S[k] = t.value; const pos = t.selectionStart; render(); const n = $(t.id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } };
  if (t.id === "qPro") { S.proMax = 100; keep("qPro"); } if (t.id === "qCli") keep("qCli"); if (t.id === "qPie") keep("qPie"); if (t.id === "qMsg") { S.msgMax = 80; keep("qMsg"); }
});
document.addEventListener("click", async (ev) => { if (ev.target.id === "jSave") { const pj = byId("projets", S.curProjet); if (!pj) return; await upd("projets", pj.id, { date_prevue: $("jPrev").value || null, url_site: $("jUrl").value.trim(), notes: $("jNotes").value.trim() }); toast("Projet enregistré"); rerender(); } });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("sheet").hidden) closeSheet(); });
$("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) closeSheet(); });
window.addEventListener("hashchange", route);

/* ================= Agenda, notes, objectifs, sauvegarde ================= */
const RDV_TYPES = { rdv: "Rendez-vous", appel: "Appel", visite: "Visite en boutique", autre: "Autre" };
const pad2 = (n) => String(n).padStart(2, "0");
function rdvDay(d) { const t = today(), k = iso(new Date(d)); return k === t ? "Aujourd'hui" : k === addDays(t, 1) ? "Demain" : frDate(k); }
function hhmm(d) { d = new Date(d); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
function rdvLink(r) {
  if (r.prospect_id) { const p = byId("prospects", r.prospect_id); return p ? p.entreprise : ""; }
  if (r.client_id) return cname(r.client_id);
  return "";
}
async function loadExtras() {
  S.needSql4 = false;
  for (const t of ["notes", "rdv"]) {
    const r = await sb.from(t).select("*").order("created_at", { ascending: false }).limit(2000);
    if (r.error) { D[t] = []; S.needSql4 = true; } else D[t] = r.data || [];
  }
  const pc = await sb.from("config").select("*").eq("id", "public").maybeSingle();
  D.pub = (pc.data && pc.data.data) || { places_restantes: 5 };
}
function sql4Alert() { return S.needSql4 ? `<p class="alert warn">Pour activer cette page, lance une fois <b>code-supabase-etape4.txt</b> dans Supabase (SQL Editor → Run).</p>` : ""; }
function extraBadges() {
  const b = $("bAgd"); if (!b) return;
  const n = D.rdv.filter((r) => iso(new Date(r.debut)) === today() && new Date(r.debut) > new Date(Date.now() - 3600000)).length;
  b.textContent = n; b.hidden = !n;
}

/* ----- agenda ----- */
/* ----- agenda : vue semaine (ordinateur) ou liste par jour (téléphone) ----- */
const mondayOf = (s) => addDays(s, -((new Date(s + "T12:00:00").getDay() + 6) % 7));
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
VIEWS.agenda = function () {
  const t = today(), w0 = S.agWeek || mondayOf(t), days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(w0, i)), wide = !phone();
  const dOf = (r) => iso(new Date(r.debut)), evs = D.rdv.filter((r) => r.debut && dOf(r) >= days[0] && dOf(r) <= days[6]).sort((a, b) => new Date(a.debut) - new Date(b.debut));
  const a = new Date(days[0] + "T12:00:00"), z = new Date(days[6] + "T12:00:00");
  const title = `Semaine du ${a.getDate()}${a.getMonth() === z.getMonth() ? "" : " " + MOIS[a.getMonth()]} au ${z.getDate()} ${MOIS[z.getMonth()]} ${z.getFullYear()}`;
  const later = D.rdv.filter((r) => r.debut && dOf(r) > days[6]).sort((x, y) => new Date(x.debut) - new Date(y.debut)).slice(0, 5);
  const nav = `<div class="ag-nav"><button class="iconbtn" type="button" data-agw="-1" aria-label="Semaine précédente">${ic("back")}</button><button class="btn sm" type="button" data-agw="0"${w0 === mondayOf(t) ? ' aria-current="true"' : ""}>Aujourd'hui</button><button class="iconbtn" type="button" data-agw="1" aria-label="Semaine suivante">${ic("arrow")}</button><b class="ag-t">${title}</b></div>`;
  const sub = (r) => `${esc(RDV_TYPES[r.type] || "Rendez-vous")}${rdvLink(r) ? " · " + esc(rdvLink(r)) : ""}${r.lieu ? " · " + esc(r.lieu) : ""}`;
  let body;
  if (wide) {
    const HH = 52, hs = evs.map((r) => new Date(r.debut).getHours()), he = evs.map((r) => { const e = new Date(new Date(r.debut).getTime() + (r.duree || 30) * 60000); return e.getHours() + (e.getMinutes() ? 1 : 0); });
    const h0 = Math.min(8, ...hs), h1 = Math.max(19, ...he, ...hs.map((h) => h + 1)), hours = []; for (let h = h0; h < h1; h++) hours.push(h);
    const now = new Date(), nowTop = (now.getHours() + now.getMinutes() / 60 - h0) * HH;
    const col = (day, i) => {
      const list = evs.filter((r) => dOf(r) === day), ends = [];
      list.forEach((r) => { const s = new Date(r.debut).getTime(), e = s + (r.duree || 30) * 60000; let c = ends.findIndex((x) => x <= s); if (c < 0) c = ends.length; ends[c] = e; r._c = c; });
      const n = Math.max(1, ends.length);
      return `<div class="ag-col${day === t ? " today" : ""}">${hours.map((h) => `<button type="button" class="ag-slot" data-agslot="${day}T${pad2(h)}:00" aria-label="Nouveau rendez-vous ${JOURS[i]} à ${h} h"></button>`).join("")}${list.map((r) => { const d = new Date(r.debut), top = (d.getHours() + d.getMinutes() / 60 - h0) * HH, hgt = Math.max(24, ((r.duree || 30) / 60) * HH - 2); return `<button type="button" class="ag-ev ${r.type || "rdv"}" data-rdv="${r.id}" style="top:${top.toFixed(0)}px;height:${hgt.toFixed(0)}px;left:calc(${(r._c * 100) / n}% + 2px);width:calc(${100 / n}% - 4px)" title="${esc(hhmm(r.debut) + " · " + r.titre)}"><b>${hhmm(r.debut)}</b> ${esc(r.titre)}${hgt > 40 ? `<small>${sub(r)}</small>` : ""}</button>`; }).join("")}${day === t && nowTop > 0 && nowTop < hours.length * HH ? `<i class="ag-now" style="top:${nowTop.toFixed(0)}px"></i>` : ""}</div>`;
    };
    body = `<div class="ag card"><div class="ag-head"><span></span>${days.map((d, i) => `<div class="ag-dh${d === t ? " today" : ""}"><small>${JOURS[i].slice(0, 3)}.</small><b>${+d.slice(8)}</b></div>`).join("")}</div>
      <div class="ag-body" style="--hh:${HH}px"><div class="ag-hours">${hours.map((h) => `<span>${pad2(h)}:00</span>`).join("")}</div>${days.map(col).join("")}</div></div>
      <p class="note ag-hint">Clique sur un créneau vide pour ajouter un rendez-vous à cette heure-là.</p>`;
  } else {
    body = days.map((d, i) => { const list = evs.filter((r) => dOf(r) === d); return `<div class="card agenda-day${d === t ? " today" : ""}${list.length ? "" : " none"}"><div class="card-h"><h2>${JOURS[i]} ${+d.slice(8)}${d === t ? ` <span class="chip ok">Aujourd'hui</span>` : ""}</h2><button class="iconbtn" type="button" data-agslot="${d}T10:00" aria-label="Ajouter un rendez-vous ${JOURS[i]}">${ic("plus")}</button></div>${list.length ? `<ul class="list">${list.map((r) => `<li class="item rdv-it click ${r.type || "rdv"}" data-rdv="${r.id}"><div class="rdv-time num">${hhmm(r.debut)}<small>${r.duree || 30} min</small></div><div><b>${esc(r.titre)}</b><small>${sub(r)}</small></div></li>`).join("")}</ul>` : `<p class="note">Rien de prévu</p>`}</div>`; }).join("");
  }
  return `<div class="head"><div><h1>Agenda</h1><p>Rendez-vous, appels et visites. Une notification te prévient 1 h avant.</p></div><button class="btn primary" type="button" data-rdvnew>${ic("plus")}Rendez-vous</button></div>
  ${sql4Alert()}${nav}${body}
  ${later.length ? `<div class="card ag-later"><h2>Ensuite</h2><ul class="list">${later.map((r) => `<li class="item click" data-rdv="${r.id}"><div><b>${esc(r.titre)}</b><small>${rdvDay(r.debut)} à ${hhmm(r.debut)} · ${sub(r)}</small></div></li>`).join("")}</ul></div>` : ""}`;
};
document.addEventListener("click", (e) => {
  const w = e.target.closest("[data-agw]"); if (w) { const k = +w.dataset.agw; S.agWeek = k ? addDays(S.agWeek || mondayOf(today()), 7 * k) : null; return render(); }
  const s = e.target.closest("[data-agslot]"); if (s) sheetRdv(null, { debut: new Date(s.dataset.agslot).toISOString() });
});
matchMedia("(max-width:900px)").addEventListener("change", () => { if (!$("app").hidden && !S.setDirty) bgRender(); });
function sheetRdv(id, preset) {
  openSheet(() => (id ? "Rendez-vous" : "Nouveau rendez-vous"), () => {
    const r = id ? byId("rdv", id) : Object.assign({ titre: "", type: "rdv", duree: 30, lieu: "", notes: "", debut: null }, preset || {});
    if (!r) return "<p>Introuvable.</p>";
    let d = r.debut ? new Date(r.debut) : new Date(Date.now() + 86400000); if (!r.debut) d.setHours(10, 0, 0, 0);
    const link = r.prospect_id ? "p:" + r.prospect_id : r.client_id ? "c:" + r.client_id : "";
    const pros = D.prospects.slice().sort((a, b) => a.entreprise.localeCompare(b.entreprise)), cls = D.clients.slice().sort((a, b) => cname(a.id).localeCompare(cname(b.id)));
    return `${sql4Alert()}<div class="fgrid">
      <label class="f full">Titre<input id="rTit" value="${esc(r.titre)}" placeholder="Ex. : Présenter la maquette"></label>
      <label class="f">Type<select id="rType">${Object.entries(RDV_TYPES).map(([k, l]) => `<option value="${k}"${r.type === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">Durée<select id="rDur">${[15, 30, 45, 60, 90, 120].map((m) => `<option value="${m}"${+r.duree === m ? " selected" : ""}>${m < 60 ? m + " min" : m / 60 + " h" + (m % 60 ? "30" : "")}</option>`).join("")}</select></label>
      <label class="f">Date<input id="rDate" type="date" value="${iso(d)}"></label>
      <label class="f">Heure<input id="rHeure" type="time" value="${hhmm(d)}"></label>
      <label class="f full">Lieu<input id="rLieu" value="${esc(r.lieu || "")}" placeholder="Adresse, téléphone ou visio"></label>
      <label class="f full">Avec<select id="rLink"><option value="">Personne en particulier</option><optgroup label="Prospects">${pros.map((p) => `<option value="p:${p.id}"${link === "p:" + p.id ? " selected" : ""}>${esc(p.entreprise)}</option>`).join("")}</optgroup><optgroup label="Clients">${cls.map((c) => `<option value="c:${c.id}"${link === "c:" + c.id ? " selected" : ""}>${esc(cname(c.id))}</option>`).join("")}</optgroup></select></label>
      <label class="f full">Notes<textarea id="rNotes">${esc(r.notes || "")}</textarea></label></div>
      <div class="actions stick"><button class="btn primary" type="button" data-rdvsave="${id || ""}">Enregistrer</button>${id ? `<button class="btn" type="button" data-rdvics="${id}">Ajouter à mon calendrier</button><button class="btn ghost danger" type="button" data-danger data-rdvdel="${id}">Supprimer</button>` : ""}</div>`;
  });
}
function icsFor(r) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const e = new Date(new Date(r.debut).getTime() + (r.duree || 30) * 60000), x = (t) => String(t || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TissaWeb//Agenda//FR", "BEGIN:VEVENT", "UID:" + r.id + "@tissaweb.fr", "DTSTAMP:" + f(new Date()), "DTSTART:" + f(r.debut), "DTEND:" + f(e), "SUMMARY:" + x(r.titre), r.lieu ? "LOCATION:" + x(r.lieu) : "", "DESCRIPTION:" + x([rdvLink(r), r.notes].filter(Boolean).join("\n")), "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", "DESCRIPTION:" + x(r.titre), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "rendez-vous.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ----- notes partagées ----- */
VIEWS.notes = function () {
  const n = D.notes.slice().sort((a, b) => (b.epingle - a.epingle) || (a.fait - b.fait) || (new Date(b.created_at) - new Date(a.created_at)));
  const card = (x) => `<div class="note-card${x.epingle ? " pin" : ""}${x.fait ? " done" : ""}"><p>${esc(x.texte)}</p><div class="note-foot"><small>${esc(x.auteur || "")} · ${ago(x.created_at)}</small><div class="note-act"><button type="button" class="icon-btn" data-notepin="${x.id}" title="${x.epingle ? "Désépingler" : "Épingler"}" aria-label="Épingler">${x.epingle ? "📌" : "📍"}</button><button type="button" class="icon-btn" data-notedone="${x.id}" title="${x.fait ? "Rouvrir" : "Marquer comme fait"}" aria-label="Fait">${x.fait ? "↺" : "✓"}</button><button type="button" class="icon-btn" data-danger data-notedel="${x.id}" title="Supprimer" aria-label="Supprimer">✕</button></div></div></div>`;
  return `<div class="head"><div><h1>Notes</h1><p>Un bloc-notes partagé entre ${esc(D.equipe.map((u) => u.nom.split(" ")[0]).join(" et ") || "vous deux")} : idées, choses à faire, numéros utiles.</p></div></div>
  ${sql4Alert()}
  <div class="card note-new"><textarea id="nText" rows="3" placeholder="Écris une note… (Ctrl + Entrée pour l'ajouter)"></textarea><div class="actions"><button class="btn primary" type="button" data-noteadd>Ajouter la note</button></div></div>
  ${n.length ? `<div class="notes-grid">${n.map(card).join("")}</div>` : `<p class="note" style="text-align:center;margin-top:24px">Aucune note pour l'instant.</p>`}`;
};

/* ----- objectifs du mois ----- */
function objectifs() { return Object.assign({ mails: 50, devis: 3, ca: 1500 }, cfg().objectifs || {}); }
function goalsCard() {
  const o = objectifs(), mk = monthKey();
  const mails = D.messages.filter((m) => m.direction === "out" && (m.date || "").slice(0, 7) === mk && (m.prospect_id || m.boite === "equipe")).length;
  const devis = D.pieces.filter((p) => mine(p) && p.type === "devis" && (p.date || p.created_at || "").slice(0, 7) === mk).length;
  const ca = D.pieces.filter((p) => mine(p) && p.type === "facture" && p.statut === "payee" && (p.paye_le || "").slice(0, 7) === mk).reduce((s, p) => s + total(p), 0);
  const ring = (v, max, label, fmt) => { const pc = Math.min(100, Math.round((v / Math.max(1, max)) * 100)); return `<div class="goal"><div class="ring" style="--p:${pc}"><span class="num">${pc}%</span></div><div><b class="num">${fmt(v)} <small>/ ${fmt(max)}</small></b><span>${label}</span></div></div>`; };
  return `<div class="card"><div class="card-h"><h2>Objectifs de ${MOIS[new Date().getMonth()]}</h2><button class="btn ghost sm" type="button" data-objedit>Modifier</button></div><div class="goals">${ring(mails, o.mails, "mails de prospection", (x) => x)}${ring(devis, o.devis, "devis envoyés", (x) => x)}${ring(ca, o.ca, "encaissés", eur0)}</div></div>`;
}
function sheetObjectifs() {
  openSheet("Objectifs du mois", () => { const o = objectifs(); return `<div class="fgrid">
    <label class="f">Mails de prospection<input id="oMails" type="number" min="1" value="${o.mails}"></label>
    <label class="f">Devis envoyés<input id="oDevis" type="number" min="1" value="${o.devis}"></label>
    <label class="f full">Chiffre encaissé (€)<input id="oCa" type="number" min="0" step="50" value="${o.ca}"></label></div>
    <div class="actions stick"><button class="btn primary" type="button" data-objsave>Enregistrer</button></div>`; });
}

/* ----- fiche prospect : actions rapides + historique ----- */
function msgCourt(p) {
  const me = S.me ? S.me.nom.split(" ")[0] : "Hugo", m = (p.activite || "").toLowerCase();
  const ex = /coiff|barb/.test(m) ? "avec vos prestations, vos prix et la réservation en ligne" : /beaut|institut|esth/.test(m) ? "avec votre carte des soins, vos prix et vos horaires" : /boulang|pâtiss|patiss/.test(m) ? "avec vos produits, vos horaires et les commandes" : "avec vos services, vos horaires et vos avis Google";
  const sms = `Bonjour, je suis ${me} de TissaWeb, à Dijon. On crée des sites internet pour les commerces du coin. J'ai vu ${p.entreprise} sur Google (super avis !) et je peux vous préparer gratuitement une maquette de votre site, ${ex}. Ça vous intéresse ? Bonne journée !`;
  const insta = `Bonjour ${p.entreprise} 👋 Je suis ${me}, on crée des sites internet pour les commerces de Dijon (TissaWeb). J'adore ce que vous faites ! Je peux vous préparer une maquette gratuite de votre site, ${ex}, sans engagement. Je vous l'envoie ? 🙂`;
  return { sms, insta };
}
function prospectShort(p) {
  const m = msgCourt(p), tel = (p.tel || "").replace(/[^\d+]/g, ""), mob = /^(\+33|0)[67]/.test(tel);
  return `<details class="card short-msg"><summary>Message court (SMS, réseaux)</summary>
    <label class="f full">SMS<textarea id="msgSms" rows="4">${esc(m.sms)}</textarea></label>
    <div class="actions"><button class="btn sm" type="button" data-copymsg="msgSms">Copier</button>${mob ? `<a class="btn sm primary" href="sms:${tel}?&body=${encodeURIComponent(m.sms)}">Envoyer le SMS</a>` : `<span class="note">Numéro fixe : copie le message pour Instagram ou Facebook.</span>`}</div>
    <label class="f full" style="margin-top:12px">Instagram / Facebook<textarea id="msgInsta" rows="4">${esc(m.insta)}</textarea></label>
    <div class="actions"><button class="btn sm" type="button" data-copymsg="msgInsta">Copier</button><a class="btn sm" href="https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(p.entreprise + " Dijon")}" target="_blank" rel="noopener">Chercher sur Instagram</a><a class="btn sm" href="https://www.facebook.com/search/pages/?q=${encodeURIComponent(p.entreprise + " Dijon")}" target="_blank" rel="noopener">Chercher sur Facebook</a></div>
    <p class="note" style="margin-top:8px">Une fois le mail récupéré, colle-le dans la fiche pour passer aux mails automatiques.</p></details>`;
}
function prospectHistory(p) {
  const ev = [];
  D.journal.filter((j) => j.prospect_id === p.id).forEach((j) => ev.push({ d: j.created_at, t: j.texte, a: j.auteur, k: j.type === "note" ? "note" : "log" }));
  if (p.email) { const e = p.email.toLowerCase(); D.messages.filter((m) => (m.from_email || "").toLowerCase() === e || (m.to_email || "").toLowerCase() === e).forEach((m) => ev.push({ d: m.date, t: (m.direction === "in" ? "Mail reçu : " : "Mail envoyé : ") + (m.subject || ""), a: m.direction === "out" ? m.auteur : "", k: m.direction === "in" ? "in" : "out", email: e })); }
  D.rdv.filter((r) => r.prospect_id === p.id).forEach((r) => ev.push({ d: r.debut, t: `${RDV_TYPES[r.type] || "RDV"} : ${r.titre} (${frDate(iso(new Date(r.debut)))} à ${hhmm(r.debut)})`, k: "rdv", rid: r.id }));
  ev.sort((a, b) => new Date(b.d) - new Date(a.d));
  const ico = { note: "📝", log: "•", in: "📩", out: "📤", rdv: "📅" };
  return `<div class="card"><h2>Historique</h2>
    <div class="hist-new"><textarea id="prNote" rows="2" placeholder="Ex. : passé en boutique, rappeler jeudi, intéressé par la prise de RDV…"></textarea><button class="btn" type="button" data-prnote="${p.id}">Ajouter</button></div>
    ${ev.length ? `<ul class="timeline hist">${ev.map((x) => `<li><time>${ago(x.d)}</time><div>${ico[x.k] || "•"} ${esc(x.t)}${x.a ? ` <small class="note">· ${esc(x.a)}</small>` : ""}${x.email ? ` <button class="linkbtn" type="button" data-conv="${esc(x.email)}">voir</button>` : ""}${x.rid ? ` <button class="linkbtn" type="button" data-rdv="${x.rid}">ouvrir</button>` : ""}</div></li>`).join("")}</ul>` : `<p class="note">Rien pour l'instant : les mails, rendez-vous et notes s'afficheront ici.</p>`}</div>`;
}

/* ----- réglages : site + sauvegarde ----- */
function loadScript(src) { return new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => ko(new Error("Chargement impossible")); document.head.appendChild(s); }); }
async function exportExcel(btn) {
  btn.disabled = true; const l = btn.textContent; btn.textContent = "Préparation…";
  try {
    if (!window.writeXlsxFile) await loadScript("vendor/write-excel-file.min.js");
    const sheets = [];
    const cell = (v) => (v == null || v === "" ? null : typeof v === "number" ? v : String(v));
    const add = (name, rows) => { rows = rows.length ? rows : [{ "(vide)": "" }]; const cols = Object.keys(rows[0]); sheets.push({ sheet: name.slice(0, 31), data: [cols.map((c) => ({ value: c, fontWeight: "bold" })), ...rows.map((r) => cols.map((c) => { const v = cell(r[c]); return v == null ? null : { value: v }; }))], stickyRowsCount: 1 }); };
    add("Clients", D.clients.map((c) => ({ Nom: c.nom, Entreprise: c.entreprise, Email: c.email, Téléphone: c.tel, Adresse: c.adresse, SIREN: c.siren, Activité: c.activite, Notes: c.notes, Créé: sDate(c.created_at) })));
    add("Prospects", D.prospects.map((p) => ({ Commerce: p.entreprise, Activité: p.activite, Statut: (PSTAT[p.statut] || [p.statut])[0], Email: p.email, Téléphone: p.tel, Adresse: p.adresse, "Mails envoyés": p.nb_contacts || 0, "Dernier contact": sDate(p.dernier_contact), "Prochaine relance": sDate(p.prochaine_action), Notes: p.notes })));
    add("Demandes", D.demandes.map((d) => ({ Date: sDate(d.created_at), Nom: d.nom, Email: d.email, Téléphone: d.telephone, Activité: d.activite, Offre: d.offre, Message: d.message, Statut: (DSTAT[d.statut] || [d.statut])[0] })));
    add("Devis et factures", D.pieces.map((p) => ({ Numéro: p.numero, Type: kindLabel(p), Client: cname(p.client_id), Date: sDate(p.date), "Montant (€)": Math.round(total(p) * 100) / 100, Statut: pState(p).l, Échéance: sDate(p.echeance), "Payée le": sDate(p.paye_le), Émetteur: p.emetteur })));
    add("Projets", D.projets.map((p) => ({ Projet: p.titre, Client: cname(p.client_id), Statut: p.statut, "Livraison prévue": sDate(p.date_prevue), Site: p.url_site })));
    add("Maintenance", D.abonnements.map((a) => ({ Client: cname(a.client_id), "Montant (€/mois)": a.montant, Actif: a.actif ? "oui" : "non" })));
    add("Agenda", D.rdv.map((r) => ({ Date: sDate(r.debut), Heure: hhmm(r.debut), Titre: r.titre, Type: RDV_TYPES[r.type] || r.type, Avec: rdvLink(r), Lieu: r.lieu, Notes: r.notes })));
    add("Notes", D.notes.map((n) => ({ Date: sDate(n.created_at), Auteur: n.auteur, Note: n.texte, Fait: n.fait ? "oui" : "non" })));
    add("Mails", D.messages.map((m) => ({ Date: sDate(m.date), Sens: m.direction === "in" ? "reçu" : "envoyé", De: m.from_email, À: m.to_email, Objet: m.subject })));
    await window.writeXlsxFile(sheets).toFile(`TissaWeb-sauvegarde-${today()}.xlsx`); toast("Sauvegarde téléchargée");
  } catch (e) { toast("Export impossible : " + (e.message || e)); }
  btn.disabled = false; btn.textContent = l;
}

/* ----- actions ----- */
document.addEventListener("keydown", (e) => { if (e.target.id === "nText" && e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); const b = document.querySelector("[data-noteadd]"); if (b) b.click(); } });
document.addEventListener("click", async (ev) => {
  const cm = ev.target.closest("[data-copymsg]"); if (cm) { const ta = $(cm.dataset.copymsg); if (ta) copy(ta.value, ta); return; }
  const t = ev.target.closest("[data-rdvnew],[data-rdv],[data-rdvsave],[data-rdvdel],[data-rdvics],[data-noteadd],[data-notepin],[data-notedone],[data-notedel],[data-objedit],[data-objsave],[data-placessave],[data-export],[data-prnote]");
  if (!t || (t.hasAttribute("data-danger") && !t.dataset.armed)) return;
  const me = S.me ? S.me.nom.split(" ")[0] : "";
  if (t.hasAttribute("data-rdvnew")) { const pid = t.dataset.pid; sheetRdv(null, pid ? { prospect_id: pid, titre: "RDV " + ((byId("prospects", pid) || {}).entreprise || ""), lieu: (byId("prospects", pid) || {}).adresse || "" } : null); return; }
  if (t.hasAttribute("data-rdvsave")) {
    const id = t.dataset.rdvsave, titre = $("rTit").value.trim(); if (!titre) return toast("Donne un titre au rendez-vous");
    if (!$("rDate").value || !$("rHeure").value) return toast("Choisis la date et l'heure");
    const debut = new Date($("rDate").value + "T" + $("rHeure").value).toISOString(), lk = $("rLink").value;
    const row = { titre, type: $("rType").value, duree: +$("rDur").value, debut, lieu: $("rLieu").value.trim() || null, notes: $("rNotes").value.trim() || null, prospect_id: lk.startsWith("p:") ? lk.slice(2) : null, client_id: lk.startsWith("c:") ? lk.slice(2) : null };
    if (id) { const old = byId("rdv", id); if (old && old.debut !== debut) row.rappel_envoye = false; await upd("rdv", id, row); }
    else { row.auteur = me; const r = await ins("rdv", row); if (r && row.prospect_id) log("rdv", `RDV planifié : ${titre}`, { prospect_id: row.prospect_id }); }
    toast("Rendez-vous enregistré"); closeSheet(); rerender(); return;
  }
  if (t.dataset.rdv) { sheetRdv(t.dataset.rdv); return; }
  if (t.dataset.rdvics) { const r = byId("rdv", t.dataset.rdvics); if (r) icsFor(r); return; }
  if (t.dataset.rdvdel) { await del("rdv", t.dataset.rdvdel); toast("Rendez-vous supprimé"); closeSheet(); rerender(); return; }
  if (t.hasAttribute("data-noteadd")) { const v = $("nText").value.trim(); if (!v) return; await ins("notes", { texte: v, auteur: me }); rerender(); const n = $("nText"); if (n) n.focus(); return; }
  if (t.dataset.notepin) { const n = byId("notes", t.dataset.notepin); if (n) { await upd("notes", n.id, { epingle: !n.epingle }); rerender(); } return; }
  if (t.dataset.notedone) { const n = byId("notes", t.dataset.notedone); if (n) { await upd("notes", n.id, { fait: !n.fait }); rerender(); } return; }
  if (t.dataset.notedel) { await del("notes", t.dataset.notedel); rerender(); return; }
  if (t.hasAttribute("data-objedit")) { sheetObjectifs(); return; }
  if (t.hasAttribute("data-objsave")) { const o = { mails: Math.max(1, +$("oMails").value || 1), devis: Math.max(1, +$("oDevis").value || 1), ca: Math.max(0, +$("oCa").value || 0) }; await saveCfg(Object.assign({}, D.config.data || {}, { objectifs: o })); toast("Objectifs enregistrés"); closeSheet(); rerender(); return; }
  if (t.hasAttribute("data-placessave")) { const n = Math.max(0, Math.min(20, parseInt($("sPlaces").value, 10) || 0)); const { data, error } = await sb.from("config").upsert({ id: "public", data: Object.assign({}, D.pub || {}, { places_restantes: n }) }).select().single(); if (error) return dbErr(error); D.pub = data.data; toast(n ? `Le site affiche : plus que ${n} place${n > 1 ? "s" : ""}` : "Compteur retiré du site"); return; }
  if (t.hasAttribute("data-export")) { exportExcel(t); return; }
  if (t.dataset.prnote) { const v = $("prNote").value.trim(); if (!v) return; await log("note", v, { prospect_id: t.dataset.prnote }); const j = D.journal; if (!j.some((x) => x.texte === v && x.prospect_id === t.dataset.prnote)) j.unshift({ created_at: new Date().toISOString(), texte: v, auteur: me, type: "note", prospect_id: t.dataset.prnote }); rerender(); return; }
});
function extraRealtime() {
  try {
    ["notes", "rdv"].forEach((tb) => sb.channel("tw-" + tb).on("postgres_changes", { event: "*", schema: "public", table: tb }, (p) => {
      const arr = D[tb]; if (p.eventType === "DELETE") D[tb] = arr.filter((x) => x.id !== p.old.id);
      else { const i = arr.findIndex((x) => x.id === p.new.id); if (i >= 0) arr[i] = p.new; else arr.unshift(p.new); }
      if ($("sheet").hidden) bgRender(); else setBadges();
    }).subscribe());
  } catch (e) { console.warn(e); }
}

/* ================= statistiques du site ================= */
async function loadStats(days) {
  S.statsLoading = true;
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data, error } = await sb.from("visites").select("created_at,event,page,source,ref,lang,device,session").gte("created_at", since).order("created_at", { ascending: true }).limit(50000);
  S.statsLoading = false;
  S.stats = { days, rows: error ? [] : data || [], err: error ? (error.message || "erreur") : null, at: Date.now() };
  if (S.view === "stats") render();
}
VIEWS.stats = function () {
  const days = (S.stats && S.stats.days) || 30;
  if (!S.stats || S.stats.days !== days || Date.now() - S.stats.at > 120000) { if (!S.statsLoading) loadStats(days); }
  const head = `<div class="head"><div><h1>Visites du site</h1><p>Visites de tissaweb.fr, sans cookie ni donnée personnelle. Tes propres visites ne sont pas comptées.</p></div>
    <div class="seg-light" role="group" aria-label="Période">${[7, 30, 90].map((d) => `<button type="button" data-statdays="${d}" aria-pressed="${d === days}">${d} jours</button>`).join("")}</div></div>`;
  if (!S.stats) return head + `<div class="card"><p class="note">Chargement…</p></div>`;
  if (S.stats.err) return head + `<p class="alert warn">Pour activer les statistiques, lance une fois <b>code-supabase-etape5.txt</b> dans Supabase (SQL Editor → Run).</p>`;
  const R = S.stats.rows, views = R.filter((r) => r.event === "view"), ses = new Set(views.map((r) => r.session)), cnt = (e) => new Set(R.filter((r) => r.event === e).map((r) => r.session)).size;
  const forms = cnt("form"), conv = ses.size ? ((forms / ses.size) * 100).toFixed(1).replace(".", ",") : "0";
  // visiteurs par jour
  const byDay = []; for (let i = days - 1; i >= 0; i--) { const d = iso(new Date(Date.now() - i * 86400000)); byDay.push({ d, s: new Set() }); }
  views.forEach((r) => { const k = iso(new Date(r.created_at)), b = byDay.find((x) => x.d === k); if (b) b.s.add(r.session); });
  const max = Math.max(1, ...byDay.map((b) => b.s.size));
  const bars = byDay.map((b) => `<div class="sbar" title="${sDate(b.d)} : ${b.s.size} visiteur(s)"><i style="height:${b.s.size ? Math.max(4, Math.round((b.s.size / max) * 100)) : 0}%"></i></div>`).join("");
  const top = (key, list, label) => { const m = {}; list.forEach((r) => { const k = label ? label(r[key]) : r[key] || "?"; m[k] = (m[k] || new Set()).add(r.session); }); const arr = Object.entries(m).map(([k, s]) => [k, s.size]).sort((a, b) => b[1] - a[1]).slice(0, 8); const t = Math.max(1, ...arr.map((a) => a[1])); return arr.length ? arr.map(([k, n]) => `<div class="fn"><span>${esc(k)}</span><div class="fbar"><i style="width:${Math.round((n / t) * 100)}%"></i></div><b class="num">${n}</b></div>`).join("") : `<p class="note">Pas encore de données.</p>`; };
  const pageName = (p) => ({ "/": "Accueil", "/index.html": "Accueil", "/merci.html": "Merci (demande envoyée)", "/404.html": "Page introuvable" })[p] || (p || "").replace(/^\/demo-(.*)\.html$/, "Démo $1").replace(/^\//, "");
  const langName = (l) => ({ fr: "Français", en: "Anglais", es: "Espagnol", pt: "Portugais", de: "Allemand", it: "Italien", ar: "Arabe", zh: "Chinois" })[l] || l || "?";
  const srcName = (s) => ({ direct: "Direct (lien ou adresse tapée)" })[s] || s;
  const pv = views.length, pps = ses.size ? (pv / ses.size).toFixed(1).replace(".", ",") : "0";
  return head + `
  <div class="kpis">
    <div class="kpi"><span>Visiteurs</span><b class="num">${ses.size}</b><span>sur ${days} jours</span></div>
    <div class="kpi"><span>Pages vues</span><b class="num">${pv}</b><span>${pps} page(s) par visite</span></div>
    <div class="kpi"><span>Demandes envoyées</span><b class="num">${forms}</b><span>${conv} % des visiteurs</span></div>
    <div class="kpi"><span>Intérêt</span><b class="num">${cnt("sim") + cnt("chat")}</b><span>${cnt("sim")} simulateur · ${cnt("chat")} assistant · ${cnt("demo")} démos</span></div>
  </div>
  <div class="card dash"><div class="card-h"><h2>Visiteurs par jour</h2><span class="note">max ${max}</span></div><div class="sbars" style="--n:${days}">${bars}</div><div class="sbar-l"><span>${sDate(byDay[0].d)}</span><span>aujourd'hui</span></div></div>
  <div class="grid2 even dash">
    <div class="card"><div class="card-h"><h2>D'où viennent-ils ?</h2></div><div class="funnel">${top("source", views, srcName)}</div></div>
    <div class="card"><div class="card-h"><h2>Pages les plus vues</h2></div><div class="funnel">${top("page", views, pageName)}</div></div>
  </div>
  <div class="grid2 even dash">
    <div class="card"><div class="card-h"><h2>Appareils</h2></div><div class="funnel">${top("device", views)}</div></div>
    <div class="card"><div class="card-h"><h2>Langues</h2></div><div class="funnel">${top("lang", views, langName)}</div></div>
  </div>
  <p class="note">💡 Astuce : ajoute <code>?utm_source=instagram</code> (ou flyer, carte, sms…) à la fin de tes liens tissaweb.fr pour savoir exactement ce qui t'amène des visiteurs.</p>`;
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-statdays]"); if (!b) return; const d = +b.dataset.statdays; S.stats = Object.assign({}, S.stats || {}, { days: d, at: 0 }); loadStats(d); render(); });

/* ================= tableau de bord : graphiques ================= */
function dashCharts() {
  const now = new Date(), months = [];
  for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ k: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), l: MOIS[d.getMonth()].slice(0, 4) + (MOIS[d.getMonth()].length > 4 ? "." : "") }); }
  const list = D.pieces.filter(mine);
  months.forEach((m) => {
    m.enc = list.filter((p) => p.type === "facture" && p.statut === "payee" && (p.paye_le || "").slice(0, 7) === m.k).reduce((a, p) => a + total(p), 0);
    m.dev = list.filter((p) => p.type === "devis" && (p.date || p.created_at || "").slice(0, 7) === m.k).length;
  });
  const max = Math.max(1, ...months.map((m) => m.enc)), sum = months.reduce((a, m) => a + m.enc, 0);
  const bars = months.map((m, i) => `<div class="bar${i === 5 ? " now" : ""}" title="${m.l} : ${eur0(m.enc)}"><span class="v num">${m.enc ? eur0(m.enc) : ""}</span><i style="height:${Math.max(3, Math.round((m.enc / max) * 100))}%"></i><span class="l">${m.l}</span></div>`).join("");
  const P = D.prospects, c = (k) => P.filter((p) => p.statut === k).length;
  const touched = P.length - c("a_contacter"), rep = c("interesse") + c("client") + c("pas_interesse");
  const steps = [["Prospects", P.length], ["Contactés", touched], ["Ont répondu", rep], ["Intéressés", c("interesse") + c("client")], ["Clients", c("client")]];
  const top = Math.max(1, steps[0][1]);
  const funnel = steps.map(([l, n]) => `<div class="fn"><span>${l}</span><div class="fbar"><i style="width:${Math.max(n ? 4 : 0, Math.round((n / top) * 100))}%"></i></div><b class="num">${n}</b></div>`).join("");
  const taux = touched ? Math.round((rep / touched) * 100) : 0;
  return `<div class="grid2 even dash">
    <div class="card"><div class="card-h"><h2>Encaissé sur 6 mois</h2><span class="note num">${eur0(sum)}</span></div><div class="bars">${bars}</div></div>
    <div class="card"><div class="card-h"><h2>Prospection</h2><span class="note">${touched ? `${taux} % de réponses` : "Pas encore de mails envoyés"}</span></div><div class="funnel">${funnel}</div></div>
  </div>`;
}

/* ================= recherche globale (Ctrl+K) ================= */
function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function searchAll(q) {
  q = norm(q).trim(); if (q.length < 2) return [];
  const hit = (...f) => f.some((x) => norm(x).includes(q)), out = [];
  D.clients.forEach((c) => { if (hit(c.nom, c.entreprise, c.email, c.tel, c.activite)) out.push({ k: "Client", t: c.entreprise || c.nom, s: [c.nom, c.email].filter(Boolean).join(" · "), go: () => { location.hash = "#client/" + c.id; } }); });
  D.prospects.forEach((p) => { if (hit(p.entreprise, p.contact, p.email, p.activite, p.adresse)) out.push({ k: "Prospect", t: p.entreprise, s: [(PSTAT[p.statut] || [""])[0], p.activite].filter(Boolean).join(" · "), go: () => sheetProspect(p.id) }); });
  D.demandes.forEach((d) => { if (hit(d.nom, d.email, d.activite, d.message)) out.push({ k: "Demande", t: d.nom, s: [d.activite, ago(d.created_at)].filter(Boolean).join(" · "), go: () => sheetDemande(d.id) }); });
  D.pieces.forEach((p) => { if (hit(p.numero, cname(p.client_id), ...(p.lignes || []).map((l) => l.desc))) out.push({ k: p.type === "devis" ? "Devis" : "Facture", t: `${p.numero} · ${cname(p.client_id)}`, s: `${eur(total(p))} · ${pState(p).l || ""}`, go: () => sheetPiece(p.id) }); });
  D.projets.forEach((pj) => { if (hit(pj.titre, cname(pj.client_id))) out.push({ k: "Projet", t: pj.titre, s: cname(pj.client_id), go: () => sheetProjet(pj.id) }); });
  const seen = new Set();
  D.messages.forEach((m) => { const e = convKey(m); if (!e || seen.has(e)) return; if (hit(m.subject, m.from_name, e, (m.body || "").slice(0, 400))) { seen.add(e); out.push({ k: "Mail", t: m.subject || "(sans objet)", s: nameFor(e, m) + " · " + ago(m.date), go: () => openConv(e) }); } });
  D.rdv.forEach((r) => { if (hit(r.titre, r.lieu, r.notes, rdvLink(r))) out.push({ k: "Agenda", t: r.titre, s: `${rdvDay(r.debut)} à ${hhmm(r.debut)}`, go: () => sheetRdv(r.id) }); });
  D.notes.forEach((n) => { if (hit(n.texte)) out.push({ k: "Note", t: n.texte.slice(0, 70), s: (n.auteur || "") + " · " + ago(n.created_at), go: () => { location.hash = "#notes"; } }); });
  // au plus 6 résultats par famille : 10 000 prospects ne doivent pas cacher les clients, les factures et les mails
  const seenK = {}; return out.filter((x) => (seenK[x.k] = (seenK[x.k] || 0) + 1) <= 6).slice(0, 40);
}
function openSearch() {
  const el = $("palette"); el.hidden = false; const i = $("palQ"); i.value = ""; S.palSel = 0; drawSearch(); setTimeout(() => i.focus(), 10);
}
function closeSearch() { $("palette").hidden = true; }
function drawSearch() {
  const q = $("palQ").value, r = searchAll(q); S.palRes = r; S.palSel = Math.min(S.palSel || 0, Math.max(0, r.length - 1));
  $("palList").innerHTML = q.trim().length < 2
    ? `<p class="pal-empty">Tape un nom, une entreprise, un mail, un numéro de facture…</p>`
    : r.length ? r.map((x, i) => `<button type="button" class="pal-it${i === S.palSel ? " sel" : ""}" data-pal="${i}"><span class="pal-k">${x.k}</span><span class="pal-t"><b>${esc(x.t)}</b><small>${esc(x.s || "")}</small></span></button>`).join("")
    : `<p class="pal-empty">Aucun résultat pour « ${esc(q)} »</p>`;
}
function pickSearch(i) { const x = (S.palRes || [])[i]; if (!x) return; closeSearch(); x.go(); }
document.addEventListener("keydown", (e) => {
  const pal = $("palette");
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!$("app").hidden) pal.hidden ? openSearch() : closeSearch(); return; }
  if (pal && !pal.hidden) {
    if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = (S.palRes || []).length; if (n) { S.palSel = (S.palSel + (e.key === "ArrowDown" ? 1 : n - 1)) % n; drawSearch(); const s = document.querySelector(".pal-it.sel"); if (s) s.scrollIntoView({ block: "nearest" }); } }
    else if (e.key === "Enter") { e.preventDefault(); pickSearch(S.palSel || 0); }
  }
});
document.addEventListener("input", (e) => { if (e.target.id === "palQ") { S.palSel = 0; drawSearch(); } });
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-search],[data-pal],#palette");
  if (!t) return;
  if (t.matches("[data-search]")) { openSearch(); return; }
  if (t.matches("[data-pal]")) { pickSearch(+t.dataset.pal); return; }
  if (t.id === "palette" && e.target === t) closeSearch();
});

/* ---------- Mails : raccourcis clavier (ordinateur) ---------- */
function kbHelp() {
  const r = (k, t) => `<li><span>${k.split(" ").map((x) => `<kbd>${x}</kbd>`).join(" ou ")}</span>${t}</li>`;
  openSheet("Raccourcis clavier des mails", () => `<ul class="kbd-list">${r("j ↓", "Conversation suivante")}${r("k ↑", "Conversation précédente")}${r("Entrée", "Ouvrir la conversation")}${r("r", "Répondre")}${r("e", "Archiver")}${r("/", "Chercher dans les mails")}${r("Échap", "Fermer la conversation, ou sortir d'un champ")}${r("?", "Afficher cette aide")}</ul><p class="note">Les raccourcis sont coupés pendant que tu écris dans un champ. <kbd>Ctrl</kbd> <kbd>K</kbd> ouvre la recherche générale depuis n'importe quelle page.</p>`);
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-kbhelp]")) kbHelp(); });
document.addEventListener("keydown", (e) => {
  if (S.view !== "messages" || $("app").hidden || phone() || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
  if (!$("palette").hidden || !$("sheet").hidden) return;
  if (typing) { if (e.key === "Escape") { e.preventDefault(); t.blur(); } return; }
  const keys = Array.from(document.querySelectorAll(".ml-it")).map((a) => a.dataset.key), open = S.param ? S.param.toLowerCase() : null, cur = open || S.msgCur, i = keys.indexOf(cur);
  const go = (k) => { if (!k) return; S.msgCur = k; if (open) { location.hash = "#messages/" + encodeURIComponent(k); return; } document.querySelectorAll(".ml-it").forEach((a) => a.classList.toggle("cur", a.dataset.key === k)); const a = document.querySelector(".ml-it.cur"); if (a) a.scrollIntoView({ block: "nearest" }); };
  const k = e.key;
  if (k === "j" || k === "ArrowDown") { e.preventDefault(); return go(keys[i < 0 ? 0 : Math.min(keys.length - 1, i + 1)]); }
  if (k === "k" || k === "ArrowUp") { e.preventDefault(); return go(keys[i < 0 ? 0 : Math.max(0, i - 1)]); }
  if (k === "Enter" && !open && (t === document.body || !t.closest("a,button,summary"))) { const x = S.msgCur && keys.includes(S.msgCur) ? S.msgCur : keys[0]; if (x) { e.preventDefault(); location.hash = "#messages/" + encodeURIComponent(x); } return; }
  if (k === "r" && open) { e.preventDefault(); const b = document.querySelector(".mr-head [data-goreply]"); if (b) b.click(); return; }
  if (k === "e" && cur && i >= 0) { e.preventDefault(); S.msgCur = keys[i + 1] || keys[i - 1] || null; return archiveConv(cur); }
  if (k === "/") { e.preventDefault(); const q = $("qMsg"); if (q) q.focus(); return; }
  if (k === "?") { e.preventDefault(); return kbHelp(); }
  if (k === "Escape" && open) { e.preventDefault(); S.msgCur = open; location.hash = "#messages"; }
});

/* ================= thème clair / sombre ================= */
function applyTheme(t) {
  const sys = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = t === "dark" || (t !== "light" && sys);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const b = $("themeBtn"); if (b) b.textContent = dark ? "Passer en mode clair" : "Passer en mode sombre";
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dark ? "#070B09" : "#0C1310";
}
function themePref() { try { return localStorage.getItem("tw-theme") || "auto"; } catch (e) { return "auto"; } }
applyTheme(themePref());
if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme(themePref()));
document.addEventListener("click", (e) => { if (e.target.id !== "themeBtn") return; const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("tw-theme", next); } catch (er) {} applyTheme(next); });

/* ================= connexion ================= */
let recovery = false;
function showLogin(msg) { $("boot").hidden = true; $("app").hidden = true; $("login").hidden = false; if (msg) { $("lErr").textContent = msg; $("lErr").hidden = false; } }
function loginMode(mode) {
  recovery = mode === "new";
  $("lfPass").hidden = mode !== "login"; $("lfNew").hidden = mode !== "new"; $("lfMail").hidden = mode === "new";
  $("loginTitle").textContent = mode === "new" ? "Nouveau mot de passe" : mode === "forgot" ? "Mot de passe oublié" : "Espace équipe";
  $("lGo").textContent = mode === "new" ? "Enregistrer le mot de passe" : mode === "forgot" ? "Recevoir le lien" : "Se connecter";
  $("lForgot").textContent = mode === "login" ? "Mot de passe oublié ?" : "Retour à la connexion";
  $("loginForm").dataset.mode = mode; $("lErr").hidden = true; $("lOk").hidden = true;
}
$("lForgot").onclick = () => loginMode($("loginForm").dataset.mode === "login" ? "forgot" : "login");
$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault(); const mode = $("loginForm").dataset.mode || "login"; $("lErr").hidden = true; $("lGo").disabled = true;
  try {
    if (mode === "login") { const { error } = await sb.auth.signInWithPassword({ email: $("lMail").value.trim(), password: $("lPass").value }); if (error) throw new Error("Adresse ou mot de passe incorrect."); await start(); }
    else if (mode === "forgot") { const { error } = await sb.auth.resetPasswordForEmail($("lMail").value.trim(), { redirectTo: location.origin + location.pathname }); if (error) throw error; $("lOk").textContent = "Si cette adresse est dans l'équipe, un lien vient de partir par mail."; $("lOk").hidden = false; }
    else { if ($("lNew").value.length < 8) throw new Error("8 caractères minimum."); const { error } = await sb.auth.updateUser({ password: $("lNew").value }); if (error) throw error; toast("Mot de passe enregistré"); await start(); }
  } catch (err) { $("lErr").textContent = err.message || "Erreur"; $("lErr").hidden = false; }
  $("lGo").disabled = false;
});

async function start() {
  const { data } = await sb.auth.getSession(); const ses = data.session;
  if (!ses || recovery) { loginMode(recovery ? "new" : "login"); return showLogin(); }
  try { await loadAll(); } catch (e) { console.error(e); return showLogin("Connexion à la base impossible : " + (e.message || "")); }
  const mail = (ses.user.email || "").toLowerCase();
  S.me = D.equipe.find((u) => u.email.toLowerCase() === mail);
  if (!S.me) { await sb.auth.signOut(); loginMode("login"); return showLogin("Ce compte n'a pas accès à l'appli TissaWeb."); }
  $("meLine").textContent = "Connecté : " + S.me.nom;
  try { localStorage.setItem("tw-admin", "1"); } catch (e) {} // tes visites sur tissaweb.fr ne sont pas comptées
  // SIREN de Hugo reçu le 20/10/2026 : on le reporte une fois dans les réglages enregistrés s'ils sont vides
  try { const cd = Object.assign({}, D.config.data || {}), es = Object.assign({}, cd.emetteurs || {}), h = Object.assign({}, DEF_CFG.emetteurs.hugo, es.hugo || {});
    const digits = String(h.siret || "").replace(/\D/g, "");
    if (digits.length !== 14 || !h.adresse || !h.tel) { if (digits.length !== 14) h.siret = "13178802800010"; h.adresse = h.adresse || "8 rue Docteur Parizot\n21000 Dijon"; h.tel = h.tel || "06 40 38 50 45"; es.hugo = h; cd.emetteurs = es; await saveCfg(cd); }
    const l = Object.assign({}, DEF_CFG.emetteurs.lucas, es.lucas || {});
    if (!l.siret || !l.adresse) { l.siret = l.siret || "131829095"; l.adresse = l.adresse || "6 rue Catherine Sauvage\n21800 Chevigny-Saint-Sauveur"; es.lucas = l; cd.emetteurs = es; await saveCfg(cd); } } catch (e) { console.warn(e); }
  try { const w = localStorage.getItem("tw-who"); if (w) { S.who = w; document.querySelectorAll("[data-who]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.who === w ? "true" : "false")); } } catch (e) {}
  $("boot").hidden = true; $("login").hidden = true; $("app").hidden = false;
  route();
  try { await abonnementsDuMois(); render(); } catch (e) {}
  // temps réel
  sb.channel("tw").on("postgres_changes", { event: "*", schema: "public", table: "demandes" }, (p) => {
    if (p.eventType === "INSERT") { if (!D.demandes.some((d) => d.id === p.new.id)) D.demandes.unshift(p.new); toast("Nouvelle demande : " + p.new.nom); if (appAway()) localNotify("Nouvelle demande : " + p.new.nom, [p.new.activite, p.new.offre].filter(Boolean).join(" · ") || "Depuis tissaweb.fr", "demande", "#demandes"); }
    else if (p.eventType === "UPDATE") { const i = D.demandes.findIndex((d) => d.id === p.new.id); if (i >= 0) D.demandes[i] = p.new; }
    else if (p.eventType === "DELETE") D.demandes = D.demandes.filter((d) => d.id !== p.old.id);
    bgRender();
  }).on("postgres_changes", { event: "*", schema: "public", table: "pieces" }, (p) => {
    if (p.eventType === "DELETE") D.pieces = D.pieces.filter((d) => d.id !== p.old.id);
    else { const i = D.pieces.findIndex((d) => d.id === p.new.id); if (i >= 0) D.pieces[i] = p.new; else D.pieces.unshift(p.new); }
    bgRender();
  }).subscribe();
  extraRealtime();
  sb.channel("tw-msg").on("postgres_changes", { event: "*", schema: "public", table: "messages" }, (p) => {
    if (p.eventType === "DELETE") D.messages = D.messages.filter((d) => d.id !== p.old.id);
    else { const i = D.messages.findIndex((d) => d.id === p.new.id); if (i >= 0) D.messages[i] = p.new; else { D.messages.unshift(p.new); if (p.new.direction === "in") { toast("Nouveau mail : " + (p.new.from_name || p.new.from_email)); if (appAway()) localNotify("Nouveau mail : " + (p.new.from_name || p.new.from_email), p.new.subject || "", "mail", "#messages"); } } }
    bgRender();
  }).subscribe();
  syncMail(); setInterval(() => { if (!document.hidden) syncMail(); }, 120000);
  registerSW();
  // rafraîchit tout au retour sur l'appli
  document.addEventListener("visibilitychange", async () => { if (!document.hidden) { try { await loadAll(); if (S.setDirty || document.querySelector("[data-k]:focus")) return; bgRender(); } catch (e) {} } });
}

/* ================= Pubs & perfs (fonction tw-perfs) ================= */
async function perfsCall(action, body) {
  const C = window.TW_CONFIG, { data } = await sb.auth.getSession();
  const r = await fetch(`${C.url}/functions/v1/tw-perfs?action=${action}`, { method: "POST", headers: { "Content-Type": "application/json", apikey: C.key, Authorization: "Bearer " + (data.session ? data.session.access_token : "") }, body: JSON.stringify(body || {}) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(out.error || "Erreur " + r.status);
  return out;
}
async function loadPerfs() {
  S.perfsLoading = true;
  try { S.perfs = await perfsCall("get"); S.perfs._t = Date.now(); S.perfsErr = null; }
  catch (e) { S.perfsErr = e.message; }
  S.perfsLoading = false;
  if (S.view === "perfs") render();
}
VIEWS.perfs = function () {
  if ((!S.perfs || Date.now() - S.perfs._t > 120000) && !S.perfsLoading && !S.perfsErr) loadPerfs();
  const head = `<div class="head"><div><h1>Pubs et réseaux</h1><p>Tout ce qui a été lancé pour TissaWeb et TissAlternance, au même endroit.</p></div><button class="btn sm" type="button" data-perfs="reload">${S.perfsLoading ? "Mise à jour…" : "↻ Actualiser"}</button></div>`;
  if (S.perfsErr) return head + `<p class="alert warn">Impossible de charger les perfs : ${esc(S.perfsErr)} <button class="btn sm" type="button" data-perfs="retry">Réessayer</button></p>`;
  const P = S.perfs; if (!P) return head + `<div class="card"><p class="note">Chargement des chiffres…</p></div>`;
  const R = P.reseaux || {}, C = P.campagnes || [], nb = (v) => (Math.round(+v || 0)).toLocaleString("fr-FR");
  const tk = R.tiktok || { videos: [] }, gg = R.google || {}, fb = R.facebook || {};
  const tkV = (tk.videos || []).reduce((a, v) => a + v.vues, 0), tkL = (tk.videos || []).reduce((a, v) => a + v.likes, 0);
  const dep = C.reduce((a, c) => a + (+c.depense || 0), 0), bud = C.reduce((a, c) => a + (+c.budget || 0), 0);
  const vues = C.reduce((a, c) => a + (+c.vues || 0), 0) + tkV + (gg.affichages || 0) + (fb.affichages || 0);
  const clics = C.reduce((a, c) => a + (+c.clics || 0), 0) + (gg.clics_site || 0), res = C.reduce((a, c) => a + (+c.resultats || 0), 0);
  const ins = P.inscriptions || [], mx = Math.max(1, ...ins.map((x) => x.n));
  const bars = ins.map((b) => `<div class="sbar" title="${sDate(b.jour)} : ${b.n} inscription(s)"><i style="height:${b.n ? Math.max(4, Math.round((b.n / mx) * 100)) : 0}%"></i></div>`).join("");
  const soc = R.manque ? `<p class="alert warn">Les réseaux (TikTok, fiche Google, page Facebook) ne sont pas encore branchés : il manque la clé Windsor.ai dans Supabase (secret <b>WINDSOR_API_KEY</b>).</p>` : R.erreur ? `<p class="alert warn">Réseaux indisponibles : ${esc(R.erreur)}</p>` : `
  <div class="kpis">
    <div class="kpi"><span>TikTok @tissaweb.fr</span><b class="num">${nb(tkV)}</b><span>vues · ${nb(tkL)} likes · ${(tk.videos || []).length} vidéo(s)${tk.erreur ? " · ⚠️" : ""}</span></div>
    <div class="kpi"><span>Fiche Google</span><b class="num">${nb(gg.affichages)}</b><span>affichages · ${nb(gg.clics_site)} clics site · ${nb(gg.appels)} appels${gg.erreur ? " · ⚠️" : ""}</span></div>
    <div class="kpi"><span>Page Facebook</span><b class="num">${nb(fb.affichages)}</b><span>affichages · ${nb(fb.interactions)} interactions · ${nb(fb.abonnes)} abonnés${fb.erreur ? " · ⚠️" : ""}</span></div>
  </div>
  <div class="card dash"><div class="card-h"><h2>Vidéos TikTok</h2><span class="note">30 derniers jours</span></div>
    <div class="tablewrap"><table><thead><tr><th>Vidéo</th><th class="r">Vues</th><th class="r">Likes</th><th class="r">Coms</th><th class="r">Partages</th><th class="r">Profil</th></tr></thead><tbody>
    ${(tk.videos || []).length ? tk.videos.map((v) => `<tr><td>${esc(v.titre.length > 70 ? v.titre.slice(0, 70) + "…" : v.titre)}</td><td class="r num">${nb(v.vues)}</td><td class="r num">${nb(v.likes)}</td><td class="r num">${nb(v.coms)}</td><td class="r num">${nb(v.partages)}</td><td class="r num">${nb(v.profil)}</td></tr>`).join("") : `<tr><td colspan="6"><span class="note">Aucune vidéo sur 30 jours.</span></td></tr>`}
    </tbody></table></div></div>`;
  const inp = (c, k, t) => `<input class="pf-in${t === "n" ? " num" : ""}" data-pfid="${c.id}" data-pfk="${k}" value="${esc(String(c[k] ?? ""))}" ${t === "n" ? 'inputmode="decimal"' : ""} aria-label="${k}">`;
  return head + `
  <div class="kpis">
    <div class="kpi"><span>Dépensé en pubs</span><b class="num">${eur(dep)}</b><span>sur ${eur0(bud)} engagés</span></div>
    <div class="kpi"><span>Vues tous canaux</span><b class="num">${nb(vues)}</b><span>pubs + TikTok + Google + Facebook (30 j)</span></div>
    <div class="kpi"><span>Clics vers le site</span><b class="num">${nb(clics)}</b><span>${nb(res)} résultat(s) (devis, visites…)</span></div>
    <div class="kpi"><span>Inscrits TissAlternance</span><b class="num">${nb(P.appli.comptes)}</b><span>${nb(P.appli.comptes7)} cette semaine · ${nb(P.appli.pass)} Pass (${eur0(P.appli.ca)})</span></div>
  </div>
  <h2 class="pf-h">Réseaux (en direct)</h2>
  ${soc}
  <div class="card dash"><div class="card-h"><h2>Pubs Meta, groupes et mails</h2><span class="note">Modifie les chiffres directement (relevés dans le gestionnaire de pubs Meta)</span></div>
    <div class="tablewrap"><table style="min-width:760px"><thead><tr><th>Canal</th><th>Pub / publication</th><th>Statut</th><th class="r">Budget €</th><th class="r">Dépensé €</th><th class="r">Vues</th><th class="r">Clics</th><th class="r">Résultats</th><th></th></tr></thead><tbody>
    ${C.map((c) => `<tr><td>${inp(c, "canal")}</td><td>${inp(c, "campagne")}</td><td>${inp(c, "statut")}</td><td class="r">${inp(c, "budget", "n")}</td><td class="r">${inp(c, "depense", "n")}</td><td class="r">${inp(c, "vues", "n")}</td><td class="r">${inp(c, "clics", "n")}</td><td class="r">${inp(c, "resultats", "n")}</td><td class="r"><button class="btn sm ghost danger" type="button" data-danger data-pfdel="${c.id}" title="Supprimer">✕</button></td></tr>`).join("")}
    </tbody></table></div>
    <button class="btn sm" type="button" data-perfs="add">+ Ajouter une pub</button></div>
  <div class="grid2 even dash">
    <div class="card"><div class="card-h"><h2>Inscriptions TissAlternance</h2><span class="note">14 jours</span></div><div class="sbars" style="--n:${ins.length}">${bars}</div><div class="sbar-l"><span>${ins.length ? sDate(ins[0].jour) : ""}</span><span>aujourd'hui</span></div></div>
    <div class="card"><div class="card-h"><h2>Prospection TissaWeb</h2><span class="note">30 jours</span></div>
      <div class="kpis"><div class="kpi"><span>Mails envoyés</span><b class="num">${nb(P.prospection.mailsOut)}</b></div><div class="kpi"><span>Réponses</span><b class="num">${nb(P.prospection.mailsIn)}</b></div><div class="kpi"><span>Intéressés</span><b class="num">${nb(P.prospection.interesses)}</b><span>${nb(P.prospection.clients)} client(s) · ${nb(P.prospection.prospects)} prospects</span></div></div></div>
  </div>
  <p class="note">Mis à jour ${ago(P.at)}. Google affiche ses chiffres avec 2 à 3 jours de retard.</p>`;
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-perfs],[data-pfdel]"); if (!b) return;
  try {
    if (b.dataset.perfs === "reload" || b.dataset.perfs === "retry") { S.perfsErr = null; S.perfs && (S.perfs._t = 0); await loadPerfs(); return; }
    if (b.dataset.perfs === "add") { const r = await perfsCall("add"); S.perfs.campagnes.push(r.ligne); render(); return; }
    if (b.dataset.pfdel) { if (!confirm("Supprimer cette ligne ?")) return; await perfsCall("del", { id: b.dataset.pfdel }); S.perfs.campagnes = S.perfs.campagnes.filter((c) => c.id !== b.dataset.pfdel); render(); }
  } catch (err) { toast(err.message || "Erreur", 4000); }
});
document.addEventListener("change", async (e) => {
  const i = e.target.closest("[data-pfid]"); if (!i) return;
  const k = i.dataset.pfk, v = i.classList.contains("num") ? String(i.value).replace(",", ".").replace(/\s/g, "") : i.value;
  try { await perfsCall("save", { id: i.dataset.pfid, [k]: v }); const c = S.perfs.campagnes.find((x) => x.id === i.dataset.pfid); if (c) c[k] = i.classList.contains("num") ? +v || 0 : v; render(); toast("Enregistré ✓"); }
  catch (err) { toast(err.message || "Erreur", 4000); }
});

/* ================= démarrage ================= */
(function boot() {
  const C = window.TW_CONFIG || {};
  if (!C.url || !C.key || /XXXX/.test(C.url)) { $("boot").hidden = true; $("setup").hidden = false; return; }
  if (!window.supabase) { $("boot").innerHTML = "<p>Impossible de charger l'appli. Vérifie ta connexion internet et recharge la page.</p>"; return; }
  sb = window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange((evt) => { if (evt === "PASSWORD_RECOVERY") { recovery = true; loginMode("new"); showLogin(); } });
  loginMode("login");
  setTimeout(start, 50);
})();
document.addEventListener("click", async (ev) => { const b = ev.target.closest("[data-avislu]"); if (!b) return; b.disabled = true; try { await upd("demandes", b.getAttribute("data-avislu"), { statut: "archivee" }); } catch (_) { /* rien */ } render(); });
})();
