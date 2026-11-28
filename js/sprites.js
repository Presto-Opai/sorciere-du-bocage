// ============================================================
//  SPRITES.JS — dessins repris de « Le Bocage aux Sorts » (jeu cozy)
// ============================================================

G.drawChar = function(ctx, sx, sy, s, bodyCol, hairCol, dir, bounce, isWoman, hat) {
    const b = bounce||0;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    ctx.beginPath();
    ctx.ellipse(sx+s/2, sy+s*0.92, s*0.28, s*0.07, 0, 0, Math.PI*2);
    ctx.fill();
    // Legs / skirt base for women
    if (isWoman) {
        // Dress / skirt shape
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.moveTo(sx+s*0.22, sy+s*0.68-b*2);
        ctx.lineTo(sx+s*0.16, sy+s*0.9-b*2);
        ctx.lineTo(sx+s*0.84, sy+s*0.9-b*2);
        ctx.lineTo(sx+s*0.78, sy+s*0.68-b*2);
        ctx.closePath();
        ctx.fill();
    } else {
        ctx.fillStyle = '#5A7A5A';
        const legOff = Math.sin(b*8)*s*0.03;
        ctx.fillRect(sx+s*0.3, sy+s*0.66-b*2+legOff, s*0.14, s*0.22);
        ctx.fillRect(sx+s*0.56, sy+s*0.66-b*2-legOff, s*0.14, s*0.22);
    }
    // Body
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.roundRect(sx+s*0.22, sy+s*0.36-b*2, s*0.56, s*0.34, s*0.06);
    ctx.fill();
    // Arms
    ctx.fillStyle = bodyCol;
    ctx.fillRect(sx+s*0.14, sy+s*0.4-b*2, s*0.1, s*0.2);
    ctx.fillRect(sx+s*0.76, sy+s*0.4-b*2, s*0.1, s*0.2);
    // Hands
    ctx.fillStyle = '#FFD5B5';
    ctx.beginPath();
    ctx.arc(sx+s*0.19, sy+s*0.6-b*2, s*0.05, 0, Math.PI*2);
    ctx.arc(sx+s*0.81, sy+s*0.6-b*2, s*0.05, 0, Math.PI*2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#FFD5B5';
    ctx.beginPath();
    ctx.arc(sx+s/2, sy+s*0.26-b*2, s*0.19, 0, Math.PI*2);
    ctx.fill();
    // Hair
    ctx.fillStyle = hairCol;
    ctx.beginPath();
    ctx.arc(sx+s/2, sy+s*0.22-b*2, s*0.2, Math.PI*0.9, Math.PI*2.1);
    ctx.fill();
    ctx.fillRect(sx+s*0.3, sy+s*0.1-b*2, s*0.4, s*0.1);
    if (isWoman) {
        // Long hair sides
        ctx.beginPath();
        ctx.ellipse(sx+s*0.28, sy+s*0.3-b*2, s*0.07, s*0.14, -0.15, 0, Math.PI*2);
        ctx.ellipse(sx+s*0.72, sy+s*0.3-b*2, s*0.07, s*0.14, 0.15, 0, Math.PI*2);
        ctx.fill();
        // Braid or tail hint at back
        if (dir !== 'up') {
            ctx.beginPath();
            ctx.ellipse(sx+s*0.73, sy+s*0.38-b*2, s*0.045, s*0.09, 0.2, 0, Math.PI*2);
            ctx.fill();
        }
    }
    // Eyes
    if (dir !== 'up') {
        ctx.fillStyle = '#3A2A1A';
        const ex = dir==='left'?-0.04:dir==='right'?0.04:0;
        ctx.beginPath();
        ctx.arc(sx+s*0.4+ex*s, sy+s*0.27-b*2, s*0.035, 0, Math.PI*2);
        ctx.arc(sx+s*0.6+ex*s, sy+s*0.27-b*2, s*0.035, 0, Math.PI*2);
        ctx.fill();
    }
    // Blush
    ctx.fillStyle = 'rgba(255,150,150,0.35)';
    ctx.beginPath();
    ctx.ellipse(sx+s*0.34, sy+s*0.32-b*2, s*0.06, s*0.03, 0, 0, Math.PI*2);
    ctx.ellipse(sx+s*0.66, sy+s*0.32-b*2, s*0.06, s*0.03, 0, 0, Math.PI*2);
    ctx.fill();
    if (hat) G.drawHat(ctx, sx, sy-b*2, s, hat);
};

// Coiffes et chapeaux du bocage, 1832
G.drawHat = function(ctx, sx, sy, s, hat) {
    const cx = sx+s/2;
    switch (hat) {
        case 'sorciere':
            ctx.fillStyle = '#1E1626';
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.12, s*0.34, s*0.07, 0, 0, Math.PI*2); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx-s*0.2, sy+s*0.12);
            ctx.quadraticCurveTo(cx-s*0.05, sy-s*0.12, cx+s*0.12, sy-s*0.3);
            ctx.quadraticCurveTo(cx+s*0.06, sy-s*0.05, cx+s*0.2, sy+s*0.12);
            ctx.fill();
            ctx.fillStyle = '#8E2A2A';
            ctx.fillRect(cx-s*0.19, sy+s*0.06, s*0.38, s*0.04);
            break;
        case 'coiffe':
            ctx.fillStyle = '#FAF6EE';
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.1, s*0.22, s*0.13, 0, Math.PI, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.02, s*0.13, s*0.16, 0, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = 'rgba(150,140,120,0.6)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.02, s*0.13, s*0.16, 0, 0, Math.PI*2); ctx.stroke();
            break;
        case 'chapeau':
            ctx.fillStyle = '#1A1A1A';
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.1, s*0.3, s*0.06, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillRect(cx-s*0.15, sy-s*0.06, s*0.3, s*0.16);
            ctx.fillStyle = '#5A3A1A'; ctx.fillRect(cx-s*0.15, sy+s*0.04, s*0.3, s*0.03);
            break;
        case 'bonnet':
            ctx.fillStyle = '#8E3A2A';
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.09, s*0.2, s*0.11, 0, Math.PI, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx-s*0.12, sy+s*0.02); ctx.quadraticCurveTo(cx+s*0.1, sy-s*0.16, cx+s*0.26, sy+s*0.06); ctx.lineTo(cx+s*0.12, sy+s*0.06); ctx.fill();
            break;
        case 'tricorne':
            ctx.fillStyle = '#121212';
            ctx.beginPath();
            ctx.moveTo(cx-s*0.3, sy+s*0.1); ctx.lineTo(cx, sy-s*0.08); ctx.lineTo(cx+s*0.3, sy+s*0.1);
            ctx.quadraticCurveTo(cx, sy+s*0.02, cx-s*0.3, sy+s*0.1); ctx.fill();
            break;
        case 'capuche':
            ctx.fillStyle = '#4A3A5A';
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.2, s*0.25, s*0.24, 0, Math.PI*0.9, Math.PI*2.1); ctx.fill();
            ctx.fillRect(cx-s*0.25, sy+s*0.2, s*0.07, s*0.22); ctx.fillRect(cx+s*0.18, sy+s*0.2, s*0.07, s*0.22);
            break;
        case 'voile':
            ctx.fillStyle = '#222222';
            ctx.beginPath(); ctx.ellipse(cx, sy+s*0.2, s*0.24, s*0.22, 0, Math.PI*0.95, Math.PI*2.05); ctx.fill();
            ctx.fillRect(cx-s*0.24, sy+s*0.2, s*0.08, s*0.26); ctx.fillRect(cx+s*0.16, sy+s*0.2, s*0.08, s*0.26);
            ctx.fillStyle = '#F4F0E8'; ctx.fillRect(cx-s*0.19, sy+s*0.09, s*0.38, s*0.04);
            break;
    }
};

// Haie continue (bocage) : se raccorde aux haies voisines
G.drawHedge = function(ctx, sx, sy, s, season, nb) {
    const sc = DATA.SEASON_COLORS[season]||DATA.SEASON_COLORS.printemps;
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(sx+s*0.55, sy+s*0.82, s*0.42, s*0.12, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = sc.tree;
    if (nb.e) ctx.fillRect(sx+s*0.5, sy+s*0.3, s*0.5, s*0.45);
    if (nb.w) ctx.fillRect(sx, sy+s*0.3, s*0.5, s*0.45);
    if (nb.n) ctx.fillRect(sx+s*0.22, sy, s*0.56, s*0.6);
    if (nb.s) ctx.fillRect(sx+s*0.22, sy+s*0.4, s*0.56, s*0.6);
    ctx.beginPath(); ctx.arc(sx+s*0.5, sy+s*0.48, s*0.34, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.arc(sx+s*0.4, sy+s*0.38, s*0.13, 0, Math.PI*2); ctx.fill();
    if (season==='printemps' && G.hash(sx|0, sy|0) > 0.6) {
        ctx.fillStyle = '#FFFFFF';
        for (let i=0;i<3;i++) { ctx.beginPath(); ctx.arc(sx+s*(0.3+i*0.2), sy+s*(0.35+((i*7)%3)*0.1), s*0.04, 0, Math.PI*2); ctx.fill(); }
    }
    if (season==='automne' && G.hash(sy|0, sx|0) > 0.65) {
        ctx.fillStyle = '#3A1A40';
        for (let i=0;i<3;i++) { ctx.beginPath(); ctx.arc(sx+s*(0.32+i*0.17), sy+s*(0.5-((i*5)%3)*0.08), s*0.035, 0, Math.PI*2); ctx.fill(); }
    }
};

G.shortName = function(name) {
    const w = name.split(',')[0].split(' ');
    if (w[0] === 'La' || w[0] === 'Le') return w.slice(1, 3).join(' ');
    if (['Maître', 'Sœur', "L'abbé"].includes(w[0])) return w.slice(0, 2).join(' ');
    return w[0];
};

G.drawTree = function(ctx, sx, sy, s, season, variant) {
    const v = (variant||0)*0.1;
    const sc = DATA.SEASON_COLORS[season]||DATA.SEASON_COLORS.printemps;
    // Trunk
    ctx.fillStyle = '#6B4423';
    ctx.fillRect(sx+s*0.4, sy+s*0.5, s*0.2, s*0.4);
    // Canopy
    ctx.fillStyle = sc.tree;
    ctx.beginPath();
    ctx.arc(sx+s*0.5, sy+s*0.32+v, s*0.34, 0, Math.PI*2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(sx+s*0.42, sy+s*0.24+v, s*0.14, 0, Math.PI*2);
    ctx.fill();
    // Fruits in season
    if (season==='ete'||season==='automne') {
        ctx.fillStyle = season==='ete'?'#FF4444':'#FF8800';
        for (let i=0;i<3;i++) {
            const fx=sx+s*(0.32+G.hash(sx+i,sy)*0.36);
            const fy=sy+s*(0.2+G.hash(sy+i,sx)*0.25);
            ctx.beginPath(); ctx.arc(fx,fy,s*0.04,0,Math.PI*2); ctx.fill();
        }
    }
};

G.drawBush = function(ctx, sx, sy, s, season) {
    const sc = DATA.SEASON_COLORS[season]||DATA.SEASON_COLORS.printemps;
    ctx.fillStyle = sc.tree;
    ctx.beginPath();
    ctx.ellipse(sx+s*0.5, sy+s*0.6, s*0.35, s*0.25, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.ellipse(sx+s*0.4, sy+s*0.5, s*0.15, s*0.12, 0, 0, Math.PI*2);
    ctx.fill();
};

G.drawFlower = function(ctx, sx, sy, s, colorIdx) {
    const col = DATA.FLOWER_COLORS[colorIdx%DATA.FLOWER_COLORS.length];
    // Stem
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(sx+s*0.47, sy+s*0.5, s*0.06, s*0.35);
    // Petals
    ctx.fillStyle = col;
    for (let i=0; i<5; i++) {
        const a = (i/5)*Math.PI*2;
        ctx.beginPath();
        ctx.arc(sx+s*0.5+Math.cos(a)*s*0.1, sy+s*0.42+Math.sin(a)*s*0.1, s*0.07, 0, Math.PI*2);
        ctx.fill();
    }
    // Center
    ctx.fillStyle = '#FFD700';
    ctx.beginPath(); ctx.arc(sx+s*0.5, sy+s*0.42, s*0.06, 0, Math.PI*2); ctx.fill();
};

G.drawWater = function(ctx, sx, sy, s, deep, time) {
    ctx.fillStyle = deep ? '#355F8A' : '#4E7FA8';
    ctx.fillRect(sx, sy, s, s);
    // Animated ripples
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    const off = Math.sin(time*2 + sx*0.1)*s*0.3;
    ctx.fillRect(sx+off, sy+s*0.3, s*0.3, s*0.06);
    ctx.fillRect(sx+s*0.5-off*0.5, sy+s*0.7, s*0.25, s*0.06);
};

G.drawAnimal = function(ctx, sx, sy, s, type, frame) {
    const data = DATA.WILDLIFE[type];
    if (!data) return;
    const sz = s * (data.size||0.5);
    const cx = sx+s/2, cy = sy+s/2;
    const col = data.color;

    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(cx, cy+sz*0.45, sz*0.3, sz*0.08, 0, 0, Math.PI*2);
    ctx.fill();

    switch(type) {
        case 'cerf': case 'biche':
            // Body
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(cx, cy, sz*0.35, sz*0.22, 0, 0, Math.PI*2);
            ctx.fill();
            // Head
            ctx.beginPath();
            ctx.arc(cx+sz*0.3, cy-sz*0.15, sz*0.13, 0, Math.PI*2);
            ctx.fill();
            // Legs
            ctx.fillRect(cx-sz*0.2, cy+sz*0.15, sz*0.06, sz*0.25);
            ctx.fillRect(cx+sz*0.1, cy+sz*0.15, sz*0.06, sz*0.25);
            // Antlers for cerf
            if (type==='cerf') {
                ctx.strokeStyle = '#8B6E4E'; ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(cx+sz*0.3, cy-sz*0.25);
                ctx.lineTo(cx+sz*0.35, cy-sz*0.45);
                ctx.lineTo(cx+sz*0.45, cy-sz*0.4);
                ctx.moveTo(cx+sz*0.25, cy-sz*0.25);
                ctx.lineTo(cx+sz*0.2, cy-sz*0.42);
                ctx.lineTo(cx+sz*0.12, cy-sz*0.38);
                ctx.stroke();
            }
            break;
        case 'lapin':
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(cx, cy+sz*0.1, sz*0.2, sz*0.18, 0, 0, Math.PI*2);
            ctx.fill();
            // Ears
            ctx.beginPath();
            ctx.ellipse(cx-sz*0.08, cy-sz*0.2, sz*0.05, sz*0.15, -0.2, 0, Math.PI*2);
            ctx.ellipse(cx+sz*0.08, cy-sz*0.2, sz*0.05, sz*0.15, 0.2, 0, Math.PI*2);
            ctx.fill();
            // Tail
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(cx-sz*0.18, cy+sz*0.1, sz*0.06, 0, Math.PI*2); ctx.fill();
            break;
        case 'renard':
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(cx, cy, sz*0.3, sz*0.18, 0, 0, Math.PI*2);
            ctx.fill();
            // Head
            ctx.beginPath(); ctx.arc(cx+sz*0.25, cy-sz*0.08, sz*0.12, 0, Math.PI*2); ctx.fill();
            // Ears
            ctx.beginPath();
            ctx.moveTo(cx+sz*0.2, cy-sz*0.18);
            ctx.lineTo(cx+sz*0.15, cy-sz*0.35);
            ctx.lineTo(cx+sz*0.28, cy-sz*0.2);
            ctx.fill();
            // Tail
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.ellipse(cx-sz*0.35, cy+sz*0.05, sz*0.15, sz*0.07, -0.3, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(cx-sz*0.3, cy+sz*0.03, sz*0.12, sz*0.06, -0.3, 0, Math.PI*2);
            ctx.fill();
            break;
        case 'ecureuil':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(cx, cy, sz*0.15, 0, Math.PI*2); ctx.fill();
            // Tail (big fluffy)
            ctx.beginPath();
            ctx.ellipse(cx-sz*0.15, cy-sz*0.15, sz*0.18, sz*0.1, -0.8, 0, Math.PI*2);
            ctx.fill();
            break;
        case 'canard':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.18, sz*0.14, 0, 0, Math.PI*2); ctx.fill();
            // Head
            ctx.fillStyle = '#226633';
            ctx.beginPath(); ctx.arc(cx+sz*0.15, cy-sz*0.1, sz*0.09, 0, Math.PI*2); ctx.fill();
            // Beak
            ctx.fillStyle = '#FFAA00';
            ctx.beginPath();
            ctx.moveTo(cx+sz*0.24, cy-sz*0.08);
            ctx.lineTo(cx+sz*0.38, cy-sz*0.06);
            ctx.lineTo(cx+sz*0.24, cy-sz*0.02);
            ctx.fill();
            break;
        case 'papillon':
            const bf = Math.sin(frame*10)*0.3;
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(cx-sz*0.1, cy, sz*0.12, sz*0.08*(1+bf), -0.3, 0, Math.PI*2);
            ctx.ellipse(cx+sz*0.1, cy, sz*0.12, sz*0.08*(1+bf), 0.3, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = '#333';
            ctx.fillRect(cx-sz*0.02, cy-sz*0.1, sz*0.04, sz*0.2);
            break;
        case 'herisson':
            ctx.fillStyle = '#887755';
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.2, sz*0.14, 0, 0, Math.PI*2); ctx.fill();
            // Spikes
            ctx.fillStyle = '#665544';
            for (let i=0;i<6;i++) {
                const a = Math.PI+i*0.35-0.9;
                ctx.beginPath();
                ctx.moveTo(cx+Math.cos(a)*sz*0.15, cy+Math.sin(a)*sz*0.1);
                ctx.lineTo(cx+Math.cos(a)*sz*0.28, cy+Math.sin(a)*sz*0.2);
                ctx.lineTo(cx+Math.cos(a+0.2)*sz*0.15, cy+Math.sin(a+0.2)*sz*0.1);
                ctx.fill();
            }
            break;
        case 'pie': case 'corneille':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.22, sz*0.13, 0, 0, Math.PI*2); ctx.fill(); // body
            ctx.beginPath(); ctx.arc(cx+sz*0.2, cy-sz*0.04, sz*0.1, 0, Math.PI*2); ctx.fill(); // head
            if (type==='pie') { // white patches
                ctx.fillStyle='#FFFFFF';
                ctx.beginPath(); ctx.ellipse(cx-sz*0.06, cy+sz*0.02, sz*0.09, sz*0.05, 0, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.ellipse(cx+sz*0.12, cy+sz*0.1, sz*0.05, sz*0.03, 0, 0, Math.PI*2); ctx.fill();
            }
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.moveTo(cx-sz*0.18,cy); ctx.lineTo(cx-sz*0.34,cy+sz*0.14); ctx.lineTo(cx+sz*0.05,cy+sz*0.07); ctx.fill(); // wing
            ctx.fillStyle='#666600';
            ctx.beginPath(); ctx.moveTo(cx+sz*0.28,cy-sz*0.04); ctx.lineTo(cx+sz*0.42,cy-sz*0.01); ctx.lineTo(cx+sz*0.28,cy+sz*0.02); ctx.fill(); // beak
            break;
        case 'poule':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.08, sz*0.25, sz*0.18, 0, 0, Math.PI*2); ctx.fill(); // body
            ctx.beginPath(); ctx.arc(cx+sz*0.22, cy-sz*0.1, sz*0.12, 0, Math.PI*2); ctx.fill(); // head
            ctx.fillStyle='#CC2222'; // red comb
            ctx.beginPath(); ctx.arc(cx+sz*0.22, cy-sz*0.22, sz*0.06, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle='#FFAA00'; // beak
            ctx.beginPath(); ctx.moveTo(cx+sz*0.32,cy-sz*0.08); ctx.lineTo(cx+sz*0.44,cy-sz*0.05); ctx.lineTo(cx+sz*0.32,cy-sz*0.02); ctx.fill();
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.moveTo(cx-sz*0.22,cy); ctx.lineTo(cx-sz*0.4,cy-sz*0.18); ctx.lineTo(cx-sz*0.35,cy+sz*0.06); ctx.fill(); // tail
            break;
        case 'vache':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy, sz*0.42, sz*0.28, 0, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx+sz*0.4, cy-sz*0.18, sz*0.18, 0, Math.PI*2); ctx.fill(); // head
            ctx.fillStyle='#8B5E3C'; // patches
            ctx.beginPath(); ctx.ellipse(cx-sz*0.1, cy-sz*0.05, sz*0.12, sz*0.1, 0.3, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx+sz*0.15, cy+sz*0.1, sz*0.08, sz*0.07, -0.2, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = col;
            ctx.fillRect(cx-sz*0.3,cy+sz*0.22,sz*0.07,sz*0.22); ctx.fillRect(cx-sz*0.12,cy+sz*0.22,sz*0.07,sz*0.22);
            ctx.fillRect(cx+sz*0.06,cy+sz*0.22,sz*0.07,sz*0.22); ctx.fillRect(cx+sz*0.24,cy+sz*0.22,sz*0.07,sz*0.22);
            ctx.fillStyle='#EEEECC'; // horns
            ctx.fillRect(cx+sz*0.34,cy-sz*0.36,sz*0.04,sz*0.14); ctx.fillRect(cx+sz*0.44,cy-sz*0.36,sz*0.04,sz*0.14);
            break;
        case 'mouton':
            ctx.fillStyle = '#F0F0E8';
            ctx.beginPath(); ctx.ellipse(cx, cy, sz*0.32, sz*0.26, 0, 0, Math.PI*2); ctx.fill();
            for (let fi=0;fi<5;fi++) { // fluffy bumps
                const fa=fi*Math.PI*2/5;
                ctx.beginPath(); ctx.arc(cx+Math.cos(fa)*sz*0.22, cy+Math.sin(fa)*sz*0.17, sz*0.1, 0, Math.PI*2); ctx.fill();
            }
            ctx.fillStyle='#887766'; // dark face + legs
            ctx.beginPath(); ctx.arc(cx+sz*0.3, cy-sz*0.12, sz*0.12, 0, Math.PI*2); ctx.fill();
            ctx.fillRect(cx-sz*0.22,cy+sz*0.18,sz*0.06,sz*0.2); ctx.fillRect(cx-sz*0.06,cy+sz*0.18,sz*0.06,sz*0.2);
            ctx.fillRect(cx+sz*0.08,cy+sz*0.18,sz*0.06,sz*0.2); ctx.fillRect(cx+sz*0.22,cy+sz*0.18,sz*0.06,sz*0.2);
            break;
        case 'chevre':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.28, sz*0.2, 0, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx+sz*0.25, cy-sz*0.12, sz*0.14, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle='#CCBBAA'; // beard
            ctx.beginPath(); ctx.ellipse(cx+sz*0.25, cy+sz*0.04, sz*0.04, sz*0.1, 0, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle='#998877'; ctx.lineWidth=1.5; // horns
            ctx.beginPath(); ctx.moveTo(cx+sz*0.2,cy-sz*0.24); ctx.lineTo(cx+sz*0.14,cy-sz*0.38); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx+sz*0.3,cy-sz*0.24); ctx.lineTo(cx+sz*0.36,cy-sz*0.38); ctx.stroke();
            ctx.fillStyle = col;
            ctx.fillRect(cx-sz*0.2,cy+sz*0.18,sz*0.06,sz*0.22); ctx.fillRect(cx-sz*0.05,cy+sz*0.18,sz*0.06,sz*0.22);
            ctx.fillRect(cx+sz*0.1,cy+sz*0.18,sz*0.06,sz*0.22); ctx.fillRect(cx+sz*0.25,cy+sz*0.18,sz*0.06,sz*0.22);
            break;
        case 'blaireau':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.28, sz*0.18, 0, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx+sz*0.24, cy-sz*0.06, sz*0.12, 0, Math.PI*2); ctx.fill();
            // White face stripes
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(cx+sz*0.18, cy-sz*0.18, sz*0.04, sz*0.2);
            ctx.fillRect(cx+sz*0.26, cy-sz*0.18, sz*0.04, sz*0.2);
            // Short legs
            ctx.fillStyle = '#333322';
            ctx.fillRect(cx-sz*0.2,cy+sz*0.16,sz*0.07,sz*0.16); ctx.fillRect(cx-sz*0.04,cy+sz*0.16,sz*0.07,sz*0.16);
            ctx.fillRect(cx+sz*0.1,cy+sz*0.16,sz*0.07,sz*0.16); ctx.fillRect(cx+sz*0.22,cy+sz*0.16,sz*0.07,sz*0.16);
            break;
        case 'salamandre':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.22, sz*0.08, 0, 0, Math.PI*2); ctx.fill();
            // Head
            ctx.beginPath(); ctx.arc(cx+sz*0.2, cy+sz*0.03, sz*0.08, 0, Math.PI*2); ctx.fill();
            // Tail
            ctx.beginPath(); ctx.moveTo(cx-sz*0.2, cy+sz*0.05);
            ctx.quadraticCurveTo(cx-sz*0.35, cy-sz*0.05, cx-sz*0.42, cy+sz*0.08);
            ctx.lineWidth = sz*0.05; ctx.strokeStyle = col; ctx.stroke();
            // Yellow spots
            ctx.fillStyle = '#FFD700';
            ctx.beginPath(); ctx.arc(cx-sz*0.08, cy+sz*0.02, sz*0.03, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx+sz*0.06, cy+sz*0.04, sz*0.025, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx-sz*0.02, cy+sz*0.08, sz*0.02, 0, Math.PI*2); ctx.fill();
            // Tiny legs
            ctx.fillStyle = col;
            ctx.fillRect(cx-sz*0.12,cy+sz*0.1,sz*0.04,sz*0.08); ctx.fillRect(cx+sz*0.08,cy+sz*0.1,sz*0.04,sz*0.08);
            break;
        case 'fourolle': {
            const fl = 0.6 + Math.sin(frame*6 + cx*0.1)*0.4;
            ctx.save();
            ctx.shadowColor = '#FFE890'; ctx.shadowBlur = 18;
            ctx.fillStyle = `rgba(255,232,144,${0.35*fl})`;
            ctx.beginPath(); ctx.arc(cx, cy - Math.sin(frame*2+cx)*4, sz*0.4, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = `rgba(255,250,220,${0.9*fl})`;
            ctx.beginPath(); ctx.arc(cx, cy - Math.sin(frame*2+cx)*4, sz*0.12, 0, Math.PI*2); ctx.fill();
            ctx.restore();
            return;
        }
        case 'goubelin':
            ctx.fillStyle = '#5A3A2A';
            ctx.fillRect(cx-sz*0.12, cy+sz*0.1, sz*0.08, sz*0.22); ctx.fillRect(cx+sz*0.04, cy+sz*0.1, sz*0.08, sz*0.22);
            ctx.fillStyle = '#7A4A8A';
            ctx.beginPath(); ctx.ellipse(cx, cy, sz*0.2, sz*0.2, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(cx, cy-sz*0.25, sz*0.17, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx-sz*0.15,cy-sz*0.28); ctx.lineTo(cx-sz*0.36,cy-sz*0.38); ctx.lineTo(cx-sz*0.12,cy-sz*0.18); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx+sz*0.15,cy-sz*0.28); ctx.lineTo(cx+sz*0.36,cy-sz*0.38); ctx.lineTo(cx+sz*0.12,cy-sz*0.18); ctx.fill();
            ctx.fillStyle = '#AA2222';
            ctx.beginPath(); ctx.moveTo(cx-sz*0.15,cy-sz*0.36); ctx.lineTo(cx+sz*0.02,cy-sz*0.7); ctx.lineTo(cx+sz*0.15,cy-sz*0.36); ctx.fill();
            ctx.fillStyle = '#FFEE66';
            ctx.beginPath(); ctx.arc(cx-sz*0.06, cy-sz*0.26, sz*0.03, 0, Math.PI*2); ctx.arc(cx+sz*0.06, cy-sz*0.26, sz*0.03, 0, Math.PI*2); ctx.fill();
            return;
        case 'chat_noir':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.08, sz*0.24, sz*0.14, 0, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx+sz*0.22, cy-sz*0.06, sz*0.12, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx+sz*0.13,cy-sz*0.12); ctx.lineTo(cx+sz*0.16,cy-sz*0.28); ctx.lineTo(cx+sz*0.23,cy-sz*0.15); ctx.fill();
            ctx.beginPath(); ctx.moveTo(cx+sz*0.24,cy-sz*0.15); ctx.lineTo(cx+sz*0.31,cy-sz*0.28); ctx.lineTo(cx+sz*0.33,cy-sz*0.1); ctx.fill();
            ctx.strokeStyle = col; ctx.lineWidth = sz*0.06;
            ctx.beginPath(); ctx.moveTo(cx-sz*0.22, cy+sz*0.05); ctx.quadraticCurveTo(cx-sz*0.42, cy-sz*0.05, cx-sz*0.34, cy-sz*0.3); ctx.stroke();
            ctx.fillStyle = '#E8D040';
            ctx.beginPath(); ctx.arc(cx+sz*0.19, cy-sz*0.07, sz*0.025, 0, Math.PI*2); ctx.arc(cx+sz*0.27, cy-sz*0.07, sz*0.025, 0, Math.PI*2); ctx.fill();
            return;
        case 'crapaud':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.1, sz*0.26, sz*0.18, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#5A4A2A';
            for (let i=0;i<5;i++) { ctx.beginPath(); ctx.arc(cx-sz*0.15+i*sz*0.08, cy+sz*(0.05+(i%2)*0.06), sz*0.03, 0, Math.PI*2); ctx.fill(); }
            ctx.fillStyle = '#D0A030';
            ctx.beginPath(); ctx.arc(cx-sz*0.09, cy-sz*0.04, sz*0.05, 0, Math.PI*2); ctx.arc(cx+sz*0.09, cy-sz*0.04, sz*0.05, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#111';
            ctx.beginPath(); ctx.arc(cx-sz*0.09, cy-sz*0.04, sz*0.02, 0, Math.PI*2); ctx.arc(cx+sz*0.09, cy-sz*0.04, sz*0.02, 0, Math.PI*2); ctx.fill();
            return;
        case 'fresaie':
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy+sz*0.05, sz*0.2, sz*0.26, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.ellipse(cx, cy-sz*0.12, sz*0.15, sz*0.13, 0, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = '#B89060'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.ellipse(cx, cy-sz*0.12, sz*0.15, sz*0.13, 0, 0, Math.PI*2); ctx.stroke();
            ctx.fillStyle = '#111';
            ctx.beginPath(); ctx.arc(cx-sz*0.05, cy-sz*0.13, sz*0.025, 0, Math.PI*2); ctx.arc(cx+sz*0.05, cy-sz*0.13, sz*0.025, 0, Math.PI*2); ctx.fill();
            return;
        case 'heron':
            // Long legs
            ctx.strokeStyle = '#667788'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(cx-sz*0.04,cy+sz*0.15); ctx.lineTo(cx-sz*0.06,cy+sz*0.42); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx+sz*0.06,cy+sz*0.15); ctx.lineTo(cx+sz*0.04,cy+sz*0.42); ctx.stroke();
            // Body
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(cx, cy, sz*0.18, sz*0.16, -0.2, 0, Math.PI*2); ctx.fill();
            // Long neck
            ctx.strokeStyle = col; ctx.lineWidth = sz*0.08;
            ctx.beginPath(); ctx.moveTo(cx+sz*0.1, cy-sz*0.08);
            ctx.quadraticCurveTo(cx+sz*0.15, cy-sz*0.28, cx+sz*0.2, cy-sz*0.35);
            ctx.stroke();
            // Head
            ctx.fillStyle = '#BBCCDD';
            ctx.beginPath(); ctx.arc(cx+sz*0.2, cy-sz*0.38, sz*0.08, 0, Math.PI*2); ctx.fill();
            // Long beak
            ctx.fillStyle = '#DDAA44';
            ctx.beginPath(); ctx.moveTo(cx+sz*0.27,cy-sz*0.39); ctx.lineTo(cx+sz*0.46,cy-sz*0.37); ctx.lineTo(cx+sz*0.27,cy-sz*0.35); ctx.fill();
            break;
        default:
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(cx, cy, sz*0.15, 0, Math.PI*2); ctx.fill();
    }
    // Eyes (small dot for all)
    ctx.fillStyle = '#222';
    ctx.beginPath();
    if (type==='cerf'||type==='biche') ctx.arc(cx+sz*0.33,cy-sz*0.15,sz*0.025,0,Math.PI*2);
    else if (type==='renard') ctx.arc(cx+sz*0.28,cy-sz*0.1,sz*0.025,0,Math.PI*2);
    else if (type==='canard') ctx.arc(cx+sz*0.18,cy-sz*0.12,sz*0.025,0,Math.PI*2);
    else if (type==='blaireau') ctx.arc(cx+sz*0.27,cy-sz*0.08,sz*0.025,0,Math.PI*2);
    else if (type==='heron') ctx.arc(cx+sz*0.22,cy-sz*0.39,sz*0.02,0,Math.PI*2);
    else if (type==='salamandre') ctx.arc(cx+sz*0.22,cy+sz*0.02,sz*0.015,0,Math.PI*2);
    else ctx.arc(cx+sz*0.06,cy-sz*0.02,sz*0.025,0,Math.PI*2);
    ctx.fill();
};


G.drawChurch = function(ctx, sx, sy, ts) {
    ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(sx+ts*0.5, sy+ts*0.95, ts*0.7, ts*0.15, 0, 0, Math.PI*2); ctx.fill();
    // nef
    ctx.fillStyle='#CFC4AE'; ctx.fillRect(sx-ts*0.35, sy+ts*0.25, ts*1.0, ts*0.7);
    ctx.fillStyle='#4E5058';
    ctx.beginPath(); ctx.moveTo(sx-ts*0.42, sy+ts*0.3); ctx.lineTo(sx+ts*0.15, sy-ts*0.05); ctx.lineTo(sx+ts*0.72, sy+ts*0.3); ctx.fill();
    // clocher
    ctx.fillStyle='#BDB29C'; ctx.fillRect(sx+ts*0.55, sy-ts*0.25, ts*0.4, ts*1.2);
    ctx.fillStyle='#3E4048';
    ctx.beginPath(); ctx.moveTo(sx+ts*0.5, sy-ts*0.25); ctx.lineTo(sx+ts*0.75, sy-ts*1.1); ctx.lineTo(sx+ts*1.0, sy-ts*0.25); ctx.fill();
    ctx.strokeStyle='#2A2A2A'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(sx+ts*0.75, sy-ts*1.1); ctx.lineTo(sx+ts*0.75, sy-ts*1.32); ctx.moveTo(sx+ts*0.67, sy-ts*1.24); ctx.lineTo(sx+ts*0.83, sy-ts*1.24); ctx.stroke();
    ctx.fillStyle='#3A2A1A'; ctx.beginPath(); ctx.arc(sx+ts*0.75, sy+ts*0.05, ts*0.08, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#5A3A20'; ctx.beginPath(); ctx.moveTo(sx+ts*0.63, sy+ts*0.95); ctx.lineTo(sx+ts*0.63, sy+ts*0.7); ctx.arc(sx+ts*0.75, sy+ts*0.7, ts*0.12, Math.PI, 0); ctx.lineTo(sx+ts*0.87, sy+ts*0.95); ctx.fill();
    ctx.fillStyle='#8AA0C0'; ctx.fillRect(sx-ts*0.2, sy+ts*0.45, ts*0.12, ts*0.25); ctx.fillRect(sx+ts*0.1, sy+ts*0.45, ts*0.12, ts*0.25);
};


DATA.SEASON_COLORS = {
    printemps: { grass: '#7BA65A', tree: '#4E8A3E', sky: '#9DB8C8' },
    ete:       { grass: '#6A9548', tree: '#3A6E2E', sky: '#8AB0C8' },
    automne:   { grass: '#A89048', tree: '#B0581E', sky: '#A8A098' },
    hiver:     { grass: '#B8C4B4', tree: '#6E8088', sky: '#A8B2B8' },
};
DATA.FLOWER_COLORS = ['#F2E6A0','#E8B0C8','#C8A0E0','#FFFFFF','#F0C070','#A8C8F0','#E89090','#D0E8A0'];
// petites bêtes (ambiance) et silhouettes réutilisées
DATA.WILDLIFE = {
    lapin:{ name:'Lapin', color:'#C8B090', size:0.5 }, herisson:{ name:'Hérisson', color:'#887755', size:0.4 },
    pie:{ name:'Pie', color:'#222222', size:0.35 }, heron:{ name:'Héron', color:'#99AABB', size:1.1 },
    crapaud:{ name:'Crapaud', color:'#7A6A3A', size:0.4 }, fresaie:{ name:'Fresaie', color:'#E8D8B8', size:0.6 },
    chat_noir:{ name:'Chat noir', color:'#151515', size:0.5 }, renard:{ name:'Renard', color:'#DD6622', size:0.8 },
    ecureuil:{ name:'Écureuil', color:'#CC6633', size:0.4 }, cerf:{ name:'Cerf', color:'#AA7744', size:1.2 },
    biche:{ name:'Biche', color:'#BB8855', size:1.0 }, vache:{ name:'Vache', color:'#EEE4D8', size:1.5 },
    mouton:{ name:'Mouton', color:'#EEEEDD', size:0.8 }, poule:{ name:'Poule', color:'#CC8844', size:0.4 },
    papillon:{ name:'Papillon', color:'#FF88CC', size:0.3 }, canard:{ name:'Canard', color:'#338844', size:0.5 },
    fourolle:{ name:'Fourolle', color:'#FFE890', size:0.6 }, goubelin:{ name:'Goubelin', color:'#5A7A3A', size:0.6 },
    chien:{ name:'Chien', color:'#121212', size:0.9 },
};
