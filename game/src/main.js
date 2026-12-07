// The Clockmaker's Cat — main loop and input.
// Click a hotspot and Miso walks to it, then acts. Click a pocket item to select
// it, then click where to use it. The bottom bar holds the inventory strip and
// Miso's dialogue; the pill at top-left always says what to do next.
import { paintScene, drawKey, drawOilCan, W, H, FLOOR_Y } from './scene.js';
import { drawCat } from './cat.js';
import { createStory, hotspotAt, interact, objective, hint, wrongItemLine, INTRO } from './story.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = createStory();
const cat = { x: 430, targetX: 430, facing: 1, walking: false, sitting: true, pending: null };
let dialogue = [...INTRO];
let showHowTo = true;
let hover = null;
let mouse = { x: -99, y: -99 };
let winAt = 0;
let audio = null;

const ITEMS = [
  { id: 'key', name: 'Brass key', has: () => state.hasKey },
  { id: 'oil', name: 'Oil can', has: () => state.hasOil },
];
const SLOT = { x: 26, y: 714, size: 74, gap: 14 };
const START_BTN = { x: 500, y: 486, w: 280, h: 56 };
const AGAIN_BTN = { x: 500, y: 430, w: 280, h: 56 };

function say(lines) {
  dialogue = [...lines];
  statusEl.textContent = dialogue[0] || '';
}

// ---- tiny WebAudio cues, created on the first click (autoplay rules) ----
function beep(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (!audio) return;
  const t0 = audio.currentTime + when;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}
function playSound(name) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch { return; }
  if (name === 'click') beep(660, 0.07, 'triangle', 0.05);
  else if (name === 'key') { beep(1568, 0.12, 'sine', 0.07); beep(2093, 0.16, 'sine', 0.06, 0.09); }
  else if (name === 'unlock') { beep(196, 0.14, 'square', 0.05); beep(1175, 0.12, 'sine', 0.07, 0.1); }
  else if (name === 'pickup') beep(880, 0.1, 'triangle', 0.06);
  else if (name === 'oil') { beep(520, 0.22, 'sine', 0.05); beep(390, 0.26, 'sine', 0.05, 0.14); }
  else if (name === 'purr') { beep(98, 0.3, 'triangle', 0.06); beep(98, 0.3, 'triangle', 0.06, 0.34); }
  else if (name === 'chime') {
    [659, 784, 988, 1319].forEach((f, i) => {
      beep(f, 0.9, 'sine', 0.09, i * 0.34);
      beep(f * 2, 0.5, 'sine', 0.03, i * 0.34);
    });
  }
}

// ---- interaction ----
function doInteract(spot) {
  const item = state.selected;
  // Using an item on the wrong thing gets a line, not silence.
  if (item && !((item === 'key' && spot.id === 'clock') || (item === 'oil' && (spot.id === 'clock' || spot.id === 'pendulum')))) {
    say([wrongItemLine(item)]);
    playSound('click');
    return;
  }
  const wasWon = state.won;
  const result = interact(state, spot.id, item);
  say(result.lines);
  playSound(result.sound);
  if (state.won && !wasWon) winAt = performance.now() / 1000;
}

function clickAt(px, py) {
  if (showHowTo) {
    if (px >= START_BTN.x && px <= START_BTN.x + START_BTN.w && py >= START_BTN.y && py <= START_BTN.y + START_BTN.h) {
      showHowTo = false;
      playSound('click');
      say(INTRO);
    }
    return;
  }
  if (state.won && px >= AGAIN_BTN.x && px <= AGAIN_BTN.x + AGAIN_BTN.w && py >= AGAIN_BTN.y && py <= AGAIN_BTN.y + AGAIN_BTN.h) {
    Object.assign(state, createStory());
    cat.x = 430; cat.targetX = 430; cat.facing = 1; cat.sitting = true; cat.pending = null;
    showHowTo = true;
    say(INTRO);
    playSound('click');
    return;
  }
  // Inventory slots.
  if (py >= SLOT.y && py <= SLOT.y + SLOT.size) {
    ITEMS.forEach((item, i) => {
      const sx = SLOT.x + i * (SLOT.size + SLOT.gap);
      if (item.has() && px >= sx && px <= sx + SLOT.size) {
        state.selected = state.selected === item.id ? null : item.id;
        playSound('click');
        say([state.selected ? `${item.name} selected. Click where to use it.` : 'Put it away. Paws free.']);
      }
    });
    if (px < SLOT.x + 2 * SLOT.size + SLOT.gap + 8) return;
  }
  // Dialogue bar advances queued lines.
  if (py >= 700) {
    if (dialogue.length > 1) { dialogue.shift(); statusEl.textContent = dialogue[0]; playSound('click'); }
    return;
  }
  const spot = hotspotAt(state, px, py);
  if (spot) {
    cat.targetX = spot.walkX;
    cat.pending = spot;
  } else {
    cat.targetX = Math.max(130, Math.min(1150, px));
    cat.pending = null;
  }
  cat.sitting = false;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  clickAt(p.x, p.y);
});
canvas.addEventListener('pointermove', (event) => {
  mouse = toLogical(event);
  hover = showHowTo ? null : hotspotAt(state, mouse.x, mouse.y);
  canvas.style.cursor = hover || mouse.y >= 700 ? 'pointer' : 'default';
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && showHowTo) clickAt(START_BTN.x + 4, START_BTN.y + 4);
  else if (event.key === ' ' || event.key === 'Enter') {
    if (dialogue.length > 1) { dialogue.shift(); statusEl.textContent = dialogue[0]; }
  } else if (event.key.toLowerCase() === 'h' && !showHowTo) {
    say([hint(state)]);
    playSound('click');
  } else if (event.key === '1' || event.key === '2') {
    const item = ITEMS[Number(event.key) - 1];
    if (item && item.has()) state.selected = state.selected === item.id ? null : item.id;
  }
});

// ---- drawing helpers ----
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

function drawBottomBar() {
  ctx.fillStyle = '#1d1533';
  ctx.fillRect(0, 700, W, 100);
  ctx.fillStyle = 'rgba(255, 205, 140, 0.35)';
  ctx.fillRect(0, 700, W, 2);
  // Inventory strip: Miso's pocket, two slots.
  ctx.fillStyle = '#cbb8e8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // (label sits above the slots, inside the bar's top edge)
  ITEMS.forEach((item, i) => {
    const sx = SLOT.x + i * (SLOT.size + SLOT.gap);
    ctx.fillStyle = '#2c2149';
    rr(sx, SLOT.y, SLOT.size, SLOT.size, 12); ctx.fill();
    ctx.strokeStyle = state.selected === item.id ? '#ffd98f' : 'rgba(203, 184, 232, 0.4)';
    ctx.lineWidth = state.selected === item.id ? 3.5 : 2;
    rr(sx, SLOT.y, SLOT.size, SLOT.size, 12); ctx.stroke();
    if (item.has()) {
      if (item.id === 'key') drawKey(ctx, sx + SLOT.size / 2, SLOT.y + 34, 1.05, -0.5);
      else drawOilCan(ctx, sx + SLOT.size / 2 - 4, SLOT.y + 62, 0.78);
      ctx.fillStyle = '#f2e3c2';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, sx + SLOT.size / 2, SLOT.y + SLOT.size - 6);
      ctx.textAlign = 'left';
    }
  });
  ctx.fillStyle = '#cbb8e8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('POCKET', SLOT.x + 2, 711);
  // Dialogue.
  const dx = 232;
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Miso', dx, 728);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = '21px Georgia, serif';
  wrapText(dialogue[0] || '', dx, 756, 980, 27);
  if (dialogue.length > 1) {
    ctx.fillStyle = '#cbb8e8';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('click ▸', W - 26, 786);
    ctx.textAlign = 'left';
  }
}

function drawObjective() {
  const text = objective(state);
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = 'rgba(24, 16, 44, 0.78)';
  rr(18, 16, w, 38, 19); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 143, 0.55)';
  ctx.lineWidth = 1.6;
  rr(18, 16, w, 38, 19); ctx.stroke();
  ctx.fillStyle = '#ffd98f';
  ctx.beginPath(); ctx.arc(38, 35, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5ecd7';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 52, 36);
  ctx.textBaseline = 'alphabetic';
}

function drawHoverLabel() {
  if (!hover || showHowTo) return;
  const label = state.selected
    ? `Use ${ITEMS.find((i) => i.id === state.selected).name.toLowerCase()} on ${hover.label.toLowerCase()}`
    : hover.label;
  ctx.font = 'bold 16px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 26;
  const x = Math.max(10, Math.min(W - w - 10, mouse.x - w / 2));
  const y = Math.max(64, mouse.y - 52);
  ctx.fillStyle = 'rgba(24, 16, 44, 0.88)';
  rr(x, y, w, 32, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 143, 0.7)';
  ctx.lineWidth = 1.4;
  rr(x, y, w, 32, 9); ctx.stroke();
  ctx.fillStyle = '#f5ecd7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 17);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // A soft ring on the hotspot itself, so usable things look usable.
  ctx.strokeStyle = 'rgba(255, 217, 143, 0.4)';
  ctx.lineWidth = 2.5;
  rr(hover.x, hover.y, hover.w, hover.h, 14); ctx.stroke();
}

function drawCard(x, y, w, h) {
  ctx.fillStyle = 'rgba(26, 18, 48, 0.92)';
  rr(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 143, 0.65)';
  ctx.lineWidth = 2;
  rr(x, y, w, h, 20); ctx.stroke();
}
function drawButton(btn, label) {
  ctx.fillStyle = '#b5502f';
  rr(btn.x, btn.y, btn.w, btn.h, 28); ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 170, 0.3)';
  rr(btn.x, btn.y, btn.w, btn.h / 2, 28); ctx.fill();
  ctx.fillStyle = '#fff4dd';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawHowTo() {
  drawCard(340, 128, 600, 428);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText("The Clockmaker's Cat", 640, 196);
  ctx.fillStyle = '#cbb8e8';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('A tiny point-and-click mystery, five minutes to midnight', 640, 230);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = '20px Georgia, serif';
  const lines = [
    'The grandfather clock has stopped. You are Miso,',
    'the clockmaker\u2019s cat, and the mice are planning a party.',
    '',
    'Click a hotspot and Miso walks over to use it.',
    'Click a pocket item to select it, then click where it goes.',
    'Press H any time Miso needs a hint.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 282 + i * 30));
  ctx.textAlign = 'left';
  drawButton(START_BTN, 'Start the night shift');
}

function drawWin() {
  drawCard(390, 196, 500, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('Midnight!', 640, 272);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('The clock sings again, right on the hour.', 640, 316);
  ctx.fillText('No party for the mice tonight.', 640, 348);
  ctx.fillStyle = '#cbb8e8';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(`Solved in ${state.moves} clicks`, 640, 392);
  ctx.textAlign = 'left';
  drawButton(AGAIN_BTN, 'Play again');
}

// ---- screenshot staging: ?shot=start|play|end puts the real game in that state ----
function stageShot(name) {
  if (name === 'start') {
    showHowTo = true;
    cat.x = 1116; cat.targetX = 1116; cat.facing = -1; cat.sitting = true;
    say(INTRO);
  } else if (name === 'play') {
    showHowTo = false;
    Object.assign(state, { drawerOpen: true, hasKey: true, caseOpen: true, hasOil: true });
    cat.x = 792; cat.targetX = 792; cat.facing = 1; cat.sitting = false;
    say(['The gears are dry as old toast. A drop of oil should do it.']);
  } else if (name === 'end') {
    showHowTo = false;
    Object.assign(state, {
      drawerOpen: true, hasKey: true, caseOpen: true, hasOil: true,
      oiled: true, won: true, clockMinutes: 720, moves: 5,
    });
    cat.x = 792; cat.targetX = 792; cat.facing = 1; cat.sitting = true;
    say(['Tick! Tock! Midnight — the clock sings again!']);
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

// ---- frame loop ----
let last = performance.now() / 1000;
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;

  // Walk toward the target; act on arrival.
  const dx = cat.targetX - cat.x;
  if (Math.abs(dx) > 4) {
    cat.walking = true;
    cat.sitting = false;
    cat.facing = dx > 0 ? 1 : -1;
    cat.x += Math.sign(dx) * Math.min(Math.abs(dx), 340 * dt);
  } else {
    cat.walking = false;
    if (cat.pending) {
      const spot = cat.pending;
      cat.pending = null;
      cat.facing = spot.walkX >= 640 ? 1 : -1;
      doInteract(spot);
      cat.sitting = true;
    }
  }
  // Pendulum and hands after the win.
  if (state.won) {
    state.pendulumAngle = Math.sin(now * 2.3) * 0.3;
    if (winAt && state.clockMinutes < 720) {
      state.clockMinutes = Math.min(720, 715 + (now - winAt) * 2.2);
    }
  } else if (state.oiled) {
    state.pendulumAngle = Math.sin(now * 1.4) * 0.025;
  } else {
    state.pendulumAngle = 0;
  }

  paintScene(ctx, state, now);
  drawCat(ctx, cat.x, FLOOR_Y, cat.facing, cat.walking, cat.sitting && !cat.walking, now);
  drawBottomBar();
  drawObjective();
  drawHoverLabel();
  if (showHowTo) drawHowTo();
  else if (state.won) drawWin();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: lets a headless smoke test click logical coordinates and read state.
window.__game = { state, cat, clickAt, dialogue: () => [...dialogue] };
