// Flat-vector characters v2 (Nikhil + Rahul): shaped faces, real hands, shading, expressions.
export const LOOK = {
  rahul: { skin: '#E0A57E', skinSh: '#C98B65', hair: '#2A1D15', hairHi: '#47332A', shirt: '#9CCBF5', shirtSh: '#7FB0DE', pants: '#2E3A57', pantsSh: '#232D45', shoe: '#4A3426', iris: '#5A3A22' },
  shop: { skin: '#B97A55', skinSh: '#9E6542', hair: '#1A120C', hairHi: '#33251B', shirt: '#E9645A', shirtSh: '#C94E45', pants: '#3A3530', pantsSh: '#2B2722', shoe: '#2A1D15', iris: '#3A2414' },
  cust: { skin: '#E8B48E', skinSh: '#CF9670', hair: '#4A2E1E', hairHi: '#6A4A35', shirt: '#F2C94C', shirtSh: '#D9AE34', pants: '#4E5C7A', pantsSh: '#3C4760', shoe: '#F2F2F2', iris: '#4A3020' },
  cust2: { skin: '#A9714C', skinSh: '#8E5A38', hair: '#140E0A', hairHi: '#2A1E16', shirt: '#7FD1AE', shirtSh: '#5FB591', pants: '#2E2E38', pantsSh: '#22222A', shoe: '#3A3A44', iris: '#2A1A10' },
  // the rishte wali aunty (four sarees, so a row of them can stand together), a lender in a suit, a delivery boy
  aunty: { skin: '#D9A074', skinSh: '#BF8459', hair: '#241813', hairHi: '#55443B', shirt: '#1F7A6B', shirtSh: '#17604F', saree: '#D93A78', sareeSh: '#B32A60', trim: '#F2C14E', shoe: '#8A5A2E', iris: '#3A2414' },
  aunty2: { skin: '#C68C61', skinSh: '#AB7248', hair: '#1C120E', hairHi: '#443329', shirt: '#E0A02E', shirtSh: '#BF8420', saree: '#3E6FD8', sareeSh: '#2F57B0', trim: '#F2C14E', shoe: '#8A5A2E', iris: '#3A2414' },
  aunty3: { skin: '#E5B088', skinSh: '#CB936A', hair: '#2B1D16', hairHi: '#5A473B', shirt: '#B23A5E', shirtSh: '#952C4C', saree: '#2FA36B', sareeSh: '#238354', trim: '#FFE08A', shoe: '#8A5A2E', iris: '#3A2414' },
  aunty4: { skin: '#B97F57', skinSh: '#9E6741', hair: '#17100C', hairHi: '#3E2E25', shirt: '#5B3A8E', shirtSh: '#482C74', saree: '#F08A3C', sareeSh: '#CF6E26', trim: '#FFE08A', shoe: '#8A5A2E', iris: '#3A2414' },
  lender: { skin: '#C58A62', skinSh: '#AA7048', hair: '#2A2422', hairHi: '#6E6660', shirt: '#34466F', shirtSh: '#283658', pants: '#2B3A5E', pantsSh: '#212D4A', shoe: '#1C1512', iris: '#3A2414', suit: '#A83246' },
  delivery: { skin: '#B07850', skinSh: '#955F3B', hair: '#17100C', hairHi: '#33251B', shirt: '#F0723A', shirtSh: '#D15A26', pants: '#3A3F52', pantsSh: '#2C3040', shoe: '#F2F2F2', iris: '#2E1C10', cap: '#D8422E' },
  nikhil: { skin: '#C98A5E', skinSh: '#AE7149', hair: '#17100B', hairHi: '#2E2118', jacket: '#1E1E24', jacketSh: '#141418', sleeve: '#EFE6D2', sleeveSh: '#D6CBB3', tee: '#7A8450', pants: '#6E6A55', pantsSh: '#57533F', shoe: '#F4F4F4', iris: '#3A2414' },
};
let g; const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180;
const fill = (c) => { g.fillStyle = c; g.fill(); };
const circ = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); fill(c); };
const ell = (x, y, rx, ry, c, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); fill(c); };
const limb = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const path = (f, c) => { g.beginPath(); f(); fill(c); };

// ── things people hold, always upright; (0,0) = the hand. `n` scales the money bag ──
const label = (t, x, y, size, c) => { g.fillStyle = c; g.font = `900 ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
const card = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); fill(c); };
const purse = (open) => { g.strokeStyle = '#6E3B1E'; g.lineWidth = 9; g.beginPath(); g.arc(0, 26, 34, Math.PI, TAU); g.stroke(); path(() => { g.moveTo(-62, open ? 36 : 26); g.lineTo(62, open ? 36 : 26); g.quadraticCurveTo(84, 120, 64, 134); g.lineTo(-64, 134); g.quadraticCurveTo(-84, 120, -62, open ? 36 : 26); }, '#8E4A24'); path(() => { g.moveTo(24, 30); g.lineTo(62, 30); g.quadraticCurveTo(84, 120, 64, 134); g.lineTo(34, 134); g.quadraticCurveTo(44, 90, 24, 30); }, '#743A1A'); if (!open) card(-62, 22, 124, 34, 10, '#A65A2E'); circ(0, 58, 11, '#F2C14E'); };
export const ITEMS = {
  box: () => { card(-52, -78, 104, 140, 8, '#F4F1E8'); card(-52, 44, 104, 18, 6, '#D6D0C0'); card(-26, -58, 52, 88, 9, '#1B2340'); card(-21, -52, 42, 76, 5, '#5B8DEF'); },
  slip: () => { card(-62, -58, 124, 76, 8, '#2BD47D'); label('DISCOUNT', 0, -30, 20, '#111114'); label('₹4,420', 0, -4, 25, '#111114'); },
  book: () => { card(-46, -84, 92, 112, 6, '#A33A32'); card(-40, -78, 86, 100, 4, '#F4F1E8'); card(-46, -84, 14, 112, 4, '#7E2A24'); label('TAX', 6, -50, 28, '#A33A32'); for (let i = 0; i < 3; i++) card(-22, -28 + i * 14, 56, 5, 2, '#B9B2A0'); },
  bag: (n = 1) => { g.scale(n, n); path(() => { g.moveTo(-16, 8); g.bezierCurveTo(-92, 50, -84, 150, 0, 150); g.bezierCurveTo(84, 150, 92, 50, 16, 8); }, '#C99A55'); path(() => { g.moveTo(10, 10); g.bezierCurveTo(92, 50, 84, 150, 0, 150); g.bezierCurveTo(50, 140, 60, 60, 10, 10); }, '#AD7F3F'); card(-22, -6, 44, 16, 8, '#7A5526'); label('₹', 0, 90, 60, '#4A3214'); },
  notes: (n = 4) => { for (let i = 0; i < n; i++) { card(-62 + (i % 2) * 5, -2 - i * 15, 118, 14, 3, i % 2 ? '#8FD6A9' : '#79C596'); card(-14 + (i % 2) * 5, -2 - i * 15, 24, 14, 0, '#F4F1E8'); } },
  calc: () => { card(-42, -84, 84, 120, 10, '#2B2E3A'); card(-32, -74, 64, 28, 4, '#BFE3C4'); for (let i = 0; i < 9; i++) card(-31 + (i % 3) * 23, -38 + Math.floor(i / 3) * 22, 16, 15, 3, i === 8 ? '#FF8A5B' : '#8C93A8'); },
  // pizza seen from above in its open box; n = slices missing (of 8)
  pizza: (n = 0) => { card(-104, -164, 208, 208, 10, '#C99A62'); card(-94, -154, 188, 188, 6, '#E6C794'); g.save(); g.translate(0, -60);
    for (let i = 0; i < 8; i++) { if (i < n) continue; const a = -Math.PI / 2 + i * Math.PI / 4; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 84, a, a + Math.PI / 4); g.closePath(); fill('#C97F35'); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 73, a, a + Math.PI / 4); g.closePath(); fill('#F6C445'); const m = a + Math.PI / 8; circ(Math.cos(m) * 50, Math.sin(m) * 50, 11, '#C8402F'); circ(Math.cos(m - 0.12) * 27, Math.sin(m - 0.12) * 27, 5, '#3E8E4B'); }
    g.strokeStyle = '#D99B3A'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; if (i > 0 && i < n) continue; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 84, Math.sin(a) * 84); g.stroke(); } g.restore(); },
  // the KFS as a kundli: a long scroll with the birth-chart square
  scroll: () => { card(-70, -190, 140, 250, 4, '#F6E3B4'); card(40, -190, 30, 250, 4, '#E6CC92'); for (const y of [-196, 54]) { card(-82, y, 164, 18, 9, '#A8452F'); circ(-84, y + 9, 11, '#F2C14E'); circ(84, y + 9, 11, '#F2C14E'); }
    label('KFS', 0, -158, 34, '#A8332A'); g.strokeStyle = '#A8332A'; g.lineWidth = 4; g.strokeRect(-48, -132, 96, 96); g.beginPath(); g.moveTo(-48, -132); g.lineTo(48, -36); g.moveTo(48, -132); g.lineTo(-48, -36); g.moveTo(0, -132); g.lineTo(48, -84); g.lineTo(0, -36); g.lineTo(-48, -84); g.closePath(); g.stroke(); for (let i = 0; i < 4; i++) card(-48, -18 + i * 16, i % 2 ? 66 : 92, 6, 3, '#B99A5E'); },
  // the "rishta" photo: a stack of notes in a gold frame
  frame: () => { card(-92, -150, 184, 150, 8, '#C9922E'); card(-84, -142, 168, 134, 5, '#F2C14E'); card(-74, -132, 148, 114, 3, '#FFF6E6'); for (let i = 0; i < 5; i++) { card(-48 + (i % 2) * 5, -46 - i * 13, 92, 12, 2, i % 2 ? '#8FD6A9' : '#5FB783'); card(-8 + (i % 2) * 5, -46 - i * 13, 16, 12, 0, '#F4F1E8'); } for (const [x, y] of [[-54, -112], [56, -112]]) path(() => { g.moveTo(x, y + 9); g.bezierCurveTo(x - 20, y - 6, x - 8, y - 16, x, y - 6); g.bezierCurveTo(x + 8, y - 16, x + 20, y - 6, x, y + 9); }, '#E0435A'); },
  handbag: () => { purse(); },
  'handbag-open': () => { card(-34, -46, 62, 86, 4, '#F4F1E8'); card(-34, -46, 62, 20, 4, '#A33A32'); label('RASEED', -3, -36, 12, '#FFFFFF'); for (let i = 0; i < 2; i++) card(-26, -16 + i * 12, 44, 5, 2, '#B9B2A0'); card(14, -28, 40, 70, 3, '#79C596'); purse(true); },
  suitcase: () => { for (const x of [-26, 26]) card(x - 4, 0, 8, 200, 4, '#B9C0C6'); card(-34, -8, 68, 18, 9, '#2B2E3A'); card(-92, 190, 184, 240, 22, '#F2A32C'); card(52, 190, 40, 240, 20, '#D3861A'); for (let i = 0; i < 3; i++) card(-58 + i * 48, 206, 8, 208, 4, '#D3861A'); card(-70, 250, 74, 48, 6, '#2EC4B6'); label('GOA', -33, 275, 26, '#FFFFFF'); for (const x of [-60, 60]) circ(x, 440, 14, '#2B2E3A'); },
  // the APR row lifted off the page
  apr: () => { card(-92, -84, 184, 90, 12, '#111114'); card(-84, -76, 168, 74, 8, '#FFE14D'); label('APR', 0, -37, 58, '#111114'); },
  cup: () => { path(() => { g.moveTo(-26, -40); g.lineTo(26, -40); g.lineTo(20, 24); g.lineTo(-20, 24); g.closePath(); }, '#F4F1E8'); ell(0, -40, 26, 8, '#9A5A2E'); g.strokeStyle = '#F4F1E8'; g.lineWidth = 8; g.beginPath(); g.arc(28, -10, 13, -1.4, 1.5); g.stroke(); },
};
// ── hands: at (x,y), pointing along angle a (radians, 0 = down) ──
function hand(x, y, a, kind, L) {
  const [item, size] = kind.split(':');
  if (ITEMS[item]) { g.save(); g.translate(x, y); ITEMS[item](size ? Number(size) : undefined); g.restore(); kind = 'fist'; }
  g.save(); g.translate(x, y); g.rotate(a);
  ell(0, 8, 17, 20, L.skin);                                   // palm
  if (kind === 'point') { limb([[2, 18], [4, 58]], 11, L.skin); for (let i = 0; i < 3; i++) ell(-10 + i * 7, 26, 6, 9, L.skinSh); }
  else if (kind === 'flat') { limb([[-7, 16], [-5, 56]], 12, L.skinSh); limb([[4, 16], [3, 60]], 13, L.skin); }
  else if (kind === 'fist') { for (let i = 0; i < 4; i++) ell(-12 + i * 8, 24, 6, 7, L.skinSh); }
  else if (kind === 'phone') { g.save(); g.rotate(-0.3); g.beginPath(); g.roundRect(-16, 4, 34, 60, 7); fill('#151826'); g.beginPath(); g.roundRect(-12, 9, 26, 50, 4); fill('#7FD8FF'); g.restore(); for (let i = 0; i < 3; i++) ell(13, 16 + i * 11, 6, 6, L.skin); }
  else { for (let i = 0; i < 4; i++) limb([[-12 + i * 8, 18], [-14 + i * 9.5, 40 + (i === 1 || i === 2 ? 4 : 0)]], 8.5, L.skin); }
  limb([[-14, 4], [-24, 22]], 10, L.skin);                     // thumb
  g.restore();
}
// ── arm: shoulder (sx,sy), shoulder angle a1, elbow bend a2 (deg; 0 = straight down, + = forward/out) ──
function arm(sx, sy, side, a1, a2, kind, sleeve, sleeveSh, L, cuff, bare) {
  const u = 118, f = 108, A = rad(a1) * side, B = A + rad(a2) * side;
  const ex = sx + Math.sin(A) * u, ey = sy + Math.cos(A) * u, hx = ex + Math.sin(B) * f, hy = ey + Math.cos(B) * f;
  circ(sx, sy - 4, 26, sleeve); if (bare) { limb([[sx, sy], [ex, ey], [hx, hy]], 30, L.skinSh); limb([[ex - 3, ey], [hx - 3, hy]], 25, L.skin); const mx = sx + (ex - sx) * 0.72, my = sy + (ey - sy) * 0.72; limb([[sx, sy], [mx, my]], 46, sleeveSh); limb([[sx, sy], [mx, my]], 40, sleeve); for (let i = 0; i < 3; i++) { const k = f - 26 + i * 9, bx = ex + Math.sin(B) * k, by = ey + Math.cos(B) * k, nx = Math.cos(B) * 16, ny = -Math.sin(B) * 16; limb([[bx - nx, by - ny], [bx + nx, by + ny]], 6, i === 1 ? '#C8323F' : '#F2C14E'); } }
  else { limb([[sx, sy], [ex, ey], [hx, hy]], 44, sleeveSh); limb([[sx, sy], [ex, ey]], 38, sleeve); limb([[ex, ey], [hx, hy]], 32, sleeve); }
  if (!bare) limb([[sx - 8 * side, sy + 6], [ex - 8 * side, ey]], 10, sleeveSh);
  if (cuff) limb([[ex + Math.sin(B) * (f - 14), ey + Math.cos(B) * (f - 14)], [hx, hy]], 36, cuff);
  hand(hx + Math.sin(B) * 10, hy + Math.cos(B) * 10, kind === 'flat' ? Math.PI - 0.1 * side : -B, kind, L); // flat = palms joined, fingers up
}
// ── head (origin = centre of the face) ──
const EXPR = {
  neutral: { brow: [0, 0], lid: 0, mouth: 'flat', pupil: 1 },
  happy: { brow: [-6, 4], lid: 0.15, mouth: 'smile', pupil: 1 },
  shock: { brow: [-18, 0], lid: -0.25, mouth: 'o', pupil: 0.7 },
  worry: { brow: [-10, 20], lid: 0.05, mouth: 'wobble', pupil: 1 },
  smug: { brow: [6, 10], lid: 0.4, mouth: 'smirk', pupil: 1 },
  point: { brow: [-6, 6], lid: 0.1, mouth: 'talk', pupil: 1 },
};
function eye(x, y, side, e, L, look, blink) {
  const w = 21, h = 15 * (1 - Math.max(0, e.lid * 0.6)) * (1 - blink);
  if (h < 2) { limb([[x - w, y], [x + w, y]], 4, '#2A1D15'); return; }
  ell(x, y, w, Math.max(h, 2) + (e.lid < 0 ? 4 : 0), '#FFFFFF');
  g.save(); g.beginPath(); g.ellipse(x, y, w, Math.max(h, 2) + (e.lid < 0 ? 4 : 0), 0, 0, TAU); g.clip();
  circ(x + look[0] * 7, y + look[1] * 5, 11.5, L.iris); circ(x + look[0] * 7, y + look[1] * 5, 6.5 * e.pupil, '#0D0A08'); circ(x + look[0] * 7 + 4, y + look[1] * 5 - 4, 3, '#FFFFFF');
  if (e.lid > 0) { g.beginPath(); g.rect(x - w, y - 30, 2 * w, 30 * e.lid + 6); fill(L.skinSh); }
  g.restore();
  g.strokeStyle = '#2A1D15'; g.lineWidth = 4.5; g.beginPath(); g.ellipse(x, y, w, Math.max(h, 2) + (e.lid < 0 ? 4 : 0), 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
}
export function head(ctx, who, x, y, s = 1, ex = 'neutral', o = {}) {
  g = ctx; const L = LOOK[who], N = who === 'nikhil', AU = who.startsWith('aunty'), lip = AU ? '#B22A48' : '#6B2A22', e = EXPR[ex] || EXPR.neutral, look = o.look || [0, 0], blink = o.blink || 0;
  g.save(); g.translate(x, y); g.rotate(rad(o.tilt || 0)); g.scale(s, s);
  // neck
  g.beginPath(); g.roundRect(-30, 70, 60, 70, 18); fill(L.skinSh);
  if (AU) { circ(0, -146, 46, L.hair); g.strokeStyle = L.hairHi; g.lineWidth = 4; for (const r of [18, 31]) { g.beginPath(); g.arc(0, -146, r, Math.PI * 1.1, Math.PI * 1.85); g.stroke(); } for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105); circ(Math.cos(a) * 50, -140 + Math.sin(a) * 50, 9, i % 2 ? '#FFFFFF' : '#FFF1D6'); } } // a bun with a gajra
  // back hair (Nikhil fade sides drawn later)
  if (!N) path(() => { g.ellipse(0, -30, 104, 100, 0, Math.PI, TAU); }, L.hair);
  // ears
  for (const sd of [-1, 1]) { ell(sd * 92, 0, 20, 28, L.skin); ell(sd * 94, 2, 9, 15, L.skinSh); }
  // face shape: wide cranium, soft jaw
  path(() => { g.moveTo(-92, -40); g.bezierCurveTo(-96, 40, -70, 100, 0, 112); g.bezierCurveTo(70, 100, 96, 40, 92, -40); g.bezierCurveTo(90, -120, -90, -120, -92, -40); }, L.skin);
  path(() => { g.moveTo(40, 96); g.bezierCurveTo(78, 70, 92, 30, 92, -20); g.bezierCurveTo(96, 40, 70, 100, 0, 112); g.bezierCurveTo(18, 110, 30, 104, 40, 96); }, L.skinSh);
  // beard (Nikhil): short jaw beard + moustache + chin patch
  if (N) { path(() => { g.moveTo(-90, -6); g.bezierCurveTo(-86, 70, -50, 112, 0, 116); g.bezierCurveTo(50, 112, 86, 70, 90, -6); g.bezierCurveTo(84, 40, 60, 66, 34, 72); g.quadraticCurveTo(0, 60, -34, 72); g.bezierCurveTo(-60, 66, -84, 40, -90, -6); }, '#2A1D15');
    path(() => { g.moveTo(-34, 50); g.quadraticCurveTo(0, 34, 34, 50); g.quadraticCurveTo(0, 46, -34, 50); }, '#2A1D15'); limb([[-30, 50], [30, 50]], 9, '#2A1D15'); }
  // cheeks
  g.globalAlpha = 0.18; ell(-55, 38, 18, 11, '#FF6F6F'); ell(55, 38, 18, 11, '#FF6F6F'); g.globalAlpha = 1;
  // eyes, brows
  eye(-38, 0, -1, e, L, look, blink); eye(38, 0, 1, e, L, look, blink);
  for (const sd of [-1, 1]) { const by = -34 + e.brow[0] * 0.6, tilt = e.brow[1] * (ex === 'smug' ? sd : 1); limb([[sd * 16, by - tilt * 0.3], [sd * 40, by - 6], [sd * 60, by + tilt * 0.6]], N ? 11 : 9, L.hair); }
  // nose
  path(() => { g.moveTo(-4, 6); g.quadraticCurveTo(-16, 36, -12, 42); g.quadraticCurveTo(0, 48, 14, 40); g.quadraticCurveTo(4, 40, 2, 30); }, L.skinSh);
  // mouth
  g.lineCap = 'round'; const my = 68; if (N) ell(0, my + 4, 34, 18, L.skinSh);
  if (o.talk > 0.08) {} else if (e.mouth === 'smile') { path(() => { g.moveTo(-32, my - 6); g.quadraticCurveTo(0, my + 34, 32, my - 6); g.quadraticCurveTo(0, my + 6, -32, my - 6); }, lip); path(() => { g.moveTo(-20, my - 2.5); g.quadraticCurveTo(0, my + 2.5, 20, my - 2.5); g.lineTo(16, my + 3); g.quadraticCurveTo(0, my + 10, -16, my + 3); }, '#FFFFFF'); }
  else if (e.mouth === 'o') { ell(0, my + 6, 14, 20, '#5A211B'); ell(0, my + 16, 9, 7, '#C9564A'); }
  else if (e.mouth === 'wobble') { g.strokeStyle = lip; g.lineWidth = 6; g.beginPath(); g.moveTo(-24, my + 6); g.bezierCurveTo(-12, my - 4, -4, my + 10, 6, my + 2); g.bezierCurveTo(14, my - 4, 20, my + 6, 26, my + 8); g.stroke(); }
  else if (e.mouth === 'smirk') { g.strokeStyle = lip; g.lineWidth = 6; g.beginPath(); g.moveTo(-20, my + 6); g.quadraticCurveTo(10, my + 10, 30, my - 6); g.stroke(); }
  if (o.talk > 0.08) { const h = 6 + 24 * Math.min(1, o.talk); ell(0, my + 8, 20, h, '#5A211B'); ell(0, my + 8 + h * 0.5, 12, h * 0.35, '#C9564A'); }
  else if (e.mouth === 'talk') { path(() => { g.moveTo(-26, my); g.quadraticCurveTo(0, my + 26, 26, my); g.quadraticCurveTo(0, my + 6, -26, my); }, '#5A211B'); }
  else if (e.mouth === 'flat') { g.strokeStyle = lip; g.lineWidth = 6; g.beginPath(); g.moveTo(-20, my + 2); g.quadraticCurveTo(0, my + 8, 20, my + 2); g.stroke(); }
  // hair (front)
  if (N) {
    for (const sd of [-1, 1]) path(() => { g.moveTo(sd * 92, -10); g.bezierCurveTo(sd * 96, -70, sd * 70, -96, sd * 40, -100); g.lineTo(sd * 70, -60); g.bezierCurveTo(sd * 84, -50, sd * 88, -30, sd * 90, -10); }, '#3A2C22');
    const curls = [[-62, -96, 30], [-30, -116, 34], [6, -122, 36], [42, -114, 32], [68, -92, 26], [-48, -132, 26], [-10, -146, 28], [28, -142, 26], [-74, -78, 20], [76, -74, 18], [-24, -96, 30], [20, -98, 30]];
    curls.forEach(([cx, cy, r]) => circ(cx, cy, r, L.hair)); curls.forEach(([cx, cy, r]) => { g.strokeStyle = L.hairHi; g.lineWidth = 4; g.beginPath(); g.arc(cx - 3, cy - 2, r * 0.55, Math.PI * 1.1, Math.PI * 1.8); g.stroke(); });
    // glasses
    g.strokeStyle = '#121212'; g.lineWidth = 7; for (const sd of [-1, 1]) { g.beginPath(); g.roundRect(sd * 38 - 32, -22, 64, 44, 10); g.stroke(); g.globalAlpha = 0.12; g.fillStyle = '#BFE6FF'; g.fill(); g.globalAlpha = 1; }
    limb([[-6, -6], [6, -6]], 6, '#121212'); limb([[-70, -10], [-90, -14]], 6, '#121212'); limb([[70, -10], [90, -14]], 6, '#121212');
  } else if (AU) {
    for (const sd of [-1, 1]) { path(() => { g.moveTo(0, -132); g.bezierCurveTo(sd * 76, -136, sd * 116, -84, sd * 98, 6); g.bezierCurveTo(sd * 92, -36, sd * 70, -70, 0, -96); g.closePath(); }, L.hair); g.strokeStyle = L.hairHi; g.lineWidth = 5; g.beginPath(); g.moveTo(sd * 14, -116); g.quadraticCurveTo(sd * 70, -108, sd * 90, -50); g.stroke();
      circ(sd * 95, 32, 8, '#F2C14E'); path(() => { g.moveTo(sd * 95 - 13, 58); g.quadraticCurveTo(sd * 95, 30, sd * 95 + 13, 58); }, '#F2C14E'); circ(sd * 95, 62, 5, '#C8323F');
      limb([[sd * 56, -10], [sd * 66, -17]], 4, '#2A1D15'); }
    limb([[0, -126], [0, -102]], 6, '#C8323F'); circ(0, -50, 8, '#C8323F'); circ(15, 34, 4, '#F2C14E');
  } else {
    path(() => { g.moveTo(-96, -10); g.bezierCurveTo(-110, -90, -60, -142, 10, -136); g.bezierCurveTo(80, -132, 112, -80, 96, -14); g.bezierCurveTo(88, -60, 70, -78, 40, -80); g.bezierCurveTo(10, -60, -40, -70, -60, -82); g.bezierCurveTo(-80, -60, -86, -40, -96, -10); }, L.hair);
    path(() => { g.moveTo(-40, -118); g.bezierCurveTo(0, -136, 50, -128, 74, -104); g.bezierCurveTo(40, -116, 0, -118, -40, -118); }, L.hairHi);
  }
  if (L.suit) { for (const sd of [-1, 1]) limb([[sd * 91, -40], [sd * 93, -14]], 12, L.hairHi); path(() => { g.moveTo(-34, 56); g.quadraticCurveTo(-16, 36, 0, 46); g.quadraticCurveTo(16, 36, 34, 56); g.quadraticCurveTo(0, 50, -34, 56); }, L.hair); }
  if (L.cap) { path(() => { g.moveTo(-102, -44); g.bezierCurveTo(-108, -168, 108, -168, 102, -44); g.quadraticCurveTo(0, -78, -102, -44); }, L.cap); path(() => { g.moveTo(-86, -52); g.quadraticCurveTo(0, -86, 86, -52); g.quadraticCurveTo(60, -28, 0, -34); g.quadraticCurveTo(-60, -28, -86, -52); }, '#A82F20'); circ(0, -106, 20, '#FFFFFF'); label('P', 0, -104, 26, L.cap); if (o.crumbs !== false) { circ(30, 82, 5, '#D8602E'); circ(-26, 88, 4, '#F6C445'); } }
  if (o.wear === 'sunglasses') { for (const sd of [-1, 1]) { path(() => { g.moveTo(sd * 8, -22); g.lineTo(sd * 74, -24); g.quadraticCurveTo(sd * 74, 26, sd * 40, 26); g.quadraticCurveTo(sd * 10, 24, sd * 8, -22); }, '#14141A'); limb([[sd * 22, -12], [sd * 34, 8]], 5, 'rgba(255,255,255,0.35)'); limb([[sd * 72, -18], [sd * 92, -14]], 7, '#FF7A3D'); } limb([[-74, -22], [74, -22]], 9, '#FF7A3D'); }
  g.restore();
}
// a saree from the waist down: pleats in the middle, gold border at the floor
function skirt(L, sit, hipY, wk) {
  const sw = wk * 12, top = sit ? 112 : 98, bot = sit ? 124 : 126, kn = sit ? 136 : 112, ky = sit ? hipY + 40 : hipY / 2;
  for (const sd of [-1, 1]) ell(sd * 40 + 8 + sd * sw, -10, 34, 13, L.shoe);
  path(() => { g.moveTo(-top, hipY - 16); g.quadraticCurveTo(-kn, ky, -bot + sw, -22); g.quadraticCurveTo(0, 2, bot + sw, -22); g.quadraticCurveTo(kn, ky, top, hipY - 16); }, L.saree);
  path(() => { g.moveTo(top * 0.62, hipY); g.quadraticCurveTo(kn * 0.8, ky, bot * 0.68 + sw, -14); g.quadraticCurveTo(bot * 0.9 + sw, -18, bot + sw, -22); g.quadraticCurveTo(kn, ky, top, hipY - 16); }, L.sareeSh);
  if (sit) ell(0, hipY + 22, 118, 30, 'rgba(255,255,255,0.10)');
  g.strokeStyle = L.sareeSh; g.lineWidth = 5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 9, hipY + 40); g.quadraticCurveTo(i * 14, hipY / 2, i * 20 + sw, -24); g.stroke(); }
  g.strokeStyle = L.trim; g.lineWidth = 16; g.beginPath(); g.moveTo(-bot + sw + 3, -34); g.quadraticCurveTo(0, -10, bot + sw - 3, -34); g.stroke();
}
// ── full body. feet at (x,y). height ≈ 880*s ──
export function body(ctx, who, x, y, s = 1, o = {}) {
  g = ctx; const L = LOOK[who], N = who === 'nikhil', AU = !!L.saree, d = o.dir || 1, wk = o.walk != null ? Math.sin(o.walk) : 0;
  g.save(); g.translate(x, y); g.scale(s * d, s * (1 + (o.breath || 0)));
  if (!o.noShadow) { g.globalAlpha = 0.28; ell(0, 2, 170, 26, '#000000'); g.globalAlpha = 1; }
  const hipY = o.sit ? -250 : -420, shY = hipY - 300;
  // legs (hip → knee → ankle)
  if (AU) skirt(L, o.sit, hipY, wk);
  else for (const sd of [1, -1]) {
    let kx, ky, ax, ay;
    if (o.sit) { kx = sd * 88; ky = hipY + 26; ax = sd * 82 + (sd > 0 ? 16 : -4); ay = sd > 0 ? 0 : 6; // knees forward, feet flat, one a little ahead
      limb([[sd * 34, hipY - 10], [kx, ky]], 70, L.pants); limb([[kx, ky], [ax, ay - 40]], 56, L.pants); limb([[kx + 14, ky + 10], [ax + 14, ay - 44]], 10, L.pantsSh); ell(kx, ky + 4, 40, 30, L.pants); ell(kx - 6, ky - 4, 22, 12, 'rgba(255,255,255,0.12)'); limb([[sd * 20, hipY - 6], [kx - sd * 8, ky - 14]], 16, 'rgba(255,255,255,0.08)'); }
    else { const sw = sd * wk * 0.35; kx = sd * 38 + Math.sin(sw) * 200; ky = hipY + Math.cos(sw) * 200; ax = sd * 34 + Math.sin(sw) * 200 + Math.sin(sw * 0.4) * 196; ay = 0;
      path(() => { g.moveTo(sd * 36 - 31, hipY); g.lineTo(sd * 36 + 31, hipY); g.lineTo(kx + 27, ky); g.lineTo(ax + 25, ay - 40); g.lineTo(ax - 25, ay - 40); g.lineTo(kx - 27, ky); g.closePath(); }, L.pants);
      path(() => { g.moveTo(sd * 36 + 14, hipY + 10); g.lineTo(sd * 36 + 31, hipY); g.lineTo(kx + 27, ky); g.lineTo(ax + 25, ay - 40); g.lineTo(ax + 12, ay - 40); g.lineTo(kx + 12, ky); g.closePath(); }, L.pantsSh); }
    if (N) { g.beginPath(); g.roundRect(kx - 30 + sd * 2, ky - 70, 26, 50, 6); fill(L.pantsSh); }
    path(() => { g.moveTo(ax - 34, ay); g.lineTo(ax - 30, ay - 40); g.quadraticCurveTo(ax + 10, ay - 50, ax + 30, ay - 30); g.quadraticCurveTo(ax + 58, ay - 22, ax + 60, ay); g.closePath(); }, L.shoe);
    if (N) { limb([[ax - 32, ay - 4], [ax + 58, ay - 4]], 8, '#BDBDBD'); limb([[ax - 10, ay - 38], [ax + 14, ay - 30]], 5, '#C9343A'); } }
  // the upper body leans from the hip
  g.translate(0, hipY); g.rotate(rad(o.lean || 0)); g.translate(0, -hipY);
  // back arm
  const A = o.armB || [8, 14, 'open'], F = o.armF || [8, 14, 'open'];
  const backArm = () => arm(-90, shY + 26, -1, A[0] - wk * 14, A[1], A[2], N ? L.sleeve : L.shirt, N ? L.sleeveSh : L.shirtSh, L, N ? '#1E1E24' : null, AU);
  if (A[2] !== 'flat') backArm();
  // torso
  if (AU) {
    path(() => { g.moveTo(56, shY - 8); g.quadraticCurveTo(116, shY - 4, 122, shY + 60); g.lineTo(140, hipY + 6); g.lineTo(70, hipY + 6); }, L.sareeSh); limb([[122, shY + 60], [139, hipY + 2]], 8, L.trim); // the pallu behind the shoulder
    path(() => { g.moveTo(-94, shY + 4); g.quadraticCurveTo(0, shY - 22, 94, shY + 4); g.quadraticCurveTo(114, shY + 130, 104, hipY + 30); g.lineTo(-104, hipY + 30); g.quadraticCurveTo(-114, shY + 130, -94, shY + 4); }, L.shirt);
    path(() => { g.moveTo(-34, shY - 12); g.quadraticCurveTo(0, shY + 60, 34, shY - 12); }, L.skin);
    path(() => { g.moveTo(-107, hipY - 118); g.quadraticCurveTo(-20, shY + 120, 26, shY - 14); g.quadraticCurveTo(70, shY - 14, 95, shY + 4); g.quadraticCurveTo(114, shY + 130, 104, hipY + 34); g.lineTo(-104, hipY + 34); }, L.saree);
    path(() => { g.moveTo(66, shY + 2); g.quadraticCurveTo(108, shY + 130, 104, hipY + 34); g.lineTo(52, hipY + 34); g.quadraticCurveTo(84, shY + 150, 66, shY + 2); }, L.sareeSh);
    g.strokeStyle = L.trim; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-105, hipY - 116); g.quadraticCurveTo(-20, shY + 120, 27, shY - 10); g.stroke();
    g.strokeStyle = L.sareeSh; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-98, hipY - 74 + i * 34); g.quadraticCurveTo(10 + i * 14, shY + 170 + i * 26, 52 + i * 12, shY + 8); g.stroke(); }
    for (const [x, y] of [[-50, -40], [0, -100], [44, -170], [10, -30], [56, -80]]) { circ(x, hipY + y, 6, L.trim); }
    g.strokeStyle = '#1A1210'; g.lineWidth = 5; g.beginPath(); g.moveTo(-32, shY - 10); g.quadraticCurveTo(-6, shY + 86, 24, shY - 4); g.stroke(); circ(-6, shY + 40, 9, '#F2C14E');
  } else if (N) {
    path(() => { g.moveTo(-100, shY); g.quadraticCurveTo(0, shY - 22, 100, shY); g.quadraticCurveTo(116, shY + 120, 96, hipY + 30); g.lineTo(-96, hipY + 30); g.quadraticCurveTo(-116, shY + 120, -100, shY); }, L.jacket);
    path(() => { g.moveTo(-40, shY - 6); g.lineTo(40, shY - 6); g.lineTo(34, hipY + 20); g.lineTo(-34, hipY + 20); }, L.tee);
    for (const sd of [-1, 1]) limb([[sd * 42, shY - 4], [sd * 36, hipY + 24]], 10, '#EFE6D2');
    limb([[-96, hipY + 26], [96, hipY + 26]], 22, '#2A2A30'); for (let i = 0; i < 2; i++) limb([[-94, hipY + 20 + i * 10], [-40, hipY + 20 + i * 10]], 3, '#EFE6D2');
    circ(-68, shY + 110, 22, '#FFE14D'); g.font = '900 28px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#111114'; g.fillText('₹', -68, shY + 111);
    // headphones round the neck
    g.strokeStyle = '#D8343A'; g.lineWidth = 16; g.beginPath(); g.arc(0, shY - 40, 62, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); for (const sd of [-1, 1]) ell(sd * 62, shY - 22, 18, 24, '#B82A30');
  } else {
    path(() => { g.moveTo(-96, shY); g.quadraticCurveTo(0, shY - 22, 96, shY); g.quadraticCurveTo(110, shY + 120, 86, hipY + 24); g.lineTo(-86, hipY + 24); g.quadraticCurveTo(-110, shY + 120, -96, shY); }, L.shirt);
    path(() => { g.moveTo(40, shY + 10); g.quadraticCurveTo(108, shY + 120, 86, hipY + 24); g.lineTo(54, hipY + 24); g.quadraticCurveTo(70, shY + 140, 40, shY + 10); }, L.shirtSh);
    limb([[0, shY + 30], [0, hipY + 20]], 3, L.shirtSh); for (let i = 0; i < 4; i++) circ(0, shY + 60 + i * 62, 4, '#FFFFFF');
    path(() => { g.moveTo(-40, shY - 12); g.lineTo(0, shY + 34); g.lineTo(-10, shY - 14); }, '#FFFFFF'); path(() => { g.moveTo(40, shY - 12); g.lineTo(0, shY + 34); g.lineTo(10, shY - 14); }, '#FFFFFF');
    g.beginPath(); g.roundRect(-88, hipY + 4, 176, 22, 6); fill('#3B2A20'); g.beginPath(); g.roundRect(-14, hipY + 2, 28, 26, 4); fill('#C9A227');
    if (L.suit) { path(() => { g.moveTo(-40, shY - 14); g.lineTo(0, shY + 190); g.lineTo(40, shY - 14); }, '#F4F1E8'); path(() => { g.moveTo(-12, shY + 6); g.lineTo(12, shY + 6); g.lineTo(16, shY + 130); g.lineTo(0, shY + 160); g.lineTo(-16, shY + 130); }, L.suit); path(() => { g.moveTo(-14, shY - 8); g.lineTo(14, shY - 8); g.lineTo(9, shY + 16); g.lineTo(-9, shY + 16); }, '#8A2638');
      for (const sd of [-1, 1]) path(() => { g.moveTo(sd * 40, shY - 16); g.lineTo(sd * 66, shY + 50); g.lineTo(sd * 50, shY + 62); g.lineTo(sd * 2, shY + 196); g.closePath(); }, L.shirtSh);
      path(() => { g.moveTo(-88, hipY + 2); g.lineTo(88, hipY + 2); g.lineTo(94, hipY + 40); g.lineTo(-94, hipY + 40); }, L.shirt); for (let i = 0; i < 2; i++) circ(0, shY + 214 + i * 44, 6, '#111114'); card(46, shY + 74, 32, 10, 2, '#F4F1E8'); }
    if (L.cap) { path(() => { g.moveTo(-96, shY + 2); g.quadraticCurveTo(0, shY - 20, 96, shY + 2); g.lineTo(100, shY + 40); g.quadraticCurveTo(0, shY + 20, -100, shY + 40); }, L.cap); card(-60, shY + 90, 120, 60, 10, '#FFFFFF'); label('PIZZA', 0, shY + 121, 32, L.cap); }
    if (who === 'rahul') { g.strokeStyle = '#E8C84A'; g.lineWidth = 7; g.beginPath(); g.moveTo(-30, shY - 8); g.lineTo(-6, shY + 150); g.moveTo(30, shY - 8); g.lineTo(6, shY + 150); g.stroke();
    g.beginPath(); g.roundRect(-30, shY + 146, 60, 78, 8); fill('#FFFFFF'); g.beginPath(); g.roundRect(-22, shY + 156, 44, 30, 4); fill('#3550A8'); limb([[-18, shY + 200], [18, shY + 200]], 5, '#9AA3B5'); }
  }
  head(g, who, 0, shY - 128, 0.96, o.expr || 'neutral', { look: o.look, tilt: o.tilt, blink: o.blink, talk: o.talk, wear: o.wear });
  g = ctx; if (A[2] === 'flat') backArm(); // hands joined in front (namaste)
  arm(90, shY + 26, 1, F[0] + wk * 14, F[1], F[2], N ? L.sleeve : L.shirt, N ? L.sleeveSh : L.shirtSh, L, N ? '#1E1E24' : null, AU);
  g.restore();
}
