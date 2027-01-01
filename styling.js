// Spring displacement and the moving shear share world coordinates with the picker.
(() => {
  'use strict';
  const A=SalonArt, H=SalonHair;
  const springs=H.guides.map(()=>({offset:0,speed:0}));
  let live=false;
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  function reset(){
    springs.forEach(s=>{s.speed=s.offset=0});live=false
  }
  function kick(i,v){
    const s=springs[i];s.speed=clamp(s.speed+v,-490,490);live=true
  }
  function step(dt,mesh){
    if(!live)return mesh;
    let active=false;
    const painted=mesh.map((row,i)=>{
      const s=springs[i],g=H.guides[i];
      if(Math.abs(s.speed)+Math.abs(s.offset)<.36){s.offset=s.speed=0;return row}
      const k=175+i%5*12;
      // Semi-implicit damped spring, bounded sub-steps on slower devices.
      for(let left=Math.min(dt,.064);left>0;left-=.009){
        const h=Math.min(left,.009);
        s.speed+=(-s.offset*k-s.speed*10.6)*h;s.offset+=h*s.speed;
      }
      active=true;
      return row.map((p,j)=>{
        const u=j/(row.length-1),d=s.offset*u*u*(g.layer===2?.45:1);
        const x=clamp(p.x+d,-354+Math.abs(p.rx),354-Math.abs(p.rx));
        return {...p,x,y:p.y-Math.abs(d)*.15,ry:p.ry-d*.08}
      })
    });
    live=active;return painted
  }
  function shear(c,x,y,scale,t,working,flip){
    const {line,el,lin,fill,shine}=A.paint(c);
    c.save();c.translate(x,y);c.scale((flip?-1:1)*scale,scale);c.rotate(-.41);
    c.translate(-14,0);
    c.shadowColor='#66314b52';c.shadowBlur=4;c.shadowOffsetY=3;
    for(const s of [-1,1]){
      c.save();c.rotate((working?.175+.15*Math.sin(t*.034):.32)*s);
      fill('M-26 -2 Q-2 -11 58 -3 Q64 0 56 3 L-20 6 Z',lin(0,-6,0,5,'#8d9ebe','#fcffff','#d6eafa','#a6b5cf'),'#675c81',1.7);
      c.shadowColor='transparent';
      line('M-15 -1L48 -1','white',1.8);
      const handle=A.oval(-42,-s*5,18,14,s*.2);
      line(handle,'#9a2548',10);line(handle,lin(-46,-20,-40,16,'#ffd6e0','#ff6393','#f42566'),7);
      shine(-48,-s*5-13,6,1.7,-.32);
      c.restore()
    }
    c.shadowColor='transparent';
    el(0,0,8,8,lin(0,-8,0,8,'#fffbc7','#ffd91b','#e27b00'),'#a0482a',2);
    shine(-2,-3,3,2,-.6);c.restore()
  }
  function guide(c,p,meshes,mirror,precise){
    for(const side of mirror?[1,-1]:[1]){
      const x=p.x*side,hits=H.pick(meshes,x,p.y,precise?4:11);
      if(!hits.length)continue;
      const first=hits[0];
      const row=meshes[first.i],v=row.reduce((a,b)=>Math.abs(a.t-first.t)<Math.abs(b.t-first.t)?a:b);
      const w=precise?1:1.38;
      c.save();c.lineCap='round';c.beginPath();
      c.moveTo(v.x-w*v.rx,v.y-w*v.ry);c.lineTo(v.x+w*v.rx,v.y+w*v.ry);
      c.strokeStyle='#a02c4f67';c.lineWidth=8;c.stroke();c.strokeStyle='white';c.lineWidth=4;c.setLineDash([6,9]);c.stroke();
      c.restore()
    }
  }
  window.Styling={kick,step,reset,shear,guide,active:()=>live}
})();
