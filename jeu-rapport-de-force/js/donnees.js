// Textes et contenus du jeu « Rapport de force ».
// L'entreprise (Korvane Industries), la ville (Valmerande) et les personnages sont fictifs.

export const ENTREPRISE = 'Korvane Industries';
export const VILLE = 'Valmerande';
export const EFFECTIF = 500;

export const PROBLEMES = {
    salaire: { nom: 'Salaire' },
    horaires: { nom: 'Horaires' },
    fatigue: { nom: 'Santé au travail' },
    precarite: { nom: 'Contrat précaire' },
    harcelement: { nom: 'Harcèlement' },
    represailles: { nom: 'Peur des représailles' }
};

// Celles et ceux des autres entreprises ont leur propre histoire
export const VOISINS = {
    hugo: { probleme: 'horaires', accroche: '« Chez Ribelle aussi, les tournées débordent. On vous a vus sortir. »', recit: '« Le patron dit que si Korvane plie, il faudra bien qu’il discute aussi. »', oui: '« D’accord. J’en parle au dépôt, et on vient à plusieurs. »' },
    sandrine: { probleme: 'fatigue', accroche: '« À la clinique, on court toute la journée avec des effectifs en moins. »', recit: '« Nous, on ne peut pas laisser les patients. Mais on peut venir après le service. »', oui: '« Je viendrai après mon repos. Et pas toute seule. »' },
    mehdi: { probleme: 'precarite', accroche: '« À l’hyper, c’est temps partiel imposé et planning au dernier moment. »', recit: '« La “compétitivité”, je connais : moins d’heures payées, plus de travail. »', oui: '« Je viens. Je préviens ceux de la mise en rayon. »' },
    paul: { probleme: 'fatigue', accroche: '« Au lycée, les classes débordent et les postes manquent. »', recit: '« Les services publics, c’est aussi l’affaire de vos enfants. On marche ensemble ? »', oui: '« Soit. Je mets un mot en salle des profs. »' },
    yvette: { probleme: 'salaire', accroche: '« J’ai fait trente ans de métallurgie. Ma pension, je la compte au centime. »', recit: '« Ce qu’on a gagné, on l’a gagné à plusieurs. Vos luttes, ce sont les miennes. »', oui: '« Évidemment. Et j’amène mon carnet d’adresses. »' }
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

// Quand un frein en cache un autre : ce qui s’ajoute, pour ceux de la première liste
// (les suivants ont déjà leurs « indice »)
export const AUSSI = {
    temps: '« Et puis je n’ai déjà pas une soirée à moi. »',
    peur: '« Et puis, si ça se sait là-haut… »',
    cout: '« Et puis une cotisation, en ce moment, ça compte. »',
    image: '« Et puis la CGT, on la voit surtout quand ça chauffe. »',
    politique: '« Et puis je n’ai pas envie qu’on me dise pour qui voter. »',
    greve: '« Et puis, avec une carte, on doit faire toutes les grèves, non ? »',
    resignation: '« Et puis, franchement, qu’est-ce que ça changera ? »'
};

// Les freins à l’adhésion. « devine » : la question fermée ; « argument » : la réponse qui le lève
export const FREINS = {
    temps: {
        nom: 'le manque de temps',
        devine: '« C’est une question de temps ? »',
        argument: '« Personne n’a le temps, moi non plus. On n’a pas tous les mêmes horaires, les élu·es ont des heures de délégation. Tu donnes ce que tu peux, quand tu peux. »'
    },
    peur: {
        nom: 'la peur des ennuis',
        devine: '« Tu as peur pour ta place ? »',
        argument: '« La direction n’a pas la liste des syndiqués : tant que tu ne le dis pas, elle ne le sait pas. Et te sanctionner pour ça est interdit. »'
    },
    cout: {
        nom: 'le prix de la cotisation',
        devine: '« C’est le prix de la cotisation ? »',
        argument: '« C’est 1 % du salaire net. Après crédit d’impôt, pour 1 000 € de salaire, ça revient à environ 3,40 € par mois. Et ça nous rend indépendants. »'
    },
    image: {
        nom: 'l’image du syndicat qui conteste tout',
        devine: '« C’est l’image de la CGT qui te gêne ? »',
        argument: '« À la télé, on ne voit que les conflits. Ici, au quotidien, c’est faire respecter la paie, les horaires, la sécurité, et aussi proposer, négocier, gagner du neuf. Juge sur ce qu’on fait. »'
    },
    politique: {
        nom: 'la crainte d’un syndicat politique',
        devine: '« Tu trouves ça trop politique ? »',
        argument: '« La CGT est indépendante des partis. Ce qu’on revendique chez Korvane, ce sont les syndiqués de Korvane qui le décident. »'
    },
    greve: {
        nom: 'la peur d’être obligé de faire grève',
        devine: '« C’est la grève qui t’inquiète ? »',
        argument: '« La carte n’oblige à aucune grève : ça reste ton choix, à chaque fois. Elle te donne surtout une voix pour décider. »'
    },
    resignation: {
        nom: 'le sentiment que rien ne changera',
        devine: '« Tu penses que ça ne sert à rien ? »',
        argument: '« Dans son coin, personne ne fait rien bouger. Les droits qu’on a, des gens les ont gagnés à plusieurs. On commence par du concret, chez nous. »'
    },

    // Les freins qui suivent sont tirés au sort à chaque partie : « indice » et « hesite »
    // sont donc écrits pour aller à plusieurs personnes. « qui » limite à celles que ça concerne
    precaire: {
        nom: 'le sentiment que la carte n’est pas pour les précaires',
        qui: ['lucas', 'kevin', 'ines'],
        devine: '« C’est à cause de ton contrat ? »',
        argument: '« On se syndique quel que soit son contrat, et la carte te suit d’une entreprise à l’autre. C’est justement quand on est précaire qu’on a besoin de ne pas être seul. »',
        hesite: ['« Moi, la carte… je ne suis pas sûr d’être concerné. »'],
        indice: ['« Dans six mois je serai peut-être ailleurs. Un syndicat d’ici, pour quelqu’un de passage… »']
    },
    cadre: {
        nom: 'l’idée que la CGT, c’est seulement pour les ouvriers',
        qui: ['claire', 'olivier', 'leila', 'elodie', 'karim', 'thomas'],
        devine: '« Tu penses que ce n’est que pour l’atelier ? »',
        argument: '« La CGT syndique aussi les techniciens et les cadres, avec son organisation pour eux, l’Ugict. Tu défends ton métier, avec les tiens, et avec les autres. »',
        hesite: ['« Je ne suis pas sûr d’avoir ma place là-dedans. »'],
        indice: ['« Les drapeaux, les parkas… Dans mon poste, les problèmes ne ressemblent pas à ceux de l’atelier. »']
    },
    delegation: {
        nom: 'l’idée que les élu·es suffisent',
        devine: '« Tu comptes sur les autres ? »',
        argument: '« Les élu·es n’ont que la force qu’on leur donne : les cartes et les voix. Sans toi derrière, à la table, ils pèsent moins. »',
        hesite: ['« Vous faites très bien le travail sans moi. »', '« Je vote pour vous, c’est déjà ça, non ? »'],
        indice: ['« De toute façon, s’il y a un accord, j’en profiterai comme tout le monde. »', '« Vous avez des élus, ils sont là pour ça. Qu’est-ce qu’une carte de plus changerait ? »']
    },
    experience: {
        nom: 'une mauvaise expérience passée',
        sauf: ['ines', 'lucas'],
        devine: '« Tu as été déçu d’un syndicat ? »',
        argument: '« Ça arrive, et tu as raison d’en parler. Ici les comptes sont ouverts et les décisions se prennent entre syndiqués : ta voix compte pour corriger ce qui ne va pas. »',
        hesite: ['« J’ai déjà donné. »', '« Les cartes, j’ai connu. »'],
        indice: ['« Dans ma boîte d’avant, on m’a fait signer, puis je n’ai plus jamais revu personne. »', '« Le jour où j’ai eu besoin, le délégué était aux abonnés absents. »']
    },
    competence: {
        nom: 'le sentiment de ne pas être à la hauteur',
        devine: '« Tu as peur de ne pas savoir faire ? »',
        argument: '« Personne ne naît militant. Tu connais ton travail mieux que quiconque, et la formation syndicale est là pour le reste. »',
        hesite: ['« Je ne suis pas la bonne personne pour ça. »'],
        indice: ['« Vous parlez d’accords, d’articles de loi… Moi, dès qu’il faut parler devant trois personnes, je perds mes mots. »', '« Je n’ai jamais rien compris à ces histoires de négociation. Je ferais tache. »']
    },
    engagement: {
        nom: 'la crainte de devoir prendre des responsabilités',
        devine: '« Tu as peur qu’on t’en demande trop ? »',
        argument: '« La carte ne donne aucun mandat. Chacun choisit sa place : venir aux réunions, donner un avis, ou davantage. Jamais sans ton accord. »',
        hesite: ['« Je vois très bien comment ça finit. »'],
        indice: ['« On commence par la carte, et six mois après on se retrouve élu, trésorier et colleur d’affiches. »', '« À l’association du quartier, j’ai dit oui une fois. Depuis, je fais tout. »']
    },
    entourage: {
        nom: 'le regard des proches',
        devine: '« Chez toi, ça passerait mal ? »',
        argument: '« C’est ta liberté, et ta carte ne regarde que toi. Et si tu veux en parler chez toi, parle de ce qu’on défend : la paie, les horaires, la santé. »',
        hesite: ['« C’est plus compliqué que ça pour moi. »'],
        indice: ['« À la maison, dès qu’on dit “syndicat”, ça finit en dispute à table. »', '« Mon père répète que ceux qui se font remarquer le paient toujours. Je n’ai pas envie de l’entendre. »']
    },
    carriere: {
        nom: 'la crainte pour son évolution',
        sauf: ['lucas', 'kevin'],
        devine: '« Tu penses à ta promotion ? »',
        argument: '« La loi interdit à l’employeur de tenir compte de l’activité syndicale pour l’avancement ou le salaire. Et si ça arrivait, on a les moyens de le faire constater, ensemble. »',
        hesite: ['« Ce n’est pas le bon moment pour moi. »'],
        indice: ['« On m’a parlé d’un poste de chef d’équipe l’an prochain. Alors les étiquettes… »', '« Mon entretien annuel est dans un mois. Je préfère ne pas me faire remarquer. »']
    },
    // En deux temps, comme dans la formation : ici « pourquoi se syndiquer ? », quel que soit le
    // syndicat ; « pourquoi à la CGT ? » est la question d’après (RELANCES)
    concurrence: {
        nom: 'l’hésitation entre les syndicats',
        devine: '« Tu hésites avec un autre syndicat ? »',
        argument: '« D’abord, se syndiquer, peu importe où : à plusieurs on pèse, tu n’es plus dans ton coin, on fait respecter les droits et on en gagne. »',
        hesite: ['« Il n’y a pas que vous, hein. »'],
        indice: ['« Les autres aussi m’ont donné un tract. Ils disent tous qu’ils défendent les salariés. Comment je sais ? »', '« Syndicat ou syndicat, c’est pareil, non ? Vous dites tous la même chose. »']
    },
    individuel: {
        nom: 'l’envie de se débrouiller seul',
        sauf: ['lucas'],
        devine: '« Tu préfères régler ça seul ? »',
        argument: '« Seul devant le chef, il peut te dire non et passer à autre chose. Les augmentations pour tout le monde et les droits durables, ça se gagne à plusieurs. »',
        hesite: ['« Je préfère faire à ma façon. »'],
        indice: ['« Jusqu’ici, quand je veux quelque chose, je vais voir le chef, on s’arrange entre nous. »', '« J’ai toujours su me défendre. Les affaires des autres, c’est les affaires des autres. »']
    },
    jamais: {
        nom: 'le fait qu’on ne lui ait jamais demandé',
        devine: '« On ne t’a jamais demandé ? »',
        argument: '« C’est vrai, et c’est à nous de le faire. Alors je te le demande : tu veux en être ? »',
        hesite: ['« Ah. Je ne m’attendais pas à ça. »'],
        indice: ['« La carte ? En vrai, personne ne m’a jamais posé la question. »', '« Je pensais que vous choisissiez vos gens. On ne m’a jamais rien proposé. »']
    },
    absents: {
        nom: 'le sentiment qu’on ne voit jamais la CGT',
        devine: '« Tu ne nous vois pas assez ? »',
        argument: '« Tu as raison de le dire. Avec toi, la CGT sera aussi dans ton service. »',
        hesite: ['« Faudrait déjà qu’on se croise. »'],
        indice: ['« Votre syndicat, dans mon coin, on ne le voit jamais. »', '« La CGT, chez nous, c’est une vieille affiche sur un panneau. Personne ne passe. »']
    },
    connaitre: {
        nom: 'l’envie de connaître avant de s’engager',
        devine: '« Tu veux d’abord voir qui on est ? »',
        argument: '« Normal. Viens à une réunion, pose tes questions. Tu décides après. »',
        hesite: ['« Je ne signe rien comme ça. »'],
        indice: ['« Je veux savoir où je mets les pieds. Je ne vous connais pas. »', '« La CGT, j’en entends parler. Mais dedans, ça marche comment ? Qui fait quoi, qui décide ? »']
    },
    soutien: {
        nom: 'l’idée qu’aider sans carte suffit',
        devine: '« Tu aides déjà, ça te suffit ? »',
        argument: '« Merci, ça compte vraiment. Avec la carte, tu ne fais plus seulement que suivre : tu décides. »',
        hesite: ['« Je vous donne déjà un coup de main, non ? »'],
        indice: ['« Quand il y a une manif, je viens. Quand il y a un loto, je prends des tickets. La carte, pour quoi faire de plus ? »', '« La pétition, je l’ai signée. La collecte, j’ai mis ma pièce. Je soutiens, à ma façon. »']
    },
    irrealiste: {
        nom: 'l’impression que les revendications sont impossibles',
        devine: '« Ça te paraît impossible ? »',
        argument: '« La Sécu, les congés payés : il a fallu les conquérir, à plusieurs. Et notre cahier part de vos besoins. »',
        hesite: ['« Faut pas rêver, hein. »'],
        indice: ['« Tout ce que vous demandez, la boîte ne le donnera jamais. »', '« Des augmentations, des embauches… Avec les chiffres qu’on nous montre, c’est croire au Père Noël. »']
    },
    loin: {
        nom: 'le sentiment que la CGT est loin de ses préoccupations',
        devine: '« On ne parle pas de ta vie à toi ? »',
        argument: '« Raconte-moi ta semaine. Nos revendications doivent partir de là. »',
        hesite: ['« Tout ça, ça me paraît loin. »'],
        indice: ['« Les grandes annonces à la télé, d’accord. Mais ce qui me prend la tête, à moi, personne n’en parle. »', '« Vos sujets, ce ne sont pas les miens. »']
    },
    plustard: {
        nom: 'l’envie de remettre à plus tard',
        devine: '« Tu préfères attendre ? »',
        argument: '« C’est toi qui choisis, on peut attendre. Mais qu’est-ce qui te manque pour décider ? »',
        hesite: ['« Oui, peut-être… un de ces jours. »'],
        indice: ['« Je suis d’accord avec vous, hein. Mais plus tard. »', '« Reparle-m’en après l’été. Là, je ne le sens pas encore. »']
    },
    titulaire: {
        nom: 'l’idée qu’en CDI on ne risque rien',
        sauf: ['lucas', 'kevin', 'ines'],
        devine: '« Tu te sens à l’abri ? »',
        argument: '« Le CDI protège, c’est vrai. Mais il ne te garantit ni augmentation ni bonnes conditions de travail. »',
        hesite: ['« Moi, ça va, je n’ai pas à me plaindre. »'],
        indice: ['« Je suis en CDI, je fais mon boulot, je ne risque rien. Le syndicat, c’est quand on est en danger. »', '« J’ai un CDI. Les soucis, c’est plutôt pour les contrats courts, non ? »']
    }
};

// Des freins voisins : la réponse de l’un passerait pour juste face à l’autre, on ne la
// propose donc jamais à côté
const PROCHES = [
    'absents experience', 'absents jamais', 'absents loin', 'absents cadre',
    'soutien delegation', 'plustard temps', 'loin image', 'loin cadre',
    'temps engagement', 'engagement competence', 'peur carriere', 'peur entourage',
    'resignation irrealiste', 'resignation individuel', 'resignation image',
    'irrealiste individuel', 'irrealiste image',
    'individuel delegation', 'individuel titulaire',
    'connaitre plustard', 'connaitre experience', 'connaitre concurrence',
    'concurrence individuel', 'concurrence resignation', 'concurrence delegation',
    'concurrence irrealiste', 'concurrence image'
];
// « Pourquoi se syndiquer ? » n’est jamais tout à fait à côté : ce n’est jamais une fausse piste
export const tropProches = (vrai, autre) => autre === 'concurrence'
    || PROCHES.includes(`${vrai} ${autre}`) || PROCHES.includes(`${autre} ${vrai}`);

// Les compétences gagnées en grandissant : seuil = nombre de syndiqué·es, une fois la section créée
export const COMPETENCES = [
    { id: 'journal', seuil: 5, nom: 'Le journal de la section', effet: 'Des tracts qui parlent du concret : chaque tractage mobilise bien plus.' },
    { id: 'formation', seuil: 10, nom: 'Le plan de formation de la section', effet: 'Deux fois plus de places à chaque session de formation.' },
    { id: 'referents', seuil: 15, nom: 'Des référent·es dans chaque service', effet: 'Les collègues viennent plus nombreux d’eux-mêmes.' },
    // Celui-là ne tombe pas tout seul : il se décide en assemblée (menu Actions)
    { id: 'syndicat', seuil: 20, manuelle: true, nom: 'Le syndicat CGT Korvane (métallurgie)', effet: 'À créer ensemble : confiance en hausse, collectes et rapport de force plus forts.' },
    { id: 'commission', seuil: 50, nom: 'La commission revendicative', effet: 'Des dossiers préparés : la direction lâche davantage à la NAO.' }
];

// Le parcours de formation syndicale CGT, dans l’ordre où on le suit
export const FORMATIONS = {
    decouvrir: { nom: 'Découvrir la CGT', pour: 'pour tou·tes les salarié·es', duree: '2 heures', effet: 'Des cartes suivent' },
    impliquer: { nom: 'S’impliquer dans la CGT', pour: 'pour chaque syndiqué·e, dès l’adhésion', duree: '1 journée', effet: 'Campagnes et élections plus fortes' },
    participer: { nom: 'Participer à la vie de la CGT', pour: 'pour prendre des responsabilités', duree: 'plusieurs jours', effet: 'Collecte meilleure, moins de départs' },
    mandat: { nom: 'Formation au mandat', pour: 'pour les élu·es du CSE', duree: 'plusieurs jours', effet: 'Plus de poids à la NAO' }
};

// L’histoire de Rémi, avant que la partie commence
export const PROLOGUE = [
    {
        titre: 'Korvane Industries, Valmerande',
        texte: 'Rémi est opérateur à l’atelier de montage depuis huit ans. Il aime son métier : des pompes qui sortent de ses mains et qui tourneront des années.\n\nKorvane emploie 500 personnes. Il y a un an, un groupe financier a racheté l’entreprise. Depuis, un mot revient à toutes les réunions : « compétitivité ».',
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
        titre: 'Découvrir la CGT',
        texte: 'La semaine suivante, Josiane inscrit Rémi à la première formation. Deux heures pour comprendre d’où vient la richesse que son travail produit, qui la garde, et pourquoi on se syndique. La suite s’appelle un parcours.',
        lignes: [
            { nom: '1. Découvrir', texte: 'la CGT : pour tou·tes les salarié·es.' },
            { nom: '2. S’impliquer', texte: 'dans la CGT : pour chaque syndiqué·e, dès l’adhésion.' },
            { nom: '3. Participer', texte: 'à la vie de la CGT : pour prendre des responsabilités.' },
            { nom: 'Au mandat', texte: 'une formation pour les élu·es, comme au CSE.' }
        ],
        sousTexte: '« Une carte, c’est le début. On ne laisse personne se débrouiller seul avec. »',
        suivant: 'Et dans l’atelier, on fait comment ?'
    },
    {
        titre: 'La méthode, selon Josiane',
        texte: 'Avant qu’il reparte, Josiane lui donne trois repères.',
        lignes: [
            { nom: '1. Écouter', texte: '« Toi, s’il y a une chose que tu voudrais changer au travail ? » Partir de ce que vit la personne. La seule experte de son travail, c’est elle.' },
            { nom: '2. Renseigner', texte: 'Dire ce que prévoit le droit, sur son problème à elle. Et montrer qu’elle n’est pas seule à le vivre.' },
            { nom: '3. Proposer', texte: 'Proposer vraiment l’adhésion. Si ça hésite, demander pourquoi, sans deviner à sa place. Puis répondre à ça, pas à autre chose.' }
        ],
        sousTexte: '« On ne vient pas faire à la place des gens : on s’organise avec eux. Et on ne force jamais. »',
        suivant: 'Retourner à l’atelier'
    }
];

// Collègues et personnes à convaincre. zone = où ils attendent dans le monde.
export const PERSONNES = [
    { id: 'samira', nom: 'Samira', role: 'Opératrice de montage', zone: 'atelier', niveau: 1 },
    { id: 'bruno', nom: 'Bruno', role: 'Soudeur', zone: 'atelier', niveau: 1 },
    { id: 'karim', nom: 'Karim', role: 'Régleur', zone: 'atelier', niveau: 1 },
    { id: 'elodie', nom: 'Élodie', role: 'Contrôleuse qualité', zone: 'atelier', niveau: 1 },
    { id: 'lucas', nom: 'Lucas', role: 'Intérimaire', zone: 'atelier', niveau: 1, probleme: 'precarite' },
    { id: 'nadia', nom: 'Nadia', role: 'Peintre industrielle', zone: 'atelier', niveau: 1 },
    { id: 'jeanmarc', nom: 'Jean-Marc', role: 'Cariste', zone: 'atelier', niveau: 1, relais: 'Son chariot traverse tous les services.' },
    { id: 'ines', nom: 'Inès', role: 'Apprentie', zone: 'atelier', niveau: 1 },

    { id: 'fatou', nom: 'Fatou', role: 'Agente de nettoyage (sous-traitance)', zone: 'cour', niveau: 2, relais: 'Le ménage passe partout : ateliers, bureaux, vestiaires.' },
    { id: 'thomas', nom: 'Thomas', role: 'Technicien de maintenance', zone: 'cour', niveau: 2 },
    { id: 'aurelie', nom: 'Aurélie', role: 'Magasinière', zone: 'cour', niveau: 2 },
    { id: 'said', nom: 'Saïd', role: 'Agent de sécurité', zone: 'cour', niveau: 2, relais: 'Au portail matin et soir, toute l’entreprise passe devant lui.' },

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

// Le refrain de Rémi : lui d’abord, puis les syndiqué·es et le cortège
export const REFRAIN = 'On fait tout ça pour gagner';

export const SLOGANS = [
    `${REFRAIN} !`,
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
    `${REFRAIN}.`,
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

// Article L4121-2 du Code du travail : les neuf principes généraux de prévention
export const PRINCIPES = [
    'Éviter les risques',
    'Évaluer les risques qui ne peuvent pas être évités',
    'Combattre les risques à la source',
    'Adapter le travail à l’homme (postes, équipements, méthodes), notamment pour limiter le travail monotone et cadencé',
    'Tenir compte de l’état d’évolution de la technique',
    'Remplacer ce qui est dangereux par ce qui ne l’est pas ou l’est moins',
    'Planifier la prévention : technique, organisation et conditions de travail, relations sociales, harcèlement moral et sexuel et agissements sexistes compris',
    'Faire passer la protection collective avant la protection individuelle',
    'Donner les instructions appropriées aux travailleurs'
];

// La tournée sécurité : où aller, ce qu'on y voit, ce qu'on demande
export const DANGERS = [
    { id: 'presse', nom: 'La presse n° 3', x: -40, z: 76, principe: 8,
      constat: 'Le carter de protection a été démonté pour gagner quelques secondes par pièce.',
      bon: 'Remonter le carter : la protection collective passe d’abord',
      faux: ['Distribuer des gants aux opérateurs', 'Afficher « Attention aux mains »'] },
    { id: 'soudure', nom: 'La cabine de soudure', x: -17, z: 74.5, principe: 3,
      constat: 'L’aspiration est en panne. Les fumées restent dans la cabine.',
      bon: 'Réparer l’aspiration : traiter les fumées là où elles naissent',
      faux: ['Donner des masques en papier', 'Ouvrir la porte quand il fait beau'] },
    { id: 'chariots', nom: 'L’allée des chariots', x: 32, z: 80.5, principe: 1,
      constat: 'Piétons et chariot élévateur se croisent au milieu de l’entrepôt.',
      bon: 'Séparer les circulations pour supprimer le croisement',
      faux: ['Demander aux piétons de faire attention', 'Faire klaxonner plus fort'] },
    { id: 'cadence', nom: 'La préparation de commandes', x: 37.6, z: 87.6, principe: 2,
      constat: '140 colis par heure affichés au-dessus du convoyeur. Personne n’a mesuré ce que ça fait aux dos et aux épaules.',
      bon: 'Évaluer la charge et l’inscrire au document unique, avec un plan d’action',
      faux: ['Une prime pour les plus rapides', 'Des étirements avant la prise de poste, et rien d’autre'] },
    { id: 'magasin', nom: 'Le magasin', x: 9.5, z: 63.5, principe: 4,
      constat: 'Le transpalette électrique est en panne depuis mars. Les caisses de 25 kg se portent à la main.',
      bon: 'Réparer le transpalette et revoir l’organisation : le travail s’adapte aux personnes',
      faux: ['Une affiche « Pliez les genoux »', 'Faire les caisses plus vite pour en finir'] },
    { id: 'menage', nom: 'Le chariot de ménage', x: -17, z: 55.5, principe: 6,
      constat: 'Un décapant très agressif, versé à la main, pour aller plus vite.',
      bon: 'Le remplacer par un produit moins dangereux',
      faux: ['Ne l’utiliser que le soir', 'Changer de personne chaque semaine'] },
    { id: 'bureaux', nom: 'Devant les bureaux', x: 43, z: 53, principe: 7,
      constat: 'Des remarques sexistes répétées à l’étage. « C’est pour rire », dit un responsable.',
      bon: 'Un plan de prévention qui inclut le harcèlement et les agissements sexistes',
      faux: ['Conseiller de ne pas le prendre mal', 'Attendre qu’une plainte soit déposée'] }
];

export const AUTRES_SYNDICATS = ['les Transports Ribelle', 'la clinique des Tilleuls', 'l’hyper Grandval', 'le lycée du Belvédère', 'les retraité·es'];

// Ce que les syndiqué·es viennent demander, en plus des promesses déjà faites
export const DEMANDES = [
    { id: 'planning', texte: '« Mon planning de la semaine prochaine a changé hier soir. Ils ont le droit ? »',
      oui: 'Vérifier ensemble l’accord et le délai de prévenance, puis l’écrire à la direction', non: 'Répondre que c’est comme ça partout',
      relance: ['« Et si le chef refuse de revenir dessus ? »', 'Y retourner à deux, l’accord sous le bras, et saisir les élu·es', 'Dire qu’on ne pourra rien faire de plus'],
      suite: 'Le délai de prévenance est rappelé par écrit. Le planning est revu.' },
    { id: 'paie', texte: '« Il manque des heures sur ma fiche de paie. Tu peux regarder avec moi ? »',
      oui: 'Comparer avec les relevés d’heures et demander la régularisation', non: 'Envoyer voir les ressources humaines, sans accompagnement',
      relance: ['« Et si la direction dit que c’est moi qui me trompe ? »', 'Garder les relevés et demander une réponse écrite ; il reste le conseil de prud’hommes', 'Conseiller de laisser tomber'],
      suite: 'Les heures sont retrouvées. Ça se raconte à la pause.' },
    { id: 'reunion', texte: '« On ne se voit jamais entre syndiqué·es. On pourrait se réunir ? »',
      oui: 'Fixer une date et préparer l’ordre du jour ensemble', non: 'Remettre à après les actions',
      suite: 'La réunion a lieu. Chacun·e repart en sachant où on en est.', infos: 90 },
    { id: 'formation', texte: '« J’aimerais comprendre mes droits. Il y a une formation ? »',
      oui: 'Déposer une demande pour « S’impliquer dans la CGT »', non: 'Conseiller de chercher sur internet',
      suite: 'La demande est déposée. Un·e syndiqué·e de plus formé·e.', formation: 'impliquer' },
    { id: 'collegue', texte: '« Quelqu’un de mon service est à bout. Tu peux passer ? »',
      oui: 'Y aller à deux, écouter, et alerter les élu·es si besoin', non: 'Dire que ce n’est pas le rôle du syndicat',
      relance: ['« Et si la personne ne veut pas qu’on en parle ? »', 'Respecter, rester à ses côtés, et ne rien faire sans son accord', 'En parler au chef quand même'],
      suite: 'La personne n’est plus seule. Son service l’a vu.', gens: 2 },
    { id: 'cotisation', texte: '« Ma cotisation, elle sert à quoi exactement ? »',
      oui: 'Montrer comment elle se répartit et ce qu’elle finance ici', non: 'Dire que c’est compliqué',
      suite: 'C’est clair : la cotisation, c’est l’indépendance du syndicat.' },
    { id: 'parole', texte: '« Je voudrais dire un mot à la prochaine assemblée, mais je n’ose pas. »',
      oui: 'Préparer son intervention avec la personne', non: 'Proposer de parler à sa place',
      relance: ['« Et si on me coupe au milieu ? »', 'La présidence de séance garantit la parole : chacun est écouté jusqu’au bout', 'Lui dire de parler plus fort que les autres'],
      suite: 'La voix tremble un peu, puis la salle applaudit.' },
    { id: 'tract', texte: '« Dans les tracts, on ne parle jamais de notre service. »',
      oui: 'Proposer d’en écrire un passage ensemble', non: 'Répondre que le bureau s’en occupe',
      suite: 'Le prochain tract parle de son service. Il est lu.' },
    { id: 'f-decouvrir', texte: '« Quelqu’un de mon équipe n’est pas syndiqué mais voudrait comprendre la CGT. Il y a quelque chose ? »',
      oui: 'Proposer « Découvrir la CGT » et y aller ensemble', non: 'Dire qu’on en parlera quand la carte sera prise',
      suite: 'Deux heures autour d’une table, et beaucoup de questions.', formation: 'decouvrir' },
    { id: 'f-participer', texte: '« J’ai suivi “S’impliquer”. J’aimerais prendre des responsabilités, c’est quoi la suite ? »',
      oui: 'Inscrire à « Participer à la vie de la CGT »', non: 'Répondre que le bureau est au complet',
      suite: 'La demande est déposée. La relève se prépare.', formation: 'participer' },
    { id: 'f-mandat', texte: '« Je viens d’être élu·e au CSE et je ne sais pas par où commencer. Il y a une formation ? »',
      oui: 'Demander la formation au mandat', non: 'Conseiller de regarder faire les autres',
      suite: 'La demande est déposée. Au prochain CSE, les questions seront préparées.', formation: 'mandat' }
];

// Prénoms des camarades qu’on ne croise pas dans les ateliers : la section grandit au-delà des visages connus
export const PRENOMS = ['Aline', 'Farid', 'Julie', 'Marc', 'Sonia', 'Yannick', 'Chloé', 'Denis', 'Amel', 'Pierre', 'Léa', 'Hamid', 'Nathalie', 'Cédric', 'Rosa', 'Bastien', 'Gwen', 'Idriss', 'Manon', 'Serge'];

// La relance : la bonne réponse ne suffit pas toujours, la personne revient avec une question
export const RELANCES = {
    temps: ['Et les réunions, c’est le soir ? Moi, le soir, je ne peux pas.', 'On les cale là où les gens peuvent : à la pause, au changement d’équipe. Et un mot suffit quand tu ne viens pas.', 'Une fois de temps en temps, tu peux bien faire un effort.', 'Ne t’inquiète pas, tu n’auras jamais à venir.'],
    peur: ['Et si quelqu’un le dit au chef ?', 'Entre syndiqués, on ne donne pas les noms. Et toute mesure contre toi pour ça est interdite : on monterait le dossier ensemble.', 'Personne n’osera, crois-moi.', 'Tant pis, il faut avoir du courage.'],
    cout: ['Et si un mois je suis juste ?', 'On en parle avec la trésorerie, sans gêne : la cotisation suit ton salaire, et une partie revient en crédit d’impôt.', 'C’est le prix de quelques cafés, tu trouveras bien.', 'Tu paieras quand tu y penseras.'],
    image: ['Et quand la CGT dit non à tout, au national, tu défends ?', 'On peut en débattre, et tu as le droit de ne pas être d’accord. Ici, juge sur ce qu’on propose : le cahier.', 'La CGT a toujours raison.', 'Le national, on s’en fiche complètement.'],
    politique: ['Et on ne va pas me dire pour qui voter ?', 'Non. Ton vote est à toi. La carte engage à défendre les salariés, pas un parti.', 'On te donnera quelques conseils.', 'Tu verras vite qu’il n’y a qu’un bon choix.'],
    greve: ['Et si les autres débrayent et pas moi, on me regardera de travers ?', 'Chacun décide selon ce qu’il peut. On ne juge pas une fiche de paie, et il y a d’autres façons d’aider.', 'Franchement, un peu.', 'On n’aura sûrement jamais besoin de débrayer.'],
    resignation: ['Et si on perd, encore ?', 'Alors on aura appris, et on repartira plus nombreux. Commençons par une chose précise qu’on peut obtenir ici.', 'Avec moi, on ne perdra pas.', 'Si tu penses comme ça, c’est sûr qu’on perdra.'],
    precaire: ['Et si mon contrat s’arrête le mois prochain ?', 'Ta carte continue. On te met en lien avec l’union locale, et on regarde ce que tu peux faire valoir avant de partir.', 'Avec la carte, tu seras embauché.', 'Alors attends d’être en CDI.'],
    cadre: ['Et à l’atelier, on ne va pas me prendre pour quelqu’un de la direction ?', 'On part de ton travail et du leur : charge, horaires, reconnaissance. Les intérêts se rejoignent plus qu’on ne croit.', 'Tu n’auras qu’à te faire discret.', 'Oui, au début, mais ça passe.'],
    delegation: ['Concrètement, ma carte, elle change quoi à la table ?', 'La direction compte les cartes et les voix : elle ne traite pas pareil une section nombreuse. Et tu dis ce qu’on y porte.', 'Rien tout de suite, c’est pour le principe.', 'Elle paie surtout les affiches.'],
    experience: ['Et si ça recommence, qu’on m’oublie une fois la carte prise ?', 'Tu le dis à la réunion des syndiqués : c’est à nous de rendre des comptes. Et on se fixe tout de suite un point dans un mois.', 'Moi, je ne t’oublierai jamais.', 'Ici c’est différent, point.'],
    competence: ['Et si on me pose une question et que je ne sais pas ?', 'Tu réponds « je me renseigne ». On cherche ensemble, et la formation est là. Personne ne sait tout.', 'Tu dis quelque chose au hasard, ça passera.', 'On ne te demandera jamais rien.'],
    engagement: ['Et quand le bureau cherchera du monde, on viendra me voir ?', 'Peut-être qu’on te le proposera. Tu dis oui ou non, et un non ne change rien à ta place.', 'Une petite responsabilité, ça ne se refuse pas.', 'Jamais, on a tout le monde qu’il faut.'],
    entourage: ['Et si chez moi ils l’apprennent quand même ?', 'Tu pourras raconter ce que vous avez obtenu à plusieurs : ça parle plus qu’un sigle. Et le choix reste le tien.', 'Tu n’as qu’à mentir.', 'Ils finiront bien par se taire.'],
    carriere: ['Et si la promotion passe quand même à quelqu’un d’autre ?', 'On demandera les critères et on comparera. Une différence liée à la carte, c’est de la discrimination, et ça se prouve à plusieurs.', 'Ça n’arrivera pas, je te le garantis.', 'Une promotion, ce n’est pas si important.'],
    concurrence: ['Et pourquoi la CGT, alors ?', 'Prends ce qui te coince au boulot : on part de là, tu décides avec nous, on propose, on négocie, et on se mobilise si on le choisit.', 'Les autres signent tout ce qu’on leur met sous le nez.', 'Parce que nous, c’est le syndicalisme de classe et de masse.'],
    individuel: ['Moi, mon chef m’a déjà accordé des choses.', 'Tant mieux. Et le jour où il change, ou dit non ? Un accord écrit engage l’employeur, pour toi aussi : un chef ne le retire pas d’un mot.', 'Il t’a bien eu, alors.', 'Continue comme ça, alors.'],
    jamais: ['Et pourquoi maintenant ?', 'Parce qu’il y a du concret en cours, et qu’il nous manque ton avis.', 'Il nous faut des cotisations.', 'Signe d’abord, on verra après.'],
    absents: ['Et après aujourd’hui, vous reviendrez ?', 'On fixe le jour ensemble. Et si je manque, tu me demandes des comptes.', 'On est débordé·es, tu sais.', 'Tout est sur le panneau, tu n’as qu’à le lire.'],
    connaitre: ['Et chez vous, qui décide ?', 'Les syndiqué·es : on s’informe, chacun dit librement ce qu’il pense, et c’est nous qui décidons.', 'Le national décide, nous on applique.', 'Les élu·es s’en occupent, ils savent.'],
    soutien: ['Et avec la carte, ça change quoi ?', 'Tu as ta voix dans les décisions, tu peux te former, et ta cotisation garde le syndicat indépendant.', 'C’est surtout symbolique.', 'Sans la carte, ton coup de main ne vaut rien.'],
    irrealiste: ['Et s’ils disent que les caisses sont vides ?', 'On fait demander les chiffres au CSE, on les regarde, et on décide ensemble de ce qu’on porte.', 'Ils mentent toujours, de toute façon.', 'Alors on demandera moins dès le départ.'],
    loin: ['Et si mon souci ne concerne que moi ?', 'On demande autour de toi. Et même si ça ne touche que toi, on t’accompagne.', 'Il y a plus grave, tu sais.', 'Attends le prochain congrès, on en parlera.'],
    plustard: ['Et après, vous allez me relancer ?', 'Oui, à la date que tu choisis. Et la réponse restera la tienne.', 'C’est maintenant ou jamais.', 'Non, fais signe un de ces jours.'],
    titulaire: ['Alors ma carte, elle servirait à qui ?', 'À toi et à toute l’équipe, précaires compris.', 'Aux autres. Fais un geste pour eux.', 'Tu verras bien au prochain plan de suppressions de postes.']
};

// Le plan de l'entreprise. « x, z » : où aller dans le monde ; « plan » : sa case sur la carte dessinée
export const ZONES = [
    { id: 'gardiennage', court: 'Gardiennage', nom: 'Gardiennage et accueil', effectif: 12, x: 8, z: 29, plan: [112, 6, 86, 40],
      sujet: '« Douze heures seul à la guérite, la nuit et le week-end. Et tout le monde passe devant moi sans s’arrêter. »',
      bon: 'Passer à la relève et regarder ensemble le travail isolé', faux: ['Laisser un tract sur le comptoir et repartir', 'Promettre une prime à la prochaine négociation'],
      relance: ['« Je ne peux pas quitter mon poste pour vos réunions. »', 'La réunion vient à toi : quelques minutes à la relève, et un compte rendu à chaque fois', 'Ce n’est pas grave, on te racontera un jour'] },
    { id: 'maintenance', court: 'Maintenance', nom: 'Maintenance et magasin', effectif: 60, x: -30, z: 50, plan: [6, 58, 100, 62],
      sujet: '« On nous appelle à toute heure pour dépanner, et personne ne sait plus qui est d’astreinte. »',
      bon: 'Rassembler les plannings et les comparer avec l’accord', faux: ['Dire que dépanner, c’est le métier', 'Leur demander d’abord de prendre leur carte'],
      relance: ['« Si je parle, on me collera les pires interventions. »', 'On porte la demande à plusieurs, les élu·es la présentent : pas ton nom seul', 'C’est un risque à prendre'] },
    { id: 'nettoyage', court: 'Nettoyage', nom: 'Nettoyage (sous-traitance)', effectif: 18, x: -14, z: 46, plan: [116, 58, 74, 62],
      sujet: '« On arrive à 5 h, on repart à 8 h. Personne ne nous dit bonjour, et on n’est même pas Korvane. »',
      bon: 'Venir à 5 h, écouter, et voir avec l’union locale comment agir ensemble', faux: ['Répondre qu’on ne s’occupe que des salarié·es de Korvane', 'Envoyer un mail à leur encadrement'],
      relance: ['« Et mon employeur, ce n’est pas le vôtre. »', 'La sécurité sur ce site concerne tous ceux qui y travaillent : on la porte ensemble', 'Alors on ne pourra rien faire'] },
    { id: 'bureaux', court: 'Bureaux', nom: 'Bureaux et méthodes', effectif: 110, x: 37, z: 56, plan: [200, 58, 94, 62],
      sujet: '« La CGT, on croyait que c’était pour l’atelier. Nous, ce sont les soirées qui passent en mails. »',
      bon: 'Parler de la charge, du temps de travail et du droit à la déconnexion', faux: ['Distribuer le même tract que pour la ligne', 'Leur reprocher de ne jamais débrayer'],
      relance: ['« Je ne me vois pas manifester avec un gilet. »', 'Personne ne vous le demande : on commence par un questionnaire anonyme sur la charge', 'Il faudra bien, pourtant'] },
    { id: 'nuit', court: 'Nuit', nom: 'Équipe de nuit', effectif: 60, x: -42, z: 94, plan: [6, 132, 72, 92],
      sujet: '« La nuit, on ne voit jamais personne. Les réunions, les tracts, tout est pour le jour. »',
      bon: 'Venir à leur prise de poste et fixer une réunion à leurs horaires', faux: ['Leur dire de passer au local en journée', 'Laisser une pile de tracts en salle de pause'],
      relance: ['« Une fois, et après vous disparaissez ? »', 'On désigne ensemble un relais de nuit, et on revient à date fixe', 'On essaiera de repasser'] },
    { id: 'montage', court: 'Montage', nom: 'Atelier de montage', effectif: 150, x: -28, z: 84, plan: [88, 132, 102, 92],
      sujet: '« Les cadences ont encore monté sur la ligne. On n’a même plus le temps de souffler. »',
      bon: 'Noter les cadences poste par poste, avec elles et eux, pour les porter au CSE', faux: ['Conseiller de ralentir sans rien dire', 'Promettre que ça changera après les élections'],
      relance: ['« Le chef dira que tout est dans les normes. »', 'On arrivera avec les relevés, et le CSE pourra faire examiner les conditions de travail', 'Alors il faudra le croire'] },
    { id: 'logistique', court: 'Entrepôt', nom: 'Entrepôt et quais', effectif: 90, x: 33, z: 84, plan: [200, 132, 94, 92],
      sujet: '« On porte, on court, et on gèle quand le quai reste ouvert. »',
      bon: 'Relever les charges et les températures avec l’équipe', faux: ['Dire que la logistique a toujours été comme ça', 'Leur demander d’attendre la négociation'],
      relance: ['« Et les intérimaires, ils comptent ? »', 'Oui : mêmes risques, mêmes protections, et la carte leur est ouverte', 'On verra quand ils seront embauchés'] }
];

// Dans quel service travaille chaque personne
export const zoneDe = (p) => p.id === 'fatou' ? 'nettoyage' : p.id === 'said' ? 'gardiennage'
    : ({ atelier: 'montage', cour: 'maintenance', logistique: 'logistique', bureaux: 'bureaux' })[p.zone] || null;

// Ce que les syndiqué·es proposent en assemblée. « zone » : d'où vient l'idée
export const PROPOSITIONS = [
    { id: 'permanence', zone: 'nuit', titre: 'Une permanence à la prise de poste de nuit',
      pitch: '« Qu’on nous voie, à nos heures, et à date fixe. »', fait: 'La permanence tient sa première soirée. La nuit n’est plus oubliée.', effet: { confiance: 4 }, infos: true },
    { id: 'journal', zone: 'montage', titre: 'Un journal du syndicat, écrit par les syndiqué·es',
      pitch: '« Chaque service raconte ce qu’il vit, avec ses mots. »', fait: 'Le premier numéro circule d’un poste à l’autre. On s’y reconnaît.', effet: { confiance: 3, opinion: 3 }, infos: true },
    { id: 'questionnaire', zone: 'bureaux', titre: 'Un questionnaire sur la charge de travail',
      pitch: '« Anonyme, et les résultats reviennent à tout le monde. »', fait: 'Les réponses affluent. Le sujet n’est plus une affaire privée.', effet: { confiance: 3, interne: 8 }, cartes: 3 },
    { id: 'egalite', zone: 'logistique', titre: 'Un collectif pour l’égalité entre les femmes et les hommes',
      pitch: '« Salaires, promotions, vestiaires : on regarde poste par poste. »', fait: 'Le collectif compare les situations et prépare des demandes précises.', effet: { confiance: 4, opinion: 3 } },
    { id: 'accueil', zone: 'maintenance', titre: 'Accueillir chaque nouvel·le syndiqué·e et proposer une formation',
      pitch: '« Une carte et puis plus rien, c’est comme ça qu’on perd du monde. »', fait: 'Chaque nouveau a un parrain ou une marraine, et une date de formation.', effet: { confiance: 3 }, cartes: 2, forme: true },
    { id: 'repas', zone: 'nettoyage', titre: 'Un repas partagé ouvert à tous les métiers du site',
      pitch: '« Se parler avant d’avoir un problème. »', fait: 'Des gens qui se croisaient sans se voir restent à table. La caisse de solidarité se remplit.', effet: { confiance: 4, caisse: 300 } },
    { id: 'isole', zone: 'gardiennage', titre: 'Recenser les situations de travail isolé',
      pitch: '« Si je tombe à trois heures du matin, qui le sait ? »', fait: 'La liste est portée au CSE. La direction doit répondre.', effet: { confiance: 3, opinion: 2, pression: -2 } },
    { id: 'comptes', zone: 'montage', titre: 'Présenter les comptes et à quoi sert la cotisation',
      pitch: '« C’est notre argent : on veut le voir et en décider. »', fait: 'Les comptes sont lus et discutés. La confiance se voit.', effet: { confiance: 4, caisse: 150 }, cartes: 2 }
];

// La messagerie : l’union locale accompagne les premiers pas, l’union départementale prend aussi
// sa part quand le syndicat existe. « adherents » compte Rémi
export const COURRIERS = [
    { id: 'premier', de: 'Union locale CGT', objet: 'Bravo pour ton premier syndiqué !', quand: (p) => p.adherents >= 2,
        texte: 'Une carte de plus : tu n’es plus seul·e.\n\nUn·e syndiqué·e n’est pas un client. C’est quelqu’un qui propose, agit et décide avec toi : associe-le dès maintenant.\n\nLa porte de l’union locale est ouverte.' },
    { id: 'cinq', de: 'Union locale CGT', objet: 'Cinq : vous êtes une équipe', quand: (p) => p.adherents >= 5,
        texte: 'Réunissez-vous et partagez-vous les tâches : personne ne doit tout porter.\n\nSi ce n’est pas fait, créez la section. Et pensez à la formation syndicale.' },
    { id: 'dix', de: 'Union locale CGT', objet: 'Dix : regardez où vous n’êtes pas', quand: (p) => p.adherents >= 10,
        texte: 'Ouvrez le plan : dans quels services n’avez-vous encore personne ? C’est là qu’il faut aller.\n\nPour les élections du CSE, il faudra des candidat·es partout.' },
    { id: 'vingt', de: 'Union locale CGT', objet: 'Et si vous créiez votre syndicat ?', quand: (p) => p.adherents >= 20 && !p.faits.syndicat,
        texte: 'À vingt, la question se pose. Ce n’est ni à moi ni à toi d’y répondre : mettez-la à l’ordre du jour d’une assemblée des syndiqué·es.\n\nSi elle le décide, on vous accompagne pour les statuts, avec l’union départementale et la fédération.' },
    { id: 'syndicat', de: 'Union départementale CGT', objet: 'Bienvenue au syndicat CGT Korvane', quand: (p) => !!p.faits.syndicat,
        texte: 'Votre syndicat est né, décidé par ses syndiqué·es.\n\nLes prochains chantiers : faire vivre le bureau, organiser la politique financière, tenir vos assemblées. Appelez-nous quand vous en avez besoin.' },
    { id: 'cinquante', de: 'Union départementale CGT', objet: 'Votre syndicat grandit', quand: (p) => !!p.faits.syndicat && p.adherents >= 50,
        texte: 'Pensez aux sections par service, pour que chacun·e ait un endroit où parler de son travail.\n\nEt préparez des camarades à prendre la relève.' }
];
