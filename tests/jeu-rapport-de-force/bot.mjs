// Un joueur automatique pour les tests : trois façons de jouer, « patient », « frontal » et « hasard ».
import { simuler, PROFILS } from '../../jeu-rapport-de-force/js/auto.js';
import { Partie } from '../../jeu-rapport-de-force/js/jeu.js';

export function jouer(graine, style) { return jouerSur(new Partie(graine), graine, style); }
export function jouerSur(partie, graine, style) {
    const parNiveau = {};
    const { p, tours, evenements } = simuler(graine, PROFILS[style], {
        partie,
        observer: (x, etapes, monte) => {
            if (monte) parNiveau[x.niveau] = { etapes, mob: x.mobilises, conf: Math.round(x.confiance), rap: x.rapport, caisse: x.caisse, jour: x.jour };
        }
    });
    return { p, etapes: tours, evts: evenements, parNiveau };
}
