// Nail art is stored as paint layers and short local-space strokes. No photos or uploads.
(() => {
  'use strict';
  const A=SalonArt, P=PawArt, C=SalonClips;
  const colors=[
    ['櫻桃紅','#ff9079','#f33857','#bc174b'],['桃花粉','#ffbcd5','#ff65a5','#d33582'],
    ['蜜橙','#ffd58c','#ff994e','#eb5441'],['蜂蜜黃','#fff6a4','#ffc638','#f48a12'],
    ['薄荷','#adffe8','#36dbbc','#05979d'],['海洋','#b0f4ff','#4abaf8','#3970d9'],
    ['葡萄','#f1cdff','#bc8afb','#7750cd'],['深莓紫','#ae82ec','#663589','#25254d'],
    ['珍珠白','#fffef9','#fff0ed','#dda6cc'],['玫瑰金','#ffe3c8','#ed9c8b','#b85465'],
    ['彩虹糖','#ff98c7','#b592fc','#73f8ee']
  ];
  const patternNames=['小雛菊','奶油法式','甜甜圈點點','愛心','金色星芒','海浪','蝴蝶結','清除花樣'];
  const finishNames=['星砂金','鑽石銀','薰衣草','玫瑰粉','極光','糖果碎片','銀河星光','清除亮粉'];
  const gems=['愛心寶石','珍珠','蝴蝶結','鑽石皇冠','小雛菊','星星','彩虹','櫻花','櫻桃','彎月','海藍水晶','取下貼飾'];
  const tools=[
    ['polish','上色','挑一瓶指甲油，滑過指尖'],
    ['pattern','花樣','選個圖案，再點指甲'],
    ['glitter','亮粉','試試會閃動的亮粉'],
    ['gem','貼鑽','點一下，戴上小寶石'],
    ['draw','彩繪','點選一片指甲，放大畫畫'],
    ['wipe','卸甲','滑過要卸掉的指甲']
  ];
  const fresh=()=>({color:-1,pattern:-1,glitter:-1,gem:-1,lines:[]});
  const hand=()=>Array.from({length:5},fresh);
  const blank=()=>[hand(),hand()];
  const valid=v=>Array.isArray(v)&&v.length===2&&v.every(a=>Array.isArray(a)&&a.length===5&&a.every(n=>
    ['color','pattern','glitter','gem'].every((k,i)=>Number.isInteger(n[k])&&n[k]>=-1&&n[k]<[11,7,7,11][i])&&
    Array.isArray(n.lines)&&n.lines.length<=60&&n.lines.every(line=>Number.isInteger(line.color)&&line.color>=0&&line.color<=11&&
      [4,9,17].includes(line.width)&&Array.isArray(line.xy)&&line.xy.length%2===0&&line.xy.length<=480&&line.xy.every(x=>Number.isFinite(x)&&Math.abs(x)<=128))));
  const looks=[
    ['莓果奶霜',[1,8,0,8,1],[-1,2,-1,2,-1],[3,-1,1,-1,3],[0,8,2,8,0]],
    ['深海人魚',[7,5,4,5,7],[5,-1,-1,-1,5],[4,6,1,6,4],[1,-1,10,-1,1]],
    ['春日花園',[4,3,1,3,4],[0,0,-1,0,0],[-1,-1,3,-1,-1],[-1,-1,7,-1,-1]],
    ['星空公主',[6,7,6,7,6],[-1,1,-1,1,-1],[6,2,4,2,6],[5,1,3,1,5]],
    ['彩虹派對',[0,2,3,4,5],[-1,2,-1,2,-1],[5,-1,0,-1,5],[-1,-1,6,-1,-1]],
    ['月光泡泡',[5,8,5,8,5],[2,4,2,4,2],[1,-1,-1,-1,1],[-1,-1,9,-1,-1]]
  ];
  function look(i){
    const [,colors,patterns,glitters,gems]=looks[i];
    return [0,1].map(()=>hand().map((n,j)=>({...n,color:colors[j],pattern:patterns[j],glitter:glitters[j],gem:gems[j]})))
  }
  function pattern(c,id){
    const {el,fill,line}=A.paint(c),milk='#fffcf5';
    if(id===0)for(const [x,y,r] of [[-24,-39,21],[22,-15,19],[-18,25,23],[28,54,16]]){
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        fill(A.oval(x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.5,r*.28,a),milk,'#9f39491d',1)
      }
      el(x,y,r*.31,r*.31,'#ffcf3c','#e69530',1.3)
    }
    if(id===1){fill('M-55 -74H55V-51Q0 -16 -55 -51Z',milk);line('M-55 -46Q0 -11 55 -46','#ffd46b',3)}
    if(id===2)for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)el(x*31+(y%2)*14,26*y,6.6,6.6,milk);
    if(id===3)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
      c.save();c.translate(x*44+(y%2)*20,y*41);c.scale(.83,.83);fill('M0 15C-34 -5 -10 -23 0 -10C10 -23 34 -5 0 15',milk);c.restore()
    }
    if(id===4){
      for(const [x,y,r] of [[-15,-24,26],[20,19,25],[24,-40,12],[-24,35,15]]){
        A.star(c,x,y,r+5,'#b65e25',.16);
        A.star(c,x,y,r+2,'#ffcf52',.16);
        A.star(c,x,y,r*.58,milk,.16);
      }
      for(const [x,y] of [[3,-47],[-29,5],[25,-11],[2,48]])el(x,y,3.1,3.1,milk)
    }
    if(id===5)for(let i=-2;i<=2;i++){c.save();c.translate(0,25*i);line('M-65 10 C-13 38 -7 -38 60 -5',i%2?milk:'#a1ffff',9);c.restore()}
    if(id===6){
      line('M0 -80V80 M-60 -8H60',milk,9);
      line('M0 -80V80 M-60 -8H60','#ffd691',3);C.draw(c,0,0,-8,75,0)
    }
  }
  function glitter(c,id,seed){
    const {el,lin,fill}=A.paint(c);
    let s=seed*4721+495;
    const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
    if(id===4){
      fill('M-60 -80H60V80H-60Z',lin(-34,-25,30,26,'#310e5226','#ffffff0a','#ffeed39a','#ffffffbd','#c2f2ff41','#400e521a'))
    }
    const tint=['#ffd135','#d9faff','#d7bafa','#ff96c0','#fffbea','#fff7ae','#fdf5ab'][id];
    const n=[132,140,145,118,34,40,25][id];
    for(let i=0;i<n;i++){
      const x=rand()*100-50,y=rand()*132-66,r=rand()*1.8+.5;
      c.save();c.globalAlpha=.32+rand()*.65;
      const color=i%3===1?'white':tint;
      if(id===5){c.translate(x,y);c.rotate(rand()*Math.PI);c.fillStyle=colors[i%7][1];c.fillRect(-2,-5,4.3,10)}
      else if(id===6||!(i%10))A.star(c,x,y,id===6?r*4:r*2.1,color,.22);
      else el(x,y,r,r,color);
      c.restore()
    }
  }
  function jewel(c,id,size){
    const {el,fill,lin,rad,line,shine}=A.paint(c);
    if(id>=2&&id<10&&id!==7&&id!==9){C.draw(c,id-2,0,0,size,0);return}
    c.save();c.scale(size/100,size/100);
    if(id===7){
      for(let i=0;i<5;i++){
        c.save();c.rotate(i*Math.PI*.4);
        fill('M0 3 C-21 -14 -24 -44 -5 -46 L0 -39 L5 -46 C24 -44 21 -14 0 3Z',
          lin(-12,-42,3,-3,'#fff6f4','#ffb5d3','#ff5288'),'#d7536b',2.5);
        shine(-10,-30,3,7,.18);
        line('M-3 -15 L0 -5 L4 -20','#f7628b',1.4);
        c.restore()
      }
      el(0,0,10,10,rad(-2,-4,15,'#fff8ba','#ffce33','#bc5726'),'#fff7c1',2.2);
    }else if(id===9){
      const moon='M0 -46 C-60 -44 -58 48 2 47 Q34 46 46 13 C12 35 -29 -13 0 -46Z';
      fill(moon,lin(-25,-42,11,42,'#fff9b0','#ffc537','#ff9e20','#ffe789'),'#b75a2a',3);
      line('M-34 -8 Q-32 -25 -17 -33','#fffce1',4);
      A.star(c,22,-19,23,'#d6782e',.23);
      A.star(c,22,-19,19,'#ffe971',.23);
      A.star(c,-19,20,10,'#fffdfb',.23);
    }else if(id===1){
      for(const [x,y,r] of [[-23,-8,18],[7,20,13],[14,-19,24],[-17,23,7],[30,12,7]]){
        el(x,y+3,r+2,r+2,'#9d4f5880');
        el(x,y,r,r,rad(x-6,y-8,r*1.6,'white','#fffce6','#ffcacc','#c88ecc','#fff0d2'),'#f0b447',3);
        shine(x-5,y-6,r*.32,r*.21,-.37)
      }
    }else{
      const heart=id===0;
      const path=heart?'M0 43 C-10 38 -48 9 -48 -13 C-48 -41 -17 -51 0 -32 C18 -52 48 -40 48 -13 C48 8 11 37 0 43Z':'M0 -48L35 -23L35 22L0 48L-35 22L-35 -23Z';
      c.save();c.shadowColor='#64163280';c.shadowOffsetY=4;c.shadowBlur=5;
      fill(path,lin(0,-39,0,38,...(heart?['#ffb6c2','#ff3189','#a60052']:['#befbff','#32c8ff','#5244bd'])),'#a45533',8);
      c.restore();line(path,'#ffdc62',5);
      if(heart){
        fill('M0 -31L0 25L40 -11L17 -2Z','#ff9dd5bb');fill('M-43 -15L-25 1L0 -30L-18 -34Z','#fff5');
        fill('M0 37L-24 0L0 17L28 3Z','#fff8b849')
      }else{
        fill('M0 -41L0 37L-30 18Z','#ffffff77');fill('M0 37L30 -18L15 -7Z','#fff9')
      }
      A.star(c,-16,-17,14,'white');el(16,-21,5,5,'#fffbea')
    }
    c.restore()
  }
  const strokeColor=i=>i===11?'#5b244e':i===10?'#ffca44':i===8?'#ffffff':colors[i][2];
  const natural=[
    ['','#ffebe0','#ffb8b8','#e48987'],
    ['','#ffe3ce','#db8b7e','#944844'],
    ['','#ffecda','#f4ab91','#c66a55']
  ];
  function nail(c,slot,n,seed=0,shine=true,skin=0){
    const {w,h}=slot,paint=P.nail(c,slot),{lin,fill,el}=A.paint(c);
    const p=colors[n.color]||natural[skin]||natural[0];
    c.save();
    fill(paint,lin(0,-h*.47,0,h*.56,p[1],p[2],p[3]),p[3],2.2);
    c.clip(paint);c.scale(w/100,h/130);
    if(n.color<0){
      fill('M-50 -74 H50 V-30 Q0 -65 -50 -30Z','#fff9e4b0');
      fill('M-30 69 Q-6 39 25 63 L25 74 H-30Z','#fff1e790')
    }
    if(n.color===10)fill('M-60 -80H60V80H-60Z',lin(-15,-52,20,62,'#fb659e','#ffb460','#faf093','#71e1cd','#73c3fc','#cb81f8'));
    if(n.glitter>=0)glitter(c,n.glitter,seed);
    if(n.pattern>=0)pattern(c,n.pattern);
    for(const {xy,color,width} of n.lines){
      c.beginPath();c.moveTo(xy[0],xy[1]);
      for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);
      c.lineCap=c.lineJoin='round';c.lineWidth=width;c.strokeStyle=strokeColor(color);c.stroke();
      if(xy.length===2)el(xy[0],xy[1],width/2,width/2,strokeColor(color))
    }
    if(shine){
      fill('M-55 -73H55V73H-55Z',lin(-50,0,50,0,'#6a0c2d47','#ffffff25','#fff0','#fff0','#82204337'));
      fill('M-48 -20C-40 -73 10 -67 30 -52Q-10 -57 -29 0Q-50 43 -48 -20','#ffffff33');
      fill(A.oval(-29,-35,5.6,15,.49),'#fffef6e0');
      fill(A.oval(-37,-11,3.2,4.5,.24),'#fffdf5d9');
      fill('M-30 47Q3 72 33 32Q8 82 -30 47','#fff7');
      fill('M36 -41 Q47 -20 41 26 Q40 -16 36 -41','#fff8')
    }
    if(n.gem>=0)jewel(c,n.gem,76);
    c.restore()
  }
  function slotAt(p,hand){
    let best=1.7,idx=-1;
    P.slots.forEach(({x,y,w,h,angle},i)=>{
      const a=(hand?-p.x:p.x)-x,b=p.y-y,u=Math.cos(angle),v=Math.sin(angle);
      const r=((a*u+b*v)/(w*.56))**2+((b*u-a*v)/(h*.57))**2;
      if(r<best){idx=i;best=r}
    });
    return idx
  }
  function draw(c,pet,hand,nails){
    c.save();if(hand)c.scale(-1,1);
    P.draw(c,pet);
    P.slots.forEach((slot,i)=>{
      c.save();c.translate(slot.x,slot.y);c.rotate(slot.angle);if(hand)c.scale(-1,1);
      nail(c,slot,nails[i],i,true,pet);c.restore()
    });
    c.restore()
  }
  function overlay(c,t,side,nails,hit,born){
    P.slots.forEach((slot,i)=>{
      const a=nails[i],x=side?-slot.x:slot.x,y=slot.y;
      if(a.glitter>=0||a.gem>=0){
        const u=(t*.00065+i*.272)%1;
        const z=Math.sin(u*Math.PI)**8;
        if(z>.02)A.star(c,x+slot.w*(.42-u*.96),y-25+u*52,z*18,'white',u)
      }
      if(i!==hit||t-born>420)return;
      const k=Math.max(0,(t-born)/420);
      c.save();c.translate(x,y);c.rotate(side?-slot.angle:slot.angle);
      const s=1+k*.28;c.scale(s,s);c.globalAlpha=(1-k)**2;
      A.paint(c).line(P.nail(c,slot),'#fffced',7);
      c.restore()
    })
  }
  function edit(index,entry,save){
    const dialog=document.querySelector('#atelier'),pad=dialog.querySelector('canvas'),pen=pad.getContext('2d');
    const n=JSON.parse(JSON.stringify(entry));let tone=8,weight=9,active=null;
    const refresh=()=>{
      pen.setTransform(4,0,0,4,220,280);pen.clearRect(-55,-70,110,140);
      nail(pen,{w:100,h:130},n,index,false);
      dialog.querySelector('#eraseLine').disabled=!n.lines.length
    };
    const choose=(selector,list,idx,cb)=>{
      const target=dialog.querySelector(selector);target.replaceChildren();
      list.forEach((v,i)=>{
        const b=document.createElement('button');b.type='button';
        b.title=selector==='#inks'?v:['細筆','中筆','粗筆'][i];b.setAttribute('aria-label',b.title);
        b.setAttribute('aria-pressed',String(i===idx));
        if(selector==='#inks')b.style.background=strokeColor(i);
        else b.style.setProperty('--p',v*1.35+'px');
        b.onclick=()=>{cb(i);for(const a of target.children)a.setAttribute('aria-pressed',String(a===b));SalonSound.play('tap')};
        target.append(b)
      })
    };
    choose('#inks',colors.slice(0,10).map(a=>a[0]).concat(['檸檬金','可可黑']),8,i=>tone=i);
    choose('#weights',[4,9,17],1,i=>weight=[4,9,17][i]);
    const move=e=>{
      if(active!==e.pointerId)return;
      const r=pad.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*110/r.width-55),y=Math.round((e.clientY-r.top)*140/r.height-70);
      const a=n.lines.at(-1).xy;
      if(Math.abs(x)>55||Math.abs(y)>70||a.length>=480||Math.hypot(x-a.at(-2),y-a.at(-1))<1.2)return;
      a.push(x,y);refresh()
    };
    pad.onpointerdown=e=>{
      if(active!==null||e.button!==0)return;
      if(n.lines.length>=60){dialog.querySelector('#artTitle').textContent='畫滿囉！可以復原或完成';return}
      active=e.pointerId;pad.setPointerCapture(active);
      n.lines.push({color:tone,width:weight,xy:[]});move(e);SalonSound.play('paint')
    };
    pad.onpointermove=move;
    pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(active===e.pointerId)active=null};
    dialog.querySelector('#eraseLine').onclick=()=>{n.lines.pop();refresh();SalonSound.play('undo')};
    dialog.querySelector('#cancelArt').onclick=()=>dialog.close();
    dialog.querySelector('#saveArt').onclick=()=>{dialog.close();save(n)};
    dialog.querySelector('#artTitle').textContent='指尖畫布';
    refresh();dialog.showModal()
  }
  function apply(tool,n,value){
    if(tool==='wipe')return fresh();
    const k=tool==='polish'?'color':tool;
    n[k]=value;return n
  }
  window.SalonNails={colors,patternNames,finishNames,gems,blank,valid,tools,looks,look,nail,slotAt,draw,overlay,edit,apply,fresh};
})();
