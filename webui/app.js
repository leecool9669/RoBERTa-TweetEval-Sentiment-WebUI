const COLORS = {
  negative: '#ff6b6b',
  neutral: '#ffd166',
  positive: '#06d6a0'
};

function clamp01(x){ return Math.max(0, Math.min(1, x)); }

function softmax(arr){
  const m = Math.max(...arr);
  const exps = arr.map(v => Math.exp(v - m));
  const s = exps.reduce((a,b) => a + b, 0);
  return exps.map(v => v / s);
}

function mockInfer(text){
  // 基于简单启发式与随机扰动的“模拟推理”，用于 UI 验收
  const t = (text || '').toLowerCase();
  let bias = 0;
  if (/(good|great|love|excellent|amazing|happy|awesome)/.test(t)) bias += 0.9;
  if (/(bad|terrible|hate|awful|sad|angry|worse)/.test(t)) bias -= 0.9;
  if (t.length < 3) bias += 0;

  const logits = [
    (-0.2 - bias) + (Math.random() - 0.5) * 0.8,  // negative
    (0.0)        + (Math.random() - 0.5) * 0.8,  // neutral
    (-0.2 + bias) + (Math.random() - 0.5) * 0.8   // positive
  ];

  const probs = softmax(logits);
  return {
    negative: clamp01(probs[0]),
    neutral: clamp01(probs[1]),
    positive: clamp01(probs[2])
  };
}

function pickLabel(p){
  let best = 'neutral';
  let bestV = -1;
  for (const k of Object.keys(p)){
    if (p[k] > bestV){ bestV = p[k]; best = k; }
  }
  return best;
}

function drawBarChart(canvas, probs){
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // clear
  ctx.clearRect(0,0,W,H);

  // bg
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(0,0,W,H);

  const labels = ['negative','neutral','positive'];
  const values = labels.map(k => probs[k]);

  // layout
  const pad = 24;
  const barW = 120;
  const gap = 60;
  const originY = H - 52;
  const maxBarH = H - 92;
  const startX = Math.max(pad, (W - (barW*3 + gap*2)) / 2);

  // axes
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, originY);
  ctx.lineTo(W - pad, originY);
  ctx.stroke();

  // grid lines
  for (let i=1;i<=4;i++){
    const y = originY - (maxBarH * i/4);
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(W - pad, y);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '12px ui-sans-serif, system-ui';
    ctx.fillText((i/4).toFixed(2), pad, y - 4);
  }

  // bars
  labels.forEach((k, i) => {
    const v = values[i];
    const x = startX + i*(barW + gap);
    const barH = maxBarH * v;
    const y = originY - barH;

    // bar shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x+2, y+3, barW, barH);

    // bar
    ctx.fillStyle = COLORS[k];
    ctx.fillRect(x, y, barW, barH);

    // value label
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '14px ui-sans-serif, system-ui';
    ctx.fillText(v.toFixed(3), x + 8, y - 10);

    // category label
    ctx.fillStyle = 'rgba(255,255,255,0.80)';
    ctx.font = '13px ui-sans-serif, system-ui';
    ctx.fillText(k, x + 8, originY + 24);
  });
}

function labelToCN(label){
  if (label === 'negative') return 'negative（消极）';
  if (label === 'positive') return 'positive（积极）';
  return 'neutral（中性）';
}

const els = {
  text: document.getElementById('text'),
  run: document.getElementById('run'),
  reset: document.getElementById('reset'),
  pred: document.getElementById('pred'),
  chart: document.getElementById('chart')
};

function run(){
  const p = mockInfer(els.text.value);
  const label = pickLabel(p);
  els.pred.textContent = labelToCN(label);
  drawBarChart(els.chart, p);
}

function reset(){
  els.text.value = '';
  els.pred.textContent = '—';
  const ctx = els.chart.getContext('2d');
  ctx.clearRect(0,0,els.chart.width, els.chart.height);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(0,0,els.chart.width, els.chart.height);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '14px ui-sans-serif, system-ui';
  ctx.fillText('等待运行（模拟）生成概率分布…', 24, 42);
}

els.run.addEventListener('click', run);
els.reset.addEventListener('click', reset);

reset();
