// Skyline Boost — shared constants and palette.
const W = 1280, H = 800;
const SEG_LEN = 200;            // world units per track segment
const RUMBLE = 3;               // segments per colour band
const DRAW_DIST = 110;          // segments drawn ahead
const CAM_H = 1150;             // camera height
const CAM_DEPTH = 0.84;         // projection depth
const ROAD_W = 2100;            // half-width of the sky track
const PLAYER_Z = CAM_H * CAM_DEPTH;
const MAX_SPEED = SEG_LEN * 62; // top cruise speed (world units/s)
const BOOST_SPEED = SEG_LEN * 84;
const ACCEL = MAX_SPEED / 4.2;
const BRAKE = -MAX_SPEED * 0.9;
const DECEL = -MAX_SPEED / 6;
const OFFROAD_DECEL = -MAX_SPEED / 1.1;
const CENTRIFUGAL = 0.31;
const TOTAL_LAPS = 3;
const COL = {
  skyTop: '#274b8f', skyMid: '#7fb2e0', skyLow: '#f6c98b', sun: '#fff3c4',
  cloud: '#ffffff', cloudShade: '#d9e6f5',
  trackA: '#46c2d4', trackB: '#1f7f96', edgeA: '#ffffff', edgeB: '#ff7a3c',
  lane: '#eafcff', under: '#175263',
  pad: '#ffd23e', padGlow: '#fff0a0', gate: '#ff5470',
  ink: '#10233f', paper: '#ffffff', accent: '#ff7a3c', gold: '#ffd23e',
};
const RIVAL_DEFS = [
  { name: 'VESK', color: '#8b5cf6' }, { name: 'MIRA', color: '#22b8a6' },
  { name: 'ORIN', color: '#f43f5e' }, { name: 'TALO', color: '#3b82f6' },
  { name: 'NIX',  color: '#84cc16' }, { name: 'HALO', color: '#eab308' },
  { name: 'RUE',  color: '#ec4899' }, { name: 'KODA', color: '#06b6d4' },
  { name: 'PIKE', color: '#f97316' }, { name: 'SORA', color: '#a3e635' },
  { name: 'ZEN',  color: '#e2e8f0' },
];
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function overlap(x1, w1, x2, w2, pct) {
  const h1 = w1 * (pct || 1) / 2, h2 = w2 * (pct || 1) / 2;
  return !(x1 + h1 < x2 - h2 || x1 - h1 > x2 + h2);
}
function fmtTime(t) {
  if (!isFinite(t) || t == null) return '--:--.-';
  const m = Math.floor(t / 60), s = t - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
}
