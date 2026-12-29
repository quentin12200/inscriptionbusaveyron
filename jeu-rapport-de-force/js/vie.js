// La vie syndicale : relais de terrain, syndicat, tournée sécurité, information,
// liens avec les autres syndicats et nouveau cycle. Ces méthodes complètent la classe Partie.

import { EFFECTIF, PRINCIPES, DANGERS, AUTRES_SYNDICATS, REVENDICATIONS } from './donnees.js';

export const SEUIL_SYNDICAT = 20;
const ADHERENTS_RELAIS = 10;

export const VIE = {
    // ---------- Les relais de terrain : ces métiers qui voient tout le monde ----------
    relaisAFormer() {
        return this.personnes.filter((p) => p.relais && p.rejoint && !this.relais.includes(p.id));
    },

    a_relais() {
        const gens = this.relaisAFormer();
        return {
            genre: 'action',
            titre: 'Former les relais de terrain',
            texte: 'Gardiennage, nettoyage, chariots : leur travail leur fait voir du monde toute la journée. Formé·es à la CGT, ces collègues seront à l’aise pour aller vers les autres.',
            lignes: gens.map((p) => ({ nom: p.nom, texte: `${p.role}. ${p.relais}` })),
            choix: [{ id: 'oui', label: `Inscrire ${gens.map((p) => p.nom).join(', ')} à « Découvrir la CGT »` }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => {
                if (c !== 'oui') return null;
                this.session = { id: 'relais', n: gens.length, ids: gens.map((p) => p.id), reste: 20 };
                this.jour += 1;
                return this.info('Les relais partent se former', `${gens.length} collègue(s) suivent « Découvrir la CGT ».`, 'Au retour : la carte pour celles et ceux qui ne l’ont pas, et du monde en plus.');
            }
        };
    },

    retourDesRelais(ids) {
        this.relais.push(...ids);
        this.formes.decouvrir += ids.length;
        let cartes = 0;
        for (const id of ids) {
            const p = this.personne(id);
            if (!p.adherent && this.syndiquer(1)) { p.adherent = true; cartes++; }
        }
        this.changer({ confiance: 3, interne: 2 * ids.length });
        this.annoncer(`👥 ${ids.length} relais de terrain formé·es${cartes ? `, ${cartes} carte(s) en plus` : ''}.`, 'bien');
    },

    // ---------- Le syndicat CGT Korvane ----------
    a_syndicat() {
        return {
            genre: 'action',
            titre: 'Créer le syndicat CGT Korvane',
            texte: `Vous êtes ${this.adherents} syndiqué·es : de quoi faire vivre un syndicat. Korvane fabrique des pompes : il s’affilie à la fédération des travailleurs de la métallurgie (FTM-CGT), et rejoint l’union locale et l’union départementale.`,
            sousTexte: 'La fédération réunit les syndicats d’une même branche professionnelle. La section devient un syndicat : la base de la CGT.',
            choix: [
                { id: 'ag', label: 'Réunir les syndiqué·es : voter les statuts, élire un bureau et un·e trésorier·e' },
                { id: 'non', label: 'Plus tard' }
            ],
            suite: ([c]) => {
                if (c !== 'ag') return null;
                this.faits.syndicat = true;
                this.competences.add('syndicat');
                this.jour += 2;
                this.changer({ confiance: 6, opinion: 2 });
                this.effets.push({ type: 'adhesion' });
                return this.info('Le syndicat CGT Korvane est né',
                    'L’assemblée constitutive a voté les statuts et élu le bureau. Les statuts et les noms des responsables sont déposés à la mairie de Valmerande.\n\nAffiliation : FTM-CGT, union locale, union départementale.',
                    'Code du travail, articles L2131-3 et R2131-1. Collectes plus fortes et plus de poids dans le rapport de force.');
            }
        };
    },

    // ---------- La tournée sécurité ----------
    a_tournee() {
        return {
            genre: 'action',
            titre: 'Tournée sécurité avec la CSSCT',
            texte: `Korvane compte ${EFFECTIF} salarié·es. La commission santé, sécurité et conditions de travail (CSSCT) n’est obligatoire qu’à partir de 300, sauf décision de l’inspection du travail ou site à risques : vos élu·es l’ont obtenue par accord.\n\n${DANGERS.length} endroits à inspecter. Suis la flèche.`,
            sousTexte: 'Le CSE procède à intervalles réguliers à des inspections en santé, sécurité et conditions de travail (article L2312-13).',
            choix: [{ id: 'go', label: 'Commencer la tournée' }, { id: 'non', label: 'Plus tard' }],
            suite: ([c]) => {
                if (c === 'go') this.tourneeActive = true;
                return null;
            }
        };
    },

    dangersRestants() {
        return this.tourneeActive ? DANGERS.filter((d) => !this.tournee.some((t) => t.id === d.id)) : [];
    },

    inspecter(id) {
        const d = DANGERS.find((x) => x.id === id);
        if (!d || !this.dangersRestants().includes(d)) return null;
        const choix = this.melanger([{ id: 'bon', label: d.bon }, { id: 'faux1', label: d.faux[0] }, { id: 'faux2', label: d.faux[1] }]);
        return {
            genre: 'action',
            titre: `🦺 ${d.nom}`,
            texte: d.constat,
            sousTexte: 'Que demande-t-on à l’employeur ?',
            choix: choix.concat({ id: 'non', label: 'Revenir plus tard' }),
            suite: ([c]) => {
                if (c === 'non') return null;
                const juste = c === 'bon';
                this.tournee.push({ id, juste });
                this.changer(juste ? { confiance: 2, opinion: 1 } : { confiance: -1 });
                const fiche = this.info(juste ? 'Bien vu' : 'Ce n’est pas assez',
                    `${juste ? 'La demande est inscrite.' : `La demande à porter : ${d.bon}.`}\n\nPrincipe n° ${d.principe} : ${PRINCIPES[d.principe - 1]}.`,
                    `${this.tournee.length} point(s) inspecté(s) sur ${DANGERS.length}.`);
                if (this.tournee.length === DANGERS.length) fiche.suite = () => this.finirTournee();
                return fiche;
            }
        };
    },

    finirTournee() {
        this.tourneeActive = false;
        this.faits.cssct = true;
        const justes = this.tournee.filter((t) => t.juste).length;
        this.changer({ confiance: 8, opinion: 3, pression: -3, interne: 2 + justes });
        return {
            genre: 'action',
            titre: 'Le bouclier : les 9 principes de prévention',
            texte: `${justes} réponse(s) juste(s) sur ${DANGERS.length}. Le CSE consigne les risques et exige des réponses. Ces principes obligent l’employeur (article L4121-2) :\n\n${PRINCIPES.map((t, i) => `${i + 1}. ${t}.`).join('\n')}`,
            choix: [{ id: 'ok', label: 'Informer et continuer' }]
        };
    },

    // ---------- Informer : les syndiqué·es d'abord, puis l'extérieur ----------
    // Après un fait marquant, une partie des syndiqué·es ne sait plus où on en est
    nouvelle(reste = 35) {
        if (this.faits.section) this.infos = Math.min(this.infos, reste);
    },

    a_informer() {
        return {
            genre: 'action',
            titre: 'Informer les syndiqué·es',
            texte: `${this.infos} % des syndiqué·es sont à jour. Par quels moyens les prévenir ? Aucun ne touche tout le monde à lui seul.`,
            multiple: { min: 1, max: 3, verbe: 'Informer' },
            choix: [
                { id: 'mail', label: 'Par courriel', detail: 'Rapide et écrit, mais pas toujours lu.' },
                { id: 'direct', label: 'En direct, à la pause', detail: 'On répond aux questions. Les relais de terrain aident.' },
                { id: 'telephone', label: 'Par téléphone', detail: 'Pour les absent·es, les horaires décalés, les chauffeurs.' }
            ],
            suite: (ids) => {
                const part = { mail: 0.6, direct: Math.min(0.85, 0.65 + 0.07 * this.relais.length), telephone: 0.6 };
                const manques = ids.reduce((m, id) => m * (1 - part[id]), 1);
                this.infos = Math.max(this.infos, Math.round(100 * (1 - manques)));
                this.delais.informer = 15;
                if (ids.length > 1) this.jour += 1;
                this.changer({ confiance: ids.length + (ids.includes('direct') ? 1 : 0) });
                return this.communiquer();
            }
        };
    },

    communiquer() {
        const qui = this.faits.syndicat ? 'du syndicat' : 'de la section';
        return {
            genre: 'action',
            titre: 'Et à l’extérieur ?',
            texte: `${this.infos} % des syndiqué·es sont à jour. Qui d’autre doit savoir ?`,
            multiple: { min: 1, max: 4, verbe: 'Communiquer' },
            choix: [
                { id: 'ul', label: 'L’union locale', detail: 'Les autres syndicats de la ville l’apprennent.' },
                { id: 'ud', label: 'L’union départementale', detail: 'Un appui, et l’information circule dans le département.' },
                { id: 'presse', label: 'La presse locale', detail: 'Porte loin. Mal comprise si la ville ne suit pas encore.' },
                { id: 'facebook', label: `La page Facebook ${qui}`, detail: 'Nos mots, sans intermédiaire.' },
                { id: 'interne', label: 'Rester en interne cette fois' }
            ],
            suite: (ids) => {
                if (ids.includes('interne')) return null;
                const ville = this.niveau >= 4;
                const effet = { opinion: 0, confiance: 0, externe: 0 };
                if (ids.includes('ul')) { effet.confiance += 1; effet.externe += ville ? 8 : 0; }
                if (ids.includes('ud')) effet.opinion += 2;
                if (ids.includes('presse')) effet.opinion += this.opinion >= 35 ? 5 : -2;
                if (ids.includes('facebook')) { effet.opinion += 3; effet.externe += ville ? 5 : 0; }
                this.delais.communiquer = 30;
                this.changer(effet);
                this.effets.push({ type: 'tracts' });
                return this.info('La lutte se sait', ids.includes('presse') && effet.opinion < 3 ? 'L’article reprend surtout la direction : mieux vaut gagner le quartier avant.' : 'Dedans comme dehors, on sait où on en est et pourquoi.');
            }
        };
    },

    // ---------- Avec les autres syndicats, à l'union locale ----------
    renfortsVenus() {
        const n = Math.min(AUTRES_SYNDICATS.length, this.liens + (this.faits.compte ? 2 : 1));
        return AUTRES_SYNDICATS.slice(0, n).join(', ');
    },

    a_ulreunion() {
        return {
            genre: 'action',
            titre: 'Réunion à l’union locale',
            texte: 'Autour de la table : Transports Ribelle, la clinique, l’hyper, le lycée, les retraité·es.',
            sousTexte: `Coups de main donnés : ${this.liens}. La solidarité se construit dans les deux sens.`,
            choix: [
                { id: 'soutenir', label: 'Aller soutenir la lutte d’un autre syndicat', detail: 'Ils s’en souviendront.' },
                { id: 'echanger', label: 'Écouter comment les autres ont fait', detail: 'Des idées pour la table de négociation.' },
                { id: 'renfort', label: 'Demander du renfort', detail: 'D’autant plus fort que l’on a soutenu les autres.' },
                { id: 'non', label: 'Partir' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.delais.ulreunion = 30;
                this.jour += 1;
                if (c === 'soutenir') {
                    this.liens++;
                    this.changer({ confiance: 2, opinion: 3, externe: 6 });
                    return this.info('Un coup de main donné', `Une délégation CGT Korvane va au piquet ${['des Transports Ribelle', 'de la clinique', 'de l’hyper', 'du lycée'][(this.liens - 1) % 4]}.`, 'L’interprofessionnel, c’est ça : personne ne reste seul.');
                }
                if (c === 'echanger') {
                    this.bonusNego += 2;
                    this.changer({ confiance: 4 });
                    return this.info('Des expériences partagées', 'Ce qui a marché ailleurs, ce qui a échoué : on repart mieux préparé.');
                }
                this.delais.ulreunion = 50;
                this.changer({ externe: 12 + 14 * Math.min(4, this.liens), caisse: 150 + 250 * Math.min(4, this.liens), opinion: 2 });
                this.effets.push({ type: 'ul' });
                return this.info('Des renforts arrivent', `Présents : ${this.renfortsVenus()}.`);
            }
        };
    },

    a_compte() {
        return {
            genre: 'action',
            titre: 'Rendre compte à l’UL et à l’UD',
            texte: 'La lutte de Korvane concerne toute la ville. Comment la raconter aux autres syndicats ?',
            choix: [
                { id: 'collectif', label: 'Y aller à plusieurs, avec un bilan discuté entre syndiqué·es', detail: 'Les faits, ce qu’on a gagné, ce qui manque, ce qu’on demande.' },
                { id: 'mot', label: 'Envoyer un message rapide', detail: 'Mieux que rien.' },
                { id: 'non', label: 'Plus tard' }
            ],
            suite: ([c]) => {
                if (c === 'non') return null;
                this.faits.compte = true;
                if (c === 'mot') {
                    this.changer({ externe: 10, confiance: 1 });
                    return this.info('Message envoyé', 'L’UL prend note. Sans visages ni détails, l’appel mobilise peu.');
                }
                this.jour += 1;
                this.bonusNego += 4;
                this.changer({ externe: 45 + 8 * Math.min(4, this.liens), caisse: 600, opinion: 4, confiance: 4 });
                this.effets.push({ type: 'ul' });
                return this.info('L’UL appelle au renfort', `Devant la direction, des délégations arrivent : ${this.renfortsVenus()}.`, 'L’UD relaie l’appel dans le département.');
            }
        };
    },

    // ---------- L'année suivante : on ne repart pas de zéro ----------
    nouveauCycle() {
        const type = this.fin?.type;
        const obtenu = (this.fin?.lignes || []).filter((l) => !/^(refus|hors|ne dépend|un « groupe|un diagnostic)/.test(l.texte));
        this.acquisNego.push(...obtenu.map((l) => `Année ${this.annee} — ${l.nom} : ${l.texte}`));
        // Des syndiqué·es mal informé·es s'éloignent
        if (this.infos < 50) this.adherents = Math.max(1, Math.round(this.adherents * 0.9));
        this.annee++;
        Object.assign(this, {
            niveau: 2, jour: 1, tours: 0, collectes: 0, bonusNego: 0, fin: null, session: null, horloge: 0,
            interne: Math.min(170, Math.max(this.adherents - 1, Math.round(this.interne * 0.3))),
            externe: 0,
            confiance: { victoire: 62, compromis: 54 }[type] ?? 44,
            opinion: 45,
            caisse: Math.round(this.caisse * 0.5),
            pression: Math.min(12, 2 + 2 * this.annee),
            infos: 40, delais: {}, promesses: [], tournee: [], tourneeActive: false,
            prochainEvenement: 80, prochainSpontane: 14, prioriteNego: null
        });
        Object.assign(this.faits, {
            cahier: null, debrayage: false, piquet: false, inter: false, manif: false,
            blocage: false, reconductible: false, cssct: false, compte: false
        });
        this.evenementsVus.clear();
        this.effets = [];
        this.annonces = [];
        for (const p of this.personnes) p.attente = 0;
    },

    // Ce que la partie donne à lire : l'an passé, l'acquis
    rappelAcquis() {
        const noms = new Set(REVENDICATIONS.map((r) => r.nom));
        return this.acquisNego.filter((t) => [...noms].some((n) => t.includes(n))).slice(-5);
    }
};
