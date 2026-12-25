// The browser's copy of roadlabel/detect.py, boxes.py and routes.py: from raw model numbers to final labels.
// tests/test_web.py runs both on the same input and compares them.

function overlap([ax1, ay1, ax2, ay2], [bx1, by1, bx2, by2]) {
  const w = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1)), h = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
  const both = (ax2 - ax1) * (ay2 - ay1) + (bx2 - bx1) * (by2 - by1) - w * h;
  return both > 0 ? w * h / both : 0;
}
const logit = (v) => { const p = Math.min(1 - 1e-4, Math.max(1e-4, v)); return Math.log(p / (1 - p)); };

function readModel(logits, raw, width, height, rules) {
  const kinds = rules.classes.length, count = logits.length / kinds;
  const all = Array.from(logits, (v, i) => ({ i, score: 1 / (1 + Math.exp(-v)) }));
  const found = [];
  for (const { i, score } of all.sort((a, b) => b.score - a.score).slice(0, count)) {
    if (score <= rules.keep_above) break;
    const at = Math.floor(i / kinds) * 4, [x, y, w, h] = raw.slice(at, at + 4);
    const box = [(x - w / 2) * width, (y - h / 2) * height, (x + w / 2) * width, (y + h / 2) * height];
    if (box[2] <= box[0] || box[3] <= box[1]) continue;
    const label = i % kinds;
    if (!found.some((f) => f.label === label && overlap(f.box, box) >= rules.repeat)) found.push({ box, label, score });
  }
  return found;
}

function oneLabelPerBox(found, rules) {
  let left = found.filter((f) => f.score >= rules.show_above / 2);
  const kept = [];
  while (left.length) {
    const [best, ...rest] = left, same = rest.filter((f) => overlap(best.box, f.box) >= rules.same_box);
    kept.push({ ...best, rival: Math.max(0, ...same.filter((f) => f.label !== best.label).map((f) => f.score)) });
    left = rest.filter((f) => !same.includes(f));
  }
  return kept.filter((f) => f.score >= rules.show_above);
}

export function judge(logits, raw, width, height, rules) {
  const kept = oneLabelPerBox(readModel(logits, raw, width, height, rules), rules);
  const kinds = rules.classes.length, w = rules.weights, scale = 1280 / Math.max(width, height);
  const crowd = Math.log1p(kept.filter((f) => f.score >= 0.3).length);
  return kept.map((f) => {
    const [x1, y1, x2, y2] = f.box;
    const size = Math.log(Math.max((x2 - x1) * (y2 - y1), 1) * scale ** 2) / 2 - Math.log(64);
    const touching = Math.max(0, ...kept.filter((o) => o !== f).map((o) => overlap(f.box, o.box)));
    const shared = [size, size ** 2, logit(Math.max(f.rival, 0.01)), touching, crowd];
    const sum = w[f.label] + w[kinds + f.label] * logit(f.score) + shared.reduce((s, v, i) => s + v * w[2 * kinds + i], 0);
    const chance = 1 / (1 + Math.exp(-Math.min(30, Math.max(-30, sum))));
    return { box: f.box, name: rules.classes[f.label], chance, sure: rules.threshold !== null && chance >= rules.threshold };
  }).filter((f) => f.chance >= rules.weak_below);
}
