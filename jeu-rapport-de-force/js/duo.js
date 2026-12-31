// Les camarades invité·es : des syndiqué·es de base de Korvane. La partie reste chez l'hôte,
// qui vérifie et applique ce que les invité·es demandent. Aucun accès à l'écran ni au réseau.

import { ZONES } from './donnees.js';

export const nettoyerNom = (nom) => String(nom ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Camarade';
export const zoneConnue = (id) => (ZONES.some((z) => z.id === id) ? id : 'montage');

export const PLACES = 3; // camarades invité·es au plus : quatre joueurs avec Rémi

// Deux personnes du même prénom : sinon on ne saurait pas qui est élu·e
function nomUnique(nom, pris) {
    const libre = (n) => !pris.some((p) => p.toLowerCase() === n.toLowerCase());
    let n = nom;
    for (let i = 2; !libre(n); i++) n = `${nom.slice(0, 18)} ${i}`;
    return n;
}

// ---------- Le vote entre joueurs : la majorité, et à deux il faut donc les deux ----------
export const majorite = (n) => Math.floor(n / 2) + 1;

export class Scrutin {
    constructor(electeurs, auteur) {
        this.electeurs = new Set(electeurs);
        this.voix = new Map([[auteur, true]]); // qui propose est pour
    }
    voter(qui, oui) { if (this.electeurs.has(qui) && !this.voix.has(qui)) this.voix.set(qui, !!oui); }
    retirer(qui) { this.electeurs.delete(qui); this.voix.delete(qui); }
    aVote(qui) { return this.voix.has(qui); }
    get total() { return this.electeurs.size; }
    get oui() { return [...this.voix.values()].filter(Boolean).length; }
    get issue() {
        const restent = this.total - this.voix.size;
        if (this.oui >= majorite(this.total)) return 'oui';
        return this.oui + restent < majorite(this.total) ? 'non' : null;
    }
}

// ---------- La démocratie : à plusieurs, une assemblée se décide ensemble ----------
const ASSEMBLEES = {
    section: 'Créer la section syndicale',
    syndiquer: 'Assemblée des syndiqué·es : la campagne',
    syndicat: 'Créer le syndicat CGT Korvane',
    avs: 'Désigner l’animateur·rice à la vie syndicale',
    assemblee: 'Assemblée des syndiqué·es',
    cahier: 'AG : le cahier revendicatif',
    elections: 'La démarche des élections du CSE',
    ag: 'Assemblée générale',
    debrayage: 'AG : débrayage d’une heure',
    piquet: 'AG : piquet de grève',
    reconductible: 'AG : grève reconductible',
    blocage: 'AG : blocage des livraisons',
    signature: 'AG : signer ou non l’accord'
};
const zoneDeSection = (id) => (id.startsWith('s:') ? ZONES.find((z) => z.id === id.slice(2)) : null);

// « s:montage » : la section d'un service. Avant la section, proposer la carte autour de soi n'est pas une AG
export function seDecideADeux(partie, id) {
    if (zoneDeSection(id)) return true;
    // Sans consultation, le « cahier » lance des tournées : personne n’a encore rien à voter
    if (id === 'cahier' && !partie.consulte) return false;
    return Object.hasOwn(ASSEMBLEES, id) && (id !== 'syndiquer' || !!partie.faits.section);
}

export const titreAssemblee = (id) => (zoneDeSection(id) ? `La section ${zoneDeSection(id).nom}` : ASSEMBLEES[id]);

// Celles que l'on peut proposer en ce moment
export function assembleesPossibles(partie) {
    const actions = partie.listeActions().filter((a) => !a.bloque && !a.fini && a.niveau <= partie.niveau && seDecideADeux(partie, a.id)).map((a) => a.id);
    return actions.concat(ZONES.filter((z) => partie.sectionPossible(z)).map((z) => `s:${z.id}`));
}

export function tenirAssemblee(partie, id) {
    if (!assembleesPossibles(partie).includes(id)) return null;
    const z = zoneDeSection(id);
    return z ? partie.a_section_service(z.id) : partie.action(id);
}

// Les syndiqué·es réclament parfois une assemblée d'eux-mêmes. Même ordre que Partie.evenement()
export function assembleeAttendue(partie) {
    if (partie.departsEnAttente || partie.bilans.length || partie.rivalPret || partie.prochaineReunion <= 0 || (!partie.incident && partie.prochainIncident <= 0)) return null;
    if (partie.syndicatDemande()) return 'syndicat';
    if (partie.avsDemandee()) return 'avs';
    if (partie.assembleePrete()) return 'assemblee';
    if (partie.prochaineSection <= 0 && partie.sectionAProposer()) return `s:${partie.sectionAProposer().id}`;
    return null;
}

// Pas d'accord : les syndiqué·es en reparleront plus tard
export function reporterAssemblee(partie, id) {
    const z = zoneDeSection(id);
    if (z) { partie.sectionsProposees[z.id] = true; partie.prochaineSection = 75; }
    else if (id === 'syndicat') partie.syndicatPropose = true;
    else if (id === 'avs') partie.avsPropose = true;
    else if (id === 'assemblee') partie.prochaineAssemblee = 60;
}

// Suit une assemblée d'une fenêtre à l'autre : « issue » reçoit sa conclusion et le vote,
// ou rien si elle se sépare sans avoir décidé. « collectif » : les noms y restent ceux qui sont écrits.
// Certains choix (qui prend la tête) passent d’abord par « accord(question, oui, non) »
export function suivreAssemblee(fiche, issue, accord = null) {
    let vote = null;
    const suivre = (f) => {
        if (!f) { issue(null); return null; }
        vote = f.vote || vote;
        const suite = f.suite;
        if (!suite) { issue(f, vote); return { ...f, collectif: true }; }
        const avancer = (ids) => suivre(suite(ids));
        return { ...f, collectif: true, suite: (ids) => {
            const question = accord && f.aValider?.(ids);
            if (!question) return avancer(ids);
            return accord(question, () => avancer(ids), () => suivre({ ...f, sousTexte: 'Pas d’accord pour ce nom. Parlez-en, puis proposez à nouveau.' }));
        } };
    };
    return suivre(fiche);
}

// Une fiche telle qu'elle part sur l'autre appareil : du texte, sans les règles.
// Dans une conversation, ce que « dit » Rémi, c'est l'invité qui le dit
export function ficheAEnvoyer(fiche, nom) {
    const dire = (t) => (typeof t === 'string' && !fiche.collectif ? t.replace(/Rémi/g, () => nom) : t);
    const { genre, etape, multiple, vote, scene } = fiche;
    return {
        // La scène voyage sans ce qui dirait quelle est la bonne réponse
        scene: scene && {
            ...scene, notes: undefined, lieu: dire(scene.lieu), ligne: dire(scene.ligne),
            fil: scene.fil.map((m) => ({ moi: m.moi, t: dire(m.t) }))
        },
        genre: genre || 'action', etape, multiple, vote,
        fin: !fiche.suite, // rien à renvoyer : la fenêtre se ferme simplement
        titre: dire(fiche.titre), texte: dire(fiche.texte), sousTexte: dire(fiche.sousTexte),
        lignes: fiche.lignes?.map((l) => ({ nom: dire(l.nom), texte: dire(l.texte) })),
        choix: fiche.choix.map((c) => ({ id: c.id, label: dire(c.label), detail: dire(c.detail), bloque: dire(c.bloque) }))
    };
}

// Ce que chacun·e lit avant de voter
export const regleDuVote = (n) => (n <= 2
    ? 'À deux, rien ne se décide sans l’accord des deux.'
    : `La majorité décide : ${majorite(n)} voix sur ${n}.`);

export class Camarade {
    constructor({ nom, zone }) {
        this.nom = nettoyerNom(nom);
        this.zone = zoneConnue(zone);
        this.fiche = null;
        this.rang = 0; // chaque fenêtre envoyée a son numéro : une réponse en retard est ignorée
        this.rendezVous = null; // un·e collègue qui l’attend à l’écart
    }

    // Une nouvelle place : sa carte compte, dans son service. Une place déjà ouverte et libre
    // se reprend sans nouvelle carte. « occupees » : les places des camarades présent·es,
    // « connue » : celle que la même personne avait
    arriver(partie, occupees = new Set(), connue = null) {
        const places = partie.invites;
        const libre = (i) => !!places[i] && !occupees.has(i);
        let place = libre(connue) ? connue : places.findIndex((c, i) => libre(i) && c.nom === this.nom);
        if (place < 0 && places.length >= PLACES) place = places.findIndex((c, i) => libre(i));
        const autres = ['Rémi', ...places.filter((c, i) => i !== place).map((c) => c.nom)];
        this.nom = nomUnique(this.nom, autres);
        if (place >= 0) {
            this.place = place;
            places[place].nom = this.nom;
            this.zone = places[place].zone;
            return false;
        }
        this.place = places.push({ nom: this.nom, zone: this.zone }) - 1;
        partie.changer({ interne: 1 });
        if (partie.syndiquer(1)) partie.repartir(this.zone);
        const service = ZONES.find((z) => z.id === this.zone).court;
        partie.annoncer(`👥 ${this.nom} joue avec vous : syndiqué·e au service ${service}.`, 'victoire');
        return true;
    }

    montrer(fiche) {
        this.fiche = fiche;
        this.rang++;
        return { t: 'fiche', n: this.rang, fiche: fiche ? ficheAEnvoyer(fiche, this.nom) : null };
    }

    // Parler à un·e collègue, répondre à une demande, faire le tour d'un service.
    // « chefPres » : l'écran de l'hôte sait si un chef entend
    demander(partie, message, { chefPres = () => false } = {}) {
        const id = String(message.id ?? '');
        if (message.t === 'parler') {
            const p = partie.joignables().find((x) => x.id === id);
            if (!p) return this.montrer(null);
            if (chefPres(p)) return this.montrer(partie.chefTropPres(p));
            if (this.rendezVous === id) this.rendezVous = null;
            return this.montrer(partie.dialogue(id));
        }
        if (message.t === 'demande') return this.montrer(partie.repondreDemande(id));
        if (message.t === 'sympa') return this.montrer(partie.ficheSympathisant(id));
        if (message.t === 'service') {
            const z = ZONES.find((x) => x.id === id);
            if (!z) return this.montrer(null);
            const attente = Math.ceil(partie.delais['zone_' + id] || 0);
            if (attente) return this.montrer(partie.info(z.nom, `Déjà rencontré : à nouveau dans ${attente} s.`));
            return this.montrer(this.sansPerdreSesReperes(partie, () => partie.rencontre(id)));
        }
        return null;
    }

    // Les choix reçus doivent être ceux de la fenêtre envoyée
    choisir(partie, n, ids) {
        const f = this.fiche;
        if (!f || n !== this.rang || !Array.isArray(ids)) return null;
        const libres = f.choix.filter((c) => !c.bloque).map((c) => c.id);
        const uniques = [...new Set(ids)];
        const [min, max] = f.multiple ? [f.multiple.min, f.multiple.max] : [1, 1];
        if (uniques.length < min || uniques.length > max || !uniques.every((i) => libres.includes(i))) return null;
        return this.montrer(this.sansPerdreSesReperes(partie, () => (f.suite ? f.suite(uniques) : null)));
    }

    // Ce que fait l'invité ne déplace ni le service visé ni le rendez-vous de l'hôte
    sansPerdreSesReperes(partie, faire) {
        const { zoneVisee, rendezVous } = partie;
        partie.invitee = true;
        let resultat;
        try { resultat = faire(); } finally { partie.invitee = false; }
        if (partie.rendezVous !== rendezVous) this.rendezVous = partie.rendezVous;
        Object.assign(partie, { zoneVisee, rendezVous });
        return resultat;
    }
}
