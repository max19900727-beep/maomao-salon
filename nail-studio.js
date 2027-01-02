(() => {
  'use strict';
  const N=SalonNails,A=SalonArt,S=SalonSound,P=PawArt;
  const copy=v=>JSON.parse(JSON.stringify(v));
  const $=s=>document.querySelector(s);
  function start({guest,react,scatter,say,controls,save,button,choose,end,press,makeCanvas}){
    const records=A.friends.map(()=>N.blank()),history=A.friends.map(()=>[]),sides=[0,0,0];
    let selected={polish:1,pattern:0,glitter:0,gem:0},dirty=true,last=-1,stampAt=-1000;
    const cache=makeCanvas(1440),cx=cache.getContext('2d');
    const data=()=>records[guest()],side=()=>sides[guest()],current=()=>data()[side()];
    const storage='starlight-manicure-v3';
    const blank=n=>n.color<0&&n.pattern<0&&n.glitter<0&&n.gem<0&&!n.lines.length;
    try{
      const loaded=JSON.parse(localStorage.getItem(storage));
      if(loaded?.length===3)loaded.forEach((v,i)=>{if(N.valid(v))records[i]=v});
    }catch{}
    function write(){
      try{localStorage.setItem(storage,JSON.stringify(records))}
      catch{say('沒有存檔空間，先拍照留念吧！')}
    }
    function update(){
      $('#swap').textContent=side()?'換左手':'換右手';
      $('#undo').disabled=!history[guest()].length;
      $('#reset').disabled=data().every(h=>h.every(blank));
      $('#reset').title='清除這位客人的雙手美甲';
      $('#reset').setAttribute('aria-label',$('#reset').title);
      const star=$('#wish');star.setAttribute('aria-label','配一套和髮色搭配的美甲');star.title='用髮色搭配美甲'
    }
    function resetCache(){dirty=true;last=-1}
    function commit(before){
      if(JSON.stringify(before)===JSON.stringify(data()))return;
      const h=history[guest()];h.push({before,side:side()});if(h.length>24)h.shift();
      dirty=true;write();controls();save()
    }
    function replace(value,message){
      end();const prev=copy(data());records[guest()]=value;commit(prev);
      say(message);S.play('gem');scatter(0,235,'star',12)
    }
    function match(dye){
      const color=[0,3,2,6,5,4,1,9,7,8,10][dye]??1;
      const design=N.look([0,2,4,3,1,2,0,5,3,1,4][dye]??0);
      for(const h of design)h.forEach((a,j)=>{if(j%2===0)a.color=color});
      replace(design,'和髮色搭一套！')
    }
    function undo(){
      const step=history[guest()].pop();if(!step)return;
      records[guest()]=step.before;sides[guest()]=step.side;
      S.play('undo');resetCache();controls();write()
    }
    function applyAt(p,stroke,tool){
      const idx=N.slotAt(p,side());
      if(idx<0||stroke.done.has(idx))return;
      stroke.done.add(idx);
      const before=current()[idx],slot=P.slots[idx],x=side()?-slot.x:slot.x;
      if(tool==='draw'){
        if(stroke.done.size>1)return;
        end();N.edit(idx,before,n=>{
          const prev=copy(data());current()[idx]=n;commit(prev);
          S.play('gem');scatter(x,slot.y,'star',8);react('draw')
        });return
      }
      current()[idx]=N.apply(tool,before,selected[tool]);last=idx;stampAt=performance.now();
      stroke.changed=dirty=true;S.play(tool==='wipe'?'wipe':tool==='polish'?'paint':'gem');
      scatter(x,slot.y,'star',5)
    }
    function draw(c,t,steady){
      if(dirty){
        cx.setTransform(2,0,0,2,720,0);cx.clearRect(-360,0,720,720);
        N.draw(cx,guest(),side(),current());dirty=false
      }
      c.drawImage(cache,-360,0,720,720);
      if(!steady)N.overlay(c,t,side(),current(),last,stampAt)
    }
    function palette(parent,tool){
      const labels={polish:N.colors.map(a=>a[0]),pattern:N.patternNames,glitter:N.finishNames,gem:N.gems}[tool];
      if(!labels)return false;
      const paint=tool==='polish';
      labels.forEach((label,i)=>{
        const remove=!paint&&i===labels.length-1;
        const b=button(parent,'option','sample',i,label);
        if(remove){b.classList.add('remover');b.textContent='清除'}
        else if(paint){
          const [,light,mid,shade]=N.colors[i];
          b.style.setProperty('--tone',i===10?'conic-gradient(#ff637e,#ffe556,#76f0bd,#65d7ff,#ca80fd,#ff637e)':'linear-gradient(145deg,'+light+','+mid+','+shade+')');
          b.dataset.tint='';b.innerHTML='<svg aria-hidden="true"><use href="#i-check"/></svg>'
        }else{
          const pic=makeCanvas(160),c=pic.getContext('2d');
          c.translate(80,80);c.scale(1.02,1.02);
          const n=N.apply(tool,N.fresh(),i);n.color=tool==='gem'?8:tool==='glitter'?7:1;
          N.nail(c,{w:104,h:135},n,i);
          b.classList.add('nailchip');b.append(pic)
        }
        const val=remove?-1:i;
        press(b,selected[tool]===val);
        b.onclick=()=>{
          end();selected[tool]=val;
          for(const btn of parent.children)press(btn,btn===b);
          S.play('tap');say('')
        }
      });
      if(paint){
        const all=button(parent,'option','flood','all','塗滿這一手','全塗');
        all.onclick=()=>{
          end();const prev=copy(data());current().forEach(n=>n.color=selected.polish);commit(prev);
          scatter(0,230,'star',9);S.play('paint')
        }
      }
      return true
    }
    $('#swap').onclick=()=>{
      end();sides[guest()]=1-side();S.play('switch');resetCache();controls();
      say(side()?'右手':'左手',900)
    };
    $('#copyHand').onclick=()=>{
      end();const prev=copy(data());data()[1-side()]=copy(current());commit(prev);
      say('兩手的圖案一樣囉！');S.play('gem');scatter(0,280,'star')
    };
    return {data,side,commit,undo,applyAt,draw,palette,update,resetCache,match,
      hasArt:()=>data().some(h=>h.some(n=>!blank(n))),
      use:i=>replace(N.look(i),N.looks[i][0]),reset:()=>replace(N.blank(),'雙手都洗乾淨了！')}
  }
  window.NailStudio={start}
})();
