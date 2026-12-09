// PCB COPPER COOLING: Heat Spreader. You design the board while it runs. Add copper layers and
// fan speed to keep a motor-driver chip under 85 °C as its power steps up, spending as little as you can.
import { C, W, H, clamp, text, panel, hud, meter, popups } from './_kit.js';
import { NX, NY, CHIP, T_AIR, T_MAX, BOARD, kIn, hColumns, hAverage, steady, makeTransient } from './_pcbmodel.js';

const STAGE = 20;                       // seconds per power step
const POWERS = [1, 2, 3, 4];            // W
const FANS = [0.5, 1, 1.5, 2, 3, 4];    // m/s
const MAX_N = 4;
const BURN = 4;                         // seconds above 85 °C before the chip fails

// board view
const BX = 34, BY = 52, BW = 370, BH = BW * BOARD.W / BOARD.L;

// temperature → colour: cool dark, through deep red and red, to bone white when very hot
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
  title: 'PCB Copper Cooling',
  goal: `You design the board while it runs. A motor-driver chip steps up from 1 W to 4 W. Add copper layers and fan speed to keep it under ${T_MAX} °C, but every layer and every bit of airflow costs points. Survive all four power steps.`,
  controls: [
    ['▲ ▼', 'Copper layers (0 to 4)'],
    ['◀ ▶', 'Fan speed'],
    ['Start', 'Pause · Esc exits'],
  ],
  learned: [
    'Copper spreads heat sideways. Each 1 oz layer adds about 9 W/m·K to the board along its plane, so the heat reaches more of the surface before it leaves.',
    'Past a few layers the chip barely cools: the whole board area and the air (h × A) set a floor that no amount of copper can beat.',
    'Faster air raises h (in laminar flow it grows with the square root of the speed), which lowers that floor. Copper and fan trade off against each other.',
  ],
  create(api) {
    const pop = popups();
    const sim = makeTransient();
    const off = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(NX, NY) : Object.assign(document.createElement('canvas'), { width: NX, height: NY });
    const octx = off.getContext('2d');
    const img = octx.createImageData(NX, NY);
    const curves = new Map();
    const s = { t: 0, n: 1, fan: 1, chip: T_AIR, burn: 0, score: 0, stage: 0, hot: 0, peakN: 1, flow: 0, done: false };
    let hc = hColumns(FANS[s.fan]);

    const power = () => POWERS[Math.min(POWERS.length - 1, Math.floor(s.t / STAGE))];
    function curve(p, v) {
      const key = p + '|' + v;
      if (!curves.has(key)) curves.set(key, [0, 1, 2, 3, 4].map(n => steady(n, v, p, 700).chip));
      return curves.get(key);
    }

    function finish(win) {
      if (s.done) return;
      s.done = true;
      const v = FANS[s.fan];
      api.end(win
        ? { win: true, score: s.score, headline: `Held a 4 W chip under ${T_MAX} °C with ${s.n} copper layer${s.n === 1 ? '' : 's'} and ${v} m/s of air.`, detail: `Chip at ${s.chip.toFixed(0)} °C at the end. The air limit at that fan speed was ${(T_AIR + 4 / (2 * hAverage(v) * BOARD.L * BOARD.W)).toFixed(0)} °C.` }
        : { win: false, score: s.score, headline: `The chip cooked at ${power()} W: ${s.chip.toFixed(0)} °C for too long.`, detail: 'More copper spreads the heat; more air carries it off. Try both.' });
    }

    return { _s: s,
      update(dt) {
        if (s.done) return;
        const inp = api.input;
        pop.update(dt);
        s.t += dt;
        const stage = Math.min(POWERS.length - 1, Math.floor(s.t / STAGE));
        if (stage !== s.stage) { s.stage = stage; pop.add(`POWER ${POWERS[stage]} W`, BX + BW / 2, BY + BH / 2 - 30, C.red); api.sfx('bad'); api.announce(`Chip power now ${POWERS[stage]} watts`); }

        if (inp.pressed('up') && s.n < MAX_N) { s.n++; api.sfx('select'); }
        if (inp.pressed('down') && s.n > 0) { s.n--; api.sfx('move'); }
        if (inp.pressed('right') && s.fan < FANS.length - 1) { s.fan++; hc = hColumns(FANS[s.fan]); api.sfx('select'); }
        if (inp.pressed('left') && s.fan > 0) { s.fan--; hc = hColumns(FANS[s.fan]); api.sfx('move'); }

        s.chip = sim.step(dt, s.n, hc, power());
        s.flow += dt * FANS[s.fan];

        const cost = s.n * 2 + (FANS[s.fan] - 0.5) * 2.5;
        if (s.chip < T_MAX) {
          s.score = Math.max(0, s.score + (12 - cost) * dt);
          s.burn = Math.max(0, s.burn - dt * 0.5);
        } else {
          s.burn += dt;
          if (s.hot <= 0) { api.sfx('bad'); api.shake(3, 0.2); s.hot = 0.6; }
        }
        s.hot -= dt;
        s.score = Math.round(s.score * 100) / 100;
        if (s.burn >= BURN) return finish(false);
        if (s.t >= STAGE * POWERS.length) finish(true);
      },
      draw(ctx) {
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        const p = power(), v = FANS[s.fan];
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
        // copper layers drawn as edge stripes
        for (let i = 0; i < s.n; i++) { ctx.fillStyle = C.redD; ctx.fillRect(BX + 4 + i * 7, BY + BH + 6, 5, 8); }
        text(ctx, `${s.n} COPPER LAYER${s.n === 1 ? '' : 'S'}`, BX + 4 + MAX_N * 7 + 6, BY + BH + 14, { size: 10, color: C.dim });
        // chip outline
        const cx = BX + CHIP.x0 / NX * BW, cy = BY + CHIP.y0 / NY * BH, cw = (CHIP.x1 - CHIP.x0) / NX * BW, ch = (CHIP.y1 - CHIP.y0) / NY * BH;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(cx, cy, cw, ch);
        text(ctx, 'CHIP', cx + cw / 2, cy - 5, { size: 9, color: C.ink, align: 'center' });
        // airflow arrows along the leading edge
        ctx.strokeStyle = C.faint; ctx.lineWidth = 2;
        for (let j = 0; j < 5; j++) {
          const y = BY + 16 + j * (BH - 32) / 4, x = 6 + ((s.flow * 30 + j * 7) % 18);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y); ctx.lineTo(x + 8, y - 4); ctx.moveTo(x + 12, y); ctx.lineTo(x + 8, y + 4); ctx.stroke();
        }
        text(ctx, `AIR ${v} M/S →`, BX, BY + BH + 34, { size: 10, color: C.dim });
        text(ctx, `h ≈ ${hAverage(v).toFixed(0)} W/m²K`, BX + 150, BY + BH + 34, { size: 10, color: C.dim });
        text(ctx, `k_in ${kIn(s.n).toFixed(1)} W/m·K`, BX + 270, BY + BH + 34, { size: 10, color: C.dim });

        // chip gauge
        panel(ctx, 418, 34, 222, 120, { title: 'CHIP TEMPERATURE' });
        const hot = s.chip >= T_MAX;
        text(ctx, `${s.chip.toFixed(0)} °C`, 430, 88, { size: 30, color: hot ? C.red : C.ink });
        const gx = 430, gy = 104, gw = 198, TMAXG = 130;
        meter(ctx, gx, gy, gw, 12, (s.chip - T_AIR) / (TMAXG - T_AIR), { color: hot ? C.red : C.redD, marks: [(T_MAX - T_AIR) / (TMAXG - T_AIR)] });
        text(ctx, `${T_MAX} °C LIMIT`, gx + gw * (T_MAX - T_AIR) / (TMAXG - T_AIR), gy + 28, { size: 9, color: C.dim, align: 'center' });
        if (s.burn > 0) { meter(ctx, gx, gy + 34, gw, 4, s.burn / BURN, { color: C.red }); }

        // steady-state curve: chip temperature vs copper layers at this power and fan
        panel(ctx, 418, 158, 222, 206, { title: 'STEADY CHIP °C VS LAYERS' });
        const cv = curve(p, v), floor = T_AIR + p / (2 * hAverage(v) * BOARD.L * BOARD.W);
        const px0 = 450, px1 = 624, py0 = 180, py1 = 340, YMAX = 160;
        const X = n => px0 + n / MAX_N * (px1 - px0), Y = t => py1 - clamp((t - T_AIR) / (YMAX - T_AIR), 0, 1) * (py1 - py0);
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0, py1); ctx.lineTo(px1, py1); ctx.stroke();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(px0, Y(T_MAX)); ctx.lineTo(px1, Y(T_MAX)); ctx.stroke();
        ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(px0, Y(floor)); ctx.lineTo(px1, Y(floor)); ctx.stroke();
        ctx.setLineDash([]);
        text(ctx, '85', px0 - 6, Y(T_MAX) + 3, { size: 9, color: C.red, align: 'right' });
        text(ctx, 'AIR LIMIT', px1, Y(floor) - 4, { size: 8, color: C.dim, align: 'right' });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
        cv.forEach((t, n) => (n ? ctx.lineTo(X(n), Y(t)) : ctx.moveTo(X(n), Y(t)))); ctx.stroke();
        cv.forEach((t, n) => {
          ctx.fillStyle = n === s.n ? C.red : C.ink; const r = n === s.n ? 5 : 3;
          ctx.fillRect(X(n) - r, Y(t) - r, r * 2, r * 2);
          text(ctx, String(n), X(n), py1 + 12, { size: 9, color: n === s.n ? C.red : C.dim, align: 'center' });
        });
        if (cv[0] > YMAX) text(ctx, `${cv[0].toFixed(0)}↑`, X(0) + 6, py0 + 10, { size: 9, color: C.dim });

        // footer
        ctx.fillStyle = C.bg2; ctx.fillRect(0, 368, W, 112);
        const cost = s.n * 2 + (v - 0.5) * 2.5;
        text(ctx, `▲ ▼ COPPER LAYERS: ${s.n}`, 12, 394, { size: 12 });
        text(ctx, `◀ ▶ FAN: ${v} M/S`, 230, 394, { size: 12 });
        text(ctx, `COST ${cost.toFixed(1)}/S · EARN 12/S UNDER ${T_MAX} °C`, 400, 394, { size: 10, color: C.dim });
        text(ctx, hot ? `TOO HOT! The chip fails after ${BURN} s above ${T_MAX} °C. Add copper or air.` : 'More copper spreads the heat. More air carries it away. Both cost points.', 12, 424, { size: 11, color: hot ? C.red : C.ink });
        text(ctx, 'Graph: where the chip settles for each layer count. See it flatten at the air limit.', 12, 448, { size: 10, color: C.dim });
        pop.draw(ctx);
      },
    };
  },
};
