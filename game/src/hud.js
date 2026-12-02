// HUD: big lap / position / speed / boost meter, cover, countdown, results.
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(13,32,58,0.78)';
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
}
function drawHUD(ctx, state) {
  const kmh = Math.round(player.speed / MAX_SPEED * 320);
  panel(ctx, 28, 26, 300, 128);
  ctx.fillStyle = COL.gold; ctx.font = '800 30px system-ui,sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('LAP', 52, 72); ctx.fillText('POS', 52, 130);
  ctx.fillStyle = '#fff'; ctx.font = '900 56px system-ui,sans-serif';
  ctx.fillText(Math.min(player.lap, TOTAL_LAPS) + '/' + TOTAL_LAPS, 140, 78);
  ctx.fillText(playerPosition() + '/12', 140, 136);
  panel(ctx, W - 328, 26, 300, 128);
  ctx.textAlign = 'right'; ctx.fillStyle = COL.gold; ctx.font = '800 26px system-ui,sans-serif';
  ctx.fillText('TIME', W - 210, 68); ctx.fillText('BEST', W - 210, 122);
  ctx.fillStyle = '#fff'; ctx.font = '900 44px system-ui,sans-serif';
  ctx.fillText(fmtTime(player.totalTime), W - 52, 72);
  ctx.fillText(fmtTime(player.bestLap), W - 52, 126);
  // speed + boost, bottom right
  panel(ctx, W - 368, H - 176, 340, 148);
  ctx.textAlign = 'right'; ctx.fillStyle = boost.active ? COL.gold : '#fff';
  ctx.font = '900 84px system-ui,sans-serif';
  ctx.fillText(String(kmh), W - 130, H - 92);
  ctx.font = '800 30px system-ui,sans-serif'; ctx.fillStyle = COL.gold;
  ctx.fillText('km/h', W - 52, H - 92);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.roundRect(W - 340, H - 72, 284, 22, 11); ctx.fill();
  ctx.fillStyle = boost.energy > 25 ? COL.pad : COL.gate;
  ctx.beginPath(); ctx.roundRect(W - 340, H - 72, 284 * boost.energy / 100, 22, 11); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '800 20px system-ui,sans-serif';
  ctx.fillText(boost.active ? 'BOOST!' : 'BOOST  [SHIFT]', W - 340, H - 150);
  // race progress dots, bottom left
  panel(ctx, 28, H - 120, 400, 92);
  ctx.fillStyle = COL.gold; ctx.font = '800 22px system-ui,sans-serif';
  ctx.fillText('RACE PROGRESS', 52, H - 82);
  const total = TOTAL_LAPS * trackLength;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(52, H - 48); ctx.lineTo(404, H - 48); ctx.stroke();
  for (const r of rivals) {
    const p = clamp(raceProgress(Math.min(r.lap, TOTAL_LAPS), r.z) / total, 0, 1);
    ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(52 + p * 352, H - 48, 7, 0, 7); ctx.fill();
  }
  const mp = clamp(raceProgress(Math.min(player.lap, TOTAL_LAPS), player.z) / total, 0, 1);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = COL.accent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(52 + mp * 352, H - 48, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '800 18px system-ui,sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('YOU', 52 + mp * 352, H - 14);
  if (player.slipstream && state === 'race') {
    ctx.fillStyle = COL.pad; ctx.font = '900 34px system-ui,sans-serif';
    ctx.fillText('SLIPSTREAM +', W / 2, 210);
  }
  if (boost.padFlash > 0.25) {
    ctx.fillStyle = COL.padGlow; ctx.font = '900 34px system-ui,sans-serif';
    ctx.fillText('BOOST PAD!', W / 2, 256);
  }
}
function drawCover(ctx) {
  ctx.fillStyle = 'rgba(10,24,48,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff'; ctx.font = '900 104px system-ui,sans-serif';
  ctx.fillText('SKYLINE BOOST', W / 2, 250);
  ctx.fillStyle = COL.gold; ctx.font = '800 34px system-ui,sans-serif';
  ctx.fillText('Hover racing above the clouds — pads, gates & slipstreams', W / 2, 308);
  panel(ctx, W / 2 - 430, 350, 860, 300);
  ctx.fillStyle = '#fff'; ctx.font = '600 30px system-ui,sans-serif';
  const lines = [
    '▲ / W  thrust        ▼ / S  brake        ◀ ▶ / A D  steer',
    'SHIFT  spend boost energy   •   P pause   •   R restart',
    'Hit gold BOOST PADS and pass gates on the open side to refill.',
    'Tuck behind rivals for SLIPSTREAM charge. 3 laps, 12 craft.',
    'Fork signs mark route choices — high line is faster, low line is safer.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 412 + i * 48));
  ctx.fillStyle = COL.accent; ctx.font = '900 44px system-ui,sans-serif';
  ctx.fillText('PRESS ENTER TO RACE', W / 2, 730);
}
function drawCountdown(ctx, n) {
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.font = '900 190px system-ui,sans-serif';
  ctx.fillText(n > 0 ? String(n) : 'GO!', W / 2, 430);
}
function drawResults(ctx) {
  ctx.fillStyle = 'rgba(10,24,48,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.fillStyle = COL.gold;
  ctx.font = '900 84px system-ui,sans-serif';
  ctx.fillText('FINISH — ' + player.finishPos + (player.finishPos === 1 ? 'st' : player.finishPos === 2 ? 'nd' : player.finishPos === 3 ? 'rd' : 'th') + ' of 12', W / 2, 220);
  panel(ctx, W / 2 - 380, 270, 760, 340);
  ctx.fillStyle = '#fff'; ctx.font = '700 36px system-ui,sans-serif';
  const rows = [
    'Total time   ' + fmtTime(player.totalTime),
    'Best lap     ' + fmtTime(player.bestLap),
    'Top speed    ' + Math.round(player.topSpeed / MAX_SPEED * 320) + ' km/h',
    'Boost pads   ' + boost.padsHit,
  ];
  rows.forEach((r, i) => ctx.fillText(r, W / 2, 352 + i * 62));
  ctx.fillStyle = COL.accent; ctx.font = '900 42px system-ui,sans-serif';
  ctx.fillText('PRESS R TO RACE AGAIN', W / 2, 700);
}
