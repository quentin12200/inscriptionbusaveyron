// Ce que chacun·e dit, et ce que Rémi peut répondre. La mécanique est dans scenes.js.
//
// Dans les paroles, {cle|des mots} marque des mots que l'on peut relever.
// Une réplique : id, dis (ce que dit Rémi), o (ouvre ou ferme), marque (écoute, droit, coup de main),
// note (ce qu'on retient à la fin), rep (la réponse), vers (la suite), mot (le mot qui la déclenche).
// « carte » sert quand le frein de la personne est celui de son histoire ; s'il a été tiré au sort
// autrement à cette partie, la scène prend les arguments généraux.

import { AUTRES_SCENES } from './scenes-autres.js';
import { VOISINS_SCENES } from './scenes-voisins.js';

export const PROPOSER = (dis) => ({ id: 'proposer', dis });
export const PARTIR = { id: 'partir', dis: 'Je te laisse, on en reparle.' };

const PREMIERES = {
    // ---------- Samira : pressée ----------
    samira: {
        lieu: 'À la machine à café, trois minutes avant la reprise',
        caractere: 'Pressée',
        elle: true,
        pause: 4,
        ensuite: 'recit',
        ouvre: '« Encore un {texto|texto du chef} hier soir. J’ai arrêté de {projets|faire des projets}. »',
        retour: {
            bien: '« Ah, c’est toi. J’ai repensé à ce qu’on disait sur les {texto|textos}. Mais je n’ai pas décidé. »',
            mal: '« Tu reviens ? La dernière fois, tu allais plus vite que moi. Ce {texto|texto}, tu veux savoir ou pas ? »'
        },
        sonnerie: { dit: 'La sonnerie. « Faut que j’y retourne. »', proposer: 'Demain à la pause, avec la ligne 2 ?', partir: 'Vas-y. On reprendra.' },
        noeuds: {
            debut: [
                { id: 'ecouter', mot: 'texto', dis: 'Un texto hier soir ? Il disait quoi ?', o: 1, marque: 'ecoute', note: 'Partir de ses mots à elle.', rep: '« “Demain tu es du matin.” À vingt et une heures. Je prends à cinq heures, et {petits|l’école de mes petits} ouvre à huit heures et demie. »', vers: 'recit' },
                { id: 'projets', mot: 'projets', dis: 'Des projets, comme quoi ?', o: 1, marque: 'ecoute', note: 'Une question ouverte sur sa vie.', rep: '« Juste un mercredi avec {petits|les petits}. Savoir à l’avance si je serai là. »', vers: 'recit' },
                { id: 'demande', dis: 'Ça n’a pas l’air d’aller. Qu’est-ce qui se passe ?', o: 0, marque: 'ecoute', note: 'Ouvrir la porte, sans la pousser.', rep: '« Les horaires. Ce {texto|texto} du soir, encore. “Demain tu es du matin.” »', vers: 'recit' },
                { id: 'expliquer', dis: 'Tu sais qu’ils n’ont pas le droit de faire ça ?', o: 0, note: 'Parler droit avant d’avoir écouté : ça glisse.', rep: '« Le droit… J’ai pas le temps de lire le code du travail, moi. »', vers: 'repart' },
                { id: 'collegue', dis: 'M’en parle pas, moi le chef me saoule, si tu savais…', o: -1, note: 'Parler de soi coupe son récit.', rep: '« Ouais. Bon. »', vers: 'repart' },
                PROPOSER('Faut qu’on s’y mette tous. Viens avec nous !'),
                PARTIR
            ],
            repart: [
                { id: 'ecouter', dis: 'Pardon, je vais vite. Raconte-moi, ce qui s’est passé.', o: 1, marque: 'ecoute', note: 'Revenir en arrière et écouter.', rep: '« Un texto à vingt et une heures : “Demain tu es du matin.” Et {petits|l’école de mes petits} n’ouvre qu’à huit heures et demie. »', vers: 'recit' },
                PROPOSER('Alors viens à la réunion, tu verras.'),
                PARTIR
            ],
            recit: [
                { id: 'petits', mot: 'petits', dis: 'Et ce matin, tes petits, tu as fait comment ?', o: 1, note: 'Revenir à ce qui compte pour elle.', rep: '« J’ai réveillé ma voisine. Je ne peux pas lui faire ça toutes les semaines. La ligne 2 non plus n’en peut plus, on râle {seules|chacune de notre côté}. »', vers: 'appui' },
                { id: 'ligne', dis: 'Toute la ligne reçoit les mêmes ?', o: 1, note: 'Voir qu’elle n’est pas seule.', rep: '« La ligne 2, oui. On râle {seules|chacune de notre côté}. »', vers: 'appui' },
                { id: 'droit', dis: 'Un changement d’horaires s’annonce à l’avance : en principe, sept jours.', o: 1, marque: 'explique', note: 'Le droit, sur son problème à elle.', rep: '« Sept jours ? Ils me préviennent la veille ! J’ai gardé tous les messages. »', vers: 'appui' },
                { id: 'ailleurs', dis: 'Franchement, tu devrais chercher ailleurs.', o: -2, note: 'Lui dire de partir, ce n’est pas être avec elle.', rep: '« Merci du conseil. »', vers: 'appui' },
                PROPOSER('Tu viendrais en parler à plusieurs ?'),
                PARTIR
            ],
            appui: [
                { id: 'aider', dis: 'On range tes textos par date, et je t’aide à écrire à la direction.', o: 1, marque: 'aide', note: 'Un coup de main concret.', rep: '« Tu ferais ça ? J’ai tout. Onze changements en deux mois. »', vers: 'fin' },
                { id: 'ensemble', mot: 'seules', dis: 'Et si la ligne 2 arrêtait de râler chacune de son côté ?', o: 1, note: 'C’est à plusieurs que ça pèse.', rep: '« Faudrait déjà qu’on se parle. À la pause, peut-être… »', vers: 'fin' },
                { id: 'moi', dis: 'T’inquiète, je vais régler ça.', o: -1, note: 'Promettre de régler à sa place : la force, c’est le collectif.', rep: '« Toi tout seul ? »', vers: 'fin' },
                PROPOSER('On va voir les autres de la ligne 2 ensemble ?'),
                PARTIR
            ],
            fin: [
                PROPOSER('Alors, on y va à plusieurs. Tu en es ?'),
                PARTIR
            ]
        },
        carte: {
            indice: '« Le soir, {petits|je récupère les petits}, les devoirs, le repas, et {neuf|à neuf heures je tombe}. »',
            justes: [
                { id: 'juste', dis: 'On n’a pas tous les mêmes soirées. Tu donnes ce que tu peux, quand tu peux.' },
                { id: 'pause', mot: 'petits', dis: 'Et si les réunions se tenaient à la pause, pas le soir ?', note: 'Adapter le syndicat à sa vie, pas l’inverse.' }
            ],
            fausses: [
                { id: 'faux1', dis: 'La cotisation, c’est 1 % du salaire, presque rien après impôts.' },
                { id: 'faux2', dis: 'La carte n’oblige à aucune grève.' }
            ]
        }
    },

    // ---------- Bruno : en colère ----------
    bruno: {
        lieu: 'À son poste de soudure, la visière relevée',
        caractere: 'En colère',
        pause: 4,
        ensuite: 'vent',
        ouvre: '« Approche pas trop, {yeux|ça pique encore les yeux}. Et viens pas me parler de réunion. »',
        retour: {
            bien: '« Te revoilà. J’ai toussé toute la nuit. {yeux|Mes yeux} aussi. »',
            mal: '« Encore toi ? J’ai pas besoin qu’on me calme. J’ai besoin d’air. {yeux|Regarde mes yeux}. »'
        },
        chef: {
            dit: '👔 Le chef d’atelier s’approche des postes.',
            choix: [
                { id: 'discret', dis: 'Alors, ce match d’hier soir ?', o: 1, note: 'Protéger la conversation devant le chef.' },
                { id: 'rdv', dis: '(Plus bas) On finit au vestiaire ?', o: 1, note: 'Choisir un endroit à l’abri.' },
                { id: 'fort', dis: 'Qu’il entende ! On continue.', o: -2, note: 'Devant le chef, on l’expose : il se ferme.' }
            ]
        },
        sonnerie: { dit: 'La pièce suivante arrive. « J’ai du boulot. »', proposer: 'Ce midi, avec les autres soudeurs ?', partir: 'Je repasse.' },
        noeuds: {
            debut: [
                { id: 'ecouter', dis: 'Vas-y. Qu’est-ce qui ne va pas ?', o: 1, marque: 'ecoute', note: 'Laisser sortir la colère.', rep: '« L’{aspiration|aspiration} est morte depuis l’hiver. On m’a dit d’ouvrir la porte. La PORTE ! »', vers: 'vent' },
                { id: 'fumee', mot: 'yeux', dis: 'Tes yeux, ce sont les fumées ?', o: 1, marque: 'ecoute', note: 'Relever ce qu’il montre.', rep: '« Évidemment. L’{aspiration|aspiration} est morte depuis l’hiver. »', vers: 'vent' },
                { id: 'calme', dis: 'Calme-toi, on va en discuter tranquillement.', o: -2, note: 'Dire « calme-toi » à quelqu’un en colère le fait monter.', rep: '« Que je me calme ? Tu respires ça, toi ? »', vers: 'repart' },
                PROPOSER('Signe avec nous, ça va bouger.'),
                PARTIR
            ],
            repart: [
                { id: 'ecouter', dis: 'Tu as raison, j’ai été maladroit. Dis-moi.', o: 1, marque: 'ecoute', note: 'Reconnaître sa maladresse.', rep: '« Depuis l’hiver, plus d’{aspiration|aspiration}. Voilà. »', vers: 'vent' },
                PROPOSER('Viens à la réunion, tu le diras à tout le monde.'),
                PARTIR
            ],
            vent: [
                { id: 'silence', dis: '… (Ne rien dire, le laisser finir.)', o: 1, note: 'Se taire, c’est aussi écouter.', rep: '« Le soir je tousse jusqu’à minuit. Et les {autres|trois autres soudeurs} pareil. »', vers: 'agir' },
                { id: 'signale', mot: 'aspiration', dis: 'Tu l’as signalée, cette panne ?', o: 1, note: 'Chercher les faits avec lui.', rep: '« Deux fois. De vive voix. Ils ont “noté”. Les {autres|autres soudeurs} aussi ont râlé. »', vers: 'agir' },
                { id: 'droit', dis: 'Les fumées doivent être captées à la source. Une porte ouverte, ça ne compte pas.', o: 1, marque: 'explique', note: 'Le droit donne une prise à la colère.', rep: '« Donc c’est pas moi qui suis douillet. »', vers: 'agir' },
                { id: 'petition', dis: 'J’ai la solution : une pétition !', o: -1, note: 'Une solution avant la fin de son histoire.', rep: '« Une pétition. Et je la respire, ta pétition ? »', vers: 'agir' },
                PROPOSER('Alors on se bouge. Tu viens ?'),
                PARTIR
            ],
            agir: [
                { id: 'aider', dis: 'On l’écrit ensemble, daté, et tu gardes une copie.', o: 1, marque: 'aide', note: 'Transformer la colère en trace écrite.', rep: '« Une trace… Ça, ils ne pourront pas dire qu’ils ne savaient pas. »', vers: 'fin' },
                { id: 'collectif', mot: 'autres', dis: 'Les trois autres le signeraient avec toi ?', o: 1, note: 'Sa colère est celle de l’équipe.', rep: '« Eux ? Ils en ont ras le bol. »', vers: 'fin' },
                { id: 'fichus', dis: 'De toute façon la direction s’en fiche de nous.', o: -1, note: 'En rajouter sur la colère sans proposer de prise n’avance à rien.', rep: '« Ben alors pourquoi tu viens me voir ? »', vers: 'fin' },
                PROPOSER('Vous y allez à quatre, et je viens avec vous ?'),
                PARTIR
            ],
            fin: [
                PROPOSER('Alors, à plusieurs. Tu en es ?'),
                PARTIR
            ]
        },
        carte: {
            indice: '« Mon {beau|beau-frère} dit toujours : ceux-là disent non {avant|avant d’avoir lu}. J’ai pas envie de gueuler pour gueuler. »',
            justes: [
                { id: 'juste', dis: 'Juge sur ce qu’on fait ici : ton aspiration, on la suit jusqu’à la réparation.' },
                { id: 'lire', mot: 'avant', dis: 'Ici on lit d’abord, et ce sont les syndiqués qui décident quoi répondre. Viens voir.', note: 'Lui donner de quoi juger lui-même.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'beau', dis: 'Ton beau-frère n’y connaît rien.' },
                { id: 'faux2', dis: 'La CGT est indépendante des partis.' }
            ]
        }
    },

    // ---------- Karim : méfiant ----------
    karim: {
        lieu: 'Sur le parking, les clés à la main',
        caractere: 'Méfiant',
        pause: 3,
        ensuite: 'preuve',
        ouvre: '« Si c’est pour un {tract|tract}, garde-le. Moi, je {regle|règle les machines} : je crois ce que je vois. »',
        retour: {
            bien: '« J’ai ressorti mes papiers. Mais je {regle|règle les machines}, pas les affaires des autres. »',
            mal: '« Les grandes phrases, j’ai donné. Moi je {regle|règle les machines}. »'
        },
        sonnerie: { dit: 'Il ouvre sa portière. « Faut que j’y aille. »', proposer: 'On regarde ça jeudi, avec les deux opératrices ?', partir: 'Bonne route.' },
        noeuds: {
            debut: [
                { id: 'ecouter', mot: 'regle', dis: 'Justement, ces machines, tu les règles depuis quand ?', o: 1, marque: 'ecoute', note: 'Partir de son métier.', rep: '« Un an sur les nouvelles lignes. Je forme les nouveaux. Et ma {fiche|fiche de paie} n’a pas bougé. »', vers: 'preuve' },
                { id: 'question', dis: 'Pas de tract. Juste une question.', o: 0, rep: '« Pose. »', vers: 'repart' },
                { id: 'slogan', dis: 'Salaires, emplois, dignité : c’est maintenant qu’il faut se battre !', o: -1, note: 'Un slogan à quelqu’un qui veut du concret.', rep: '« Voilà. Exactement ce que je disais. »', vers: 'repart' },
                PROPOSER('Rejoins-nous, on est de plus en plus nombreux.'),
                PARTIR
            ],
            repart: [
                { id: 'ecouter', dis: 'Sur ta fiche de paie, ton travail se voit ?', o: 1, marque: 'ecoute', note: 'Une question précise, sur lui.', rep: '« Non. Même niveau qu’à mon embauche. Ma {fiche|fiche} n’a pas bougé, alors que je forme les nouveaux. »', vers: 'preuve' },
                PROPOSER('Viens au moins à la réunion.'),
                PARTIR
            ],
            preuve: [
                { id: 'fiche', mot: 'fiche', dis: 'Ta fiche, elle dit quoi exactement ?', o: 1, note: 'Faire parler les faits.', rep: '« Le même niveau qu’à mon embauche. “On en reparlera”, à chaque entretien. »', vers: 'agir' },
                { id: 'droit', dis: 'La classification suit le travail que tu fais vraiment. La convention collective donne les critères.', o: 1, marque: 'explique', note: 'Du vérifiable, pas des promesses.', rep: '« Des critères écrits ? Montre. »', vers: 'agir' },
                { id: 'garanti', dis: 'Avec nous, je te garantis une augmentation.', o: -2, note: 'Promettre ce qu’on ne peut pas tenir : il décroche.', rep: '« Tu la signes de ta main, ta garantie ? »', vers: 'agir' },
                PROPOSER('Ça se réglera avec le syndicat. Tu viens ?'),
                PARTIR
            ],
            agir: [
                { id: 'aider', dis: 'On compare ton travail aux critères, ligne par ligne. Tu jugeras.', o: 1, marque: 'aide', note: 'Le laisser juger sur pièces.', rep: '« Ça, ça me va. Apporte-les. »', vers: 'fin' },
                { id: 'autres', dis: 'Tu es le seul à faire du réglage sans que ça se voie ?', o: 1, note: 'Son cas n’est pas isolé.', rep: '« Non… deux opératrices aussi. »', vers: 'fin' },
                { id: 'exemple', dis: 'Fais confiance, ça a marché ailleurs.', o: -1, note: '« Fais confiance » n’est pas une preuve.', rep: '« Ailleurs, c’est ailleurs. »', vers: 'fin' },
                PROPOSER('Avec les deux opératrices, vous portez le dossier ensemble ?'),
                PARTIR
            ],
            fin: [
                PROPOSER('Alors, on le porte à plusieurs. Tu en es ?'),
                PARTIR
            ]
        },
        carte: {
            indice: '« Si un jour vous {debraye|débrayez} et que moi je ne veux pas, avec {carte|une carte dans la poche}, je passe pour quoi ? »',
            justes: [
                { id: 'juste', dis: 'Pour quelqu’un qui a une voix. La grève reste ton choix, à chaque fois.' },
                { id: 'voix', mot: 'carte', dis: 'La carte ne t’oblige à rien : elle te donne surtout le droit de décider avec nous.', note: 'La carte, c’est une voix, pas une obligation.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'debraye', dis: 'Un débrayage, c’est rare, t’inquiète.' },
                { id: 'faux2', dis: 'La cotisation, ça revient à très peu après impôts.' }
            ],
            relance: {
                dit: '« Et si l’assemblée vote le contraire de ce que je pense ? »',
                choix: [
                    { id: 'juste', dis: 'Tu auras dit ce que tu penses avant le vote. Et personne ne débraie à ta place.' },
                    { id: 'faux1', dis: 'La majorité a toujours raison.' },
                    { id: 'faux2', dis: 'Ça n’arrive jamais, on est tous d’accord.' }
                ]
            }
        }
    }
};

export const SCENES = { ...PREMIERES, ...AUTRES_SCENES, ...VOISINS_SCENES };
