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
    const mask=document.createElement('canvas');
    mask.width=cv.width;mask.height=cv.height;
    const m=mask.getContext('2d');
    // Fade the closed lid into the bridge of the nose and the temples. This
    // also prevents a centre seam when only one eye is being composited.
    for(const sx of eyes?[-1,1]:[0]){
      m.save();m.translate(w+sx*158,h);m.scale(eyes?161:w,eyes?106:h);
      const edge=m.createRadialGradient(0,0,0,0,0,1);
      edge.addColorStop(0,'black');edge.addColorStop(.82,'black');edge.addColorStop(1,'transparent');
      m.fillStyle=edge;m.fillRect(-1,-1,2,2);m.restore()
    }
    g.resetTransform();g.drawImage(mask,0,0);
    return features[idx]={cv,w,h,y}
  }
  // Measured in the local pixel coordinates of each 588px portrait. Each lid
  // is a fixed aperture. Only the iris, pupil and catchlight move behind it.
  const eyeParts=[
    [
      [200.3,321.7,'M143 319 C144 303 164 294 184 294 C212 294 229 309 240 341 L239 348 C203 345 145 348 143 319Z'],
      [386.9,321.7,'M351 347 C357 321 370 295 398 294 C422 293 442 302 444 317 C445 341 406 345 351 347Z']
    ],[
      [200.7,321.9,'M144 319 C145 304 164 294 185 294 C212 294 230 307 241 341 L240 349 C205 346 146 349 144 319Z'],
      [390,321.9,'M353 348 C359 320 373 295 401 294 C425 293 446 302 448 317 C448 341 409 345 353 348Z']
    ],[
      [204.3,326,'M148 324 C149 307 167 298 190 298 C219 298 235 313 245 344 L244 352 C202 352 150 349 148 324Z'],
      [390,326,'M352 351 C360 321 375 299 404 298 C426 297 447 308 447 324 C446 347 406 351 352 351Z']
    ]
  ];
  const gazeParts=[];
  function prepareEye(id,i){
    const key=id*2+i;
    if(gazeParts[key])return gazeParts[key];
    const [cx,cy,lid]=eyeParts[id][i],opening=path(lid);
    const layer=()=>{
      const cv=document.createElement('canvas');
      cv.width=240;cv.height=152;
      const g=cv.getContext('2d');
      g.setTransform(2,0,0,2,120-2*cx,76-2*cy);
      return g
    };
    const iris=layer(),white=layer(),light=layer(),sprite=layer(),mask=layer();
    // Extend the limbal ring under the lids. Keep a feathered edge and use
    // the original reflections, so the eyes retain their portrait texture.
    iris.fillStyle=['#361c10','#221316','#123735'][id];
    iris.fillRect(cx-33,cy-33,66,66);
    iris.save();iris.clip(opening);iris.drawImage(base,-[0,590,1182][id],0);
    iris.restore();
    const edge=iris.createRadialGradient(cx,cy,28.1,cx,cy,30.9);
    edge.addColorStop(0,'black');edge.addColorStop(1,'transparent');
    iris.globalCompositeOperation='destination-in';
    iris.fillStyle=edge;iris.fillRect(cx-34,cy-34,68,68);
    const shade=white.createRadialGradient(cx,cy+6,7,cx,cy,54);
    shade.addColorStop(0,id===1?'#ddd8d5':'#e8dedb');
    shade.addColorStop(.56,id===1?'#d0c8c7':'#d9cdce');
    shade.addColorStop(1,'#a88280');
    white.fillStyle=shade;white.fillRect(cx-60,cy-38,120,76);
    mask.fillStyle='black';mask.fill(opening);
    mask.globalCompositeOperation='destination-out';
    for(let k=1;k<=4;k++){
      mask.strokeStyle='rgba(0,0,0,'+(.68/(k*k))+')';
      mask.lineWidth=k*1.5;mask.stroke(opening)
    }
    // Inner lid shadow anchors the eye as the iris looks up or down.
    const shadow=light.createLinearGradient(0,cy-29,0,cy-6);
    shadow.addColorStop(0,'#25121aeb');shadow.addColorStop(.53,'#30121a16');
    shadow.addColorStop(1,'#30121a00');
    light.fillStyle=shadow;light.fillRect(cx-60,cy-38,120,76);

    for(let k=1;k<=6;k++){
      light.strokeStyle='rgba(56,25,39,'+(.125/k)+')';
      light.lineWidth=k*2.8;light.stroke(opening)
    }
    sprite.resetTransform();
    return gazeParts[key]={cx,cy,mask:mask.canvas,iris:iris.canvas,white:white.canvas,light:light.canvas,sprite}
  }
  function look(c,id,i,dx,dy){
    const {cx,cy,mask,iris,white,light,sprite}=prepareEye(id,i);
    sprite.drawImage(white,0,0);
    sprite.drawImage(iris,48,4,144,144,48+2*dx,4+2*dy,144,144);
    sprite.drawImage(light,0,0);
    sprite.globalCompositeOperation='destination-in';sprite.drawImage(mask,0,0);
    sprite.globalCompositeOperation='source-over';
    c.save();
    c.translate(-235,63);
    c.scale(470/588,.8);
    c.drawImage(sprite.canvas,cx-60,cy-38,120,76);
    c.restore()
  }
  function eyes(c,id,{blink=1,happy=0,x=0,y=0,wink=0}){
    if(!base)return;
    c.save();
    if(!emotion)wink=0;
    const closed=emotion&&blink<.66;
    const dx=Math.max(-1,Math.min(x,1))*7.4;
    const dy=Math.max(-1,Math.min(y,1))*2.8;
    if(!closed&&(dx||dy)){
      c.save();c.globalAlpha*=Math.min(1,Math.hypot(dx,dy)/3);
      if(wink!==-1)look(c,id,0,dx,dy);
      if(wink!==1)look(c,id,1,dx,dy);
      c.restore()
    }
    if(closed||wink){
      const a=feature(id,true);
      if(wink&&!closed){
        c.save();
        c.beginPath();c.rect(wink<0?-a.w/2:0,a.y-a.h/2,a.w/2,a.h);
        c.clip();
      }
      c.drawImage(a.cv,-a.w/2,a.y-a.h/2,a.w,a.h);
      if(wink&&!closed)c.restore()
    }
    if(emotion&&happy>.1){
      const a=feature(id,false);
      c.globalAlpha*=Math.min(1,Math.max(0,(happy-.15)*2));
      c.drawImage(a.cv,-a.w/2,a.y-a.h/2,a.w,a.h);
    }
    c.restore()
  }
  window.SalonArt={ready,friends,paint,oval,star,blossom,face,eyes}
})();
