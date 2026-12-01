
export function plot(canvas, series, { xlabel, ylabel, markers = [], dots = false }) {
  const W = canvas.width, H = canvas.height;
  const ctx = canvas.getContext('2d');
  const pts = series.flatMap(s => s.points).filter(p => Number.isFinite(p.y));
  if (!pts.length) return;
  const [xmin, xmax] = [Math.min(...pts.map(p => p.x)), Math.max(...pts.map(p => p.x))];
  const all = [...pts, ...markers];
  const ylo = Math.min(...all.map(p => p.y)), yhi = Math.max(...all.map(p => p.y));
  const extra = (yhi - ylo || 1) * .08, ymin = ylo - extra, ymax = yhi + extra;
  const label = (n, step) => n.toLocaleString('pt-BR', {
    maximumFractionDigits: Math.max(3, Math.min(8, Math.ceil(-Math.log10(step || 1)))),
  });
  const ticks = (min, max) => {
    const step = (max - min) / 4;
    return Array.from({ length: 5 }, (_, i) => {
      const value = min + i * step;
      return { value, label: label(value, step) };
    });
  };
  const xTicks = ticks(xmin, xmax), yTicks = ticks(ymin, ymax);
  ctx.clearRect(0, 0, W, H);
  ctx.font = '15px Segoe UI, sans-serif';
  const pad = {
    left: Math.max(79, Math.ceil(Math.max(...yTicks.map(tick => ctx.measureText(tick.label).width))) + 30),
    right: Math.max(21, Math.ceil(ctx.measureText(xTicks.at(-1).label).width / 2) + 4),
    top: 21,
    bottom: 57,
  };
  const X = x => pad.left + (x - xmin) / (xmax - xmin || 1) * (W - pad.left - pad.right);
  const Y = y => H - pad.bottom - (y - ymin) / (ymax - ymin) * (H - pad.top - pad.bottom);
  for (let i = 0; i <= 4; i++) {
    const { value: x, label: xLabel } = xTicks[i];
    const { value: y, label: yLabel } = yTicks[i];
    ctx.strokeStyle = '#d9e7ee';
    ctx.beginPath();
    ctx.moveTo(X(x), Y(ymin)); ctx.lineTo(X(x), Y(ymax));
    ctx.moveTo(X(xmin), Y(y)); ctx.lineTo(X(xmax), Y(y)); ctx.stroke();
    ctx.fillStyle = '#334d64';
    ctx.textAlign = 'center'; ctx.fillText(xLabel, X(x), H - pad.bottom + 22);
    ctx.textAlign = 'right'; ctx.fillText(yLabel, pad.left - 8, Y(y) + 5);
  }
  ctx.textAlign = 'center'; ctx.fillText(xlabel, W / 2, H - 7);
  ctx.save(); ctx.translate(16, H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(ylabel, 0, 0); ctx.restore();
  for (const { color, points, dash = [], dots: showDots = dots } of series) {
    ctx.setLineDash(dash);
    ctx.strokeStyle = color; ctx.lineWidth = 2.7; ctx.beginPath();
    let first = true;
    for (const p of points) {
      if (!Number.isFinite(p.y)) { first = true; continue; }
      if (first) ctx.moveTo(X(p.x), Y(p.y));
      else ctx.lineTo(X(p.x), Y(p.y));
      first = false;
    }
    ctx.stroke();
    if (showDots) for (const p of points.filter(p => Number.isFinite(p.y))) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 3.2, 0, 2 * Math.PI); ctx.fill();
    }
  }
  ctx.setLineDash([]);
  for (const { x, y, color } of markers) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(X(x), Y(y), 5.5, 0, 2 * Math.PI); ctx.fill();
  }
}
