// La partie qui se joue toute seule : les règles seules, sans écran.
// Un « profil » dit comment Rémi s'y prend. Le mode automatique du jeu et les tests s'en servent.

import { Partie, hasard } from './jeu.js';
import { PARCOURS } from './parcours.js';
import { ETAPES as DEMARCHE_ETAPES } from './demarche.js';

// temps : on va voir un·e collègue un tour sur `temps` (1 = à chaque fois)
export const PROFILS = {
    patient: { approche: 'ecoute', temps: 1, suivi: true, collectif: true, formeCamarades: true, demarche: true, formations: [] },
    frontal: { approche: 'direct', temps: 1, suivi: false, collectif: false, formeCamarades: false, demarche: false, formations: [] },
    hasard: { hasard: true, temps: 1, formations: [] }
};

const BONS = ['ecouter', 'aider', 'collectif', 'convaincre', 'commun', 'ag', 'comptes', 'accompagner', 'cse', 'conf', 'defendre', 'bilan', 'voter', 'merci', 'collecte', 'ok', 'table', 'devant', 'public', 'tract', 'faits', 'exiger', 'garder', 'orienter', 'verifier', 'bloc', 'ecrit', 'redemander', 'chiffres', 'partage', 'mandat', 'salle', 'rester', 'droit', 'bon', 'ensemble', 'consulter', 'candidats', 'debat', 'volontaires', 'tous', 'equipes', 'terrain', 'preuves', 'reunion', 'construire', 'amener', 'pointer', 'syndicalisation'];
const SEULS = ['bureau', 'presents', 'seul', 'lire', 'designer', 'annoncer', 'remi', 'nommer', 'menace', 'action', 'moi', 'barrer', 'seuls', 'affiches', 'insulte', 'voter', 'ag', 'devant', 'tract', 'public', 'colere', 'tenir', 'ok', 'table', 'bilan', 'commun', 'collecte', 'porte', 'merci', 'rien', 'mail', 'affiche'];
const ORDRE = ['section', 'cahier', 'elections', 'syndicat', 'avs', 'debrayage', 'piquet', 'ul', 'ud', 'inter', 'manif', 'reconductible'];

export function simuler(graine, profil, { partie = new Partie(graine), observer = null, toursMax = 1500 } = {}) {
    const p = partie, r = hasard(graine * 7 + 1);
    // maladroit : répond exprès à côté (pour vérifier que les erreurs se paient)
    const { hasard: auPetitBonheur = false, approche, temps = 1, suivi, collectif, formeCamarades, demarche = true, formations = [], maladroit = false } = profil;
    const ecoute = approche === 'ecoute';
    let tours = 0, evenements = 0;

    const choisir = (s) => {
        const libres = s.choix.filter((c) => !c.bloque).map((c) => c.id);
        const auHasard = () => [libres[Math.floor(r() * libres.length)]];
        if (s.titre === 'Me former') return [formations.find((x) => libres.includes(x)) || 'non'];
        if (s.multiple) {
            const pref = Object.keys(p.entendus);
            const tri = [...libres].sort((a, b) => (pref.includes(b) - pref.includes(a)) || (r() - 0.5));
            return tri.slice(0, Math.min(s.multiple.max, s.multiple.min + 1));
        }
        if (auPetitBonheur) return auHasard();
        if (maladroit) {
            const faux = libres.filter((id) => (s.scene?.notes?.[id] ?? 0) < 0);
            if (faux.length) return [faux[Math.floor(r() * faux.length)]];
            if (libres.includes('esquive')) return ['esquive'];
            if (libres.includes('froid')) return ['froid'];
            if (libres.includes('bon')) { const f = libres.filter((id) => id !== 'bon' && id !== 'non'); if (f.length) return [f[0]]; }
        }
        if (libres.includes('chaud')) return ecoute ? ['chaud'] : auHasard();
        if (ecoute && libres.includes('esquive')) return ['oui'];
        if (libres.includes('accueil')) return [ecoute && !maladroit ? 'accueil' : 'seul'];
        // Une conversation en scène : qui écoute choisit ce qui ouvre, puis propose ; qui fonce propose
        if (s.scene && libres.length && Object.keys(s.scene.notes || {}).length) {
            const note = (id) => s.scene.notes[id] ?? 0;
            if (!ecoute && libres.includes('proposer')) return ['proposer'];
            if (!ecoute) return libres.includes('plaider') ? ['plaider'] : auHasard();
            const utiles = libres.filter((id) => id !== 'proposer' && id !== 'partir' && note(id) > 0).sort((a, b) => note(b) - note(a));
            if (libres.includes('proposer') && (s.scene.humeur >= 3 || !utiles.length)) return ['proposer'];
            if (utiles.length) return r() < 0.85 ? [utiles[Math.floor(r() * utiles.length)]] : auHasard();
        }
        if (libres.includes('carte')) return ['carte'];
        if (libres.includes('consulter')) return ['consulter'];
        if (s.titre === 'Élections du CSE : la démarche') {
            // Qui suit la démarche fait les étapes l’une après l’autre ; le pressé file au vote
            const reste = s.choix.filter((c) => DEMARCHE_ETAPES.some(([id]) => id === c.id));
            if (demarche && reste.length) return [reste.find((c) => !c.bloque)?.id || 'non'];
            return [libres.includes('scrutin') ? 'scrutin' : 'non'];
        }
        if (s.situation && suivi) return ['oui'];
        if (libres.includes('proposer')) {
            if (!ecoute) return ['proposer'];
            if (libres.includes('ecouter')) return ['ecouter'];
            return [libres.includes('expliquer') ? 'expliquer' : 'proposer'];
        }
        if (libres.includes('carte')) return ['carte'];
        if (libres.includes('bon')) return ecoute ? ['bon'] : auHasard();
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
        const cible = p.accessibles().filter((x) => x.attente <= 0)[0] || p.joignables().find((x) => x.rejoint);
        if (cible && (tours - 1) % temps === 0) derouler(p.dialogue(cible.id));
        const actions = p.listeActions().filter((a) => !a.bloque && !a.fini);
        const trouver = (id) => actions.find((x) => x.id === id);
        // Une campagne bloquée par une demande en retard : même pressé, on finit par répondre
        let a = suivi || p.retards() ? actions.find((x) => x.id.startsWith('d:') || (suivi && x.id === 'rival')) : null;
        // On va voir les sympathisant·es qu’on a repéré·es
        if (!a && suivi) a = actions.find((x) => x.id.startsWith('y:'));
        if (!a) a = ORDRE.map(trouver).find(Boolean);
        const carte = trouver('syndiquer');
        // On relance des cartes quand l'objectif le demande, ou quand elles manquent pour mobiliser
        const manquent = p.objectifs().some((o) => !o.fait && o.texte.includes('il faut plus de'));
        const vise = manquent ? 999 : p.niveau === 2 ? 6 : p.niveau === 3 ? 40 : 0;
        // Qui forme ses camarades le fait dès que possible ; sinon seulement quand le niveau l'exige
        const forme = trouver('formation');
        if (forme && !a && p.aFormer('impliquer') + p.aFormer('mandat') > 0 && (formeCamarades || p.formes.impliquer < 4)) a = forme;
        if (carte && p.adherents < vise) a = carte;
        // Les stages choisis pour Rémi, dès qu'ils sont ouverts
        if (!a && !p.stage && formations.some((x) => !p.manqueStage(x))) a = trouver('parcours');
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

// ---------- Ce que le mode automatique montre ----------

export const ISSUES = { victoire: 'Victoire', compromis: 'Compromis', essoufflement: 'Essoufflement', encours: 'Pas terminé' };

// Des totaux sur plusieurs parties, que l'on ajoute une à une pour ne pas figer l'écran
export function bilanVide() { return { parties: 0, issues: { victoire: 0, compromis: 0, essoufflement: 0, encours: 0 }, adherents: 0, voix: 0, rapport: 0, jour: 0 }; }

export function ajouterPartie(bilan, graine, profil) {
    const { p } = simuler(graine, profil);
    bilan.parties++;
    bilan.issues[p.fin?.type || 'encours']++;
    bilan.adherents += p.adherents;
    bilan.voix += p.voix;
    bilan.rapport += p.rapport;
    bilan.jour += p.jour;
    return bilan;
}

export function moyennes(b) {
    const m = (v) => Math.round(v / (b.parties || 1));
    return {
        issues: Object.fromEntries(Object.entries(b.issues).map(([id, n]) => [id, Math.round(100 * n / (b.parties || 1))])),
        adherents: m(b.adherents), voix: m(b.voix), rapport: m(b.rapport), jour: m(b.jour)
    };
}

const ETAPES = [
    ['section', (p) => p.faits.section, () => 'La section syndicale est créée.'],
    ['cahier', (p) => p.faits.cahier, () => 'Le cahier revendicatif est adopté en assemblée.'],
    ['elus', (p) => p.faits.elus, (p) => `Élections du CSE : ${p.voix} % des voix, ${p.faits.elus} élu·es.`],
    ['syndicat', (p) => p.faits.syndicat, () => 'Le syndicat CGT Korvane est créé.'],
    ['ul', (p) => p.faits.ul, () => 'L’union locale est appelée.'],
    ['debrayage', (p) => p.faits.debrayage, () => 'Débrayage voté : les machines s’arrêtent.'],
    ['piquet', (p) => p.faits.piquet, () => 'Un piquet tient devant l’entrée.'],
    ['manif', (p) => p.faits.manif, () => 'Manifestation en ville.'],
    ['reconductible', (p) => p.faits.reconductible, () => 'Grève reconductible.'],
    ...[10, 20, 50, 100, 250].map((n) => [`cartes${n}`, (p) => p.adherents >= n, () => `${n} syndiqué·es.`])
];

// Le récit d'une partie : ce qui s'est passé, dans l'ordre
export function recit(graine, profil) {
    const lignes = [], vus = new Set();
    let stages = 0;
    const noter = (texte) => lignes.push(texte);
    const { p } = simuler(graine, profil, {
        observer: (x) => {
            for (const s of x.suivies.slice(stages)) noter(`Rémi revient de «\u00a0${PARCOURS[s].nom}\u00a0».`);
            stages = x.suivies.length;
            for (const [id, vrai, texte] of ETAPES) if (!vus.has(id) && vrai(x)) { vus.add(id); noter(texte(x)); }
        }
    });
    noter(p.fin ? `Fin\u00a0: ${ISSUES[p.fin.type].toLowerCase()}, au jour ${p.jour}.` : 'La partie ne se termine pas.');
    return lignes;
}
