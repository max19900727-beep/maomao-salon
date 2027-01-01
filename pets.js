// Shared renderer for guest portraits, the styling chair and photo booth.
(() => {
  'use strict';
  const friends=[
    {name:'小葵',bg:'#e3d4fe',coat:['#fff3ff','#dbbafa','#b287de','#9561c1','#743b9d']},
    {name:'米雅',bg:'#bcf0eb',coat:['#edfffe','#82e4d9','#44c3b1','#268b90','#135681']},
    {name:'艾莉',bg:'#ffdfb5',coat:['#fff6e7','#ffcda0','#ff9967','#ed7058','#a54840']}
  ];
  const PI=Math.PI,white='#fffef6';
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
  function blossom(c,x,y,r,v,rot=0){
    c.save();c.translate(x,y);c.rotate(rot);
    for(let i=0;i<5;i++){c.rotate(PI*.4);paint(c).fill(oval(0,r*.57,r*.315,r*.44),v)}
    paint(c).el(0,0,r*.18,r*.18,'#ffe7a4');c.restore()
  }
  function load(src){
    return new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>resolve(null);
      img.src=src
    })
  }
  let base,emotion;
  const ready=Promise.all(window.SalonTextures.map(load)).then(([a,b])=>{
    base=a;emotion=b;
    return !!a
  });
  // Measured registration of the two frames. The back layer of hair sits behind
  // the neck. The bow, bangs and front locks stay above all facial expressions.
  function bust(c,id,src){
    if(!src)return;
    c.drawImage(src,[0,590,1182][id],0,588,887,-235,63,470,709.6);
  }
  function face(c,id){bust(c,id,base)}
  const features=[];
  function feature(id,eyes){
    const idx=id*2+Number(eyes);
    if(features[idx])return features[idx];
    const cv=document.createElement('canvas');
    const w=eyes?320:214,h=eyes?116:100,y=eyes?315:457;
    cv.width=w*2;cv.height=h*2;
    const g=cv.getContext('2d');
    g.setTransform(2,0,0,2,w,h-2*y);bust(g,id,emotion);
    g.globalCompositeOperation='destination-in';
    g.translate(0,y);g.scale(w/2,h/2);
    const edge=g.createRadialGradient(0,0,0,0,0,1);
    edge.addColorStop(0,'black');edge.addColorStop(.80,'black');edge.addColorStop(1,'transparent');
    g.fillStyle=edge;g.fillRect(-1,-1,2,2);
    return features[idx]={cv,w,h,y}
  }
  function eyes(c,id,{blink=1,happy=0,x=0,y=0}){
    if(!emotion)return;
    const closed=blink<.66;
    c.save();
    if(closed){
      const a=feature(id,true);
      c.drawImage(a.cv,-a.w/2,a.y-a.h/2,a.w,a.h);
    }else{
      // Small tracking reflections in the eyes, kept within each iris.
      for(const side of [-1,1]){
        const px=side*75+x*5,py=318+y*4;
        paint(c).glow(px,py,4,5,'#ffffef70')
      }
    }
    if(happy>.1){
      const a=feature(id,false);
      c.globalAlpha*=Math.min(1,Math.max(0,(happy-.15)*2));
      c.drawImage(a.cv,-a.w/2,a.y-a.h/2,a.w,a.h);
    }
    c.restore()
  }
  window.SalonArt={ready,friends,paint,oval,star,blossom,face,eyes}
})();
