// La formation de Rémi. Rien n'est tout ou rien : un stage donne une première base,
// et c'est la pratique avec les collègues qui l'ancre, petit à petit.

const BASE = 0.4;     // part acquise au retour du stage
const SUR_LE_TAS = 0.3; // sans stage, on apprend aussi, mais pas au-delà

export const PARCOURS = {
    impliquer: { nom: 'S’impliquer dans la CGT', duree: '1 journée', jours: 1, sert: 'Les collègues acceptent plus volontiers d’agir avec Rémi.' },
    renforcer: { nom: 'Renforcer la CGT : des principes, des actes', duree: '2 jours', jours: 2, sert: 'Proposer l’adhésion, entendre ce qui retient, mener la syndicalisation.' },
    campagne: { nom: 'Mener la démarche pour gagner', duree: '1 journée d’étude', jours: 1, sert: 'La campagne des élections : état des lieux, rétroplanning, des syndiqué·es auteurs, acteurs, décideurs.' },
    mandat: { nom: 'Formation au mandat', duree: 'plusieurs jours', jours: 5, sert: 'À la table de négociation : des dossiers solides.' }
};

export const pourcent = (v) => Math.round(v * 100);

export const PARCOURS_REGLES = {
    // En conversation, la formation est celle de qui parle : un camarade invité n'a pas celle de Rémi
    maitriseEnDirect(id) { return this.invitee ? 0 : this.savoir[id]; },

    // Chaque mise en pratique ajoute un peu, de moins en moins vite
    pratiquer(id) {
        const plafond = this.suivies.includes(id) ? 1 : SUR_LE_TAS;
        const acquis = this.savoir[id];
        if (acquis < plafond) this.savoir[id] = acquis + (plafond - acquis) * (plafond === 1 ? 0.12 : 0.06);
    },

    manqueStage(id) {
        if (this.suivies.includes(id)) return 'Déjà suivie';
        if (id !== 'impliquer' && !this.suivies.includes('impliquer')) return `D’abord « ${PARCOURS.impliquer.nom} »`;
        if (id === 'campagne' && !this.faits.section) return 'Après la création de la section';
        if (id === 'mandat' && !this.faits.elus) return 'Après les élections du CSE';
        return null;
    },

    a_parcours() {
        return {
            genre: 'action',
            titre: 'Me former',
            texte: 'Rémi peut partir en formation. Laquelle ?',
            sousTexte: 'Un stage donne une première base ; c’est en la pratiquant avec les collègues qu’elle s’ancre.',
            choix: Object.entries(PARCOURS).map(([id, f]) => ({
                id,
                label: `« ${f.nom} »${this.savoir[id] >= 0.005 ? ` · maîtrise ${pourcent(this.savoir[id])} %` : ''}`,
                detail: `${f.sert} ${f.duree}.`,
                bloque: this.manqueStage(id)
            })).concat({ id: 'non', label: 'Plus tard' }),
            suite: ([c]) => c === 'non' ? null : this.partirEnStage(c)
        };
    },

    partirEnStage(id) {
        if (this.stage || this.manqueStage(id)) return null;
        this.stage = { id, reste: 20 };
        this.jour += PARCOURS[id].jours;
        return this.info('Demande de congé déposée', `Rémi part en formation : « ${PARCOURS[id].nom} », ${PARCOURS[id].duree}.`, 'Il revient bientôt. Pendant ce temps, la lutte continue.');
    },

    retourDeStage() {
        const { id } = this.stage;
        this.stage = null;
        this.suivies.push(id);
        this.savoir[id] += BASE * (1 - this.savoir[id]);
        this.annoncer(`🎓 Rémi revient de « ${PARCOURS[id].nom} » : une première base (${pourcent(this.savoir[id])} %). La pratique fera le reste.`, 'bien');
    }
};
