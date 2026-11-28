// ============================================================
//  CORE.JS — Moteur : état, temps, cartes, stats, sauvegarde
// ============================================================

const G = {
    TILE: 32, W: 960, H: 640,
    canvas: null, ctx: null, state: null,
    keys: {}, animTime: 0, notifs: [],
    enemies: [], projectiles: [], effects: [], wildlife: [],
    maps: {},
};

// ------------------------------------------------------------------ utilitaires
G.lerp = (a,b,t) => a+(b-a)*t;
G.clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
G.dist = (x1,y1,x2,y2) => Math.hypot(x2-x1,y2-y1);
G.rand = (a,b) => a + Math.random()*(b-a);
G.irand = (a,b) => Math.floor(G.rand(a,b+1));
G.pick = arr => arr[Math.floor(Math.random()*arr.length)];
G.hash = function(x,y) {
    let h = (x*374761393 + y*668265263 + 1013904223)|0;
    h = ((h^(h>>13))*1274126177)|0;
    return ((h^(h>>16))&0x7FFFFFFF)/0x7FFFFFFF;
};
G.itemName = id => (DATA.ITEMS[id] && DATA.ITEMS[id].name) || (DATA.EQUIP[id] && DATA.EQUIP[id].name) || id;
G.itemPrice = id => (DATA.ITEMS[id] && DATA.ITEMS[id].price) || (DATA.EQUIP[id] && DATA.EQUIP[id].price) || 1;

// ------------------------------------------------------------------ notifications
G.notify = function(text, dur, color) {
    G.notifs.push({ text, t: dur || 3.5, color: color || '#F5E6D3' });
    if (G.notifs.length > 5) G.notifs.shift();
};

// ------------------------------------------------------------------ temps & calendrier
G.day = () => Math.floor(G.state.time / 1440);
G.hour = () => (G.state.time % 1440) / 60;
G.weekday = () => DATA.JOURS[G.day() % 7];
G.dateStr = function() {
    const d = new Date(DATA.START.year, DATA.START.month, DATA.START.day + G.day());
    const h = Math.floor(G.hour()), m = Math.floor((G.state.time % 60) / 10) * 10;
    return `${G.weekday()} ${d.getDate()} ${DATA.MOIS[d.getMonth()]} ${d.getFullYear()} · ${h}h${String(m).padStart(2,'0')}`;
};
G.month = () => new Date(DATA.START.year, DATA.START.month, DATA.START.day + G.day()).getMonth();
G.season = function() {
    const m = G.month();
    return m >= 2 && m <= 4 ? 'printemps' : m >= 5 && m <= 7 ? 'ete' : m >= 8 && m <= 10 ? 'automne' : 'hiver';
};
G.skipToDate = function(month, day, hour) {
    const target = Math.round((new Date(DATA.START.year, month, day) - new Date(DATA.START.year, DATA.START.month, DATA.START.day)) / 86400000);
    if (target <= G.day()) return false;
    G.state.time = target * 1440 + hour * 60;
    if (G.dayTick) G.dayTick();
    return true;
};
G.isNight = () => { const h = G.hour(); return h >= 21 || h < 5.5; };
G.isDawn = () => { const h = G.hour(); return h >= 4.5 && h < 7.5; };
// 0 = plein jour, 1 = nuit noire
G.darkness = function() {
    const h = G.hour();
    if (h >= 22 || h < 4.5) return 1;
    if (h >= 19.5) return (h - 19.5) / 2.5;
    if (h < 7) return 1 - (h - 4.5) / 2.5;
    return 0;
};

// ------------------------------------------------------------------ cartes
G.findSpot = function(map, x, y, opts) {
    opts = opts || {};
    const W = map[0].length, H = map.length;
    for (let r = 0; r < 14; r++) {
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const tx = x + dx, ty = y + dy;
            if (tx < 1 || ty < 1 || tx >= W-1 || ty >= H-1) continue;
            const t = map[ty][tx];
            if (!DATA.WALKABLE.has(t)) continue;
            if (opts.noRoad && (t === DATA.T.ROAD || t === DATA.T.PATH || t === DATA.T.BRIDGE)) continue;
            if (opts.near && !G.nearTile(map, tx, ty, opts.near, opts.nearR || 1)) continue;
            if (opts.taken && opts.taken.has(tx + ',' + ty)) continue;
            return { x: tx, y: ty };
        }
    }
    return { x, y };
};
G.nearTile = function(map, x, y, tiles, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const row = map[y+dy]; if (!row) continue;
        if (tiles.includes(row[x+dx])) return true;
    }
    return false;
};

G.buildWorld = function() {
    const T = DATA.T, map = [];
    for (let y = 0; y < GEO.H; y++) {
        const row = GEO.rows[y]; map[y] = [];
        for (let x = 0; x < GEO.W; x++) map[y][x] = GEO.codes[row[x]] ?? T.GRASS;
    }
    // Les rochers de la carte réelle bloquent
    // La cabane du Bois de la Mousse
    const c = G.findSpot(map, 99, 77, { noRoad: true, near: [T.DENSE_TREE, T.TREE], nearR: 1 });
    map[c.y][c.x] = T.CABANE;
    G.cabinSite = c;
    // Sentier au nord de la cabane, jusqu'au chemin le plus proche (sinon on reste coincé entre les arbres)
    {
        const W = map[0].length, H = map.length, start = { x: c.x, y: c.y - 1 }, prev = {}, q = [start];
        if (!DATA.WALKABLE.has(map[start.y][start.x])) map[start.y][start.x] = T.PATH;
        prev[start.x + ',' + start.y] = null;
        let end = null;
        while (q.length && !end) {
            const p = q.shift();
            for (const [dx, dy] of [[0,-1],[1,0],[-1,0],[0,1]]) {
                const nx = p.x + dx, ny = p.y + dy, k = nx + ',' + ny;
                if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1 || k in prev || ny >= c.y) continue;
                const t = map[ny][nx];
                if (!DATA.WALKABLE.has(t) || t === T.CABANE) continue;
                prev[k] = p;
                if (t === T.PATH || t === T.ROAD) { end = p; break; }
                q.push({ x: nx, y: ny });
            }
        }
        for (let p = end; p; p = prev[p.x + ',' + p.y]) if (map[p.y][p.x] !== T.BRIDGE) map[p.y][p.x] = T.PATH;
    }
    // Campements de brigands (vrais bois : Percey, Mont Pétron, Ménil-Hubert)
    G.camps = {};
    for (const [id, x, y, name] of [['percey', 26, 95, 'Camp du Bois de Percey'], ['petron', 110, 52, 'Camp du Mont Pétron'], ['repaire', 87, 10, 'Repaire des bois de Ménil-Hubert']]) {
        const s = G.findSpot(map, x, y, { noRoad: true });
        G.camps[id] = { x: s.x, y: s.y, name };
        for (const [dx, dy] of [[-1,-1],[1,-1]]) {
            const tx = s.x+dx, ty = s.y+dy;
            if (map[ty] && DATA.WALKABLE.has(map[ty][tx]) && map[ty][tx] !== T.ROAD && map[ty][tx] !== T.PATH) map[ty][tx] = T.CAMP;
        }
    }
    return map;
};

// Le clos de la sorcière : carte à part, à l'échelle d'un jardin (1 case ≈ 1,5 m)
G.CLOS_W = 32; G.CLOS_H = 22;
G.buildClos = function(level) {
    const T = DATA.T, W = G.CLOS_W, H = G.CLOS_H, m = [];
    for (let y = 0; y < H; y++) {
        m[y] = [];
        for (let x = 0; x < W; x++) {
            const edge = Math.min(x, y, W-1-x, H-1-y);
            const r = G.hash(x*7+3, y*11+5);
            let t = r < 0.18 ? T.TALL_GRASS : r > 0.96 ? T.FLOWERS : T.GRASS;
            if (edge === 0) t = T.DENSE_TREE;
            else if (edge === 1) t = r < 0.65 ? T.TREE : T.TALL_GRASS;
            else if (edge === 2 && r < 0.2) t = T.TREE;
            m[y][x] = t;
        }
    }
    // chemin vers la sortie
    for (let y = 10; y <= 18; y++) m[y][10] = T.PATH;
    for (let x = 10; x <= 16; x++) m[18][x] = T.PATH;
    for (let y = 18; y <= H-1; y++) m[y][16] = T.PATH;
    m[H-1][16] = T.EXIT; m[H-2][16] = T.PATH; m[H-2][15] = T.PATH; m[H-2][17] = T.PATH;
    const room = (x0, y0, x1, y1) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
            m[y][x] = (x === x0 || x === x1 || y === y0 || y === y1) ? T.WOODWALL : T.FLOOR;
    };
    // pièce principale (toujours là, en ruine au niveau 0)
    room(6, 3, 14, 9);
    m[9][10] = T.DOOR;
    if (level === 0) {
        for (const [x, y] of [[8,4],[13,7],[11,8],[7,7]]) m[y][x] = T.RUBBLE;
        m[3][9] = T.GRASS; m[3][10] = T.TALL_GRASS; m[6][14] = T.GRASS;
    }
    // deuxième pièce (chaumière)
    if (level >= 2) { room(14, 3, 21, 9); m[6][14] = T.DOOR; }
    else { for (const [x, y] of [[17,5],[19,7],[16,8]]) m[y][x] = T.RUBBLE; }
    // atelier (maison du bois)
    if (level >= 3) { room(21, 3, 26, 9); m[6][21] = T.DOOR; }
    // mare
    for (let y = 14; y <= 16; y++) for (let x = 3; x <= 5; x++) if (G.state && G.state.cabin.modules.mare) m[y][x] = T.WATER;
    // potager
    const plots = G.plotCount();
    for (let i = 0; i < plots; i++) { const p = G.plotPos(i); m[p.y][p.x] = T.GARDEN_SOIL; }
    return m;
};
G.plotPos = i => ({ x: 18 + (i % 4), y: 12 + Math.floor(i / 4) * 3 });
G.plotCount = () => !G.state ? 0 : G.state.cabin.modules.potager2 ? 8 : G.state.cabin.modules.potager ? 4 : 0;

// Objets du clos : meubles, emplacements à construire, ressources
G.closObjects = function() {
    const s = G.state, mods = s.cabin.modules, lvl = s.cabin.level, o = [];
    o.push({ type:'lit', x:8, y:5, name: lvl === 0 ? 'Paillasse humide' : 'Lit clos' });
    o.push({ type:'chaudron', x:12, y:5, name: mods.chaudron_cuivre ? 'Chaudron de cuivre' : 'Vieux chaudron fêlé' });
    o.push({ type:'coffre', x:13, y:8, name:'Coffre de la Mère Hamel' });
    const slot = (id, x, y) => {
        const md = DATA.MODULES[id];
        if (mods[id]) return false;
        if (md.req && !mods[md.req]) return false;
        if (md.sets && s.cabin.level >= md.sets) return false;
        o.push({ type:'slot', module:id, x, y, name: md.name });
        return true;
    };
    slot('toit', 11, 10);
    if (lvl >= 1) slot('extension', 17, 6);
    if (lvl >= 2) slot('maison', 24, 6);
    slot('potager', 19, 11); slot('potager2', 22, 14);
    for (const [id, x, y] of [['sechoir',7,8],['ruche',27,12],['poulailler',27,16],['mare',4,13],['seuil',9,10],['perchoir',16,11],['cercle',6,18],['etagere',17,4],['alambic',23,5],['chaudron_cuivre',12,7]]) {
        if (mods[id]) o.push({ type:'module', module:id, x, y, name: DATA.MODULES[id].name });
        else if (DATA.MODULES[id].lvl <= lvl && !(id === 'perchoir' && !s.flags.familier)) slot(id, x, y);
    }
    // bois mort et pierres autour du clos (se renouvellent chaque jour)
    for (const [i, x, y, item] of [[0,3,4,'bois'],[1,28,6,'bois'],[2,25,19,'bois'],[3,2,10,'pierre'],[4,29,18,'pierre'],[5,4,19,'consoude'],[6,28,3,'bois']]) {
        if ((s.closRes[i] ?? -1) < G.day()) o.push({ type:'res', id:i, x, y, item, qty: item === 'consoude' ? 2 : 2 });
    }
    o.push({ type:'sortie', x:16, y:G.CLOS_H-1, name:'Vers le Bois de la Mousse' });
    return o;
};

G.currentMap = () => G.state.mapId === 'clos' ? G.maps.clos : G.maps.world;
G.rebuildClos = function() {
    G.maps.clos = G.buildClos(G.state.cabin.level);
    G.objects = G.closObjects();
};

// ------------------------------------------------------------------ état initial
G.newState = function(name, originId) {
    const origin = DATA.ORIGINS.find(o => o.id === originId) || DATA.ORIGINS[0];
    const s = {
        name: name,
        origin: origin.id,
        mapId: 'world',
        player: { x: 0, y: 0, dir: 'down' },
        worldPos: null,
        hp: 50, hpMax: 50, fl: 34, flMax: 34,
        level: 1, xp: 0, points: 0,
        skills: {}, hints: {},
        sous: 12,
        inv: { pain: 2, sel: 2, consoude: 1, miel: 1 },
        equip: { tete: null, corps: 'robe', pieds: 'sabots', baton: null, charme: null, lumiere: null },
        owned: { robe: 1, sabots: 1 },
        spells: ['oeil_mare', 'fievre_saule'],
        slots: ['fievre_saule', 'oeil_mare', 'onguent', 'pain'],
        recipes: ['onguent', 'tisane'],
        time: DATA.START.hour * 60,
        cabin: { level: 0, modules: {} },
        plots: [],
        closRes: {},
        harvested: {},
        rep: { paroisse: 0, mairie: 0, ordre: 0, cercle: 10, gens: 0 },
        soupcon: 5,
        quests: {}, flags: {},
        npc: {},
        buffs: {},
        defeated: {},
        familier: null,
        balai: false, flying: false,
        lastProduce: 0,
        stats: { potions: 0, sorts: 0, cueillettes: 0, nuits: 0 },
    };
    for (const k of Object.keys(DATA.SKILLS)) s.skills[k] = { lvl: 1 + (origin.skills[k] || 0) };
    for (const [k, v] of Object.entries(origin.items || {})) s.inv[k] = (s.inv[k] || 0) + v;
    for (const e of origin.equip || []) { s.owned[e] = 1; s.equip[DATA.EQUIP[e].slot] = e; }
    s.sous += origin.sous || 0;
    for (let i = 0; i < 8; i++) s.plots.push({ crop: null, stage: 0, watered: -1, planted: 0 });
    return s;
};

// ------------------------------------------------------------------ inventaire
G.has = (id, n) => (G.state.inv[id] || 0) >= (n || 1);
G.count = id => G.state.inv[id] || 0;
G.give = function(id, n, silent) {
    n = n || 1;
    if (DATA.EQUIP[id]) { G.state.owned[id] = (G.state.owned[id] || 0) + n; if (!silent) G.notify(`+ ${G.itemName(id)}`, 3, '#E8C850'); return; }
    if (!DATA.ITEMS[id]) return;
    G.state.inv[id] = (G.state.inv[id] || 0) + n;
    if (!silent) G.notify(`+ ${G.itemName(id)}${n > 1 ? ' ×' + n : ''}`, 2.5, '#C8E0A0');
    if (G.questEvent) G.questEvent('item');
};
G.take = function(id, n) {
    n = n || 1;
    if (!G.has(id, n)) return false;
    G.state.inv[id] -= n;
    if (G.state.inv[id] <= 0) delete G.state.inv[id];
    return true;
};
G.payCost = function(cost) {
    for (const [k, v] of Object.entries(cost)) {
        if (k === 'sous') { if (G.state.sous < v) return false; }
        else if (!G.has(k, v)) return false;
    }
    for (const [k, v] of Object.entries(cost)) { if (k === 'sous') G.state.sous -= v; else G.take(k, v); }
    return true;
};
G.costStr = cost => Object.entries(cost).map(([k, v]) => k === 'sous' ? `${v} sous` : `${G.itemName(k)} ×${v}`).join(', ');
G.canPay = cost => Object.entries(cost).every(([k, v]) => k === 'sous' ? G.state.sous >= v : G.has(k, v));

// ------------------------------------------------------------------ statistiques
G.stats = function() {
    const s = G.state, st = { def: 0, flMax: 0, regen: 0, dmg: 1, discret: 0, speed: 0, light: 1, resSurn: 0, parole: 0, herbo: 0, soupMul: 0, ward: 0, marais: 0 };
    st.dmg += s.skills.baton.lvl - 1;
    const add = o => { for (const [k, v] of Object.entries(o || {})) st[k] = (st[k] || 0) + v; };
    for (const slot of DATA.SLOTS) if (s.equip[slot]) add(DATA.EQUIP[s.equip[slot]].stats);
    if (s.familier) { const f = DATA.FAMILIERS[s.familier].stats; add(f); if (s.cabin.modules.perchoir) add(f); }
    if (s.cabin.modules.seuil) st.resSurn += 0.1;
    if (s.cabin.modules.cercle) { st.flMax += 20; st.regen += 0.4; }
    if (s.cabin.modules.etagere) st.flMax += 10;
    if (s.cabin.level >= 2) st.hpBonus = 20;
    if (s.cabin.level >= 3) { st.hpBonus = 40; st.flMax += 20; }
    if (s.buffs.nuit) st.light += 5;
    if (s.buffs.verite) st.parole += 3;
    if (s.buffs.mille) st.resSurn += 0.4;
    st.resSurn = Math.min(0.8, st.resSurn);
    return st;
};
// La Vie vient surtout du Bâton, le Fluide surtout des Sortilèges.
G.hpMax = () => G.state.hpMax + 6 * (G.skill('baton') - 1) + 3 * (G.state.level - 1) + (G.stats().hpBonus || 0);
G.flMax = () => G.state.flMax + 6 * (G.skill('sorts') - 1) + 2 * (G.state.level - 1) + G.stats().flMax;
G.skill = k => G.state.skills[k].lvl;
G.perk = (k, lvl) => G.state.skills[k].lvl >= lvl;
G.paroleScore = () => G.skill('parole') + G.stats().parole;
G.discretScore = () => G.skill('discret') + G.stats().discret;
// valeur d'une voie pour une épreuve (l'équipement et les potions comptent)
G.score = k => k === 'parole' ? G.paroleScore() : k === 'discret' ? G.discretScore() : G.skill(k);

// ------------------------------------------------------------------ progression : expérience, niveaux, points de savoir
G.xpNeed = lvl => 50 + lvl * 30;
G.gainXp = function(n) {
    const s = G.state;
    s.xp += Math.round(n);
    while (s.xp >= G.xpNeed(s.level)) {
        s.xp -= G.xpNeed(s.level); s.level++; s.points += 2;
        s.hp = G.hpMax(); s.fl = G.flMax();
        G.notify(`Niveau ${s.level} ! +2 points de savoir : touche [K] pour les placer.`, 8, '#FFD27A');
    }
};
G.canRaise = k => G.state.points > 0 && G.state.skills[k].lvl < DATA.SKILL_MAX;
G.raiseSkill = function(k) {
    const s = G.state, sk = s.skills[k];
    if (sk.lvl >= DATA.SKILL_MAX) return G.notify('Cette voie est à son sommet.', 2);
    if (s.points <= 0) return G.notify('Plus de points de savoir. Ils viennent avec les niveaux.', 3);
    s.points--; sk.lvl++;
    if (k === 'baton') s.hp = Math.min(G.hpMax(), s.hp + 6);
    if (k === 'sorts') s.fl = Math.min(G.flMax(), s.fl + 6);
    G.notify(`${DATA.SKILLS[k].name} : niveau ${sk.lvl}`, 3, '#FFD27A');
    const perk = DATA.SKILLS[k].perks[sk.lvl];
    if (perk) G.notify(`Nouveau talent — ${perk}`, 7, '#FFD27A');
    if (G.questEvent) G.questEvent('skill');
};
// L'eau d'oubli de la Mère Hamel : on reprend tous ses points
G.respec = function() {
    const s = G.state, origin = DATA.ORIGINS.find(o => o.id === s.origin) || DATA.ORIGINS[0];
    for (const k of Object.keys(DATA.SKILLS)) {
        const base = 1 + (origin.skills[k] || 0);
        s.points += s.skills[k].lvl - base; s.skills[k].lvl = base;
    }
    s.hp = Math.min(s.hp, G.hpMax()); s.fl = Math.min(s.fl, G.flMax());
};
// Astuce affichée une seule fois par partie
G.hint = function(key, text, dur) {
    const s = G.state; s.hints = s.hints || {};
    if (s.hints[key]) return;
    s.hints[key] = 1;
    G.notify(text, dur || 7, '#BFE0FF');
};

// ------------------------------------------------------------------ réputation & soupçon
G.rep = function(f, d, silent) {
    const s = G.state;
    if (d > 0 && G.perk('parole', 6)) d = Math.ceil(d * 1.5);
    s.rep[f] = G.clamp(s.rep[f] + d, -100, 100);
    if (!silent && d) G.notify(`${DATA.FACTIONS[f].name} ${d > 0 ? '+' : ''}${d}`, 3, d > 0 ? '#A0D890' : '#E89080');
};
G.soup = function(d, why) {
    const s = G.state;
    if (d > 0) d *= Math.max(0.1, 1 + G.stats().soupMul);
    const before = s.soupcon;
    s.soupcon = G.clamp(s.soupcon + d, 0, 100);
    if (Math.round(s.soupcon) !== Math.round(before) && Math.abs(d) >= 1)
        G.notify(`Soupçon ${d > 0 ? '+' : ''}${Math.round(d)}${why ? ' — ' + why : ''}`, 3, d > 0 ? '#E8A070' : '#A0D8C0');
    if (before < 50 && s.soupcon >= 50) G.notify('On murmure sur votre passage. Certains ne vous vendront plus rien.', 6, '#E88060');
    if (before < 75 && s.soupcon >= 75) G.notify('Les gendarmes vous cherchent ! (Soupçon élevé)', 6, '#E86050');
};
G.repLabel = v => v >= 60 ? 'Vénérée' : v >= 30 ? 'Estimée' : v >= 10 ? 'Appréciée' : v > -10 ? 'Neutre' : v > -30 ? 'Mal vue' : v > -60 ? 'Détestée' : 'Ennemie';

// ------------------------------------------------------------------ sauvegarde
G.SAVE_KEY = 'bocage_aux_sorts_rpg_v2';   // v2 : les cinq voies (les parties de la v1 ne sont pas compatibles)
G.save = function(silent) {
    try {
        localStorage.setItem(G.SAVE_KEY, JSON.stringify(G.state));
        if (!silent) G.notify('Partie sauvegardée.', 2, '#C8C8C8');
    } catch (e) { console.warn('save', e); }
};
G.hasSave = function() { try { return !!localStorage.getItem(G.SAVE_KEY); } catch (e) { return false; } };
G.load = function() {
    try { const r = localStorage.getItem(G.SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
};
