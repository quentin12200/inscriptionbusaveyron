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

// Ce que raconte un collègue quand Rémi l’écoute, ce que dit le droit, et le coup de main possible.
// Les textes restent valables quel que soit le collègue.
export const HISTOIRES = {
    salaire: {
        recits: ['« J’ai recompté : le mois dernier, douze heures en plus, et pas une ligne sur la fiche de paie. Le chef dit que c’est “l’effort de compétitivité”. »'],
        droit: 'Une heure supplémentaire faite doit être payée, avec une majoration, ou donner un repos. La “compétitivité” n’efface pas la loi.',
        reaction: '« Alors ces heures, ils me les doivent ? Et je ne dois pas être seul dans ce cas… »',
        aide: 'Rémi reprend les fiches de paie avec ce collègue, ligne par ligne, et note les heures qui manquent.'
    },
    horaires: {
        recits: ['« Hier soir, fin à 21 heures. Ce matin, reprise à 6 heures. On m’a prévenu par texto : “pour rester compétitifs”. »'],
        droit: 'Entre deux journées, il faut en principe au moins onze heures de repos d’affilée. Ce n’est pas une faveur de la direction, c’est la loi.',
        reaction: '« Neuf heures, donc ce n’était pas normal ? Ça fait des mois que ça dure ! »',
        aide: 'Rémi note avec ce collègue les horaires des dernières semaines et l’aide à écrire à la direction.'
    },
    fatigue: {
        recits: ['« Sur ma ligne, ils ont enlevé la protection de la presse pour gagner quelques secondes. Je force, je me dépêche, et le soir je ne sens plus mon dos. »'],
        droit: 'L’employeur a l’obligation de protéger la santé et la sécurité des salarié·es. Une cadence ne passe jamais avant ça.',
        reaction: '« Je croyais que c’était à moi de tenir le coup. En fait, c’est à eux de ne pas nous abîmer. »',
        aide: 'Rémi accompagne ce collègue pour signaler le poste dangereux par écrit.'
    },
    precarite: {
        recits: ['« Deux ans que j’enchaîne les contrats sur le même poste. Au moindre mot, on ne me rappelle pas. Pour eux, c’est de la “souplesse”. »'],
        droit: 'Un intérim ou un CDD ne doit pas servir à tenir durablement un poste normal de l’entreprise. Et à poste égal, la rémunération doit être égale.',
        reaction: '« Deux ans sur le même poste… Donc ce poste, il existe bien. Et moi avec. »',
        aide: 'Rémi emmène ce collègue à la permanence de l’union locale pour faire le point sur ses contrats.'
    },
    harcelement: {
        recits: ['« Depuis que j’ai refusé de rester un samedi, le chef ne me lâche plus : les remarques, les pires postes, tous les jours. Je n’en ai parlé à personne. »'],
        droit: 'Le harcèlement moral est interdit. L’employeur doit le prévenir et le faire cesser, et les témoins sont protégés eux aussi.',
        reaction: '« Ce n’est donc pas “dans ma tête”. Et si d’autres parlent avec moi, ils sont protégés ? »',
        aide: 'Rémi reste à côté de ce collègue, l’aide à dater les faits et promet de ne pas le laisser seul face au chef.'
    },
    represailles: {
        recits: ['« J’ai vu ce qui est arrivé au dernier qui a parlé. J’ai un loyer, des enfants. Je me tais, et j’ai honte de me taire. »'],
        droit: 'Sanctionner quelqu’un parce qu’il est syndiqué ou parce qu’il fait grève est interdit. Et personne n’a à déclarer à la direction qu’il est syndiqué.',
        reaction: '« Personne ne m’avait jamais dit ça. La peur, elle marche surtout quand on ne sait pas. »',
        aide: 'Rémi explique à ce collègue ce qui le protège et s’engage à l’accompagner s’il est convoqué.'
    }
};

// Celles et ceux des autres entreprises ont leur propre histoire
export const VOISINS = {
    hugo: { probleme: 'horaires', accroche: '« Chez Ribelle aussi, les tournées débordent. On vous a vus sortir. »', recit: '« Le patron dit que si Korvane plie, il faudra bien qu’il discute aussi. »' },
    sandrine: { probleme: 'fatigue', accroche: '« À la clinique, on court toute la journée avec des effectifs en moins. »', recit: '« Nous, on ne peut pas laisser les patients. Mais on peut venir après le service. »' },
    mehdi: { probleme: 'precarite', accroche: '« À l’hyper, c’est temps partiel imposé et planning au dernier moment. »', recit: '« La “compétitivité”, je connais : moins d’heures payées, plus de travail. »' },
    paul: { probleme: 'fatigue', accroche: '« Au lycée, les classes débordent et les postes manquent. »', recit: '« Les services publics, c’est aussi l’affaire de vos enfants. On marche ensemble ? »' },
    yvette: { probleme: 'salaire', accroche: '« J’ai fait trente ans de métallurgie. Ma pension, je la compte au centime. »', recit: '« Ce qu’on a gagné, on l’a gagné à plusieurs. Vos luttes, ce sont les miennes. »' }
};

export const REPONSES_OUI = [
    '« D’accord, je viens. Mais on reste ensemble, hein. »',
    '« Ça fait trop longtemps que ça dure. Compte sur moi. »',
    '« Dans mon coin, je n’aurais jamais osé. À plusieurs, oui. »'
];

export const REPONSES_NON = {
    direct: ['« Doucement ! Tu ne sais même pas ce que je vis. »', '« Tu veux me faire virer ? Pas comme ça. »'],
    prepare: ['« Je t’entends, et tu n’as pas tort. Laisse-moi réfléchir. »', '« Pas encore. Je veux voir qu’on est assez nombreux. »']
};

// Les freins à l’adhésion, et la réponse qui lève chacun d’eux
export const FREINS = {
    temps: {
        nom: 'le manque de temps',
        argument: '« Personne n’a le temps, moi non plus. On n’a pas tous les mêmes horaires, les élu·es ont des heures de délégation. Tu donnes ce que tu peux, quand tu peux. »'
    },
    peur: {
        nom: 'la peur des ennuis',
        argument: '« La direction n’a pas la liste des syndiqués : tant que tu ne le dis pas, elle ne le sait pas. Et te sanctionner pour ça est interdit. »'
    },
    image: {
        nom: 'l’image du syndicat qui conteste tout',
        argument: '« C’est l’image qu’on voit à la télé. Ici, la CGT c’est nous, entre collègues : faire respecter les droits, obtenir du concret. Juge sur ce qu’on fait. »'
    },
    cout: {
        nom: 'le prix de la cotisation',
        argument: '« C’est 1 % du salaire net. Après crédit d’impôt, pour 1 000 € de salaire, ça revient à environ 3,50 € par mois. Et ça nous rend indépendants. »'
    },
    reflexion: {
        nom: 'une question restée sans réponse',
        argument: '« Bien sûr, prends ton temps. Qu’est-ce qui te pose question ? De quoi tu as besoin pour décider ? »'
    }
};

// Chaque collègue a le sien, dit avec ses mots
export const FREIN_DE = {
    samira: ['temps', '« Avec mes deux enfants à récupérer, je ne sais pas où je caserais des réunions. »'],
    bruno: ['image', '« La CGT, à la télé, ça gueule contre tout. Moi, je ne suis pas comme ça. »'],
    karim: ['reflexion', '« Hum… Il faut que j’y réfléchisse. »'],
    elodie: ['cout', '« Une cotisation tous les mois… Avec ma paie, je compte tout. »'],
    lucas: ['peur', '« Je suis en intérim. Une carte CGT, et ma mission s’arrête vendredi. »'],
    nadia: ['temps', '« Entre mes postes et mon père à aider, je n’ai pas une soirée. »'],
    jeanmarc: ['image', '« Trente ans que j’entends que les syndicats, c’est toujours contre. »'],
    ines: ['cout', '« En apprentissage, je ne gagne déjà pas grand-chose… »'],
    fatou: ['peur', '« Je dépends d’une autre boîte. Je ne veux pas d’histoires. »'],
    thomas: ['reflexion', '« Je ne décide pas sur un coup de tête. Laisse-moi voir. »'],
    aurelie: ['image', '« Moi je veux des résultats, pas des grands discours contre tout. »'],
    said: ['peur', '« Je suis à la sécurité, je croise la direction tous les jours. Je ne veux pas de problèmes. »'],
    marc: ['temps', '« Je suis sur la route toute la journée. Les réunions, c’est impossible. »'],
    julie: ['cout', '« Les fins de mois sont justes, alors une cotisation en plus… »'],
    kevin: ['peur', '« Intérimaire et syndiqué ? Ils ne me reprendront jamais. »'],
    claire: ['image', '« Les ingénieures et la CGT… ce n’est pas trop mon monde, les conflits. »'],
    olivier: ['reflexion', '« Je ne dis pas non. Je ne dis pas oui. »'],
    leila: ['temps', '« J’ai déjà une vie bien remplie, je ne peux pas m’engager à fond. »']
};

export const PRESSIONS = [
    '« Allez, tout le monde la prend. Signe, on verra après. »',
    '« Si tu ne la prends pas, ne viens pas te plaindre après. »'
];

// La question cachée derrière « il faut que je réfléchisse »
export const DOUTES = [
    {
        question: '« Les syndicats, c’est pas surtout de la politique ? »',
        bonne: '« La CGT est indépendante des partis. Ce qu’on revendique ici, ce sont les syndiqués d’ici qui le décident. »',
        moyenne: '« On s’occupe d’abord de la boîte. »',
        mauvaise: '« Tu verras bien une fois dedans. »'
    },
    {
        question: '« Si je prends la carte, je dois faire toutes les grèves ? »',
        bonne: '« Non. La grève reste un choix de chacun. La carte te donne surtout une voix pour décider de ce qu’on fait. »',
        moyenne: '« En général on y va, mais on en discute. »',
        mauvaise: '« Ben oui, c’est le principe. »'
    }
];

// Les compétences gagnées en grandissant : seuil = nombre de syndiqué·es, une fois la section créée
export const COMPETENCES = [
    { id: 'journal', seuil: 5, nom: 'Le journal de la section', effet: 'Des tracts qui parlent du concret : chaque tractage mobilise bien plus.' },
    { id: 'formation', seuil: 10, nom: 'La formation syndicale', effet: 'Des camarades formés lèvent mieux les freins : les adhésions montent plus vite.' },
    { id: 'referents', seuil: 20, nom: 'Des référent·es dans chaque service', effet: 'Les collègues viennent plus nombreux d’eux-mêmes.' },
    { id: 'syndicat', seuil: 35, nom: 'Le syndicat CGT Korvane', effet: 'La section devient un syndicat, la base de la CGT : confiance en hausse et collectes plus fortes.' },
    { id: 'commission', seuil: 50, nom: 'La commission revendicative', effet: 'Des dossiers préparés : la direction lâche davantage à la NAO.' }
];

// L’histoire de Rémi, avant que la partie commence
export const PROLOGUE = [
    {
        titre: 'Korvane Industries, Valmerande',
        texte: 'Rémi est opérateur à l’atelier de montage depuis huit ans. Il aime son métier : des pompes qui sortent de ses mains et qui tourneront des années.\n\nIl y a un an, un groupe financier a racheté l’entreprise. Depuis, un mot revient à toutes les réunions : « compétitivité ».',
        suivant: 'Et puis ?'
    },
    {
        titre: 'Ce que Rémi a vu',
        texte: 'Il n’a rien cherché. C’était là, sous ses yeux.',
        lignes: [
            { nom: 'La paie', texte: 'des heures supplémentaires faites, et pas payées.' },
            { nom: 'La pause', texte: 'sautée les jours de rush, même après six heures de travail.' },
            { nom: 'La presse n° 3', texte: 'une protection démontée pour gagner quelques secondes.' },
            { nom: 'Lucas', texte: 'intérimaire depuis deux ans sur le même poste.' }
        ],
        sousTexte: 'Le droit est écrit. Ici, il passe après l’argent et la compétitivité.',
        suivant: 'Rémi ne peut plus faire semblant'
    },
    {
        titre: 'Seul devant le chef',
        texte: 'Rémi va voir son responsable, sa fiche de paie à la main. La réponse tient en une phrase : « Si ça ne te plaît pas, il y en a qui attendent ta place. »\n\nCe soir-là, Rémi comprend une chose : seul, on peut avoir raison et perdre quand même.',
        suivant: 'Où aller ?'
    },
    {
        titre: 'La porte de l’union locale',
        texte: 'Rémi pousse la porte de l’union locale CGT. Josiane, une camarade, l’écoute une heure avant de parler.\n\n« Un droit qu’on ne fait pas vivre à plusieurs reste sur le papier. Ici, personne ne se battra à ta place. Mais tu ne te battras plus seul. »\n\nRémi prend sa carte.',
        sousTexte: 'Syndiqués à la CGT chez Korvane : 1. Tout reste à construire.',
        suivant: 'Et maintenant ?'
    },
    {
        titre: 'La méthode, selon Josiane',
        texte: 'Avant qu’il reparte, Josiane lui donne trois repères.',
        lignes: [
            { nom: '1. Écouter', texte: '« Toi, s’il y a une chose que tu voudrais changer au travail ? » Partir de ce que vit la personne. La seule experte de son travail, c’est elle.' },
            { nom: '2. Renseigner', texte: 'Dire ce que prévoit le droit, sur son problème à elle. Et montrer qu’elle n’est pas seule à le vivre.' },
            { nom: '3. Proposer', texte: 'Proposer vraiment l’adhésion. Trouver ce qui retient : le temps, la peur, le prix, l’image… et répondre à ça, pas à autre chose.' }
        ],
        sousTexte: '« On ne vient pas faire à la place des gens : on s’organise avec eux. Et on ne force jamais. »',
        suivant: 'Retourner à l’atelier'
    }
];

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
        texte: 'Le lendemain, à la prise de poste. Personne ne se syndique tout seul dans son coin : va voir tes collègues un par un. Écoute, explique ce que dit le droit, puis propose d’agir et de prendre la carte.',
        repere: 'Le syndicat est la base de toute la CGT : ce sont les syndiqué·es qui y décident.'
    },
    {
        titre: 'La section syndicale',
        heure: 'Matin',
        texte: 'Rémi n’est plus seul : à la pause, l’atelier parle. À plusieurs, on crée la section, on propose la carte et on construit les revendications. Plus vous êtes de syndiqué·es, plus vous ferez de voix aux élections du CSE et plus vous saurez mobiliser. Créer la section débloque aussi une nouvelle compétence : la caisse de grève. Et plus vous grossissez, plus d’autres compétences s’ouvrent.',
        repere: 'Depuis la loi du 27 décembre 1968, la section syndicale a sa place reconnue dans l’entreprise. Les délégués du personnel, nés en 1936, sont aujourd’hui fondus dans le CSE.'
    },
    {
        titre: 'Toute l’entreprise',
        heure: 'Après-midi',
        texte: 'Le bruit a fait le tour de l’usine. Logistique, bureaux, intérim, sous-traitance : tant qu’un service reste à l’écart, la direction s’en sert. L’assemblée générale décide des actions.',
        repere: '1936 : les grèves de juin arrachent les congés payés et la semaine de 40 heures.'
    },
    {
        titre: 'La ville',
        heure: 'Fin de journée',
        texte: 'Ce que Korvane fait, d’autres le font ailleurs dans Valmerande. Sors de la boîte : union locale, union départementale, intersyndicale, puis la manifestation jusqu’à la place de la Mairie.',
        repere: 'La CGT est née à Limoges en 1895. La charte d’Amiens (1906) affirme l’indépendance du syndicat à l’égard des partis.'
    },
    {
        titre: 'Le bras de fer',
        heure: 'Nuit',
        texte: 'La direction, qui ne voulait rien entendre, ouvre la NAO, la négociation annuelle obligatoire. Le nombre de syndiqué·es, les voix aux élections et la mobilisation pèsent sur la table. Jusqu’où aller ? C’est l’assemblée générale qui tranche.',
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
