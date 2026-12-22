// DC MOTOR: two rounds in one cartridge. Clear the transistor switch (flyback.js), then hold the speed with PWM (pwm.js).
import { C, W, H, text } from './_kit.js';
import flyback from './flyback.js';
import pwm from './pwm.js';

export default {
  id: 'motor',
  title: 'DC Motor: Switch + PWM',
  goal: `Two rounds. Round 1: ${flyback.goal} Round 2: ${pwm.goal}`,
  controls: [
    ...flyback.controls.slice(0, -1).map(([k, v]) => [k, `Round 1: ${v}`]),
    ...pwm.controls.slice(0, -1).map(([k, v]) => [k, `Round 2: ${v}`]),
    ['Start', 'Pause · Esc exits'],
  ],
  touchNote: pwm.touchNote,
  learned: [...flyback.learned, ...pwm.learned],
  create(api) {
    let card = 0; // seconds left on the "round 2" card
    let game = flyback.create({ ...api, end(r1) {
      if (!r1.win) return api.end(r1);
      card = 2.5;
      api.sfx('win'); api.announce('Round 1 clear. Round 2: PWM speed control.');
      game = pwm.create({ ...api, end: r2 => api.end({ ...r2, score: r1.score + r2.score }) });
    } });
    return {
      get _s() { return game._s; },
      update(dt) { if (card > 0) card -= dt; else game.update(dt); },
      draw(ctx) {
        if (card <= 0) return game.draw(ctx);
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        text(ctx, 'ROUND 1 CLEAR', W / 2, H / 2 - 24, { size: 16, align: 'center', color: C.dim });
        text(ctx, 'ROUND 2: PWM SPEED', W / 2, H / 2 + 12, { size: 28, align: 'center', color: C.red });
      },
    };
  },
};
