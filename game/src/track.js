// Sky circuit construction: segments, curves, hills, boost pads, gates, forks.
const segments = [];
let trackLength = 0;
function lastY() { return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y; }
function addSegment(curve, y) {
  const n = segments.length;
  segments.push({
    index: n, curve,
    p1: { world: { y: lastY(), z: n * SEG_LEN }, camera: {}, screen: {} },
    p2: { world: { y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
    sprites: [], rivals: [], pad: 0, gate: 0, fork: 0, fog: 0, clip: 0,
    color: Math.floor(n / RUMBLE) % 2,
  });
}
function addRoad(enter, hold, leave, curve, y) {
  const startY = lastY(), endY = startY + (y || 0) * SEG_LEN, total = enter + hold + leave;
  for (let n = 0; n < enter; n++) addSegment(curve * (n / enter), lerp(startY, endY, n / total));
  for (let n = 0; n < hold; n++) addSegment(curve, lerp(startY, endY, (enter + n) / total));
  for (let n = 0; n < leave; n++) addSegment(curve * (1 - n / leave), lerp(startY, endY, (enter + hold + n) / total));
}
function addSprite(segIdx, kind, offset) {
  if (segments[segIdx]) segments[segIdx].sprites.push({ kind, offset });
}
function buildTrack() {
  segments.length = 0;
  addRoad(30, 30, 30, 0, 0);          // start straight
  addRoad(35, 35, 35, 2.2, 14);       // climb right
  addRoad(30, 30, 30, -3.4, -8);      // sweep left down
  addRoad(25, 25, 25, 0, 22);         // sky ramp climb
  addRoad(40, 40, 40, 4.2, -16);      // fast right descent
  addRoad(30, 30, 30, -2.0, 6);
  addRoad(28, 28, 28, 5.2, 0);        // hairpin-ish right
  addRoad(35, 35, 35, -4.6, 18);      // climb left
  addRoad(30, 30, 30, 0, -24);        // dive
  addRoad(38, 38, 38, 3.0, 10);
  addRoad(30, 30, 30, -5.4, -6);      // hard left
  addRoad(45, 45, 45, 1.6, 4);        // home sweep
  // flatten the seam so the loop closes smoothly
  const dy = segments[segments.length - 1].p2.world.y;
  for (let i = 0; i < segments.length; i++) {
    const t = i / segments.length;
    segments[i].p1.world.y -= dy * t;
    segments[i].p2.world.y -= dy * ((i + 1) / segments.length);
  }
  trackLength = segments.length * SEG_LEN;
  // boost pads: glowing strips, alternating lanes
  for (let i = 60; i < segments.length - 20; i += 55) {
    segments[i].pad = (Math.floor(i / 55) % 3) - 1; // -1,0,1 lane
    segments[i + 1].pad = segments[i].pad;
  }
  // energy gates: pass through the open side for a refill
  for (let i = 150; i < segments.length - 20; i += 170) segments[i].gate = (i / 170) % 2 ? 1 : -1;
  // fork signs before the two big route choices
  segments[300].fork = 1; segments[640].fork = -1;
  // scenery: floating islands, pylons, cloud puffs, rings
  for (let i = 8; i < segments.length; i += 4) {
    const r = Math.sin(i * 12.9898) * 43758.5453, f = r - Math.floor(r);
    if (i % 16 === 0) addSprite(i, 'pylon', -1.7);
    if (i % 16 === 8) addSprite(i, 'pylon', 1.7);
    if (f < 0.30) addSprite(i, 'island', f < 0.15 ? -3.4 - f * 4 : 3.4 + f * 4);
    else if (f < 0.55) addSprite(i, 'cloud', f < 0.42 ? -2.6 : 2.6);
    if (i % 90 === 45) addSprite(i, 'ring', 0);
  }
  addSprite(2, 'arch', 0);
}
function findSegment(z) {
  return segments[Math.floor(z / SEG_LEN) % segments.length];
}
