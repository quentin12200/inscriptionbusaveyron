// Les règles de l'union locale : joue des années entières avec des façons de faire différentes.
import { Union } from '../../jeu-rapport-de-force/js/ul.js';
import { SCENARIO_UD } from '../../jeu-rapport-de-force/js/ud-donnees.js';

let fautes = 0;
const verifier = (vrai, quoi) => { console.log(`${vrai ? '✔' : '✘'} ${quoi}`); if (!vrai) fautes++; };

// Chaque stratégie donne, pour une demande, les options à essayer dans l'ordre
const STRATEGIES = {
    accompagner: () => ['accompagner', 'faire'],
    faire: () => ['faire'],
    laisser: () => [],
    // Comme « accompagner », mais en commençant par la permanence
    implanter: () => ['accompagner', 'faire'],
    hasard: (i) => ((i * 7 + 3) % 3 ? ['accompagner', 'faire'] : ['faire'])
};

function jouer(style, depart = new Union()) {
    const u = depart;
    let i = 0, garde = 0;
    while (!u.fini && garde++ < 20) {
        const demandes = u.demandes();
        if (style === 'implanter') demandes.sort((a, b) => b.permanence - a.permanence);
        for (const d of demandes) {
            for (const option of STRATEGIES[style](i++)) if (u.decider(d.id, option)) break;
            if (u.libres < 0) throw new Error('camarades négatifs');
        }
        u.clore();
    }
    return u;
}

const resume = (u) => `rapport ${u.rapport} %, debout ${u.debout}, nouvelles bases ${u.implantations}, syndiqués ${u.adherents}, ${u.congres().titre}`;
const bilans = Object.fromEntries(Object.keys(STRATEGIES).map((s) => [s, jouer(s)]));
for (const [s, u] of Object.entries(bilans)) console.log(`  ${s.padEnd(12)} ${resume(u)}`);
const { accompagner, faire, laisser, implanter } = bilans;

verifier(accompagner.rapport > faire.rapport && faire.rapport > laisser.rapport, 'accompagner renforce plus que faire à la place, qui renforce plus que laisser');
verifier(accompagner.debout > faire.debout, 'accompagner fait tenir debout plus de syndicats');
verifier(implanter.implantations >= 2 && faire.implantations === 0, 'la CGT entre dans de nouvelles entreprises en accompagnant');
verifier(new Set(Object.values(bilans).map((u) => u.congres().titre)).size === 3, 'les trois fins du congrès sont possibles');

// Plus de demandes que de camarades, chaque semaine
const u = new Union();
let toujours = true;
while (!u.fini) {
    const demandes = u.demandes();
    if (demandes.length * 2 <= u.disponibles) toujours = false;
    for (const d of demandes) if (!u.decider(d.id, 'accompagner')) u.decider(d.id, 'faire');
    u.clore();
}
verifier(toujours, 'chaque semaine, tout accompagner est impossible');

// Le renfort arrive la semaine suivante, jamais en cours de semaine
const r = new Union();
r.decider('ribelle-piquet', 'accompagner');
verifier(r.disponibles === 3 && r.libres === 1, 'un renfort gagné ne sert pas la même semaine');
verifier(!r.decider('tilleuls-liste', 'accompagner') && r.decider('tilleuls-liste', 'faire'), 'sans camarade libre, seul le moins coûteux reste possible');
verifier(!r.decider('tilleuls-liste', 'faire') && !r.decider('hopital-manif', 'faire'), 'on ne répond ni deux fois, ni à une demande pas encore arrivée');
r.clore();
verifier(r.disponibles === 4, 'la semaine suivante, un camarade de plus');

// Reprise : le même état après sauvegarde, en cours de semaine comme à la fin
for (const style of Object.keys(STRATEGIES)) {
    const a = new Union();
    const d = a.demandes()[0];
    for (const option of STRATEGIES[style](0)) if (a.decider(d.id, option)) break;
    const b = Union.restaurer(JSON.parse(JSON.stringify(a.exporter())));
    const fa = jouer(style, a), fb = jouer(style, b);
    const c = Union.restaurer(JSON.parse(JSON.stringify(fa.exporter())));
    if (resume(fa) !== resume(fb) || resume(fa) !== resume(c)) { verifier(false, `reprise différente (${style})`); }
}
verifier(true, 'la reprise d’une sauvegarde redonne le même état');
let refuse = false;
try { Union.restaurer({ journal: [['inconnue', 'faire']] }); } catch { refuse = true; }
verifier(refuse, 'une sauvegarde abîmée est refusée');

// La permanence : les situations sans CSE, une à une
const s = new Union();
const salaire = s.demandes().find((d) => d.id === 'sit-salaire');
verifier(!!salaire && salaire.permanence, 'une situation attend à la permanence la première semaine');
const jouerFiche = (union, id, reponses) => { let f = union.fiche(id); for (const r of reponses) f = f.suite([r]); return f; };
const rapport = s.rapport, libres = s.libres;
const fin = jouerFiche(s, 'sit-salaire', ['oui', 'oui', 'oui']);
verifier(s.choix['sit-salaire'] === 'bien' && s.libres === libres && s.rapport > rapport && fin.sousTexte.includes('L3242-1'), 'bien répondre renforce, sans prendre de camarade');
const mauvais = new Union();
const avant = mauvais.rapport;
jouerFiche(mauvais, 'sit-salaire', ['esquive', 'esquive', 'oui']);
verifier(mauvais.choix['sit-salaire'] === 'mal' && mauvais.rapport < avant, 'mal répondre affaiblit');
verifier(Union.restaurer(JSON.parse(JSON.stringify(s.exporter()))).rapport === s.rapport, 'une situation traitée se reprend à l’identique');
const semaines = new Set();
for (const a = new Union(); !a.fini; a.clore()) for (const d of a.demandes()) if (d.id.startsWith('sit-')) semaines.add(d.id);
verifier(semaines.size === 5, 'les cinq situations de permanence passent dans l’année');

// ---------- L’union départementale : les mêmes règles, un autre territoire ----------
console.log('  Union départementale');
const ud = () => new Union(SCENARIO_UD);
const bilansUD = Object.fromEntries(Object.keys(STRATEGIES).map((s) => [s, jouer(s, ud())]));
// Ici, « implanter » commence par les manques du département
const vers = ud();
while (!vers.fini) {
    const ouManque = (d) => (SCENARIO_UD.demandes.find((x) => x.id === d.id).entreprise ? 1 : 0);
    for (const d of vers.demandes().sort((a, b) => ouManque(b) - ouManque(a))) if (!vers.decider(d.id, 'accompagner')) vers.decider(d.id, 'faire');
    vers.clore();
}
bilansUD.implanter = vers;
for (const [s, x] of Object.entries(bilansUD)) console.log(`  ${s.padEnd(12)} ${resume(x)}`);
verifier(bilansUD.accompagner.rapport > bilansUD.faire.rapport && bilansUD.faire.rapport > bilansUD.laisser.rapport, 'UD : aider à faire renforce plus que faire à la place, qui renforce plus que laisser');
verifier(bilansUD.accompagner.debout > bilansUD.faire.debout, 'UD : accompagner fait tenir debout plus d’unions locales');
verifier(bilansUD.implanter.implantations >= 2 && bilansUD.faire.implantations === 0, 'UD : les manques se comblent en accompagnant');
verifier(new Set(Object.values(bilansUD).map((x) => x.congres().titre)).size === 3, 'UD : les trois fins du congrès sont possibles');
const tout = ud();
let jamais = true;
while (!tout.fini) {
    if (tout.demandes().length * 2 <= tout.disponibles) jamais = false;
    for (const d of tout.demandes()) if (!tout.decider(d.id, 'accompagner')) tout.decider(d.id, 'faire');
    tout.clore();
}
verifier(jamais, 'UD : chaque mois, tout accompagner est impossible');
const ids = SCENARIO_UD.demandes.map((d) => d.id);
verifier(new Set(ids).size === ids.length && SCENARIO_UD.demandes.every((d) => (!d.syndicat || tout.syndicat(d.syndicat)) && (!d.entreprise || tout.entreprises.some((e) => e.id === d.entreprise))), 'UD : chaque demande désigne une union locale ou un manque qui existe');
verifier(Union.restaurer(JSON.parse(JSON.stringify(bilansUD.hasard.exporter())), SCENARIO_UD).rapport === bilansUD.hasard.rapport, 'UD : une partie se reprend à l’identique');
verifier(tout.fiche('congres-ud').sousTexte.includes('ce mois-ci') && /Mois 1|Unions locales/.test(JSON.stringify(ud().clore()) + tout.congres().lignes.map((l) => l.nom)), 'UD : les mots sont ceux du département');

process.exit(fautes ? 1 : 0);
