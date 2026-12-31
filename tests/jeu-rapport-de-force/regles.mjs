// Les règles du jeu, vérifiées sans écran sur des centaines de parties. Échoue (code 1) au premier défaut.
import { ficheZone, osParZone, zonesAppel, zoneSous } from '../../jeu-rapport-de-force/js/plan.js';
import { chercherChemin, enLigne } from '../../jeu-rapport-de-force/js/chemin.js';
import { Partie } from '../../jeu-rapport-de-force/js/jeu.js';
import { SITUATIONS } from '../../jeu-rapport-de-force/js/situations.js';
import { PERSONNES, FREINS, RELANCES, VOISINS, PROBLEMES, ZONES, EFFECTIF, REFRAIN, SLOGANS, MOTS } from '../../jeu-rapport-de-force/js/donnees.js';
import { COLLEGUES } from '../../jeu-rapport-de-force/js/collegues.js';
import { jouer, jouerSur } from './bot.mjs';
import { simuler, PROFILS } from '../../jeu-rapport-de-force/js/auto.js';
import { Scrutin, majorite, Camarade, ficheAEnvoyer, nettoyerNom, seDecideADeux, assembleesPossibles, tenirAssemblee, suivreAssemblee, assembleeAttendue } from '../../jeu-rapport-de-force/js/duo.js';
import { hasard } from '../../jeu-rapport-de-force/js/jeu.js';
import * as donnees from '../../jeu-rapport-de-force/js/donnees.js';
import { SCENES } from '../../jeu-rapport-de-force/js/scenes.js';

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

// ---------- La formation de Rémi : une base, puis la pratique ----------
{
    const p = new Partie(3);
    const qui = () => p.personne(p.accessibles()[0].id);
    const sans = p.chance(qui());
    for (let i = 0; i < 40; i++) p.pratiquer('impliquer');
    verifier(p.savoir.impliquer > 0.2 && p.savoir.impliquer <= 0.3, `sans formation, on apprend sur le tas, mais pas bien loin (${p.savoir.impliquer.toFixed(2)})`);
    const q = new Partie(3);
    verifier(q.action('parcours').choix.find((c) => c.id === 'renforcer').bloque.includes('S’impliquer'), 'le parcours commence par « S’impliquer »');
    q.action('parcours').suite(['impliquer']);
    verifier(q.savoir.impliquer === 0 && q.action('parcours') === null, 'pendant le stage, rien n’est encore acquis');
    for (let i = 0; i < 10; i++) q.avancer(5);
    const base = q.savoir.impliquer;
    const formee = q.chance(q.personne(q.accessibles()[0].id));
    verifier(Math.abs(base - 0.4) < 1e-9 && formee > sans, `au retour : une première base (${base}), et les collègues écoutent mieux`);
    const marches = [base];
    for (let i = 0; i < 6; i++) { q.pratiquer('impliquer'); marches.push(q.savoir.impliquer); }
    const pas = marches.slice(1).map((v, i) => v - marches[i]);
    verifier(pas.every((d, i) => d > 0 && (!i || d < pas[i - 1])) && marches.at(-1) < 1, 'la pratique ancre la formation, petit à petit');
    q.faits.section = false;
    const choix = q.action('parcours').choix;
    verifier(choix.find((c) => c.id === 'campagne').bloque.includes('section') && choix.find((c) => c.id === 'mandat').bloque.includes('élections'), 'la campagne attend la section, le mandat attend l’élection');
    const conv = q.personne(q.accessibles()[0].id);
    const avecRemi = q.chance(conv);
    q.invitee = true;
    verifier(q.chance(conv) < avecRemi, 'un camarade invité ne profite pas de la formation de Rémi');
    q.invitee = false;
    q.savoir.renforcer = 1;
    q.suivies.push('renforcer');
    Object.assign(conv, { frein: 'engagement' });
    const pistes = () => q.sceneCarte(conv).suite(['demander']).choix.length;
    verifier(pistes() === 2, 'bien formé, Rémi écarte une fausse piste');
    q.savoir.renforcer = 0;
    verifier(pistes() === 3, 'sans la formation, les trois pistes restent');
    const table = (m) => { const t = new Partie(3); Object.assign(t, { confiance: 80, opinion: 60, interne: 300, externe: 350, caisse: 8000, voix: 55, adherents: 120, tours: 3 }); t.savoir.mandat = m; return t.offre().score; };
    verifier(table(1) > table(0.4) && table(0.4) > table(0), 'à la table, le mandat se sent d’autant plus qu’il est maîtrisé');
    const r = Partie.restaurer(q.exporter());
    verifier(r.suivies.includes('impliquer') && r.savoir.impliquer === q.savoir.impliquer, 'la sauvegarde garde ce que Rémi a appris');
}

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
verifier(ag.titre.startsWith('Assemblée des syndiqué·es') && c.adherents === avantCampagne, 'la campagne de syndicalisation se décide en assemblée');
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
    p.action('elections').suite(['scrutin']).suite(['ensemble']).suite(['ok']).suite(['equipes']);
    laisser(p, 60);
    return p;
};
const partout = voter(Object.fromEntries(ZONES.map((z) => [z.id, 2])));
const coin = voter({ montage: 14 });
verifier(partout.faits.elus > 0 && partout.voix > coin.voix + 10, `présente partout, la CGT fait bien plus de voix (${partout.voix} % contre ${coin.voix} %)`);

// ---------- La démarche : avant, pendant, après ----------
const preparee = () => {
    const p = partieAvecSection(11, 14);
    p.zones = Object.fromEntries(ZONES.map((z) => [z.id, 2]));
    p.confiance = 80;
    p.prochaineDemande = 1e9;
    return p;
};
const etape = (p, id, ...reponses) => {
    let f = p.action('elections').suite([id]);
    for (const r of reponses) f = f.suite(r);
    return f;
};
const vite = preparee();
vite.faits.cahier = ['salaires', 'conditions', 'embauches'];
etape(vite, 'scrutin', ['bureau'], ['ok'], ['equipes']);
laisser(vite, 60);
const methode = preparee();
etape(methode, 'forces', ['montage', 'logistique']);
etape(methode, 'plan', ['reunion']);
etape(methode, 'ag1', ['construire']);
etape(methode, 'besoins');
verifier(!!methode.demarche.tournee && methode.listeActions().find((a) => a.id === 'elections').bloque, 'les tournées prennent du temps : la démarche attend qu’elles finissent');
const reprisee = Partie.restaurer(JSON.parse(JSON.stringify(methode.exporter())));
laisser(reprisee, 40);
verifier(!reprisee.demarche.tournee && reprisee.etapeFaite('besoins') && Object.keys(reprisee.entendus).length > 0, 'les tournées se poursuivent après reprise et font remonter les besoins');
laisser(methode, 40);
verifier(methode.action('elections').choix.find((x) => x.id === 'salaries').bloque, 'pas d’AG des salarié·es sans cahier revendicatif');
etape(methode, 'cahier', ['salaires', 'conditions', 'embauches'], ['syndiques'], ['ok'], ['ensemble']);
etape(methode, 'salaries', ['amener']);
etape(methode, 'pointage', ['pointer']);
verifier(methode.etapesFaites() === 7, `les sept étapes sont faites (${methode.etapesFaites()})`);
etape(methode, 'scrutin', ['equipes']);
laisser(methode, 60);
verifier(methode.voix > vite.voix + 8, `suivre la démarche rapporte des voix (${methode.voix} % contre ${vite.voix} % en allant droit au vote)`);
const bilan = methode.evenement();
verifier(bilan.titre.startsWith('Élections du CSE') && bilan.texte.includes('Toute la démarche'), 'le bilan du scrutin dit ce qui a été fait');
const apres = bilan.suite(['collectif']).suite(['ok']);
verifier(apres.titre === 'AG des syndiqué·es : bilan et perspectives' && apres.choix.length === 4, 'après le vote, une AG décide des perspectives');
apres.suite(['syndicalisation']);
verifier(!!methode.campagne, 'le plan de syndicalisation lance une campagne');
verifier(vite.evenement().texte.includes('Étapes sautées'), 'qui va droit au vote voit les étapes sautées');

// Les autres organisations : une carte chacune au départ, elles grandissent quand la CGT est peu nombreuse
verifier(Object.values(new Partie(3).autres).join() === '1,1,1' && new Partie(3).composition.includes('LC 1 · LPC 1 · FOLA 1'), 'au départ, chaque autre organisation a une carte');
const seule = partieAvecSection(5, 3);
seule.prochaineDemande = 1e9;
laisser(seule, 400);
const adverses = Object.values(seule.autres).reduce((s, n) => s + n, 0);
verifier(adverses > 3, `peu de syndiqué·es à la CGT : elles gagnent des cartes (${adverses})`);
const manoeuvre = seule.evenement('manoeuvre');
verifier(manoeuvre.titre.startsWith('La direction s’arrange avec') && manoeuvre.choix.length === 4, 'et elles manœuvrent avec la direction');
const avantOS = Math.max(...Object.values(seule.autres));
manoeuvre.suite(['rien']);
verifier(Math.max(...Object.values(seule.autres)) >= Math.min(25, avantOS + 1), 'laisser passer les renforce');
seule.rivalPret = false; seule.voix = 40;
verifier(seule.autresListes().reduce((s, t) => s + Number(t.match(/(\d+) %/)[1]), 0) === 60, 'aux élections, les voix restantes vont aux autres listes');

// Cliquer pour se déplacer : on contourne les murs par la porte
const mur = (x, z) => !(x > 4 && x < 6 && (z < 8 || z > 10));
const route = chercherChemin({ x: 0, z: 0 }, { x: 10, z: 0 }, mur);
let ici = { x: 0, z: 0 };
const sansTraverser = route.every((c) => { const ok = enLigne(ici, c, mur); ici = c; return ok; });
verifier(route.length >= 2 && sansTraverser && Math.hypot(ici.x - 10, ici.z) < 0.1, `le chemin passe par la porte (${route.length} points)`);
verifier(chercherChemin({ x: 0, z: 0 }, { x: 3, z: 1 }, mur).length === 1, 'sans obstacle, on va tout droit');
const devant = chercherChemin({ x: 0, z: 0 }, { x: 5, z: 0 }, mur);
verifier(devant.length >= 1 && mur(devant[devant.length - 1].x, devant[devant.length - 1].z), 'cliquer dans un mur mène au plus près, pas dedans');

// ---------- La liste des candidat·es, après le cahier ----------
{
    const cahier = ['salaires', 'conditions', 'embauches'];
    const p = preparee();
    p.entendus = { salaires: 3, conditions: 2, embauches: 1 };
    p.demarche.faites.besoins = 1;
    const vote = p.action('cahier').suite(cahier).suite(['syndiques']);
    verifier(!!p.faits.cahier && !p.etapeFaite('cahier'), 'le cahier voté depuis le menu ne suffit pas : la 2e AG attend la liste');
    const liste = vote.suite(['ok']);
    verifier(liste.titre === 'La liste des candidat·es' && liste.choix.map((x) => x.id).join() === 'ensemble,habitues,bureau', 'et il enchaîne aussitôt sur la liste, sans « plus tard »');
    // Fermée sans y répondre (page rechargée) : la démarche la redemande
    const demarcheFiche = p.action('elections');
    verifier(demarcheFiche.choix.find((x) => x.id === 'salaries').bloque.includes('liste') && demarcheFiche.choix.find((x) => x.id === 'cahier').detail.includes('qui le portera'), 'pas d’AG des salarié·es sans liste');
    const avantCampagne = demarcheFiche.suite(['scrutin']);
    verifier(avantCampagne.titre === 'La liste des candidat·es' && !p.campagneCse, 'ouvrir la campagne sans liste : on la compose d’abord');
    const suite = avantCampagne.suite(['ensemble']).suite(['ok']);
    verifier(p.etapeFaite('cahier') && suite.titre.includes('faire campagne'), 'la liste faite, la campagne s’ouvre');
    const garde = Partie.restaurer(JSON.parse(JSON.stringify(p.exporter())));
    verifier(garde.demarche.liste === 'ensemble', 'la liste est enregistrée');

    const poids = (choix) => { const q = preparee(); q.faits.cahier = cahier.slice(); q.action('elections').suite(['cahier']).suite([choix]); return [q.poidsDemarche(), q.confiance, q.malaise]; };
    const [e, h, b] = ['ensemble', 'habitues', 'bureau'].map(poids);
    verifier(e[0] > h[0] && h[0] > b[0] && e[1] > b[1] && b[2] > e[2], 'une liste construite ensemble rapporte, celle du bureau coûte');
    const voix = (choix) => { const q = preparee(); q.faits.cahier = cahier.slice(); const f = q.action('elections').suite(['scrutin']).suite([choix]).suite(['ok']); f.suite(['equipes']); laisser(q, 60); return q.voix; };
    verifier(voix('ensemble') > voix('bureau'), `et cela se voit dans les urnes (${voix('ensemble')} % contre ${voix('bureau')} %)`);

    const ancienne = (modifier) => { const q = preparee(); q.faits.cahier = cahier.slice(); modifier(q); const d = JSON.parse(JSON.stringify(q.exporter())); delete d.demarche.liste; delete d.travaux; return Partie.restaurer(d); };
    const avant = ancienne(() => {});
    verifier(avant.demarche.liste === null && !avant.etapeFaite('cahier') && avant.travaux.length === 0, 'ancienne sauvegarde avant les élections : la liste reste à faire');
    const enCours = ancienne((q) => { q.campagneCse = { mode: 'equipes', rang: 2, prochain: 3, appui: {}, lignes: [] }; });
    const elue = ancienne((q) => { q.faits.elus = 4; });
    verifier(enCours.etapeFaite('cahier') && elue.etapeFaite('cahier'), 'ancienne sauvegarde en campagne ou élue : rien n’est redemandé');
    const an2 = preparee();
    an2.faits.elus = 4;
    an2.demarche.faites.besoins = 1;
    verifier(!an2.action('cahier').suite(cahier).suite(['syndiques']).suite, 'élections passées : le cahier ne redemande pas de liste');
}

// ---------- Ce que le syndicat mène pendant la campagne, sans rien à choisir ----------
{
    const p = preparee();
    p.faits.cahier = ['salaires', 'conditions', 'embauches'];
    p.demarche.liste = 'ensemble';
    p.action('elections').suite(['scrutin']).suite(['equipes']);
    const dits = [];
    let repris = null;
    for (let s = 0; s < 70; s++) {
        p.avancer(1);
        if (s === 12) repris = Partie.restaurer(JSON.parse(JSON.stringify(p.exporter())));
        dits.push(...p.annonces.splice(0).filter((a) => a.ton === 'syndicat').map((a) => a.texte));
    }
    const ordre = ['PAP', 'Communication', 'Profession de foi', 'Tracts', 'Jour du vote', 'Tract du lendemain'];
    const rangs = ordre.map((mot) => dits.findIndex((t) => t.includes(mot)));
    verifier(rangs.every((r, i) => r >= 0 && (!i || r > rangs[i - 1])), `PAP, communication, profession de foi, tracts, vote, lendemain : dans l’ordre (${dits.length} messages)`);
    verifier(ordre.every((mot) => dits.some((t) => t.includes(mot) && t.includes('en cours')) && dits.some((t) => t.includes(mot) && t.startsWith('✔'))), 'chacun est « en cours », puis fait');
    verifier(!p.travaux.length && repris.travaux.length > 0, 'ces travaux s’achèvent, et sont enregistrés en route');
}

// ---------- « On fait tout ça pour gagner » ----------
{
    const dit = (p) => p.effets.splice(0).filter((e) => e.type === 'refrain').length;
    const p = preparee();
    p.voterSyndiques(0.9);
    verifier(REFRAIN === 'On fait tout ça pour gagner' && dit(p) === 1, 'après une assemblée, Rémi le redit');
    p.voterSyndiques(0.9); p.voterSyndiques(0.1);
    verifier(dit(p) === 1, 'une seule bulle à la fois');
    etape(p, 'plan', ['reunion']);
    const apresEtape = dit(p);
    p.perdreCartes(1);
    verifier(apresEtape === 1 && dit(p) === 1, 'après une étape de la démarche, et dans les coups durs');
    verifier(SLOGANS.includes(`${REFRAIN} !`) && MOTS.includes(`${REFRAIN}.`), 'les syndiqué·es et le cortège le reprennent');
    p.voix = 30;
    verifier(p.ficheApres().texte.includes(REFRAIN) && p.ficheApres().sousTexte.includes('recommence') && p.action('elections').sousTexte.includes('recommence'), 'après le vote et dans la démarche : la boucle se voit');
    p.finir('essoufflement');
    verifier(p.fin.texte.includes(REFRAIN), 'même quand le mouvement s’essouffle');
}

// La vue plan : ce que dit la fiche d’un service, et ce qui clignote
const vuePlan = partieAvecSection(5, 4);
vuePlan.zones = { montage: 3 };
const carte = ficheZone(vuePlan, 'montage', [{ x: -20, z: 80 }], ['Samira']);
verifier(carte.lignes.includes('❗ À voir : Samira'), 'la fiche dit qui est à voir');
verifier(carte.titre === 'Atelier de montage' && carte.lignes[0] === '150 salarié·es' && /CGT : \d+ syndiqué/.test(carte.lignes[1]) && carte.lignes.includes('👔 Un chef est là'), `la fiche d’un service dit qui est là (${carte.lignes.join(' / ')})`);
const totalOS = Object.values(osParZone(vuePlan.graine, { lc: 4, lpc: 2, fola: 1 })).reduce((s, z) => s + z.lc + z.lpc + z.fola, 0);
verifier(totalOS === 7, 'chaque carte des autres organisations est dans un seul service');
const avantSection = new Partie(5);
avantSection.adherents = 2;
avantSection.zones = { montage: 1 };
verifier(zonesAppel(avantSection).has('montage') && !zonesAppel(new Partie(5)).size, 'quand une section devient possible, le service clignote');
verifier(zoneSous({ x: 30, z: 80 }).id === 'logistique' && zoneSous({ x: 0, z: -100 }) === null, 'on sait sur quel service on pointe');

// ---------- Jouer à deux ----------
const deux = () => { const p = new Partie(5), c = new Camarade({ nom: 'Alice', zone: 'maintenance' }); c.arriver(p); return { p, c }; };
{
    const { p, c } = deux();
    const cartes = p.adherents;
    c.arriver(p);
    const reprise = Partie.restaurer(JSON.parse(JSON.stringify(p.exporter())));
    new Camarade({ nom: 'Alice', zone: 'bureaux' }).arriver(reprise);
    verifier(cartes === 2 && p.adherents === 2 && reprise.adherents === 2 && reprise.invites.length === 1 && reprise.invites[0].zone === 'maintenance', 'l’invité·e compte une seule fois, même après reprise');
    verifier(nettoyerNom('  <b>Zoé</b>\n' + 'x'.repeat(50)).length <= 20 && !nettoyerNom('<i>').includes('<') && nettoyerNom('') === 'Camarade', 'le prénom reçu est nettoyé');
}
{
    const { p, c } = deux();
    const qui = p.accessibles()[0].id;
    const chezLui = c.demander(p, { t: 'parler', id: qui });
    const texte = JSON.stringify(chezLui);
    verifier(!texte.includes('suite') && chezLui.fiche.choix.length > 1, 'la fenêtre envoyée ne contient que du texte');
    verifier(c.choisir(p, chezLui.n, ['inconnu']) === null && c.choisir(p, chezLui.n - 1, ['ecouter']) === null && c.choisir(p, chezLui.n, ['ecouter', 'proposer']) === null && !p.personne(qui).ecoute,
        'un choix qui n’est pas dans la fenêtre est ignoré');
    const apres = c.choisir(p, chezLui.n, ['ecouter']);
    verifier(p.personne(qui).ecoute && JSON.stringify(apres).includes('Alice') && !JSON.stringify(apres).includes('Rémi'), 'ce que dit Rémi, c’est l’invité·e qui le dit');
    // L’hôte et l’invité·e abordent la même personne : elle ne compte qu’une fois
    p.rng = Object.assign(() => 0, { lire: p.rng.lire, poser: p.rng.poser });
    const chezHote = p.dialogue(qui);
    chezHote.suite(['proposer']);
    const mobilises = p.mobilises;
    const encore = c.choisir(p, apres.n, ['proposer']);
    verifier(p.mobilises === mobilises && encore.fiche.texte.includes('déjà'), 'la même personne ne rejoint pas deux fois');
    const a = p.sceneCarte(p.personne(qui)), b = p.sceneCarte(p.personne(qui));
    p.personne(qui).frein ||= 'temps';
    p.conclureAdhesion(p.personne(qui), 2, 'x');
    const nb = p.adherents;
    p.conclureAdhesion(p.personne(qui), 2, 'x');
    verifier(a && b && p.adherents === nb, 'ni prendre deux fois sa carte');
}
{
    const { p, c } = deux();
    p.demandesSyndiques.push({ id: 'planning', qui: 'Marie', age: 0 });
    const aHote = p.repondreDemande('planning'), aInvite = c.demander(p, { t: 'demande', id: 'planning' });
    const repondre = (f) => { let s = f.suite(['oui']); if (s.choix.some((x) => x.id === 'oui')) s = s.suite(['oui']); return s; };
    repondre(aHote);
    const confiance = p.confiance, jour = p.jour;
    let r = c.choisir(p, aInvite.n, ['oui']);
    if (r.fiche.choix.some((x) => x.id === 'oui')) r = c.choisir(p, r.n, ['oui']);
    verifier(!p.demandesSyndiques.length && p.confiance === confiance && p.jour === jour, 'une demande ne reçoit qu’une réponse');
}
{
    const { p, c } = deux();
    p.faits.section = true;
    p.zoneVisee = 'bureaux';
    const z = ZONES.find((x) => x.id === 'maintenance');
    const chezHote = p.sujetZone(z), f = c.demander(p, { t: 'service', id: 'maintenance' });
    verifier(f.fiche && p.zoneVisee === 'bureaux', 'l’invité·e visite un service sans déplacer le repère de l’hôte');
    chezHote.suite(['faux1']);
    const confiance = p.confiance;
    const attente = c.demander(p, { t: 'service', id: 'maintenance' });
    verifier(chezHote.suite(['faux1']).titre === 'Déjà fait' && p.confiance === confiance && attente.fiche.texte.includes('Déjà rencontré'), 'un service n’est pas rencontré deux fois de suite');
    const proche = p.accessibles()[0];
    const barre = c.demander(p, { t: 'parler', id: proche.id }, { chefPres: () => true });
    c.choisir(p, barre.n, ['ecart']);
    verifier(c.rendezVous === proche.id && p.rendezVous === null, 'le rendez-vous de l’invité·e reste le sien');
}
{
    // Des parties entières avec un·e camarade qui agit n’importe comment : rien ne casse
    let finies = 0, fausses = 0;
    for (let graine = 1; graine <= 60; graine++) {
        const { p, c } = (() => { const p = new Partie(graine), c = new Camarade({ nom: 'Alice', zone: 'montage' }); c.arriver(p); return { p, c }; })();
        const r = hasard(graine * 13), pioche = (l) => l[Math.floor(r() * l.length)];
        let fiche = null;
        const avancer = p.avancer.bind(p);
        p.avancer = (dt) => {
            avancer(dt);
            if (p.fin || r() > 0.3) return;
            if (fiche?.fiche && !fiche.fiche.fin) {
                const libres = fiche.fiche.choix.filter((x) => !x.bloque).map((x) => x.id);
                fiche = c.choisir(p, fiche.n, [pioche(libres)]);
            } else {
                const t = pioche(['parler', 'demande', 'service']);
                const id = t === 'parler' ? pioche(p.accessibles())?.id : t === 'demande' ? p.demandesSyndiques[0]?.id : pioche(ZONES).id;
                fiche = c.demander(p, { t, id }, { chefPres: () => r() < 0.2 });
            }
            if (p.adherents > p.interne + 1 || new Set(p.cartesNommees).size !== p.cartesNommees.length) fausses++;
        };
        if (jouerSur(p, graine, graine % 2 ? 'patient' : 'hasard')) finies++;
        if (!p.fin) finies--;
    }
    verifier(finies === 60 && !fausses, `60 parties à deux vont au bout, les comptes restent justes (${finies}, ${fausses})`);
}

// ---------- Les dix situations ----------
{
    const korvane = SITUATIONS.filter((s) => s.lieu === 'korvane'), ul = SITUATIONS.filter((s) => s.lieu === 'ul');
    verifier(korvane.length === 5 && ul.length === 5 && new Set(SITUATIONS.map((s) => s.id)).size === 10, 'dix situations : cinq à Korvane, cinq à la permanence');
    const p = new Partie(3);
    p.avancer(200);
    verifier(!p.situation, 'pas de situation tant qu’on est seul à l’atelier');
    Object.assign(p, { niveau: 2, interne: 40, adherents: 10, confiance: 60, prochaineSituation: 1 });
    p.faits.section = true;
    p.prochaineDemande = p.prochainIncident = p.prochainEvenement = p.prochaineReunion = 1e9;
    p.avancer(2);
    const action = p.listeActions().find((a) => a.id === `d:${p.situation?.id}`);
    verifier(!!action && action.urgent && p.retards() === 0, 'une situation arrive dans le menu, en priorité');
    const jouerSituation = (partie, reponses) => {
        let f = partie.action(`d:${partie.situation.id}`);
        for (const r of reponses) f = f.suite([r]);
        return f;
    };
    const avant = { adherents: p.adherents, id: p.situation.id };
    let f = p.action(`d:${p.situation.id}`);
    verifier(f.etape === 1 && f.choix.length === 4 && f.suite(['non']) === null && p.situation.id === avant.id, 'on peut répondre plus tard');
    f = jouerSituation(p, ['oui', 'oui', 'oui']);
    verifier(!p.situation && p.adherents > avant.adherents && !f.lignes && f.sousTexte.includes('Code du travail'), 'bien accompagné : la personne prend sa carte');
    const vues = new Set([avant.id]);
    for (let i = 0; i < 4; i++) {
        p.prochaineSituation = 1;
        p.avancer(2);
        vues.add(p.situation.id);
        const confiance = p.confiance, cartes = p.adherents;
        f = jouerSituation(p, ['esquive', 'esquive', 'esquive']);
        verifier(p.confiance < confiance && p.adherents <= cartes && f.lignes.length === 3, `mal répondu : la confiance baisse, et le jeu dit ce qui aurait aidé (${f.titre})`);
    }
    p.prochaineSituation = 1;
    p.avancer(2);
    verifier(vues.size === 5 && !p.situation, 'chaque situation de Korvane vient une fois');
    const reprise = Partie.restaurer(JSON.parse(JSON.stringify(p.exporter())));
    verifier(reprise.situationsVues.length === 5, 'les situations vues sont gardées');
}

// ---------- Jusqu’à quatre : Rémi et trois camarades ----------
{
    const p = new Partie(5);
    const venir = (nom, zone, occupees = []) => { const c = new Camarade({ nom, zone }); c.arriver(p, new Set(occupees)); return c; };
    const a = venir('Alice', 'montage'), b = venir('Alice', 'bureaux', [a.place]), c = venir('Rémi', 'nuit', [a.place, b.place]);
    verifier(p.invites.length === 3 && p.adherents === 4, 'trois camarades : trois cartes de plus');
    verifier(new Set(['Rémi', a.nom, b.nom, c.nom]).size === 4, `chacun son prénom (${a.nom}, ${b.nom}, ${c.nom})`);
    const d = venir('Dina', 'logistique', [a.place, c.place]);
    verifier(d.place === b.place && p.invites.length === 3 && p.adherents === 4, 'une place libérée se reprend, sans nouvelle carte');
    const retour = venir(c.nom, 'logistique', [a.place, d.place]);
    verifier(retour.place === c.place && retour.zone === 'nuit', 'on retrouve sa place et son service');
    const ancienne = p.exporter();
    ancienne.camarade = { nom: 'Alice', zone: 'maintenance' };
    delete ancienne.invites;
    const relue = Partie.restaurer(JSON.parse(JSON.stringify(ancienne)));
    verifier(relue.invites.length === 1 && relue.invites[0].nom === 'Alice' && !('camarade' in relue), 'une partie à deux déjà enregistrée se reprend');
}
{
    const vote = (n, reponses) => { const s = new Scrutin(Array.from({ length: n }, (_, i) => i), 0); reponses.forEach((oui, i) => s.voter(i + 1, oui)); return s; };
    verifier(majorite(2) === 2 && majorite(3) === 2 && majorite(4) === 3, 'la majorité : plus de la moitié');
    verifier(vote(2, []).issue === null && vote(2, [true]).issue === 'oui' && vote(2, [false]).issue === 'non', 'à deux, il faut les deux');
    verifier(vote(3, [false]).issue === null && vote(3, [false, true]).issue === 'oui' && vote(3, [false, false]).issue === 'non', 'à trois, deux voix suffisent');
    verifier(vote(4, [true]).issue === null && vote(4, [true, true]).issue === 'oui' && vote(4, [false]).issue === null && vote(4, [false, false]).issue === 'non', 'à quatre, il faut trois voix');
    const s = vote(4, [true]);
    s.voter(1, false);
    s.voter(9, true);
    verifier(s.issue === null && s.oui === 2, 'une voix par personne, et seulement les présent·es');
    s.retirer(3);
    verifier(s.issue === 'oui' && s.total === 3, 'un départ recompte les voix');
}

// ---------- À deux : la démocratie ----------
{
    const { p } = deux();
    verifier(seDecideADeux(p, 'section') && !seDecideADeux(p, 'syndiquer') && !seDecideADeux(p, 'tract') && seDecideADeux(p, 's:montage'), 'à deux : les assemblées demandent un accord, le reste non');
    p.niveau = 2;
    verifier(assembleesPossibles(p).includes('section') && tenirAssemblee(p, 'tract') === null && tenirAssemblee(p, 'inconnue') === null, 'seules les assemblées possibles se tiennent');
    let issue;
    suivreAssemblee(p.a_ag(), (f) => { issue = f; }).suite(['non']);
    verifier(issue === undefined || issue === null, 'une assemblée levée ne décide rien');
}
{
    const { p } = deux();
    Object.assign(p, { niveau: 3, interne: 60 });
    Object.assign(p.faits, { section: true, syndicat: true });
    p.zones.maintenance = 20;
    p.aDeux = true;
    const demandes = [];
    let fin, reponse;
    const accord = (question, oui, non) => { demandes.push(question); reponse = { oui, non }; return { titre: 'attente', choix: [] }; };
    let f = suivreAssemblee(p.a_section_service('maintenance'), (x) => { fin = x; }, accord);
    f = f.suite(['ag']);
    verifier(f.titre.includes('qui prend la tête') && f.choix.some((c) => c.label === 'Alice'), 'à deux, on propose qui prend la tête, l’invité·e de son service compris');
    f.suite([f.choix[0].id]);
    verifier(demandes[0].includes('anime la section') && !p.sections.maintenance, 'rien n’est décidé sans l’accord de l’autre');
    const encore = reponse.non();
    verifier(encore.titre.includes('qui prend la tête') && encore.sousTexte.includes('Pas d’accord') && !p.sections.maintenance, 'sans accord, on revient aux noms');
    const alice = encore.choix.find((c) => c.label === 'Alice');
    encore.suite([alice.id]);
    reponse.oui();
    verifier(p.sections.maintenance === 'Alice' && fin?.titre.startsWith('Section'), 'd’accord : la personne proposée anime la section');
    verifier(!('aDeux' in p.exporter()), 'jouer à deux ne s’enregistre pas avec la partie');
}
{
    // Le bureau du syndicat : un poste après l’autre, avec l’accord des deux
    const { p } = deux();
    Object.assign(p, { niveau: 3, interne: 60 });
    p.faits.section = true;
    p.aDeux = true;
    let fin, reponse;
    const demandes = [];
    const accord = (question, oui, non) => { demandes.push(question); reponse = { oui, non }; return { titre: 'attente', choix: [] }; };
    let f = suivreAssemblee(p.a_syndicat(), (x) => { fin = x; }, accord);
    f = f.suite(['consulter']).suite(['ag']).suite(['candidats']);
    verifier(f.titre.includes('secrétaire général') && f.choix.some((c) => c.label === 'Alice') && !p.faits.syndicat, 'à deux, on propose qui devient secrétaire général·e');
    f.suite([f.choix.find((c) => c.label === 'Alice').id]);
    f = reponse.non();
    verifier(f.sousTexte.includes('Pas d’accord') && !p.bureau, 'sans accord, pas de bureau');
    f.suite([f.choix.find((c) => c.label === 'Alice').id]);
    f = reponse.oui();
    verifier(f.titre.includes('politique financière') && !f.choix.some((c) => c.label === 'Alice') && !p.faits.syndicat, 'la politique financière revient à une autre personne');
    f.suite([f.choix.find((c) => c.label === 'Rémi').id]);
    reponse.oui();
    verifier(p.faits.syndicat && p.bureau.sg === 'Alice' && p.bureau.tresorier === 'Rémi' && !!fin && demandes.length === 3, 'le syndicat naît avec le bureau choisi à deux');
}
{
    const p = new Partie(5);
    p.faits.section = true;
    p.interne = 60;
    p.a_syndicat().suite(['consulter']).suite(['ag']).suite(['candidats']);
    verifier(p.faits.syndicat && !!p.bureau.sg && p.bureau.sg !== p.bureau.tresorier, 'seul, le bureau se désigne comme avant');
}
{
    const p = new Partie(5);
    Object.assign(p.faits, { section: true, syndicat: true });
    const f = p.a_section_service('montage').suite(['ag']);
    verifier(f.titre.startsWith('Section') && !!p.sections.montage, 'seul, l’assemblée choisit comme avant');
}

// ---------- La messagerie ----------
{
    const p = new Partie(5);
    p.avancer(0.1);
    verifier(!p.courriers.length, 'seul au départ : pas encore de message');
    p.interne = 30;
    p.adherents = 2;
    p.avancer(0.1);
    verifier(p.courriers.length === 1 && p.courriers[0].de === 'Union locale CGT' && p.courriers[0].objet.startsWith('Bravo') && !p.courriers[0].lu, 'le premier syndiqué : l’union locale félicite');
    for (const n of [5, 10, 20]) { p.adherents = n; p.avancer(0.1); }
    verifier(p.courriers.map((c) => c.id).join() === 'premier,cinq,dix,vingt' && p.courriers[3].texte.includes('assemblée'), 'à 5, 10 et 20, un message ; à 20, le syndicat se décide en assemblée');
    p.faits.syndicat = true;
    p.adherents = 50;
    p.avancer(0.1);
    p.avancer(0.1);
    verifier(p.courriers.slice(4).map((c) => c.id).join() === 'syndicat,cinquante,animer', 'le syndicat grandit : l’union départementale écrit, une seule fois, et l’union locale propose d’animer');
    const boite = p.ficheBoite();
    verifier(boite.choix.length === 8 && boite.suite(['premier']).sousTexte.includes('Union locale') && p.courriers[0].lu && p.ficheBoite().suite(['ok']) === null, 'la messagerie s’ouvre et retient ce qui est lu');
    verifier(Partie.restaurer(p.exporter()).courriers[0].lu, 'les messages lus le restent après reprise');
    const ancienne = p.exporter();
    delete ancienne.courriers;
    verifier(Partie.restaurer(ancienne).courriers.every((c) => c.lu), 'une ancienne sauvegarde ne fait pas pleuvoir les messages');
}

// ---------- Qui vote ----------
{
    const p = new Partie(3);
    Object.assign(p, { interne: 90, adherents: 24, externe: 40, confiance: 60 });
    const voix = (v) => v.pour + v.contre + v.abstention;
    p.faits.section = true;
    const campagne = p.a_syndiquer().suite(['tous']).vote;
    verifier(voix(campagne) === 24 && campagne.qui.includes('24 syndiqué·es'), 'la campagne de syndicalisation : autant de voix que de syndiqué·es');
    const statuts = p.a_syndicat().suite(['consulter']);
    verifier(voix(statuts.suite(['ag']).vote) === 24, 'les statuts du syndicat : les syndiqué·es seuls votent');
    Object.assign(p.zones, { montage: 9 });
    p.faits.syndicat = true;
    p.adherents = 40;
    const section = p.a_section_service('montage').suite(['ag']).vote;
    verifier(voix(section) === p.nombreZone('montage'), 'une section : les syndiqué·es du service');
    const lutte = p.voter(0.7);
    verifier(voix(lutte) === 90 && lutte.qui.includes('salarié·es'), 'une lutte : les salarié·es mobilisé·es de l’entreprise, jamais l’extérieur');
    verifier(p.sympathisants === 50 && p.composition.includes('50 sympathisant·es') && p.composition.includes('En dehors'), 'les sympathisant·es se comptent à part, dedans et dehors');
}

// ---------- Les cotisations et la trésorerie ----------
{
    const p = new Partie(4);
    p.avancer(0.1);
    verifier(p.tresorerie === 0, 'au départ, la trésorerie est vide');
    Object.assign(p, { interne: 40, adherents: 11 });
    p.avancer(0.1);
    verifier(p.tresorerie === 150 && p.caisse === 0, 'chaque nouvelle carte : 15 € à la trésorerie, pas à la caisse de grève');
    p.jour = 31;
    p.avancer(0.1);
    p.avancer(0.1);
    verifier(p.tresorerie === 150 + 11 * 15, 'un mois passe : chaque carte paie à nouveau, une seule fois');
    p.retraites = 2;
    p.jour = 91;
    p.avancer(0.1);
    verifier(p.tresorerie === 315 + 2 * 13 * 15, 'deux mois d’un coup, les retraité·es comprises');
    verifier(p.a_ag().choix.find((c) => c.id === 'virer').bloque.includes('section'), 'pas de versement sans caisse de grève');
    p.faits.section = true;
    Object.assign(p, { adherents: 40, cotisants: 40, confiance: 80 });
    const avant = p.tresorerie;
    const fiche = p.a_ag().suite(['virer']);
    const fin = fiche.suite(['quart']);
    const somme = Math.floor(avant * 0.25);
    verifier(fin.vote.pour + fin.vote.contre + fin.vote.abstention === 40, 'le versement se vote entre syndiqué·es');
    verifier(fin.vote.adopte && p.tresorerie === avant - somme && p.caisse === somme, 'voté, l’argent passe de la trésorerie à la caisse de grève');
    verifier(p.a_ag().suite(['virer']).suite(['non']) === null && p.tresorerie === avant - somme, 'on peut ne rien verser');
    verifier(p.ficheSyndicat().lignes.some((l) => l.nom === 'Trésorerie'), 'la trésorerie se lit dans la fenêtre du syndicat');
    const ancienne = p.exporter();
    delete ancienne.tresorerie;
    verifier(Partie.restaurer(ancienne).tresorerie === 40 * 15, 'une ancienne sauvegarde repart avec une cotisation par carte');
}

// ---------- Le parcours « Renforcer la CGT » ----------
{
    const p = new Partie(6);
    const jouer = (id) => p.ficheRenfort().suite(['jouer']).suite(Array.isArray(id) ? id : [id]);
    const patienter = () => { p.delais.renfort = 0; };
    const ouvert = () => p.ficheRenfort().choix.some((c) => c.id === 'jouer' && !c.bloque);
    p.avancer(0.1);
    verifier(p.boutonRenfort().etat === 'verrou' && p.ficheRenfort().texte.includes('section') && p.ficheRenfort().choix.length === 1, 'le parcours est verrouillé, et dit comment le débloquer');
    p.accepterRenfort();
    verifier(!p.renfort.accepte, 'sans section, rien à accepter');
    Object.assign(p, { niveau: 2, interne: 40, adherents: 8, confiance: 60, zones: { montage: 6, maintenance: 1 } });
    p.faits.section = true;
    p.avancer(0.1);
    verifier(p.courriers.some((c) => c.id === 'renforcer') && p.boutonRenfort().etat === 'invite', 'avec la section, l’union locale le propose par message');
    verifier(p.ficheCourrier('renforcer').suite(['non']) === null && !p.renfort.accepte, '« Plus tard » laisse le cadenas');
    const hub = p.ficheCourrier('renforcer').suite(['accepter']);
    verifier(p.renfort.accepte && hub.titre.includes('1/5') && p.boutonRenfort().texte.includes('1/5'), 'accepter le débloque');
    verifier(p.ficheCourrier('renforcer').choix[0].id === 'ok', 'une fois accepté, le message ne redemande rien');

    let confiance = p.confiance;
    jouer(['montage', 'maintenance']);
    verifier(p.renfort.etape === 0 && p.confiance < confiance && !ouvert(), 'ne regarder que là où l’on est : l’étape reste, et cela se paie');
    patienter();
    jouer(['montage', 'logistique']);
    verifier(p.renfort.etape === 1 && p.renfort.cibles.join() === 'montage,logistique', 'un service où l’on est, un où l’on n’est pas');

    confiance = p.confiance;
    jouer('attendre');
    verifier(p.renfort.etape === 1 && p.confiance < confiance, 'attendre un meilleur moment ne fait venir personne');
    patienter();
    jouer('nous').suite(['proposer']);
    verifier(p.renfort.etape === 2 && !!p.renfort.mission, 'oser demander ouvre la mission');

    p.avancer(0.1);
    verifier(!p.renfort.pret && p.ficheRenfort().texte.includes('0/3'), 'la mission se lit, avec son avancement');
    const reprise = Partie.restaurer(p.exporter());
    verifier(reprise.renfort.etape === 2 && JSON.stringify(reprise.renfort) === JSON.stringify(p.renfort), 'la sauvegarde garde le parcours en cours');
    p.interne = 60;
    p.syndiquer(3);
    p.repartir('bureaux');
    p.suivreRenfort();
    verifier(!p.renfort.pret, 'trois cartes ailleurs que dans les services visés ne suffisent pas');
    p.zones.logistique = 1;
    p.suivreRenfort();
    verifier(p.renfort.pret && p.boutonRenfort().etat === 'pret', 'des cartes là où l’on visait : mission remplie');
    p.ficheRenfort().suite(['valider']);
    verifier(p.renfort.etape === 3 && !p.renfort.pret, 'on fait le point, étape suivante');

    p.demandesSyndiques = [{ id: 'planning', qui: 'Camarade', age: 100, reprochee: true }];
    verifier(p.ficheRenfort().choix[0].bloque?.includes('demandes'), 'd’abord répondre aux demandes en retard');
    p.demandesSyndiques = [];
    let cartes = p.adherents;
    jouer('caisse');
    verifier(p.renfort.etape === 3 && p.adherents === cartes - 1, 'sans accueil, une carte s’en va');
    patienter();
    jouer('accueil').suite(['voir']);
    verifier(p.renfort.etape === 4 && p.retraites === 1, 'accueillir et aller voir : on garde et on regagne');

    cartes = p.adherents;
    const vote = jouer('plan').vote;
    verifier(vote.pour + vote.contre + vote.abstention === cartes, 'le plan se vote entre syndiqué·es');
    for (let i = 0; i < 5 && !p.renfort.objectif; i++) { patienter(); jouer('plan'); }
    verifier(p.renfort.objectif.but > cartes, `le plan voté fixe un objectif (${p.renfort.objectif.but})`);
    p.interne = 200;
    p.syndiquer(p.renfort.objectif.but - p.adherents);
    p.suivreRenfort();
    verifier(p.renfort.pret, 'objectif atteint');
    p.ficheRenfort().suite(['valider']).suite(['bureau']);
    verifier(!p.renfortFini(), 'un résultat caché ne termine rien');
    patienter();
    const avant = { rapport: p.rapport, cartes: p.adherents };
    const fin = p.ficheRenfort().suite(['valider']).suite(['tous']);
    verifier(p.renfortFini() && fin.texte.includes('pour gagner') && p.boutonRenfort().etat === 'fini', 'le faire connaître termine le parcours : on fait tout ça pour gagner');
    verifier(p.rapport > avant.rapport && p.adherents > avant.cartes && p.courriers.some((c) => c.id === 'renforce'), 'à la clé : du rapport de force, des cartes, un message de l’UL');
    cartes = p.adherents;
    p.interne = 200;
    p.jour = p.prochaineCotisation;
    p.encaisser();
    verifier(p.adherents === cartes + 2, 'et chaque mois le plan continue de rapporter');

    const ancienne = new Partie(6);
    ancienne.faits.section = true;
    const donnees = ancienne.exporter();
    delete donnees.renfort;
    const q = Partie.restaurer(donnees);
    q.avancer(0.1);
    verifier(!q.renfort.accepte && q.boutonRenfort().etat === 'invite' && q.courriers.some((c) => c.id === 'renforcer' && !c.lu), 'une ancienne sauvegarde reçoit la proposition et continue');
}

// ---------- Les conversations en scène ----------
{
    const failles = [];
    for (const [qui, s] of Object.entries(SCENES)) {
        if (!s.noeuds[s.ensuite]) failles.push(`${qui} : suite inconnue`);
        for (const [nom, liste] of Object.entries(s.noeuds)) {
            // Les paroles après lesquelles on arrive ici
            const avant = Object.values(s.noeuds).flat().filter((c) => c.vers === nom).map((c) => c.rep);
            if (nom === 'debut') avant.push(s.ouvre);
            for (const c of liste) {
                if (c.vers && !s.noeuds[c.vers]) failles.push(`${qui}/${nom} : « ${c.vers} » n’existe pas`);
                if (c.mot && !avant.some((t) => t.includes(`{${c.mot}|`))) failles.push(`${qui}/${nom} : le mot « ${c.mot} » n’est jamais dit`);
            }
            if (!liste.some((c) => c.id === 'proposer') || !liste.some((c) => c.id === 'partir')) failles.push(`${qui}/${nom} : on ne peut ni proposer ni partir`);
            if (nom !== 'fin' && nom !== 'repart' && liste.filter((c) => !c.mot && c.id !== 'partir').length < 2) failles.push(`${qui}/${nom} : trop peu de réponses sans toucher un mot`);
        }
        for (const c of s.carte ? s.carte.justes.concat(s.carte.fausses) : []) if (c.mot && !s.carte.indice.includes(`{${c.mot}|`)) failles.push(`${qui} : le mot « ${c.mot} » n’est pas dans ce qui retient`);
    }
    verifier(!failles.length, `les scènes se tiennent${failles.length ? ` : ${failles.join(' ; ')}` : ''}`);

    const ids = (f) => f.choix.map((c) => c.id);
    const sansChef = (x) => Object.defineProperty(x, 'sousSurveillance', { get: () => false });
    const p = new Partie(7);
    sansChef(p);
    const debut = p.dialogue('samira');
    verifier(!!debut.scene && debut.scene.pause === 4 && !debut.etape && debut.scene.mots.texto === 'ecouter' && !/[{}|]/.test(debut.texte), 'la conversation s’ouvre en scène, sans bandeau de méthode');
    const ordres = new Set();
    for (let g = 1; g <= 40; g++) ordres.add(ids(new Partie(g).dialogue('samira'))[0]);
    verifier(ordres.size >= 3, 'aucune réponse n’est toujours la première');

    const confiance = p.confiance;
    const suite = debut.suite(['ecouter']);
    verifier(p.personne('samira').ecoute && p.confiance === confiance + 2 && p.entendus.temps === 1 && suite.scene.pause === 3 && suite.scene.humeur === 2, 'écouter compte comme avant, et elle s’ouvre');
    const proposees = [];
    p.aborder = (id, approche, bonus) => { proposees.push([approche, bonus]); return Partie.prototype.aborder.call(p, id, approche, bonus); };
    const fin = suite.suite(['petits']).suite(['aider']).suite(['proposer']);
    delete p.aborder;
    const [approche, bonus] = proposees.at(-1);
    verifier(approche === 'proposer' && bonus > 0 && fin.lignes?.[0].nom === 'Ce qui a ouvert' && fin.scene.ligne === null && fin.scene.pause === null, 'une bonne conversation aide à convaincre, et se relit en deux lignes');

    const q = new Partie(7);
    sansChef(q);
    let f = q.dialogue('bruno');
    verifier(f.scene.dispose === 'sur la réserve', 'Bruno commence sur la réserve');
    f = f.suite(['calme']);
    verifier(f.scene.dispose === 'fermé' && ids(f).includes('ecouter'), 'une maladresse le ferme, et on peut se reprendre');
    f.suite(['partir']);
    const retour = q.dialogue('bruno');
    verifier(q.personne('bruno').vu === 'mal' && retour.texte.startsWith('« Encore toi') && retour.scene.humeur === 0, 'il se souvient de la dernière fois');
    verifier(Partie.restaurer(q.exporter()).personne('bruno').vu === 'mal', 'la sauvegarde garde ce souvenir');

    const chef = new Partie(7);
    Object.defineProperty(chef, 'sousSurveillance', { get: () => true });
    let c = chef.dialogue('bruno').suite(['ecouter']);
    verifier(c.texte.includes('chef d’atelier') && ids(c).sort().join() === 'discret,fort,rdv', 'quand on est peu nombreux, le chef interrompt');
    verifier(c.suite(['discret']).scene.pause === 3, 'puis la conversation reprend');

    let longue = new Partie(7).dialogue('karim');
    for (const id of ['question', 'ecouter', 'droit']) longue = longue.suite([id]);
    verifier(ids(longue).sort().join() === 'annoncer,partir,proposer' && longue.texte.includes('portière'), 'le temps d’une pause : on ne peut pas tout faire');

    const k = new Partie(7);
    Object.assign(k.personne('karim'), { frein: 'greve', ecoute: true });
    k.accueillir(k.personne('karim'), false);
    let carte = k.sceneCarte(k.personne('karim')).suite(['demander']);
    carte = carte.suite(['voix']);
    verifier(carte.texte.includes('assemblée'), 'après le frein vient la question d’après');
    carte = carte.suite(['juste']);
    verifier(k.personne('karim').adherent && !!carte.scene && carte.lignes.length > 0, 'un frein entendu et levé mène à la carte');
    const l = new Partie(7);
    l.accueillir(l.personne('karim'), false);
    const rate = l.sceneCarte(l.personne('karim')).suite(['plaider']).suite(['deviner']);
    verifier(!l.personne('karim').adherent && rate.titre === 'Pas encore' && rate.lignes.some((x) => x.nom === 'Ce qui a fermé'), 'répondre sans demander n’aboutit pas');
    verifier(rate.lignes.some((x) => x.nom === 'La démarche' && /écouter/i.test(x.texte)), 'une conversation qui se ferme rappelle l’approche à adopter');

    // Le frein tiré au sort pour cette partie est celui dont on parle
    const m = new Partie(7);
    Object.assign(m.personne('samira'), { frein: 'engagement', hesite: FREINS.engagement.hesite[0], indice: FREINS.engagement.indice[0] });
    m.accueillir(m.personne('samira'), false);
    let autre = m.sceneCarte(m.personne('samira'));
    const hesitation = autre.texte;
    autre = autre.suite(['demander']);
    const entendu = autre.texte, bonne = autre.choix.find((c) => c.id === 'juste');
    autre = autre.suite(['juste']);
    verifier(hesitation === FREINS.engagement.hesite[0] && entendu === FREINS.engagement.indice[0] && bonne.label.includes('aucun mandat') && autre.texte.includes('bureau'), 'un frein tiré au sort amène ses mots, sa réponse et sa question d’après');

    // Toute la troupe : chacun·e a sa scène, et toute conversation mène quelque part
    const troupe = PERSONNES;
    verifier(troupe.every((x) => SCENES[x.id]) && Object.keys(SCENES).length === troupe.length && troupe.every((x) => !!SCENES[x.id].carte === !!COLLEGUES[x.id]), `les ${troupe.length} personnes à qui parler ont chacune leur scène`);
    const h = hasard(11), perdus = [];
    for (const x of troupe) {
        for (let essai = 0; essai < 60; essai++) {
            const g = new Partie(essai + 1);
            g.niveau = x.niveau;
            const qui = g.personne(x.id);
            qui.ecoute = essai % 3 === 1;
            qui.vu = essai % 5 === 2 ? 'mal' : essai % 5 === 3 ? 'bien' : undefined;
            let fiche = g.dialogue(x.id), pas = 0;
            while (fiche?.suite && ++pas < 30) {
                const offerts = fiche.choix.filter((c) => !c.bloque);
                if (/undefined|\{|\|/.test(`${fiche.texte} ${offerts.map((c) => c.label).join(' ')}`) || offerts.length < 2) perdus.push(`${x.id} : ${fiche.titre} « ${fiche.texte.slice(0, 40)} »`);
                fiche = fiche.suite([offerts[Math.floor(h() * offerts.length)].id]);
            }
            if (pas >= 30) perdus.push(`${x.id} tourne en rond`);
        }
    }
    verifier(!perdus.length, `aucune conversation ne se perd${perdus.length ? ` : ${[...new Set(perdus)].slice(0, 6).join(' ; ')}` : ''}`);

    {
        // Plusieurs freins : on les lève l’un après l’autre, ou on repasse après un tract
        const partout = Array.from({ length: 40 }, (_, i) => new Partie(i + 1).personnes).flat().filter((x) => COLLEGUES[x.id]);
        const tous = (x) => [x.frein, ...x.autres];
        verifier(partout.every((x) => x.niveau > 1 || !x.autres.length) && partout.every((x) => new Set(tous(x)).size === tous(x).length)
            && partout.some((x) => x.autres.length === 1) && partout.some((x) => x.autres.length === 2), 'certains, passé les premiers, ont deux ou trois freins');
        const fr = new Partie(5);
        fr.niveau = 2;
        const el = fr.personne('elodie');
        Object.assign(el, { frein: COLLEGUES.elodie.frein, hesite: '« Hum. »', autres: ['peur', 'temps'], ecoute: true });
        fr.accueillir(el, false);
        let c = fr.sceneCarte(el).suite(['demander']).suite(['juste']).suite(['juste']);
        verifier(el.leve && /ça se sait/.test(c.texte) && c.choix.at(-1).id === 'partir' && c.choix.length === 4, 'après le premier frein, un autre apparaît, et on peut repasser plus tard');
        c = c.suite(['juste']);
        c = c.suite(['partir']);
        verifier(!el.adherent && el.autres.join() === 'temps' && fr.dialogue('elodie') === null && !fr.joignables().includes(el), 'on repasse : pas avant qu’un tract ait tourné');
        const garde = Partie.restaurer(fr.exporter()).personne('elodie');
        verifier(garde.leve && garde.autres.join() === 'temps' && garde.revoir === 'attente', 'la sauvegarde garde ce qui est levé');
        fr.distribuer('general');
        verifier(!el.autres.length && fr.joignables().includes(el), 'le tract fait tomber une hésitation et rouvre la porte');
        c = fr.dialogue('elodie');
        verifier(/lu le tract/.test(c.texte) && c.choix.some((x) => x.id === 'carte'), 'au retour, on ne recommence pas à zéro');
        c.suite(['carte']);
        verifier(el.adherent || el.revoir === 'attente', 'et la carte se propose à nouveau');
    }

    const envoi = ficheAEnvoyer(new Partie(7).dialogue('samira'), 'Alice');
    const apres = new Partie(7).dialogue('samira').suite(['expliquer']);
    const copie = ficheAEnvoyer(apres, 'Alice');
    verifier(envoi.scene.mots.texto === 'ecouter' && envoi.scene.notes === undefined && copie.scene.fil.at(-1).moi && !JSON.stringify(copie).includes('Rémi'), 'le camarade voit la scène, sans la clé des réponses');
}

// ---------- Le cahier part de la consultation, et se vote entre syndiqué·es ----------
{
    const p = preparee();
    const f = p.action('cahier');
    verifier(!f.multiple && f.choix.some((c) => c.id === 'consulter'), 'pas de cahier sans avoir demandé aux collègues');
    verifier(!seDecideADeux(p, 'cahier'), 'à deux, lancer la consultation n’est pas un vote sur le cahier');
    verifier(p.action('elections').choix.find((c) => c.id === 'cahier').bloque?.includes('tournées'), 'la démarche attend aussi les tournées avant le cahier');
    f.suite(['consulter']);
    verifier(!!p.demarche.tournee && p.listeActions().find((a) => a.id === 'cahier').bloque, 'la consultation prend du temps : le cahier attend');
    laisser(p, 40);
    verifier(p.action('cahier').multiple && seDecideADeux(p, 'cahier'), 'les besoins entendus, le cahier s’écrit');
    const cahier = ['salaires', 'conditions', 'embauches'];
    const qui = p.action('cahier').suite(cahier);
    const ids = (x) => x.choix.map((c) => c.id).join();
    verifier(!p.faits.cahier && ids(qui) === 'syndiques,elargir_ag', `avant le syndicat, élargir se décide en AG (${ids(qui)})`);
    p.annonces = [];
    const { vote } = qui.suite(['syndiques']);
    verifier(p.annonces.some((a) => JSON.stringify(a).includes('présenté aux salarié·es')), 'adopté, le cahier est montré aux salarié·es');
    verifier(vote.pour + vote.contre + vote.abstention === p.adherents && vote.qui.includes('personne d’autre'), 'le cahier est la position du syndicat : les syndiqué·es le votent');

    p.faits.cahier = null;
    Object.assign(p.faits, { syndicat: true });
    p.animation.commission = ['Aline', 'Farid'];
    const large = p.action('cahier').suite(cahier);
    verifier(ids(large) === 'syndiques,elargir_ag,elargir_ce,elargir_bureau', `le syndicat créé, la commission exécutive ou le bureau peuvent aussi le décider (${ids(large)})`);
    const ouvert = large.suite(['elargir_bureau']).vote;
    verifier(ouvert.pour + ouvert.contre + ouvert.abstention === p.interne && ouvert.qui.includes('syndiqué·es ou non'), 'vote élargi : tou·tes les mobilisé·es de l’entreprise');
}

// ---------- Les freins de la formation « Renforcer la CGT » ----------
{
    const nouveaux = ['jamais', 'absents', 'connaitre', 'soutien', 'irrealiste', 'loin', 'plustard', 'titulaire'];
    const tires = Object.keys(FREINS).filter((id) => FREINS[id].indice);
    const incomplets = [...new Set([...nouveaux, ...tires])].filter((id) => {
        const f = FREINS[id];
        return !f || !f.nom || !f.devine || !f.argument || !f.hesite?.length || !f.indice?.length
            || RELANCES[id]?.length !== 4 || !RELANCES[id].every(Boolean);
    });
    verifier(!incomplets.length, `chaque frein tiré au sort a ses mots, sa réponse et sa question d’après ${incomplets.join(' ')}`);
    verifier(nouveaux.every((id) => FREINS[id]?.indice?.length === 2) && ['lucas', 'kevin', 'ines'].every((x) => FREINS.titulaire?.sauf?.includes(x)),
        'les freins de la formation ont deux façons de se dire, et « titulaire » épargne les précaires');

    const parties = Array.from({ length: 200 }, (_, i) => new Partie(i + 1));
    const porteurs = (p) => p.personnes.filter((x) => COLLEGUES[x.id] && x.frein === 'concurrence');
    verifier(parties.every((p) => porteurs(p).length === 1 && porteurs(p)[0].niveau === 1 && p.personnes.every((x) => !x.autres.includes('concurrence'))),
        '« pourquoi la CGT ? » se pose à chaque partie, chez un·e collègue de l’atelier, et toujours en deux temps');

    const t = new Partie(1), qui = porteurs(t)[0] || t.personne('samira');
    Object.assign(qui, { ecoute: true });
    t.accueillir(qui, false);
    let c = t.sceneCarte(qui).suite(['demander']).suite(['juste']);
    verifier(/pourquoi la CGT/.test(c.texte) && c.choix.length === 3, 'après « pourquoi se syndiquer ? » vient « pourquoi la CGT ? »');

    // Les réponses proposées à côté : on retrouve de quel frein vient chacune
    const nu = (x) => x.replace(/^«\s*|\s*»$/g, '');
    const deQui = (dis) => Object.keys(FREINS).find((id) => nu(FREINS[id].argument) === nu(dis));
    const obligees = [['absents', 'experience'], ['soutien', 'delegation'], ['plustard', 'temps'], ['loin', 'image']];
    const interdite = (vrai, faux) => faux === 'concurrence' || obligees.some(([a, b]) => (a === vrai && b === faux) || (b === vrai && a === faux)) || !!donnees.tropProches?.(vrai, faux);
    const fautes = new Set();
    for (const vrai of Object.keys(FREINS)) {
        for (let g = 1; g <= 60; g++) {
            const p = new Partie(g), x = p.personne('nadia');
            if (vrai !== COLLEGUES.nadia.frein) {
                Object.assign(x, { frein: vrai, indice: '« … »', autres: [] });
                for (const f of p.pistes(x).fausses) if (interdite(vrai, deQui(f.dis))) fautes.add(`${vrai}/${deQui(f.dis)}`);
            }
            const premier = vrai === 'peur' ? 'cout' : 'peur';
            Object.assign(x, { frein: premier, hesite: '« Hum. »', autres: [vrai], leve: true, ecoute: true });
            for (const choix of p.sceneCarte(x).choix.filter((o) => o.id.startsWith('autre'))) {
                const faux = deQui(choix.label);
                if (interdite(vrai, faux)) fautes.add(`${vrai}/${faux} (second)`);
            }
        }
    }
    verifier(!fautes.size, `aucune fausse piste n’est trop proche du vrai frein ${[...fautes].slice(0, 6).join(' ')}`);

    // Une ancienne sauvegarde : les freins sont retirés au sort, « autres » vient de l’ancien tirage
    const ancienne = JSON.parse(JSON.stringify(new Partie(9).exporter()));
    const futur = new Partie(9).personnes;
    for (const g of ancienne.gens) g.autres = [futur.find((x) => x.id === g.id).frein, 'peur'].filter(Boolean);
    const reprise = Partie.restaurer(ancienne);
    verifier(reprise.personnes.every((x) => !x.autres.includes(x.frein) && !x.autres.includes('concurrence')),
        'après reprise, le frein principal n’est jamais compté deux fois');
}

// ---------- Le parcours « Animer le syndicat », et l’AVS ----------
{
    const creer = (graine) => {
        const p = new Partie(graine);
        Object.assign(p, { niveau: 2, interne: 250, adherents: 40, confiance: 60, zones: { montage: 25, maintenance: 14 } });
        p.faits.section = true;
        return p;
    };
    const syndicat = (p) => { p.faits.syndicat = true; p.bureau = { sg: 'Nadia', tresorier: 'Ali' }; };
    const choisir = (f, ...etapes) => etapes.reduce((x, id) => x.suite([].concat(id)), f);
    const jouer = (p, ...etapes) => { p.delais.animation = 0; return choisir(p.ficheAnimation(), 'jouer', ...etapes); };

    const p = creer(11);
    p.avancer(0.1);
    verifier(p.boutonAnimation().etat === 'verrou' && p.ficheAnimation().texte.includes('syndicat') && p.ficheAnimation().choix.length === 1, 'animer : verrouillé, et dit comment le débloquer');
    p.accepterAnimation();
    verifier(!p.animation.accepte, 'sans syndicat, rien à accepter');
    syndicat(p);
    p.avancer(0.1);
    verifier(p.courriers.some((c) => c.id === 'animer') && p.boutonAnimation().etat === 'invite', 'le syndicat créé, l’union locale propose le parcours');
    verifier(p.ficheCourrier('animer').suite(['non']) === null && !p.animation.accepte, '« Plus tard » laisse le cadenas');
    const hub = p.ficheCourrier('animer').suite(['accepter']);
    verifier(p.animation.accepte && hub.titre.includes('1/4') && p.boutonAnimation().texte.includes('1/4'), 'accepter le débloque');

    // 1. Tout sur la même table
    let confiance = p.confiance;
    const rate1 = jouer(p, 'moi', 'moi', 'moi', 'moi');
    verifier(p.animation.etape === 0 && p.confiance < confiance && rate1.lignes.length === 4, 'tout prendre sur soi : l’étape reste, et cela se paie');
    verifier(p.ficheAnimation().choix[0].bloque?.includes('dans'), 'après une erreur, on rejoue un peu plus tard');
    let cartes = p.adherents;
    jouer(p, 'tres', 'bureau', 'bureau', 'vol');
    verifier(p.animation.etape === 0 && p.adherents === cartes - 1, 'le bureau qui décide de tout : un·e camarade s’en va');
    const election = jouer(p, 'tres', 'ce', 'bureau', 'vol');
    verifier(!!election.multiple && election.choix.some((c) => c.id === 'tres') && election.choix.some((c) => c.id === 'sg'), 'dossiers répartis : reste à élire la commission de contrôle');
    confiance = p.confiance;
    choisir(election, ['tres', 'c0', 'c1']);
    verifier(p.animation.etape === 0 && p.confiance < confiance && !p.animation.controle.length, 'qui tient les comptes ne les contrôle pas');
    const vote1 = jouer(p, 'tres', 'ce', 'bureau', 'tres', ['c0', 'c1', 'c2']).vote;
    verifier(vote1.pour + vote1.contre + vote1.abstention === p.adherents && p.animation.etape === 1, 'la commission de contrôle s’élit entre syndiqué·es');
    verifier(p.animation.controle.length === 3 && !p.animation.controle.includes('Ali') && !p.animation.controle.includes('Nadia')
        && p.ficheSyndicat().lignes.some((l) => l.nom === 'Commission financière de contrôle'), 'elle se lit dans la fiche du syndicat');

    // 2. La direction a déjà son texte
    verifier(p.ficheAnimation().choix[0].bloque?.includes('CSE'), 'négocier attend un·e délégué·e syndical·e');
    p.faits.ds = true;
    cartes = p.adherents;
    jouer(p, 'seul');
    verifier(p.animation.etape === 1 && p.adherents < cartes, 'le DS prépare seul : personne derrière, des cartes partent');
    jouer(p, 'reunir', ['copie', 'grand']);
    verifier(p.animation.etape === 1 && !p.animation.mission, 'sans partir du travail, le dossier ne tient pas');
    jouer(p, 'reunir', ['vecu', 'sante', 'emploi'], 'ds');
    verifier(p.animation.etape === 1 && !p.animation.mission, 'le DS ne dit pas oui à la place des syndiqué·es');
    jouer(p, 'reunir', ['vecu', 'sante', 'emploi'], 'eux');
    verifier(p.animation.mission?.type === 'compte' && p.infos <= 40 && !p.animation.pret, 'après la table, une mission : rendre compte');
    p.avancer(0.1);
    verifier(!p.animation.pret && p.ficheAnimation().texte.includes('80 %'), 'la mission se lit, avec son avancement');
    const reprise = Partie.restaurer(JSON.parse(JSON.stringify(p.exporter())));
    verifier(JSON.stringify(reprise.animation) === JSON.stringify(p.animation), 'la sauvegarde garde le parcours en cours');
    p.action('informer').suite(['mail', 'direct', 'telephone']);
    p.avancer(0.1);
    verifier(p.animation.pret && p.boutonAnimation().etat === 'pret', 'tout le monde est à jour : mission remplie');
    choisir(p.ficheAnimation(), 'valider', 'classer');
    verifier(p.animation.etape === 1, 'un accord classé n’est pas un accord appliqué');
    p.delais.animation = 0;
    choisir(p.ficheAnimation(), 'valider', 'suivre');
    verifier(p.animation.etape === 2 && !p.animation.pret && !p.animation.mission, 'vérifier avec les collègues : étape suivante');

    // 3. « Je ne me représente pas »
    cartes = p.adherents;
    jouer(p, 'habituel');
    verifier(p.animation.etape === 2 && p.adherents < cartes, 'un congrès à 17 h : la nuit n’y est pas');
    jouer(p, 'equipes', 'successeur');
    verifier(p.animation.etape === 2 && p.bureau.sg === 'Nadia', 'un successeur désigné d’avance ne tient pas');
    jouer(p, 'equipes', 'criteres', ['presents', 'orateur', 'mandats']);
    verifier(p.animation.etape === 2, 'de mauvais critères');
    jouer(p, 'equipes', 'criteres', ['services', 'mixte', 'formation'], 'apres');
    verifier(p.animation.etape === 2, 'un désaccord repoussé revient');
    const vote3 = jouer(p, 'equipes', 'criteres', ['services', 'mixte', 'formation'], 'debat').vote;
    verifier(!!vote3 && p.animation.etape === 3 && p.bureau.sg !== 'Nadia' && p.bureau.tresorier === 'Ali', 'le congrès renouvelle la direction');
    verifier(p.ficheSyndicat().lignes.some((l) => l.nom === 'Commission exécutive' && l.texte.includes(p.bureau.sg)), 'la commission exécutive se lit dans la fiche');
    const melange = [];
    for (let g = 1; g <= 40; g++) {
        const c = creer(g);
        syndicat(c);
        Object.assign(c.animation, { accepte: true, etape: 2, controle: c.horsBureau(3) });
        jouer(c, 'equipes', 'criteres', ['services', 'mixte', 'formation'], 'debat');
        if (c.animation.commission.some((n) => c.animation.controle.includes(n))) melange.push(g);
    }
    verifier(!melange.length, 'qui contrôle les comptes n’entre pas dans la direction');

    // 4. Voté, et après ?
    p.tresorerie = 500;
    jouer(p, 'flou');
    verifier(p.animation.etape === 3 && !p.animation.mission, '« développer la CGT » n’est pas un objectif');
    jouer(p, 'mesure', 'tract');
    jouer(p, 'mesure', 'etat', ['moi', 'c0']);
    jouer(p, 'mesure', 'etat', ['c0', 'c1'], 'tout');
    jouer(p, 'mesure', 'etat', ['c0', 'c1'], 'prevu', 'fin');
    verifier(p.animation.etape === 3 && !p.animation.mission && p.tresorerie === 500, 'sans état des lieux, sans nom, sans argent ou sans point : le plan ne part pas');
    jouer(p, 'mesure', 'etat', ['c0', 'c1'], 'prevu', 'mi');
    const m = p.animation.mission;
    verifier(m?.type === 'plan' && p.tresorerie < 500 && m.but === m.depart + 2 && m.depart === 0, 'le plan voté : un service sans CGT, un budget, une mission');
    p.avancer(0.1);
    verifier(!p.animation.pret && p.ficheAnimation().texte.includes('mi-route'), 'la mission demande aussi un point à mi-route');
    p.zones[m.zone] = m.but; p.adherents += 2;
    p.suivreAnimation();
    verifier(!p.animation.pret, 'des cartes sans le point : pas fini');
    choisir(p.ficheAnimation(), 'point', 'attendre');
    verifier(!p.animation.mission.point, 'laisser filer l’imprévu ne l’efface pas');
    p.delais.animation = 0;
    choisir(p.ficheAnimation(), 'point', 'ajuster');
    p.suivreAnimation();
    verifier(p.animation.mission.point && p.animation.pret, 'on ajuste au point prévu : mission remplie');
    const avant = p.rapport;
    const fin = choisir(p.ficheAnimation(), 'valider');
    verifier(p.animationFinie() && fin.texte.includes('On fait tout ça pour gagner') && p.boutonAnimation().etat === 'fini', 'parcours réussi : on fait tout ça pour gagner');
    verifier(p.rapport > avant && p.courriers.some((c) => c.id === 'anime'), 'à la clé : du rapport de force et un message de l’UL');

    // L’AVS, à partir de trente
    const q = creer(12);
    syndicat(q);
    q.adherents = 29;
    q.zones = { montage: 20, maintenance: 8 };
    verifier(q.listeActions().find((a) => a.id === 'avs').bloque.includes('30') && !q.avsDemandee(), 'à 29, pas encore d’AVS');
    q.adherents = 30; q.repartir();
    q.releverCourrier();
    verifier(q.avsDemandee() && q.evenementPret(), 'à 30, la question se pose');
    verifier(assembleeAttendue(q) === 'avs' && assembleesPossibles(q).includes('avs') && seDecideADeux(q, 'avs'), 'à plusieurs, elle se décide ensemble');
    const mois = (x) => { x.jour = x.prochaineCotisation; x.encaisser(); };
    mois(q);
    verifier(q.adherents === 30 && q.annonces.some((a) => a.texte.includes('CoGiTiel')), 'le premier mois sans AVS : une alerte');
    mois(q);
    verifier(q.adherents < 30, 'ensuite, sans suivi, des cartes se perdent');
    q.adherents = 40; q.repartir();
    const f = q.a_avs();
    f.suite(['bureau']);
    verifier(!q.avs, 'désigné·e par le bureau : pas sans les syndiqué·es');
    const elu = q.a_avs().suite(['ag']);
    verifier(!!q.avs && elu.vote.adopte && elu.vote.pour + elu.vote.contre + elu.vote.abstention === 40 && !['Nadia', 'Ali'].includes(q.avs), 'l’AVS est choisi·e en assemblée');
    verifier(q.ficheSyndicat().lignes.some((l) => l.texte.includes(q.avs) && l.texte.includes('CoGiTiel')), 'affiché·e dans la fiche, avec CoGiTiel à jour');
    cartes = q.adherents;
    mois(q);
    verifier(q.adherents === cartes && !q.avsDemandee() && q.listeActions().find((a) => a.id === 'avs').fini, 'avec un·e AVS, les cartes restent');
    const perte = (avs) => { const x = creer(13); syndicat(x); x.avs = avs; x.malaise = 50; x.adherents = 100; x.infos = 0; x.repartir(); x.vivre(); return 100 - x.adherents; };
    verifier(perte('Lina') > 0 && perte('Lina') < perte(null), 'des syndiqué·es suivi·es partent moins');
    const garde = Partie.restaurer(JSON.parse(JSON.stringify(q.exporter())));
    verifier(garde.avs === q.avs, 'la sauvegarde garde l’AVS');

    // Une partie enregistrée avant tout cela
    const vieille = creer(14);
    syndicat(vieille);
    const donnees = vieille.exporter();
    for (const k of ['animation', 'avs', 'avsPropose', 'moisSansAvs']) delete donnees[k];
    const r = Partie.restaurer(donnees);
    r.avancer(0.1);
    verifier(r.avs === null && !r.animation.accepte && r.boutonAnimation().etat === 'invite' && r.courriers.some((c) => c.id === 'animer' && !c.lu), 'une ancienne sauvegarde reçoit la proposition et continue');
}

// ---------- Le cahier arme la lutte : ses revendications vont à la direction ----------
{
    const p = preparee();
    Object.assign(p, { niveau: 5, interne: 400, caisse: 9000, confiance: 90 });
    const bloque = (id) => p.listeActions().find((a) => a.id === id).bloque;
    verifier(!!bloque('debrayage') && !!bloque('reconductible'), 'sans cahier, ni débrayage ni grève reconductible');
    p.faits.cahier = ['salaires', 'conditions', 'embauches'];
    for (const id of ['debrayage', 'piquet', 'reconductible']) {
        p.faits.debrayage = id === 'piquet';
        const f = p.action(id);
        verifier(/Salaires, Embauches, Conditions de travail/.test(f.texte) && /préavis/.test(f.texte), `${id} : les revendications du cahier sont sur la note remise à la direction`);
    }
}

// ---------- Les erreurs et les oublis se paient ----------
{
    // Une réponse qui ferme se raconte dans le service
    const p = new Partie(7);
    const temoin = () => p.chance(p.personne('samira'));
    const avant = temoin();
    let f = p.dialogue('bruno').suite(['calme']);
    verifier(p.echosEnTout() >= 1 && Object.keys(p.erreurs).length === 1 && temoin() < avant, `une réponse qui ferme laisse une trace : les voisin·es se méfient (${avant.toFixed(2)} → ${temoin().toFixed(2)})`);
    f.suite(['partir']);
    const r = Partie.restaurer(p.exporter());
    verifier(r.echosEnTout() === p.echosEnTout() && JSON.stringify(r.erreurs) === JSON.stringify(p.erreurs), 'la sauvegarde garde la trace');
}
{
    // Les tracts : aux syndiqué·es d’abord, aux salarié·es ensuite
    const p = partieAvecSection(5, 6);
    const avant = p.interne;
    p.distribuer('general');
    verifier(p.interne === avant && !!p.tractEnCours && !!p.listeActions().find((a) => a.id === 'tract').bloque, 'le tract est d’abord remis aux syndiqué·es');
    laisser(p, 25);
    verifier(p.interne > avant && !p.tractEnCours, 'un peu plus tard, il arrive aux salarié·es');
    const seul = partieAvecSection(5, 1);
    seul.distribuer('general');
    verifier(!seul.tractEnCours, 'tant que Rémi est seul, il le donne lui-même');
}
{
    // « La prochaine fois, je te parle de l’adhésion » : un point différent, puis la carte
    const p = new Partie(7);
    let f = p.dialogue('karim');
    for (const id of ['question', 'ecouter', 'droit']) f = f.suite([id]);
    verifier(f.choix.some((c) => c.id === 'annoncer'), 'quand la pause finit, on peut annoncer qu’on reparlera de l’adhésion');
    f.suite(['annoncer']);
    const karim = () => p.personne('karim');
    verifier(karim().annonce && !karim().mur, 'on lui laisse le temps');
    laisser(p, 35);
    verifier(karim().mur && p.alertes().some((t) => t.startsWith('✨') && t.includes('Karim')), 'puis la personne est signalée prête à en reparler');
    const retour = p.dialogue('karim');
    verifier(/adhésion/.test(retour.texte) && retour.choix[0].id === 'carte', 'en revenant, on propose directement l’adhésion');
    const carte = retour.suite(['carte']);
    verifier(karim().rejoint && !!carte.scene && !karim().mur, 'la conversation sur la carte s’ouvre');
}
{
    // Ce qu’on laisse tomber coûte des cartes, avec la raison
    const oublieux = partieAvecSection(4, 16);
    Object.assign(oublieux, { interne: 80, prochainEvenement: 1e9, prochaineDemande: 1e9, prochaineSituation: 1e9, prochainIncident: 1e9, prochaineReunion: 1e9 });
    laisser(oublieux, 110);
    verifier(oublieux.alertes().some((t) => t.includes('formé')), 'l’oubli se voit à l’écran avant de coûter');
    const annonces = [];
    for (let t = 0; t < 500; t++) { oublieux.avancer(1); annonces.push(...oublieux.annonces.splice(0).map((a) => a.texte)); }
    verifier(oublieux.adherents < 16 && annonces.some((t) => t.startsWith('📉') && t.includes('formation')) && annonces.some((t) => t.startsWith('📉') && t.includes('on ne voit plus la CGT')),
        `sans formation ni tract ni consultation, des cartes ne reviennent pas (16 → ${oublieux.adherents})`);
    const suivi = partieAvecSection(4, 16);
    Object.assign(suivi, { interne: 80, prochainEvenement: 1e9, prochaineDemande: 1e9, prochaineSituation: 1e9, prochainIncident: 1e9, prochaineReunion: 1e9 });
    for (let t = 0; t < 480; t++) {
        suivi.formes.impliquer = suivi.adherents;
        suivi.infos = 100;
        if (t % 60 === 0) { suivi.tractLe = suivi.horloge; suivi.aConsulte(); }
        suivi.avancer(1);
    }
    verifier(suivi.adherents >= 16, `qui forme, tracte et consulte ne perd personne (${suivi.adherents})`);
}
{
    // Les sympathisant·es : repéré·es par leur nom, accueilli·es chaleureusement
    const p = partieAvecSection(6, 6);
    verifier(p.reperer('debrayage') && p.reperes.length === 1, 'un·e sympathisant·e est repéré·e');
    const action = () => p.listeActions().find((a) => a.id.startsWith('y:'));
    verifier(!!action() && action().nom.includes(p.reperes[0].nom), 'le menu dit qui aller voir');
    let f = p.action(action().id);
    const avant = p.adherents;
    for (let i = 0; i < 3; i++) f = f.suite(['chaud']);
    verifier(p.adherents === avant + 1 && !p.reperes.length && /adhère/.test(f.titre), 'accueilli·e, écouté·e, invité·e : la carte est prise');
    verifier(f.suite(['accueil']).titre === 'Bienvenue', 'et l’adhésion s’accueille');
    p.reperer('tract');
    let froid = p.action(action().id);
    const interne = p.interne;
    for (let i = 0; i < 3; i++) froid = froid.suite(['froid']);
    verifier(p.adherents === avant + 1 && p.interne === interne - 1 && !p.reperes.length && Object.keys(p.erreurs).some((t) => t.includes('bulletin')), 'reçu froidement, on s’éloigne, et le bilan le retient');
    p.reperer('tract');
    laisser(p, 250);
    verifier(Object.keys(p.erreurs).some((t) => t.includes('repéré')), 'personne n’y va : on le perd');
}
{
    // La campagne va d’abord vers les sympathisant·es
    const p = partieAvecSection(3, 10);
    p.interne = 200;
    const avec = p.cartesDeCampagne('montage', 10);
    p.interne = 9;
    const sans = p.cartesDeCampagne('montage', 10);
    verifier(avec === 10 && sans === 4, `sans sympathisant·es, une tournée rapporte bien moins (${avec} contre ${sans})`);
}
{
    // Le bilan reprend ce qui a coûté ; et les mauvaises réponses font perdre des parties
    const p = new Partie(2);
    p.noterErreur('Deviner à sa place ferme la porte.');
    p.noterErreur('Deviner à sa place ferme la porte.');
    p.finir('compromis');
    verifier(p.fin.lecons[0].nom.includes('2 fois') && p.fin.lecons[0].texte.startsWith('Deviner'), 'le bilan dit quoi revoir');
    const perdu = new Partie(2), gagne = new Partie(2);
    perdu.finir('essoufflement');
    gagne.finir('victoire');
    verifier([perdu, p].every((x) => /Recommence et essaie d’autres choix/.test(x.fin.texte)) && !/Recommence/.test(gagne.fin.texte), 'sans victoire, on est invité·e à recommencer autrement');
    // Et l’on dit quelle approche adopter, selon la démarche
    const x = new Partie(7);
    x.dialogue('bruno').suite(['calme']);
    x.noterErreur('Une demande de syndiqué·e est restée sans réponse : elle passe avant le reste.', 'demandes');
    x.finir('compromis');
    const noms = x.fin.lecons.map((l) => l.nom);
    verifier(noms.includes('👉 Écouter') && noms.includes('👉 Répondre') && noms.includes('👉 La démarche') && !noms.includes('👉 Former'),
        `la fin indique l’approche à adopter, pour ce qui a manqué seulement (${noms.filter((n) => n.startsWith('👉')).join(', ')})`);
    let gagnees = 0;
    for (let g = 1; g <= 100; g++) gagnees += simuler(g, { ...PROFILS.patient, maladroit: true }).p.fin?.type === 'victoire' ? 1 : 0;
    verifier(gagnees < 50, `qui répond à côté gagne bien moins souvent (${gagnees} victoires sur 100)`);
}

console.log(echecs ? `\n${echecs} vérification(s) en échec` : '\nTout passe.');
process.exit(echecs ? 1 : 0);
