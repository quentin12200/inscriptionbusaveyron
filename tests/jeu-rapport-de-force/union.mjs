// Les règles de l'union locale : joue des années entières avec des façons de faire différentes.
import { Union } from '../../jeu-rapport-de-force/js/ul.js';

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

process.exit(fautes ? 1 : 0);
