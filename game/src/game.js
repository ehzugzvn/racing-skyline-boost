// Game loop, input, race states, demo staging for screenshots.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
buildTrack(); resetPlayer(); resetRivals(); resetBoost();
let state = 'cover'; // cover | countdown | race | paused | results
let countdownT = 0, lastCount = 4, skyOffset = 0, hillOffset = 0, demo = false;
const input = { up: false, down: false, left: false, right: false, boost: false };
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'boost', ShiftRight: 'boost' };
function startRace() {
  resetPlayer(); resetRivals(); resetBoost();
  state = 'countdown'; countdownT = 3.6; lastCount = 4;
}
function finishRace() {
  player.finished = true;
  player.finishPos = playerPosition();
  state = 'results';
  AudioSys.chime();
}
addEventListener('keydown', e => {
  AudioSys.init();
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === 'Enter' && (state === 'cover' || state === 'results')) startRace();
  if (e.code === 'KeyR' && state !== 'cover') startRace();
  if (e.code === 'KeyP') {
    if (state === 'race') state = 'paused';
    else if (state === 'paused') state = 'race';
  }
});
addEventListener('keyup', e => { if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false; });
canvas.addEventListener('pointerdown', () => {
  AudioSys.init();
  if (state === 'cover' || state === 'results') startRace();
});
// demo staging: #demo mid-race boost, #fork near a fork sign, #end results
function stageDemo(kind) {
  demo = true;
  resetPlayer(); resetRivals(); resetBoost();
  state = 'race';
  player.lap = 2; player.totalTime = 96.4; player.bestLap = 65.2; player.lapTime = 31.2;
  player.speed = MAX_SPEED * 1.18; boost.energy = 72;
  if (kind === 'demo') { player.z = SEG_LEN * 238; player.x = 0.25; input.up = true; input.boost = true; }
  if (kind === 'fork') { player.z = SEG_LEN * 272; player.x = -0.2; input.up = true; }
  if (kind === 'sky') { player.z = SEG_LEN * 120; player.x = 0.1; input.up = true; input.boost = true; }
  rivals.forEach((r, i) => {
    r.z = (player.z + (i + 2) * SEG_LEN * 8 + trackLength) % trackLength;
    r.offset = (i % 3 - 1) * 0.5;
    r.lap = 2; r.speed = MAX_SPEED * r.pace;
  });
  if (kind === 'end') {
    player.lap = TOTAL_LAPS; player.totalTime = 214.6; player.bestLap = 68.4;
    player.topSpeed = BOOST_SPEED * 0.97; boost.padsHit = 9; player.finishPos = 3;
    player.finished = true; state = 'results'; input.up = false; input.boost = false;
  }
}
if (location.hash === '#demo') stageDemo('demo');
else if (location.hash === '#fork') stageDemo('fork');
else if (location.hash === '#sky') stageDemo('sky');
else if (location.hash === '#end') stageDemo('end');
window.__game = player;
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (dt <= 0) dt = 0.016;
  let boosting = false;
  if (state === 'countdown') {
    countdownT -= dt;
    const n = Math.ceil(countdownT - 0.6);
    if (n !== lastCount && n >= 0) { lastCount = n; AudioSys.count(n === 0); }
    if (countdownT <= 0) state = 'race';
  } else if (state === 'race') {
    if (demo) { player.x = lerp(player.x, 0.1, dt * 1.6); boost.energy = Math.max(boost.energy, 60); }
    boosting = updateBoost(dt, input);
    updatePlayer(dt, input, boosting);
    updateRivals(dt);
    skyOffset += player.speed * dt * 0.0022 * (1 + Math.abs(findSegment(player.z).curve) * 0.2);
    hillOffset += player.speed * dt * 0.0011;
    AudioSys.update(player.speed / BOOST_SPEED, boosting);
  } else if (state === 'cover') {
    player.z = (player.z + MAX_SPEED * 0.32 * dt) % trackLength;
    player.speed = MAX_SPEED * 0.32;
    updateRivals(dt);
    skyOffset += dt * 14; hillOffset += dt * 7;
  }
  render(ctx, player.z, skyOffset, hillOffset, boosting);
  if (state === 'cover') drawCover(ctx);
  else {
    drawHUD(ctx, state);
    if (state === 'countdown') drawCountdown(ctx, Math.max(0, Math.ceil(countdownT - 0.6)));
    if (state === 'paused') {
      ctx.fillStyle = 'rgba(10,24,48,0.5)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.font = '900 90px system-ui,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, 420);
    }
    if (state === 'results') drawResults(ctx);
  }
}
requestAnimationFrame(frame);
