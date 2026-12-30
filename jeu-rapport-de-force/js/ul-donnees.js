// L’union locale de Valmerande : le territoire et les demandes de la semaine.
// Tout est fictif : les personnes, les entreprises, la ville.

import { SITUATIONS } from './situations.js';

// autonomie : 0 fragile, 1 tient mais a besoin d’aide, 2 et plus : tient debout
export const SYNDICATS = [
    { id: 'korvane', nom: 'CGT Korvane', adherents: 62, autonomie: 1 },
    { id: 'ribelle', nom: 'Transports Ribelle', adherents: 34, autonomie: 1 },
    { id: 'tilleuls', nom: 'Clinique des Tilleuls', adherents: 12, autonomie: 0 },
    { id: 'grandval', nom: 'Hyper Grandval', adherents: 9, autonomie: 0 },
    { id: 'belvedere', nom: 'Lycée du Belvédère', adherents: 21, autonomie: 1 },
    { id: 'retraites', nom: 'Retraité·es', adherents: 96, autonomie: 3 },
    { id: 'cheminots', nom: 'Cheminots', adherents: 44, autonomie: 2 },
    { id: 'energie', nom: 'Énergie', adherents: 39, autonomie: 2 },
    { id: 'mairie', nom: 'Territoriaux de la mairie', adherents: 41, autonomie: 1 },
    { id: 'hopital', nom: 'Hôpital de Valmerande', adherents: 38, autonomie: 1 },
    { id: 'poste', nom: 'La Poste', adherents: 22, autonomie: 1 },
    { id: 'ehpad', nom: 'EHPAD Les Glycines', adherents: 7, autonomie: 0 },
    { id: 'collecte', nom: 'Collecte des déchets', adherents: 16, autonomie: 1 },
    { id: 'carriere', nom: 'Carrière Rocheblave', adherents: 11, autonomie: 1 },
    { id: 'domicile', nom: 'Aide à domicile', adherents: 6, autonomie: 0 }
];

// Là où la CGT n’est pas encore. 0 : personne ; 1 : des contacts ; 2 : la CGT y est.
export const ENTREPRISES = [
    { id: 'quaivert', nom: 'Plateforme logistique Quaivert' },
    { id: 'maurel', nom: 'Conserveries Maurel' },
    { id: 'phonea', nom: 'Centre d’appels Phonéa' }
];

// L’arrivée de Rémi, avant la première semaine
export const INTRO = [
    {
        titre: 'De l’autre côté du bureau',
        texte: 'Il y a un an, Rémi poussait la porte de l’union locale pour demander de l’aide. Depuis, le syndicat CGT Korvane existe.\n\nSur proposition de son syndicat, le congrès l’a élu à la commission exécutive de l’union locale.',
        suivant: 'Et l’union locale, c’est quoi ?'
    },
    {
        titre: 'L’union locale',
        texte: 'Elle réunit les syndicats CGT d’un même territoire, quel que soit le métier. Ici, à Valmerande : environ 10 000 habitants, quinze syndicats, et des entreprises où la CGT n’est pas.',
        lignes: [
            { nom: 'Martine', texte: 'la secrétaire générale.' },
            { nom: 'Josiane', texte: 'à la permanence, pour qui pousse la porte.' },
            { nom: 'La commission exécutive', texte: 'des camarades proposé·es par les syndicats. Rémi en est.' }
        ],
        suivant: 'Entrer au local'
    }
];

export const SEMAINES = 4;
export const CAMARADES = 3;

// « faire » : l’UL s’en charge, un·e camarade suffit. « accompagner » : avec les
// intéressé·es, ça en demande deux. « si » : la demande n’arrive que selon les choix passés.
export const DEMANDES = [
    // ---------- Semaine 1 ----------
    {
        id: 'ribelle-piquet', semaine: 1, qui: 'Karine', de: 'Transports Ribelle', syndicat: 'ribelle',
        titre: 'Un débrayage demain à 5 heures',
        texte: '« Les plannings tombent la veille pour le lendemain. On débraie demain à l’embauche. C’est notre premier. Vous pouvez venir ? »',
        choix: [
            { id: 'faire', label: 'Rémi et un camarade prennent le piquet en main', detail: 'La banderole, la prise de parole, la discussion avec le chef.', cout: 1, rapport: 3, adherents: 1,
                suite: 'Le piquet a tenu : c’est l’union locale qui a parlé au micro et au patron.' },
            { id: 'accompagner', label: 'Le préparer avec eux ce soir', detail: 'Qui prend la parole, qui accueille, quelles demandes porter. Puis y être à leurs côtés.', cout: 2, autonomie: 1, rapport: 2, adherents: 4,
                suite: 'Karine a parlé devant le dépôt. Ils ont tenu leur assemblée eux-mêmes et noté des adhésions.' }
        ],
        report: { adherents: -2, rapport: -3, suite: 'Ils ont débrayé seuls, peu nombreux. Karine n’a pas rappelé.' }
    },
    {
        id: 'tilleuls-liste', semaine: 1, qui: 'Sonia', de: 'Clinique des Tilleuls', syndicat: 'tilleuls',
        titre: 'Des élections au CSE dans deux mois',
        texte: '« La direction vient d’annoncer les élections. On n’a jamais fait de liste. Je ne sais même pas par où commencer. »',
        choix: [
            { id: 'faire', label: 'Rédiger leur liste et leur profession de foi', detail: 'Ce sera prêt demain matin.', cout: 1, adherents: 1,
                suite: 'La liste est partie. Sonia la trouve très bien ; ses collègues ne l’ont pas vue avant.' },
            { id: 'accompagner', label: 'Deux soirs avec elles', detail: 'Les revendications, les candidates, la part de femmes et d’hommes sur la liste, l’alternance.', cout: 2, autonomie: 1, adherents: 3, rapport: 1,
                suite: 'Elles sont cinq à avoir écrit la liste. Deux nouvelles cartes aux Tilleuls.' }
        ],
        report: { rapport: -2, suite: 'Sonia a déposé une liste incomplète, seule, la veille de la date limite.' }
    },
    {
        id: 'perm-yanis', semaine: 1, qui: 'Yanis', de: 'Plateforme Quaivert — à la permanence', entreprise: 'quaivert', permanence: true,
        titre: 'Des heures supplémentaires jamais payées',
        texte: '« J’ai fait des semaines de 44 heures, ma fiche de paie dit 35. Il n’y a pas de syndicat chez nous. »\n\nJosiane a sorti la chaise et posé deux cafés.',
        choix: [
            { id: 'faire', label: 'Écrire pour lui le courrier à l’employeur', detail: 'En recommandé, dès ce soir.', cout: 1,
                suite: 'Le courrier est parti. Yanis remercie et repart. On n’a pas parlé de ses collègues.' },
            { id: 'accompagner', label: 'Reprendre ses relevés avec lui', detail: 'Compter les heures ensemble, et lui demander qui d’autre est concerné.', cout: 2, implanter: { quaivert: 1 }, adherents: 1,
                suite: 'Yanis a pris sa carte. Il dit qu’ils sont au moins six dans son cas.' }
        ],
        report: { rapport: -1, suite: 'Yanis a attendu, puis il est parti. Il n’est pas revenu.' }
    },
    {
        id: 'belvedere-tresorier', semaine: 1, qui: 'Didier', de: 'Lycée du Belvédère', syndicat: 'belvedere',
        titre: 'Plus personne pour la trésorerie',
        texte: '« Notre trésorière a muté cet été. Les cotisations ne sont plus reversées et personne n’ose toucher au fichier. »',
        choix: [
            { id: 'faire', label: 'Reprendre leur trésorerie pour l’instant', detail: 'Une soirée, et les comptes sont à jour.', cout: 1,
                suite: 'Les cotisations sont à jour. Au Belvédère, on sait que l’UL s’en occupe.' },
            { id: 'accompagner', label: 'Former deux d’entre eux', detail: 'Le fichier, les reversements, la part de la cotisation qui revient à chaque structure.', cout: 2, autonomie: 1, adherents: 2,
                suite: 'Deux enseignants tiennent la trésorerie à deux. Didier souffle.' }
        ],
        report: { adherents: -3, rapport: -1, suite: 'Des syndiqué·es du Belvédère pensent avoir été oublié·es.' }
    },

    // ---------- Semaine 2 ----------
    {
        id: 'ribelle-retour', semaine: 2, qui: 'Karine', de: 'Transports Ribelle', syndicat: 'ribelle',
        si: (c) => c['ribelle-piquet'] === 'faire',
        titre: 'La direction nous convoque',
        texte: '« Depuis le piquet, ils veulent nous recevoir jeudi. C’est vous qui avez parlé la dernière fois… vous venez à notre place ? »',
        choix: [
            { id: 'faire', label: 'Rémi y va et porte leurs demandes', cout: 1, rapport: 2,
                suite: 'La direction a écouté Rémi poliment. Karine attend de savoir quand il revient.' },
            { id: 'accompagner', label: 'Préparer l’entrevue avec eux', detail: 'Qui dit quoi, ce qu’on accepte, comment rendre compte aux collègues.', cout: 2, autonomie: 1, adherents: 3, rapport: 3,
                suite: 'Ils y sont allés à trois, ont obtenu les plannings une semaine à l’avance et l’ont annoncé eux-mêmes.' }
        ],
        report: { adherents: -3, rapport: -2, suite: 'Personne n’est allé à l’entrevue. La direction dit que le sujet est clos.' }
    },
    {
        id: 'hopital-manif', semaine: 2, qui: 'Hélène', de: 'Hôpital de Valmerande', syndicat: 'hopital',
        titre: 'Les urgences ferment la nuit',
        texte: '« Ils veulent fermer les urgences la nuit. On veut manifester samedi en quinze. L’hôpital, c’est toute la ville. »',
        choix: [
            { id: 'faire', label: 'L’UL prépare le tract et le trajet', detail: 'Rapide : on a l’habitude.', cout: 1, rapport: 3, adherents: 1,
                suite: 'La manifestation a eu lieu : surtout des hospitaliers et quelques drapeaux de l’UL.' },
            { id: 'accompagner', label: 'Réunir les syndicats pour la construire ensemble', detail: 'Chacun prend une tâche, et les habitants sont invités.', cout: 2, autonomie: 1, rapport: 9, adherents: 5,
                suite: 'Cheminots, territoriaux, retraité·es, lycée : la rue principale était pleine.' }
        ],
        report: { rapport: -5, suite: 'La manifestation de l’hôpital est passée inaperçue. On demande où était la CGT.' }
    },
    {
        id: 'tilleuls-tract', semaine: 2, qui: 'Sonia', de: 'Clinique des Tilleuls', syndicat: 'tilleuls',
        si: (c) => c['tilleuls-liste'] !== 'accompagner',
        titre: 'Et la campagne ?',
        texte: '« La liste est déposée. Mais les collègues me demandent ce qu’il y a dedans, et je ne sais pas quoi répondre. »',
        choix: [
            { id: 'faire', label: 'Aller tracter pour elles à la sortie', cout: 1, rapport: 1, adherents: 1,
                suite: 'Rémi a distribué les tracts. À la clinique, on demande qui c’est.' },
            { id: 'accompagner', label: 'Reprendre la liste avec elle et ses colistières', detail: 'Pour qu’elles sachent la défendre.', cout: 2, autonomie: 1, adherents: 3, rapport: 2,
                suite: 'Les candidates ont fait elles-mêmes le tour des services.' }
        ],
        report: { adherents: -1, rapport: -2, suite: 'La campagne des Tilleuls s’est faite sans nous.' }
    },
    {
        id: 'tilleuls-campagne', semaine: 2, qui: 'Sonia', de: 'Clinique des Tilleuls', syndicat: 'tilleuls',
        si: (c) => c['tilleuls-liste'] === 'accompagner',
        titre: 'On veut faire campagne',
        texte: '« On a la liste. On voudrait aller dans chaque service, mais on a peur des questions. Vous nous entraînez ? »',
        choix: [
            { id: 'faire', label: 'Leur donner des tracts tout prêts', cout: 1, adherents: 1,
                suite: 'Les tracts sont restés en salle de pause.' },
            { id: 'accompagner', label: 'S’entraîner ensemble aux questions', detail: 'Le temps, la peur, le prix : écouter avant de répondre.', cout: 2, autonomie: 1, adherents: 5, rapport: 3,
                suite: 'Elles ont fait tous les services, de jour comme de nuit.' }
        ],
        report: { rapport: -1, suite: 'Elles ont fait campagne comme elles ont pu.' }
    },
    {
        id: 'perm-quaivert', semaine: 2, qui: 'Yanis', de: 'Plateforme Quaivert — à la permanence', entreprise: 'quaivert', permanence: true,
        si: (c) => c['perm-yanis'] === 'accompagner',
        titre: 'Ils sont revenus à trois',
        texte: '« J’ai amené Léa et Moussa. On veut faire quelque chose, mais sans se griller. »',
        choix: [
            { id: 'faire', label: 'Tracter devant l’entrepôt à leur place', cout: 1, rapport: 1,
                suite: 'Le tract a circulé. Léa et Moussa attendent de voir.' },
            { id: 'accompagner', label: 'Une première réunion, avec eux', detail: 'Leurs revendications, leurs droits, qui contacter, comment se protéger.', cout: 2, implanter: { quaivert: 2 }, adherents: 2, rapport: 3,
                suite: 'Une section CGT existe chez Quaivert. Ils préparent leur demande d’élections.' }
        ],
        report: { adherents: -1, rapport: -2, implanter: { quaivert: 0 }, suite: 'Sans réunion, les trois de Quaivert ont laissé tomber.' }
    },
    {
        id: 'perm-nathalie', semaine: 2, qui: 'Nathalie', de: 'Conserveries Maurel — à la permanence', entreprise: 'maurel', permanence: true,
        titre: 'Convoquée lundi, sans élu·es',
        texte: '« J’ai une lettre pour un entretien préalable. Chez Maurel il n’y a pas de CSE, personne pour m’accompagner. »',
        choix: [
            { id: 'faire', label: 'Josiane, conseillère du salarié, l’accompagne', detail: 'Sans élu·es dans l’entreprise, c’est possible avec la liste arrêtée par l’administration.', cout: 1, rapport: 1,
                suite: 'Josiane était à l’entretien. Nathalie garde son poste, et s’en retourne.' },
            { id: 'accompagner', label: 'L’accompagner, puis revoir avec elle ce qui se passe chez Maurel', detail: 'Elle n’est sans doute pas la seule.', cout: 2, implanter: { maurel: 1 }, adherents: 1, rapport: 1,
                suite: 'Nathalie garde son poste et prend sa carte. Des collègues veulent la rencontrer.' }
        ],
        report: { rapport: -3, suite: 'Nathalie est allée seule à son entretien.' }
    },

    // ---------- Semaine 3 ----------
    {
        id: 'korvane-tract', semaine: 3, qui: 'Samira', de: 'CGT Korvane, ton syndicat', syndicat: 'korvane',
        titre: 'Toi qui es à l’UL…',
        texte: '« La négociation annuelle arrive. Toi qui es à l’union locale maintenant, tu nous écris le tract ? Tu fais ça mieux que nous. »',
        choix: [
            { id: 'faire', label: 'L’écrire ce soir', detail: 'Tu connais la maison.', cout: 1, rapport: 1,
                suite: 'Le tract est bon. À Korvane, on attend le prochain.' },
            { id: 'accompagner', label: 'Les laisser écrire, et relire avec eux', detail: 'Partir de ce que les services font remonter.', cout: 2, autonomie: 1, adherents: 4, rapport: 2,
                suite: 'Le tract a les mots des services. Trois collègues l’ont écrit, ils le distribuent eux-mêmes.' }
        ],
        report: { adherents: -2, rapport: -1, suite: 'À Korvane, la négociation a commencé sans tract.' }
    },
    {
        id: 'ehpad-effectifs', semaine: 3, qui: 'Rachida', de: 'EHPAD Les Glycines', syndicat: 'ehpad',
        titre: 'Deux pour un étage entier',
        texte: '« La nuit on est deux pour quarante résidents. On est épuisées. On a besoin que quelqu’un parle à la direction. »',
        choix: [
            { id: 'faire', label: 'Écrire à la direction au nom de l’UL', cout: 1, rapport: 2,
                suite: 'La direction a répondu à l’UL qu’elle « étudie la question ».' },
            { id: 'accompagner', label: 'Construire avec elles leurs revendications', detail: 'Réunir les collègues, noter les faits, choisir qui porte quoi.', cout: 2, autonomie: 2, adherents: 6, rapport: 3,
                suite: 'Elles ont écrit leur cahier revendicatif et l’ont remis à quinze.' }
        ],
        report: { adherents: -2, rapport: -2, suite: 'Rachida parle d’arrêter : « de toute façon, on est seules ».' }
    },
    {
        id: 'retraites-permanence', semaine: 3, qui: 'Michel', de: 'Retraité·es', syndicat: 'retraites',
        titre: 'On a du temps, nous',
        texte: '« Deux camarades viennent de partir à la retraite et ne veulent pas raccrocher. La section peut les accueillir. Et si on tenait une permanence ? »',
        choix: [
            { id: 'faire', label: 'Les installer à la permanence du jeudi', detail: 'Leur montrer le local, les fiches, qui appeler.', cout: 1, adherents: 2, aide: 1,
                suite: 'La permanence du jeudi tourne. Un camarade de plus chaque semaine.' }
        ],
        report: { adherents: -2, suite: 'Les deux nouveaux retraités se sont éloignés.' }
    },
    {
        id: 'grandval-nao', semaine: 3, qui: 'Julie', de: 'Hyper Grandval', syndicat: 'grandval',
        titre: 'Une proposition dérisoire',
        texte: '« À la NAO, ils proposent presque rien. Je suis seule autour de la table et je dois répondre vendredi. »',
        choix: [
            { id: 'faire', label: 'Rédiger la réponse pour elle', cout: 1, rapport: 1,
                suite: 'La réponse était solide. Julie l’a lue seule devant la direction.' },
            { id: 'accompagner', label: 'Consulter les collègues avec elle', detail: 'Un questionnaire, un point à la sortie, puis une délégation.', cout: 2, autonomie: 1, adherents: 5, rapport: 3,
                suite: 'Julie n’est plus seule : quatre collègues l’ont suivie à la table.' }
        ],
        report: { rapport: -2, suite: 'Julie a signé parce qu’elle ne savait pas quoi faire d’autre.' }
    },
    {
        id: 'belvedere-retour', semaine: 3, qui: 'Didier', de: 'Lycée du Belvédère', syndicat: 'belvedere',
        si: (c) => c['belvedere-tresorier'] === 'faire',
        titre: 'Les cotisations, encore',
        texte: '« C’est la fin du trimestre. Tu repasses faire les comptes ? »',
        choix: [
            { id: 'faire', label: 'Les refaire', cout: 1,
                suite: 'C’est fait. Jusqu’au trimestre prochain.' },
            { id: 'accompagner', label: 'Cette fois, former quelqu’un du lycée', cout: 2, autonomie: 1, adherents: 2,
                suite: 'Une surveillante reprend la trésorerie.' }
        ],
        report: { adherents: -3, rapport: -1, suite: 'Le Belvédère n’a toujours personne pour les comptes.' }
    },
    {
        id: 'perm-maurel', semaine: 3, qui: 'Nathalie', de: 'Conserveries Maurel — à la permanence', entreprise: 'maurel', permanence: true,
        si: (c) => c['perm-nathalie'] === 'accompagner',
        titre: 'Ils veulent des élections',
        texte: '« On est sept maintenant. On a plus de onze salariés depuis des années : on peut demander un CSE, non ? »',
        choix: [
            { id: 'faire', label: 'Envoyer la demande d’élections à leur place', cout: 1, rapport: 1,
                suite: 'La demande est partie au nom de l’UL. Chez Maurel, on attend.' },
            { id: 'accompagner', label: 'La préparer avec eux, et parler de la liste', cout: 2, implanter: { maurel: 2 }, adherents: 4, rapport: 3,
                suite: 'La CGT est chez Maurel. La demande d’élections porte leurs noms.' }
        ],
        report: { rapport: -2, suite: 'Chez Maurel, l’élan retombe.' }
    },

    // ---------- Semaine 4 ----------
    {
        id: 'formation-nouveaux', semaine: 4, qui: 'Martine', de: 'Secrétaire générale de l’UL',
        titre: 'Les nouvelles cartes de l’année',
        texte: '« Des syndiqué·es sont arrivé·es dans plusieurs bases et n’ont encore eu aucune formation. On fait quoi ? »',
        choix: [
            { id: 'faire', label: 'Les inscrire à la prochaine session de l’union départementale', cout: 1, adherents: 2,
                suite: 'Les inscriptions sont envoyées. La session est dans quelques mois.' },
            { id: 'accompagner', label: 'Monter ici une journée « Découvrir la CGT »', detail: 'Avec des camarades de plusieurs syndicats pour l’animer.', cout: 2, adherents: 8, rapport: 5,
                suite: 'La journée a fait se rencontrer des gens qui ne se connaissaient pas. Ils ont échangé leurs numéros.' }
        ],
        report: { adherents: -4, rapport: -1, suite: 'Des nouvelles cartes n’ont pas été renouvelées.' }
    },
    {
        id: 'poste-bureau', semaine: 4, qui: 'Olivier', de: 'La Poste', syndicat: 'poste',
        titre: 'Le bureau du quartier haut va fermer',
        texte: '« Ils ferment le bureau des Hauts-Prés. Pour les anciens du quartier, c’est le dernier service public. »',
        choix: [
            { id: 'faire', label: 'Lancer une pétition au nom de l’UL', cout: 1, rapport: 2,
                suite: 'La pétition a recueilli des signatures. Elle est à la mairie.' },
            { id: 'accompagner', label: 'Préparer avec eux une réunion publique', detail: 'Postiers et habitants autour de la même table.', cout: 2, autonomie: 1, adherents: 3, rapport: 6,
                suite: 'La salle était pleine. Un collectif d’habitants se réunit avec les postiers.' }
        ],
        report: { rapport: -3, suite: 'Le bureau des Hauts-Prés a fermé sans bruit.' }
    },
    {
        id: 'congres-preparation', semaine: 4, qui: 'Martine', de: 'Secrétaire générale de l’UL',
        titre: 'Préparer le congrès',
        texte: '« Le congrès approche : le bilan de l’année, l’orientation, et des candidatures pour la commission exécutive, proposées par les syndicats. Comment on s’y prend ? »',
        choix: [
            { id: 'faire', label: 'Écrire le bilan à deux, au local', cout: 1,
                suite: 'Le document est prêt. Les syndicats le découvriront au congrès.' },
            { id: 'accompagner', label: 'Passer voir les syndicats un par un', detail: 'Ce qu’ils ont vécu, ce qu’ils attendent, qui veut s’engager.', cout: 2, rapport: 3,
                suite: 'Le bilan est parti de ce que les syndicats ont dit. Des candidatures arrivent.' }
        ],
        report: { rapport: -2, suite: 'Le congrès se prépare à la dernière minute.' }
    },
    {
        id: 'ehpad-retour', semaine: 4, qui: 'Rachida', de: 'EHPAD Les Glycines', syndicat: 'ehpad',
        si: (c) => c['ehpad-effectifs'] === 'faire',
        titre: '« Et maintenant ? »',
        texte: '« La direction “étudie”. Les collègues me demandent ce que fait le syndicat. Vous pouvez la relancer ? »',
        choix: [
            { id: 'faire', label: 'Relancer la direction', cout: 1, rapport: 1,
                suite: 'Une relance de plus est partie.' },
            { id: 'accompagner', label: 'Réunir les collègues avec elle', cout: 2, autonomie: 2, adherents: 4, rapport: 3,
                suite: 'Elles ont décidé ensemble d’aller voir la direction à douze.' }
        ],
        report: { adherents: -2, rapport: -2, suite: 'Aux Glycines, on n’y croit plus.' }
    },
    {
        id: 'phonea-sortie', semaine: 4, qui: 'Josiane', de: 'La permanence', entreprise: 'phonea', permanence: true,
        titre: 'Personne chez Phonéa',
        texte: '« Au centre d’appels, pas une carte, et deux personnes sont passées me voir ce mois-ci. On tente quelque chose ? »',
        choix: [
            { id: 'faire', label: 'Aller tracter à la sortie', cout: 1, implanter: { phonea: 1 }, rapport: 1,
                suite: 'Des tracts pris, deux numéros notés chez Phonéa.' },
            { id: 'accompagner', label: 'Y aller avec des camarades de plusieurs syndicats', detail: 'Et proposer aux deux personnes de revenir avec leurs collègues.', cout: 2, implanter: { phonea: 2 }, adherents: 3, rapport: 4,
                suite: 'Cinq salarié·es de Phonéa se sont retrouvé·es au local. La CGT y a désormais des visages.' }
        ],
        report: { suite: 'Phonéa attendra.' }
    }
];

// Les situations de la permanence : des salarié·es sans CSE. Rémi les reçoit lui-même, sans
// prendre de camarade ; ce qui compte, c’est la façon de répondre
DEMANDES.push(...SITUATIONS.filter((x) => x.lieu === 'ul').map((x) => ({
    id: x.id, semaine: x.semaine, qui: x.qui, de: x.de, titre: x.titre, permanence: true, situation: true,
    choix: [
        { id: 'bien', cout: 0, rapport: 2, adherents: 1, suite: `${x.qui} a agi avec l’union locale, et prend sa carte.` },
        { id: 'moyen', cout: 0, suite: `${x.qui} avance, sans s’engager pour le moment.` },
        { id: 'mal', cout: 0, rapport: -2, suite: `${x.qui} est reparti·e avec son problème.` }
    ],
    report: { rapport: -1, suite: `${x.qui} n’est pas revenu·e.` }
})));

// Tout ce qui distingue ce point de vue d’un autre : les règles et l’écran sont communs
export const SCENARIO_UL = {
    vue: 'ul', sigle: 'UL', syndicats: SYNDICATS, entreprises: ENTREPRISES, demandes: DEMANDES, intro: INTRO,
    semaines: SEMAINES, camarades: CAMARADES, rapportDepart: 32, cartesParPoint: 4,
    periode: { nom: 'Semaine', le: 'la semaine', cette: 'cette semaine', suivante: 'Semaine suivante' },
    ou: 'sur la ville',
    nouveauDebout: 'Le syndicat tient debout, et propose un·e camarade pour aider les autres.',
    conseil: 'À la permanence, tu reçois toi-même : cela ne prend pas de camarade.',
    refaire: 'Refaire l’année autrement',
    apres: 'L’année est finie',
    territoire: (u) => ({
        titre: 'Valmerande : la CGT sur le territoire',
        texte: `Environ 10 000 habitants. ${u.syndicats.length} syndicats CGT, ${u.adherents} syndiqué·es. La CGT est la première organisation de la ville, mais elle n’est pas partout.`
    }),
    niveaux: ['pas de CGT', 'des premiers contacts', 'la CGT y est'],
    congres: {
        seuils: [5, 2],
        titres: ['Une union locale plus forte', 'Une année tenue', 'Une union locale essoufflée'],
        textes: [
            'Au congrès, les délégué·es arrivent nombreux et nombreuses. Des syndicats qui appelaient à l’aide proposent des candidat·es pour la commission exécutive.',
            'Au congrès, le bilan est discuté franchement. Quelques syndicats ont grandi ; d’autres attendent encore beaucoup de l’union locale.',
            'Au congrès, la salle est clairsemée. L’année s’est passée à courir après l’urgence, et plusieurs syndicats attendent toujours qu’on vienne.'
        ],
        etiquette: 'Le congrès de l’union locale',
        debout: 'Syndicats debout', bases: 'Nouvelles bases', basesSur: 'entreprises sans CGT au départ'
    },
    hud: {
        debout: ['Syndicats ', 'debout', 'Syndicats qui tiennent debout'],
        bases: ['Nouvelles ', 'bases', 'Nouvelles bases : entreprises où la CGT est entrée'],
        rapport: 'Rapport de force sur la ville'
    },
    // Qui est toujours là, et à quelle place ; la première personne fait le point avec Rémi
    residents: [{ nom: 'Martine', place: 'martine' }, { nom: 'Josiane', place: 'josiane' }],
    lieu: {
        enseigne: 'UNION LOCALE CGT · VALMERANDE', accueil: 'PERMANENCE', accent: '#8f3b36',
        affiches: [['ÉLECTIONS CSE', -5.1], ['SALAIRES', -3.7], ['RETRAITES', 3.7], ['SERVICE PUBLIC', 5.1]],
        plan: {
            titre: 'VALMERANDE',
            legende: '● tient debout   ◐ a besoin d’aide   ○ fragile   ■ sans CGT au départ',
            // Où se trouve chaque base sur le plan (en points de l’image), et son nom court
            bases: {
                korvane: [150, 140, 'Korvane'], ribelle: [120, 390, 'Ribelle'], tilleuls: [360, 120, 'Tilleuls'], grandval: [880, 420, 'Grandval'],
                belvedere: [610, 110, 'Belvédère'], retraites: [500, 300, 'Retraité·es'], cheminots: [300, 300, 'Cheminots'], energie: [830, 130, 'Énergie'],
                mairie: [500, 220, 'Mairie'], hopital: [690, 270, 'Hôpital'], poste: [400, 420, 'La Poste'], ehpad: [880, 260, 'Glycines'],
                collecte: [240, 480, 'Collecte'], carriere: [90, 260, 'Rocheblave'], domicile: [650, 390, 'Aide à domicile'],
                quaivert: [200, 215, 'Quaivert'], maurel: [760, 500, 'Maurel'], phonea: [560, 490, 'Phonéa']
            }
        }
    }
};
