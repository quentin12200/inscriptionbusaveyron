// La vie du syndicat et ses conséquences : campagnes décidées en assemblée, élections préparées
// service par service, et la place qu'une autre organisation prend quand la CGT ne l'occupe pas.
// Ces méthodes complètent la classe Partie.

import { ZONES, EFFECTIF, REFRAIN } from './donnees.js';
import { ETAPES } from './demarche.js';

// Au-delà de ce délai, une demande est en retard ; bien plus tard, la personne rend sa carte
export const DELAI_RETARD = 60;
export const DELAI_PERDU = 150;
// En dessous de ce nombre de syndiqué·es, il y a une place à prendre
export const ATTENDU = { 2: 8, 3: 28, 4: 55, 5: 70 };
// Le noyau qui reste quoi qu'il arrive : on peut toujours repartir de là
export const NOYAU = 8;
// Une campagne prend du temps : un service après l'autre
const PAS_SYNDICALISATION = 8;
const PAS_CSE = 6;
// Pendant la campagne des élections, le syndicat mène le reste : rien à choisir, on le voit se faire.
// [secondes après, message]
const TRAVAUX_CAMPAGNE = [
    [1, '🤝 Protocole préélectoral (PAP) : le syndicat le négocie… en cours'],
    [6, '✔ Protocole préélectoral (PAP) : négocié par le syndicat'],
    [9, '📣 Communication de campagne : en cours, le syndicat s’en charge'],
    [14, '✔ Communication de campagne : lancée'],
    [17, '📝 Profession de foi : le syndicat la rédige… en cours'],
    [22, '✔ Profession de foi : déposée'],
    [25, '📄 Tracts : le syndicat les prépare… en cours'],
    [30, '✔ Tracts : distribués'],
    [34, '🗳️ Jour du vote : le syndicat est sur le pont… en cours']
];
const TRAVAUX_SCRUTIN = [
    [1, '✔ Jour du vote : les bulletins sont dépouillés'],
    [4, '📰 Tract du lendemain : le syndicat le rédige… en cours'],
    [10, `✔ Tract du lendemain distribué : « Merci. ${REFRAIN}. »`]
];

const borne = (v, min, max) => Math.max(min, Math.min(max, v));

// Les autres organisations, proches de la direction : quelques cartes au départ, et des manœuvres
// dès que la CGT est peu nombreuse
export const AUTRES_OS = { lc: 'LC', lpc: 'LPC', fola: 'FOLA' };
export const nomOS = (id) => AUTRES_OS[id] || AUTRES_OS.lc;
export const laOS = (id) => (id === 'fola' ? nomOS(id) : `la ${nomOS(id)}`);
export const Majuscule = (s) => s[0].toUpperCase() + s.slice(1);

export const CAMPAGNE = {
    // ---------- La vie du syndicat ----------
    retards() { return this.demandesSyndiques.filter((x) => x.age > DELAI_RETARD).length; },

    // Sur 100 : répondre, informer, former, décider ensemble. Les mauvais choix laissent une trace
    vieSyndicale() {
        let v = 65 - 4 * this.demandesSyndiques.length - 12 * this.retards() - this.malaise;
        if (this.faits.section) v += this.infos >= 80 ? 5 : -(80 - this.infos) * 0.35;
        v += 12 * Math.min(1, this.formes.impliquer / this.adherents);
        v += Math.min(8, 2 * Object.keys(this.sections).length) + Math.min(8, 2 * this.decisions.length);
        v += (this.faits.syndicat ? 4 : 0) + Math.min(6, 2 * this.stats.tenues);
        v += this.avs ? 3 : 0; // quelqu’un suit les syndiqué·es
        return Math.round(borne(v, 0, 100));
    },

    faute(poids) { this.malaise = Math.min(50, this.malaise + poids); },
    reparer(poids) { this.malaise = Math.max(0, this.malaise - poids); },

    // Pourquoi des syndiqué·es s'éloignent : la raison la plus forte du moment
    raisonDuMalaise() {
        if (this.retards()) return 'des demandes restent sans réponse';
        if (this.infos < 60) return 'plus personne ne sait ce que fait le syndicat';
        if (this.malaise > 12) return 'trop de choses ont été décidées sans eux';
        return 'le syndicat ne se voit plus dans les services';
    },

    perdreCartes(nombre) {
        const n = Math.min(nombre, this.adherents - 1);
        if (n <= 0) return 0;
        this.refrain(); // dans les coups durs aussi
        this.adherents -= n;
        this.cartesPerdues += n;
        this.formes.impliquer = Math.min(this.formes.impliquer, this.adherents);
        this.formes.participer = Math.min(this.formes.participer, this.formes.impliquer);
        this.repartir();
        return n;
    },

    servicesVides() { return ZONES.filter((z) => !this.nombreZone(z.id)); },

    effectifsOS() { return Object.keys(AUTRES_OS).map((id) => `${nomOS(id)} ${this.autres[id]}`).join(' · '); },
    // Celle qui a le plus de cartes : c’est elle que la direction met en avant
    plusForteOS() {
        const max = Math.max(...Object.values(this.autres));
        return this.tirer(Object.keys(this.autres).filter((id) => this.autres[id] === max));
    },
    cartesOS(id, n) { this.autres[id] = borne(this.autres[id] + n, 1, 25); },

    // Appelé à chaque instant : campagnes, usure ou élan, et la concurrence qui guette
    animer(dt) {
        this.avancerTravaux(dt);
        if (this.campagne && (this.campagne.prochain -= dt) <= 0) this.pasDeCampagne();
        if (this.campagneCse && (this.campagneCse.prochain -= dt) <= 0) this.pasDeCampagneCse();
        if (this.demarche.tournee && (this.demarche.tournee.prochain -= dt) <= 0) this.pasDeTournee();
        this.malaise = Math.max(0, this.malaise - 0.06 * dt);
        if (this.niveau < 2) return;
        if (!this.rival && !this.rivalPret) this.guetter(dt);
        if ((this.prochaineVie -= dt) <= 0) {
            this.prochaineVie = 45;
            this.vivre();
        }
    },

    prevoir(travaux) { this.travaux.push(...travaux.map(([dans, texte]) => ({ dans, texte }))); },

    avancerTravaux(dt) {
        if (!this.travaux.length) return;
        for (const t of this.travaux) t.dans -= dt;
        for (const t of this.travaux.filter((x) => x.dans <= 0)) this.annoncer(t.texte, 'syndicat');
        this.travaux = this.travaux.filter((x) => x.dans > 0);
    },

    // Une place vide finit par être occupée
    guetter(dt) {
        let faiblesse = 0;
        if (this.adherents < ATTENDU[this.niveau]) faiblesse += 0.55;
        if (this.faits.section && this.servicesVides().length >= 4) faiblesse += 0.25;
        faiblesse += 0.35 * this.retards();
        if (this.faits.section && this.vieSyndicale() < 45) faiblesse += 0.5;
        // Une campagne en cours occupe le terrain
        if (this.campagne || this.campagneCse || this.demarche.tournee) faiblesse = 0;
        this.risque = borne(this.risque + (faiblesse || -0.8) * dt, -40, 100);
        if (this.risque < 20) this.rivalAnnonce = false;
        if (this.risque >= 55 && !this.rivalAnnonce) {
            this.rivalAnnonce = true;
            this.annoncer('« La CGT, ils sont combien au juste ? » Une autre organisation pourrait s’installer : il faut des syndiqué·es, et dans les services.', 'patron');
        }
        if (this.risque >= 100) this.rivalPret = true;
    },

    vivre() {
        if (!this.faits.section) return;
        this.peserOublis();
        const vie = this.vieSyndicale();
        if (vie < 40 && this.adherents > NOYAU) {
            // Des syndiqué·es suivi·es (AVS) partent deux fois moins
            const n = this.perdreCartes(Math.min(this.adherents - NOYAU, Math.max(1, Math.round(this.adherents * (this.avs ? 0.03 : 0.06)))));
            if (n) this.annoncer(`${n} syndiqué·e(s) ne reprennent pas leur carte : ${this.raisonDuMalaise()}.`, 'patron');
        }
        const r = this.rival;
        const faible = this.adherents < ATTENDU[this.niveau] || this.retards() > 0 || vie < 50;
        for (const id of Object.keys(AUTRES_OS)) {
            if (faible) { if (this.rng() < (r?.org === id ? 0.8 : 0.2)) this.cartesOS(id, 1); }
            else if (vie >= 60 && this.rng() < 0.35) this.cartesOS(id, -1);
        }
        if (!r) return;
        r.audience = Math.min(40, r.audience + (faible ? 4 : -6));
        if (r.audience <= 0) {
            this.rival = null;
            this.risque = -40;
            this.annoncer(`${Majuscule(laOS(r.org))} n’attire plus personne : les collègues savent à qui parler.`, 'victoire');
        } else if (faible && r.audience >= 24 && this.adherents > NOYAU && this.perdreCartes(1)) {
            this.annoncer('Un·e syndiqué·e part voir ailleurs.', 'patron');
        }
    },

    // ---------- Une autre organisation ----------
    ficheRival() {
        this.rivalPret = false;
        const maison = this.rng() < 0.5;
        const org = this.plusForteOS(), la = laOS(org);
        this.cartesOS(org, 2);
        this.rival = { org, type: maison ? 'maison' : 'os', audience: 18 };
        const options = [
            { id: 'terrain', label: 'Réunir les syndiqué·es : chacun·e va voir son service, avec nos revendications', audience: 12, effet: { confiance: 3 },
                resultat: 'On ne répond pas avec des noms d’oiseaux, mais avec des visages et un cahier. Il faudra tenir dans la durée.' },
            { id: 'insulte', label: 'Sortir un tract qui les traite de vendus', audience: 24, effet: { confiance: -5, opinion: -4 }, faute: 10,
                resultat: 'Les collègues y voient une querelle entre syndicats. Le tract finit à la poubelle.' },
            { id: 'ignorer', label: 'Les ignorer : ça ne prendra pas', audience: 26, effet: { confiance: -2 },
                resultat: 'Ils occupent les services où personne de la CGT ne passe.' }
        ];
        if (maison) options.unshift({ id: 'preuves', label: 'Noter les faits : l’employeur n’a pas le droit de favoriser un syndicat', audience: 10, effet: { pression: -2 },
            resultat: 'Local prêté, réunions payées : tout est consigné. L’employeur ne doit faire pression ni pour ni contre un syndicat (article L2141-7), et l’indépendance est exigée pour être représentatif (article L2121-1).' });
        return {
            genre: 'patron',
            titre: maison ? `La direction pousse ${la}` : `${Majuscule(la)} s’installe`,
            texte: maison
                ? `${Majuscule(la)} obtient un local en deux jours et ses réunions sur le temps de travail. Son mot d’ordre : « Avec nous, pas de conflit. »`
                : `${Majuscule(la)} distribue ses tracts. « La CGT ? On ne la voit jamais dans notre service. » Elle présentera une liste aux élections.`,
            sousTexte: `${this.adherents} syndiqué·es CGT, ${ZONES.length - this.servicesVides().length} services sur ${ZONES.length} : une place vide finit par être occupée.`,
            choix: options.map((o) => ({ id: o.id, label: o.label })),
            suite: ([c]) => {
                const o = options.find((x) => x.id === c);
                this.rival.audience = o.audience;
                this.changer(o.effet);
                if (o.faute) this.faute(o.faute);
                this.refrain();
                return this.info(`Face à ${la}`, o.resultat,
                    'Il recule quand la CGT grandit, répond à ses syndiqué·es et va dans tous les services.');
            }
        };
    },

    a_rival() {
        const r = this.rival;
        if (!r) return null;
        const couverts = ZONES.length - this.servicesVides().length;
        return {
            genre: 'action',
            titre: `Face à ${laOS(r.org)}`,
            texte: `Syndiqué·es : ${this.effectifsOS()}. Son audience : environ ${r.audience} %. La CGT a des syndiqué·es dans ${couverts} services sur ${ZONES.length}.`,
            choix: [
                { id: 'terrain', label: 'Tournée des services avec les syndiqué·es, cahier en main', detail: 'D’autant plus fort qu’il y a du monde partout.' },
                r.type === 'maison'
                    ? { id: 'preuves', label: 'Porter les preuves du coup de pouce patronal', detail: this.faits.elus ? 'Avec les élu·es : écrit à la direction et à l’inspection du travail.' : 'Plus fort avec des élu·es au CSE.' }
                    : { id: 'unite', label: 'Proposer d’agir ensemble sur des points communs', detail: 'Les salarié·es jugent sur les actes.' },
                { id: 'insulte', label: 'Les attaquer dans un tract', detail: 'Ça soulage. Ça fait fuir.' },
                { id: 'non', label: 'Plus tard' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.delais.rival = 45;
                this.jour += 1;
                let recul;
                if (c === 'terrain') { recul = 3 + Math.round(8 * couverts / ZONES.length); this.changer({ confiance: 2, interne: 2 }); }
                else if (c === 'preuves') { recul = this.faits.elus ? 10 : 6; this.changer({ pression: -2 }); }
                else if (c === 'unite') { recul = 7; this.changer({ opinion: 2, confiance: 1 }); }
                else { recul = -5; this.changer({ confiance: -4 }); this.faute(8); this.noterErreur('Attaquer les autres organisations au lieu de proposer leur fait de la publicité.', 'unir'); }
                r.audience = Math.min(40, r.audience - recul);
                if (r.audience <= 0) {
                    this.rival = null;
                    this.risque = -40;
                    return this.info('La place est reprise', 'Les collègues ne s’y trompent pas : on voit qui est là, tous les jours.');
                }
                return this.info(recul > 0 ? 'Ils reculent' : 'Ils en profitent', `Son audience : environ ${r.audience} %.`, recul > 0 ? 'Le terrain se regagne service par service.' : 'Attaquer au lieu de proposer leur fait de la publicité.');
            }
        };
    },

    // ---------- Les manœuvres avec la direction, quand la CGT est peu nombreuse ----------
    ficheManoeuvre() {
        const org = this.plusForteOS(), la = laOS(org), n = this.autres[org];
        const options = [
            { id: 'faits', label: 'Informer avec les faits : ce qui est proposé, ce qui manque', cartes: -1, effet: { confiance: 3, opinion: 2 },
                resultat: 'Les collègues comparent. Une prime unique ne fait pas un salaire.' },
            { id: 'terrain', label: 'Aller voir les collègues avec nos syndiqué·es, service par service', cartes: 0, effet: { confiance: 4, interne: 3 },
                resultat: 'Dans les services, la question devient : « Qui nous a demandé notre avis ? »' },
            { id: 'insulte', label: 'Les traiter de vendus dans un tract', cartes: 1, effet: { confiance: -5, opinion: -4 }, faute: 8,
                resultat: 'On parle de la querelle, plus de l’arrangement. Ils se posent en victimes.' },
            { id: 'rien', label: 'Laisser passer', cartes: 2, effet: { confiance: -3, pression: 2 },
                resultat: 'L’arrangement passe pour une avancée. Des collègues prennent leur carte chez eux.' }
        ];
        return {
            genre: 'patron',
            titre: `La direction s’arrange avec ${la}`,
            texte: `Réunion à huis clos, puis un communiqué commun : « Une prime pour calmer le jeu, et pas de débrayage. » Avec ${n} syndiqué·e${n > 1 ? 's' : ''}, ${la} parle au nom de « tous les salariés ».`,
            sousTexte: `CGT ${this.adherents} · ${this.effectifsOS()}. La manœuvre prend quand la CGT est peu nombreuse.`,
            choix: options.map((o) => ({ id: o.id, label: o.label })),
            suite: ([c]) => {
                const o = options.find((x) => x.id === c);
                this.changer(o.effet);
                this.cartesOS(org, o.cartes);
                if (o.faute) this.faute(o.faute);
                this.refrain();
                return this.info(`Face à ${la}`, o.resultat, 'Elles et ils manœuvrent d’autant moins que la CGT grandit.');
            }
        };
    },

    // ---------- La campagne de syndicalisation : décidée en AG, menée par toutes et tous ----------
    etatServices() {
        return ZONES.map((z) => {
            const n = this.nombreZone(z.id);
            return { nom: z.nom, texte: n ? `${n} syndiqué·e${n > 1 ? 's' : ''} sur ${z.effectif}` : `personne sur ${z.effectif}` };
        });
    },

    // Avant la section, Rémi ne peut proposer la carte qu'autour de lui, un par un
    tourDeRemi() {
        this.delais.syndiquer = 20;
        this.jour += 1;
        const n = this.rng() < 0.35 + this.confiance * 0.006 ? this.syndiquer(1) : 0;
        if (n) this.effets.push({ type: 'adhesion' });
        return this.info('Autour de toi', n ? `Un collègue prend sa carte. Vous êtes ${this.adherents}.` : '« Je vais réfléchir. » Personne ne prend sa carte cette fois.',
            'À deux, on crée la section : ensuite, la campagne se décide en assemblée et tout le monde y participe.');
    },

    a_syndiquer() {
        if (!this.faits.section) return this.tourDeRemi();
        const couverts = ZONES.length - this.servicesVides().length;
        return {
            genre: 'action',
            titre: 'Assemblée des syndiqué·es : aller vers les collègues ?',
            texte: `Vous êtes ${this.adherents} syndiqué·es. La CGT a quelqu’un dans ${couverts} services sur ${ZONES.length}. Une campagne se décide ensemble : sinon, personne ne la fait.`,
            lignes: this.etatServices(),
            choix: [
                { id: 'tous', label: 'Chaque service fait sa campagne, et des binômes vont là où il n’y a personne', detail: 'Tout le monde a une tâche.' },
                { id: 'presents', label: 'Chacun·e dans son service, et c’est tout', detail: 'Les services sans syndiqué·es attendront.' },
                { id: 'seul', label: '« Pas la peine de voter, je m’en occupe. »', detail: 'Une seule personne fait tout le tour.' },
                { id: 'non', label: 'Pas encore' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                if (c === 'seul') {
                    this.delais.syndiquer = 25;
                    this.jour += 2;
                    this.faute(8);
                    this.noterErreur('Une campagne se décide et se mène avec les syndiqué·es, pas seul.', 'decider');
                    this.changer({ confiance: -3 });
                    const n = this.syndiquer(1);
                    return this.info('Seul, on ne va pas loin', `Après des jours de tour, ${n} carte. « On ne nous a rien demandé. »`, 'La force vient du collectif : la campagne doit être celle des syndiqué·es.');
                }
                const vote = this.voterSyndiques(0.74 + (this.vieSyndicale() - 50) * 0.004 + (this.confiance - 50) * 0.004);
                if (!vote.adopte) {
                    this.delais.syndiquer = 20;
                    return { ...this.info('L’assemblée n’est pas prête', '« Commençons par répondre à ce qui nous remonte. »', 'La confiance et la vie du syndicat comptent : réponds, informe, puis repropose.'), vote };
                }
                this.aConsulte();
                this.lancerCampagne(c);
                return { ...this.info('La campagne est lancée', 'Elle prend du temps : un service après l’autre, les syndiqué·es vont voir leurs collègues.', 'Pendant ce temps, continue : réponds aux demandes, informe, mobilise.'), vote };
            }
        };
    },

    lancerCampagne(mode) {
        const reserve = Math.max(this.interne + 1 - this.adherents, this.adherents);
        const appuis = (this.faits.elus ? 1 : 0) + (this.faits.ul ? 1 : 0) + this.relais.length + (this.faits.heuresCamarade ? 3 : 0) + (this.faits.rp ? 2 : 0);
        const formes = 1 + 0.5 * Math.min(1, this.formes.impliquer / this.adherents) + 0.3 * this.savoir.renforcer;
        // Ce que toute la campagne peut espérer ramener, selon l'état du syndicat
        const force = Math.max(7, reserve * (0.06 + this.confiance * 0.0022) * formes * 1.8 + appuis * 2) * (0.5 + this.vieSyndicale() / 140) * this.rumeur();
        this.campagne = { mode, force, rang: 0, prochain: 3, total: 0, lignes: [] };
        this.changer({ confiance: 3 });
        this.reparer(5);
    },

    pasDeCampagne() {
        const c = this.campagne;
        const z = ZONES[c.rang];
        const militants = this.nombreZone(z.id);
        let texte;
        if (this.gardes[z.id] && this.adherents < this.gardes[z.id]) {
            texte = 'un chef garde encore l’entrée';
        } else if (!militants && c.mode !== 'tous') {
            texte = 'personne pour y aller';
        } else {
            delete this.gardes[z.id];
            const voulu = Math.max(1, Math.round(c.force * z.effectif / EFFECTIF * (militants ? 1 : 0.4)));
            // D’abord les sympathisant·es : sans eux, une tournée rapporte bien moins
            const cible = this.cartesDeCampagne(z.id, voulu);
            this.changer({ interne: voulu });
            const n = this.syndiquer(cible);
            this.visiterReperes(z.id, n);
            this.repartir(z.id);
            c.total += n;
            const qui = militants ? `${this.camarades(2, z.id).join(' et ')} font le tour` : 'un binôme d’un autre service y va';
            texte = `${qui}, les sympathisant·es d’abord : ${n} carte${n > 1 ? 's' : ''}`;
            if (n) this.effets.push({ type: 'adhesion' });
        }
        c.lignes.push({ nom: z.court, texte });
        this.pratiquer('renforcer');
        this.annoncer(`📣 ${z.court} : ${texte}.`, 'bien');
        c.rang++;
        c.prochain = PAS_SYNDICALISATION;
        if (c.rang < ZONES.length) return;
        this.campagne = null;
        this.refrain();
        this.delais.syndiquer = 20;
        this.jour += 7;
        this.bilans.push({ type: 'syndicalisation', total: c.total, lignes: c.lignes });
    },

    // ---------- La campagne des élections du CSE ----------
    ficheCampagneCse() {
        const vides = this.servicesVides();
        return {
            genre: 'action',
            titre: 'Élections du CSE : faire campagne',
            texte: 'Pour gagner, il faut des syndiqué·es dans tous les services : ce sont elles et eux qui portent la liste et le cahier auprès de leurs collègues. Et une campagne prend du temps.',
            lignes: this.etatServices(),
            sousTexte: vides.length
                ? `Sans personne pour porter la liste : ${vides.map((z) => z.court).join(', ')}. On y fera très peu de voix.`
                : 'La CGT a quelqu’un dans chaque service : c’est le moment.',
            choix: [
                { id: 'equipes', label: 'Lancer la campagne avec les syndiqué·es de chaque service', detail: 'Une équipe par service, avec le cahier voté en AG.' },
                { id: 'affiches', label: 'Des affiches et un tract du bureau suffiront', detail: 'Moins d’efforts, beaucoup moins de voix.' },
                { id: 'non', label: 'Pas encore : d’abord des syndiqué·es partout' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                if (c === 'affiches') { this.faute(8); this.noterErreur('Des affiches ne remplacent pas des syndiqué·es qui vont voir leurs collègues.', 'informer'); }
                this.campagneCse = { mode: c, rang: 0, prochain: 3, appui: {}, lignes: [] };
                this.prevoir(TRAVAUX_CAMPAGNE);
                this.refrain();
                return this.info('La campagne est ouverte', 'Elle dure jusqu’au scrutin : un service après l’autre.', 'Le résultat arrivera quand tous les services auront été vus.');
            }
        };
    },

    pasDeCampagneCse() {
        const c = this.campagneCse;
        const z = ZONES[c.rang];
        const n = this.nombreZone(z.id);
        const equipes = c.mode === 'equipes';
        c.appui[z.id] = equipes
            ? (n ? Math.min(1, 0.6 + 4 * n / z.effectif) : 0.1)
            : (n ? 0.35 : 0.15);
        // Un service retenu comme prioritaire reçoit plus de visites
        if (equipes && this.demarche.cibles.includes(z.id)) c.appui[z.id] = Math.min(1, c.appui[z.id] + 0.15);
        const texte = !n ? 'personne pour porter la liste' : equipes ? `${this.camarades(2, z.id).join(' et ')} font campagne` : 'des affiches sur le panneau';
        c.lignes.push({ nom: z.court, texte: n ? `${n} syndiqué·e${n > 1 ? 's' : ''} : ${texte}` : texte });
        this.pratiquer('campagne');
        this.annoncer(`🗳️ ${z.court} : ${texte}.`, n ? 'bien' : 'patron');
        c.rang++;
        c.prochain = PAS_CSE;
        if (c.rang >= ZONES.length) this.scrutin();
    },

    // Les voix viennent des syndiqué·es qui font campagne, service par service
    scrutin() {
        const c = this.campagneCse;
        this.campagneCse = null;
        const couverture = ZONES.reduce((s, z) => s + z.effectif * (c.appui[z.id] || 0), 0) / EFFECTIF;
        const elan = borne(8 + this.adherents * 3 + this.relais.length * 2 + this.formes.impliquer * 0.5 + this.savoir.campagne * 10 + this.confiance * 0.15 + this.interne / (EFFECTIF / 180) * 0.15 + (this.rng() - 0.5) * 6, 8, 90);
        const sautees = ETAPES.filter(([id]) => !this.etapeFaite(id)).map(([, , nom]) => nom);
        const cartesAdverses = Object.values(this.autres).reduce((s, n) => s + n - 1, 0);
        const score = borne(elan * (0.3 + 0.7 * couverture) * this.poidsDemarche() - (this.rival ? this.rival.audience * 0.5 : 0) - 0.3 * cartesAdverses - this.passif(), 11, 82);
        const sieges = 13; // de 500 à 599 salarié·es (article R2314-1)
        const elus = Math.max(1, Math.round(sieges * score / 100));
        this.faits.elus = elus;
        this.voix = Math.round(score);
        this.nouvelle();
        this.jour += 14;
        this.changer({ confiance: this.voix >= 30 ? 5 : -2, interne: this.entier(3, 7) });
        this.effets.push({ type: 'tracts' });
        this.prevoir(TRAVAUX_SCRUTIN);
        this.refrain();
        this.bilans.push({ type: 'cse', elus, sieges, sautees, liste: this.demarche.liste, listes: this.autresListes(), lignes: c.lignes, vides: this.servicesVides().map((z) => z.court) });
    },

    // Ce qui reste des voix va aux autres listes, selon leurs cartes et leur audience
    autresListes() {
        const poids = Object.keys(AUTRES_OS).map((id) => [id, this.autres[id] + (this.rival && (this.rival.org || 'lc') === id ? this.rival.audience / 3 : 0)]);
        const total = poids.reduce((s, [, p]) => s + p, 0);
        let reste = 100 - this.voix;
        return poids.map(([id, p], i) => {
            const part = i === poids.length - 1 ? reste : Math.min(reste, Math.round((100 - this.voix) * p / total));
            reste -= part;
            return `${nomOS(id)} ${part} %`;
        });
    },

    // Le compte rendu d'une campagne terminée
    ficheBilan() {
        const b = this.bilans.shift();
        if (b.type === 'syndicalisation') {
            const vides = this.servicesVides();
            return {
                genre: 'action',
                titre: `Bilan de la campagne : ${b.total} carte${b.total > 1 ? 's' : ''}`,
                texte: `Vous êtes maintenant ${this.adherents} syndiqué·es.\n\nRémi : « ${REFRAIN}. »`,
                lignes: b.lignes,
                sousTexte: vides.length
                    ? `Toujours personne : ${vides.map((z) => z.court).join(', ')}. Aux élections, un service sans syndiqué·e ne donne presque pas de voix.`
                    : 'Des syndiqué·es dans tous les services : les élections peuvent se préparer.',
                choix: [{ id: 'ok', label: 'Continuer' }]
            };
        }
        const poids = this.voix >= 50
            ? 'Majorité des voix : aucun accord majoritaire ne peut se faire sans la CGT.'
            : 'Avec au moins 10 %, la CGT est représentative et peut négocier. Au-delà de 50 %, aucun accord majoritaire ne se ferait sans elle.';
        return {
            genre: 'action',
            titre: `Élections du CSE : ${this.voix} % des voix`,
            texte: `${b.elus} élu·e(s) CGT sur ${b.sieges} au premier tour.${b.vides.length ? ` Là où la CGT n’avait personne (${b.vides.join(', ')}), les voix ont manqué.` : ''}`
                + (b.listes ? `\n\nLes autres listes : ${b.listes.join(', ')}. Sous 10 %, une liste n’est pas représentative.` : '')
                + (b.sautees?.length ? `\n\nÉtapes sautées : ${b.sautees.join(' ; ')}. Des voix sont restées en route.` : '\n\nToute la démarche a été menée : cela se voit dans les urnes.')
                + (b.liste === 'bureau' || b.liste === 'habitues' ? ' Mais la liste n’a pas été construite avec les syndiqué·es : elle a coûté des voix.' : '')
                + `\n\nRémi : « ${REFRAIN}. »`,
            lignes: b.lignes,
            sousTexte: `${poids} Reste à désigner le délégué syndical : qui les syndiqué·es proposent-ils ?`,
            choix: [
                { id: 'collectif', label: 'Choisir en réunion des syndiqués', detail: 'On débat, on vote, la personne rend des comptes.' },
                { id: 'moi', label: 'Me désigner tout de suite', detail: 'Plus rapide, mais personne n’a été consulté.' }
            ],
            suite: ([c]) => {
                this.faits.ds = true;
                this.changer({ confiance: c === 'collectif' ? 6 : -5 });
                if (c === 'collectif') { this.aConsulte(); this.reparer(5); } else { this.faute(10); this.noterErreur('Le mandat de délégué·e syndical·e se décide avec les syndiqué·es.', 'decider'); }
                return { ...this.info('Délégué·e syndical·e désigné·e',
                    c === 'collectif' ? 'La réunion des syndiqué·es a choisi. Le mandat est clair et collectif.'
                        : 'Le mandat existe, mais des collègues disent qu’on a décidé sans eux.'), suite: () => this.ficheApres() };
            }
        };
    }
};
