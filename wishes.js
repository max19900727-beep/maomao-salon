// Optional picture requests are evaluated from the actual hair and accessories.
// Guessing or undoing never costs a sticker. A guest can earn three different stars.
(() => {
  'use strict';
  const sets=[
    [['cut',6,0],['curl',3,5],['brush',10,1]],
    [['curl',4,3],['cut',1,2],['grow',6,4]],
    [['grow',5,7],['brush',7,4],['cut',10,6]]
  ];
  const keys=['cut','brush','grow','curl'];
  const taskNames=['剪短一點','把頭髮梳直','讓頭髮變長','燙個小捲捲'];
  const count=mask=>Number(!!(mask&1))+Number(!!(mask&2))+Number(!!(mask&4));
  function start({getGuest,getStyle,pickTool,makeIcon,say,celebrate}){
    const btn=document.querySelector('#wish'),panel=document.querySelector('#order'),root=document.querySelector('#game');
    const H=SalonHair,C=SalonClips,A=SalonArt;
    const open=[false,false,false],page=[0,0,0];
    const baseline=A.friends.map((_,i)=>H.fresh(i));
    const storage='maomao-stars-v1';
    let awards=[0,0,0];
    try{
      const saved=JSON.parse(localStorage.getItem(storage));
      if(saved?.length===3&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<8))awards=saved;
    }catch{}
    const request=()=>sets[getGuest()][page[getGuest()]];
    function tasks(){
      const id=getGuest(),st=getStyle(),[t,dye,clip]=request();
      return [
        st.locks.some((v,i)=>{
          const original=baseline[id].locks[i];
          return t==='brush'?v.curl<0:t==='curl'?v.curl>original.curl+.08:
            t==='cut'?v.len<original.len-.02:v.len>original.len+.02
        }),
        st.locks.some(v=>v.dye===dye),
        st.clips.some(a=>a.id===clip)
      ];
    }
    const complete=()=>open[getGuest()]&&tasks().every(Boolean);
    function sync(){
      const guest=getGuest(),on=open[guest];
      panel.hidden=!on;btn.setAttribute('aria-pressed',String(on));
      root.classList.toggle('wishing',on);
      if(on){
        const checks=tasks();
        checks.forEach((ok,i)=>panel.querySelectorAll('button')[i].classList.toggle('achieved',ok));
        const star=1<<page[guest];
        if(checks.every(Boolean)&&!(awards[guest]&star)){
          awards[guest]|=star;
          try{localStorage.setItem(storage,JSON.stringify(awards))}catch{}
          celebrate();
        }
      }
      const score=awards.reduce((sum,m)=>sum+count(m),0);
      btn.dataset.score=score||'';
      const label=on?'收起心願':'看看小客人的心願';
      btn.title=label;btn.setAttribute('aria-label',label+'，已獲得 '+score+' 顆星星')
    }
    function show(){
      if(!open[getGuest()]){sync();return}
      panel.replaceChildren();
      const [t,dye,clip]=request(),iconIndex=keys.indexOf(t);
      const label=document.createElement('strong');
      label.textContent=A.friends[getGuest()].name.slice(-2)+'的心願';
      panel.append(label);
      [taskNames[iconIndex],H.paletteNames[dye],C.names[clip]].forEach((task,i)=>{
        const b=document.createElement('button');b.title=task;b.setAttribute('aria-label',task);
        const icon=document.createElement('span');b.append(icon);
        if(i===0){icon.className='item';makeIcon(icon,iconIndex)}
        if(i===1){
          const p=H.palettes[dye];icon.className='paint';
          icon.style.background=p?'linear-gradient(145deg,'+p[3]+','+p[2]+','+p[1]+')':'conic-gradient(#ff768e,#ffe456,#5eefa9,#57cfff,#c179ff,#ff768e)'
        }
        if(i===2){
          const img=document.createElement('canvas');img.width=img.height=96;
          C.draw(img.getContext('2d'),clip,48,48,89);icon.append(img)
        }
        b.onclick=()=>{pickTool([t,'dye','clip'][i],[0,dye,clip][i]);say(task)};
        panel.append(b)
      });sync()
    }
    btn.onclick=()=>{
      const guest=getGuest();
      if(!open[guest]){
        const missing=[0,1,2].find(i=>!(awards[guest]&(1<<i)));
        page[guest]=missing??((page[guest]+1)%3);
      }
      open[guest]=!open[guest];
      SalonSound.play('switch');say(open[guest]?'點心願圖案，幫我做造型！':'自由玩');show()
    };
    show();
    return {sync,show,complete}
  }
  window.SalonWishes={start}
})();
