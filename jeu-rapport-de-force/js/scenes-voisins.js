// Les scènes des voisins : celles et ceux des autres entreprises de la ville.
// Rien à leur faire signer ici : on parle de ce qu'ils vivent, et de venir ensemble.

import { scene } from './scenes-autres.js';

export const VOISINS_SCENES = {
    hugo: scene({
        pause: 3,
        lieu: 'Au quai des Transports Ribelle, le moteur qui tourne',
        caractere: 'Bavard, toujours entre deux livraisons',
        ouvre: '« Vous avez fait du bruit, chez Korvane. Moi, ma {tournee|tournée}, elle finit quand elle finit. »',
        retour: {
            bien: '« J’ai noté chaque soir la fin de ma {tournee|tournée}. Ça fait peur à voir. »',
            mal: '« La dernière fois, tu avais tout compris avant que j’ouvre la bouche. Ma {tournee|tournée}, je la connais. »'
        },
        sonnerie: { dit: '« Le camion est chargé. Faut que je roule. »', proposer: 'Au marché samedi, avec des gars de chez toi ?', partir: 'Bonne route.' },
        tiers: {
            dit: '📱 Son téléphone sonne : le dispatch. « Un point de plus sur la tournée, évidemment. »',
            choix: [
                { id: 'note', dis: 'Garde une trace de ce rajout.', o: 1, note: 'Faire de chaque rajout une preuve.' },
                { id: 'attends', dis: 'Réponds, je t’attends.', o: 1, note: 'Lui laisser faire son travail.' },
                { id: 'refuse', dis: 'Envoie-les balader, pour une fois.', o: -2, note: 'Le pousser à la faute.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'tournee', dis: 'Elle finit quand, en vrai ?', o: 1, marque: 'ecoute', note: 'Demander comment ça se passe pour lui.', rep: '« Hier, {vingt|vingt heures}. Payé comme si j’avais fini à dix-sept. »', vers: 'recit' },
            { id: 'vous', dis: 'Et chez Ribelle, vous en parlez entre vous ?', o: 1, marque: 'ecoute', note: 'S’intéresser à son collectif à lui.', rep: '« Au dépôt, à voix basse. On finit tous après {vingt|vingt heures}, et personne ne compte. »', vers: 'recit' },
            { id: 'nous', dis: 'Chez nous c’est bien pire, tu n’imagines pas.', o: -1, note: 'Faire un concours de malheurs.', rep: '« Ah. Alors garde-le, ton malheur. »', vers: 'repart' },
            { id: 'soutien', dis: 'On a besoin de monde. Tu nous soutiens ?', o: -1, note: 'Demander avant de s’intéresser à lui.', rep: '« Moi aussi j’ai besoin de monde. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'Tu as raison, je parlais de nous. Et ta tournée à toi ?', o: 1, marque: 'ecoute', note: 'Revenir à ce qu’il vit.', rep: '« Elle finit à {vingt|vingt heures}. Payée jusqu’à dix-sept. »', vers: 'recit' },
        recit: [
            { id: 'heures', mot: 'vingt', dis: 'Les heures d’après, tu les notes quelque part ?', o: 1, note: 'Partir des faits qu’il peut prouver.', rep: '« Nulle part. Le {patron|patron} dit que si Korvane plie, il faudra bien qu’il discute aussi. »', vers: 'agir' },
            { id: 'droit', dis: 'Toute heure travaillée se compte et se paie. Note ton début et ta fin, chaque jour.', o: 1, marque: 'explique', note: 'Le droit, avec un geste simple.', rep: '« Ça, je peux. Mon {patron|patron} va moins aimer : il surveille déjà ce qui se passe chez vous. »', vers: 'agir' },
            { id: 'inspection', dis: 'Envoie tout de suite ton patron aux prud’hommes, tout seul.', o: -1, note: 'Le lancer seul avant qu’il soit prêt.', rep: '« Tout seul contre le {patron|patron}. Tu me vois ? »', vers: 'agir' },
            { id: 'famille', dis: 'Et chez toi, ça donne quoi, ces soirées ?', o: 1, note: 'Voir toute sa vie, pas que la paie.', rep: '« Ma fille dort quand je rentre. Et le {patron|patron}, lui, il dîne chez lui. »', vers: 'agir' }
        ],
        agir: [
            { id: 'patron', mot: 'patron', dis: 'S’il a peur que Korvane plie, c’est que nos affaires sont liées.', o: 1, note: 'Montrer l’intérêt commun.', rep: '« Liées… Alors quand vous gagnez, on a un pied dans la porte. »', vers: 'fin' },
            { id: 'aider', dis: 'L’union locale reçoit les gens des transports. Je te passe le contact.', o: 1, marque: 'aide', note: 'Le relier à ceux qui connaissent son métier.', rep: '« Des gens qui connaissent les tournées ? Je prends. »', vers: 'fin' },
            { id: 'nousdabord', dis: 'Aide-nous à gagner, on verra pour toi après.', o: -2, note: 'La solidarité n’est pas à sens unique.', rep: '« Après. On connaît, après. »', vers: 'fin' }
        ],
        propose: ['Viens manifester avec nous.', 'Passe au moins voir le cortège.', 'Vous viendriez à plusieurs de chez Ribelle ?', 'Ramène les gars du dépôt, vos heures sur la banderole ?']
    }),

    sandrine: scene({
        elle: true, pause: 3,
        lieu: 'Devant la clinique des Tilleuls, en sortant de nuit',
        caractere: 'Épuisée, mais précise',
        ouvre: '« Cette nuit on était {deux|deux} pour tout l’étage. Je n’ai pas eu le temps de {parler|parler à un seul patient}. »',
        retour: {
            bien: '« J’ai écrit, pour les nuits à {deux|deux}. Avec trois collègues. »',
            mal: '« Je sors de nuit. Si c’est encore pour me réciter un tract, je vais dormir. Hier on était {deux|deux}. »'
        },
        sonnerie: { dit: '« Mon bus. Et je dors debout. »', proposer: 'Samedi, après ton repos, avec des collègues ?', partir: 'Va dormir.' },
        tiers: {
            dit: '📱 Un message du service : « Tu peux revenir ce soir ? » Elle ferme les yeux.',
            choix: [
                { id: 'repos', dis: 'Prends le temps : tu as le droit de te reposer avant de répondre.', o: 1, note: 'Protéger son repos.' },
                { id: 'quoi', dis: 'Ça t’arrive souvent ?', o: 1, note: 'Mesurer avec elle ce qu’on lui demande.' },
                { id: 'non', dis: 'Dis non, sinon tu ne t’en sortiras jamais.', o: -1, note: 'Lui faire la leçon sur ses collègues.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'parler', dis: 'C’est ça qui te pèse le plus, ne pas avoir le temps de leur parler ?', o: 1, marque: 'ecoute', note: 'Entendre le métier qu’on l’empêche de faire.', rep: '« Oui. Je fais des {actes|actes}, plus des soins. Et je rentre avec la honte. »', vers: 'recit' },
            { id: 'deux', mot: 'deux', dis: 'Deux, au lieu de combien ?', o: 1, marque: 'ecoute', note: 'Faire préciser ce qui manque.', rep: '« Quatre. Alors on enchaîne des {actes|actes}, et le reste on le laisse. »', vers: 'recit' },
            { id: 'courage', dis: 'Vous faites un métier formidable.', o: -1, note: 'Les bravos ne remplacent pas des bras.', rep: '« On nous a assez applaudies. »', vers: 'repart' },
            { id: 'nuit', dis: 'Elle s’est passée comment, cette nuit ?', o: 0, marque: 'ecoute', note: 'La laisser raconter.', rep: '« Des sonnettes, des {actes|actes}, et une chute à quatre heures. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Pardon. Qu’est-ce qui manque, la nuit, dans ton service ?', o: 1, marque: 'ecoute', note: 'Passer des compliments à ce qui manque.', rep: '« Deux personnes. Sans elles on ne fait que des {actes|actes}. »', vers: 'recit' },
        recit: [
            { id: 'ecrit', mot: 'actes', dis: 'Ces nuits à deux, elles sont écrites quelque part ?', o: 1, note: 'Ce qui n’est pas écrit n’existe pas pour la direction.', rep: '« Nulle part. On compense, alors sur le papier tout va bien. Et les {patients|patients}, on ne peut pas les laisser. »', vers: 'agir' },
            { id: 'droit', dis: 'La direction doit protéger votre santé. Des effectifs qui manquent, ça se signale par écrit, aux élu·es aussi.', o: 1, marque: 'explique', note: 'Une obligation, et un premier pas possible.', rep: '« Par écrit. Ça nous couvre, et les {patients|patients} avec. »', vers: 'agir' },
            { id: 'greve', dis: 'Arrêtez tout une nuit, ils comprendront.', o: -2, note: 'Ignorer les patients, c’est ignorer son métier.', rep: '« Tu laisserais ta mère sans personne ? Les {patients|patients} sont là. »', vers: 'agir' },
            { id: 'toi', dis: 'Et toi, tu tiens comment ?', o: 1, note: 'Se soucier d’elle.', rep: '« Mal. Mais je ne lâcherai pas les {patients|patients}. »', vers: 'agir' }
        ],
        agir: [
            { id: 'service', mot: 'patients', dis: 'Venir après le service, et dire que c’est pour eux aussi : ça, c’est possible ?', o: 1, note: 'Une action qui respecte son métier.', rep: '« Après le service, oui. Personne ne reste seul dans sa chambre. »', vers: 'fin' },
            { id: 'aider', dis: 'On t’aide à rédiger le signalement, avec celles qui veulent le signer.', o: 1, marque: 'aide', note: 'Ne pas la laisser écrire seule.', rep: '« À plusieurs, il y aura des noms. Oui. »', vers: 'fin' },
            { id: 'seule', dis: 'Va voir la direction, tu sauras les convaincre.', o: -1, note: 'La renvoyer seule au front.', rep: '« J’y suis allée. On m’a parlé d’organisation. »', vers: 'fin' }
        ],
        propose: ['Viens à la manifestation.', 'Passe au moins après ton service.', 'Vous viendriez à quelques-unes ?', 'Toute l’équipe de nuit, avec votre banderole ?']
    }),

    mehdi: scene({
        pause: 3,
        lieu: 'À la réserve de l’hyper Grandval, entre deux palettes',
        caractere: 'Débrouillard, et il se méfie des grands discours',
        ouvre: '« Mon {planning|planning} tombe le samedi pour le lundi. Vingt-deux heures par semaine, {choisies|“choisies”}, il paraît. »',
        retour: {
            bien: '« J’ai gardé les photos de chaque {planning|planning}. Comme tu disais. »',
            mal: '« Toi, tu as un vrai contrat. Moi, j’attends mon {planning|planning}. »'
        },
        sonnerie: { dit: '« Fin de pause. Le rayon ne va pas se remplir. »', proposer: 'Dimanche au local, avec d’autres de l’hyper ?', partir: 'Je te laisse bosser.' },
        tiers: {
            dit: '📢 « Mehdi, un renfort en caisse ! » Il n’a pas fini sa pause.',
            choix: [
                { id: 'pause', dis: 'Ta pause, tu la prends quand, alors ?', o: 1, note: 'Remarquer ce qu’on lui prend au passage.' },
                { id: 'vas', dis: 'Vas-y, je repasse au fond.', o: 0, note: 'Ne pas le mettre en difficulté.', marque: 'aide' },
                { id: 'reste', dis: 'Laisse-les attendre, on discute.', o: -2, note: 'Risquer sa place à sa place.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'planning', dis: 'Le samedi pour le lundi ? Comment tu t’organises ?', o: 1, marque: 'ecoute', note: 'Entendre ce que ça fait à sa vie.', rep: '« Je ne m’organise pas. Pas de deuxième {boulot|boulot} possible, pas de cours, rien. »', vers: 'recit' },
            { id: 'choisies', mot: 'choisies', dis: 'Choisies par qui ?', o: 1, marque: 'ecoute', note: 'Relever le mot qui ne colle pas.', rep: '« Pas par moi. J’ai demandé un temps plein. J’ai cherché un autre {boulot|boulot} à côté. »', vers: 'recit' },
            { id: 'etudiant', dis: 'C’est pas mal, pour un job étudiant.', o: -2, note: 'Décider à sa place de ce qu’est sa vie.', rep: '« J’ai vingt-neuf ans et un loyer. »', vers: 'repart' },
            { id: 'ouvert', dis: 'Qu’est-ce que tu changerais en premier ?', o: 0, marque: 'ecoute', note: 'Lui laisser choisir le sujet.', rep: '« Savoir quand je travaille. Pour trouver un deuxième {boulot|boulot}. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'J’ai parlé trop vite. C’est quoi, ta semaine ?', o: 1, marque: 'ecoute', note: 'Reconnaître son erreur et demander.', rep: '« Une surprise. Impossible de prendre un autre {boulot|boulot}. »', vers: 'recit' },
        recit: [
            { id: 'delai', dis: 'À temps partiel, un changement de planning s’annonce à l’avance : sept jours ouvrés, et jamais moins de trois même avec un accord.', o: 1, marque: 'explique', note: 'Une règle précise, qui le concerne.', rep: '« Du samedi au lundi, on est loin du compte. On est {toute|toute la mise en rayon} dans ce cas. »', vers: 'agir' },
            { id: 'preuves', mot: 'boulot', dis: 'Les plannings qui t’empêchent d’avoir un autre boulot, tu les gardes ?', o: 1, note: 'Constituer des preuves avec lui.', rep: '« Je peux les photographier. Toute l’{toute|équipe de mise en rayon} aussi. »', vers: 'agir' },
            { id: 'patron', dis: 'Refuse le planning, ils n’ont pas le droit.', o: -1, note: 'L’exposer sans avoir vérifié avec lui.', rep: '« Et le mois prochain j’ai dix-huit heures. {toute|Toute l’équipe} le sait. »', vers: 'agir' },
            { id: 'competitivite', dis: 'Chez Korvane aussi on parle de “compétitivité”. Ça te dit quelque chose ?', o: 1, note: 'Relier deux entreprises sans confondre.', rep: '« Moins d’heures payées, plus de travail. {toute|Toute l’équipe} connaît. »', vers: 'agir' }
        ],
        agir: [
            { id: 'equipe', mot: 'toute', dis: 'Si vous êtes toute l’équipe dans ce cas, qui d’autre en parlerait ?', o: 1, note: 'Lui faire chercher ses alliés.', rep: '« Deux ou trois qui n’ont pas peur. Je vois lesquels. »', vers: 'fin' },
            { id: 'aider', dis: 'On regarde ton contrat et tes plannings à la permanence de l’union locale ?', o: 1, marque: 'aide', note: 'Lui donner un lieu où vérifier.', rep: '« Avec les photos. Là, ça devient sérieux. »', vers: 'fin' },
            { id: 'promesse', dis: 'Viens, et tu l’auras, ton temps plein.', o: -2, note: 'Promettre ce que personne ne peut garantir.', rep: '« Des promesses, on m’en fait à chaque inventaire. »', vers: 'fin' }
        ],
        propose: ['Rejoins-nous, on se bouge.', 'Viens au moins voir.', 'Tu viendrais avec deux ou trois de l’hyper ?', 'Ton équipe et toi, dans le cortège ?']
    }),

    paul: scene({
        pause: 4,
        lieu: 'À la grille du lycée du Belvédère, les copies sous le bras',
        caractere: 'Prudent : il a vu des mouvements retomber',
        ouvre: '« {trentesix|Trente-six} élèves par classe, un poste jamais remplacé. Et on nous demande d’{innover|innover}. »',
        retour: {
            bien: '« On en a parlé en salle des profs. Les {trentesix|trente-six}, ils ont fait le tour. »',
            mal: '« Les leçons, c’est mon métier. J’ai {trentesix|trente-six} copies qui m’attendent. »'
        },
        sonnerie: { dit: 'La sonnerie. « J’ai les secondes. »', proposer: 'Samedi, avec les collègues et les parents qui veulent ?', partir: 'Bon cours.' },
        debut: [
            { id: 'ecouter', mot: 'trentesix', dis: 'À trente-six, qu’est-ce que tu n’arrives plus à faire ?', o: 1, marque: 'ecoute', note: 'Parler du travail qu’il veut bien faire.', rep: '« Voir celui qui décroche. Il y a des {eleves|gamins} que je perds sans m’en apercevoir. »', vers: 'recit' },
            { id: 'innover', mot: 'innover', dis: 'Innover avec quoi ?', o: 1, marque: 'ecoute', note: 'Prendre au mot la consigne.', rep: '« Avec rien. Pendant ce temps, des {eleves|gamins} décrochent au fond. »', vers: 'recit' },
            { id: 'vacances', dis: 'Vous, au moins, vous avez les vacances.', o: -2, note: 'Reprendre le cliché contre lui.', rep: '« Merci. Celle-là, on ne me l’avait pas faite depuis hier. »', vers: 'repart' },
            { id: 'comment', dis: 'Comment ça se passe, pour vous, cette année ?', o: 0, marque: 'ecoute', note: 'Lui demander son année.', rep: '« On tient. Mais des {eleves|gamins} le paient. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Elle était facile, je la retire. Qu’est-ce que ça change pour tes élèves ?', o: 1, marque: 'ecoute', note: 'Retirer le cliché et revenir à son métier.', rep: '« Des {eleves|gamins} qu’on ne rattrape plus. »', vers: 'recit' },
        recit: [
            { id: 'enfants', mot: 'eleves', dis: 'Ces gamins, ce sont aussi les enfants de chez Korvane. Les parents le savent ?', o: 1, note: 'L’école concerne toute la ville.', rep: '« Pas vraiment. Les parents et nous, on se croise à peine. Et les {mouvements|mouvements}, j’en ai vu s’éteindre. »', vers: 'agir' },
            { id: 'public', dis: 'Un service public, ça tient avec des postes. Et les postes, ça se gagne en pesant ensemble.', o: 1, marque: 'explique', note: 'Relier sa classe à un choix collectif.', rep: '« Ensemble, oui. J’ai connu des {mouvements|mouvements} où l’on s’est retrouvés à cinq. »', vers: 'agir' },
            { id: 'mollesse', dis: 'Si les profs se bougeaient un peu, vous auriez vos postes.', o: -2, note: 'Accuser ceux qu’on veut rallier.', rep: '« On s’est bougés. C’est même pour ça que je me méfie des {mouvements|mouvements}. »', vers: 'agir' },
            { id: 'poste', dis: 'Ce poste vide, depuis quand ?', o: 1, note: 'Partir d’un fait que chacun comprend.', rep: '« La rentrée. J’ai vu des {mouvements|mouvements} pour moins que ça. »', vers: 'agir' }
        ],
        agir: [
            { id: 'vus', mot: 'mouvements', dis: 'Ceux que tu as vus s’éteindre, qu’est-ce qui leur a manqué ?', o: 1, note: 'Apprendre de son expérience.', rep: '« Des gens d’ailleurs. On était entre profs. Avec les parents, l’usine… ce serait autre chose. »', vers: 'fin' },
            { id: 'aider', dis: 'On distribue un mot aux parents qui travaillent chez Korvane, écrit avec vous.', o: 1, marque: 'aide', note: 'Offrir un relais qu’il n’a pas.', rep: '« Ça, personne ne nous l’avait proposé. »', vers: 'fin' },
            { id: 'sur', dis: 'Cette fois on gagne, c’est sûr.', o: -1, note: 'Balayer son doute au lieu d’y répondre.', rep: '« C’est ce qu’on disait la dernière fois. »', vers: 'fin' }
        ],
        propose: ['Venez manifester avec nous.', 'Passez au moins, à titre personnel.', 'Tu en parlerais en salle des profs ?', 'Profs, parents, salarié·es : vous en êtes ?']
    }),

    yvette: scene({
        elle: true, pause: 4,
        lieu: 'Au marché, le cabas à la main',
        caractere: 'Franche, et elle en a vu d’autres',
        ouvre: '« Trente ans de {metallurgie|métallurgie}. Aujourd’hui je compte ma {pension|pension} au centime. Et toi, tu viens me voir pour quoi ? »',
        retour: {
            bien: '« J’ai ressorti mes tracts de la {metallurgie|métallurgie}. On reprendra un café. »',
            mal: '« La dernière fois tu venais chercher des bras. J’ai fait trente ans de {metallurgie|métallurgie}, pas de la figuration. »'
        },
        sonnerie: { dit: '« Mon poisson attend. Et moi, je ne cours plus. »', proposer: 'Venez à l’union locale mercredi, on en reparle ?', partir: 'Bon marché.' },
        debut: [
            { id: 'ecouter', mot: 'pension', dis: 'Au centime : qu’est-ce qui ne passe plus, à la fin du mois ?', o: 1, marque: 'ecoute', note: 'Une retraitée a des revendications à elle.', rep: '« La mutuelle, le chauffage. On nous croit rangés. Alors qu’on a une {memoire|mémoire} qui peut servir. »', vers: 'recit' },
            { id: 'metier', mot: 'metallurgie', dis: 'Trente ans : vous avez mené des luttes ?', o: 1, marque: 'ecoute', note: 'Reconnaître ce qu’elle apporte.', rep: '« Quelques-unes. Gagnées et perdues. La {memoire|mémoire}, ça ne s’achète pas. »', vers: 'recit' },
            { id: 'bras', dis: 'Il nous faut du monde dans le cortège.', o: -1, note: 'La prendre pour un nombre.', rep: '« Du monde. Je suis du monde, moi ? »', vers: 'repart' },
            { id: 'repos', dis: 'À votre âge, vous avez bien mérité de vous reposer.', o: -2, note: 'La mettre à l’écart sous prétexte de gentillesse.', rep: '« Je me reposerai quand je serai morte. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'J’ai été maladroit. Qu’est-ce que vous voudriez, vous ?', o: 1, marque: 'ecoute', note: 'Lui demander ce qu’elle veut.', rep: '« Qu’on m’écoute. J’ai de la {memoire|mémoire}. »', vers: 'recit' },
        recit: [
            { id: 'apprendre', mot: 'memoire', dis: 'Qu’est-ce qu’on ne devrait pas oublier, justement ?', o: 1, note: 'Se mettre à son école.', rep: '« Qu’on ne gagne jamais à quelques-uns. Et qu’un syndiqué qui part en retraite ne doit pas {disparaitre|disparaître}. »', vers: 'agir' },
            { id: 'section', dis: 'La CGT a des sections de retraité·es : on reste syndiqué après le travail, et on pèse sur les pensions.', o: 1, marque: 'explique', note: 'Une place à elle, pas un strapontin.', rep: '« Je sais. La mienne s’est endormie. Il ne faut pas la laisser {disparaitre|disparaître}. »', vers: 'agir' },
            { id: 'ancien', dis: 'De votre temps, c’était plus facile.', o: -1, note: 'Croire qu’on lui a tout donné.', rep: '« Facile ! Rien n’est tombé tout seul. Ça, ça ne doit pas {disparaitre|disparaître}. »', vers: 'agir' },
            { id: 'jeunes', dis: 'Chez Korvane, beaucoup n’ont jamais vu une assemblée. Qu’est-ce que vous leur diriez ?', o: 1, note: 'Faire d’elle un relais entre générations.', rep: '« De venir, et de parler. Sinon tout ça va {disparaitre|disparaître}. »', vers: 'agir' }
        ],
        agir: [
            { id: 'continuite', mot: 'disparaitre', dis: 'Aidez-nous à ce que les futurs retraités de Korvane ne disparaissent pas.', o: 1, note: 'La continuité syndicale, avec elle.', rep: '« Voilà une tâche. Je sais comment on garde les gens : on les appelle. »', vers: 'fin' },
            { id: 'aider', dis: 'On regarde avec l’union locale comment réveiller votre section.', o: 1, marque: 'aide', note: 'Soutenir son organisation à elle.', rep: '« Tu ferais ça ? Alors je sors mon carnet d’adresses. »', vers: 'fin' },
            { id: 'drapeau', dis: 'Vous n’aurez qu’à tenir un drapeau, on s’occupe du reste.', o: -1, note: 'La réduire à un décor.', rep: '« Un piquet tient très bien un drapeau tout seul. »', vers: 'fin' }
        ],
        propose: ['Venez manifester avec nous.', 'Venez voir, au moins.', 'Vous viendriez avec d’autres retraité·es ?', 'Vos luttes et les nôtres, dans le même cortège ?']
    })
};
