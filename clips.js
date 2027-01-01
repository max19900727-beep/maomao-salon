// Hand-drawn clip art. Local coordinates run from 0 to 100 in both axes.
(() => {
  'use strict';

  const paths = new Map();
  function path(shape) {
    if (typeof shape !== 'string') return shape;
    if (!paths.has(shape)) paths.set(shape, new Path2D(shape));
    return paths.get(shape);
  }
  function ellipse(x, y, rx, ry = rx, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    return p;
  }
  function stops(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  const white = '#fffef5';
  const cocoa = '#683142';
  const goldEdge = '#af542b';
  const glint = 'M0 -6 Q.65 -.9 5.3 0 Q.65 .85 0 6 Q-.65 .85 -5.3 0 Q-.65 -.9 0 -6Z';
  const heart = 'M0 -3 C-6 -11 -14 -2 0 7 C14 -2 6 -11 0 -3Z';

  function brushes(ctx) {
    const linear = (x1, y1, x2, y2, ...colors) =>
      stops(ctx.createLinearGradient(x1, y1, x2, y2), colors);
    const radial = (x, y, r, ...colors) =>
      stops(ctx.createRadialGradient(x, y, 0, x, y, r), colors);
    const line = (shape, color, width = 2.7) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(path(shape));
    };
    const fill = (shape, color, edge, width) => {
      ctx.fillStyle = color;
      ctx.fill(path(shape));
      if (edge) line(shape, edge, width);
    };
    const dot = (x, y, r, color = white) => fill(ellipse(x, y, r), color);
    const shine = (x, y, rx, ry, angle = 0) => fill(ellipse(x, y, rx, ry, angle), white);
    const local = (x, y, angle, sx, sy, paint) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(sx, sy);
      paint();
      ctx.restore();
    };
    const sparkle = (x, y, s = 1) => local(x, y, 0, s, s, () => fill(glint, white));
    const both = paint => {
      paint();
      local(100, 0, 0, -1, 1, paint);
    };
    const mask = (shape, paint) => {
      ctx.save();
      ctx.clip(path(shape));
      paint();
      ctx.restore();
    };
    // Two translucent silhouettes maintain a soft cast edge at any device scale.
    const shade = (shape, width = 2.7) => {
      local(0, 2.6, 0, 1, 1, () => {
        line(shape, '#70204914', width + 2);
        fill(shape, '#70204921', '#70204912', width);
      });
    };
    return {linear, radial, line, fill, dot, shine, local, sparkle, both, mask, shade};
  }

  function bow({linear, radial, line, fill, dot, shine, local, both, mask, shade}) {
    const edge = '#a22652';
    const tail = 'M45 47 Q43 63 29 80 Q27 82 25 79 L22 70 L13 69 Q10 68 13 65 L31 44Z';
    const loop = 'M45 40 C32 28 20 16 11 22 C2 28 3 63 12 69 Q20 75 45 56Z';
    both(() => {
      shade(tail);
      fill(tail, linear(23, 55, 39, 69, '#ff8ba1', '#fd416f', '#c82255'), edge);
      fill('M20 65 L28 59 L25 65Z', '#ffc4c2');
      shade(loop);
      fill(loop, radial(18, 32, 39, '#ffb7be', '#ff7298', '#f53571', '#be184f'));
      mask(loop, () => {
        local(18, 29, -.22, 1, 1, () => {
          for (let i = -22; i <= 45; i += 11) {
            line(`M${i} -21 v74 M-27 ${i} h70`, '#fff9da40', 4.5);
          }
        });
        fill('M3 37 Q5 80 44 49 L48 62 L14 79 L2 68Z', '#a7194f42');
        fill('M43 46 Q26 37 19 42 Q32 42 43 50 Q31 49 24 57 Q37 52 43 54Z', '#c1205c');
        fill('M21 43 Q31 42 40 50 Q32 47 21 43Z', '#ffb2c3');
      });
      line(loop, edge);
      line('M11 35 Q12 22 23 29', '#fff8ed', 3.4);
      dot(10.8, 41, 1.8);
    });
    fill('M36 48 C36 30 63 29 64 48 C68 70 32 70 36 48Z',
      linear(40, 34, 48, 63, '#ffdbce', '#ff6693', '#ec2864'), edge);
    local(50, 49, 0, 1.34, 1.34, () => {
      fill(heart, linear(0, -6, 0, 7, '#fffad2', '#ffd64e', '#ff9325'), '#bb512b', 1.45);
      shine(-3.5, -2.5, 2.1, 1.12, -.6);
    });
  }

  function crown({linear, radial, line, fill, dot, shine, local, sparkle, both, shade}) {
    const rim = 'M8 30 L33 46 L50 15 L67 46 L92 30 L83 79 Q50 90 17 79Z';
    const band = 'M17 70 Q50 75 83 70 Q89 69 87 76 L85 82 Q50 93 15 82 L13 76 Q11 69 17 70Z';
    shade(rim);
    fill(rim, linear(50, 21, 50, 82, '#ffffc8', '#ffe36a', '#ffbd30', '#f28b27'), goldEdge, 3);
    fill('M13 38 L33 51 L50 21 L67 51 L87 38 L84 48 L68 58 L50 34 L32 58 L16 48Z', '#fff8bb');
    both(() => {
      fill('M15 48 L24 66 L19 65Z', '#f98d21');
      fill('M23 56 L28 61 L33 56 L28 51Z', '#fc7d94', '#d3603b', 1.6);
      shine(27, 54.7, 1.8, 1.2, -.7);
      const pearl = ellipse(10.5, 30, 6.3);
      shade(pearl);
      fill(pearl, radial(9, 26, 10, '#ffffcb', '#ffe452', '#ff8e22'), goldEdge, 2.6);
      shine(9.2, 27.6, 2.6, 1.6, -.35);
    });
    fill(ellipse(50, 15, 7.2), radial(48, 11, 11, '#fffac4', '#ffe146', '#ff971f'), goldEdge);
    shine(48, 12, 2.8, 1.7, -.6);
    shade(band);
    fill(band, linear(15, 71, 85, 80, '#ffae26', '#ffdd61', '#fff6a0', '#ffce40', '#ffae26'), goldEdge, 3);
    line('M18 74 Q50 79 82 74', '#fffbca', 2.6);
    for (const x of [25, 37, 50, 63, 75]) dot(x, 81 - ((x - 50) ** 2) * .005, 2, '#e78532');
    local(50, 54, 0, 2.18, 2.18, () => {
      line(heart, '#cd6a26', 3.4);
      line(heart, '#fff6b3', 1.95);
      fill(heart, linear(0, -6, 0, 7, '#ffb6c6', '#ff5795', '#d8175f'), '#bf285c', .95);
      fill('M-5 -1 L0 4 L5 -1 L0 1Z', '#ffc4da');
      shine(-3.55, -3, 1.7, 1, -.55);
    });
    sparkle(63, 41, 1.1);
  }

  function daisy({linear, radial, line, fill, dot, shine, local, both, shade}) {
    const petal = 'M50 46 C27 21 37 5 50 5 C63 5 73 21 50 46Z';
    const around = paint => {
      for (let i = 0; i < 8; i++) local(50, 50, i * Math.PI / 4, 1, 1, () =>
        local(-50, -50, 0, 1, 1, paint));
    };
    // One continuous silhouette around the petals keeps the shadow outside.
    shade(ellipse(50, 50, 39));
    around(() => line(petal, '#ac6360', 5.7));
    around(() => {
      fill(petal, linear(44, 7, 49, 42, '#ffffff', '#fffdf0', '#ffd6b6'));
      fill('M54 6 C66 10 66 23 55 38 Q64 16 54 6Z', '#ffdadd');
      line('M50 36 Q52 30 51 24', '#ffc9a0', 2);
      line('M43 16 Q44 11 48 10', white, 3.8);
    });
    shade(ellipse(50, 50, 22));
    fill(ellipse(50, 50, 23), radial(44, 41, 34, '#fffc8d', '#ffd238', '#ff891a'), '#c66427', 3);
    line('M34 40 Q38 33 47 32', '#fffcc7', 3.4);
    both(() => {
      fill(ellipse(36, 55, 5, 3.2), '#ff9372');
      fill(ellipse(40, 49, 2.8, 4), cocoa);
      dot(39.1, 47.5, 1);
      shine(35, 54, 1.3, .8);
    });
    line('M44 55 C46 61 54 61 56 55', cocoa, 2.5);
  }

  function star({linear, radial, line, fill, dot, shine, sparkle, shade}) {
    const shape = 'M42 14 Q50 0 58 14 L68 33 L88 36 Q101 39 92 50 L77 65 L80 85 Q81 98 69 92 L50 82 L31 92 Q19 98 20 85 L23 65 L8 50 Q-1 39 12 36 L32 33Z';
    shade(shape);
    fill(shape, linear(47, 12, 55, 91, '#d0ffff', '#71fff2', '#36dbe4', '#4194ef'), '#286397', 3.1);
    fill('M8 45 Q15 56 29 60 L25 82 Q22 94 38 84 L50 77 L68 86 Q78 91 75 80 L72 62 Q86 53 94 43 Q96 46 89 52 L75 65 L78 84 Q80 95 69 90 L50 80 L31 90 Q20 95 22 84 L25 65Z', '#3261bb67');
    fill('M16 41 L36 37 L45 19 Q50 9 55 19 L66 38 L83 41 Q48 32 32 54Z',
      radial(46, 22, 28, '#fff', '#e3fffc95', '#adfff943'));
    line('M41 31 L47 20 Q50 14 53 20', white, 4.2);
    line('M17 43 L29 41', white, 3.7);
    dot(35, 40, 1.75);
    shine(28.3, 78, 2.1, 4.4, .21);
    sparkle(63, 50, 1.82);
    sparkle(74, 42, .75);
    dot(65, 63, 2.25);
    line('M46 75 L50 73 L61 79', '#abfffdcf', 2.6);
  }

  function rainbow({linear, line, fill, dot, shine, sparkle, both, shade}) {
    const arch = 'M9 63 A41 41 0 0 1 91 63 L67 63 A17 17 0 0 0 33 63Z';
    shade(arch);
    fill(arch, '#fd759a', '#ac4162', 3);
    const bands = ['#ff849f', '#ffd460', '#79e6ca', '#97a6fa'];
    bands.forEach((color, i) => {
      const r = 37.5 - i * 5.8;
      line(`M${50 - r} 63 a${r} ${r} 0 0 1 ${r * 2} 0`, color, 6);
    });
    line('M19 43 Q25 33 34 30', '#fff9e1', 2.85);
    dot(39, 28, 1.6);
    sparkle(64, 34, 1.05);
    both(() => {
      const cloud = 'M14 78 C2 76 1 59 13 57 C15 45 33 44 35 58 C48 59 47 78 34 78 Q24 82 14 78Z';
      shade(cloud);
      fill(cloud, linear(24, 48, 24, 79, '#fff', '#fffdfb', '#c7e2ff'), '#74598b', 2.8);
      fill('M8 69 Q16 75 21 72 Q27 77 34 73 Q40 73 42 67 Q42 77 33 76 Q24 80 15 76 Q10 76 8 69Z', '#b4c4ff');
      line('M18 57 Q20 51 27 53', '#ffffff', 3.4);
      shine(12, 63, 3.5, 2.2, -.5);
      dot(29, 69, 2.4, '#ffafbc');
      dot(35, 67, 1.4, '#ffafbc');
    });
  }

  function butterfly({linear, radial, line, fill, dot, shine, sparkle, both, shade}) {
    const edge = '#713d8d';
    both(() => {
      line('M50 50 Q49 26 39 20', edge, 2.8);
      fill(ellipse(38, 19, 3.6), '#ffbc64', edge, 2.4);
      dot(37.2, 18, 1.25);
      const lower = 'M49 55 Q46 90 26 87 C14 85 11 69 22 58 Q28 50 49 55Z';
      shade(lower);
      fill(lower, linear(35, 55, 32, 87, '#ef819f', '#ffb8ae', '#ffdb97'), edge, 3);
      fill('M44 58 Q33 82 26 77 Q20 68 44 58Z', '#fff1c6');
      dot(34, 78, 2.05, '#fff');
      const upper = 'M49 52 Q38 22 17 18 C3 15 3 34 8 49 Q13 69 46 60Z';
      shade(upper);
      fill(upper, radial(23, 26, 37, '#eed9ff', '#ca95ff', '#a768d7'), edge, 3);
      fill('M44 54 C39 42 18 18 15 29 S17 55 44 54Z',
        linear(14, 25, 33, 54, '#fae6ff', '#ffa4bf', '#ffd4a0'), '#934aa8', 1.8);
      fill('M41 54 Q22 42 18 34 Q18 46 41 54Z', '#fff8c8');
      line('M11 32 Q11 19 22 25', white, 3.4);
      dot(15.5, 51.2, 2.25);
      dot(22, 56, 1.8);
      sparkle(24, 34, .85);
      shine(22.5, 73, 1.5, 2.9, .3);
    });
    const body = ellipse(50, 57, 6.3, 17);
    shade(body);
    fill(body, linear(47, 52, 56, 54, '#ffe999', '#ffb642', '#dc7441'), '#8e4560', 2.5);
    fill(ellipse(50, 46, 7.1), radial(48, 43, 10, '#fffad5', '#ffe875', '#ff8e4e'), '#8e4560', 2.5);
    shine(48, 43, 2.6, 1.5, -.4);
  }

  function cherries({linear, radial, line, fill, dot, shine, local, shade}) {
    const branches = 'M27 56 Q44 42 50 18 Q71 28 73 57 M50 19 L53 10';
    line(branches, '#586041', 7.1);
    line(branches, '#9bbc55', 3);
    const leaf = 'M53 19 Q62 1 90 10 Q75 36 53 19Z';
    shade(leaf);
    fill(leaf, linear(67, 6, 72, 27, '#c4ff96', '#6ee6a1', '#31a07b'), '#28735a', 2.65);
    line('M55 19 Q65 14 79 13', '#3f9967', 2.2);
    shine(66, 11.5, 4.3, 1.47, -.3);
    function fruit() {
      const shape = 'M26 52 C48 43 56 74 39 87 C26 98 6 84 5 67 C4 54 14 43 26 52Z';
      shade(shape);
      fill(shape, radial(21, 58, 34, '#ff94a0', '#ff4a5a', '#f11542', '#b51343'), '#932044', 3);
      fill('M10 70 Q19 87 32 85 Q39 83 44 74 Q40 89 28 89 Q15 87 10 70Z', '#ff7590');
      line('M22 54 Q26 57 32 54', '#ae1a42', 2.6);
      shine(15, 59, 5.9, 3.1, -.78);
      dot(11.1, 66.9, 1.7);
      shine(35.6, 81, 3, 1.4, -.59);
    }
    local(46, -6, .024, 1, 1, fruit);
    fruit();
  }

  function duck({linear, radial, line, fill, dot, shine, shade}) {
    const body = 'M37 19 Q33 16 34 11 Q41 11 45 17 Q46 11 54 12 Q54 15 51 19 C67 23 72 43 63 55 Q76 61 89 50 Q95 46 95 54 C95 77 79 88 55 88 Q15 90 16 63 C7 48 12 22 37 19Z';
    shade(body);
    fill(body, radial(33, 31, 57, '#fffbc2', '#ffe65b', '#ffc62b', '#f79a20'), goldEdge, 3.1);
    fill('M18 64 Q29 73 48 63 Q38 74 23 71 Q34 88 66 84 Q20 93 18 64Z', '#ffde51');
    fill('M30 67 Q49 69 62 55 Q52 72 30 67Z', '#efa12a');
    line('M20 37 Q23 29 33 26', white, 4.1);
    dot(38, 25, 1.7);
    const wing = 'M47 71 C48 57 62 62 67 64 Q77 66 81 61 Q81 80 60 80 Q51 80 47 76';
    fill(wing, linear(63, 60, 62, 81, '#fff8ac', '#ffdf47', '#ffbb28'), '#d67822', 2.5);
    line('M53 67 Q56 64 62 66', '#fffdf1', 3.2);
    const bill = 'M10 46 Q18 45 23 42 Q29 40 32 46 Q36 52 31 56 Q28 61 18 59 Q6 57 5 51 Q4 47 10 46Z';
    fill(bill, linear(15, 41, 17, 60, '#ffc768', '#ff903c', '#fd592e'), '#af4825', 2.75);
    line('M8 52 Q18 56 31 52', '#d25a22', 2.1);
    shine(15.8, 48.1, 4, 1.4, -.2);
    fill(ellipse(43, 40.5, 5.3, 6.15), '#58283a');
    dot(41.5, 38.5, 2);
    dot(44, 43, .95);
    fill(ellipse(51.4, 51.5, 7, 4.4), '#ff9379');
    shine(49, 50, 2.7, 1.25, -.15);
  }

  const illustrations = [bow, crown, daisy, star, rainbow, butterfly, cherries, duck];
  window.SalonClips = {
    names: ['蝴蝶結', '皇冠', '小雛菊', '星星', '彩虹', '蝴蝶', '櫻桃', '小鴨'],
    draw(ctx, index, centerX, centerY, size, radians = 0) {
      if (!Number.isInteger(index) || !illustrations[index] || !(size > 0)) return;
      ctx.save();
      try {
        ctx.translate(centerX, centerY);
        ctx.rotate(radians);
        ctx.scale(size / 100, size / 100);
        ctx.translate(-50, -50);
        ctx.lineJoin = ctx.lineCap = 'round';
        illustrations[index](brushes(ctx));
      } finally {
        ctx.restore();
      }
    },
  };
})();
