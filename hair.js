// Hair ribbons. Each guide gives a centre, radius and tilt at the knots of
// a cubic Hermite spline. Picking and styling use the very same sampled curves.
(() => {
  'use strict';
  const {paint}=SalonArt;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const palettes=[
    // edge, shade, body, light, reflection, tip
    ['#9d3546','#cb405a','#fc6977','#ff9a8a','#ffe2bb','#fa668f'],
    ['#73300e','#a5531b','#df9237','#ffc764','#fff6ca','#ffc66b'],
    ['#98402b','#de6232','#fe884d','#ffbc78','#ffeecb','#fa6060'],
    ['#623a91','#9251c6','#b579f8','#daaaff','#ffebfa','#8a75f8'],
    ['#28578c','#2e83cb','#51b9fa','#82e2ff','#e7faff','#8584fa'],
    ['#16747d','#0d9e9e','#26d9c1','#78f8da','#eaffd1','#5bb6e6'],
    ['#803051','#cc3e7f','#f968ac','#ffaad6','#fff1d4','#bb68e8'],
    ['#240f16','#411b1b','#753421','#b96332','#ffdc92','#a24c28'],
    ['#100b19','#20141d','#34212a','#63403d','#f6c493','#533037'],
    ['#7980a9','#a9b1d4','#e2e1fa','#fffaf9','#ffffff','#9be6f6']
  ];
  const paletteNames=['蜜桃紅','蜂蜜黃','橘子橙','葡萄紫','天空藍','薄荷綠','草莓粉','巧克力','夜空黑','珍珠白','彩虹'];
  const guides=[];
  // Guides are specified on one side of the face, from root to tip.
  // The back curtain sits under the portrait. Three locks on either cheek
  // cross in front, thinning by the jaw to leave room for the smile.
  const add=(side,layer,points,variant=0)=>guides.push({side,layer,points,variant});
  for(const s of [-1,1]){
    add(s,0,[[76,129,29],[117,241,78],[121,382,71],[119,516,70],[118,614,47],[119,648,16,-14],[110,664,0,26]],-2);
    add(s,0,[[99,124,33],[156,226,70],[183,368,74],[153,516,71],[161,616,49],[129,665,0,32]],-1);
    add(s,0,[[97,113,22],[185,174,58,-25],[239,320,51],[255,462,50],[282,567,38,-9],[259,641,23,28],[212,655,0,59]],-1);
    add(s,0,[[106,135,36],[169,244,61],[211,360,53],[191,483,60],[221,601,48],[189,657,22,29],[156,666,0,65]],0);
    add(s,0,[[111,139,12],[186,181,53,-17],[231,307,50],[238,396,43],[261,493,43,-18],[304,566,26,-12],[281,628,0,41]],1);
    add(s,0,[[99,156,16],[163,260,49],[164,386,42],[181,500,49],[138,605,27,19],[155,651,0,-41]],0);
  }
  for(const s of [-1,1]){
    add(s,1,[[89,96,12,-47],[167,128,54,-29],[227,237,48,-12],[247,339,36],[238,424,38],[269,510,31,-15],[291,582,16,6],[258,622,0,45]],0);
    add(s,1,[[68,118,12,-54],[156,137,53,-36],[206,232,46,-12],[216,352,49],[198,438,42],[224,532,45,-12],[214,605,31,14],[171,644,15,26],[166,669,0,-8]],1);
    add(s,1,[[86,134,4,-55],[141,167,26,-26],[179,250,26,-8],[196,336,20],[186,398,21,12],[169,470,27],[144,529,24,16],[132,593,15,-12],[156,635,0,-46]],0);
  }
  // Seven individually editable sections fan out from a soft side part.
  add(-1,2,[[37,107,6,-56],[95,96,42,-62],[156,127,49,-40],[193,192,44,-17],[205,279,27,2],[174,386,0,33]]);
  add(1,2,[[-43,110,9,-71],[17,82,46,-89],[93,103,55,-65],[159,152,55,-37],[194,225,44,-12],[198,311,22,9],[165,375,0,30]]);
  add(-1,2,[[41,130,8,-80],[76,146,26,-61],[126,180,34,-56],[157,228,24,-19],[166,282,11,4],[149,327,0,22]],1);
  add(1,2,[[-33,123,6,-57],[13,141,38,-67],[86,173,47,-74],[145,199,34,-55],[175,248,20,-19],[172,321,0,15]],1);
  add(1,2,[[-51,124,7,-66],[0,127,43,-69],[63,154,52,-61],[115,187,43,-58],[165,220,26,-47],[203,277,11,-17],[199,319,0,9]]);
  add(-1,2,[[45,122,8,-86],[57,94,44,-84],[101,101,50,-67],[141,136,52,-46],[185,180,41,-43],[219,247,24,-18],[219,314,0,14]],1);
  add(1,2,[[-46,121,6,-75],[-49,91,44,-98],[-5,89,62,-94],[51,106,65,-68],[99,146,57,-48],[145,185,42,-48],[197,229,31,-50],[221,287,16,-10],[211,354,0,20]],1);
  const wisps=[
    [[42,126,4,-66],[55,151,28,-30],[66,203,23,5],[55,230,9,25],[29,240,0,45]],
    [[-41,128,7,-74],[-9,171,36,-42],[15,213,26,-26],[45,235,12,-63],[77,230,0,-98]]
  ];
  const n=54;
  const fresh=id=>({locks:guides.map(({layer,side},i)=>({
    len:id===1&&layer<2?[.72,.73,.72,.67,.83,.74,.849,.76,.91][layer?6+i%3:i%6]:1,
    dye:[7,8,1][id],curl:layer===2?0:id===1?1.28:id===2?.78:0,
    dx:layer===2?0:side*(id===1?-12:side===1?7:-4)
  })),clips:[]});

  // Presets are regular, editable cuts. The first nine guide settings are
  // relative to a cheek. The seven fringe offsets run from back to front.
  function style(pet,index,existing){
    const result=fresh(pet);
    result.locks.forEach((a,i)=>{
      const {layer,side}=guides[i],bang=layer===2;
      const j=layer===0?i%6:bang?i-18:6+i%3;
      a.dye=existing?.locks?.[i]?.dye??a.dye;
      if(index===1){
        // A rounded, graduated bob with a short scalloped fringe.
        a.len=bang?[.83,.89,.59,.6,.61,.63,.59][j]:
          [.515,.595,.469,.507,.633,.57,.641,.571,.662][j];
        a.curl=bang?0:-.43;
        a.dx=bang?[-7,8,-29,16,9,-13,-4][j]:side*[-72,-42,1,-31,-11,-34,-7,-17,-16][j];
      }else if(index===2){
        // Part to one side, tuck one ear and let the opposite side cascade.
        a.len=bang?[.69,1,.71,1.05,.96,.85,1.04][j]:side>0?1.05:
          [.406,.51,.351,.426,.526,.487,.524,.461,.546][j];
        a.curl=bang?.13:side<0?.37:[.8,.87,.96,1.05,1.02,.92,1.08,1.13,.88][j];
        a.dx=bang?[2,41,53,61,87,76,88][j]:side<0?-4:[3,-2,15,11,13,4,1,30,19][j];
      }else if(index===3){
        // Shorter, springy curls with an airy crown.
        a.len=bang?[.88,.98,.89,.89,.84,.82,.88][j]:
          [.47,.595,.465,.55,.64,.577,.698,.612,.796][j];
        a.curl=bang?[1.38,1.41,1.26,1.57,1.21,1.53,1.37][j]:1.64;
        a.dx=side*(bang?[22,18,8,10,11,3,1][j]:[-15,0,2,4,-5,-12,-8,-12,-22][j]);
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
    const wisp=id===2&&fringe&&wisps[guides.indexOf(g)-20];
    const short=fringe?clamp((.58-len)/.26,0,1):clamp((.37-len)/.16,0,1);
    const spring=clamp((curl-.96)/.69,0,1);
    const lean=(g.variant*.07+side*.13)*clamp((1-len)*6,0,1);
    for(let j=0;j<=n;j++){
      const t=j/n*Math.min(1,len);
      let [x,y,r,rot]=spline(wisp||points,t);
      x*=side;
      const swell=clamp((y-193)/152,0,1),phase=side*.56+g.variant*.65;
      const fullness=Math.sin(Math.PI*t);
      r*=1+fullness*(fringe?.03:.05)+spring*.07;
      if(!fringe){
        const bend=(y-180)*(.026+.011*spring)+phase;
        x+=side*(5*Math.sin((y-165)*.025+phase)+Math.max(0,curl)*(24-4*spring)*Math.sin(bend))*swell;
        if(curl<0){
          const where=side*(207+g.variant*23);
          x+=(where-x)*(-curl)*clamp((y-171)/198,0,1);
          rot*=(1+t*curl);
          y+=Math.max(0,640-points[points.length-1][1])*Math.pow(clamp((t-.3)/.7,0,1),2)*curl*curl;
        }
        if(spring){
          y-=spring*Math.max(0,y-290)*.07;
          x+=side*spring*12*swell;
          rot-=spring*9*Math.cos(bend)*swell;
        }
        x+=dx*t*(1.35-.35*t)*clamp((y-155)/146,0,1);
        // At crew-cut lengths the weight comes off and the strands settle
        // against the temples instead of standing out at a square angle.
        if(short>0){
          const crop=short*(j/n)**2;
          x+=(side*(layer?162:128)-x)*crop*.72;
          y+=crop*(layer?41:0);
          r*=1-crop*.29;
          rot*=1-crop;
        }
        if(layer===1){
          const min=clamp((y-155)*1.3,0,136)*clamp((524-y)/116,0,1);
          x=side*Math.max(min+r,x*side);
        }
        x=clamp(x,-326,326);
        r=Math.min(r,353-Math.abs(x));
        if(curl>0)y-=Math.max(0,y-270)*.06*curl;
      }else{
        const bend=Math.max(0,curl)*Math.sin(t*10)*(14-5*spring);
        x+=dx*t*t*.54+bend*t;
        y+=clamp((id===1?-15:id===2?-7:0)-spring*21,-36,0)*t*t;
        if(short>0){
          const crop=short*(j/n)**3;
          x+=side*crop*(wisp?6:32);
          y+=crop*(wisp?6:24);
        }
        // A long fringe parts around the outer corners of the eyes.
        const guard=clamp((y-226)/47,0,1);
        if(guard>0)x=side*Math.max(x*side,guard*(136+r));
      }
      if(len>1){
        const room=682-points[points.length-1][1];
        y+=t*(len-1)*(fringe?107:Math.min(213,10*room));
      }
      // Round the last section of a cut while keeping its guide for regrowth.
      if(len<.985){
        const taper=Math.pow(j/n,fringe?5:9);
        r*=1-(fringe?.68:.41)*taper;
        if(!fringe&&curl<0){
          // A partially straightened bob still curves inwards at the end.
          const turn=4*(-curl)*(1+curl)*taper;
          x-=side*27*turn;rot+=30*turn;
        }
        x+=lean*r*taper;
        rot+=lean*45*taper;
      }
      // Keep lashes visible after growing or brushing a cropped lock inwards.
      if(layer>0&&y>238&&y<431){
        const guard=clamp(Math.min((y-238)/43,(431-y)/51),0,1);
        x=side*Math.max(side*x,(142+r)*guard);
      }
      const angle=rot*side*Math.PI/180, radius=Math.max(.02,r),ry=Math.sin(angle)*radius;
      y=clamp(y,22+Math.abs(ry),682-Math.abs(ry));
      samples.push({x,y,rx:Math.cos(angle)*radius,ry,r:radius,t:j/n*len});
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
  // Fibres are bound to the strand rather than the screen. These precomputed
  // offsets give each wisp a repeatable variation of thickness and direction.
  const fibres=guides.map(({layer},i)=>{
    let seed=i*9397+1923;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    return Array.from({length:layer===0?38:69},(_,j)=>{
      const q=j<6?(j%2?1:-1)*(1+rand()*.027):rand()*2-1;
      const phase=rand()*6.28,freq=3+rand()*7,amp=(j<6?.134:.055)*rand();
      const k=Array.from({length:n+1},(_,index)=>q+amp*Math.sin(phase+freq*index/n));
      return {k,start:rand()*.14,stop:.78+rand()*.22};
    })
  });
  function renderLock(c,i,lock,a,from=0,to=1){
    const g=guides[i],bang=g.layer===2,p=color(lock,i);
    const {fill,lin,rad}=paint(c);
    const shape=band(a,from,to,-1,1,.42+(i%3)*.055+Math.max(0,lock.curl)*.14);
    const back=g.layer===0,side=g.side;
    const top=a[0].y;
    c.save();
    c.shadowColor='#2c0d17'+(bang?'78':back?'53':'88');
    c.shadowBlur=(bang?13:11)*Math.abs(c.getTransform().a);c.shadowOffsetY=c.shadowBlur*.52;
    fill(shape,p[1]);
    c.restore();
    c.save();c.clip(shape);
    c.fillStyle=bang?lin(0,29,0,262,p[2],p[3],p[2],p[1],p[0]):
      lin(0,top,0,700,p[1],[.15,p[2]],[.33,back?p[2]:p[3]],[.43,p[2]],
        [.60,p[1]],[.78,back?p[2]:p[5]],[.90,p[2]],p[1]);
    c.fill(shape);
    // A soft falloff across each rounded lock, plus a slim reflected edge.
    const strip=(q,w,ink)=>fill(band(a,from,to,q,w),ink);
    for(let j=0;j<10;j++){
      const q=.22+j*.078;
      strip(-1,-q,p[0]+(side>0?'27':'19'));
      strip(q,1,p[0]+(side<0?'27':'19'));
      strip(-.58+j*.052,.48-j*.051,p[3]+(back?'06':'0c'));
    }
    const streak=(q,d,w,ink)=>strip(t=>q+d*Math.sin(t*6+i),
      t=>q+d*Math.sin(t*6+i)+w*Math.sin(t*Math.PI),ink);
    streak(-.89,.05,.096,p[4]+'29');streak(.65,.06,.12,p[3]+'46');
    streak(.53,.07,.07,p[0]+'45');streak(-.34,.065,.12,p[4]+'13');
    streak(-.64,.06,.067,p[0]+'4b');streak(.17,.08,.05,p[0]+'27');
    // Anisotropic highlights follow the local fibre direction.
    function sheen(t,w,h,amount) {
      if(t>lock.len)return;
      const v=a[Math.round(n*t/lock.len)];
      if(v.r<6)return;
      c.save();
      c.transform(v.rx,v.ry,-v.ry,v.rx,v.x,v.y);
      c.scale(w,h);
      c.fillStyle=rad(-.08,0,1,p[4]+amount,p[4]+'13',p[4]+'00');
      c.fillRect(-1.1,-1,2.2,2);
      c.restore();
    }
    if(bang){
      sheen(.401+(i%3)*.02,1.18,.95,'63');
      sheen(.423+(i%3)*.02,.83,.27,'39');
    }else if(!back){
      sheen(.36+(i%3)*.032,1.15,1.33,'62');
      sheen(.70+(i%3)*.022,.95,1.4,'47');
    }else{
      sheen(.56+(i%4)*.032,1.2,1.32,'21');
    }
    c.restore();
    c.save();
    c.lineJoin=c.lineCap='round';
    const strands=fibres[i];
    for(let j=0;j<6;j++){
      c.beginPath();
      for(let k=j;k<strands.length;k+=6){
        const w=strands[k],start=Math.max(Math.round(from*n),Math.floor(w.start*n/lock.len));
        const stop=Math.min(Math.round(to*n),Math.ceil(w.stop*n/lock.len));
        for(let s=start;s<=stop;s++){
          const v=a[s],f=Math.min(v.t,1)*n,index=Math.floor(f);
          const q=w.k[index]+(w.k[Math.min(index+1,n)]-w.k[index])*(f-index);
          const x=v.x+q*v.rx,y=v.y+q*v.ry;
          if(s===start)c.moveTo(x,y);else c.lineTo(x,y);
        }
      }
      c.lineWidth=[.76,.91,1.28,.77,.70,.87][j];
      c.strokeStyle=[p[0]+'63',p[0]+'52',p[1]+'48',p[4]+'30',p[4]+'3a',p[3]+'5c'][j];
      c.stroke();
    }
    // A handful of finer loose strands break the silhouette at the tips.
    if(!back&&to===1){
      const start=Math.max(n-22,Math.round(from*n));
      for(let j=0;j<5;j++){
        const sign=j%2?1:-1;
        c.beginPath();
        for(let k=start;k<=n;k++){
          const v=a[k],u=(k-start)/(n-start||1);
          const r=sign*(.68+Math.sin((i+j)*2.31)*.15+.29*Math.sin(u*3.2));
          const d=Math.sin(u*2.22)*u*(2+j*1.25);
          const x=v.x+r*v.rx+d*sign,y=v.y+r*v.ry+u*u*(2+j);
          if(k===start)c.moveTo(x,y);else c.lineTo(x,y);
        }
        c.strokeStyle=p[j%2?1:3]+'85';c.lineWidth=.7;c.stroke();
      }
    }
    c.restore();return shape;
  }
  function hairbase(c,state){
    const {fill,lin,rad}=paint(c),p=color(state.locks[24],24),q=color(state.locks[23],23);
    const scalp='M-175 314 C-216 212 -184 56 -59 60 C24 14 191 74 191 234 Q188 286 167 330 Q152 252 137 231 C107 184 7 194 -40 145 C-65 171 -128 191 -144 233 Q-162 265 -175 314Z';
    c.save();c.shadowColor='#2f071487';c.shadowBlur=16*Math.abs(c.getTransform().a);c.shadowOffsetY=7;
    const shape=new Path2D(scalp);
    fill(shape,lin(-150,89,122,236,q[1],p[1],p[2],p[0]));
    c.restore();
    if(!state.locks.some((l,i)=>i>=12&&l.len<.8))return;
    // Shorter cuts expose the fine hair immediately above each temple.
    c.save();c.clip(shape);
    for(const side of [-1,1]){
      const ink=side===1?p:q;
      c.save();c.scale(side,1);
      c.fillStyle=rad(132,171,110,ink[3]+'82',ink[2]+'29',ink[1]+'00');
      c.fillRect(-14,54,235,271);
      for(let j=0;j<66;j++){
        const u=j/65,x=-45*side,h=158-83*u;
        c.beginPath();c.moveTo(x,h);
        c.bezierCurveTo(x+114,h+28-42*u,132+101*u,187-129*u,159+46*u,327);
        c.strokeStyle=j%3===0?ink[0]+'71':ink[4]+(j%2?'29':'19');
        c.lineWidth=j%3===0?1.5:1;c.stroke();
      }
      c.restore();
    }
    c.restore();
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
      if(g.layer===0&&(x*x/173**2+(y-295)**2/237**2)<.96&&!all)continue;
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
