// ============================================================
//  CINEMATIC.JS — Écran titre, prénom, cinématique d'ouverture, épilogue
// ============================================================

// ------------------------------------------------------------------ son : une cloche synthétisée
G.audio = null;
G.bell = function(vol, pitch) {
    try {
        if (!G.audio) G.audio = new (window.AudioContext || window.webkitAudioContext)();
        const a = G.audio, t = a.currentTime, base = 110 * (pitch || 1);
        for (const [mult, amp, dur] of [[1, 0.5, 6], [2.0, 0.3, 4], [2.4, 0.22, 3.5], [3.0, 0.15, 3], [4.2, 0.1, 2], [5.4, 0.06, 1.5]]) {
            const o = a.createOscillator(), g = a.createGain();
            o.type = 'sine'; o.frequency.value = base * mult;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp * (vol || 0.3), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur);
        }
    } catch (e) { /* pas de son, tant pis */ }
};

// ------------------------------------------------------------------ décors peints
G.paintNightSky = function(ctx, w, h, top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top || '#0E1424'); g.addColorStop(1, bottom || '#2A3046');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,255,240,${0.25 + 0.5 * Math.abs(Math.sin(G.animTime * 0.8 + i))})`; ctx.fillRect(G.hash(i, 7) * w, G.hash(i, 9) * h * 0.5, 1.5, 1.5); }
};
G.paintHills = function(ctx, w, h, c1, c2) {
    ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(0, h * 0.58);
    for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * 0.58 + Math.sin(x * 0.008 + 1) * 36 + Math.sin(x * 0.015) * 18);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(0, h * 0.7);
    for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * 0.7 + Math.sin(x * 0.01 + 2) * 24 + Math.sin(x * 0.02) * 12);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
};
G.paintHedges = function(ctx, w, h, col, y0) {
    ctx.fillStyle = col;
    for (let i = 0; i < 18; i++) { const tx = i * 58 + 10, ty = h * (y0 || 0.6) + Math.sin(i * 1.3) * 24; ctx.beginPath(); ctx.arc(tx, ty, 18 + G.hash(i, 3) * 12, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(tx - 2, ty, 4, 30); }
};
G.paintChurch = function(ctx, x, y, col, lit) {
    ctx.fillStyle = col;
    ctx.fillRect(x - 14, y, 28, 70); ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x, y - 46); ctx.lineTo(x + 16, y); ctx.fill();
    ctx.fillRect(x - 1, y - 60, 2, 16); ctx.fillRect(x - 6, y - 54, 12, 2); ctx.fillRect(x + 14, y + 30, 60, 40);
    if (lit) { ctx.fillStyle = 'rgba(255,200,100,0.8)'; ctx.fillRect(x + 30, y + 42, 8, 10); ctx.fillRect(x + 50, y + 42, 8, 10); }
};

// ------------------------------------------------------------------ écran titre
G.titleSel = 0;
G.renderTitle = function() {
    const ctx = G.ctx, w = G.W, h = G.H, t = G.animTime;
    G.paintNightSky(ctx, w, h);
    ctx.save(); ctx.shadowColor = 'rgba(255,245,200,0.7)'; ctx.shadowBlur = 40; ctx.fillStyle = '#F4ECD0'; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.17, 46, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // sorcière au balai
    const bx = w * 0.8 + Math.sin(t * 0.5) * 140 - 60, by = h * 0.2 + Math.sin(t * 0.9) * 12;
    ctx.save(); ctx.translate(bx, by); ctx.scale(-1, 1); ctx.rotate(-0.1); ctx.fillStyle = '#0A0A10';
    ctx.fillRect(-34, 6, 66, 3); ctx.beginPath(); ctx.moveTo(32, 4); ctx.lineTo(46, 0); ctx.lineTo(48, 8); ctx.lineTo(46, 16); ctx.lineTo(32, 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(10, 8); ctx.lineTo(4, -12); ctx.lineTo(-4, -12); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -16, 6, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(10, -18); ctx.lineTo(-2, -38); ctx.fill();
    ctx.restore();
    G.paintHills(ctx, w, h, '#1E2C1C', '#152014');
    G.paintHedges(ctx, w, h, '#0E160E', 0.6);
    G.paintChurch(ctx, w * 0.22, h * 0.52, '#0E160E', true);
    for (let i = 0; i < 14; i++) {
        const fx = G.hash(i, 1) * w + Math.sin(t * 0.4 + i) * 30, fy = h * 0.76 + G.hash(i, 2) * h * 0.2 + Math.sin(t * 1.3 + i * 2) * 8;
        ctx.save(); ctx.shadowColor = '#FFE890'; ctx.shadowBlur = 16; ctx.fillStyle = `rgba(255,236,150,${0.4 + 0.4 * Math.sin(t * 2.2 + i)})`; ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,220,140,0.45)'; ctx.shadowBlur = 26; ctx.fillStyle = '#F2E6C8'; ctx.font = F('', 58, 'fell');
    ctx.fillText('Le Bocage aux Sorts', w / 2, h * 0.19); ctx.shadowBlur = 0;
    ctx.fillStyle = '#C8B890'; ctx.font = F('italic', 21, 'fell'); ctx.fillText('~ La Sorcière du Val de Rouvre ~', w / 2, h * 0.19 + 48);
    const opts = ['Nouvelle partie'].concat(G.hasSave() ? ['Continuer'] : []);
    G.titleOpts = opts;
    opts.forEach((o, i) => {
        const oy = h * 0.42 + i * 58, sel = i === G.titleSel;
        ctx.fillStyle = sel ? 'rgba(60,42,22,0.96)' : 'rgba(30,22,14,0.85)'; ctx.beginPath(); ctx.roundRect(w / 2 - 130, oy - 22, 260, 46, 10); ctx.fill();
        ctx.strokeStyle = sel ? '#E8C850' : '#8A7A5A'; ctx.lineWidth = sel ? 2 : 1.5; ctx.beginPath(); ctx.roundRect(w / 2 - 130, oy - 22, 260, 46, 10); ctx.stroke();
        ctx.fillStyle = sel ? '#FFE8A0' : '#F5E6D3'; ctx.font = F(sel ? 'bold' : '', 19); ctx.fillText(o, w / 2, oy);
    });
    ctx.fillStyle = 'rgba(245,230,211,0.5)'; ctx.font = F('italic', 13);
    ctx.fillText('Normandie, printemps 1833. Vous êtes la nouvelle apprentie de la sorcière du marais.', w / 2, h * 0.855);
    ctx.fillText('Herbes, potions, sortilèges, politique de clocher, et des choses qui rôdent la nuit.', w / 2, h * 0.885);
    ctx.fillStyle = 'rgba(245,230,211,0.3)'; ctx.font = F('', 11);
    ctx.fillText('Carte d\'après OpenStreetMap (© contributeurs OSM) · Athis-Val de Rouvre et alentours · une case ≈ 110 m', w / 2, h * 0.93);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
};

// ------------------------------------------------------------------ prénom
G.nameInput = '';   // pas de prénom imposé : c'est à la joueuse de le donner
G.renderName = function() {
    const ctx = G.ctx, w = G.W, h = G.H;
    G.paintNightSky(ctx, w, h);
    G.paintHills(ctx, w, h, '#1E2C1C', '#152014');
    G.panel(ctx, w / 2 - 260, h * 0.3, 520, 200);
    ctx.textAlign = 'center'; ctx.fillStyle = '#E8C850'; ctx.font = F('', 24, 'fell');
    ctx.fillText('Comment t\'appelles-tu, petite ?', w / 2, h * 0.3 + 50);
    ctx.fillStyle = '#FFF2D0'; ctx.font = F('bold', 30);
    ctx.fillText(G.nameInput + (Math.floor(G.animTime * 2) % 2 ? '|' : ' '), w / 2, h * 0.3 + 110);
    const warn = G.nameWarn !== undefined && G.animTime - G.nameWarn < 2;
    ctx.fillStyle = warn ? '#E89080' : 'rgba(232,220,192,0.6)'; ctx.font = F(warn ? 'bold' : '', 12);
    ctx.fillText(warn ? 'Il te faut un prénom, petite.' : G.touch ? 'Touche l\'écran pour choisir un prénom, puis « Agir »' : 'Tape un prénom, puis [Entrée]', w / 2, h * 0.3 + 170);
    ctx.textAlign = 'left';
};

// ------------------------------------------------------------------ origine : d'où vient l'apprentie (son premier pas dans une voie)
G.originSel = 0;
G.renderOrigin = function() {
    const ctx = G.ctx, w = G.W, h = G.H;
    G.paintNightSky(ctx, w, h);
    G.paintHills(ctx, w, h, '#1E2C1C', '#152014');
    G.panel(ctx, 90, 40, w - 180, h - 80);
    ctx.textAlign = 'center'; ctx.fillStyle = '#E8C850'; ctx.font = F('', 26, 'fell');
    ctx.fillText(`D'où viens-tu, ${G.nameInput.trim()} ?`, w / 2, 84);
    ctx.fillStyle = 'rgba(232,220,192,0.75)'; ctx.font = F('italic', 13);
    ctx.fillText('Ce que tu savais faire avant d\'arriver. Tout le reste s\'apprendra en chemin.', w / 2, 108);
    ctx.textAlign = 'left';
    DATA.ORIGINS.forEach((o, i) => {
        const y = 128 + i * 82, sel = i === G.originSel;
        ctx.fillStyle = sel ? 'rgba(232,200,80,0.16)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(120, y, w - 240, 72, 10); ctx.fill();
        if (sel) { ctx.strokeStyle = '#E8C850'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(120, y, w - 240, 72, 10); ctx.stroke(); }
        ctx.fillStyle = sel ? '#FFE8A0' : '#F5E6D3'; ctx.font = F('bold', 16); ctx.fillText(`${i + 1}. ${o.name}`, 140, y + 24);
        ctx.fillStyle = '#D8CCB0'; ctx.font = F('italic', 13); ctx.fillText(o.desc, 140, y + 44);
        let x = 140; ctx.font = F('bold', 12);
        for (const [k, v] of Object.entries(o.skills)) {
            const t = `${DATA.SKILLS[k].name} +${v}`;
            ctx.fillStyle = DATA.SKILLS[k].color; ctx.fillText(t, x, y + 62); x += ctx.measureText(t).width + 18;
        }
        const kit = Object.entries(o.items || {}).map(([k, v]) => `${G.itemName(k)}${v > 1 ? ' ×' + v : ''}`).concat((o.equip || []).map(G.itemName)).concat(o.sous ? [o.sous + ' sous'] : []);
        ctx.fillStyle = 'rgba(232,220,192,0.6)'; ctx.font = F('', 12); ctx.fillText('· ' + kit.join(', '), x, y + 62);
    });
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(232,220,192,0.6)'; ctx.font = F('', 12);
    ctx.fillText('[↑↓] choisir · [Entrée] commencer · [Échap] revenir au prénom', w / 2, h - 56);
    ctx.textAlign = 'left';
};

// ------------------------------------------------------------------ cinématique
G.CINE = [
    { text: 'Le bocage normand, entre Athis et Briouze. Un pays de haies, de chemins creux et de pommiers,\noù l\'on croit encore aux sorcières. Et où l\'on n\'a pas tort.', paint: 'pluie', bell: false },
    { text: 'Sous le marais du Grand Hazé dort un prieuré englouti, et dans son clocher une cloche : Hazéline.\nOn dit que lorsqu\'elle sonne, les noyés ouvrent les yeux.', paint: 'cloche', bell: true },
    { text: 'La nuit de la Toussaint 1832, elle a sonné. La Mère Hamel, la vieille sorcière du marais,\nest descendue la faire taire. Elle y a laissé ses forces.', paint: 'prieure', bell: false },
    { text: 'Printemps 1833. Les pommiers refleurissent. La Mère Hamel écrit une lettre, la seule de sa vie :\n« Je me fais vieille. Il me faut une apprentie. On m\'a dit que tu avais le don. Viens. »', paint: 'printemps', bell: false },
    { text: 'Te voilà, ton baluchon sur l\'épaule, au bout du chemin. Tu ne connais ici ni les gens ni les bêtes.\nUne chaumière fume au bord du marais. On t\'attend.', paint: 'hamel', bell: false },
    { text: '', paint: 'titre', bell: true },
];
G.cine = { i: 0, t: 0 };
G.startCine = function() { G.screen = 'cine'; G.cine = { i: 0, t: 0 }; if (G.CINE[0].bell) G.bell(0.3); };
G.cineNext = function() {
    G.cine.i++; G.cine.t = 0;
    if (G.cine.i >= G.CINE.length) return G.beginGame();
    if (G.CINE[G.cine.i].bell) G.bell(0.35, G.cine.i === 1 ? 0.8 : 1);
};
G.renderCine = function(dt) {
    const ctx = G.ctx, w = G.W, h = G.H, c = G.cine, sl = G.CINE[c.i];
    c.t += dt;
    if (c.t > (sl.paint === 'titre' ? 5 : 12)) G.cineNext();
    const t = G.animTime;
    switch (sl.paint) {
        case 'pluie':
            G.paintNightSky(ctx, w, h, '#05070E', '#1A2030');
            if (Math.sin(t * 1.7) > 0.97) { ctx.fillStyle = 'rgba(220,230,255,0.35)'; ctx.fillRect(0, 0, w, h); }
            G.paintHills(ctx, w, h, '#101810', '#0A100A');
            G.paintHedges(ctx, w, h, '#060A06', 0.62);
            G.paintChurch(ctx, w * 0.7, h * 0.55, '#060A06', false);
            ctx.fillStyle = 'rgba(80,110,140,0.35)'; ctx.fillRect(0, h * 0.82, w, h * 0.18);
            ctx.strokeStyle = 'rgba(180,200,230,0.35)'; ctx.lineWidth = 1;
            for (let i = 0; i < 140; i++) { const x = (G.hash(i, 1) * w + t * 60) % w, y = (G.hash(i, 2) * h + t * 600) % h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke(); }
            break;
        case 'cloche': {
            const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0A1418'); g.addColorStop(1, '#02060A'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(60,90,100,0.25)'; ctx.fillRect(0, h * 0.25, w, 3);
            const pulse = 0.5 + 0.5 * Math.sin(t * 2);
            ctx.save(); ctx.shadowColor = '#90C0B0'; ctx.shadowBlur = 30 + pulse * 30;
            ctx.fillStyle = `rgba(110,140,120,${0.6 + pulse * 0.3})`;
            ctx.beginPath(); ctx.moveTo(w / 2 - 90, h * 0.75); ctx.quadraticCurveTo(w / 2 - 80, h * 0.4, w / 2, h * 0.38); ctx.quadraticCurveTo(w / 2 + 80, h * 0.4, w / 2 + 90, h * 0.75); ctx.fill();
            ctx.restore();
            for (let r = 0; r < 4; r++) { const k = ((t * 0.5 + r / 4) % 1); ctx.strokeStyle = `rgba(150,200,190,${0.5 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.58, 100 + k * 400, 40 + k * 160, 0, 0, Math.PI * 2); ctx.stroke(); }
            for (let i = 0; i < 9; i++) {
                const x = 80 + i * 100 + Math.sin(i * 3) * 20, rise = Math.min(1, c.t / 6) * (60 + G.hash(i, 4) * 60);
                ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t + i);
                G.drawChar(ctx, x, h * 0.86 - rise, 40, '#4A6A70', '#2A3A30', 'down', 0, i % 2 === 0);
                ctx.globalAlpha = 1;
            }
            break;
        }
        case 'prieure': {
            ctx.fillStyle = '#05050A'; ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#121218';
            for (let i = 0; i < 5; i++) { const x = 100 + i * 190; ctx.fillRect(x, h * 0.2, 30, h * 0.7); ctx.beginPath(); ctx.arc(x + 110, h * 0.2, 80, Math.PI, 0); ctx.lineTo(x + 190, h * 0.2); ctx.fill(); }
            const px = w * 0.3 + Math.min(1, c.t / 8) * w * 0.25;
            const g = ctx.createRadialGradient(px + 20, h * 0.62, 5, px + 20, h * 0.62, 180);
            g.addColorStop(0, 'rgba(255,200,110,0.55)'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            G.drawChar(ctx, px, h * 0.6, 64, '#2A2030', '#C8C8C8', 'right', 0, true, 'sorciere');
            ctx.fillStyle = '#FFE8A0'; ctx.fillRect(px + 54, h * 0.6 + 26, 3, 8);
            ctx.fillStyle = 'rgba(90,120,110,0.5)'; ctx.beginPath(); ctx.moveTo(w * 0.8 - 60, h * 0.85); ctx.quadraticCurveTo(w * 0.8 - 50, h * 0.55, w * 0.8, h * 0.53); ctx.quadraticCurveTo(w * 0.8 + 50, h * 0.55, w * 0.8 + 60, h * 0.85); ctx.fill();
            ctx.fillStyle = 'rgba(60,90,110,0.4)'; ctx.fillRect(0, h * 0.88, w, h * 0.12);
            break;
        }
        case 'printemps': {
            const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#F0C890'); g.addColorStop(0.5, '#B8D0E0'); g.addColorStop(1, '#9AB880'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(255,240,200,0.8)'; ctx.beginPath(); ctx.arc(w * 0.2, h * 0.32, 50, 0, Math.PI * 2); ctx.fill();
            G.paintHills(ctx, w, h, '#7BA65A', '#5E8A3E');
            for (let i = 0; i < 14; i++) G.drawTree(ctx, i * 72, h * 0.5 + Math.sin(i * 1.5) * 20, 64, 'printemps', i);
            for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(255,240,245,0.85)'; ctx.fillRect((G.hash(i, 5) * w + t * 20) % w, (G.hash(i, 6) * h * 0.7 + t * 25 + i * 9) % h, 3, 3); }
            ctx.fillStyle = '#E6D7BC'; ctx.fillRect(w * 0.62, h * 0.6, 150, 80);
            ctx.fillStyle = '#A48850'; ctx.beginPath(); ctx.moveTo(w * 0.62 - 15, h * 0.62); ctx.lineTo(w * 0.62 + 75, h * 0.48); ctx.lineTo(w * 0.62 + 165, h * 0.62); ctx.fill();
            ctx.fillStyle = '#5A3A20'; ctx.fillRect(w * 0.62 + 60, h * 0.6 + 35, 30, 45);
            G.drawChar(ctx, w * 0.62 + 100, h * 0.6 + 34, 44, '#2A2030', '#C8C8C8', 'down', 0, true, 'sorciere');
            break;
        }
        case 'hamel': {
            ctx.fillStyle = '#1A100A'; ctx.fillRect(0, 0, w, h);
            const f = 0.85 + Math.sin(t * 9) * 0.05 + Math.sin(t * 13) * 0.05;
            const g = ctx.createRadialGradient(w * 0.3, h * 0.75, 10, w * 0.3, h * 0.75, 500);
            g.addColorStop(0, `rgba(255,150,60,${0.55 * f})`); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            G.drawChar(ctx, w * 0.42, h * 0.18, 260, '#2A2030', '#C8C8C8', 'down', 0, true, 'sorciere');
            ctx.fillStyle = '#E86020'; ctx.beginPath(); ctx.moveTo(w * 0.25, h * 0.92); ctx.quadraticCurveTo(w * 0.3, h * 0.7 - Math.sin(t * 10) * 10, w * 0.35, h * 0.92); ctx.fill();
            ctx.fillStyle = '#FFD040'; ctx.beginPath(); ctx.moveTo(w * 0.28, h * 0.92); ctx.quadraticCurveTo(w * 0.3, h * 0.8, w * 0.32, h * 0.92); ctx.fill();
            break;
        }
        case 'titre': {
            G.paintNightSky(ctx, w, h);
            G.paintHills(ctx, w, h, '#1E2C1C', '#152014');
            const a = Math.min(1, c.t / 1.5);
            ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = '#F2E6C8';
            ctx.shadowColor = 'rgba(255,220,140,0.5)'; ctx.shadowBlur = 30; ctx.font = F('', 60, 'fell');
            ctx.fillText('Le Bocage aux Sorts', w / 2, h * 0.42); ctx.shadowBlur = 0;
            ctx.fillStyle = '#C8B890'; ctx.font = F('italic', 22, 'fell'); ctx.fillText('La Sorcière du Val de Rouvre', w / 2, h * 0.42 + 50);
            ctx.globalAlpha = 1; ctx.textAlign = 'left';
            break;
        }
    }
    // texte, lettre après lettre
    if (sl.text) {
        const shown = sl.text.slice(0, Math.floor(c.t * 45));
        ctx.fillStyle = 'rgba(8,6,4,0.72)'; ctx.fillRect(0, h - 140, w, 110);
        ctx.fillStyle = '#F2E6C8'; ctx.font = F('italic', 19, 'fell'); ctx.textAlign = 'center';
        shown.split('\n').forEach((l, i) => ctx.fillText(l, w / 2, h - 96 + i * 30));
        ctx.textAlign = 'left';
    }
    ctx.fillStyle = 'rgba(232,220,192,0.4)'; ctx.font = F('', 11);
    ctx.fillText('[Espace] suite · [Échap] passer', w - 200, h - 10);
    // fondu
    const fade = Math.max(0, 1 - c.t * 1.5);
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, w, h); }
};

// ------------------------------------------------------------------ épilogue
G.showEnding = function() { G.screen = 'ending'; G.endT = 0; G.bell(0.25, 1.2); };
G.renderEnding = function(dt) {
    const ctx = G.ctx, w = G.W, h = G.H, s = G.state, f = s.flags;
    G.endT = (G.endT || 0) + dt;
    G.paintNightSky(ctx, w, h, '#120A08', '#3A1A10');
    G.paintHills(ctx, w, h, '#1E1A10', '#14100A');
    const fl = Math.sin(G.animTime * 9) * 8;
    ctx.save(); ctx.shadowColor = '#FF9030'; ctx.shadowBlur = 60;
    ctx.fillStyle = '#E86020'; ctx.beginPath(); ctx.moveTo(w / 2 - 50, h * 0.9); ctx.quadraticCurveTo(w / 2, h * 0.66 - fl, w / 2 + 50, h * 0.9); ctx.fill();
    ctx.fillStyle = '#FFD040'; ctx.beginPath(); ctx.moveTo(w / 2 - 20, h * 0.9); ctx.quadraticCurveTo(w / 2, h * 0.76 + fl, w / 2 + 20, h * 0.9); ctx.fill();
    ctx.restore();
    const lines = [
        `Le feu de la Saint-Jean flambe sur la butte d'Athis. ${s.name} y jette le Dragon Rouge.`,
        f.lecoeur_sauve ? 'Lecœur est reparti à Flers. On dit qu\'il a vendu sa filature et qu\'il ne dort plus sans lumière.' : 'Lecœur, vaincu, a été ramassé par les gendarmes au petit matin, le regard vide.',
        f.lecoeur_demasque ? 'Maître Jouenne reste maire. Au conseil, on parle de vous avec respect... et un peu de crainte.' : 'Le conseil a voté l\'assèchement, mais personne n\'ose plus creuser près du Hazé.',
        f.hamel_evadee ? 'La Mère Hamel est rentrée chez elle. Les gendarmes font semblant de ne pas savoir comment.' : 'La Mère Hamel tricote au coin de sa cheminée. Libre, et fière de vous.',
        f.rose_ronde ? 'Rose a tenu sa place dans la Ronde. Elle monte à votre cabane, le dimanche, apprendre les simples.' : '',
        f.firmin_gueri ? 'Firmin travaille au moulin d\'Augustin. Il ne se souvient plus de rien, et c\'est mieux ainsi.' : f.firmin_denonce ? 'Firmin croupit à la prison d\'Alençon.' : f.firmin_fui ? 'Les nuits de pleine lune, on entend encore hurler du côté de Ronfeugerai.' : '',
        f.fauchon_alliee ? 'La Grande Fauchon garde la Croix des Quatre-Chemins. Elle vous salue, maintenant.' : '',
        s.balai ? 'Certaines nuits, les gens de Bréel voient passer une ombre sur un balai, au-dessus des gorges de la Rouvre.' : 'Un jour, peut-être, vous volerez au-dessus des gorges.',
        (() => { const ks = Object.keys(DATA.SKILLS).sort((a, b) => s.skills[b].lvl - s.skills[a].lvl); return `Votre voie : ${DATA.SKILLS[ks[0]].name} (${s.skills[ks[0]].lvl}) et ${DATA.SKILLS[ks[1]].name} (${s.skills[ks[1]].lvl}). On s'en souviendra.`; })(),
        `Votre cabane : ${['une ruine', 'une cabane réparée', 'une chaumière de sorcière', 'la Maison du Bois'][s.cabin.level]}. Soupçon : ${Math.round(s.soupcon)}.`,
    ].filter(Boolean);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFB040'; ctx.font = F('', 40, 'fell'); ctx.fillText('La nuit de la Saint-Jean', w / 2, 70);
    ctx.font = F('', 15); ctx.fillStyle = '#F2E6C8';
    lines.forEach((l, i) => { ctx.globalAlpha = G.clamp(G.endT - i * 1.2, 0, 1); ctx.fillText(l, w / 2, 116 + i * 28); });
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(232,220,192,0.6)'; ctx.font = F('', 13);
    ctx.fillText('Fin de la quête principale. [Espace] : continuer à vivre dans le Val de Rouvre (de nouvelles quêtes vous y attendent).', w / 2, h - 30);
    ctx.textAlign = 'left';
};
