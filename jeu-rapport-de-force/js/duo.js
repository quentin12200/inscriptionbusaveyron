// Le camarade invité : un·e syndiqué·e de base de Korvane. La partie reste chez l'hôte,
// qui vérifie et applique ce que l'invité demande. Aucun accès à l'écran ni au réseau.

import { ZONES } from './donnees.js';

export const nettoyerNom = (nom) => String(nom ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Camarade';
export const zoneConnue = (id) => (ZONES.some((z) => z.id === id) ? id : 'montage');

// Une fiche telle qu'elle part sur l'autre appareil : du texte, sans les règles.
// Ce que « dit » Rémi, c'est l'invité qui le dit
export function ficheAEnvoyer(fiche, nom) {
    const dire = (t) => (typeof t === 'string' ? t.replace(/Rémi/g, () => nom) : t);
    const { genre, etape, multiple, vote } = fiche;
    return {
        genre: genre || 'action', etape, multiple, vote,
        fin: !fiche.suite, // rien à renvoyer : la fenêtre se ferme simplement
        titre: dire(fiche.titre), texte: dire(fiche.texte), sousTexte: dire(fiche.sousTexte),
        lignes: fiche.lignes?.map((l) => ({ nom: dire(l.nom), texte: dire(l.texte) })),
        choix: fiche.choix.map((c) => ({ id: c.id, label: dire(c.label), detail: dire(c.detail), bloque: dire(c.bloque) }))
    };
}

export class Camarade {
    constructor({ nom, zone }) {
        this.nom = nettoyerNom(nom);
        this.zone = zoneConnue(zone);
        this.fiche = null;
        this.rang = 0; // chaque fenêtre envoyée a son numéro : une réponse en retard est ignorée
        this.rendezVous = null; // un·e collègue qui l’attend à l’écart
    }

    // La première fois dans une partie, sa carte compte, dans son service
    arriver(partie) {
        if (partie.camarade) {
            partie.camarade.nom = this.nom;
            this.zone = partie.camarade.zone;
            return false;
        }
        partie.camarade = { nom: this.nom, zone: this.zone };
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
            const p = partie.accessibles().find((x) => x.id === id);
            if (!p) return this.montrer(null);
            if (chefPres(p)) return this.montrer(partie.chefTropPres(p));
            if (this.rendezVous === id) this.rendezVous = null;
            return this.montrer(partie.dialogue(id));
        }
        if (message.t === 'demande') return this.montrer(partie.repondreDemande(id));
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
        const resultat = faire();
        if (partie.rendezVous !== rendezVous) this.rendezVous = partie.rendezVous;
        Object.assign(partie, { zoneVisee, rendezVous });
        return resultat;
    }
}
