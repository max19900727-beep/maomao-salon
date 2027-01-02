// Guest reactions follow real touches, not toolbar clicks. Repeat visits and
// the side of the hair being brushed change the conversation.
(() => {
  'use strict';
  const lines={
    hello:['今天想換個新造型！','嗨！好期待你的點子！','我準備好啦！'],
    pet:['嘻嘻，好癢喔！','抓到你了！','嘿，換我眨眼睛！'],
    cut:['喀嚓！髮尾變輕了！','咦？脖子涼涼的！','我喜歡這個長度！'],
    fringe:['瀏海好俏皮！','看得到我的眉毛了！','新瀏海，好清爽！'],
    brush:['好舒服喔！','哇，滑溜溜的！','像在幫我按摩耶！'],
    more:['好舒服！換另一邊好嗎？','這邊好順，另一邊呢？','也幫我梳梳另一邊嘛！'],
    same:['這邊好順了，換邊試試？','換另一邊也梳一梳！','還有另一邊喔！'],
    both:['兩邊都好柔順，謝謝你！','好舒服，我都快睡著了！','左右都順溜溜的！'],
    grow:['哇！頭髮又長長了！','長髮可以飄起來了！','再長一點就能編辮子啦！'],
    curl:['我的捲捲在跳舞！','哇，像小彈簧！','我好喜歡這個波浪！'],
    dye:['新髮色好亮眼！','欸，我變髮色了！','我想給朋友看看！'],
    clip:['這個很配我的頭髮！','好可愛的髮飾！','想戴著它去野餐！'],
    off:['再選一個試試吧！','這樣也很清爽！','換個小飾品好嗎？'],
    foam:['泡泡好軟，像雲一樣！','泡泡要飛啦！','好癢！可以幫我沖水嗎？'],
    rinse:['涼涼的，好舒服！','泡泡溜走了！','水珠滾下來啦！'],
    clean:['洗好啦！幫我吹乾好嗎？','泡泡都沖乾淨了！','接著吹吹頭髮吧！'],
    dry:['哇，暖暖的風！','頭髮飄起來了！','好蓬鬆，摸摸看！'],
    lip:['笑起來亮晶晶的！','這個唇色我喜歡！','嘴唇像果凍一樣！'],
    blush:['兩邊臉頰都紅紅的！','臉頰像小桃子！','刷毛好柔軟喔！'],
    shadow:['閉上眼，讓你看看！','這樣眨眼好漂亮！','我想再照一下鏡子！'],
    sparkle:['眼睛旁邊有星星耶！','亮亮的，像小銀河！','我一眨眼就閃閃發亮！'],
    sticker:['它在我臉上耶！','我想拍張照！','嘻嘻，換邊也好玩！'],
    remove:['再試另一種顏色吧！','擦乾淨囉！','我們再來玩一次！'],
    polish:['這個顏色好甜！','新指甲好亮！','另一隻手也想試試！'],
    pattern:['手指上有小圖案！','畫得好仔細！','我好喜歡這個花樣！'],
    glitter:['我的指尖在發光！','亮粉閃閃的！','轉一下還會閃呢！'],
    gem:['這顆好可愛！','指尖有寶石耶！','這個貼飾好精緻！'],
    draw:['你畫的！我要留著！','這是我的專屬圖案！','你畫得好用心！'],
    wipe:['乾淨啦，換個顏色吧！','我想試新的圖案！','下一片也試試吧！'],
    wish:['就是我想要的！謝謝你！','每個顏色都選對了！','好喜歡！一起拍照吧！'],
    look:['我喜歡你幫我搭的造型！','像要去參加派對了！','準備好拍照啦！']
  };
  function start({guest,scatter,say,reduced}){
    const panel=document.querySelector('#reply'),game=document.querySelector('#game');
    const caption=panel.querySelector('span'),name=panel.querySelector('b');
    let timer,expression='',born=-10000,tilt=1,soundAt=-2000;
    const counters=[{},{},{}],sides=[0,0,0],expires=[0,0,0];
    function hide(){
      clearTimeout(timer);panel.classList.remove('visible');game.classList.remove('speaking')
    }
    function reset(){
      hide();born=-10000;expression=''
    }
    function react(kind,text,side=1){
      const t=performance.now(),id=guest(),counts=counters[id];
      const take=((counts[kind]||0)+id)%3;
      counts[kind]=(counts[kind]||0)+1;
      if(!text&&!lines[kind])return;
      expression=kind;born=t;tilt=side;
      clearTimeout(timer);say('');
      name.textContent=SalonArt.friends[id].name;
      caption.textContent=text||lines[kind][take];
      panel.dataset.mood=kind;game.classList.add('speaking');
      panel.classList.add('visible');
      if(!reduced)panel.querySelector('svg').animate([{scale:'.45',rotate:'-18deg'},{scale:'1.27',rotate:'9deg',offset:.56},{scale:'1',rotate:'0deg'}],{duration:420});
      timer=setTimeout(hide,kind==='ask'||kind==='more'?3800:2670);
      if(['brush','more','both','same'].includes(kind)){
        if(t-soundAt>1650){SalonSound.play('purr');soundAt=t}
        scatter(side*184,270,'heart',kind==='both'?6:3)
      }else if(['pet','look','hello','sticker'].includes(kind)){
        scatter(side*165,270,'heart',4)
      }
    }
    function brushed(s){
      const id=guest(),bits=s.brushSides,t=performance.now();
      const sign=bits===1?-1:1;
      if(t>expires[id])sides[id]=0;
      if(bits===3||bits&&sides[id]&&bits!==sides[id]){
        sides[id]=0;react('both',null,sign);
      }else if(s.distance>=53){
        react(sides[id]===bits?'same':'more',null,sign);
        sides[id]=bits;expires[id]=t+23000
      }else react('brush',null,sign)
    }
    // Trace a short downstroke on a reachable lock on the requested side.
    function guide(c,t,meshes){
      const age=t-born;
      if(reduced||!game.classList.contains('speaking')||!['more','same'].includes(expression)||age<300||age>=3350)return;
      let best;
      for(const [i,g] of SalonHair.guides.entries()){
        if(g.side===tilt||g.layer===2)continue;
        const row=meshes[i],distance=p=>Math.hypot(p.x+tilt*232,p.y-346);
        for(const p of row)if(!best||distance(p)<distance(best))best=p
      }
      if(!best)return;
      const f=(age-300)%1190/1190;
      c.save();c.globalAlpha=Math.min(1,(3350-age)/340)*Math.sin(f*Math.PI)**.6;
      c.translate(best.x,best.y-44+90*f);
      c.shadowColor='#803864';c.shadowBlur=5;
      c.lineJoin=c.lineCap='round';
      c.beginPath();c.moveTo(0,-20);c.lineTo(0,16);c.moveTo(-15,2);c.lineTo(0,17);c.lineTo(15,2);
      c.strokeStyle='#fffaf3';c.lineWidth=13;c.stroke();
      c.shadowBlur=0;c.strokeStyle='#ffac43';c.lineWidth=6;c.stroke();c.restore()
    }
    function pose(t){
      const age=t-born;
      const active=age>=0&&age<1600,relax=['more','same','both','brush','dry','foam','shadow','rinse'].includes(expression);
      const playful=['sticker','sparkle','pet','clip','look','wish','hello'].includes(expression);
      const held=active?Math.min(1,age/135,(1600-age)/470):0;
      return {
        happy:held*(relax?.76:1),
        closed:!reduced&&relax&&age<715&&age>45,
        wink:!reduced&&playful&&age>100&&age<430?tilt:0,
        nod:active&&!reduced?Math.sin(age*.0105)*Math.exp(-age/490)*(relax?6:10):0
      }
    }
    return {react,brushed,pose,hide,reset,guide}
  }
  window.GuestReactions={start}
})();
