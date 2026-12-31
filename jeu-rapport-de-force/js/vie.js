// La vie syndicale : relais de terrain, syndicat, tournée sécurité, information,
// liens avec les autres syndicats et nouveau cycle. Ces méthodes complètent la classe Partie.

import { demarcheVide } from './demarche.js';
import { ZONES, zoneDe, EFFECTIF, PRINCIPES, DANGERS, AUTRES_SYNDICATS, REVENDICATIONS, DEMANDES, PRENOMS, PROPOSITIONS } from './donnees.js';
import { SITUATIONS, ENTRE_SITUATIONS, situation, dialogueSituation, bilanSituation } from './situations.js';
import { DELAI_RETARD, DELAI_PERDU } from './campagne.js';
import { DELAI_TRACT } from './suivi.js';

export const SEUIL_SYNDICAT = 20;
const ADHERENTS_RELAIS = 10;

export const VIE = {
    // ---------- Tracter sur ce qui remonte ----------
    a_tract() {
        const remontes = Object.entries(this.entendus).sort((a, b) => b[1] - a[1]);
        const nom = (id) => REVENDICATIONS.find((r) => r.id === id).nom;
        return {
            genre: 'action',
            titre: 'Tractage : sur quel sujet ?',
            texte: (this.riposte ? 'Après la réunion du chef, on repart au contact. ' : '') + remontes.length ? 'Voici ce que font remonter les salarié·es que tu as écouté·es.' : 'Personne n’a encore été écouté. Va voir les collègues : le sujet du tract vient d’eux.',
            choix: remontes.map(([id, n]) => ({
                id, label: `${nom(id)} · remonté ${n} fois`,
                detail: `${(this.remontees[id] || []).slice(-3).join(', ')}${id === this.dernierTract ? ' · déjà le sujet du dernier tract' : ''}`
            })).concat(
                { id: 'general', label: 'Un tract général sur la CGT', detail: 'Sans partir de ce que vivent les gens, il accroche moins.' },
                { id: 'non', label: 'Plus tard' }),
            suite: ([c]) => c === 'non' ? null : this.distribuer(c)
        };
    },

    // Le tract va d’abord aux syndiqué·es ; les salarié·es le reçoivent un peu après
    distribuer(sujet) {
        this.delais.tract = 28;
        this.tractLe = this.horloge;
        const riposte = this.riposte;
        this.riposte = false;
        if (this.adherents < 2) return this.donnerTract(sujet, riposte);
        this.tractEnCours = { sujet, riposte, reste: DELAI_TRACT };
        this.infos = Math.max(this.infos, 90);
        this.changer({ confiance: 1 });
        const r = REVENDICATIONS.find((x) => x.id === sujet);
        return this.info(r ? `Tract : ${r.nom.toLowerCase()}` : 'Tract : la CGT',
            'Il est d’abord remis aux syndiqué·es : ils le lisent, le discutent et peuvent le défendre.',
            'Les salarié·es le recevront un peu plus tard, de leurs mains.');
    },

    distribuerAuxSalaries() {
        const { sujet, riposte } = this.tractEnCours;
        this.tractEnCours = null;
        this.tractLe = this.horloge;
        const fiche = this.donnerTract(sujet, riposte);
        this.annoncer(`📄 Les syndiqué·es distribuent le tract aux salarié·es. ${fiche.sousTexte}`, 'bien');
    },

    donnerTract(sujet, riposte) {
        if (riposte) this.changer({ confiance: sujet === 'general' ? 3 : 7, pression: -4 });
        const max = Math.max(0, ...Object.values(this.entendus));
        const poids = sujet === 'general' ? 0.6 : (this.entendus[sujet] === max ? 1.25 : 1) * (sujet === this.dernierTract ? 0.8 : 1);
        let venus = this.entier(1, 3) + Math.floor(this.confiance / 22) + (this.faits.cahier ? 2 : 0) + Math.floor(this.adherents / 5);
        if (this.competences.has('journal')) venus = Math.round(venus * 1.5) + 1;
        venus = Math.max(1, Math.round(venus * poids * this.rumeur())) + 2 * this.relais.length;
        this.dementir();
        this.reperer('tract');
        const avant = this.interne;
        this.changer({ interne: venus, opinion: this.niveau >= 3 ? 3 : 1, confiance: sujet === 'general' ? 0 : 2 });
        this.dernierTract = sujet;
        this.apresTract();
        this.effets.push({ type: 'tracts' });
        this.pression = Math.max(0, this.pression - 1);
        const r = REVENDICATIONS.find((x) => x.id === sujet);
        return this.info(r ? `Tract : ${r.nom.toLowerCase()}` : 'Tract : la CGT',
            riposte ? 'On répond au chef dans le tract, puis de vive voix, porte après porte. Sa version ne tient plus.' : r ? 'Le tract parle de ce que les collègues ont dit eux-mêmes. On le lit jusqu’au bout.' : 'Le tract passe de main en main, mais beaucoup le plient sans le lire.',
            this.interne > avant ? `${this.interne - avant} personne(s) de plus.` : 'Tout le monde qui pouvait venir à ce stade est là.');
    },

    // ---------- Les demandes des syndiqué·es ----------
    nouvelleDemande() {
        if (this.niveau < 2 || this.adherents < 2 || this.demandesSyndiques.length >= 3) return;
        const libres = DEMANDES.filter((d) => !this.demandesSyndiques.some((x) => x.id === d.id) && !this.demandesVues.includes(d.id)
            && (!d.formation || this.aFormer(d.formation) > 0));
        if (!libres.length) { this.demandesVues = []; return; }
        const d = this.tirer(libres);
        const connus = this.personnes.filter((p) => p.adherent);
        const qui = connus.length ? this.tirer(connus).nom : 'Un·e syndiqué·e';
        this.demandesVues.push(d.id);
        this.demandesSyndiques.push({ id: d.id, qui, age: 0, reprochee: false });
        this.annoncer(`📩 ${qui} a une demande (menu Actions).`, 'promesse');
    },

    vieillirDemandes(dt) {
        for (const x of [...this.demandesSyndiques]) {
            x.age += dt;
            if (x.age > DELAI_RETARD && !x.reprochee) {
                x.reprochee = true;
                this.changer({ confiance: -4 });
                this.annoncer(`⏳ ${x.qui} attend toujours : les demandes des syndiqué·es passent avant le reste.`, 'patron');
            }
            if (x.age > DELAI_PERDU) {
                this.demandesSyndiques = this.demandesSyndiques.filter((y) => y !== x);
                this.changer({ confiance: -5 });
                this.faute(12);
                this.noterErreur('Une demande de syndiqué·e est restée sans réponse : elle passe avant le reste.', 'demandes');
                if (this.perdreCarteDe(x.qui)) this.annoncer(`${x.qui} rend sa carte : personne n’a répondu à sa demande.`, 'patron');
            }
        }
    },

    perdreCarteDe(qui) {
        const connu = this.personnes.find((p) => p.adherent && p.nom === qui);
        if (connu && this.adherents > 1) connu.adherent = false;
        return this.perdreCartes(1);
    },

    // ---------- Les situations : des collègues viennent avec un problème, une à la fois ----------
    nouvelleSituation() {
        if (this.niveau < 2 || this.situation) return;
        const s = SITUATIONS.find((x) => x.lieu === 'korvane' && !this.situationsVues.includes(x.id));
        if (!s) return;
        this.situationsVues.push(s.id);
        this.situation = { id: s.id, age: 0, reprochee: false };
        this.annoncer(`🗣 ${s.qui}, au service ${s.de}, veut te parler (menu Actions).`, 'promesse');
    },

    vieillirSituation(dt) {
        const x = this.situation;
        if (!x || (x.age += dt) <= DELAI_RETARD || x.reprochee) return;
        x.reprochee = true;
        this.changer({ confiance: -3 });
        this.annoncer(`⏳ ${situation(x.id).qui} attend toujours de pouvoir te parler.`, 'patron');
    },

    repondreSituation(id) {
        const s = situation(id);
        if (!s || this.situation?.id !== id) return this.info('Déjà fait', 'Un·e camarade s’en est occupé·e.');
        return dialogueSituation(s, {
            ordre: (l) => this.melanger(l),
            conclure: (bons, manques) => {
                if (this.situation?.id !== id) return this.info('Déjà fait', 'Un·e camarade s’en est occupé·e.');
                this.situation = null;
                this.prochaineSituation = ENTRE_SITUATIONS;
                this.delais.promesses = 6;
                this.jour += 1;
                if (bons === 3) {
                    this.reparer(6);
                    this.changer({ confiance: 5, interne: 1 });
                    const carte = this.cartes(1);
                    return bilanSituation(s, `${s.qui} n’est plus seul·e`, `Vous avez agi ensemble, et ça se sait au service.${carte}`, manques);
                }
                if (bons === 2) {
                    this.changer({ confiance: 2 });
                    return bilanSituation(s, 'Un premier pas', `${s.qui} avance, mais hésite encore à aller plus loin.`, manques);
                }
                this.changer({ confiance: -5 });
                this.faute(10);
                this.noterErreur(`« ${s.titre} » : écouter, renseigner sur le droit, puis agir à plusieurs.`, 'demandes');
                return bilanSituation(s, 'Une occasion manquée', `${s.qui} repart avec son problème. Ça se raconte aussi.`, manques);
            }
        });
    },

    repondreDemande(id) {
        if (id.startsWith('sit-')) return this.repondreSituation(id);
        const x = this.demandesSyndiques.find((y) => y.id === id);
        const d = DEMANDES.find((y) => y.id === id);
        if (!x || !d) return null;
        return {
            genre: 'dialogue',
            titre: x.qui === 'Un·e syndiqué·e' ? 'La demande d’un·e syndiqué·e' : `La demande ${/^[AEÉIOUY]/.test(x.qui) ? 'd’' : 'de '}${x.qui}`,
            texte: d.texte,
            choix: this.melanger([{ id: 'oui', label: d.oui }, { id: 'esquive', label: d.non }]).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                // Certaines demandes appellent une seconde question
                if (c === 'oui' && d.relance) {
                    const [question, bien, mal] = d.relance;
                    return {
                        genre: 'dialogue',
                        titre: `${x.qui} revient`,
                        texte: question,
                        choix: this.melanger([{ id: 'oui', label: bien }, { id: 'esquive', label: mal }]),
                        suite: ([e]) => this.conclureDemande(x, d, e)
                    };
                }
                return this.conclureDemande(x, d, c);
            }
        };
    },

    conclureDemande(x, d, c) {
        if (!this.demandesSyndiques.includes(x)) return this.info('Déjà fait', 'Un·e camarade a répondu à cette demande.');
        this.demandesSyndiques = this.demandesSyndiques.filter((y) => y !== x);
        this.delais.promesses = 6;
        this.jour += 1;
        if (c === 'esquive') {
            this.changer({ confiance: -6 });
            this.faute(12);
            this.noterErreur('À une demande de syndiqué·e, une réponse à côté : on traite le fond.', 'demandes');
            const parti = this.rng() < 0.5 && this.adherents > 2 && this.perdreCarteDe(x.qui);
            return this.info('Déception', `${x.qui} repart sans réponse. Un syndicat, c’est d’abord répondre à ses syndiqué·es.${parti ? `\n\n${x.qui} ne reprendra pas sa carte.` : ''}`);
        }
        this.reparer(6);
        this.changer({ confiance: 5, interne: d.gens || 0 });
        if (d.infos) this.infos = Math.max(this.infos, d.infos);
        let carte = '';
        if (d.formation && this.aFormer(d.formation) > 0) {
            this.formes[d.formation]++;
            if (d.formation === 'decouvrir') carte = this.cartes(1);
        }
        return this.info('Réponse apportée', `${d.suite}${carte}`);
    },

    // ---------- Les relais de terrain : ces métiers qui voient tout le monde ----------
    relaisAFormer() {
        return this.personnes.filter((p) => p.relais && p.rejoint && !this.relais.includes(p.id));
    },

    a_relais() {
        const gens = this.relaisAFormer();
        return {
            genre: 'action',
            titre: 'Former les relais de terrain',
            texte: 'Gardiennage, nettoyage, chariots : leur travail leur fait voir du monde toute la journée. Formé·es à la CGT, ces collègues seront à l’aise pour aller vers les autres.',
            lignes: gens.map((p) => ({ nom: p.nom, texte: `${p.role}. ${p.relais}` })),
            choix: [{ id: 'oui', label: `Inscrire ${gens.map((p) => p.nom).join(', ')} à « Découvrir la CGT »` }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => {
                if (c !== 'oui') return null;
                this.session = { id: 'relais', n: gens.length, ids: gens.map((p) => p.id), reste: 20 };
                this.jour += 1;
                return this.info('Les relais partent se former', `${gens.length} collègue(s) suivent « Découvrir la CGT ».`, 'Au retour : la carte pour celles et ceux qui ne l’ont pas, et du monde en plus.');
            }
        };
    },

    retourDesRelais(ids) {
        this.relais.push(...ids);
        this.formes.decouvrir += ids.length;
        let cartes = 0;
        for (const id of ids) {
            const p = this.personne(id);
            if (!p.adherent && this.syndiquer(1)) { p.adherent = true; cartes++; }
        }
        this.changer({ confiance: 3, interne: 2 * ids.length });
        this.annoncer(`👥 ${ids.length} relais de terrain formé·es${cartes ? `, ${cartes} carte(s) en plus` : ''}.`, 'bien');
    },

    // ---------- Le syndicat CGT Korvane ----------
    // Qui peut porter quoi : les syndiqué·es connu·es d'abord, puis les autres par leur prénom
    camarades(nombre, zone = null) {
        const connus = this.personnes.filter((p) => p.adherent && (!zone || zoneDe(p) === zone)).map((p) => p.nom);
        connus.unshift(...this.invites.filter((c) => !zone || c.zone === zone).map((c) => c.nom));
        const depart = zone ? 3 * ZONES.findIndex((z) => z.id === zone) : 0;
        const autres = PRENOMS.map((_, i) => PRENOMS[(depart + i) % PRENOMS.length]);
        return [...new Set([...connus, ...autres])].slice(0, nombre);
    },

    a_syndicat() {
        this.syndicatPropose = true;
        return {
            genre: 'action',
            titre: `${this.adherents} syndiqué·es : et si on créait notre syndicat ?`,
            texte: 'La demande vient de la salle : une section, c’est un début. Un syndicat a ses statuts, son bureau, sa trésorerie, et il peut agir en justice. C’est aux syndiqué·es d’en décider.',
            sousTexte: 'Le syndicat est l’organisation de base de la CGT. Ses membres sont auteurs, acteurs et décideurs de son activité.',
            choix: [
                { id: 'consulter', label: 'Voir avec l’union départementale et la fédération, et écrire les statuts à plusieurs' },
                { id: 'seul', label: 'Écrire les statuts seul ce soir, pour aller plus vite' },
                { id: 'non', label: 'Pas encore' }
            ],
            suite: ([c]) => {
                if (c === 'consulter') return this.assembleeConstitutive();
                if (c !== 'seul') return null;
                this.changer({ confiance: -3 });
                this.faute(6);
                this.noterErreur('Des statuts écrits sans les syndiqué·es : le syndicat se construit ensemble.', 'decider');
                return {
                    genre: 'action', titre: 'Les syndiqué·es ne s’y retrouvent pas',
                    texte: '« Des statuts écrits sans nous ? Ce serait le syndicat d’une seule personne, pas le nôtre. »',
                    choix: [{ id: 'consulter', label: 'Reprendre à plusieurs, avec l’union départementale et la fédération' }, { id: 'non', label: 'Laisser pour l’instant' }],
                    suite: ([d]) => d === 'consulter' ? this.assembleeConstitutive() : null
                };
            }
        };
    },

    assembleeConstitutive() {
        return {
            genre: 'action',
            titre: 'L’assemblée constitutive',
            texte: 'L’union départementale confirme qu’aucun syndicat CGT n’existe chez Korvane. Le projet de statuts prévoit l’affiliation à la fédération de la métallurgie (FTM-CGT), à l’union locale et à l’union départementale.',
            choix: [
                { id: 'ag', label: 'Débattre des statuts, les amender, puis voter' },
                { id: 'lire', label: 'Les lire d’une traite et demander d’approuver' }
            ],
            suite: ([c]) => {
                const vote = this.voterSyndiques(c === 'ag' ? 0.93 : 0.45);
                if (!vote.adopte) {
                    return {
                        genre: 'action', titre: 'L’assemblée dit non', vote,
                        texte: 'On n’adopte pas ce qu’on n’a pas pu discuter.',
                        choix: [{ id: 'ag', label: 'Ouvrir le débat et revoter' }],
                        suite: () => this.electionBureau(this.voterSyndiques(0.95))
                    };
                }
                return this.electionBureau(vote);
            }
        };
    },

    electionBureau(vote) {
        return {
            genre: 'action',
            titre: 'Les statuts sont adoptés',
            vote,
            texte: 'Il faut maintenant au moins un·e secrétaire général·e et un·e responsable de la politique financière.',
            choix: [
                { id: 'candidats', label: 'Appeler les candidatures, puis faire voter' },
                { id: 'designer', label: 'Désigner toi-même deux personnes de confiance' }
            ],
            suite: ([c]) => {
                if (c === 'designer') { this.changer({ confiance: -5 }); this.faute(10); this.noterErreur('Un bureau se vote : on ne désigne pas seul.', 'decider'); }
                const designes = c === 'designer';
                if (this.aDeux) return this.bureauADeux(designes);
                const [sg, tresorier] = this.melanger(['Rémi', ...this.camarades(5)]);
                return this.fonderSyndicat(sg, tresorier, designes);
            }
        };
    },

    // À plusieurs : les noms se proposent, un poste après l’autre, et la majorité décide
    bureauADeux(designes) {
        const noms = [...new Set(['Rémi', ...this.camarades(5)])];
        const poste = (intitule, devient, parmi, ensuite) => {
            const nom = (c) => parmi[Number(c.slice(1))];
            return {
                genre: 'action',
                titre: `Le bureau : ${intitule} ?`,
                texte: 'Proposez un nom : la majorité décide.',
                choix: parmi.map((n, i) => ({ id: `n${i}`, label: n })).concat({ id: 'non', label: 'Laisser pour l’instant' }),
                aValider: ([c]) => (c === 'non' ? null : `${nom(c)} ${devient}`),
                suite: ([c]) => (c === 'non' ? null : ensuite(nom(c)))
            };
        };
        return poste('secrétaire général·e', 'devient secrétaire général·e', noms, (sg) =>
            poste('politique financière', 'prend la politique financière', noms.filter((n) => n !== sg), (tresorier) =>
                this.fonderSyndicat(sg, tresorier, designes)));
    },

    fonderSyndicat(sg, tresorier, designes) {
        this.bureau = { sg, tresorier };
        this.faits.syndicat = true;
        this.competences.add('syndicat');
        this.prochaineAssemblee = 25;
        this.prochaineSection = 50;
        this.jour += 2;
        this.changer({ confiance: 6, opinion: 2 });
        this.effets.push({ type: 'adhesion' });
        return this.info('Le syndicat CGT Korvane est né',
            `Secrétaire général·e : ${sg}. Politique financière : ${tresorier}.\n\nLe procès-verbal, les statuts et la liste du bureau sont déposés à la mairie de Valmerande. L’union départementale et la fédération valident l’affiliation.`,
            `${designes ? 'Des voix regrettent de n’avoir pas pu choisir. ' : ''}Code du travail, articles L2131-3 et R2131-1. La suite appartient aux syndiqué·es : assemblées, puis sections par service.`);
    },

    // ---------- Les sections par service ----------
    seuilSection(z) { return z.effectif < 30 ? 3 : 8; },
    sectionPossible(z) {
        return !!this.faits.syndicat && this.adherents >= 30 && !this.sections[z.id] && this.nombreZone(z.id) >= this.seuilSection(z);
    },
    sectionAProposer() { return ZONES.find((z) => !this.sectionsProposees[z.id] && this.sectionPossible(z)) || null; },

    a_section_service(id) {
        const z = ZONES.find((x) => x.id === id);
        this.sectionsProposees[id] = true;
        this.prochaineSection = 75;
        const nommer = (anime) => {
            // Ce sont les syndiqué·es du service qui votent
            const vote = this.voterSyndiques(0.92, Math.min(this.adherents, this.nombreZone(id)));
            this.sections[id] = anime;
            this.infos = 100;
            this.changer({ confiance: 4 });
            return {
                genre: 'action', titre: `Section ${z.nom}`, vote,
                texte: `La section est créée. ${anime} l’anime, avec celles et ceux qui veulent s’y mettre. Elle reste rattachée au syndicat CGT Korvane.`,
                choix: [{ id: 'ok', label: 'Continuer' }]
            };
        };
        // Seul, l’assemblée choisit. À plusieurs, les noms se proposent et la majorité décide
        const creer = () => {
            if (!this.aDeux) return nommer(this.melanger(this.camarades(3, id))[0]);
            const noms = [...new Set([...(id === 'montage' ? ['Rémi'] : []), ...this.camarades(3, id)])];
            const nom = (c) => noms[Number(c.slice(1))];
            return {
                genre: 'action',
                titre: `Section ${z.nom} : qui prend la tête ?`,
                texte: 'Les syndiqué·es du service désignent la personne qui anime. Proposez un nom : la majorité décide.',
                choix: noms.map((n, i) => ({ id: `n${i}`, label: n })).concat({ id: 'non', label: 'Laisser pour l’instant' }),
                aValider: ([c]) => (c === 'non' ? null : `${nom(c)} anime la section ${z.nom}`),
                suite: ([c]) => (c === 'non' ? null : nommer(nom(c)))
            };
        };
        return {
            genre: 'action',
            titre: `${z.nom} : « On veut notre section »`,
            texte: `${this.nombreZone(id)} syndiqué·es du service le demandent. Une section regroupe les syndiqué·es d’un service, au plus près du travail.`,
            choix: [
                { id: 'ag', label: 'Les réunir : elles et ils décident, et choisissent qui anime' },
                { id: 'nommer', label: 'Le bureau nomme un responsable' },
                { id: 'non', label: 'Pas encore' }
            ],
            suite: ([c]) => {
                if (c === 'ag') return creer();
                if (c !== 'nommer') return null;
                this.changer({ confiance: -3 });
                this.faute(8);
                this.noterErreur('Nommer au lieu de laisser le service décider.', 'decider');
                return {
                    genre: 'action', titre: 'La proposition tombe à plat',
                    texte: '« Personne ne nous a demandé notre avis. »',
                    choix: [{ id: 'ag', label: 'Réunir le service et le laisser décider' }, { id: 'non', label: 'Laisser pour l’instant' }],
                    suite: ([d]) => d === 'ag' ? creer() : null
                };
            }
        };
    },

    // ---------- L'assemblée des syndiqué·es : proposer, décider, faire ----------
    a_assemblee() {
        this.prochaineAssemblee = 200;
        this.delais.assemblee = 90;
        let libres = PROPOSITIONS.filter((p) => !this.decisions.some((d) => d.id === p.id));
        if (libres.length < 3) libres = PROPOSITIONS;
        const idees = this.melanger([...libres]).slice(0, 3).map((p) => ({ ...p, auteur: this.melanger(this.camarades(3, p.zone))[0] }));
        return {
            genre: 'action',
            titre: 'Assemblée des syndiqué·es',
            texte: 'Des camarades sont venus avec des propositions.',
            lignes: idees.map((p) => ({ nom: `${p.auteur} (${ZONES.find((z) => z.id === p.zone).court})`, texte: `${p.titre}. ${p.pitch}` })),
            choix: [
                { id: 'debat', label: 'Chacun·e présente la sienne, on débat, puis on vote' },
                { id: 'annoncer', label: 'Annoncer ce que le bureau a déjà choisi' }
            ],
            suite: ([c]) => {
                if (c !== 'debat') {
                    this.changer({ confiance: -6 });
                    this.faute(12);
                    this.noterErreur('Annoncer une décision au lieu de la faire débattre : les syndiqué·es sont les décideurs.', 'decider');
                    return this.info('La salle se vide', '« Pourquoi venir, si tout est déjà décidé ? »', 'Les syndiqué·es sont les décideurs. Le bureau prépare et met en œuvre.');
                }
                // Ce n'est pas Rémi qui choisit : l'assemblée tranche
                this.aConsulte();
                const choisie = idees[Math.floor(this.rng() * idees.length)];
                return this.miseEnOeuvre(choisie, this.voterSyndiques(0.9));
            }
        };
    },

    miseEnOeuvre(p, vote) {
        const faire = () => {
            this.decisions.push({ id: p.id, titre: p.titre, qui: p.auteur });
            const { interne, ...effet } = p.effet;
            this.changer(effet);
            if (interne) this.changer({ interne });
            if (p.infos) this.infos = 100;
            if (p.forme && this.aFormer('decouvrir') > 0) this.formes.decouvrir++;
            this.jour += 1;
            return this.info('C’est fait, ensemble', p.fait, p.cartes ? this.cartes(p.cartes).trim() : '');
        };
        return {
            genre: 'action',
            titre: `Adopté : ${p.titre}`,
            vote,
            texte: 'La décision est prise. Qui s’en charge ?',
            choix: [
                { id: 'volontaires', label: `${p.auteur}, avec des volontaires, et un point à la prochaine assemblée` },
                { id: 'remi', label: '« Laissez, je m’en occupe. »' }
            ],
            suite: ([c]) => {
                if (c === 'volontaires') { this.reparer(8); return faire(); }
                this.changer({ confiance: -3 });
                this.faute(8);
                this.noterErreur('Tout porter à la place des camarades : leur passer la main.', 'decider');
                return {
                    genre: 'action', titre: 'Tu ne peux pas tout porter',
                    texte: `Une semaine passe, rien n’a avancé. ${p.auteur} : « C’était notre idée. Laisse-nous faire. »`,
                    choix: [{ id: 'volontaires', label: 'Leur passer la main' }],
                    suite: faire
                };
            }
        };
    },

    // ---------- La tournée sécurité ----------
    // ---------- Au-delà du minimum légal, quand un·e salarié·e sur deux est syndiqué·e ----------
    a_heures() {
        const f = this.faits;
        return {
            genre: 'action',
            titre: 'Négocier au-delà de la loi',
            texte: `${this.adherents} syndiqué·es sur ${EFFECTIF} : la direction ne peut plus faire comme si de rien n’était. La loi ne fixe qu’un minimum (24 heures de délégation par mois pour un·e élu·e titulaire à cette taille) : un accord peut prévoir mieux.`,
            sousTexte: 'Des clauses plus favorables que la loi sont permises par accord (articles L2315-2 et L2141-10 du Code du travail).',
            choix: [
                !f.heuresElus && { id: 'elus', label: 'Des heures en plus pour nos élu·es', detail: 'Plus de temps sur le terrain : l’information passe mieux.' },
                !f.heuresCamarade && { id: 'camarade', label: 'Des heures pour un·e camarade sans mandat', detail: 'Choisi·e par les syndiqué·es : une personne de plus pour aller voir les collègues.' },
                { id: 'non', label: 'Plus tard' }
            ].filter(Boolean),
            suite: ([c]) => {
                if (c === 'non') return null;
                f[c === 'elus' ? 'heuresElus' : 'heuresCamarade'] = true;
                this.jour += 2;
                this.changer({ confiance: 5, pression: -2 });
                return this.info('Accord signé', c === 'elus'
                    ? 'Les élu·es obtiennent des heures en plus du minimum légal. Ça se négocie, et ça se défend.'
                    : 'Un·e camarade sans mandat obtient des heures pour le syndicat, en plus de ce que prévoit la loi. Le mandat vient des syndiqué·es, et on leur rend des comptes.');
            }
        };
    },

    a_rp() {
        return {
            genre: 'action',
            titre: 'Représentants de proximité',
            texte: `Rien n’oblige Korvane à en avoir. Mais avec ${this.voix} % des voix et ${this.adherents} syndiqué·es, la CGT pèse assez pour les obtenir : un ou une par service, au plus près du travail, avec des heures pour le faire.`,
            sousTexte: 'Les représentants de proximité sont mis en place par accord d’entreprise, qui fixe leur nombre, leur rôle et leurs heures (article L2313-7 du Code du travail).',
            choix: [
                { id: 'exiger', label: 'Les exiger à la table de négociation', detail: 'Dans l’accord : nombre, attributions santé et sécurité, heures.' },
                { id: 'non', label: 'Plus tard' }
            ],
            suite: ([c]) => {
                if (c !== 'exiger') return null;
                this.faits.rp = true;
                this.jour += 2;
                this.changer({ confiance: 5, pression: -2 });
                return this.info('Accord signé', 'La direction n’en voulait pas. Chaque service a maintenant quelqu’un à qui parler, qui fait remonter.');
            }
        };
    },

    // ---------- La contre-attaque : le chef réunit les salarié·es ----------
    reunionChef() {
        this.prochaineReunion = 150;
        this.prochainEvenement = Math.max(this.prochainEvenement, 30);
        return {
            genre: 'patron',
            titre: 'Le chef réunit tout le monde',
            texte: `« La CGT, ce sont des manipulateurs. Ils se servent de vous. » Dans la salle, ${this.adherents} personne(s) ont leur carte, sur ${EFFECTIF}.`,
            sousTexte: 'Que faites-vous ?',
            choix: [
                { id: 'faits', label: 'Répondre calmement, faits et textes à l’appui', detail: 'Ce qu’on a demandé, obtenu, et qui décide chez nous.' },
                { id: 'question', label: 'Laisser les collègues l’interroger', detail: 'Leurs questions pèsent plus lourd que nos phrases.' },
                { id: 'colere', label: 'Crier plus fort que lui', detail: 'Ça soulage. Ça convainc rarement.' }
            ],
            suite: ([c]) => c === 'colere' ? this.issueReunion(c) : this.repliqueReunion(c)
        };
    },

    // Le chef ne lâche pas : il faut tenir une seconde fois
    repliqueReunion(premier) {
        return {
            genre: 'patron',
            titre: 'Il revient à la charge',
            texte: '« Des preuves ? Vous ne cherchez que le conflit. Et d’ailleurs, qui vous paie ? »',
            choix: this.melanger([
                { id: 'comptes', label: '« Nos comptes, ce sont les syndiqués qui les votent. Et voici nos demandes, écrites. »' },
                { id: 'salle', label: '« Qui, ici, a déjà fait des heures sans les voir sur sa paie ? » Et attendre les mains.' },
                { id: 'retour', label: '« Et vous, qui vous paie pour dire ça ? »' }
            ]),
            suite: ([c]) => this.issueReunion(premier, c === 'retour' ? -0.2 : 0.1)
        };
    },

    issueReunion(choix, replique = 0) {
        this.refrain();
        // Plus il y a de cartes dans la salle, moins son discours passe
        const chances = 0.2 + Math.min(0.55, this.adherents / 180) + (this.confiance - 60) * 0.006 + (this.infos >= 80 ? 0.08 : -0.05)
            + Math.min(0.12, this.relais.length * 0.04) + { faits: 0.12, question: 0.1, colere: -0.2 }[choix] + replique;
        if (this.rng() < chances) {
            this.changer({ confiance: 3, pression: -2 });
            const [titre, texte] = this.adherents >= 100
                ? ['Le chef se fait huer', 'La salle gronde avant la fin de sa phrase. Il range ses notes et s’en va sous les huées.']
                : this.adherents >= 30
                    ? ['Le chef se fait huer au fond', 'Des « hou ! » partent de plusieurs rangs. « Manipulés ? C’est nous, la CGT ! » La réunion tourne court.']
                    : ['Le chef n’est pas suivi', 'Un silence, puis une voix : « Et mes heures, on en parle ? » Il écourte la réunion.'];
            return this.info(titre, texte, this.cartes(1 + this.adherents / 40).trim() || 'Plus il y aura de syndiqué·es, moins ce discours passera.');
        }
        this.riposte = true;
        this.delais.tract = 0;
        this.changer({ confiance: -7, interne: -6, pression: 4 });
        return this.info('Le chef a marqué des points', 'Des collègues repartent en baissant les yeux. « Et si c’était vrai ? »', 'Rien n’est perdu : il faut repartir tracter, et parler avec chacun·e.');
    },

    // ---------- Le temps long : les départs, l’accord à faire vivre ----------
    ficheDeparts() {
        const { retraites, partants } = this.departsEnAttente;
        const terminer = (garder, orienter) => {
            this.departsEnAttente = null;
            this.refrain();
            if (garder) this.retraites += retraites; else { this.faute(4); this.noterErreur('La continuité syndicale : garder les retraité·es à la section.', 'accueillir'); }
            if (orienter) { this.orientes += partants; this.liens += 1; }
            this.changer({ confiance: (garder ? 2 : -2) + (orienter ? 2 : -2) });
            return this.info('La continuité syndicale', [
                garder ? `${retraites} camarade(s) rejoignent la section des retraité·es : la carte continue, l’expérience reste.` : `${retraites} camarade(s) partent en retraite et perdent le lien avec le syndicat.`,
                orienter ? `${partants} camarade(s) sont orienté·es vers l’union locale : la CGT les accueille ailleurs.` : `${partants} camarade(s) partent sans contact : leur carte risque de s’arrêter là.`
            ].join('\n\n'));
        };
        const partantsFiche = (garder) => ({
            genre: 'action',
            titre: 'Des camarades quittent Korvane',
            texte: `${partants} syndiqué·es changent d’entreprise (fin de contrat, déménagement, nouveau poste).`,
            sousTexte: 'La carte suit la personne, pas l’entreprise.',
            choix: [
                { id: 'orienter', label: 'Leur donner rendez-vous à l’union locale CGT', detail: 'Elle accueille les syndiqué·es, où qu’ils travaillent.' },
                { id: 'rien', label: 'Leur souhaiter bonne chance' }
            ],
            suite: ([c]) => terminer(garder, c === 'orienter')
        });
        return {
            genre: 'action',
            titre: 'Une année passe : des départs en retraite',
            texte: `${retraites} syndiqué·es partent à la retraite. Que leur propose le syndicat ?`,
            choix: [
                { id: 'garder', label: 'Les accueillir à la section des retraité·es', detail: 'Ils restent syndiqué·es, transmettent, et sont dans la rue avec nous.' },
                { id: 'saluer', label: 'Un pot de départ, et c’est tout' }
            ],
            suite: ([c]) => partantsFiche(c === 'garder')
        };
    },

    a_suivi() {
        return {
            genre: 'action',
            titre: 'Faire appliquer l’accord',
            texte: 'Signer ne suffit pas. Voici ce qui a été obtenu :',
            lignes: this.acquisNego.slice(-6).map((t) => ({ nom: t.split(' : ')[0], texte: t.split(' : ').slice(1).join(' : ') })),
            choix: [
                { id: 'verifier', label: 'Vérifier avec les collègues, fiches de paie et plannings à l’appui' },
                { id: 'croire', label: 'Faire confiance à la direction' },
                { id: 'non', label: 'Plus tard' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.faits.suivi = true;
                this.jour += 1;
                const ecart = this.rng() < 0.6;
                if (c === 'verifier') {
                    this.changer({ confiance: ecart ? 7 : 4 });
                    return ecart
                        ? this.info('Un écart, corrigé', `Une partie des collègues n’avait rien vu sur la paie. Courrier, puis régularisation.${this.cartes(3)}`)
                        : this.info('Tout est appliqué', 'On le fait savoir : ce qui a été gagné se voit.');
                }
                if (!ecart) return this.info('Rien à signaler', 'Personne ne se plaint, pour cette fois.');
                this.changer({ confiance: -7 });
                return this.info('L’accord est resté sur le papier', 'Des collègues découvrent des mois après qu’on leur doit de l’argent. « Et vous étiez où ? »');
            }
        };
    },

    // ---------- Qui fait quoi : le bureau, les élu·es, les relais ----------
    ficheSyndicat() {
        const f = this.faits;
        const connus = this.cartesNommees.map((id) => this.personne(id)).concat(this.personnes.filter((p) => p.adherent));
        const noms = [...new Set(['Rémi', ...this.invites.map((c) => c.nom), ...connus.filter((p) => p?.adherent).map((p) => p.nom), ...PRENOMS])];
        // Petit syndicat : les mêmes partout. Il grandit : les responsabilités se partagent
        const equipe = noms.slice(0, Math.max(1, Math.min(noms.length, this.adherents, Math.ceil(this.adherents / 4))));
        const lignes = [];
        const mandats = {};
        let rang = 0;
        const tenir = (qui) => { mandats[qui] = (mandats[qui] || 0) + 1; return qui; };
        const roles = f.syndicat ? ['Secrétaire général·e', 'Trésorier·e', 'À l’organisation', 'À la formation', 'À la communication']
            : (f.section ? ['Secrétaire de section', 'Trésorier·e'] : []);
        const elusBureau = f.syndicat && this.bureau ? [this.bureau.sg, this.bureau.tresorier] : [];
        for (const [i, role] of roles.entries()) lignes.push({ nom: role, texte: tenir(elusBureau[i] || equipe[rang++ % equipe.length]) });
        for (const z of ZONES) if (this.sections[z.id]) lignes.push({ nom: `Section ${z.court}`, texte: `${tenir(this.sections[z.id])} · ${this.nombreZone(z.id)} syndiqué·es` });
        lignes.push(...this.lignesAnimation());
        if (this.decisions.length) lignes.push({ nom: 'Décidé en assemblée', texte: this.decisions.map((d) => `${d.titre} (${d.qui})`).join(' ; ') });
        if (f.elus) {
            // Des personnes pas encore chargées d’autre chose dès qu’il y en a assez
            const elus = equipe.length >= f.elus
                ? Array.from({ length: f.elus }, () => equipe[rang++ % equipe.length])
                : noms.slice(0, f.elus);
            elus.forEach(tenir);
            lignes.push({ nom: `Élu·es CGT au CSE (${f.elus} sur 13)`, texte: elus.join(', ') });
        }
        if (f.ds) lignes.push({ nom: 'Délégué·e syndical·e', texte: tenir(equipe[rang < equipe.length ? rang++ : (equipe.length > 1 ? 1 : 0)]) });
        if (f.rp) lignes.push({ nom: 'Représentant·es de proximité', texte: 'un ou une par service' });
        if (f.heuresCamarade) lignes.push({ nom: 'Camarade avec des heures', texte: equipe[equipe.length - 1] });
        if (this.relais.length) lignes.push({ nom: 'Relais de terrain', texte: this.relais.map((id) => this.personne(id).nom).join(', ') });
        if (this.retraites) lignes.push({ nom: 'Section des retraité·es', texte: `${this.retraites} camarade(s)` });
        lignes.push({ nom: 'Trésorerie', texte: `${this.tresorerie} € · ${this.adherents + this.retraites} carte(s) à 15 € par mois. Dans la réalité la cotisation est partagée : elle fait aussi vivre l’union locale, l’union départementale, la fédération et la confédération.` });
        if (this.orientes) lignes.push({ nom: 'Parti·es, suivi·es par l’UL', texte: `${this.orientes} camarade(s)` });
        const prochaines = !f.elus && f.section ? 'cette année' : `en année ${4 * Math.floor((this.annee - 1) / 4) + 5}`;
        lignes.push({ nom: 'Calendrier', texte: `Année ${this.annee} : NAO. Élections du CSE ${prochaines} (mandat de quatre ans).` });
        const total = Object.values(mandats).reduce((s, n) => s + n, 0);
        const qui = Object.keys(mandats).length;
        const cumul = total > qui
            ? `${total} responsabilités pour ${qui} personne(s) : ce sont souvent les mêmes. Former, c’est pouvoir partager.`
            : (total ? `${total} responsabilités, ${qui} personnes : le travail est partagé.` : 'Tu es encore seul. La section naît à partir de deux syndiqué·es.');
        return {
            genre: 'action',
            titre: f.syndicat ? 'Le syndicat CGT Korvane' : (f.section ? 'La section CGT Korvane' : 'La CGT chez Korvane'),
            texte: `${this.adherents} syndiqué·e${this.adherents > 1 ? 's' : ''} en activité${this.retraites ? `, ${this.retraites} à la retraite` : ''}. ${cumul}`,
            lignes,
            choix: [{ id: 'ok', label: 'Fermer' }]
        };
    },

    // ---------- Faire bloc : un chef s’en prend à un·e collègue ----------
    victimePossible() {
        const korvane = this.personnes.filter((p) => p.niveau <= Math.min(this.niveau, 3));
        const syndiques = korvane.filter((p) => p.adherent);
        // Un chef vise volontiers celles et ceux qui ont leur carte
        return syndiques.length && this.rng() < 0.7 ? this.tirer(syndiques) : this.tirer(korvane);
    },

    alerteChef() {
        this.prochainIncident = 210;
        this.prochainEvenement = Math.max(this.prochainEvenement, 30);
        const p = this.victimePossible();
        this.incident = { id: p.id, reste: 120, bloc: false };
        return {
            genre: 'patron',
            titre: `Un chef s’en prend à ${p.nom}`,
            texte: `Devant tout le monde, à son poste : « C’est la dernière fois. Et si ça ne te plaît pas, la porte est là. » ${p.nom} ne répond pas.${p.adherent ? `\n\n${p.nom} a sa carte à la CGT. Ce n’est sans doute pas un hasard.` : ''}`,
            sousTexte: 'On ne laisse personne seul.',
            choix: [
                { id: 'bloc', label: 'Faire bloc : prévenir les syndiqué·es et y aller ensemble', detail: `${this.adherents} syndiqué·es à prévenir.` },
                { id: 'laisser', label: 'Ne pas s’en mêler' }
            ],
            suite: ([c]) => c === 'bloc' ? this.a_bloc() : this.abandonner()
        };
    },

    a_bloc() {
        if (!this.incident) return null;
        this.incident.bloc = true;
        const nom = this.personne(this.incident.id).nom;
        return this.info('Tout le monde au même endroit', `Le message passe d’un poste à l’autre. Rejoins ${nom} : suis la flèche.`);
    },

    abandonner() {
        if (!this.incident) return null;
        const p = this.personne(this.incident.id);
        this.incident = null;
        this.changer({ confiance: p.adherent ? -12 : -8 });
        this.faute(10);
        this.refrain();
        if (p.adherent && this.adherents > 2) this.adherents--;
        return this.info(`${p.nom} est resté·e seul·e`, p.adherent
            ? 'La carte n’a protégé personne ce jour-là. Ça se dit, et des doutes s’installent.'
            : 'Tout le monde a vu, personne n’a bougé. La prochaine fois, ce sera qui ?');
    },

    // Rémi est arrivé auprès du chef, avec les autres
    faceAuChef() {
        const p = this.personne(this.incident.id);
        return {
            genre: 'action',
            titre: 'Face au chef',
            texte: `Vous êtes ${Math.max(1, Math.min(this.adherents, this.interne + 1))} autour de ${p.nom}. Le chef s’interrompt. Que fait-on ?`,
            choix: [
                { id: 'calme', label: 'Rester ensemble, calmement : « Vous lui parlez devant nous »', detail: 'Le nombre fait le travail.' },
                { id: 'ecrit', label: this.faits.elus ? 'Noter les faits et faire exercer le droit d’alerte par les élu·es' : 'Noter les faits, avec les témoins, pour les écrire à la direction', detail: 'Ce qui est écrit ne s’oublie pas.' },
                { id: 'insulte', label: 'Lui dire ses quatre vérités, en criant', detail: 'Il n’attend que ça.' }
            ],
            suite: ([c]) => c === 'insulte' ? this.issueBloc(c) : this.repliqueChef(c)
        };
    },

    repliqueChef(premier) {
        const p = this.personne(this.incident.id);
        return {
            genre: 'patron',
            titre: 'Le chef ne cède pas tout de suite',
            texte: '« Ça ne vous regarde pas. Retournez à vos postes, ou je note les noms. »',
            choix: this.melanger([
                { id: 'rester', label: `« Nous repartirons quand ${p.nom} aura eu sa réponse. »` },
                { id: 'droit', label: '« La santé de chacun·e, c’est votre obligation. Et c’est l’affaire de tous. »' },
                { id: 'partir', label: '« Bon… on y retourne. »' }
            ]),
            suite: ([c]) => {
                if (c !== 'partir') return this.issueBloc(premier);
                this.incident = null;
                this.changer({ confiance: -4, pression: 2 });
                return this.info('Le bloc se défait', `${p.nom} se retrouve à nouveau face au chef. Il fallait tenir encore un instant.`);
            }
        };
    },

    issueBloc(choix) {
        const p = this.personne(this.incident.id);
        this.incident = null;
        this.refrain();
        if (choix === 'insulte') {
            this.changer({ confiance: -3, opinion: -4, pression: 4 });
            return this.info('Le chef retourne la situation', `Il parle maintenant d’agression. ${p.nom} passe au second plan : il faudra s’expliquer.`);
        }
        const nombre = Math.min(this.adherents, this.interne + 1);
        const fort = choix === 'ecrit' && this.faits.elus;
        this.changer({ confiance: (p.adherent ? 9 : 6) + (fort ? 2 : 0), opinion: 1, pression: -3 });
        const titre = nombre >= 20 ? 'Le chef recule, sous les yeux de tous' : 'Le chef baisse le ton';
        const texte = nombre >= 100 ? `Plus une machine ne tourne autour de vous. Il présente ses excuses à ${p.nom} et s’en va sous les huées.`
            : nombre >= 20 ? `Face à ce silence à plusieurs, il bredouille, puis s’excuse auprès de ${p.nom}.`
                : `Vous n’êtes pas nombreux, mais ${p.nom} n’est plus seul·e. « On en reparlera », dit-il en partant.`;
        return this.info(titre, texte, `${choix === 'ecrit' ? (fort ? 'Alerte consignée : l’employeur doit enquêter avec l’élu·e (article L2312-59). ' : 'Les faits sont écrits et signés par les témoins. ') : ''}${this.cartes(1 + this.adherents / 60).trim()}`);
    },

    // ---------- Le plan : qui a sa carte, et où ----------
    nommesZone(id) { return this.personnes.filter((p) => p.adherent && zoneDe(p) === id).length; },
    nombreZone(id) { return (this.zones[id] || 0) + this.nommesZone(id); },

    // Les cartes sans visage se rangent dans un service : celui qu'on vise, sinon par bouche-à-oreille
    repartir(vers = this.zoneVisee) {
        const somme = () => ZONES.reduce((s, z) => s + (this.zones[z.id] || 0), 0);
        const voulu = Math.max(0, this.adherents - ZONES.reduce((s, z) => s + this.nommesZone(z.id), 0));
        while (somme() > voulu) {
            const z = ZONES.reduce((a, b) => (this.zones[b.id] || 0) > (this.zones[a.id] || 0) ? b : a);
            this.zones[z.id]--;
        }
        while (somme() < voulu) {
            const libres = ZONES.filter((z) => this.nombreZone(z.id) < z.effectif);
            const presentes = libres.filter((z) => this.nombreZone(z.id) > 0)
                .sort((a, b) => this.nombreZone(a.id) / a.effectif - this.nombreZone(b.id) / b.effectif);
            const z = libres.find((x) => x.id === vers) || presentes[0] || libres.find((x) => x.id === 'montage') || libres[0];
            if (!z) break;
            this.zones[z.id] = (this.zones[z.id] || 0) + 1;
        }
        if (this.faits.section && !this.faits.implantation && ZONES.every((z) => this.nombreZone(z.id) > 0)) {
            this.faits.implantation = true;
            this.changer({ confiance: 5, opinion: 3 });
            this.annoncer('Des syndiqué·es dans tous les services : plus rien ne se passe sans que la CGT le sache.', 'victoire');
        }
    },

    fichePlan() {
        this.repartir();
        const zones = ZONES.map((z) => ({ ...z, n: this.nombreZone(z.id), section: !!this.sections[z.id], garde: this.gardes[z.id] || 0, attente: Math.ceil(this.delais['zone_' + z.id] || 0) }))
            .sort((a, b) => a.n / a.effectif - b.n / b.effectif);
        const vides = zones.filter((z) => !z.n);
        return {
            genre: 'plan',
            titre: 'Le plan de Korvane',
            texte: vides.length ? `Aucune carte : ${vides.map((z) => z.nom).join(', ')}.` : 'Il y a des syndiqué·es dans tous les services.',
            sousTexte: this.faits.section ? 'Touche un service pour le viser, puis va à la rencontre des collègues.' : 'On pourra viser un service avec la section syndicale.',
            zones,
            choix: zones.filter((z) => this.sectionPossible(z)).map((z) => ({ id: `s-${z.id}`, label: `★ Créer la section ${z.court}` })).concat(zones.map((z) => ({
                id: z.id,
                label: `${z.nom} · ${z.n} syndiqué·es sur ${z.effectif}`,
                detail: z.garde ? `Un chef barre la route : venir à ${z.garde} syndiqué·es.` : null,
                bloque: !this.faits.section ? 'Avec la section syndicale' : (z.attente ? `Déjà rencontré : à nouveau dans ${z.attente} s` : null)
            }))).concat({ id: 'ok', label: 'Fermer le plan' }),
            suite: ([id]) => {
                if (id.startsWith('s-')) return this.a_section_service(id.slice(2));
                const z = ZONES.find((x) => x.id === id);
                if (z) {
                    this.zoneVisee = id;
                    this.annoncer(`Service visé : ${z.nom}. Suis la flèche.`, 'bien');
                }
                return null;
            }
        };
    },

    rencontre(id) {
        const z = ZONES.find((x) => x.id === id);
        if (this.gardes[id]) return this.revenirNombreux(z);
        if (!this.gardesVus[id] && !this.nombreZone(id) && this.adherents < 30) {
            this.gardesVus[id] = true;
            if (this.rng() < 0.6) return this.chefInterpose(z);
        }
        return this.sujetZone(z);
    },

    chefInterpose(z) {
        const besoin = Math.max(8, this.adherents + 4);
        const barrer = (seul) => {
            this.gardes[z.id] = besoin;
            this.zoneVisee = null;
            if (seul) this.changer({ confiance: -4, pression: 3 });
            return this.info(seul ? 'Seul, tu ne pèses pas' : 'Partie remise',
                seul ? 'Le chef te raccompagne jusqu’à la porte sous les regards.' : 'Tu fais un signe aux collègues : on reviendra.',
                `Reviens quand vous serez au moins ${besoin} syndiqué·es.`);
        };
        return {
            genre: 'patron',
            titre: `${z.nom} : un chef s’interpose`,
            texte: '« Ce n’est pas l’heure de la réunion. Chacun à son poste, et toi aussi. » Les collègues baissent les yeux.',
            choix: [
                { id: 'revenir', label: 'Se retirer, et revenir à plusieurs' },
                { id: 'insister', label: 'Insister, tout seul' }
            ],
            suite: ([c]) => barrer(c === 'insister')
        };
    },

    revenirNombreux(z) {
        const besoin = this.gardes[z.id];
        if (this.adherents < besoin) {
            this.zoneVisee = null;
            return this.info('Il est toujours là', `Le chef garde l’entrée. Vous êtes ${this.adherents} : il faut être au moins ${besoin}.`, 'Syndiquer ailleurs, puis revenir ensemble.');
        }
        delete this.gardes[z.id];
        this.changer({ confiance: 4, pression: -2 });
        return {
            genre: 'action',
            titre: 'Cette fois, vous êtes plusieurs',
            texte: `Des camarades t’accompagnent. Le chef ouvre la bouche, compte les visages, et retourne à son bureau.`,
            choix: [{ id: 'ok', label: 'Aller voir les collègues' }],
            suite: () => this.sujetZone(z)
        };
    },

    sujetZone(z) {
        return {
            genre: 'dialogue',
            titre: z.nom,
            texte: z.sujet,
            sousTexte: 'On commence par ce que vivent les gens.',
            choix: this.melanger([{ id: 'bon', label: z.bon }, { id: 'faux1', label: z.faux[0] }, { id: 'faux2', label: z.faux[1] }]),
            suite: ([c]) => {
                if (c !== 'bon') return this.finRencontre(z, 0);
                const [question, bien, mal] = z.relance;
                return {
                    genre: 'dialogue',
                    titre: z.nom,
                    texte: question,
                    choix: this.melanger([{ id: 'bon', label: `« ${bien} »` }, { id: 'faux1', label: `« ${mal} »` }]),
                    suite: ([d]) => this.finRencontre(z, d === 'bon' ? 2 : 1)
                };
            }
        };
    },

    finRencontre(z, reussite) {
        if (this.delais['zone_' + z.id] > 0) return this.info('Déjà fait', 'Un·e camarade vient de rencontrer ce service.');
        this.delais['zone_' + z.id] = 90;
        this.zoneVisee = null;
        if (!reussite) {
            this.changer({ confiance: -2 });
            return this.info('La porte reste fermée', 'On t’écoute poliment, puis chacun retourne à son travail. Il faudra revenir, et autrement.');
        }
        const avant = this.nombreZone(z.id);
        // Plus le service est déjà syndiqué, moins il reste de monde à convaincre
        const gain = reussite === 1 ? 1 : Math.max(2, Math.round(z.effectif * 0.08 * Math.max(0, 1 - 2 * avant / z.effectif)));
        this.changer({ confiance: avant ? 2 : 4, interne: gain });
        const n = this.syndiquer(gain);
        this.repartir(z.id);
        return this.info(reussite === 2 ? 'Le contact est pris' : 'Un premier pas',
            n ? `${n} collègue(s) du service prennent leur carte.` : 'Personne ne prend sa carte aujourd’hui, mais on sait maintenant qui aller voir.',
            avant ? '' : (n ? `Première présence de la CGT : ${z.nom}.` : ''));
    },

    // ---------- Le chef à portée de voix ----------
    chefTropPres(p) {
        return {
            genre: 'patron',
            titre: 'Le chef est à deux pas',
            texte: `${p.nom} jette un œil par-dessus ton épaule : « Pas ici… Il entend tout. »`,
            sousTexte: 'Peu de cartes et pas encore d’élu·es : on protège d’abord les collègues.',
            choix: [
                { id: 'ecart', label: '« On se retrouve à la pause, à l’écart. »' },
                { id: 'attendre', label: 'Attendre qu’il s’éloigne' },
                { id: 'parler', label: 'Parler quand même, tout de suite' }
            ],
            suite: ([c]) => {
                if (c === 'ecart') {
                    this.rendezVous = p.id;
                    return this.info('Rendez-vous pris', `${p.nom} t’attendra près de la pause. Suis la flèche, et laisse le chef derrière toi.`);
                }
                if (c !== 'parler') return null;
                p.attente = 45;
                this.changer({ confiance: -4, pression: 2 });
                return this.info(`${p.nom} se ferme`, 'Le chef s’est approché. « Vous n’avez pas de travail, tous les deux ? » Personne n’ose plus rien dire.', 'La prochaine fois, parle à l’écart. La loi protège, mais la peur est bien là.');
            }
        };
    },

    a_tournee() {
        return {
            genre: 'action',
            titre: 'Tournée sécurité avec la CSSCT',
            texte: `Korvane compte ${EFFECTIF} salarié·es : à partir de 300, la commission santé, sécurité et conditions de travail (CSSCT) est obligatoire (article L2315-36). Vos élu·es y siègent.\n\n${DANGERS.length - this.tournee.length} endroits à inspecter. Suis la flèche.`,
            sousTexte: 'Le CSE procède à intervalles réguliers à des inspections en santé, sécurité et conditions de travail (article L2312-13).',
            choix: [{ id: 'go', label: 'Commencer la tournée' }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => {
                if (c === 'go') this.tourneeActive = true;
                return null;
            }
        };
    },

    dangersRestants() {
        return this.tourneeActive ? DANGERS.filter((d) => !this.tournee.some((t) => t.id === d.id)) : [];
    },

    inspecter(id) {
        const d = DANGERS.find((x) => x.id === id);
        if (!d || !this.dangersRestants().includes(d)) return null;
        const choix = this.melanger([{ id: 'bon', label: d.bon }, { id: 'faux1', label: d.faux[0] }, { id: 'faux2', label: d.faux[1] }]);
        return {
            genre: 'action',
            titre: `🦺 ${d.nom}`,
            texte: d.constat,
            sousTexte: 'Que demande-t-on à l’employeur ?',
            choix: choix.concat({ id: 'non', label: 'Revenir plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                const juste = c === 'bon';
                this.tournee.push({ id, juste });
                this.changer(juste ? { confiance: 2, opinion: 1 } : { confiance: -1 });
                const fiche = this.info(juste ? 'Bien vu' : 'Ce n’est pas assez',
                    `${juste ? 'La demande est inscrite.' : `La demande à porter : ${d.bon}.`}\n\nPrincipe n° ${d.principe} : ${PRINCIPES[d.principe - 1]}.`,
                    `${this.tournee.length} point(s) inspecté(s) sur ${DANGERS.length}.`);
                if (this.tournee.length === DANGERS.length) fiche.suite = () => this.finirTournee();
                return fiche;
            }
        };
    },

    finirTournee() {
        this.tourneeActive = false;
        this.faits.cssct = true;
        const justes = this.tournee.filter((t) => t.juste).length;
        this.changer({ confiance: 8, opinion: 3, pression: -3, interne: 2 + justes });
        return {
            genre: 'action',
            titre: 'Le bouclier : les 9 principes de prévention',
            texte: `${justes} réponse(s) juste(s) sur ${DANGERS.length}. Le CSE consigne les risques et exige des réponses. Ces principes obligent l’employeur (article L4121-2) :\n\n${PRINCIPES.map((t, i) => `${i + 1}. ${t}.`).join('\n')}`,
            choix: [{ id: 'ok', label: 'Informer et continuer' }]
        };
    },

    // ---------- Informer : les syndiqué·es d'abord, puis l'extérieur ----------
    // Après un fait marquant, une partie des syndiqué·es ne sait plus où on en est
    nouvelle(reste = 35) {
        // Avec des représentant·es de proximité, l’information se perd moins vite
        if (this.faits.section) this.infos = Math.min(this.infos, this.faits.rp ? Math.max(reste, 60) : reste);
    },

    a_informer() {
        return {
            genre: 'action',
            titre: 'Informer les syndiqué·es',
            texte: `${this.infos} % des syndiqué·es sont à jour. Par quels moyens les prévenir ? Aucun ne touche tout le monde à lui seul.`,
            multiple: { min: 1, max: 3, verbe: 'Informer' },
            choix: [
                { id: 'mail', label: 'Par courriel', detail: 'Rapide et écrit, mais pas toujours lu.' },
                { id: 'direct', label: 'En direct, à la pause', detail: 'On répond aux questions. Les relais de terrain aident.' },
                { id: 'telephone', label: 'Par téléphone', detail: 'Pour les absent·es, les horaires décalés, les chauffeurs.' }
            ],
            suite: (ids) => {
                const part = { mail: 0.6, direct: Math.min(0.85, 0.65 + 0.07 * this.relais.length), telephone: 0.6 };
                // Avec des heures en plus, les élu·es vont voir davantage de monde
                const manques = ids.reduce((m, id) => m * (1 - part[id]), 1) * (this.faits.heuresElus ? 0.5 : 1);
                this.infos = Math.max(this.infos, Math.round(100 * (1 - manques)));
                this.reparer(2 * ids.length);
                this.delais.informer = 15;
                if (ids.length > 1) this.jour += 1;
                this.changer({ confiance: ids.length + (ids.includes('direct') ? 1 : 0) });
                return this.communiquer();
            }
        };
    },

    communiquer() {
        const qui = this.faits.syndicat ? 'du syndicat' : 'de la section';
        return {
            genre: 'action',
            titre: 'Et à l’extérieur ?',
            texte: `${this.infos} % des syndiqué·es sont à jour. Qui d’autre doit savoir ?`,
            multiple: { min: 1, max: 4, verbe: 'Communiquer' },
            choix: [
                { id: 'ul', label: 'L’union locale', detail: 'Les autres syndicats de la ville l’apprennent.' },
                { id: 'ud', label: 'L’union départementale', detail: 'Un appui, et l’information circule dans le département.' },
                { id: 'presse', label: 'La presse locale', detail: 'Peut amener des habitant·es. Mal comprise si la ville ne suit pas encore.' },
                { id: 'facebook', label: `La page Facebook ${qui}`, detail: 'Nos mots, sans intermédiaire.' },
                { id: 'interne', label: 'Rester en interne cette fois' }
            ],
            suite: (ids) => {
                if (ids.includes('interne')) return null;
                const ville = this.niveau >= 4;
                const effet = { opinion: 0, confiance: 0, externe: 0, habitants: 0 };
                // La presse et Facebook touchent la population : tout de suite en ville, sinon le jour de la manifestation
                for (const m of ['presse', 'facebook']) if (ids.includes(m) && !this.medias.includes(m)) this.medias.push(m);
                if (ids.includes('ul')) { effet.confiance += 1; effet.externe += ville ? 8 : 0; }
                if (ids.includes('ud')) effet.opinion += 2;
                if (ids.includes('presse')) {
                    effet.opinion += this.opinion >= 35 ? 5 : -2;
                    effet.habitants += ville && this.opinion >= 35 ? 25 : 0;
                }
                if (ids.includes('facebook')) { effet.opinion += 3; effet.habitants += ville ? 12 : 0; }
                this.delais.communiquer = 30;
                this.changer(effet);
                this.effets.push({ type: 'tracts' });
                return this.info('La lutte se sait', ids.includes('presse') && effet.opinion < 3 ? 'L’article reprend surtout la direction : mieux vaut gagner le quartier avant.' : 'Dedans comme dehors, on sait où on en est et pourquoi.');
            }
        };
    },

    // ---------- Avec les autres syndicats, à l'union locale ----------
    renfortsVenus() {
        const n = Math.min(AUTRES_SYNDICATS.length, this.liens + (this.faits.compte ? 2 : 1));
        return AUTRES_SYNDICATS.slice(0, n).join(', ');
    },

    a_ulreunion() {
        return {
            genre: 'action',
            titre: 'Réunion à l’union locale',
            texte: 'Autour de la table : Transports Ribelle, la clinique, l’hyper, le lycée, les retraité·es.',
            sousTexte: `Coups de main donnés : ${this.liens}. La solidarité se construit dans les deux sens.`,
            choix: [
                { id: 'soutenir', label: 'Aller soutenir la lutte d’un autre syndicat', detail: 'Ils s’en souviendront.' },
                { id: 'echanger', label: 'Écouter comment les autres ont fait', detail: 'Des idées pour la table de négociation.' },
                { id: 'renfort', label: 'Demander du renfort', detail: 'D’autant plus fort que l’on a soutenu les autres.' },
                { id: 'non', label: 'Partir' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.delais.ulreunion = 30;
                this.jour += 1;
                if (c === 'soutenir') {
                    this.liens++;
                    this.changer({ confiance: 2, opinion: 3, externe: 6 });
                    return this.info('Un coup de main donné', `Une délégation CGT Korvane va au piquet ${['des Transports Ribelle', 'de la clinique', 'de l’hyper', 'du lycée'][(this.liens - 1) % 4]}.`, 'L’interprofessionnel, c’est ça : personne ne reste seul.');
                }
                if (c === 'echanger') {
                    this.bonusNego += 2;
                    this.changer({ confiance: 4 });
                    return this.info('Des expériences partagées', 'Ce qui a marché ailleurs, ce qui a échoué : on repart mieux préparé.');
                }
                this.delais.ulreunion = 50;
                this.changer({ externe: 12 + 14 * Math.min(4, this.liens), caisse: 150 + 250 * Math.min(4, this.liens), opinion: 2 });
                this.effets.push({ type: 'ul' });
                return this.info('Des renforts arrivent', `Présents : ${this.renfortsVenus()}.`);
            }
        };
    },

    a_compte() {
        return {
            genre: 'action',
            titre: 'Rendre compte à l’UL et à l’UD',
            texte: 'La lutte de Korvane concerne toute la ville. Comment la raconter aux autres syndicats ?',
            choix: [
                { id: 'collectif', label: 'Y aller à plusieurs, avec un bilan discuté entre syndiqué·es', detail: 'Les faits, ce qu’on a gagné, ce qui manque, ce qu’on demande.' },
                { id: 'mot', label: 'Envoyer un message rapide', detail: 'Mieux que rien.' },
                { id: 'non', label: 'Plus tard' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.faits.compte = true;
                if (c === 'mot') {
                    this.changer({ externe: 10, confiance: 1 });
                    return this.info('Message envoyé', 'L’UL prend note. Sans visages ni détails, l’appel mobilise peu.');
                }
                this.jour += 1;
                this.bonusNego += 4;
                this.changer({ externe: 45 + 8 * Math.min(4, this.liens), caisse: 600, opinion: 4, confiance: 4 });
                this.effets.push({ type: 'ul' });
                return this.info('L’UL appelle au renfort', `Des délégations arrivent devant l’usine : ${this.renfortsVenus()}.`, 'L’UD relaie l’appel dans le département.');
            }
        };
    },

    // ---------- L'année suivante : on ne repart pas de zéro ----------
    nouveauCycle() {
        const type = this.fin?.type;
        const obtenu = (this.fin?.lignes || []).filter((l) => !/^(refus|hors|ne dépend|un « groupe|un diagnostic)/.test(l.texte));
        this.acquisNego.push(...obtenu.map((l) => `Année ${this.annee} — ${l.nom} : ${l.texte}`));
        // Des syndiqué·es mal informé·es s'éloignent ; deux fois moins quand un·e AVS les suit
        if (this.infos < 50) this.adherents = Math.max(1, Math.round(this.adherents * (this.avs ? 0.95 : 0.9)));
        // Le temps passe : des départs en retraite, des camarades qui changent d’entreprise
        if (this.adherents > 3) {
            const retraites = Math.max(1, Math.round(this.adherents * 0.04));
            const partants = Math.max(1, Math.round(this.adherents * 0.05));
            this.adherents = Math.max(1, this.adherents - retraites - partants);
            this.departsEnAttente = { retraites, partants };
            this.formes.impliquer = Math.min(this.formes.impliquer, this.adherents);
            this.formes.participer = Math.min(this.formes.participer, this.formes.impliquer);
        }
        this.annee++;
        // Les élu·es du CSE le sont pour quatre ans : années 5, 9, 13… on revote
        if ((this.annee - 1) % 4 === 0) {
            Object.assign(this.faits, { elus: 0, ds: false });
            this.formes.mandat = 0;
        }
        Object.assign(this, {
            niveau: 2, jour: 1, tours: 0, collectes: 0, bonusNego: 0, fin: null, session: null, horloge: 0,
            interne: Math.min(Math.round(170 * EFFECTIF / 180), 30 + 3 * this.adherents, Math.max(this.adherents - 1, Math.round(this.interne * 0.3))),
            externe: 0,
            habitants: 0,
            medias: [],
            confiance: { victoire: 62, compromis: 54 }[type] ?? 44,
            opinion: 45,
            caisse: Math.round(this.caisse * 0.5),
            pression: Math.min(12, 2 + 2 * this.annee),
            echos: {}, erreurs: {}, approches: {}, depuis: {}, tractLe: 0, consulteLe: 0, tractEnCours: null, reperes: [], prochainRepere: 50, cartesPerdues: 0, nMaladresses: 0,
            infos: 40, delais: {}, promesses: [], tournee: [], tourneeActive: false, riposte: false, prochaineReunion: 80, incident: null, prochainIncident: 50, justifie: false,
            demandesSyndiques: [], demandesVues: [], dernierTract: null,
            prochainEvenement: 80, prochainSpontane: 14, prioriteNego: null,
            campagne: null, campagneCse: null, demarche: demarcheVide(), travaux: [], bilans: [], malaise: Math.round(this.malaise / 2), prochaineVie: 45, risque: -40, rivalAnnonce: false, rivalPret: false,
            // Une organisation installée ne disparaît pas avec l’année
            rival: this.rival && this.rival.audience > 8 ? { ...this.rival, audience: Math.round(this.rival.audience / 2) } : null
        });
        Object.assign(this.faits, {
            cahier: null, debrayage: false, piquet: false, inter: false, manif: false,
            blocage: false, reconductible: false, cssct: false, compte: false, suivi: false
        });
        this.evenementsVus.clear();
        this.effets = [];
        this.annonces = [];
        for (const p of this.personnes) Object.assign(p, { attente: 0, murit: 0, mur: false, gaffes: 0, chaud: false, aRevoir: false });
    }
};
