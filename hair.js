// Hair ribbons. Each guide gives a centre, radius and tilt at the knots of
// a cubic Hermite spline. Picking and styling use the very same sampled curves.
(() => {
  'use strict';
  const {paint}=SalonArt;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const palettes=[
    // edge, shade, body, light, reflection, tip
    ['#9d3546','#cb405a','#fc6977','#ff9a8a','#ffe2bb','#fa668f'],
    ['#99502a','#d87724','#ffb635','#ffdc72','#fffacc','#ff9943'],
    ['#98402b','#de6232','#fe884d','#ffbc78','#ffeecb','#fa6060'],
    ['#623a91','#9251c6','#b579f8','#daaaff','#ffebfa','#8a75f8'],
    ['#28578c','#2e83cb','#51b9fa','#82e2ff','#e7faff','#8584fa'],
    ['#16747d','#0d9e9e','#26d9c1','#78f8da','#eaffd1','#5bb6e6'],
    ['#803051','#cc3e7f','#f968ac','#ffaad6','#fff1d4','#bb68e8'],
    ['#4a2430','#692f30','#a1543a','#ce7e4e','#ffc588','#913f2d'],
    ['#241b32','#3b2845','#544164','#796688','#d7c8e1','#352842'],
    ['#7980a9','#a9b1d4','#e2e1fa','#fffaf9','#ffffff','#9be6f6']
  ];
  const paletteNames=['蜜桃紅','蜂蜜黃','橘子橙','葡萄紫','天空藍','薄荷綠','草莓粉','巧克力','夜空黑','珍珠白','彩虹'];
  const guides=[];
  // back, face-framing and fringe layers
  const add=(side,layer,points,variant=0)=>guides.push({side,layer,points,variant});
  for(const s of [-1,1]){
    add(s,0,[[70,193,26],[132,301,79],[154,489,70],[136,588,51],[103,636,14,32],[83,629,0,88]],-2);
    add(s,0,[[98,172,34],[201,301,78],[180,466,66],[201,603,58],[182,658,25,18],[149,665,0,74]],-1);
    add(s,0,[[127,170,20],[247,290,43],[254,405,49],[288,519,39],[274,599,26,25],[212,633,0,61]],-1);
    add(s,0,[[147,202,26],[226,315,58],[215,473,55],[242,582,50],[228,641,24,18],[189,653,0,72]],0);
    add(s,0,[[116,169,20],[232,287,41],[266,420,42],[248,541,38],[279,606,19,-33],[305,592,0,-108]],1);
    add(s,0,[[82,191,29],[155,306,48],[161,470,45],[139,558,35],[151,608,13,-26],[181,609,0,-96]],0);
  }
  for(const s of [-1,1]){
    add(s,1,[[103,128,23,-33],[190,184,54,-25],[249,300,46],[259,412,42],[301,490,22,-49],[331,480,0,-100]],0);
    add(s,1,[[69,117,18,-36],[167,173,57,-28],[220,280,51,-8],[218,388,45],[252,493,41],[230,576,35,16],[188,601,20,61],[166,574,0,126]],1);
    add(s,1,[[61,144,14,-35],[166,203,46,-22],[201,310,34],[198,402,29],[225,458,18,-32],[227,518,0,11]],0);
  }
  // Each fringe section can be cut, extended and coloured independently.
  add(-1,2,[[34,119,23,-64],[123,142,68,-51],[192,206,48,-14],[195,264,24,11],[169,301,0,33]]);
  add(1,2,[[-29,109,22,-67],[86,123,65,-61],[169,166,58,-39],[205,229,28,-11],[188,284,0,21]]);
  add(-1,2,[[1,106,14,-82],[88,131,65,-53],[130,204,54,-16],[160,242,29,-49],[193,227,0,-92]],1);
  add(1,2,[[-33,110,20,-77],[53,129,56,-59],[119,174,56,-37],[148,233,32,-13],[133,269,0,26]],1);
  add(1,2,[[-53,104,14,-64],[-5,137,55,-19],[46,195,62,-31],[96,235,33,-66],[132,218,0,-102]]);
  add(-1,2,[[31,98,13,-61],[63,148,56,-24],[81,203,49,-20],[117,251,20,-65],[145,241,0,-97]],1);
  add(1,2,[[-47,100,8,-65],[-18,136,52,-18],[0,192,59,-29],[42,246,28,-67],[94,232,0,-96]],1);
  const n=54;
  const fresh=id=>({locks:guides.map(({layer,variant,side},i)=>({
    len:id===2&&layer<2?.66+(i%3)*.042:id===1&&layer===1&&i%3===2?.82:1,
    dye:[0,3,1][id],curl:layer===2?0:id===1?.65:id===2?.82:0,dx:0
  })),clips:[]});

  // Presets are regular, editable cuts. The first nine guide settings are
  // relative to a cheek, while the seven fringe offsets run left to right.
  function style(pet,index,existing){
    const result=fresh(pet);
    result.locks.forEach((a,i)=>{
      const {layer,side}=guides[i],bang=layer===2;
      const j=layer===0?i%6:bang?i-18:6+i%3;
      a.len=1;
      a.dye=existing?.locks?.[i]?.dye??a.dye;
      if(index===1){
        // A rounded, graduated bob with a short scalloped fringe.
        a.len=bang?[.83,.89,.59,.6,.61,.63,.59][j]:
          [.34,.392,.451,.36,.435,.402,.718,.561,.691][j];
        a.curl=bang?0:-.84;
        a.dx=bang?[-7,8,-29,16,9,-13,-4][j]:side*[-14,34,43,16,40,-16,50,6,-33][j];
      }else if(index===2){
        // Part to one side, tuck one ear and let the opposite side cascade.
        a.len=bang?[.69,1,.71,1.05,.96,.85,1.04][j]:side>0?1.05:
          [.317,.322,.331,.288,.325,.363,.56,.448,.576][j];
        a.curl=bang?.13:side<0?.37:[.8,.87,.96,1.05,1.02,.92,1.08,1.13,.88][j];
        a.dx=bang?[2,41,53,61,87,76,88][j]:side<0?7:[3,-2,15,11,13,4,1,30,19][j];
      }else if(index===3){
        // Shorter, springy curls with an airy crown.
        a.len=bang?[.88,.98,.89,.89,.84,.82,.88][j]:
          [.47,.565,.591,.55,.544,.516,.806,.68,.875][j];
        a.curl=bang?[1.38,1.41,1.26,1.57,1.21,1.53,1.37][j]:1.64;
        a.dx=side*(bang?[22,18,8,10,11,3,1][j]:[6,0,19,24,20,6,17,20,17][j]);
      }else if(index===4){
        // Fan the straightened ends apart for a full, glossy curtain.
        a.len=bang?[1.1,1.09,.83,.88,1.07,.92,1.12][j]:1.10;
        a.curl=-1;
        a.dx=side*(bang?[11,8,55,44,31,30,8][j]:[-59,-14,71,29,50,-62,46,-8,-26][j]);
      }
    });
    return result;
  }
  function spline(rows,t){
    const k=t*(rows.length-1),i=Math.floor(k),f=k-i;
    const row=j=>rows[clamp(j,0,rows.length-1)];
    const a=row(i-1),b=row(i),c=row(i+1),d=row(i+2);
    return [0,1,2,3].map(j=>{
      const u=b[j]||0,v=c[j]||0,m=((c[j]||0)-(a[j]||0))/2,p=((d[j]||0)-(b[j]||0))/2;
      return u+f*(m+f*(3*(v-u)-2*m-p+f*(2*(u-v)+m+p)));
    })
  }
  function build(g,state,id){
    const {points,side,layer}=g, {len,dx,curl}=state;
    const fringe=layer===2,samples=[];
    const spring=clamp((curl-.96)/.69,0,1);
    const lean=(g.variant*.07+side*.13)*clamp((1-len)*6,0,1);
    for(let j=0;j<=n;j++){
      const t=j/n*Math.min(1,len);
      let [x,y,r,rot]=spline(points,t);
      x*=side;
      const swell=Math.min(1,t*2.4),phase=side*.44+g.variant*.68;
      const fullness=Math.sin(Math.PI*t);
      r*=1+fullness*(fringe?.045:.06)+spring*.105;
      if(!fringe){
        const wave= Math.sin((y-205)*.032+phase);
        x+=side*wave*swell*(id===0?6:3);
        const bend=(y-180)*(.038+.007*spring)+phase;
        x+=side*(curl*(21-6*spring)*Math.sin(bend))*swell;
        if(curl<0){
          const where=side*(223+g.variant*16);
          x+=(where-x)*(-curl)*clamp((y-190)/135,0,1);
          rot*=(1+t*curl);
          // Released curl length falls towards the cape after straightening.
          y+=Math.max(0,624+g.variant*16-points[points.length-1][1])*
            Math.pow(clamp((t-.3)/.7,0,1),2)*curl*curl;
        }
        if(spring){
          y-=spring*Math.max(0,y-290)*.07;
          x+=side*spring*14*swell;
          rot-=spring*10*Math.cos(bend)*swell;
        }
        x+=dx*t*(1.35-.35*t);
        // Keep the tiny undercoat tucked behind the ears on a close crop.
        if(layer===0&&len<.32)x*=1-.38*clamp((.32-len)/.11,0,1)*swell*2;
        if(layer===1)x=side*clamp(x*side,Math.min(169, (y-100)*.85),319);
        x=clamp(x,-329,329);
        r=Math.min(r,355-Math.abs(x));
        if(curl>0)y-=Math.max(0,y-270)*.06*curl;
      }else{
        x+=dx*t*.76+Math.max(0,curl)*Math.sin(t*9)*(16-7*spring)*swell;
        y-=spring*23*fullness;
        if(id===1){
          y-=Math.sin(t*1.7)*19;
          x+=Math.cos(y*.023)*23*t;
        }
        if(id===2){
          y-=Math.sin(t*2)*37;
          x+=Math.sin(t*3)*25;
        }
      }
      if(len>1)y+=t*(len-1)*(fringe?185:300);
      // Round the last section of a cut while keeping its guide for regrowth.
      if(len<.985){
        const taper=Math.pow(j/n,fringe?5:8);
        r*=1-(fringe?.65:.42)*taper;
        x+=lean*r*taper;
        rot+=lean*45*taper;
      }
      const angle=rot*side*Math.PI/180, radius=Math.max(.02,r);
      samples.push({x,y,rx:Math.cos(angle)*radius,ry:Math.sin(angle)*radius,r:radius,t:j/n*len});
    }
    // Damp high curvature where a wide lock folds around a small radius.
    for(let pass=0;pass<4;pass++){
      const old=samples.map(a=>({...a}));
      for(let j=1;j<n;j++)for(const k of ['x','y','rx','ry']){
        const a=old[j][k],r=Math.min(j,n-j,2);
        samples[j][k]=a*.54+(old[j-r][k]+old[j+r][k])*.23;
      }
    }
    return samples;
  }
  // Trace both edges directly, avoiding two temporary arrays per sample.
  // A cut cap has one small off-centre feathery tip and a soft bevel.
  function band(a,start,end,q,w,cap=0) {
    const p=new Path2D();
    const index=t=>clamp(Math.round(t*n),0,n);
    const i=index(start),l=index(end);
    if(i>=l)return p;
    for(let j=i;j<=l;j++){
      const v=a[j],k=typeof q==='function'?q((j-i)/(l-i)):q;
      p.lineTo(v.x+v.rx*k,v.y+v.ry*k);
    }
    if(cap){
      const {x,y,rx,ry,r}=a[l],d=Math.min(r*cap,16)/r;
      const at=(u,v)=>[x+u*rx-v*d*ry,y+u*ry+v*d*rx];
      p.bezierCurveTo(...at(-.74,.78),...at(-.37,1.02),...at(.18,.84));
      p.quadraticCurveTo(...at(.30,.73),...at(.34,.59));
      p.lineTo(...at(.36,.85));
      p.quadraticCurveTo(...at(.89,.62),...at(1,0));
    }else if(l===n&&a[n].r>3){
      // Continue each satin band into the bevel instead of ending them all
      // on the same straight line.
      const {x,y,rx,ry}=a[n];
      const u=typeof q==='function'?q(1):q,v=typeof w==='function'?w(1):w;
      const d=.36*(1-u*u),e=.36*(1-v*v);
      p.quadraticCurveTo(x+u*rx-d*ry,y+u*ry+d*rx,
        x+v*rx-e*ry,y+v*ry+e*rx);
    }
    for(let j=l;j>=i;j--){
      const v=a[j],k=typeof w==='function'?w((j-i)/(l-i)):w;
      p.lineTo(v.x+v.rx*k,v.y+v.ry*k);
    }
    p.closePath();return p
  }
  function color(lock,i){return palettes[lock.dye===10?[6,0,1,5,4,3][(i+Math.floor(i/4))%6]:lock.dye]||palettes[0]}
  function renderLock(c,i,lock,a,from=0,to=1){
    const g=guides[i],bang=g.layer===2,p=color(lock,i);
    const {fill,lin,rad}=paint(c);
    const shape=band(a,from,to,-1,1,.42+(i%3)*.055+Math.max(0,lock.curl)*.14);
    c.lineJoin='round';
    const end=a[n],start=a[0],top=Math.min(end.y-5,start.y),low=Math.max(end.y,top+10);
    const back=g.variant<0,light=back?p[2]:p[3];
    const at=(s)=>top+(low-top)*s;
    c.save();
    c.shadowColor=p[0]+(bang?'79':'61');c.shadowBlur=bang?10:7;c.shadowOffsetY=bang?7:4;
    fill(shape,lin(0,top,0,low,p[1],[.21,p[2]],[.39,light],[.67,p[2]],
      [.86,back?p[1]:p[5]],back?p[0]:p[1]),p[0],bang?3.8:4);
    c.restore();
    c.save();c.clip(shape);
    // A broad satin band around each curve followed by fine tapered strands.
    const bandFill=(q,w,clr,start=0,end=1)=>fill(band(a,start,end,q,w),clr);
    bandFill(-1,-.74,p[0]+'42');
    bandFill(.36,1,p[1]+'67');bandFill(.68,1,p[0]+'39');
    bandFill(.83,1,p[0]+'3d');
    bandFill(-.76,.42,p[3]+(back?'30':'64'));
    bandFill(-.62,t=>.12-.21*Math.cos(t*7),lin(0,at(.06),0,at(.95),
      p[4]+'00',p[4]+'50',p[4]+'17',p[4]+'30'));
    const ripple=(base,width,hue,k,u=0,v=1)=>bandFill(t=>base+.05*Math.sin(t*5+k),t=>base+.05*Math.sin(t*5+k)+Math.sin(t*Math.PI)*width,hue,u,v);
    ripple(-.9,.058,p[4]+'af',i,.05,.97);ripple(-.55,.048,p[4]+'b1',i+1,.03,.86);
    ripple(-.42,.021,p[4]+'96',i,.25,.98);ripple(.55,.042,p[0]+'57',1,.1,1);
    ripple(.74,.029,p[4]+'8e',i+2,.21,.96);ripple(.26,.061,p[4]+'61',i,.12,.8);
    ripple(.47,.027,p[1]+'88',i,0,.8);
    ripple(-.19,.066,p[3]+'7a',i+1,.37,.99);
    // Anchor reflected light to a position along the uncut strand. Scale the
    // lobe with the local cross section so that it bends with a brushed lock.
    const glare=(u,secondary=false)=>{
      if(u>=lock.len)return;
      const v=a[Math.round(u*n/lock.len)];
      if(v.r<9)return;
      c.save();
      c.transform(v.rx,v.ry,-v.ry,v.rx,v.x,v.y);
      c.scale(1,secondary?.65:bang?1.08:.93);
      const gloss=rad(-.19,0,.94,p[4]+'72',p[4]+'25',p[4]+'00');
      c.fillStyle=gloss;c.fillRect(-1.14,-.94,1.9,1.88);
      fill('M-.72 .08 Q-.71 -.12 -.56 -.16 Q-.38 -.21 -.14 -.14 Q-.04 -.09 -.1 -.03 L-.25 .11 Q-.33 .2 -.42 .11 Q-.54 .02 -.64 .12 Q-.75 .21 -.72 .08Z',p[4]+(secondary?'78':'b0'));
      fill('M-.03 -.14 Q.03 -.19 .09 -.13 Q.14 -.1 .03 .05 Q-.1 .14 -.08 .03Z M.19 -.11 Q.28 -.15 .25 -.06 Q.16 .08 .15 .0Z',p[4]+'af');
      c.beginPath();c.ellipse(-.49,-.15,.135,.06,-.12,0,Math.PI*2);
      c.fillStyle='#fffff2de';c.fill();
      c.restore();
    };
    if(bang)glare(.422+(i%3-1)*.03);
    else if(!back){glare(.398+(i%3)*.034);glare(.713+(i%2)*.043,true)}
    c.restore();
    return shape
  }
  function hairbase(c,state){
    const {fill,lin}=paint(c),p=color(state.locks[20],20),q=color(state.locks[23],23);
    fill('M-190 249 C-227 181 -136 91 -61 99 Q-20 98 26 94 C142 86 213 163 187 244 Q176 226 154 221 Q145 218 143 209 Q108 223 83 193 Q36 208 21 189 Q-9 206 -48 187 Q-89 214 -119 202 Q-132 225 -163 224 Q-173 237 -190 249Z',
      lin(0,106,0,234,p[3],p[2],p[1],p[0]),q[0],3);
  }
  function buildAll(state,id){return state.locks.map((lock,i)=>build(guides[i],lock,id))}
  function draw(c,state,mesh,layer){
    if(layer===1)hairbase(c,state);
    guides.forEach((g,i)=>{if((layer===0)===(g.layer===0)) renderLock(c,i,state.locks[i],mesh[i])})
  }
  // Compute distance to each ribbon's cross sections in painting order.
  function pick(mesh,x,y,reach,all=false){
    const hits=[];
    for(let i=guides.length-1;i>=0;i--){
      const g=guides[i];
      if(g.layer===0&&(x*x/219**2+(y-331)**2/211**2)<.96&&!all)continue;
      let best=Infinity,pick,weight=Infinity;
      for(const v of mesh[i]){
        const dx=x-v.x,dy=y-v.y,k=clamp((dx*v.rx+dy*v.ry)/(v.r*v.r),-1,1);
        const dist=(dx-k*v.rx)**2+(dy-k*v.ry)**2;
        const cost=dist+Math.abs(k)*5;
        if(cost<weight){best=dist;pick=v;weight=cost}
      }
      if(best<=reach*reach)hits.push({i,t:pick.t,d:Math.sqrt(best),g});
    }
    return hits
  }
  window.SalonHair={fresh,style,buildAll,build,draw,pick,renderLock,palettes,paletteNames,guides,color};
})();
