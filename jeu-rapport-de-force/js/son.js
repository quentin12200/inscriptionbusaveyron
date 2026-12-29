// Ambiance sonore entièrement fabriquée par le navigateur : aucun fichier audio.
// Le contexte audio ne peut démarrer qu’après un geste du joueur.

export class Son {
    constructor(actif = true) {
        this.actif = actif;
        this.ctx = null;
        this.suspendu = false;
        this.prochainCrepitement = 0;
    }

    // À appeler depuis un clic ou un toucher
    reveiller() {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C || !this.actif) return;
        if (!this.ctx) this.construire(new C());
        if (this.ctx.state !== 'running' && !this.suspendu) this.ctx.resume().catch(() => {});
    }

    construire(ctx) {
        this.ctx = ctx;
        const compresseur = ctx.createDynamicsCompressor();
        compresseur.connect(ctx.destination);
        this.general = ctx.createGain();
        this.general.gain.value = 0.7;
        this.general.connect(compresseur);

        // Deux secondes de bruit blanc, rejouées en boucle
        const bruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = bruit.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this.bruit = bruit;

        const bus = () => { const g = ctx.createGain(); g.gain.value = 0; g.connect(this.general); return g; };
        this.atelier = bus();
        this.pluie = bus();
        this.entrepot = bus();
        // L'entrepôt : le roulement du convoyeur, plus sec que les machines
        this.boucle('bandpass', 190, 1.4, 0.16, this.entrepot);
        this.boucle('bandpass', 960, 2.2, 0.035, this.entrepot);

        // Ronron des machines : deux notes graves légèrement désaccordées et la ventilation
        const grave = ctx.createBiquadFilter();
        grave.type = 'lowpass'; grave.frequency.value = 420;
        const volumeGrave = ctx.createGain(); volumeGrave.gain.value = 0.11;
        grave.connect(volumeGrave).connect(this.atelier);
        for (const [f, type] of [[50, 'sawtooth'], [100.6, 'sawtooth'], [149, 'triangle']]) {
            const o = ctx.createOscillator();
            o.type = type; o.frequency.value = f;
            o.connect(grave); o.start();
        }
        this.boucle('bandpass', 520, 0.6, 0.05, this.atelier);
        this.boucle('highpass', 3800, 0.5, 0.008, this.atelier);
        this.boucle('lowpass', 1500, 0.4, 0.38, this.pluie);
        this.boucle('highpass', 5000, 0.4, 0.045, this.pluie);
    }

    source(debut, duree) {
        const s = this.ctx.createBufferSource();
        s.buffer = this.bruit;
        s.loop = true;
        s.start(debut, Math.random());
        if (duree) s.stop(debut + duree);
        return s;
    }

    boucle(type, frequence, q, volume, vers) {
        const f = this.ctx.createBiquadFilter();
        f.type = type; f.frequency.value = frequence; f.Q.value = q;
        const g = this.ctx.createGain(); g.gain.value = volume;
        this.source(this.ctx.currentTime).connect(f).connect(g).connect(vers);
    }

    // Enveloppe courte : attaque sèche, extinction progressive
    frappe(vers, volume, duree, quand = this.ctx.currentTime) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, quand);
        g.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), quand + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
        g.connect(vers);
        return g;
    }

    // La presse qui frappe : un choc grave puis le métal
    presse(proximite) {
        if (!this.pret() || proximite < 0.03) return;
        const ctx = this.ctx, t = ctx.currentTime;
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(95, t);
        o.frequency.exponentialRampToValueAtTime(38, t + 0.22);
        o.connect(this.frappe(this.general, 0.5 * proximite, 0.35));
        o.start(t); o.stop(t + 0.4);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 3;
        this.source(t, 0.25).connect(f).connect(this.frappe(this.general, 0.2 * proximite, 0.2));
    }

    // Sirène de prise de poste : deux tons
    sirene() {
        if (!this.pret()) return;
        const ctx = this.ctx, t = ctx.currentTime + 0.05;
        const o = ctx.createOscillator();
        o.type = 'square';
        for (let i = 0; i < 6; i++) o.frequency.setValueAtTime(i % 2 ? 494 : 660, t + i * 0.32);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = 1400;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.09, t + 0.1);
        g.gain.setValueAtTime(0.09, t + 1.7);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
        o.connect(f).connect(g).connect(this.general);
        o.start(t); o.stop(t + 2.2);
    }

    // presence : 1 dans l’atelier, 0 loin ; soudure : proximité de l’arc allumé
    // Scanner de colis ou avertisseur de recul du chariot
    bip(proximite, frequence) {
        if (!this.pret() || proximite < 0.03) return;
        const t = this.ctx.currentTime, o = this.ctx.createOscillator();
        o.type = 'square';
        o.frequency.value = frequence;
        o.connect(this.frappe(this.general, 0.06 * proximite, 0.14));
        o.start(t); o.stop(t + 0.18);
    }

    // Battements d'ailes
    envol() {
        if (!this.pret()) return;
        const t = this.ctx.currentTime;
        if (t < (this.prochainEnvol || 0)) return;
        this.prochainEnvol = t + 1.2;
        for (let i = 0; i < 9; i++) {
            const f = this.ctx.createBiquadFilter();
            f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 900; f.Q.value = 0.8;
            const d = t + i * 0.055 + Math.random() * 0.03;
            this.source(d, 0.07).connect(f).connect(this.frappe(this.general, 0.13 * (1 - i / 12), 0.06, d));
        }
    }

    maj({ presence, entrepot = 0, pluie, soudure, discret }) {
        if (!this.pret()) return;
        const t = this.ctx.currentTime;
        // En retrait pendant qu’on lit ou qu’on discute
        this.general.gain.setTargetAtTime(discret ? 0.3 : 0.7, t, 0.3);
        this.atelier.gain.setTargetAtTime(presence, t, 0.4);
        this.entrepot.gain.setTargetAtTime(entrepot, t, 0.4);
        this.pluie.gain.setTargetAtTime(pluie, t, 0.6);
        if (soudure > 0.05 && t > this.prochainCrepitement) {
            this.prochainCrepitement = t + 0.02 + Math.random() * 0.07;
            const f = this.ctx.createBiquadFilter();
            f.type = 'highpass'; f.frequency.value = 2600 + Math.random() * 2500;
            this.source(t, 0.06).connect(f).connect(this.frappe(this.general, 0.16 * soudure * Math.random() + 0.001, 0.05));
        }
    }

    pret() { return this.actif && !this.suspendu && this.ctx?.state === 'running'; }

    activer(oui) {
        this.actif = oui;
        if (!this.ctx) return; // il naîtra au prochain geste
        if (oui && !this.suspendu) this.ctx.resume().catch(() => {});
        else this.ctx.suspend().catch(() => {});
    }

    // Pause du jeu ou onglet caché
    suspendre(oui) {
        this.suspendu = oui;
        if (!this.ctx) return;
        if (oui) this.ctx.suspend().catch(() => {});
        else if (this.actif) this.ctx.resume().catch(() => {});
    }
}
