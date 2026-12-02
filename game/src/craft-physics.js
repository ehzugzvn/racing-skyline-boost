// Hover-craft handling: thrust, drift-out on curves, off-track drag, collisions.
const player = {
  x: 0, z: 0, speed: 0, steerVis: 0, lap: 1, lapTime: 0, bestLap: null,
  totalTime: 0, topSpeed: 0, overtakes: 0, finished: false, finishPos: 0,
  shake: 0, slipstream: 0,
};
function resetPlayer() {
  Object.assign(player, { x: 0, z: 0, speed: 0, steerVis: 0, lap: 1, lapTime: 0,
    bestLap: null, totalTime: 0, topSpeed: 0, overtakes: 0, finished: false,
    finishPos: 0, shake: 0, slipstream: 0 });
}
function updatePlayer(dt, input, boosting) {
  const seg = findSegment(player.z + PLAYER_Z);
  const speedPct = player.speed / BOOST_SPEED;
  const dx = dt * 2.1 * speedPct;
  const startZ = player.z;
  player.steerVis = lerp(player.steerVis, (input.left ? -1 : 0) + (input.right ? 1 : 0), dt * 9);
  if (input.left) player.x -= dx;
  if (input.right) player.x += dx;
  player.x -= dx * speedPct * seg.curve * CENTRIFUGAL;
  const cap = boosting ? BOOST_SPEED : MAX_SPEED;
  if (input.up) player.speed += ACCEL * dt * (boosting ? 1.7 : 1);
  else player.speed += DECEL * dt;
  if (input.down) player.speed += BRAKE * dt;
  if (player.slipstream > 0 && !boosting) player.speed += ACCEL * 0.55 * dt;
  if (Math.abs(player.x) > 1) {
    if (player.speed > MAX_SPEED / 3.4) player.speed += OFFROAD_DECEL * dt;
    player.shake = Math.min(1, player.shake + dt * 6);
  } else player.shake = Math.max(0, player.shake - dt * 4);
  // rival collision: scrub speed, nudge aside
  for (const r of seg.rivals) {
    if (player.speed > r.speed && overlap(player.x, 0.62, r.offset, 0.62, 0.9)) {
      player.speed = r.speed * 0.92;
      player.x += (player.x < r.offset ? -1 : 1) * dt * 1.4;
      player.shake = 1;
      AudioSys.thud();
    }
  }
  // slipstream: tucked behind a rival in the same lane
  player.slipstream = 0;
  for (let i = 1; i <= 4; i++) {
    const ahead = segments[(seg.index + i) % segments.length];
    for (const r of ahead.rivals)
      if (Math.abs(r.offset - player.x) < 0.35 && player.speed > MAX_SPEED * 0.45) player.slipstream = 1;
  }
  player.x = clamp(player.x, -2.4, 2.4);
  player.speed = clamp(player.speed, 0, cap);
  player.z = (player.z + player.speed * dt) % trackLength;
  player.topSpeed = Math.max(player.topSpeed, player.speed);
  // lap crossing
  if (player.z < startZ - trackLength / 2) {
    if (player.lapTime > 5) {
      if (!player.bestLap || player.lapTime < player.bestLap) player.bestLap = player.lapTime;
    }
    player.lapTime = 0;
    player.lap++;
    if (player.lap > TOTAL_LAPS && !player.finished) finishRace();
    else AudioSys.chime();
  }
  player.lapTime += dt; player.totalTime += dt;
}
