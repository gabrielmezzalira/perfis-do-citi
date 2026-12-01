// Confete leve em canvas, sem biblioteca. Some sozinho e respeita "reduzir movimento".
const CORES = ['#3ee06f', '#c9f7d8', '#2a9d52', '#f2c14e', '#b197fc', '#7cc4ff', '#ff9a3c', '#ffffff'];

export function confete({ x = 0.5, y = 0.35, quantidade = 160 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'confete';
  cv.setAttribute('aria-hidden', 'true');
  // Dentro do dialog aberto, senão o confete fica atrás do modal (top layer).
  (document.querySelector('dialog[open]') || document.body).append(cv);
  const ctx = cv.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.scale(dpr, dpr);

  const ox = x * W, oy = y * H;
  const ps = Array.from({ length: quantidade }, () => {
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const vel = 7 + Math.random() * 9;
    return {
      x: ox, y: oy, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
      cor: CORES[(Math.random() * CORES.length) | 0], fase: Math.random() * 6,
    };
  });

  const inicio = performance.now();
  const DUR = 2800;
  function quadro(t) {
    const dt = t - inicio;
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, dt - DUR * 0.6) / (DUR * 0.4));
    for (const p of ps) {
      p.vy += 0.28; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx + Math.sin((dt / 180) + p.fase) * 0.6; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(dt / 120 + p.fase)); // efeito de papel girando
      ctx.fillStyle = p.cor;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (dt < DUR) requestAnimationFrame(quadro);
    else cv.remove();
  }
  requestAnimationFrame(quadro);
}
