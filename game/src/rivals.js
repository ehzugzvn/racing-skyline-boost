// Rival hover craft: pace spread, lane wander, rubber-band-lite, ranking.
const rivals = [];
function resetRivals() {
  rivals.length = 0;
  RIVAL_DEFS.forEach((d, i) => {
    rivals.push({
      name: d.name, color: d.color,
      z: (i + 1) * SEG_LEN * 14, offset: (i % 3 - 1) * 0.55,
      speed: 0, pace: 0.86 + (i / RIVAL_DEFS.length) * 0.16,
      wobble: Math.random() * 6.28, lap: 1, finished: false,
    });
  });
}
function updateRivals(dt) {
  for (const seg of segments) seg.rivals.length = 0;
  for (const r of rivals) {
    const seg = findSegment(r.z);
    const curveSlow = 1 - Math.min(0.34, Math.abs(seg.curve) * 0.045);
    const target = MAX_SPEED * r.pace * curveSlow;
    r.speed += clamp(target - r.speed, -ACCEL * dt, ACCEL * 0.7 * dt);
    r.wobble += dt * 0.7;
    r.offset = clamp(r.offset + Math.sin(r.wobble) * dt * 0.16 - seg.curve * dt * 0.012, -0.8, 0.8);
    const oldZ = r.z;
    r.z = (r.z + r.speed * dt) % trackLength;
    if (r.z < oldZ - trackLength / 2) { r.lap++; if (r.lap > TOTAL_LAPS) r.finished = true; }
    findSegment(r.z).rivals.push(r);
  }
}
function raceProgress(lap, z) { return (lap - 1) * trackLength + z; }
function playerPosition() {
  const mine = raceProgress(Math.min(player.lap, TOTAL_LAPS), player.z);
  let pos = 1;
  for (const r of rivals) if (raceProgress(Math.min(r.lap, TOTAL_LAPS), r.z) > mine) pos++;
  return pos;
}
