const handle = document.querySelector('#handle');
const toast = document.querySelector('#toast');

handle.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('@tabarkiewicz.ads'); } catch { /* file preview */ }
  toast.classList.add('on');
  window.setTimeout(() => toast.classList.remove('on'), 1600);
});

// Subtle, decorative live-market chart: purple is read from the brand CSS token.
const canvas = document.querySelector('#candles');
const ctx = canvas.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let candles = [];
let width = 0, height = 0, price = 100, last = 0;

function resizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth; height = innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = width < 480 ? 26 : Math.max(32, Math.round(width / 24));
  candles = Array.from({ length: count }, (_, i) => {
    const open = price;
    price += (Math.random() - .44) * 7;
    const close = price;
    return { open, close, high: Math.max(open, close) + Math.random() * 5, low: Math.min(open, close) - Math.random() * 5, age: i };
  });
}

function draw(now) {
  if (!last) last = now;
  const elapsed = now - last;
  if (elapsed > 1150) {
    last = now;
    const open = candles.at(-1).close;
    const close = open + (Math.random() - .43) * 8;
    candles.push({ open, close, high: Math.max(open, close) + Math.random() * 5, low: Math.min(open, close) - Math.random() * 5, age: 0 });
    candles.shift();
  }
  const current = candles.at(-1);
  current.close += (Math.random() - .47) * .6;
  current.high = Math.max(current.high, current.close);
  current.low = Math.min(current.low, current.close);

  ctx.clearRect(0, 0, width, height);
  const values = candles.flatMap(c => [c.high, c.low]);
  const min = Math.min(...values), max = Math.max(...values), range = max - min || 1;
  const slot = width / (candles.length + 2), body = Math.max(3, slot * .62);
  const purple = getComputedStyle(document.documentElement).getPropertyValue('--grafico').trim() || '#6c4df4';
  const y = value => (max - value) / range * height;
  const lastY = y(current.close);
  ctx.strokeStyle = purple;
  ctx.globalAlpha = .12;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, lastY); ctx.lineTo(width, lastY); ctx.stroke();
  ctx.globalAlpha = .55;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 5]);
  ctx.beginPath(); ctx.moveTo(0, lastY); ctx.lineTo(width, lastY); ctx.stroke();
  ctx.setLineDash([]);

  candles.forEach((c, i) => {
    const x = (i + 1) * slot;
    const up = c.close >= c.open;
    const top = y(Math.max(c.open, c.close));
    const bottom = y(Math.min(c.open, c.close));
    ctx.globalAlpha = up ? .78 : .54;
    ctx.strokeStyle = purple; ctx.fillStyle = purple; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y(c.high)); ctx.lineTo(x, y(c.low)); ctx.stroke();
    if (up) ctx.fillRect(x - body / 2, top, body, Math.max(2, bottom - top));
    else ctx.strokeRect(x - body / 2, top, body, Math.max(2, bottom - top));
  });
  ctx.globalAlpha = 1;
  if (!reduceMotion) requestAnimationFrame(draw);
}

resizeCanvas();
addEventListener('resize', resizeCanvas, { passive: true });
requestAnimationFrame(draw);

// Recreates the warm spotlight under the cards on pointer-enabled devices.
const links = document.querySelector('.links');
links.addEventListener('pointermove', event => {
  const rect = links.getBoundingClientRect();
  links.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  links.style.setProperty('--my', `${event.clientY - rect.top}px`);
  links.classList.add('is-lit');
});
links.addEventListener('pointerleave', () => links.classList.remove('is-lit'));

const dock = document.querySelector('.dock');
const intro = document.querySelector('.intro');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => dock.classList.toggle('is-on', !entry.isIntersecting), { threshold: .15 }).observe(intro);
}
