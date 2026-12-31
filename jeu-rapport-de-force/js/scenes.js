// Les conversations en scène : chacune écrite pour une personne, avec son caractère.
// On répond à ce qu'elle dit, ou on relève un mot qui compte, le temps d'une pause.
// Rien n'indique la bonne réponse : la méthode (écouter, renseigner, proposer) se découvre.
//
// Dans les paroles, {cle|des mots} marque des mots que l'on peut relever.
// Une réplique : id, dis (ce que dit Rémi), o (ouvre ou ferme), marque (écoute, droit, coup de main),
// note (ce qu'on retient à la fin), rep (la réponse), vers (la suite), mot (le mot qui la déclenche).

import { FREINS } from './donnees.js';

const PROPOSER = (dis) => ({ id: 'proposer', dis });
const PARTIR = { id: 'partir', dis: 'Je te laisse, on en reparle.' };

export const SCENES = {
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
            hesite: '« Oh, la carte… C’est gentil, on verra plus tard. »',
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
            hesite: '« Les syndicats et moi, tu sais… »',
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
            hesite: '« Hum. Faut que j’y réfléchisse. »',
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

const MOTS = /\{(\w+)\|([^}]*)\}/g;
export const sansMarques = (t) => t.replace(MOTS, '$2');
const HUMEURS = [['fermé', 'fermée'], ['sur la réserve', 'sur la réserve'], ['attentif', 'attentive'], ['ouvert', 'ouverte']];
const rang = (ouverture) => Math.max(0, Math.min(3, ouverture));

// La mécanique des scènes, ajoutée à la partie
export const SCENE = {
    // La fenêtre d'un temps de la conversation
    ficheScene(etat, choix) {
        const { p, s } = etat;
        // Un mot ne se relève que s’il vient d’être dit
        const offerts = choix.filter((c) => !c.mot || etat.ligne.includes(`{${c.mot}|`));
        const mots = {}, notes = {};
        for (const c of offerts) {
            if (c.mot) mots[c.mot] = c.id;
            notes[c.id] = c.o ?? 0;
        }
        const melanges = this.melanger(offerts.filter((c) => c.id !== 'partir'));
        const partir = offerts.find((c) => c.id === 'partir');
        return {
            genre: 'dialogue',
            titre: `${p.nom} — ${p.role}`,
            texte: sansMarques(etat.ligne),
            sousTexte: etat.dit ? `Rémi : « ${etat.dit} »` : '',
            scene: { ...this.decorScene(etat), mots, notes },
            choix: [...melanges, ...(partir ? [partir] : [])].map((c) => ({ id: c.id, label: c.dis.startsWith('(') || c.dis.startsWith('…') ? c.dis : `« ${c.dis} »`, mot: c.mot }))
        };
    },

    decorScene({ p, s, ligne, fil, pause, ouverture, carte }) {
        return {
            qui: p.id, nom: p.nom, lieu: s.lieu, caractere: s.caractere,
            humeur: rang(ouverture), elle: !!s.elle, dispose: HUMEURS[rang(ouverture)][s.elle ? 1 : 0],
            // Au moment de la carte et à la fin, on ne compte plus le temps
            pause: carte || !ligne ? null : pause, pauseMax: s.pause, ligne, fil: fil.slice(ligne ? -1 : -3)
        };
    },

    // La première rencontre, ou le retour après un « pas maintenant »
    scene(p) {
        const s = SCENES[p.id];
        const etat = {
            p, s, ligne: p.vu ? s.retour[p.vu] : s.ouvre, fil: [], dit: '',
            pause: s.pause, ouverture: p.vu === 'mal' ? 0 : 1,
            // Ce qu’on a déjà entendu n’est pas à redemander
            noeud: p.ecoute ? s.ensuite : 'debut',
            faits: new Set(), ouvert: [], ferme: [], echanges: 0, chef: false
        };
        return this.tempsScene(etat);
    },

    tempsScene(etat) {
        const { s } = etat;
        const liste = s.noeuds[etat.noeud].filter((c) => !etat.faits.has(c.id) || c.id === 'proposer');
        const fiche = this.ficheScene(etat, liste);
        fiche.suite = ([id]) => this.jouerReplique(etat, liste.find((c) => c.id === id));
        return fiche;
    },

    noter(etat, c) {
        if (c.note) (c.o < 0 || (!c.o && !c.marque) ? etat.ferme : etat.ouvert).push(c.note);
        etat.ouverture = rang(etat.ouverture + (c.o || 0));
    },

    jouerReplique(etat, c) {
        const { p, s } = etat;
        if (!c || c.id === 'partir') { p.vu ||= etat.ferme.length ? 'mal' : 'bien'; return null; }
        etat.fil.push({ moi: false, t: sansMarques(etat.ligne) });
        etat.dit = c.dis;
        if (c.id === 'proposer') return this.conclureScene(etat);

        etat.faits.add(c.id);
        etat.echanges++;
        etat.pause--;
        this.noter(etat, c);
        // Les mêmes effets qu'avant : ce qu'on a écouté compte pour le tract et le cahier
        const approche = { ecoute: 'ecouter', explique: 'expliquer', aide: 'aider' }[c.marque];
        if (approche && !p[c.marque]) this.aborder(p.id, approche);
        etat.fil.push({ moi: true, t: c.dis });
        etat.ligne = c.rep;
        etat.noeud = c.vers;

        // Le chef passe : on ne parle pas de tout devant lui
        if (s.chef && !etat.chef && etat.echanges === 1 && this.sousSurveillance) return this.passageDuChef(etat);
        return etat.pause > 0 ? this.tempsScene(etat) : this.finDePause(etat);
    },

    passageDuChef(etat) {
        etat.chef = true;
        const suite = etat.ligne, choix = etat.s.chef.choix;
        const fiche = this.ficheScene({ ...etat, ligne: etat.s.chef.dit }, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: etat.s.chef.dit }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            etat.ligne = c.o < 0 ? '« … » Il rabaisse sa visière un moment, puis reprend, plus bas. ' + suite : suite;
            return etat.pause > 0 ? this.tempsScene(etat) : this.finDePause(etat);
        };
        return fiche;
    },

    // La pause est finie : proposer maintenant, ou revenir
    finDePause(etat) {
        const { s } = etat;
        const choix = [{ id: 'proposer', dis: s.sonnerie.proposer }, { id: 'partir', dis: s.sonnerie.partir }];
        const derniere = sansMarques(etat.ligne);
        const fiche = this.ficheScene({ ...etat, ligne: s.sonnerie.dit, fil: [...etat.fil, { moi: false, t: derniere }] }, choix);
        fiche.suite = ([id]) => {
            if (id !== 'proposer') { etat.p.vu ||= etat.ferme.length ? 'mal' : 'bien'; return null; }
            etat.fil.push({ moi: false, t: derniere });
            etat.ligne = s.sonnerie.dit;
            etat.dit = s.sonnerie.proposer;
            etat.fil.push({ moi: false, t: s.sonnerie.dit });
            return this.conclureScene(etat);
        };
        return fiche;
    },

    bilanScene(etat) {
        const lignes = [];
        if (etat.ouvert.length) lignes.push({ nom: 'Ce qui a ouvert', texte: [...new Set(etat.ouvert)].join(' ') });
        if (etat.ferme.length) lignes.push({ nom: 'Ce qui a fermé', texte: [...new Set(etat.ferme)].join(' ') });
        return lignes;
    },

    habillerFin(fiche, etat) {
        // La fin se raconte sous le fil : plus de bulle à laquelle répondre
        const dernier = etat.fil[etat.fil.length - 1];
        const fil = dernier?.moi && dernier.t === etat.dit ? etat.fil : [...etat.fil, { moi: true, t: etat.dit }];
        fiche.scene = { ...this.decorScene({ ...etat, ligne: null, fil }), mots: {}, notes: {} };
        fiche.lignes = this.bilanScene(etat);
        return fiche;
    },

    // Proposer : la façon dont la conversation s'est passée pèse sur la réponse
    conclureScene(etat) {
        const { p } = etat;
        const prepare = p.ecoute || p.explique || p.aide;
        if (!prepare) etat.ferme.push('Proposer avant d’avoir écouté : c’est trop tôt.');
        const bonus = Math.max(-0.3, Math.min(0.3, 0.15 * (etat.ouverture - 2)));
        const fiche = this.aborder(p.id, 'proposer', bonus);
        p.vu = p.rejoint ? p.vu : (etat.ferme.length ? 'mal' : 'bien');
        if (p.rejoint && p.niveau < 4) {
            etat.ouverture = 3;
            fiche.suite = ([c]) => c === 'carte' ? this.sceneCarte(p, etat) : null;
        }
        return this.habillerFin(fiche, etat);
    },

    // ---------- La carte : entendre ce qui retient ----------
    sceneCarte(p, avant = null) {
        if (p.adherent) return this.dejaFait(p);
        const s = SCENES[p.id];
        const etat = {
            p, s, ligne: s.carte.hesite, fil: [], dit: 'Et si tu prenais ta carte à la CGT ? Plus on est de syndiqués, plus on pèse.',
            pause: 0, carte: true, ouverture: 2, ouvert: avant ? [...avant.ouvert] : [], ferme: avant ? [...avant.ferme] : [], erreurs: 0, faits: new Set()
        };
        etat.fil.push({ moi: true, t: etat.dit });
        return this.tempsHesitation(etat);
    },

    tempsHesitation(etat) {
        const { p } = etat;
        const choix = [
            { id: 'demander', dis: 'Qu’est-ce qui te fait hésiter ?', o: 1, note: 'Demander avant de répondre.' },
            { id: 'plaider', dis: 'Fais-moi confiance, tu as tout à y gagner.', o: -1, note: 'Répondre sans avoir compris ne lève aucun frein.' },
            { id: 'deviner', dis: FREINS[p.frein === 'cout' ? 'temps' : 'cout'].devine.replace(/[«»]/g, '').trim(), o: -1, note: 'Deviner à sa place ferme la porte.' }
        ].filter((c) => !etat.faits.has(c.id));
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            etat.faits.add(id);
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (id === 'demander') { etat.ligne = etat.s.carte.indice; return this.tempsFrein(etat); }
            etat.ligne = id === 'plaider' ? '« Tu ne m’as même pas demandé ce qui me gêne. »' : '« Non… ce n’est pas ça. »';
            if (++etat.erreurs >= 2) return this.resterLa(etat);
            return this.tempsHesitation(etat);
        };
        return fiche;
    },

    tempsFrein(etat) {
        const { p, s } = etat, carte = s.carte;
        let fausses = carte.fausses.filter((c) => !etat.faits.has(c.id));
        // Qui s’est formé à la syndicalisation écarte parfois une fausse piste
        if (!etat.ecartee && this.suivies.includes('renforcer') && this.rng() < this.maitriseEnDirect('renforcer')) etat.ecartee = fausses[fausses.length - 1]?.id;
        fausses = fausses.filter((c) => c.id !== etat.ecartee);
        const choix = [...carte.justes.map((c) => ({ ...c, o: 1, juste: true })), ...fausses.map((c) => ({ ...c, o: -1, note: 'Une réponse toute faite, à côté de son frein.' }))];
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (c.juste) {
                if (!carte.relance) return this.conclureCarte(etat);
                etat.ligne = carte.relance.dit;
                return this.tempsRelance(etat);
            }
            etat.faits.add(id);
            etat.ligne = `« Non, ce n’est pas ça. » ${carte.indice}`;
            if (++etat.erreurs >= 2) return this.resterLa(etat);
            return this.tempsFrein(etat);
        };
        return fiche;
    },

    tempsRelance(etat) {
        const choix = etat.s.carte.relance.choix.map((c) => ({ ...c, o: c.id === 'juste' ? 1 : -1, note: c.id === 'juste' ? 'La réponse à la question d’après compte autant.' : 'À la dernière question, une réponse toute faite.' }));
        const fiche = this.ficheScene(etat, choix);
        fiche.suite = ([id]) => {
            const c = choix.find((x) => x.id === id);
            if (!c) return null;
            this.noter(etat, c);
            etat.fil.push({ moi: false, t: sansMarques(etat.ligne) }, { moi: true, t: c.dis });
            etat.dit = c.dis;
            if (c.id !== 'juste') etat.erreurs += 2;
            return this.conclureCarte(etat);
        };
        return fiche;
    },

    conclureCarte(etat) {
        const { p } = etat;
        const fiche = this.conclureAdhesion(p, 0.97 - 0.22 * etat.erreurs, FREINS[p.frein].nom);
        etat.ouverture = p.adherent ? 3 : 1;
        return this.habillerFin(fiche, etat);
    },

    resterLa(etat) {
        const fiche = this.pasEncore('Pas encore', '« Non, vraiment. Une autre fois. »', `Son frein, c’était ${FREINS[etat.p.frein].nom}.`);
        etat.ouverture = 0;
        return this.habillerFin(fiche, etat);
    }
};
