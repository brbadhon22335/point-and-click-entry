// Miso, the clockmaker's cat: an orange tabby drawn from shapes, side-on.
// She walks with a leg cycle and a bob, sits when she has arrived somewhere,
// sways her tail, and blinks. `facing` is 1 (right) or -1 (left).
export function drawCat(ctx, x, floorY, facing, walking, sitting, t) {
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(facing, 1);
  // Ground shadow.
  ctx.fillStyle = 'rgba(16, 8, 20, 0.38)';
  ctx.beginPath(); ctx.ellipse(0, 2, 56, 10, 0, 0, Math.PI * 2); ctx.fill();

  const bob = walking ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 1.8) * 1.2;
  const bodyY = sitting ? -52 : -58 - bob;
  const fur = '#e08a3c';
  const furDark = '#c26f2a';
  const cream = '#f7e3c2';

  // Tail: a thick curve from the rump, tip swaying.
  const sway = Math.sin(t * (walking ? 5.2 : 2.1)) * (walking ? 7 : 11);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-44, bodyY + 8);
  ctx.quadraticCurveTo(-78, bodyY - 6, -72 + sway, bodyY - 52);
  ctx.stroke();
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-74 + sway * 0.82, bodyY - 38);
  ctx.quadraticCurveTo(-74 + sway, bodyY - 48, -72 + sway, bodyY - 52);
  ctx.stroke();

  // Legs.
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 11;
  if (sitting) {
    // Haunch folded, front legs straight down like a small statue.
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(-30, -26, 30, 27, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, -40); ctx.lineTo(26, -4);
    ctx.moveTo(40, -38); ctx.lineTo(42, -4);
    ctx.stroke();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(27, -3, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(43, -3, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-6, -4, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    const phase = walking ? t * 11 : 0;
    const legs = [
      [-34, Math.sin(phase)],
      [-18, Math.sin(phase + Math.PI)],
      [26, Math.sin(phase + Math.PI)],
      [40, Math.sin(phase)],
    ];
    for (const [lx, swing] of legs) {
      const footX = lx + (walking ? swing * 15 : 0);
      const lift = walking ? Math.max(0, Math.cos(phase + (lx > 0 ? Math.PI : 0))) * 7 : 0;
      ctx.beginPath();
      ctx.moveTo(lx, bodyY + 22);
      ctx.lineTo(footX, -4 - lift);
      ctx.stroke();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.ellipse(footX + 3, -3 - lift, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Body.
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, 54, 31, sitting ? -0.32 : -0.04, 0, Math.PI * 2);
  ctx.fill();
  // Cream chest and belly.
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(26, bodyY + 13, 30, 18, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Tabby stripes across the back.
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 6;
  for (const sx of [-34, -16, 2, 20]) {
    ctx.beginPath();
    ctx.moveTo(sx, bodyY - 27 + Math.abs(sx) * 0.16);
    ctx.quadraticCurveTo(sx + 4, bodyY - 12, sx + 1, bodyY + 2);
    ctx.stroke();
  }

  // Head.
  const hx = 52, hy = bodyY - 26;
  ctx.fillStyle = fur;
  // Ears.
  for (const [ex, tilt] of [[-16, -0.24], [12, 0.2]]) {
    ctx.save();
    ctx.translate(hx + ex, hy - 20);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-11, 6); ctx.lineTo(0, -20); ctx.lineTo(12, 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2a7a0';
    ctx.beginPath();
    ctx.moveTo(-6, 3); ctx.lineTo(0, -12); ctx.lineTo(7, 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = fur;
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(hx, hy, 27, 0, Math.PI * 2); ctx.fill();
  // Muzzle.
  ctx.fillStyle = cream;
  ctx.beginPath(); ctx.ellipse(hx + 13, hy + 10, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
  // Forehead stripes.
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 4;
  for (const sx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(hx + sx, hy - 25);
    ctx.lineTo(hx + sx * 0.8, hy - 14);
    ctx.stroke();
  }
  // Eye (blinks), nose, mouth, whiskers.
  const blink = (t % 3.7) > 3.55;
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = 3.4;
  if (blink) {
    ctx.beginPath(); ctx.moveTo(hx + 8, hy - 2); ctx.lineTo(hx + 20, hy - 2); ctx.stroke();
  } else {
    ctx.fillStyle = '#2e4a2e';
    ctx.beginPath(); ctx.ellipse(hx + 14, hy - 2, 5.5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14100c';
    ctx.beginPath(); ctx.ellipse(hx + 15.5, hy - 2, 2.2, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx + 12.5, hy - 5, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#d96a6a';
  ctx.beginPath();
  ctx.moveTo(hx + 24, hy + 6); ctx.lineTo(hx + 31, hy + 6); ctx.lineTo(hx + 27.5, hy + 11);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(51, 36, 26, 0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(hx + 27.5, hy + 11);
  ctx.quadraticCurveTo(hx + 27, hy + 15, hx + 22, hy + 15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.75)';
  ctx.lineWidth = 1.6;
  for (const wy of [4, 9, 14]) {
    ctx.beginPath();
    ctx.moveTo(hx + 20, hy + wy);
    ctx.lineTo(hx + 46, hy + wy - 3 + (wy - 9) * 0.7);
    ctx.stroke();
  }
  // Collar with a tiny bell.
  ctx.strokeStyle = '#7a3b4f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(hx - 8, hy + 20, 17, 0.25, Math.PI * 0.95); ctx.stroke();
  ctx.fillStyle = '#e9c25a';
  ctx.beginPath(); ctx.arc(hx + 4, hy + 36, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
