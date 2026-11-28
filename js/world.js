// ============================================================
//  WORLD.JS — Monde, déplacements, cueillette, ennemis, sorts,
//             cabane, potager, sommeil, soupçon
// ============================================================

// ------------------------------------------------------------------ initialisation
G.initWorld = function() {
    const T = DATA.T;
    G.maps.world = G.buildWorld();
    const W = G.maps.world;
    // lieux spéciaux réels : le gué sous Bréel, les gorges de la Rouvre
    const nearestTile = (x, y, tiles, max) => {
        let best = null, bd = 1e9;
        for (let dy = -max; dy <= max; dy++) for (let dx = -max; dx <= max; dx++) {
            const row = W[y+dy]; if (!row || !tiles.includes(row[x+dx])) continue;
            const d = Math.abs(dx) + Math.abs(dy); if (d < bd) { bd = d; best = { x: x+dx, y: y+dy }; }
        }
        return best || { x, y };
    };
    G.special = {
        gue: nearestTile(96, 44, [T.BRIDGE], 12),
        gorges: G.findSpot(W, 104, 26, { near: [T.DEEP_WATER], nearR: 1, noRoad: true }),
    };
    // cases atteignables à pied depuis la cabane (pour ne jamais cacher un objet de quête derrière les arbres)
    G.reach = new Set();
    {
        const c = G.cabinSite, q = [[c.x, c.y - 1]];
        G.reach.add(c.x + ',' + (c.y - 1));
        while (q.length) {
            const [x, y] = q.shift();
            for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
                const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
                if (!W[ny] || W[ny][nx] === undefined || G.reach.has(k) || !DATA.WALKABLE.has(W[ny][nx]) || W[ny][nx] === T.CABANE) continue;
                G.reach.add(k); q.push([nx, ny]);
            }
        }
    }
    // herbes, selon les vrais milieux
    G.herbNodes = [];
    const near = (x, y, tiles, r) => G.nearTile(W, x, y, tiles, r);
    for (let y = 1; y < GEO.H - 1; y++) for (let x = 1; x < GEO.W - 1; x++) {
        const t = W[y][x];
        if (!DATA.WALKABLE.has(t) || [T.ROAD, T.PATH, T.BRIDGE, T.CABANE].includes(t)) continue;
        const h = G.hash(x * 13 + 7, y * 17 + 3);
        let biome = null, p = 0;
        if (near(x, y, [T.CHAPEL], 2)) { biome = 'eglise'; p = 0.25; }
        else if (t === T.MARSH) { biome = 'marais'; p = 0.12; }
        else if (near(x, y, [T.WATER, T.DEEP_WATER, T.BROOK], 1)) { biome = 'eau'; p = 0.05; }
        else if (t === T.ORCHARD) { biome = 'verger'; p = 0.07; }
        else if (t === T.TALL_GRASS && near(x, y, [T.ROCK], 3)) { biome = 'lande'; p = 0.5; }
        else if (near(x, y, [T.TREE, T.DENSE_TREE], 1)) { biome = 'lisiere'; p = 0.05; }
        else if (near(x, y, [T.BUSH], 1)) { biome = 'haie'; p = 0.035; }
        else if (t === T.FLOWERS) { biome = 'fleurs'; p = 0.25; }
        else if (t === T.TALL_GRASS && h < 0.004) { biome = 'lande'; p = 1; }
        if (!biome || h > p) continue;
        const list = DATA.HERB_BIOMES[biome];
        G.herbNodes.push({ id: 'h' + (y * GEO.W + x), x, y, item: list[Math.floor(G.hash(x, y * 3) * list.length)] });
    }
    GEO.resources.forEach((r, i) => {
        const item = r.item === 'fleur' ? 'fleur' : r.item === 'herbes' ? 'armoise' : r.item === 'poisson' ? 'menthe' : r.item;
        if (DATA.ITEMS[item]) G.herbNodes.push({ id: 'r' + i, x: r.x, y: r.y, item, qty: r.qty });
    });
    // Plantes de quête : le hasard de la carte ne doit jamais les rendre introuvables.
    {
        // un pommier sur trois porte du gui ; parmi les fleurs des talus, une touffe sur quatre est de l'aubépine, une sur quatre de la verveine
        let k = 0;
        for (const n of G.herbNodes) if (n.id[0] === 'h' && n.item === 'pomme' && k++ % 3 === 1) n.item = 'gui';
        k = 0;
        for (const n of G.herbNodes) if (n.id[0] === 'h' && n.item === 'fleur') { const i = k++ % 4; if (i === 1) n.item = 'aubepine'; else if (i === 3) n.item = 'verveine'; }
        // et il en pousse là où les gens du pays disent qu'il en pousse
        const taken = new Set(G.herbNodes.map(n => n.x + ',' + n.y));
        for (const d of DATA.NPCS) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) taken.add((d.at[0] + dx) + ',' + (d.at[1] + dy));
        const plantNear = (x, y, item, count) => {
            let done = 0;
            for (let r = 2; r < 14 && done < count; r++) for (let dy = -r; dy <= r && done < count; dy++) for (let dx = -r; dx <= r && done < count; dx++) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
                const tx = x + dx, ty = y + dy, key = tx + ',' + ty, t = W[ty] && W[ty][tx];
                if (t === undefined || !G.reach.has(key) || taken.has(key) || [T.ROAD, T.PATH, T.BRIDGE, T.CABANE].includes(t)) continue;
                if (G.hash(tx * 7 + 1, ty * 5 + 2) > 0.3) continue;   // un peu éparpillées, pas en rang d'oignons
                taken.add(key); done++;
                G.herbNodes.push({ id: 'q' + (ty * GEO.W + tx), x: tx, y: ty, item });
            }
        };
        // du gui dans trois vergers éloignés les uns des autres
        const pommiers = G.herbNodes.filter(n => n.item === 'pomme');
        for (const i of [0, Math.floor(pommiers.length / 3), Math.floor(pommiers.length * 2 / 3)]) if (pommiers[i]) plantNear(pommiers[i].x, pommiers[i].y, 'gui', 1);
        plantNear(80, 48, 'aubepine', 3);                                            // les haies de Margot, à Taillebois
        plantNear(80, 48, 'armoise', 1);
        plantNear(GEO.landmarks.roche.x, GEO.landmarks.roche.y, 'genet', 2);             // la lande de la Roche d'Oëtre
        plantNear(GEO.landmarks.blancrocher.x, GEO.landmarks.blancrocher.y, 'genet', 1); // le Blanc-Rocher de la veuve Bazire
        plantNear(GEO.landmarks.hamel.x, GEO.landmarks.hamel.y, 'verveine', 2);          // le jardin de la Mère Hamel
    }
    G.herbAt = {};
    for (const n of G.herbNodes) G.herbAt[n.x + ',' + n.y] = n;
};

// ------------------------------------------------------------------ personnages
G.initNpcs = function() {
    const s = G.state, taken = new Set();
    G.npcs = DATA.NPCS.map(d => {
        const st = s.npc[d.id] || (s.npc[d.id] = {});
        if (st.x === undefined) {
            const p = G.findSpot(G.maps.world, d.at[0], d.at[1], { noRoad: true, taken });
            st.x = p.x; st.y = p.y;
            if (st.hidden === undefined) st.hidden = !!d.hidden;
        }
        taken.add(st.x + ',' + st.y);
        return Object.assign({}, d, { x: st.x, y: st.y, hidden: st.hidden });
    });
};
G.npcById = id => G.npcs.find(n => n.id === id);
G.npcSet = function(id, o) {
    const s = G.state, st = s.npc[id] || (s.npc[id] = {}), n = G.npcById(id);
    if (o.x !== undefined) {
        const p = G.findSpot(G.maps.world, o.x, o.y, { noRoad: true });
        st.x = p.x; st.y = p.y;
        if (n) { n.x = p.x; n.y = p.y; }
    }
    if (o.hidden !== undefined) { st.hidden = o.hidden; if (n) n.hidden = o.hidden; }
};
G.npcAt = (x, y) => G.state.mapId === 'world' ? G.npcs.find(n => !n.hidden && n.x === x && n.y === y) : null;

// ------------------------------------------------------------------ déplacements
G.walkable = function(x, y, who) {
    const m = G.currentMap();
    if (y < 0 || y >= m.length || x < 0 || x >= m[0].length) return false;
    const t = m[y][x];
    if (who === 'swim' && (t === DATA.T.WATER || t === DATA.T.DEEP_WATER)) return true;
    if (!DATA.WALKABLE.has(t)) return false;
    if (G.state.mapId === 'clos' && G.objects && G.objects.some(o => o.x === x && o.y === y && o.type !== 'res' && o.type !== 'sortie' && o.type !== 'slot')) return false;
    return true;
};

G.tryMove = function(dx, dy) {
    const s = G.state, p = s.player;
    p.dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    const nx = p.x + dx, ny = p.y + dy;
    const m = G.currentMap();
    if (s.flying) {
        if (ny < 0 || ny >= m.length || nx < 0 || nx >= m[0].length) return false;
    } else {
        if (!G.walkable(nx, ny)) return false;
        if (G.npcAt(nx, ny)) return false;
        if (G.enemies.some(e => e.x === nx && e.y === ny && e.hp > 0)) return false;
    }
    p.x = nx; p.y = ny;
    G.afterMove();
    return true;
};

G.afterMove = function() {
    const s = G.state, p = s.player, T = DATA.T, t = G.currentMap()[p.y][p.x];
    G.questEvent('move');
    if (s.flying) return;
    if (s.mapId === 'world') {
        if (t === T.CABANE) return G.enterClos();
        G.questSpawns();
        // bienvenue dans une paroisse
        const c = G.getCommune(p.x, p.y);
        s.visited = s.visited || [];
        if (c && !s.visited.includes(c)) { s.visited.push(c); G.notify(`${G.communeName(p.x, p.y)}`, 3, '#FFE6A0'); G.gainXp(10); }
    } else if (t === T.EXIT) G.leaveClos();
};

// ------------------------------------------------------------------ communes (vraies limites, geo.js)
G.communeIndex = function(x, y) {
    if (x < 0 || y < 0 || x >= GEO.W || y >= GEO.H) return -1;
    const ch = GEO.communeRows[y].charCodeAt(x);
    return ch === 126 ? -1 : ch - 48;
};
G.getCommune = (x, y) => { const i = G.communeIndex(x, y); return i >= 0 && i < GEO.avr.length ? GEO.avr[i] : null; };
G.communeName = (x, y) => { const i = G.communeIndex(x, y); return i >= 0 ? GEO.communeNames[i] : 'Hors des paroisses'; };
G.lieuDit = function(x, y) {
    let best = null, bd = 4.5;
    for (const p of GEO.places) { const d = Math.abs(p.x - x) + Math.abs(p.y - y); if (d < bd) { bd = d; best = p.name; } }
    return best;
};
G.nearVillage = function(x, y, r) {
    for (const k of GEO.avr) { const c = GEO.centers[k]; if (Math.abs(c.x - x) + Math.abs(c.y - y) <= r) return k; }
    for (const p of GEO.places) if (p.k === 'v' && Math.abs(p.x - x) + Math.abs(p.y - y) <= r - 2) return p.name;
    return null;
};

// ------------------------------------------------------------------ le clos
G.enterClos = function() {
    const s = G.state;
    s.worldPos = { x: s.player.x, y: s.player.y };
    s.mapId = 'clos';
    G.rebuildClos();
    s.player.x = 16; s.player.y = G.CLOS_H - 3; s.player.dir = 'up';
    G.enemies = []; G.projectiles = []; G.wildlife = [];
    if (!s.flags.clos_vu) {
        s.flags.clos_vu = true;
        G.say(null, ['La vieille cabane de la Mère Hamel. Le toit est crevé, la porte pend sur un gond, les orties montent jusqu\'aux fenêtres.',
                     'Mais le chaudron est là. Et le bois autour sent bon la mousse. C\'est chez vous, maintenant.',
                     '(Ramassez le bois mort et les pierres autour de la cabane avec [Espace], puis allez à l\'emplacement « + Réparer la cabane », devant la porte. Le coffre et le lit sont à l\'intérieur.)']);
    }
    G.questEvent('move');
    G.save(true);
};
G.leaveClos = function() {
    const s = G.state;
    s.mapId = 'world';
    const c = G.cabinSite, W = G.maps.world;
    const out = [[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1]].map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy }))
        .find(q => DATA.WALKABLE.has(W[q.y][q.x]) && W[q.y][q.x] !== DATA.T.CABANE) || G.findSpot(W, c.x, c.y + 2, {});
    s.player.x = out.x; s.player.y = out.y;
    s.player.dir = 'up';
    G.objects = [];
};

// ------------------------------------------------------------------ interaction (Espace)
G.facing = function() {
    const p = G.state.player, d = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] }[p.dir];
    return { x: p.x + d[0], y: p.y + d[1] };
};

G.interact = function() {
    const s = G.state, p = s.player, f = G.facing(), T = DATA.T;
    if (s.flying) return G.notify('Il faut d\'abord atterrir (V).', 2);
    if (s.buffs.chat) {
        // un chat ne parle pas, mais il chaparde très bien
        const qc = s.mapId === 'world' && G.questInteractables().filter(i => i.visible).find(i => Math.abs(i.x - p.x) + Math.abs(i.y - p.y) <= 1);
        if (qc) return G.useQuestInteractable(qc);
        return G.notify('Vous êtes un chat. Miaou.', 2);
    }
    if (s.mapId === 'world') {
        // créature : ligoter un dormeur, parlementer
        const en = G.enemies.find(e => !e.dead && e.hp > 0 && e.x === f.x && e.y === f.y);
        if (en && G.enemyAction(en) !== false) return;
        // personnage
        const npc = G.npcAt(f.x, f.y) || G.npcs.find(n => !n.hidden && Math.abs(n.x - p.x) + Math.abs(n.y - p.y) === 1);
        if (npc) return G.openDialog(npc.id);
        // objet de quête
        const qi = G.questInteractables().filter(i => i.visible).find(i => Math.abs(i.x - p.x) + Math.abs(i.y - p.y) <= 1);
        if (qi) return G.useQuestInteractable(qi);
        // cueillette
        for (const pos of [f, p]) { const n = G.herbAt[pos.x + ',' + pos.y]; if (n && G.herbReady(n)) return G.pickHerb(n); }
        const t = G.maps.world[f.y] && G.maps.world[f.y][f.x];
        if (t === T.SIGN) { const sg = GEO.signs.find(q => q.x === f.x && q.y === f.y); return G.notify(`Le panneau indique : « ${sg ? sg.t : G.communeName(f.x, f.y)} »`, 4); }
        if (t === T.CHAPEL) return G.church();
        if (t === T.CABANE) return G.enterClos();
        if (t === T.CAMP) return G.notify('Une tente de toile sale. Ça sent le tabac et la peur.', 3);
        return;
    }
    // --- dans le clos
    const objs = G.objects.filter(o => (o.x === f.x && o.y === f.y) || (o.x === p.x && o.y === p.y));
    const o = objs.find(o => o.type !== 'sortie') || objs[0];
    if (o) return G.useClosObject(o);
    // potager
    const plotIdx = [f, p].map(q => G.plotIndexAt(q.x, q.y)).find(i => i >= 0);
    if (plotIdx !== undefined && plotIdx >= 0) return G.usePlot(plotIdx);
};

G.herbReady = n => (G.state.harvested[n.id] ?? -99) + (n.id[0] === 'r' ? 2 : 3) <= G.day();
G.pickHerb = function(n) {
    const s = G.state, st = G.stats();
    let qty = n.qty || 1;
    if (DATA.ITEMS[n.item].cat === 'ingredient') {
        qty += st.herbo + (G.perk('potions', 3) ? 1 : 0) + (s.cabin.modules.sechoir ? 1 : 0);
        if (G.perk('potions', 9)) qty *= 2;
        G.gainXp(1);
        G.hint('herbe', 'Les herbes repoussent en trois jours. Le chaudron de votre cabane les change en potions.');
    }
    s.harvested[n.id] = G.day();
    s.stats.cueillettes++;
    G.give(n.item, qty);
};

G.church = function() {
    const s = G.state, h = G.hour();
    if (G.weekday() === 'dimanche' && h >= 8 && h < 12) {
        if (s.flags.messe === G.day()) return G.notify('Vous avez déjà entendu la messe ce dimanche.', 3);
        s.flags.messe = G.day();
        s.time += 60;
        G.say(null, ['Vous entrez. Les têtes se tournent. Puis le chant reprend.', 'Vous assistez à la messe, sagement, au dernier rang.'], () => {
            G.soup(-12, 'messe'); G.rep('paroisse', 4);
        });
        return;
    }
    G.notify(G.weekday() === 'dimanche' ? 'La messe est finie. Revenez dimanche matin, entre 8 h et midi.' : 'L\'église est vide. La messe, c\'est le dimanche matin.', 4);
};

// ------------------------------------------------------------------ objets du clos
G.useClosObject = function(o) {
    const s = G.state;
    switch (o.type) {
        case 'lit': return G.sleep();
        case 'chaudron': return G.openBrew();
        case 'coffre':
            if (s.flags.coffre) return G.notify('Le coffre est vide, à part une odeur de lavande.', 3);
            s.flags.coffre = true;
            G.say(null, ['Dans le coffre : des graines, des chiffons, et un mot de la Mère Hamel.', '« Pour mon apprentie. Le potager d\'abord, les sorts ensuite. Et du sel sur le seuil. »'], () => {
                G.give('g_navet', 3); G.give('g_consoude', 2); G.give('g_menthe', 2); G.give('sel', 2); G.give('capuche', 1);
            });
            return;
        case 'slot': return G.openBuild(o.module);
        case 'module': return G.notify(`${DATA.MODULES[o.module].name} : ${DATA.MODULES[o.module].desc}`, 4);
        case 'res':
            s.closRes[o.id] = G.day();
            G.give(o.item, o.qty);
            G.objects = G.closObjects();
            return;
        case 'sortie': return G.leaveClos();
    }
};

G.buildModule = function(id) {
    const s = G.state, md = DATA.MODULES[id];
    if (md.lvl > s.cabin.level) return G.notify('La cabane n\'est pas encore assez grande.', 3);
    if (!G.payCost(md.cost)) return G.notify(`Il manque : ${G.costStr(md.cost)}`, 4, '#E89080');
    s.cabin.modules[id] = true;
    if (md.sets) s.cabin.level = md.sets;
    if (md.sets === 2 || md.sets === 3) s.hp = G.hpMax();
    G.notify(`Construit : ${md.name} !`, 5, '#FFD27A');
    G.gainXp(30);
    G.rebuildClos();
    G.questEvent('build', id);
    G.save(true);
};

// ------------------------------------------------------------------ potager
G.plotIndexAt = function(x, y) {
    if (G.state.mapId !== 'clos') return -1;
    for (let i = 0; i < G.plotCount(); i++) { const p = G.plotPos(i); if (p.x === x && p.y === y) return i; }
    return -1;
};
G.plotReady = pl => pl.crop && pl.stage >= DATA.CROPS[pl.crop].days;
G.usePlot = function(i) {
    const pl = G.state.plots[i];
    if (!pl.crop) return G.openPlant(i);
    if (G.plotReady(pl)) {
        const cd = DATA.CROPS[pl.crop];
        let n = cd.yield + (G.perk('potions', 3) ? 1 : 0);
        if (G.perk('potions', 9)) n *= 2;
        G.give(pl.crop, n);
        if (G.hash(i, G.day()) > 0.5) G.give('g_' + pl.crop, 1);
        pl.crop = null; pl.stage = 0;
        G.gainXp(3);
        return;
    }
    if (pl.watered === G.day()) return G.notify(`${DATA.CROPS[pl.crop].name} : ça pousse (${pl.stage}/${DATA.CROPS[pl.crop].days}).`, 3);
    pl.watered = G.day();
    G.notify(`Arrosé. ${DATA.CROPS[pl.crop].name} : ${pl.stage}/${DATA.CROPS[pl.crop].days}`, 2.5, '#A0C8F0');
};
G.plant = function(i, seed) {
    const pl = G.state.plots[i];
    if (!G.take(seed)) return;
    pl.crop = DATA.ITEMS[seed].crop; pl.stage = 0; pl.watered = G.day();
    G.notify(`Semé : ${DATA.CROPS[pl.crop].name}. Arrosez chaque jour.`, 3, '#C8E0A0');
};

// ------------------------------------------------------------------ chaudron
G.brew = function(ings) {
    const s = G.state;
    if (!ings.length) return;
    for (const i of ings) if (!G.has(i)) return G.notify('Il vous manque des ingrédients.', 3);
    const key = [...ings].sort().join('+');
    const rid = Object.keys(DATA.RECIPES).find(r => [...DATA.RECIPES[r].ing].sort().join('+') === key);
    // recette connue mais trop difficile : on prévient sans gâcher les ingrédients
    if (rid && s.recipes.includes(rid) && G.skill('potions') < G.recipeLvl(DATA.RECIPES[rid]))
        return G.notify(`Vous connaissez la recette, mais il faut plus de métier (Potions ${G.recipeLvl(DATA.RECIPES[rid])}, vous êtes ${G.skill('potions')}).`, 5, '#E89080');
    if (rid && s.recipes.includes(rid) && DATA.RECIPES[rid].tier > 1 && !s.cabin.modules.chaudron_cuivre)
        return G.notify('Ce vieux chaudron fêlé ne tient pas le feu assez longtemps. Il faut un chaudron de cuivre.', 5, '#E89080');
    ings.forEach(i => G.take(i));
    s.time += 20;
    if (!rid) { return G.notify('Ça bouillonne, ça fume, ça sent le chou brûlé... Rien de bon.', 4, '#C8A890'); }
    const r = DATA.RECIPES[rid];
    if (G.skill('potions') < G.recipeLvl(r)) { return G.notify(`La mixture tourne. Il faut plus de métier (Potions ${G.recipeLvl(r)}).`, 4, '#E89080'); }
    if (r.tier > 1 && !s.cabin.modules.chaudron_cuivre) return G.notify('Ce vieux chaudron fêlé ne tient pas le feu assez longtemps. Il faut un chaudron de cuivre.', 5, '#E89080');
    const known = s.recipes.includes(rid);
    if (!known) { s.recipes.push(rid); G.notify(`Découverte ! ${G.itemName(r.out)}`, 5, '#FFD27A'); G.gainXp(15); }
    let n = r.n * (G.perk('potions', 6) ? 2 : 1);
    if (s.cabin.modules.chaudron_cuivre && Math.random() < 0.3) n++;
    G.give(r.out, n);
    s.stats.potions++;
    G.gainXp(3 + r.lvl);
    G.questEvent('brew', r.out);
};
// niveau d'Herbes & Potions qu'une recette demande : l'étagère à grimoires, livres sous la main, en retire un
G.recipeLvl = r => Math.max(1, r.lvl - (G.state.cabin.modules.etagere ? 1 : 0));
G.potionPower = () => (1 + 0.06 * (G.skill('potions') - 1)) * (G.state.cabin.modules.chaudron_cuivre ? 1.1 : 1);

// ------------------------------------------------------------------ utiliser un objet (potion, nourriture, jet)
G.useItem = function(id) {
    const s = G.state, it = DATA.ITEMS[id];
    if (!it || !G.has(id)) return G.notify(`Plus de ${G.itemName(id)}.`, 2);
    if (it.cat === 'nourriture') {
        G.take(id);
        s.hp = Math.min(G.hpMax(), s.hp + (it.heal || 0));
        if (it.fl) s.fl = Math.min(G.flMax(), s.fl + it.fl);
        return G.notify(`${it.name} : miam.`, 2);
    }
    if (it.cat === 'potion' && it.effect) {
        G.take(id);
        const pw = G.potionPower(), e = it.effect;
        if (e.heal) s.hp = Math.min(G.hpMax(), s.hp + e.heal * pw);
        if (e.fl) s.fl = Math.min(G.flMax(), s.fl + e.fl * pw);
        if (e.buff) {
            const real = { mille: 50, nuit: 100, veillee: 25, verite: 60 }[e.buff] || 30;
            s.buffs[e.buff] = real * (G.perk('potions', 9) ? 2 : 1);
            if (e.buff === 'veillee') G.enemies.forEach(en => en.state = 'wander');
        }
        G.notify(`Vous buvez : ${it.name}.`, 2.5, '#C8E0F0');
        return;
    }
    if (it.cat === 'jet') { G.take(id); return G.throwItem(id); }
    if (it.cat === 'livre') {
        G.take(id);
        it.teaches.forEach(G.learnRecipe);
        G.gainXp(10);
        return;
    }
    G.notify(`${it.name} : ${it.desc || 'rien à en faire ici.'}`, 3);
};

G.useSlot = function(i) {
    const id = G.state.slots[i];
    if (!id) return G.notify('Raccourci vide (assignez un sort ou une potion dans les menus K ou I).', 3);
    if (DATA.SPELLS[id]) return G.cast(id);
    return G.useItem(id);
};

// ------------------------------------------------------------------ sorts
G.spellPower = () => 1 + 0.10 * (G.skill('sorts') - 1);
G.spellCost = id => Math.ceil(DATA.SPELLS[id].cost * (G.perk('sorts', 3) ? 0.8 : 1));
G.spellDur = () => G.perk('sorts', 6) ? 1.5 : 1;
G.cast = function(id) {
    const s = G.state, sp = DATA.SPELLS[id], p = s.player;
    if (s.mapId === 'clos' && id !== 'fievre_saule' && id !== 'oeil_mare') return G.notify('Pas dans la cabane !', 2);
    const cost = G.spellCost(id);
    if (s.fl < cost) return G.notify('Pas assez de fluide.', 2, '#A0A0FF');
    const pw = G.spellPower(), du = G.spellDur();
    switch (id) {
        case 'oeil_mare': s.buffs.oeil = 40 * du; break;
        case 'fievre_saule': s.hp = Math.min(G.hpMax(), s.hp + 25 * pw); G.fx('heal', p.x, p.y); break;
        case 'mauvais_oeil': {
            const e = G.nearestEnemy(7);
            if (!e) return G.notify('Personne à regarder de travers.', 2);
            e.weak = 15 * du; if (!e.def.boss) { e.flee = 4 * du; } else e.stun = 1.5;
            G.fx('oeil', e.x, e.y);
            G.hurtEnemy(e, 9 * pw, true);
            break;
        }
        case 'sel_seuil': G.effects.push({ type:'sel', x:p.x, y:p.y, r:2.6, t:15 * du }); break;
        case 'brume': s.buffs.brume = 10 * du; G.enemies.forEach(e => { if (!e.def.boss) e.state = 'wander'; }); break;
        case 'chat': s.buffs.chat = 15 * du * (G.perk('discret', 9) ? 2 : 1); break;
        case 'sommeil': {
            let n = 0;
            G.enemies.forEach(e => { if (e.def.human && !e.def.nosleep && e.type !== 'gendarme' && G.dist(e.x, e.y, p.x, p.y) <= 5) { e.sleep = (e.def.boss ? 6 : 20) * du; n++; } });
            if (n) G.hint('ligoter', 'Ils dorment. [Espace] face à un dormeur : vous le ligotez, et il ne compte plus.');
            G.fx('sommeil', p.x, p.y);
            if (!n) G.notify('Toc, toc, toc... personne ne s\'endort ici.', 2);
            break;
        }
        case 'fourolles': G.effects.push({ type:'fourolles', t:15 * du }); break;
    }
    s.fl -= cost;
    s.stats.sorts++;
    G.gainXp(2);
    // être vue en train de jeter un sort...
    if (s.mapId === 'world' && !['oeil_mare'].includes(id) && !(G.isNight() && G.perk('discret', 6))) {
        const witness = G.npcs.some(n => !n.hidden && !n.tolerant && G.dist(n.x, n.y, p.x, p.y) < 7) || (!G.isNight() && G.nearVillage(p.x, p.y, 6));
        if (witness) { G.soup(G.isNight() ? 2 : 5, 'sort aperçu'); G.hint('soupcon', 'On vous a vue jeter un sort ! Loin des villages et des gens, ou de nuit, c\'est plus sûr. (Touche P : soupçon et réputation.)'); }
    }
    G.questEvent('cast', id);
};

G.fx = function(type, x, y) { G.effects.push({ type: 'fx_' + type, x, y, t: 1 }); };
G.nearestEnemy = function(r) {
    const p = G.state.player; let best = null, bd = r;
    for (const e of G.enemies) { const d = G.dist(e.x, e.y, p.x, p.y); if (e.hp > 0 && d <= bd && e.type !== 'gendarme') { bd = d; best = e; } }
    return best;
};

// ------------------------------------------------------------------ coups de bâton & jets
G.attack = function() {
    const s = G.state;
    if (s.buffs.chat || s.flying) return;
    if (G.atkCd > 0) return;
    G.atkCd = 0.45;
    G.swing = G.swingDur = G.perk('baton', 9) ? 0.32 : 0.2;   // le moulinet fait un tour complet : un peu plus long
    const f = G.facing(), p = s.player;
    const d = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] }[p.dir];
    const targets = G.perk('baton', 9)
        ? G.enemies.filter(e => e.hp > 0 && Math.max(Math.abs(e.x - p.x), Math.abs(e.y - p.y)) === 1)
        : G.enemies.filter(e => e.hp > 0 && e.x === f.x && e.y === f.y);
    for (const e of targets) {
        if (e.type === 'gendarme') { G.rep('ordre', -15); G.soup(15, 'coup sur un gendarme'); G.notify('On ne frappe pas un gendarme !', 3, '#E86050'); continue; }
        let dmg = G.stats().dmg + 1;
        // coup par surprise : la cible ne vous avait pas vue, ou elle dort
        if (e.sleep > 0 || e.state !== 'chase') {
            dmg *= (1.5 + 0.35 * G.discretScore()) * (G.perk('discret', 9) ? 2 : 1);
            G.notify('Coup par surprise !', 1.5, '#C8D8FF');
            e.sleep = 0;
        }
        if (e.weak > 0) dmg *= 1.25;
        G.hurtEnemy(e, dmg);
        if (e.dead) continue;
        const front = e.x === f.x && e.y === f.y;
        if (front && !e.def.boss && G.walkable(e.x + d[0], e.y + d[1]) && !G.enemies.some(o => o !== e && o.x === e.x + d[0] && o.y === e.y + d[1]) && !G.npcAt(e.x + d[0], e.y + d[1])) { e.x += d[0]; e.y += d[1]; }
        e.stun = Math.max(e.stun || 0, G.perk('baton', 3) ? (e.def.boss ? 0.6 : 1.1) : 0.35);
    }
};

// ------------------------------------------------------------------ [Espace] face à une créature : ligoter, parlementer
G.enemyAction = function(e) {
    const s = G.state, def = e.def;
    if (e.type === 'gendarme') {
        if (G.paroleScore() >= def.parley) {
            e.dead = true; G.soup(-8, 'bonne contenance'); G.gainXp(10);
            return G.say(null, ['« Moi, une sorcière ? Brigadier, regardez-moi. Je porte des œufs au marché. »', 'Le gendarme rougit, touche son bicorne et s\'en va.']);
        }
        return G.notify(`Le gendarme ne veut rien entendre. (Parole ${def.parley} — vous : ${G.paroleScore()})`, 3, '#E8A070');
    }
    if (e.sleep > 0 && def.human) {
        G.notify(`Vous ligotez ${e.name} pendant son sommeil.`, 3, '#C8D8FF');
        return G.defeatEnemy(e, 'ronfle, ficelé comme un saucisson');
    }
    const need = def.human ? def.parley : (def.surn && G.perk('parole', 9) ? (def.boss ? 99 : 8) : null);
    if (need && need < 99) {
        if ((e.parleyCd || 0) > 0) return G.notify('Il ne vous écoute plus. Laissez-le souffler.', 2);
        if (G.paroleScore() >= need) {
            G.gainXp(6);
            G.notify(def.surn ? '« Retourne dormir. Personne ne t\'a appelé. »' : G.pick(['« Lecœur vous paie combien, pour finir aux galères ? »', '« Les gendarmes sont derrière moi. Filez. »', '« Je sais ton nom, et celui de ta mère. Rentre chez toi. »']), 3.5, '#F0E0A0');
            return G.defeatEnemy(e, def.surn ? 'se recouche sous la terre' : 'baisse les yeux et vide les lieux');
        }
        e.parleyCd = 8;
        return G.notify(`« Cause toujours ! » (Parole ${need} — vous : ${G.paroleScore()})`, 3, '#E8A070');
    }
    return false;
};

G.throwItem = function(id) {
    const p = G.state.player, d = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] }[p.dir];
    G.projectiles.push({ item: id, x: p.x + 0.5, y: p.y + 0.5, dx: d[0], dy: d[1], range: 6, t: 0 });
};

G.hurtEnemy = function(e, dmg, quiet) {
    e.hp -= dmg;
    e.hitT = 0.2;
    if (!quiet) e.state = 'chase';
    G.effects.push({ type:'dmg', x:e.x, y:e.y, t:0.8, txt: String(Math.round(dmg)) });
    if (e.hp <= 0) G.defeatEnemy(e);
};

G.defeatEnemy = function(e, text) {
    const s = G.state, def = e.def;
    e.hp = 0; e.dead = true;
    G.notify(`${e.name} ${text || def.fleeText}.`, 3, '#E8D0A0');
    const [a, b] = def.loot.sous; const so = G.irand(a, b);
    if (so) { s.sous += so; G.notify(`+ ${so} sous`, 2, '#E8C850'); }
    for (const [it, pr] of Object.entries(def.loot.items || {})) if (Math.random() < pr) G.give(it, 1);
    if (e.stolen) { for (const it of e.stolen) G.give(it, 1); }
    G.gainXp(def.boss ? 60 : 8);
    s.defeated[e.type] = (s.defeated[e.type] || 0) + 1;
    G.onEnemyDefeated(e.type, e);
};

// ------------------------------------------------------------------ ennemis
G.spawnEnemy = function(type, x, y, opts) {
    const def = DATA.ENEMIES[type];
    const p = G.findSpot(G.maps.world, x, y, {});
    const e = { type, def, name: def.name, x: p.x, y: p.y, rx: p.x, ry: p.y, hp: def.hp, max: def.hp,
                state: 'wander', moveT: Math.random(), atkT: 1, quest: !!(opts && opts.quest), stun: 0, flee: 0, weak: 0, sleep: 0 };
    G.enemies.push(e);
    return e;
};

G.spawnTick = function() {
    const s = G.state, p = s.player, W = G.maps.world, T = DATA.T;
    if (s.mapId !== 'world' || s.flying) return;
    // disparition des ennemis lointains
    G.enemies = G.enemies.filter(e => !e.dead && G.dist(e.x, e.y, p.x, p.y) < (e.quest ? 45 : 28));
    if (!G.mainReached('reparer')) return;   // le début du voyage reste paisible
    const night = G.isNight();
    const ambient = G.enemies.filter(e => !e.quest).length;
    // gendarmes si le soupçon est trop fort
    if (s.soupcon >= 75 && !night && G.nearVillage(p.x, p.y, 25) && !G.enemies.some(e => e.type === 'gendarme')) {
        const a = Math.random() * Math.PI * 2;
        G.spawnEnemy('gendarme', Math.round(p.x + Math.cos(a) * 12), Math.round(p.y + Math.sin(a) * 12));
        G.notify('Des gendarmes ! Ils vous cherchent.', 4, '#E86050');
    }
    if (ambient >= (night ? 6 : 3)) return;
    if (Math.random() > (night ? 0.55 : 0.25)) return;
    const a = Math.random() * Math.PI * 2, d = G.rand(12, 17);
    const x = Math.round(p.x + Math.cos(a) * d), y = Math.round(p.y + Math.sin(a) * d);
    if (x < 2 || y < 2 || x >= GEO.W - 2 || y >= GEO.H - 2) return;
    if (!DATA.WALKABLE.has(W[y][x])) return;
    if (!night && G.nearVillage(x, y, 8)) return;
    if (night && G.nearVillage(x, y, 4)) return;
    const t = W[y][x];
    const nearW = G.nearTile(W, x, y, [T.WATER, T.DEEP_WATER, T.MARSH], 2);
    const nearF = G.nearTile(W, x, y, [T.TREE, T.DENSE_TREE], 2);
    const road = t === T.ROAD || t === T.PATH;
    let type;
    if (night) {
        if (nearW) type = G.pick(['noye', 'noye', 'fourolle']);
        else if (nearF) type = G.pick(['varou', 'chien_noir', 'goubelin', 'chauffeur']);
        else if (road) type = G.pick(['chauffeur', 'chien_noir']);
        else type = G.pick(['goubelin', 'chien_noir', 'chauffeur']);
    } else {
        if (road) type = 'chauffeur';
        else if (nearF || G.nearTile(W, x, y, [T.ROCK], 3)) type = G.pick(['goubelin', 'goubelin', 'chauffeur']);
        else return;
    }
    if (type === 'varou' && Math.random() < 0.5) type = 'chien_noir';
    G.spawnEnemy(type, x, y);
};

G.aggroRange = function(e) {
    const s = G.state;
    if (s.flying) return 0;
    if (s.buffs.veillee || s.buffs.chat) return e.def.boss ? 2 : 0;
    if (s.buffs.brume && !e.def.boss) return 0;
    let r = e.def.aggro + (e.quest ? 2 : 0) - 0.6 * G.discretScore() - (G.perk('discret', 3) ? 1 : 0);
    if (G.isNight()) { r -= 1.5; if (G.perk('discret', 6)) r = Math.min(r, 2.2); }
    return Math.max(1.3, r);
};

G.updateEnemies = function(dt) {
    const s = G.state, p = s.player, st = G.stats();
    const selFx = G.effects.filter(f => f.type === 'sel');
    const insideSel = (x, y) => selFx.some(f => G.dist(f.x, f.y, x, y) <= f.r);
    for (const e of G.enemies) {
        if (e.dead) continue;
        e.rx = G.lerp(e.rx, e.x, Math.min(1, dt * 12)); e.ry = G.lerp(e.ry, e.y, Math.min(1, dt * 12));
        for (const k of ['stun', 'flee', 'weak', 'sleep', 'hitT', 'parleyCd']) if (e[k] > 0) e[k] -= dt;
        e.atkT -= dt;
        // le sel brûle les revenants
        if (e.def.surn && insideSel(e.x, e.y)) { e.burn = (e.burn || 0) + dt; if (e.burn > 0.5) { e.burn = 0; G.hurtEnemy(e, 3 * G.spellPower()); } if (e.dead) continue; }
        // les fourolles de la sorcière
        const orbit = G.effects.find(f => f.type === 'fourolles');
        if (orbit && G.dist(e.x, e.y, p.x, p.y) <= 1.6) { e.orb = (e.orb || 0) + dt; if (e.orb > 0.5) { e.orb = 0; G.hurtEnemy(e, 4 * G.spellPower()); } if (e.dead) continue; }
        if (e.sleep > 0 || e.stun > 0) continue;
        const d = G.dist(e.x, e.y, p.x, p.y);
        const aggro = G.aggroRange(e);
        let mode = e.flee > 0 ? 'flee' : (d <= aggro || (e.state === 'chase' && d <= aggro + 4 && aggro > 0)) ? 'chase' : 'wander';
        e.state = mode;
        // drain des fourolles
        if (e.def.drain && d <= 1.6) s.fl = Math.max(0, s.fl - e.def.drain * dt);
        // attaque
        if (mode === 'chase' && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1 && e.atkT <= 0 && !s.flying) {
            e.atkT = 1.1;
            if (e.def.arrest) { G.arrest(); return; }
            if (e.def.steals) {
                const items = Object.keys(s.inv).filter(k => DATA.ITEMS[k] && !['quete'].includes(DATA.ITEMS[k].cat));
                if (items.length) { const it = G.pick(items); G.take(it); e.stolen = (e.stolen || []).concat([it]); G.notify(`Le goubelin vous a volé : ${G.itemName(it)} !`, 3, '#E89080'); e.flee = 5; }
            }
            if (e.def.dmg > 0) G.hurtPlayer(e.def.dmg * (e.weak > 0 ? 0.5 : 1), e.def.surn);
            continue;
        }
        e.moveT -= dt;
        if (e.moveT > 0) continue;
        e.moveT = 1 / (e.def.speed * (mode === 'wander' ? 0.4 : 1) * (e.weak > 0 ? 0.7 : 1));
        const swim = e.type === 'noye' || e.type === 'fourolle' ? 'swim' : null;
        const opts = [[1,0],[-1,0],[0,1],[0,-1]].map(([dx, dy]) => ({ x: e.x + dx, y: e.y + dy }))
            .filter(q => (G.walkable(q.x, q.y, swim) || (swim && G.walkable(q.x, q.y, 'swim')))
                && !(q.x === p.x && q.y === p.y)
                && !G.enemies.some(o => o !== e && !o.dead && o.x === q.x && o.y === q.y)
                && !G.npcAt(q.x, q.y)
                && !(e.def.surn && insideSel(q.x, q.y) && !insideSel(e.x, e.y)));
        if (!opts.length) continue;
        let q;
        if (mode === 'chase') q = opts.reduce((a, b) => G.dist(a.x, a.y, p.x, p.y) <= G.dist(b.x, b.y, p.x, p.y) ? a : b);
        else if (mode === 'flee') q = opts.reduce((a, b) => G.dist(a.x, a.y, p.x, p.y) >= G.dist(b.x, b.y, p.x, p.y) ? a : b);
        else q = Math.random() < 0.6 ? G.pick(opts) : null;
        if (q) { e.x = q.x; e.y = q.y; }
        if (mode === 'flee' && e.stolen && d > 14) e.dead = true;
    }
    G.enemies = G.enemies.filter(e => !e.dead);
};

G.hurtPlayer = function(dmg, surn) {
    const s = G.state, st = G.stats();
    if (G.invuln > 0) return;
    if (st.ward && (G.wardT || 0) <= 0) { G.wardT = 30; G.notify('Le fil rouge a pris le coup !', 2.5, '#FF8080'); G.invuln = 0.5; return; }
    if (surn) dmg *= (1 - st.resSurn);
    if (G.perk('baton', 6)) dmg *= 0.75;
    dmg = Math.max(1, dmg - st.def);
    s.hp -= dmg;
    G.invuln = 0.6; G.hurtFlash = 0.3;
    if (s.hp > 0 && s.hp < G.hpMax() * 0.35) G.hint('vie', 'Vie basse ! Mangez (inventaire I), buvez un onguent, ou jetez Fièvre au saule. La fuite n\'est pas une honte.');
    G.effects.push({ type:'dmg', x:s.player.x, y:s.player.y, t:0.8, txt:'-' + Math.round(dmg), color:'#FF7070' });
    if (s.hp <= 0) G.faint();
};

G.updateProjectiles = function(dt) {
    for (const pr of G.projectiles) {
        const step = dt * 10;
        pr.x += pr.dx * step; pr.y += pr.dy * step; pr.t += step;
        const tx = Math.floor(pr.x), ty = Math.floor(pr.y);
        const e = G.enemies.find(e => !e.dead && e.x === tx && e.y === ty);
        if (e) {
            const th = DATA.ITEMS[pr.item].throw;
            G.hurtEnemy(e, (e.def.surn && th.dmgSurn ? th.dmgSurn : th.dmg) * G.potionPower());
            if (th.stun && !e.def.surn) e.stun = th.stun;
            G.fx(pr.item === 'sel_benit' ? 'sel' : 'poudre', tx, ty);
            pr.done = true;
        }
        if (pr.t >= pr.range) pr.done = true;
    }
    G.projectiles = G.projectiles.filter(p => !p.done);
};

// ------------------------------------------------------------------ évanouissement, arrestation
G.faint = function() {
    const s = G.state;
    const lost = Math.floor(s.sous * 0.3);
    s.sous -= lost;
    s.flying = false; s.buffs = {};
    G.enemies = []; G.projectiles = [];
    const toCabin = G.mainReached('reparer');
    G.say(null, ['Tout devient noir...', toCabin ? `Vous vous réveillez dans votre cabane, le lendemain. Quelqu'un vous a ramenée. Il vous manque ${lost} sous.`
                                               : `Vous vous réveillez chez la Mère Hamel. « Tu m'as fait peur, toi. » Il vous manque ${lost} sous.`], () => {});
    s.hints = s.hints || {};
    s.time = (G.day() + 1) * 1440 + 8 * 60;
    s.hp = Math.ceil(G.hpMax() * 0.6);
    if (toCabin) { s.mapId = 'world'; G.enterClos(); s.player.x = 9; s.player.y = 6; }
    else { s.mapId = 'world'; const n = G.npcById('herboriste'); s.player.x = n.x + 1; s.player.y = n.y; }
};

G.arrest = function() {
    const s = G.state;
    const fine = Math.min(s.sous, 25);
    s.sous -= fine;
    G.enemies = G.enemies.filter(e => e.type !== 'gendarme');
    s.flying = false;
    s.time = (G.day() + 1) * 1440 + 9 * 60;
    const n = G.npcById('lecornu');
    s.mapId = 'world'; s.player.x = n.x; s.player.y = n.y + 1;
    G.soup(-35, 'nuit au cachot'); G.rep('ordre', -5);
    G.say('lecornu', ['Arrêtée ! Pour « pratiques superstitieuses troublant l\'ordre public ».', `Une nuit au cachot et ${fine} sous d\'amende. Et faites-vous oublier, mademoiselle.`, '(Votre soupçon était trop élevé. La messe du dimanche, la coiffe, le chapelet et la discrétion le font baisser.)']);
};

// ------------------------------------------------------------------ sommeil
G.sleep = function() {
    const s = G.state;
    const h = G.hour();
    if (h > 9 && h < 19 && s.hp > G.hpMax() * 0.5) return G.notify('Il fait grand jour. Pas sommeil.', 2.5);
    const full = s.cabin.level >= 1;
    s.time = (h >= 19 ? G.day() + 1 : G.day()) * 1440 + 7 * 60;
    s.hp = full ? G.hpMax() : Math.max(s.hp, Math.ceil(G.hpMax() * 0.6));
    s.fl = G.flMax();
    s.buffs = {};
    G.dayTick();
    G.save(true);
    G.say(null, [full ? 'Vous dormez d\'un sommeil profond, un chat du bois en boule sur vos pieds.' : 'La paillasse est humide, le vent passe par le toit. Vous dormez mal.', G.dateStr()]);
};

// ------------------------------------------------------------------ chaque jour à l'aube
G.dayTick = function() {
    const s = G.state, d = G.day();
    if (s.lastProduce >= d) return;
    const days = d - s.lastProduce;
    s.lastProduce = d;
    const m = s.cabin.modules;
    if (m.ruche) G.give('miel', days, true);
    if (m.poulailler) G.give('oeuf', days, true);
    if (m.mare && d % 2 === 0) G.give('crapaud', 1, true);
    if (m.alambic) G.give('calva', days, true);
    if (s.familier === 'fresaie' && d % 4 === 0) G.give('plume', 1, true);
    for (const pl of s.plots) {
        if (!pl.crop) continue;
        if (pl.watered >= d - 1) { pl.stage += 1; if (G.skill('potions') >= 5 && Math.random() < 0.4) pl.stage += 1; }
    }
    if (m.ruche || m.poulailler || m.mare || m.alambic) G.notify('Le clos a produit pendant la nuit (miel, œufs...).', 3, '#C8E0A0');
};

// ------------------------------------------------------------------ balai
G.toggleBroom = function() {
    const s = G.state;
    if (!s.balai) return;
    if (s.mapId !== 'world') return G.notify('On ne vole pas dans la cabane.', 2);
    if (s.flying) {
        if (!G.walkable(s.player.x, s.player.y) || G.npcAt(s.player.x, s.player.y)) return G.notify('Impossible d\'atterrir ici.', 2);
        s.flying = false; G.notify('Vous atterrissez.', 2);
        G.afterMove();
    } else {
        if (s.fl < 5) return G.notify('Pas assez de fluide pour voler.', 2, '#A0A0FF');
        s.flying = true; G.notify('Vous enfourchez le balai !', 2, '#FFE8A0');
        G.enemies.forEach(e => e.state = 'wander');
        G.soup(G.isNight() ? 0 : 3, G.isNight() ? '' : 'vue en balai');
    }
};

// ------------------------------------------------------------------ tic de temps réel
G.mainReached = function(sid) {
    const q = G.state.quests.main; if (!q) return false;
    if (q.status === 'done') return true;
    return q.stage >= G.Q.main.stages.findIndex(st => st.id === sid);
};

G.updateWorld = function(dt) {
    const s = G.state, st = G.stats();
    const prevHour = Math.floor(G.hour()), prevDay = G.day();
    s.time += dt * DATA.MIN_PER_SEC;
    if (G.day() !== prevDay) G.dayTick();
    if (Math.floor(G.hour()) !== prevHour) {
        // chaque heure de jeu
        G.soup(-(G.perk('parole', 6) ? 1 : 0.5));
        G.questEvent('time');
        if (Math.floor(G.hour()) === 21 && s.mapId === 'world') { G.notify('La nuit tombe. Les chemins deviennent dangereux.', 4, '#A8B0E0'); G.hint('nuit', 'La nuit, les créatures de l\'Autre Monde sortent. Dormir dans votre cabane fait passer la nuit et sauvegarde.'); }
        if (Math.floor(G.hour()) === 6) G.notify(`Le jour se lève. ${G.dateStr()}`, 4, '#F0E0A0');
    }
    // buffs
    for (const k of Object.keys(s.buffs)) { s.buffs[k] -= dt; if (s.buffs[k] <= 0) { delete s.buffs[k]; G.notify(`Fin : ${({ oeil:'Œil de la mare', mille:'Eau de millepertuis', nuit:'Philtre de nuit', veillee:'Onguent de la veillée', verite:'Cidre de vérité', brume:'Brume', chat:'Chat de la veillée' })[k] || k}`, 2, '#B0B0C8'); } }
    for (const f of G.effects) f.t -= dt;
    G.effects = G.effects.filter(f => f.t > 0);
    G.atkCd = Math.max(0, (G.atkCd || 0) - dt);
    G.swing = Math.max(0, (G.swing || 0) - dt);
    G.invuln = Math.max(0, (G.invuln || 0) - dt);
    G.wardT = Math.max(0, (G.wardT || 0) - dt);
    G.hurtFlash = Math.max(0, (G.hurtFlash || 0) - dt);
    // régénération
    const regen = (0.6 + st.regen) * (G.perk('sorts', 9) ? 2 : 1);
    if (s.flying) {
        s.fl -= 1.2 * dt;
        if (s.fl <= 0) { s.fl = 0; if (G.walkable(s.player.x, s.player.y)) { s.flying = false; G.notify('Plus de fluide : vous atterrissez !', 3); G.afterMove(); } else G.hurtPlayer(2, false); }
    } else s.fl = Math.min(G.flMax(), s.fl + regen * dt);
    const calm = !G.enemies.some(e => e.state === 'chase');
    if (calm) s.hp = Math.min(G.hpMax(), s.hp + 0.25 * dt);
    // monde
    G.spawnTimer = (G.spawnTimer || 0) - dt;
    if (G.spawnTimer <= 0) { G.spawnTimer = 2; G.spawnTick(); G.questSpawns(); }
    if (s.mapId === 'world') { G.updateEnemies(dt); G.updateProjectiles(dt); }
};
