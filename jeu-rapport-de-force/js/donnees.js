// Textes et contenus du jeu « Rapport de force ».
// L'entreprise (Korvane Industries), la ville (Valmerande) et les personnages sont fictifs.

export const ENTREPRISE = 'Korvane Industries';
export const VILLE = 'Valmerande';
export const EFFECTIF = 180;

export const PROBLEMES = {
    salaire: {
        nom: 'Salaire',
        accroches: [
            '« Le 20 du mois, il ne me reste plus rien. »',
            '« Tout augmente, sauf ma fiche de paie. »',
            '« Huit ans de boîte, et je touche à peine plus qu’à l’embauche. »'
        ],
        details: [
            'Ce collègue saute des repas à la cantine pour tenir jusqu’à la paie.',
            'Les heures supplémentaires servent juste à payer le loyer.'
        ]
    },
    horaires: {
        nom: 'Horaires',
        accroches: [
            '« On me change le planning la veille pour le lendemain. »',
            '« Je ne vois plus mes gosses, avec ces 2×8. »',
            '« Le samedi “volontaire”, essaie de dire non… »'
        ],
        details: [
            'Impossible d’organiser la garde des enfants avec des plannings qui bougent.',
            'Les repos sautent au moindre pic de commandes.'
        ]
    },
    fatigue: {
        nom: 'Fatigue',
        accroches: [
            '« Les cadences ont monté. Mon dos, lui, n’a pas suivi. »',
            '« Je rentre, je dors. Je n’ai plus de vie. »',
            '« Deux collègues en arrêt, et on fait leur travail en plus. »'
        ],
        details: [
            'Les douleurs sont là depuis des mois, jamais déclarées.',
            'Personne n’a été remplacé depuis le dernier départ.'
        ]
    },
    precarite: {
        nom: 'Contrat précaire',
        accroches: [
            '« Moi, je suis en intérim. Si je bouge, je ne reviens pas lundi. »',
            '« Troisième CDD d’affilée. On me dit “bientôt”. »',
            '« On fait le même boulot, mais pas avec les mêmes droits. »'
        ],
        details: [
            'La fin de mission tombe dans trois semaines, sans aucune nouvelle.',
            'Les primes d’équipe, les intérimaires ne savent même pas qu’ils y ont droit.'
        ]
    },
    harcelement: {
        nom: 'Harcèlement',
        accroches: [
            '« Le chef me reprend devant tout le monde. Tous les jours. »',
            '« Je viens au travail avec une boule au ventre. »',
            '« Des remarques sur moi, “pour rire”. Moi je ne ris pas. »'
        ],
        details: [
            'Tout est noté dans un carnet, mais personne ne l’a jamais lu.',
            'Plusieurs personnes ont vu, aucune n’a encore osé le dire.'
        ]
    },
    represailles: {
        nom: 'Peur des représailles',
        accroches: [
            '« Le dernier qui a ouvert sa bouche, il n’est plus là. »',
            '« J’ai un crédit sur le dos. Je ne peux pas me faire remarquer. »',
            '« Ils notent tout. Qui parle à qui… »'
        ],
        details: [
            'La peur vient surtout de se retrouver seul face à la direction.',
            'Ce collègue ne sait pas que l’activité syndicale est protégée par la loi.'
        ]
    }
};

export const APPROCHES = {
    ecouter: {
        nom: 'Écouter',
        detail: 'Laisser parler, comprendre. Lent, mais la confiance monte.'
    },
    expliquer: {
        nom: 'Expliquer',
        detail: 'Parler des droits et de ce que le collectif a déjà obtenu.'
    },
    action: {
        nom: 'Proposer une action',
        detail: 'Aller droit au but. Peut recruter vite… ou braquer.'
    },
    aider: {
        nom: 'L’aider d’abord',
        detail: 'Régler un problème concret avec ce collègue. C’est une promesse à tenir.'
    }
};

export const REPONSES_OUI = {
    ecouter: [
        '« Ça fait du bien d’en parler. Tu peux compter sur moi. »',
        '« Personne ne m’avait posé la question. Je viens. »'
    ],
    expliquer: [
        '« Je ne savais pas qu’on avait le droit. Alors je suis là. »',
        '« Vu comme ça… seul je ne peux rien, ensemble peut-être. »'
    ],
    action: [
        '« Chiche. Il est temps de faire quelque chose. »',
        '« D’accord, mais on y va à plusieurs. »'
    ],
    aider: [
        '« Tu m’as filé un coup de main. Je ne l’oublierai pas. »',
        '« Si c’est ça, le syndicat, j’en suis. »'
    ]
};

export const REPONSES_NON = {
    ecouter: ['« Merci de m’avoir écouté. Mais je ne sais pas encore… »'],
    expliquer: ['« Les grands discours, j’en ai entendu. On verra. »'],
    action: ['« Doucement ! Tu veux me faire virer ? »', '« Tu ne m’as même pas demandé comment ça va. »'],
    aider: ['« C’est gentil. Laisse-moi réfléchir. »']
};

export const PROMESSES = {
    salaire: 'Vérifier sa fiche de paie et sa classification',
    horaires: 'Contester le changement de planning de dernière minute',
    fatigue: 'Faire inscrire ses douleurs et les cadences à l’ordre du jour',
    precarite: 'Se renseigner sur ses droits et la requalification en CDI',
    harcelement: 'L’accompagner et alerter sur sa situation',
    represailles: 'L’informer sur la protection des salariés et rester à ses côtés'
};

// Collègues et personnes à convaincre. zone = où ils attendent dans le monde.
export const PERSONNES = [
    { id: 'samira', nom: 'Samira', role: 'Opératrice de montage', zone: 'atelier', niveau: 1 },
    { id: 'bruno', nom: 'Bruno', role: 'Soudeur', zone: 'atelier', niveau: 1 },
    { id: 'karim', nom: 'Karim', role: 'Régleur', zone: 'atelier', niveau: 1 },
    { id: 'elodie', nom: 'Élodie', role: 'Contrôleuse qualité', zone: 'atelier', niveau: 1 },
    { id: 'lucas', nom: 'Lucas', role: 'Intérimaire', zone: 'atelier', niveau: 1, probleme: 'precarite' },
    { id: 'nadia', nom: 'Nadia', role: 'Peintre industrielle', zone: 'atelier', niveau: 1 },
    { id: 'jeanmarc', nom: 'Jean-Marc', role: 'Cariste', zone: 'atelier', niveau: 1 },
    { id: 'ines', nom: 'Inès', role: 'Apprentie', zone: 'atelier', niveau: 1 },

    { id: 'fatou', nom: 'Fatou', role: 'Agente de nettoyage (sous-traitance)', zone: 'cour', niveau: 2 },
    { id: 'thomas', nom: 'Thomas', role: 'Technicien de maintenance', zone: 'cour', niveau: 2 },
    { id: 'aurelie', nom: 'Aurélie', role: 'Magasinière', zone: 'cour', niveau: 2 },
    { id: 'said', nom: 'Saïd', role: 'Agent de sécurité', zone: 'cour', niveau: 2 },

    { id: 'marc', nom: 'Marc', role: 'Chauffeur-livreur', zone: 'logistique', niveau: 3 },
    { id: 'julie', nom: 'Julie', role: 'Préparatrice de commandes', zone: 'logistique', niveau: 3 },
    { id: 'kevin', nom: 'Kévin', role: 'Intérimaire à la logistique', zone: 'logistique', niveau: 3, probleme: 'precarite' },
    { id: 'claire', nom: 'Claire', role: 'Ingénieure méthodes', zone: 'bureaux', niveau: 3 },
    { id: 'olivier', nom: 'Olivier', role: 'Comptable', zone: 'bureaux', niveau: 3 },
    { id: 'leila', nom: 'Leïla', role: 'Assistante commerciale', zone: 'bureaux', niveau: 3 },

    { id: 'hugo', nom: 'Hugo', role: 'Conducteur aux Transports Ribelle', zone: 'ribelle', niveau: 4 },
    { id: 'sandrine', nom: 'Sandrine', role: 'Aide-soignante à la clinique des Tilleuls', zone: 'clinique', niveau: 4 },
    { id: 'mehdi', nom: 'Mehdi', role: 'Employé à l’hyper Grandval', zone: 'hyper', niveau: 4 },
    { id: 'paul', nom: 'Paul', role: 'Enseignant au lycée du Belvédère', zone: 'lycee', niveau: 4 },
    { id: 'yvette', nom: 'Yvette', role: 'Retraitée de la métallurgie', zone: 'marche', niveau: 4 }
];

export const REVENDICATIONS = [
    { id: 'salaires', nom: 'Salaires', detail: 'Augmentation générale, pas seulement des primes.', entreprise: true },
    { id: 'temps', nom: 'Temps de travail', detail: 'Travailler moins pour travailler mieux et toutes et tous : cap sur les 32 heures.', entreprise: true },
    { id: 'embauches', nom: 'Embauches', detail: 'CDI pour les précaires, remplacement des départs.', entreprise: true },
    { id: 'conditions', nom: 'Conditions de travail', detail: 'Cadences, sécurité, prévention, respect.', entreprise: true },
    { id: 'egalite', nom: 'Égalité femmes-hommes', detail: 'À travail de valeur égale, salaire égal.', entreprise: true },
    { id: 'retraite', nom: 'Retraite', detail: 'Droit à un départ plus tôt, pénibilité reconnue. Se gagne aussi avec l’interpro.', entreprise: false },
    { id: 'services', nom: 'Services publics', detail: 'École, santé, transports. Se gagne avec toutes et tous.', entreprise: false }
];

export const CONCERNE = {
    salaire: 'salaires', horaires: 'temps', fatigue: 'conditions',
    precarite: 'embauches', harcelement: 'conditions', represailles: null
};

export const SLOGANS = [
    'On lâche rien !',
    'Tous ensemble, tous ensemble, oui !',
    'Public, privé, même combat !',
    'À travail égal, salaire égal !',
    'De l’argent, il y en a, dans les caisses du patronat !',
    'Les salaires, pas les dividendes !',
    'So-so-solidarité !',
    'C’est dans la rue que ça se passe !'
];

export const MOTS = [
    'T’as vu le monde ?',
    'Jamais j’aurais cru venir.',
    'On tient, on tient !',
    'Ma fille est fière.',
    'Cette fois, on est ensemble.',
    'Passe-moi un drapeau.',
    'On vote ce soir en AG.',
    'Même les bureaux sortent !'
];

export const NIVEAUX = [
    null,
    {
        titre: 'L’atelier',
        heure: 'Petit matin',
        texte: 'Personne ne se syndique tout seul dans son coin. Va voir tes collègues de l’atelier, un par un. Écoute avant de parler.',
        repere: 'Le syndicat est la base de toute la CGT : ce sont les syndiqué·es qui y décident.'
    },
    {
        titre: 'La section syndicale',
        heure: 'Matin',
        texte: 'À plusieurs, on crée la section, on propose la carte et on construit les revendications. Plus vous êtes de syndiqué·es, plus vous ferez de voix aux élections du CSE et plus vous saurez mobiliser.',
        repere: 'Depuis la loi du 27 décembre 1968, la section syndicale a sa place reconnue dans l’entreprise. Les délégués du personnel, nés en 1936, sont aujourd’hui fondus dans le CSE.'
    },
    {
        titre: 'Toute l’entreprise',
        heure: 'Après-midi',
        texte: 'Logistique, bureaux, intérim, sous-traitance : tant qu’un service reste à l’écart, la direction s’en sert. L’assemblée générale décide des actions.',
        repere: '1936 : les grèves de juin arrachent les congés payés et la semaine de 40 heures.'
    },
    {
        titre: 'La ville',
        heure: 'Fin de journée',
        texte: 'Sors de la boîte : union locale, union départementale, intersyndicale, puis la manifestation jusqu’à la place de la Mairie.',
        repere: 'La CGT est née à Limoges en 1895. La charte d’Amiens (1906) affirme l’indépendance du syndicat à l’égard des partis.'
    },
    {
        titre: 'Le bras de fer',
        heure: 'Nuit',
        texte: 'La direction ouvre la NAO, la négociation annuelle obligatoire. Le nombre de syndiqué·es, les voix aux élections et la mobilisation pèsent sur la table. Jusqu’où aller ? C’est l’assemblée générale qui tranche.',
        repere: 'La grève est un droit reconnu par la Constitution. Dans le privé, elle ne demande pas de préavis ; les revendications doivent être connues de l’employeur.'
    }
];

export const REPERES = [
    ['1895', 'Fondation de la CGT au congrès de Limoges.'],
    ['1906', 'Charte d’Amiens : le syndicalisme défend les intérêts immédiats et vise la transformation sociale, en toute indépendance.'],
    ['1936', 'Réunification de la CGT, grèves de juin, accords de Matignon : congés payés, 40 heures, délégués du personnel.'],
    ['1945', 'Création de la Sécurité sociale.'],
    ['1968', 'La section syndicale d’entreprise est reconnue par la loi.'],
    ['Aujourd’hui', 'Le CSE réunit les anciennes instances (délégués du personnel, comité d’entreprise, CHSCT) depuis les ordonnances de 2017.']
];

export const ORGANISATION = [
    ['Section syndicale', 'Les syndiqué·es d’un lieu de travail.'],
    ['Syndicat', 'La base de la CGT : il réunit les syndiqué·es et ses sections ; c’est là que se décide l’action.'],
    ['Union locale (UL)', 'Rassemble les syndicats d’une localité : aide, permanences, solidarité.'],
    ['Union départementale (UD)', 'Coordonne et soutient à l’échelle du département.'],
    ['Fédération', 'Rassemble les syndicats d’une même profession ou branche.'],
    ['Confédération', 'La CGT dans son ensemble, au service de tous les salarié·es.']
];
