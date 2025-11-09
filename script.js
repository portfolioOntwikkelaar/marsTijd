const ring = document.getElementById('ring');
const timeDisplay = document.getElementById('timeDisplay');
const dateDisplay = document.getElementById('dateDisplay');
const modeToggle = document.getElementById('modeToggle');
const modeLabel = document.getElementById('modeLabel');
const dayLengthRange = document.getElementById('dayLength');
const timeScaleRange = document.getElementById('timeScale');
const dayLengthLabel = document.getElementById('dayLengthLabel');
const scaleLabel = document.getElementById('scaleLabel');

let DOTS = 48;
const dots = [];
const ringRadius = Math.round(Math.min(window.innerWidth * 0.6, 420) / 2.2) + 'px';
ring.style.setProperty('--ring-radius', ringRadius);

const state = {
  solHours: parseFloat(dayLengthRange.value), // 24.66 by default
  timeScale: parseFloat(timeScaleRange.value),
  marsMode: true
};

// Build ring
function buildDots() {
  ring.innerHTML = '';
  for (let i = 0; i < DOTS; i++) {
    const d = document.createElement('span');
    d.className = 'dot';
    d.style.setProperty('--theta', `${(i / DOTS) * 360}deg`);
    ring.appendChild(d);
    dots.push(d);
  }
}
buildDots();

function pad(n) { return n.toString().padStart(2,'0'); }

function getMarsTime(now = new Date()) {
  const utc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds());
  const earthSec = utc / 1000;
  const solSec = state.solHours * 3600;
  const marsSec = (earthSec * state.timeScale) % solSec;

  const h = Math.floor(marsSec / 3600);
  const m = Math.floor((marsSec % 3600) / 60);
  const s = Math.floor(marsSec % 60);

  const solNumber = Math.floor((earthSec * state.timeScale) / solSec);
  const year = Math.floor(solNumber / 668); // roughly sols per Mars year
  const solInYear = solNumber % 668;
  const progress = marsSec / solSec;

  return { h, m, s, solNumber, year, solInYear, progress };
}

function renderRing(progress) {
  const active = Math.round(progress * DOTS);
  dots.forEach((d, i) => {
    const on = i <= active;
    d.style.opacity = on ? 1 - Math.min((active - i) * 0.04, 0.6) : 0.1;
    const scale = on ? 1.2 : 1;
    d.style.transform = `rotate(${(i / DOTS) * 360}deg) translateX(${ringRadius}) translateY(-50%) scale(${scale})`;
  });
}

function tick() {
  const now = new Date();
  if (state.marsMode) {
    const p = getMarsTime(now);
    timeDisplay.textContent = `${pad(p.h)}:${pad(p.m)}:${pad(p.s)}`;
    dateDisplay.textContent = `Sol ${p.solInYear} · Year ${p.year}`;
    renderRing(p.progress);
  } else {
    const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
    timeDisplay.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    dateDisplay.textContent = now.toDateString();
    renderRing((h * 3600 + m * 60 + s) / 86400);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

modeToggle.addEventListener('change', (e) => {
  state.marsMode = e.target.checked;
  modeLabel.textContent = e.target.checked ? 'Mars time' : 'Earth time';
});

dayLengthRange.addEventListener('input', (e) => {
  state.solHours = parseFloat(e.target.value);
  dayLengthLabel.textContent = `${state.solHours}h`;
});
timeScaleRange.addEventListener('input', (e) => {
  state.timeScale = parseFloat(e.target.value);
  scaleLabel.textContent = `×${state.timeScale.toFixed(2)}`;
});

// Initial
dayLengthLabel.textContent = `${state.solHours}h`;
scaleLabel.textContent = `×${state.timeScale.toFixed(2)}`;
modeToggle.checked = true;
modeLabel.textContent = 'Mars time';
