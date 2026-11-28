// ============================================================
//  MAIN.JS — Boucle, clavier, démarrage
// ============================================================

G.screen = 'title';
G.stepT = 0;
G.playerBounce = 0;

G.beginGame = function() {
    G.state = G.newState(G.nameInput.trim(), DATA.ORIGINS[G.originSel || 0].id);
    G.state.hp = G.hpMax(); G.state.fl = G.flMax();   // l'origine peut donner de la Vie ou du Fluide en plus
    G.initWorld(); G.initNpcs();
    const n = G.npcById('herboriste');
    const p = G.findSpot(G.maps.world, n.x - 1, n.y, {});
    G.state.player.x = p.x; G.state.player.y = p.y; G.state.player.dir = 'right';
    G.state.lastProduce = 0;
    G.enemies = []; G.projectiles = []; G.effects = []; G.wildlife = []; G.objects = [];
    G.screen = 'game';
    G.updateCamera(true);
    G.startQuest('main');
    G.state.tracked = 'main';
    G.notify('Approchez de la Mère Hamel et appuyez sur [Espace] pour lui parler. ([H] : aide)', 9, '#FFD27A');
    G.save(true);
};

G.continueGame = function() {
    const s = G.load();
    if (!s) return G.beginGame();
    G.state = s;
    s.hints = s.hints || {}; s.points = s.points || 0;
    for (const q of Object.values(s.quests)) q.alt = q.alt || {};
    G.initWorld(); G.initNpcs();
    G.enemies = []; G.projectiles = []; G.effects = []; G.wildlife = [];
    if (s.mapId === 'clos') G.rebuildClos(); else G.objects = [];
    G.screen = 'game';
    G.updateCamera(true);
    G.notify(`Bon retour, ${s.name}. ${G.dateStr()}`, 4);
};

// ------------------------------------------------------------------ petites bêtes (ambiance)
G.updateWildlife = function(dt) {
    const s = G.state, p = s.player, W = G.maps.world, T = DATA.T;
    if (s.mapId !== 'world') { G.wildlife = []; return; }
    G.wildlife = G.wildlife.filter(w => G.dist(w.x, w.y, p.x, p.y) < 22);
    if (G.wildlife.length < 10 && Math.random() < 0.05) {
        const a = Math.random() * Math.PI * 2, d = G.rand(8, 16);
        const x = Math.round(p.x + Math.cos(a) * d), y = Math.round(p.y + Math.sin(a) * d);
        if (W[y] && DATA.WALKABLE.has(W[y][x])) {
            const night = G.isNight();
            let type = G.pick(['lapin', 'herisson', 'pie', 'papillon']);
            if (G.nearTile(W, x, y, [T.WATER, T.DEEP_WATER, T.MARSH], 2)) type = G.pick(['heron', 'canard', 'crapaud']);
            else if (G.nearTile(W, x, y, [T.TREE, T.DENSE_TREE], 1)) type = G.pick(['ecureuil', 'biche', 'renard']);
            else if (W[y][x] === T.WHEAT || W[y][x] === T.TALL_GRASS) type = G.pick(['vache', 'mouton', 'lapin', 'poule']);
            if (night) type = G.pick(['fresaie', 'herisson', 'renard', 'chat_noir']);
            G.wildlife.push({ type, x, y, tx: x, ty: y, t: Math.random() * 3 });
        }
    }
    for (const w of G.wildlife) {
        w.t -= dt;
        if (w.t <= 0) { w.tx = w.x + G.rand(-3, 3); w.ty = w.y + G.rand(-3, 3); w.t = 2 + Math.random() * 4; }
        if (G.dist(w.x, w.y, p.x, p.y) < 2.5 && !['vache', 'mouton', 'poule'].includes(w.type)) { const a = Math.atan2(w.y - p.y, w.x - p.x); w.tx = w.x + Math.cos(a) * 6; w.ty = w.y + Math.sin(a) * 6; }
        const dx = w.tx - w.x, dy = w.ty - w.y, d = Math.hypot(dx, dy);
        if (d > 0.1) { w.x += dx / d * dt * 1.2; w.y += dy / d * dt * 1.2; }
    }
};

// ------------------------------------------------------------------ déplacement au clavier
G.moveKeys = function() {
    const k = G.keys;
    if (k.ArrowLeft || k.q || k.a || k.Q || k.A) return [-1, 0];
    if (k.ArrowRight || k.d || k.D) return [1, 0];
    if (k.ArrowUp || k.z || k.w || k.Z || k.W) return [0, -1];
    if (k.ArrowDown || k.s || k.S) return [0, 1];
    return null;
};
G.stepDelay = function() {
    const s = G.state, st = G.stats(), T = DATA.T;
    if (s.flying) return 0.07;
    let d = 0.15 / (1 + (st.speed || 0));
    const t = G.currentMap()[s.player.y][s.player.x];
    if (t === T.MARSH && !st.marais) d *= 1.5;
    if (t === T.TALL_GRASS || t === T.WHEAT) d *= 1.1;
    if (s.buffs.chat) d *= 0.75;
    return d;
};

// ------------------------------------------------------------------ clavier
document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(e.key)) e.preventDefault();
    G.keys[e.key] = true;
    G.onKey(e.key);
});
// Une touche vient d'être enfoncée (clavier, ou bouton tactile)
G.onKey = function(key) {
    if (G.screen === 'title') {
        const n = (G.titleOpts || ['']).length;
        if (key === 'ArrowUp' || key === 'z') G.titleSel = (G.titleSel - 1 + n) % n;
        if (key === 'ArrowDown' || key === 's') G.titleSel = (G.titleSel + 1) % n;
        if (key === 'Enter' || key === ' ') {
            if (G.titleOpts[G.titleSel] === 'Continuer') G.continueGame();
            else { G.screen = 'name'; G.bell(0.15, 1.5); }
        }
        return;
    }
    if (G.screen === 'name') {
        if (key === 'Enter') {
            // pas de prénom, pas de départ
            if (!G.nameInput.trim()) { G.nameWarn = G.animTime; return; }
            G.nameInput = G.nameInput.trim(); G.screen = 'origin'; G.originSel = G.originSel || 0; return;
        }
        if (key === 'Backspace') G.nameInput = G.nameInput.slice(0, -1);
        else if (key.length === 1 && /[\p{L} '\-]/u.test(key) && G.nameInput.length < 16) G.nameInput += key;
        return;
    }
    if (G.screen === 'origin') {
        const n = DATA.ORIGINS.length;
        if (key === 'ArrowUp' || key === 'z') G.originSel = (G.originSel - 1 + n) % n;
        if (key === 'ArrowDown' || key === 's') G.originSel = (G.originSel + 1) % n;
        if (/^[1-5]$/.test(key)) G.originSel = +key - 1;
        if (key === 'Enter' || key === ' ') return G.startCine();
        if (key === 'Escape') G.screen = 'name';
        return;
    }
    if (G.screen === 'cine') {
        if (key === 'Escape') return G.beginGame();
        if (key === ' ' || key === 'Enter') G.cineNext();
        return;
    }
    if (G.screen === 'ending') { if (key === ' ' || key === 'Enter') G.screen = 'game'; return; }
    if (G.screen !== 'game') return;
    const s = G.state;
    if (G.dialog) return G.dialogKey(key);
    if (G.menu) {
        const toggles = { i:'inv', I:'inv', k:'skills', K:'skills', j:'journal', J:'journal', m:'map', M:'map', p:'politics', P:'politics', h:'help', H:'help' };
        if (toggles[key] === G.menu.type) return G.closeMenu();
        return G.menuKey(key);
    }
    switch (key) {
        case ' ': case 'Enter': G.interact(); break;
        case 'f': case 'F': G.attack(); break;
        case '1': case '2': case '3': case '4': G.useSlot(+key - 1); break;
        case 'i': case 'I': G.openMenu('inv'); break;
        case 'k': case 'K': G.openMenu('skills'); break;
        case 'j': case 'J': G.openMenu('journal'); break;
        case 'm': case 'M': G.openMenu('map'); break;
        case 'p': case 'P': G.openMenu('politics'); break;
        case 'h': case 'H': G.openMenu('help'); break;
        case 'v': case 'V': G.toggleBroom(); break;
        case 'e': case 'E': s.keysFolded = !s.keysFolded; break;
        case 'Escape': G.save(); break;
    }
};
document.addEventListener('keyup', e => { G.keys[e.key] = false; });
window.addEventListener('blur', () => { G.keys = {}; });

// ------------------------------------------------------------------ boucle
G.last = 0;
G.loop = function(ts) {
    const dt = Math.min(0.1, (ts - G.last) / 1000 || 0);
    G.last = ts;
    G.animTime += dt;
    const ctx = G.ctx;
    ctx.clearRect(0, 0, G.W, G.H);
    if (G.screen === 'title') G.renderTitle();
    else if (G.screen === 'name') G.renderName();
    else if (G.screen === 'origin') G.renderOrigin();
    else if (G.screen === 'cine') G.renderCine(dt);
    else if (G.screen === 'ending') G.renderEnding(dt);
    else if (G.screen === 'game') {
        const paused = !!(G.dialog || G.menu);
        if (!paused) {
            G.stepT -= dt;
            const mv = G.moveKeys();
            if (mv && G.stepT <= 0) { G.tryMove(mv[0], mv[1]); G.stepT = G.stepDelay(); G.playerBounce = 1; }
            G.playerBounce = Math.max(0, G.playerBounce - dt * 6);
            G.updateWorld(dt);
            G.updateWildlife(dt);
            G.autosave = (G.autosave || 0) + dt;
            if (G.autosave > 120) { G.autosave = 0; G.save(true); }
        }
        for (const n of G.notifs) n.t -= dt;
        G.notifs = G.notifs.filter(n => n.t > 0);
        G.updateCamera();
        G.renderWorld();
        G.renderHUD();
        G.renderMenu();
        G.renderDialog();
    }
    requestAnimationFrame(G.loop);
};

// ------------------------------------------------------------------ taille de l'écran, commandes tactiles
G.fit = function() {
    const wrap = document.getElementById('wrap'); if (!wrap) return;
    const touch = document.body.classList.contains('touch');
    const border = touch ? 0 : 6;
    const sc = Math.min((window.innerWidth - border - (G.gutter || 0)) / G.W, (window.innerHeight - border) / G.H, touch ? 9 : 1.6);
    wrap.style.width = Math.floor(G.W * sc) + border + 'px';
    wrap.style.height = Math.floor(G.H * sc) + border + 'px';
};
G.initTouch = function() {
    const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    if (!isTouch) return;
    const enable = () => { if (document.body.classList.contains('touch')) return; document.body.classList.add('touch'); G.touch = true; G.fit(); };
    // on n'affiche les boutons qu'au premier vrai toucher (un PC à écran tactile garde son clavier)
    window.addEventListener('touchstart', enable, { once: true, passive: true });
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) enable();
    for (const b of document.querySelectorAll('.tc button[data-k]')) {
        const k = b.dataset.k;
        const down = e => {
            e.preventDefault(); b.classList.add('on');
            let key = k;
            if (G.screen === 'name' && key === ' ') key = 'Enter';
            if (b.dataset.hold !== undefined) G.keys[key] = true;
            G.onKey(key);
            if (b.parentElement.id === 'more') b.parentElement.classList.add('closed');   // le tiroir se referme une fois le choix fait
        };
        const up = e => { e.preventDefault(); b.classList.remove('on'); G.keys[k] = false; };
        b.addEventListener('touchstart', down, { passive: false });
        b.addEventListener('touchend', up, { passive: false });
        b.addEventListener('touchcancel', up, { passive: false });
    }
    const more = document.getElementById('more'), mb = document.getElementById('moreBtn');
    mb.addEventListener('touchstart', e => { e.preventDefault(); more.classList.toggle('closed'); }, { passive: false });
    // le prénom : pas de clavier physique, on demande au téléphone
    G.canvas.addEventListener('touchend', e => {
        if (G.screen !== 'name') return;
        e.preventDefault();
        // pas de clavier : chaque toucher propose un autre prénom du pays
        const noms = ['Apolline', 'Margot', 'Jeanne', 'Victoire', 'Louise', 'Désirée', 'Rosalie', 'Augustine', 'Céleste', 'Honorine'];
        G.nameInput = noms[(noms.indexOf(G.nameInput) + 1) % noms.length];
    }, { passive: false });
};

window.addEventListener('resize', () => G.fit());
window.addEventListener('load', () => {
    G.canvas = document.getElementById('game');
    G.initTouch(); G.fit();
    const dpr = window.devicePixelRatio || 1;
    G.canvas.width = G.W * dpr; G.canvas.height = G.H * dpr;
    G.ctx = G.canvas.getContext('2d');
    G.ctx.scale(dpr, dpr);
    requestAnimationFrame(G.loop);
});
