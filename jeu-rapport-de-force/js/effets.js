// Ciel, sol mouillé, pluie, fumigènes, tracts, confettis et rendu final.

import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export const AMBIANCES = [
    null,
    { heure: '06:00', haut: '#27365f', bas: '#e59a72', soleil: '#ffb37a', forceSoleil: 1.5, ciel: '#8ea2d6', sol: '#4a3a34', forceCiel: 1.15, fenetres: 0.6, neons: 0.75, nuit: 0.65, pluie: 0.22, mouille: 0.55, hauteur: 0.28, etoiles: 0.15, exposition: 1.1 },
    { heure: '09:30', haut: '#5c97cf', bas: '#cfdfe8', soleil: '#fff0d8', forceSoleil: 2.5, ciel: '#cfe2ff', sol: '#6b6259', forceCiel: 1.25, fenetres: 0.12, neons: 0.35, nuit: 0.05, pluie: 0, mouille: 0.2, hauteur: 0.75, etoiles: 0, exposition: 0.95 },
    { heure: '15:00', haut: '#5b6c86', bas: '#aab4bf', soleil: '#e4e9f2', forceSoleil: 1.55, ciel: '#c2d0e6', sol: '#57524d', forceCiel: 1.3, fenetres: 0.28, neons: 0.6, nuit: 0.25, pluie: 0.35, mouille: 0.55, hauteur: 0.6, etoiles: 0, exposition: 1 },
    { heure: '19:30', haut: '#191c46', bas: '#bd5468', soleil: '#ff7d5c', forceSoleil: 0.95, ciel: '#7f7ac0', sol: '#3a2b35', forceCiel: 1.0, fenetres: 1.05, neons: 1.1, nuit: 0.85, pluie: 1, mouille: 1, hauteur: 0.2, etoiles: 0.2, exposition: 1.15 },
    { heure: '22:00', haut: '#04050d', bas: '#1e2244', soleil: '#8296ff', forceSoleil: 0.55, ciel: '#59649c', sol: '#231e2c', forceCiel: 0.85, fenetres: 1.15, neons: 1.3, nuit: 1, pluie: 0.75, mouille: 1, hauteur: 0.55, etoiles: 1, exposition: 1.2 }
];

export function creerCiel(scene) {
    const u = { uHaut: { value: new THREE.Color() }, uBas: { value: new THREE.Color() }, uEtoiles: { value: 0 } };
    const m = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, uniforms: u,
        vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */`
            uniform vec3 uHaut, uBas; uniform float uEtoiles; varying vec3 v;
            float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
            void main(){
                vec3 d = normalize(v);
                float k = pow(clamp(d.y * 1.6, 0.0, 1.0), 0.6);
                vec3 c = mix(uBas, uHaut, k);
                vec3 g = floor(d * 220.0);
                c += step(0.9975, h(g)) * uEtoiles * smoothstep(0.08, 0.4, d.y) * (0.4 + h(g + 1.0));
                gl_FragColor = vec4(c, 1.0);
            }`
    }));
    m.frustumCulled = false;
    m.renderOrder = -10;
    scene.add(m);
    return { maillage: m, u };
}

// Halos : un seul appel graphique pour toutes les lumières
export function creerHalos(scene, halos) {
    const g = new THREE.InstancedBufferGeometry();
    const carre = new THREE.PlaneGeometry(1, 1);
    g.index = carre.index;
    g.setAttribute('position', carre.attributes.position);
    g.setAttribute('uv', carre.attributes.uv);
    const pos = new Float32Array(halos.length * 4), col = new Float32Array(halos.length * 3);
    halos.forEach((h, i) => {
        pos.set([h.x, h.y, h.z, h.taille], i * 4);
        col.set([h.couleur.r, h.couleur.g, h.couleur.b], i * 3);
    });
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(pos, 4));
    g.setAttribute('iCouleur', new THREE.InstancedBufferAttribute(col, 3));
    g.instanceCount = halos.length;
    const u = { uForce: { value: 0.5 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */`
            attribute vec4 iPos; attribute vec3 iCouleur; varying vec3 vC; varying vec2 v;
            void main(){
                vC = iCouleur; v = uv - 0.5;
                vec4 mv = viewMatrix * vec4(iPos.xyz, 1.0);
                mv.xy += position.xy * iPos.w;
                mv.z += 0.3;
                gl_Position = projectionMatrix * mv;
            }`,
        fragmentShader: 'uniform float uForce; varying vec3 vC; varying vec2 v; void main(){ float d = max(0.0, 1.0 - length(v) * 2.0); gl_FragColor = vec4(vC, d * d * uForce); }'
    }));
    m.frustumCulled = false;
    scene.add(m);
    return u;
}

// ---------- Sol mouillé ----------

const ShaderSolMouille = {
    name: 'SolMouille',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uMouille: { value: 1 }, uPluie: { value: 1 }, uSec: { value: new THREE.Vector4() }, uSec2: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */`
        uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vMonde;
        void main(){
            vUv = textureMatrix * vec4(position, 1.0);
            vMonde = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse; uniform vec3 color; uniform float uT, uMouille, uPluie; uniform vec4 uSec, uSec2;
        varying vec4 vUv; varying vec3 vMonde;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bruit(vec2 p){
            vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main(){
            vec2 m = vMonde.xz;
            // Sous un toit, pas de flaques
            if (m.x > uSec.x && m.y > uSec.y && m.x < uSec.z && m.y < uSec.w) discard;
            if (m.x > uSec2.x && m.y > uSec2.y && m.x < uSec2.z && m.y < uSec2.w) discard;
            float flaque = smoothstep(0.45, 0.66, bruit(m * 0.17) * 0.72 + bruit(m * 0.6) * 0.28);
            // Ronds des gouttes
            vec2 cel = floor(m * 1.5), f = fract(m * 1.5) - 0.5;
            vec2 centre = (vec2(h(cel + 3.1), h(cel + 7.7)) - 0.5) * 0.5;
            float age = fract(uT * 1.25 + h(cel));
            float d = length(f - centre);
            float onde = sin((d - age * 0.45) * 55.0) * smoothstep(0.07, 0.0, abs(d - age * 0.45)) * (1.0 - age) * uPluie;
            vec2 rugueux = vec2(bruit(m * 3.1 + uT * 0.25) - 0.5, bruit(m * 3.7 - uT * 0.2) - 0.5);
            vec2 uv = vUv.xy / vUv.w + rugueux * mix(0.016, 0.0035, flaque) + normalize(f - centre + 0.001) * onde * 0.014;
            float etale = mix(0.016, 0.0022, flaque);
            vec3 c = vec3(0.0);
            float total = 0.0;
            for (int i = -3; i <= 3; i++) {
                float p = 1.0 - abs(float(i)) * 0.22;
                c += texture2D(tDiffuse, uv + vec2(rugueux.x * 0.004, float(i) * etale)).rgb * p;
                total += p;
            }
            c /= total;
            vec3 V = normalize(cameraPosition - vMonde);
            float fresnel = 0.3 + 0.7 * pow(1.0 - clamp(V.y, 0.0, 1.0), 2.0);
            float force = uMouille * mix(0.28, 1.0, flaque) * fresnel;
            force *= 1.0 - smoothstep(80.0, 170.0, distance(cameraPosition, vMonde));
            gl_FragColor = vec4((c * 1.25 + onde * 0.05) * color * force, 1.0);
        }`
};

export function creerSolMouille(scene, taille, [abri, abri2]) {
    const sol = new Reflector(new THREE.PlaneGeometry(200, 400), {
        shader: ShaderSolMouille, textureWidth: taille.x, textureHeight: taille.y,
        multisample: 0, color: 0xffffff, clipBias: 0.003
    });
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, 0.062, -75);
    sol.material.transparent = true;
    sol.material.depthWrite = false;
    sol.material.blending = THREE.AdditiveBlending;
    sol.material.uniforms.uSec.value.set(abri.x0, abri.z0, abri.x1, abri.z1);
    sol.material.uniforms.uSec2.value.set(abri2.x0, abri2.z0, abri2.x1, abri2.z1);
    scene.add(sol);
    return sol;
}

// ---------- Particules ----------

export function creerPluie(scene, nombre, [abri, abri2]) {
    const pos = new Float32Array(nombre * 2 * 3);
    const graine = new Float32Array(nombre * 2 * 4);
    for (let i = 0; i < nombre; i++) {
        const x = Math.random(), y = Math.random(), z = Math.random();
        graine.set([x, y, z, 0], i * 8);
        graine.set([x, y, z, 1], i * 8 + 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('graine', new THREE.BufferAttribute(graine, 4));
    const u = { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uForce: { value: 1 }, uSec: { value: new THREE.Vector4(abri.x0, abri.z0, abri.x1, abri.z1) }, uSec2: { value: new THREE.Vector4(abri2.x0, abri2.z0, abri2.x1, abri2.z1) } };
    const pluie = new THREE.LineSegments(g, new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false,
        vertexShader: /* glsl */`
            attribute vec4 graine; uniform float uT; uniform vec3 uC; uniform vec4 uSec, uSec2; varying float a; varying float sec;
            void main(){
                vec3 boite = vec3(52.0, 26.0, 52.0);
                vec3 p = graine.xyz * boite;
                p.y -= uT * (21.0 + graine.x * 9.0);
                p.x += uT * 1.6;
                vec3 centre = vec3(uC.x, 13.0, uC.z);
                p = mod(p - centre + boite * 0.5, boite) - boite * 0.5 + centre;
                p += graine.w * vec3(-0.06, 0.75, 0.0);
                a = 1.0 - graine.w;
                sec = step(uSec.x, p.x) * step(p.x, uSec.z) * step(uSec.y, p.z) * step(p.z, uSec.w)
                    + step(uSec2.x, p.x) * step(p.x, uSec2.z) * step(uSec2.y, p.z) * step(p.z, uSec2.w);
                gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
            }`,
        fragmentShader: 'uniform float uForce; varying float a; varying float sec; void main(){ if (sec > 0.5) discard; gl_FragColor = vec4(0.62, 0.72, 0.92, (0.08 + a * 0.3) * uForce); }'
    }));
    pluie.frustumCulled = false;
    pluie.layers.set(1); // la pluie n'est pas recalculée dans le reflet
    scene.add(pluie);
    return {
        objet: pluie,
        maj(t, centre, force) {
            u.uT.value = t; u.uC.value.copy(centre); u.uForce.value = Math.min(1, force + 0.25);
            g.setDrawRange(0, Math.floor(nombre * force) * 2);
        }
    };
}

export class Fumee {
    constructor(scene, nombre) {
        this.n = nombre;
        this.p = Array.from({ length: nombre }, () => ({ vie: 0 }));
        this.prochain = 0;
        const g = new THREE.InstancedBufferGeometry();
        const carre = new THREE.PlaneGeometry(1, 1);
        g.index = carre.index;
        g.setAttribute('position', carre.attributes.position);
        g.setAttribute('uv', carre.attributes.uv);
        this.pos = new THREE.InstancedBufferAttribute(new Float32Array(nombre * 4), 4).setUsage(THREE.DynamicDrawUsage);
        this.col = new THREE.InstancedBufferAttribute(new Float32Array(nombre * 4), 4).setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('iPos', this.pos);
        g.setAttribute('iCol', this.col);
        g.instanceCount = nombre;
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const x = c.getContext('2d');
        for (let i = 0; i < 40; i++) {
            const px = 64 + (Math.random() - 0.5) * 60, py = 64 + (Math.random() - 0.5) * 60, r = 14 + Math.random() * 24;
            const d = x.createRadialGradient(px, py, 0, px, py, r);
            d.addColorStop(0, 'rgba(255,255,255,0.22)'); d.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = d; x.fillRect(px - r, py - r, r * 2, r * 2);
        }
        const tex = new THREE.CanvasTexture(c);
        this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({
            uniforms: { tex: { value: tex } }, transparent: true, depthWrite: false,
            vertexShader: /* glsl */`
                attribute vec4 iPos, iCol; varying vec4 vC; varying vec2 v;
                void main(){
                    vC = iCol; v = uv;
                    vec4 mv = viewMatrix * vec4(iPos.xyz, 1.0);
                    mv.xy += position.xy * iPos.w;
                    gl_Position = projectionMatrix * mv;
                }`,
            fragmentShader: 'uniform sampler2D tex; varying vec4 vC; varying vec2 v; void main(){ float a = texture2D(tex, v).a * vC.a; if (a < 0.008) discard; gl_FragColor = vec4(vC.rgb, a); }'
        }));
        this.m.frustumCulled = false;
        this.m.renderOrder = 3;
        scene.add(this.m);
    }
    emettre(x, y, z, couleur, { taille = 1, vie = 4, montee = 1.1, opacite = 0.7 } = {}) {
        const p = this.p[this.prochain];
        this.prochain = (this.prochain + 1) % this.n;
        Object.assign(p, {
            x, y, z, vie, duree: vie, taille, opacite, c: couleur,
            vx: (Math.random() - 0.5) * 0.7 + 0.25, vy: montee * (0.6 + Math.random() * 0.7), vz: (Math.random() - 0.5) * 0.7
        });
    }
    maj(dt) {
        for (let i = 0; i < this.n; i++) {
            const p = this.p[i];
            if (p.vie > 0) {
                p.vie -= dt;
                p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
                const k = 1 - Math.max(0, p.vie) / p.duree;
                this.pos.setXYZW(i, p.x, p.y, p.z, p.taille * (0.6 + k * 3));
                this.col.setXYZW(i, p.c.r, p.c.g, p.c.b, p.opacite * Math.min(1, k * 6) * (1 - k));
            } else {
                this.pos.setXYZW(i, 0, -50, 0, 0);
                this.col.setXYZW(i, 0, 0, 0, 0);
            }
        }
        this.pos.needsUpdate = this.col.needsUpdate = true;
    }
}

// Petits papiers : tracts et confettis
export class Papiers {
    constructor(scene, nombre, largeur, hauteur) {
        this.n = nombre;
        this.p = Array.from({ length: nombre }, () => ({ vie: 0 }));
        this.prochain = 0;
        this.actifs = 0;
        this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(largeur, hauteur), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), nombre);
        this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.m.frustumCulled = false;
        this.d = new THREE.Object3D();
        this.d.scale.setScalar(0);
        this.d.updateMatrix();
        const blanc = new THREE.Color(1, 1, 1);
        for (let i = 0; i < nombre; i++) { this.m.setMatrixAt(i, this.d.matrix); this.m.setColorAt(i, blanc); }
        scene.add(this.m);
    }
    lancer(x, y, z, couleurs, nombre, { elan = 3, rayon = 1, vie = 6 } = {}) {
        const c = new THREE.Color();
        for (let k = 0; k < nombre; k++) {
            const i = this.prochain;
            this.prochain = (this.prochain + 1) % this.n;
            const a = Math.random() * Math.PI * 2, r = Math.random() * elan;
            this.p[i] = {
                x: x + (Math.random() - 0.5) * rayon, y: y + Math.random(), z: z + (Math.random() - 0.5) * rayon,
                vx: Math.cos(a) * r, vy: 1 + Math.random() * elan, vz: Math.sin(a) * r,
                rx: Math.random() * 6, ry: Math.random() * 6, w: 2 + Math.random() * 6, vie: vie * (0.6 + Math.random() * 0.6)
            };
            this.m.setColorAt(i, c.set(couleurs[Math.floor(Math.random() * couleurs.length)]));
        }
        this.m.instanceColor.needsUpdate = true;
        this.actifs = Math.max(this.actifs, vie * 1.3);
    }
    maj(dt, t) {
        if (this.actifs <= 0) return;
        this.actifs -= dt;
        for (let i = 0; i < this.n; i++) {
            const p = this.p[i];
            if (p.vie > 0 && this.actifs > 0) {
                p.vie -= dt;
                p.vy -= 3.2 * dt;
                p.vy = Math.max(p.vy, -1.3);
                p.vx *= 1 - dt * 0.8; p.vz *= 1 - dt * 0.8;
                if (p.y > 0.09) {
                    p.x += (p.vx + Math.sin(t * p.w) * 0.6) * dt;
                    p.y += p.vy * dt;
                    p.z += (p.vz + Math.cos(t * p.w * 0.8) * 0.6) * dt;
                    p.rx += p.w * dt; p.ry += p.w * 0.7 * dt;
                } else { p.y = 0.09; p.rx = -Math.PI / 2; }
                this.d.position.set(p.x, p.y, p.z);
                this.d.rotation.set(p.rx, p.ry, 0);
                this.d.scale.setScalar(Math.min(1, p.vie));
            } else {
                this.d.scale.setScalar(0);
            }
            this.d.updateMatrix();
            this.m.setMatrixAt(i, this.d.matrix);
        }
        this.m.instanceMatrix.needsUpdate = true;
    }
}

// ---------- Rendu final : halo, flou de mouvement, couleurs ----------

const PLEIN = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export class Rendu {
    constructor(renderer, { echantillons = 4 } = {}) {
        this.r = renderer;
        this.halo = true;
        this.flou = true;
        const cible = (opt = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...opt });
        this.scene = cible({ depthBuffer: true, samples: echantillons, depthTexture: new THREE.DepthTexture(4, 4) });
        this.a = cible(); this.b = cible(); this.c = cible(); this.d = cible();
        this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
        this.quad.frustumCulled = false;
        const mat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: PLEIN, fragmentShader, depthTest: false, depthWrite: false });
        this.mClair = mat({ t: { value: null } }, /* glsl */`
            uniform sampler2D t; varying vec2 vUv;
            void main(){
                vec3 c = texture2D(t, vUv).rgb;
                float l = max(c.r, max(c.g, c.b));
                gl_FragColor = vec4(min(c * smoothstep(0.85, 1.7, l), vec3(6.0)), 1.0);
            }`);
        this.mFlouG = mat({ t: { value: null }, pas: { value: new THREE.Vector2() } }, /* glsl */`
            uniform sampler2D t; uniform vec2 pas; varying vec2 vUv;
            void main(){
                vec3 c = texture2D(t, vUv).rgb * 0.227;
                c += (texture2D(t, vUv + pas * 1.385).rgb + texture2D(t, vUv - pas * 1.385).rgb) * 0.316;
                c += (texture2D(t, vUv + pas * 3.23).rgb + texture2D(t, vUv - pas * 3.23).rgb) * 0.070;
                gl_FragColor = vec4(c, 1.0);
            }`);
        this.mFinal = mat({
            tScene: { value: null }, tProf: { value: null }, tHalo1: { value: null }, tHalo2: { value: null },
            uInv: { value: new THREE.Matrix4() }, uPrec: { value: new THREE.Matrix4() },
            uNet: { value: new THREE.Vector3() }, uFlou: { value: 0 }, uHalo: { value: 1 }, uExpo: { value: 1 }
        }, /* glsl */`
            uniform sampler2D tScene, tProf, tHalo1, tHalo2;
            uniform mat4 uInv, uPrec; uniform vec3 uNet; uniform float uFlou, uHalo, uExpo;
            varying vec2 vUv;
            vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
            vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
            // Le personnage principal (un cylindre autour de lui) reste net
            bool net(vec2 uv){
                float z = texture2D(tProf, uv).x;
                vec4 m = uInv * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
                vec3 p = m.xyz / m.w;
                return distance(p.xz, uNet.xz) < 0.85 && p.y > 0.03 && p.y < 2.5;
            }
            void main(){
                vec3 c = texture2D(tScene, vUv).rgb;
                if (uFlou > 0.001 && !net(vUv)) {
                    float z = texture2D(tProf, vUv).x;
                    vec4 ndc = vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
                    vec4 m = uInv * ndc; m /= m.w;
                    vec4 av = uPrec * m;
                    vec2 v = (ndc.xy - av.xy / av.w) * 0.5 * uFlou;
                    // Étirement vers les bords, comme dans un jeu de course
                    v += (vUv - 0.5) * dot(vUv - 0.5, vUv - 0.5) * 0.09 * uFlou;
                    float l = length(v);
                    if (l > 0.035) v *= 0.035 / l;
                    float n = 1.0;
                    for (int i = 1; i <= 8; i++) {
                        vec2 q = vUv - v * (float(i) / 8.0);
                        if (net(q)) continue;
                        c += texture2D(tScene, q).rgb; n += 1.0;
                    }
                    c /= n;
                }
                c += (texture2D(tHalo1, vUv).rgb * 0.55 + texture2D(tHalo2, vUv).rgb * 0.75) * uHalo;
                c *= uExpo;
                vec2 q = vUv - 0.5;
                c *= 1.0 - dot(q, q) * 0.45;
                gl_FragColor = vec4(srgb(aces(c)), 1.0);
            }`);
    }

    taille(w, h) {
        this.scene.setSize(w, h);
        const q = (k) => [Math.max(1, Math.floor(w / k)), Math.max(1, Math.floor(h / k))];
        this.a.setSize(...q(4)); this.b.setSize(...q(4));
        this.c.setSize(...q(8)); this.d.setSize(...q(8));
    }

    passe(materiau, cible) {
        this.quad.material = materiau;
        this.r.setRenderTarget(cible);
        this.r.render(this.quad, this.cam);
    }

    dessiner(scene, camera, { net, flou, expo, inv, prec }) {
        this.r.setRenderTarget(this.scene);
        this.r.render(scene, camera);
        const u = this.mFinal.uniforms;
        if (this.halo) {
            this.mClair.uniforms.t.value = this.scene.texture;
            this.passe(this.mClair, this.a);
            const flouter = (src, tmp) => {
                const g = this.mFlouG.uniforms;
                g.t.value = src.texture; g.pas.value.set(1 / src.width, 0); this.passe(this.mFlouG, tmp);
                g.t.value = tmp.texture; g.pas.value.set(0, 1 / src.height); this.passe(this.mFlouG, src);
            };
            flouter(this.a, this.b);
            this.mFlouG.uniforms.t.value = this.a.texture;
            this.mFlouG.uniforms.pas.value.set(1 / this.a.width, 0);
            this.passe(this.mFlouG, this.c);
            flouter(this.c, this.d);
        }
        u.tScene.value = this.scene.texture;
        u.tProf.value = this.scene.depthTexture;
        u.tHalo1.value = this.a.texture;
        u.tHalo2.value = this.c.texture;
        u.uHalo.value = this.halo ? 1 : 0;
        u.uFlou.value = this.flou ? flou : 0;
        u.uNet.value.copy(net);
        u.uExpo.value = expo;
        u.uInv.value.copy(inv);
        u.uPrec.value.copy(prec);
        this.passe(this.mFinal, null);
    }
}
