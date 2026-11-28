// ============================================================
//  RENDER.JS — Dessin du monde, du clos, des créatures, de la nuit
// ============================================================

G.cam = { x: 0, y: 0 };
G.lightCanvas = null;

G.updateCamera = function(snap) {
    const s = G.state, ts = G.TILE, m = G.currentMap();
    const tx = s.player.x * ts - G.W / 2 + ts / 2, ty = s.player.y * ts - G.H / 2 + ts / 2;
    if (snap) { G.cam.x = tx; G.cam.y = ty; }
    G.cam.x = G.lerp(G.cam.x, tx, 0.18); G.cam.y = G.lerp(G.cam.y, ty, 0.18);
    G.cam.x = G.clamp(G.cam.x, 0, Math.max(0, m[0].length * ts - G.W));
    G.cam.y = G.clamp(G.cam.y, 0, Math.max(0, m.length * ts - G.H));
    if (m[0].length * ts < G.W) G.cam.x = (m[0].length * ts - G.W) / 2;
    if (m.length * ts < G.H) G.cam.y = (m.length * ts - G.H) / 2;
};
G.sx = x => x * G.TILE - G.cam.x;
G.sy = y => y * G.TILE - G.cam.y;

// ------------------------------------------------------------------ tuiles
G.drawTile = function(ctx, m, tx, ty, sx, sy, season) {
    const T = DATA.T, ts = G.TILE, tile = m[ty][tx], s = G.state;
    if (tile === T.WATER || tile === T.DEEP_WATER) { G.drawWater(ctx, sx, sy, ts, tile === T.DEEP_WATER, G.animTime + tx * 0.5); return; }
    const colors = DATA.TILE_COLORS[tile] || DATA.TILE_COLORS[0];
    const sc = DATA.SEASON_COLORS[season];
    ctx.fillStyle = colors[Math.min(2, (G.hash(tx, ty) * 3) | 0)];
    if ([T.GRASS, T.TALL_GRASS, T.FLOWERS, T.SIGN, T.BENCH, T.CHAPEL, T.BROOK, T.CABANE, T.CAMP, T.ROCK, T.BUSH, T.TREE].includes(tile) && season !== 'printemps') {
        ctx.fillStyle = tile === T.TALL_GRASS ? G.shade(sc.grass, -12) : sc.grass;
        if (G.hash(tx, ty) > 0.66) ctx.fillStyle = G.shade(ctx.fillStyle, 6);
    }
    ctx.fillRect(sx, sy, ts, ts);
    if (tile === T.GRASS || tile === T.TALL_GRASS) {
        if (G.hash(tx * 7, ty * 13) > 0.7) { ctx.fillStyle = 'rgba(40,70,30,0.35)'; ctx.fillRect(sx + ts * 0.2, sy + ts * 0.6, 2, ts * 0.2); ctx.fillRect(sx + ts * 0.7, sy + ts * 0.4, 2, ts * 0.25); }
    }
    switch (tile) {
        case T.FLOWERS: G.drawFlower(ctx, sx, sy, ts, (G.hash(tx + 5, ty + 5) * 8) | 0); break;
        case T.GARDEN_SOIL: ctx.fillStyle = '#5D452A'; for (let r = 0; r < 3; r++) ctx.fillRect(sx + 2, sy + r * ts * 0.33 + 4, ts - 4, 2); break;
        case T.FENCE: ctx.fillStyle = '#7BA65A'; ctx.fillRect(sx, sy, ts, ts); ctx.fillStyle = '#6E5638'; ctx.fillRect(sx, sy + ts * 0.4, ts, 3); ctx.fillRect(sx, sy + ts * 0.65, ts, 3); ctx.fillRect(sx + ts * 0.45, sy + ts * 0.25, 4, ts * 0.6); break;
        case T.BRIDGE: ctx.fillStyle = '#9C7A55'; ctx.fillRect(sx, sy, ts, ts); ctx.fillStyle = '#7A5A38'; ctx.fillRect(sx, sy, ts, 3); ctx.fillRect(sx, sy + ts - 3, ts, 3); for (let i = 1; i < 4; i++) ctx.fillRect(sx + i * ts / 4, sy, 1, ts); break;
        case T.SIGN:
            ctx.fillStyle = '#6E5638'; ctx.fillRect(sx + ts * 0.45, sy + ts * 0.3, ts * 0.1, ts * 0.55); ctx.fillRect(sx + ts * 0.12, sy + ts * 0.18, ts * 0.76, ts * 0.24);
            ctx.fillStyle = '#E8D8B8'; ctx.fillRect(sx + ts * 0.16, sy + ts * 0.22, ts * 0.68, ts * 0.16); break;
        case T.MARSH:
            ctx.fillStyle = 'rgba(78,127,168,0.35)'; ctx.beginPath(); ctx.ellipse(sx + ts * (0.3 + G.hash(tx, ty) * 0.4), sy + ts * 0.7, ts * 0.28, ts * 0.1, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = season === 'hiver' ? '#8A8A70' : '#3E5A2E'; ctx.lineWidth = 1.3;
            for (let i = 0; i < 4; i++) { const rx = sx + ts * (0.15 + i * 0.22 + G.hash(tx + i, ty) * 0.08); ctx.beginPath(); ctx.moveTo(rx, sy + ts * 0.85); ctx.quadraticCurveTo(rx + 2, sy + ts * 0.5, rx + Math.sin(G.animTime + i + tx) * 2 + 3, sy + ts * 0.2); ctx.stroke(); }
            break;
        case T.BROOK: {
            const isW = (x2, y2) => { const r = m[y2]; if (!r) return false; const t2 = r[x2]; return t2 === T.BROOK || t2 === T.WATER || t2 === T.DEEP_WATER || t2 === T.BRIDGE; };
            const cx = sx + ts / 2, cy = sy + ts / 2;
            ctx.strokeStyle = '#5A8CB8'; ctx.lineWidth = ts * 0.22; ctx.lineCap = 'round'; ctx.beginPath(); let any = false;
            for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (isW(tx + dx, ty + dy)) { ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * ts / 2, cy + dy * ts / 2); any = true; }
            if (!any) { ctx.moveTo(cx - ts * 0.3, cy); ctx.lineTo(cx + ts * 0.3, cy); }
            ctx.stroke(); ctx.lineCap = 'butt'; break;
        }
        case T.ROOF_BLUE: case T.ROOF_RED: {
            ctx.fillStyle = sc.grass; ctx.fillRect(sx, sy, ts, ts * 0.3);
            ctx.fillStyle = tile === T.ROOF_BLUE ? '#A48850' : '#4E5058';
            ctx.beginPath(); ctx.moveTo(sx - 1, sy + ts); ctx.lineTo(sx + ts * 0.12, sy + ts * 0.15); ctx.lineTo(sx + ts * 0.88, sy + ts * 0.15); ctx.lineTo(sx + ts + 1, sy + ts); ctx.fill();
            ctx.strokeStyle = tile === T.ROOF_BLUE ? 'rgba(90,60,20,0.45)' : 'rgba(20,20,30,0.45)'; ctx.lineWidth = 1;
            for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.moveTo(sx + ts * 0.08, sy + ts * (0.32 + r * 0.18)); ctx.lineTo(sx + ts * 0.92, sy + ts * (0.32 + r * 0.18)); ctx.stroke(); }
            break;
        }
        case T.WALL: case T.DOOR:
            if (G.state.mapId === 'clos') {   // porte de la cabane (vue en coupe)
                ctx.fillStyle = '#8A6A48'; ctx.fillRect(sx, sy, ts, ts);
                ctx.fillStyle = '#5A3A20'; ctx.fillRect(sx + ts * 0.15, sy, ts * 0.7, ts * 0.25);
                break;
            }
            ctx.fillStyle = '#E6D7BC'; ctx.fillRect(sx, sy, ts, ts);
            ctx.strokeStyle = '#5D3A1A'; ctx.lineWidth = 2.2; ctx.strokeRect(sx + 1, sy + 1, ts - 2, ts - 2);
            ctx.beginPath(); ctx.moveTo(sx, sy + ts * 0.5); ctx.lineTo(sx + ts, sy + ts * 0.5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(sx + ts * 0.1, sy + ts * 0.5); ctx.lineTo(sx + ts * 0.4, sy + 2); ctx.stroke();
            if (tile === T.DOOR) { ctx.fillStyle = '#5A3A20'; ctx.fillRect(sx + ts * 0.32, sy + ts * 0.35, ts * 0.36, ts * 0.65); }
            else { ctx.fillStyle = G.isNight() ? '#FFD070' : '#F0C870'; ctx.fillRect(sx + ts * 0.55, sy + ts * 0.15, ts * 0.22, ts * 0.22); }
            break;
        case T.FLOOR:
            ctx.strokeStyle = 'rgba(50,30,15,0.45)'; ctx.lineWidth = 1;
            for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx, sy + i * ts / 4); ctx.lineTo(sx + ts, sy + i * ts / 4); ctx.stroke(); }
            ctx.beginPath(); ctx.moveTo(sx + (G.hash(tx, ty) * ts) | 0, sy); ctx.lineTo(sx + (G.hash(tx, ty) * ts) | 0, sy + ts / 4); ctx.stroke();
            break;
        case T.WOODWALL:
            ctx.fillStyle = '#3A2A1C';
            for (let i = 0; i < 3; i++) { ctx.fillRect(sx, sy + i * ts / 3 + 1, ts, ts / 3 - 3); }
            ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(sx, sy + 2, ts, 2);
            break;
        case T.RUBBLE:
            ctx.fillStyle = '#8A6A48'; ctx.fillRect(sx, sy, ts, ts);
            ctx.fillStyle = '#6E6458'; ctx.beginPath(); ctx.arc(sx + ts * 0.3, sy + ts * 0.6, ts * 0.18, 0, Math.PI * 2); ctx.arc(sx + ts * 0.65, sy + ts * 0.5, ts * 0.22, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#4A3020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + ts * 0.1, sy + ts * 0.2); ctx.lineTo(sx + ts * 0.9, sy + ts * 0.85); ctx.stroke();
            break;
        case T.EXIT:
            ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center'; ctx.fillText('▼', sx + ts / 2, sy + ts * 0.7); ctx.textAlign = 'left';
            break;
        case T.WELL:
            ctx.fillStyle = '#909090'; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.6, ts * 0.35, ts * 0.18, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#5B9BD5'; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.58, ts * 0.25, ts * 0.1, 0, 0, Math.PI * 2); ctx.fill();
            break;
    }
};

G.shade = function(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = G.clamp((n >> 16) + amt, 0, 255), g = G.clamp(((n >> 8) & 255) + amt, 0, 255), b = G.clamp((n & 255) + amt, 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

// ------------------------------------------------------------------ objets & décors
G.drawCabane = function(ctx, sx, sy, ts) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(sx + ts * 0.5, sy + ts * 0.95, ts * 0.7, ts * 0.15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5A4028'; ctx.fillRect(sx - ts * 0.2, sy + ts * 0.25, ts * 1.4, ts * 0.7);
    ctx.fillStyle = '#7A6040'; ctx.beginPath(); ctx.moveTo(sx - ts * 0.35, sy + ts * 0.32); ctx.lineTo(sx + ts * 0.5, sy - ts * 0.35); ctx.lineTo(sx + ts * 1.35, sy + ts * 0.32); ctx.fill();
    ctx.fillStyle = '#3A2010'; ctx.fillRect(sx + ts * 0.35, sy + ts * 0.5, ts * 0.3, ts * 0.45);
    ctx.fillStyle = G.isNight() ? '#FFC860' : '#C8A060'; ctx.fillRect(sx + ts * 0.85, sy + ts * 0.45, ts * 0.2, ts * 0.18);
    for (let i = 0; i < 3; i++) {
        const t = (G.animTime * 0.6 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(210,210,210,${0.45 * (1 - t)})`;
        ctx.beginPath(); ctx.arc(sx + ts * 0.9 + Math.sin(t * 6 + i) * 4, sy - ts * 0.2 - t * ts * 0.9, 3 + t * 6, 0, Math.PI * 2); ctx.fill();
    }
};
G.drawCamp = function(ctx, sx, sy, ts) {
    ctx.fillStyle = '#B8A888'; ctx.beginPath(); ctx.moveTo(sx, sy + ts); ctx.lineTo(sx + ts * 0.5, sy + ts * 0.1); ctx.lineTo(sx + ts, sy + ts); ctx.fill();
    ctx.fillStyle = '#3A2A1A'; ctx.beginPath(); ctx.moveTo(sx + ts * 0.38, sy + ts); ctx.lineTo(sx + ts * 0.5, sy + ts * 0.55); ctx.lineTo(sx + ts * 0.62, sy + ts); ctx.fill();
};
G.drawCampfire = function(ctx, cx, cy) {
    ctx.fillStyle = '#4A3020'; ctx.fillRect(cx - 8, cy + 4, 16, 4);
    const f = Math.sin(G.animTime * 12) * 2;
    ctx.fillStyle = '#E86020'; ctx.beginPath(); ctx.moveTo(cx - 6, cy + 5); ctx.quadraticCurveTo(cx, cy - 10 - f, cx + 6, cy + 5); ctx.fill();
    ctx.fillStyle = '#FFD040'; ctx.beginPath(); ctx.moveTo(cx - 3, cy + 5); ctx.quadraticCurveTo(cx, cy - 4 + f, cx + 3, cy + 5); ctx.fill();
};

G.HERB_COLORS = { consoude:'#7FAF6A', sureau:'#F2EED0', millepertuis:'#F2C830', armoise:'#B8C8B0', ortie:'#3E7A2A', verveine:'#B080D0', menthe:'#5ABF8A',
    jusquiame:'#9A70B0', champignon:'#C4A060', gui:'#E8F8C8', genet:'#F8E040', jonc:'#9AA870', saule:'#B8A888', aubepine:'#FFF0F4', mousse:'#2E6A2A',
    pomme:'#E04030', fleur:'#FF88AA', crapaud:'#7A6A3A', bois:'#7A5A3A', pierre:'#909090' };
G.drawHerb = function(ctx, sx, sy, ts, item, rare) {
    const c = G.HERB_COLORS[item] || '#CCCCCC';
    if (item === 'bois') { ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx + 6, sy + ts - 8); ctx.lineTo(sx + ts - 6, sy + ts - 14); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 16, sy + ts - 11); ctx.lineTo(sx + 20, sy + ts - 20); ctx.stroke(); return; }
    if (item === 'pierre') { ctx.fillStyle = '#8A8680'; ctx.beginPath(); ctx.arc(sx + ts * 0.4, sy + ts * 0.7, 6, 0, Math.PI * 2); ctx.arc(sx + ts * 0.62, sy + ts * 0.74, 5, 0, Math.PI * 2); ctx.fill(); return; }
    if (item === 'crapaud') { G.drawAnimal(ctx, sx, sy + 4, ts * 0.8, 'crapaud', G.animTime); return; }
    if (item === 'champignon') { ctx.fillStyle = '#F0E8D8'; ctx.fillRect(sx + ts * 0.45, sy + ts * 0.6, 4, 7); ctx.fillStyle = '#8A5A2A'; ctx.beginPath(); ctx.ellipse(sx + ts * 0.5, sy + ts * 0.6, 7, 4, 0, Math.PI, 0); ctx.fill(); return; }
    ctx.strokeStyle = '#3E6A2E'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(sx + ts / 2, sy + ts * 0.88); ctx.quadraticCurveTo(sx + ts / 2 + i * 4, sy + ts * 0.65, sx + ts / 2 + i * 7, sy + ts * 0.45); ctx.stroke(); }
    ctx.fillStyle = c;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(sx + ts / 2 + i * 7, sy + ts * 0.43, 3.2, 0, Math.PI * 2); ctx.fill(); }
    if (rare) {
        const a = 0.4 + Math.sin(G.animTime * 4) * 0.3;
        ctx.strokeStyle = `rgba(255,240,170,${a})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sx + ts / 2, sy + ts * 0.6, ts * 0.42, 0, Math.PI * 2); ctx.stroke();
    }
};
G.RARE = ['jusquiame', 'genet', 'gui', 'crapaud', 'millepertuis'];

G.drawClosObject = function(ctx, o, sx, sy, ts) {
    const s = G.state;
    switch (o.type) {
        case 'lit':
            ctx.fillStyle = '#5A3A20'; ctx.fillRect(sx + 2, sy + 2, ts - 4, ts - 4);
            ctx.fillStyle = s.cabin.level >= 1 ? '#C83A3A' : '#B8A070'; ctx.fillRect(sx + 4, sy + ts * 0.35, ts - 8, ts * 0.55);
            ctx.fillStyle = '#F0E8D8'; ctx.fillRect(sx + 5, sy + 5, ts - 10, ts * 0.25);
            break;
        case 'chaudron': {
            const cu = s.cabin.modules.chaudron_cuivre;
            ctx.fillStyle = '#E86020'; ctx.fillRect(sx + 8, sy + ts - 7, ts - 16, 4);
            ctx.fillStyle = cu ? '#B86A30' : '#2A2A2A'; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.55, ts * 0.38, ts * 0.32, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#5A8A3A'; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.35, ts * 0.3, ts * 0.1, 0, 0, Math.PI * 2); ctx.fill();
            for (let i = 0; i < 3; i++) { const t = (G.animTime * 0.8 + i / 3) % 1; ctx.fillStyle = `rgba(160,220,140,${0.5 * (1 - t)})`; ctx.beginPath(); ctx.arc(sx + ts * (0.35 + i * 0.15), sy + ts * 0.3 - t * 20, 2 + t * 4, 0, Math.PI * 2); ctx.fill(); }
            break;
        }
        case 'coffre':
            ctx.fillStyle = '#6A4A2A'; ctx.fillRect(sx + 4, sy + 10, ts - 8, ts - 14); ctx.fillStyle = '#8A6A3A'; ctx.fillRect(sx + 4, sy + 8, ts - 8, 6);
            ctx.fillStyle = '#C8A040'; ctx.fillRect(sx + ts / 2 - 2, sy + 14, 4, 5);
            break;
        case 'slot': {
            const a = 0.35 + Math.sin(G.animTime * 3) * 0.2;
            ctx.strokeStyle = `rgba(255,230,160,${a + 0.2})`; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
            ctx.strokeRect(sx + 3, sy + 3, ts - 6, ts - 6); ctx.setLineDash([]);
            ctx.fillStyle = `rgba(255,230,160,${a + 0.3})`; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center'; ctx.fillText('+', sx + ts / 2, sy + ts * 0.68); ctx.textAlign = 'left';
            break;
        }
        case 'module': G.drawModule(ctx, o.module, sx, sy, ts); break;
        case 'res': G.drawHerb(ctx, sx, sy, ts, o.item); break;
    }
};
G.drawModule = function(ctx, id, sx, sy, ts) {
    switch (id) {
        case 'sechoir':
            ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 2, sy + 6); ctx.lineTo(sx + ts - 2, sy + 6); ctx.stroke();
            for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#7FAF6A','#B080D0','#F2C830','#A8B8A0'][i]; ctx.beginPath(); ctx.moveTo(sx + 5 + i * 7, sy + 6); ctx.lineTo(sx + 2 + i * 7, sy + 20); ctx.lineTo(sx + 9 + i * 7, sy + 20); ctx.fill(); }
            break;
        case 'ruche':
            ctx.fillStyle = '#C8A050'; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.6, ts * 0.32, ts * 0.38, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(sx + ts * 0.18, sy + ts * 0.6, ts * 0.64, ts * 0.25);
            ctx.strokeStyle = '#8A6A30'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx + ts * 0.2, sy + ts * (0.4 + i * 0.12)); ctx.lineTo(sx + ts * 0.8, sy + ts * (0.4 + i * 0.12)); ctx.stroke(); }
            ctx.fillStyle = '#FFD040'; for (let i = 0; i < 3; i++) ctx.fillRect(sx + ts / 2 + Math.sin(G.animTime * 5 + i * 2) * 12, sy + ts * 0.3 + Math.cos(G.animTime * 4 + i) * 8, 2, 2);
            break;
        case 'poulailler':
            ctx.fillStyle = '#8A6A48'; ctx.fillRect(sx + 3, sy + 10, ts - 6, ts - 12); ctx.fillStyle = '#6A4A2A'; ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(sx + ts / 2, sy + 2); ctx.lineTo(sx + ts, sy + 12); ctx.fill();
            G.drawAnimal(ctx, sx + 6, sy + 10, ts * 0.7, 'poule', G.animTime);
            break;
        case 'mare': G.drawAnimal(ctx, sx, sy + 6, ts * 0.8, 'crapaud', G.animTime); break;
        case 'seuil': ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 8; i++) ctx.fillRect(sx + i * 4, sy + 4 + (i % 2), 2, 2); break;
        case 'perchoir': {
            ctx.fillStyle = '#6A4A2A'; ctx.fillRect(sx + ts / 2 - 2, sy + 8, 4, ts - 8); ctx.fillRect(sx + 4, sy + 10, ts - 8, 3);
            const f = G.state.familier;
            if (f) G.drawAnimal(ctx, sx, sy - 6, ts * 0.8, f === 'chat' ? 'chat_noir' : f, G.animTime);
            break;
        }
        case 'cercle':
            for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; ctx.fillStyle = '#8A8680'; ctx.beginPath(); ctx.ellipse(sx + ts / 2 + Math.cos(a) * ts * 0.9, sy + ts / 2 + Math.sin(a) * ts * 0.6, 5, 7, 0, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = `rgba(200,160,255,${0.15 + Math.sin(G.animTime * 2) * 0.1})`; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts / 2, ts * 0.8, ts * 0.5, 0, 0, Math.PI * 2); ctx.fill();
            break;
        case 'etagere':
            ctx.fillStyle = '#5A3A20'; ctx.fillRect(sx + 2, sy, ts - 4, ts - 2);
            for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#8A2A2A','#2A4A8A','#4A6A2A','#8A6A2A','#5A2A6A'][(i + r) % 5]; ctx.fillRect(sx + 5 + i * 5, sy + 3 + r * 10, 4, 8); }
            break;
        case 'alambic':
            ctx.fillStyle = '#B86A30'; ctx.beginPath(); ctx.arc(sx + ts * 0.4, sy + ts * 0.6, ts * 0.28, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#B86A30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + ts * 0.4, sy + ts * 0.3); ctx.quadraticCurveTo(sx + ts * 0.9, sy + ts * 0.1, sx + ts * 0.85, sy + ts * 0.7); ctx.stroke();
            break;
        case 'chaudron_cuivre': ctx.fillStyle = 'rgba(200,120,60,0.6)'; ctx.font = '10px Georgia'; ctx.fillText('cuivre', sx + 2, sy + 20); break;
    }
};

// ------------------------------------------------------------------ créatures
G.drawEnemy = function(ctx, e, sx, sy, ts) {
    const t = e.type;
    if (t === 'fourolle') { G.drawAnimal(ctx, sx, sy, ts, 'fourolle', G.animTime); }
    else if (t === 'goubelin') G.drawAnimal(ctx, sx, sy, ts, 'goubelin', G.animTime);
    else if (t === 'chien_noir' || t === 'chien_fauchon') G.drawDog(ctx, sx, sy, ts);
    else if (t === 'varou' || t === 'firmin') G.drawVarou(ctx, sx, sy, ts, t === 'firmin');
    else if (t === 'noye') {
        ctx.globalAlpha = 0.85;
        G.drawChar(ctx, sx, sy - 2, ts, '#4A6A70', '#2A3A30', 'down', 0, false);
        ctx.fillStyle = 'rgba(80,140,150,0.35)'; ctx.fillRect(sx + 6, sy + ts * 0.7, ts - 12, ts * 0.3);
        ctx.globalAlpha = 1;
    }
    else if (t === 'gendarme') G.drawChar(ctx, sx, sy - 4, ts, '#2A3A6A', '#3A2A1A', 'down', 0, false, 'tricorne');
    else if (t === 'lecoeur') { G.drawChar(ctx, sx, sy - 4, ts, '#1A1A2A', '#2A2010', 'down', 0, false, 'chapeau'); ctx.fillStyle = 'rgba(20,0,30,0.35)'; ctx.beginPath(); ctx.arc(sx + ts / 2, sy + ts / 2, ts * 0.6, 0, Math.PI * 2); ctx.fill(); }
    else G.drawChar(ctx, sx, sy - 4, ts * (e.def.boss ? 1.2 : 1), e.def.color, '#2A1A0A', 'down', 0, false, 'bonnet');
    if (e.hitT > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(sx + 4, sy, ts - 8, ts); }
    // barre de vie
    if (e.hp < e.max && e.type !== 'gendarme') {
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(sx + 2, sy - 8, ts - 4, 4);
        ctx.fillStyle = e.def.surn ? '#B080E0' : '#E06050'; ctx.fillRect(sx + 2, sy - 8, (ts - 4) * Math.max(0, e.hp / e.max), 4);
    }
    if (e.def.boss) { ctx.fillStyle = '#FFD27A'; ctx.font = 'bold 10px Georgia'; ctx.textAlign = 'center'; ctx.fillText(e.name, sx + ts / 2, sy - 11); ctx.textAlign = 'left'; }
    if (e.sleep > 0) { ctx.fillStyle = '#C8D8FF'; ctx.font = 'bold 12px Georgia'; ctx.fillText('z', sx + ts - 6, sy - 2 - Math.sin(G.animTime * 3) * 3); ctx.fillText('Z', sx + ts, sy - 10 - Math.sin(G.animTime * 3) * 3); }
    if (e.stun > 0 && e.sleep <= 0) { ctx.fillStyle = '#FFE060'; for (let i = 0; i < 3; i++) { const a = G.animTime * 6 + i * 2.1; ctx.fillRect(sx + ts / 2 + Math.cos(a) * 9, sy - 2 + Math.sin(a) * 3, 3, 3); } }
    if (e.flee > 0) { ctx.fillStyle = '#C080FF'; ctx.font = 'bold 12px Georgia'; ctx.fillText('!', sx + ts - 4, sy); }
};
G.drawDog = function(ctx, sx, sy, ts) {
    const cx = sx + ts / 2, cy = sy + ts * 0.6;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + 10, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0E0E0E'; ctx.beginPath(); ctx.ellipse(cx, cy, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 11, cy - 6, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 8, cy - 10); ctx.lineTo(cx + 9, cy - 17); ctx.lineTo(cx + 13, cy - 11); ctx.fill();
    ctx.fillRect(cx - 9, cy + 3, 3, 8); ctx.fillRect(cx + 5, cy + 3, 3, 8);
    ctx.fillStyle = '#FF3020'; ctx.beginPath(); ctx.arc(cx + 13, cy - 7, 1.6, 0, Math.PI * 2); ctx.fill();
};
G.drawVarou = function(ctx, sx, sy, ts, big) {
    const k = big ? 1.25 : 1, cx = sx + ts / 2, cy = sy + ts * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + 14 * k, 13 * k, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4A4038';
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 10 * k, 13 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 12 * k, 7 * k, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 6 * k, cy - 15 * k); ctx.lineTo(cx - 5 * k, cy - 24 * k); ctx.lineTo(cx - 1, cy - 17 * k); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 6 * k, cy - 15 * k); ctx.lineTo(cx + 5 * k, cy - 24 * k); ctx.lineTo(cx + 1, cy - 17 * k); ctx.fill();
    ctx.fillStyle = '#3A3028'; ctx.beginPath(); ctx.ellipse(cx, cy - 9 * k, 4 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFD020'; ctx.beginPath(); ctx.arc(cx - 3 * k, cy - 13 * k, 1.5, 0, Math.PI * 2); ctx.arc(cx + 3 * k, cy - 13 * k, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4A4038'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 9 * k, cy - 2); ctx.lineTo(cx - 15 * k, cy + 8 * k); ctx.moveTo(cx + 9 * k, cy - 2); ctx.lineTo(cx + 15 * k, cy + 8 * k); ctx.stroke();
};

G.drawPlayer = function(ctx, sx, sy, ts) {
    const s = G.state;
    if (s.buffs.chat) { G.drawAnimal(ctx, sx, sy + 4, ts, 'chat_noir', G.animTime); return; }
    const blink = G.invuln > 0 && Math.floor(G.animTime * 20) % 2;
    if (blink) ctx.globalAlpha = 0.5;
    if (s.buffs.veillee) ctx.globalAlpha = 0.45;
    if (s.flying) {
        const fy = Math.sin(G.animTime * 3) * 3 - 14;
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.95, ts * 0.35, ts * 0.08, 0, 0, Math.PI * 2); ctx.fill();
        // le balai suit le regard : manche vers l'avant, paille vers l'arrière
        const dir = s.player.dir, cx = sx + ts / 2, by = sy + fy;
        const stick = (x1, y1, x2, y2) => { ctx.strokeStyle = '#7A5A30'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineCap = 'butt'; };
        const straw = (x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = '#D8B850'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.fill(); };
        if (dir === 'left' || dir === 'right') {
            const m = dir === 'right' ? 1 : -1, tx = cx - m * (ts / 2 + 6), hx = cx + m * (ts / 2 + 6);
            stick(tx, by + ts * 0.75, hx, by + ts * 0.7);
            straw(tx, by + ts * 0.75, tx - m * 12, by + ts * 0.62, tx - m * 12, by + ts * 0.9);
        } else if (dir === 'up') {
            // vue de dos : la paille dépasse sous la robe
            stick(cx, by + ts * 0.6, cx, by + ts * 0.86);
            straw(cx, by + ts * 0.82, cx - ts * 0.2, by + ts * 1.12, cx + ts * 0.2, by + ts * 1.12);
        } else {
            // vue de face : la paille dépasse derrière la robe, de chaque côté
            straw(cx, by + ts * 0.66, cx - ts * 0.5, by + ts * 0.4, cx - ts * 0.44, by + ts * 0.8);
            straw(cx, by + ts * 0.66, cx + ts * 0.5, by + ts * 0.4, cx + ts * 0.44, by + ts * 0.8);
        }
        G.drawChar(ctx, sx, sy - 6 + fy, ts, '#3E2E52', '#7A2A1A', dir, 0, true, 'sorciere');
        // vue de face : le manche pointe vers nous, devant la robe
        if (dir === 'down') stick(cx, by + ts * 0.5, cx, by + ts * 1.02);
    } else {
        G.drawChar(ctx, sx, sy - 6, ts, '#3E2E52', '#7A2A1A', s.player.dir, G.playerBounce || 0, true, s.equip.tete === 'chapeau_pointu' ? 'sorciere' : s.equip.tete === 'coiffe' ? 'coiffe' : s.equip.tete ? 'capuche' : 'sorciere_petit');
        // bâton
        if (s.equip.baton) {
            const dir = s.player.dir, col = s.equip.baton === 'frene_ferre' ? '#8A8A90' : '#6A4A2A';
            ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
            if (G.swing > 0 && G.perk('baton', 9)) {
                // moulinet : le bâton fait un tour complet autour de la sorcière
                const sw = 1 - Math.pow(G.swing / (G.swingDur || 0.32), 2);
                const d = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] }[dir];
                const mx = sx + ts / 2, my = sy + ts * 0.5, L = ts * 1.25;
                const a = Math.atan2(d[1], d[0]) + sw * Math.PI * 2, tail = Math.min(sw * Math.PI * 2, 2.4);
                ctx.strokeStyle = 'rgba(255,240,200,' + (0.4 * (1 - sw * 0.5)) + ')'; ctx.lineWidth = 6;
                ctx.beginPath(); ctx.arc(mx, my, L * 0.9, a - tail, a); ctx.stroke();
                ctx.strokeStyle = 'rgba(255,240,200,' + (0.18 * (1 - sw)) + ')'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(mx, my, L, 0, Math.PI * 2); ctx.stroke();
                ctx.strokeStyle = col; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * L, my + Math.sin(a) * L); ctx.stroke();
            } else if (G.swing > 0) {
                // coup : le bâton balaie la case devant, depuis la main du côté visé
                const sw = 1 - Math.pow(G.swing / (G.swingDur || 0.2), 2);
                const d = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] }[dir];
                const hx = sx + ts / 2 + d[0] * ts * 0.28 + (d[0] ? 0 : ts * 0.18), hy = sy + ts * 0.5 + d[1] * ts * 0.22;
                const a0 = Math.atan2(d[1], d[0]), sg = dir === 'left' || dir === 'up' ? 1 : -1;
                const from = a0 + sg * 1.4, to = a0 - sg * 0.35, a = from + (to - from) * sw, L = ts * 1.05;
                ctx.strokeStyle = 'rgba(255,240,200,' + (0.35 * (1 - sw * 0.5)) + ')'; ctx.lineWidth = 5;
                ctx.beginPath(); ctx.arc(hx, hy, L * 0.85, Math.min(from, a), Math.max(from, a)); ctx.stroke();
                ctx.strokeStyle = col; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * L, hy + Math.sin(a) * L); ctx.stroke();
                if (sw > 0.65) {
                    const ix = sx + ts / 2 + d[0] * ts, iy = sy + ts * 0.45 + d[1] * ts, r = ts * 0.22 * (sw - 0.5);
                    ctx.strokeStyle = 'rgba(255,230,150,0.9)'; ctx.lineWidth = 2; ctx.beginPath();
                    for (let k = 0; k < 4; k++) { const b = k * Math.PI / 4; ctx.moveTo(ix - Math.cos(b) * r, iy - Math.sin(b) * r); ctx.lineTo(ix + Math.cos(b) * r, iy + Math.sin(b) * r); }
                    ctx.stroke();
                }
            } else {
                const left = dir === 'left', hx = sx + ts * (left ? 0.2 : 0.8);
                ctx.beginPath(); ctx.moveTo(hx, sy + ts * 0.7); ctx.lineTo(hx + (left ? -4 : 4), sy + ts * 0.1); ctx.stroke();
            }
            ctx.lineCap = 'butt';
        }
    }
    ctx.globalAlpha = 1;
};

// ------------------------------------------------------------------ rendu principal
G.renderWorld = function() {
    const ctx = G.ctx, s = G.state, ts = G.TILE, m = G.currentMap(), T = DATA.T;
    const season = G.season();
    ctx.fillStyle = '#1A2418'; ctx.fillRect(0, 0, G.W, G.H);
    const startX = Math.floor(G.cam.x / ts), startY = Math.floor(G.cam.y / ts);
    const endX = startX + Math.ceil(G.W / ts) + 1, endY = startY + Math.ceil(G.H / ts) + 1;
    const MW = m[0].length, MH = m.length;
    const vis = (x, y) => x >= startX - 1 && x <= endX + 1 && y >= startY - 1 && y <= endY + 1;
    // sol
    const churches = [], cabanes = [], camps = [];
    for (let ty = Math.max(0, startY); ty <= Math.min(MH - 1, endY); ty++) for (let tx = Math.max(0, startX); tx <= Math.min(MW - 1, endX); tx++) {
        const sx = G.sx(tx), sy = G.sy(ty);
        G.drawTile(ctx, m, tx, ty, sx, sy, season);
        const t = m[ty][tx];
        if (t === T.CHAPEL) churches.push([sx, sy]);
        if (t === T.CABANE) cabanes.push([sx, sy]);
        if (t === T.CAMP) camps.push([sx, sy]);
    }
    // herbes
    if (s.mapId === 'world') {
        for (const n of G.herbNodes) {
            if (!vis(n.x, n.y) || !G.herbReady(n)) continue;
            G.drawHerb(ctx, G.sx(n.x), G.sy(n.y), ts, n.item, (G.skill('potions') >= 5 || s.buffs.oeil) && G.RARE.includes(n.item));
        }
        for (const c of Object.values(G.camps)) if (vis(c.x, c.y)) G.drawCampfire(ctx, G.sx(c.x) + ts / 2, G.sy(c.y) + ts / 2);
    }
    // potager du clos
    if (s.mapId === 'clos') {
        for (let i = 0; i < G.plotCount(); i++) {
            const pl = s.plots[i], p = G.plotPos(i), sx = G.sx(p.x), sy = G.sy(p.y);
            if (pl.crop) {
                const cd = DATA.CROPS[pl.crop], f = Math.min(1, pl.stage / cd.days);
                const col = G.HERB_COLORS[pl.crop] || (pl.crop === 'navet' ? '#E8E0F0' : '#88BB66');
                ctx.fillStyle = '#4E8A3A';
                ctx.beginPath(); ctx.ellipse(sx + ts / 2, sy + ts * 0.65, 4 + f * 9, 3 + f * 7, 0, 0, Math.PI * 2); ctx.fill();
                if (f >= 1) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx + ts / 2, sy + ts * 0.5, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.fillRect(sx + ts * 0.7, sy + 4 + Math.sin(G.animTime * 4) * 2, 2, 2); }
                if (pl.watered === G.day()) { ctx.fillStyle = 'rgba(90,140,200,0.45)'; ctx.fillRect(sx + 2, sy + ts - 5, ts - 4, 3); }
            }
        }
        for (const o of G.objects) if (o.type !== 'sortie') G.drawClosObject(ctx, o, G.sx(o.x), G.sy(o.y), ts);
    }
    // arbres, haies, rochers (deuxième passe)
    for (let ty = Math.max(0, startY); ty <= Math.min(MH - 1, endY + 1); ty++) for (let tx = Math.max(0, startX - 1); tx <= Math.min(MW - 1, endX); tx++) {
        const tile = m[ty][tx], sx = G.sx(tx), sy = G.sy(ty);
        if (tile === T.TREE || tile === T.DENSE_TREE) G.drawTree(ctx, sx + Math.sin(G.animTime * 1.5 + tx + ty) * 1.5, sy - ts * 0.3, ts * 1.1, season, (tx * 7 + ty * 13) % 10);
        else if (tile === T.BUSH) { const hb = (x2, y2) => m[y2] && m[y2][x2] === T.BUSH; G.drawHedge(ctx, sx, sy, ts, season, { n: hb(tx, ty - 1), s: hb(tx, ty + 1), e: hb(tx + 1, ty), w: hb(tx - 1, ty) }); }
        else if (tile === T.ORCHARD && G.hash(tx * 5, ty * 11) > 0.35) G.drawTree(ctx, sx + ts * 0.12, sy - ts * 0.05, ts * 0.78, season === 'ete' ? 'automne' : season, (tx * 3 + ty) % 10);
        else if (tile === T.ROCK) {
            ctx.fillStyle = '#8F8A82'; ctx.beginPath(); ctx.moveTo(sx + ts * 0.05, sy + ts * 0.85); ctx.lineTo(sx + ts * 0.2, sy + ts * 0.2); ctx.lineTo(sx + ts * 0.55, sy + ts * 0.05); ctx.lineTo(sx + ts * 0.9, sy + ts * 0.35); ctx.lineTo(sx + ts * 0.95, sy + ts * 0.85); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(sx + ts * 0.2, sy + ts * 0.2); ctx.lineTo(sx + ts * 0.55, sy + ts * 0.05); ctx.lineTo(sx + ts * 0.45, sy + ts * 0.5); ctx.fill();
        }
    }
    for (const [x, y] of churches) G.drawChurch(ctx, x, y, ts);
    for (const [x, y] of cabanes) G.drawCabane(ctx, x, y, ts);
    for (const [x, y] of camps) G.drawCamp(ctx, x, y, ts);

    // objets de quête
    if (s.mapId === 'world') {
        for (const it of G.questInteractables()) {
            if (!it.visible || !vis(it.x, it.y)) continue;
            const sx = G.sx(it.x) + ts / 2, sy = G.sy(it.y) + ts / 2, a = it.ready ? 0.6 + Math.sin(G.animTime * 4) * 0.3 : 0.25;
            ctx.save(); ctx.shadowColor = '#FFE080'; ctx.shadowBlur = it.ready ? 16 : 4;
            ctx.fillStyle = `rgba(255,226,140,${a})`; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            for (let i = 0; i < 4; i++) { const ang = G.animTime * 2 + i * Math.PI / 2; ctx.fillStyle = `rgba(255,240,200,${a})`; ctx.fillRect(sx + Math.cos(ang) * 12, sy + Math.sin(ang) * 12, 2, 2); }
        }
        // PNJ
        for (const n of G.npcs) {
            if (n.hidden || !vis(n.x, n.y)) continue;
            const sx = G.sx(n.x), sy = G.sy(n.y);
            G.drawChar(ctx, sx, sy - 4, ts, n.color, n.hair, 'down', 0, n.woman, n.hat);
            const nm = G.shortName(n.name);
            ctx.font = '11px "Lora", Georgia, serif'; ctx.textAlign = 'center';
            const tw = ctx.measureText(nm).width;
            ctx.fillStyle = 'rgba(30,20,12,0.75)'; ctx.beginPath(); ctx.roundRect(sx + ts / 2 - tw / 2 - 4, sy - 17, tw + 8, 14, 7); ctx.fill();
            ctx.fillStyle = '#F5E6D3'; ctx.fillText(nm, sx + ts / 2, sy - 7);
            const mark = G.npcMarker(n.id);
            if (mark) {
                const b = Math.sin(G.animTime * 3) * 3;
                ctx.fillStyle = mark === '!' ? '#FFD700' : '#B0E0FF'; ctx.font = 'bold 16px Georgia';
                ctx.save(); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; ctx.fillText(mark, sx + ts / 2, sy - 22 + b); ctx.restore();
            }
            ctx.textAlign = 'left';
        }
        // petites bêtes
        for (const w of G.wildlife) if (vis(w.x, w.y)) G.drawAnimal(ctx, G.sx(w.x), G.sy(w.y), ts, w.type, G.animTime);
        // ennemis
        for (const e of G.enemies) if (vis(e.rx, e.ry)) G.drawEnemy(ctx, e, G.sx(e.rx), G.sy(e.ry), ts);
        // projectiles
        for (const pr of G.projectiles) { ctx.fillStyle = pr.item === 'sel_benit' ? '#FFFFFF' : '#6A5A30'; for (let i = 0; i < 5; i++) ctx.fillRect(G.sx(pr.x) - 3 + Math.random() * 6, G.sy(pr.y) - 3 + Math.random() * 6, 2, 2); }
    }
    // effets au sol
    for (const f of G.effects) {
        if (f.type === 'sel') {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; ctx.fillRect(G.sx(f.x) + ts / 2 + Math.cos(a) * f.r * ts - 1, G.sy(f.y) + ts / 2 + Math.sin(a) * f.r * ts - 1, 3, 3); }
        }
    }
    // étiquettes de ce qui est à portée de main
    {
        const near = [];
        if (s.mapId === 'clos') for (const o of G.objects) { if (Math.abs(o.x - s.player.x) + Math.abs(o.y - s.player.y) <= 1) near.push([o.x, o.y, o.type === 'res' ? G.itemName(o.item) : o.type === 'slot' ? '+ ' + o.name : o.name]); }
        else for (const [dx, dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) { const n = G.herbAt[(s.player.x + dx) + ',' + (s.player.y + dy)]; if (n && G.herbReady(n)) near.push([n.x, n.y, G.itemName(n.item)]); }
        if (s.mapId === 'clos') { for (let i = 0; i < G.plotCount(); i++) { const q = G.plotPos(i); if (Math.abs(q.x - s.player.x) + Math.abs(q.y - s.player.y) <= 1) { const pl = s.plots[i]; near.push([q.x, q.y, pl.crop ? `${DATA.CROPS[pl.crop].name} ${Math.min(pl.stage, DATA.CROPS[pl.crop].days)}/${DATA.CROPS[pl.crop].days}` : 'Carré vide']); } } }
        if (s.mapId === 'world') {
            for (const it of G.questInteractables()) if (it.visible && Math.abs(it.x - s.player.x) + Math.abs(it.y - s.player.y) <= 1) near.push([it.x, it.y, '[Espace] ' + (it.o.label || 'Examiner')]);
            const f = G.facing(), en = G.enemies.find(e => !e.dead && e.x === f.x && e.y === f.y);
            if (en && en.sleep > 0 && en.def.human) near.push([en.x, en.y - 0.6, '[Espace] Ligoter']);
            else if (en && en.def.human && en.def.parley && en.type !== 'gendarme') near.push([en.x, en.y - 0.6, `[Espace] Parlementer (Parole ${en.def.parley})`]);
        }
        ctx.font = '11px "Lora", Georgia, serif'; ctx.textAlign = 'center';
        for (const [x, y, t] of near) {
            const tw = ctx.measureText(t).width;
            ctx.fillStyle = 'rgba(20,12,6,0.82)'; ctx.beginPath(); ctx.roundRect(G.sx(x) + ts / 2 - tw / 2 - 5, G.sy(y) - 16, tw + 10, 15, 7); ctx.fill();
            ctx.fillStyle = '#FFE8B0'; ctx.fillText(t, G.sx(x) + ts / 2, G.sy(y) - 5);
        }
        ctx.textAlign = 'left';
    }
    // la sorcière
    G.drawPlayer(ctx, G.sx(s.player.x), G.sy(s.player.y), ts);
    // fourolles de la sorcière, effets
    for (const f of G.effects) {
        if (f.type === 'fourolles') for (let i = 0; i < 3; i++) {
            const a = G.animTime * 3 + i * 2.094, x = G.sx(s.player.x) + ts / 2 + Math.cos(a) * ts * 1.1, y = G.sy(s.player.y) + ts / 2 + Math.sin(a) * ts * 0.8;
            ctx.save(); ctx.shadowColor = '#FFE890'; ctx.shadowBlur = 14; ctx.fillStyle = '#FFF4C0'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        if (f.type.startsWith('fx_')) {
            const k = 1 - f.t, x = G.sx(f.x) + ts / 2, y = G.sy(f.y) + ts / 2;
            const col = { fx_heal:'120,230,120', fx_oeil:'190,90,200', fx_sommeil:'170,190,255', fx_sel:'255,255,255', fx_poudre:'140,110,60' }[f.type] || '255,255,255';
            ctx.strokeStyle = `rgba(${col},${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 6 + k * (f.type === 'fx_sommeil' ? 150 : 30), 0, Math.PI * 2); ctx.stroke();
        }
        if (f.type === 'dmg') { ctx.fillStyle = f.color || '#FFE0A0'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center'; ctx.fillText(f.txt, G.sx(f.x) + ts / 2, G.sy(f.y) - (0.8 - f.t) * 30); ctx.textAlign = 'left'; }
    }
    // noms de lieux (carte du monde)
    if (s.mapId === 'world') G.drawLabels(ctx, startX, startY);
    // brume du sort
    if (s.buffs.brume) { ctx.fillStyle = 'rgba(220,225,230,0.35)'; ctx.fillRect(0, 0, G.W, G.H); }
    G.drawNight(ctx);
    if (G.hurtFlash > 0) { ctx.fillStyle = `rgba(200,20,20,${G.hurtFlash})`; ctx.fillRect(0, 0, G.W, G.H); }
    // vignette
    const vg = ctx.createRadialGradient(G.W / 2, G.H / 2, G.H * 0.3, G.W / 2, G.H / 2, G.W * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,20,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, G.W, G.H);
};

G.drawLabels = function(ctx) {
    ctx.textAlign = 'center';
    const lab = (x, y, txt, font, col) => {
        const lx = G.sx(x) + G.TILE / 2, ly = G.sy(y);
        if (lx < -120 || lx > G.W + 120 || ly < -20 || ly > G.H + 20) return;
        ctx.font = font; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,24,16,0.55)'; ctx.strokeText(txt, lx, ly); ctx.fillStyle = col; ctx.fillText(txt, lx, ly);
    };
    for (const r of GEO.riverLabels) lab(r.x, r.y, r.name, 'italic 13px "IM Fell English", Georgia, serif', '#BFD8F0');
    for (const p of GEO.places) if (p.k !== 'v') lab(p.x, p.y - 0.2, p.name, 'italic 11px "IM Fell English", Georgia, serif', 'rgba(250,240,215,0.8)');
    for (const p of GEO.places) if (p.k === 'v' && !GEO.avr.some(k => Math.abs(GEO.centers[k].x - p.x) + Math.abs(GEO.centers[k].y - p.y) < 4)) lab(p.x, p.y - 0.3, p.name, '15px "IM Fell English", Georgia, serif', '#F4E8C8');
    for (const k of GEO.avr) { const c = GEO.centers[k]; lab(c.x, c.y - 2.4, c.name.toUpperCase(), 'bold 17px "IM Fell English", Georgia, serif', '#FFE6A0'); }
    for (const [k, l] of Object.entries(GEO.landmarks)) if (k !== 'grotte') lab(l.x, l.y - 1.6, l.name, 'italic 14px "IM Fell English", Georgia, serif', '#F0B0A0');
    lab(G.cabinSite.x, G.cabinSite.y - 1.8, 'Cabane du Bois de la Mousse', 'italic 14px "IM Fell English", Georgia, serif', '#D8B0FF');
    for (const c of Object.values(G.camps)) lab(c.x, c.y - 1.8, c.name, 'italic 12px "IM Fell English", Georgia, serif', '#E8A890');
    ctx.textAlign = 'left';
};

// ------------------------------------------------------------------ la nuit
G.drawNight = function(ctx) {
    const s = G.state;
    let dark = G.darkness();
    if (s.mapId === 'clos') dark *= 0.75;
    if (dark <= 0.02) return;
    if (!G.lightCanvas) { G.lightCanvas = document.createElement('canvas'); G.lightCanvas.width = G.W; G.lightCanvas.height = G.H; }
    const lc = G.lightCanvas, l = lc.getContext('2d'), ts = G.TILE;
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, G.W, G.H);
    l.fillStyle = `rgba(8,10,32,${0.86 * dark})`; l.fillRect(0, 0, G.W, G.H);
    l.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, k) => {
        const g = l.createRadialGradient(x, y, r * 0.15, x, y, r);
        g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        l.fillStyle = g; l.beginPath(); l.arc(x, y, r, 0, Math.PI * 2); l.fill();
    };
    const st = G.stats();
    const pr = (1.5 + st.light + (s.familier === 'fresaie' ? 1 : 0)) * ts * (1 + Math.sin(G.animTime * 7) * 0.02);
    hole(G.sx(s.player.x) + ts / 2, G.sy(s.player.y) + ts / 2, pr, 1);
    if (s.mapId === 'world') {
        for (const c of Object.values(G.camps)) hole(G.sx(c.x) + ts / 2, G.sy(c.y) + ts / 2, ts * 4, 0.9);
        hole(G.sx(G.cabinSite.x) + ts / 2, G.sy(G.cabinSite.y) + ts / 2, ts * 2.5, 0.8);
        for (const e of G.enemies) if (e.type === 'fourolle') hole(G.sx(e.rx) + ts / 2, G.sy(e.ry) + ts / 2, ts * 2.2, 0.9);
        for (const k of GEO.avr) { const c = GEO.centers[k]; hole(G.sx(c.x) + ts / 2, G.sy(c.y) + ts / 2, ts * 3, 0.5); }
    } else {
        hole(G.sx(12) + ts / 2, G.sy(5) + ts / 2, ts * 3, 0.9);
    }
    for (const f of G.effects) {
        if (f.type === 'sel') hole(G.sx(f.x) + ts / 2, G.sy(f.y) + ts / 2, f.r * ts * 1.1, 0.5);
        if (f.type === 'fourolles') hole(G.sx(s.player.x) + ts / 2, G.sy(s.player.y) + ts / 2, ts * 3, 0.8);
    }
    ctx.drawImage(lc, 0, 0);
    // halo chaud
    if (dark > 0.3) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(G.sx(s.player.x) + ts / 2, G.sy(s.player.y) + ts / 2, 4, G.sx(s.player.x) + ts / 2, G.sy(s.player.y) + ts / 2, pr * 0.8);
        g.addColorStop(0, `rgba(255,170,80,${0.12 * dark})`); g.addColorStop(1, 'rgba(255,170,80,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H); ctx.restore();
    }
};
