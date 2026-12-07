// The painted workshop: one dusk-lit room, drawn fresh every frame with gradients
// and shapes. Everything the story can change (drawer, clock door, gears, pendulum,
// clock hands, the oil can leaving its shelf) is read from the story state.
export const W = 1280;
export const H = 800;
export const FLOOR_Y = 668; // where Miso's paws land

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
// Deterministic pseudo-random from a seed, so stars and dust never flicker between frames.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paintWallAndFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 520, [[0, '#241c3d'], [0.7, '#3a2f58'], [1, '#463863']]);
  ctx.fillRect(0, 0, W, 520);
  // Faint wallpaper diamonds.
  ctx.fillStyle = 'rgba(255, 220, 160, 0.05)';
  for (let y = 36; y < 500; y += 56) {
    for (let x = ((y / 56) % 2) * 28 + 14; x < W; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y - 7); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 5, y);
      ctx.closePath(); ctx.fill();
    }
  }
  // Wainscot rail.
  ctx.fillStyle = '#2e2148';
  ctx.fillRect(0, 508, W, 14);
  ctx.fillStyle = 'rgba(255, 205, 140, 0.18)';
  ctx.fillRect(0, 508, W, 2);
  // Floorboards running away from the viewer.
  ctx.fillStyle = grad(ctx, 0, 520, 0, 700, [[0, '#5d3b2a'], [1, '#7a4e34']]);
  ctx.fillRect(0, 520, W, 180);
  ctx.strokeStyle = 'rgba(30, 16, 8, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const xTop = i * (W / 12);
    const xBot = (xTop - W / 2) * 1.45 + W / 2;
    ctx.beginPath(); ctx.moveTo(xTop, 522); ctx.lineTo(xBot, 700); ctx.stroke();
  }
  for (const y of [556, 596, 642]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 190, 110, 0.07)';
  ctx.fillRect(0, 520, W, 26);
}

function paintWindow(ctx, t) {
  const x = 84, y = 78, w = 224, h = 292;
  // Frame with an arched top.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h + 12);
  ctx.lineTo(x - 10, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w + 10, y + 60);
  ctx.lineTo(x + w + 10, y + h + 12);
  ctx.closePath(); ctx.fill();
  // Night sky.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y - 40, 0, y + h, [[0, '#101a3e'], [0.6, '#1d2a5e'], [1, '#31457f']]);
  ctx.fillRect(x, y - 50, w, h + 60);
  const rand = seeded(7);
  for (let i = 0; i < 70; i++) {
    const sx = x + rand() * w, sy = y - 20 + rand() * (h - 40);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.fillStyle = `rgba(255, 244, 200, ${0.35 + 0.6 * tw})`;
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }
  // Moon with a soft halo.
  const mx = x + 158, my = y + 74;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 86);
  halo.addColorStop(0, 'rgba(255, 240, 190, 0.5)');
  halo.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 90, my - 90, 180, 180);
  ctx.fillStyle = '#f7e8b8';
  ctx.beginPath(); ctx.arc(mx, my, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210, 185, 130, 0.55)';
  for (const [cx, cy, r] of [[-9, -6, 6], [10, 8, 4.5], [2, -15, 3.5]]) {
    ctx.beginPath(); ctx.arc(mx + cx, my + cy, r, 0, Math.PI * 2); ctx.fill();
  }
  // Rooftops below.
  ctx.fillStyle = '#0d1430';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 44); ctx.lineTo(x + 52, y + h - 78); ctx.lineTo(x + 104, y + h - 44);
  ctx.lineTo(x + 150, y + h - 44); ctx.lineTo(x + 196, y + h - 84); ctx.lineTo(x + w, y + h - 50);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 196, 96, 0.9)';
  for (const [wx, wy] of [[x + 34, y + h - 34], [x + 168, y + h - 40], [x + 118, y + h - 26]]) {
    ctx.fillRect(wx, wy, 9, 12);
  }
  ctx.restore();
  // Mullions and sill.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 168); ctx.lineTo(x + w, y + 168); ctx.stroke();
  ctx.fillStyle = '#5a3d24';
  rr(ctx, x - 18, y + h + 8, w + 36, 14, 4); ctx.fill();
  // A small plant on the sill.
  ctx.fillStyle = '#8a4b32';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + h + 8); ctx.lineTo(x + 34, y + h - 18); ctx.lineTo(x + 62, y + h - 18); ctx.lineTo(x + 70, y + h + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4d7c4f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[-14, -34], [0, -44], [15, -32], [-6, -26], [8, -24]]) {
    ctx.beginPath();
    ctx.moveTo(x + 48, y + h - 16);
    ctx.quadraticCurveTo(x + 48 + dx * 0.5, y + h - 16 + dy * 0.6, x + 48 + dx, y + h - 16 + dy);
    ctx.stroke();
  }
}

function paintShelf(ctx, state) {
  // Two small wall clocks above the shelf, both stopped at different times.
  for (const [cx, cy, r, hh, mm] of [[448, 102, 40, 4, 20], [552, 86, 30, 9, 5]]) {
    ctx.fillStyle = '#3c2a18';
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a4326';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * (r - 7), cy - Math.cos(a) * (r - 7));
      ctx.lineTo(cx + Math.sin(a) * (r - 2), cy - Math.cos(a) * (r - 2));
      ctx.stroke();
    }
    const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2;
    const ma = mm / 60 * Math.PI * 2;
    ctx.strokeStyle = '#33241a';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ha) * r * 0.5, cy - Math.cos(ha) * r * 0.5); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ma) * r * 0.78, cy - Math.cos(ma) * r * 0.78); ctx.stroke();
  }
  // Shelf plank and brackets.
  ctx.fillStyle = '#5a3d24';
  rr(ctx, 396, 196, 336, 14, 3); ctx.fill();
  ctx.fillStyle = 'rgba(255, 205, 140, 0.22)';
  ctx.fillRect(396, 196, 336, 3);
  ctx.fillStyle = '#43301d';
  for (const bx of [428, 688]) {
    ctx.beginPath();
    ctx.moveTo(bx, 210); ctx.lineTo(bx + 26, 210); ctx.lineTo(bx, 238);
    ctx.closePath(); ctx.fill();
  }
  // Books.
  const bookCols = ['#7a3b3b', '#39586e', '#5c6e3a', '#8a6a2f'];
  bookCols.forEach((col, i) => {
    const bx = 414 + i * 30;
    ctx.fillStyle = col;
    rr(ctx, bx, 196 - 62 - (i % 2) * 8, 25, 62 + (i % 2) * 8, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255, 235, 190, 0.75)';
    ctx.fillRect(bx + 4, 196 - 50 - (i % 2) * 8, 17, 3);
  });
  // Jars of gears and screws.
  for (const [jx, jh, fill] of [[548, 52, '#c8a24a'], [596, 40, '#9fb4c7']]) {
    ctx.fillStyle = 'rgba(190, 215, 235, 0.28)';
    rr(ctx, jx, 196 - jh, 38, jh, 7); ctx.fill();
    ctx.fillStyle = fill;
    const rand = seeded(jx);
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(jx + 7 + rand() * 24, 196 - 6 - rand() * (jh - 18), 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6e5133';
    rr(ctx, jx - 2, 196 - jh - 8, 42, 10, 3); ctx.fill();
  }
  // The oil can, until Miso takes it.
  if (!state.hasOil) drawOilCan(ctx, 668, 196, 1);
}

export function drawOilCan(ctx, cx, baseY, s) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  ctx.fillStyle = '#b5502f';
  ctx.beginPath();
  ctx.moveTo(-20, 0); ctx.lineTo(-16, -34); ctx.quadraticCurveTo(0, -44, 16, -34); ctx.lineTo(20, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 210, 150, 0.35)';
  ctx.fillRect(-14, -30, 6, 26);
  // Spout.
  ctx.strokeStyle = '#8a3d22';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -36); ctx.lineTo(30, -62); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(31, -64, 4.5, 0, Math.PI * 2); ctx.fill();
  // Handle and cap.
  ctx.strokeStyle = '#7c3620';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-20, -20, 11, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  rr(ctx, -8, -50, 16, 9, 3); ctx.fill();
  ctx.restore();
}

export function drawKey(ctx, cx, cy, s, angle = -0.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.strokeStyle = '#d9a441';
  ctx.fillStyle = '#d9a441';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-16, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillRect(-8, -3, 34, 6);
  ctx.fillRect(16, 3, 6, 11);
  ctx.fillRect(26, 3, 6, 8);
  ctx.fillStyle = 'rgba(255, 240, 190, 0.8)';
  ctx.beginPath(); ctx.arc(-19, -4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintWorkbench(ctx, state) {
  // Legs and body.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(84, 560, 22, 92);
  ctx.fillRect(452, 560, 22, 92);
  ctx.fillStyle = grad(ctx, 0, 440, 0, 640, [[0, '#6e4a2c'], [1, '#54371f']]);
  rr(ctx, 64, 452, 440, 118, 6); ctx.fill();
  // Bench top with tools and a half-mended clock.
  ctx.fillStyle = '#7d5733';
  rr(ctx, 52, 432, 464, 26, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255, 215, 150, 0.25)';
  ctx.fillRect(52, 432, 464, 4);
  ctx.fillStyle = '#3c2a18';
  ctx.beginPath(); ctx.arc(428, 404, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9d9b4';
  ctx.beginPath(); ctx.arc(428, 404, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(428, 404); ctx.lineTo(428, 388); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(428, 404); ctx.lineTo(440, 410); ctx.stroke();
  // Screwdriver and scattered gears.
  ctx.strokeStyle = '#9fb4c7'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(150, 428); ctx.lineTo(196, 420); ctx.stroke();
  ctx.strokeStyle = '#b5502f'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(118, 432); ctx.lineTo(150, 428); ctx.stroke();
  for (const [gx, gy, gr] of [[252, 424, 11], [284, 430, 8], [338, 426, 9]]) {
    drawGear(ctx, gx, gy, gr, 8, gx * 0.1, '#c8a24a');
  }
  // The drawer: closed, or slid open with the brass key glinting inside.
  const dx = 126, dy = 472, dw = 228, dh = 80;
  ctx.fillStyle = '#3c2817';
  rr(ctx, dx - 6, dy - 6, dw + 12, dh + 12, 5); ctx.fill();
  if (state.drawerOpen) {
    ctx.fillStyle = '#241708';
    rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.fillStyle = '#6e4a2c';
    rr(ctx, dx + 6, dy + 44, dw - 12, 30, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 150, 0.16)';
    ctx.fillRect(dx + 6, dy + 44, dw - 12, 4);
    if (!state.hasKey) drawKey(ctx, dx + dw / 2, dy + 34, 1.15, -0.35);
  } else {
    ctx.fillStyle = grad(ctx, 0, dy, 0, dy + dh, [[0, '#7d5733'], [1, '#5f4023']]);
    rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(40, 24, 10, 0.6)';
    ctx.lineWidth = 2;
    rr(ctx, dx + 12, dy + 10, dw - 24, dh - 20, 4); ctx.stroke();
  }
  // Drawer knob.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh - 14, 7, 0, Math.PI * 2); ctx.fill();
  // Cupboard door beside the drawer.
  ctx.strokeStyle = 'rgba(40, 24, 10, 0.55)';
  ctx.lineWidth = 2;
  rr(ctx, 378, 472, 104, 80, 4); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(392, 512, 5.5, 0, Math.PI * 2); ctx.fill();
}

export function drawGear(ctx, cx, cy, r, teeth, angle, colour) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(r * 0.78, -r * 0.16, r * 0.34, r * 0.32);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(40, 26, 10, 0.85)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintGrandfatherClock(ctx, state, t) {
  const x = 828, w = 196, top = 84, bottom = 660;
  // Case.
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#5a3a20'], [0.5, '#75502c'], [1, '#4c3018']]);
  rr(ctx, x, top + 26, w, bottom - top - 26, 8); ctx.fill();
  // Hood with a pediment and finials.
  ctx.fillStyle = '#654322';
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 34);
  ctx.quadraticCurveTo(x + w / 2, top - 34, x + w + 12, top + 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  for (const fx of [x + 6, x + w / 2, x + w - 6]) {
    ctx.beginPath(); ctx.arc(fx, top - (fx === x + w / 2 ? 16 : 2), 8, 0, Math.PI * 2); ctx.fill();
  }
  // Face.
  const cx = x + w / 2, cy = 208, r = 74;
  ctx.fillStyle = '#3c2a18';
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, cx, cy - r, cx, cy + r, [[0, '#f7ecc9'], [1, '#e6d3a3']]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4326';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillText(n, cx + Math.sin(a) * (r - 17), cy - Math.cos(a) * (r - 17));
  });
  // Hands: five to twelve until the win, then midnight.
  const mins = state.clockMinutes;
  const hourA = ((mins / 60) % 12) / 12 * Math.PI * 2;
  const minA = (mins % 60) / 60 * Math.PI * 2;
  ctx.strokeStyle = '#2e2013';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourA) * 40, cy - Math.cos(hourA) * 40); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(minA) * 60, cy - Math.cos(minA) * 60); ctx.stroke();
  ctx.fillStyle = '#b5502f';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  // Trunk: door closed, or open showing gears, weights and the pendulum.
  const doorX = x + 26, doorY = 312, doorW = w - 52, doorH = 316;
  ctx.fillStyle = '#2c1c0e';
  rr(ctx, doorX - 5, doorY - 5, doorW + 10, doorH + 10, 6); ctx.fill();
  if (!state.caseOpen) {
    ctx.fillStyle = grad(ctx, doorX, 0, doorX + doorW, 0, [[0, '#6e4a2c'], [1, '#54371f']]);
    rr(ctx, doorX, doorY, doorW, doorH, 5); ctx.fill();
    // Glass panel with the still pendulum behind it.
    ctx.fillStyle = 'rgba(24, 18, 38, 0.92)';
    rr(ctx, doorX + 22, doorY + 26, doorW - 44, doorH - 70, 40); ctx.fill();
    drawPendulum(ctx, cx, doorY + 40, 196, 0.03 * Math.sin(t * 0.6));
    ctx.fillStyle = 'rgba(200, 225, 255, 0.13)';
    ctx.beginPath();
    ctx.moveTo(doorX + 34, doorY + doorH - 60);
    ctx.lineTo(doorX + 74, doorY + 30);
    ctx.lineTo(doorX + 96, doorY + 30);
    ctx.lineTo(doorX + 56, doorY + doorH - 60);
    ctx.closePath(); ctx.fill();
    // Keyhole.
    ctx.fillStyle = '#1d1206';
    ctx.beginPath(); ctx.arc(doorX + doorW - 20, doorY + 150, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(doorX + doorW - 23, doorY + 152, 6, 13);
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(doorX + doorW - 20, doorY + 157, 13, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = '#1d130a';
    rr(ctx, doorX, doorY, doorW, doorH, 5); ctx.fill();
    // Gears: dull and dry, or gleaming once oiled; turning once the clock runs.
    const spin = state.won ? t * 0.9 : 0;
    const gearCol = state.oiled ? '#e3b34e' : '#8a6f3c';
    drawGear(ctx, cx - 34, doorY + 62, 34, 10, spin, gearCol);
    drawGear(ctx, cx + 30, doorY + 44, 24, 8, -spin * 1.4 + 0.4, gearCol);
    drawGear(ctx, cx + 6, doorY + 104, 20, 8, spin * 1.8 + 1.1, gearCol);
    if (state.oiled) {
      ctx.fillStyle = 'rgba(255, 240, 190, 0.5)';
      ctx.beginPath(); ctx.arc(cx - 44, doorY + 48, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 22, doorY + 34, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Weights on chains.
    ctx.strokeStyle = 'rgba(220, 190, 130, 0.6)';
    ctx.lineWidth = 2;
    for (const wx of [doorX + 26, doorX + doorW - 26]) {
      ctx.beginPath(); ctx.moveTo(wx, doorY + 16); ctx.lineTo(wx, doorY + 196); ctx.stroke();
      ctx.fillStyle = '#a8843c';
      rr(ctx, wx - 9, doorY + 196, 18, 54, 8); ctx.fill();
    }
    drawPendulum(ctx, cx, doorY + 40, 216, state.pendulumAngle);
    // The door itself, swung open to the right.
    ctx.fillStyle = grad(ctx, 0, 0, 46, 0, [[0, '#54371f'], [1, '#75502c']]);
    ctx.save();
    ctx.translate(doorX + doorW + 4, doorY);
    ctx.transform(1, 0.06, 0, 1, 0, 0);
    rr(ctx, 0, 0, 40, doorH, 5); ctx.fill();
    ctx.fillStyle = 'rgba(24, 18, 38, 0.85)';
    rr(ctx, 8, 26, 24, doorH - 70, 12); ctx.fill();
    ctx.restore();
  }
  // Base plinth.
  ctx.fillStyle = '#4c3018';
  rr(ctx, x - 8, bottom - 26, w + 16, 26, 4); ctx.fill();
}

function drawPendulum(ctx, cx, pivotY, len, angle) {
  const bx = cx + Math.sin(angle) * len;
  const by = pivotY + Math.cos(angle) * len;
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, pivotY); ctx.lineTo(bx, by); ctx.stroke();
  const bob = ctx.createRadialGradient(bx - 7, by - 7, 3, bx, by, 26);
  bob.addColorStop(0, '#f2d488');
  bob.addColorStop(1, '#a87c2e');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(bx, by, 25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90, 64, 20, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx, by, 17, 0, Math.PI * 2); ctx.stroke();
}

function paintRugAndLamp(ctx, t) {
  // Patterned rug.
  ctx.save();
  ctx.translate(620, 656);
  ctx.scale(1, 0.16);
  ctx.fillStyle = '#6e3049';
  ctx.beginPath(); ctx.arc(0, 0, 336, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#84395a';
  ctx.beginPath(); ctx.arc(0, 0, 296, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240, 200, 140, 0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 258, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5c2840';
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Hanging lamp and its warm pool of light.
  const lx = 640;
  ctx.strokeStyle = '#241a30';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 52); ctx.stroke();
  const glow = ctx.createRadialGradient(lx, 108, 10, lx, 108, 430);
  glow.addColorStop(0, 'rgba(255, 205, 120, 0.34)');
  glow.addColorStop(0.5, 'rgba(255, 190, 105, 0.13)');
  glow.addColorStop(1, 'rgba(255, 190, 105, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 440, 0, 880, 560);
  ctx.fillStyle = '#8a4b32';
  ctx.beginPath();
  ctx.moveTo(lx - 52, 96);
  ctx.quadraticCurveTo(lx, 34, lx + 52, 96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98f';
  ctx.beginPath(); ctx.arc(lx, 100, 15, 0, Math.PI * 2); ctx.fill();
  // Drifting dust motes in the lamplight.
  const rand = seeded(23);
  ctx.fillStyle = 'rgba(255, 226, 160, 0.5)';
  for (let i = 0; i < 26; i++) {
    const mx = lx - 260 + rand() * 520;
    const my = 120 + ((rand() * 380 + t * (6 + rand() * 8)) % 380);
    ctx.beginPath(); ctx.arc(mx + Math.sin(t * 0.5 + i) * 9, my, 1.7, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintScene(ctx, state, t) {
  paintWallAndFloor(ctx);
  paintWindow(ctx, t);
  paintShelf(ctx, state);
  paintWorkbench(ctx, state);
  paintGrandfatherClock(ctx, state, t);
  paintRugAndLamp(ctx, t);
  // Soft vignette to seat the scene.
  const v = ctx.createRadialGradient(W / 2, 360, 320, W / 2, 400, 860);
  v.addColorStop(0, 'rgba(10, 6, 24, 0)');
  v.addColorStop(1, 'rgba(10, 6, 24, 0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, 700);
}
