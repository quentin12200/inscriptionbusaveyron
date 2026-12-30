// Le chasuble rouge des syndiqué·es : la même toile pour la foule et pour les personnages détaillés.

import * as THREE from 'three';

let toile = null;

// Le tour du corps : « CGT » devant (au quart) et dans le dos (aux trois quarts)
export function textureChasuble() {
    if (toile) return toile;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const g = c.getContext('2d');
    g.fillStyle = '#d5101d'; g.fillRect(0, 0, 512, 192);
    g.fillStyle = '#e8ece6'; g.fillRect(0, 146, 512, 18);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 78px "Arial Narrow", Impact, sans-serif';
    for (const x of [128, 384]) g.fillText('CGT', x, 80);
    toile = new THREE.CanvasTexture(c);
    toile.colorSpace = THREE.SRGBColorSpace;
    toile.anisotropy = 4;
    return toile;
}
