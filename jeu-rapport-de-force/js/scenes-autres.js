// Les scènes des autres collègues (voir scenes-textes.js pour la façon de les écrire).
// Chaque conversation suit le même chemin, avec sa propre voix : debut, recit, agir, fin ;
// « repart » quand on s'y est mal pris.

const P = (dis) => ({ id: 'proposer', dis });
const X = { id: 'partir', dis: 'Je te laisse, on en reparle.' };

// Met une conversation au format : les sorties « proposer » et « partir » partout
export function scene({ debut, repart, recit, agir, propose, ...reste }) {
    const [p1, p2, p3, p4] = propose;
    return {
        ensuite: 'recit',
        ...reste,
        noeuds: {
            debut: [...debut, P(p1), X],
            repart: [repart, P(p2), X],
            recit: [...recit, P(p3), X],
            agir: [...agir, P(p4), X],
            fin: [P('Alors, à plusieurs. Tu en es ?'), X]
        }
    };
}

export const AUTRES_SCENES = {
    // ---------- L'atelier ----------
    elodie: scene({
        elle: true, pause: 4,
        lieu: 'Au contrôle, le pied à coulisse à la main',
        caractere: 'Méticuleuse',
        ouvre: '« Je mesure tout au {dixieme|dixième de millimètre}. Il y a une chose que j’aurais dû mesurer plus tôt : ma {paie|paie}. »',
        retour: {
            bien: '« J’ai ressorti mes {paie|fiches de paie}. Toutes. »',
            mal: '« Je n’aime pas qu’on me bouscule. Ma {paie|paie}, j’y pense toute seule. »'
        },
        sonnerie: { dit: 'Un lot arrive au contrôle. « Il faut que je m’y mette. »', proposer: 'On compare tout ça à la pause, avec la fille du contrôle ?', partir: 'Je repasse.' },
        debut: [
            { id: 'ecouter', mot: 'paie', dis: 'Qu’est-ce qu’elle a, ta paie ?', o: 1, marque: 'ecoute', note: 'Partir de ce qu’elle vient de dire.', rep: '« J’ai vu sa fiche par hasard. Même poste, même ancienneté. {lui|Lui} touche {deux|deux cents euros} de plus. »', vers: 'recit' },
            { id: 'precision', mot: 'dixieme', dis: 'C’est précis, comme travail. On le reconnaît ?', o: 0, marque: 'ecoute', note: 'S’intéresser à son métier.', rep: '« Pas sur la feuille de paie. J’ai vu celle d’un collègue : même poste, {deux|deux cents euros} de plus. »', vers: 'recit' },
            { id: 'vague', dis: 'On est tous mal payés, ici.', o: -1, note: '« Tous mal payés » noie son cas.', rep: '« Moi, je te parle de chiffres. »', vers: 'repart' },
            { id: 'comment', dis: 'Dis-moi ce qui te tracasse.', o: 0, marque: 'ecoute', note: 'Laisser la porte ouverte.', rep: '« Un écart. Entre {lui|un collègue} et moi, au même poste. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Excuse-moi. Tes chiffres, ce sont lesquels ?', o: 1, marque: 'ecoute', note: 'Revenir à ses chiffres à elle.', rep: '« Deux cents euros. Chaque mois. Entre {lui|lui} et moi, au même poste. »', vers: 'recit' },
        recit: [
            { id: 'depuis', mot: 'deux', dis: 'Deux cents euros, depuis combien de temps ?', o: 1, note: 'Prendre la mesure avec elle.', rep: '« Six ans. Je n’ose pas faire le calcul. Et la fille du {controle|contrôle} a le même doute. »', vers: 'agir' },
            { id: 'droit', dis: 'À travail égal ou de valeur égale, femmes et hommes doivent être payés pareil. C’est la loi.', o: 1, marque: 'explique', note: 'Le droit, sur son cas précis.', rep: '« La loi. Donc je ne suis pas une envieuse. La fille du {controle|contrôle} non plus. »', vers: 'agir' },
            { id: 'chef', mot: 'lui', dis: 'Va voir le chef et exige la même chose que lui.', o: -1, note: 'L’envoyer seule réclamer.', rep: '« Toute seule ? Pour qu’on me dise que je suis jalouse ? »', vers: 'agir' },
            { id: 'discret', dis: 'Ça reste entre nous. Tu veux qu’on regarde ça comment ?', o: 1, note: 'La laisser maîtresse de ce qu’elle dit.', rep: '« Discrètement. Avec des éléments qui tiennent. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On réunit ce qui permet de comparer les deux postes, ligne par ligne.', o: 1, marque: 'aide', note: 'Bâtir la preuve avec elle.', rep: '« Ça, je sais faire. Mesurer, comparer. »', vers: 'fin' },
            { id: 'autres', mot: 'controle', dis: 'Et si vous compariez à deux, avec elle ?', o: 1, note: 'Son doute est partagé.', rep: '« À deux, on aurait moins l’air de se plaindre. »', vers: 'fin' },
            { id: 'patience', dis: 'Attends l’entretien annuel, ça viendra.', o: -1, note: 'Lui dire d’attendre, après six ans.', rep: '« J’ai attendu six fois. »', vers: 'fin' }
        ],
        propose: ['Viens à la réunion, on parle salaires.', 'Alors viens au moins écouter.', 'Vous en parleriez à plusieurs ?', 'Toi et la fille du contrôle, vous venez ?'],
        carte: {
            indice: '« Le {cinq|5}, le loyer part. Le 10, la voiture. Après, je fais les courses à l’{euro|euro près}. »',
            justes: [
                { id: 'juste', dis: 'C’est 1 % du salaire net, et une partie revient en crédit d’impôt. On le calcule sur ta paie.' },
                { id: 'calcul', mot: 'euro', dis: 'On fait le compte à l’euro près, avec ta fiche : tu décideras sur le vrai chiffre.', note: 'Répondre avec sa précision à elle.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'cinq', dis: 'Avec l’augmentation, tu ne sentiras pas la cotisation.' },
                { id: 'faux2', dis: 'La carte n’oblige à aucune grève.' }
            ]
        }
    }),

    lucas: scene({
        pause: 3,
        lieu: 'Au vestiaire, un vendredi, le sac sur l’épaule',
        caractere: 'Détaché',
        ouvre: '« Moi je passe, hein. Intérimaire : je suis là jusqu’à {vendredi|vendredi}. Comme tous les {vendredi2|vendredis}. »',
        retour: {
            bien: '« Ils m’ont reconduit. Jusqu’à {vendredi|vendredi}, évidemment. »',
            mal: '« Fais gaffe, à me parler. Je n’existe que jusqu’à {vendredi|vendredi}. »'
        },
        sonnerie: { dit: '« Mon bus. Si je le rate, c’est une heure. »', proposer: 'Lundi, avec les autres de l’agence ?', partir: 'File.' },
        debut: [
            { id: 'ecouter', mot: 'vendredi2', dis: 'Tous les vendredis ? Depuis combien de temps ?', o: 1, marque: 'ecoute', note: 'Entendre ce que cache la plaisanterie.', rep: '« {deuxans|Deux ans}. Même poste, même chaîne. Pour eux, c’est de la “souplesse”. »', vers: 'recit' },
            { id: 'semaine', mot: 'vendredi', dis: 'Et vendredi, tu sauras quand, pour la suite ?', o: 1, marque: 'ecoute', note: 'S’inquiéter de ce qui l’inquiète.', rep: '« Vendredi à midi. Depuis {deuxans|deux ans}. »', vers: 'recit' },
            { id: 'aussi', dis: 'Même de passage, ton avis compte. Ça se passe comment, pour toi ?', o: 0, marque: 'ecoute', note: 'Le compter comme un collègue.', rep: '« Ça fait {deuxans|deux ans} que je suis “de passage”. »', vers: 'recit' },
            { id: 'cdi', dis: 'Tu devrais chercher un vrai boulot.', o: -2, note: 'Son travail est un vrai travail.', rep: '« Sympa. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'Je me suis mal exprimé. Ton poste, tu l’occupes depuis quand ?', o: 1, marque: 'ecoute', note: 'Se reprendre et revenir à lui.', rep: '« {deuxans|Deux ans}. »', vers: 'recit' },
        recit: [
            { id: 'poste', mot: 'deuxans', dis: 'Deux ans sur le même poste : il existe donc bien, ce poste ?', o: 1, note: 'Lui faire voir ce que disent les faits.', rep: '« Ben oui. Et on est {neuf|neuf} intérimaires rien qu’au montage. »', vers: 'agir' },
            { id: 'droit', dis: 'L’intérim ne doit pas servir à tenir durablement un poste normal. Après deux ans, ça se conteste.', o: 1, marque: 'explique', note: 'Le droit qui change sa situation.', rep: '« Ça se conteste… Les {neuf|neuf} autres aussi ? »', vers: 'agir' },
            { id: 'greve', dis: 'Fais grève avec nous, ils seront obligés de t’embaucher.', o: -2, note: 'Pousser le plus exposé en première ligne.', rep: '« Et lundi je ne suis plus là. Merci. »', vers: 'agir' },
            { id: 'vacances', dis: 'Et des congés, tu arrives à en prendre ?', o: 1, note: 'S’intéresser à sa vie, pas qu’au contrat.', rep: '« Jamais posé une semaine. En deux ans. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On fait le point sur tes missions à la permanence de l’union locale. Je t’y emmène.', o: 1, marque: 'aide', note: 'L’accompagner là où l’on saura.', rep: '« Tu viendrais avec moi ? J’ai gardé tous les contrats. »', vers: 'fin' },
            { id: 'autres', mot: 'neuf', dis: 'Vous êtes neuf : et si on les voyait ensemble ?', o: 1, note: 'Seul, il est remplaçable ; à neuf, non.', rep: '« Ensemble, ils ne peuvent pas tous nous oublier un vendredi. »', vers: 'fin' },
            { id: 'promesse', dis: 'Avec nous, ton contrat est assuré.', o: -2, note: 'Promettre ce que personne ne peut garantir.', rep: '« Ça, on me l’a déjà dit à l’agence. »', vers: 'fin' }
        ],
        propose: ['Rejoins le mouvement, on est là.', 'Viens au moins à la réunion.', 'Tu viendrais avec d’autres intérimaires ?', 'Tu en parles aux neuf, et vous venez ?'],
        carte: {
            indice: '« Ma mission se {renouvelle|renouvelle vendredi}. Tu vois ce que je veux {dire|dire}. »',
            justes: [
                { id: 'juste', dis: 'La direction n’a pas la liste des syndiqués : tant que tu ne le dis pas, elle ne le sait pas.' },
                { id: 'silence', mot: 'renouvelle', dis: 'Personne n’a à le savoir avant vendredi, ni après, sans ton accord.', note: 'Entendre l’échéance qui lui fait peur.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'dire', dis: 'Bah, ils te renouvellent toujours.' },
                { id: 'faux2', dis: 'La cotisation est toute petite pour un intérimaire.' }
            ]
        }
    }),

    nadia: scene({
        elle: true, pause: 4,
        lieu: 'Devant la cabine de peinture, le masque autour du cou',
        caractere: 'Excédée',
        ouvre: '« {tete|Mal à la tête}. Comme d’habitude après la {cabine|cabine}. »',
        retour: {
            bien: '« Toujours les mêmes cartouches. Et toujours cette {tete|tête} comme un tambour. »',
            mal: '« Si tu viens encore me faire la leçon, je retourne dans ma {cabine|cabine}. »'
        },
        sonnerie: { dit: 'La pièce est sèche. « La suivante m’attend. »', proposer: 'On en parle à la relève, avec ta collègue d’après-midi ?', partir: 'À plus tard.' },
        chef: {
            dit: '👔 Le chef d’atelier passe devant la cabine.',
            choix: [
                { id: 'discret', dis: 'Elle sèche vite, cette peinture ?', o: 1, note: 'Ne pas l’exposer devant le chef.' },
                { id: 'rdv', dis: '(Plus bas) On reprend à la relève ?', o: 1, note: 'Choisir un moment à l’abri.' },
                { id: 'fort', dis: 'Tiens, justement, demandez-lui pour les cartouches !', o: -2, note: 'La mettre en avant sans son accord.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'cabine', dis: 'Qu’est-ce qui se passe, dans la cabine ?', o: 1, marque: 'ecoute', note: 'Partir de son poste.', rep: '« Les {cartouches|cartouches} de mon masque. “On verra avec la prochaine commande.” Ça fait sept semaines. »', vers: 'recit' },
            { id: 'sante', mot: 'tete', dis: 'Souvent, ces maux de tête ?', o: 1, marque: 'ecoute', note: 'S’inquiéter de sa santé d’abord.', rep: '« Tous les soirs. Depuis que mes {cartouches|cartouches} sont mortes. Sept semaines. »', vers: 'recit' },
            { id: 'cachet', dis: 'Prends un cachet, ça va passer.', o: -1, note: 'Soigner le symptôme, ignorer la cause.', rep: '« Un cachet. Voilà. »', vers: 'repart' },
            { id: 'ca_va', dis: 'Tu n’as pas bonne mine. Raconte.', o: 0, marque: 'ecoute', note: 'Inviter sans forcer.', rep: '« Mon masque. Les {cartouches|cartouches}. Ça fait sept semaines que je demande. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Pardon, c’était idiot. D’où ça vient, ce mal de tête ?', o: 1, marque: 'ecoute', note: 'Reconnaître sa maladresse.', rep: '« De mes {cartouches|cartouches} périmées. »', vers: 'recit' },
        recit: [
            { id: 'dates', mot: 'cartouches', dis: 'Tes demandes, tu en as gardé une trace ?', o: 1, note: 'Valoriser ce qu’elle a déjà fait.', rep: '« Chaque date, écrite sur le {mur|mur de la cabine}. »', vers: 'agir' },
            { id: 'droit', dis: 'Les protections sont fournies et remplacées par l’employeur, sans que ça te coûte un centime.', o: 1, marque: 'explique', note: 'Un droit net, sur son problème.', rep: '« Et moi qui pensais les acheter moi-même… J’ai noté mes demandes sur le {mur|mur}. »', vers: 'agir' },
            { id: 'acheter', dis: 'Achète-les, tu te feras rembourser.', o: -2, note: 'Faire payer à la salariée ce que doit l’employeur.', rep: '« Avec quel argent ? Et de quel droit ? »', vers: 'agir' },
            { id: 'autre', dis: 'L’après-midi, comment fait ta collègue ?', o: 1, note: 'Voir qui d’autre respire ça.', rep: '« Elle prend mon masque de rechange. Tu imagines. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On photographie tes dates et on écrit la demande ensemble.', o: 1, marque: 'aide', note: 'Faire d’un mur une preuve écrite.', rep: '« Là, ils ne pourront plus dire “on n’a pas été prévenus”. »', vers: 'fin' },
            { id: 'relais', mot: 'mur', dis: 'Ce mur, ta collègue et toi pouvez le signer à deux ?', o: 1, note: 'Deux noms pèsent plus qu’un.', rep: '« Elle le signera des deux mains. »', vers: 'fin' },
            { id: 'arret', dis: 'Arrête de peindre, tout de suite, et ne discute pas.', o: -1, note: 'Décider à sa place.', rep: '« Et c’est moi qui affronte le chef, après ? »', vers: 'fin' }
        ],
        propose: ['Viens à la réunion santé.', 'Alors passe à la réunion.', 'Tu viendrais le dire avec ta collègue ?', 'Vous portez ça à deux, avec nous ?'],
        carte: {
            indice: '« Depuis que mon {pere|père} ne peut plus rester seul, chaque {soiree|soirée} est déjà prise. »',
            justes: [
                { id: 'juste', dis: 'Personne n’a le temps, moi non plus. Tu donnes ce que tu peux, quand tu peux.' },
                { id: 'journee', mot: 'soiree', dis: 'Alors rien le soir : on se voit à la relève, et je te résume le reste.', note: 'Faire de la place à sa vie.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'pere', dis: 'Ton père peut bien rester une heure seul.' },
                { id: 'faux2', dis: 'La CGT est indépendante des partis.' }
            ]
        }
    }),

    jeanmarc: scene({
        pause: 4,
        lieu: 'Derrière les palettes, le moteur coupé',
        caractere: 'Résigné',
        ouvre: '« Parle moins fort. Ici les {palettes|palettes} ont des oreilles. Et puis à quoi bon, à mon {age|âge}. »',
        retour: {
            bien: '« J’ai repensé à cette histoire. Huit ans que je n’en avais pas parlé. Sauf aux {palettes|palettes}. »',
            mal: '« Tu es comme les autres : pressé. À mon {age|âge}, on ne court plus. »'
        },
        sonnerie: { dit: 'Un camion klaxonne. « On m’attend au quai. »', proposer: 'Un café après le poste, au calme ?', partir: 'Vas-y, Jean-Marc.' },
        debut: [
            { id: 'ecouter', mot: 'palettes', dis: 'Des oreilles ? Il s’est passé quelque chose ?', o: 1, marque: 'ecoute', note: 'Sentir qu’il y a une histoire.', rep: '« Il y a huit ans, on a {debraye|débrayé}. Celui qui parlait pour nous s’est retrouvé {seul|seul}. »', vers: 'recit' },
            { id: 'age', mot: 'age', dis: 'Tu en as vu, depuis le temps. Raconte-moi.', o: 1, marque: 'ecoute', note: 'Reconnaître son expérience.', rep: '« J’ai vu un {debraye|débrayage}, il y a huit ans. Et un gars laissé {seul|seul}. »', vers: 'recit' },
            { id: 'courage', dis: 'Faut arrêter d’avoir peur, maintenant.', o: -2, note: 'Sa prudence vient d’une blessure.', rep: '« Tu n’étais pas là. »', vers: 'repart' },
            { id: 'bas', dis: '(Tout bas) D’accord, on parle doucement. Ça va, toi ?', o: 0, marque: 'ecoute', note: 'Respecter sa prudence.', rep: '« Doucement, oui. La dernière fois qu’on a parlé fort, un gars est resté {seul|seul}. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Tu as raison, je n’y étais pas. Qu’est-ce qui s’est passé ?', o: 1, marque: 'ecoute', note: 'Accepter de ne pas savoir.', rep: '« Un {debraye|débrayage}. Et le porte-parole resté {seul|seul}, puis parti. »', vers: 'recit' },
        recit: [
            { id: 'lui', mot: 'seul', dis: 'Seul comment ? Qu’est-ce que vous auriez voulu faire ?', o: 1, note: 'Aller jusqu’à ce qui le ronge.', rep: '« Être à côté de lui. On a baissé la tête. Depuis, j’en ai {honte|honte}. »', vers: 'agir' },
            { id: 'droit', dis: 'La grève est un droit : personne ne peut être sanctionné pour l’avoir exercé, sauf faute lourde.', o: 1, marque: 'explique', note: 'Le droit qui aurait pu protéger.', rep: '« S’il avait su ça… J’ai encore {honte|honte}. »', vers: 'agir' },
            { id: 'passe', mot: 'debraye', dis: 'C’est vieux, tout ça. Aujourd’hui c’est différent.', o: -1, note: 'Balayer son histoire.', rep: '« Les chefs ont changé. Les palettes, non. »', vers: 'agir' },
            { id: 'silence', dis: '… (Attendre qu’il continue.)', o: 1, note: 'Le silence laisse venir.', rep: '« Les anciens s’en souviennent tous. Personne n’en parle. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'Je m’engage : cette fois, personne ne reste seul. On l’écrira dans nos décisions.', o: 1, marque: 'aide', note: 'Un engagement qui répond à sa blessure.', rep: '« Écrit et voté ? Alors ça compte. »', vers: 'fin' },
            { id: 'anciens', mot: 'honte', dis: 'Les autres anciens portent peut-être la même chose. On les voit ensemble ?', o: 1, note: 'Partager ce qu’il porte seul.', rep: '« On n’en a jamais reparlé entre nous. Ça nous ferait du bien. »', vers: 'fin' },
            { id: 'oublie', dis: 'Oublie ça, regarde devant.', o: -2, note: 'On n’oublie pas sur commande.', rep: '« Facile à dire. »', vers: 'fin' }
        ],
        propose: ['Viens à la réunion, on a besoin des anciens.', 'Passe au moins à la réunion.', 'Tu viendrais raconter ça aux autres ?', 'Toi et les anciens, vous en êtes ?'],
        carte: {
            indice: '« J’en ai vu passer, des {petitions|pétitions}. Elles ont toutes fini dans le même {tiroir|tiroir}. »',
            justes: [
                { id: 'juste', dis: 'Dans son coin, personne ne fait rien bouger. On commence par du concret, chez nous.' },
                { id: 'tiroir', mot: 'tiroir', dis: 'Une pétition se range. Des syndiqués reviennent demander où elle en est, jusqu’à la réponse.', note: 'Montrer ce qui change : on ne lâche plus.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'petitions', dis: 'Cette fois on en fera une plus grosse.' },
                { id: 'faux2', dis: 'La direction n’a pas la liste des syndiqués.' }
            ]
        }
    }),

    ines: scene({
        elle: true, pause: 4,
        lieu: 'Au vestiaire, les yeux encore rouges',
        caractere: 'Sur la retenue',
        ouvre: '« Excuse-moi, je dois {finir|finir}. Sinon il va encore dire que je suis {lente|lente}. »',
        retour: {
            bien: '« J’ai noté les dates, comme on disait. Il m’a encore traitée de {lente|lente}. »',
            mal: '« Je ne veux pas d’histoires. Je dois juste {finir|finir} mon année. »'
        },
        sonnerie: { dit: 'La porte du vestiaire claque. « Il me cherche, j’y vais. »', proposer: 'Demain, on en parle avec une élue ?', partir: 'Je suis là si tu veux.' },
        debut: [
            { id: 'ecouter', mot: 'lente', dis: 'Qui dit que tu es lente ?', o: 1, marque: 'ecoute', note: 'Relever la phrase qui blesse.', rep: '« Mon {tuteur|tuteur}. Il m’appelle “la stagiaire” et refait mes pièces devant tout le monde en soupirant. »', vers: 'recit' },
            { id: 'temps', mot: 'finir', dis: 'Ça peut attendre deux minutes. Ça va, toi ?', o: 1, marque: 'ecoute', note: 'La faire passer avant la pièce.', rep: '« Pas trop. C’est mon {tuteur|tuteur}… »', vers: 'recit' },
            { id: 'tous', dis: 'C’est comme ça pour tous les apprentis, ça forme.', o: -2, note: 'Une humiliation ne forme personne.', rep: '« Ah. Alors c’est normal. »', vers: 'repart' },
            { id: 'aide', dis: 'Si tu veux parler, ça reste entre nous.', o: 0, marque: 'ecoute', note: 'Garantir la discrétion.', rep: '« Entre nous ? C’est mon {tuteur|tuteur}. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Non, ce n’est pas normal. J’ai mal parlé. Qu’est-ce qu’il te fait ?', o: 1, marque: 'ecoute', note: 'Dire clairement que ce n’est pas normal.', rep: '« Mon {tuteur|tuteur} m’humilie devant les autres. »', vers: 'recit' },
        recit: [
            { id: 'comment', mot: 'tuteur', dis: 'Depuis quand ? Et comment tu te sens après ?', o: 1, note: 'Prendre au sérieux ce qu’elle vit.', rep: '« Depuis septembre. Hier j’ai {pleure|pleuré} ici. Il me reste un an à tenir. »', vers: 'agir' },
            { id: 'droit', dis: 'Le harcèlement moral est interdit, pour les apprenties comme pour les autres. L’employeur doit le faire cesser.', o: 1, marque: 'explique', note: 'Nommer ce qui est interdit.', rep: '« Je croyais qu’apprendre, c’était aussi encaisser ça. J’en ai {pleure|pleuré}. »', vers: 'agir' },
            { id: 'repondre', dis: 'La prochaine fois, réponds-lui devant tout le monde.', o: -2, note: 'La mettre en première ligne face à son tuteur.', rep: '« Et mon diplôme ? »', vers: 'agir' },
            { id: 'seule', dis: 'Tu en as parlé à quelqu’un ?', o: 1, note: 'Rompre l’isolement.', rep: '« Ni à l’école, ni à mes parents. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On date les faits ensemble, et je t’accompagne voir une élue. Seulement quand tu veux.', o: 1, marque: 'aide', note: 'Avancer à son rythme, avec elle.', rep: '« Quand je veux… D’accord. »', vers: 'fin' },
            { id: 'temoins', mot: 'pleure', dis: 'Des collègues ont vu ces scènes : tu n’es pas seule à pouvoir en parler.', o: 1, note: 'Les témoins comptent.', rep: '« La soudeuse d’à côté a tout vu. »', vers: 'fin' },
            { id: 'moi', dis: 'Je vais lui dire deux mots, à ton tuteur.', o: -1, note: 'Agir sans elle, c’est l’exposer.', rep: '« Non ! C’est moi qui paierai. »', vers: 'fin' }
        ],
        propose: ['Viens avec nous, tu seras protégée.', 'Passe à la réunion, si tu veux.', 'Tu viendrais, avec quelqu’un de confiance ?', 'Si tu n’es plus seule avec lui, tu en es ?'],
        carte: {
            indice: '« Ce mois-ci, j’ai demandé à mes {parents|parents} de quoi payer le {bus|bus}. »',
            justes: [
                { id: 'juste', dis: 'C’est 1 % du salaire net : sur une paie d’apprentie, quelques euros par mois.' },
                { id: 'bus', mot: 'bus', dis: 'On regarde avec la trésorerie ce que ça fait sur ta paie. Le bus passe d’abord.', note: 'Partir de son vrai budget.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'parents', dis: 'Demande-leur aussi pour la cotisation.' },
                { id: 'faux2', dis: 'La carte n’oblige à aucune grève.' }
            ]
        }
    }),

    // ---------- La cour : les services autour ----------
    fatou: scene({
        elle: true, pause: 3,
        lieu: 'Dans le couloir qu’elle lave, à six heures',
        caractere: 'Sans une minute',
        ouvre: '« Ne marche pas là, c’est {mouille|mouillé}. Et je n’ai pas le temps de {refaire|refaire}. »',
        retour: {
            bien: '« Attention, c’est {mouille|mouillé}. Mais toi, tu contournes, maintenant. »',
            mal: '« Encore toi. Pendant que tu parles, moi je ne finis pas. C’est {mouille|mouillé}. »'
        },
        sonnerie: { dit: '« Mon bus est dans dix minutes, et les bureaux ne sont pas faits. »', proposer: 'Mardi soir, avec les quatre du nettoyage ?', partir: 'Je te laisse travailler.' },
        debut: [
            { id: 'ecouter', mot: 'mouille', dis: '(Contourner.) Pardon. Tu commences à quelle heure ?', o: 1, marque: 'ecoute', note: 'Respecter son travail avant de parler.', rep: '« Deux heures le matin, deux heures le soir, et une heure et demie de {bus|bus} entre les deux. »', vers: 'recit' },
            { id: 'aider', mot: 'refaire', dis: 'Je passe par l’escalier. Tu as deux minutes en travaillant ?', o: 1, marque: 'ecoute', note: 'S’adapter à son travail.', rep: '« En travaillant, oui. Mes horaires ont changé et je n’ai rien {signe|signé}. »', vers: 'recit' },
            { id: 'bonjour', dis: 'Bonjour. Je ne sais même pas comment tu t’appelles.', o: 0, marque: 'ecoute', note: 'La voir, simplement.', rep: '« Fatou. Neuf ans ici. Et mes {horaires|horaires} bougent quand ça les arrange. »', vers: 'recit' },
            { id: 'tract', dis: 'Tiens, un tract, tu liras ça chez toi.', o: -1, note: 'Un papier n’écoute personne.', rep: '« Il ira avec les autres papiers. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'Laisse le tract. Comment sont tes horaires ?', o: 1, marque: 'ecoute', note: 'Poser le papier et écouter.', rep: '« Coupés. Et ils ont bougé sans que je {signe|signe} rien. »', vers: 'recit' },
        recit: [
            { id: 'contrat', mot: 'signe', dis: 'Ton contrat, tu l’as encore ?', o: 1, note: 'Chercher la pièce qui compte.', rep: '« Quelque part. Trois employeurs en {neuf|neuf ans}. »', vers: 'agir' },
            { id: 'droit', dis: 'À temps partiel, ton contrat écrit doit dire tes heures et leur répartition. On ne les déplace pas comme on veut.', o: 1, marque: 'explique', note: 'Le droit, sur ses horaires à elle.', rep: '« Je ne l’ai jamais relu. En {neuf|neuf ans}. »', vers: 'agir' },
            { id: 'pas_nous', mot: 'bus', dis: 'Ton patron, ce n’est pas Korvane, ça va être compliqué.', o: -2, note: 'La renvoyer dehors.', rep: '« Voilà. On n’est d’ici que pour nettoyer. »', vers: 'agir' },
            { id: 'quatre', dis: 'Les autres du nettoyage sont dans la même situation ?', o: 1, note: 'Voir toute l’équipe.', rep: '« Les quatre. On ne nous voit que quand c’est sale. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'Apporte-le : on le lit ligne par ligne à l’union locale.', o: 1, marque: 'aide', note: 'Lire avec elle.', rep: '« Je le ramène demain. »', vers: 'fin' },
            { id: 'equipe', mot: 'neuf', dis: 'Neuf ans que tu es là : tu connais tout le monde. On se voit avec l’équipe ?', o: 1, note: 'S’appuyer sur ce qu’elle sait.', rep: '« Tout le monde, même les poubelles des chefs. »', vers: 'fin' },
            { id: 'patron', dis: 'Laisse, on écrira à ton patron à ta place.', o: -1, note: 'Faire sans elle.', rep: '« Et c’est moi qu’il convoque. »', vers: 'fin' }
        ],
        propose: ['Viens à la réunion.', 'Viens quand même un soir.', 'Tu viendrais avec les quatre ?', 'Les quatre, vous venez ?'],
        carte: {
            indice: '« Dans le {nettoyage|nettoyage}, on change de chef, de société, de tenue, et c’est toujours {pareil|pareil}. »',
            justes: [
                { id: 'juste', dis: 'Dans son coin, personne ne fait rien bouger. On commence par du concret : ton contrat.' },
                { id: 'suit', mot: 'nettoyage', dis: 'La société peut changer : ta carte reste, et tes camarades d’ici aussi.', note: 'Offrir ce qui ne change pas.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'pareil', dis: 'Cette société-là est mieux, tu verras.' },
                { id: 'faux2', dis: 'La CGT est indépendante des partis.' }
            ]
        }
    }),

    thomas: scene({
        pause: 4,
        lieu: 'À la maintenance, devant un café froid',
        caractere: 'Épuisé',
        ouvre: '« Trois heures de sommeil. La {presse|presse 3}, à deux heures du matin, c’était encore {moi|moi}. »',
        retour: {
            bien: '« J’ai commencé à noter les appels. La {presse|presse 3}, deux fois cette semaine. »',
            mal: '« Pas maintenant. J’ai dormi trois heures, et la dernière fois tu m’as fatigué. La {presse|presse 3} attend. »'
        },
        sonnerie: { dit: 'Le bipeur sonne. « Ligne 4 arrêtée. J’y vais. »', proposer: 'Vendredi, avec les trois de la maintenance ?', partir: 'Bon courage.' },
        tiers: {
            dit: '📱 Son téléphone vibre : le chef de production. « Encore lui. »',
            choix: [
                { id: 'note', dis: 'Note l’heure avant de répondre.', o: 1, note: 'Faire de chaque appel une preuve.' },
                { id: 'attends', dis: 'Réponds, je t’attends.', o: 1, note: 'Lui laisser faire son travail.' },
                { id: 'coupe', dis: 'Raccroche-lui au nez, qu’il apprenne.', o: -2, note: 'Le pousser à la faute.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'presse', dis: 'La presse 3, à deux heures ? Tu n’étais pas censé dormir ?', o: 1, marque: 'ecoute', note: 'S’étonner de ce qu’il tient pour normal.', rep: '« Un week-end sur deux, le téléphone sonne. Ils appellent ça “{depanner|dépanner}”. »', vers: 'recit' },
            { id: 'toi', mot: 'moi', dis: 'Pourquoi toujours toi ?', o: 1, marque: 'ecoute', note: 'Questionner ce « toujours moi ».', rep: '« On est trois à la maintenance. On se relaie pour “{depanner|dépanner}”. »', vers: 'recit' },
            { id: 'rince', dis: 'Tu as l’air rincé. C’était quoi, cette nuit ?', o: 0, marque: 'ecoute', note: 'Remarquer sa fatigue.', rep: '« Le téléphone, encore. Ils appellent ça “{depanner|dépanner}”. »', vers: 'recit' },
            { id: 'non', dis: 'T’as qu’à pas répondre.', o: -1, note: 'Lui faire porter la faute.', rep: '« Et la ligne reste arrêtée, et c’est ma faute. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'Raconte-moi une nuit comme celle-là.', o: 1, marque: 'ecoute', note: 'Demander le récit concret.', rep: '« Le téléphone, la route, la presse, le retour à quatre heures. Pour “{depanner|dépanner}”. »', vers: 'recit' },
        recit: [
            { id: 'paye', mot: 'depanner', dis: 'Et dépanner, c’est payé comment ?', o: 1, note: 'Faire les comptes avec lui.', rep: '« Un merci quand ils y pensent. Pas d’{astreinte|astreinte} écrite. »', vers: 'agir' },
            { id: 'droit', dis: 'Rester joignable pour intervenir, c’est une astreinte : elle se prévoit, se compense, et l’intervention est du temps de travail.', o: 1, marque: 'explique', note: 'Nommer ce qu’il fait : une astreinte.', rep: '« Trois ans de nuits offertes, alors. Pas d’{astreinte|astreinte} écrite, rien. »', vers: 'agir' },
            { id: 'weekend', dis: 'Et tes week-ends, ça donne quoi ?', o: 1, note: 'Voir ce que ça coûte hors de l’usine.', rep: '« Je n’ose plus partir loin. »', vers: 'agir' },
            { id: 'demission', dis: 'Avec ton métier, tu trouves mieux ailleurs.', o: -2, note: 'L’inviter à partir.', rep: '« C’est un conseil ou un syndicat ? »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On reconstitue le relevé de tous les appels de nuit.', o: 1, marque: 'aide', note: 'Construire le dossier avec lui.', rep: '« J’ai l’historique du téléphone. Tout y est. »', vers: 'fin' },
            { id: 'trois', mot: 'astreinte', dis: 'Une astreinte écrite, les trois la demanderaient ?', o: 1, note: 'Sans eux trois, les machines s’arrêtent.', rep: '« À trois, ils seraient obligés de nous écouter. »', vers: 'fin' },
            { id: 'seul', dis: 'Refuse tout seul la prochaine fois, pour l’exemple.', o: -2, note: 'L’exposer seul.', rep: '« Pour l’exemple. Et c’est qui, l’exemple ? »', vers: 'fin' }
        ],
        propose: ['Viens à la réunion.', 'Passe à la réunion, on en cause.', 'Vous viendriez à trois ?', 'La maintenance, vous en êtes ?'],
        carte: {
            indice: '« Tout se décide au {siege|siège}, par des gens qui ne savent même pas nos {prenoms|prénoms}. »',
            justes: [
                { id: 'juste', dis: 'Dans son coin, personne ne fait rien bouger. On commence par du concret, chez nous : ton astreinte.' },
                { id: 'ici', mot: 'siege', dis: 'Le siège décide, mais les machines sont ici. Sans la maintenance, rien ne tourne.', note: 'Lui rendre la mesure de sa force.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'prenoms', dis: 'On leur enverra la liste des prénoms.' },
                { id: 'faux2', dis: 'La carte ne coûte presque rien.' }
            ]
        }
    }),

    aurelie: scene({
        elle: true, pause: 4,
        lieu: 'Au magasin, à côté du transpalette en panne',
        caractere: 'Terre à terre',
        ouvre: '« “Attention au {dos|dos}”, qu’ils disent. Ils n’ont qu’à la porter, la {caisse|caisse}. »',
        retour: {
            bien: '« Toujours en panne. Et mon {dos|dos} compte les jours. »',
            mal: '« Si c’est pour un discours, la {caisse|caisse} est là, porte-la d’abord. »'
        },
        sonnerie: { dit: 'Une livraison arrive. « Vingt-cinq kilos la caisse, et y en a quarante. »', proposer: 'On en reparle à cinq, à la pause ?', partir: 'Fais doucement.' },
        debut: [
            { id: 'ecouter', mot: 'caisse', dis: '(Soulever la caisse avec elle.) Elle fait combien ?', o: 1, marque: 'ecoute', note: 'Partager le poids avant de parler.', rep: '« Vingt-cinq kilos. Le {transpalette|transpalette électrique} est en panne depuis mars. »', vers: 'recit' },
            { id: 'dos', mot: 'dos', dis: 'Tu as mal ?', o: 1, marque: 'ecoute', note: 'S’inquiéter d’elle.', rep: '« Je prends des cachets avant d’embaucher. Depuis que le {transpalette|transpalette} est mort. »', vers: 'recit' },
            { id: 'general', dis: 'C’est la logique du capital, ça, on va se battre.', o: -1, note: 'Un grand discours à quelqu’un qui veut du réparé.', rep: '« Le capital, il ne soulève pas mes caisses. »', vers: 'repart' },
            { id: 'ca_va', dis: 'Ça n’a pas l’air léger. Ça fait longtemps ?', o: 0, marque: 'ecoute', note: 'Une question simple sur son travail.', rep: '« Depuis mars, depuis que le {transpalette|transpalette} a lâché. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'D’accord, pas de discours. Qu’est-ce qui est cassé ?', o: 1, marque: 'ecoute', note: 'Revenir au concret.', rep: '« Le {transpalette|transpalette}. Depuis mars. »', vers: 'recit' },
        recit: [
            { id: 'signale', mot: 'transpalette', dis: 'La panne, elle est signalée par écrit ?', o: 1, note: 'Chercher la trace.', rep: '« De vive voix, dix fois. Et ma {collegue|collègue} est en arrêt, je fais sa part. »', vers: 'agir' },
            { id: 'droit', dis: 'L’employeur doit d’abord éviter qu’on porte à la main, et fournir les aides mécaniques. Un appareil en panne se répare.', o: 1, marque: 'explique', note: 'Un droit qui répare.', rep: '« Ce n’est donc pas à nous de nous muscler. Ma {collegue|collègue} en arrêt non plus. »', vers: 'agir' },
            { id: 'gestes', dis: 'Fais attention à tes postures, plie les genoux.', o: -1, note: 'Lui renvoyer la faute de la panne.', rep: '« Toi aussi tu t’y mets ? »', vers: 'agir' },
            { id: 'autres', dis: 'Vous êtes combien à porter ?', o: 1, note: 'Compter les concernés.', rep: '« Cinq. Et cinq à avoir mal quelque part. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On pèse les caisses ensemble et on signale la panne par écrit.', o: 1, marque: 'aide', note: 'Des faits pesés, un écrit.', rep: '« Ça, ça me va. Des chiffres, pas des phrases. »', vers: 'fin' },
            { id: 'cinq', mot: 'collegue', dis: 'Pour qu’elle ne revienne pas sur le même poste cassé, vous signez à cinq ?', o: 1, note: 'Agir pour la collègue absente.', rep: '« Pour elle, oui. »', vers: 'fin' },
            { id: 'manif', dis: 'Viens manifester, c’est comme ça que ça se règle.', o: -1, note: 'Sauter par-dessus son problème.', rep: '« Manifester ne répare pas un moteur. »', vers: 'fin' }
        ],
        propose: ['Rejoins-nous.', 'Passe à la réunion.', 'Vous viendriez à cinq ?', 'On le porte à cinq ?'],
        carte: {
            indice: '« Les grands {discours|discours} contre tout, ça me fatigue. Moi, j’aime quand un problème finit {regle|réglé}. »',
            justes: [
                { id: 'juste', dis: 'À la télé on ne voit que les conflits. Ici, au quotidien, c’est faire respecter la sécurité. Juge sur ce qu’on fait.' },
                { id: 'regle', mot: 'regle', dis: 'Alors jugeons sur une chose : ton transpalette, on le suit jusqu’à ce qu’il roule.', note: 'Répondre par un résultat à suivre.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'discours', dis: 'Nos discours sont différents, écoute-les.' },
                { id: 'faux2', dis: 'La direction ne saura pas que tu es syndiquée.' }
            ]
        }
    }),

    said: scene({
        pause: 3,
        lieu: 'À la guérite, sous la caméra',
        caractere: 'Inquiet',
        ouvre: '« Je ne peux pas rester là à discuter. Il y a des {cameras|caméras}, et c’est moi qui les {regarde|regarde}. »',
        retour: {
            bien: '« J’ai gardé la note, avec la date. Loin des {cameras|caméras}. »',
            mal: '« Tu vas me faire repérer. Les {cameras|caméras}, tu y penses ? »'
        },
        sonnerie: { dit: 'Le talkie grésille. « Ronde. Il faut que j’y aille. »', proposer: 'À l’union locale, samedi, au calme ?', partir: 'Bonne ronde.' },
        chef: {
            dit: '👔 Un responsable traverse le hall vers la guérite.',
            choix: [
                { id: 'badge', dis: 'Et pour un badge oublié, je fais comment ?', o: 1, note: 'Lui donner une raison d’être vu avec vous.' },
                { id: 'dehors', dis: '(Plus bas) On se retrouve hors site ?', o: 1, note: 'Choisir un lieu sans témoin.' },
                { id: 'reste', dis: 'On continue, on ne fait rien de mal.', o: -2, note: 'Exposer celui qui risque le plus.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'regarde', dis: 'On te demande de regarder quoi ?', o: 1, marque: 'ecoute', note: 'Entendre ce qui le travaille.', rep: '« La semaine dernière : “{noter|noter} qui traîne avec toi” à la pause. J’ai dit oui. »', vers: 'recit' },
            { id: 'ailleurs', mot: 'cameras', dis: 'Pas ici, alors. On marche jusqu’au portail ?', o: 1, marque: 'ecoute', note: 'Le mettre à l’abri d’abord.', rep: '« … Merci. On m’a demandé de {noter|noter} mes collègues. »', vers: 'recit' },
            { id: 'vite', dis: 'Juste une signature et je file.', o: -2, note: 'Lui demander le plus risqué d’emblée.', rep: '« Devant la caméra ? Tu es fou. »', vers: 'repart' },
            { id: 'quand', dis: 'Quand est-ce qu’on peut parler tranquillement ?', o: 0, note: 'Lui laisser choisir.', rep: '« Je ne sais pas. Je ne sais plus à qui parler. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'Prends ton temps. Qu’est-ce qui te pèse ?', o: 1, marque: 'ecoute', note: 'Laisser venir.', rep: '« On m’a demandé de {noter|noter} qui parle avec qui. »', vers: 'recit' },
        recit: [
            { id: 'vivre', mot: 'noter', dis: 'Et toi, depuis qu’on t’a demandé ça, tu le vis comment ?', o: 1, note: 'S’occuper de lui avant l’affaire.', rep: '« Je ne dors plus. Mon collègue de {nuit|nuit} a eu la même demande. »', vers: 'agir' },
            { id: 'droit', dis: 'Surveiller des salariés pour leur activité syndicale est interdit. Personne ne peut t’obliger à ficher tes collègues.', o: 1, marque: 'explique', note: 'Le libérer d’une obligation qui n’existe pas.', rep: '« Alors le problème, ce n’est pas que je refuse. C’est qu’ils demandent. Mon collègue de {nuit|nuit} doit le savoir. »', vers: 'agir' },
            { id: 'qui', dis: 'Tu as noté qui, au juste ?', o: -1, note: 'L’interroger comme un coupable.', rep: '« Tu me soupçonnes ? »', vers: 'agir' },
            { id: 'croire', dis: 'Tu as bien fait de me le dire.', o: 1, note: 'Remercier sa confiance.', rep: '« Je ne l’avais dit à personne. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On note la demande, sa date et ses mots exacts, et tu gardes ça en lieu sûr.', o: 1, marque: 'aide', note: 'Le protéger par une trace.', rep: '« S’ils recommencent, j’aurai de quoi répondre. »', vers: 'fin' },
            { id: 'nuit', mot: 'nuit', dis: 'Ton collègue de nuit et toi, vous ne seriez plus seuls face à ça.', o: 1, note: 'Deux refus valent mieux qu’un.', rep: '« On s’est croisés sans oser en parler. »', vers: 'fin' },
            { id: 'affiche', dis: 'On fait un tract qui raconte ce qu’ils t’ont demandé !', o: -2, note: 'Publier son histoire, c’est le désigner.', rep: '« Ils sauront que c’est moi ! »', vers: 'fin' }
        ],
        propose: ['Rejoins-nous ouvertement.', 'Viens quand tu voudras.', 'Tu viendrais avec ton collègue de nuit ?', 'À deux, avec nous ?'],
        carte: {
            indice: '« Mon {bureau|bureau} est collé à celui de la direction. Ils voient tout ce qui dépasse de ma {poche|poche}. »',
            justes: [
                { id: 'juste', dis: 'La direction n’a pas la liste des syndiqués, et te sanctionner pour ça est interdit.' },
                { id: 'rien', mot: 'poche', dis: 'Rien ne dépassera : pas de matériel au poste, et ton nom ne sort pas sans toi.', note: 'Répondre à ce qu’il craint qu’on voie.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'bureau', dis: 'Demande à changer de bureau.' },
                { id: 'faux2', dis: 'Personne n’a le temps, moi non plus.' }
            ]
        }
    }),

    // ---------- La logistique ----------
    marc: scene({
        pause: 3,
        lieu: 'Au quai, le moteur qui tourne',
        caractere: 'Pressé',
        ouvre: '« Deux minutes, pas plus. Le {camion|camion} ne se charge pas tout seul, et j’ai déjà du {retard|retard}. »',
        retour: {
            bien: '« J’ai relevé mes heures, comme tu disais. Deux minutes, le {camion|camion} attend. »',
            mal: '« La dernière fois, j’ai pris du {retard|retard} à cause de toi. »'
        },
        sonnerie: { dit: 'Il claque la portière. « Je suis parti. »', proposer: 'Je t’appelle ce soir, avec les autres chauffeurs ?', partir: 'Bonne route.' },
        tiers: {
            dit: '📻 La radio du quai : « Marc, on t’attend, c’est pour quand ? »',
            choix: [
                { id: 'aide', dis: '(Charger un carton avec lui en parlant.)', o: 1, note: 'Lui faire gagner le temps qu’on lui prend.' },
                { id: 'court', dis: 'Une dernière chose et je te lâche.', o: 1, note: 'Respecter son temps compté.' },
                { id: 'ignore', dis: 'Laisse-les attendre, c’est plus important.', o: -2, note: 'Lui faire payer la conversation.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'retard', dis: 'Du retard dès le matin ? Tu as fini à quelle heure, hier ?', o: 1, marque: 'ecoute', note: 'Une question qui touche juste.', rep: '« Vingt et une heures. Et on me veut au quai à six. La semaine dernière, j’ai piqué du nez à un {feu|feu}. »', vers: 'recit' },
            { id: 'charger', mot: 'camion', dis: '(Prendre un carton.) Je charge avec toi. Tu as l’air crevé.', o: 1, marque: 'ecoute', note: 'Écouter en donnant un coup de main.', rep: '« Crevé, oui. J’ai piqué du nez à un {feu|feu} rouge. »', vers: 'recit' },
            { id: 'reunion', dis: 'On a une réunion à midi, tu viens ?', o: -1, note: 'Proposer un horaire qu’il n’a jamais.', rep: '« À midi je suis à quarante kilomètres. »', vers: 'repart' },
            { id: 'ca_va', dis: 'Ça va, les tournées, en ce moment ?', o: 0, marque: 'ecoute', note: 'Ouvrir sur son quotidien.', rep: '« Elles finissent tard et recommencent tôt. L’autre jour, à un {feu|feu}… »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'C’est vrai, tu n’es jamais là à midi. Elles sont comment, tes journées ?', o: 1, marque: 'ecoute', note: 'Entendre pourquoi il ne peut pas.', rep: '« Longues. J’ai piqué du nez à un {feu|feu}. »', vers: 'recit' },
        recit: [
            { id: 'danger', mot: 'feu', dis: 'À un feu ? Tu t’es fait peur ?', o: 1, note: 'Prendre le danger au sérieux.', rep: '« Très. Je n’ai rien dit : je ne veux pas perdre la {tournee|tournée}. »', vers: 'agir' },
            { id: 'droit', dis: 'Entre deux journées, il faut en principe onze heures de repos d’affilée.', o: 1, marque: 'explique', note: 'Un repère simple : onze heures.', rep: '« Neuf heures de coupure, ce n’était donc pas normal. Sans perdre ma {tournee|tournée} ? »', vers: 'agir' },
            { id: 'cafe', dis: 'Prends un bon café avant de partir.', o: -2, note: 'Un café ne remplace pas une nuit.', rep: '« J’en suis au cinquième. »', vers: 'agir' },
            { id: 'collegues', dis: 'Les autres chauffeurs, ils tiennent comment ?', o: 1, note: 'Voir qu’ils sont plusieurs.', rep: '« Les quatre ont leur histoire de feu rouge. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On reprend tes heures de départ et de retour du dernier mois.', o: 1, marque: 'aide', note: 'Les heures parlent d’elles-mêmes.', rep: '« Elles sont dans le camion, je te les envoie. »', vers: 'fin' },
            { id: 'quatre', mot: 'tournee', dis: 'Si les quatre le demandent, ils ne peuvent pas retirer quatre tournées.', o: 1, note: 'Le nombre protège.', rep: '« Quatre camions à quai, ça se verrait. »', vers: 'fin' },
            { id: 'refuse', dis: 'Refuse de partir demain matin, point.', o: -1, note: 'Le laisser seul avec le risque.', rep: '« Et c’est toi qui paies mon loyer ? »', vers: 'fin' }
        ],
        propose: ['Rejoins-nous, on est nombreux.', 'Je t’appelle, tu viens ?', 'Les chauffeurs viendraient ?', 'À quatre, vous en êtes ?'],
        carte: {
            indice: '« Quand vous vous réunissez à {midi|midi}, moi je suis à quarante {kilometres|kilomètres} d’ici. »',
            justes: [
                { id: 'juste', dis: 'On n’a pas tous les mêmes horaires. Tu donnes ce que tu peux, quand tu peux.' },
                { id: 'loin', mot: 'kilometres', dis: 'Ton avis se donne aussi depuis la route : un message, un appel, et tu comptes pareil.', note: 'Faire une place à ceux qui roulent.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'midi', dis: 'Fais un effort, c’est qu’une fois.' },
                { id: 'faux2', dis: 'La cotisation est déductible.' }
            ]
        }
    }),

    julie: scene({
        elle: true, pause: 4,
        lieu: 'Entre deux chariots de colis',
        caractere: 'Débordée',
        ouvre: '« Cent quarante {colis|colis} à l’heure. Et pour la {paie|paie}, on n’est pas pressés. »',
        retour: {
            bien: '« J’ai continué à noter sur mon calendrier. La {paie|paie} du mois, pareil : rien. »',
            mal: '« Je compte mes {colis|colis}, pas tes belles phrases. »'
        },
        sonnerie: { dit: 'Le tapis redémarre. « Allez, c’est reparti. »', proposer: 'À la pause, avec l’équipe de prépa ?', partir: 'Courage.' },
        tiers: {
            dit: '👷 Un collègue de la préparation s’arrête : « Les heures ? Laisse tomber, ça sert à rien. »',
            choix: [
                { id: 'inviter', dis: 'Toi aussi, tu en fais ? Reste deux minutes.', o: 1, note: 'Faire entrer le sceptique dans la conversation.' },
                { id: 'julie', dis: '(À elle) Et toi, qu’est-ce que tu en penses ?', o: 1, note: 'Lui rendre la parole.' },
                { id: 'clash', dis: 'C’est à cause de gens comme toi que rien ne change.', o: -2, note: 'Se fâcher avec un collègue devant elle.' }
            ]
        },
        debut: [
            { id: 'ecouter', mot: 'paie', dis: 'Qu’est-ce qui n’arrive pas, sur la paie ?', o: 1, marque: 'ecoute', note: 'Creuser sa phrase.', rep: '« L’heure en plus, aux pics. “Tu {rattraperas|rattraperas}.” Je n’ai jamais rien rattrapé. »', vers: 'recit' },
            { id: 'cadence', mot: 'colis', dis: 'Cent quarante à l’heure, tu tiens comment ?', o: 1, marque: 'ecoute', note: 'Partir de la cadence.', rep: '« En restant une heure de plus. “Tu {rattraperas|rattraperas}.” »', vers: 'recit' },
            { id: 'plains', dis: 'Vous avez au moins du travail, c’est déjà ça.', o: -2, note: 'Relativiser ce qu’elle subit.', rep: '« Du travail gratuit, oui. »', vers: 'repart' },
            { id: 'ca_va', dis: 'Je te dérange ? Deux mots en marchant.', o: 0, marque: 'ecoute', note: 'S’ajuster à son rythme.', rep: '« En marchant, alors. On reste le soir, et “tu {rattraperas|rattraperas}”. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Du travail gratuit ? Explique-moi.', o: 1, marque: 'ecoute', note: 'Reprendre ses mots.', rep: '« Des heures faites, jamais payées. “Tu {rattraperas|rattraperas}.” »', vers: 'recit' },
        recit: [
            { id: 'note', mot: 'rattraperas', dis: 'Ces heures, tu sais combien il y en a ?', o: 1, note: 'Chercher le chiffre avec elle.', rep: '« Je les note sur le {calendrier|calendrier} de ma cuisine. »', vers: 'agir' },
            { id: 'droit', dis: 'Une heure supplémentaire faite se paie majorée, ou donne un repos. “Tu rattraperas”, sans paie ni repos, ça ne tient pas.', o: 1, marque: 'explique', note: 'Répondre au « tu rattraperas ».', rep: '« Mon {calendrier|calendrier} de cuisine, ça peut servir de preuve ? »', vers: 'agir' },
            { id: 'equipe', dis: 'C’est toute l’équipe ?', o: 1, note: 'Mesurer l’ampleur.', rep: '« Toute la prépa, et depuis des années. »', vers: 'agir' },
            { id: 'partir', dis: 'Arrête de rester, pars à l’heure.', o: -1, note: 'La laisser seule face au chef.', rep: '« Et les colis qui restent, c’est sur qui ? »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On additionne ensemble les heures de ton calendrier.', o: 1, marque: 'aide', note: 'Son calendrier devient un dossier.', rep: '« Je le ramène demain. »', vers: 'fin' },
            { id: 'tous', mot: 'calendrier', dis: 'Si toute la prépa notait comme toi ?', o: 1, note: 'Étendre son idée à l’équipe.', rep: '« Je leur montre comment je fais. »', vers: 'fin' },
            { id: 'menace', dis: 'Menace le chef des prud’hommes, seule, il paiera.', o: -1, note: 'L’envoyer seule au conflit.', rep: '« Et après, c’est moi qu’on a à l’œil. »', vers: 'fin' }
        ],
        propose: ['Viens avec nous.', 'Passe à la pause, on en parle.', 'L’équipe viendrait ?', 'Toute la prépa, on y va ?'],
        carte: {
            indice: '« Tout ce qui se {preleve|prélève chaque mois}, j’ai arrêté. Même la salle de {sport|sport}. »',
            justes: [
                { id: 'juste', dis: 'C’est 1 % du salaire net, et une partie revient en crédit d’impôt.' },
                { id: 'compte', mot: 'preleve', dis: 'On pose le chiffre exact, crédit d’impôt compris, et tu le mets à côté des heures qu’on te doit.', note: 'Lui donner de quoi compter.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'sport', dis: 'Une carte, c’est plus utile que le sport.' },
                { id: 'faux2', dis: 'La carte n’oblige à aucune grève.' }
            ]
        }
    }),

    kevin: scene({
        pause: 4,
        lieu: 'À l’arrêt de bus, devant l’entrepôt',
        caractere: 'Amer',
        ouvre: '« La {prime|prime de l’équipe} ? Quelle équipe ? Moi je suis de l’{agence|agence}. »',
        retour: {
            bien: '« J’ai gardé la réponse de l’{agence|agence}. Ils disent toujours que c’est vous. »',
            mal: '« “Nos” réunions, “nos” droits… Moi je suis de l’{agence|agence}. »'
        },
        sonnerie: { dit: 'Le bus arrive. « C’est le mien. »', proposer: 'Demain au quai, avec les six de l’agence ?', partir: 'À demain.' },
        debut: [
            { id: 'ecouter', mot: 'prime', dis: 'La prime de décembre ? Tu ne l’as pas eue ?', o: 1, marque: 'ecoute', note: 'Vérifier ce qu’on croit savoir.', rep: '« Mêmes colis, mêmes samedis. Eux oui, moi non. “Toi, c’est avec ton {renvoi|agence}.” »', vers: 'recit' },
            { id: 'agence', mot: 'agence', dis: 'Et l’agence, elle dit quoi ?', o: 1, marque: 'ecoute', note: 'Suivre son fil.', rep: '« Que c’est avec Korvane. Chacun me {renvoi|renvoie} à l’autre. »', vers: 'recit' },
            { id: 'equipe', dis: 'Pour moi, tu es de l’équipe. Raconte.', o: 0, marque: 'ecoute', note: 'Le compter parmi les collègues.', rep: '« Pas pour la paie. Ils se {renvoi|renvoient} ma prime. »', vers: 'recit' },
            { id: 'embauche', dis: 'Fais-toi embaucher, et tu l’auras.', o: -2, note: 'Comme si cela dépendait de lui.', rep: '« Merci, je n’y avais pas pensé. »', vers: 'repart' }
        ],
        repart: { id: 'ecouter', dis: 'C’était maladroit. Qu’est-ce qu’on t’a répondu pour la prime ?', o: 1, marque: 'ecoute', note: 'Revenir au fait précis.', rep: '« On me {renvoi|renvoie} de l’un à l’autre. »', vers: 'recit' },
        recit: [
            { id: 'balle', mot: 'renvoi', dis: 'Ils se renvoient la balle : tu as ça par écrit ?', o: 1, note: 'Chercher la preuve du renvoi.', rep: '« Un SMS de l’agence. On est {six|six} à l’avoir reçu. »', vers: 'agir' },
            { id: 'droit', dis: 'À poste égal, un intérimaire a droit à la même rémunération que les embauchés, primes comprises.', o: 1, marque: 'explique', note: 'Le droit tranche le renvoi de balle.', rep: '« Primes comprises ? On est {six|six}, et aucun ne l’a eue. »', vers: 'agir' },
            { id: 'bebe', dis: 'Et cette prime, elle devait servir à quoi ?', o: 1, note: 'Ce que l’argent veut dire chez lui.', rep: '« On attend un enfant au printemps. »', vers: 'agir' },
            { id: 'embauches', dis: 'Les embauchés, eux, se sont battus pour l’avoir.', o: -2, note: 'Opposer embauchés et intérimaires.', rep: '« Donc c’est chacun chez soi. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On écrit à l’agence et à Korvane ensemble, pour qu’ils ne puissent plus se renvoyer.', o: 1, marque: 'aide', note: 'Fermer la porte au renvoi de balle.', rep: '« Les deux destinataires sur la même lettre. Pas bête. »', vers: 'fin' },
            { id: 'six', mot: 'six', dis: 'Et si la lettre partait à six noms ?', o: 1, note: 'À six, on ne « non-rappelle » pas si facilement.', rep: '« Je leur en parle ce soir. »', vers: 'fin' },
            { id: 'attendre', dis: 'Attends la fin de ta mission pour réclamer.', o: -1, note: 'Renvoyer à plus tard, c’est renvoyer à jamais.', rep: '« Après, je serai où ? »', vers: 'fin' }
        ],
        propose: ['Viens manifester avec nous.', 'Passe à la réunion.', 'Les six viendraient ?', 'À six, avec les embauchés ?'],
        carte: {
            indice: '« L’an {dernier|dernier}, un gars de mon agence a posé une question en réunion. On ne l’a plus {revu|revu}. »',
            justes: [
                { id: 'juste', dis: 'La direction n’a pas la liste des syndiqués : tant que tu ne le dis pas, elle ne le sait pas.' },
                { id: 'seul', mot: 'revu', dis: 'Il était seul, et tout le monde l’a vu. Ta carte, personne ne la voit, et tu ne seras pas seul.', note: 'Partir de ce qu’il a vu arriver.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'dernier', dis: 'C’était l’an dernier, les choses ont changé.' },
                { id: 'faux2', dis: 'Une partie de la cotisation revient en crédit d’impôt.' }
            ]
        }
    }),

    // ---------- Les bureaux ----------
    claire: scene({
        elle: true, pause: 4,
        lieu: 'Dans une salle de réunion vide',
        caractere: 'Réservée',
        ouvre: '« {nuit|Vingt-trois heures douze} : le dernier message d’hier. Et ce matin, j’étais en retard pour {repondre|répondre}. »',
        retour: {
            bien: '« J’ai gardé les messages, avec les heures. Il y en a eu un à {nuit|minuit}. »',
            mal: '« Je préfère ne pas en faire une affaire. Je vais {repondre|répondre} et voilà. »'
        },
        sonnerie: { dit: 'Des collègues entrent pour la réunion suivante. Elle se lève.', proposer: 'On continue à midi, dehors ?', partir: 'Quand tu veux.' },
        debut: [
            { id: 'ecouter', mot: 'nuit', dis: 'À vingt-trois heures ? Ça arrive souvent ?', o: 1, marque: 'ecoute', note: 'Relever ce qui n’est pas normal.', rep: '« Toutes les semaines. Puis il me reprend en {reunion|réunion} parce que je n’ai pas répondu. »', vers: 'recit' },
            { id: 'retard', mot: 'repondre', dis: 'En retard, à huit heures du matin ?', o: 1, marque: 'ecoute', note: 'Questionner la règle qu’on lui impose.', rep: '« D’après lui. Il l’a dit en {reunion|réunion} : “On attendait mieux d’une ingénieure.” »', vers: 'recit' },
            { id: 'cadre', dis: 'C’est le poste qui veut ça, non ? Vous êtes cadres.', o: -2, note: 'Croire que les cadres doivent tout tenir.', rep: '« Oui. C’est sûrement moi. »', vers: 'repart' },
            { id: 'ca_va', dis: 'Tu as l’air à bout. Tu dors, en ce moment ?', o: 0, marque: 'ecoute', note: 'S’inquiéter de sa santé.', rep: '« Mal. Et en {reunion|réunion}, il recommence. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Non, rien n’impose ça. Comment ça se passe, avec lui ?', o: 1, marque: 'ecoute', note: 'Corriger et écouter.', rep: '« Messages la nuit, reproches en {reunion|réunion}. »', vers: 'recit' },
        recit: [
            { id: 'corps', mot: 'reunion', dis: 'Et toi, après ces réunions, comment tu vas ?', o: 1, note: 'Ce que ça fait à la personne.', rep: '« Des palpitations dès que le {telephone|téléphone} vibre. »', vers: 'agir' },
            { id: 'droit', dis: 'Des agissements répétés qui dégradent tes conditions de travail et ta santé, c’est du harcèlement moral.', o: 1, marque: 'explique', note: 'Mettre un mot juste.', rep: '« Je n’aurais pas employé ce mot. Et pourtant, le {telephone|téléphone}, les reproches… »', vers: 'agir' },
            { id: 'eteins', dis: 'Éteins ton téléphone le soir, c’est tout.', o: -1, note: 'Lui laisser le problème à résoudre seule.', rep: '« Et le matin, j’encaisse le double. »', vers: 'agir' },
            { id: 'autres', dis: 'D’autres au bureau d’études vivent ça ?', o: 1, note: 'Sortir de l’idée que c’est elle.', rep: '« Une collègue a fini par s’arrêter. Même chef. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'On conserve les messages avec leurs heures, et tu vois le médecin du travail.', o: 1, marque: 'aide', note: 'Protéger sa santé et garder la preuve.', rep: '« Je n’aurais pas pensé au médecin du travail. »', vers: 'fin' },
            { id: 'nego', mot: 'telephone', dis: 'Le droit à la déconnexion se négocie : et si les bureaux le portaient ?', o: 1, note: 'De son cas à une revendication.', rep: '« Plusieurs s’en plaignent à voix basse. »', vers: 'fin' },
            { id: 'public', dis: 'On affiche ses messages à la cantine !', o: -2, note: 'L’exposer sans son accord.', rep: '« Surtout pas ! »', vers: 'fin' }
        ],
        propose: ['Rejoins le mouvement.', 'Viens à la réunion.', 'Tu viendrais avec d’autres des bureaux ?', 'Les bureaux avec nous ?'],
        carte: {
            indice: '« Je n’ai pas envie qu’on parle en mon {nom|nom} à la {tele|télé} un soir d’élection. »',
            justes: [
                { id: 'juste', dis: 'La CGT est indépendante des partis. Ce qu’on revendique ici, ce sont les syndiqués d’ici qui le décident.' },
                { id: 'voix', mot: 'nom', dis: 'En ton nom, c’est avec toi : avec la carte, tu votes ce qu’on dit chez Korvane.', note: 'La carte lui donne la parole, elle ne la lui prend pas.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'tele', dis: 'Ne regarde pas la télé, c’est plus simple.' },
                { id: 'faux2', dis: 'On peut payer la cotisation par prélèvement.' }
            ]
        }
    }),

    olivier: scene({
        pause: 3,
        lieu: 'À la cantine, à une table à l’écart',
        caractere: 'Prudent',
        ouvre: '« Je passe les {chiffres|chiffres}. Il vaudrait mieux que je ne les {lise|lise} pas. »',
        retour: {
            bien: '« J’ai réfléchi à ce que les élus peuvent demander. Les {chiffres|chiffres}, ce n’est pas à moi de les porter. »',
            mal: '« Ne me demande rien sur les {chiffres|chiffres}. »'
        },
        sonnerie: { dit: 'Son responsable s’assoit à la table voisine. Olivier prend son plateau.', proposer: 'On en parle hors d’ici, avec un élu ?', partir: 'Bon appétit.' },
        debut: [
            { id: 'ecouter', mot: 'lise', dis: 'Pourquoi ? Qu’est-ce que ça te fait, de les lire ?', o: 1, marque: 'ecoute', note: 'Écouter l’homme, pas les chiffres.', rep: '« Je vois ce qui remonte au groupe, et j’entends ce qu’on vous répond : “pas de {marge|marge}”. »', vers: 'recit' },
            { id: 'fuite', mot: 'chiffres', dis: 'Tu peux me les passer ? Personne ne saura.', o: -2, note: 'Ne jamais demander à un salarié de sortir des documents.', rep: '« Certainement pas. J’ai signé une clause. »', vers: 'repart' },
            { id: 'rien', dis: 'Je ne te demande aucun chiffre. Comment tu vas, toi ?', o: 1, marque: 'ecoute', note: 'Le rassurer d’entrée.', rep: '« Mal à l’aise. J’entends “pas de {marge|marge}”, et je me tais. »', vers: 'recit' },
            { id: 'compta', dis: 'Ça doit être tendu à la compta, les annonces.', o: 0, marque: 'ecoute', note: 'Ouvrir sans rien exiger.', rep: '« On baisse tous les yeux quand on annonce qu’il n’y a pas de {marge|marge}. »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Oublie ma demande, elle était mauvaise. Qu’est-ce qui te pèse ?', o: 1, marque: 'ecoute', note: 'Retirer une demande dangereuse.', rep: '« Me taire quand on vous dit “pas de {marge|marge}”. »', vers: 'recit' },
        recit: [
            { id: 'taire', mot: 'marge', dis: 'Et te taire, ça te coûte ?', o: 1, note: 'Entendre le poids du silence.', rep: '« J’ai {cinquante|cinquante-deux ans} et une clause de discrétion. Que veux-tu que je fasse ? »', vers: 'agir' },
            { id: 'droit', dis: 'Tu n’as rien à sortir : les élu·es du CSE ont le droit d’être informés sur les comptes et de se faire aider par un expert.', o: 1, marque: 'explique', note: 'La voie légale le décharge.', rep: '« Ce n’est donc pas à moi de porter ça. À {cinquante|cinquante-deux ans}, ça m’arrange. »', vers: 'agir' },
            { id: 'courage', dis: 'Il faudrait du courage, à ton âge.', o: -2, note: 'Lui faire la morale.', rep: '« Du courage, ça ne paie pas les études de mes enfants. »', vers: 'agir' },
            { id: 'craint', dis: 'Qu’est-ce que tu crains, exactement ?', o: 1, note: 'Préciser la peur pour y répondre.', rep: '« Qu’on dise que la fuite vient de moi. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'Je t’explique ce que le CSE peut demander, sans que tu dévoiles quoi que ce soit.', o: 1, marque: 'aide', note: 'L’informer sans l’exposer.', rep: '« Ça, je peux l’entendre sans risque. »', vers: 'fin' },
            { id: 'expert', mot: 'cinquante', dis: 'Avec un expert, c’est lui qui lit les comptes, pas toi.', o: 1, note: 'Déplacer la charge.', rep: '« Un expert… Ils ne pourraient plus répondre n’importe quoi. »', vers: 'fin' },
            { id: 'tract', dis: 'On écrira qu’un comptable confirme qu’il y a de l’argent.', o: -2, note: 'Le désigner, et parler pour lui.', rep: '« Tu veux me faire licencier ! »', vers: 'fin' }
        ],
        propose: ['Rejoins-nous.', 'Passe nous voir.', 'Tu verrais un élu ?', 'Par les élus, tu en es ?'],
        carte: {
            indice: '« Mon bulletin de {vote|vote}, c’est mon affaire. Je ne veux pas qu’une {carte|carte} le remplisse à ma place. »',
            justes: [
                { id: 'juste', dis: 'Ton vote est à toi. La carte engage à défendre les salariés, pas un parti.' },
                { id: 'carte', mot: 'carte', dis: 'Cette carte ne remplit aucun bulletin. Elle te donne une voix dans le syndicat, et rien d’autre ne change.', note: 'Dire ce que la carte fait, et ne fait pas.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'vote', dis: 'Tu verras, on vote tous pareil à la fin.' },
                { id: 'faux2', dis: 'La grève reste ton choix.' }
            ]
        }
    }),

    leila: scene({
        elle: true, pause: 4,
        lieu: 'Sur le trottoir, à la pause',
        caractere: 'À bout',
        ouvre: '« “{souris|Souris}”, qu’il me dit. “Les {clients|clients} préfèrent.” »',
        retour: {
            bien: '« J’en ai parlé à ma sœur. Et lui, ce matin : “{souris|souris}”. »',
            mal: '« La dernière fois, j’ai eu l’impression qu’on décidait pour moi. Lui, c’est “{souris|souris}”. »'
        },
        sonnerie: { dit: 'Elle regarde sa montre. « J’ai un rendez-vous client. »', proposer: 'Jeudi, avec une élue et les filles de l’accueil ?', partir: 'Je suis là.' },
        debut: [
            { id: 'ecouter', mot: 'souris', dis: 'Il te parle souvent comme ça ?', o: 1, marque: 'ecoute', note: 'Ne pas laisser passer la phrase.', rep: '« Des remarques sur mes jupes, des “blagues” devant les clients. Et le jour où j’ai {repondu|répondu}… »', vers: 'recit' },
            { id: 'clients', mot: 'clients', dis: 'Devant les clients aussi ?', o: 1, marque: 'ecoute', note: 'Comprendre où ça se passe.', rep: '« Surtout. Et la semaine où j’ai {repondu|répondu}, plus de gros client. »', vers: 'recit' },
            { id: 'blague', dis: 'Il plaisante, non ? Il est lourd avec tout le monde.', o: -2, note: 'Douter de ce qu’elle raconte.', rep: '« Voilà pourquoi je n’en parle à personne. »', vers: 'repart' },
            { id: 'crois', dis: 'Ce n’est pas normal. Tu veux m’en dire plus ?', o: 0, marque: 'ecoute', note: 'La croire, et la laisser choisir.', rep: '« Des remarques, des “blagues”. Et quand j’ai {repondu|répondu}… »', vers: 'recit' }
        ],
        repart: { id: 'ecouter', dis: 'Je te crois. J’ai eu tort. Qu’est-ce qui s’est passé ?', o: 1, marque: 'ecoute', note: 'Dire « je te crois ».', rep: '« J’ai {repondu|répondu} une fois. Une seule. »', vers: 'recit' },
        recit: [
            { id: 'puni', mot: 'repondu', dis: 'Et quand tu as répondu, qu’est-ce qui s’est passé ?', o: 1, note: 'Faire apparaître la sanction.', rep: '« On m’a retiré mon plus gros compte. Deux filles de l’{accueil|accueil} évitent son couloir. »', vers: 'agir' },
            { id: 'droit', dis: 'Les agissements sexistes et le harcèlement sexuel sont interdits. L’employeur doit y mettre fin, et les témoins sont protégés.', o: 1, marque: 'explique', note: 'Le droit, témoins compris.', rep: '« Les filles de l’{accueil|accueil} seraient protégées aussi ? »', vers: 'agir' },
            { id: 'moi', dis: 'Laisse, je vais lui parler, moi.', o: -2, note: 'Prendre sa place : c’est à elle de choisir.', rep: '« Non. On a assez parlé à ma place. »', vers: 'agir' },
            { id: 'vouloir', dis: 'Qu’est-ce que tu voudrais, toi ?', o: 1, note: 'La laisser fixer la suite.', rep: '« Qu’il arrête. Et récupérer mon compte. »', vers: 'agir' }
        ],
        agir: [
            { id: 'aider', dis: 'C’est toi qui choisis la suite. Si tu veux alerter les élu·es, je t’accompagne.', o: 1, marque: 'aide', note: 'Accompagner sa décision.', rep: '« Oui. Je veux les alerter. »', vers: 'fin' },
            { id: 'accueil', mot: 'accueil', dis: 'Tu voudrais en parler avec elles d’abord ?', o: 1, note: 'À trois, la parole pèse autrement.', rep: '« À trois, on ne pourra pas dire que j’invente. »', vers: 'fin' },
            { id: 'discret', dis: 'Évite-le, mets des pantalons, ça passera.', o: -2, note: 'Lui demander de changer, à elle.', rep: '« C’est à moi de me cacher ? »', vers: 'fin' }
        ],
        propose: ['Viens avec nous, on va le faire taire.', 'Si tu veux, viens à la réunion.', 'Tu viendrais avec les filles de l’accueil ?', 'Vous trois, avec nous ?'],
        carte: {
            indice: '« Je ne peux pas planter mes {clients|clients} du jour au lendemain. Avec une carte, est-ce que j’aurais encore le {choix|choix} ? »',
            justes: [
                { id: 'juste', dis: 'La carte n’oblige à aucune grève : ça reste ton choix, à chaque fois.' },
                { id: 'choix', mot: 'choix', dis: 'Tu gardes le choix, et tu gagnes une voix pour décider avec nous.', note: 'Répondre à sa question : le choix reste le sien.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'clients', dis: 'Tes clients comprendront bien une journée.' },
                { id: 'faux2', dis: 'La cotisation coûte peu après impôts.' }
            ]
        }
    })
};
