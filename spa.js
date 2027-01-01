// Suds live on the same cross sections as the hair. A snapshot contains only
// those anchors, never the airborne particles or a running shower.
(() => {
  'use strict';
  const H = SalonHair, A = SalonArt;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  const suds = [], particles = [], sprites = [];
  const limit = 76;
  let jet = null, nextBurst = 0, clock = 0;

  function clear() {
    suds.length = particles.length = 0;
    jet = null;
    nextBurst = clock = 0;
  }

  function capture() {
    return suds.map(({i, t, k, size, shape}) => ({i, t, k, size, shape}));
  }

  function restore(saved) {
    clear();
    if (!Array.isArray(saved)) return;
    for (const item of saved.slice(0, limit)) {
      if (!item) continue;
      const {i, t, k, size, shape} = item;
      if (Number.isInteger(i) && H.guides[i] && Number.isInteger(shape) &&
        shape >= 0 && shape < 5 && [t, k, size].every(Number.isFinite) &&
        t >= 0 && t <= 1.4 && Math.abs(k) <= 1 && size >= 22 && size <= 36) {
        suds.push({i, t, k, size, shape, age: 1});
      }
    }
  }

  // Travel along the ribbon at t, and across it at signed offset k.
  function ribbon(row, t) {
    const end = row[row.length - 1];
    const q = clamp(t / end.t, 0, 1) * (row.length - 1);
    const j = Math.floor(q), a = row[j], b = row[Math.ceil(q)];
    const lerp = key => a[key] + (b[key] - a[key]) * (q - j);
    return {x: lerp('x'), y: lerp('y'), rx: lerp('rx'), ry: lerp('ry')};
  }

  function anchor(p, meshes) {
    const a = ribbon(meshes[p.i], p.t);
    const x = a.x + p.k * a.rx, y = a.y + p.k * a.ry;
    const eye = Math.hypot(Math.abs(x) - 93, y - 349);
    // Leave the lashes and cheeks clear even if a lock is combed inward.
    const r = Math.min(p.size, Math.max(0, eye - 66) * .60, (359 - Math.abs(x)) * .69);
    return {x, y, r};
  }

  function lather(x, y, meshes, hit) {
    const {i, t} = hit, a = ribbon(meshes[i], t);
    const dot = (x - a.x) * a.rx + (y - a.y) * a.ry;
    const k = clamp(dot / Math.max(1, a.rx ** 2 + a.ry ** 2), -.89, .89);
    const fresh = {i, t, k, size: rand(24, 34), shape: Math.floor(rand(0, 5)), age: 0};
    const at = anchor(fresh, meshes);
    if (at.r < 11) return false;
    for (const p of suds) {
      const q = anchor(p, meshes);
      if (Math.hypot(q.x - at.x, q.y - at.y) > 35) continue;
      if (p.size >= 36) return false;
      p.age = Math.min(p.age, .11);
      p.size = Math.min(36, p.size + 3);
      return true;
    }
    if (suds.length === limit) suds.shift();
    suds.push(fresh);
    return true;
  }

  function burst(x, y, kind, count) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const drop = kind === 'rinse', wind = kind === 'dry';
      particles.push({
        kind, x: x + rand(-24, 24), y: y + rand(-15, 14),
        vx: wind ? rand(160, 290) : drop ? rand(-172, 172) : rand(-64, 64),
        vy: drop ? rand(-275, -105) : rand(-140, -57),
        life: drop ? rand(.4, .69) : rand(.72, 1.46),
        r: drop ? rand(3.5, 8.2) : rand(7, 21), age: 0
      });
    }
    if (particles.length > 56) particles.splice(0, particles.length - 56);
  }

  function apply(tool, x, y, meshes) {
    const foam = tool === 'foam', rinse = tool === 'rinse';
    if (!foam && !rinse && tool !== 'dry') return false;
    if (Math.hypot(Math.abs(x) - 93, y - 349) < 65) return false;
    const hit = H.pick(meshes, x, y, foam ? 19 : 40)[0];
    let changed = false;
    if (foam) {
      if (!hit) return false;
      changed = lather(x, y, meshes, hit);
    } else {
      for (let j = suds.length - 1; j >= 0; j--) {
        const p = anchor(suds[j], meshes);
        if (Math.hypot(p.x - x, p.y - y) > (rinse ? 102 : 81)) continue;
        suds.splice(j, 1);
        if (particles.length < 45) burst(p.x, p.y, rinse ? 'rinse' : 'dry', 2);
        changed = true;
      }
      if (!hit && !changed) return false;
      if (!jet || jet.tool !== tool || jet.age > .25) {
        jet = {tool, x, y, age: 0, elapsed: 0};
        nextBurst = 0;
      } else Object.assign(jet, {x, y, age: 0});
    }
    if (clock >= nextBurst || foam && jet) {
      if (foam) jet = null;
      burst(x, y, foam || rinse ? tool : 'glint', foam ? 3 : rinse ? 5 : 2);
      nextBurst = clock + (foam ? .092 : .072);
    }
    window.SalonSound?.play(tool);
    return changed;
  }

  // Pre-render the glossy spherical shells and foam clusters once. The lighter
  // shell has a clear centre, leaving the colours beneath it visible.
  function soap(c, x, y, r, clear) {
    c.save();
    c.translate(x, y); c.scale(r, r);
    const {el, rad, lin, shine, line} = A.paint(c);
    const body = clear
      ? rad(-.08, -.08, 1.11, '#edffff10', [.54, '#cefcff23'], [.82, '#a2fff688'], '#c4daffe9')
      : rad(-.21, -.28, 1.32, '#fffefeea', [.6, '#edfdfff0'], [.83, '#bef2fff8'], '#aebfeff7');
    const rim = lin(-.65, -.73, .72, .76, '#ffffff', '#8ee9ff', '#ffdcfc', '#a3e2ff', '#fff6ba');
    el(0, 0, 1, 1, body, rim, .096);
    if (clear) {
      line('M-.73 .36 Q-.56 .82 .14 .84', lin(-.68, .44, .14, .84, '#95e8ff', '#ffbbfa', '#fff6c4'), .105);
      line('M.64 -.46 Q.85 -.13 .79 .09', '#f2fdffba', .066);
    }
    shine(-.42, -.55, .294, .138, -.67);
    shine(-.03, -.76, .108, .077, -.34);
    shine(.50, .58, .19, .073, -.71, '#ffffffda');
    c.restore();
  }

  function sprite(id) {
    if (sprites[id]) return sprites[id];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 280;
    const c = cv.getContext('2d');
    c.translate(140, 140);
    if (id === 5) {
      soap(c, 0, 0, 131, true);
    } else {
      const {glow} = A.paint(c);
      glow(0, 28, 132, 91, '#70375a8c');
      const n = id % 2 ? 6 : 7;
      for (let j = 0; j < n; j++) {
        const a = j * TAU / n + id * .96;
        soap(c, 68 * Math.cos(a), 54 * Math.sin(a), 39 + 16 * Math.cos(a * 3 + id), false);
      }
      soap(c, 0, -8, 56, false);
      for (let j = 0; j < 4; j++) {
        const a = j * TAU / 4 + id * 1.32;
        soap(c, 88 * Math.cos(a), 72 * Math.sin(a), 9 + j * 4, true);
      }
      soap(c, 51 * Math.sin(id + 1), 21, 33, true);
    }
    return sprites[id] = cv;
  }

  function drawFoam(c, dt, seconds, meshes) {
    for (const p of suds) {
      const {x, y, r} = anchor(p, meshes);
      if (r <= 1) continue;
      p.age = Math.min(1, p.age + dt);
      const a = seconds * 2.8 + p.i + p.t * 19;
      const u = reduced || !dt ? 1 : Math.min(1, p.age / .28);
      const pop = 1 - .46 * (1 - u) ** 3 + Math.sin(u * Math.PI) * .15;
      const w = r * 1.85 * pop;
      const h = w * (reduced ? 1 : 1 + .035 * Math.sin(a));
      c.drawImage(sprite(p.shape), x - w, y - h, w * 2, h * 2);
      const glint = reduced ? .45 : Math.max(0, Math.sin(a * 1.5)) ** 4;
      if (glint > .05) A.star(c, x + w * .31, y - h * .55, glint * r * .53, '#fffde9', .21);
    }
  }

  function shower(c, elapsed) {
    const {lin} = A.paint(c);
    const sky = lin(0, -110, 0, 21, '#fcffff00', '#83eaffec', '#4abbffee', '#90f9ffee');
    c.lineCap = 'round';
    for (let j = -3; j <= 3; j++) {
      const x = j * 17 + Math.sin(elapsed * 24 + j) * 3;
      const y = 8 + Math.sin(j * 31 + elapsed * 30) * 7;
      const point = u => [(-18 + j * 4) * (1 - u) ** 2 + 2 * (x * .59 - 5) * u * (1 - u) + x * u * u,
        -99 + 38 * u + (y + 61) * u * u];
      c.beginPath();
      c.moveTo(...point(0));
      c.quadraticCurveTo(x * .59 - 5, -80, x, y);
      c.strokeStyle = sky; c.lineWidth = j % 2 ? 8 : 6; c.stroke();
      // Animated white segments on the curved jets.
      c.lineWidth = 2.4; c.strokeStyle = '#edffff';
      for (let k = 0; k < 2; k++) {
        const t = .16 + (j * .19 + elapsed * 3.62 + k * .5 + 1) % .79;
        c.beginPath(); c.moveTo(...point(t)); c.lineTo(...point(Math.min(1, t + .116))); c.stroke();
      }
    }
    const {el, glow} = A.paint(c);
    glow(0, 8, 74, 30, '#ecffffcf');
    for (let i = 0; i < 9; i++) {
      const t = (i * .47 + elapsed * 4) % 1;
      el(i * 13 - 52, 6 - 12 * Math.sin(t * Math.PI), 7, 5.2, '#a8f6ffd3', '#ffffffd9', 1.9);
    }
  }

  function breeze(c, elapsed) {
    const {lin, line} = A.paint(c);
    const wave = lin(-32, 0, 124, 0, '#a7f9ff00', '#b3fffdd4', '#c2ebffc4', '#c4ffff00');
    for (let n = -2; n <= 2; n++) {
      const phase = 16 * elapsed + n * 51;
      const path = new Path2D();
      path.moveTo(-30, n * 9);
      path.bezierCurveTo(18, n * 11 - 18 * Math.cos(phase), 63, n * 18 + 24 * Math.sin(phase), 130, n * 25 - 8);
      line(path, wave, 10);
      c.save();
      c.setLineDash([32 + n * 3, 46 - n * 2]); c.lineDashOffset = -elapsed * 402 + n * 12;
      line(path, '#fffffff0', 3.6);
      c.restore();
    }
    c.save();
    c.translate(118 + 9 * Math.cos(elapsed * 17), -19 + Math.sin(elapsed * 10) * 6);
    line('M-45 5 Q-22 12 1 0 C32 -18 2 -40 -8 -24 Q-14 -12 -1 -13', '#ffffffcc', 4);
    c.restore();
  }

  function drawParticles(c, dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i], t = p.age += dt, u = t / p.life;
      if (u >= 1) { particles.splice(i, 1); continue; }
      const drop = p.kind === 'rinse', glint = p.kind === 'glint';
      const x = p.x + p.vx * t + (drop ? 0 : Math.sin(t * 5) * 11) + (glint ? t * 127 : 0);
      const y = p.y + p.vy * t + (drop ? 635 : glint ? 58 : 0) * t * t;
      if (Math.hypot(Math.abs(x) - 93, y - 349) < 65) continue;
      c.save(); c.translate(x, y);
      c.globalAlpha *= clamp((1 - u) * 3, 0, 1);
      const r = p.r * (1 + .13 * Math.sin(u * TAU));
      if (drop) {
        const {el, shine} = A.paint(c);
        c.rotate(Math.atan2(p.vy + 1270 * t, p.vx));
        el(0, 0, r * 1.45, r * .8, '#5edbfbe3', '#e9ffff', 1.65);
        shine(r * .4, -r * .27, r * .48, r * .22, .3);
      } else if (glint) {
        A.star(c, 0, 0, r * .76, '#fffac9', t * 3);
      } else {
        c.drawImage(sprite(5), -r, -r, 2 * r, 2 * r);
        if (p.r > 14) A.star(c, -.54 * r, -.65 * r, r * .51, '#fffdf1', t * 2);
      }
      c.restore();
    }
  }

  function draw(c, dt, time, meshes) {
    clock += dt;
    if (!suds.length && !jet && !particles.length) return;
    c.save();
    drawFoam(c, dt, time * .001, meshes);
    if (jet && dt) {
      jet.age += dt; jet.elapsed += dt;
      if (jet.age >= .43) jet = null;
      else {
        c.save();
        if (jet.tool === 'dry') {
          // Keep the curls on the hair even at the edge of the canvas.
          const edge = jet.x < 0 && Math.abs(jet.y - 349) < 110 ? -146 : 359;
          const start = Math.min(jet.x - 12, edge - 80);
          c.translate(start, jet.y);
          c.scale(Math.min(1, (edge - start) / 142), 1);
        } else {
          let x = jet.x;
          if (jet.y > 268 && jet.y < 508) x = (x < 0 ? -1 : 1) * Math.max(206, Math.abs(x));
          c.translate(x, jet.y);
        }
        c.globalAlpha *= clamp((.43 - jet.age) * 5.5, 0, 1);
        (jet.tool === 'rinse' ? shower : breeze)(c, reduced ? 0 : jet.elapsed);
        c.restore();
      }
    }
    if (dt) drawParticles(c, dt);
    c.restore();
  }

  window.SalonSpa = {apply, draw, clear, hasFoam: () => suds.length > 0, capture, restore};
})();
