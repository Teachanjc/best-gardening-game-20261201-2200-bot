import { drawScene, VIEW_W, VIEW_H } from './draw.js';
import { attachControls } from './controls.js';
import { buildShotState } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const state = buildShotState(1);
window.__garden = state;
const ui = { hoverBed: -1, hoverShop: -1, toast: '', toastUntil: 0, mouse: { x: 0, y: 0 } };

let audio = null;
function beep(freq, dur, type, gain) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.06, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(g);
    g.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch (e) {
    audio = null;
  }
}

const sounds = {
  plant: () => { beep(520, 0.09, 'triangle', 0.07); setTimeout(() => beep(660, 0.08, 'triangle', 0.05), 70); },
  water: () => { beep(880, 0.06, 'sine', 0.04); setTimeout(() => beep(740, 0.06, 'sine', 0.04), 60); setTimeout(() => beep(620, 0.07, 'sine', 0.04), 120); },
  harvest: () => { beep(660, 0.08, 'triangle', 0.07); setTimeout(() => beep(880, 0.1, 'triangle', 0.07), 80); },
  dig: () => beep(220, 0.1, 'square', 0.03),
  pick: () => beep(440, 0.05, 'sine', 0.04),
  sell: () => { beep(784, 0.08, 'triangle', 0.06); setTimeout(() => beep(1046, 0.12, 'triangle', 0.06), 90); },
  day: () => { beep(392, 0.12, 'sine', 0.05); setTimeout(() => beep(523, 0.14, 'sine', 0.05), 120); },
};

function sfx(name) {
  const fn = sounds[name];
  if (fn) fn();
}

attachControls(canvas, state, ui, sfx);

function frame(t) {
  if (ui.toast && performance.now() > ui.toastUntil) ui.toast = '';
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state, ui, t);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
