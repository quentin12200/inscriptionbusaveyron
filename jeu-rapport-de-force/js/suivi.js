// Ce qui se paie et ce qui se suit : les mauvaises réponses laissent une trace, les oublis
// coûtent des cartes, les sympathisant·es se repèrent et se rencontrent, et qui n’a pas encore
// adhéré finit par y repenser. Ces méthodes complètent la classe Partie.

import { PERSONNES, PRENOMS, ZONES, zoneDe } from './donnees.js';
import { NOYAU } from './campagne.js';
import { ETAPES } from './demarche.js';

export const DELAI_TRACT = 20;                     // les syndiqué·es d’abord, les salarié·es ensuite
export const MUR = 55, MUR_ANNONCE = 30;           // le temps d’y repenser
export const REPERES_MAX = 3, REPERE_PERDU = 240;

const LIEUX_DITS = { atelier: 'à l’atelier', cour: 'du côté de la maintenance', logistique: 'à la logistique', bureaux: 'dans les bureaux' };

// L’approche à adopter, dite quand quelque chose a manqué. Dans l’ordre de la boucle
export const APPROCHES = {
    ecouter: { nom: 'Écouter', conseil: 'D’abord écouter, par une question ouverte. Puis renseigner sur son problème et son droit. Puis proposer : agir ensemble, et la carte.' },
    accueillir: { nom: 'Accueillir', conseil: 'Aller voir les sympathisant·es, remercier, écouter ce qui les a fait venir, proposer clairement la carte, puis accueillir : assemblée et « S’impliquer ».' },
    former: { nom: 'Former', conseil: 'Proposer « S’impliquer » à chaque nouvel·le adhérent·e : qui est formé agit et reste.' },
    informer: { nom: 'Informer', conseil: 'Les syndiqué·es d’abord, les salarié·es ensuite : tracter régulièrement, sur ce qui remonte des services.' },
    decider: { nom: 'Décider ensemble', conseil: 'Consulter, débattre en assemblée, voter, puis se répartir les tâches : des noms et des dates.' },
    demandes: { nom: 'Répondre', conseil: 'Les demandes des syndiqué·es passent avant le reste : écouter, renseigner sur le droit, agir à plusieurs.' },
    unir: { nom: 'Occuper le terrain', conseil: 'Face aux autres organisations : être dans tous les services avec nos revendications, et proposer d’agir ensemble.' }
};

// La démarche avant les élections, en bref, dans l’ordre des étapes
const DEMARCHE_EN_BREF = 'nos forces → le plan de travail → 1re AG des syndiqué·es → les tournées → 2e AG, cahier et liste → AG des salarié·es → le pointage';

// Ce qu’on laisse tomber : au bout de « grace » secondes, des cartes ne reviennent pas
export const OUBLIS = {
    formation: {
        grace: 120, si: (p) => p.adherents >= 8 && p.formes.impliquer * 3 < p.adherents && !p.session,
        approche: 'former',
        alerte: 'Peu de syndiqué·es formé·es : lance une formation', raison: 'personne ne leur a proposé de formation',
        lecon: 'La formation n’a pas suivi : un·e syndiqué·e qu’on ne forme pas reste spectateur, puis s’éloigne.'
    },
    tract: {
        grace: 180, depuis: (p) => p.tractLe, si: (p) => !p.tractEnCours && !p.campagne && !p.campagneCse && !p.demarche.tournee,
        approche: 'informer',
        alerte: 'Plus de tract depuis un moment : repars au contact', raison: 'on ne voit plus la CGT dans les services',
        lecon: 'Plus de tract : une CGT qu’on ne voit pas, on l’oublie.'
    },
    consultation: {
        grace: 240, depuis: (p) => p.consulteLe, si: (p) => p.adherents >= 6 && !p.demarche.tournee,
        approche: 'decider',
        alerte: 'Les syndiqué·es n’ont pas été consulté·es : tiens une assemblée', raison: 'tout se décide sans les consulter',
        lecon: 'Les syndiqué·es n’ont pas été consulté·es : ce sont les décideurs, pas un public.'
    },
    information: {
        grace: 45, si: (p) => p.infos < 50,
        approche: 'informer',
        alerte: 'Les syndiqué·es ne sont plus à jour : informe-les', raison: 'personne ne les tient au courant',
        lecon: 'L’information ne passait plus : sans nouvelles, on se sent dehors.'
    }
};

// Les sympathisant·es : on sait qui ils et elles sont, et pourquoi
export const SYMPATHIES = {
    tract: {
        comment: 'a gardé le tract et posé des questions',
        ouvre: '« J’ai gardé votre tract. Je l’ai même lu jusqu’au bout. »',
        chaud: 'Ça me fait vraiment plaisir que tu l’aies lu. Tu as cinq minutes ? Je t’offre le café.',
        confie: '« Ce qui m’a parlé, c’est qu’on écrive noir sur blanc ce qu’on se dit tout bas. Mais je me sens seul·e dans mon coin. »'
    },
    debrayage: {
        comment: 'était au débrayage',
        ouvre: '« L’autre jour, j’ai débrayé. C’était la première fois. »',
        chaud: 'Merci d’être sorti·e avec nous. Une première fois, ça compte. Comment tu l’as vécue ?',
        confie: '« J’avais le ventre noué. Et puis on était nombreux, et ça m’a fait du bien. J’ai peur que ça retombe. »'
    },
    tournee: {
        comment: 'a répondu longuement à la tournée',
        ouvre: '« C’est la première fois qu’on me demande ce qui ne va pas. »',
        chaud: 'Merci de nous avoir parlé franchement. Ce que tu as dit, on l’a noté, et il compte.',
        confie: '« Les horaires qui changent au dernier moment, je n’en peux plus. Je ne sais pas à qui le dire. »'
    },
    manif: {
        comment: 'a défilé avec la CGT',
        ouvre: '« Je ne pensais pas marcher un jour derrière une banderole. »',
        chaud: 'Et tu l’as fait, avec nous. Ça m’a fait chaud au cœur de te voir. Viens t’asseoir.',
        confie: '« J’ai des questions. Une carte, c’est pour les gens qui savent parler, non ? »'
    },
    nouvelles: {
        comment: 'vient souvent demander des nouvelles',
        ouvre: '« Alors, ça avance, avec la direction ? »',
        chaud: 'Ça avance, et ça me touche que tu suives. Tu as un moment ? Je te raconte, et tu me dis ce que tu en penses.',
        confie: '« Je suis d’accord avec vous sur presque tout. Je n’ai juste jamais osé demander comment on fait. »'
    }
};
const ELLES = new Set(['Aline', 'Julie', 'Sonia', 'Chloé', 'Amel', 'Léa', 'Nathalie', 'Rosa', 'Gwen', 'Manon', 'Yasmine', 'Céline', 'Patricia', 'Awa', 'Lina', 'Sophie']);

export const SUIVI = {
    // ---------- Les mauvaises réponses laissent une trace ----------
    noterErreur(lecon, approche = 'ecouter') {
        if (!lecon) return;
        this.erreurs[lecon] = (this.erreurs[lecon] || 0) + 1;
        this.approches[lecon] = approche;
    },

    // Une réponse qui ferme : la personne s’en souvient, et ça se raconte autour d’elle
    maladresse(p, lecon) {
        this.noterErreur(lecon);
        p.gaffes = (p.gaffes || 0) + 1;
        if (p.niveau >= 4) return;
        const avant = this.echos[p.zone] || 0;
        this.echos[p.zone] = Math.min(5, avant + 1);
        if (this.faits.section) this.faute(2);
        // À force, des syndiqué·es doutent : une carte ou plus ne revient pas
        if (this.faits.section && ++this.nMaladresses % 4 === 0) {
            const n = this.perdreCartes(Math.min(this.adherents - NOYAU, Math.max(1, Math.round(this.adherents * 0.05))));
            if (n) this.annoncer(`📉 ${n} syndiqué·e(s) rendent leur carte : « On nous répond à côté. »`, 'patron');
        }
        if (avant === 1) this.annoncer(`🗣 Ça se raconte ${LIEUX_DITS[p.zone]} : « La CGT parle sans écouter. » Les collègues se méfient.`, 'patron');
    },

    // Au-delà de quelques faux pas, les erreurs pèsent : sur le rapport de force et aux élections
    passif() {
        const total = Object.values(this.erreurs).reduce((s, n) => s + n, 0);
        return Math.min(30, Math.round(Math.max(0, total - 8) * 1.2));
    },
    echosEnTout() { return Object.values(this.echos).reduce((s, n) => s + n, 0); },
    // De combien une personne est plus difficile à convaincre
    mefiance(p) {
        if (p.niveau >= 4) return 0;
        return Math.min(0.3, 0.07 * (this.echos[p.zone] || 0) + 0.015 * this.echosEnTout());
    },
    // La méfiance freine, sans jamais fermer complètement la porte
    avecMefiance(chances, p) { return Math.max(Math.min(chances, 0.25), chances - this.mefiance(p)); },
    // Ce qui reste d’un tract ou d’une campagne quand on parle mal de nous
    rumeur() { return 1 - Math.min(0.55, 0.05 * this.echosEnTout()); },

    // Un tract bien distribué fait taire une rumeur, là où elle est la plus forte
    dementir() {
        const [pire] = Object.entries(this.echos).sort((a, b) => b[1] - a[1]);
        if (pire && pire[1] > 0) this.echos[pire[0]] = pire[1] - 1;
    },

    // ---------- Les oublis ----------
    aConsulte() { this.consulteLe = this.horloge; },

    // Depuis quand l’oubli dure : null tant qu’il n’y en a pas
    debutOubli(id) {
        const o = OUBLIS[id];
        if (!o.si(this)) return null;
        this.depuis[id] ??= this.horloge;
        return Math.max(this.depuis[id], o.depuis?.(this) ?? 0);
    },

    // On note quand chaque oubli commence, et on l’efface dès qu’il est réparé
    dater() {
        if (!this.faits.section) return;
        for (const id of Object.keys(OUBLIS)) if (this.debutOubli(id) === null) delete this.depuis[id];
    },

    // Les oublis en cours, qu’on voit à l’écran avant qu’ils ne coûtent
    oublis() {
        if (!this.faits.section) return [];
        return Object.keys(OUBLIS).filter((id) => {
            const debut = this.debutOubli(id);
            return debut !== null && this.horloge - debut >= OUBLIS[id].grace / 2;
        });
    },

    peserOublis() {
        const dus = [];
        for (const id of Object.keys(OUBLIS)) {
            const debut = this.debutOubli(id);
            if (debut !== null && this.horloge - debut >= OUBLIS[id].grace) dus.push(id);
        }
        if (!dus.length) return;
        let cartes = 0;
        for (const id of dus) {
            this.noterErreur(OUBLIS[id].lecon, OUBLIS[id].approche);
            const part = Math.max(1, Math.round(this.adherents * (this.avs ? 0.03 : 0.06)));
            cartes += this.perdreCartes(Math.min(this.adherents - NOYAU, part));
        }
        // Les salarié·es le voient aussi : des sympathisant·es s’éloignent
        const partis = Math.min(this.sympathisants, Math.ceil(this.sympathisants * 0.05 * dus.length));
        this.interne -= partis; // des personnes, comptées une par une
        this.changer({ confiance: -2 * dus.length });
        const raisons = dus.map((id) => OUBLIS[id].raison).join(' ; ');
        this.annoncer(cartes
            ? `📉 ${cartes} syndiqué·e(s) ne reprennent pas leur carte : ${raisons}.`
            : `📉 Des sympathisant·es s’éloignent : ${raisons}.`, 'patron');
    },

    // ---------- Les sympathisant·es repéré·es ----------
    reperer(quoi) {
        if (this.niveau < 2 || this.reperes.length >= REPERES_MAX || this.sympathisants - this.reperes.length < 1) return false;
        const pris = new Set([...PERSONNES.map((p) => p.nom), ...this.reperesVus]);
        const libres = PRENOMS.filter((n) => !pris.has(n));
        if (!libres.length) { this.reperesVus = []; return false; }
        const nom = this.tirer(libres), zone = this.tirer(ZONES);
        this.reperesVus.push(nom);
        this.reperes.push({ id: `y${++this.nReperes}`, nom, zone: zone.id, quoi, age: 0, repos: 0 });
        this.annoncer(`🤝 ${nom} (${zone.court}) ${SYMPATHIES[quoi].comment} : va lui proposer la carte.`, 'bien');
        return true;
    },

    // La rencontre : accueillir, écouter, puis proposer clairement
    ficheSympathisant(id) {
        const x = this.reperes.find((y) => y.id === id);
        if (!x) return this.info('Déjà fait', 'Un·e camarade est passé·e.');
        const s = SYMPATHIES[x.quoi], elle = ELLES.has(x.nom);
        const etat = { x, s, elle, chaleur: 0, humeur: 1, fil: [], dit: '' };
        const temps = (ligne, options, suite) => {
            const choix = this.melanger([...options]);
            return {
                genre: 'dialogue', titre: `${x.nom} — sympathisant·e`, texte: ligne,
                sousTexte: etat.dit ? `Rémi : « ${etat.dit} »` : `${x.nom} ${s.comment}.`,
                scene: this.decorSympathie(etat, ligne),
                choix: choix.map((c) => ({ id: c.id, label: `« ${c.dis} »` })),
                suite: ([c]) => {
                    const o = choix.find((y) => y.id === c);
                    if (!o || !this.reperes.includes(x)) return null;
                    etat.chaleur += o.o;
                    etat.humeur = Math.max(0, Math.min(3, etat.humeur + o.o));
                    if (o.o < 0) this.noterErreur(o.note, 'accueillir');
                    etat.fil.push({ moi: false, t: ligne }, { moi: true, t: o.dis });
                    etat.dit = o.dis;
                    return suite(o);
                }
            };
        };
        return temps(s.ouvre, [
            { id: 'chaud', dis: s.chaud, o: 1 },
            { id: 'tiede', dis: 'Ah oui ? Et tu en penses quoi, alors ?', o: 0 },
            { id: 'froid', dis: 'Bon, tu es avec nous : voilà le bulletin, remplis-le.', o: -1, note: 'Sortir le bulletin d’entrée : la personne se sent comptée, pas accueillie.' }
        ], () => temps('« … Ça fait du bien qu’on prenne le temps. »', [
            { id: 'chaud', dis: 'Et toi, qu’est-ce que tu voudrais voir changer dans ton service ?', o: 1 },
            { id: 'tiede', dis: 'La CGT a une longue histoire, je vais te la raconter.', o: 0 },
            { id: 'froid', dis: 'De toute façon, il n’y a que nous qui faisons quelque chose.', o: -1, note: 'Parler des autres au lieu d’écouter la personne.' }
        ], () => temps(s.confie, [
            { id: 'chaud', dis: 'Tu n’es plus seul·e : tu en es déjà. Prends ta carte, tu décideras avec nous. C’est 1 % du salaire net, et une partie revient en crédit d’impôt.', o: 1 },
            { id: 'tiede', dis: 'Si un jour tu veux t’organiser, tu sais où me trouver.', o: -1, note: 'Ne pas oser proposer : la carte ne vient pas toute seule.' },
            { id: 'froid', dis: 'Prends-la, va, ça ne t’engage à rien.', o: -1, note: 'Dire que la carte n’engage à rien : on y devient acteur et décideur.' }
        ], (dernier) => this.conclureSympathie(etat, dernier))));
    },

    decorSympathie(etat, ligne) {
        const { x, s, elle } = etat;
        const rang = (this.nReperes + x.nom.length) % 3;
        return {
            qui: `${elle ? 'sympa_elle' : 'sympa_il'}${rang}`, nom: x.nom, lieu: ZONES.find((z) => z.id === x.zone).nom,
            caractere: `Sympathisant·e : ${s.comment}.`, humeur: etat.humeur, elle,
            dispose: ['fermé', 'sur la réserve', 'attentif', 'ouvert'][etat.humeur] + (elle && etat.humeur !== 1 ? 'e' : ''),
            pause: null, pauseMax: 0, ligne, fil: etat.fil.slice(-3), mots: {}, notes: {}
        };
    },

    conclureSympathie(etat, dernier) {
        const { x, chaleur } = etat;
        // Sans proposition claire, pas de carte, si chaleureux qu’on ait été
        const chances = dernier.id !== 'chaud' ? 0 : (chaleur >= 3 ? 1 : chaleur === 2 ? 0.75 : 0.3);
        this.jour += 1;
        if (this.rng() < chances && this.syndiquer(1)) {
            this.reperes = this.reperes.filter((y) => y !== x);
            this.effets.push({ type: 'adhesion' });
            return {
                genre: 'action', titre: `${x.nom} adhère à la CGT`,
                texte: '« Bon… d’accord. Et maintenant, je fais quoi ? »',
                choix: [
                    { id: 'accueil', label: 'Lui remettre sa carte, l’inviter à la prochaine assemblée et proposer « S’impliquer »' },
                    { id: 'seul', label: 'Lui remettre sa carte : on se reverra bien' }
                ],
                suite: ([c]) => {
                    if (c === 'accueil') {
                        this.reparer(3);
                        this.changer({ confiance: 3 });
                        return this.info('Bienvenue', `${x.nom} repart avec une date, un nom à appeler et une place parmi les autres.`, 'Une adhésion s’accueille : sinon la carte ne se renouvelle pas.');
                    }
                    this.faute(4);
                    this.noterErreur('Une adhésion sans accueil : la carte ne se renouvelle pas toute seule.', 'accueillir');
                    return this.info('La carte est prise', 'Et après ? Personne ne lui a dit où venir.', 'Accueillir, inviter, former : c’est la suite de l’adhésion.');
                }
            };
        }
        if (chaleur <= 0) {
            this.reperes = this.reperes.filter((y) => y !== x);
            this.interne -= Math.min(1, this.sympathisants);
            this.changer({ confiance: -2 });
            return this.info(`${x.nom} prend ses distances`, '« Je vais y aller. »', 'Une personne qui s’approche s’accueille chaleureusement : on écoute avant de proposer.');
        }
        x.repos = MUR;
        x.age = 0;
        return this.info('Pas encore', '« Laisse-moi y penser. »', 'La porte reste ouverte : repasse un peu plus tard, avec une proposition claire.');
    },

    // La campagne va d’abord voir celles et ceux qu’on a repéré·es
    cartesDeCampagne(zone, voulu) {
        const sympas = this.sympathisants;
        return Math.min(voulu, sympas) + Math.round(Math.max(0, voulu - sympas) * 0.4);
    },
    visiterReperes(zone, cartes) {
        let reste = cartes;
        this.reperes = this.reperes.filter((x) => x.zone !== zone || reste-- <= 0);
        for (const p of this.personnes) {
            if (reste <= 0) break;
            if (p.niveau < 4 && p.rejoint && !p.adherent && !p.autres?.length && zoneDe(p) === zone) {
                p.adherent = true;
                p.mur = false;
                if (!this.cartesNommees.includes(p.id)) this.cartesNommees.push(p.id);
                reste--;
            }
        }
    },

    // ---------- Y repenser ----------
    murir(p, attente = MUR) {
        if (p.adherent) return;
        p.murit = attente;
        p.mur = false;
    },

    // « Tu devais me reparler de l’adhésion » : la personne a réfléchi
    ficheMur(p) {
        const annonce = p.annonce;
        p.mur = false;
        p.annonce = false;
        p.gaffes = 0;
        return {
            genre: 'dialogue',
            titre: `${p.nom} — ${p.role}`,
            texte: annonce ? '« Tu devais me reparler de l’adhésion. Vas-y, je t’écoute. »' : '« Tiens, Rémi. J’ai repensé à ce qu’on s’est dit. »',
            sousTexte: `${p.nom} a eu le temps d’y réfléchir.`,
            choix: [
                { id: 'carte', label: p.niveau >= 4 ? 'Lui proposer d’agir ensemble' : 'Lui proposer l’adhésion' },
                { id: 'ok', label: 'Pas maintenant' }
            ],
            suite: ([c]) => {
                if (c !== 'carte') { this.murir(p); return null; }
                if (p.niveau >= 4) return this.accueillir(p, false);
                if (!p.rejoint) {
                    p.rejoint = true;
                    p.revoir = 'attente';
                    this.changer({ interne: 1 });
                    this.effets.push({ type: 'rejoint', id: p.id });
                }
                p.chaud = true;
                this.murir(p); // si ce n’est pas pour cette fois
                return this.sceneCarte(p, null, true);
            }
        };
    },

    // Appelé à chaque instant
    suivre(dt) {
        this.dater();
        // Avec le temps, les langues se lassent
        if ((this.prochainOubliDesLangues -= dt) <= 0) { this.prochainOubliDesLangues = 60; this.dementir(); }
        if (this.tractEnCours && (this.tractEnCours.reste -= dt) <= 0) this.distribuerAuxSalaries();
        for (const p of this.personnes) {
            if (!p.murit || (p.murit -= dt) > 0) continue;
            p.murit = 0;
            if (p.adherent) continue;
            // Après une conversation ratée, il faudra d’abord qu’un tract tourne
            if (p.gaffes >= 2) { p.aRevoir = true; continue; }
            p.mur = true;
            p.attente = 0;
            this.annoncer(`✨ ${p.nom} a repensé à votre discussion : repasse la voir.`, 'bien');
        }
        for (const x of this.reperes) { x.age += dt; if (x.repos > 0) x.repos -= dt; }
        const perdus = this.reperes.filter((x) => x.age > REPERE_PERDU);
        if (perdus.length) {
            this.reperes = this.reperes.filter((x) => x.age <= REPERE_PERDU);
            this.interne -= Math.min(perdus.length, this.sympathisants);
            this.changer({ confiance: -2 });
            this.noterErreur('Des sympathisant·es repéré·es, et personne n’est allé leur proposer la carte.', 'accueillir');
            this.annoncer(`📉 ${perdus.map((x) => x.nom).join(', ')} : personne n’est venu proposer la carte.`, 'patron');
        }
        if (this.niveau >= 2 && (this.prochainRepere -= dt) <= 0) {
            this.prochainRepere = 60;
            this.reperer('nouvelles');
        }
    },

    // Ce qui attend, en quelques mots, à côté des objectifs
    alertes() {
        const lignes = this.oublis().map((id) => `⚠️ ${OUBLIS[id].alerte}`);
        const poids = Math.round(this.passif() * 0.6);
        if (poids) lignes.unshift(`⚠️ Les erreurs pèsent : −${poids} sur le rapport de force`);
        const retards = this.retards();
        if (retards) lignes.unshift(`⚠️ ${retards} demande${retards > 1 ? 's' : ''} en retard : réponds d’abord`);
        if (this.reperes.length) lignes.push(`🤝 ${this.reperes.length} sympathisant·es à aller voir : ${this.reperes.map((x) => x.nom).join(', ')}`);
        const murs = this.personnes.filter((p) => p.mur && !p.adherent && p.niveau <= this.niveau);
        if (murs.length) lignes.push(`✨ À revoir : ${murs.map((p) => p.nom).join(', ')}`);
        return lignes;
    },

    // Le bilan : ce qui a coûté, du plus répété au moins répété
    lecons() {
        const erreurs = Object.entries(this.erreurs).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (!erreurs.length) return [{ nom: 'Sans faute', texte: 'Écouter, proposer, former, informer, décider ensemble : rien n’a été laissé de côté.' }];
        return erreurs.map(([texte, n]) => ({ nom: n > 1 ? `À revoir (${n} fois)` : 'À revoir', texte }));
    },

    // L’approche à adopter, pour ce qui a manqué seulement ; et les étapes avant les élections
    conseils(victoire) {
        const manques = new Set(Object.keys(this.erreurs).map((l) => this.approches[l]));
        const lignes = Object.entries(APPROCHES).filter(([id]) => manques.has(id)).map(([, a]) => ({ nom: `👉 ${a.nom}`, texte: a.conseil }));
        const faites = this.etapesFaites();
        if (!victoire && faites < ETAPES.length) {
            lignes.push({ nom: '👉 La démarche', texte: `Avant les élections : ${DEMARCHE_EN_BREF}. Étapes faites : ${faites} sur ${ETAPES.length}.` });
        }
        return lignes;
    }
};
