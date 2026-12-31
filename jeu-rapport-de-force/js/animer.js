// « Animer le syndicat » : le parcours que l’union locale propose une fois le syndicat créé, et
// l’animateur·rice à la vie syndicale (AVS), à partir de trente syndiqué·es.
// Quatre étapes qui se jouent dans la partie : des situations, des choix qui coûtent quand ils sont
// mauvais, et deux missions que le jeu vérifie. Rien n’est récité : la leçon est dans ce qui arrive.
// Aucun accès à l’écran. Ces méthodes complètent la classe Partie.
// (Attention : « animer(dt) » est déjà la méthode des campagnes. Ici on dit « animation ».)

import { ZONES } from './donnees.js';
import { SEUIL_SYNDICAT } from './vie.js';

export const ETAPES_ANIMER = [
    ['table', 'Tout sur la même table'],
    ['texte', 'La direction a déjà son texte'],
    ['releve', '« Je ne me représente pas »'],
    ['plan', 'Voté, et après ?']
];
const TOTAL = ETAPES_ANIMER.length;
export const SEUIL_AVS = 30;
// Après un mauvais choix, on laisse passer un peu de temps avant de recommencer
const ATTENTE = 8;
// Le point à mi-route attend que le plan ait vécu un peu, ou qu’une première carte soit là
const AVANT_LE_POINT = 40;
const INFOS_MISSION = 80;

export const animationVide = () => ({ accepte: false, etape: 0, mission: null, pret: false, controle: [], commission: [] });

export const COURRIERS_ANIMER = [
    { id: 'animer', de: 'Union locale CGT', objet: 'Un parcours pour vous : « Animer le syndicat »', quand: (p) => !!p.faits.syndicat,
        texte: 'Votre syndicat existe. Maintenant, il faut le faire tourner, à plusieurs.\n\nOn vous propose un parcours en quatre étapes, à jouer chez vous. Des dossiers, une négociation, un congrès, un plan. Pas un cours.\n\nÀ vous de dire.' },
    { id: 'anime', de: 'Union locale CGT', objet: 'Votre syndicat tourne', quand: (p) => p.animationFinie(),
        texte: 'Des dossiers partagés, une négociation menée avec les syndiqué·es, une direction renouvelée, un plan tenu.\n\nVenez le raconter aux autres syndicats. Beaucoup cherchent comment faire.' }
];

export const ANIMER = {
    animationFinie() { return this.animation.etape >= TOTAL; },

    accepterAnimation() {
        if (this.animation.accepte || !this.faits.syndicat) return;
        this.animation.accepte = true;
        this.annoncer('🔓 Débloqué : le parcours « Animer le syndicat ».', 'victoire');
    },

    avecInvitationAnimation(fiche) {
        if (this.animation.accepte) return { ...fiche, sousTexte: `${fiche.sousTexte}\nParcours accepté : bouton « Animer le syndicat ».` };
        return {
            ...fiche,
            choix: [{ id: 'accepter', label: '✊ Accepter le parcours' }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => {
                if (c !== 'accepter') return null;
                this.accepterAnimation();
                return this.ficheAnimation();
            }
        };
    },

    boutonAnimation() {
        const a = this.animation;
        if (!a.accepte) return { texte: `🔒 Animer le syndicat${this.faits.syndicat ? ' ✉' : ''}`, etat: this.faits.syndicat ? 'invite' : 'verrou' };
        if (this.animationFinie()) return { texte: '🏅 Animer le syndicat ✔', etat: 'fini' };
        return { texte: `${a.pret ? '✅' : '🚩'} Animer le syndicat · ${a.etape + 1}/${TOTAL}`, etat: a.pret ? 'pret' : 'ouvert' };
    },

    // ---------- Les missions : rendre compte (étape 2), tenir le plan (étape 4) ----------
    missionAnimation() {
        const m = this.animation.mission;
        if (m?.type === 'compte') {
            const retards = this.retards();
            return {
                faite: this.infos >= INFOS_MISSION && !retards,
                texte: `Syndiqué·es à jour : ${this.infos} % (au moins ${INFOS_MISSION} %)\nDemandes en retard : ${retards || 'aucune ✔'}`,
                aide: 'Menu « Actions » : « Informer les syndiqué·es ». Un seul moyen ne touche pas tout le monde.'
            };
        }
        if (m?.type === 'plan') {
            const z = ZONES.find((x) => x.id === m.zone), n = this.nombreZone(m.zone);
            return {
                faite: n >= m.but && m.point,
                texte: `${z.nom} : ${Math.min(n, m.but)}/${m.but} syndiqué·es\nPoint à mi-route : ${m.point ? '✔ tenu' : 'à tenir'}`,
                aide: 'Vise le service sur le plan 🗺 et va à la rencontre des collègues, ou lance la campagne (menu « Actions »).'
            };
        }
        return null;
    },

    pointPossible() {
        const m = this.animation.mission;
        return m?.type === 'plan' && !m.point && (!this.delais.point || this.nombreZone(m.zone) > m.depart);
    },

    // Appelé à chaque instant : une mission remplie le reste, et elle s’annonce
    suivreAnimation() {
        const a = this.animation, m = a.mission;
        if (!a.accepte || !m || a.pret || this.animationFinie()) return;
        // Nouvelle année : des départs ont eu lieu, le plan repart de ce qu’il reste
        if (m.type === 'plan' && m.annee !== this.annee) {
            const ecart = m.but - m.depart;
            m.depart = this.nombreZone(m.zone);
            m.but = m.depart + ecart;
            m.annee = this.annee;
        }
        if (m.type === 'plan' && !m.point && !m.annonce && this.pointPossible()) {
            m.annonce = true;
            this.annoncer('📍 Le plan est à mi-route : ouvre « Animer le syndicat ».', 'promesse');
        }
        if (!this.missionAnimation().faite) return;
        a.pret = true;
        this.annoncer('🚩 Mission remplie : ouvre « Animer le syndicat ».', 'victoire');
    },

    // Un syndicat qui tourne continue de rapporter, chaque mois, tant que sa vie tient
    animationMensuel() {
        if (!this.animationFinie() || this.vieSyndicale() < 50) return;
        this.reparer(4);
        this.changer({ confiance: 1 });
        this.annoncer('🗂 Les dossiers avancent : chacun·e tient le sien, même quand Rémi est ailleurs.', 'bien');
    },

    // ---------- La fenêtre du parcours ----------
    ficheAnimation() {
        const a = this.animation;
        const base = { genre: 'action', etiquette: 'Proposé par l’union locale' };
        const fermer = { id: 'non', label: 'Fermer' };
        const lignes = ETAPES_ANIMER.map(([, nom], i) => ({
            nom: i < a.etape ? '✔' : (i === a.etape && a.accepte ? '▶' : '🔒'),
            texte: nom
        }));
        if (!a.accepte && !this.faits.syndicat) {
            const marches = [
                ...(this.niveau < 2 ? ['Termine le premier niveau : mobilise les collègues de l’atelier.'] : []),
                ...(!this.faits.section ? ['Crée la section : « Actions », volet « Syndicat ».'] : []),
                `Réunis au moins ${SEUIL_SYNDICAT} syndiqué·es (${Math.min(this.adherents, SEUIL_SYNDICAT)}/${SEUIL_SYNDICAT}).`,
                'Créez ensemble le syndicat CGT Korvane, au même endroit.',
                'L’union locale t’écrit : accepte.'
            ];
            return {
                ...base, lignes,
                titre: '🔒 Animer le syndicat',
                texte: `Ce parcours se débloque avec le syndicat.\n\n${marches.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
                choix: [fermer]
            };
        }
        if (!a.accepte) {
            return {
                ...base, lignes,
                titre: '🔒 Animer le syndicat',
                texte: 'L’union locale vous propose ce parcours : quatre étapes pour faire tourner le syndicat à plusieurs.\n\nPour le débloquer, il suffit d’accepter.',
                choix: [{ id: 'accepter', label: '✊ Accepter le parcours' }, { id: 'non', label: 'Plus tard' }],
                suite: ([c]) => {
                    if (c !== 'accepter') return null;
                    this.accepterAnimation();
                    return this.ficheAnimation();
                }
            };
        }
        if (this.animationFinie()) {
            return {
                ...base, lignes,
                titre: '🏅 Animer le syndicat : réussi',
                texte: 'Rémi : « Un syndicat qui tourne sans que tout passe par moi, c’est un syndicat qui tient. On fait tout ça pour gagner. »',
                sousTexte: 'Acquis : le rapport de force monte, et chaque mois les dossiers avancent, tant que la vie du syndicat tient (50 % ou plus).',
                choix: [fermer]
            };
        }
        const [id, nom] = ETAPES_ANIMER[a.etape];
        const titre = `Animer le syndicat · ${a.etape + 1}/${TOTAL} : ${nom}`;
        const attente = Math.ceil(this.delais.animation || 0);
        const bientot = attente ? `À nouveau dans ${attente} s` : null;
        const mission = this.missionAnimation();
        if (mission) {
            const point = this.pointPossible();
            return {
                ...base, lignes, titre,
                texte: a.pret ? 'Mission remplie.' : `Mission, à remplir en jouant :\n${mission.texte}`,
                sousTexte: a.pret ? '' : mission.aide,
                choix: a.pret ? [{ id: 'valider', label: '✔ Faire le point' }, fermer]
                    : [...(point ? [{ id: 'point', label: '📍 Tenir le point à mi-route', bloque: bientot }] : []), fermer],
                suite: ([c]) => c === 'valider' ? this[`animation_${id}_fin`]() : (c === 'point' ? this.animation_plan_point() : null)
            };
        }
        const bloque = bientot || (id === 'texte' && !this.faits.ds ? 'Après les élections du CSE : il faut un·e délégué·e syndical·e' : null);
        return {
            ...base, lignes, titre,
            texte: 'Une situation t’attend.',
            choix: [{ id: 'jouer', label: '▶ Jouer cette étape', bloque }, fermer],
            suite: ([c]) => c === 'jouer' ? this[`animation_${id}`]() : null
        };
    },

    // Une fenêtre du parcours ; si l’étape a changé entre-temps, rien ne se rejoue.
    // « multiple » : plusieurs réponses à cocher, et alors pas de « Plus tard »
    situationAnimation(titre, texte, choix, suite, { multiple = null, lignes = null } = {}) {
        const etape = this.animation.etape;
        return {
            genre: 'dialogue', etiquette: 'Animer le syndicat',
            titre, texte, lignes, multiple,
            choix: multiple ? this.melanger(choix) : this.melanger(choix).concat({ id: 'non', label: 'Plus tard' }),
            suite: (ids) => {
                if (ids[0] === 'non') return null;
                if (this.animation.etape !== etape || this.animation.mission) return this.info('Déjà fait', 'Cette étape est passée.');
                return suite(multiple ? ids : ids[0]);
            }
        };
    },

    // Un mauvais choix se paie, et l’étape se rejoue un peu plus tard
    rateAnimation(titre, texte, { confiance = 0, opinion = 0, faute = 0, cartes = 0 } = {}) {
        this.delais.animation = ATTENTE;
        this.changer({ confiance, opinion });
        if (faute) { this.faute(faute); this.noterErreur(`Animer le syndicat — ${titre.toLowerCase()}.`, 'decider'); }
        const parties = cartes ? this.perdreCartes(cartes) : 0;
        return this.info(titre, `${texte}${parties ? `\n\n${parties} carte${parties > 1 ? 's' : ''} rendue${parties > 1 ? 's' : ''}.` : ''}`,
            'L’étape reste ouverte : reprends-la dans un instant.');
    },

    reussirAnimation(titre, texte, sousTexte = '') {
        const a = this.animation;
        a.etape++;
        a.pret = false;
        a.mission = null;
        this.jour += 1;
        return this.info(`✔ ${titre}`, texte, sousTexte);
    },

    // Qui tient les comptes, et qui anime le syndicat
    duoDuBureau() {
        return { sg: this.bureau?.sg || 'Rémi', tresorier: this.bureau?.tresorier || this.camarades(1)[0] };
    },

    // Des camarades qui ne sont pas au bureau
    horsBureau(combien) {
        const { sg, tresorier } = this.duoDuBureau();
        return this.camarades(combien + 6).filter((n) => n !== sg && n !== tresorier && n !== 'Rémi').slice(0, combien);
    },

    // ---------- 1. Tout sur la même table : des dossiers, des instances, des personnes ----------
    animation_table() {
        const { tresorier } = this.duoDuBureau();
        const enRetard = Math.max(2, Math.round(this.adherents * 0.2));
        const dossiers = [
            { id: 'comptes', nom: 'Les comptes', texte: 'Les comptes du premier mois sont à arrêter.', bons: ['tres'].concat(tresorier === 'Rémi' ? ['moi'] : []) },
            { id: 'candidature', nom: 'La candidature', texte: 'L’union locale cherche un·e candidat·e pour sa direction. Qui le ou la propose ?', bons: ['ce'] },
            { id: 'reunion', nom: 'La réunion', texte: 'La réunion des syndiqué·es est à préparer : salle, ordre du jour, convocations.', bons: ['bureau'] },
            { id: 'retards', nom: 'Les cotisations', texte: `${enRetard} cotisations sont en retard.`, bons: ['vol', 'tres'] }
        ];
        const reponses = [];
        const poser = (i) => {
            const d = dossiers[i];
            const qui = [
                { id: 'tres', label: `${tresorier}, à la politique financière` },
                { id: 'bureau', label: 'Le bureau' },
                { id: 'ce', label: 'La commission exécutive' },
                { id: 'vol', label: 'Des volontaires, service par service' },
                ...(tresorier === 'Rémi' ? [] : [{ id: 'moi', label: '« Laissez, je m’en charge. »' }])
            ];
            return this.situationAnimation('Tout sur la même table',
                `${i ? '' : 'Un mois après la création, tout arrive en même temps. Pour chaque dossier : qui s’en occupe ?\n\n'}Dossier ${i + 1}/${dossiers.length} · ${d.texte}`,
                qui, (c) => {
                    reponses[i] = c;
                    return i + 1 < dossiers.length ? poser(i + 1) : this.bilanDossiers(dossiers, reponses);
                });
        };
        return poser(0);
    },

    bilanDossiers(dossiers, reponses) {
        const rates = dossiers.filter((d, i) => !d.bons.includes(reponses[i]));
        if (!rates.length) return this.electionControle();
        const lignes = dossiers.map((d, i) => {
            const c = reponses[i];
            const texte = d.bons.includes(c) ? 'avance'
                : c === 'moi' ? 'attend sur ta pile'
                    : c === 'bureau' ? 'tranché à quelques-un·es, et ça se sait'
                        : d.id === 'comptes' ? 'les chiffres ne collent pas, des questions circulent'
                            : d.id === 'retards' ? 'personne n’est allé voir personne'
                                : 'traîne : personne ne sait si c’est à lui';
            return { nom: d.nom, texte };
        });
        const toutPorter = rates.filter((d) => reponses[dossiers.indexOf(d)] === 'moi').length;
        const enPetitComite = rates.some((d) => reponses[dossiers.indexOf(d)] === 'bureau');
        const comptes = rates.some((d) => d.id === 'comptes');
        const texte = enPetitComite
            ? 'Un·e camarade de la commission exécutive démissionne : « Si le bureau décide de tout, je sers à quoi ? »'
            : toutPorter > 1 ? 'Trois soirs de suite, tu finis à minuit. Rien n’est fini.'
                : 'Une semaine passe, et des dossiers sont toujours sur la table.';
        const fiche = this.rateAnimation('La table est toujours pleine', texte, {
            confiance: -2 - rates.length, faute: 2 * rates.length, opinion: comptes ? -3 : 0, cartes: enPetitComite ? 1 : 0
        });
        return { ...fiche, lignes };
    },

    electionControle() {
        const { sg, tresorier } = this.duoDuBureau();
        const autres = this.horsBureau(4);
        const choix = [
            { id: 'tres', label: tresorier, detail: 'Politique financière' },
            { id: 'sg', label: sg, detail: 'Secrétaire général·e' },
            ...autres.map((n, i) => ({ id: `c${i}`, label: n, detail: 'Syndiqué·e, hors du bureau' }))
        ];
        return this.situationAnimation('Qui contrôle les comptes ?',
            'Les statuts prévoient une commission financière de contrôle. Les syndiqué·es l’élisent. Trois noms à proposer.',
            choix, (ids) => {
                if (ids.includes('tres') || ids.includes('sg')) {
                    return this.rateAnimation('Juge et partie', '« Tu vas contrôler tes propres comptes ? » La question fait le tour de l’atelier, et la direction l’entend.',
                        { confiance: -5, opinion: -4, faute: 8 });
                }
                const vote = this.voterSyndiques(0.93);
                if (!vote.adopte) return { ...this.rateAnimation('L’assemblée veut d’autres noms', '« On en reparle. »', { confiance: 1 }), vote };
                this.animation.controle = ids.map((i) => autres[Number(i.slice(1))]);
                this.reparer(6);
                this.changer({ confiance: 4 });
                this.prevoir([
                    [20, `🗂 ${tresorier} a arrêté les comptes : la commission de contrôle les vérifie.`],
                    [40, '🗂 Les cotisations en retard rentrent : on est allé voir chacun·e.']
                ]);
                return { ...this.reussirAnimation('Chaque dossier a quelqu’un', `${this.animation.controle.join(', ')} contrôlent les comptes. Les dossiers avancent, même quand tu es ailleurs.`,
                    'Les comptes : arrêtés par la direction élue, contrôlés, approuvés par les syndiqué·es, puis publiés.'), vote };
            }, { multiple: { min: 3, max: 3, verbe: 'Proposer au vote' } });
    },

    // ---------- 2. La direction a déjà son texte ----------
    animation_texte() {
        const titre = 'La direction a déjà son texte';
        const reunir = () => this.situationAnimation(titre,
            'La salle de pause est pleine. Un·e collègue de nuit : « Leur texte, on l’a lu nulle part. » Que mettez-vous dans le dossier ?',
            [
                { id: 'vecu', label: 'Ce que les horaires changent, service par service' },
                { id: 'sante', label: 'La fatigue et les accidents signalés' },
                { id: 'emploi', label: 'Les embauches qu’il faudrait pour tenir' },
                { id: 'copie', label: 'Le texte de la direction, avec nos mots à la place des siens' },
                { id: 'grand', label: 'Un long chapitre sur la crise du capitalisme' }
            ], (ids) => {
                const rate = (texte) => this.rateAnimation('Le dossier ne tient pas', texte, { confiance: -3, faute: 4 });
                if (ids.includes('copie')) return rate('En corrigeant son texte, on reste dans son cadre. La direction garde l’essentiel.');
                if (!ids.includes('vecu')) return rate('Rien ne part du poste. « Et nos horaires à nous, ils sont où ? »');
                if (ids.includes('grand')) return rate('À la table, la direction laisse parler, puis revient à son texte. Personne n’a de demande précise à défendre.');
                if (!ids.includes('sante') && !ids.includes('emploi')) return rate('Chaque service reste dans son coin. Rien ne les rassemble.');
                const large = ids.includes('sante') && ids.includes('emploi');
                if (large) this.changer({ opinion: 4, interne: 4 });
                return accord(large);
            }, { multiple: { min: 2, max: 3, verbe: 'Préparer avec ça' } });
        const accord = (large) => this.situationAnimation(titre,
            `${large ? 'La santé et l’emploi parlent à tout le monde : des collègues sans carte viennent raconter. ' : ''}À la table, la direction recule sur une partie. Qui dit oui ou non ?`,
            [
                { id: 'ds', label: 'Le ou la DS, sur place, si le texte paraît correct' },
                { id: 'bureau', label: 'Le bureau, le soir même, pour aller vite' },
                { id: 'eux', label: 'Les syndiqué·es, sur le texte final' }
            ], (c) => {
                if (c !== 'eux') {
                    return this.rateAnimation('Signé sans eux', 'Le lendemain, l’accord est sur le panneau. « C’est là qu’on l’apprend ? »',
                        { confiance: -5, faute: 8, cartes: 1 });
                }
                const vote = this.voterSyndiques(0.85);
                this.animation.mission = { type: 'compte' };
                this.nouvelle(40);
                this.jour += 2;
                this.reparer(4);
                this.changer({ confiance: vote.adopte ? 4 : 2 });
                return {
                    ...this.info(vote.adopte ? 'La CGT signe la version obtenue' : 'La CGT ne signe pas, et dit pourquoi',
                        'La décision est celle des syndiqué·es. Celles et ceux qui n’étaient pas là ne savent encore rien.',
                        'Mission : rends compte. « Animer le syndicat » montre où tu en es.'),
                    vote
                };
            });
        return this.situationAnimation(titre,
            'La direction convoque le ou la DS dans quatre jours. Elle veut un accord sur les horaires d’équipe, et son texte est déjà écrit. Qui prépare ?',
            [
                { id: 'seul', label: 'Le ou la DS : ces dossiers, c’est son mandat' },
                { id: 'reperes', label: 'Le bureau reprend les repères de la fédération et les met en forme' },
                { id: 'reunir', label: 'Les syndiqué·es concerné·es' },
                { id: 'discours', label: 'Rémi écrit une grande intervention sur le partage des richesses' }
            ], (c) => {
                if (c === 'seul') {
                    return this.rateAnimation('Personne derrière', 'La direction déroule son texte, le ou la DS répond sans personne. Les nouveaux horaires s’affichent sur le panneau.',
                        { confiance: -6, faute: 10, cartes: 1 });
                }
                if (c === 'reperes') return this.rateAnimation('Une belle copie', 'Les repères sont justes, mais aucun service ne s’y reconnaît.', { confiance: -3, faute: 4 });
                if (c === 'discours') return this.rateAnimation('La salle décroche', 'Rien n’est faux, mais personne ne sait ce qu’on demande pour les horaires.', { confiance: -3 });
                return reunir();
            });
    },

    animation_texte_fin() {
        const a = this.animation;
        if (a.etape !== 1 || !a.pret) return null;
        return {
            genre: 'dialogue', etiquette: 'Animer le syndicat',
            titre: 'Tout le monde est au courant',
            texte: 'Un·e collègue : « Et maintenant ? Ils vont vraiment l’appliquer ? »',
            choix: this.melanger([
                { id: 'suivre', label: 'On fixe une date pour vérifier, avec vous' },
                { id: 'classer', label: 'C’est réglé, on passe au dossier suivant' }
            ]).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                if (a.etape !== 1) return this.info('Déjà fait', 'Cette étape est passée.');
                if (c === 'classer') return this.rateAnimation('Resté sur le papier', 'Deux mois plus tard, rien n’a changé au poste. « Vous étiez où ? »', { confiance: -3, faute: 6 });
                this.reparer(4);
                this.changer({ confiance: 3 });
                this.prevoir([[30, '🔎 La date est arrivée : les collègues ont vérifié l’application.']]);
                return this.reussirAnimation('Préparer, décider, rendre compte, relancer',
                    'La négociation n’est pas l’affaire d’une seule personne. Le ou la DS porte ce que les syndiqué·es ont décidé, et leur rend des comptes.');
            }
        };
    },

    // ---------- 3. « Je ne me représente pas » : le congrès et la relève ----------
    animation_releve() {
        const titre = '« Je ne me représente pas »';
        const { sg, tresorier } = this.duoDuBureau();
        // Qui contrôle les comptes n’entre pas dans la direction qu’il ou elle contrôle
        const candidats = this.horsBureau(12).filter((n) => !this.animation.controle.includes(n));
        const favori = candidats[0];
        const releve = () => this.situationAnimation(titre,
            `Quelqu’un glisse : « ${favori} est de toutes les réunions. Ce sera ${favori}, non ? »`,
            [
                { id: 'successeur', label: `Le proposer à ${favori} ce soir, comme ça c’est réglé` },
                { id: 'anciens', label: 'Reprendre l’équipe actuelle, elle connaît le travail' },
                { id: 'criteres', label: '« De quelle direction avons-nous besoin ? »' }
            ], (c) => {
                if (c === 'successeur') return this.rateAnimation('Désigné d’avance', `${favori} accepte pour rendre service, puis souffle : « J’arrête. » D’autres demandent à quoi sert de voter.`, { confiance: -4, faute: 8 });
                if (c === 'anciens') return this.rateAnimation('Les mêmes, partout', 'Les services sans personne à la direction n’ont personne à qui parler. La relève attendra, encore.', { confiance: -3, faute: 6 });
                return criteres();
            });
        const criteres = () => this.situationAnimation(titre,
            'Les syndiqué·es en débattent avant de connaître les noms. Que retenez-vous pour la future direction ?',
            [
                { id: 'services', label: 'Des camarades de plusieurs services et équipes' },
                { id: 'mixte', label: 'Des femmes et des hommes, à l’image des salarié·es' },
                { id: 'formation', label: 'Prêt·es à se former et à partager les tâches' },
                { id: 'presents', label: 'Des camarades qui n’ont jamais manqué une seule réunion' },
                { id: 'orateur', label: 'Des voix fortes, capables de tenir tête au chef en public' },
                { id: 'mandats', label: 'Des élu·es du CSE, qui connaissent déjà tous les dossiers' }
            ], (ids) => {
                if (['services', 'mixte', 'formation'].every((i) => ids.includes(i))) return desaccord();
                const texte = ids.includes('presents') ? 'La nuit, le nettoyage, les parents de jeunes enfants : personne ne coche la case.'
                    : ids.includes('mandats') ? 'Les mêmes camarades cumulent tout. Au premier arrêt maladie, plus rien ne bouge.'
                        : 'On a choisi des voix fortes, pas une équipe. Des services restent sans personne.';
                return this.rateAnimation('Des critères qui écartent', texte, { confiance: -3, faute: 4 });
            }, { multiple: { min: 3, max: 3, verbe: 'Retenir ces critères' } });
        const desaccord = () => this.situationAnimation(titre,
            'L’appel à candidatures est parti à tou·tes les syndiqué·es. Un·e camarade de nuit réagit au rapport d’activité : « Vous avez oublié la nuit. »',
            [
                { id: 'apres', label: '« Tu as raison, on en parle après le congrès. »' },
                { id: 'lisser', label: 'Ajouter une ligne sur la nuit, sans ouvrir le débat' },
                { id: 'debat', label: 'L’inscrire au débat du congrès' }
            ], (c) => {
                if (c !== 'debat') {
                    return this.rateAnimation('Le désaccord reste', c === 'apres'
                        ? 'La nuit n’attend pas « après » : elle ne vient pas au congrès.'
                        : 'Une ligne ne répond à rien. « On nous fait taire avec une phrase. »', { confiance: -3, faute: 6 });
                }
                const vote = this.voterSyndiques(0.9);
                if (!vote.adopte) return { ...this.rateAnimation('Le congrès renvoie le texte', '« On le retravaille. »', { confiance: 1 }), vote };
                const nouveau = this.tirer(candidats);
                this.bureau = { sg: nouveau, tresorier };
                this.animation.commission = [...new Set([nouveau, tresorier, ...this.melanger(candidats.filter((n) => n !== nouveau)).slice(0, 4)])];
                this.reparer(6);
                this.changer({ confiance: 5, interne: 2 });
                this.effets.push({ type: 'adhesion' });
                return {
                    ...this.reussirAnimation('Le relais est passé',
                        `Le congrès débat, amende et vote. Il élit la commission exécutive, qui désigne ${nouveau} secrétaire général·e. ${sg === 'Rémi' ? 'Tu restes là' : `${sg} reste là`} pour l’aider à prendre ses marques.`,
                        'La nuit a son point à l’ordre du jour, et des candidat·es.'),
                    vote
                };
            });
        return this.situationAnimation(titre,
            `${sg === 'Rémi' ? 'Avant le premier congrès, tu l’annonces : « Je ne me représente pas. »' : `Avant le premier congrès, ${sg} l’annonce : « Je ne me représente pas. »`} Et l’équipe de nuit ne peut pas venir à 17 h. Comment s’y prendre ?`,
            [
                { id: 'habituel', label: 'À 17 h, comme d’habitude : qui veut vient' },
                { id: 'veille', label: 'Les documents la veille, pour qu’ils soient tout frais' },
                { id: 'equipes', label: 'Documents en avance, débat par équipe' }
            ], (c) => {
                if (c === 'habituel') return this.rateAnimation('La nuit n’est pas là', 'Elle apprend qui la représente par le panneau.', { confiance: -3, faute: 6, cartes: 1 });
                if (c === 'veille') return this.rateAnimation('Personne n’a lu', 'La salle vote sans savoir quoi. Les questions arrivent après.', { confiance: -3, faute: 4 });
                return releve();
            });
    },

    // ---------- 4. Voté, et après ? Le plan d’action ----------
    animation_plan() {
        const titre = 'Voté, et après ?';
        const libres = ZONES.filter((z) => this.nombreZone(z.id) < z.effectif);
        const zone = this.servicesVides()[0]
            || libres.sort((x, y) => this.nombreZone(x.id) / x.effectif - this.nombreZone(y.id) / y.effectif)[0] || ZONES[0];
        const vide = !this.nombreZone(zone.id);
        const noms = this.horsBureau(3);
        const cout = Math.min(60, this.tresorerie);

        const objectif = () => this.situationAnimation(titre,
            `Le congrès a voté : implanter la CGT là où elle est ${vide ? 'absente' : 'la plus faible'}. C’est le cas de ${zone.nom}. Quel objectif écrivez-vous ?`,
            [
                { id: 'flou', label: 'Développer la CGT partout où c’est possible, le plus vite possible' },
                { id: 'mesure', label: `${zone.nom} : deux syndiqué·es de plus en trois mois` },
                { id: 'enorme', label: `${zone.nom} : tout le monde syndiqué avant la fin du mois` }
            ], (c) => {
                if (c === 'flou') return this.rateAnimation('Chacun comprend autre chose', 'Un mois après, personne ne peut dire si le plan avance.', { confiance: -2, faute: 4 });
                if (c === 'enorme') return this.rateAnimation('Personne n’y croit', 'Un objectif hors d’atteinte décourage avant d’avoir commencé.', { confiance: -4 });
                return ordre();
            });
        const ordre = () => this.situationAnimation(titre, 'Les tâches vont sur un calendrier. Que fait-on en premier ?',
            [
                { id: 'tract', label: 'Un tract sur la CGT à la porte du service' },
                { id: 'carte', label: 'Proposer la carte à tout le monde dès lundi' },
                { id: 'etat', label: 'Voir qui travaille là, et quand' }
            ], (c) => {
                if (c === 'tract') return this.rateAnimation('Un tract à l’aveugle', 'Il parle d’horaires de jour à des collègues qui n’en ont pas. Il finit à la poubelle.', { confiance: -3, faute: 4 });
                if (c === 'carte') return this.rateAnimation('Des portes fermées', '« Vous ne savez même pas ce qu’on fait ici. »', { confiance: -3, faute: 4 });
                return qui();
            });
        const qui = () => this.situationAnimation(titre,
            'L’état des lieux sous quinze jours, les rencontres le mois suivant. Quels noms mettez-vous en face ?',
            [
                ...noms.map((n, i) => ({ id: `c${i}`, label: n, detail: 'Volontaire' })),
                { id: 'moi', label: 'Rémi', detail: 'Il connaît tout le monde.' },
                { id: 'tous', label: '« Tout le monde s’y met »', detail: 'Pas besoin de noms.' }
            ], (ids) => {
                if (ids.includes('tous')) return this.rateAnimation('Tout le monde, c’est personne', 'La date passe. Chacun·e pensait que quelqu’un d’autre s’en chargeait.', { confiance: -3, faute: 6 });
                if (ids.includes('moi')) return this.rateAnimation('Encore toi', 'Une semaine chargée, et plus rien ne se fait. Les volontaires n’osent pas prendre ta place.', { confiance: -3, faute: 6 });
                return budget(ids.map((i) => noms[Number(i.slice(1))]));
            }, { multiple: { min: 2, max: 3, verbe: 'Inscrire ces noms' } });
        const budget = (equipe) => this.situationAnimation(titre,
            `Tracts, café aux prises de poste, une demi-journée de rencontres : tout cela coûte. La trésorerie a ${this.tresorerie} €.`,
            [
                { id: 'zero', label: 'Rien à prévoir : on se débrouillera' },
                { id: 'prevu', label: `Réserver ${cout} € avec le plan` },
                { id: 'tout', label: 'Tout mettre sur ce plan, pour frapper fort' }
            ], (c) => {
                if (c === 'zero') return this.rateAnimation('Qui paie ?', `${equipe[0]} avance les photocopies de sa poche, puis s’arrête.`, { confiance: -3, faute: 4 });
                if (c === 'tout') return this.rateAnimation('Le reste du syndicat attend', '« Et la formation ? Et le local ? » La commission de contrôle pose la question, la salle refuse.', { confiance: -3, faute: 6 });
                return suivi(equipe);
            });
        const suivi = (equipe) => this.situationAnimation(titre, 'Quand regarde-t-on où on en est ?',
            [
                { id: 'fin', label: 'Au bout des trois mois, avec le résultat' },
                { id: 'mi', label: 'À mi-route, avec les syndiqué·es' },
                { id: 'loin', label: 'Le bureau garde un œil dessus, de temps en temps' }
            ], (c) => {
                if (c !== 'mi') return this.rateAnimation('Trop tard pour corriger', c === 'fin'
                    ? 'Un imprévu au premier mois, et personne n’en parle avant la fin.'
                    : '« Un œil » : personne ne sait qui regarde, ni quand.', { confiance: -2, faute: 4 });
                const vote = this.voterSyndiques(0.9);
                if (!vote.adopte) return { ...this.rateAnimation('L’assemblée veut retravailler le plan', '« Pas comme ça. »', { confiance: 1 }), vote };
                this.tresorerie -= cout;
                this.animation.mission = { type: 'plan', zone: zone.id, depart: this.nombreZone(zone.id), but: Math.min(zone.effectif, this.nombreZone(zone.id) + 2), annee: this.annee, point: false, referent: equipe[0] };
                this.delais.point = AVANT_LE_POINT;
                this.jour += 2;
                this.reparer(3);
                this.changer({ confiance: 3 });
                return {
                    ...this.info('Le plan est voté', `${zone.nom} : ${this.animation.mission.but} syndiqué·es. ${equipe.join(', ')} s’en chargent. ${cout} € sortent de la trésorerie.`,
                        'Mission : faire les cartes, et tenir le point à mi-route.'),
                    vote
                };
            });
        return objectif();
    },

    // Le point à mi-route : un imprévu est arrivé, comme souvent
    animation_plan_point() {
        const m = this.animation.mission;
        if (!this.pointPossible()) return null;
        const zone = ZONES.find((z) => z.id === m.zone);
        const releve = this.horsBureau(6).find((n) => n !== m.referent);
        return {
            genre: 'dialogue', etiquette: 'Animer le syndicat',
            titre: 'Le point à mi-route',
            texte: `${m.referent} change d’horaires et ne peut plus suivre ${zone.nom}. Et les photocopies coûtent plus cher que prévu.`,
            choix: this.melanger([
                { id: 'ajuster', label: 'En parler et ajuster le plan' },
                { id: 'attendre', label: 'Laisser courir, on verra au bilan de fin' },
                { id: 'moi', label: '« Ne changez rien, je reprends tout à mon compte. »' }
            ]).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                if (this.animation.mission !== m || m.point) return this.info('Déjà fait', 'Ce point a été tenu.');
                if (c === 'attendre') return this.rateAnimation('Le plan s’arrête tout seul', `Personne ne reprend ${zone.nom}. Les semaines passent.`, { confiance: -4, faute: 8 });
                if (c === 'moi') return this.rateAnimation('Tout revient sur toi', 'Tu ne tiens pas le rythme. Celles et ceux qui voulaient aider décrochent.', { confiance: -2, faute: 6 });
                m.point = true;
                m.referent = releve;
                this.tresorerie -= Math.min(this.tresorerie, 20);
                this.reparer(4);
                this.changer({ confiance: 3 });
                this.suivreAnimation();
                return this.info('Le plan est ajusté', `${releve} prend le relais, la date des rencontres recule de deux semaines, et un petit complément est voté.`,
                    'Un point prévu, ce n’est pas un contrôle : c’est ce qui permet de corriger à temps.');
            }
        };
    },

    animation_plan_fin() {
        const a = this.animation;
        if (a.etape !== 3 || !a.pret) return null;
        const zone = ZONES.find((z) => z.id === a.mission.zone), cartesLa = this.nombreZone(a.mission.zone);
        this.reussirAnimation('Parcours réussi', '');
        this.reparer(8);
        this.changer({ confiance: 8, opinion: 4, interne: 2 });
        const carte = this.cartes(2);
        this.effets.push({ type: 'adhesion' });
        this.refrain();
        this.releverCourrier();
        return {
            genre: 'bien', etiquette: 'Animer le syndicat',
            titre: '🏅 Un syndicat qui tourne',
            texte: `Sur le plan 🗺, ${zone.nom} : ${cartesLa} syndiqué·es. La réussite se voit là.${carte}\n\nRémi : « Des dossiers partagés, des décisions prises ensemble, une relève, un plan. On fait tout ça pour gagner. »`,
            lignes: [
                { nom: 'Acquis', texte: 'Le rapport de force monte.' },
                { nom: 'Ensuite', texte: 'Chaque mois, les dossiers avancent, tant que la vie du syndicat tient.' }
            ],
            choix: [{ id: 'ok', label: 'Continuer la lutte' }]
        };
    },

    // ---------- L’AVS : à partir de trente, quelqu’un suit les syndiqué·es ----------
    avsAttendu() { return !!this.faits.syndicat && !this.avs && this.adherents >= SEUIL_AVS; },
    // Les syndiqué·es posent la question une fois ; ensuite elle reste dans le menu « Actions »
    avsDemandee() { return this.avsAttendu() && !this.avsPropose; },

    a_avs() {
        this.avsPropose = true;
        const titre = `${this.adherents} syndiqué·es : qui les suit ?`;
        const nommer = (nom) => {
            if (this.avs) return this.info('Déjà fait', `${this.avs} est AVS.`);
            const vote = this.voterSyndiques(0.9);
            if (!vote.adopte) return { ...this.info('L’assemblée veut un autre nom', '« On en reparle. » Le menu « Actions » permet de revenir dessus.'), vote };
            this.avs = nom;
            this.moisSansAvs = 0;
            this.jour += 1;
            this.reparer(5);
            this.changer({ confiance: 3 });
            return {
                ...this.info(`${nom} devient AVS`,
                    `${nom} renseigne et tient à jour les syndiqué·es dans CoGiTiel, le fichier national des syndiqué·es de la CGT, et veille à l’accueil.`,
                    'Être syndiqué·e, c’est une donnée sensible : le fichier reste confidentiel.'),
                vote
            };
        };
        // Seul, un nom sort des candidatures. À plusieurs, on le choisit ensemble
        const candidatures = () => {
            const noms = this.horsBureau(4);
            if (!this.aDeux) return nommer(this.melanger(noms)[0]);
            const parmi = [...noms];
            if (!Object.values(this.duoDuBureau()).includes('Rémi')) parmi.unshift('Rémi');
            const nom = (c) => parmi[Number(c.slice(1))];
            return {
                genre: 'action', titre: 'Animer la vie syndicale : qui ?',
                texte: 'Proposez un nom : la majorité décide.',
                choix: parmi.map((n, i) => ({ id: `n${i}`, label: n })).concat({ id: 'non', label: 'Laisser pour l’instant' }),
                aValider: ([c]) => (c === 'non' ? null : `${nom(c)} devient AVS`),
                suite: ([c]) => (c === 'non' ? null : nommer(nom(c)))
            };
        };
        const retour = (texte, effets) => {
            this.changer({ confiance: effets.confiance });
            this.faute(effets.faute);
            return {
                genre: 'action', titre: 'Ça ne prend pas', texte,
                choix: [{ id: 'ag', label: 'Appeler les candidatures en assemblée' }, { id: 'non', label: 'Laisser pour l’instant' }],
                suite: ([d]) => d === 'ag' ? candidatures() : null
            };
        };
        return {
            genre: 'action',
            titre,
            texte: 'Des cartes arrivent. Qui accueille, qui sait qui a changé de service ou d’adresse ? Un·e animateur·rice à la vie syndicale (AVS) peut s’en charger.',
            sousTexte: 'Son outil : CoGiTiel, le fichier national des syndiqué·es de la CGT.',
            choix: [
                { id: 'bureau', label: 'Le bureau désigne quelqu’un, c’est plus rapide' },
                { id: 'ag', label: 'En assemblée : candidatures, puis vote' },
                { id: 'tresor', label: `Ajouter ça au travail de ${this.duoDuBureau().tresorier}, avec les cotisations` },
                { id: 'non', label: 'Pas encore' }
            ],
            suite: ([c]) => {
                if (c === 'ag') return candidatures();
                if (c === 'bureau') return retour('« Et nous, on n’a rien à dire ? »', { confiance: -3, faute: 6 });
                if (c === 'tresor') return retour('Entre les comptes et les cotisations, les nouveaux attendent leur accueil.', { confiance: -2, faute: 4 });
                return null;
            }
        };
    },

    // Chaque mois : passé trente, sans personne pour suivre, des cartes se perdent
    avsMensuel() {
        if (!this.avsAttendu()) { this.moisSansAvs = 0; return; }
        if (!this.moisSansAvs++) {
            this.annoncer('🗂 Trente syndiqué·es ou plus, et personne pour les suivre : CoGiTiel n’est plus à jour. Désignez un·e AVS (menu « Actions »).', 'patron');
            return;
        }
        const n = this.perdreCartes(Math.max(1, Math.round(this.adherents * 0.02)));
        if (n) this.annoncer(`${n} carte${n > 1 ? 's' : ''} non reprise${n > 1 ? 's' : ''} : personne n’a suivi (pas d’AVS).`, 'patron');
    },

    // Ce que la fiche du syndicat montre de tout cela
    lignesAnimation() {
        const lignes = [];
        const { controle, commission } = this.animation;
        if (commission.length) lignes.push({ nom: 'Commission exécutive', texte: commission.join(', ') });
        if (controle.length) lignes.push({ nom: 'Commission financière de contrôle', texte: controle.join(', ') });
        if (this.avs) lignes.push({ nom: 'AVS (vie syndicale)', texte: `${this.avs} · CoGiTiel à jour, accueil suivi` });
        else if (this.avsAttendu()) lignes.push({ nom: 'AVS (vie syndicale)', texte: 'Personne : CoGiTiel n’est plus à jour, des cartes se perdent.' });
        return lignes;
    }
};
