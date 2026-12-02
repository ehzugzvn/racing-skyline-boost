// Boost energy: pads + gates refill, Shift spends, clean lines trickle-charge.
const boost = { energy: 55, active: false, padFlash: 0, gateFlash: 0, padsHit: 0 };
function resetBoost() { Object.assign(boost, { energy: 55, active: false, padFlash: 0, gateFlash: 0, padsHit: 0 }); }
function updateBoost(dt, input) {
  const seg = findSegment(player.z + PLAYER_Z);
  boost.padFlash = Math.max(0, boost.padFlash - dt * 2);
  boost.gateFlash = Math.max(0, boost.gateFlash - dt * 2);
  if (seg.pad !== 0 && Math.abs(player.x - seg.pad * 0.62) < 0.42 && player.speed > 1000) {
    if (boost.padFlash <= 0) { boost.padsHit++; AudioSys.pad(); }
    boost.energy = Math.min(100, boost.energy + 46 * dt * 3);
    boost.padFlash = 0.5;
  }
  if (seg.gate !== 0 && Math.sign(player.x || seg.gate) === seg.gate && boost.gateFlash <= 0) {
    boost.energy = Math.min(100, boost.energy + 30);
    boost.gateFlash = 1.2;
    AudioSys.chime();
  }
  if (Math.abs(player.x) < 0.9 && player.speed > MAX_SPEED * 0.6)
    boost.energy = Math.min(100, boost.energy + 2.2 * dt); // clean-line trickle
  if (player.slipstream) boost.energy = Math.min(100, boost.energy + 6 * dt);
  boost.active = !!(input.boost && boost.energy > 0 && player.speed > 500);
  if (boost.active) boost.energy = Math.max(0, boost.energy - 30 * dt);
  return boost.active;
}
