// Un joueur automatique : il joue une partie entière avec les seules règles, sans écran.
// Trois façons de jouer : « patient », « frontal » et « hasard ».
import { Partie, hasard } from '../../jeu-rapport-de-force/js/jeu.js';

export function jouer(graine, style) { return jouerSur(new Partie(graine), graine, style); }
export function jouerSur(p, graine, style) {
  const r = hasard(graine * 7 + 1);
  let etapes = 0, evts = 0;
  const choisir = (s) => {
    const libres = s.choix.filter((c) => !c.bloque).map((c) => c.id);
    if (s.multiple) {
      const pref = Object.keys(p.entendus);
      const tri = [...libres].sort((a, b) => (pref.includes(b) - pref.includes(a)) || (r() - 0.5));
      return tri.slice(0, s.multiple.min + 1);
    }
    if (style === 'hasard') return [libres[Math.floor(r() * libres.length)]];
    if (s.situation && style === 'patient') return ['oui'];
    const bon = style === 'patient'
      ? ['ecouter','aider','collectif','convaincre','commun','ag','comptes','accompagner','cse','conf','defendre','bilan','voter','merci','collecte','ok','table','devant','public','tract','faits','exiger','garder','orienter','verifier','bloc','ecrit','redemander','chiffres','partage','mandat','comptes','salle','rester','droit','bon','consulter','candidats','debat','volontaires','tous','equipes','terrain','preuves']
      : ['presents','seul','lire','designer','annoncer','remi','nommer','menace','action','moi','barrer','seuls','affiches','insulte','voter','ag','devant','tract','public','colere','tenir','ok','table','bilan','commun','collecte','porte','merci','rien'];
    const auHasard = () => [libres[Math.floor(r() * libres.length)]];
    if (libres.includes('proposer')) {
      if (style === 'frontal') return ['proposer'];
      if (style === 'hasard') return auHasard();
      if (libres.includes('ecouter')) return ['ecouter'];
      return [libres.includes('expliquer') ? 'expliquer' : 'proposer'];
    }
    if (libres.includes('carte')) return style === 'hasard' ? auHasard() : ['carte'];
    // Adhésion : le patient demande et tombe juste 4 fois sur 5 ; le frontal plaide ou devine ; le hasard pioche
    if (libres.includes('demander')) return style === 'patient' ? ['demander'] : (style === 'frontal' ? [r() < 0.5 ? 'plaider' : 'deviner'] : auHasard());
    if (libres.includes('bon')) return style === 'patient' ? ['bon'] : auHasard();
    if (s.titre.startsWith('L’adhésion')) {
      const juste = p.personnes.find((x) => s.titre.endsWith('— ' + x.nom)).frein;
      return style === 'patient' && r() < 0.8 ? [juste] : auHasard();
    }
    if (libres.includes('bonne')) return style === 'patient' ? ['bonne'] : (style === 'frontal' ? ['moyenne'] : auHasard());
    if (s.titre === 'Formation syndicale') {
      const ordre = ['mandat', 'impliquer', 'decouvrir', 'participer'];
      const obj = p.formes.impliquer < 4 ? ['impliquer'] : ordre;
      return [obj.find((x) => libres.includes(x)) || 'non'];
    }
    if (libres.includes('regle')) return style === 'hasard' ? auHasard() : [style === 'patient' ? 'regle' : 'reporter'];
    if (s.genre === 'nego' && libres.includes('signer')) {
      if (!p._premiere) p._premiere = { force: s.force, rap: p.rapport, caisse: p.caisse, conf: Math.round(p.confiance) };
      const veutSigner = s.force >= (style === 'patient' ? 84 : 80) || p.caisse < p.coutJour() || p.tours >= 6;
      return [veutSigner ? 'signer' : (p.confiance >= 55 ? 'manif' : 'continuer')];
    }
    if (s.titre === 'Intersyndicale') return [style === 'patient' ? 'commun' : 'seuls'];
    for (const b of bon) if (libres.includes(b)) return [b];
    return [libres[0]];
  };
  const derouler = (s) => { let n = 0; while (s && s.suite) { s = s.suite(choisir(s)); if (++n > 20) break; } };
  let tourManif = 0, dernierNiveau = 1;
  const parNiveau = {};
  while (!p.fin && etapes < 1500) {
    etapes++;
    p.avancer(5);
    if (p.evenementPret()) { const e = p.evenement(); if (e) { evts++; derouler(e); } }
    if (p.incident?.bloc) derouler(p.faceAuChef());
    const cible = p.accessibles().filter((x) => x.attente <= 0)[0];
    if (cible) derouler(p.dialogue(cible.id));
    const actions = p.listeActions().filter((a) => !a.bloque && !a.fini);
    const ordre = ['section','cahier','elections','syndicat','debrayage','piquet','ul','ud','inter','manif','reconductible'];
    // Une campagne bloquée par une demande en retard : même pressé, on finit par répondre
    let a = style === 'patient' || p.retards() ? actions.find((x) => x.id.startsWith('d:') || (style === 'patient' && x.id === 'rival')) : null;
    if (!a) a = ordre.map((id) => actions.find((x) => x.id === id)).find(Boolean);
    const carte = actions.find((x) => x.id === 'syndiquer');
    // On relance des cartes quand l'objectif le demande, ou quand elles manquent pour mobiliser
    const manquent = p.objectifs().some((o) => !o.fait && o.texte.includes('il faut plus de'));
    const obj = manquent ? 999 : p.niveau === 2 ? 6 : p.niveau === 3 ? 40 : 0;
    // Le patient forme dès que possible ; les autres seulement quand le niveau l’exige
    const forme = actions.find((x) => x.id === 'formation');
    if (forme && !a && p.aFormer('impliquer') + p.aFormer('mandat') > 0 && (style === 'patient' || p.formes.impliquer < 4)) a = forme;
    if (carte && p.adherents < obj) a = carte;
    if (!a && p.confiance < (style === 'frontal' ? 35 : 45)) a = actions.find((x) => x.id === 'ag') || actions.find((x) => x.id === 'promesses');
    if (!a && p.niveau >= 3 && p.caisse < (p.niveau === 5 ? 9000 : 2500)) a = actions.find((x) => x.id === 'collecte');
    if (!a && p.confiance < 60) a = actions.find((x) => (style === 'patient' && x.id === 'promesses') || x.id === 'ag');
    if (!a) a = actions.find((x) => x.id === 'tract') || (style === 'patient' ? actions.find((x) => x.id === 'promesses') : null);
    if (!a && p.niveau === 5) a = actions.find((x) => x.id === 'nego');
    if (a) {
      derouler(p.action(a.id));
      if (a.id === 'manif') { for (let i = 0; i < 4; i++) p.etapeManif(false); p.etapeManif(true); }
    }
    if (p.niveau === 5 && !p.fin && (style !== 'patient' || p.caisse > 3000 || etapes % 9 === 0)) derouler(p.action('nego'));
    const n = p.monterDeNiveau();
    if (n) parNiveau[p.niveau] = { etapes, mob: p.mobilises, conf: Math.round(p.confiance), rap: p.rapport, caisse: p.caisse, jour: p.jour };
  }
  return { p, etapes, evts, parNiveau };
}
