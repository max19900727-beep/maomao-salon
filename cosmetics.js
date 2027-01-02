// Separate layers and undo stacks for each guest. Applying a colour never
// modifies hair geometry, nails, or the source face textures.
(() => {
  'use strict';
  const art=MakeupArt, S=SalonSound;
  const tools=[
    ['lip','唇彩','選顏色，輕輕滑過嘴唇'],
    ['blush','腮紅','輕點臉頰，兩邊一起上色'],
    ['shadow','眼影','用手指掃過眼皮'],
    ['sparkle','珠光','在眼下加一點星光'],
    ['sticker','貼花','選一邊臉頰貼上圖案'],
    ['remove','卸妝','輕擦想卸妝的地方']
  ];
  const layers=tools.slice(0,5).map(t=>t[0]);
  const fresh=()=>({lip:-1,blush:-1,shadow:-1,sparkle:-1,sticker:-1,side:1});
  const looks=[
    ['蜜桃花園',0,0,5,0,5],['玫瑰派對',2,1,1,1,1],
    ['月光精靈',7,4,2,6,2],['藍莓星夜',4,7,3,3,7],
    ['薄荷蝴蝶',6,3,4,4,4],['彩虹糖果',5,5,7,7,3]
  ];
  const look=i=>Object.fromEntries([...layers,'side'].map((k,j)=>[k,j===5?i%2?-1:1:looks[i][j+1]]));
  const valid=a=>a&&[-1,1].includes(a.side)&&layers.every(k=>Number.isInteger(a[k])&&a[k]>=-1&&a[k]<8);
  const desires=[
    [['blush',0],['lip',1],['sticker',0]],
    [['shadow',0],['lip',4],['sparkle',6]],
    [['shadow',3],['sparkle',7],['sticker',3]]
  ];
  const centers={lip:[3,455,86,40],shadow:[78,299,75,49],blush:[87,389,79,53],sparkle:[93,365,74,55],sticker:[97,387,76,60]};
  function target(tool,p){
    if(tool==='remove'){
      if(Math.abs(p.x)<92&&p.y>423&&p.y<514)return 'lip';
      if(Math.abs(p.x)>12&&Math.abs(p.x)<159&&p.y>239&&p.y<344)return 'shadow';
      if(Math.abs(p.x)>16&&Math.abs(p.x)<162&&p.y>=344&&p.y<447)return 'cheek';
      return ''
    }
    const [x,y,w,h]=centers[tool];
    return ((Math.abs(p.x)-x)/w)**2+((p.y-y)/h)**2<=1.12?tool:''
  }
  function start({guest,say,scatter,controls,save,end,press,choose,button,makeCanvas,react}){
    const records=[fresh(),fresh(),fresh()],undo=[[],[],[]],asking=[false,false,false];
    const chosen={lip:2,blush:1,shadow:2,sparkle:0,sticker:0};
    const get=(id=guest())=>records[id];
    const key='starlight-makeup-v4';
    const wishPanel=document.querySelector('#beautyWish'),star=document.querySelector('#wish');
    let until=0;
    try{
      const raw=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(raw)&&raw.length===3)raw.forEach((a,i)=>{if(valid(a))records[i]=a})
    }catch{}
    function write(){
      try{localStorage.setItem(key,JSON.stringify(records))}
      catch{say('沒有存檔空間，先拍照留念吧！',2600)}
      save()
    }
    function matches(id=guest()){
      return desires[id].map(([k,v])=>get(id)[k]===v)
    }
    function complete(){return asking[guest()]&&matches().every(Boolean)}
    function commit(before){
      if(layers.every(k=>before[k]===get()[k])&&before.side===get().side)return;
      const list=undo[guest()];list.push(before);if(list.length>36)list.shift();
      write();controls()
    }
    function recall(){
      const last=undo[guest()].pop();if(!last)return;
      records[guest()]=last;write();controls();S.play('undo')
    }
    function replace(n){
      end();const prev=get();records[guest()]=n;commit(prev);
      S.play('twinkle');scatter(0,326,'star',9)
    }
    function applyAt(p,s,tool){
      const part=target(tool,p);
      if(!part||s.done.has(part))return;
      const a=get();s.done.add(part);s.contact=true;
      if(tool==='remove'){
        const clear=part==='cheek'?['sparkle','blush',...(a.side*p.x>0?['sticker']:[])]:[part];
        if(clear.every(k=>a[k]<0))return;
        clear.forEach(k=>a[k]=-1);
        if(a.sticker<0)a.side=1;
      }else{
        a[tool]=chosen[tool];
        if(tool==='sticker')a.side=p.x<0?-1:1;
      }
      s.changed=true;s.contactAt=p;
      if(tool==='shadow')until=performance.now()+580;
      S.play(({lip:'gloss',shadow:'powder',blush:'powder',remove:'wipe'})[tool]||'twinkle');
      scatter(p.x,p.y,'star',4)
    }
    function visual(b,k,i){
      const [name,tone]=art.swatches[k][i];
      if(k==='sticker'){
        const cv=makeCanvas(118);
        art.sticker(cv.getContext('2d'),i,59,59,88);b.append(cv);b.classList.add('applique')
      }else{
        b.classList.add('paint');b.style.setProperty('--tone',tone);
        b.innerHTML='<svg aria-hidden="true"><use href="#i-check"/></svg>';
        if(k==='sparkle')b.classList.add('dust')
      }
      b.title=name;
    }
    function palette(parent,tool){
      if(tool==='remove')return false;
      art.swatches[tool].forEach(([name],i)=>{
        const b=button(parent,'option','shade',i,name);visual(b,tool,i);press(b,i===chosen[tool]);
        b.onclick=()=>{
          end();S.play('tap');chosen[tool]=i;
          for(const item of parent.children)press(item,item===b);
          say(name,950);cue(tool)
        }
      });
      return true
    }
    function showRequest(){
      const id=guest(),on=asking[id];
      wishPanel.hidden=!on;press(star,on);
      document.querySelector('#game').classList.toggle('makeupWish',on);
      star.title=on?'收起彩妝心願':'看看彩妝心願';star.setAttribute('aria-label',star.title);
      wishPanel.replaceChildren();
      if(!on)return;
      const label=document.createElement('strong');
      label.textContent=SalonArt.friends[id].name+'想試';wishPanel.append(label);
      desires[id].forEach(([tool,i],j)=>{
        const step=button(wishPanel,'request','want',j,art.swatches[tool][i][0]+tools.find(t=>t[0]===tool)[1]);
        visual(step,tool,i);step.classList.toggle('achieved',matches()[j]);
        step.onclick=()=>request(j)
      })
    }
    function request(j){
      const [k,i]=desires[guest()][j];chosen[k]=i;
      choose(k,false);S.play('tap');
      react('ask','我想試'+art.swatches[k][i][0]+(k==='sticker'?'貼花':tools.find(t=>t[0]===k)[1])+'！')
    }
    function wish(){
      end();const id=guest();
      asking[id]=!asking[id];showRequest();
      if(!asking[id]){say('自由玩');return}
      const next=matches().indexOf(false);
      if(next<0)react('wish');else request(next)
    }
    function update(){
      const reset=document.querySelector('#reset');
      document.querySelector('#undo').disabled=!undo[guest()].length;
      reset.disabled=layers.every(k=>get()[k]<0);
      reset.title='卸掉整張臉的彩妝';reset.setAttribute('aria-label',reset.title);
      showRequest()
    }
    let guideEnd=0;
    function cue(tool){guideEnd=tool==='remove'?0:performance.now()+1950}
    function guide(c,tool,t,steady){
      if(t>=guideEnd||tool==='remove')return;
      const [x,y,w,h]=centers[tool];
      c.save();c.globalAlpha=steady?.64:Math.min(1,(guideEnd-t)/350)*(.63+.21*Math.sin(t*.007));
      c.setLineDash([3,5]);c.lineCap='round';c.lineWidth=1.55;c.strokeStyle='#fffcf3';
      c.shadowColor='#773a66c4';c.shadowBlur=4;
      for(const side of tool==='lip'?[1]:[-1,1]){
        c.beginPath();c.ellipse(x*side,y,w*.71,h*.65,tool==='lip'?0:-.17*side,0,Math.PI*2);c.stroke()
      }
      c.restore()
    }
    return {get,palette,commit,applyAt,update,undo:recall,complete,wish,asking:()=>asking[guest()],cue,guide,
      hideGuide:()=>guideEnd=0,closing:t=>t<until,
      use:i=>replace(look(i)),reset:()=>replace(fresh()),
      shadeName:k=>art.swatches[k]?.[chosen[k]]?.[0]||'',
      check:s=>{
        if(!asking[guest()])return false;
        const wants=desires[guest()],met=matches();
        const progress=wants.some(([k,v],i)=>met[i]&&s.before[k]!==v);
        if(!progress)return false;
        if(met.every(Boolean)){react('wish');S.play('done');for(const x of [-123,0,123])scatter(x,300,'heart',6)}
        else request(met.indexOf(false));
        return true
      }}
  }
  window.Cosmetics={start,tools,looks,look,target};
})();
