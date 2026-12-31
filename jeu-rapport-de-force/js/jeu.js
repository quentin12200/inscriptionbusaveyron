// Règles de la partie. Aucun accès à l'écran ni à la 3D : ce module peut être
// testé seul. Toutes les fenêtres du jeu sont décrites par des « fiches » :
// { titre, texte, choix: [{ id, label, detail, bloque }], multiple, vote, suite(ids) }

import { SCENES, SCENE } from './scenes.js';
import {
    PROBLEMES, VOISINS, FREINS, COMPETENCES, FORMATIONS, REPONSES_OUI, REPONSES_NON, PERSONNES,
    REVENDICATIONS, CONCERNE, NIVEAUX, ENTREPRISE, EFFECTIF, ZONES, COURRIERS, REFRAIN } from './donnees.js';
import { situation, ENTRE_SITUATIONS } from './situations.js';
import { COLLEGUES } from './collegues.js';
import { VIE, SEUIL_SYNDICAT } from './vie.js';
import { CAMPAGNE, DELAI_RETARD, ATTENDU, laOS, Majuscule } from './campagne.js';
import { PARCOURS, PARCOURS_REGLES } from './parcours.js';
import { DEMARCHE, ETAPES, demarcheVide } from './demarche.js';
import { SUIVI, SYMPATHIES } from './suivi.js';
import { RENFORT, COURRIERS_RENFORT, renfortVide } from './renforcer.js';
import { ANIMER, COURRIERS_ANIMER, animationVide, SEUIL_AVS } from './animer.js';

// Les règles ont été équilibrées pour 180 salarié·es : au-delà, tout ce qui compte
// en nombre de collègues (renforts, seuils, poids) suit la taille de l'entreprise
const ECHELLE = EFFECTIF / 180;
const enNombre = (n) => Math.round(n * ECHELLE);
const PLAFOND_INTERNE = [0, 12, ...[50, 140, 172, 172].map(enNombre)];
const PLAFOND_EXTERNE = 350;
const OBJECTIF_SECTION = 60, OBJECTIF_SERVICES = 150, OBJECTIF_VILLE = 320;
// Sans cartes, pas de masse : chez Korvane on entraîne au plus trois collègues par syndiqué·e, ou à peu près
const ENTRAINES = (adherents) => 30 + 3 * adherents;

export function hasard(graine) {
    let a = graine >>> 0;
    const tirage = function () {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // Pour reprendre une partie sauvegardée là où le hasard en était
    tirage.lire = () => a;
    tirage.poser = (v) => { a = v >>> 0; };
    return tirage;
}

const borne = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

// Probabilité de base qu'un collègue rejoigne, selon son problème et l'approche
const AFFINITES = {
    salaire: { ecouter: 0.45, expliquer: 0.55, action: 0.65, aider: 0.55 },
    horaires: { ecouter: 0.55, expliquer: 0.4, action: 0.55, aider: 0.6 },
    fatigue: { ecouter: 0.6, expliquer: 0.35, action: 0.3, aider: 0.75 },
    precarite: { ecouter: 0.5, expliquer: 0.4, action: 0.15, aider: 0.72 },
    harcelement: { ecouter: 0.65, expliquer: 0.2, action: 0.1, aider: 0.82 },
    represailles: { ecouter: 0.5, expliquer: 0.66, action: 0.08, aider: 0.55 }
};

// Dans quel volet du menu des actions se range chaque action
const GROUPE = {
    promesses: 'convaincre', tract: 'convaincre', syndiquer: 'convaincre', informer: 'convaincre', relais: 'convaincre', collecte: 'convaincre',
    parcours: 'vie', section: 'vie', syndicat: 'vie', avs: 'vie', assemblee: 'vie', formation: 'vie', ag: 'vie', rival: 'vie', bloc: 'vie',
    cahier: 'droits', elections: 'droits', tournee: 'droits', heures: 'droits', rp: 'droits', suivi: 'droits',
    debrayage: 'lutte', piquet: 'lutte', reconductible: 'lutte', blocage: 'lutte', nego: 'lutte',
    ul: 'ville', ud: 'ville', inter: 'ville', manif: 'ville', ulreunion: 'ville', compte: 'ville'
};

// La cotisation moyenne : à l’adhésion, puis chaque mois (30 jours de jeu)
export const COTISATION = 15;
const MOIS = 30;

export class Partie {
    constructor(graine = 1) {
        this.graine = graine;
        this.rng = hasard(graine);
        this.niveau = 1;
        this.jour = 1;
        this.interne = 0;
        this.habitants = 0; // part des renforts extérieurs venue de la population
        this.medias = [];
        this.externe = 0;
        this.confiance = 40;
        this.opinion = 40;
        this.caisse = 0;
        this.adherents = 1; // toi. C'est le cœur du rapport de force
        this.voix = 0;      // score de la liste CGT aux élections du CSE, en %
        this.pression = 0;  // pression patronale en cours (fait baisser le rapport de force)
        this.faits = {
            section: false, cahier: null, elus: 0, ds: false, debrayage: false, piquet: false,
            ul: false, ud: false, inter: false, manif: false, blocage: false, reconductible: false
        };
        this.promesses = [];
        this.stats = { ecoutes: 0, explications: 0, propositions: 0, directes: 0, aides: 0, tenues: 0, votes: 0, rejets: 0 };
        this.delais = {};
        this.horloge = 0;
        this.prochainEvenement = 70;
        this.prochainSpontane = 14;
        this.evenementsVus = new Set();
        this.entendus = {};  // revendications entendues auprès des collègues
        this.remontees = {}; // et qui les a fait remonter
        this.dernierTract = null;
        this.demandesSyndiques = [];
        this.demandesVues = [];
        this.prochaineDemande = 25;
        this.situation = null;       // le problème qu’un·e collègue apporte en ce moment
        this.situationsVues = [];
        this.prochaineSituation = 30;
        this.annonces = [];  // messages courts à afficher
        this.effets = [];    // effets visuels à déclencher (tracts, confettis…)
        this.fin = null;
        this.tours = 0;      // tours de négociation
        this.collectes = 0;
        this.competences = new Set();
        this.bonusNego = 0;
        this.formes = { decouvrir: 0, impliquer: 0, participer: 0, mandat: 0 };
        this.session = null; // formation en cours : les inscrit·es reviennent plus tard
        this.demandes = 0;
        this.savoir = { impliquer: 0, renforcer: 0, campagne: 0, mandat: 0 }; // ce que Rémi maîtrise, de 0 à 1
        this.suivies = [];   // les formations que Rémi a suivies
        this.stage = null;   // Rémi est en formation
        this.invitee = false; // c’est un camarade invité qui parle
        this.infos = 100;    // part des syndiqué·es à jour de l'information
        this.relais = [];    // relais de terrain formés
        this.liens = 0;      // coups de main donnés aux autres syndicats
        this.tournee = [];   // points inspectés pendant la tournée sécurité
        this.tourneeActive = false;
        this.annee = 1;
        this.acquisNego = [];
        this.annonceSyndicat = false;
        this.annonceMajorite = false;
        this.alerteCartes = false;   // on a déjà dit qu’il manque des cartes
        this.cartesNommees = [];     // les collègues connus, dans l’ordre de leur adhésion
        this.retraites = 0;          // section des retraité·es
        this.orientes = 0;           // parti·es, suivi·es par l’union locale
        this.departsEnAttente = null;
        this.justifie = false;       // la direction a entendu nos raisons, pour cette année
        this.zones = {};             // cartes sans visage, par service
        this.zoneVisee = null;
        this.gardes = {};            // services où un chef barre la route : il faut revenir à plusieurs
        this.gardesVus = {};
        this.rendezVous = null;      // un·e collègue attend à l’écart
        this.sections = {};          // services qui ont leur section, et qui l’anime
        this.sectionsProposees = {};
        this.decisions = [];         // ce que les assemblées ont adopté
        this.bureau = null;
        this.syndicatPropose = false;
        this.prochaineAssemblee = 25;
        this.prochaineSection = 50;
        this.invites = [];           // les camarades qui jouent avec nous : { nom, zone }
        this.courriers = [];         // les messages de l’union locale et de l’union départementale
        this.renfort = renfortVide(); // le parcours « Renforcer la CGT »
        this.animation = animationVide(); // le parcours « Animer le syndicat »
        this.avs = null;             // qui anime la vie syndicale (à partir de trente)
        this.avsPropose = false;
        this.moisSansAvs = 0;
        this.tresorerie = 0;         // les cotisations : à part de la caisse de grève
        this.cotisants = 1;          // cartes déjà encaissées (celle de Rémi était payée)
        this.prochaineCotisation = 1 + MOIS;
        this.incident = null;        // un chef s’en prend à quelqu’un
        this.prochainIncident = 45;
        this.prochaineReunion = 80;  // le chef réunit les salarié·es
        this.riposte = false;        // il a marqué des points : repartir tracter
        this.campagne = null;        // syndicalisation décidée en AG, en cours
        this.campagneCse = null;     // campagne des élections, en cours
        this.demarche = demarcheVide(); // avant, pendant, après : les étapes faites
        this.travaux = [];           // ce que le syndicat mène pendant la campagne, et qui s’annonce
        this.bilans = [];            // comptes rendus à présenter
        this.malaise = 0;            // ce que les mauvais choix laissent derrière eux
        this.prochaineVie = 45;
        this.risque = -40;           // la place qu’une autre organisation pourrait prendre
        this.rivalAnnonce = false;
        this.rivalPret = false;
        this.rival = null;
        this.autres = { lc: 1, lpc: 1, fola: 1 }; // les cartes des autres organisations
        this.echos = {};             // ce qui se raconte, service par service, après une mauvaise réponse
        this.erreurs = {};           // les leçons à reprendre, pour le bilan
        this.approches = {};         // … et l’approche que chacune appelle
        this.depuis = {};            // depuis quand durent les oublis
        this.tractLe = 0;
        this.consulteLe = 0;
        this.tractEnCours = null;    // remis aux syndiqué·es, pas encore aux salarié·es
        this.reperes = [];           // les sympathisant·es qu’on sait aller voir
        this.reperesVus = [];
        this.nReperes = 0;
        this.prochainRepere = 50;
        this.prochainOubliDesLangues = 60;
        this.cartesPerdues = 0;
        this.nMaladresses = 0;

        // Chaque collègue a son histoire ; celles des autres entreprises sont dans VOISINS
        this.personnes = PERSONNES.map((p) => ({
            ...p,
            ...(COLLEGUES[p.id] || VOISINS[p.id]),
            lien: 0,
            ecoute: false,
            explique: false,
            aide: false,
            rejoint: false,
            adherent: false,
            attente: 0,
            murit: 0,
            mur: false,
            gaffes: 0
        }));
        this.varierFreins(hasard(graine * 31 + 7));
    }

    // À chaque partie, d'autres hésitations : un hasard à part, pour que la reprise les retrouve
    varierFreins(rng) {
        const piocher = (liste) => liste[Math.floor(rng() * liste.length)];
        const reste = Object.keys(FREINS).filter((id) => FREINS[id].indice);
        const donner = (p, id) => {
            reste.splice(reste.indexOf(id), 1);
            Object.assign(p, { frein: id, hesite: piocher(FREINS[id].hesite), indice: piocher(FREINS[id].indice) });
        };
        // « Pourquoi la CGT ? » se pose à chaque partie, chez un·e collègue de l’atelier
        const comparer = piocher(this.personnes.filter((p) => p.niveau === 1));
        donner(comparer, 'concurrence');
        for (const p of this.personnes) {
            if (p === comparer || p.niveau >= 4 || rng() > 0.65) continue;
            const possibles = reste.filter((id) => {
                const f = FREINS[id];
                return (!f.qui || f.qui.includes(p.id)) && !f.sauf?.includes(p.id);
            });
            if (possibles.length) donner(p, piocher(possibles));
        }
        // Passé les premiers, un frein en cache parfois un ou deux autres
        for (const p of this.personnes) {
            p.autres = [];
            if (p.niveau < 2 || p.niveau >= 4) continue;
            const r = rng(), combien = r < 0.12 ? 2 : r < 0.37 ? 1 : 0;
            const possibles = Object.keys(FREINS).filter((id) => id !== p.frein && id !== 'concurrence'
                && (!FREINS[id].qui || FREINS[id].qui.includes(p.id)) && !FREINS[id].sauf?.includes(p.id));
            while (p.autres.length < combien && possibles.length) p.autres.push(...possibles.splice(Math.floor(rng() * possibles.length), 1));
        }
    }

    // ---------- Sauvegarde ----------

    exporter() {
        const { rng, personnes, evenementsVus, competences, annonces, effets, aDeux, ...reste } = this;
        return {
            ...reste,
            effectif: EFFECTIF,
            hasard: rng.lire(),
            vus: [...evenementsVus],
            acquis: [...competences],
            // Les textes des collègues ne sont pas gardés : seulement où on en est avec chacun
            gens: personnes.map(({ id, lien, ecoute, explique, aide, rejoint, adherent, attente, brusque, vu, autres, leve, revoir, murit, mur, annonce, gaffes, chaud, aRevoir }) => ({ id, lien, ecoute, explique, aide, rejoint, adherent, attente, brusque, vu, autres, leve, revoir, murit, mur, annonce, gaffes, chaud, aRevoir }))
        };
    }

    static restaurer(donnees) {
        const { hasard: etatHasard, vus, acquis, gens, effectif = 180, ...reste } = structuredClone(donnees);
        const p = new Partie(reste.graine);
        Object.assign(p, reste);
        p.rng.poser(etatHasard);
        p.evenementsVus = new Set(vus);
        p.competences = new Set(acquis);
        for (const g of gens) Object.assign(p.personne(g.id) || {}, g);
        // Les freins sont retirés au sort à la reprise : un second frein gardé ne doit pas répéter le premier
        for (const x of p.personnes) if (x.autres) x.autres = x.autres.filter((id) => id !== x.frein && id !== 'concurrence');
        // Parties enregistrées avant que le syndicat soit une décision à part
        if (p.competences.has('syndicat')) p.faits.syndicat = true;
        // … ou quand l'entreprise était plus petite
        if (p.niveau > 1 && effectif !== EFFECTIF) p.interne = Math.round(p.interne * EFFECTIF / effectif);
        // … ou du temps où l’on ne jouait qu’à deux
        if (p.camarade) p.invites = [p.camarade];
        delete p.camarade;
        // … ou d’avant la messagerie : ce qui est passé est déjà lu
        if (!donnees.courriers) { p.releverCourrier(); for (const c of p.courriers) c.lu = true; }
        // … ou d’avant la liste des candidat·es : une campagne lancée ou gagnée l’avait déjà
        if (donnees.demarche?.liste === undefined) p.demarche.liste = p.campagneCse || p.faits.elus ? 'ancienne' : null;
        // … ou d’avant les cotisations : les cartes déjà là ont payé une fois
        if (donnees.tresorerie === undefined) {
            p.tresorerie = p.adherents * COTISATION;
            p.cotisants = p.adherents;
            p.prochaineCotisation = p.jour + MOIS;
        }
        return p;
    }

    tirer(liste) { return liste[Math.floor(this.rng() * liste.length)]; }
    entier(min, max) { return min + Math.floor(this.rng() * (max - min + 1)); }
    melanger(liste) {
        for (let i = liste.length - 1; i > 0; i--) {
            const j = Math.floor(this.rng() * (i + 1));
            [liste[i], liste[j]] = [liste[j], liste[i]];
        }
        return liste;
    }

    // Peu de cartes et pas d’élu·es : on ne parle pas syndicat sous les yeux du chef
    get sousSurveillance() { return !this.faits.elus && this.adherents < SEUIL_SYNDICAT; }

    get consulte() { return this.demarche.faites.besoins !== undefined; } // a-t-on demandé aux collègues cette année ?
    get mobilises() { return this.interne + this.externe; }
    get interpro() { return this.externe - this.habitants; }

    // Qui est dans la rue : utile dès que ça dépasse l'entreprise
    // Dans l’entreprise, les mobilisé·es sans carte sont des sympathisant·es
    get sympathisants() { return Math.max(0, this.interne - this.adherents); }

    get composition() {
        const dedans = `Dans l’entreprise : ${this.adherents} syndiqué·es, ${this.sympathisants} sympathisant·es`;
        const lignes = `${dedans}\nAutres organisations : ${this.effectifsOS()}`;
        return this.externe ? `${lignes}\nEn dehors : ${this.interpro} interpro, ${this.habitants} habitant·es` : lignes;
    }

    get rapport() {
        const f = this.faits;
        // Plus on est de syndiqué·es, plus on pèse : directement, et par les voix aux élections
        let r = 24 * Math.min(1, this.interne / (155 * ECHELLE))
            + 14 * Math.min(1, this.adherents / (120 * ECHELLE))
            + 0.06 * this.voix
            + 4 * Math.min(1, this.formes.impliquer / 40)
            + 12 * Math.min(1, this.externe / 400)
            + 0.13 * this.confiance
            + 0.10 * this.opinion
            + 7 * Math.min(1, this.caisse / 8000);
        r += f.section ? 1 : 0;
        r += f.cahier ? 1 : 0;
        r += f.debrayage ? 2 : 0;
        r += f.piquet ? 2 : 0;
        r += f.ul ? 1 : 0;
        r += f.ud ? 1 : 0;
        r += f.inter ? 4 : 0;
        r += f.manif ? 4 : 0;
        r += f.blocage ? 3 : 0;
        r += f.reconductible ? 3 : 0;
        r += f.syndicat ? 2 : 0;
        r += 0.25 * Object.keys(this.sections).length;
        r += f.cssct ? 2 : 0;
        r += f.compte ? 2 : 0;
        r += (f.heuresElus ? 2 : 0) + (f.heuresCamarade ? 2 : 0);
        r += f.section && this.infos >= 80 ? 1 : 0;
        r += Math.min(2, this.relais.length);
        r += f.rp ? 2 : 0;
        r += this.renfortFini() ? 2 : 0;
        r += this.animationFinie() ? 2 : 0;
        r -= this.riposte ? 3 : 0; // la version du chef court encore
        if (f.section) { const vie = this.vieSyndicale(); r += vie >= 75 ? 2 : (vie < 40 ? -5 : 0); }
        r -= this.rival ? this.rival.audience / 6 : 0;
        r -= this.pression;
        r -= 0.6 * this.passif(); // les erreurs se paient
        return Math.round(borne(r));
    }

    // Jusqu'où la mobilisation peut monter chez Korvane : la taille de la section compte
    get plafondInterne() {
        return this.niveau > 1 ? Math.min(PLAFOND_INTERNE[this.niveau], ENTRAINES(this.adherents)) : PLAFOND_INTERNE[1];
    }

    // Une part des mobilisé·es de l'entreprise décroche
    perdre(part) { this.interne = Math.max(0, this.interne - Math.round(this.interne * part)); }

    annoncer(texte, ton = 'info') { this.annonces.push({ texte, ton }); }

    // « On fait tout ça pour gagner » : Rémi le redit aux moments qui comptent. L’écran en fait une bulle
    refrain() { if (!this.effets.some((e) => e.type === 'refrain')) this.effets.push({ type: 'refrain' }); }

    // Fait varier les jauges en respectant les bornes
    changer({ interne = 0, externe = 0, habitants = 0, confiance = 0, opinion = 0, caisse = 0, pression = 0 }) {
        // À l'atelier on convainc un par un ; ensuite chacun en entraîne selon la taille de la boîte
        if (this.niveau > 1) interne *= ECHELLE;
        if (interne > 0) {
            const voulu = this.interne + Math.round(interne);
            this.interne = Math.max(this.interne, Math.min(voulu, this.plafondInterne));
            if (this.niveau > 1 && voulu > this.plafondInterne && ENTRAINES(this.adherents) < PLAFOND_INTERNE[this.niveau] && !this.alerteCartes) {
                this.alerteCartes = true;
                this.annoncer('Des collègues hésitent encore : pour mobiliser plus, il faut plus de syndiqué·es.', 'patron');
            }
        }
        // Des sympathisant·es s’éloignent ; les syndiqué·es, elles et eux, restent comptés dedans
        else this.interne = Math.max(0, Math.min(this.interne, this.adherents - 1), this.interne + Math.round(interne));
        const avant = this.externe;
        this.externe = borne(avant + Math.round(externe) + Math.round(habitants), 0, PLAFOND_EXTERNE);
        this.habitants = borne(this.habitants + Math.max(0, Math.min(Math.round(habitants), this.externe - avant)), 0, this.externe);
        // Plus une jauge est haute, plus il est difficile de la faire encore monter
        const freine = (gain, niveau) => gain > 0 && niveau > 55 ? gain * Math.max(0.2, (95 - niveau) / 40) : gain;
        // À l'atelier, rien n'est encore joué : la confiance ne tombe pas à zéro
        this.confiance = borne(this.confiance + freine(confiance, this.confiance), this.niveau === 1 ? 14 : 0, 100);
        this.opinion = borne(this.opinion + freine(opinion, this.opinion));
        // La caisse de grève est une compétence de la section : sans section, pas de cagnotte
        this.caisse = Math.max(0, Math.round(this.caisse + (this.faits.section ? caisse : 0)));
        this.pression = borne(this.pression + pression, 0, 20);
    }

    // Des collègues mobilisés prennent leur carte (jamais plus qu'il n'y a de mobilisés)
    // Plus la section grandit, plus elle sait faire de choses
    debloquer() {
        if (!this.faits.section) return [];
        if (this.majorite && this.faits.elus && !this.annonceMajorite) {
            this.annonceMajorite = true;
            this.annoncer('Plus d’un·e salarié·e sur deux a sa carte : vous pouvez négocier au-delà de la loi (menu Actions).', 'bien');
        }
        const nouvelles = COMPETENCES.filter((c) => !c.manuelle && this.adherents >= c.seuil && !this.competences.has(c.id));
        for (const c of nouvelles) {
            this.competences.add(c.id);
            this.annoncer(`🔓 Débloqué : ${c.nom.toLowerCase()}.`, 'bien');
        }
        return nouvelles;
    }

    // Assez de voix ou de cartes pour peser sur un accord
    get pese() { return this.voix >= 50 || this.adherents >= 100; }

    // La moitié de l'entreprise syndiquée
    get majorite() { return this.adherents * 2 >= EFFECTIF; }

    // La liste affichée dans le menu : acquise ou à venir
    competencesEtat() {
        const base = { seuil: 2, nom: 'La section et sa caisse de grève', effet: 'Se réunir, revendiquer, et ouvrir une cagnotte pour tenir.', acquise: !!this.faits.section };
        return [base, ...COMPETENCES.map((c) => ({ ...c, acquise: this.competences.has(c.id) }))];
    }

    syndiquer(nombre) {
        const n = Math.max(0, Math.min(Math.round(nombre), this.interne + 1 - this.adherents));
        this.adherents += n;
        if (n) this.alerteCartes = false;
        this.debloquer();
        return n;
    }

    // Phrase à ajouter au compte rendu d'une lutte qui fait des adhésions
    cartes(nombre) {
        const n = this.confiance >= 40 ? this.syndiquer(this.niveau > 1 ? nombre * ECHELLE : nombre) : 0;
        return n ? ` ${n} collègue(s) prennent leur carte dans la foulée.` : '';
    }

    // ---------- Conversations ----------

    personne(id) { return this.personnes.find((p) => p.id === id); }

    accessibles() {
        return this.personnes.filter((p) => !p.rejoint && p.niveau <= this.niveau);
    }

    // À qui l’on peut parler : ceux-là, et ceux chez qui repasser pour la carte
    joignables() {
        return this.personnes.filter((p) => p.niveau <= this.niveau && (!p.rejoint || ((p.revoir === 'pret' || p.mur) && !p.adherent)));
    }

    // Chances qu’un collègue accepte d’agir : tout dépend de ce qui s’est dit avant la proposition
    chance(p) {
        const A = AFFINITES[p.probleme];
        const faits = [p.ecoute && A.ecouter, p.explique && A.expliquer, p.aide && A.aider].filter(Boolean);
        let c = (faits.length ? Math.max(...faits) + 0.1 * (faits.length - 1) : A.action)
            + (this.confiance - 45) * 0.005
            + p.lien * 0.12
            + 0.1 * this.maitriseEnDirect('impliquer');
        if (p.probleme === 'represailles') c += Math.min(0.2, this.interne / (90 * ECHELLE)) + (this.faits.section ? 0.08 : 0);
        return borne(this.avecMefiance(c, p), 0.04, 0.95);
    }

    // ---------- La conversation, en plusieurs temps : comprendre, puis proposer ----------

    dialogue(id) {
        const p = this.personne(id);
        if (!p) return null;
        // La personne a eu le temps d’y repenser : elle en parle d’elle-même
        if (p.mur && !p.adherent && !(p.attente > 0)) return this.ficheMur(p);
        // Qui nous a rejoint sans prendre sa carte : on repasse quand un tract a tourné
        if (p.rejoint) {
            if (p.revoir !== 'pret' || p.adherent) return null;
            p.gaffes = 0;
            this.murir(p);
            return this.sceneCarte(p);
        }
        if (p.attente > 0) {
            return {
                titre: `${p.nom} — ${p.role}`,
                texte: '« Pas maintenant, je réfléchis. Repasse tout à l’heure. »',
                choix: [{ id: 'ok', label: 'D’accord' }]
            };
        }
        // On y repensera après la discussion, qu’elle se termine bien ou qu’on soit coupé
        p.gaffes = 0;
        this.murir(p);
        // Certaines conversations se jouent en scène, écrite pour la personne
        if (SCENES[p.id]) return this.scene(p);
        return this.fichePersonne(p, p.accroche, `Ce qui pèse : ${PROBLEMES[p.probleme].nom.toLowerCase()}.`);
    }

    fichePersonne(p, texte, sousTexte) {
        if (p.relais) sousTexte = `${sousTexte || ''}\n👥 Voit beaucoup de monde : un relais précieux.`.trim();
        const choix = [];
        if (!p.ecoute) choix.push({ id: 'ecouter', label: '« Toi, s’il y a une chose que tu voudrais changer au travail, ce serait quoi ? »', detail: '1. Écouter : partir de ce que vit la personne.' });
        // On n’explique le droit et on n’aide qu’après avoir compris : d’abord écouter
        if (p.ecoute && !p.explique) choix.push({ id: 'expliquer', label: 'Renseigner sur ses droits', detail: '2. Renseigner : sur ce problème-là, pas en général.' });
        if (p.ecoute && !p.aide && p.niveau < 4) choix.push({ id: 'aider', label: 'L’aider d’abord', detail: 'Un coup de main concret. C’est aussi une promesse à tenir.' });
        choix.push({ id: 'proposer', label: '« C’est à plusieurs, en s’organisant, que ça bougera. Tu en es ? »', detail: p.ecoute ? '3. Proposer : d’abord agir ensemble, puis l’adhésion.' : 'Sans avoir écouté : risqué.' });
        choix.push({ id: 'partir', label: 'Revenir plus tard' });
        return {
            genre: 'dialogue',
            etape: p.niveau < 4 ? (p.ecoute ? (p.explique ? 3 : 2) : 1) : 0,
            titre: `${p.nom} — ${p.role}`,
            texte,
            sousTexte,
            choix,
            suite: ([c]) => c === 'partir' ? null : this.aborder(p.id, c)
        };
    }

    aborder(id, approche, bonus = 0) {
        const p = this.personne(id);
        if (p.rejoint) return this.dejaFait(p);
        if ((approche === 'ecouter' || approche === 'proposer') && !this.invitee) this.pratiquer('impliquer');

        if (approche === 'ecouter') {
            this.stats.ecoutes++;
            p.ecoute = true;
            p.lien = Math.min(1, p.lien + 0.45);
            this.changer({ confiance: 2 });
            const revendication = CONCERNE[p.probleme];
            if (revendication) {
                this.entendus[revendication] = (this.entendus[revendication] || 0) + 1;
                (this.remontees[revendication] ||= []).push(p.nom);
            }
            const echo = p.echo ? `\n\nRémi : « Et d’autres le vivent aussi ? »\n${p.nom} : ${p.echo}` : '';
            return this.fichePersonne(p, p.recit + echo, `${p.infos || ''} Rémi a compris : reste à renseigner, puis proposer.`.trim());
        }
        if (approche === 'expliquer') {
            this.stats.explications++;
            p.explique = true;
            p.lien = Math.min(1, p.lien + 0.25);
            this.changer({ confiance: 1 });
            const texte = p.niveau >= 4
                ? 'Rémi : « Chez nous, on laisse le droit de côté au nom de la compétitivité. Chacun dans sa boîte, on perd. Ensemble, on pèse. »\n\n' + `${p.nom} : « C’est vrai que chez nous, c’est pareil. »`
                : `Rémi : « ${p.droit} »\n\n${p.nom} : ${p.reaction}`;
            return this.fichePersonne(p, texte, 'Connaître son droit ne suffit pas : il reste à proposer d’agir.');
        }
        if (approche === 'aider') {
            this.stats.aides++;
            this.jour += 1;
            p.aide = true;
            p.lien = Math.min(1, p.lien + 0.35);
            this.changer({ confiance: 4 });
            if (!this.promesses.some((x) => x.id === p.id && !x.tenue)) {
                this.promesses.push({ id: p.id, texte: `${p.nom} : ${p.promesse}`, tenue: false, age: 0 });
                this.annoncer(`Promesse faite à ${p.nom}. Pense à la tenir.`, 'promesse');
            }
            return this.fichePersonne(p, `${p.coup}\n\n${p.nom} : « Merci. Je ne pensais pas que quelqu’un prendrait le temps. »`,
                'Il reste à proposer d’agir ensemble.');
        }

        // Proposer d’agir : c’est seulement maintenant qu’on peut rejoindre
        this.stats.propositions++;
        const prepare = p.ecoute || p.explique || p.aide;
        if (!prepare) {
            this.stats.directes++;
            this.noterErreur('Proposer avant d’avoir écouté : c’est trop tôt.');
            // Le bouche-à-oreille ne retient qu’une fois la maladresse envers une même personne
            if (!['salaire', 'horaires'].includes(p.probleme) && !p.brusque) {
                p.brusque = true;
                this.changer({ confiance: -3 });
            }
        }
        if (this.rng() < this.chance(p) + bonus) return this.accueillir(p, !prepare);

        p.attente = 14;
        p.lien = Math.max(0, p.lien - (prepare ? 0 : 0.25));
        return {
            genre: 'dialogue',
            titre: p.nom,
            texte: this.tirer(REPONSES_NON[prepare ? 'prepare' : 'direct']),
            sousTexte: prepare ? 'Ce n’est pas un non définitif. Reviens plus tard : la confiance du groupe compte.'
                : 'Trop vite. Écoute ce que ce collègue vit avant de proposer quoi que ce soit.',
            choix: [{ id: 'ok', label: 'Continuer' }]
        };
    }

    accueillir(p, direct) {
        p.rejoint = true;
        const avant = this.mobilises;
        if (p.niveau >= 4) {
            this.changer({ externe: 16 + this.entier(0, 8) + Math.round(this.opinion / 6), opinion: 3 });
        } else {
            const entourage = this.niveau === 1 ? (this.confiance >= 55 ? 1 : 0)
                : this.niveau === 2 ? 1 + Math.floor(this.confiance / 34)
                    : 2 + Math.floor(this.confiance / 22);
            this.changer({ interne: 1 + entourage });
            // Recruter vite : l’élan entraîne tout de suite quelques personnes de plus
            if (direct) this.changer({ interne: this.niveau === 1 ? 1 : 2 });
        }
        const venus = this.mobilises - avant;
        this.effets.push({ type: 'rejoint', id: p.id });
        const fiche = {
            genre: 'dialogue',
            titre: `${p.nom} rejoint le mouvement`,
            texte: `${p.nom} : ${p.oui || this.tirer(REPONSES_OUI)}`,
            sousTexte: venus > 1 ? `Et ${venus - 1} autre(s) suivent.` : '',
            choix: [{ id: 'ok', label: 'Continuer' }]
        };
        // Agir ensemble n’est pas encore être syndiqué : l’adhésion, ça se propose
        if (p.niveau < 4) {
            p.revoir = 'attente';
            fiche.etape = 3;
            fiche.sousTexte += ' Agir avec vous n’est pas encore être syndiqué.';
            fiche.choix = [
                { id: 'carte', label: 'Lui proposer l’adhésion', detail: 'Ne jamais supposer : la proposer vraiment.' },
                { id: 'ok', label: 'Pas maintenant' }
            ];
            fiche.suite = ([c]) => c === 'carte' ? this.sceneCarte(p) : null;
        }
        return fiche;
    }

    pasEncore(titre, texte, lecon) {
        return this.info(titre, texte, `${lecon} La campagne de syndicalisation permettra d’y revenir.`);
    }

    conclureAdhesion(p, base, nom) {
        if (p.adherent) return this.dejaFait(p);
        // Sans écoute préalable, la même réponse convainc moins
        // Les camarades formé·es aident, à mesure de leur part parmi les syndiqué·es
        const atouts = base - (p.ecoute ? 0 : 0.3) + (this.confiance - 50) * 0.003
            + 0.1 * Math.min(1, this.formes.impliquer / this.adherents)
            + 0.2 * this.maitriseEnDirect('renforcer') + (p.chaud ? 0.3 : 0);
        const chances = this.avecMefiance(atouts, p);
        p.chaud = false;
        if (!this.invitee) this.pratiquer('renforcer');
        // La première adhésion, avec une réponse juste, est acquise : la section peut naître
        const oui = (base > 0.9 && this.adherents < 2) || this.rng() < chances;
        if (oui && this.syndiquer(1)) {
            p.adherent = true;
            p.mur = false;
            p.murit = 0;
            if (!this.cartesNommees.includes(p.id)) this.cartesNommees.push(p.id);
            this.effets.push({ type: 'adhesion' });
            return this.info(`${p.nom} adhère à la CGT`,
                `Ensemble, ils remplissent le bulletin et le RIB, puis Rémi remet la carte.\n\nRémi : « Bienvenue, et merci : c’est toi qui viens nous renforcer. »`,
                `Frein levé : ${nom}. Vous êtes maintenant ${this.adherents} syndiqué·es. Prochaine étape : « S’impliquer dans la CGT ».`);
        }
        return this.info('Pas encore', `${p.nom} : « Je viens avec vous, mais la carte, pas tout de suite. »`,
            'Un premier contact n’est pas toujours une adhésion. La campagne de syndicalisation permettra d’y revenir.');
    }

    listeActions() {
        const f = this.faits;
        const en = this.promesses.filter((p) => !p.tenue).length;
        const retard = this.retards();
        const enCampagne = this.campagne || this.campagneCse ? 'Une campagne est en cours' : null;
        const dAbord = retard ? 'D’abord répondre aux demandes des syndiqué·es' : null;
        // fini : ce qui est fait une fois pour toutes disparaît du menu
        const a = (id, nom, niveau, detail, bloque = null, lieu = null, fini = false) => {
            if (niveau > this.niveau) bloque = `Débloqué au niveau ${niveau}`;
            else if (!bloque && this.delais[id] > 0) bloque = `À nouveau dans ${Math.ceil(this.delais[id])} s`;
            return { id, nom, niveau, detail, bloque, lieu, fini };
        };
        const relais = this.relaisAFormer();
        const demandes = this.demandesSyndiques.map((x) => a(`d:${x.id}`, `📩 ${x.qui} attend une réponse`, 1,
            x.age > DELAI_RETARD ? '⚠️ En retard : sans réponse, la carte sera rendue.' : 'Les demandes des syndiqué·es passent avant le reste.'));
        if (this.situation) {
            const s = situation(this.situation.id);
            demandes.push(a(`d:${s.id}`, `🗣 ${s.qui} veut te parler`, 1, `${s.de} : ${s.titre.toLowerCase()}.`));
        }
        const liste = [
            ...demandes,
            ...this.reperes.map((x) => a(`y:${x.id}`, `🤝 ${x.nom}, sympathisant·e : proposer la carte`, 2,
                `${Majuscule(SYMPATHIES[x.quoi].comment)}. Accueillir chaleureusement, écouter, puis proposer.`,
                x.repos > 0 ? `À revoir dans ${Math.ceil(x.repos)} s` : null)),
            a('parcours', 'Me former', 1, 'Les formations de Rémi, et ce qu’il en maîtrise.', this.stage ? `En formation : « ${PARCOURS[this.stage.id].nom} »` : null),
            a('rival', `Face à ${laOS(this.rival?.org)}`, 2, `Son audience : ${this.rival?.audience} %.`, null, null, !this.rival),
            a('promesses', `Promesses à tenir (${en})`, 1, 'Ce qu’on a promis. La confiance se gagne là.', en ? null : 'Rien en attente'),
            a('tract', 'Tractage', 2, this.riposte ? '⚠️ Le chef a marqué des points : il faut repartir tracter.' : 'D’abord aux syndiqué·es, puis aux salarié·es. Partir de ce qui remonte.',
                this.tractEnCours ? 'Les syndiqué·es le lisent avant de le distribuer' : null),
            a('section', 'Créer la section syndicale', 2, 'Il faut au moins deux syndiqué·es.', f.section ? 'Déjà créée' : (this.adherents < 2 ? 'Il faut au moins 2 syndiqué·es' : null)),
            a('syndiquer', f.section ? 'Campagne de syndicalisation' : 'Proposer la carte autour de toi', 2,
                f.section ? `Votée par les syndiqué·es (${this.adherents}), menée dans chaque service.` : 'Seul, un par un : la vraie campagne viendra avec la section.',
                enCampagne || (f.section ? dAbord : null)),
            a('formation', 'Formation syndicale', 2, `Le parcours CGT, étape par étape. « S’impliquer » : ${this.formes.impliquer} sur ${this.adherents} syndiqué·es.`,
                !f.section ? 'Crée d’abord la section' : (this.session ? 'Une session est en cours' : null)),
            a('informer', 'Informer les syndiqué·es et communiquer', 2, `Courriel, en direct, téléphone ; puis UL, UD, presse, Facebook. À jour : ${this.infos} %.`,
                !f.section ? 'Crée d’abord la section' : (this.infos >= 90 ? 'Tout le monde est à jour' : null)),
            a('relais', 'Former les relais de terrain', 2, `Gardiennage, nettoyage, chariots : ${relais.map((p) => p.nom).join(', ') || 'des métiers qui voient du monde'}.`,
                !f.section ? 'Crée d’abord la section'
                    : !(f.elus || this.adherents >= 10) ? 'Après les élections du CSE, ou à 10 syndiqué·es'
                        : this.session ? 'Une session est en cours'
                            : !relais.length ? 'Rallie d’abord Fatou, Saïd ou Jean-Marc' : null,
                null, this.personnes.every((p) => !p.relais || this.relais.includes(p.id))),
            a('syndicat', 'Créer le syndicat CGT Korvane', 2, 'Statuts, bureau, fédération de la métallurgie.',
                !f.section ? 'Crée d’abord la section' : (this.adherents < SEUIL_SYNDICAT ? `Il faut ${SEUIL_SYNDICAT} syndiqué·es (${this.adherents}/${SEUIL_SYNDICAT})` : null), null, !!f.syndicat),
            a('avs', 'Désigner l’AVS (vie syndicale)', 2, 'Un·e camarade qui accueille, et tient les syndiqué·es à jour dans CoGiTiel.',
                !f.syndicat ? 'Crée d’abord le syndicat' : (this.adherents < SEUIL_AVS ? `À partir de ${SEUIL_AVS} syndiqué·es (${this.adherents}/${SEUIL_AVS})` : null), null, !!this.avs),
            a('tournee', 'Tournée sécurité (CSSCT)', 2, 'Inspecter les postes et faire valoir les 9 principes de prévention.',
                !f.elus ? 'Après les élections du CSE' : (this.tourneeActive ? 'En cours : suis la flèche' : null), null, !!f.cssct),
            a('heures', 'Heures au-delà de la loi', 2, 'Des heures en plus pour nos élu·es, ou pour un·e camarade sans mandat.',
                !this.majorite ? `Quand la moitié des salarié·es sera syndiquée (${this.adherents}/${Math.ceil(EFFECTIF / 2)})` : (!f.elus ? 'Après les élections du CSE' : null), null, !!(f.heuresElus && f.heuresCamarade)),
            a('rp', 'Représentants de proximité', 2, 'Pas obligatoires : ils naissent d’un accord. Quand on pèse, on l’impose à la table.',
                !f.elus ? 'Après les élections du CSE' : (this.pese ? null : `Quand la CGT pèsera : la majorité des voix ou 100 syndiqué·es (${this.voix} % · ${this.adherents})`), null, !!f.rp),
            a('suivi', 'Faire appliquer l’accord', 2, 'Vérifier que ce qui a été signé l’année passée se voit vraiment.',
                null, null, this.annee < 2 || !!f.suivi || !this.acquisNego.length),
            a('bloc', '✊ Faire bloc', 2, 'Un chef s’en prend à un·e collègue : tout le monde sur place.', null, null, !this.incident || this.incident.bloc),
            a('assemblee', 'Assemblée des syndiqué·es', 2, 'Elles et ils proposent, décident et font.', !f.syndicat ? 'Crée d’abord le syndicat' : null),
            a('cahier', 'Cahier revendicatif', 2, this.consulte ? 'Choisir les revendications, puis les faire voter par les syndiqué·es.' : 'D’abord demander aux collègues, service par service.',
                !f.section ? 'Crée d’abord la section' : (f.cahier ? 'Déjà adopté' : (this.demarche.tournee ? 'Les tournées sont en cours' : null))),
            a('elections', 'Élections du CSE : la démarche', 2, `Avant, pendant, après : ${this.etapesFaites()} étapes sur ${ETAPES.length}. Des syndiqué·es dans ${ZONES.length - this.servicesVides().length} services sur ${ZONES.length}.`,
                !f.section ? 'Crée d’abord la section' : (f.elus ? 'Élections passées' : (this.demarche.tournee ? 'Les tournées sont en cours' : enCampagne || dAbord))),
            a('ag', 'Assemblée générale', 2, 'Faire le point, débattre, décider ensemble.', !f.section ? 'Crée d’abord la section' : null),
            a('debrayage', 'Débrayage d’une heure', 3, 'Proposé au vote de l’AG.', !f.cahier ? 'Il faut des revendications' : (f.debrayage ? 'Déjà fait' : null)),
            a('collecte', 'Collecte pour la caisse de grève', 2, 'La cagnotte de la section : la solidarité, c’est ce qui permet de tenir.', !f.section ? 'Débloquée avec la section syndicale' : null),
            a('piquet', 'Piquet de grève', 3, 'Devant l’entrée. Proposé au vote de l’AG.', !f.debrayage ? 'Commence par un débrayage' : (f.piquet ? 'Le piquet tient déjà' : null)),
            a('ul', 'Appeler l’union locale', 4, 'Va à la maison des syndicats, avenue de la République.', f.ul ? 'L’UL est à vos côtés' : null, 'ul'),
            a('ud', 'Appeler l’union départementale', 4, 'Va à l’union départementale, près de la place.', f.ud ? 'L’UD est à vos côtés' : (!f.ul ? 'Passe d’abord par l’UL' : null), 'ud'),
            a('inter', 'Construire l’intersyndicale', 4, 'S’unir avec les autres organisations sur des revendications communes.', f.inter ? 'L’intersyndicale est en place' : (!f.ul ? 'Passe d’abord par l’UL' : null)),
            a('manif', 'Manifestation en ville', 4, 'Partir de l’usine et remonter l’avenue jusqu’à la Mairie.', f.manif ? 'La manif a eu lieu' : (!f.ul ? 'Passe d’abord par l’UL' : null)),
            a('ulreunion', 'Réunion à l’union locale', 4, 'Rencontrer les autres syndicats : se soutenir, demander du renfort.', !f.ul ? 'Appelle d’abord l’UL' : null, 'ul'),
            a('compte', 'Rendre compte à l’UL et à l’UD', 5, 'Raconter la lutte aux autres syndicats : l’UL peut amener du renfort.', !f.ul ? 'Appelle d’abord l’UL' : null, 'ul', !!f.compte),
            a('reconductible', 'Grève reconductible', 5, 'Proposée au vote de l’AG, reconduite chaque jour.', !f.cahier ? 'Il faut des revendications' : (f.reconductible ? 'En cours' : null)),
            a('blocage', 'Blocage des livraisons', 5, 'Très fort, mais juridiquement risqué.', f.blocage ? 'En cours' : null),
            a('nego', 'NAO : la négociation', 5, 'Retrouver la direction au siège (bâtiment des bureaux).', null, 'direction')
        ];
        for (const x of liste) {
            x.groupe = GROUPE[x.id] || 'vie';
            x.urgent = !x.bloque && !x.fini && (x.id.startsWith('d:') || x.id === 'rival' || x.id === 'bloc'
                || x.id === 'promesses' || (x.id === 'tract' && this.riposte) || (x.id === 'informer' && this.infos < 50));
        }
        return liste;
    }

    action(id) {
        const a = this.listeActions().find((x) => x.id === id);
        if (!a || a.bloque) return null;
        if (id.startsWith('y:')) return this.ficheSympathisant(id.slice(2));
        return id.startsWith('d:') ? this.repondreDemande(id.slice(2)) : this['a_' + id]();
    }

    // ---------- Les cotisations ----------
    encaisser() {
        const nouvelles = this.adherents - this.cotisants;
        this.cotisants = this.adherents;
        if (nouvelles > 0) {
            this.tresorerie += nouvelles * COTISATION;
            this.annoncer(`🪙 Cotisation${nouvelles > 1 ? 's' : ''} : +${nouvelles * COTISATION} € à la trésorerie.`, 'bien');
        }
        while (this.jour >= this.prochaineCotisation) {
            const somme = (this.adherents + this.retraites) * COTISATION;
            this.tresorerie += somme;
            this.prochaineCotisation += MOIS;
            this.annoncer(`🪙 Un mois est passé : ${somme} € de cotisations à la trésorerie.`, 'bien');
            this.renfortMensuel();
            this.avsMensuel();
            this.animationMensuel();
        }
    }

    // Verser une part de la trésorerie à la caisse de grève : c’est l’argent des cotisations,
    // ce sont les syndiqué·es qui décident
    ficheVirement() {
        const parts = [['quart', 'Un quart', 0.25, 0.9], ['moitie', 'La moitié', 0.5, 0.75], ['tout', 'Presque tout', 0.9, 0.42]];
        return {
            genre: 'action',
            titre: 'Trésorerie → caisse de grève',
            texte: `La trésorerie a ${this.tresorerie} € de cotisations. Elle fait vivre le syndicat ; la caisse de grève aide à tenir. Combien proposer à l’assemblée ?`,
            choix: parts.map(([id, nom, part]) => ({ id, label: `${nom} : ${Math.floor(this.tresorerie * part)} €`, detail: id === 'tout' ? 'Il ne restera presque rien pour faire vivre le syndicat.' : null }))
                .concat({ id: 'non', label: 'Ne rien verser' }),
            suite: ([c]) => {
                const choisie = parts.find(([id]) => id === c);
                if (!choisie) return null;
                const [, , part, soutien] = choisie;
                const somme = Math.floor(this.tresorerie * part);
                const vote = this.voterSyndiques(soutien + (this.faits.debrayage ? 0.08 : -0.04));
                this.delais.ag = 40;
                this.jour += 1;
                if (!vote.adopte) {
                    this.changer({ confiance: 2 });
                    return { ...this.info('L’assemblée garde la trésorerie', '« On en a besoin pour les tracts, la formation, le local. » La décision est respectée.'), vote };
                }
                this.tresorerie -= somme;
                this.changer({ caisse: somme, confiance: 3 });
                return { ...this.info('Versement voté', `${somme} € passent de la trésorerie à la caisse de grève. Il reste ${this.tresorerie} € au syndicat.`), vote };
            }
        };
    }

    // ---------- La messagerie ----------
    releverCourrier() {
        for (const c of [...COURRIERS, ...COURRIERS_RENFORT, ...COURRIERS_ANIMER]) {
            if (this.courriers.some((x) => x.id === c.id) || !c.quand(this)) continue;
            this.courriers.push({ id: c.id, de: c.de, objet: c.objet, texte: c.texte, jour: this.jour, lu: false });
        }
    }

    ficheCourrier(id) {
        const c = this.courriers.find((x) => x.id === id);
        if (!c) return null;
        c.lu = true;
        const fiche = { genre: 'courrier', titre: c.objet, texte: c.texte, sousTexte: `De : ${c.de} · J${c.jour}`, choix: [{ id: 'ok', label: 'Fermer' }] };
        if (c.id === 'animer') return this.avecInvitationAnimation(fiche);
        return c.id === 'renforcer' ? this.avecInvitation(fiche) : fiche;
    }

    ficheBoite() {
        const liste = [...this.courriers].reverse();
        return {
            genre: 'courrier',
            titre: 'Messagerie',
            texte: liste.length ? '' : 'Aucun message pour le moment. Le premier arrivera avec ton premier syndiqué.',
            choix: liste.map((c) => ({ id: c.id, label: `${c.lu ? '' : '● '}${c.objet}`, detail: `${c.de} · J${c.jour}` })).concat({ id: 'ok', label: 'Fermer' }),
            suite: ([id]) => this.ficheCourrier(id)
        };
    }

    dejaFait(p) {
        return this.info(p.nom, p.adherent ? `${p.nom} a déjà sa carte.` : `${p.nom} est déjà avec vous.`);
    }

    info(titre, texte, sousTexte = '') {
        return { titre, texte, sousTexte, choix: [{ id: 'ok', label: 'Continuer' }] };
    }

    // Vote en assemblée : la proposition peut être rejetée. Une lutte (débrayage, piquet,
    // signature…) se décide avec les salarié·es qui y sont, avec ou sans carte : jamais avec
    // les soutiens extérieurs
    voter(soutien) {
        return this.depouiller(soutien, this.interne, `les ${this.interne} salarié·es mobilisé·es, syndiqué·es ou non`);
    }

    // La vie du syndicat (statuts, campagnes, sections) : autant de voix que de cartes, pas plus
    voterSyndiques(soutien, votants = this.adherents) {
        return this.depouiller(soutien, votants, `les ${votants} syndiqué·es, et personne d’autre`);
    }

    depouiller(soutien, votants, qui) {
        const abstention = 0.06 + this.rng() * 0.1;
        const part = borne(soutien + (this.rng() - 0.5) * 0.14, 0.06, 0.94);
        const exprimes = votants - Math.round(votants * abstention);
        const pour = Math.round(exprimes * part);
        const vote = { pour, contre: exprimes - pour, abstention: votants - exprimes, qui };
        vote.adopte = vote.pour > vote.contre;
        this.stats.votes++;
        if (!vote.adopte) this.stats.rejets++;
        this.refrain(); // après chaque assemblée, gagnée ou non
        return vote;
    }

    a_promesses() {
        const attente = this.promesses.filter((p) => !p.tenue);
        return {
            titre: 'Promesses à tenir',
            texte: 'On ne gagne pas la confiance avec des mots. Quelle promesse tiens-tu maintenant ?',
            choix: attente.map((p) => ({ id: p.id, label: p.texte, detail: 'Promesse faite.' })).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([id]) => {
                const p = attente.find((x) => x.id === id);
                if (!p) return null;
                p.tenue = true;
                this.stats.tenues++;
                this.jour += 1;
                this.delais.promesses = 6;
                const venus = this.niveau === 1 ? this.entier(1, 2) : this.entier(2, 4 + this.niveau);
                const avant = this.interne;
                this.changer({ confiance: 8, opinion: 1, interne: venus });
                const carte = this.niveau >= 2 && this.syndiquer(1) ? ' Un collègue prend sa carte.' : '';
                return this.info('Promesse tenue', `Ça se sait vite dans la boîte.${carte}`,
                    this.interne > avant ? `${this.interne - avant} collègue(s) viennent d’eux-mêmes.` : 'La confiance monte.');
            }
        };
    }

    a_section() {
        this.faits.section = true;
        this.changer({ confiance: 6 });
        this.effets.push({ type: 'section' });
        this.refrain();
        this.annoncer('🔓 Débloqué : la caisse de grève.', 'bien');
        const aussi = this.debloquer().map((c) => `\n🔓 ${c.nom} : ${c.effet}`).join('');
        return this.info('La section syndicale CGT est créée',
            `Vous êtes ${this.adherents} syndiqué·es. La section a un local, un panneau d’affichage et des réunions régulières.\n\n🔓 Nouvelle compétence : la caisse de grève. La section peut maintenant ouvrir une cagnotte et lancer des collectes, pour tenir quand on débraie.${aussi}`,
            'Les décisions se prennent à plusieurs, pas dans la tête d’une seule personne.');
    }

    // ---------- Formation syndicale ----------

    places(id) {
        const salle = id === 'participer' ? 3 : 5;
        return this.competences.has('formation') ? salle * 2 : salle;
    }

    // Qui peut suivre quelle étape : on avance dans le parcours, dans l’ordre
    aFormer(id) {
        const f = this.formes;
        return Math.max(0, {
            decouvrir: this.interne + 1 - this.adherents - f.decouvrir,
            impliquer: this.adherents - f.impliquer,
            participer: f.impliquer - f.participer,
            mandat: this.faits.elus - f.mandat
        }[id]);
    }

    a_formation() {
        const ids = Object.keys(FORMATIONS);
        const manque = { decouvrir: 'Mobilise d’abord de nouveaux collègues', impliquer: 'Tous les syndiqué·es l’ont suivie', participer: 'D’abord « S’impliquer »', mandat: this.faits.elus ? 'Les élu·es sont formé·es' : 'Après les élections du CSE' };
        return {
            genre: 'action',
            titre: 'Formation syndicale',
            texte: 'Qui part en formation ?',
            sousTexte: 'Congé de formation : 12 jours par an, salaire maintenu, demande à déposer au moins 30 jours avant (ici, le temps est accéléré).',
            choix: ids.map((id) => ({
                id,
                label: `« ${FORMATIONS[id].nom} »${this.formes[id] ? ` · ✓ ${this.formes[id]}` : ''}`,
                detail: `${FORMATIONS[id].effet}. ${Math.min(this.aFormer(id), this.places(id) * (id === 'decouvrir' ? 2 : 1))} inscrit·e(s), ${FORMATIONS[id].duree}.`,
                bloque: this.aFormer(id) ? null : manque[id]
            })).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => c === 'non' ? null : this.inscrire(c)
        };
    }

    inscrire(id) {
        const n = Math.min(this.aFormer(id), this.places(id) * (id === 'decouvrir' ? 2 : 1));
        const nom = FORMATIONS[id].nom;
        // Deux heures autour d’une table : pas besoin de congé
        if (id === 'decouvrir') {
            this.formes.decouvrir += n;
            this.delais.formation = 20;
            this.jour += 1;
            return this.info(nom, `${n} collègue(s) suivent « ${nom} » un midi.${this.cartes(Math.max(1, Math.round(n * 0.08)))}`);
        }
        this.demandes++;
        if (this.demandes !== 2) return this.depart(id, n);
        // La direction tente sa chance une fois
        return {
            genre: 'patron',
            titre: 'Congé refusé',
            texte: '« Ce n’est vraiment pas le moment. La production d’abord. »',
            sousTexte: 'La direction ne peut refuser qu’après un avis conforme du CSE, si l’absence risque de nuire à la production.',
            choix: [
                { id: 'regle', label: 'Rappeler la règle par écrit', detail: 'Le droit à la formation s’exerce.' },
                { id: 'reporter', label: 'Laisser tomber pour cette fois' }
            ],
            suite: ([c]) => {
                if (c === 'regle') {
                    this.changer({ confiance: 3 });
                    return this.depart(id, n);
                }
                this.changer({ confiance: -4 });
                this.delais.formation = 12;
                return this.info('Formation reportée', 'Les inscrit·es sont déçu·es : un droit qu’on n’exerce pas finit par s’oublier.');
            }
        };
    }

    depart(id, n) {
        this.session = { id, n, reste: 24 };
        return this.info('Demande déposée', `${n} camarade(s) partent en formation « ${FORMATIONS[id].nom} ».`, 'Ils reviennent bientôt. Pendant ce temps, la lutte continue.');
    }

    retourDeFormation() {
        const { id, n, ids } = this.session;
        this.session = null;
        if (id === 'relais') return this.retourDesRelais(ids);
        this.formes[id] += n;
        this.annoncer(`🎓 ${n} camarade(s) reviennent de « ${FORMATIONS[id].nom} ».`, 'bien');
    }

    // Un cahier part de ce que disent les collègues : sans les tournées, on ne l’écrit pas
    ficheConsulter() {
        return {
            genre: 'action',
            titre: 'Avant le cahier : demander',
            texte: 'Rémi veut écrire les revendications ce soir. Une camarade l’arrête : « Et au nettoyage, à la nuit, dans les bureaux, ils voudraient quoi ? » Personne ne sait.',
            sousTexte: 'Les tournées prennent un peu de temps, et la partie continue pendant ce temps.',
            choix: [{ id: 'consulter', label: '🗒️ Lancer les tournées, service par service' }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => c === 'consulter' && !this.consulte && !this.demarche.tournee ? this.etape_besoins() : null
        };
    }

    a_cahier() {
        const f = this.faits;
        if (this.demarche.tournee) return this.info('Les tournées sont en cours', 'Le cahier s’écrira avec ce qu’elles font remonter.');
        if (!f.cahier && !this.consulte) return this.ficheConsulter();
        return {
            titre: 'Cahier revendicatif',
            texte: 'Le cahier se construit avec les attentes et les besoins des salarié·es. Choisis de 3 à 5 revendications : ce qui vient de tes collègues sera mieux soutenu.',
            multiple: { min: 3, max: 5 },
            choix: REVENDICATIONS.map((r) => ({
                id: r.id,
                label: r.nom + (this.entendus[r.id] ? ` · entendu ${this.entendus[r.id]} fois` : ''),
                detail: r.detail
            })),
            suite: (ids) => this.ficheQuiVote(ids)
        };
    }

    // Le cahier est la position du syndicat : ses syndiqué·es le votent. Il peut décider d’élargir
    ficheQuiVote(ids) {
        const choix = [
            { id: 'syndiques', label: 'Les syndiqué·es le votent', detail: 'La position du syndicat, portée ensuite devant tou·tes.' },
            { id: 'elargir_ag', label: 'Élargir : décision de l’AG des syndiqué·es', detail: 'Tou·tes les salarié·es mobilisé·es voteront.' },
            ...(this.animation.commission.length ? [{ id: 'elargir_ce', label: 'Élargir : décision de la commission exécutive', detail: 'Tou·tes les salarié·es mobilisé·es voteront.' }] : []),
            ...(this.faits.syndicat ? [{ id: 'elargir_bureau', label: 'Élargir : décision du bureau du syndicat', detail: 'Tou·tes les salarié·es mobilisé·es voteront.' }] : [])
        ];
        return {
            genre: 'action',
            titre: 'Qui vote le cahier ?',
            texte: 'D’ordinaire, les syndiqué·es. Le syndicat peut aussi décider d’ouvrir le vote plus largement.',
            choix,
            suite: ([c]) => this.faits.cahier || !choix.some((x) => x.id === c) ? null : this.voterCahier(ids, c !== 'syndiques')
        };
    }

    voterCahier(ids, elargi) {
        const f = this.faits;
        const entendus = Object.keys(this.entendus);
        const couverts = entendus.filter((k) => ids.includes(k)).length;
        const couverture = entendus.length ? couverts / entendus.length : 0.4;
        const appui = 0.36 * couverture + 0.12 * (this.demarche.faites.besoins || 0) + (this.confiance - 50) * 0.004;
        // Plus on est nombreux à voter, plus il faut que chaque service s’y retrouve
        const vote = elargi ? this.voter(0.42 + appui) : this.voterSyndiques(0.5 + appui);
        if (!vote.adopte) {
            this.delais.cahier = 8;
            this.changer({ confiance: 1 });
            return { ...this.info('Le texte est renvoyé', 'Des votant·es n’y retrouvent pas leur service. On retravaille.', 'Conseil : écoute davantage, puis reprends ce qui te remonte.'), vote };
        }
        this.faits.cahier = ids.slice();
        this.aConsulte();
        this.nouvelle(45);
        // Parti des salarié·es, il leur revient : on le leur montre
        this.annoncer('📋 Le cahier est présenté aux salarié·es, service par service : « Il part de ce que vous avez dit. »', 'bien');
        this.changer({ confiance: 5, opinion: ids.some((i) => i === 'services' || i === 'retraite') ? 5 : 2, interne: this.entier(3, 6) + (elargi ? 3 : 0) });
        const fiche = { ...this.info('Cahier revendicatif adopté', elargi
            ? 'Le syndicat a ouvert le vote : des salarié·es sans carte ont décidé avec vous. Le cahier est ensuite montré à tou·tes.'
            : 'C’est la position du syndicat : les syndiqué·es l’ont décidée. Le cahier est ensuite montré à tou·tes les salarié·es, qui y retrouvent leurs besoins.'), vote };
        // Tant que les élections sont à venir, la même AG enchaîne sur la liste
        if (!f.elus && !this.demarche.liste) {
            fiche.choix = [{ id: 'ok', label: 'Passer à la liste des candidat·es' }];
            fiche.suite = () => this.ficheListe();
        }
        return fiche;
    }

    a_elections() { return this.ficheDemarche(); }

    a_ag() {
        return {
            titre: 'Assemblée générale',
            texte: 'Salle pleine. Quel point mets-tu à l’ordre du jour ?',
            sousTexte: `Confiance ${Math.round(this.confiance)} · Syndiqué·es ${this.adherents} · Sympathisant·es ${this.sympathisants} · Caisse ${this.caisse} €`,
            choix: [
                { id: 'bilan', label: 'Faire le bilan et donner la parole', detail: 'La confiance remonte quand chacun peut parler.' },
                { id: 'comptes', label: 'Présenter les comptes de la caisse', detail: 'La transparence coupe court aux rumeurs.' },
                { id: 'virer', label: 'Verser de la trésorerie à la caisse de grève', detail: `Trésorerie : ${this.tresorerie} €. Les syndiqué·es votent.`,
                    bloque: !this.faits.section ? 'La caisse de grève vient avec la section' : (this.tresorerie < COTISATION * 2 ? 'La trésorerie est presque vide' : null) },
                { id: 'non', label: 'Lever la séance' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                if (c === 'virer') return this.ficheVirement();
                this.delais.ag = 40;
                this.jour += 1;
                this.refrain();
                if (c === 'bilan') {
                    this.aConsulte();
                    this.reparer(8);
                    this.changer({ confiance: 7 });
                    return this.info('La parole circule', 'Des désaccords s’expriment, des idées aussi. On repart avec un plan partagé.');
                }
                this.reparer(5);
                this.changer({ confiance: 4, pression: -4, caisse: 120 });
                return this.info('Comptes présentés', 'Chaque euro est expliqué. Plusieurs collègues remettent au pot.');
            }
        };
    }

    // Proposition d'action soumise au vote de l'AG
    proposer(titre, texte, soutien, siAdopte, delaiId) {
        return {
            titre: `AG : ${titre}`,
            texte,
            choix: [
                { id: 'voter', label: 'Soumettre au vote' },
                { id: 'non', label: 'Pas encore' }
            ],
            suite: ([c]) => {
                if (c !== 'voter') return null;
                const vote = this.voter(soutien + Math.min(0.14, this.adherents * 0.004));
                this.jour += 1;
                if (!vote.adopte) {
                    this.delais[delaiId] = 22;
                    this.changer({ confiance: 2 });
                    return { ...this.info('L’AG dit non, pour le moment', 'La décision est respectée. Il reste à convaincre, à rassurer, à remplir la caisse.'), vote };
                }
                const res = siAdopte();
                res.vote = vote;
                return res;
            }
        };
    }

    // Une grève porte des revendications, et l’employeur doit les connaître : celles du cahier.
    // Dans le public, elles sont écrites sur le préavis ; le privé n’en demande pas
    noteALaDirection() {
        const noms = REVENDICATIONS.filter((r) => this.faits.cahier?.includes(r.id)).map((r) => r.nom);
        return `\n\nRemis à la direction, tiré du cahier : ${noms.join(', ')}. Dans le privé, pas de préavis à déposer, mais l’employeur doit connaître les revendications. Dans le public, elles vont sur le préavis.`;
    }

    a_debrayage() {
        return this.proposer('débrayage d’une heure', 'Une heure d’arrêt de travail, tous services.' + this.noteALaDirection(),
            0.36 + (this.confiance - 40) * 0.008 + this.interne / ECHELLE * 0.0022,
            () => {
                this.faits.debrayage = true;
                this.nouvelle();
                this.reperer('debrayage');
                this.reperer('debrayage');
                this.changer({ interne: 10 + this.entier(0, 8) + Math.round(this.confiance / 9 + this.adherents * 0.8), opinion: 4, confiance: 4, pression: 4 });
                this.effets.push({ type: 'debrayage' });
                this.annoncer('La direction convoque les chefs de service.', 'patron');
                return this.info('Débrayage voté', `Les machines s’arrêtent. Pour la première fois, la cour est pleine.${this.cartes(2 + this.confiance / 30)}`);
            }, 'debrayage');
    }

    // Le syndicat CGT Korvane fait rentrer un quart de plus dans la caisse
    renfortCollecte() {
        return (this.competences.has('syndicat') ? 1.25 : 1) + Math.min(0.15, this.formes.participer * 0.03);
    }

    a_collecte() {
        this.delais.collecte = 24;
        // Une collecte répétée dans la même période rapporte de moins en moins
        const usure = Math.pow(0.8, this.collectes);
        this.collectes++;
        const somme = Math.round((180 + (this.interne / ECHELLE + this.externe) * 3 + this.opinion * 5 + (this.faits.ul ? 350 : 0) + (this.faits.ud ? 350 : 0) + this.retraites * 10) * usure * this.renfortCollecte());
        let detail = 'Elle servira d’abord à celles et ceux que la grève met en difficulté.';
        this.jour += 1;
        if (this.faits.reconductible) {
            const cout = Math.round(this.coutJour() * 0.5);
            this.changer({ caisse: somme - cout, confiance: 1 });
            detail = `Pendant ce temps la grève continue : ${cout} € d’aides versées.`;
        } else {
            this.changer({ caisse: somme, confiance: 1 });
        }
        this.effets.push({ type: 'collecte' });
        return this.info('Caisse de grève', `La collecte rapporte ${somme} €.`, `${detail}\nLes cotisations, elles, sont à part : ${this.tresorerie} € à la trésorerie.`);
    }

    a_piquet() {
        return this.proposer('piquet de grève', 'Tenir un piquet devant l’entrée, avec braséro et café.' + this.noteALaDirection(),
            0.34 + (this.confiance - 45) * 0.008 + Math.min(0.2, this.caisse / 9000) + this.interne / ECHELLE * 0.0012,
            () => ({
                titre: 'Comment tenir le piquet ?',
                texte: 'Le piquet est voté. Les non-grévistes et les camions vont se présenter.',
                choix: [
                    { id: 'convaincre', label: 'Informer et convaincre, sans barrer la route', detail: 'Le droit de grève est protégé ; la liberté de travailler aussi.' },
                    { id: 'barrer', label: 'Barrer l’entrée à tout le monde', detail: 'Spectaculaire, mais la direction peut saisir le juge.' }
                ],
                suite: ([c]) => {
                    this.faits.piquet = true;
                    this.nouvelle();
                    this.effets.push({ type: 'piquet' });
                    if (c === 'convaincre') {
                        this.changer({ interne: 12 + this.entier(0, 8) + Math.round(this.adherents * 0.5), opinion: 6, confiance: 5, caisse: -200 });
                        return this.info('Le piquet tient', `On discute au portail. Plusieurs non-grévistes s’arrêtent… et restent.${this.cartes(3)}`);
                    }
                    this.changer({ interne: 4, opinion: -10, confiance: -5, caisse: -500, pression: 6 });
                    return this.info('Huissier au portail', 'La direction fait constater le blocage et menace de sanctions. Des collègues hésitent.');
                }
            }), 'piquet');
    }

    a_ul() {
        this.faits.ul = true;
        this.changer({ externe: 34 + Math.round(this.opinion / 5), confiance: 7, opinion: 3, caisse: 500 });
        this.effets.push({ type: 'ul' });
        return this.info('L’union locale répond présent',
            'Des camarades d’autres entreprises viennent au piquet, aident à rédiger les tracts et font tourner une collecte.',
            'Une section n’est jamais seule : c’est le sens de l’interprofessionnel.');
    }

    a_ud() {
        this.faits.ud = true;
        this.changer({ externe: 40 + Math.round(this.opinion / 4), confiance: 4, opinion: 5, caisse: 500, pression: -4 });
        return this.info('L’union départementale se mobilise',
            'Appui juridique, communiqué à la presse, appel aux syndicats du département.');
    }

    a_inter() {
        return {
            titre: 'Intersyndicale',
            texte: 'Les autres organisations de l’entreprise acceptent de se rencontrer. Leurs priorités ne sont pas tout à fait les vôtres.',
            choix: [
                { id: 'commun', label: 'Construire une plateforme commune, validée par nos syndiqués', detail: 'On garde nos revendications et on s’accorde sur un socle.' },
                { id: 'seuls', label: 'Exiger qu’elles signent notre cahier tel quel', detail: 'Cohérent, mais l’unité risque de ne pas se faire.' },
                { id: 'non', label: 'Attendre' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.jour += 2;
                if (c === 'commun') {
                    this.faits.inter = true;
                    this.changer({ externe: 35, interne: 12, confiance: 5, opinion: 5 });
                    return this.info('L’intersyndicale est là', 'Un tract commun, un seul mot d’ordre. La direction ne peut plus jouer les uns contre les autres.');
                }
                if (this.rng() < 0.3) {
                    this.faits.inter = true;
                    this.changer({ externe: 25, confiance: 2 });
                    return this.info('L’intersyndicale se fait, à contrecœur', 'Elles suivent, sans grand élan.');
                }
                this.delais.inter = 30;
                this.changer({ confiance: -4, opinion: -3 });
                return this.info('Pas d’accord', 'Chacun repart de son côté. Il faudra reprendre la discussion.');
            }
        };
    }

    a_manif() {
        this.effets.push({ type: 'manif' });
        this.delais.manif = 9999;
        return this.info('La manifestation part', 'Remonte l’avenue jusqu’à la place de la Mairie. À chaque carrefour, des gens rejoignent le cortège.',
            'Plus l’opinion vous soutient, plus le cortège grossit.');
    }

    // Appelé par le monde à chaque carrefour franchi pendant la manifestation
    etapeManif(finale = false) {
        // Les autres syndicats d'un côté ; de l'autre la population, d'autant plus qu'elle a été informée
        const avant = this.externe;
        this.changer({
            externe: this.adherents * 0.2 + (this.faits.inter ? 9 : 0) + Math.min(12, this.retraites),
            habitants: 8 + this.opinion * 0.22 + this.rng() * 7 + (this.opinion >= 40 ? 10 * this.medias.length : 0),
            opinion: 1
        });
        if (finale) {
            this.faits.manif = true;
            this.nouvelle();
            this.reperer('manif');
            this.reperer('manif');
            this.changer({ confiance: 8, opinion: 4, pression: -5 });
            const n = this.syndiquer(enNombre(4));
            if (n) this.annoncer(`Après la manif, ${n} collègues prennent leur carte.`, 'bien');
            this.annoncer('La place est pleine. La direction demande à discuter.', 'victoire');
            this.refrain();
        }
        return this.externe - avant;
    }

    a_reconductible() {
        return this.proposer('grève reconductible', 'La grève, reconduite (ou non) chaque matin par l’assemblée générale.' + this.noteALaDirection(),
            0.3 + (this.confiance - 50) * 0.008 + Math.min(0.2, this.caisse / 14000) + (this.rapport - 50) * 0.005,
            () => {
                this.faits.reconductible = true;
                this.nouvelle();
                this.changer({ interne: 20 + Math.round(this.adherents * 0.4), confiance: 3, pression: 2 });
                return this.info('Grève reconductible votée', 'Chaque matin, l’AG décidera de la suite. La caisse de grève devient décisive.');
            }, 'reconductible');
    }

    a_blocage() {
        return {
            titre: 'Blocage des livraisons',
            texte: 'Des camarades proposent d’arrêter les camions au quai. La pression serait forte, le risque juridique aussi.',
            choix: [
                { id: 'ag', label: 'Mettre au vote, en expliquant les risques' },
                { id: 'non', label: 'Renoncer' }
            ],
            suite: ([c]) => {
                if (c !== 'ag') return null;
                const vote = this.voter(0.42 + (this.confiance - 55) * 0.007);
                if (!vote.adopte) {
                    this.delais.blocage = 25;
                    return { ...this.info('L’AG préfère ne pas bloquer', 'La décision est collective, les risques aussi.'), vote };
                }
                this.faits.blocage = true;
                this.effets.push({ type: 'blocage' });
                const refere = this.rng() < 0.45;
                this.changer({ opinion: refere ? -10 : -4, caisse: refere ? -800 : -100, pression: -3, confiance: 2 });
                return { ...this.info('Les camions à l’arrêt', refere ? 'La direction obtient en référé une ordonnance : des frais, et l’opinion se divise.' : 'La production ne sort plus. La direction rappelle au bout d’une heure.'), vote };
            }
        };
    }

    // ---------- Négociation finale ----------

    offre() {
        // La direction garde de la marge au début : elle ne cède qu'avec le temps et la pression
        const tenacite = Math.max(0, 15 - this.tours * 5) + Math.min(6, 2 * (this.annee - 1));
        const dossiers = (this.competences.has('commission') ? 4 : 0) + Math.min(4, this.formes.mandat * 0.6);
        const force = borne((this.rapport + this.bonusNego + dossiers + 6 * this.savoir.mandat - tenacite - 40) / 50, 0, 1);
        const choix = this.faits.cahier || ['salaires', 'conditions', 'embauches'];
        const lignes = [];
        const part = (v) => Math.max(0, Math.min(1, v));
        for (const r of REVENDICATIONS) {
            if (!choix.includes(r.id)) continue;
            const v = part(force + (r.id === this.prioriteNego ? 0.12 : -0.02));
            let texte = 'refus';
            if (r.id === 'salaires') texte = v < 0.18 ? 'une prime unique, rien sur le salaire' : `+${(v * 6).toFixed(1).replace('.', ',')} % pour tout le monde`;
            if (r.id === 'temps') texte = v < 0.3 ? 'refus' : v < 0.6 ? '2 jours de repos en plus' : v < 0.85 ? '6 jours de RTT en plus, planning fixé à l’avance' : 'passage aux 32 heures, négocié par étapes';
            if (r.id === 'embauches') texte = v < 0.2 ? 'refus' : `${Math.round(v * 16)} embauches en CDI`;
            if (r.id === 'conditions') texte = v < 0.2 ? 'un « groupe de travail », sans engagement' : v < 0.6 ? 'ventilation et postes refaits' : 'cadences renégociées, plan de prévention, référent harcèlement';
            if (r.id === 'egalite') texte = v < 0.3 ? 'un diagnostic seulement' : v < 0.65 ? 'rattrapage partiel des salaires' : 'rattrapage complet, avec calendrier';
            if (r.id === 'retraite') texte = v < 0.55 ? 'hors de portée d’un accord d’entreprise : à porter avec l’interpro' : 'aménagement de fin de carrière dans l’entreprise';
            if (r.id === 'services') texte = 'ne dépend pas de la direction : la bataille continue avec l’interpro';
            lignes.push({ nom: r.nom, texte });
        }
        return { score: Math.round(force * 100), lignes };
    }

    // La direction demande des comptes avant de poser quoi que ce soit sur la table
    justifier() {
        return {
            genre: 'nego',
            titre: 'La direction vous interpelle',
            texte: '« Vos demandes coûtent une fortune. Sur quoi vous appuyez-vous ? »',
            choix: [
                { id: 'chiffres', label: 'Les comptes et les résultats consultés par le CSE', detail: 'Des chiffres qu’elle ne peut pas contester.' },
                { id: 'terrain', label: 'Ce que vivent les salarié·es, avec leurs exemples', detail: 'Heures non payées, presse n° 3, contrats précaires.' },
                { id: 'menace', label: '« C’est ça ou la grève. »', detail: 'Sans argument, elle se braque.' }
            ],
            suite: ([c]) => ({
                genre: 'nego',
                titre: 'Elle insiste',
                texte: c === 'menace' ? '« Des menaces ? Ce n’est pas un argument. »' : '« Et si nous disons qu’il n’y a pas d’argent ? »',
                choix: [
                    { id: 'partage', label: '« Alors montrez-le, et parlons de ce que touchent les actionnaires. »', detail: 'La question du partage, chiffres à l’appui.' },
                    { id: 'mandat', label: '« L’assemblée générale nous a donné un mandat : nous attendons une proposition écrite. »', detail: 'On ne négocie pas seul.' },
                    { id: 'plier', label: '« On peut revoir nos demandes à la baisse. »', detail: 'Lâcher avant d’avoir vu une proposition.' }
                ],
                suite: ([d]) => {
                    this.justifie = true;
                    this.bonusNego += (c === 'menace' ? -2 : 1) + (d === 'plier' ? -4 : 2);
                    return this.a_nego();
                }
            })
        };
    }

    a_nego() {
        if (!this.justifie) return this.justifier();
        const offre = this.offre();
        const cout = this.coutJour();
        return {
            genre: 'nego',
            titre: `NAO${this.annee > 1 ? ` (année ${this.annee})` : ''} — tour ${this.tours + 1}`,
            texte: 'Négociation annuelle obligatoire. La direction met sa proposition sur la table :',
            lignes: offre.lignes,
            force: offre.score,
            sousTexte: `Syndiqué·es : ${this.adherents} · Voix aux élections : ${this.voix} % · Rapport de force : ${this.rapport} % · Caisse : ${this.caisse} €, un tour de plus coûte environ ${cout} €`,
            choix: [
                { id: 'signer', label: 'Porter à l’AG : arrêter ici et signer', detail: 'C’est l’assemblée qui décide.' },
                { id: 'continuer', label: 'Porter à l’AG : refuser et continuer', detail: 'Quelques jours de plus, avec la collecte.' },
                { id: 'presse', label: 'Refuser et interpeller la presse', detail: 'Compte sur l’opinion publique.' },
                { id: 'manif', label: 'Refuser et redescendre dans la rue', detail: 'Fort si la confiance est là.' },
                ...(this.faits.ul ? [{ id: 'renfort', label: 'Refuser et appeler le renfort de l’UL', detail: 'D’autres syndicats viennent : plus fort si on leur a rendu compte et donné des coups de main.' }] : []),
                { id: 'priorite', label: 'Changer la priorité mise sur la table' },
                { id: 'attendre', label: 'Suspendre la séance', detail: 'Retourner sur le terrain (collecte, AG, tracts).' }
            ],
            suite: ([c]) => this.repondreNego(c)
        };
    }

    coutJour() {
        return Math.round(this.interne / ECHELLE * (this.faits.reconductible ? 15 : 5) * (this.faits.blocage ? 1.15 : 1));
    }

    repondreNego(c) {
        if (c === 'attendre') return null;
        this.pratiquer('mandat');
        if (c === 'priorite') {
            return {
                titre: 'Priorité',
                texte: 'Sur quoi insister au prochain tour ?',
                choix: (this.faits.cahier || []).map((id) => ({ id, label: REVENDICATIONS.find((r) => r.id === id).nom })),
                suite: ([id]) => { this.prioriteNego = id; return this.a_nego(); }
            };
        }
        if (c === 'signer') {
            const offre = this.offre();
            const lassitude = this.tours * 0.09 + (this.caisse < this.coutJour() ? 0.3 : 0);
            const vote = this.voter(0.18 + offre.score * 0.0085 + lassitude + (50 - this.confiance) * 0.002);
            if (!vote.adopte) {
                this.changer({ confiance: 3 });
                return { ...this.tourSuivant('continuer'), titre: 'L’AG refuse de signer', texte: 'Pour l’assemblée, le compte n’y est pas. La grève continue.', vote };
            }
            return this.conclure(offre, vote);
        }
        return this.tourSuivant(c);
    }

    tourSuivant(c) {
        this.tours++;
        this.jour += 2;
        this.nouvelle(45);
        const depense = this.coutJour();
        const collecte = Math.round((this.opinion * 9 + (this.faits.ul ? 220 : 0) + (this.faits.ud ? 220 : 0)) * Math.pow(0.88, this.tours) * this.renfortCollecte());
        const aSec = this.caisse + collecte < depense;
        this.changer({ caisse: collecte - depense });
        let texte = `Deux jours passent. Grève et solidarité : -${depense} €, collecte : +${collecte} €.`;

        if (c === 'presse') {
            const bon = this.opinion >= 45;
            this.changer({ opinion: bon ? 6 : -5 });
            this.bonusNego += bon ? 3 : -2;
            texte += bon ? ' Le reportage montre les ateliers : l’opinion suit.' : ' L’article reprend surtout la direction.';
        } else if (c === 'manif') {
            if (this.confiance >= 50) {
                this.changer({ habitants: 30, opinion: 4, confiance: 2 });
                this.bonusNego += 4;
                texte += ' La manifestation est massive.';
                this.effets.push({ type: 'manif-nego' });
            } else {
                this.changer({ externe: -40, confiance: -4 });
                this.bonusNego -= 4;
                texte += ' Il y a moins de monde que la dernière fois. La direction l’a vu.';
            }
        } else if (c === 'renfort') {
            const appui = Math.min(3, this.liens) + (this.faits.compte ? 3 : 0);
            this.changer({ externe: 20 + 12 * Math.min(3, this.liens), opinion: 2, confiance: 2 });
            this.bonusNego += 1 + appui;
            this.effets.push({ type: 'ul' });
            texte += ` Arrivent en renfort : ${this.renfortsVenus()}.`;
        } else {
            this.bonusNego += this.confiance >= 55 && !aSec ? 4 : -3;
        }
        // La grève reconductible pèse plus lourd que l'attente
        this.bonusNego += this.faits.reconductible && !aSec ? 2 : -1;

        // La fatigue de la grève
        // Plus la section est nombreuse, mieux on tient
        this.changer({ confiance: -Math.max(2, 5 - Math.floor(this.adherents / 12)) - (this.tours > 2 ? 4 : 0) - (this.tours > 4 ? 4 : 0) });
        if (aSec || this.confiance < 35) this.refrain();
        if (aSec) {
            this.changer({ confiance: -14 });
            this.perdre(0.18 - Math.min(0.08, this.adherents * 0.002));
            this.bonusNego -= 8;
            texte += ' La caisse est vide : des collègues reprennent le travail.';
        } else if (this.confiance < 35) {
            this.perdre(0.08);
            texte += ' Le doute s’installe.';
        }
        if (this.caisse < depense && this.rng() < 0.7) {
            this.pression = Math.min(20, this.pression + 4);
            texte += ' La direction le sait et joue la montre.';
        }
        this.verifierEssoufflement();
        if (this.fin) return this.info('Le mouvement s’essouffle', texte);
        return {
            titre: `Tour ${this.tours} terminé`,
            texte,
            choix: [
                { id: 'table', label: 'Retourner à la table' },
                { id: 'terrain', label: 'Retourner sur le terrain' }
            ],
            suite: ([x]) => x === 'table' ? this.a_nego() : null
        };
    }

    conclure(offre, vote) {
        const type = offre.score >= 84 ? 'victoire' : offre.score >= 25 ? 'compromis' : 'essoufflement';
        this.finir(type, offre.lignes, offre.score);
        return {
            titre: 'L’AG vote la signature',
            texte: 'Le ou la délégué·e syndical·e signe au nom du syndicat, avec le mandat de l’assemblée.',
            vote,
            choix: [{ id: 'ok', label: 'Voir le bilan' }]
        };
    }

    finir(type, lignes = [], score = 0) {
        const titres = {
            victoire: 'Victoire importante !',
            compromis: 'Un compromis arraché',
            essoufflement: 'Le mouvement s’est essoufflé'
        };
        const textes = {
            victoire: 'Il y a quelques semaines, Rémi était seul devant son chef. Ce que personne ne pouvait obtenir seul, le collectif l’a gagné. La section continue : un accord, ça se fait appliquer.',
            compromis: 'Rémi n’est plus seul, et le droit a repris du terrain. Tout n’est pas gagné, mais rien de tout cela n’aurait été proposé sans la mobilisation. La suite se prépare dès demain.',
            essoufflement: 'Cette fois, la direction a tenu plus longtemps que Rémi et ses collègues. Restent des liens, des syndiqué·es et des leçons : la prochaine fois, on partira de plus haut.'
        };
        const s = this.stats;
        const style = s.ecoutes + s.aides >= s.directes + 2 ? 'patiente' : s.directes > s.ecoutes + s.aides ? 'frontale' : 'équilibrée';
        this.fin = {
            type, lignes, score,
            lecons: [...this.lecons(), ...this.conseils(type === 'victoire')],
            titre: titres[type],
            // Une partie perdue ou à moitié gagnée n’est pas un échec : on rejoue en changeant ses choix
            texte: `${textes[type]}${type === 'victoire' ? '' : '\n\nRecommence et essaie d’autres choix : « À revoir » montre par où commencer.'}\n\nRémi : « ${REFRAIN}. »`,
            bilan: [
                `Jours de lutte : ${this.jour}`,
                `Mobilisé·es à la fin : ${this.mobilises}`,
                ...this.composition.split('\n'),
                `Ont suivi « S’impliquer » : ${this.formes.impliquer}`,
                `Voix aux élections : ${this.voix} %`,
                `Votes en AG : ${s.votes} (dont ${s.rejets} refus)`,
                `Promesses tenues : ${s.tenues} sur ${this.promesses.length}`,
                `Stratégie : ${style}`
            ]
        };
        this.effets.push({ type: type === 'essoufflement' ? 'defaite' : 'victoire' });
        this.refrain();
    }

    verifierEssoufflement() {
        if (this.fin) return;
        if ((this.niveau > 1 && this.confiance <= 4) || (this.niveau === 5 && this.interne < 15 * ECHELLE)) this.finir('essoufflement');
    }

    // ---------- Objectifs et niveaux ----------

    objectifs() {
        const f = this.faits;
        const n = (texte, val, but) => ({ texte: `${texte} (${Math.min(val, but)}/${but})`, fait: val >= but });
        const o = (texte, fait, lieu = null) => ({ texte, fait: !!fait, lieu });
        // Quand ce sont les cartes qui manquent, l’objectif le dit
        const mobiliser = (texte, but) => {
            const ligne = n(texte, this.interne, but);
            if (!ligne.fait && this.interne >= ENTRAINES(this.adherents)) ligne.texte += ' : il faut plus de syndiqué·es';
            return ligne;
        };
        switch (this.niveau) {
            case 1: return [n('Mobiliser des collègues de l’atelier', this.interne, 6)];
            case 2: return [
                o('Créer la section syndicale', f.section),
                n('Syndiquer des collègues', this.adherents, 6),
                n('Formation « S’impliquer »', this.formes.impliquer, 4),
                o('Faire adopter le cahier revendicatif', f.cahier),
                o(f.elus ? 'Faire campagne aux élections du CSE' : `Élections du CSE : la démarche (${this.etapesFaites()}/${ETAPES.length})`, f.elus > 0 && f.ds),
                mobiliser('Mobiliser', OBJECTIF_SECTION)
            ];
            case 3: return [
                o('Voter et réussir un débrayage', f.debrayage),
                o('Tenir un piquet de grève', f.piquet),
                n('Remplir la caisse de grève (€)', this.caisse, 1500),
                o('Créer le syndicat, en assemblée des syndiqué·es', f.syndicat),
                n('Renforcer la CGT (syndiqué·es)', this.adherents, 40),
                mobiliser('Mobiliser dans tous les services', OBJECTIF_SERVICES)
            ];
            case 4: return [
                o('Union locale', f.ul, 'ul'),
                o('Union départementale', f.ud, 'ud'),
                o('Intersyndicale', f.inter),
                o('Manifestation jusqu’à la Mairie', f.manif, 'mairie'),
                n('Mobiliser dans la ville', this.mobilises, OBJECTIF_VILLE)
            ];
            default: return [
                o('Rendre compte à l’UL (renfort)', f.compte, 'ul'),
                o('Négocier à la NAO, et faire décider l’AG', !!this.fin, 'direction')
            ];
        }
    }

    // Passe au niveau suivant quand tous les objectifs sont remplis
    monterDeNiveau() {
        if (this.fin || this.niveau >= 5) return null;
        if (!this.objectifs().every((o) => o.fait)) return null;
        this.niveau++;
        this.collectes = 0;
        this.pression = borne(this.pression + 3, 0, 20);
        // Chaque promesse oubliée ne coûte qu'une fois
        const attente = this.promesses.filter((p) => !p.tenue && !p.reprochee);
        const oubliees = attente.length;
        if (oubliees) {
            attente.forEach((p) => { p.reprochee = true; });
            this.changer({ confiance: -Math.min(12, 4 * oubliees) });
            this.annoncer(`${oubliees} promesse(s) en attente : des collègues s’impatientent.`, 'patron');
        }
        this.prochainEvenement = 45;
        const N = NIVEAUX[this.niveau];
        return {
            genre: 'niveau',
            titre: `Niveau ${this.niveau} — ${N.titre}`,
            texte: N.texte,
            sousTexte: N.repere,
            choix: [{ id: 'ok', label: 'En avant' }]
        };
    }

    // ---------- Temps et événements ----------

    avancer(dt) {
        this.releverCourrier();
        this.encaisser();
        if (this.fin) return;
        this.suivreRenfort();
        this.suivreAnimation();
        this.horloge += dt;
        for (const k of Object.keys(this.delais)) this.delais[k] = Math.max(0, this.delais[k] - dt);
        this.repartir();
        if (this.faits.syndicat) {
            this.prochaineAssemblee -= dt;
            this.prochaineSection -= dt;
        }
        for (const p of this.personnes) if (p.attente > 0) p.attente -= dt;
        this.suivre(dt);
        if (this.session && (this.session.reste -= dt) <= 0) this.retourDeFormation();
        if (this.stage && (this.stage.reste -= dt) <= 0) this.retourDeStage();
        this.prochainEvenement -= dt;
        if (this.faits.section && this.niveau >= 2) {
            this.prochaineReunion -= dt;
            if (this.incident) {
                if ((this.incident.reste -= dt) <= 0) {
                    this.annoncer(`${this.personne(this.incident.id).nom} a fini par rester seul·e face au chef.`, 'patron');
                    this.abandonner();
                }
            } else this.prochainIncident -= dt;
        }
        this.prochainSpontane -= dt;
        this.vieillirDemandes(dt);
        this.vieillirSituation(dt);
        if (!this.situation && this.niveau >= 2 && (this.prochaineSituation -= dt) <= 0) {
            this.prochaineSituation = ENTRE_SITUATIONS;
            this.nouvelleSituation();
        }
        this.animer(dt);
        if ((this.prochaineDemande -= dt) <= 0) {
            this.prochaineDemande = 45;
            this.nouvelleDemande();
        }
        if (this.prochainSpontane <= 0) {
            this.prochainSpontane = 11;
            if (this.confiance >= 62 && this.interne >= 3) {
                const avant = this.interne;
                this.changer({ interne: 1 + Math.floor((this.confiance - 62) / 14) + Math.floor(this.adherents / 12) + Math.floor(this.formes.impliquer / 10) + (this.competences.has('referents') ? 2 : 0) + (this.faits.rp ? 2 : 0) + this.relais.length });
                if (this.interne > avant) this.annoncer('La confiance attire : des collègues viennent d’eux-mêmes.', 'bien');
            } else if (this.niveau > 1 && this.confiance < 25 && this.interne > 2) {
                // Pas au niveau 1 : il n’y aurait plus personne à convaincre
                this.changer({ interne: this.formes.participer ? -1 : -this.entier(1, 3) });
                this.annoncer('La confiance est basse : des collègues s’éloignent.', 'patron');
            }
            if (this.niveau >= 4 && this.opinion >= 65) this.changer({ habitants: 3 });
            if (this.faits.section && this.infos < 50 && this.confiance > 35) {
                this.changer({ confiance: -1 });
                if (!this.rappelInfo) this.annoncer('Des syndiqué·es ne savent plus où on en est : pense à les informer.', 'patron');
                this.rappelInfo = true;
            } else this.rappelInfo = false;
            this.verifierEssoufflement();
        }
    }

    evenementPret() {
        return !this.fin && this.niveau >= 2 && (!!this.departsEnAttente || this.bilans.length > 0 || this.rivalPret || this.syndicatDemande() || this.avsDemandee() || this.assembleePrete() || (this.prochaineSection <= 0 && !!this.sectionAProposer()) || this.prochainEvenement <= 0 || this.prochaineReunion <= 0 || (!this.incident && this.prochainIncident <= 0));
    }

    // Les syndiqué·es demandent d’eux-mêmes le syndicat, puis tiennent leurs assemblées
    syndicatDemande() { return !!this.faits.section && !this.faits.syndicat && !this.syndicatPropose && this.adherents >= SEUIL_SYNDICAT; }
    assembleePrete() { return !!this.faits.syndicat && this.prochaineAssemblee <= 0; }

    evenement(forcer = null) {
        if (!forcer && this.departsEnAttente) return this.ficheDeparts();
        if (!forcer && this.bilans.length) return this.ficheBilan();
        if (!forcer && this.rivalPret) return this.ficheRival();
        if (!forcer && this.prochaineReunion <= 0) return this.reunionChef();
        if (!forcer && !this.incident && this.prochainIncident <= 0) return this.alerteChef();
        if (!forcer && this.syndicatDemande()) return this.a_syndicat();
        if (!forcer && this.avsDemandee()) return this.a_avs();
        if (!forcer && this.assembleePrete()) return this.a_assemblee();
        if (!forcer && this.prochaineSection <= 0 && this.sectionAProposer()) return this.a_section_service(this.sectionAProposer().id);
        this.prochainEvenement = 65 + this.rng() * 35;
        const f = this.faits;
        const possibles = Object.entries(this.evenements()).filter(([id, e]) =>
            this.niveau >= e.min && !this.evenementsVus.has(id) && (!e.si || e.si(f)));
        if (!possibles.length) { this.evenementsVus.clear(); return null; }
        let choisi = forcer && possibles.find(([id]) => id === forcer);
        if (!choisi) choisi = possibles[Math.floor(this.rng() * possibles.length)];
        const [id, e] = choisi;
        this.evenementsVus.add(id);
        const fiche = e.fiche();
        this.nouvelle(60);
        fiche.genre = fiche.genre || 'patron';
        return fiche;
    }

    reponses(titre, texte, options, genre = 'patron') {
        return {
            genre, titre, texte,
            choix: options.map((o) => ({ id: o.id, label: o.label, detail: o.detail, bloque: o.bloque })),
            suite: ([c]) => {
                const o = options.find((x) => x.id === c);
                this.changer(o.effet);
                return this.info(titre, o.resultat);
            }
        };
    }

    evenements() {
        return {
            manoeuvre: { min: 2, si: (f) => f.section && this.adherents < ATTENDU[this.niveau], fiche: () => this.ficheManoeuvre() },
            prime: {
                min: 2,
                fiche: () => this.reponses('La direction sort une prime',
                    'Une « prime exceptionnelle » est annoncée, mais seulement pour certains ateliers. De quoi diviser.', [
                        { id: 'ag', label: 'En parler en AG : une prime n’est pas une augmentation', resultat: 'Une prime ne revient pas tous les mois. La salle comprend la manœuvre.', effet: { confiance: 5 } },
                        { id: 'tract', label: 'Tract : « La même chose pour toutes et tous, sur le salaire »', resultat: 'Le tract tourne. La direction perd son effet de surprise.', effet: { opinion: 4, confiance: 2 } },
                        { id: 'rien', label: 'Laisser passer', resultat: 'Les services se regardent de travers.', effet: { confiance: -8, interne: -5, pression: 3 } }
                    ])
            },
            rumeur: {
                min: 2,
                fiche: () => this.reponses('Une rumeur circule',
                    '« Le syndicat garde l’argent pour lui », « les meneurs négocient leur promotion »…', [
                        { id: 'comptes', label: 'Publier les comptes et les décisions d’AG', resultat: 'La transparence fait tomber la rumeur.', effet: { confiance: 5 } },
                        { id: 'colere', label: 'Accuser publiquement un chef', resultat: 'Sans preuve, cela se retourne contre vous.', effet: { confiance: -4, opinion: -6, pression: 3 } },
                        { id: 'rien', label: 'Ignorer', resultat: 'La rumeur fait son chemin.', effet: { confiance: -7 } }
                    ])
            },
            convocation: {
                min: 2,
                fiche: () => this.reponses('Convocation chez la direction',
                    'Une collègue très active est convoquée pour un « entretien ». Elle est inquiète.', [
                        { id: 'accompagner', label: 'L’accompagner : on a le droit d’être assisté', resultat: 'Elle ressort la tête haute. Personne n’est seul face à la direction.', effet: { confiance: 7 } },
                        { id: 'devant', label: 'Venir à plusieurs attendre devant le bureau', resultat: 'La porte s’ouvre vite. Le message est passé.', effet: { confiance: 4, pression: -2 } },
                        { id: 'rien', label: 'La laisser y aller seule', resultat: 'Elle en sort secouée. D’autres prennent peur.', effet: { confiance: -10, interne: -4 } }
                    ])
            },
            menace: {
                min: 3,
                fiche: () => this.reponses('Menace de délocalisation',
                    'La direction laisse entendre que la production pourrait partir ailleurs « si ça continue ».', [
                        { id: 'cse', label: 'Faire saisir le CSE et demander une expertise', bloque: this.faits.elus ? null : 'Il faut des élu·es au CSE', resultat: 'Les élu·es exigent les chiffres. La menace ne tient pas devant les comptes.', effet: { confiance: 6, opinion: 4, pression: -3 } },
                        { id: 'public', label: 'Alerter la population et les élus locaux', resultat: 'L’emploi à Valmerande devient l’affaire de tous.', effet: { opinion: 8, confiance: 1 } },
                        { id: 'reculer', label: 'Suspendre les actions pour calmer le jeu', resultat: 'La direction comprend que la menace fonctionne.', effet: { confiance: -9, interne: -8, pression: 6 } }
                    ])
            },
            presse: {
                min: 3,
                fiche: () => this.reponses('Campagne de presse hostile',
                    '« Des grévistes mettent l’usine en péril », titre un journal local.', [
                        { id: 'conf', label: 'Conférence de presse avec plusieurs salarié·es', resultat: 'Des visages, des fiches de paie : le public comprend.', effet: { opinion: 8, confiance: 2 } },
                        { id: 'porte', label: 'Aller parler aux habitants sur le marché', resultat: 'On discute un à un. L’image change.', effet: { opinion: 5, caisse: 250 } },
                        { id: 'rien', label: 'Ne pas répondre', resultat: 'Le silence laisse toute la place à la direction.', effet: { opinion: -9 } }
                    ])
            },
            licenciement: {
                min: 3,
                fiche: () => this.reponses('Un collègue est licencié',
                    'La direction invoque une « faute ». Tout le monde comprend le message.', [
                        { id: 'defendre', label: 'Monter sa défense et exiger sa réintégration, ensemble', resultat: 'Le dossier est solide, la solidarité aussi. La direction hésite.', effet: { confiance: 7, opinion: 4, interne: 4 } },
                        { id: 'collecte', label: 'Organiser une collecte de soutien', resultat: 'Il ne restera pas sans rien.', effet: { confiance: 4, caisse: 400 } },
                        { id: 'rien', label: 'Dire qu’on n’y peut rien', resultat: 'La peur regagne du terrain.', effet: { confiance: -12, interne: -7 } }
                    ])
            },
            soutien: {
                min: 3,
                fiche: () => this.reponses('Une autre entreprise vous soutient',
                    'Les salarié·es des Transports Ribelle ont fait tourner une caisse pour vous.', [
                        { id: 'merci', label: 'Les inviter à la prochaine AG', resultat: 'La solidarité marche dans les deux sens.', effet: { caisse: 700, confiance: 4, externe: 8 } }
                    ], 'bien')
            },
            reportage: {
                min: 3,
                fiche: () => this.opinion >= 45
                    ? this.reponses('Reportage favorable', 'La radio locale a passé la matinée au portail.', [
                        { id: 'ok', label: 'Faire tourner', resultat: 'La ville parle de vous. La direction aimerait bien que ça s’arrête.', effet: { opinion: 8, caisse: 300, pression: -3 } }
                    ], 'bien')
                    : this.reponses('Reportage défavorable', 'Le reportage donne surtout la parole à la direction.', [
                        { id: 'ok', label: 'Préparer une réponse collective', resultat: 'La prochaine fois, des salarié·es seront devant le micro.', effet: { opinion: -6, confiance: 1 } }
                    ])
            },
            piege: {
                min: 3,
                fiche: () => this.reponses('Proposition « à saisir maintenant »',
                    'La direction te fait venir sans témoin : une petite avancée si tu signes avant ce soir.', [
                        { id: 'ag', label: 'Refuser de décider seul : ce sera à l’AG', resultat: 'L’assemblée lit le texte, voit le piège et le rejette.', effet: { confiance: 8 } },
                        { id: 'signer', label: 'Signer tout de suite', resultat: 'Les collègues découvrent l’accord après coup. La colère se retourne contre toi.', effet: { confiance: -22, interne: -12, pression: 4 } }
                    ])
            },
            montre: {
                min: 3,
                si: () => this.faits.section && this.caisse < 1200,
                fiche: () => this.reponses('La direction joue la montre',
                    'Elle sait que la caisse est maigre et reporte la réunion « à la semaine prochaine ».', [
                        { id: 'collecte', label: 'Lancer une collecte en ville', resultat: 'La solidarité donne du temps.', effet: { caisse: 800, opinion: 2 } },
                        { id: 'tenir', label: 'Tenir coûte que coûte', resultat: 'Certains ne peuvent plus suivre.', effet: { confiance: -5, interne: -5 } }
                    ])
            },
            recul: {
                min: 4,
                si: () => this.opinion >= 62,
                fiche: () => this.reponses('La direction recule',
                    'Avec l’opinion de votre côté, elle retire ses menaces et rouvre la porte.', [
                        { id: 'ok', label: 'En informer l’AG', resultat: 'Un premier recul. Il en annonce d’autres.', effet: { pression: -8, confiance: 5 } }
                    ], 'bien')
            }
        };
    }
}

Object.assign(Partie.prototype, VIE, CAMPAGNE, PARCOURS_REGLES, DEMARCHE, RENFORT, ANIMER, SCENE, SUIVI);

export { ENTREPRISE, EFFECTIF };
