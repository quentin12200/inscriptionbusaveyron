// Les règles du jeu, vérifiées sans écran sur des centaines de parties. Échoue (code 1) au premier défaut.
import { Partie } from '../../jeu-rapport-de-force/js/jeu.js';
import { PERSONNES, FREINS, VOISINS, PROBLEMES, ZONES, EFFECTIF } from '../../jeu-rapport-de-force/js/donnees.js';
import { COLLEGUES } from '../../jeu-rapport-de-force/js/collegues.js';
import { jouer, jouerSur } from './bot.mjs';

let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

// ---------- Les histoires des collègues ----------
const champs = ['probleme', 'accroche', 'recit', 'echo', 'infos', 'droit', 'reaction', 'coup', 'promesse', 'oui', 'frein', 'hesite', 'indice'];
const defauts = [], vus = {};
for (const p of PERSONNES) {
    const c = COLLEGUES[p.id];
    if (!c) { if (!VOISINS[p.id]) defauts.push(`${p.id} n’a pas d’histoire`); continue; }
    for (const k of champs) {
        if (!c[k]) defauts.push(`${p.id} : il manque « ${k} »`);
        if (k === 'probleme' || k === 'frein') continue;
        const cle = `${k}|${c[k]}`;
        if (vus[cle]) defauts.push(`${p.id} répète « ${k} » de ${vus[cle]}`);
        vus[cle] = p.id;
    }
    if (!FREINS[c.frein] || !PROBLEMES[c.probleme]) defauts.push(`${p.id} : frein ou problème inconnu`);
}
verifier(!defauts.length, `les histoires sont complètes et sans doublon ${defauts.slice(0, 5).join(' ; ')}`);
verifier(ZONES.reduce((s, z) => s + z.effectif, 0) === EFFECTIF, `les services totalisent les ${EFFECTIF} salarié·es`);

// ---------- Des parties entières ----------
const N = 200, resultats = {};
for (const style of ['patient', 'frontal', 'hasard']) {
    const r = { victoire: 0, compromis: 0, essoufflement: 0, bloque: 0 };
    for (let g = 1; g <= N; g++) r[jouer(g, style).p.fin?.type || 'bloque']++;
    resultats[style] = r;
    console.log(' ', style, JSON.stringify(r));
    verifier(r.bloque === 0, `aucune partie « ${style} » ne reste bloquée`);
}
verifier(resultats.patient.victoire >= N * 0.95, 'la patience mène à la victoire');
verifier(resultats.frontal.victoire < resultats.patient.victoire, 'foncer réussit moins bien');

// ---------- Sauvegarde : reprendre ne change rien ----------
const avancer = (p, pas) => {
    const derouler = (s) => { let n = 0; while (s && s.suite && ++n < 20) { const ids = s.choix.filter((c) => !c.bloque).map((c) => c.id); s = s.suite(s.multiple ? ids.slice(0, s.multiple.min + 1) : [ids[0]]); } };
    for (let i = 0; i < pas && !p.fin; i++) {
        p.avancer(5);
        if (p.evenementPret()) derouler(p.evenement());
        const c = p.accessibles().find((x) => x.attente <= 0);
        if (c) derouler(p.dialogue(c.id));
        const a = p.listeActions().filter((x) => !x.bloque && !x.fini && x.id !== 'nego')[i % 5];
        if (a) derouler(p.action(a.id));
        p.monterDeNiveau(); p.effets.length = 0; p.annonces.length = 0;
    }
    return JSON.stringify(p.exporter());
};
let ecarts = 0;
for (let g = 1; g <= 100; g++) {
    for (const coupure of [7, 40, 90]) {
        const a = new Partie(g); avancer(a, coupure);
        const b = Partie.restaurer(JSON.parse(JSON.stringify(a.exporter())));
        if (avancer(a, 60) !== avancer(b, 60)) ecarts++;
    }
}
verifier(ecarts === 0, `une partie reprise se déroule comme la partie continue (${ecarts} écarts sur 300)`);

// ---------- La deuxième année ----------
let cassees = 0, suites = 0;
for (let g = 1; g <= 100; g++) {
    const p = jouer(g, 'patient').p;
    if (!p.fin) continue;
    const q = Partie.restaurer(JSON.parse(JSON.stringify(p.exporter())));
    const avant = q.adherents;
    q.nouveauCycle();
    if (q.fin || q.niveau !== 2 || q.faits.cahier || q.adherents < Math.floor(avant * 0.78)) cassees++;
    if (jouerSur(q, g + 1000, 'patient').p.fin) suites++;
}
verifier(cassees === 0 && suites === 100, `une nouvelle année repart et se termine (${suites}/100)`);

// ---------- Les chefs : un service gardé finit toujours par s’ouvrir ----------
let restes = 0, chefs = 0, bloquees = 0;
for (let g = 1; g <= 100; g++) {
    const p = new Partie(g);
    const visiter = () => {
        for (const z of ZONES) {
            if (p.nombreZone(z.id)) continue;
            let f = p.rencontre(z.id);
            for (let k = 0; k < 6 && f; k++) {
                if (f.titre.includes('interpose')) chefs++;
                const ids = f.choix.map((c) => c.id);
                f = f.suite ? f.suite([['revenir', 'bon', 'ok'].find((x) => ids.includes(x)) || ids[0]]) : null;
            }
            delete p.delais[`zone_${z.id}`];
        }
    };
    visiter(); visiter();
    jouerSur(p, g, 'patient');
    visiter();
    if (!p.fin) bloquees++;
    // Un service encore « gardé » ne l’est vraiment que si l’on n’est pas assez nombreux pour y revenir
    restes += Object.keys(p.gardes).filter((z) => p.adherents < p.gardes[z]).length;
}
verifier(chefs > 0 && restes === 0 && bloquees === 0, `les chefs s’interposent (${chefs} fois) sans rien bloquer pour toujours`);

// ---------- La vie du syndicat : campagnes, demandes, concurrence ----------
const partieAvecSection = (g, adherents = 4) => {
    const p = new Partie(g);
    Object.assign(p, { niveau: 2, interne: 40, adherents, confiance: 70 });
    p.faits.section = true;
    return p;
};
const laisser = (p, secondes) => { for (let t = 0; t < secondes; t++) p.avancer(1); };

// La campagne de syndicalisation passe par l’assemblée et prend du temps
const c = partieAvecSection(3);
const avantCampagne = c.adherents;
const ag = c.action('syndiquer');
verifier(ag.titre.startsWith('Assemblée générale') && c.adherents === avantCampagne, 'la campagne de syndicalisation se décide en assemblée');
ag.suite(['tous']);
verifier(!!c.campagne && c.adherents === avantCampagne, 'elle ne rapporte rien d’un coup');
verifier(!!c.listeActions().find((a) => a.id === 'syndiquer').bloque, 'pas deux campagnes à la fois');
const reprise = Partie.restaurer(JSON.parse(JSON.stringify(c.exporter())));
laisser(c, 70); laisser(reprise, 70);
verifier(!c.campagne && c.adherents > avantCampagne && c.bilans.length === 1, `au bout du temps, des cartes et un bilan (${avantCampagne} → ${c.adherents})`);
verifier(c.servicesVides().length === 0, 'les binômes apportent la CGT dans tous les services');
verifier(reprise.adherents === c.adherents, 'une campagne reprise en cours de route se termine pareil');

// Les demandes passent avant le reste
const d = partieAvecSection(5, 12);
d.demandesSyndiques.push({ id: 'paie', qui: 'Un·e syndiqué·e', age: 70, reprochee: true });
verifier(!!d.listeActions().find((a) => a.id === 'syndiquer').bloque && d.listeActions().find((a) => a.id === 'd:paie').urgent, 'une demande en retard bloque la campagne et passe en tête');
d.demandesSyndiques[0].age = 149;
laisser(d, 3);
verifier(!d.demandesSyndiques.some((x) => x.id === 'paie') && d.adherents === 11, 'sans réponse, la carte est rendue');

// Trop peu nombreux : une autre organisation s’installe
const faible = partieAvecSection(7, 3);
faible.prochaineDemande = 1e9;
laisser(faible, 400);
verifier(faible.rivalPret, 'trop peu de syndiqué·es : une autre organisation arrive');
faible.ficheRival().suite(['insulte']);
verifier(faible.rival && faible.rival.audience >= 20, 'mal y répondre la renforce');
const fort = partieAvecSection(7, 30);
fort.zones = Object.fromEntries(ZONES.map((z) => [z.id, 4]));
fort.prochaineDemande = 1e9;
laisser(fort, 400);
verifier(!fort.rivalPret && !fort.rival, 'une CGT présente et nombreuse ne lui laisse pas de place');

// Gagner le CSE : des syndiqué·es dans tous les services
const voter = (zones) => {
    const p = partieAvecSection(11, 14);
    p.faits.cahier = ['salaires', 'conditions', 'embauches'];
    p.zones = zones;
    p.prochaineDemande = 1e9;
    p.action('elections').suite(['equipes']);
    laisser(p, 60);
    return p;
};
const partout = voter(Object.fromEntries(ZONES.map((z) => [z.id, 2])));
const coin = voter({ montage: 14 });
verifier(partout.faits.elus > 0 && partout.voix > coin.voix + 10, `présente partout, la CGT fait bien plus de voix (${partout.voix} % contre ${coin.voix} %)`);

console.log(echecs ? `\n${echecs} vérification(s) en échec` : '\nTout passe.');
process.exit(echecs ? 1 : 0);
