// Cosmetics use the same face registration as the portrait and photo renderer.
// All geometry lives in salon coordinates. Each facial layer can be removed on its own.
(() => {
  'use strict';
  const A=SalonArt;
  const swatches={
    lip:[['水蜜桃','#fc917e'],['玫瑰粉','#ed497e'],['櫻桃紅','#d91642'],['蜜橘','#fb6738'],
      ['莓果紫','#a52978'],['棉花糖粉','#ff79bf'],['玫瑰奶茶','#ac5962'],['冰葡萄','#995aca']],
    blush:[['杏桃','#ff9759'],['玫瑰','#f55894'],['草莓','#fc385b'],['珊瑚橘','#ff6849'],
      ['薰衣草','#b87dff'],['櫻花','#ff9fd8'],['肉桂','#c86542'],['莓果','#b33679']],
    shadow:[['蜜糖金','#ffbc3b'],['玫瑰粉','#ff64ab'],['紫羅蘭','#a16ae8'],['天空藍','#5caffd'],
      ['薄荷綠','#34d7b4'],['蜜桃橙','#ff8651'],['珍珠白','#fff5f3'],['彩虹糖','linear-gradient(110deg,#ffd984,#ff84af,#b87ef2,#6bd7fc)']],
    sparkle:[['金粉','#ffce42'],['玫瑰金','#ff9ec3'],['紫晶','#cc9bff'],['海藍寶','#86dbff'],
      ['綠寶石','#72f3ce'],['橙色星砂','#ffaf6d'],['銀河','#f9fcff'],['彩虹星塵','conic-gradient(#ff99bd,#fff593,#80f9dc,#89acff,#ff99bd)']],
    sticker:[['櫻花','#ff7fb4'],['愛心','#ff3b78'],['星月','#ffe062'],['彩虹','#78d9ff'],
      ['蝴蝶','#c47bf6'],['小雛菊','#fff5c6'],['皇冠','#ffc14e'],['小星星','#ffd443']]
  };
  const tau=Math.PI*2;
  const valid=(key,n)=>Number.isInteger(n)&&!!swatches[key][n];
  const unit=n=>Math.min(1,Math.max(0,n));
  function soft(c,x,y,w,h,angle,tone,alpha){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);
    c.globalAlpha*=alpha;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,tone);g.addColorStop(.35,tone+'c0');g.addColorStop(.77,tone+'31');g.addColorStop(1,tone+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }

  // Render lip colour once for each mouth pose. Mixing complete patches keeps
  // teeth and the smile line unpainted throughout a change of expression.
  const lipMemo=new Map();
  function lipTexture(id,index,smile){
    const key=id*16+index*2+Number(smile);
    if(lipMemo.has(key))return lipMemo.get(key);
    const cv=document.createElement('canvas');
    cv.width=312;cv.height=162;
    const c=cv.getContext('2d');
    c.setTransform(2,0,0,2,156,-824);
    A.face(c,id);
    if(smile)A.eyes(c,id,{blink:1,happy:1});
    const tint=swatches.lip[index][1];
    // Landmarks measured in each 588px portrait cell.
    c.translate(-235,63);c.scale(470/588,.8);
    c.translate([297,299,300][id],(smile?[459,458,462]:[471,468,473])[id]);
    c.scale([1,1.028,1][id],smile?[1,.99,.984][id]:[1,1.04,.99][id]);
    const outer=smile?
      'M-81 3 C-51 18 -31 1 -1 12 C5 15 9 7 24 8 C49 9 58 14 81 2 C52 32 48 69 2 70 C-42 70 -47 35 -81 3Z':
      'M-77 1 C-53 16 -29 -3 -2 6 C4 9 9 3 17 3 C39 4 54 13 76 2 C52 26 29 51 1 51 C-30 51 -49 26 -77 1Z';
    const inner=smile?
      'M-80 2 C-36 31 40 31 81 1 C42 41 31 44 1 45 C-31 45 -47 37 -80 2Z':
      'M-77 0 C-48 22 -15 21 0 23 C29 21 48 22 77 1 C49 24 14 24 1 25 C-32 24 -55 18 -77 0Z';
    c.save();c.clip(new Path2D(outer+' '+inner),'evenodd');
    // Recolour while retaining the source shading, then add a satin sheen.
    c.fillStyle=tint;c.globalCompositeOperation='color';c.globalAlpha=.82;c.fillRect(-85,-2,170,80);
    c.globalCompositeOperation='source-over';c.globalAlpha=.21;c.fillRect(-85,-2,170,80);
    c.globalAlpha=1;
    const offset=smile?53:32;
    const rim=c.createLinearGradient(0,0,0,offset+17);
    rim.addColorStop(0,'#6b111e38');rim.addColorStop(.28,'#81343e00');
    rim.addColorStop(.66,'#ffffff06');rim.addColorStop(.88,'#f9d4e008');rim.addColorStop(1,'#60183f25');
    c.fillStyle=rim;c.fillRect(-85,0,170,80);
    soft(c,1,offset,41,12,-.04,'#fff9fa',.26);
    const {el}=A.paint(c);
    for(const x of [-15,-8,-2,3,7,12,19]){
      el(x,offset+.5-x*x*.006,1.1+(x%3)*.24,1.9,'#fffafa91')
    }
    c.restore();
    // Soften only the outside of the crop, away from the lips.
    c.setTransform(1,0,0,1,0,0);
    c.globalCompositeOperation='destination-in';
    c.translate(156,81);c.scale(156,81);
    const edge=c.createRadialGradient(0,0,0,0,0,1);
    edge.addColorStop(0,'black');edge.addColorStop(.87,'black');edge.addColorStop(1,'transparent');
    c.fillStyle=edge;c.fillRect(-1,-1,2,2);
    if(lipMemo.size>=12)lipMemo.delete(lipMemo.keys().next().value);
    lipMemo.set(key,cv);return cv
  }
  function lips(c,id,index,happy){
    const t=unit((happy-.15)*2);
    if(t<1)c.drawImage(lipTexture(id,index,false),-78,412,156,81);
    if(t>0){
      c.save();c.globalAlpha*=t;c.drawImage(lipTexture(id,index,true),-78,412,156,81);c.restore()
    }
  }
  const lidOpen=new Path2D('M37 334 Q50 277 114 298 Q132 308 148 287 Q150 240 95 240 Q22 229 34 305Z');
  const lidClosed=new Path2D('M40 345 Q63 317 111 326 Q133 338 147 319 Q156 257 91 255 Q22 248 40 345Z');
  function eyePowder(c,id,index,closed){
    const color=swatches.shadow[index][1];
    const dual=index===7;
    const row=closed?304:283;
    c.save();c.translate(0,id===2?3:0);
    c.clip(closed?lidClosed:lidOpen);
    const depth=id===1?.82:.7;
    if(dual){
      soft(c,108,row,44,closed?37:28,.1,'#6cd5ff',depth);
      soft(c,84,row,38,closed?37:28,-.1,'#ce82ff',depth);
      soft(c,60,row+3,27,closed?37:28,-.27,'#ff76a4',depth);
      soft(c,55,row+12,19,20,-.34,'#ffdf78',.8)
    }else{
      soft(c,95,row,59,closed?42:34,-.1,color,depth);
      soft(c,67,row+7,32,closed?31:25,-.36,color,depth*.71)
    }
    soft(c,75,row-3,22,closed?18:11,-.13,'#fff6db',.46);
    const {el}=A.paint(c);
    for(let i=0;i<15;i++){
      const x=52+(i*47)%68,y=row-5+((i*7)%13)+((x-80)**2)*.004;
      el(x,y,.55+(i%3)*.175,.65+(i%3)*.11,'#fffad8a3')
    }
    c.restore()
  }
  function rouge(c,id,index){
    const color=swatches.blush[index][1];
    soft(c,99,384,56,34,-.36,color,id===1?.67:.56);
    soft(c,92,374,34,12,-.28,'#ffecd8',.22);
    soft(c,10,393,24,14,-.22,color,.12);
  }

  // Fixed speck placement prevents flicker on slow devices. Only the star
  // glints change brightness, and a still photo uses the full highlight.
  const dust=Array.from({length:33},(_,i)=>{
    const x=50+i*43%81;
    return [x,359+Math.sin((x-47)*.04)*8+(i*19%17)-9, .65+(i%7)*.15]
  });
  function jewelDust(c,index,time){
    const tint=swatches.sparkle[index][1],{el}=A.paint(c);
    for(let i=0;i<dust.length;i++){
      const [x,y,r]=dust[i],color=index===7?swatches.sparkle[i%7][1]:tint;
      el(x,y,r,r,color+(i%3?'bf':'fa'));
      if(i%4===0)el(x-.4,y-.6,r*.55,r*.55,'#fffef9');
    }
    for(const [i,x,y,size] of [[0,53,357,5.2],[1,81,371,7],[2,115,359,5.4],[3,131,349,8.5]]){
      const color=index===7?swatches.sparkle[i][1]:tint;
      const amp=time?.77+.23*Math.sin(time*.004+i*4.4):1;
      A.star(c,x,y,size*amp*1.35,color,i*.15);A.star(c,x,y,size*amp,'white',i*.15)
    }
  }

  const outline='#fffef9',gold='#f6a938';
  function roundedStar(points=5){
    const coords=[];
    for(let i=0;i<2*points;i++){
      const t=i*Math.PI/points-Math.PI/2,r=i%2?23:44;
      coords.push([Math.cos(t)*r,Math.sin(t)*r])
    }
    const p=new Path2D();p.moveTo(coords[0][0],coords[0][1]);
    for(const a of coords)p.lineTo(...a);
    p.closePath();return p
  }
  const starPath=roundedStar();
  function sticker(c,index,x,y,size){
    if(!valid('sticker',index))return;
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    const {fill,line,lin,rad,el,shine}=A.paint(c);
    const enamel=(shape,a,b,weight=6)=>{
      fill(shape,lin(-18,-35,12,37,a,b),outline,weight);
      line(shape,b+'84',1.6)
    };
    if(index===0||index===5){
      const sakura=index===0,count=sakura?5:8;
      for(let i=0;i<count;i++){
        c.rotate(tau/count);
        if(sakura){
          enamel('M0 4 C-19 -3 -30 -28 -7 -41 L0 -36 L7 -41 C29 -32 23 -7 0 4Z','#ffbcdf','#f64279',4);
          line('M0 -6 Q-4 -15 -2 -25','#ffd4d9',3)
        }else{
          fill(A.oval(0,-24,11.5,20),lin(0,-44,0,-9,'#fffdfa','#ffe9ea'),'#f4c1a7',2)
        }
      }
      el(0,0,12,12,rad(-4,-7,21,'#fff9c1','#ffc51a','#f98114'),outline,3);
      shine(-4,-5,4,2,-.4)
    }else if(index===1){
      enamel('M0 41 C-12 35 -46 11 -46 -11 C-46 -37 -19 -46 0 -24 C18 -46 46 -37 46 -11 C46 10 14 34 0 41Z','#ff9fcf','#e80b5f');
      fill('M-37 -7 C-37 -26 -21 -35 -7 -25 Q-24 -26 -37 -7','#fffbdde6');
      fill('M4 30 L38 -10 Q40 5 4 30','#ffadcffd');
      A.star(c,24,-18,12,'white')
    }else if(index===2){
      enamel('M11 -42 C-21 -19 -6 24 39 16 C12 72 -57 35 -42 -12 C-36 -32 -14 -48 11 -42Z','#fff6a4','#ffac0b');
      c.save();c.translate(26,-21);c.scale(.45,.45);enamel(starPath,'#ffbcf5','#a36aff',10);c.restore();
      A.star(c,-29,-5,11,'#fff');
    }else if(index===3){
      for(const [i,tone] of ['white','#ff648b','#ffb740','#fff08f','#5adbc6','#9a79fa'].entries()){
        const r=42-i*5.3;
        c.beginPath();c.arc(0,11,r,Math.PI,tau);c.lineWidth=i?6:9;c.strokeStyle=tone;c.stroke()
      }
      for(const s of [-1,1]){
        for(const [x,y,r] of [[-8,20,9],[8,19,8],[0,16,12]]){
          el(s*32+x,y,r,r,lin(0,7,0,29,'white','#dff6ff'),outline,3)
        }
      }
    }else if(index===4){
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        line('M2 -7 Q5 -29 17 -34','#fff',4);
        enamel('M2 0 C16 -32 53 -50 43 -10 Q38 7 21 6 C42 12 27 52 6 25Z','#efbaff','#8e47e8',5);
        fill('M9 0 Q48 -43 33 -5 Q24 4 9 0','#ff90c6');
        el(31,-17,5,5,'#fff9df');el(17,19,6,7,'#ffe5f4');
        c.restore()
      }
      el(0,6,5,18,gold,'#fff7ce',2);el(0,-9,6,6,gold,'#fff7ce',2)
    }else if(index===6){
      enamel('M-41 -20 L-20 -5 L0 -33 L21 -5 L41 -20 L32 24 Q0 31 -32 24Z','#fff69b','#ff9814');
      for(const s of [-1,0,1])el(s*39,s?-23:-34,7,7,'#ff76a8',outline,4);
      fill('M0 -11 L10 3 L0 14 L-10 3Z','#ee4a8e',outline,3);
      line('M-26 20 Q0 25 26 20','#ffe06a',4)
    }else{
      enamel(starPath,'#fffca2','#ffad08');
      fill('M0 -34 L-4 -15 L-24 -10 L-14 -2 L-6 -10 L5 -13Z','#fffdf5');
      A.star(c,19,6,8,'#fff')
    }
    c.restore()
  }
  function draw(c,id,data,{blink=1,happy=0,time=0,wink=0}={}){
    if(!data)return;
    const {lip,blush,shadow,sparkle,sticker:decal,side}=data;
    if(valid('lip',lip))lips(c,id,lip,happy);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      if(valid('shadow',shadow))eyePowder(c,id,shadow,blink<.66||wink===s);
      if(valid('blush',blush))rouge(c,id,blush);
      if(valid('sparkle',sparkle))jewelDust(c,sparkle,time);
      c.restore()
    }
    if(valid('sticker',decal)){
      const sign=side<0?-1:1;
      c.save();c.translate(sign*101,394);c.rotate(-sign*.18);
      sticker(c,decal,0,0,47);c.restore()
    }
  }
  window.MakeupArt={draw,swatches,sticker}
})();
