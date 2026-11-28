// ============================================================
//  UI.JS — HUD, boussole, dialogues, menus (inventaire, journal,
//          compétences, carte, politique, chaudron, cabane, commerce)
// ============================================================

const F = (w, size, fam) => `${w ? w + ' ' : ''}${size}px ${fam === 'fell' ? '"IM Fell English", Georgia, serif' : '"Lora", Georgia, serif'}`;

G.panel = function(ctx, x, y, w, h, title) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w, h, 12); ctx.fill();
    ctx.fillStyle = 'rgba(26,18,12,0.96)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = '#B89A6A'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,200,80,0.18)'; ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 9); ctx.stroke();
    if (title) { ctx.fillStyle = '#E8C850'; ctx.font = F('', 24, 'fell'); ctx.textAlign = 'center'; ctx.fillText(title, x + w / 2, y + 34); ctx.textAlign = 'left'; }
};
G.wrap = function(ctx, text, x, y, maxW, lh) {
    let line = '', yy = y;
    for (const para of String(text).split('\n')) {
        line = '';
        for (const w of para.split(' ')) {
            const t = line ? line + ' ' + w : w;
            if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = w; } else line = t;
        }
        ctx.fillText(line, x, yy); yy += lh;
    }
    return yy;
};
G.bar = function(ctx, x, y, w, h, v, max, col, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * G.clamp(v / max, 0, 1)), h, h / 2); ctx.fill();
    ctx.fillStyle = '#FFF'; ctx.font = F('bold', 10); ctx.textAlign = 'center'; ctx.fillText(`${label} ${Math.ceil(v)}/${Math.ceil(max)}`, x + w / 2, y + h - 3); ctx.textAlign = 'left';
};

// ------------------------------------------------------------------ marqueurs au-dessus des PNJ
G.npcMarker = function(id) {
    const opts = G.questOptions(id);
    if (opts.some(o => o.newQuest)) return '!';
    if (opts.some(o => o.quest && o.enabled !== false)) return '◆';
    return null;
};

// ------------------------------------------------------------------ HUD
G.renderHUD = function() {
    const ctx = G.ctx, s = G.state, W = G.W;
    // barres
    ctx.fillStyle = 'rgba(20,12,6,0.7)'; ctx.beginPath(); ctx.roundRect(8, 8, 214, 64, 10); ctx.fill();
    G.bar(ctx, 16, 16, 198, 14, s.hp, G.hpMax(), '#C83A3A', 'Vie');
    G.bar(ctx, 16, 34, 198, 14, s.fl, G.flMax(), '#6A5AC8', 'Fluide');
    ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 11); ctx.fillText(`${s.name} · niv. ${s.level}`, 16, 64);
    if (s.points > 0) { ctx.fillStyle = '#FFD27A'; ctx.font = F('bold', 11); ctx.fillText(`★ ${s.points} point${s.points > 1 ? 's' : ''} de savoir — [K]`, 96 + ctx.measureText(s.name).width * 0.6, 64); }
    // date & lieu
    ctx.fillStyle = 'rgba(20,12,6,0.7)'; ctx.beginPath(); ctx.roundRect(W - 300, 8, 292, 46, 10); ctx.fill();
    ctx.textAlign = 'right'; ctx.fillStyle = '#F0E0B8'; ctx.font = F('', 12);
    ctx.fillText(G.dateStr(), W - 16, 26);
    const place = s.mapId === 'clos' ? 'Le clos de la cabane' : G.communeName(s.player.x, s.player.y) + ((l => l && l !== G.communeName(s.player.x, s.player.y) ? ' · ' + l : '')(G.lieuDit(s.player.x, s.player.y)));
    ctx.fillStyle = '#C8B890'; ctx.font = F('italic', 12); ctx.fillText(place.slice(0, 48), W - 16, 44);
    ctx.textAlign = 'left';
    // sous & soupçon
    ctx.fillStyle = 'rgba(20,12,6,0.7)'; ctx.beginPath(); ctx.roundRect(W - 300, 58, 292, 22, 8); ctx.fill();
    ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 12); ctx.fillText(`${s.sous} sous`, W - 290, 74);
    const sp = s.soupcon;
    ctx.fillStyle = sp >= 75 ? '#FF6050' : sp >= 50 ? '#F0A060' : '#C8B890';
    ctx.fillText(`Soupçon ${Math.round(sp)}`, W - 200, 74);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(W - 110, 66, 96, 8);
    ctx.fillStyle = sp >= 75 ? '#FF6050' : sp >= 50 ? '#F0A060' : '#B0A070'; ctx.fillRect(W - 110, 66, 96 * sp / 100, 8);
    // boussole
    G.renderCompass(ctx);
    // raccourcis
    const sx0 = W / 2 - 4 * 62 / 2 - 10;
    for (let i = 0; i < 4; i++) {
        const id = s.slots[i], x = sx0 + i * 64, y = G.H - 66;
        ctx.fillStyle = 'rgba(20,12,6,0.78)'; ctx.beginPath(); ctx.roundRect(x, y, 58, 52, 8); ctx.fill();
        ctx.strokeStyle = '#8A7A5A'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, 58, 52, 8); ctx.stroke();
        ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 11); ctx.fillText(String(i + 1), x + 5, y + 13);
        if (id) {
            const spell = DATA.SPELLS[id];
            const col = spell ? spell.icon : (DATA.ITEMS[id] && DATA.ITEMS[id].icon) || '#AAA';
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 29, y + 22, 9, 0, Math.PI * 2); ctx.fill();
            if (spell) { ctx.strokeStyle = '#D0A8FF'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 29, y + 22, 11, 0, Math.PI * 2); ctx.stroke(); }
            ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 9); ctx.textAlign = 'center';
            const nm = spell ? spell.name : G.itemName(id);
            ctx.fillText(nm.length > 13 ? nm.slice(0, 12) + '…' : nm, x + 29, y + 42);
            ctx.fillStyle = spell ? '#B0A0FF' : '#C8C8A0';
            ctx.fillText(spell ? `${Math.ceil(spell.cost * (G.perk('sorts', 3) ? 0.8 : 1))} fl` : `×${G.count(id)}`, x + 29, y + 51);
            ctx.textAlign = 'left';
        }
    }
    // aide-mémoire des touches, sous les barres ([E] le replie) ; inutile au doigt, les boutons sont à l'écran
    if (!G.touch) G.renderKeys(ctx);
    // buffs
    let bx = 232;
    for (const [k, v] of Object.entries(s.buffs)) {
        const lbl = { oeil:'Œil', mille:'Millepertuis', nuit:'Nuit', veillee:'Invisible', verite:'Vérité', brume:'Brume', chat:'Chat' }[k] || k;
        ctx.fillStyle = 'rgba(40,30,60,0.8)'; ctx.beginPath(); ctx.roundRect(bx, 10, 74, 18, 9); ctx.fill();
        ctx.fillStyle = '#D8C8FF'; ctx.font = F('', 10); ctx.fillText(`${lbl} ${Math.ceil(v)}s`, bx + 7, 23); bx += 78;
    }
    if (s.flying) { ctx.fillStyle = '#FFE8A0'; ctx.font = F('bold', 12); ctx.fillText('— en vol —', 232, 46); }
    // notifications
    let ny = 96;
    for (const n of G.notifs) {
        ctx.font = F('', 13);
        const w = Math.min(640, ctx.measureText(n.text).width + 28);
        ctx.globalAlpha = Math.min(1, n.t);
        ctx.fillStyle = 'rgba(22,14,8,0.88)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, ny, w, 24, 12); ctx.fill();
        ctx.fillStyle = n.color; ctx.textAlign = 'center'; ctx.fillText(n.text.length > 95 ? n.text.slice(0, 94) + '…' : n.text, W / 2, ny + 16); ctx.textAlign = 'left';
        ctx.globalAlpha = 1; ny += 28;
    }
};

G.renderKeys = function(ctx) {
    const s = G.state, x = 8, y = 78;
    const key = (k, kx, ky) => { ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 12); ctx.fillText(k, kx, ky); return ctx.measureText(k).width; };
    const txt = (t, tx, ty) => { ctx.fillStyle = 'rgba(240,228,200,0.92)'; ctx.font = F('', 12); ctx.fillText(t, tx, ty); return ctx.measureText(t).width; };
    if (s.keysFolded) {
        ctx.fillStyle = 'rgba(20,12,6,0.6)'; ctx.beginPath(); ctx.roundRect(x, y, 156, 22, 8); ctx.fill();
        let cx = x + 9;
        cx += key('E', cx, y + 15) + 5; cx += txt('touches  ·', cx, y + 15) + 6;
        cx += key('H', cx, y + 15) + 5; txt('aide', cx, y + 15);
        return;
    }
    const rows = [
        ['ZQSD / flèches', 'marcher'],
        ['Espace', 'parler, agir, cueillir'],
        ['F', 'coup de bâton'],
        ['1 à 4', 'sorts et potions'],
        ['I', 'besace', 'K', 'voies et sorts'],
        ['J', 'journal', 'M', 'carte', 'P', 'renom'],
    ];
    if (s.balai) rows.push(['V', 'enfourcher le balai']);
    rows.push(['H', 'aide', 'E', 'replier ce panneau']);
    const lh = 17, h = rows.length * lh + 12;
    ctx.fillStyle = 'rgba(20,12,6,0.6)'; ctx.beginPath(); ctx.roundRect(x, y, 214, h, 10); ctx.fill();
    rows.forEach((r, i) => {
        let cx = x + 9; const ry = y + 19 + i * lh;
        for (let j = 0; j < r.length; j += 2) { cx += key(r[j], cx, ry) + 5; cx += txt(r[j + 1], cx, ry) + 10; }
    });
};

G.renderCompass = function(ctx) {
    const s = G.state, W = G.W, cw = 300, cx = W / 2 - cw / 2, cy = 10;
    ctx.fillStyle = 'rgba(20,12,6,0.72)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 22, 11); ctx.fill();
    // points cardinaux selon la direction du regard
    const facing = { up: 0, right: 90, down: 180, left: 270 }[s.player.dir];
    const toX = ang => { let d = ((ang - facing + 540) % 360) - 180; return Math.abs(d) > 90 ? null : cx + cw / 2 + d / 90 * (cw / 2 - 12); };
    ctx.font = F('bold', 11); ctx.textAlign = 'center';
    for (const [a, l] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'O'], [45, '·'], [135, '·'], [225, '·'], [315, '·']]) {
        const x = toX(a); if (x === null) continue;
        ctx.fillStyle = l === 'N' ? '#FF9070' : '#C8B890'; ctx.fillText(l, x, cy + 16);
    }
    // objectif suivi
    if (s.tracked && s.quests[s.tracked] && s.quests[s.tracked].status === 'active') {
        const t = G.questTarget(s.tracked);
        if (t) {
            let px = s.player.x, py = s.player.y;
            if (s.mapId === 'clos') { px = G.cabinSite.x; py = G.cabinSite.y; }
            if (t.clos && s.mapId === 'clos') { ctx.fillStyle = '#FFD27A'; ctx.fillText('◆ ici', cx + cw / 2, cy + 16); }
            else {
                const ang = (Math.atan2(t.x - px, -(t.y - py)) * 180 / Math.PI + 360) % 360;
                const x = toX(ang), d = Math.round(G.dist(px, py, t.x, t.y) * GEO.tileMeters);
                const dx = t.x - px, dy = t.y - py, card = (Math.abs(dy) > Math.abs(dx) * 0.4 ? (dy < 0 ? 'nord' : 'sud') : '') + (Math.abs(dx) > Math.abs(dy) * 0.4 ? (Math.abs(dy) > Math.abs(dx) * 0.4 ? '-' : '') + (dx > 0 ? 'est' : 'ouest') : '');
                ctx.fillStyle = '#FFD27A';
                if (x !== null) { ctx.font = F('bold', 15); ctx.fillText('◆', x, cy + 17); }
                ctx.font = F('', 10); ctx.fillStyle = '#E8D8A8';
                ctx.fillText(`${Q[s.tracked].title} · ${d < 1000 ? d + ' m' : (d / 1000).toFixed(1) + ' km'}${card && d > 300 ? (card === 'est' || card === 'ouest' ? ' à l\'' : ' au ') + card : ''}`, cx + cw / 2, cy + 34);
            }
        }
    }
    ctx.textAlign = 'left';
};

// ------------------------------------------------------------------ dialogues
G.dialog = null;
G.say = function(npcId, lines, after) {
    lines = (lines || []).filter(Boolean);
    if (!lines.length) { if (after) after(); return; }
    G.dialog = { npc: npcId, lines, i: 0, after, menu: null };
};
G.openDialog = function(npcId) {
    const n = G.npcById(npcId), s = G.state;
    const st = s.npc[npcId] || (s.npc[npcId] = {});
    const first = !st.met; st.met = true;
    if (first) G.gainXp(3);
    const greet = first ? n.greet[0] : G.pick(n.greet);
    G.dialog = { npc: npcId, lines: [greet], i: 0, after: () => G.npcMenu(npcId), menu: null };
};
G.npcMenu = function(npcId) {
    const n = G.npcById(npcId), s = G.state, opts = G.questOptions(npcId);
    if (n.shop) opts.push({ label: 'Commercer', run: () => {
        if (s.soupcon >= 60 && !n.tolerant) return G.say(npcId, ['Je... je ne vends rien aux gens comme vous. Allez-vous-en.', '(Soupçon trop élevé. Allez à la messe, faites-vous oublier.)']);
        G.openShop(npcId);
    } });
    if (n.rumors && n.rumors.length) opts.push({ label: 'Quelles nouvelles ?', run: () => { st_r = (s.npc[npcId].r = ((s.npc[npcId].r || 0) + 1) % n.rumors.length); G.say(npcId, [n.rumors[st_r]], () => G.npcMenu(npcId)); } });
    if (npcId === 'herboriste') {
        opts.push({ label: 'Pouvez-vous me soigner ?', run: () => { s.hp = G.hpMax(); s.fl = G.flMax(); G.say(npcId, ['Assieds-toi. Bois ça. Ne pose pas de questions.', '(Vie et fluide restaurés.)'], () => G.npcMenu(npcId)); } });
        const cost = s.flags.oubli ? 40 : 0;
        if (s.level > 1) opts.push({ label: `Je me suis trompée de voie... (eau d'oubli : reprendre tous ses points de savoir — ${cost ? cost + ' sous' : 'gratuit la première fois'})`, enabled: s.sous >= cost, run: () => {
            s.sous -= cost; s.flags.oubli = true; G.respec();
            G.say(npcId, ['Bois. C\'est amer. Tu oublieras ce que tes mains ont appris, pas ce que ta tête a compris.', `(Vos ${s.points} points de savoir sont à replacer : touche K.)`]);
        } });
    }
    opts.push({ label: 'Au revoir.', run: () => { G.dialog = null; } });
    G.dialog = { npc: npcId, lines: [], i: 0, menu: { options: opts, sel: 0 } };
};
let st_r = 0;
G.openChoice = function(npcId, o, cb) {
    const opts = o.options.map(op => {
        const condOk = !op.cond || op.cond(), ok = condOk && G.reqOk(op.req);
        return { label: (op.req ? `[${G.reqText(op.req, true)}] ` : '') + op.text + (!condOk && op.why ? `  (${op.why})` : ''), enabled: ok, voie: !!op.req, run: () => { G.dialog = null; cb(op); } };
    });
    // on peut toujours tourner les talons et revenir mieux préparée
    if (!o.noLeave) opts.push({ label: '(Réfléchir encore, et revenir plus tard.)', leave: true, run: () => { G.dialog = null; } });
    const first = opts.findIndex(op => op.enabled !== false);
    G.dialog = { npc: npcId, lines: [], i: 0, menu: { options: opts, sel: Math.max(0, first), choice: true, noLeave: !!o.noLeave } };
    G.hint('choix', 'Les choix entre crochets dépendent de votre voie, de vos sorts ou de votre besace. Les grisés ne vous sont pas (encore) ouverts.', 8);
};
G.dialogKey = function(key) {
    const d = G.dialog; if (!d) return;
    if (d.menu) {
        const opts = d.menu.options;
        if (key === 'ArrowUp' || key === 'z') d.menu.sel = (d.menu.sel - 1 + opts.length) % opts.length;
        else if (key === 'ArrowDown' || key === 's') d.menu.sel = (d.menu.sel + 1) % opts.length;
        else if (key === ' ' || key === 'Enter') { const o = opts[d.menu.sel]; if (o.enabled === false && !o.quest) return; G.dialog = null; o.run(); }
        else if (key === 'Escape' && !d.menu.noLeave) G.dialog = null;
        else if (/^[1-9]$/.test(key) && opts[+key - 1]) { const o = opts[+key - 1]; if (o.enabled === false && !o.quest) return; G.dialog = null; o.run(); }
        return;
    }
    if (key === ' ' || key === 'Enter' || key === 'Escape') {
        d.i++;
        if (d.i >= d.lines.length) { G.dialog = null; if (d.after) d.after(); }
    }
};
G.renderDialog = function() {
    const d = G.dialog; if (!d) return;
    const ctx = G.ctx, n = d.npc ? G.npcById(d.npc) : null;
    const bx = 40, bw = G.W - 80;
    const menuH = d.menu ? Math.min(330, (n ? 84 : 48) + d.menu.options.length * 26) : 150;
    const by = G.H - menuH - 74;
    G.panel(ctx, bx, by, bw, menuH);
    let tx = bx + 24;
    if (n) {
        const pr = 32, pcx = bx + 20 + pr, pcy = by + 52;
        ctx.fillStyle = 'rgba(60,40,20,0.8)'; ctx.beginPath(); ctx.arc(pcx, pcy, pr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#B89A6A'; ctx.stroke();
        G.drawChar(ctx, pcx - pr * 0.55, pcy - pr * 0.9, pr * 1.1, n.color, n.hair, 'down', 0, n.woman, n.hat);
        tx = bx + 20 + pr * 2 + 18;
        ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 15); ctx.fillText(n.name, tx, by + 28);
        if (n.faction) { ctx.fillStyle = DATA.FACTIONS[n.faction].color; ctx.font = F('italic', 11); ctx.fillText((n.bio ? n.bio + '  ·  ' : '') + DATA.FACTIONS[n.faction].name, tx, by + 44); }
    }
    if (d.menu) {
        d.menu.options.forEach((o, i) => {
            const y = by + (n ? 66 : 30) + i * 26, sel = i === d.menu.sel;
            if (sel) { ctx.fillStyle = 'rgba(232,200,80,0.15)'; ctx.fillRect(tx - 8, y - 16, bw - (tx - bx) - 20, 23); }
            ctx.font = F(sel ? 'bold' : '', 14);
            ctx.fillStyle = o.enabled === false ? '#8A7A68' : o.newQuest ? '#FFD700' : o.quest ? '#B0E0FF' : o.voie ? '#C8F0A0' : o.leave ? '#B8A888' : sel ? '#FFF2D0' : '#E8DCC0';
            let lab = `${i + 1}. ${o.newQuest ? '! ' : o.quest ? '◆ ' : ''}${o.label}`;
            const maxW = bw - (tx - bx) - 34;
            if (ctx.measureText(lab).width > maxW) { while (lab.length > 10 && ctx.measureText(lab + '…').width > maxW) lab = lab.slice(0, -1); lab += '…'; }
            ctx.fillText(lab, tx, y);
        });
        ctx.fillStyle = 'rgba(232,220,192,0.45)'; ctx.font = F('', 11);
        ctx.fillText('[↑↓] choisir   [Espace] valider' + (d.menu.noLeave ? '' : '   [Échap] partir'), bx + bw - 300, by + menuH - 10);
        // l'option choisie en entier, si elle a été coupée
        const so = d.menu.options[d.menu.sel];
        if (so) { ctx.font = F('bold', 14); if (ctx.measureText(`${d.menu.sel + 1}. ${so.label}`).width > bw - (tx - bx) - 34) {
            ctx.font = F('', 13); const lines = Math.ceil(ctx.measureText(so.label).width / (bw - 60));
            G.panel(ctx, bx, by - 30 - lines * 19, bw, 22 + lines * 19); ctx.fillStyle = '#FFF2D0'; ctx.font = F('', 13); G.wrap(ctx, so.label, bx + 24, by - 8 - lines * 19, bw - 50, 19);
        } }
        return;
    }
    ctx.fillStyle = '#F5E6D3'; ctx.font = F('', 15);
    G.wrap(ctx, d.lines[d.i], tx, by + (n ? 70 : 40), bw - (tx - bx) - 30, 21);
    ctx.fillStyle = 'rgba(232,220,192,0.5)'; ctx.font = F('', 11);
    ctx.fillText(d.i < d.lines.length - 1 ? '[Espace] suite ▶' : '[Espace] ✕', bx + bw - 130, by + menuH - 12 + Math.sin(G.animTime * 3) * 2);
};

// ------------------------------------------------------------------ menus
G.menu = null;   // { type, sel, tab, ... }
G.openMenu = function(type, extra) { G.menu = Object.assign({ type, sel: 0, tab: 0, scroll: 0 }, extra || {}); };
G.closeMenu = () => { G.menu = null; };

G.invList = function(tab) {
    const s = G.state;
    if (tab === 0) return DATA.SLOTS.map(sl => ({ kind:'slot', slot: sl }));
    if (tab === 1) return Object.keys(s.owned).filter(k => s.owned[k] > 0).map(k => ({ kind:'equip', id:k }));
    const cats = [null, null, ['potion', 'jet', 'nourriture', 'livre'], ['ingredient'], ['materiau', 'graine'], ['quete']][tab];
    return Object.keys(s.inv).filter(k => s.inv[k] > 0 && DATA.ITEMS[k] && cats.includes(DATA.ITEMS[k].cat)).sort().map(k => ({ kind:'item', id:k }));
};
G.INV_TABS = ['Équipé', 'Équipement', 'Potions & vivres', 'Herbes', 'Matériaux & graines', 'Quête'];

G.menuKey = function(key) {
    const m = G.menu, s = G.state;
    if (!m) return;
    if (key === 'Escape') return G.closeMenu();
    const up = key === 'ArrowUp' || key === 'z', down = key === 'ArrowDown' || key === 's';
    const left = key === 'ArrowLeft' || key === 'q', right = key === 'ArrowRight' || key === 'd';
    const ok = key === ' ' || key === 'Enter';
    const list = G.menuList();
    if (up) m.sel = Math.max(0, m.sel - 1);
    if (down) m.sel = Math.min(Math.max(0, list.length - 1), m.sel + 1);
    switch (m.type) {
        case 'inv': {
            if (left || right) { m.tab = (m.tab + (right ? 1 : -1) + G.INV_TABS.length) % G.INV_TABS.length; m.sel = 0; }
            const it = list[m.sel];
            if (ok && it) {
                if (it.kind === 'slot') { if (s.equip[it.slot]) { s.equip[it.slot] = null; G.notify('Retiré.', 1.5); } }
                else if (it.kind === 'equip') { const sl = DATA.EQUIP[it.id].slot; s.equip[sl] = s.equip[sl] === it.id ? null : it.id; if (s.hp > G.hpMax()) s.hp = G.hpMax(); if (s.fl > G.flMax()) s.fl = G.flMax(); }
                else if (it.kind === 'item') G.useItem(it.id);
            }
            if (it && it.kind === 'item' && /^[1-4]$/.test(key)) { s.slots[+key - 1] = it.id; G.notify(`${G.itemName(it.id)} → raccourci ${key}`, 2); }
            break;
        }
        case 'skills': {
            if (left || right) { m.tab = 1 - m.tab; m.sel = 0; }
            const it = list[m.sel];
            if (m.tab === 0 && it && ok) G.raiseSkill(it);
            if (m.tab === 1 && it && /^[1-4]$/.test(key)) { s.slots[+key - 1] = it; G.notify(`${DATA.SPELLS[it].name} → raccourci ${key}`, 2); }
            if (m.tab === 1 && it && ok) G.cast(it);
            break;
        }
        case 'journal': {
            if (left || right) { m.tab = (m.tab + (right ? 1 : -1) + 5) % 5; m.sel = 0; }
            if (m.tab === 4) break;
            if (ok && list[m.sel] && s.quests[list[m.sel]].status === 'active') { s.tracked = list[m.sel]; G.notify(`Quête suivie : ${Q[list[m.sel]].title}`, 2.5); }
            break;
        }
        case 'brew': {
            const it = list[m.sel];
            if (key === 'Backspace') m.pick = [];
            if (ok && it) {
                if (it.recipe) { m.pick = [...DATA.RECIPES[it.recipe].ing]; }
                else if (m.pick.length < 3) m.pick.push(it.id);
            }
            if (key === 'b' || key === 'B' || key === 'Tab') { if (m.pick.length >= 2) { G.brew(m.pick); m.pick = []; } else G.notify('Choisissez au moins deux ingrédients.', 2); }
            if (key === 'Delete' || key === 'x') m.pick.pop();
            break;
        }
        case 'build': if (ok) { G.buildModule(m.module); G.closeMenu(); } break;
        case 'plant': if (ok && list[m.sel]) { G.plant(m.plot, list[m.sel]); G.closeMenu(); } break;
        case 'shop': {
            if (left || right) { m.tab = 1 - m.tab; m.sel = 0; }
            const it = list[m.sel];
            if (ok && it) G.trade(m.npc, it, m.tab === 0);
            break;
        }
    }
    const L2 = G.menuList();
    m.sel = G.clamp(m.sel, 0, Math.max(0, L2.length - 1));
    if (m.sel < m.scroll) m.scroll = m.sel;
    if (m.sel >= m.scroll + 12) m.scroll = m.sel - 11;
    if (m.type === 'help' && ok) G.closeMenu();
};

G.menuList = function() {
    const m = G.menu, s = G.state;
    switch (m.type) {
        case 'inv': return G.invList(m.tab);
        case 'skills': return m.tab === 0 ? Object.keys(DATA.SKILLS) : s.spells;
        case 'journal': {
            const kinds = ['main', 'major', 'minor'];
            if (m.tab === 4) return DATA.CODEX.map((c, i) => i);
            return Object.keys(s.quests).filter(id => m.tab === 3 ? s.quests[id].status === 'done' : s.quests[id].status === 'active' && Q[id].kind === kinds[m.tab]);
        }
        case 'brew': {
            const known = s.recipes.filter(r => DATA.RECIPES[r]).map(r => ({ recipe: r }));
            const ings = Object.keys(s.inv).filter(k => DATA.ITEMS[k] && DATA.ITEMS[k].cat === 'ingredient').sort().map(k => ({ id: k }));
            return known.concat(ings);
        }
        case 'plant': return Object.keys(s.inv).filter(k => DATA.ITEMS[k] && DATA.ITEMS[k].cat === 'graine');
        case 'shop': {
            const n = G.npcById(m.npc);
            if (m.tab === 0) return n.shop.sells;
            return Object.keys(s.inv).filter(k => DATA.ITEMS[k] && n.shop.buys.includes(DATA.ITEMS[k].cat) && DATA.ITEMS[k].cat !== 'quete');
        }
    }
    return [];
};

G.openBrew = () => G.openMenu('brew', { pick: [] });
G.openBuild = id => G.openMenu('build', { module: id });
G.openPlant = i => { if (!Object.keys(G.state.inv).some(k => DATA.ITEMS[k] && DATA.ITEMS[k].cat === 'graine')) return G.notify('Pas de graines. Le marché, le colporteur, la Mère Hamel en vendent.', 3); G.openMenu('plant', { plot: i }); };
G.openShop = id => G.openMenu('shop', { npc: id });

G.buyPrice = function(id, npcId) {
    const n = G.npcById(npcId), s = G.state;
    let p = G.itemPrice(id) * (G.perk('parole', 3) ? 0.85 : 1) * (1 - 0.02 * (G.paroleScore() - 1)) * (1 - G.clamp(s.rep[n.faction] || 0, -50, 60) / 300);
    return Math.max(1, Math.ceil(p));
};
G.sellPrice = function(id) {
    return Math.max(1, Math.floor(G.itemPrice(id) * Math.min(0.85, 0.4 + 0.04 * G.paroleScore())));
};
G.trade = function(npcId, id, buying) {
    const s = G.state;
    if (buying) {
        const p = G.buyPrice(id, npcId);
        if (s.sous < p) return G.notify('Pas assez de sous.', 2, '#E89080');
        if (DATA.EQUIP[id] && s.owned[id]) return G.notify('Vous l\'avez déjà.', 2);
        s.sous -= p; G.give(id, 1);
    } else {
        if (!G.take(id, 1)) return;
        const p = G.sellPrice(id); s.sous += p;
        G.notify(`Vendu : ${G.itemName(id)} (+${p} sous)`, 2, '#E8C850');
        if (DATA.ITEMS[id].cat === 'potion' && !G.npcById(npcId).tolerant) G.soup(1, 'remède vendu');
    }
};

// ------------------------------------------------------------------ dessin des menus
G.renderMenu = function() {
    const m = G.menu; if (!m) return;
    const ctx = G.ctx, s = G.state;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, G.W, G.H);
    const x = 70, y = 50, w = G.W - 140, h = G.H - 100;
    const titles = { inv:'La besace', skills:'Les cinq voies & le grimoire', journal:'Journal', map:'Carte du Val de Rouvre', politics:'Réputation & soupçon', help:'Aide', brew:'Le chaudron', build:'La cabane', plant:'Le potager', shop:'Commerce' };
    G.panel(ctx, x, y, w, h, titles[m.type]);
    const list = G.menuList();
    const tabs = (names) => {
        let tx = x + 24;
        names.forEach((nm, i) => {
            ctx.font = F(i === m.tab ? 'bold' : '', 13);
            const tw = ctx.measureText(nm).width + 18;
            ctx.fillStyle = i === m.tab ? 'rgba(232,200,80,0.25)' : 'rgba(255,255,255,0.05)';
            ctx.beginPath(); ctx.roundRect(tx, y + 48, tw, 22, 8); ctx.fill();
            ctx.fillStyle = i === m.tab ? '#FFE8A0' : '#B8A888'; ctx.fillText(nm, tx + 9, y + 63); tx += tw + 6;
        });
    };
    const row = (i, txt, col, yy) => {
        const sel = i === m.sel;
        if (sel) { ctx.fillStyle = 'rgba(232,200,80,0.15)'; ctx.fillRect(x + 20, yy - 15, w * 0.48, 22); }
        ctx.fillStyle = col || (sel ? '#FFF2D0' : '#E8DCC0'); ctx.font = F(sel ? 'bold' : '', 13); ctx.fillText(txt, x + 28, yy);
    };
    const detail = (lines, dx) => { ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 13); let yy = y + 100; for (const l of lines) { if (l.startsWith('#')) { ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 15); yy = G.wrap(ctx, l.slice(1), dx || x + w * 0.54, yy, w * 0.42, 19) + 4; ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 13); } else yy = G.wrap(ctx, l, dx || x + w * 0.54, yy, w * 0.42, 18) + 2; } };
    const foot = t => { ctx.fillStyle = 'rgba(232,220,192,0.5)'; ctx.font = F('', 11); ctx.fillText(t, x + 24, y + h - 14); };
    const vis = list.slice(m.scroll, m.scroll + 12);

    if (m.type === 'inv') {
        tabs(G.INV_TABS);
        vis.forEach((it, j) => {
            const i = j + m.scroll, yy = y + 100 + j * 26;
            if (it.kind === 'slot') row(i, `${DATA.SLOT_NAMES[it.slot]} : ${s.equip[it.slot] ? DATA.EQUIP[s.equip[it.slot]].name : '—'}`, null, yy);
            else if (it.kind === 'equip') { const e = DATA.EQUIP[it.id]; row(i, `${s.equip[e.slot] === it.id ? '✓ ' : '   '}${e.name}  (${DATA.SLOT_NAMES[e.slot]})`, null, yy); }
            else row(i, `${G.itemName(it.id)}  ×${s.inv[it.id]}`, null, yy);
        });
        const it = list[m.sel];
        if (it) {
            if (it.kind === 'slot' && s.equip[it.slot]) { const e = DATA.EQUIP[s.equip[it.slot]]; detail(['#' + e.name, e.desc, G.statStr(e.stats)]); }
            else if (it.kind === 'equip') { const e = DATA.EQUIP[it.id]; detail(['#' + e.name, e.desc, G.statStr(e.stats), '[Espace] équiper / retirer']); }
            else if (it.kind === 'item') { const d = DATA.ITEMS[it.id]; detail(['#' + d.name, d.desc || '', `Valeur : ${d.price || 0} sous`, ['potion', 'jet', 'nourriture', 'livre'].includes(d.cat) ? '[Espace] utiliser · [1-4] mettre en raccourci' : '']); }
        }
        const st = G.stats();
        ctx.fillStyle = '#C8B890'; ctx.font = F('', 12);
        ctx.fillText(`Défense ${st.def} · Coup de bâton ${st.dmg + 1} · Parole ${G.paroleScore()} · Discrétion ${G.discretScore()} · Lumière ${st.light} · Rés. aux revenants ${Math.round(st.resSurn * 100)} %`, x + 24, y + h - 34);
        foot('[←→] onglets · [↑↓] choisir · [Espace] utiliser/équiper · [1-4] raccourci · [Échap] fermer');
    }
    if (m.type === 'skills') {
        tabs(['Les voies', 'Sorts']);
        if (m.tab === 0) {
            ctx.fillStyle = s.points > 0 ? '#FFD27A' : '#C8B890'; ctx.font = F(s.points > 0 ? 'bold' : '', 13);
            ctx.fillText(`Points de savoir à placer : ${s.points}`, x + w - 250, y + 64);
            list.forEach((k, i) => {
                const sk = s.skills[k], yy = y + 104 + i * 50, d = DATA.SKILLS[k];
                row(i, `${d.name}  —  ${sk.lvl}${G.score(k) !== sk.lvl ? ' (' + G.score(k) + ' avec l\'équipement)' : ''}`, null, yy);
                for (let p = 1; p <= DATA.SKILL_MAX; p++) {
                    ctx.fillStyle = p <= sk.lvl ? d.color : 'rgba(255,255,255,0.10)';
                    ctx.beginPath(); ctx.roundRect(x + 28 + (p - 1) * 26, yy + 8, 22, 9, 3); ctx.fill();
                    if (d.perks[p]) { ctx.fillStyle = p <= sk.lvl ? '#FFF2C0' : 'rgba(255,230,150,0.45)'; ctx.font = F('bold', 9); ctx.fillText('★', x + 35 + (p - 1) * 26, yy + 16); }
                }
            });
            const k = list[m.sel];
            if (k) { const d = DATA.SKILLS[k]; detail(['#' + d.name, d.desc, '« ' + d.style + ' »', '', ...Object.entries(d.perks).map(([l, p]) => `${s.skills[k].lvl >= +l ? '★' : '☆'} Niveau ${l} — ${p}`), '', G.canRaise(k) ? '[Espace] placer un point ici' : s.skills[k].lvl >= DATA.SKILL_MAX ? 'Voie accomplie.' : 'Pas de point à placer pour l\'instant.']); }
            ctx.fillStyle = '#C8B890'; ctx.font = F('', 12);
            ctx.fillText(`Niveau ${s.level} · ${s.xp}/${G.xpNeed(s.level)} d'expérience · Vie ${Math.ceil(G.hpMax())} · Fluide ${Math.ceil(G.flMax())}`, x + 24, y + h - 50);
            ctx.fillStyle = 'rgba(232,220,192,0.6)'; ctx.font = F('italic', 12);
            ctx.fillText('On ne peut pas tout apprendre : deux voies menées loin ouvrent plus de portes que cinq voies effleurées.', x + 24, y + h - 32);
        } else {
            vis.forEach((id, j) => { const i = j + m.scroll; const slot = s.slots.indexOf(id); row(i, `${DATA.SPELLS[id].name}${slot >= 0 ? `  [${slot + 1}]` : ''}`, null, y + 100 + j * 26); });
            const id = list[m.sel];
            if (id) detail(['#' + DATA.SPELLS[id].name, DATA.SPELLS[id].desc, `Coût : ${DATA.SPELLS[id].cost} fluide`, 'Jeter un sort devant témoins, de jour, fait monter le soupçon.', '[1-4] placer en raccourci · [Espace] lancer']);
        }
        foot(m.tab === 0 ? '[←→] onglets · [↑↓] choisir · [Espace] placer un point · [Échap] fermer' : '[←→] onglets · [↑↓] choisir · [1-4] raccourci · [Échap] fermer');
    }
    if (m.type === 'journal') {
        tabs(['Quête principale', 'Quêtes majeures', 'Petites quêtes', 'Terminées', 'Savoirs']);
        if (m.tab === 4) {
            vis.forEach((ci, j) => row(j + m.scroll, DATA.CODEX[ci].t, null, y + 100 + j * 26));
            const c = DATA.CODEX[list[m.sel]];
            if (c) detail(['#' + c.t, c.x]);
        } else {
        vis.forEach((id, j) => { const i = j + m.scroll; row(i, `${s.tracked === id ? '◆ ' : ''}${Q[id].title}`, s.quests[id].status === 'done' ? '#88AA66' : null, y + 100 + j * 26); });
        const id = list[m.sel];
        if (id) {
            const q = s.quests[id], stg = Q[id].stages[Math.min(q.stage, Q[id].stages.length - 1)];
            detail(['#' + Q[id].title, (q.status === 'done' ? 'Terminée.' : (stg.act ? stg.act + '\n' : '') + G.questText(id))]);
        } else detail(['Rien ici pour l\'instant.', 'Parlez aux gens : un « ! » doré au-dessus d\'une tête annonce une quête.', 'L\'onglet « Savoirs » explique le pays, ses créatures et ses mots.']);
        }
        foot('[←→] onglets · [↑↓] choisir · [Espace] suivre la quête (boussole) · [Échap] fermer');
    }
    if (m.type === 'politics') {
        let yy = y + 90;
        for (const [k, f] of Object.entries(DATA.FACTIONS)) {
            const v = s.rep[k];
            ctx.fillStyle = f.color; ctx.font = F('bold', 15); ctx.fillText(f.name, x + 30, yy);
            ctx.fillStyle = '#C8B890'; ctx.font = F('italic', 12); ctx.fillText(f.who, x + 30, yy + 17);
            ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 330, yy - 10, 300, 10);
            ctx.fillStyle = v >= 0 ? '#88C070' : '#D06050'; ctx.fillRect(x + 480, yy - 10, 150 * v / 100, 10);
            ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 13); ctx.fillText(`${G.repLabel(v)} (${v})`, x + 650, yy);
            yy += 52;
        }
        ctx.fillStyle = s.soupcon >= 75 ? '#FF6050' : s.soupcon >= 50 ? '#F0A060' : '#E8DCC0'; ctx.font = F('bold', 15);
        ctx.fillText(`Soupçon de sorcellerie : ${Math.round(s.soupcon)} / 100`, x + 30, yy + 10);
        ctx.fillStyle = '#C8B890'; ctx.font = F('', 12);
        G.wrap(ctx, 'Le soupçon monte quand on vous voit jeter des sorts de jour, voler sur votre balai, porter le chapeau pointu ou vendre des remèdes. À 50, certains ne vous vendent plus rien ; à 75, les gendarmes de Briouze vous cherchent. Il retombe avec le temps, à la messe du dimanche matin (Espace devant une église, entre 8 h et midi) et grâce aux bonnes actions. La coiffe et le chapelet aident. La réputation auprès d\'un groupe baisse ses prix et ouvre certaines portes.', x + 30, yy + 34, w - 60, 17);
        foot('[Échap] fermer');
    }
    if (m.type === 'map') G.renderMap(ctx, x, y, w, h);
    if (m.type === 'help') {
        const L = [
            ['Se déplacer', 'ZQSD ou les flèches. Les haies et les arbres bloquent ; les chemins passent.'],
            ['Espace', 'Parler, cueillir, ramasser, lire un panneau, entrer dans une église ou dans votre cabane. Face à un homme hostile : parlementer. Face à un dormeur : le ligoter.'],
            ['F', 'Coup de bâton. Frapper quelqu\'un qui ne vous a pas vue (ou qui dort) fait bien plus mal.'],
            ['1 à 4', 'Raccourcis : sorts, potions, vivres, sel bénit, poudre. On les règle dans la besace (I) et le grimoire (K).'],
            ['I · K · J', 'La besace et l\'équipement · les cinq voies et les sorts · le journal des quêtes et les « Savoirs ».'],
            ['M · P', 'La carte du Val · votre réputation et le soupçon de sorcellerie.'],
            ['E', 'Replier ou déplier l\'aide-mémoire des touches, en haut à gauche.'],
            ['Échap', 'Fermer un menu. En jeu : sauvegarder (la partie se sauvegarde aussi toute seule).'],
            ['Le but', 'Suivez le losange ◆ de la boussole. Réparez votre cabane, dormez-y la nuit, brassez des potions, et aidez les gens : chaque quête a plusieurs issues, selon la voie que vous avez choisie.'],
            ['Si ça tourne mal', 'S\'évanouir n\'est pas la fin : on se réveille chez soi le lendemain, un peu plus pauvre.'],
        ];
        let yy = y + 78;
        for (const [k, t] of L) {
            ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 13); ctx.fillText(k, x + 30, yy);
            ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 13); yy = G.wrap(ctx, t, x + 170, yy, w - 210, 18) + 9;
        }
        foot('[Échap] ou [Espace] fermer');
    }
    if (m.type === 'brew') {
        ctx.fillStyle = '#C8B890'; ctx.font = F('italic', 12); ctx.fillText(s.cabin.modules.chaudron_cuivre ? 'Chaudron de cuivre' : 'Vieux chaudron fêlé (recettes simples seulement)', x + 28, y + 62);
        vis.forEach((it, j) => {
            const i = j + m.scroll, yy = y + 100 + j * 24;
            if (it.recipe) {
                const r = DATA.RECIPES[it.recipe], lvlOk = G.skill('potions') >= G.recipeLvl(r), potOk = r.tier <= 1 || s.cabin.modules.chaudron_cuivre;
                const can = lvlOk && potOk && r.ing.every(g => G.has(g));
                const why = !lvlOk ? `  — Herbes & Potions ${G.recipeLvl(r)}` : !potOk ? '  — chaudron de cuivre requis' : '';
                row(i, `📜 ${G.itemName(r.out)}  (${r.ing.map(G.itemName).join(' + ')})${why}`, can ? '#C8F0A0' : why ? '#D08070' : '#9A8A70', yy);
            }
            else row(i, `${G.itemName(it.id)}  ×${s.inv[it.id]}`, null, yy);
        });
        const dx = x + w * 0.54;
        ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 15); ctx.fillText('Dans le chaudron :', dx, y + 100);
        ctx.fillStyle = '#E8DCC0'; ctx.font = F('', 14);
        (m.pick.length ? m.pick : ['(vide)']).forEach((p, i) => ctx.fillText(p === '(vide)' ? p : '• ' + G.itemName(p), dx, y + 126 + i * 22));
        ctx.fillStyle = '#C8B890'; ctx.font = F('', 12);
        G.wrap(ctx, 'Choisissez une recette connue (📜) ou expérimentez avec 2 ou 3 ingrédients : on peut découvrir des recettes par hasard. Herbes & Potions : niveau ' + G.skill('potions') + '.', dx, y + 210, w * 0.42, 17);
        // recette sélectionnée : ce qu'il faut, coché ou non
        const sr = list[m.sel] && list[m.sel].recipe && DATA.RECIPES[list[m.sel].recipe];
        if (sr) {
            const checks = [[`Herbes & Potions niveau ${G.recipeLvl(sr)} (vous : ${G.skill('potions')})`, G.skill('potions') >= G.recipeLvl(sr)]];
            if (sr.tier > 1) checks.push(['Chaudron de cuivre installé', !!s.cabin.modules.chaudron_cuivre]);
            for (const g of sr.ing) checks.push([`${G.itemName(g)} (vous en avez ${G.count(g)})`, G.has(g)]);
            ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 14); ctx.fillText(`Pour : ${G.itemName(sr.out)}`, dx, y + 290);
            checks.forEach(([t, ok], i) => { ctx.fillStyle = ok ? '#C8F0A0' : '#E89080'; ctx.font = F('', 13); ctx.fillText(`${ok ? '✓' : '✗'} ${t}`, dx, y + 314 + i * 20); });
        }
        foot('[↑↓] choisir · [Espace] ajouter · [B] faire bouillir · [X] retirer le dernier · [Échap] fermer');
    }
    if (m.type === 'build') {
        const md = DATA.MODULES[m.module];
        detail(['#' + md.name, md.desc, '', `Coût : ${G.costStr(md.cost)}`, G.canPay(md.cost) ? '[Espace] construire' : 'Il vous manque des choses.'], x + 40);
        foot('[Espace] construire · [Échap] fermer');
    }
    if (m.type === 'plant') {
        list.forEach((id, i) => row(i, `${G.itemName(id)}  ×${s.inv[id]}  → ${DATA.CROPS[DATA.ITEMS[id].crop].name} (${DATA.CROPS[DATA.ITEMS[id].crop].days} jours d'arrosage)`, null, y + 100 + i * 26));
        foot('[↑↓] choisir · [Espace] semer · [Échap] fermer');
    }
    if (m.type === 'shop') {
        const n = G.npcById(m.npc);
        tabs(['Acheter', 'Vendre']);
        vis.forEach((id, j) => {
            const i = j + m.scroll, yy = y + 100 + j * 26;
            if (m.tab === 0) row(i, `${G.itemName(id)}  —  ${G.buyPrice(id, m.npc)} sous${DATA.EQUIP[id] && s.owned[id] ? '  (déjà à vous)' : ''}`, null, yy);
            else row(i, `${G.itemName(id)} ×${s.inv[id]}  —  ${G.sellPrice(id)} sous`, null, yy);
        });
        const id = list[m.sel];
        if (id) { const d = DATA.EQUIP[id] || DATA.ITEMS[id]; detail(['#' + d.name, d.desc || '', DATA.EQUIP[id] ? G.statStr(d.stats) : '']); }
        ctx.fillStyle = '#E8C850'; ctx.font = F('bold', 14); ctx.fillText(`Votre bourse : ${s.sous} sous`, x + w - 230, y + 64);
        ctx.fillStyle = '#C8B890'; ctx.font = F('italic', 12); ctx.fillText(n.name, x + 28, y + 88);
        foot('[←→] acheter / vendre · [↑↓] choisir · [Espace] valider · [Échap] fermer');
    }
};

G.statStr = function(st) {
    const L = { def:'Défense', flMax:'Fluide max', regen:'Régén. fluide', dmg:'Dégâts', discret:'Discrétion', speed:'Vitesse', light:'Lumière', resSurn:'Rés. surnaturelle', parole:'Parole', herbo:'Cueillette', soupMul:'Soupçon', ward:'Protection', marais:'Marais' };
    return Object.entries(st || {}).map(([k, v]) => `${L[k] || k} ${v > 0 ? '+' : ''}${k === 'resSurn' || k === 'soupMul' || k === 'speed' ? Math.round(v * 100) + ' %' : v}`).join(' · ');
};

// ------------------------------------------------------------------ carte
G.renderMap = function(ctx, x, y, w, h) {
    const s = G.state, areaX = x + 20, areaY = y + 48, areaW = w - 40, areaH = h - 80;
    const sc = Math.min(areaW / GEO.W, areaH / GEO.H), ox = areaX + (areaW - GEO.W * sc) / 2, oy = areaY + (areaH - GEO.H * sc) / 2;
    if (!G._mini || G._miniSeason !== G.season()) {
        const c = document.createElement('canvas'); c.width = GEO.W; c.height = GEO.H;
        const cx = c.getContext('2d'), img = cx.createImageData(GEO.W, GEO.H), T = DATA.T, sc3 = DATA.SEASON_COLORS[G.season()];
        const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
        const pal = {}; for (const [k, v] of Object.entries(DATA.TILE_COLORS)) pal[k] = hex(v[0]);
        Object.assign(pal, { [T.TREE]: hex(sc3.tree), [T.DENSE_TREE]: hex(sc3.tree).map(v => v * 0.75 | 0), [T.BUSH]: hex(sc3.tree).map(v => v * 0.9 | 0),
            [T.GRASS]: hex(sc3.grass), [T.TALL_GRASS]: hex(sc3.grass), [T.FLOWERS]: hex(sc3.grass), [T.ROAD]: [200,180,150], [T.PATH]: [185,150,110],
            [T.CHAPEL]: [250,250,250], [T.ROOF_RED]: [140,60,50], [T.ROOF_BLUE]: [150,110,60], [T.WALL]: [220,200,170], [T.DOOR]: [220,200,170],
            [T.BROOK]: [110,160,200], [T.MARSH]: [90,120,110], [T.ROCK]: [150,150,150], [T.CABANE]: [200,120,255], [T.CAMP]: [220,120,90], [T.SIGN]: hex(sc3.grass) });
        const m = G.maps.world;
        for (let yy = 0; yy < GEO.H; yy++) for (let xx = 0; xx < GEO.W; xx++) {
            const col = pal[m[yy][xx]] || [120,160,90], i = (yy * GEO.W + xx) * 4;
            img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
        }
        cx.putImageData(img, 0, 0); G._mini = c; G._miniSeason = G.season();
    }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(G._mini, ox, oy, GEO.W * sc, GEO.H * sc); ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = 'rgba(210,50,40,0.8)';
    for (let yy = 0; yy < GEO.H; yy++) for (let xx = 0; xx < GEO.W; xx++) {
        const a = G.getCommune(xx, yy), b = G.getCommune(xx + 1, yy), c = G.getCommune(xx, yy + 1);
        if ((a !== b && (a || b)) || (a !== c && (a || c))) ctx.fillRect(ox + (xx + 0.6) * sc, oy + (yy + 0.6) * sc, Math.max(1.4, sc * 0.8), Math.max(1.4, sc * 0.8));
    }
    ctx.textAlign = 'center';
    const lbl = (xx, yy, t, font, col) => { ctx.font = font; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,14,8,0.85)'; ctx.strokeText(t, ox + xx * sc, oy + yy * sc); ctx.fillStyle = col; ctx.fillText(t, ox + xx * sc, oy + yy * sc); };
    for (const k of GEO.avr) { const c = GEO.centers[k]; lbl(c.x, c.y - 1.5, c.name, F('bold', 10), (s.visited || []).includes(k) ? '#FFF2C8' : '#AA9977'); }
    for (const l of Object.values(GEO.landmarks)) { ctx.fillStyle = '#E05040'; ctx.beginPath(); ctx.arc(ox + l.x * sc, oy + l.y * sc, 2.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#C080FF'; ctx.beginPath(); ctx.arc(ox + G.cabinSite.x * sc, oy + G.cabinSite.y * sc, 4, 0, Math.PI * 2); ctx.fill();
    lbl(G.cabinSite.x, G.cabinSite.y + 3.5, 'Votre cabane', F('italic', 10), '#D8B0FF');
    if (s.tracked) { const t = G.questTarget(s.tracked); if (t) { ctx.fillStyle = '#FFD27A'; ctx.font = F('bold', 16); ctx.fillText('◆', ox + t.x * sc, oy + t.y * sc + 5); } }
    const px = s.mapId === 'clos' ? G.cabinSite.x : s.player.x, py = s.mapId === 'clos' ? G.cabinSite.y : s.player.y;
    ctx.strokeStyle = 'rgba(255,80,80,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox + px * sc, oy + py * sc, 5 + Math.sin(G.animTime * 3) * 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FF5555'; ctx.beginPath(); ctx.arc(ox + px * sc, oy + py * sc, 3, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(232,220,192,0.6)'; ctx.font = F('', 11);
    ctx.fillText('● vous   ◆ objectif suivi   ● votre cabane   ● lieux   ··· limites des neuf paroisses (réelles)', x + 24, y + h - 14);
};
