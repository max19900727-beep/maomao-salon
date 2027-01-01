// Shared portrait rig. The static layers also render the guest picker and souvenir photos.
(() => {
  'use strict';
  const friends = [
    {name:'小貓咪咪', bg:'#ffb19f', fur:['#fffefa','#fff8ec','#ffddb7','#d58c71'], eye:['#6a2f39','#b8613e','#ffb452'], coat:['#d5fff6','#59e7cf','#12b7b1','#088994','#135681']},
    {name:'小兔朵朵', bg:'#d9b9ff', fur:['#ffffff','#fff4f7','#ffd4dd','#d68a90'], eye:['#402763','#984e98','#ff97be'], coat:['#fff3f7','#ffa0c8','#f467a5','#db407d','#953463']},
    {name:'小熊布丁', bg:'#ffdb7c', fur:['#ffdd97','#fbb873','#da7c46','#95453a'], eye:['#18334b','#166071','#55d5c3'], coat:['#fbf1ff','#bba2ff','#9270e2','#7450b7','#5d3683']}
  ];
  const PI=Math.PI, white='#fffef6', ink='#592939';
  const shapes=new Map();
  function path(d) {
    if(typeof d!=='string')return d;
    if(!shapes.has(d))shapes.set(d,new Path2D(d));
    return shapes.get(d);
  }
  function oval(x,y,rx,ry=rx,rot=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,PI*2);return p;
  }
  function grad(g,arr){
    arr.forEach((s,i)=>g.addColorStop(typeof s==='string'?i/(arr.length-1):s[0],typeof s==='string'?s:s[1]));return g;
  }
  function paint(c) {
    const fill=(d,v,s,w=3)=>{
      d=path(d);if(v){c.fillStyle=v;c.fill(d)}
      if(s){c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=s;c.stroke(d)}
    };
    const line=(d,s,w)=>fill(d,null,s,w);
    const el=(x,y,rx,ry,...args)=>fill(oval(x,y,rx,ry),...args);
    const lin=(x,y,u,v,...colors)=>grad(c.createLinearGradient(x,y,u,v),colors);
    const rad=(x,y,r,...colors)=>grad(c.createRadialGradient(x,y,0,x,y,r),colors);
    const shine=(x,y,w,h,rot,clr='#fffffff0')=>fill(oval(x,y,w,h,rot),clr);
    const glow=(x,y,w,h,clr)=>{c.save();c.translate(x,y);c.scale(w,h);el(0,0,1,1,rad(0,0,1,clr,clr.slice(0,7)+'00'));c.restore()};
    return {fill,line,el,lin,rad,shine,glow};
  }
  function mirror(c,fn){for(const s of [-1,1]){c.save();c.scale(s,1);fn(s);c.restore()}}
  function star(c,x,y,size,v=white,rot=0){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);c.fillStyle=v;
    c.fill(path('M0 -1 C.13 -.25 .17 -.14 .84 0 C.18 .12 .13 .23 0 1 C-.13 .22 -.18 .12 -.84 0 C-.18 -.14 -.13 -.23 0 -1Z'));c.restore()
  }
  function paw(c,x,y,r,v,a=0) {
    c.save();c.translate(x,y);c.scale(r,r);c.rotate(a);c.fillStyle=v;
    c.fill(path('M-.55 .18 C-.26 -.25 -.13 -.31 0 -.31 C.15 -.31 .28 -.21 .55 .18 C.93 .67 .54 .92 .16 .79 Q0 .72 -.16 .79 C-.54 .94 -.95 .66 -.55 .18Z'));
    for(const s of [-1,1]){c.fill(oval(s*.69,-.23,.185,.26,s*.54));c.fill(oval(s*.26,-.63,.2,.272,s*.17))}
    c.restore()
  }
  function cape(c,id) {
    const a=friends[id].coat, {fill,el,line,lin,rad,shine}=paint(c);
    // Curved upholstered chair, a satin cape and scalloped collar
    fill('M-263 768 L-268 526 Q-271 450 -202 453 H202 Q271 450 268 526 L263 768',lin(-260,0,260,0,'#de495b','#ff9386','#ffb2a4','#ff9386','#d84358'),'#a84344',5);
    mirror(c,()=>{
      line('M252 709 L255 517 Q254 473 220 473','#ffdf9a',5);
      line('M263 709 L265 523 Q263 463 216 463','#ffbbb0',3);
    });
    const shape='M-276 807 C-271 673 -250 590 -175 549 Q-118 521 -105 486 L105 486 Q118 521 175 549 C250 590 271 673 276 807Z';
    fill(shape,rad(-25,588,288,...a),a[4],4);
    c.save();c.clip(path(shape));
    mirror(c,()=>{
      fill('M67 530 Q94 602 145 778 L206 801 Q107 624 67 530',lin(72,645,157,612,a[3],a[1],a[3]));
      fill('M128 534 Q172 582 251 744 L308 760 Q228 595 128 534',lin(140,566,224,652,a[3],a[1],a[2]));
      line('M139 560 Q206 591 236 664','#ffffff69',7);
      fill('M30 552 C17 616 48 661 51 810 L93 813 Q56 605 30 552',lin(0,676,90,652,a[2],a[1],a[3]));
      for(let [x,y,r] of [[147,608,9],[112,673,12],[198,698,10],[50,720,11],[225,646,8]])paw(c,x,y,r,'#ffffff8e',.36);
      for(let [x,y] of [[83,646],[178,645],[239,688],[131,719],[18,669],[53,690]])el(x,y,4,4,'#ffffff99')
    });
    c.restore();
    el(0,534,157,42,'#51272b52');
    mirror(c,()=>{
      fill('M-1 550 L150 519 Q168 532 149 557 C151 576 129 586 112 578 C111 605 77 611 62 594 Q44 618 7 593Z',lin(0,540,0,611,'#b38e8d','#fffdf2','#fff4dc'),'#924c5859',3);
      fill('M0 547 Q85 545 145 506 L146 534 Q76 584 0 580Z',lin(0,535,0,581,a[3],a[1],a[2]),a[4]);
      line('M24 568 Q89 561 139 531',a[0],3);
    });
    el(0,594,43,42,'#56273155');
    el(0,587,42,42,lin(0,540,0,632,'#fff8ad','#ffc848','#f88b10','#ffe980'),'#ae5424',3);
    el(0,586,34,34,rad(-9,572,45,'#fffaa2','#ffda4c','#f79c0a'),'#fffa99',2.5);
    paw(c,0,590,23,'#d67516');paw(c,0,587,23,'#fffce4');
    shine(-19,558,10,4,-.5);star(c,32,609,10);
  }
  function ears(c,id) {
    const f=friends[id].fur,{fill,el,line,lin,rad,shine}=paint(c);
    mirror(c,()=>{
      if(id===0){
        const rim='M93 137 C108 108 164 45 211 30 C256 13 263 53 266 123 Q270 202 244 248 L132 201Z';
        fill(rim,lin(204,37,210,223,f[0],f[1],f[2]),'#b66e58',4);
        line('M145 91 Q207 24 235 38 Q253 48 255 122',white,8);
        fill('M143 136 Q181 71 222 60 C246 55 246 159 232 202Z',lin(215,56,190,181,'#ba525e','#ff9095','#ffb0a6','#e77979'),'#e7908c',3);
        fill('M211 173 Q234 153 231 105 Q220 125 209 133 Q210 115 205 107 Q200 136 174 144Z','#ffd4bc');
        fill('M206 189 Q238 183 245 160 Q230 164 224 161 Q230 153 231 146 Q216 156 197 150Z','#fff1dc');
      }else if(id===1){
        c.translate(187,179);c.rotate(.62);c.scale(.94,1.1);
        el(0,-34,65,149,lin(-63,0,62,0,f[2],f[1],f[0],f[2]),f[3],4);
        el(2,-29,40,121,lin(37,-42,-36,-42,'#ffa5b7','#ffd2d9','#ff9eb3','#e76b8f'),'#f5a4ac',3);
        shine(-32,-134,9,27,.44);shine(9,-89,9,29,.05,'#ffffff66');
      }else{
        c.translate(11,-15);el(192,138,89,91,rad(173,103,122,...f),f[3],5);
        el(192,138,62,64,rad(200,150,80,'#ffc688','#e8985b','#a6573b'),f[3],3);
        el(191,142,47,50,rad(210,150,62,'#ffb38c','#e28069','#a95345'));
        shine(211,62,19,5,.29,'#fff5d2bc');
      }
    })
  }
  function face(c,id){
    const f=friends[id].fur, {fill,lin,el,rad,glow,shine,line}=paint(c);
    const shape='M0 106 C150 106 210 192 222 301 C229 375 240 399 211 453 C180 514 79 551 0 551 C-79 551 -180 514 -211 453 C-240 399 -229 375 -222 301 C-210 192 -150 106 0 106Z';
    fill(shape,rad(-19,301,270,f[0],[.59,f[1]],[.81,f[1]],f[2]),f[3],4);
    c.save();c.clip(path(shape));
    fill(shape,lin(0,183,0,339,'#a4425270','#cf606317','#ff8b7600'));
    mirror(c,()=>{
      glow(193,379,57,110,'#ff8f6657');
      glow(134,412,73,46,'#ff586ac9');
      glow(137,411,55,34,'#ff848bae');
      shine(124,399,7,4,-.31,'#fffbf1cb');shine(139,402,3,2,0,'#fffbeecc');
      for(let j=0;j<3;j++)line(new Path2D('M'+(124+j*12)+' 414 l-4 9'),'#eb627681',3);
    });
    c.restore();
    if(id===1) {
      mirror(c,()=>{for(const [x,y] of [[54,412],[69,419],[59,429]])el(x,y,3.2,3.2,'#ed918c')})
    }
    if(id===2){
      el(0,434,91,68,rad(-10,419,100,'#fffaea','#ffe2af','#ecae76'));
      for(const s of [-1,1]) for(const [x,y] of [[51,411],[65,419],[51,428]])el(x*s,y,3,3,'#be644a9a')
    }
  }
  function eyes(c,id,m){
    const {fill,el,lin,rad,line,shine}=paint(c),f=friends[id], e=f.eye;
    mirror(c,s=>{
      c.translate(id===2?88:93,id===1?347:352); if(id===2)c.scale(.91,.94);
      c.save();c.translate(0,-m.happy*6);
      fill('M-27 -69 Q-3 -93 25 -76 Q34 -69 20 -70 Q-4 -75 -20 -62 Q-32 -58 -27 -69',id===2?'#8b4435':'#bd735f');
      c.restore();
      if(m.blink<.13){
        line('M-39 4 Q-6 -35 36 1 Q47 10 54 0',ink,10);
        line('M-26 13 Q-4 -10 24 8','#cb645964',3);return
      }
      c.scale(1,m.blink);
      el(0,1,51,57,lin(0,-63,0,45,'#994859','#e6c2c0','#fffdf9','#fffdf9'),'#863e3975',2);
      c.save();c.clip(oval(0,1,51,57));
      c.translate(-3+s*m.x*9,m.y*7);
      el(0,-4,46.6,54,lin(0,-60,0,51,'#2a1729',e[0],e[1],e[2]),'#371e2b',4);
      el(0,-12,36,43,lin(0,-40,0,30,'#1c1629','#351d26'));
      fill('M-35 19 Q0 49 36 14 Q5 64 -35 19',lin(0,14,0,48,e[2],'#ffe2a0'));
      shine(0,-33,36,17,0,'#ffffff21');
      shine(-s*17,-22,14,15,.05);el(s*14,-4,6.2,6.2,white);
      el(-s*24,23,4.2,4.2,'#fff4bc');star(c,s*15,28,8,'#fffee7',-.05);
      c.restore();
      fill('M-51 0 C-55 -54 -19 -70 13 -63 Q35 -59 44 -42 Q53 -29 65 -43 Q67 -25 49 -23 Q56 -15 64 -19 Q62 -9 51 -11 L51 3 C42 -62 -33 -67 -51 0',ink);
      line('M-20 61 Q5 68 24 58','#cd666331',2.5);
    });
    if(id===0) mirror(c,()=>{
      line('M142 416 Q173 408 210 405 M143 429 Q181 433 206 448','#a95848b5',4.2);
    });
    const stretch=1+m.happy*.36;
    c.save();c.translate(m.x*4,m.y*3);
    c.save();c.translate(0,430);c.scale(1,stretch);
    const mouth='M-28 -4 Q-1 0 0 -11 Q3 1 28 -4 Q25 32 0 32 Q-23 32 -28 -4Z';
    fill(mouth,lin(0,-4,0,31,'#611f35','#ad354b','#f46b72'),ink,5);
    c.clip(path(mouth));el(-2,27,25,15,lin(0,11,0,37,'#ffb0a7','#fd7082'));c.restore();
    if(id!==1)line('M0 402 L0 416 M-42 415 Q-30 440 0 416 Q29 440 42 415',ink,5.5);
    else line('M-28 420 Q-22 433 0 419 Q23 433 28 420',ink,5);
    const n=id===2;
    c.save();c.translate(0,id===1?402:398);c.scale(n?1.5:1,n?1.36:1);
    fill('M-16 -4 C-16 -15 15 -15 16 -4 C17 3 6 12 0 12 C-5 12 -17 4 -16 -4',lin(0,-12,0,11,...(n?['#965046','#512735','#381c29']:['#ffb3ae','#f97981','#c94e63'])),n?ink:'#a34750',2.5);
    shine(-6,-6,4.5,2.3,-.35,'#fff3e6d9');c.restore();c.restore()
  }
  window.SalonArt={friends,paint,oval,star,paw,cape,face,ears,eyes}
})();
