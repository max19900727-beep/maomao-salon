(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const A=SalonArt,H=SalonHair,S=SalonSound,C=SalonClips;
  const game=$('#game'),stage=$('#stage'),effects=$('#effects'),c=stage.getContext('2d'),fx=effects.getContext('2d');
  const track=$('#track'),result=$('#result'),cursor=$('#cursor'),hint=$('#hint'),palette=$('#palette');
  const N=SalonNails,Spa=SalonSpa;
  const hairTools=[
    ['cut','剪髮','沿著頭髮滑一滑，喀嚓！'],
    ['brush','梳髮','拖動梳子，把頭髮梳順'],
    ['grow','長髮','點一點，頭髮變長囉！'],
    ['curl','捲髮','點一點，燙出小捲捲'],
    ['dye','染髮','選個顏色，塗在頭髮上'],
    ['clip','髮飾','點一下戴上，再點一下拿掉']
  ];
  const spaTools=[
    ['foam','泡泡','在頭髮上搓出泡泡吧！'],
    ['rinse','沖水','滑動蓮蓬頭，把泡泡沖乾淨'],
    ['dry','吹整','滑動吹風機，讓頭髮蓬起來']
  ];
  const stations={hair:hairTools,spa:spaTools,nails:N.tools,makeup:Cosmetics.tools};
  const icons=Object.values(stations).flat().map(a=>a[0]);
  let makeup,responses;
  const isMakeup=()=>station==='makeup',zoom=()=>isMakeup()?1.5:1;
  function react(...args){responses?.react(...args)}
  const isNail=()=>station==='nails';
  let station='hair',tools=hairTools,nails,cutMode=0,cutMenu=false,shot='portrait',pointer=null;
  const foams=A.friends.map(()=>[]);
  const snap=()=>isMakeup()?copy(makeup.get()):isNail()?copy(nails.data()):{...copy(current()),foam:Spa.capture()};
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),copy=a=>JSON.parse(JSON.stringify(a));
  const rand=(a,b)=>a+Math.random()*(b-a);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const makeCanvas=(w=720,h=w)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv};
  const stamp=(key)=>'<svg aria-hidden="true"><use href="#i-'+key+'"/></svg>';
  function button(parent,cls,key,value,name,html=''){
    const b=document.createElement('button');
    b.className=cls;b.dataset[key]=value;b.title=name;b.setAttribute('aria-label',name);b.innerHTML=html;parent.append(b);return b
  }
  function press(b,active){b.setAttribute('aria-pressed',String(active))}
  function selected(parent,attr,n){
    for(const b of parent.children)press(b,b.dataset[attr]===String(n))
  }
  let wishes,pet=0,tool='cut',dye=6,clip=0,frame=0,quiet=false,music=true,started=false;
  let records=A.friends.map((_,i)=>H.fresh(i)),undo=A.friends.map(()=>[]),meshes=[],dirty=true,modelDirty=true;
  let width,height,unit,world,ratio,margin,canvasScale,stroke=null,drag=null,hover=false,blinkAt=0,joyAt=-3000,pose=0,notice=0,transition=0,lastTime=0;
  let smileUntil=0,rewardUntil=0,gaze={x:0,y:0},aim={x:0,y:0},moving=[],crumbs=[],fxActive=false;
  let tween=null,clipPop=null;
  const greeting=document.createElement('div');
  greeting.id='greeting';game.insertBefore(greeting,hint);
  function teach(){
    const name=A.friends[pet].name.slice(-2);
    greeting.innerHTML=stamp('star')+'<span>'+name+'<small>'+tools.find(a=>a[0]===tool)[2]+'</small></span>'
  }
  const front=makeCanvas(),back=makeCanvas();
  const current=()=>records[pet];
  const storageKey='starlight-studio-v3';
  function read(){
    try{
      // Keep the player's sound preferences even when they start a new human style.
      const legacy=JSON.parse(localStorage.getItem('maomao-salon-v1')||'null');
      if(legacy){quiet=!!legacy.quiet;music=legacy.music!==false}
      const data=JSON.parse(localStorage.getItem(storageKey));
      if(!data||data.records?.length!==3)return;
      if(!data.records.every(st=>Array.isArray(st.locks)&&st.locks.length===H.guides.length&&st.locks.every(lock=>
        Number.isFinite(lock.len)&&lock.len>=.16&&lock.len<=1.35&&Number.isInteger(lock.dye)&&lock.dye>=0&&lock.dye<=10&&
        Number.isFinite(lock.dx)&&Number.isFinite(lock.curl))&&Array.isArray(st.clips)&&st.clips.length<=16&&st.clips.every(v=>
          Number.isInteger(v.id)&&v.id>=0&&v.id<C.names.length&&[v.x,v.y,v.rot,v.size].every(Number.isFinite))))return;
      records=data.records;pet=[0,1,2].includes(data.pet)?data.pet:0;if(Array.isArray(data.foams))foams.forEach((_,i)=>foams[i]=data.foams[i]||[]);
      Spa.restore(foams[pet]);quiet=!!data.quiet;music=data.music!==false;
    }catch{}
  }
  let warned=false;
  function save(){
    if(isMakeup())refreshThumbnail(pet);
    foams[pet]=Spa.capture();
    try{localStorage.setItem(storageKey,JSON.stringify({pet,records,foams,quiet,music}))}
    catch{if(!warned){warned=true;say('這次造型只能留到關閉遊戲喔',3200)}}
  }
  function say(txt,time=1850){
    if(txt&&game.matches('.tall.roomy:not(.picking)')&&txt===tools.find(a=>a[0]===tool)?.[2])txt='';
    if(txt)responses?.hide();
    clearTimeout(notice);hint.textContent=txt;hint.classList.toggle('visible',!!txt);
    notice=setTimeout(()=>hint.classList.remove('visible'),time)
  }
  function beginSound(){
    game.classList.remove('teaching');
    if(started)return;
    started=true;S.unlock();playMusic()
  }
  function playMusic(){
    if(!music||document.hidden){track.pause();return}
    if(started&&track.paused)track.play().catch(()=>{started=false});
  }
  function soundUI(){
    S.setMuted(quiet);press($('#music'),music);press($('#audio'),!quiet)
  }
  document.addEventListener('pointerdown',beginSound,{capture:true});
  document.addEventListener('keydown',beginSound,{capture:true});
  $('#music').onclick=()=>{music=!music;playMusic();soundUI();S.play('tap');save()};
  $('#audio').onclick=()=>{quiet=!quiet;soundUI();S.play('tap');save()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end();playMusic()});
  track.volume=.185;
  function controls(){
    $('#undo').disabled=!undo[pet].length;
    $('#reset').disabled=!Spa.hasFoam()&&JSON.stringify(current())===JSON.stringify(H.fresh(pet));
    selected($('#pets'),'pet',pet);
    selected($('#tools'),'tool',tool);
    teach();
    if(isMakeup())return makeup.update();
    $('#beautyWish').hidden=true;game.classList.remove('makeupWish');
    if(isNail()){nails.update();press($('#wish'),false)}
    else{
      $('#reset').title='恢復原來的髮型';
      $('#reset').setAttribute('aria-label',$('#reset').title)
    }
  }
  function record(before){
    if(!isNail()&&!isMakeup())refreshThumbnail(pet);
    if(isMakeup())return makeup.commit(before);
    if(isNail())return nails.commit(before);
    wishes.sync();
    const list=undo[pet];list.push(before);if(list.length>36)list.shift();
    controls();save()
  }
  function refresh(){
    Styling.reset();tween=clipPop=null;dirty=modelDirty=true;crumbs=[];moving=[];controls();
    joyAt=performance.now()-240;aim.x=aim.y=0
  }
  function undoOne(){
    end();responses.reset();if(isMakeup())return makeup.undo();if(isNail())return nails.undo();
    if(!undo[pet].length)return;
    const {foam,...st}=undo[pet].pop();records[pet]=st;refreshThumbnail(pet);Spa.restore(foam);wishes.sync();S.play('undo');refresh();save();say('')
  }
  $('#undo').onclick=undoOne;
  $('#reset').onclick=()=>{
    end();responses.reset();if(isMakeup()){makeup.reset();react('remove');return}if(isNail())return nails.reset();
    const prev=snap();records[pet]=H.fresh(pet);Spa.clear();record(prev);refresh();S.play('reset');say('回到原來的髮型囉！')
  };
  function switchPet(id){
    end();responses.reset();if(pet===id){S.play('pet');joyAt=performance.now();react('hello');return}
    pet=id;Spa.restore(foams[pet]);nails.resetCache();wishes.show();refresh();save();S.play('switch');say('');transition=performance.now();react('hello');
  }
  function renderPalette(){
    palette.replaceChildren();
    const painting=tool==='dye',cut=tool==='cut'&&cutMenu;
    const open=isMakeup()?makeup.palette(palette,tool):isNail()?nails.palette(palette,tool):painting||tool==='clip'||cut;
    game.classList.toggle('picking',open);
    $('.right').classList.toggle('open',open);palette.hidden=!open;
    if(!open||isNail()||isMakeup())return;
    if(cut){
      ['自由剪','精修','對稱剪'].forEach((name,i)=>{
        const b=button(palette,'cutOption','cutmode',i,name,name);
        b.onclick=()=>{
          end();cutMode=i;selected(palette,'cutmode',i);S.play('tap');
          say(['沿著頭髮滑一滑，喀嚓！','一次剪一小束','左右一起剪！'][i])
        }
      });selected(palette,'cutmode',cutMode);return
    }
    const attr=painting?'color':'clip';
    (painting?H.paletteNames:C.names).forEach((name,i)=>{
      const b=button(palette,'option',attr,i,name);
      if(painting){
        const p=H.palettes[i];
        b.style.setProperty('--tone',p?'linear-gradient(150deg,'+p[3]+','+p[2]+','+p[1]+')':'conic-gradient(#ff768e,#ffe456,#5eefa9,#57cfff,#c179ff,#ff768e)');
        b.innerHTML=stamp('check');
      }else{
        const pic=makeCanvas(160);C.draw(pic.getContext('2d'),i,80,80,148,0);
        b.append(pic);
      }
      b.onclick=()=>{
        end();if(painting)dye=i;else clip=i;
        S.play('tap');selected(palette,attr,i);say('');if(painting)paintTint()
      };
    });
    if(painting){
      const all=button(palette,'option','all','paint','全部染成選好的顏色','全染');
      all.onclick=()=>{
        end();const before=snap();
        if(current().locks.every(a=>a.dye===dye))return;
        current().locks.forEach(a=>a.dye=dye);dirty=true;record(before);
        S.play('dye');if(performance.now()>rewardUntil)react('dye');joyAt=performance.now();scatter(-180,200,'star');scatter(180,200,'star');
      };
      paintTint()
    }
    selected(palette,attr,painting?dye:clip)
  }
  function paintTint(){
    $('[data-all]').style.setProperty('--ink',H.palettes[dye]?.[0]||'#ab408b')
  }
  function choose(t,help=true){
    end();
    if(!tools.some(a=>a[0]===t)){
      if(hairTools.some(a=>a[0]===t))goStation('hair',t);
      return
    }
    responses.reset();say('');
    tool=t;if(isMakeup())makeup.cue(t);cutMenu=tool==='cut'&&(help||cutMode!==0);
    game.dataset.active=tool;controls();renderPalette();
    makeIcon(cursor.firstElementChild,icons.indexOf(t));
    if(game.classList.contains('tall'))resize();
    if(help){S.play('tap');say(tools.find(([k])=>k===t)[2])}
  }
  function goStation(id,key){
    end();hideCursor();station=id;smileUntil=0;tools=stations[id];
    game.dataset.mode=id;$('#catalogText').textContent=isMakeup()?'妝容書':isNail()?'美甲書':'髮型書';
    $('#tools').setAttribute('aria-label',{hair:'美髮工具',nails:'美甲工具',spa:'洗吹工具',makeup:'彩妝工具'}[id]);
    stage.setAttribute('aria-label',isMakeup()?'選好彩妝顏色，點一下或滑過臉上提示的位置':isNail()?'選好工具，在小客人的指甲上點擊或滑動':'選好工具，在頭髮上點擊或滑動');
    for(const b of document.querySelectorAll('[data-station]'))press(b,b.dataset.station===station);
    toolbar();wishes?.show();choose(key||tools[0][0],false);refresh();
    transition=started?performance.now():0;pose=0;resize();
    if(!key){S.play('switch');say(tools[0][2])}else say('')
  }
  const atlas=new Image(),makeupAtlas=new Image();
  const makeupReady=new Promise(resolve=>{
    makeupAtlas.onload=()=>resolve(true);makeupAtlas.onerror=()=>resolve(false);
    makeupAtlas.src='assets/cosmetics.webp'
  });
  const iconReady=new Promise(resolve=>{
    atlas.onload=()=>resolve(true);atlas.onerror=()=>resolve(false);
    atlas.src='assets/objects.webp'
  });
  // Register the artwork around the actual bounds of each object.
  const tiles=[
    [6,8,334,316],[338,11,316,313],[667,1,283,327],[966,6,319,322],[1292,0,313,326],
    [6,339,328,300],[343,330,296,310],[650,331,296,307],[966,330,321,309],[1332,336,230,303],
    [49,646,228,315],[330,646,320,319],[656,656,308,292],[968,646,311,309],[1279,659,338,304]
  ];
  function makeIcon(el,i){
    el.dataset.icon=i;
    const sheet=i>=15?makeupAtlas:atlas;
    if(!sheet.naturalWidth||i<0)return;
    const size=el.parentElement===cursor?192:152;
    const cv=makeCanvas(size),ctx=cv.getContext('2d'),[x,y,w,h]=tiles[i]||[(i-15)%3*512,Math.floor((i-15)/3)*512,512,512];
    const k=(size-4)/Math.max(w,h);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(sheet,x,y,w,h,(size-k*w)/2,(size-k*h)/2,k*w,k*h);
    el.replaceChildren(cv)
  }
  let blockClick=0;
  function toolbar(){
    $('#tools').replaceChildren();
    tools.forEach(([key,title])=>{
      const b=button($('#tools'),'tool','tool',key,title,'<span class="item"></span><span>'+title+'</span>');
      makeIcon(b.firstElementChild,icons.indexOf(key));
      b.onclick=e=>{if(e.detail===0||performance.now()>blockClick)choose(key)};
      b.onpointerdown=e=>{
        if(stroke||drag||e.button!==0)return;
        drag={x:e.clientX,y:e.clientY,id:e.pointerId,tool:key};
        b.setPointerCapture(e.pointerId)
      };
      b.onpointermove=e=>{
        if(e.pointerId!==drag?.id||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
        if(!drag.begun){
          choose(drag.tool,false);drag.begun=true;blockClick=performance.now()+600;
        }
        if(!stroke&&e.clientY<margin+world*.92){
          const p=pointer=fromPointer(e);updateMesh();
          if(Math.abs(p.x)<350&&p.y>20&&(isMakeup()?Cosmetics.target(tool,p):isNail()?N.slotAt(p,nails.side())>=0:H.pick(meshes,p.x,p.y,9).length)){
            stroke={id:e.pointerId,origin:p,last:p,done:new Set(),before:snap(),since:-200,changed:false};
            cursor.classList.add('working');act(p,p,true)
          }
        }
        if(stroke)move(e);
        if(e.pointerType==='touch'||!stroke){
          cursor.style.display='block';cursor.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'
        }
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
        if(e.pointerId!==drag?.id)return;
        if(drag.begun){blockClick=performance.now()+250;end(e);hideCursor()}else blockClick=0;
        drag=null
      }
    });
  }
  const thumbs=[];
  function refreshThumbnail(id,now=false){
    const slot=thumbs[id];
    if(!slot)return;
    clearTimeout(slot.timer);
    const update=()=>{
      const ctx=slot.cv.getContext('2d'),st=records[id];
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,232,232);
      ctx.translate(116,1);ctx.scale(.384,.384);
      portrait(ctx,id,st,H.buildAll(st,id),{blink:1,happy:.5,x:0,y:0})
    };
    if(now)update();else slot.timer=setTimeout(update,165)
  }
  function ui(){
    document.querySelectorAll('#stations button').forEach((b,i)=>{
      if(i<4)makeIcon(b.firstElementChild,[0,6,15,9][i]);
      if(b.dataset.station)b.onclick=()=>goStation(b.dataset.station)
    });
    A.friends.forEach(({name,bg},i)=>{
      const b=button($('#pets'),'portrait','pet',i,name);
      b.style.setProperty('--tone',bg);b.innerHTML=stamp('check');b.onclick=()=>switchPet(i);
      const thumb=makeCanvas(232);
      thumbs[i]={cv:thumb};refreshThumbnail(i,true);
      b.prepend(thumb);const label=document.createElement('span');label.textContent=name;b.append(label)
    });
    for(let i=0;i<22;i++){
      const lamp=document.createElement('i'),a=(i+.5)*Math.PI/11;
      lamp.style.left=(50+48.42*Math.cos(a))+'%';lamp.style.top=(50+48.42*Math.sin(a))+'%';
      $('#mirror').append(lamp)
    }
    const list=[[.21,.33,1.3],[.83,.23,1.7],[.24,.52,1.05],[.18,.71,1.8],[.81,.73,1.2],[.78,.44,1.4],[.71,.20,1.05],[.30,.17,1.6]];
    list.forEach(([x,y,s],i)=>{
      const sp=document.createElement('i');sp.style.cssText='--size:'+s+'vmax;left:'+100*x+'%;top:'+100*y+'%;animation-delay:-'+i*.71+'s';$('#sparkles').append(sp)
    });
    goStation('hair','cut');
  }
  function resize(){
    end();
    width=game.clientWidth;height=game.clientHeight;
    const w=width,h=height,v=Math.min(w,h),tall=w/h<.90;
    const styles=getComputedStyle(game),safe=parseFloat(styles.paddingTop)||0;
    const sb=parseFloat(styles.paddingBottom)||0;
    game.classList.toggle('tall',tall);
    const bottom=sb+clamp(v*.022,9,24);
    let tw,cell,tray,mid,btn,pt,option,tabs,tabY,over,paletteY=0;
    const area=h-safe-sb;
    const top=safe+clamp(v*.024,9,26);
    game.classList.remove('roomy');
    if(tall){
      tw=Math.min(w*.97,area*.81);
      cell=tw/6.2;
      tray=clamp(cell*1.38,68,area*.123);
      btn=Math.min(w*.11,area*.076,65);pt=Math.min(w*.146,area*.087,90);
      tabs=Math.min(w*.135,area*.077,78);tabY=top+btn+w*.035;
      mid=tabY+tabs+pt*.82;
      option=Math.min(w*.108,area*.055,64);
      over=isMakeup()?-Math.min(13,w*.027):tray*.18;
      const start=mid+pt*.5+w*.029;
      const free=h-bottom-tray+over-start;
      const rows=palette.childElementCount>8?2:1;
      const strip=palette.hidden?0:option*(rows*1.12+.6);
      world=Math.min(w*(isMakeup()?.957:1.036),free-strip);
      const lift=isMakeup()?Math.max(0,free-strip-world)*.47:0;
      over-=lift;
      paletteY=start+(free-world-lift)*.5;
      game.classList.toggle('roomy',free-world-lift>=w*.157)
    }else{
      tw=Math.min(w*.827,h*1.066,1120);
      cell=tw/6.42;tray=cell*1.04+6;over=tray*.172;
      btn=Math.min(w*.056,Math.max(37,h*.072),78);
      pt=Math.min(h*.117,w*.098,130);
      tabs=Math.min(w*.064,Math.max(38,h*.08),88);
      tabY=top;
      mid=(h-bottom-tray+tabY+tabs)*.5;
      option=Math.min(w*.049,h*.069,77);
      if(isMakeup())over=-Math.min(15,v*.016);
      world=Math.min(w*(isMakeup()?.642:.692),h-tray-bottom+over-tabY-tabs-(isMakeup()?v*.015:3));
    }
    const values={stage:world,over,tw,cell,tray,bottom,btn,pet:pt,middle:mid,option,tabs,tabY,top,paletteY,cursor:clamp(world*.137,53,142),bg:Math.max(w*1.53,world*1.86)};
    for(const [k,v] of Object.entries(values))game.style.setProperty('--'+k,v+'px');
    unit=world/720;margin=h-bottom-tray+over-world;
    game.style.setProperty('--stageY',margin+'px');
    ratio=Math.min(window.devicePixelRatio||1,2);
    const px=clamp(Math.round(world*ratio),720,1584);
    canvasScale=px/720;
    for(const cv of [stage,back,front])cv.width=cv.height=px;
    effects.width=Math.ceil(width*ratio);effects.height=Math.ceil(height*ratio);
    dirty=true;hideCursor();
  }
  function drawClips(ctx,st,time=0){
    for(const a of st.clips){
      let size=a.size;
      if(time&&clipPop?.a===a){
        const t=clamp((time-clipPop.at)/290,0,1);
        size*=1+(.21*Math.sin(t*5)-.35*Math.pow(1-t,5))*(1-t);
        if(t===1)clipPop=null
      }
      C.draw(ctx,a.id,a.x,a.y,size,a.rot)
    }
  }
  function portrait(ctx,id,st,mesh,m,paint=makeup.get(id)){
    H.draw(ctx,st,mesh,0);A.face(ctx,id);
    A.eyes(ctx,id,m);MakeupArt.draw(ctx,id,paint,{...m,time:0});H.draw(ctx,st,mesh,1);drawClips(ctx,st)
  }
  function updateMesh(){
    if(modelDirty){meshes=H.buildAll(current(),pet);modelDirty=false;dirty=true}
  }
  // Animate only the affected guides while keeping hit tests on the new style.
  function updateLayers(time,dt){
    updateMesh();if(!dirty&&!tween&&!Styling.active())return;
    let painted=meshes;
    if(tween){
      const u=clamp((time-tween.at)/tween.duration,0,1);
      if(u>=1)tween=null;
      else{
        const w=(1-u)**3;
        painted=meshes.map((row,i)=>row===tween.rows[i]?row:row.map((v,j)=>{
          const a=tween.rows[i][j],pt={...v};
          for(const key of ['x','y','rx','ry','r'])pt[key]+=(a[key]-v[key])*w;
          return pt
        }))
      }
    }
    if(!reduced)painted=Styling.step(dt,painted);
    for(let layer=0;layer<=1;layer++){
      const ctx=(layer?front:back).getContext('2d');
      ctx.setTransform(canvasScale,0,0,canvasScale,360*canvasScale,0);ctx.clearRect(-360,0,720,720);
      H.draw(ctx,current(),painted,layer);
      if(!layer)A.face(ctx,pet)
    }
    dirty=false;
  }
  const fromPointer=e=>({x:(e.clientX-width*.5)/unit/zoom(),y:350+((e.clientY-margin)/unit-350-pose)/zoom()});
  function useCursor(e){
    if(document.querySelector('dialog[open]'))return;
    const p=pointer=fromPointer(e);
    aim={x:clamp(p.x/215,-1,1),y:clamp((p.y-330)/255,-1,1)};
    if(e.pointerType==='touch'){
      if((e.buttons||stroke)&&tool!=='draw'&&tool!=='cut'){
        cursor.classList.toggle('left',e.clientX>width*.64);
        cursor.classList.add('finger');cursor.style.display='block';
        cursor.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'
      }
      return
    }
    cursor.classList.remove('finger','left');
    if(!hover)game.classList.remove('teaching');
    hover=true;cursor.style.display='block';
    cursor.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';

  }
  function hideCursor(){
    pointer=null;hover=false;cursor.classList.remove('finger','left');cursor.style.display='none';aim={x:0,y:0}
  }
  function scatter(x,y,kind,n=7){
    if(reduced)return;
    if(isMakeup()){x*=zoom();y=350+(y-350)*zoom()}
    for(let i=0;i<n;i++){
      moving.push({x,y,vx:rand(-116,116),vy:rand(-212,-70),kind,t:0,angle:rand(-1,1),
        color:kind==='heart'?'#ff5588':['#fff9a4','#fff','#ffb833','#f9a0be','#8affeb'][i%5],r:rand(6,18)})
    }
    if(moving.length>90)moving.splice(0,moving.length-90)
  }
  function snipped(i,len){
    if(reduced||crumbs.length>=13)return;
    const lock=current().locks[i],a=meshes[i];
    const b=Math.min(a.length-2,Math.floor(len/lock.len*(a.length-1)));
    const tail=a.slice(b),mid=tail[Math.floor(tail.length/2)];
    const x1=Math.min(...tail.map(v=>v.x-v.r))-18,x2=Math.max(...tail.map(v=>v.x+v.r))+18;
    const y1=Math.min(...tail.map(v=>v.y-v.r))-18,y2=Math.max(...tail.map(v=>v.y+v.r))+18;
    const cv=makeCanvas(Math.ceil(x2-x1),Math.ceil(y2-y1)),ctx=cv.getContext('2d');ctx.translate(-x1,-y1);
    H.renderLock(ctx,i,lock,a,b/(a.length-1));crumbs.push({x:mid.x,y:mid.y,ox:x1-mid.x,oy:y1-mid.y,cv,vx:rand(-100,100),spin:rand(-2.9,2.9),t:0})
  }
  function paintFX(dt){
    if(!moving.length&&!crumbs.length&&!fxActive)return;
    fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,effects.width,effects.height);
    fx.setTransform(unit*ratio,0,0,unit*ratio,width*.5*ratio,margin*ratio);
    crumbs=crumbs.filter(v=>{
      const t=v.t+=dt;
      fx.save();fx.translate(v.x+v.vx*t,v.y+1000*t*t);fx.rotate(v.spin*t);fx.globalAlpha=clamp(1.1-t*1.65,0,1);
      fx.drawImage(v.cv,v.ox,v.oy);fx.restore();return t<.68
    });
    moving=moving.filter(p=>{
      const t=p.t+=dt;fx.save();fx.translate(p.x+t*p.vx,p.y+t*p.vy+t*t*67);
      fx.globalAlpha=clamp((.82-t)*2.8,0,1);fx.rotate(p.angle*t);
      if(p.kind==='heart'){
        fx.scale(p.r/12,p.r/12);A.paint(fx).fill('M0 11 C-25 -5 -8 -17 0 -8 C8 -17 25 -5 0 11',p.color,'#fffbea',2)
      }else A.star(fx,0,0,p.r*(.9+t),p.color);
      fx.restore();return t<.82
    });
    fxActive=!!(moving.length||crumbs.length)
  }
  function showLove(p){
    joyAt=performance.now();smileUntil=joyAt+550;S.play('pet');react('pet',null,p.x<0?-1:1)
  }
  function reattach(){
    updateMesh();
    current().clips=current().clips.filter(a=>{
      if(H.pick(meshes,a.x,a.y,14).length)return true;
      let nearest=null,d=Infinity;
      for(const [i,ribbon] of meshes.entries()){
        for(const p of ribbon){
          if(!H.guides[i].layer&&(p.x/212)**2+((p.y-337)/209)**2<1)continue;
          const distance=Math.hypot(a.x-p.x,a.y-p.y);
          if(distance<d){nearest=p;d=distance}
        }
      }
      if(!nearest)return false;
      if(d>96&&tool!=='clip'){
        scatter(a.x,a.y,'star',5);return false
      }
      a.x=clamp(nearest.x,-283,283);a.y=clamp(nearest.y,73,605);
      return true
    })
  }
  function anchorClip(p){
    const list=current().clips;
    let index=list.findLastIndex(a=>Math.hypot(a.x-p.x,a.y-p.y)<a.size*.47);
    if(index<0){
      if(!H.pick(meshes,p.x,p.y,26).length&&!(Math.abs(p.x)<226&&p.y>88&&p.y<272)){
        if(Math.abs(p.x)<195&&p.y<550)showLove(p);return
      }
      if(list.length>=16)list.shift();
      list.push({x:clamp(p.x,-283,283),y:clamp(p.y,73,605),id:clip,size:clip===1?158:122,rot:clamp(p.x/580,-.52,.52)});
      index=list.length-1;if(!reduced)clipPop={a:list[index],at:performance.now()};stroke.added=true;stroke.changed=true;
      S.play('clip');joyAt=performance.now();scatter(p.x,p.y,'star',6)
    }
    stroke.clipIndex=index;
  }
  function act(p,prev,first=false,mirrored=false){
    if(isMakeup())return makeup.applyAt(p,stroke,tool);
    if(isNail())return nails.applyAt(p,stroke,tool);
    if(station==='spa'){
      if(Spa.apply(tool,p.x,p.y,meshes))stroke.changed=true;
      if(!stroke.contact&&tool!=='foam'&&H.pick(meshes,p.x,p.y,32).length)stroke.contact=true;
      if(tool==='dry'){
        for(const {i,g} of H.pick(meshes,p.x,p.y,45)){
          const lock=current().locks[i];
          if(!reduced)Styling.kick(i,235*g.side);
          if(stroke.done.has(i))continue;
          stroke.done.add(i);
          const dx=clamp(lock.dx+g.side*16,-88,88);
          if(dx!==lock.dx){lock.dx=dx;stroke.changed=modelDirty=true}
        }
      }
      return
    }
    if(tool==='cut'&&cutMode===2&&!mirrored&&Math.abs(p.x)>15)
      act({x:-p.x,y:p.y},{x:-prev.x,y:prev.y},false,true);
    if(tool==='clip'){
      if(first)anchorClip(p);
      else if(stroke.clipIndex!=null&&Math.hypot(p.x-stroke.origin.x,p.y-stroke.origin.y)>7){
        const a=current().clips[stroke.clipIndex];
        a.x=clamp(p.x,-283,283);a.y=clamp(p.y,73,605);a.rot=clamp(p.x/580,-.52,.52);
        stroke.changed=stroke.dragged=true
      }
      return
    }
    const dist={cut:cutMode===1?4:10,grow:50,dye:16,brush:32,curl:24}[tool];
    let hits=H.pick(meshes,p.x,p.y,dist,tool==='grow');
    if(tool==='cut'&&hits.some(h=>h.g.layer<2)&&Math.abs(p.x)>157&&p.y>260){
      const ids=new Set(hits.map(a=>a.i));
      const behind=H.pick(meshes,p.x,p.y,dist,true).filter(h=>!ids.has(h.i)&&!h.g.layer);
      hits=hits.concat(behind);
    }
    if(tool==='grow'&&!hits.length&&Math.abs(p.x)>118&&Math.abs(p.x)<332&&p.y>220&&p.y<666){
      hits=H.guides.flatMap((g,i)=>g.layer!==2&&g.side*p.x>0?[{i,g}]:[])
    }
    if(tool==='grow'||tool==='cut'){
      const bangs=hits.some(h=>h.g.layer===2&&h.d<=10);
      if(bangs&&p.y<280)hits=hits.filter(h=>h.g.layer===2)
    }
    if(tool==='cut'&&cutMode===1){
      if(stroke.focus==null&&hits.length)stroke.focus=hits[0].i;
      hits=hits.filter(h=>h.i===stroke.focus)
    }
    if(tool==='dye'||tool==='curl')hits=hits.filter(h=>h.d<=8||h===hits[0]).slice(0,tool==='dye'?2:3);
    if(!hits.length){
      if(first&&Math.abs(p.x)<182&&p.y>260&&p.y<540)showLove(p);
      return
    }
    if(tool==='brush'){
      if(!stroke.brushSides)S.play('brush');
      stroke.brushSides=(stroke.brushSides||0)|(p.x<0?1:2);
      stroke.distance=(stroke.distance||0)+Math.hypot(p.x-prev.x,p.y-prev.y);
      smileUntil=performance.now()+210
    }
    let altered=false;
    for(const {i,t,g} of hits){
      let a=current().locks[i],bang=g.layer===2,applied=false;
      const seen=stroke.done.has(i);
      if(tool==='cut'){
        const len=clamp(t,bang?.32:.21,a.len);
        if(a.len-len>.028){
          if(!seen&&a.len-len>.045)snipped(i,len);
          if(!seen&&!reduced)Styling.kick(i,165*g.side);
          a.len=len;applied=true
        }
      }else if(tool==='grow'&&!seen){
        const l=Math.min(bang?1.18:1.10,a.len+(bang?.26:.34));
        if(a.len!==l){a.len=l;applied=true}
      }else if(tool==='dye'&&a.dye!==dye){
        a.dye=dye;applied=true
      }else if(tool==='brush'){
        if(!reduced&&!stroke.done.has(i)){
          Styling.kick(i,120*g.side+(p.x-prev.x)*9);stroke.done.add(i)
        }
        const dx=clamp(a.dx+(p.x-prev.x)*1.06,-88,88);
        if(a.curl!==-1||a.dx!==dx){a.dx=dx;a.curl=-1;applied=true}
      }else if(tool==='curl'&&!seen){
        a.curl=a.curl>=1.42?.64:Math.min(1.65,Math.max(0,a.curl)+.88);applied=true
      }
      if(applied){
        stroke.done.add(i);altered=true;stroke.changed=true;
        if(tool!=='dye')modelDirty=true;dirty=true
      }
    }
    if(altered){
      if(!reduced&&!stroke.tween&&['grow','curl','brush'].includes(tool)){
        tween={rows:meshes,at:performance.now(),duration:tool==='brush'?140:320};
        stroke.tween=true
      }
      S.play(tool);
      if(performance.now()-stroke.since>105){
        scatter(p.x,p.y,'star',tool==='cut'?4:7);stroke.since=performance.now()
      }
      if(first||performance.now()-joyAt>730)joyAt=performance.now()
    }
  }
  function start(e){
    if(stroke||drag||e.button!==0||result.open)return;
    e.preventDefault();tween=null;stage.setPointerCapture(e.pointerId);say('');useCursor(e);updateMesh();
    const p=fromPointer(e);stroke={id:e.pointerId,origin:p,last:p,done:new Set(),before:snap(),since:-200,changed:false};
    cursor.classList.add('working');act(p,p,true)
  }
  function move(e){
    if(!stroke){if(e.pointerType!=='touch')useCursor(e);return}
    if(e.pointerId!==stroke.id)return;
    useCursor(e);const p=fromPointer(e),p0=stroke.last;
    const d=Math.hypot(p.x-p0.x,p.y-p0.y);
    if(d<1.4)return;
    const steps=Math.min(44,Math.ceil(d/12));
    for(let i=1;i<=steps;i++){
      const q={x:p0.x+(p.x-p0.x)*i/steps,y:p0.y+(p.y-p0.y)*i/steps};
      act(q,stroke.last);if(!stroke)return;stroke.last=q
    }
  }
  function end(e){
    if(!stroke||e&&e.pointerId!==stroke.id)return;
    const s=stroke;stroke=null;cursor.classList.remove('working');
    if(stage.hasPointerCapture(s.id))stage.releasePointerCapture(s.id);
    if(tool==='clip'&&s.clipIndex!=null&&!s.added&&!s.dragged&&e?.type==='pointerup'){
      current().clips.splice(s.clipIndex,1);s.changed=true;S.play('undo')
    }
    if(s.changed){
      if(current().clips.length&&['cut','brush','curl','clip','dry'].includes(tool))reattach();
      record(s.before);joyAt=performance.now()-70
    }
    if(e?.type==='pointerup'){
      if(isMakeup()){
        if(s.contact)makeup.hideGuide();
        if(!s.contact){makeup.cue(tool);say(tools.find(a=>a[0]===tool)[2])}
        else if(s.changed&&!makeup.check(s)){
          const label=makeup.shadeName(tool);
          const note=tool==='sticker'?'臉上有'+label+'耶！':null;
          react(tool,note,s.contactAt.x<0?-1:1)
        }
      }else if(tool==='brush'&&s.brushSides)responses.brushed(s);
      else if((s.changed||s.contact)&&(isNail()||performance.now()>rewardUntil)){
        const kind=tool==='cut'&&s.done.size&&[...s.done].every(i=>H.guides[i].layer===2)?'fringe':
          tool==='clip'&&s.before.clips.length>current().clips.length?'off':
          tool==='rinse'&&s.changed&&!Spa.hasFoam()?'clean':tool;
        react(kind,kind==='dye'?'我有'+H.paletteNames[dye]+'的頭髮了！':null,s.last.x<0?-1:1)
      }
    }
    if(e?.pointerType==='touch'||!e||e.type!=='pointerup'||!stage.matches(':hover'))hideCursor();
  }
  stage.onpointerdown=start;stage.onpointermove=move;
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=end;
  stage.onpointerleave=()=>{if(!stroke)hideCursor()};
  window.addEventListener('blur',()=>{end();hideCursor()});
  stage.oncontextmenu=e=>e.preventDefault();
  function loop(t){
    requestAnimationFrame(loop);
    if(document.hidden||document.querySelector('dialog[open]')||t-lastTime<(stroke?10:24))return;
    const dt=Math.min((t-lastTime)*.001,.06);lastTime=t;
    if(!isNail())updateLayers(t,dt);
    if(t>blinkAt+165)blinkAt=t+rand(2150,4700);
    const mood=responses.pose(t);
    const blink=reduced?1:(t<smileUntil||mood.closed||isMakeup()&&makeup.closing(t))?0:clamp(Math.abs(t-blinkAt-80)/76,0,1);
    const joy=clamp(1-(t-joyAt)/970,0,1),happy=Math.max(mood.happy,Math.sin(joy*Math.PI));
    const idle=!hover&&!stroke&&!reduced;
    gaze.x+=((idle?.15*Math.sin(t*.0016):aim.x)-gaze.x)*.21;
    gaze.y+=((idle?.08*Math.cos(t*.001):aim.y)-gaze.y)*.21;
    const arrive=!reduced&&transition?clamp((t-transition)/440,0,1):1;
    pose=reduced||isNail()?0:Math.sin(t*.0028)*2.4-Math.sin(joy*Math.PI*2)*joy*7+(1-arrive)*34+mood.nod;
    if(isMakeup())pose*=.35;
    const scale=isMakeup()?1:1-.11*(1-arrive)**3;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,stage.width,stage.height);
    c.setTransform(canvasScale*scale,0,0,canvasScale*scale,360*canvasScale,(720*(1-scale)+pose)*canvasScale);
    if(isNail())nails.draw(c,t,reduced);
    else{
      if(isMakeup()){c.translate(0,350);c.scale(zoom(),zoom());c.translate(0,-350)}
      c.drawImage(back,-360,0,720,720);
      const expression={blink,happy,x:gaze.x,y:gaze.y,wink:reduced?0:mood.wink,time:reduced?0:t};
      A.eyes(c,pet,expression);MakeupArt.draw(c,pet,makeup.get(),expression);
      c.drawImage(front,-360,0,720,720);drawClips(c,current(),t);
      if(isMakeup()){if(!stroke)makeup.guide(c,tool,t,reduced)}
      else Spa.draw(c,dt,t,meshes);
      if(tool==='brush'&&!stroke)responses.guide(c,t,meshes);
      if(tool==='cut'&&pointer&&(stroke||hover||drag?.begun)){
        Styling.guide(c,pointer,meshes,cutMode===2,cutMode===1);
        Styling.shear(c,pointer.x,pointer.y,clamp(600/world,.85,1.2),t,!reduced&&!!stroke,pointer.x<0);
      }
    }
    if(t<rewardUntil&&!reduced){
      for(let i=0;i<11;i++){
        const f=(rewardUntil-t)/1600;
        A.star(c,310*Math.cos(i*.546+f*.55),340+265*Math.sin(i*.546+f*.55),Math.sin(Math.PI*f)*32,'#fffbbc',i+f)
      }
    }
    paintFX(dt)
  }
  const book=$('#looks');
  $('#catalog').onclick=()=>{
    end();hideCursor();say('');S.play('tap');
    const samples=$('#samples');samples.replaceChildren();
    const names=isMakeup()?Cosmetics.looks.map(a=>a[0]):isNail()?N.looks.map(a=>a[0]):['招牌長髮','俏皮短髮','浪漫側分','雲朵捲','柔亮直髮'];
    $('#lookTitle').textContent=$('#catalogText').textContent;
    $('#lookTip').textContent=isMakeup()?'挑一套試試，再幫她換顏色或貼花！':isNail()?'選一套裝飾雙手，再用畫筆加點創意！':'換髮型會保留髮色，還能繼續修剪喔！';
    names.forEach((name,i)=>{
      const b=button(samples,'look','look',i,name),card=makeCanvas(256),ctx=card.getContext('2d');
      const label=document.createElement('span');label.textContent=name;b.append(card,label);
      ctx.translate(128,0);ctx.scale(256/720,256/720);
      if(isMakeup()){
        ctx.translate(0,350);ctx.scale(1.5,1.5);ctx.translate(0,-350);
        portrait(ctx,pet,current(),H.buildAll(current(),pet),{blink:1,happy:.85,x:0,y:0},Cosmetics.look(i))
      }else if(isNail()){
        ctx.translate(0,-16);ctx.scale(1.03,1.03);N.draw(ctx,pet,0,N.look(i)[0])
      }else{
        const st=H.style(pet,i,current());
        portrait(ctx,pet,st,H.buildAll(st,pet),{blink:1,happy:.54,x:0,y:0})
      }
      b.onclick=()=>{
        book.close();
        if(isMakeup()){const before=snap();makeup.use(i);makeup.hideGuide();if(!makeup.check({before}))react('look');return}
        if(isNail()){nails.use(i);react('look');return}
        const before=snap();records[pet]=H.style(pet,i,current());
        Spa.clear();refresh();record(before);S.play('switch');
        if(station==='spa')goStation('hair','cut');
        if(!wishes.complete())react('look');
        for(const x of [-195,195])scatter(x,190,'star',10)
      }
    });book.showModal()
  };
  $('.dialogClose').onclick=()=>book.close();
  const frames=[
    ['蜜桃星光','#ffe9b9','#ff8ca5'],['薄荷泡泡','#eeffd4','#5de3d4'],['星空派對','#e2b5ff','#6d6acb'],['陽光花園','#fffbe7','#ffcc57']
  ];
  function photo(){
    $('#bravo').textContent=(isMakeup()?makeup.complete():wishes.complete())&&shot!=='paws'?'心願達成！':'造型完成！';
    const pic=$('#photo'),p=pic.getContext('2d'),[,a,b]=frames[frame],{el,lin}=A.paint(p);
    selected($('#frames'),'frame',frame);
    p.setTransform(1.5,0,0,1.5,540,0);p.fillStyle=lin(0,0,160,720,a,b);p.fillRect(-360,0,720,720);
    for(let i=0;i<65;i++){
      const x=(i*253+77)%721-360,y=(i*151+20)%689,r=4+i%7*4;
      if(frame===1)el(x,y,r,r,'#ffffff30','#ffffff89',2);
      else if(frame===3)A.blossom(p,x,y,r,'#ffffff98',i*.67);
      else A.star(p,x,y,r,'#ffffffba',i*.7);
    }
    selected($('#shots'),'shot',shot);
    if(shot!=='paws'){
      p.save();
      if(shot==='makeup'){p.translate(0,350);p.scale(1.32,1.32);p.translate(0,-350)}
      if(shot==='both'){p.translate(0,23);p.scale(.91,.91)}
      const rows=H.buildAll(current(),pet);
      portrait(p,pet,current(),rows,{blink:1,happy:.89,x:0,y:0});
      if(shot!=='makeup')Spa.draw(p,0,0,rows);p.restore();
    }
    if(shot==='both'||shot==='paws'){
      const both=shot==='both';
      if(!both){
        const {line}=A.paint(p);
        for(const s of [-1,1]){
          el(s*170,358,186,211,'#ffffff4f','#ffffffa0',7);
          A.blossom(p,s*144,100,32,'#ffffffd8',s*.29);
          A.star(p,s*211,118,23,'#fffeeb',s*.4)
        }
        line('M-365 18 Q0 109 365 18','#fff6ce',4);
        for(let i=-6;i<=6;i++)el(i*50,64-i*i*50*50*.000344,6,6,'#ffffee','#ffc46f',1.5);
        C.draw(p,1,0,101,151,0)
      }
      for(const side of [0,1]){
        const s=side?1:-1,zoom=both?.425:.505;
        p.save();p.translate(s*(both?179:181),both?428:158);p.rotate(s*(both?-.14:.05));p.scale(zoom,zoom);
        const hand=both?1-side:side;
        N.draw(p,pet,hand,nails.data()[hand]);p.restore()
      }
      if(!both){
        const {fill,line,rad}=A.paint(p),tones=A.friends[pet].coat;
        const cushion='M-372 482 Q-185 534 0 498 Q185 534 372 482 V750 H-372Z';
        p.save();p.shadowBlur=13;p.shadowColor='#922e4766';p.shadowOffsetY=-4;
        fill(cushion,lin(0,489,0,740,tones[0],tones[1],tones[2],tones[3]),'#fffbef',15);
        p.restore();
        line(cushion,lin(0,496,0,525,'#ffba35','#fff1a1','#ffac19'),5);
        for(const s of [-1,1]){
          for(let i=0;i<6;i++){
            const x=(i+.5)*61,y=i%2===0?675:619;
            A.blossom(p,s*x,y,22,tones[0]+'67',s*.28);
            A.star(p,s*x,y-60,16,'#fffcea94')
          }
          for(let i=0;i<6;i++){
            const x=77+i*49,y=531-((x-161)**2)*.00047;
            el(s*x,y,7,7,rad(s*x-3,y-4,12,'#fff','#fff4ce','#ee9f8a'),'#b677514f',2)
          }
        }
        C.draw(p,0,0,533,152,0);
        for(const s of [-1,1])A.star(p,s*87,520,21,'#fffbea')
      }
    }
    if((isMakeup()?makeup.complete():wishes.complete())&&shot!=='paws'){
      for(const s of [-1,0,1]){
        const cx=s*54,cy=35+Math.abs(s)*9;
        p.save();p.translate(cx,cy);p.rotate(.22*s);p.scale(1.12,1.12);p.translate(-24,-24);
        const path=$('#i-star path').getAttribute('d');
        A.paint(p).fill(path,'#ffbd26','white',4);A.star(p,20,17,6,'white');p.restore()
      }
    }
    if(shot!=='paws')for(const s of [-1,1]){
      A.star(p,260*s,281+s*63,23,'#fffeda',.15);
      A.star(p,285*s,282+s*64,8,'white');
    }
  }
  frames.forEach(([name,a,b],i)=>{
    const option=button($('#frames'),'frame','frame',i,name,stamp('check'));
    option.style.setProperty('--tone','linear-gradient(145deg,'+a+','+b+')');option.onclick=()=>{S.play('tap');frame=i;photo()}
  });
  for(const b of $('#shots').children)b.onclick=()=>{shot=b.dataset.shot;S.play('tap');photo()};
  $('#done').onclick=()=>{end();hideCursor();shot=isMakeup()?'makeup':isNail()||nails.hasArt()?'both':'portrait';say('');S.play('done');photo();result.showModal();$('#keepPlaying').focus({preventScroll:true})};
  $('#keepPlaying').onclick=()=>{result.close();S.play('tap');joyAt=performance.now()};
  $('#download').onclick=()=>{
    S.play('photo');const a=document.createElement('a');a.download='星光沙龍-'+A.friends[pet].name+'-'+Date.now()+'.png';
    a.href=$('#photo').toDataURL('image/png');document.body.append(a);a.click();a.remove()
  };
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.repeat)return;
    if(e.key==='Escape')choose(tools[0][0],false);
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undoOne()}
    else if(/^[1-6]$/.test(e.key)&&Number(e.key)<=tools.length)choose(tools[Number(e.key)-1][0])
  });
  async function startStudio(){
    const [portraits,icons,colors]=await Promise.all([A.ready,iconReady,makeupReady]);
    if(!portraits||!icons||!colors)throw Error('Missing styling assets');
    window.addEventListener('resize',resize);
  window.salonState=()=>copy({pet,tool,station,cutMode,makeup:makeup.get(),zoom:zoom(),side:nails.side(),nails:nails.data(),foam:Spa.capture(),...current()});
  nails=NailStudio.start({guest:()=>pet,react,scatter,say,controls,save,button,choose,end,press,makeCanvas});
  makeup=Cosmetics.start({guest:()=>pet,say,scatter,controls,save,end,press,choose,button,makeCanvas,react});
  responses=GuestReactions.start({guest:()=>pet,scatter,say,reduced});
  read();soundUI();ui();
  if(!reduced&&JSON.stringify(current())===JSON.stringify(H.fresh(pet))){
    const demo=document.createElement('div');demo.id='demo';demo.setAttribute('aria-hidden','true');
    demo.innerHTML='<span class="item"></span>';makeIcon(demo.firstElementChild,0);
    game.insertBefore(demo,$('#logo'));
    setTimeout(()=>{if(!started&&!hover)game.classList.add('teaching')},4800);
    setTimeout(()=>demo.remove(),10600)
  }
  wishes=SalonWishes.start({
    getGuest:()=>pet,getStyle:current,makeIcon,say,
    pickTool:(key,value)=>{
      if(key==='dye')dye=value;
      if(key==='clip')clip=value;
      choose(key,false);S.play('tap')
    },
    celebrate:()=>{
      joyAt=performance.now();smileUntil=joyAt+620;rewardUntil=joyAt+1600;
      for(const x of [-250,-135,0,135,250])scatter(x,220+Math.abs(x)*.72,'star',14);
      S.play('done');say('心願達成！送你一顆星星',2900)
    }
  });
  const showWish=$('#wish').onclick;
  $('#wish').onclick=()=>isMakeup()?makeup.wish():isNail()?nails.match(current().locks[24].dye):showWish();
  game.inert=false;game.classList.remove('loading');$('#boot').hidden=true;
  requestAnimationFrame(loop)
  }
  startStudio().catch(e=>{
    console.error(e);
    $('#boot span').textContent='素材沒有載入完成';
    $('#retry').hidden=false;$('#retry').onclick=()=>location.reload()
  })
})();
