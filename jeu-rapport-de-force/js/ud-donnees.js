// L’union départementale de la Vallonne : le territoire et les demandes du mois.
// Tout est fictif : le département, les villes, les personnes.

// Les unions locales. autonomie : 0 fragile, 1 tient mais a besoin d’aide, 2 et plus : tient debout
const UNIONS_LOCALES = [
    { id: 'valmerande', nom: 'UL de Valmerande', adherents: 452, autonomie: 1 },
    { id: 'lormel', nom: 'UL de Port-Lormel', adherents: 1180, autonomie: 1 },
    { id: 'castelvanne', nom: 'UL de Castelvanne', adherents: 610, autonomie: 2 },
    { id: 'montbrisac', nom: 'UL de Montbrisac', adherents: 240, autonomie: 1 },
    { id: 'sainteorve', nom: 'UL de Sainte-Orve', adherents: 130, autonomie: 1 },
    { id: 'aubrieres', nom: 'UL des Aubrières', adherents: 90, autonomie: 0 }
];

// Là où l’organisation manque. 0 : rien ; 1 : des contacts ; 2 : la CGT y est organisée
const MANQUES = [
    { id: 'quatrevents', nom: 'Zone des Quatre-Vents : des syndicats loin de toute union locale' },
    { id: 'plateau', nom: 'Le plateau : aucune présence CGT' },
    { id: 'tpe', nom: 'Les salarié·es des très petites entreprises' }
];

const INTRO = [
    {
        titre: 'Un échelon de plus',
        texte: 'Rémi a appris à l’union locale. Le congrès de l’union départementale l’a élu à la commission exécutive, sur proposition des syndicats.',
        suivant: 'Et l’union départementale, c’est quoi ?'
    },
    {
        titre: 'L’union départementale',
        texte: 'Elle réunit les syndicats CGT du département, et fait vivre leurs unions locales. Elle ne peut pas être partout : ce qu’elle aide à construire sur place continue sans elle.',
        lignes: [
            { nom: 'Bruno', texte: 'le secrétaire général de l’union départementale.' },
            { nom: 'Farida', texte: 'chargée de la formation syndicale.' },
            { nom: 'La commission exécutive', texte: 'des camarades proposé·es par les syndicats. Rémi en est.' }
        ],
        suivant: 'Entrer à l’union départementale'
    }
];

// « faire » : l’UD s’en charge, un·e camarade suffit. « accompagner » : avec les unions locales,
// ça en demande deux. « semaine » : ici, c’est le mois
const DEMANDES = [
    // ---------- Mois 1 ----------
    {
        id: 'montbrisac-souffle', semaine: 1, qui: 'Gérard', de: 'UL de Montbrisac', syndicat: 'montbrisac',
        titre: 'Seul pour tenir le local',
        texte: '« La permanence ferme un jeudi sur deux. Je fais le fichier, les comptes, les clés. Envoyez quelqu’un, sinon je lâche. »',
        choix: [
            { id: 'faire', label: 'Tenir la permanence à sa place', detail: 'Un·e camarade du chef-lieu fait la route le jeudi.', cout: 1, rapport: 1, adherents: 2,
                suite: 'La permanence a rouvert : c’est l’union départementale qui la tient. Gérard attend la prochaine visite.' },
            { id: 'accompagner', label: 'Réunir les syndicats de Montbrisac avec lui', detail: 'Qui tient un jeudi par mois, qui prend le fichier, qui la trésorerie.', cout: 2, autonomie: 1, adherents: 12, rapport: 2,
                suite: 'Quatre syndicats se partagent la permanence. Gérard n’est plus seul.' }
        ],
        report: { adherents: -15, rapport: -3, suite: 'Le local de Montbrisac reste fermé des semaines.' }
    },
    {
        id: 'quatrevents-loin', semaine: 1, qui: 'Aline', de: 'Syndicat des Quatre-Vents', entreprise: 'quatrevents',
        titre: 'À quarante kilomètres de tout',
        texte: '« Notre première union locale est à quarante kilomètres. Personne ne vient jamais, et on est trois syndicats à côté sans se connaître. »',
        choix: [
            { id: 'faire', label: 'Leur envoyer des modèles et des tracts', cout: 1,
                suite: 'Le colis est arrivé. Personne ne s’est revu.' },
            { id: 'accompagner', label: 'Réunir les trois syndicats de la zone', detail: 'Ce qu’ils ont en commun, et qui fera le lien avec une union locale.', cout: 2, implanter: { quatrevents: 1 }, adherents: 6, rapport: 1,
                suite: 'Les trois syndicats se sont rencontrés pour la première fois, et ont fixé une autre date.' }
        ],
        report: { rapport: -2, suite: 'Aux Quatre-Vents, on ne compte plus sur l’union départementale.' }
    },
    {
        id: 'defense-dossiers', semaine: 1, qui: 'Sylvain', de: 'Défenseur syndical',
        titre: 'Les dossiers s’empilent',
        texte: '« Je suis le seul défenseur syndical du sud du département. Des salarié·es attendent, et les délais des prud’hommes n’attendent pas. »',
        choix: [
            { id: 'faire', label: 'Prendre une partie des dossiers au siège', cout: 1, rapport: 1,
                suite: 'Les dossiers urgents sont partis. Dans deux mois, la pile sera revenue.' },
            { id: 'accompagner', label: 'Chercher avec les unions locales de nouveaux défenseur·es', detail: 'Des volontaires à former, près des salarié·es.', cout: 2, adherents: 6, rapport: 3, aide: 1,
                suite: 'Trois camarades se proposent. Sylvain commence à les former.' }
        ],
        report: { rapport: -3, suite: 'Des dossiers sont partis hors délai.' }
    },
    {
        id: 'formation-attente', semaine: 1, qui: 'Farida', de: 'Formation syndicale',
        titre: 'Les stages sont complets',
        texte: '« Des syndiqué·es attendent depuis un an leur première formation. Je ne peux pas animer plus. »',
        choix: [
            { id: 'faire', label: 'Animer un stage de plus soi-même', cout: 1, adherents: 6,
                suite: 'Un stage de plus a eu lieu au chef-lieu. La liste d’attente s’allonge quand même.' },
            { id: 'accompagner', label: 'Former des animateur·rices dans les unions locales', detail: 'Pour que la formation se fasse aussi sur place.', cout: 2, adherents: 24, rapport: 3, aide: 1,
                suite: 'Des stages se préparent dans trois unions locales, avec leurs propres animateur·rices.' }
        ],
        report: { adherents: -20, rapport: -1, suite: 'Des nouvelles cartes n’ont pas été renouvelées.' }
    },

    // ---------- Mois 2 ----------
    {
        id: 'lormel-annonce', semaine: 2, qui: 'Florian', de: 'UL de Port-Lormel', syndicat: 'lormel',
        titre: 'Deux cents emplois menacés',
        texte: '« Une usine annonce deux cents suppressions de postes. Toute la ville est concernée. L’union départementale vient ? »',
        choix: [
            { id: 'faire', label: 'Prendre la parole et la presse au nom de l’UD', cout: 1, rapport: 3,
                suite: 'La presse a repris la CGT. À Port-Lormel, on attend le prochain communiqué.' },
            { id: 'accompagner', label: 'Construire un comité de défense avec l’union locale', detail: 'Le syndicat de l’usine, les autres syndicats, les habitant·es.', cout: 2, autonomie: 1, adherents: 30, rapport: 8,
                suite: 'Le comité se réunit chaque semaine, à Port-Lormel, avec les salarié·es à sa tête.' }
        ],
        report: { adherents: -20, rapport: -6, suite: 'Le plan est passé sans que la CGT du département se montre.' }
    },
    {
        id: 'aubrieres-bureau', semaine: 2, qui: 'Aurélie', de: 'UL des Aubrières', syndicat: 'aubrieres',
        titre: 'Le bureau ne se réunit plus',
        texte: '« On reste deux, et le fichier n’est à jour de personne. »',
        choix: [
            { id: 'faire', label: 'Reprendre le fichier et la trésorerie au siège', cout: 1,
                suite: 'Les comptes sont à jour. Aux Aubrières, plus personne ne sait les tenir.' },
            { id: 'accompagner', label: 'Préparer avec eux une assemblée des syndicats', detail: 'Pour élire un bureau qui se partage le travail.', cout: 2, autonomie: 2, adherents: 10, rapport: 1,
                suite: 'Cinq syndiqué·es entrent au bureau des Aubrières. La permanence a un horaire.' }
        ],
        report: { adherents: -12, rapport: -1, suite: 'L’union locale des Aubrières s’éteint doucement.' }
    },
    {
        id: 'tpe-scrutin', semaine: 2, qui: 'Farida', de: 'Élections dans les très petites entreprises', entreprise: 'tpe',
        titre: 'Le scrutin approche',
        texte: '« Les salarié·es des entreprises de moins de onze votent pour une organisation syndicale, et ce vote compte pour la représentativité. Personne ne va les voir. »',
        choix: [
            { id: 'faire', label: 'Envoyer le matériel à toutes les unions locales', cout: 1, implanter: { tpe: 1 }, rapport: 1,
                suite: 'Les cartons sont partis. Certains sont restés fermés.' },
            { id: 'accompagner', label: 'Préparer avec elles des tournées', detail: 'Commerces, artisans, aide à domicile : chaque union locale choisit ses rues.', cout: 2, implanter: { tpe: 2 }, adherents: 14, rapport: 3,
                suite: 'Des tournées ont lieu dans chaque ville. Des salarié·es rappellent pour leurs propres problèmes.' }
        ],
        report: { rapport: -3, suite: 'La campagne des très petites entreprises n’a pas eu lieu.' }
    },
    {
        id: 'sainteorve-maternite', semaine: 2, qui: 'Nadia', de: 'UL de Sainte-Orve', syndicat: 'sainteorve',
        titre: 'La maternité va fermer',
        texte: '« On a besoin d’un tract, et on n’a pas le temps. Vous l’écrivez ? »',
        choix: [
            { id: 'faire', label: 'L’écrire au siège', cout: 1, rapport: 2,
                suite: 'Le tract est bon. Une partie attend encore au local.' },
            { id: 'accompagner', label: 'L’écrire avec eux, et chercher qui le distribue', detail: 'Les hospitalier·es d’abord, puis les autres syndicats.', cout: 2, autonomie: 1, adherents: 12, rapport: 4,
                suite: 'Vingt personnes le distribuent, et un collectif d’habitant·es se forme.' }
        ],
        report: { rapport: -2, suite: 'La fermeture s’est annoncée sans tract de la CGT.' }
    },

    // ---------- Mois 3 ----------
    {
        id: 'journee-mobilisation', semaine: 3, qui: 'Martine', de: 'UL de Valmerande', syndicat: 'valmerande',
        titre: 'Une journée d’action arrive',
        texte: '« Salaires et services publics. Un seul rassemblement au chef-lieu, ou un dans chaque ville ? »',
        choix: [
            { id: 'faire', label: 'Organiser un seul rassemblement au chef-lieu', cout: 1, rapport: 3,
                suite: 'Le rassemblement était correct. Beaucoup n’ont pas fait la route.' },
            { id: 'accompagner', label: 'Préparer un rassemblement avec chaque union locale', detail: 'Chacune choisit son lieu, ses mots, ses prises de parole.', cout: 2, autonomie: 1, adherents: 20, rapport: 9,
                suite: 'Six cortèges le même matin. Des villes qu’on n’entendait plus étaient dans la rue.' }
        ],
        report: { rapport: -5, suite: 'La journée d’action est passée presque inaperçue dans le département.' }
    },
    {
        id: 'montbrisac-jeudi', semaine: 3, qui: 'Gérard', de: 'UL de Montbrisac', syndicat: 'montbrisac',
        si: (c) => c['montbrisac-souffle'] !== 'accompagner',
        titre: '« Tu repasses jeudi ? »',
        texte: '« Les gens viennent, maintenant, et je suis toujours seul à les recevoir. »',
        choix: [
            { id: 'faire', label: 'Refaire la route', cout: 1, adherents: 2,
                suite: 'La permanence a tenu un mois de plus.' },
            { id: 'accompagner', label: 'Cette fois, chercher la relève avec lui', cout: 2, autonomie: 2, adherents: 10, rapport: 2,
                suite: 'Deux retraité·es et une jeune postière prennent des jeudis.' }
        ],
        report: { adherents: -10, rapport: -2, suite: 'Gérard a rendu les clés.' }
    },
    {
        id: 'montbrisac-congres', semaine: 3, qui: 'Gérard', de: 'UL de Montbrisac', syndicat: 'montbrisac',
        si: (c) => c['montbrisac-souffle'] === 'accompagner',
        titre: 'On veut tenir notre congrès',
        texte: '« On n’en a pas fait depuis des années. Comment on s’y prend ? »',
        choix: [
            { id: 'faire', label: 'Rédiger leur bilan au siège', cout: 1,
                suite: 'Le bilan est prêt. À Montbrisac, peu l’ont lu.' },
            { id: 'accompagner', label: 'Aller avec eux voir les syndicats', detail: 'Le bilan part de ce que les syndicats disent.', cout: 2, autonomie: 1, adherents: 14, rapport: 2,
                suite: 'Le congrès a élu une commission exécutive de neuf personnes.' }
        ],
        report: { rapport: -1, suite: 'Le congrès de Montbrisac est repoussé.' }
    },
    {
        id: 'quatrevents-suite', semaine: 3, qui: 'Aline', de: 'Syndicat des Quatre-Vents', entreprise: 'quatrevents',
        si: (c) => c['quatrevents-loin'] === 'accompagner',
        titre: '« On fait quoi, maintenant ? »',
        texte: '« On a tenu deux réunions à trois syndicats. On voudrait quelque chose qui dure. »',
        choix: [
            { id: 'faire', label: 'Leur promettre une visite par trimestre', cout: 1, rapport: 1,
                suite: 'La visite est notée à l’agenda de l’union départementale.' },
            { id: 'accompagner', label: 'Construire avec eux un collectif rattaché à une union locale', detail: 'Une date fixe, des référent·es, un local prêté.', cout: 2, implanter: { quatrevents: 2 }, adherents: 10, rapport: 3,
                suite: 'Le collectif des Quatre-Vents a sa date et ses référent·es.' }
        ],
        report: { implanter: { quatrevents: 0 }, rapport: -2, suite: 'Sans suite, les réunions des Quatre-Vents s’arrêtent.' }
    },
    {
        id: 'castelvanne-jeunes', semaine: 3, qui: 'Samuel', de: 'UL de Castelvanne', syndicat: 'castelvanne',
        titre: 'Des jeunes veulent leur place',
        texte: '« Cinq jeunes syndiqué·es viennent aux réunions. On ne sait pas quoi leur confier. »',
        choix: [
            { id: 'faire', label: 'Les inviter à une réunion de l’UD', cout: 1, adherents: 3,
                suite: 'Ils sont venus une fois.' },
            { id: 'accompagner', label: 'Les associer au travail, en binôme', detail: 'Une responsabilité chacun·e, avec quelqu’un à côté.', cout: 2, adherents: 16, rapport: 2, aide: 1,
                suite: 'Les jeunes tiennent la communication, et l’une d’entre eux vient aider les autres unions locales.' }
        ],
        report: { adherents: -8, suite: 'Les jeunes de Castelvanne ne reviennent pas.' }
    },
    {
        id: 'plateau-appel', semaine: 3, qui: 'Josiane', de: 'UL de Valmerande', entreprise: 'plateau',
        titre: 'Un appel du plateau',
        texte: '« Une salariée d’un abattoir du plateau est venue à la permanence, à une heure de route. Là-haut, il n’y a rien. »',
        choix: [
            { id: 'faire', label: 'Suivre son dossier depuis le siège', cout: 1, implanter: { plateau: 1 },
                suite: 'Son dossier avance. Ses collègues n’ont vu personne.' },
            { id: 'accompagner', label: 'Monter là-haut avec l’union locale', detail: 'Une réunion avec elle et ses collègues, sur place.', cout: 2, implanter: { plateau: 2 }, adherents: 9, rapport: 2,
                suite: 'Neuf cartes sur le plateau, et un syndicat en préparation.' }
        ],
        report: { rapport: -1, suite: 'Sur le plateau, rien n’a bougé.' }
    },

    // ---------- Mois 4 ----------
    {
        id: 'lormel-caisse', semaine: 4, qui: 'Florian', de: 'UL de Port-Lormel', syndicat: 'lormel',
        titre: 'La grève dure, la caisse se vide',
        texte: '« À l’usine, ils tiennent depuis une semaine. Il leur faut de l’aide pour continuer. »',
        choix: [
            { id: 'faire', label: 'Lancer une souscription au nom de l’UD', cout: 1, rapport: 2,
                suite: 'La souscription est en ligne. Elle avance lentement.' },
            { id: 'accompagner', label: 'Organiser la solidarité avec les unions locales', detail: 'Des collectes devant les entreprises, dans chaque ville.', cout: 2, autonomie: 1, adherents: 18, rapport: 6,
                suite: 'Des collectes partout dans le département. Les grévistes ont négocié la tête haute.' }
        ],
        report: { adherents: -15, rapport: -4, suite: 'Les grévistes ont repris, seuls, sans avoir obtenu.' }
    },
    {
        id: 'conseillers-salarie', semaine: 4, qui: 'Sylvain', de: 'Défense des salarié·es',
        titre: 'Des conseiller·es du salarié à proposer',
        texte: '« La liste se renouvelle. Sans élu·es dans l’entreprise, c’est la personne qui peut accompagner à un entretien préalable. Qui propose-t-on ? »',
        choix: [
            { id: 'faire', label: 'Reprendre les noms du siège', cout: 1,
                suite: 'La liste est déposée. Certaines villes n’ont personne près de chez elles.' },
            { id: 'accompagner', label: 'Chercher des volontaires avec chaque union locale', cout: 2, adherents: 8, rapport: 3,
                suite: 'Chaque ville a désormais un nom à donner.' }
        ],
        report: { rapport: -2, suite: 'La liste est partie incomplète.' }
    },
    {
        id: 'retraites-releve', semaine: 4, qui: 'Michel', de: 'Union syndicale des retraité·es', syndicat: 'sainteorve',
        titre: 'On a du temps, nous',
        texte: '« Des retraité·es proposent de tenir des permanences à Sainte-Orve. Il leur faut un coup de main pour démarrer. »',
        choix: [
            { id: 'faire', label: 'Les installer à la permanence', cout: 1, adherents: 5, aide: 1,
                suite: 'La permanence tourne, et un retraité vient aider l’union départementale.' },
            { id: 'accompagner', label: 'Construire le planning avec l’union locale', cout: 2, autonomie: 1, adherents: 10, rapport: 2,
                suite: 'La permanence est à l’union locale, avec des actifs et des retraité·es.' }
        ],
        report: { adherents: -5, suite: 'Les volontaires se sont découragés.' }
    },
    {
        id: 'congres-ud', semaine: 4, qui: 'Bruno', de: 'Secrétaire général de l’UD',
        titre: 'Préparer le congrès',
        texte: '« Le congrès approche : le bilan, l’orientation, les candidatures proposées par les syndicats. On écrit au siège, ou on va chercher la matière sur place ? »',
        choix: [
            { id: 'faire', label: 'Écrire le bilan au siège', cout: 1,
                suite: 'Le document est prêt. Les syndicats le découvriront au congrès.' },
            { id: 'accompagner', label: 'Faire le tour des unions locales', detail: 'Ce qu’elles ont vécu, ce qu’elles attendent, qui veut s’engager.', cout: 2, rapport: 3,
                suite: 'Le bilan est parti de ce qu’on a entendu. Des candidatures arrivent de tout le département.' }
        ],
        report: { rapport: -2, suite: 'Le congrès se prépare à la dernière minute.' }
    }
];

export const SCENARIO_UD = {
    vue: 'ud', sigle: 'UD', syndicats: UNIONS_LOCALES, entreprises: MANQUES, demandes: DEMANDES, intro: INTRO,
    semaines: 4, camarades: 3, rapportDepart: 30, cartesParPoint: 12, // à l’échelle du département
    periode: { nom: 'Mois', le: 'le mois', cette: 'ce mois-ci', suivante: 'Mois suivant' },
    ou: 'dans le département',
    nouveauDebout: 'L’union locale tient debout, et propose un·e camarade pour aider les autres.',
    conseil: 'L’union départementale ne peut pas être partout : choisis où aller, et ce que les unions locales peuvent faire elles-mêmes.',
    refaire: 'Refaire les quatre mois autrement',
    apres: 'Les quatre mois sont passés',
    territoire: (u) => ({
        titre: 'La Vallonne : la CGT dans le département',
        texte: `${u.syndicats.length} unions locales, ${u.adherents} syndiqué·es. Certaines tiennent seules, d’autres reposent sur une ou deux personnes, et il reste des manques.`
    }),
    niveaux: ['rien pour le moment', 'des premiers contacts', 'la CGT y est organisée'],
    congres: {
        seuils: [5, 3],
        titres: ['Une union départementale plus forte', 'Quatre mois tenus', 'Une union départementale essoufflée'],
        textes: [
            'Au congrès, les unions locales arrivent avec leurs propres bilans et des candidatures. L’union départementale s’appuie sur elles.',
            'Au congrès, le bilan est discuté franchement. Des unions locales vont mieux ; d’autres attendent encore qu’on les aide à tenir.',
            'Au congrès, plusieurs unions locales manquent à l’appel. Le siège a couru partout, et peu de choses tiennent sans lui.'
        ],
        etiquette: 'Le congrès de l’union départementale',
        debout: 'Unions locales debout', bases: 'Manques comblés', basesSur: 'là où l’organisation manquait'
    },
    hud: {
        debout: ['Unions locales ', 'debout', 'Unions locales qui tiennent debout'],
        bases: ['Manques ', 'comblés', 'Là où l’organisation manquait et où la CGT est maintenant organisée'],
        rapport: 'Rapport de force dans le département'
    },
    residents: [{ nom: 'Bruno', place: 'martine' }, { nom: 'Farida', place: 'josiane' }],
    lieu: {
        enseigne: 'UNION DÉPARTEMENTALE CGT · LA VALLONNE', accueil: 'ACCUEIL', accent: '#2f4a63',
        affiches: [['FORMATION', -5.1], ['ÉLECTIONS TPE', -3.7], ['PRUD’HOMMES', 3.7], ['SALAIRES', 5.1]],
        plan: {
            titre: 'LA VALLONNE',
            legende: '● tient debout   ◐ a besoin d’aide   ○ fragile   ■ là où l’organisation manque',
            bases: {
                valmerande: [300, 200, 'Valmerande'], lormel: [620, 280, 'Port-Lormel'], castelvanne: [830, 140, 'Castelvanne'],
                montbrisac: [210, 420, 'Montbrisac'], sainteorve: [720, 480, 'Sainte-Orve'], aubrieres: [500, 120, 'Les Aubrières'],
                quatrevents: [900, 380, 'Quatre-Vents'], plateau: [120, 130, 'Le plateau'], tpe: [450, 380, 'Très petites entreprises']
            }
        }
    }
};
