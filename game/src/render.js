// Pseudo-3D renderer: dawn sky, cloud sea, floating track, hover craft.
function project(p, camX, camY, camZ) {
  p.camera.x = (p.world.x || 0) - camX;
  p.camera.y = p.world.y - camY;
  p.camera.z = p.world.z - camZ;
  p.screen.scale = CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(W / 2 + p.screen.scale * p.camera.x * W / 2);
  p.screen.y = Math.round(H / 2 - p.screen.scale * p.camera.y * H / 2);
  p.screen.w = Math.round(p.screen.scale * ROAD_W * W / 2);
}
function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath(); ctx.fill();
}
function drawSky(ctx, skyOffset, hillOffset) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, COL.skyTop); g.addColorStop(0.55, COL.skyMid); g.addColorStop(1, COL.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun
  const sunX = W * 0.72 - skyOffset * 0.3, sunY = H * 0.34;
  const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  sg.addColorStop(0, 'rgba(255,243,196,0.95)'); sg.addColorStop(1, 'rgba(255,243,196,0)');
  ctx.fillStyle = sg; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = COL.sun; ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, 7); ctx.fill();
  // distant floating islands silhouettes
  ctx.fillStyle = 'rgba(39,75,143,0.55)';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 340 - hillOffset * 0.6) % (W + 420) + W + 420) % (W + 420) - 210;
    const y = 300 + (i % 3) * 46, w = 190 + (i % 4) * 40;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 6, y + 58);
    ctx.lineTo(x - w / 6, y + 58); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - w / 2, y - 12, w, 12);
  }
  // cloud sea below horizon
  const cg = ctx.createLinearGradient(0, H * 0.52, 0, H);
  cg.addColorStop(0, '#fdf3e0'); cg.addColorStop(1, COL.cloudShade);
  ctx.fillStyle = cg; ctx.fillRect(0, H * 0.52, W, H * 0.48);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 - skyOffset * 1.4) % (W + 300) + W + 300) % (W + 300) - 150;
    const y = H * 0.56 + (i % 6) * 52, r = 46 + (i % 5) * 22;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.42, 0, 0, 7); ctx.fill();
  }
}
function drawCraft(ctx, cx, cy, scale, color, name, isPlayer, boosting) {
  const w = 300 * scale, h = 118 * scale;
  if (w < 4) return;
  // shadow / hover glow
  ctx.fillStyle = 'rgba(10,30,50,0.35)';
  ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.42, w * 0.52, h * 0.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = boosting ? 'rgba(255,210,62,0.55)' : 'rgba(120,220,255,0.4)';
  ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.34, w * 0.44, h * 0.16, 0, 0, 7); ctx.fill();
  // boost flames
  if (boosting) {
    ctx.fillStyle = '#ffb03a';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * w * 0.3 - w * 0.07, cy + h * 0.28);
      ctx.lineTo(cx + s * w * 0.3 + w * 0.07, cy + h * 0.28);
      ctx.lineTo(cx + s * w * 0.3, cy + h * (0.95 + Math.random() * 0.3));
      ctx.closePath(); ctx.fill();
    }
  }
  // hull
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, cy + h * 0.3);
  ctx.quadraticCurveTo(cx - w * 0.52, cy - h * 0.18, cx - w * 0.3, cy - h * 0.22);
  ctx.lineTo(cx + w * 0.3, cy - h * 0.22);
  ctx.quadraticCurveTo(cx + w * 0.52, cy - h * 0.18, cx + w * 0.5, cy + h * 0.3);
  ctx.quadraticCurveTo(cx, cy + h * 0.48, cx - w * 0.5, cy + h * 0.3);
  ctx.fill();
  // canopy
  ctx.fillStyle = '#16324f';
  ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.24, w * 0.21, h * 0.3, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = 'rgba(190,235,255,0.85)';
  ctx.beginPath(); ctx.ellipse(cx - w * 0.06, cy - h * 0.34, w * 0.09, h * 0.14, -0.4, 0, 7); ctx.fill();
  // side pods + light bar
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(cx - w * 0.5, cy + h * 0.05, w * 0.14, h * 0.24);
  ctx.fillRect(cx + w * 0.36, cy + h * 0.05, w * 0.14, h * 0.24);
  ctx.fillStyle = boosting ? COL.pad : '#ff5470';
  ctx.fillRect(cx - w * 0.34, cy + h * 0.16, w * 0.68, Math.max(2, h * 0.09));
  if (name && w > 90) {
    ctx.fillStyle = 'rgba(13,32,58,0.85)';
    const tw = ctx.measureText(name).width + 90 * scale;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - h * 0.98, tw, 30 * scale + 8, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.max(11, 24 * scale) + 'px system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.fillText(name, cx, cy - h * 0.98 + 24 * scale + 4);
  }
}
function drawSprite(ctx, kind, x, y, scale) {
  if (kind === 'pylon') {
    const h = 560 * scale, w = 26 * scale;
    if (h < 3) return;
    ctx.fillStyle = '#e8f2fa'; ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = COL.accent; ctx.fillRect(x - w / 2, y - h, w, h * 0.16);
    ctx.fillStyle = COL.pad; ctx.beginPath(); ctx.arc(x, y - h - 8 * scale, Math.max(2, 16 * scale), 0, 7); ctx.fill();
  } else if (kind === 'island') {
    const w = 900 * scale; if (w < 8) return;
    ctx.fillStyle = '#3f7d5a';
    ctx.beginPath(); ctx.ellipse(x, y - 60 * scale, w / 2, 70 * scale, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a5c42';
    ctx.beginPath(); ctx.moveTo(x - w / 2, y - 40 * scale); ctx.lineTo(x + w / 2, y - 40 * scale);
    ctx.lineTo(x, y + 330 * scale); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c5f43';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(x + i * w * 0.17, y - 130 * scale, 60 * scale, 0, 7); ctx.fill();
    }
  } else if (kind === 'cloud') {
    const w = 700 * scale; if (w < 8) return;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.13, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - w * 0.2, y - w * 0.05, w * 0.3, w * 0.11, 0, 0, 7); ctx.fill();
  } else if (kind === 'ring') {
    const r = 620 * scale; if (r < 6) return;
    ctx.strokeStyle = 'rgba(255,210,62,0.9)'; ctx.lineWidth = Math.max(2, 26 * scale);
    ctx.beginPath(); ctx.arc(x, y - r * 0.72, r, 0, 7); ctx.stroke();
  } else if (kind === 'arch') {
    const w = 1500 * scale, h = 620 * scale; if (w < 10) return;
    ctx.fillStyle = '#e8f2fa';
    ctx.fillRect(x - w / 2, y - h, 40 * scale, h); ctx.fillRect(x + w / 2 - 40 * scale, y - h, 40 * scale, h);
    ctx.fillStyle = COL.accent; ctx.fillRect(x - w / 2, y - h, w, 120 * scale);
    if (w > 260) {
      ctx.fillStyle = '#fff'; ctx.font = '900 ' + 74 * scale + 'px system-ui,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('★ SKYLINE BOOST ★', x, y - h + 88 * scale);
    }
  }
}
function render(ctx, position, skyOffset, hillOffset, boosting) {
  const base = findSegment(position);
  const basePct = (position % SEG_LEN) / SEG_LEN;
  const playerSeg = findSegment(position + PLAYER_Z);
  const playerPct = ((position + PLAYER_Z) % SEG_LEN) / SEG_LEN;
  const playerY = lerp(playerSeg.p1.world.y, playerSeg.p2.world.y, playerPct);
  drawSky(ctx, skyOffset, hillOffset);
  let maxY = H, x = 0, dx = -(base.curve * basePct);
  for (let n = 0; n < DRAW_DIST; n++) {
    const seg = segments[(base.index + n) % segments.length];
    seg.looped = seg.index < base.index;
    seg.fog = Math.pow(n / DRAW_DIST, 2) * 0.75;
    seg.clip = maxY;
    const camZ = position - (seg.looped ? trackLength : 0);
    project(seg.p1, player.x * ROAD_W - x, playerY + CAM_H, camZ);
    project(seg.p2, player.x * ROAD_W - x - dx, playerY + CAM_H, camZ);
    x += dx; dx += seg.curve;
    if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) continue;
    const c = seg.color;
    // track underside + deck
    poly(ctx, seg.p1.screen.x - seg.p1.screen.w * 1.12, seg.p1.screen.y + seg.p1.screen.w * 0.05,
      seg.p1.screen.x + seg.p1.screen.w * 1.12, seg.p1.screen.y + seg.p1.screen.w * 0.05,
      seg.p2.screen.x + seg.p2.screen.w * 1.12, seg.p2.screen.y + seg.p2.screen.w * 0.05,
      seg.p2.screen.x - seg.p2.screen.w * 1.12, seg.p2.screen.y + seg.p2.screen.w * 0.05, COL.under);
    poly(ctx, seg.p1.screen.x - seg.p1.screen.w, seg.p1.screen.y,
      seg.p1.screen.x + seg.p1.screen.w, seg.p1.screen.y,
      seg.p2.screen.x + seg.p2.screen.w, seg.p2.screen.y,
      seg.p2.screen.x - seg.p2.screen.w, seg.p2.screen.y, c ? COL.trackA : COL.trackB);
    // edges
    const ew1 = seg.p1.screen.w * 0.07, ew2 = seg.p2.screen.w * 0.07;
    poly(ctx, seg.p1.screen.x - seg.p1.screen.w, seg.p1.screen.y, seg.p1.screen.x - seg.p1.screen.w + ew1, seg.p1.screen.y,
      seg.p2.screen.x - seg.p2.screen.w + ew2, seg.p2.screen.y, seg.p2.screen.x - seg.p2.screen.w, seg.p2.screen.y, c ? COL.edgeA : COL.edgeB);
    poly(ctx, seg.p1.screen.x + seg.p1.screen.w - ew1, seg.p1.screen.y, seg.p1.screen.x + seg.p1.screen.w, seg.p1.screen.y,
      seg.p2.screen.x + seg.p2.screen.w, seg.p2.screen.y, seg.p2.screen.x + seg.p2.screen.w - ew2, seg.p2.screen.y, c ? COL.edgeA : COL.edgeB);
    // lane lines
    if (c) for (const lane of [-0.34, 0.34]) {
      const lw1 = seg.p1.screen.w * 0.016, lw2 = seg.p2.screen.w * 0.016;
      poly(ctx, seg.p1.screen.x + lane * seg.p1.screen.w - lw1, seg.p1.screen.y,
        seg.p1.screen.x + lane * seg.p1.screen.w + lw1, seg.p1.screen.y,
        seg.p2.screen.x + lane * seg.p2.screen.w + lw2, seg.p2.screen.y,
        seg.p2.screen.x + lane * seg.p2.screen.w - lw2, seg.p2.screen.y, COL.lane);
    }
    // boost pad strip
    if (seg.pad !== 0) {
      const px1 = seg.p1.screen.x + seg.pad * 0.62 * seg.p1.screen.w;
      const px2 = seg.p2.screen.x + seg.pad * 0.62 * seg.p2.screen.w;
      poly(ctx, px1 - seg.p1.screen.w * 0.3, seg.p1.screen.y, px1 + seg.p1.screen.w * 0.3, seg.p1.screen.y,
        px2 + seg.p2.screen.w * 0.3, seg.p2.screen.y, px2 - seg.p2.screen.w * 0.3, seg.p2.screen.y, COL.pad);
    }
    // start/finish chequers
    if (seg.index < 3) {
      for (let i = 0; i < 8; i++) {
        const fx1 = seg.p1.screen.x - seg.p1.screen.w + (i / 8) * 2 * seg.p1.screen.w;
        const fx2 = seg.p2.screen.x - seg.p2.screen.w + (i / 8) * 2 * seg.p2.screen.w;
        poly(ctx, fx1, seg.p1.screen.y, fx1 + seg.p1.screen.w / 4, seg.p1.screen.y,
          fx2 + seg.p2.screen.w / 4, seg.p2.screen.y, fx2, seg.p2.screen.y,
          (i + seg.index) % 2 ? '#10233f' : '#ffffff');
      }
    }
    if (seg.fog > 0.02) {
      ctx.fillStyle = 'rgba(246,220,180,' + seg.fog.toFixed(3) + ')';
      ctx.fillRect(0, seg.p2.screen.y, W, seg.p1.screen.y - seg.p2.screen.y);
    }
    maxY = seg.p1.screen.y;
  }
  // sprites + rivals back-to-front
  for (let n = DRAW_DIST - 1; n > 0; n--) {
    const seg = segments[(base.index + n) % segments.length];
    for (const spr of seg.sprites) {
      const scale = seg.p1.screen.scale;
      const sx = seg.p1.screen.x + scale * spr.offset * ROAD_W * W / 2;
      const sy = seg.p1.screen.y;
      if (sy > seg.clip + 4 && spr.kind !== 'arch') continue;
      drawSprite(ctx, spr.kind, sx, sy, seg.p1.screen.w / 620);
    }
    if (seg.gate !== 0) {
      const scale = seg.p1.screen.scale, sx = seg.p1.screen.x, sy = seg.p1.screen.y;
      const gw = seg.p1.screen.w, gh = seg.p1.screen.w * 0.55;
      ctx.fillStyle = 'rgba(255,84,112,0.85)';
      const blockedX = seg.gate > 0 ? sx - gw : sx;
      ctx.fillRect(blockedX, sy - gh, gw, gh * 0.12);
      ctx.fillRect(seg.gate > 0 ? sx - gw : sx + gw - 8, sy - gh, 8, gh);
      ctx.fillStyle = COL.pad;
      ctx.font = '900 ' + Math.max(10, seg.p1.screen.w * 0.09) + 'px system-ui,sans-serif'; ctx.textAlign = 'center';
      if (gw > 60) ctx.fillText(seg.gate > 0 ? 'GATE ▶' : '◀ GATE', sx + seg.gate * gw * 0.5, sy - gh - 10);
    }
    if (seg.fork !== 0 && seg.p1.screen.w > 50) {
      const sx = seg.p1.screen.x + seg.fork * seg.p1.screen.w * 1.25, sy = seg.p1.screen.y;
      const s = seg.p1.screen.w / 620;
      ctx.fillStyle = '#e8f2fa'; ctx.fillRect(sx - 4, sy - 260 * s, 8, 260 * s);
      ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.roundRect(sx - 130 * s, sy - 400 * s, 260 * s, 140 * s, 12 * s); ctx.fill();
      ctx.fillStyle = COL.gold; ctx.font = '900 ' + 52 * s + 'px system-ui,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(seg.fork > 0 ? 'HIGH ▶' : '◀ LOW', sx, sy - 330 * s);
      ctx.fillStyle = '#fff'; ctx.font = '700 ' + 36 * s + 'px system-ui,sans-serif';
      ctx.fillText(seg.fork > 0 ? 'fast + pads' : 'safe + gates', sx, sy - 282 * s);
    }
    for (const r of seg.rivals) {
      const scale = seg.p1.screen.scale;
      const sx = seg.p1.screen.x + scale * r.offset * ROAD_W * W / 2;
      const sy = seg.p1.screen.y;
      if (sy > seg.clip + 30) continue;
      drawCraft(ctx, sx, sy - seg.p1.screen.w * 0.05, seg.p1.screen.w / 720, r.color, r.name, false, false);
    }
  }
  // player craft
  const bounce = Math.sin(performance.now() / 90) * (player.speed / BOOST_SPEED) * 4;
  const shakeX = player.shake * (Math.random() - 0.5) * 10;
  ctx.save();
  ctx.translate(W / 2 + shakeX, H - 148 + bounce);
  ctx.rotate(player.steerVis * 0.045);
  drawCraft(ctx, 0, 0, 1.05, '#ffffff', null, true, boosting);
  // orange stripe on player hull
  ctx.fillStyle = COL.accent; ctx.fillRect(-150, -34, 300, 16);
  ctx.restore();
  if (boosting) { // speed lines
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + performance.now() / 300;
      const r1 = 420 + Math.random() * 120;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1 * 0.62);
      ctx.lineTo(W / 2 + Math.cos(a) * (r1 + 90), H / 2 + Math.sin(a) * (r1 + 90) * 0.62);
      ctx.stroke();
    }
  }
}
