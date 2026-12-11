// HEAT SPREADER (PCB Copper & Fin Cooling): you design the cooling while the chip runs.
// Copper layers spread heat through the board, an aluminium heat sink (four fin shapes, same metal)
// adds area on the chip, and the fan raises h. Keep the chip under 85 °C for the least cost.
import { C, W, H, clamp, text, panel, hud, meter, popups } from './_kit.js';
import { NX, NY, CHIP, T_AIR, T_MAX, BOARD, kIn, hColumns, hAverage, steady, makeTransient, SINKS, sink } from './_pcbmodel.js';

const STAGE = 20;                       // seconds per power step
const POWERS = [1, 2, 4, 6];            // W
const FANS = [0.5, 1, 1.5, 2, 3, 4];    // m/s
const MAX_N = 4;
const BURN = 4;                         // seconds above 85 °C before the chip fails
const EARN = 14;                        // points per second while under 85 °C
const COST = { layer: 2, sink: 3, fan: v => (v - 0.5) * 2.5 };

const BX = 34, BY = 52, BW = 370, BH = BW * BOARD.W / BOARD.L;

const STOPS = [[25, [20, 18, 20]], [32, [62, 22, 32]], [45, [140, 34, 50]], [60, [200, 60, 76]], [85, [236, 120, 128]], [110, [236, 230, 220]]];
function colour(t) {
  if (t <= STOPS[0][0]) return STOPS[0][1];
  for (let i = 1; i < STOPS.length; i++) {
    const [t1, c1] = STOPS[i];
    if (t <= t1) {
      const [t0, c0] = STOPS[i - 1], k = (t - t0) / (t1 - t0);
      return c0.map((v, j) => v + (c1[j] - v) * k);
    }
  }
  return STOPS[STOPS.length - 1][1];
}

export default {
  id: 'pcb',
  title: 'Heat Spreader',
  goal: `You design the cooling while the board runs. A motor-driver chip steps up from 1 W to 6 W. Use copper layers, an aluminium heat sink (four fin shapes, same amount of metal) and the fan to keep it under ${T_MAX} °C. Everything costs points, so find the cheapest mix that survives.`,
  controls: [
    ['▲ ▼', 'Copper layers (0 to 4)'],
    ['◀ ▶', 'Fan speed'],
    ['A / Space', 'Next heat sink: none, plates, triangles, pins, cones'],
    ['B / Shift', 'Previous heat sink'],
    ['Start', 'Pause · Esc exits'],
  ],
  learned: [
    'Copper layers spread the heat sideways through the board, so more of its surface works. Past a few layers that stops helping: the board area and the air set a floor.',
    'A heat sink adds area right on the chip. With the same aluminium, each shape sheds efficiency × h × area: here the cone is the most efficient fin, but the plates win because they have the most area. (Every shape uses the same h in this game.)',
    'Copper and fins attack different limits, so they stack. The best strategy is the cheapest mix of copper, fins and airflow that keeps the chip safe at full power.',
  ],
  create(api) {
    const pop = popups();
    const sim = makeTransient();
    const off = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(NX, NY) : Object.assign(document.createElement('canvas'), { width: NX, height: NY });
    const octx = off.getContext('2d');
    const img = octx.createImageData(NX, NY);
    const cache = new Map();
    const s = { t: 0, n: 1, fan: 1, sk: 0, chip: T_AIR, burn: 0, score: 0, stage: 0, hot: 0, flow: 0, done: false };
    let hc = hColumns(FANS[s.fan]);
    let gs = 0;

    const power = () => POWERS[Math.min(POWERS.length - 1, Math.floor(s.t / STAGE))];
    const setSink = () => { gs = sink(SINKS[s.sk].id, FANS[s.fan]).G; };
    // the model is linear, so solve once at 1 W per setup and scale by the power
    const base = (n, skId, v) => {
      const key = n + '|' + skId + '|' + v;
      if (!cache.has(key)) cache.set(key, steady(n, v, 1, 500, null, sink(skId, v).G).chip - T_AIR);
      return cache.get(key);
    };
    const settle = (n, skId, v, p) => T_AIR + p * base(n, skId, v);
    // warm the cache a little each frame, nearest setups first, so changes never stutter
    const queue = [];
    for (const df of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) for (let n = 0; n <= MAX_N; n++) for (const k of SINKS) queue.push([n, k.id, df]);

    function finish(win) {
      if (s.done) return;
      s.done = true;
      const v = FANS[s.fan], sk = SINKS[s.sk];
      const mix = `${s.n} copper layer${s.n === 1 ? '' : 's'}, ${sk.id === 'none' ? 'no heat sink' : sk.name.toLowerCase() + ' fins'} and ${v} m/s of air`;
      api.end(win
        ? { win: true, score: Math.floor(s.score), headline: `Held a 6 W chip under ${T_MAX} °C with ${mix}.`, detail: `Chip at ${s.chip.toFixed(0)} °C at the end.` }
        : { win: false, score: Math.floor(s.score), headline: `The chip cooked at ${power()} W: ${s.chip.toFixed(0)} °C for too long.`, detail: `You had ${mix}. Copper spreads, fins add area, air carries it off. Mix them.` });
    }

    return { _s: s,
      update(dt) {
        if (s.done) return;
        const inp = api.input;
        pop.update(dt);
        s.t += dt;
        const stage = Math.min(POWERS.length - 1, Math.floor(s.t / STAGE));
        if (stage !== s.stage) { s.stage = stage; pop.add(`POWER ${POWERS[stage]} W`, BX + BW / 2, BY + 30, C.red); api.sfx('bad'); api.announce(`Chip power now ${POWERS[stage]} watts`); }

        if (inp.pressed('up') && s.n < MAX_N) { s.n++; api.sfx('select'); }
        if (inp.pressed('down') && s.n > 0) { s.n--; api.sfx('move'); }
        if (inp.pressed('right') && s.fan < FANS.length - 1) { s.fan++; hc = hColumns(FANS[s.fan]); setSink(); api.sfx('select'); }
        if (inp.pressed('left') && s.fan > 0) { s.fan--; hc = hColumns(FANS[s.fan]); setSink(); api.sfx('move'); }
        if (inp.pressed('a')) { s.sk = (s.sk + 1) % SINKS.length; setSink(); api.sfx('select'); api.announce(SINKS[s.sk].name); }
        if (inp.pressed('b')) { s.sk = (s.sk + SINKS.length - 1) % SINKS.length; setSink(); api.sfx('move'); api.announce(SINKS[s.sk].name); }

        for (let budget = 2; budget > 0 && queue.length; ) {
          const [n, id, df] = queue.shift(), f = s.fan + df;
          if (f < 0 || f >= FANS.length || cache.has(n + '|' + id + '|' + FANS[f])) continue;
          base(n, id, FANS[f]); budget--;
        }
        s.chip = sim.step(dt, s.n, hc, power(), gs);
        s.flow += dt * FANS[s.fan];

        const cost = s.n * COST.layer + (s.sk ? COST.sink : 0) + COST.fan(FANS[s.fan]);
        if (s.chip < T_MAX) {
          s.score = Math.max(0, s.score + (EARN - cost) * dt);
          s.burn = Math.max(0, s.burn - dt * 0.5);
        } else {
          s.burn += dt;
          if (s.hot <= 0) { api.sfx('bad'); api.shake(3, 0.2); s.hot = 0.6; }
        }
        s.hot -= dt;
        if (s.burn >= BURN) return finish(false);
        if (s.t >= STAGE * POWERS.length) finish(true);
      },
      draw(ctx) {
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        const p = power(), v = FANS[s.fan], sk = SINKS[s.sk];
        const left = Math.max(0, STAGE * POWERS.length - s.t);
        hud(ctx, [['TIME', Math.ceil(left)], ['CHIP', `${p} W`, true], ['SCORE', Math.floor(s.score)], ['NEXT', s.stage < 3 ? `${POWERS[s.stage + 1]} W IN ${Math.ceil(STAGE - (s.t % STAGE))}` : 'LAST']]);

        // board heat map
        panel(ctx, 0, 34, 414, 330, { title: `TOP VIEW · ${BOARD.L * 1000} × ${BOARD.W * 1000} MM BOARD` });
        const T = sim.T;
        for (let k = 0; k < T.length; k++) {
          const c = colour(T[k]);
          img.data[k * 4] = c[0]; img.data[k * 4 + 1] = c[1]; img.data[k * 4 + 2] = c[2]; img.data[k * 4 + 3] = 255;
        }
        octx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, BX, BY, BW, BH);
        ctx.imageSmoothingEnabled = false;
        ctx.strokeStyle = C.dim; ctx.lineWidth = 2; ctx.strokeRect(BX - 1, BY - 1, BW + 2, BH + 2);
        for (let i = 0; i < s.n; i++) { ctx.fillStyle = C.redD; ctx.fillRect(BX + 4 + i * 7, BY + BH + 6, 5, 8); }
        text(ctx, `${s.n} COPPER LAYER${s.n === 1 ? '' : 'S'}`, BX + 4 + MAX_N * 7 + 6, BY + BH + 14, { size: 10, color: C.dim });
        text(ctx, sk.id === 'none' ? 'NO HEAT SINK' : `${sk.name} FINS`, BX + BW, BY + BH + 14, { size: 10, color: sk.id === 'none' ? C.dim : C.ink, align: 'right' });

        // chip and heat sink (top view)
        const cx = BX + CHIP.x0 / NX * BW, cy = BY + CHIP.y0 / NY * BH, cw = (CHIP.x1 - CHIP.x0) / NX * BW, ch = (CHIP.y1 - CHIP.y0) / NY * BH;
        if (sk.id !== 'none') {
          ctx.fillStyle = 'rgba(167,159,151,.35)'; ctx.fillRect(cx - 3, cy - 3, cw + 6, ch + 6);
          ctx.fillStyle = C.ink;
          if (sk.id === 'rect' || sk.id === 'tri') {
            for (let i = 0; i < 5; i++) { const y = cy + (i + 0.5) * ch / 5; ctx.fillRect(cx - 2, y - (sk.id === 'tri' ? 2 : 1), cw + 4, sk.id === 'tri' ? 4 : 2); }
          } else {
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
              const x = cx + (i + 0.5) * cw / 4, y = cy + (j + 0.5) * ch / 4, r = sk.id === 'cone' ? 4 : 2.5;
              ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
              if (sk.id === 'cone') { ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, 7); ctx.fill(); ctx.fillStyle = C.ink; }
            }
          }
        }
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(cx, cy, cw, ch);
        text(ctx, 'CHIP', cx + cw / 2, cy - 7, { size: 9, color: C.ink, align: 'center' });
        ctx.strokeStyle = C.faint; ctx.lineWidth = 2;
        for (let j = 0; j < 5; j++) {
          const y = BY + 16 + j * (BH - 32) / 4, x = 6 + ((s.flow * 30 + j * 7) % 18);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y); ctx.lineTo(x + 8, y - 4); ctx.moveTo(x + 12, y); ctx.lineTo(x + 8, y + 4); ctx.stroke();
        }
        text(ctx, `AIR ${v} M/S →`, BX, BY + BH + 34, { size: 10, color: C.dim });
        text(ctx, `h ≈ ${hAverage(v).toFixed(0)} W/m²K`, BX + 150, BY + BH + 34, { size: 10, color: C.dim });
        text(ctx, `k_in ${kIn(s.n).toFixed(1)} W/m·K`, BX + 270, BY + BH + 34, { size: 10, color: C.dim });

        // chip gauge
        panel(ctx, 418, 34, 222, 92, { title: 'CHIP TEMPERATURE' });
        const hot = s.chip >= T_MAX, TMAXG = 130;
        text(ctx, `${s.chip.toFixed(0)} °C`, 430, 80, { size: 26, color: hot ? C.red : C.ink });
        meter(ctx, 430, 92, 198, 10, (s.chip - T_AIR) / (TMAXG - T_AIR), { color: hot ? C.red : C.redD, marks: [(T_MAX - T_AIR) / (TMAXG - T_AIR)] });
        text(ctx, `${T_MAX} °C LIMIT`, 430 + 198 * (T_MAX - T_AIR) / (TMAXG - T_AIR), 116, { size: 8, color: C.dim, align: 'center' });
        if (s.burn > 0) meter(ctx, 430, 104, 198, 3, s.burn / BURN, { color: C.red });

        // steady chip temperature vs copper layers, with the current heat sink
        panel(ctx, 418, 130, 222, 116, { title: 'SETTLES AT (°C) VS LAYERS' });
        const cv = [0, 1, 2, 3, 4].map(n => settle(n, sk.id, v, p));
        const floor = T_AIR + p / (2 * hAverage(v) * BOARD.L * BOARD.W + sink(sk.id, v).G);
        const px0 = 448, px1 = 624, py0 = 148, py1 = 228, YMAX = 140;
        const X = n => px0 + n / MAX_N * (px1 - px0), Y = t => py1 - clamp((t - T_AIR) / (YMAX - T_AIR), 0, 1) * (py1 - py0);
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0, py1); ctx.lineTo(px1, py1); ctx.stroke();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(px0, Y(T_MAX)); ctx.lineTo(px1, Y(T_MAX)); ctx.stroke();
        ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(px0, Y(floor)); ctx.lineTo(px1, Y(floor)); ctx.stroke();
        ctx.setLineDash([]);
        text(ctx, '85', px0 - 5, Y(T_MAX) + 3, { size: 8, color: C.red, align: 'right' });
        text(ctx, 'AIR LIMIT', px1, Y(floor) - 3, { size: 7, color: C.dim, align: 'right' });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
        cv.forEach((t, n) => (n ? ctx.lineTo(X(n), Y(t)) : ctx.moveTo(X(n), Y(t)))); ctx.stroke();
        cv.forEach((t, n) => {
          ctx.fillStyle = n === s.n ? C.red : C.ink; const r = n === s.n ? 4 : 2.5;
          ctx.fillRect(X(n) - r, Y(t) - r, r * 2, r * 2);
          text(ctx, String(n), X(n), py1 + 11, { size: 8, color: n === s.n ? C.red : C.dim, align: 'center' });
        });
        if (cv[0] > YMAX) text(ctx, `${cv[0].toFixed(0)}↑`, X(0) + 6, py0 + 8, { size: 8, color: C.dim });

        // fin shapes compared: same aluminium, current copper, fan and power
        panel(ctx, 418, 250, 222, 114, { title: 'FIN SHAPES · SAME ALUMINIUM' });
        SINKS.slice(1).forEach((f, i) => {
          const y = 274 + i * 22, t = settle(s.n, f.id, v, p), eta = sink(f.id, v).eta, sel = f.id === sk.id;
          text(ctx, f.short, 426, y + 8, { size: 9, color: sel ? C.red : C.dim });
          meter(ctx, 468, y, 112, 9, (t - T_AIR) / (TMAXG - T_AIR), { color: t >= T_MAX ? C.red : sel ? C.redD : C.faint, marks: [(T_MAX - T_AIR) / (TMAXG - T_AIR)] });
          text(ctx, `${t.toFixed(0)}°`, 584, y + 8, { size: 9, color: sel ? C.ink : C.dim });
          text(ctx, `η${Math.round(eta * 100)}`, 634, y + 8, { size: 8, color: C.dim, align: 'right' });
        });

        // footer
        ctx.fillStyle = C.bg2; ctx.fillRect(0, 368, W, 112);
        const cost = s.n * COST.layer + (s.sk ? COST.sink : 0) + COST.fan(v);
        text(ctx, `▲▼ LAYERS ${s.n}`, 12, 392, { size: 11 });
        text(ctx, `◀▶ FAN ${v} M/S`, 130, 392, { size: 11 });
        text(ctx, `A/B SINK: ${sk.short}`, 270, 392, { size: 11 });
        text(ctx, `COST ${cost.toFixed(1)}/S · EARN ${EARN}/S`, 628, 392, { size: 10, color: C.dim, align: 'right' });
        text(ctx, hot ? `TOO HOT! The chip fails after ${BURN} s above ${T_MAX} °C. Add copper, fins or air.` : 'Copper spreads heat. Fins add area on the chip. Air carries it all away.', 12, 422, { size: 11, color: hot ? C.red : C.ink });
        text(ctx, 'Bars: where the chip settles with each fin shape. η is the fin efficiency.', 12, 446, { size: 10, color: C.dim });
        pop.draw(ctx);
      },
    };
  },
};
