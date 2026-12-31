// La démarche d'une campagne : avant, pendant, après. Une élection ne se gagne pas par hasard.
// Les étapes sont conseillées : on peut en sauter, et cela se voit dans les voix.
// Ces méthodes complètent la classe Partie.

import { ZONES, EFFECTIF, REVENDICATIONS, REFRAIN } from './donnees.js';

export const ETAPES = [
    ['forces', 'Avant', 'Connaître nos forces, service par service'],
    ['plan', 'Avant', 'Le plan de travail, avec élu·es et militant·es'],
    ['ag1', 'Pendant', '1re AG des syndiqué·es : le bilan et le questionnaire'],
    ['besoins', 'Pendant', 'Les tournées : recueillir les besoins'],
    ['cahier', 'Pendant', '2e AG : le cahier revendicatif et la liste'],
    ['salaries', 'Pendant', 'L’AG des salarié·es'],
    ['pointage', 'Pendant', 'La dernière ligne droite : le pointage']
];
// Ce que chaque étape ajoute aux voix, quand elle est bien faite
const APPORT = { forces: 0.03, plan: 0.03, ag1: 0.04, besoins: 0.07, salaries: 0.07, pointage: 0.04 };
// La liste compte aussi, selon la façon de la composer. « ancienne » : campagne enregistrée avant ce choix
const LISTES = { ensemble: 0.05, habitues: -0.02, bureau: -0.05, ancienne: 0.05 };
// La boucle : syndicalisation, élections, mobilisation, et on recommence
const BOUCLE = '🔁 Des cartes pour gagner les élections, des élu·es pour mobiliser, des luttes qui font de nouvelles cartes : et on recommence.';
const PAS_TOURNEE = 4;

export const demarcheVide = () => ({ faites: {}, cibles: [], tournee: null, liste: null });

export const DEMARCHE = {
    // La 2e AG n’est faite que si le cahier est voté et la liste composée
    etapeFaite(id) { return id === 'cahier' ? !!(this.faits.cahier && this.demarche.liste) : this.demarche.faites[id] !== undefined; },
    etapesFaites() { return ETAPES.filter(([id]) => this.etapeFaite(id)).length; },

    // Ce que la préparation vaut le jour du vote : autour de 0,8 (rien) à 1,15 (tout, et bien)
    poidsDemarche() {
        return 0.82 + (LISTES[this.demarche.liste] || 0) + Object.entries(APPORT).reduce((s, [id, v]) => s + v * (this.demarche.faites[id] || 0), 0);
    },

    noterEtape(id, valeur, jours = 2) {
        this.demarche.faites[id] = valeur;
        this.jour += jours;
        this.refrain();
    },

    ficheDemarche() {
        const DETAILS = {
            forces: 'Cartographie, statuts, comptes, cotisations : où sommes-nous, où manquons-nous ?',
            plan: 'Qui fait quoi, et quand. Il se valide à plusieurs.',
            ag1: 'Les syndiqué·es décident de la campagne et de la façon de consulter.',
            besoins: 'Partir de ce que disent les collègues, au plus près du poste de travail.',
            cahier: 'Il se construit à partir des besoins, et se vote.',
            salaries: 'Présenter le cahier et les candidat·es à tout le monde.',
            pointage: 'Qui a voté, et qui a-t-on fait voter ? Aucune voix ne doit se perdre.'
        };
        const attendre = (id) => (this.delais[id] > 0 ? `À nouveau dans ${Math.ceil(this.delais[id])} s` : null);
        const avantSalaries = !this.faits.cahier ? 'Il faut d’abord le cahier revendicatif' : (!this.demarche.liste ? 'Il faut d’abord la liste des candidat·es' : null);
        const avantCahier = !this.faits.cahier && !this.consulte ? 'Il faut d’abord les tournées : recueillir les besoins' : null;
        const bloque = (id) => attendre(id) || (id === 'salaries' ? avantSalaries : (id === 'cahier' ? avantCahier : null));
        const reste = ETAPES.filter(([id]) => !this.etapeFaite(id));
        const listeSeule = !!this.faits.cahier && !this.demarche.liste; // voté, mais personne pour le porter
        const sautees = reste.filter(([id]) => id !== 'cahier' || !listeSeule).length;
        return {
            genre: 'action',
            titre: 'Élections du CSE : la démarche',
            texte: 'Une élection ne se gagne pas par hasard : avant, pendant, après. Chaque étape sautée, ce sont des voix en moins.',
            lignes: ETAPES.map(([id, temps, nom]) => ({ nom: temps, texte: `${this.etapeFaite(id) ? '✔' : '○'} ${nom}${id === 'cahier' && listeSeule ? ' (cahier voté, reste la liste)' : ''}` })),
            sousTexte: BOUCLE,
            choix: reste.map(([id, , nom]) => ({ id, label: nom, detail: id === 'cahier' && listeSeule ? 'Le cahier est voté : qui le portera ?' : DETAILS[id], bloque: bloque(id) }))
                .concat({ id: 'scrutin', label: 'Ouvrir la campagne jusqu’au vote',
                    detail: (listeSeule ? 'D’abord la liste des candidat·es, puis la campagne. ' : '')
                        + (sautees ? `${sautees} étape(s) pas encore faite(s) : elles seront sautées.` : (listeSeule ? '' : 'Tout est prêt.')),
                    bloque: !this.faits.cahier ? 'Il faut d’abord le cahier revendicatif' : null })
                .concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                // Pas de scrutin sans liste : on ne la saute pas par mégarde
                if (c === 'scrutin') return this.demarche.liste ? this.ficheCampagneCse() : this.ficheListe(() => this.ficheCampagneCse());
                if (c === 'cahier') return this.faits.cahier ? this.ficheListe() : this.a_cahier();
                return this['etape_' + c]();
            }
        };
    },

    // Après le cahier, la liste : qui choisit les candidat·es, et comment ?
    ficheListe(apres = null) {
        return {
            genre: 'action',
            titre: 'La liste des candidat·es',
            texte: 'Le cahier est voté. Qui le portera devant les collègues, et qui le décide ?',
            choix: [
                { id: 'ensemble', label: 'Chercher dans tous les services, et décider avec les syndiqué·es', detail: 'Des femmes et des hommes à leur proportion, en alternance : la loi l’impose (article L2314-30), la CGT y tient.' },
                { id: 'habitues', label: 'Reprendre les militant·es habituel·les', detail: 'Elles et ils connaissent : vite bouclé.' },
                { id: 'bureau', label: 'Le bureau arrête la liste seul', detail: 'Ce soir, c’est réglé.' }
            ],
            suite: ([c]) => {
                const [titre, texte, lecon] = {
                    ensemble: ['La liste est prête', 'Des candidat·es de tous les services, femmes et hommes. Les syndiqué·es en ont débattu et l’ont votée.', 'Une liste qui ressemble aux salarié·es, et que les syndiqué·es portent parce que c’est la leur.'],
                    habitues: ['Toujours les mêmes noms', 'Des services entiers ne se reconnaissent dans personne, et les femmes y sont trop peu.', 'Ce sont les collègues de chaque service, femmes et hommes, qui donnent envie de voter.'],
                    bureau: ['Les noms sont sur le panneau', '« On l’apprend en même temps que tout le monde. » Des camarades qui étaient prêt·es à se présenter restent de côté.', 'Le syndiqué est auteur, acteur et décideur : la liste aussi est son affaire.']
                }[c];
                if (!this.demarche.liste) {
                    this.demarche.liste = c;
                    if (c === 'ensemble') { this.jour += 3; this.reparer(3); this.changer({ confiance: 4 }); }
                    else { this.jour += 1; this.faute(c === 'bureau' ? 8 : 4); this.changer({ confiance: c === 'bureau' ? -5 : -2 }); this.noterErreur('La liste des candidat·es se construit avec tous les syndiqué·es, service par service.', 'decider'); }
                    this.refrain();
                }
                const fiche = this.info(titre, texte, lecon);
                if (apres) fiche.suite = () => apres();
                return fiche;
            }
        };
    },

    etape_forces() {
        return {
            genre: 'action',
            titre: 'Connaître nos forces',
            texte: 'Statuts à jour, comptes publiés, cotisations réglées : le syndicat remplit ses obligations. Reste la carte des services. Lesquels sont prioritaires ?',
            lignes: this.etatServices(),
            sousTexte: `Les autres organisations : ${this.effectifsOS()}. Quelques cartes, proches de la direction : elles manœuvrent quand la CGT est peu nombreuse.`,
            multiple: { min: 2, max: 2, verbe: 'Retenir ces services' },
            choix: ZONES.map((z) => ({ id: z.id, label: z.nom, detail: `${this.nombreZone(z.id)} syndiqué·es sur ${z.effectif}` })),
            suite: (ids) => {
                this.demarche.cibles = ids.slice();
                this.noterEtape('forces', 1);
                const noms = ZONES.filter((z) => ids.includes(z.id)).map((z) => z.court).join(' et ');
                return this.info('La carte est sur la table', `Priorité : ${noms}. On ira, même là où la CGT n’a encore personne.`, 'Beaucoup de salarié·es et peu de syndiqué·es : c’est là que la campagne se joue.');
            }
        };
    },

    etape_plan() {
        return {
            genre: 'action',
            titre: 'Le plan de travail',
            texte: 'Le rétroplanning, la place de chacun·e, le budget, le bilan du mandat : qui le construit ?',
            choix: [
                { id: 'reunion', label: 'Réunir élu·es et militant·es, puis le faire valider', detail: 'Chacun·e repart avec une tâche dans son service.' },
                { id: 'seul', label: 'Le secrétaire l’écrit seul, ce soir', detail: 'Plus rapide. Personne ne l’aura discuté.' }
            ],
            suite: ([c]) => {
                const ensemble = c === 'reunion';
                this.noterEtape('plan', ensemble ? 1 : 0, ensemble ? 3 : 1);
                if (ensemble) { this.reparer(3); this.changer({ confiance: 2 }); }
                else { this.faute(6); this.noterErreur('Un plan décidé sans les camarades reste dans un tiroir : des noms, des dates, ensemble.', 'decider'); }
                return this.info(ensemble ? 'Le plan est validé' : 'Un plan dans un tiroir',
                    ensemble ? 'Des dates, des noms, des services : chacun·e sait ce qu’il ou elle a à faire.' : '« Un plan ? Quel plan ? » demande un camarade une semaine plus tard.',
                    'La direction syndicale organise ; ce sont les syndiqué·es qui déploient.');
            }
        };
    },

    etape_ag1() {
        return {
            genre: 'action',
            titre: 'Préparer la 1re AG des syndiqué·es',
            texte: 'Une AG se construit. Comment les invite-t-on ?',
            choix: [
                { id: 'construire', label: 'Un courrier, un appel à chacun·e, un passage au poste', detail: 'Du travail, et un casse-croûte à la fin.' },
                { id: 'mail', label: 'Un mail à la liste suffit', detail: 'Peu de monde l’ouvrira.' }
            ],
            suite: ([c]) => {
                const construite = c === 'construire';
                const vote = this.voterSyndiques((construite ? 0.78 : 0.54) + (this.confiance - 50) * 0.004);
                if (!vote.adopte) {
                    this.delais.ag1 = 15;
                    return { ...this.info('L’AG ne suit pas', '« On découvre tout au dernier moment. » La proposition sera retravaillée.', 'La confiance compte, et une assemblée se prépare.'), vote };
                }
                this.noterEtape('ag1', construite ? 1 : 0.4, 3);
                this.changer({ confiance: construite ? 4 : 1, interne: construite ? 3 : 1 });
                return { ...this.info('La campagne est décidée', 'Les enjeux, les forces, les faiblesses sont dits. Les syndiqué·es adoptent la démarche et le questionnaire.',
                    'Des syndiqué·es auteurs, acteurs, décideurs.'), vote };
            }
        };
    },

    etape_besoins() {
        this.demarche.tournee = { rang: 0, prochain: 2, couverts: 0 };
        return this.info('Les tournées commencent', 'Questionnaire en main, service par service. Cela prend un peu de temps : continue pendant ce temps.',
            this.etapeFaite('ag1') ? 'Décidées en AG, les tournées sont celles de tout le monde.' : 'Sans AG pour les décider, elles reposent sur quelques personnes.');
    },

    pasDeTournee() {
        const t = this.demarche.tournee;
        const z = ZONES[t.rang];
        const presents = this.nombreZone(z.id);
        const binome = !presents && this.demarche.cibles.includes(z.id);
        if (presents || binome) {
            t.couverts += presents ? 1 : 0.6;
            const sujet = this.tirer(REVENDICATIONS.filter((x) => x.entreprise));
            this.entendus[sujet.id] = (this.entendus[sujet.id] || 0) + 1;
            this.annoncer(`🗒️ ${z.court} : ${presents ? 'les syndiqué·es font remplir le questionnaire' : 'un binôme d’un autre service y va'}. Il remonte : ${sujet.nom.toLowerCase()}.`, 'bien');
        } else this.annoncer(`🗒️ ${z.court} : personne pour y aller.`, 'patron');
        t.rang++;
        t.prochain = PAS_TOURNEE;
        if (t.rang < ZONES.length) return;
        this.demarche.tournee = null;
        const part = t.couverts / ZONES.length;
        this.aConsulte();
        this.reperer('tournee');
        this.reperer('tournee');
        this.noterEtape('besoins', part * (this.etapeFaite('ag1') ? 1 : 0.6), 5);
        this.changer({ confiance: 2, interne: Math.round(part * 5) });
        this.annoncer(`🗒️ Tournées terminées : ${Math.floor(t.couverts)} services sur ${ZONES.length} entendus. Le cahier peut partir de là.`, 'victoire');
    },

    etape_salaries() {
        return {
            genre: 'action',
            titre: 'L’AG des salarié·es',
            texte: 'Le cahier et les candidat·es, devant tout le monde, à quelques jours du vote. Comment remplir la salle ?',
            choix: [
                { id: 'amener', label: 'Chaque syndiqué·e amène des collègues de son service', detail: 'Une démonstration de force, si vous êtes assez.' },
                { id: 'affiche', label: 'Une affiche sur les panneaux', detail: 'Viendra qui voudra.' }
            ],
            suite: ([c]) => {
                const amener = c === 'amener';
                const venus = Math.round(Math.min(EFFECTIF * 0.6, amener ? this.adherents * (3 + this.rng() * 2) : 8 + this.rng() * 12));
                this.noterEtape('salaries', Math.min(1, venus / 150), 2);
                this.changer({ interne: Math.round(venus / 20), confiance: venus >= 60 ? 4 : 0 });
                return this.info(`${venus} salarié·es dans la salle`,
                    venus >= 60 ? 'Le débat prend. Des collègues qui n’étaient jamais venus posent des questions.' : 'La salle sonne creux. La direction l’a remarqué.',
                    'La démocratie ouvrière : le cahier se discute et se décide avec celles et ceux qu’il concerne.');
            }
        };
    },

    etape_pointage() {
        return {
            genre: 'action',
            titre: 'La dernière ligne droite',
            texte: 'Le matériel de vote arrive. Comment ne perdre aucune voix ?',
            choix: [
                { id: 'pointer', label: 'Rappeler chaque syndiqué·e et noter : qui a voté, qui a-t-il ou elle fait voter ?', detail: 'Au téléphone et au poste de travail.' },
                { id: 'mail', label: 'Un mail de rappel à tout le monde', detail: 'C’est fait en une minute.' }
            ],
            suite: ([c]) => {
                const pointer = c === 'pointer';
                this.noterEtape('pointage', pointer ? 1 : 0.3, 2);
                return this.info(pointer ? 'Le pointage est tenu' : 'Le mail est parti',
                    pointer ? 'On sait qui relancer. Des enveloppes mal remplies sont rattrapées à temps.' : 'Personne ne sait qui a voté. Des enveloppes resteront sur un coin de table.',
                    'Une élection se gagne aussi sur les voix qu’on ne laisse pas perdre.');
            }
        };
    },

    // ---------- Après : le bilan, et la suite, décidés en assemblée ----------
    ficheApres() {
        return {
            genre: 'action',
            titre: 'AG des syndiqué·es : bilan et perspectives',
            texte: `${this.voix} % des voix. C’est après le résultat que tout commence : que décide le syndicat ?\n\nRémi : « ${REFRAIN}. »`,
            sousTexte: BOUCLE,
            choix: [
                { id: 'syndicalisation', label: 'Un plan de syndicalisation : transformer des voix en cartes', detail: 'Les cartes d’aujourd’hui sont les luttes et les élections de demain.' },
                { id: 'action', label: 'Un plan d’action pour gagner le cahier', detail: 'Se mobiliser sur ce qu’on a porté : c’est là aussi que des collègues rejoignent.' },
                { id: 'parrainage', label: 'Parrainer une entreprise voisine', detail: 'Être fort chez soi ne suffit pas.' },
                { id: 'rien', label: 'Tout le monde est fatigué : on verra plus tard' }
            ],
            suite: ([c]) => {
                if (c === 'rien') {
                    this.faute(8);
                    this.noterErreur('Après les élections, sans perspective décidée ensemble, tout s’endort.', 'decider');
                    return this.info('On verra plus tard', 'Les élu·es siègent, et le reste s’endort.', 'Sans perspective décidée ensemble, la force de la campagne se perd.');
                }
                const vote = this.voterSyndiques(0.76 + (this.confiance - 50) * 0.004);
                if (!vote.adopte) return { ...this.info('L’AG veut souffler', 'La décision est repoussée. Elle reviendra.'), vote };
                this.reparer(4);
                this.jour += 1;
                if (c === 'syndicalisation') {
                    if (!this.campagne) this.lancerCampagne('tous');
                    return { ...this.info('Le plan de syndicalisation est lancé', 'Les salarié·es qui ont voté CGT sont les premiers à aller voir.'), vote };
                }
                if (c === 'action') {
                    this.changer({ confiance: 5, interne: this.entier(4, 8), pression: -3 });
                    return { ...this.info('Le cahier devient un plan d’action', 'Chaque revendication a sa date, son service, ses porte-parole.'), vote };
                }
                this.changer({ opinion: 6, confiance: 2 });
                return { ...this.info('Une entreprise parrainée', 'Des militant·es iront aider là où la CGT n’existe pas encore, avec l’union locale.'), vote };
            }
        };
    }
};
