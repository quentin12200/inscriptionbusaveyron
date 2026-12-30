// Le rond sous le pouce : on pousse dans la direction voulue, plus ou moins fort.

export function creerManche(base) {
    const pommeau = base.firstElementChild;
    const manche = { x: 0, y: 0, id: null, lacher };
    function incliner(e) {
        const r = base.getBoundingClientRect(), rayon = r.width / 2;
        let x = (e.clientX - r.left - rayon) / rayon, y = (e.clientY - r.top - rayon) / rayon;
        const l = Math.hypot(x, y);
        if (l > 1) { x /= l; y /= l; }
        manche.x = x; manche.y = y;
        pommeau.style.transform = `translate(${x * rayon * 0.55}px, ${y * rayon * 0.55}px)`;
    }
    function lacher() {
        manche.x = manche.y = 0; manche.id = null;
        pommeau.style.transform = '';
        base.classList.remove('tenu');
    }
    base.addEventListener('pointerdown', (e) => {
        if (manche.id !== null) return;
        e.preventDefault();
        manche.id = e.pointerId;
        base.setPointerCapture(e.pointerId);
        base.classList.add('tenu');
        incliner(e);
    });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === manche.id) incliner(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) base.addEventListener(ev, (e) => { if (e.pointerId === manche.id) lacher(); });
    base.addEventListener('contextmenu', (e) => e.preventDefault());
    return manche;
}
