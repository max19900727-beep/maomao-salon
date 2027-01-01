// The studio draws polish and decorations in each nail's local frame.
(() => {
  'use strict';
  const slots = [
    { x: -262, y: 347, w: 104, h: 130, angle: -.61 },
    { x: -149, y: 201, w: 109, h: 141, angle: -.23 },
    { x: 0, y: 163, w: 114, h: 146, angle: .012 },
    { x: 149, y: 194, w: 110, h: 141, angle: .24 },
    { x: 265, y: 329, w: 100, h: 126, angle: .53 }
  ];
  const beds = new Map();
  function nail(ctx, { w, h }) {
    const key = w + '/' + h;
    if (!beds.has(key)) {
      const p = new Path2D();
      p.moveTo(0, -.5 * h);
      p.bezierCurveTo(.38 * w, -.5 * h, .5 * w, -.407 * h, .5 * w, -.078 * h);
      p.bezierCurveTo(.5 * w, .289 * h, .373 * w, .5 * h, 0, .5 * h);
      p.bezierCurveTo(-.373 * w, .5 * h, -.5 * w, .289 * h, -.5 * w, -.078 * h);
      p.bezierCurveTo(-.5 * w, -.407 * h, -.38 * w, -.5 * h, 0, -.5 * h);
      p.closePath();
      beds.set(key, p);
    }
    return beds.get(key);
  }

  // A continuous silhouette lets each plush fingertip blend into the paw.
  const paw = new Path2D(`
    M-170 758 Q-169 690 -181 660 Q-168 668 -162 681
    Q-169 647 -178 630 Q-165 636 -159 645 Q-154 571 -179 536
    Q-238 510 -247 470 Q-224 480 -239 462
    Q-278 453 -293 422 Q-266 431 -290 415
    C-331 391 -358 328 -326 289
    C-300 255 -251 258 -213 290 Q-202 299 -208 277
    C-218 247 -240 167 -202 131 C-159 89 -106 113 -83 162
    Q-74 181 -74 158 C-72 101 -41 70 0 70
    C42 70 73 104 74 152 Q74 173 84 153
    C106 105 166 86 204 126 C237 159 225 225 215 256
    Q207 280 225 266 C260 237 309 246 330 283
    C354 326 325 376 287 403 Q267 420 297 407 Q281 440 236 451
    Q218 470 250 459 Q235 507 180 534 Q156 582 160 647
    Q169 634 181 629 Q171 647 165 678 Q171 662 184 660 Q169 691 169 758Z`);
  const seams = [
    'M-224 284 C-204 296 -190 335 -167 358 C-189 340 -210 321 -221 315Z',
    'M-87 153 C-65 210 -84 274 -50 314 C-64 277 -57 207 -67 143Z',
    'M66 137 C57 194 71 265 48 303 C83 267 65 198 88 147Z',
    'M210 253 C205 287 193 307 164 349 C196 324 213 285 235 261Z'
  ];
  const tipLines = [
    'M-225 281 Q-202 297 -189 332',
    'M-74 153 C-75 188 -65 219 -66 246',
    'M75 152 C73 185 66 214 66 241',
    'M230 262 Q209 275 193 314'
  ];
  const light = '#fffdf1';
  const gold = '#ac502c';
  function pair(c, draw) {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      draw(side);
      c.restore();
    }
  }

  function markings(c, b, pet, f) {
    const { fill, line, lin, glow, shine, el } = b;
    pair(c, sign => {
      if (pet === 0) {
        // Two soft marmalade stripes flow around the outside of each wrist.
        fill('M286 398 Q204 409 144 451 Q201 442 257 455 L304 419Z',
          lin(149, 430, 272, 442, '#ffb16042', '#f997427e', '#ee873c9c'));
        fill('M244 477 Q188 453 128 480 Q182 482 204 516Z',
          lin(141, 476, 232, 491, '#ffb3505c', '#f78c42a9'));
      } else if (pet === 1) {
        glow(199, 412, 114, 87, '#ff9cbb8c');
        for (const [x, y, r] of [[174,407,4],[185,420,5],[198,404,3.8]]) el(x, y, r, r, '#e1688479');
        shine(201, 389, 9, 4, -.28);
        shine(184, 390, 3.5, 3, -.28);
      } else {
        glow(192, 426, 133, 88, '#b5492669');
        for (const [x, y, r] of [[181,424,4.5],[164,434,4],[167,415,3]]) el(x, y, r, r, '#9f473481');
      }
      // Edge tufts and small lock-shaped highlights.
      c.translate(0, sign > 0 ? -8 : 0);
      fill('M275 420 Q245 449 184 433 Q203 445 194 449 Q226 448 255 440Z', f[0] + '97');
      fill('M238 455 Q208 465 175 450 Q190 464 163 463 Q201 482 229 473Z', f[0] + 'af');
      fill('M147 529 Q183 529 210 489 Q191 498 202 482 Q177 510 144 505 Q162 513 147 529Z', f[0] + '79');
      line('M210 502 Q188 523 167 526', '#fff4d86c', 4);
      line('M220 475 Q209 481 201 482', '#fff4d86c', 4);
    });
    if (pet === 2) {
      fill('M-101 387 C-97 355 -48 341 -6 363 Q-13 350 -26 345 Q17 347 32 362 C88 337 130 392 88 430 Q30 475 0 487 Q-113 436 -101 387',
        lin(-9, 351, 12, 494, '#fff1c687', '#ffdf9c95', '#ffc68115'));
    }
    for (const [x,y,r,s] of [[-53,411,.31,.86],[2,450,.14,1.2],[60,388,-.2,.7],[-118,366,.36,.45],[126,338,-.32,.49],[-79,519,.32,.71],[97,495,-.45,.47]]) {
      c.save();
      c.translate(x,y); c.rotate(r); c.scale(s,s);
      fill('M-36 -17 Q-33 7 -9 9 L-14 4 Q-5 14 15 14 Q10 10 10 7 Q24 10 34 -8 Q17 3 -6 -12 L-5 -7 Q-26 -13 -36 -17', f[2] + '73');
      fill('M-39 -22 Q-28 2 -9 3 L-11 -2 Q-3 7 12 8 L7 2 Q27 4 33 -9 Q17 -1 -8 -20 Q-8 -13 -14 -14 Q-27 -15 -39 -22', f[0] + 'bf');
      c.restore();
    }
  }

  function toes(c, b, pet, f) {
    const { fill, line, lin, glow, shine } = b;
    for (const s of slots) {
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.angle);
      glow(0, 12, s.w * .89, s.h * 1.04, f[3] + '70');
      glow(-7, -5, s.w * .7, s.h * .84, f[0]);
      glow(1, s.h * .41, s.w * .93, s.h * .47, pet === 2 ? '#ef692277' : '#ff8b7770');
      c.restore();
    }
    for (let i = 0; i < seams.length; i++) {
      const y1 = (i === 0 || i === 3) ? 269 : 164;
      line(tipLines[i], lin(0, y1 - 18, 0, y1 + 80, f[3] + '48', f[3] + '00'), 22);
      fill(seams[i], lin(0, y1, 0, y1 + 115, f[3] + '88', f[3] + '35', f[3] + '00'));
      line(tipLines[i], lin(0, y1 - 7, 0, y1 + 78, f[3], f[3] + '00'), 4.5);
    }
    for (const s of slots) {
      const { w, h } = s;
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.angle);
      const bed = nail(c, s);
      c.save();
      c.translate(0, -h * .5);
      c.scale(w / 114, h / 146);
      line('M-52 7 Q-34 -12 -5 -12', '#fffff9ae', 6);
      shine(7,-12,4,2.6,0);
      c.restore();
      c.save();
      c.translate(1, 7);
      line(bed, f[3] + '10', 20);
      line(bed, f[3] + '26', 12);
      c.restore();
      line(bed, lin(0, -h / 2, 0, h / 2, '#ffffffda', f[0] + 'cc', f[1] + 'a9'), 14);
      fill(bed, '#ffe7dd', lin(0, -h / 2, 0, h / 2, '#c17468', '#e89d87', '#c66759'), 5.5);
      c.translate(0, h * .5);
      fill('M-29 23 Q-18 30 -5 28 Q-8 31 -14 32 Q-7 36 16 30 Q6 37 -7 39 Q-22 37 -29 23Z', f[2] + '8c');
      fill('M-17 28 Q-4 37 16 26 Q12 34 -1 35 Q-12 34 -17 28Z', f[0]);
      c.restore();
    }
  }

  function pearl(b, x, y, r, colors, edge, metal) {
    const { el, shine, rad, fill } = b;
    el(x + 2, y + 6, r + 2, r + 2, '#81244425');
    el(x, y, r, r, rad(x - .38*r, y - .42*r, r * 1.65, ...colors), edge, metal ? 2.5 : 3.3);
    fill(window.SalonArt.oval(x + r * .25, y + r * .55, r * .49, r * .14, -.39), '#fffafe81');
    shine(x - r * .32, y - r * .45, r * .35, r * .19, -.48);
    shine(x - r * .58, y - r * .04, r * .09, r * .09, 0);
  }

  const jewel = new Path2D('M0 -31 C-18 -53 -57 -47 -57 -13 C-57 15 -23 38 -5 49 Q0 52 5 49 C23 38 57 15 57 -13 C57 -47 18 -53 0 -31Z');
  function bracelet(c, b, a) {
    const { fill, line, lin, rad, shine, glow } = b;
    const { star, paw: pawPrint } = window.SalonArt;
    const pearls = ['#fffef7', '#fffbef', '#ffe7e4', '#dfa5be', '#a6608a'];
    const gilding = ['#fff9cb', '#ffea7c', '#ffc541', '#ff8b11', '#bd5324'];
    glow(0, 596, 203, 61, '#8c384364');
    const band = 'M-177 546 Q0 619 177 546';
    line(band, gold, 28);
    line(band, lin(0, 537, 0, 590, '#fff494', '#fed344', '#f58d22'), 22);
    pair(c, () => {
      pearl(b, 175, 545, 21, a, a[4]);
      pearl(b, 152, 558, 14, gilding, gold, true);
      pearl(b, 126, 570, 23, pearls, '#b46f77');
      pearl(b, 94, 579, 14.5, gilding, gold, true);
      pearl(b, 62, 585, 24, a, a[4]);
    });
    c.save();
    c.translate(0, 580);
    glow(0, 10, 96, 79, '#70233979');
    c.save();
    c.translate(0, 6);
    line(jewel, '#7e293733', 28);
    line(jewel, '#7e293753', 21);
    c.restore();
    line(jewel, gold, 23);
    line(jewel, lin(0,-56,0,54, '#fff693','#ffb933','#fff286','#f78d18','#ffdf6b'), 17);
    line(jewel, '#ae5924', 5);
    fill(jewel, rad(-17,-39,94,...a), a[4], 3.5);
    fill('M-50 -12 Q-50 -36 -27 -38 Q-12 -38 0 -24 Q26 -55 47 -25 Q23 -35 5 -2 Q-40 13 -50 -12', '#ffffff38');
    fill('M-49 0 Q-27 31 0 34 Q34 23 47 0 Q38 21 0 46 Q-35 27 -49 0', '#ffffff54');
    pawPrint(c, 0, 1, 23, a[4] + 'b8');
    pawPrint(c, 0, -2, 23, light);
    shine(-34,-29,11,5.7,-.59);
    shine(-45,-15,3.2,3.7,.12);
    shine(28,-30,8,3,-.1,'#ffffff96');
    line('M-58 -23 Q-50 -49 -25 -50', light, 4);
    star(c, 54, 8, 17, light, .12);
    star(c, -120, -26, 10, light, .13);
    star(c, 170, -62, 10, light, -.2);
    c.restore();
  }

  function draw(c, pet) {
    const { paint, friends } = window.SalonArt;
    const { fur: f, coat: a } = friends[pet];
    const b = paint(c), { fill, line, lin, glow } = b;
    c.save();
    c.translate(0, 14);
    fill(paw, '#74254220');
    for (let width = 2; width <= 30; width += 4) line(paw, '#74254205', width);
    c.restore();
    c.save();
    fill(paw, lin(-329,0,329,0,f[2],f[1],f[0],f[1],f[2]));
    c.clip(paw);
    glow(-44, 254, 379, 339, f[0]);
    fill(paw, lin(0, 363, 0, 604, f[2] + '00', f[2] + '47', f[2] + 'b1'));
    pair(c, () => {
      glow(207, 560, 134, 300, f[3] + 'b2');
      glow(264, 470, 173, 198, f[2] + 'b7');
    });
    glow(-27, 690, 174, 168, f[0] + 'fa');
    for (let width = 14; width <= 60; width += 8) line(paw, f[3] + '0c', width);
    line(paw, f[0] + '89', 17);
    markings(c, b, pet, f);
    toes(c, b, pet, f);
    fill(paw, lin(0, 571, 0, 719, f[3] + '00', f[3] + '6c', f[3] + '00', f[2] + '00'));
    c.restore();
    c.save();
    line(paw, f[3], 4.5);
    bracelet(c, b, a);
    c.restore();
  }
  window.PawArt = { draw, slots, nail };
})();
