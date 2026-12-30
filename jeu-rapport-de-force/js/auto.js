// La partie qui se joue toute seule : les règles seules, sans écran.
// Un « profil » dit comment Rémi s'y prend. Le mode automatique du jeu et les tests s'en servent.

import { Partie, hasard } from './jeu.js';

// temps : on va voir un·e collègue un tour sur `temps` (1 = à chaque fois)
export const PROFILS = {
    patient: { approche: 'ecoute', temps: 1, suivi: true, collectif: true, formeCamarades: true, formations: [] },
    frontal: { approche: 'direct', temps: 1, suivi: false, collectif: false, formeCamarades: false, formations: [] },
    hasard: { hasard: true, temps: 1, formations: [] }
};

const BONS = ['ecouter', 'aider', 'collectif', 'convaincre', 'commun', 'ag', 'comptes', 'accompagner', 'cse', 'conf', 'defendre', 'bilan', 'voter', 'merci', 'collecte', 'ok', 'table', 'devant', 'public', 'tract', 'faits', 'exiger', 'garder', 'orienter', 'verifier', 'bloc', 'ecrit', 'redemander', 'chiffres', 'partage', 'mandat', 'salle', 'rester', 'droit', 'bon', 'consulter', 'candidats', 'debat', 'volontaires', 'tous', 'equipes', 'terrain', 'preuves'];
const SEULS = ['presents', 'seul', 'lire', 'designer', 'annoncer', 'remi', 'nommer', 'menace', 'action', 'moi', 'barrer', 'seuls', 'affiches', 'insulte', 'voter', 'ag', 'devant', 'tract', 'public', 'colere', 'tenir', 'ok', 'table', 'bilan', 'commun', 'collecte', 'porte', 'merci', 'rien'];
const ORDRE = ['section', 'cahier', 'elections', 'syndicat', 'debrayage', 'piquet', 'ul', 'ud', 'inter', 'manif', 'reconductible'];

export function simuler(graine, profil, { partie = new Partie(graine), observer = null, toursMax = 1500 } = {}) {
    const p = partie, r = hasard(graine * 7 + 1);
    const { hasard: auPetitBonheur = false, approche, temps = 1, suivi, collectif, formeCamarades } = profil;
    const ecoute = approche === 'ecoute';
    let tours = 0, evenements = 0;

    const choisir = (s) => {
        const libres = s.choix.filter((c) => !c.bloque).map((c) => c.id);
        const auHasard = () => [libres[Math.floor(r() * libres.length)]];
        if (s.multiple) {
            const pref = Object.keys(p.entendus);
            const tri = [...libres].sort((a, b) => (pref.includes(b) - pref.includes(a)) || (r() - 0.5));
            return tri.slice(0, s.multiple.min + 1);
        }
        if (auPetitBonheur) return auHasard();
        if (s.situation && suivi) return ['oui'];
        if (libres.includes('proposer')) {
            if (!ecoute) return ['proposer'];
            if (libres.includes('ecouter')) return ['ecouter'];
            return [libres.includes('expliquer') ? 'expliquer' : 'proposer'];
        }
        if (libres.includes('carte')) return ['carte'];
        // Adhésion : qui écoute demande et tombe juste 4 fois sur 5 ; qui fonce plaide ou devine
        if (libres.includes('demander')) return ecoute ? ['demander'] : [r() < 0.5 ? 'plaider' : 'deviner'];
        if (libres.includes('bon')) return ecoute ? ['bon'] : auHasard();
        if (s.titre.startsWith('L’adhésion')) {
            const juste = p.personnes.find((x) => s.titre.endsWith('— ' + x.nom)).frein;
            return ecoute && r() < 0.8 && libres.includes(juste) ? [juste] : auHasard();
        }
        if (libres.includes('bonne')) return collectif ? ['bonne'] : ['moyenne'];
        if (s.titre === 'Formation syndicale') {
            const ordre = ['mandat', 'impliquer', 'decouvrir', 'participer'];
            const voulu = p.formes.impliquer < 4 ? ['impliquer'] : ordre;
            return [voulu.find((x) => libres.includes(x)) || 'non'];
        }
        if (libres.includes('regle')) return [suivi ? 'regle' : 'reporter'];
        if (s.genre === 'nego' && libres.includes('signer')) {
            const veutSigner = s.force >= (collectif ? 84 : 80) || p.caisse < p.coutJour() || p.tours >= 6;
            return [veutSigner ? 'signer' : (p.confiance >= 55 ? 'manif' : 'continuer')];
        }
        if (s.titre === 'Intersyndicale') return [collectif ? 'commun' : 'seuls'];
        for (const b of collectif ? BONS : SEULS) if (libres.includes(b)) return [b];
        return [libres[0]];
    };
    const derouler = (s) => { let n = 0; while (s && s.suite) { s = s.suite(choisir(s)); if (++n > 20) break; } };

    while (!p.fin && tours < toursMax) {
        tours++;
        p.avancer(5);
        if (p.evenementPret()) { const e = p.evenement(); if (e) { evenements++; derouler(e); } }
        if (p.incident?.bloc) derouler(p.faceAuChef());
        const cible = p.accessibles().filter((x) => x.attente <= 0)[0];
        if (cible && (tours - 1) % temps === 0) derouler(p.dialogue(cible.id));
        const actions = p.listeActions().filter((a) => !a.bloque && !a.fini);
        const trouver = (id) => actions.find((x) => x.id === id);
        // Une campagne bloquée par une demande en retard : même pressé, on finit par répondre
        let a = suivi || p.retards() ? actions.find((x) => x.id.startsWith('d:') || (suivi && x.id === 'rival')) : null;
        if (!a) a = ORDRE.map(trouver).find(Boolean);
        const carte = trouver('syndiquer');
        // On relance des cartes quand l'objectif le demande, ou quand elles manquent pour mobiliser
        const manquent = p.objectifs().some((o) => !o.fait && o.texte.includes('il faut plus de'));
        const vise = manquent ? 999 : p.niveau === 2 ? 6 : p.niveau === 3 ? 40 : 0;
        // Qui forme ses camarades le fait dès que possible ; sinon seulement quand le niveau l'exige
        const forme = trouver('formation');
        if (forme && !a && p.aFormer('impliquer') + p.aFormer('mandat') > 0 && (formeCamarades || p.formes.impliquer < 4)) a = forme;
        if (carte && p.adherents < vise) a = carte;
        if (!a && p.confiance < (approche === 'direct' ? 35 : 45)) a = trouver('ag') || trouver('promesses');
        if (!a && p.niveau >= 3 && p.caisse < (p.niveau === 5 ? 9000 : 2500)) a = trouver('collecte');
        if (!a && p.confiance < 60) a = actions.find((x) => (suivi && x.id === 'promesses') || x.id === 'ag');
        if (!a) a = trouver('tract') || (suivi ? trouver('promesses') : null);
        if (!a && p.niveau === 5) a = trouver('nego');
        if (a) {
            derouler(p.action(a.id));
            if (a.id === 'manif') { for (let i = 0; i < 4; i++) p.etapeManif(false); p.etapeManif(true); }
        }
        if (p.niveau === 5 && !p.fin && (!collectif || p.caisse > 3000 || tours % 9 === 0)) derouler(p.action('nego'));
        const monte = p.monterDeNiveau();
        observer?.(p, tours, !!monte);
    }
    return { p, tours, evenements };
}
