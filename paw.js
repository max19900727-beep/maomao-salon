// Left hand, back facing the player. The renderer mirrors this same rig for
// the right hand. Coordinates and stored art always run from thumb to pinky.
(() => {
  'use strict';
  const slots = [
    { x: 263, y: 361, w: 78, h: 99, angle: .82 },
    { x: 127, y: 140, w: 70, h: 96, angle: .20 },
    { x: -3, y: 94, w: 74, h: 101, angle: -.012 },
    { x: -126, y: 134, w: 69, h: 94, angle: -.185 },
    { x: -241, y: 216, w: 60, h: 84, angle: -.417 }
  ];
  const skin = [
    {rim:'#ffe5d1',light:'#ffcfb2',mid:'#f6b58f',shade:'#d58060',deep:'#873b34',rose:'#f8715e',jewel:['#e9d8ff','#c690fc','#7343d8','#3d2773']},
    {rim:'#ffcfac',light:'#d28a61',mid:'#ae6240',shade:'#7c3926',deep:'#492119',rose:'#df6750',jewel:['#acfeff','#37e6d0','#039f9a','#145182']},
    {rim:'#ffe2bc',light:'#ffc793',mid:'#eba06e',shade:'#ba643d',deep:'#763037',rose:'#f3765a',jewel:['#ffe9b9','#ff9a66','#f13256','#8f233b']}
  ];
  const beds = new Map();
  function nail(ctx, {w, h}) {
    const key = w + '/' + h;
    if (!beds.has(key)) {
      const p = new Path2D();
      p.moveTo(0, -.5*h);
      p.bezierCurveTo(.354*w,-.5*h, .457*w,-.425*h, .483*w,-.124*h);
      p.bezierCurveTo(.518*w,.257*h, .51*w,.494*h, 0,.5*h);
      p.bezierCurveTo(-.51*w,.494*h, -.518*w,.257*h, -.483*w,-.124*h);
      p.bezierCurveTo(-.457*w,-.425*h, -.354*w,-.5*h, 0,-.5*h);
      p.closePath();
      beds.set(key, p);
    }
    return beds.get(key);
  }

  // One contour keeps the skin continuous through the four web spaces.
  const hand = new Path2D(`
    M-121 785
    C-119 716 -101 635 -125 586
    C-155 532 -193 472 -207 407
    C-217 364 -238 337 -246 309
    C-252 288 -274 247 -282 222
    C-289 198 -282 178 -264 168
    C-243 156 -223 167 -210 186
    C-194 209 -189 230 -174 255
    C-162 275 -141 338 -124 360
    C-116 371 -113 366 -116 349
    C-122 318 -143 266 -146 242
    C-148 224 -153 212 -155 198
    C-160 172 -173 133 -168 112
    C-164 92 -149 78 -131 76
    C-104 73 -88 93 -82 119
    C-73 159 -72 192 -64 219
    C-59 240 -57 286 -50 322
    C-48 334 -41 332 -41 318
    C-41 284 -44 238 -47 218
    C-49 202 -47 193 -47 181
    C-46 144 -53 96 -48 68
    C-44 45 -28 33 -5 32
    C19 31 38 46 42 72
    C47 99 40 148 41 178
    C44 206 37 275 36 308
    C35 339 43 341 47 312
    C53 267 59 240 65 204
    C71 166 78 128 88 108
    C98 87 114 76 137 80
    C158 83 174 101 174 126
    C174 150 164 188 160 211
    C153 251 141 300 137 337
    C133 373 124 405 136 425
    C148 443 178 388 199 367
    C216 350 229 317 254 307
    C282 296 305 309 316 329
    C327 350 315 374 294 397
    C271 423 239 450 220 478
    C190 518 162 558 118 592
    C86 621 111 709 119 785Z`);

  // Approximate cylindrical falloff across each phalanx, blended into the
  // metacarpals below the knuckles. No hard contours across the joints.
  function volume(c, b, s, sk, finger) {
    const {glow, line, lin, fill} = b;
    const {w,h,angle,x,y} = s;
    const r=w*.5+10, little=finger===4, thumb=finger===0;
    const length=[187,224,252,220,169][finger];
    c.save();
    c.translate(x,y);c.rotate(angle);
    glow(0,20,r*1.27,h*1.46,sk.mid+'fa');
    glow(r*.68,60,r*.61,length,sk.deep+'55');
    glow(-r*.76,26,r*.44,length,sk.shade+'97');
    glow(-r*.25,69,r*.86,length*1.02,sk.light+'b7');
    glow(-r*.47,44,r*.38,length*.86,sk.rim+'38');
    glow(1,2,r*1.46,h*.96,sk.rose+'81');
    const joints = thumb ? [89] : [h*.64,length*.514];
    for(const j of joints) {
      c.save();c.translate(0,j);c.scale(little?.86:1,1);
      glow(0,0,60,39,sk.rose+'66');
      glow(-11,3,36,15,sk.rim+'63');
      const soft=lin(-22,0,22,0,sk.deep+'00',sk.deep+'42',sk.deep+'17',sk.deep+'00');
      line('M-21 -4 Q-6 -8 0 -6 Q10 -4 22 -7',soft,1.65);
      line('M-24 3 Q-5 -1 11 1',soft,1.2);
      line('M-5 6 Q9 6 19 3',soft,1);
      c.restore();
    }
    // Light scattering around the cuticle and a pale ridge above it.
    const bed=nail(c,s);
    c.save();c.translate(1.7,4.5);
    line(bed,sk.deep+'19',14);
    line(bed,sk.deep+'33',8);
    c.restore();
    line(bed,lin(0,-h*.48,0,h*.54,sk.rim+'a2',sk.mid+'9c',sk.light+'cf'),7);
    fill(bed,sk.light,lin(0,-h*.48,0,h*.54,sk.shade,sk.deep+'df',sk.shade),3.7);
    c.restore();
  }

  // A small, stationary, seeded grain tile gives the gradients a satin finish
  // even at full export resolution and stays registered between redraws.
  let grain;
  function texture(c){
    if(!grain){
      grain=document.createElement('canvas');grain.width=grain.height=148;
      const g=grain.getContext('2d'),image=g.createImageData(148,148);
      let state=24301;
      for(let i=0;i<image.data.length;i+=4){
        state=(Math.imul(state,1664525)+1013904223)>>>0;
        const light=state>0x80000000;
        image.data[i]=light?255:111;
        image.data[i+1]=light?244:48;
        image.data[i+2]=light?221:39;
        image.data[i+3]=(state>>>24)&15;
      }
      g.putImageData(image,0,0);
    }
    c.fillStyle=c.createPattern(grain,'repeat');
    c.fill(hand);
  }

  function skinLight(c, b, sk){
    const {fill,line,lin,glow}=b;
    fill(hand,lin(-224,306,173,396,sk.shade,sk.mid,sk.light,sk.mid,sk.shade));
    c.clip(hand);
    glow(-65,409,236,287,sk.light+'dd');
    glow(42,395,179,239,sk.rose+'35');
    glow(130,468,88,130,sk.deep+'35');
    glow(-183,464,110,183,sk.shade+'b0');
    glow(-41,590,135,218,sk.light+'a8');
    glow(98,681,72,224,sk.deep+'69');
    glow(-77,679,49,191,sk.rim+'50');
    glow(0,727,123,105,sk.rose+'34');
    // Soft, broad knuckles and slight longitudinal changes in the reflected light.
    for(const [x,y,turn] of [[-161,408,-.34],[-83,379,-.23],[-4,364,-.05],[86,377,.16],[180,479,.62]]){
      c.save();c.translate(x,y);c.rotate(turn);
      glow(0,2,70,63,sk.rose+'58');
      glow(-11,-12,46,37,sk.rim+'42');
      glow(-12,65,43,121,sk.rim+'24');
      glow(-9,-14,24,18,sk.rim+'33');
      c.restore();
    }
    // Ambient occlusion, with reflected light along the skin's edge.
    slots.forEach((s,i)=>volume(c,b,s,sk,i));
    glow(-36,442,244,214,sk.mid+'6c');
    glow(-21,473,118,79,sk.rim+'36');
    glow(74,463,55,120,sk.shade+'36');
    glow(-161,395,46,66,sk.rose+'30');
    for(let i=1;i<=12;i++)line(hand,sk.deep+'08',i*3.5);
    line(hand,lin(-132,163,106,437,sk.rim+'96',sk.rim+'40',sk.rim+'19'),5);
    line(hand,sk.deep+'38',1.6);
    texture(c);
  }

  // Faceted oval stone with a thin double bezel surrounded by small diamonds.
  const stone = new Path2D('M-14 -23 L13 -23 L23 -13 L23 10 L10 23 L-12 23 L-23 11 L-23 -11 Z');
  function bracelet(c,b,sk){
    const {lin,rad,fill,line,shine,el,glow}=b;
    const {star,oval}=window.SalonArt;
    const gold=['#fff4bd','#fbb04d','#a45b20','#ffdc73','#ffefbe'];
    const [shineColor,mid,deep,low]=sk.jewel;
    c.save();c.translate(-6,607);c.rotate(-.045);
    glow(0,16,134,48,sk.deep+'87');
    line('M-114 -18 Q0 38 111 -18',sk.deep+'4f',12);
    const strand='M-113 -27 Q0 31 111 -27';
    line(strand,'#934c23',7);
    line(strand,lin(0,-28,0,4,...gold),4);
    // Tiny interlocking links drape below the pearl strand.
    for(let k=-12;k<=12;k++){
      const x=k*9.1,y=26-.00253*x*x;
      const link=oval(x,y,7,k%2===0?4:2.2,-.005*x);
      line(link,'#824021',3.5);
      line(link,lin(x,y-4,x,y+4,...gold),2.6);
    }
    for(let s of [-1,1]){
      for(let i=5;i>=1;i--){
        const x=s*(21+i*17.3),y=2-x*x*.00224;
        const r=i%2===0?7.6:12.7;
        const tones=i%2===0?['#fffce2','#ffe28d','#f19d36','#8e3916','#ffd674']:
          ['#fff','#fff7e4','#ffded6','#c59191','#fff0e5'];
        el(x,y+3,r+1,r+1,'#7b23314f');
        el(x,y,r,r,rad(x-r*.33,y-r*.38,r*1.57,...tones),'#a6624166',1.3);
        shine(x-.38*r,y-.43*r,.36*r,.2*r,-.55);
        shine(x+.42*r,y+.53*r,.33*r,.11*r,-.62,'#fffbdfa9');
      }
    }
    glow(0,8,43,54,'#832e2882');
    el(0,3,35,37,lin(0,-33,0,40,...gold),'#914514',1.8);
    el(0,0,35,36,lin(0,-36,0,36,...gold),'#fff9bd',1.5);
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,x=30.2*Math.cos(a),y=31.6*Math.sin(a);
      el(x,y,4,4,rad(x-1.5,y-1.5,6,'#fff','#fffef6','#c89579','#fffde8'),'#b3632c',.8);
      shine(x-1.8,y-2.1,2.1,1.4,-.3);
    }
    line(stone,'#905324',4.5);
    line(stone,'#ffec8e',2.8);
    fill(stone,rad(-10,-19,51,shineColor,mid,deep,low));
    fill('M-23 -11 L-14 -23 L13 -23 L10 -12 L-9 -12Z','#fff9');
    fill('M-23 -11 L-10 -12 L-11 10 L-23 11Z','#ffffff50');
    fill('M-23 11 L-10 10 L-12 23Z',mid);
    fill('M-12 23 L-11 10 L12 10 L10 23Z',deep);
    fill('M23 -13 L12 -12 L11 10 L23 10Z','#ffffff69');
    fill('M23 10 L10 23 L11 10Z',shineColor);
    fill('M13 -23 L23 -13 L12 -12Z',low);
    fill('M-10 -12 L12 -12 L-12 10Z','#fff6');
    shine(-13,-16,7,2.6,-.58);
    star(c,22,11,11,'white',.22);
    star(c,-76,-21,9,'#fffce6',-.21);
    c.restore();
  }

  function draw(c, id=0) {
    const b=window.SalonArt.paint(c), sk=skin[id]||skin[0];
    c.save();
    c.translate(6,14);
    b.fill(hand,'#71335110');
    for(let i=1;i<=12;i++)b.line(hand,'#71335104',i*3);
    c.restore();
    c.save();skinLight(c,b,sk);c.restore();
    bracelet(c,b,sk);
  }
  window.PawArt={draw,slots,nail};
})();
