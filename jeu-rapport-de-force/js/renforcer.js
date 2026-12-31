// Le parcours « Renforcer la CGT », proposé par l’union locale une fois la section créée.
// Cinq étapes qui se jouent dans la partie : des situations à trancher et des missions que le jeu
// vérifie (cartes, services, demandes). Rien n’est récité : la leçon est dans ce qui arrive ensuite.
// Aucun accès à l’écran. Ces méthodes complètent la classe Partie.

import { ZONES, EFFECTIF } from './donnees.js';

export const ETAPES_RENFORT = [
    ['lieux', 'Voir où nous en sommes'],
    ['oser', 'Oser proposer la carte'],
    ['adhesion', 'Aller à l’adhésion'],
    ['garder', 'Garder et regagner'],
    ['projet', 'Un projet qui dure']
];
const TOTAL = ETAPES_RENFORT.length;
const CARTES_MISSION = 3;
// Après un mauvais choix, on laisse passer un peu de temps avant de recommencer
const ATTENTE = 8;

export const renfortVide = () => ({ accepte: false, etape: 0, cibles: [], mission: null, objectif: null, pret: false });

// Les messages de l’union locale propres au parcours
export const COURRIERS_RENFORT = [
    { id: 'renforcer', de: 'Union locale CGT', objet: 'Un parcours pour vous : « Renforcer la CGT »', quand: (p) => !!p.faits.section,
        texte: 'Votre section existe : bravo.\n\nMaintenant, il s’agit de grandir, et de ne perdre personne en route. On vous propose un parcours en cinq étapes, à jouer chez vous, sur le terrain. Pas un cours : des situations et des missions.\n\nÀ vous de dire.' },
    { id: 'renforce', de: 'Union locale CGT', objet: 'Vous avez renforcé la CGT', quand: (p) => p.renfortFini(),
        texte: 'Des cartes en plus, des syndiqué·es qui restent, un plan que tout le monde connaît.\n\nServez-vous-en : aux élections, dans l’action, à la négociation. Et venez le raconter aux autres syndicats, ça leur donnera des idées.' }
];

export const RENFORT = {
    renfortFini() { return this.renfort.etape >= TOTAL; },

    accepterRenfort() {
        if (this.renfort.accepte || !this.faits.section) return;
        this.renfort.accepte = true;
        this.annoncer('🔓 Débloqué : le parcours « Renforcer la CGT ».', 'victoire');
    },

    // L’invitation, lue dans la messagerie, s’accepte sur place
    avecInvitation(fiche) {
        if (this.renfort.accepte) return { ...fiche, sousTexte: `${fiche.sousTexte}\nParcours accepté : bouton « Renforcer la CGT ».` };
        return {
            ...fiche,
            choix: [{ id: 'accepter', label: '✊ Accepter le parcours' }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => {
                if (c !== 'accepter') return null;
                this.accepterRenfort();
                return this.ficheRenfort();
            }
        };
    },

    // Ce que montre le bouton : verrouillé, à accepter, en cours, à valider ou réussi
    boutonRenfort() {
        const r = this.renfort;
        if (!r.accepte) return { texte: `🔒 Renforcer la CGT${this.faits.section ? ' ✉' : ''}`, etat: this.faits.section ? 'invite' : 'verrou' };
        if (this.renfortFini()) return { texte: '🏅 Renforcer la CGT ✔', etat: 'fini' };
        // Le numéro est celui de l’étape en cours ; la coche dit que sa mission est remplie
        return { texte: `${r.pret ? '✅' : '🚩'} Renforcer la CGT · ${r.etape + 1}/${TOTAL}`, etat: r.pret ? 'pret' : 'ouvert' };
    },

    // Où en est la mission en cours : « null » quand l’étape n’en est pas une
    missionRenfort() {
        const r = this.renfort, m = r.mission;
        if (r.etape === 2 && m) {
            const cartes = Math.max(0, this.adherents - m.adherents);
            const cible = r.cibles.some((id) => this.nombreZone(id) > m.zones[id]);
            const noms = ZONES.filter((z) => r.cibles.includes(z.id)).map((z) => z.court).join(' ou ');
            return {
                faite: cartes >= CARTES_MISSION && cible,
                texte: `Nouvelles cartes : ${Math.min(cartes, CARTES_MISSION)}/${CARTES_MISSION}\nAu moins une au service ${noms} : ${cible ? '✔' : 'pas encore'}`,
                aide: 'Parle aux collègues, vise le service sur le plan 🗺, ou lance la campagne (menu Actions).'
            };
        }
        if (r.etape === 4 && r.objectif) {
            const retards = this.retards();
            return {
                faite: this.adherents >= r.objectif.but && !retards,
                texte: `Objectif voté : ${this.adherents}/${r.objectif.but} syndiqué·es\nDemandes en retard : ${retards || 'aucune ✔'}`,
                aide: 'La campagne, les services, les collègues… et personne qui attend une réponse.'
            };
        }
        return null;
    },

    // Appelé à chaque instant : une mission remplie le reste, et elle s’annonce
    suivreRenfort() {
        const r = this.renfort;
        if (!r.accepte || r.pret || this.renfortFini()) return;
        // Nouvelle année : des départs ont eu lieu, la mission repart de ce qu’il reste
        if (r.mission && r.mission.annee !== this.annee) this.noterDepart();
        if (r.objectif && r.objectif.annee !== this.annee) Object.assign(r.objectif, { annee: this.annee, but: this.adherents + r.objectif.marge });
        if (!this.missionRenfort()?.faite) return;
        r.pret = true;
        this.annoncer('🚩 Mission remplie : ouvre « Renforcer la CGT ».', 'victoire');
    },

    noterDepart() {
        const r = this.renfort;
        // Les cartes déjà prises se rangent d’abord : seules les prochaines compteront
        this.repartir();
        r.mission = { annee: this.annee, adherents: this.adherents, zones: Object.fromEntries(r.cibles.map((id) => [id, this.nombreZone(id)])) };
    },

    // Ce que le parcours réussi continue de rapporter, chaque mois, si le syndicat reste vivant
    renfortMensuel() {
        if (!this.renfortFini() || this.vieSyndicale() < 50) return;
        this.changer({ interne: 1 });
        const n = this.syndiquer(2);
        if (n) this.annoncer(`🚩 Le plan continue de vivre : ${n} carte${n > 1 ? 's' : ''} de plus ce mois-ci.`, 'bien');
    },

    // ---------- La fenêtre du parcours : où l’on en est, et ce qu’il reste à faire ----------
    ficheRenfort() {
        const r = this.renfort;
        const base = { genre: 'action', etiquette: 'Proposé par l’union locale' };
        const fermer = { id: 'non', label: 'Fermer' };
        const lignes = ETAPES_RENFORT.map(([, nom], i) => ({
            nom: i < r.etape ? '✔' : (i === r.etape && r.accepte ? '▶' : '🔒'),
            texte: nom
        }));
        if (!r.accepte && !this.faits.section) {
            const marches = [
                ...(this.niveau < 2 ? ['Termine le premier niveau : mobilise les collègues de l’atelier.'] : []),
                `Aie au moins 2 syndiqué·es (${Math.min(this.adherents, 2)}/2).`,
                'Crée la section : bouton « Actions », volet « Syndicat ».',
                'L’union locale t’écrit : accepte.'
            ];
            return {
                ...base, lignes,
                titre: '🔒 Renforcer la CGT',
                texte: `Ce parcours se débloque avec la section syndicale.\n\n${marches.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
                choix: [fermer]
            };
        }
        if (!r.accepte) {
            return {
                ...base, lignes,
                titre: '🔒 Renforcer la CGT',
                texte: 'L’union locale vous propose ce parcours : cinq étapes, sur le terrain, pour être plus nombreux·ses et ne perdre personne.\n\nPour le débloquer, il suffit d’accepter.',
                choix: [{ id: 'accepter', label: '✊ Accepter le parcours' }, { id: 'non', label: 'Plus tard' }],
                suite: ([c]) => {
                    if (c !== 'accepter') return null;
                    this.accepterRenfort();
                    return this.ficheRenfort();
                }
            };
        }
        if (this.renfortFini()) {
            return {
                ...base, lignes,
                titre: '🏅 Renforcer la CGT : réussi',
                texte: 'Rémi : « On a appris à proposer la carte, à garder les copains et les copines, à tenir un plan. On fait tout ça pour gagner. »',
                sousTexte: 'Acquis : le rapport de force monte, et chaque mois des collègues rejoignent encore, tant que la vie du syndicat tient (50 % ou plus).',
                choix: [fermer]
            };
        }
        const [id, nom] = ETAPES_RENFORT[r.etape];
        const titre = `Renforcer la CGT — ${r.etape + 1}/${TOTAL} : ${nom}`;
        const mission = this.missionRenfort();
        if (mission) {
            return {
                ...base, lignes, titre,
                texte: `${r.pret ? 'Mission remplie.' : 'Mission, à remplir en jouant :'}\n${r.pret ? '' : mission.texte}`.trim(),
                sousTexte: r.pret ? '' : mission.aide,
                choix: r.pret ? [{ id: 'valider', label: '✔ Faire le point' }, fermer] : [fermer],
                suite: ([c]) => c === 'valider' ? this['renfort_' + id + '_fin']() : null
            };
        }
        const attente = Math.ceil(this.delais.renfort || 0);
        const bloque = attente ? `À nouveau dans ${attente} s` : (id === 'garder' && this.retards() ? 'D’abord répondre aux demandes en retard' : null);
        return {
            ...base, lignes, titre,
            texte: 'Une situation t’attend.',
            choix: [{ id: 'jouer', label: '▶ Jouer cette étape', bloque }, fermer],
            suite: ([c]) => c === 'jouer' ? this['renfort_' + id]() : null
        };
    },

    // Une situation du parcours ; si l’étape a changé entre-temps, rien ne se rejoue
    situationRenfort(titre, texte, choix, suite) {
        const etape = this.renfort.etape;
        return {
            genre: 'dialogue', etiquette: 'Renforcer la CGT',
            titre, texte,
            choix: this.melanger(choix).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                if (this.renfort.etape !== etape) return this.info('Déjà fait', 'Cette étape est passée.');
                return suite(c);
            }
        };
    },

    // Un mauvais choix se paie, et l’étape se rejoue un peu plus tard
    rateRenfort(titre, texte, { confiance = 0, faute = 0 } = {}) {
        this.delais.renfort = ATTENTE;
        this.changer({ confiance });
        if (faute) { this.faute(faute); this.noterErreur(`Renforcer la CGT — ${titre.toLowerCase()}.`, 'decider'); }
        return this.info(titre, texte, 'L’étape reste ouverte : reprends-la dans un instant.');
    },

    reussirRenfort(titre, texte, sousTexte = '') {
        const r = this.renfort;
        r.etape++;
        r.pret = false;
        this.jour += 1;
        this.pratiquer('renforcer');
        if (r.etape === 2) this.noterDepart();
        else r.mission = null;
        return this.info(`✔ ${titre}`, texte, sousTexte);
    },

    // 1. L’état des lieux : se renforcer où l’on est, s’implanter où l’on n’est pas
    renfort_lieux() {
        const vides = this.servicesVides().map((z) => z.id);
        return {
            genre: 'action', etiquette: 'Renforcer la CGT',
            titre: 'Voir où nous en sommes',
            texte: 'Rémi étale le plan sur la table : « Avant de courir partout… où est-on, et où n’a-t-on personne ? » Choisis les deux services à travailler en premier.',
            multiple: { min: 2, max: 2, verbe: 'Retenir ces services' },
            choix: ZONES.map((z) => ({ id: z.id, label: z.nom, detail: `${this.nombreZone(z.id)} syndiqué·es sur ${z.effectif}` })),
            suite: (ids) => {
                if (this.renfort.etape !== 0) return this.info('Déjà fait', 'Cette étape est passée.');
                const nouveaux = ids.filter((i) => vides.includes(i)).length;
                // Tant qu’il reste des services sans personne, il faut un de chaque
                if (vides.length && vides.length < ZONES.length && nouveaux !== 1) {
                    return this.rateRenfort('Il manque une moitié', nouveaux
                        ? '« Et nos syndiqué·es, là où on en a ? C’est sur elles et eux qu’on s’appuie, et autour d’eux que des collègues hésitent encore. »'
                        : '« Et les services où l’on n’a personne ? Ils vont attendre longtemps. »', { confiance: -2 });
                }
                this.renfort.cibles = ids.slice();
                this.reparer(3);
                this.changer({ confiance: 3 });
                return this.reussirRenfort('Deux chantiers',
                    vides.length ? 'Se renforcer là où la CGT est déjà, s’implanter là où elle n’est pas : les deux à la fois.' : 'La CGT est partout : reste à grossir là où elle est la plus petite.',
                    'Qui vote CGT sans avoir sa carte ? Voilà par qui commencer.');
            }
        };
    },

    // 2. Ce qui retient est aussi chez nous : est-ce qu’on demande ?
    renfort_oser() {
        return this.situationRenfort('Oser proposer la carte',
            'À la pause, un·e camarade soupire : « Les gens ne veulent plus se syndiquer. C’est l’époque, on n’y peut rien. »', [
                { id: 'nous', label: '« Peut-être. Mais nous, à qui a-t-on vraiment proposé la carte ce mois-ci ? »' },
                { id: 'attendre', label: '« Tu as raison. Attendons un meilleur moment. »' },
                { id: 'tract', label: '« Faisons un tract qui explique pourquoi c’est important. »' }
            ], (c) => {
                if (c === 'attendre') return this.rateRenfort('Le moment ne vient pas', 'Les semaines passent. Personne n’a rien demandé à personne, et personne n’est venu.', { confiance: -4, faute: 8 });
                if (c === 'tract') return this.rateRenfort('Un tract ne demande rien', 'Il est lu, parfois. Mais aucun tract ne regarde quelqu’un dans les yeux pour lui proposer d’en être.', { confiance: -1 });
                return this.situationRenfort('Oser proposer la carte',
                    'Silence. Une collègue qui écoutait : « Moi ? On ne me l’a jamais proposé. »', [
                        { id: 'proposer', label: 'Lui proposer maintenant, et répondre à ses questions' },
                        { id: 'brochure', label: 'Lui laisser une brochure, elle verra' }
                    ], (d) => {
                        if (d === 'brochure') return this.rateRenfort('Elle range la brochure', 'Elle attendait qu’on lui parle. On lui a donné du papier.', { confiance: -2 });
                        this.reparer(4);
                        this.changer({ confiance: 4, interne: 1 });
                        const carte = this.cartes(1);
                        return this.reussirRenfort('La question est posée',
                            `Bien des collègues n’ont pas leur carte parce que personne ne la leur a proposée. Ce frein-là est chez nous : on peut le lever.${carte}`,
                            'Maintenant, aux actes : une mission t’attend.');
                    });
            });
    },

    // 3. La mission : des cartes pour de vrai
    renfort_adhesion_fin() {
        if (this.renfort.etape !== 2 || !this.renfort.pret) return null;
        this.changer({ confiance: 4, opinion: 2 });
        this.pratiquer('renforcer');
        return this.reussirRenfort('Aller à l’adhésion', 'Des collègues de plus, dont là où tu visais. Proposer la carte, cela s’apprend en la proposant.',
            'Rémi : « Une carte de plus, c’est du poids de plus. On fait tout ça pour gagner. »');
    },

    // 4. Faire des adhésions ne suffit pas : garder, et regagner
    renfort_garder() {
        const rate = (titre, texte, effets) => this.rateRenfort(titre, texte, effets);
        return this.situationRenfort('Les nouvelles cartes',
            'Les nouveaux et les nouvelles ont leur carte. « Et maintenant, on fait quoi ? »', [
                { id: 'accueil', label: 'Les accueillir : une réunion, une formation, une place pour chacun·e' },
                { id: 'caisse', label: 'Noter la cotisation : on les reverra à la prochaine assemblée' },
                { id: 'charger', label: 'Leur confier tout de suite tous les tracts à distribuer' }
            ], (c) => {
                if (c !== 'accueil') {
                    this.perdreCartes(1);
                    return rate('Une carte s’en va', c === 'caisse' ? '« J’ai payé, et après, plus rien. » Une carte ne tient pas toute seule.' : '« Je voulais aider, pas tout porter. » La carte est rendue.', { confiance: -3, faute: 8 });
                }
                return this.situationRenfort('La carte pas reprise',
                    'Un·e camarade parti·e en retraite n’a pas repris sa carte cette année. Que fais-tu ?', [
                        { id: 'voir', label: 'Passer prendre un café et demander ce qui a manqué' },
                        { id: 'rappel', label: 'Envoyer un rappel de cotisation' },
                        { id: 'oublier', label: 'Tant pis, on en fera d’autres' }
                    ], (d) => {
                        if (d === 'rappel') return rate('Pas de réponse', 'Ce n’était pas un oubli de payer : cette personne ne voyait plus à quoi ça servait.', { confiance: -2 });
                        if (d === 'oublier') return rate('Une porte fermée', 'D’autres l’apprennent : « Une fois en retraite, on ne compte plus. »', { confiance: -3, faute: 6 });
                        this.reparer(6);
                        this.infos = Math.max(this.infos, 90);
                        this.changer({ confiance: 4 });
                        this.retraites++;
                        return this.reussirRenfort('Personne ne disparaît sans bruit',
                            '« On ne m’avait plus rien demandé. » La carte est reprise, à la section des retraité·es : du monde en plus pour la solidarité.',
                            'Retraite, changement d’entreprise, perte d’emploi : la carte doit suivre la personne.');
                    });
            });
    },

    // 5. Un plan, voté par les syndiqué·es, puis son point d’étape
    renfort_projet() {
        return this.situationRenfort('Un projet qui dure',
            'La dynamique est là. Sans plan, elle retombera. Que proposes-tu ?', [
                { id: 'plan', label: 'En assemblée : un objectif, les services visés, qui fait quoi, et un·e camarade qui suit' },
                { id: 'seul', label: 'Tu t’en charges, ça ira plus vite' },
                { id: 'enorme', label: 'Annoncer qu’on double les cartes avant la fin du mois' }
            ], (c) => {
                if (c === 'seul') return this.rateRenfort('Tout repose sur toi', 'Une semaine chargée, et le plan n’avance plus. Personne ne savait quoi faire.', { confiance: -3, faute: 6 });
                if (c === 'enorme') return this.rateRenfort('Personne n’y croit', 'Un objectif hors d’atteinte décourage avant d’avoir commencé.', { confiance: -4 });
                const vote = this.voterSyndiques(0.8 + (this.confiance - 50) * 0.004);
                if (!vote.adopte) return { ...this.rateRenfort('L’assemblée veut en discuter', '« Pas comme ça. » Le plan sera retravaillé ensemble.', { confiance: 1 }), vote };
                const marge = Math.max(4, Math.round(this.adherents * 0.2));
                this.renfort.objectif = { annee: this.annee, marge, but: Math.min(EFFECTIF, this.adherents + marge) };
                this.jour += 2;
                this.reparer(4);
                this.changer({ confiance: 3 });
                return { ...this.info('Le plan est voté', `Objectif : ${this.renfort.objectif.but} syndiqué·es, sans laisser une demande en retard. Chacun·e repart avec sa part.`, 'Reviens faire le point quand l’objectif est atteint.'), vote };
            });
    },

    renfort_projet_fin() {
        if (this.renfort.etape !== 4 || !this.renfort.pret) return null;
        return this.situationRenfort('Le point d’étape', 'Objectif atteint. Que fais-tu de ce résultat ?', [
            { id: 'tous', label: 'Le faire connaître : aux syndiqué·es, aux salarié·es, à l’union locale' },
            { id: 'bureau', label: 'Le garder pour le bureau' }
        ], (c) => {
            if (c === 'bureau') return this.rateRenfort('Personne n’en sait rien', 'Celles et ceux qui ont fait le travail ne voient pas ce qu’il a donné. Ça ne donne pas envie de recommencer.', { confiance: -2 });
            this.reussirRenfort('Parcours réussi', '');
            this.reparer(8);
            this.changer({ confiance: 8, opinion: 4, interne: 2 });
            const carte = this.cartes(3);
            this.effets.push({ type: 'adhesion' });
            this.releverCourrier();
            return {
                genre: 'bien', etiquette: 'Renforcer la CGT',
                titre: '🏅 Plus nombreux·ses, pour gagner',
                texte: `Le résultat circule, et il donne envie.${carte}\n\nRémi : « Les cartes, ce n’est pas pour faire joli. Aux élections, au débrayage, à la table : on fait tout ça pour gagner. »`,
                lignes: [
                    { nom: 'Acquis', texte: 'Le rapport de force monte.' },
                    { nom: 'Ensuite', texte: 'Chaque mois, des collègues rejoignent encore, tant que la vie du syndicat tient.' }
                ],
                choix: [{ id: 'ok', label: 'Continuer la lutte' }]
            };
        });
    }
};
