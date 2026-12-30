// Dix situations tirées de problèmes vus dans des courriers, relues par l’union locale.
// Les noms sont inventés, les métiers changés : ni lieu, ni date, ni montant.
// Dans chaque liste de réponses, la première est la bonne.

const CONVENTION = 'La convention collective ou un accord d’entreprise peut ajouter des droits.';

export const SITUATIONS = [
    // ---------- À Korvane ----------
    {
        id: 'sit-reunion', lieu: 'korvane', qui: 'Élodie', de: 'Bureaux', titre: 'Des hurlements en réunion',
        entend: '« Il m’a traitée d’incapable devant tout le service. »',
        ecouter: ['La laisser raconter, et demander qui était là', 'Lui dire que c’est un coup de colère, ça passera', 'Aller trouver le chef tout de suite'],
        frein: '« Ce sera ma parole contre la sienne. »',
        renseigner: ['Expliquer : les agissements répétés de harcèlement moral sont interdits, et qui témoigne de bonne foi ne peut pas être sanctionné', 'Reconnaître qu’on ne peut rien prouver'],
        aider: ['Faire noter à chacun ce qu’il a vu, avec la date et les mots, puis alerter l’employeur, le médecin et l’inspection du travail', 'Lui conseiller de ne plus venir aux réunions'],
        loi: 'Code du travail, articles L1152-1 et L1152-2.',
        apprend: 'Passer d’une plainte isolée à des faits établis à plusieurs.'
    },
    {
        id: 'sit-ecart', lieu: 'korvane', qui: 'Mathis', de: 'Entrepôt', titre: 'Mis à l’écart par des collègues',
        entend: '« Ils ne me passent plus les consignes, et le chef regarde ailleurs. »',
        ecouter: ['Écouter, et demander depuis quand et dans quelles situations', 'Aller demander aux autres qui a raison', 'Lui dire de faire un effort avec l’équipe'],
        frein: '« Le syndicat ne va pas prendre parti entre salariés. »',
        renseigner: ['Expliquer : on n’arbitre pas la querelle, on exige que l’employeur prévienne le harcèlement et protège la santé', 'Confirmer que le syndicat ne s’en mêle pas'],
        aider: ['Noter les faits, voir le médecin du travail, demander par écrit des mesures', 'Organiser une explication entre eux à la pause'],
        loi: 'Code du travail, articles L1152-4 et L4121-1.',
        apprend: 'Le syndicat n’arbitre pas une querelle : il exige la prévention.'
    },
    {
        id: 'sit-therapeutique', lieu: 'korvane', qui: 'Patrice', de: 'Gardiennage', titre: 'Le temps partiel thérapeutique oublié',
        entend: '« Le médecin a dit des matinées. On me met encore de nuit. »',
        ecouter: ['Écouter, et regarder avec lui les plannings des dernières semaines', 'Lui conseiller d’échanger ses nuits avec un collègue', 'Lui demander des détails sur sa maladie'],
        frein: '« J’ai déjà l’air d’un boulet. »',
        renseigner: ['Rappeler : le médecin du travail peut proposer un aménagement, et l’employeur doit en tenir compte ou motiver son refus par écrit', 'Lui dire de patienter le temps que ça s’arrange'],
        aider: ['Comparer les horaires préconisés et les horaires faits, saisir le médecin du travail, écrire à l’employeur', 'Attendre la prochaine visite médicale'],
        loi: 'Code du travail, articles L4624-3 et L4624-6.',
        apprend: 'La santé au travail est une porte d’entrée, et un sujet pour la commission santé, sécurité et conditions de travail.'
    },
    {
        id: 'sit-bulletins', lieu: 'korvane', qui: 'Jordan', de: 'Atelier', titre: 'Des bulletins de paie incompréhensibles',
        entend: '« Depuis mon arrêt maladie, je n’y comprends plus rien. »',
        ecouter: ['Lui demander d’apporter ses bulletins, et ce qui l’inquiète', 'Le renvoyer au service paie sans accompagnement', 'Lui dire que personne ne comprend sa fiche de paie'],
        frein: '« Les syndicats, c’est pour les grèves. »',
        renseigner: ['Expliquer : le bulletin doit détailler les heures, les sommes et les retenues, et on peut le lire ensemble', 'Lui proposer d’abord la carte'],
        aider: ['Reprendre ligne par ligne avec les décomptes de la Sécu et de la prévoyance, puis demander une explication écrite', 'Lui envoyer un lien sur internet'],
        loi: 'Code du travail, articles L3243-2 et R3243-1.',
        apprend: 'Un service rendu ouvre la discussion sur l’adhésion.'
    },
    {
        id: 'sit-forfait', lieu: 'korvane', qui: 'Véronique', de: 'Bureaux', titre: 'La cadre au forfait-jours',
        entend: '« Deux cents mails le dimanche. Personne ne compte mes journées. »',
        ecouter: ['L’écouter sur sa charge et ses soirées, sans juger son statut', 'Lui dire qu’avec son salaire elle peut s’organiser', 'Lui répondre que la priorité, c’est l’atelier'],
        frein: '« Je suis cadre, le syndicat ce n’est pas pour moi. »',
        renseigner: ['Expliquer : l’employeur doit s’assurer régulièrement que la charge reste raisonnable, et la CGT a une organisation pour les cadres, l’UGICT', 'Admettre que le syndicat est surtout pour les ouvriers'],
        aider: ['Tenir un relevé des journées et des soirées, puis demander l’entretien sur la charge', 'Lui conseiller de couper son téléphone, sans rien dire'],
        loi: 'Code du travail, article L3121-60.',
        apprend: 'S’adresser aux cadres, avec l’UGICT-CGT.',
        prudence: 'Quand ce suivi manque, la question des heures supplémentaires est à faire vérifier par un·e juriste.'
    },

    // ---------- À la permanence de l’union locale : des salarié·es sans CSE ----------
    {
        id: 'sit-salaire', lieu: 'ul', semaine: 1, qui: 'Amina', de: 'Un hôtel — à la permanence', titre: 'Un salaire en retard, et en deux fois',
        entend: '« La moitié est arrivée, le reste on verra. »',
        ecouter: ['La laisser expliquer, et demander depuis quand', 'Lui dire que l’hôtellerie, c’est toujours comme ça', 'Appeler le patron devant elle'],
        frein: '« Le patron a des difficultés, je ne veux pas l’enfoncer. »',
        renseigner: ['Comprendre son souci, et rappeler que le salaire est mensuel et versé une fois par mois', 'Lui conseiller d’attendre que ça aille mieux'],
        aider: ['Réunir les relevés bancaires, écrire en recommandé, puis saisir les prud’hommes en référé si besoin', 'Publier le nom de l’hôtel sur les réseaux'],
        loi: 'Code du travail, article L3242-1.',
        apprend: 'Comprendre quelqu’un sans le laisser renoncer à ses droits.'
    },
    {
        id: 'sit-miseapied', lieu: 'ul', semaine: 2, qui: 'Théo', de: 'Un garage — à la permanence', titre: 'Mis à pied, et convoqué',
        entend: '« On m’a dit de rentrer chez moi. L’entretien est la semaine prochaine. »',
        ecouter: ['Le faire asseoir, lire la convocation avec lui, et reprendre les faits', 'Lui dire que c’est sûrement déjà fini', 'Lui demander d’abord s’il est syndiqué'],
        frein: '« Je ne connais personne chez vous. »',
        renseigner: ['Expliquer : sans représentants du personnel, un conseiller du salarié peut l’accompagner, et la mise à pied conservatoire n’est pas la sanction', 'Lui dire qu’il faut adhérer avant qu’on l’aide'],
        aider: ['Préparer l’entretien ensemble, et l’accompagner', 'Lui écrire une lettre de démission'],
        loi: 'Code du travail, articles L1232-4 et L1332-3.',
        apprend: 'À quoi sert l’union locale là où il n’y a pas de syndicat.'
    },
    {
        id: 'sit-heures', lieu: 'ul', semaine: 3, qui: 'Laura', de: 'Un commerce — à la permanence', titre: 'Des tâches en plus, des heures non payées',
        entend: '« Je fais le travail d’un responsable, au salaire d’un vendeur. Je veux partir. »',
        ecouter: ['Écouter ce qu’elle fait vraiment dans une journée', 'Lui dire que démissionner est le plus simple', 'Lui répondre qu’elle aurait dû refuser'],
        frein: '« Je veux juste m’en aller, pas me battre. »',
        renseigner: ['Expliquer : les heures supplémentaires sont majorées ou récupérées, ses notes comptent comme preuve, on peut réclamer jusqu’à trois ans, et une rupture conventionnelle ne s’impose à personne', 'La laisser démissionner aujourd’hui'],
        aider: ['Ouvrir un carnet d’heures et comparer ses tâches avec la classification de la convention', 'Rédiger sa démission avec elle'],
        loi: 'Code du travail, articles L3121-28, L3171-4, L3245-1 et L1237-11.',
        apprend: 'Ne pas démissionner à chaud.'
    },
    {
        id: 'sit-rupture', lieu: 'ul', semaine: 3, qui: 'Enzo', de: 'Un restaurant — à la permanence', titre: 'Une rupture conventionnelle à signer',
        entend: '« On me propose une rupture. Il faut signer vendredi. »',
        ecouter: ['Demander ce qu’on lui propose, et ce que lui souhaite', 'Lui dire de signer vite avant qu’ils changent d’avis', 'Lui dire de ne surtout jamais signer'],
        frein: '« Puisque je pars, à quoi bon adhérer ? »',
        renseigner: ['Expliquer : il peut se faire assister, il a quinze jours calendaires pour se rétracter, l’indemnité a un minimum légal, et la carte le suit ensuite', 'Admettre que la carte ne lui servirait plus à rien'],
        aider: ['Faire le compte des heures et des primes dues avant de signer', 'Signer à sa place pour aller plus vite'],
        loi: 'Code du travail, articles L1237-12 et L1237-13.',
        apprend: 'La continuité syndicale quand on quitte l’entreprise.'
    },
    {
        id: 'sit-conges', lieu: 'ul', semaine: 4, qui: 'Christelle', de: 'L’aide à domicile — à la permanence', titre: 'Des congés imposés pendant le préavis',
        entend: '« J’ai démissionné. On m’a mise en congés sans me demander. »',
        ecouter: ['Demander quand les dates ont été fixées, et regarder les plannings', 'Lui dire de profiter des vacances', 'Lui reprocher d’avoir démissionné'],
        frein: '« Je change de boulot, c’est trop tard. »',
        renseigner: ['Expliquer : sauf accord ou circonstances exceptionnelles, des dates de congés fixées ne changent pas à moins d’un mois du départ', 'Confirmer qu’il n’y a plus rien à faire'],
        aider: ['Relire la convention collective, écrire à l’employeur, et l’orienter vers le syndicat de son futur travail', 'Lui conseiller de ne plus répondre à l’employeur'],
        loi: 'Code du travail, articles L3141-16 et L1237-1.',
        apprend: 'Orienter la personne vers le syndicat de son futur travail.',
        prudence: 'L’effet de ces congés sur la date de fin du préavis est à faire vérifier par un·e juriste.'
    }
];

// Le répit entre deux situations à Korvane, en secondes de jeu
export const ENTRE_SITUATIONS = 60;

export const situation = (id) => SITUATIONS.find((s) => s.id === id) || null;

// Les trois temps d’une situation. « ordre » mélange les réponses ; « conclure » reçoit le nombre
// de bonnes réponses et ce qui aurait aidé, et rend la dernière fenêtre
export function dialogueSituation(s, { ordre, conclure }) {
    const temps = [
        { nom: 'Écouter', texte: s.entend, reponses: s.ecouter },
        { nom: 'Renseigner', texte: s.frein, reponses: s.renseigner },
        { nom: 'Proposer', texte: 'Et maintenant, que proposes-tu ?', reponses: s.aider }
    ];
    const manques = [];
    const pas = (i, bons) => ({
        genre: 'dialogue', etape: i + 1, situation: true,
        titre: `${s.qui} · ${s.titre}`,
        texte: temps[i].texte,
        choix: ordre(temps[i].reponses.map((label, j) => ({ id: j ? `esquive${j > 1 ? j : ''}` : 'oui', label })))
            .concat(i ? [] : { id: 'non', label: 'Plus tard' }),
        suite: ([c]) => {
            if (c === 'non') return null;
            if (c !== 'oui') manques.push({ nom: temps[i].nom, texte: temps[i].reponses[0] });
            const total = bons + (c === 'oui' ? 1 : 0);
            return i < temps.length - 1 ? pas(i + 1, total) : conclure(total, manques);
        }
    });
    return pas(0, 0);
}

// La fenêtre de fin : ce qui s’est passé, ce qui aurait aidé, ce qu’on retient et la loi
export const bilanSituation = (s, titre, texte, manques) => ({
    genre: 'dialogue', titre, texte,
    lignes: manques.length ? manques : undefined,
    sousTexte: `À retenir : ${s.apprend}\n${s.loi} ${CONVENTION}${s.prudence ? `\n${s.prudence}` : ''}`,
    choix: [{ id: 'ok', label: 'Continuer' }]
});
