// L'écran du mode automatique : on règle deux Rémi, les parties se jouent seules, on compare.

import { PROFILS, ISSUES, bilanVide, ajouterPartie, moyennes, recit } from './auto.js';
import { PARCOURS } from './parcours.js';

const PARTIES = 100;
const REGLAGES = [
    ['temps', 'Temps avec les collègues', [[1, 'Beaucoup : à chaque occasion'], [4, 'Un peu : une fois sur quatre'], [10, 'Rarement : une fois sur dix']]],
    ['approche', 'Face à un·e collègue', [['ecoute', 'Il écoute d’abord'], ['direct', 'Il propose tout de suite']]],
    ['suivi', 'Demandes et promesses', [[true, 'Il répond et tient parole'], [false, 'Il laisse traîner']]],
    ['collectif', 'Les décisions', [[true, 'Avec les syndiqué·es'], [false, 'Il décide seul']]],
    ['demarche', 'Les élections', [[true, 'Il suit la démarche étape par étape'], [false, 'Il va droit au vote']]],
    ['formeCamarades', 'La formation des camarades', [[true, 'Dès que possible'], [false, 'Le strict minimum']]]
];
const DEPART = [
    { ...PROFILS.patient, formations: [] },
    { ...PROFILS.patient, formations: Object.keys(PARCOURS) }
];

const $ = (id) => document.getElementById(id);
const el = (balise, classe, texte) => {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
};

const profils = DEPART.map((p) => ({ ...p, formations: [...p.formations] }));
let graine = 1, tour = 0;

function dessinerReglages() {
    $('auto-reglages').replaceChildren(...profils.map((profil, i) => {
        const bloc = el('fieldset');
        bloc.append(el('legend', '', `Rémi ${'AB'[i]}`), el('h3', '', 'Ses formations'));
        for (const [id, f] of Object.entries(PARCOURS)) {
            const ligne = el('label'), coche = el('input');
            Object.assign(coche, { type: 'checkbox', checked: profil.formations.includes(id) });
            coche.dataset.stage = `${i}-${id}`;
            // Le parcours commence par « S'impliquer » : le cocher entraîne l'autre
            coche.addEventListener('change', () => {
                const choisies = new Set(profil.formations);
                if (coche.checked) choisies.add(id).add('impliquer');
                else if (id === 'impliquer') choisies.clear();
                else choisies.delete(id);
                profil.formations = Object.keys(PARCOURS).filter((x) => choisies.has(x));
                dessinerReglages();
                $('auto-reglages').querySelector(`[data-stage="${i}-${id}"]`)?.focus();
            });
            ligne.append(coche, el('span', '', f.nom));
            bloc.append(ligne);
        }
        for (const [cle, nom, options] of REGLAGES) {
            const ligne = el('label', 'champ', nom), liste = el('select');
            liste.dataset.reglage = `${i}-${cle}`;
            options.forEach(([valeur, texte], k) => {
                const o = el('option', '', texte);
                o.value = k;
                o.selected = profil[cle] === valeur;
                liste.append(o);
            });
            liste.addEventListener('change', () => { profil[cle] = options[liste.value][0]; });
            ligne.append(liste);
            bloc.append(ligne);
        }
        return bloc;
    }));
}

function tableau(resultats) {
    const table = el('table');
    const ligne = (nom, valeurs, titre = false) => {
        const tr = el('tr');
        tr.append(el('th', '', nom), ...valeurs.map((v) => el(titre ? 'th' : 'td', '', v)));
        table.append(tr);
    };
    ligne('', ['Rémi A', 'Rémi B'], true);
    for (const [id, nom] of Object.entries(ISSUES)) {
        if (id === 'encours' && !resultats.some((r) => r.issues[id])) continue;
        ligne(nom, resultats.map((r) => `${r.issues[id]} %`));
    }
    ligne('Syndiqué·es à la fin', resultats.map((r) => String(r.adherents)));
    ligne('Voix aux élections', resultats.map((r) => `${r.voix} %`));
    ligne('Rapport de force', resultats.map((r) => `${r.rapport} %`));
    ligne('Durée (jours)', resultats.map((r) => String(r.jour)));
    return table;
}

function raconter() {
    const zone = $('auto-recit');
    zone.replaceChildren(el('h3', '', 'Le récit d’une partie'), ...profils.map((profil, i) => {
        const bloc = el('div'), liste = el('ol');
        for (const l of recit(graine, profil)) liste.append(el('li', '', l));
        bloc.append(el('h4', '', `Rémi ${'AB'[i]}`), liste);
        return bloc;
    }));
    const autre = el('button', '', 'Une autre partie');
    autre.type = 'button';
    autre.addEventListener('click', () => { graine++; raconter(); $('auto-recit').querySelector('button')?.focus(); });
    zone.append(autre);
}

// Par petits paquets : l'écran reste vivant pendant le calcul
function lancer() {
    const moi = ++tour, bilans = profils.map(bilanVide), figes = profils.map((p) => ({ ...p, formations: [...p.formations] }));
    let g = 0;
    $('auto-lancer').disabled = true;
    $('auto-resultats').replaceChildren();
    $('auto-recit').replaceChildren();
    const paquet = () => {
        if (moi !== tour) return;
        const debut = performance.now();
        while (g < PARTIES && performance.now() - debut < 60) {
            g++;
            figes.forEach((profil, i) => ajouterPartie(bilans[i], g, profil));
        }
        if (g < PARTIES) {
            $('auto-etat').textContent = `Les parties se jouent… ${g} sur ${PARTIES}`;
            setTimeout(paquet, 0);
            return;
        }
        $('auto-etat').textContent = `${PARTIES} parties jouées pour chaque Rémi.`;
        $('auto-resultats').replaceChildren(tableau(bilans.map(moyennes)));
        $('auto-lancer').disabled = false;
        raconter();
    };
    paquet();
}

function fermer() {
    tour++;
    $('auto').hidden = true;
    $('auto-lancer').disabled = false;
    $('auto-etat').textContent = '';
    $('b-auto').focus();
}

$('b-auto').addEventListener('click', () => {
    $('auto').hidden = false;
    dessinerReglages();
    $('auto-lancer').focus();
});
$('auto-lancer').addEventListener('click', lancer);
$('auto-fermer').addEventListener('click', fermer);
// Ce qu'on tape ici ne doit pas faire marcher le personnage derrière la fenêtre
for (const type of ['keydown', 'keyup']) $('auto').addEventListener(type, (e) => {
    if (type === 'keydown' && e.key === 'Escape') fermer();
    e.stopPropagation();
});
