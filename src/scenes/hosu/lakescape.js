export function lakescape(k,shore) {
  const T=k.THREE;
  const r=k.rng(994);
  const ripple=k.canvas(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#dedede';
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<2900;i++){
      const x=r()*w,z=r()*h,len=2+r()*28;
      ctx.fillStyle=i%3?'rgba(248,248,248,.18)':'rgba(106,106,106,.15)';
      for(const dx of [0,-w])ctx.fillRect(x+dx,z,len,.6+r()*.6);
    }
  },{srgb:false,repeat:[6,15]});
  const water=k.own(new T.MeshStandardMaterial({
    color:'#9da7ae',metalness:.25,roughness:.31,map:ripple,bumpMap:ripple,bumpScale:.061,
    envMapIntensity:.9,vertexColors:true
  }));
  water.userData.snow=0;
  const plane=new T.PlaneGeometry(232,120,46,33).rotateX(-Math.PI/2);
  const p=plane.attributes.position, c=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), z=p.getZ(i)-64, y=p.getZ(i)/60;
    const projection=Math.exp(-(((x+28)/51)**2));
    const mirror=Math.exp(-(((z+82+projection*3)/(8+projection*8))**2))*.22*(.54+projection*.46);
    const l=.78+.21*(1-y)*.5+.055*Math.cos(x*.041)-mirror;
    c.push(l,l,l);
  }
  plane.setAttribute('color',new T.Float32BufferAttribute(c,3));
  k.add(plane,water,{pos:[0,-.25,-64],shadow:false});

  const ice=k.own(new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.09}));
  ice.userData.snow=0;
  const iceP=[],iceC=[],iceI=[];
  for(let i=0;i<=152;i++){
    const x=(i-76)*1.49,edge=shore(x)-.75;
    const extent=Math.max(.08,1.4+Math.sin(x*.21)*.93+Math.cos(x*.77)*.45+r()*.66);
    for(let j=0;j<3;j++){
      iceP.push(x,-.202+(j===0?.044:r()*.009),edge+.47-extent*j/2);
      const shade=[.75,.60,.45][j]+r()*.14;
      iceC.push(shade,shade*1.03,shade*1.08);
    }
    if(i>0)for(let j=0;j<2;j++){
      const q=(i-1)*3+j;
      iceI.push(q,q+3,q+1,q+1,q+3,q+4);
    }
  }
  k.add(mesh(T,iceP,iceC,iceI),ice,{shadow:false});
  // A few bodies interrupt the uniform surface without adding animated meshes.
  for(const [x,z,a] of [[-7.2,-42,1.98],[-5.5,-45,1.7],[5.3,-37,-.5],[6.4,-38,-.65]]){
    k.at(x,z,a,()=>{
      const ell=(w,h,d,y,z,color)=>k.add(new T.SphereGeometry(1,10,7).scale(w,h,d),'matte!',{pos:[0,y,z],color,shadow:false});
      ell(.167,.125,.34,-.20,0,'#665b4f');
      ell(.125,.067,.22,-.133,-.058,'#514a46');
      ell(.09,.105,.102,-.036,.197,'#494a42');
      ell(.066,.026,.114,-.081,.285,'#777564');
      ell(.144,.008,.63,-.206,-.39,'#6d7d83');
    });
  }
  ridge(k);
}

function mesh(T,p,c,i,uv) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(i);g.computeVertexNormals();return g;
}

function ridge(k) {
  const T=k.THREE,r=k.rng(83);
  const grain=k.canvas(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#c6c7c6';ctx.fillRect(0,0,w,h);
    for(let i=0;i<8500;i++){
      const x=r()*w,y=r()*h;
      ctx.fillStyle=i%5?'rgba(63,74,70,.14)':'rgba(254,254,255,.58)';
      ctx.fillRect(x,y,1+r()*3,1+r()*3);
    }
  },{repeat:[8,3]});
  const m=k.own(new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:1}));
  m.userData.snow=0;
  const gl=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
  for(const [z,offset,haze] of [[-183,21,.67],[-148,5,.49],[-117,-33,.32]]){
    const pos=[],col=[],idx=[],uv=[],n=130,rows=12;
    for(let i=0;i<=n;i++){
      const x=i*2.92-190;
      const a=x-offset;
      const lo=(z===-117?11:15),hi=z===-183?24:14;
      const h=2+lo*gl(a,-23,40)+hi*gl(a,19,27)+13*gl(a,62,58)
        +6*gl(a,-97,36)+2.1*Math.sin(a*.073)+.37*Math.sin(a*.51);
      for(let j=0;j<=rows;j++){
        const t=j/rows, y=-.47+h*(1-Math.cos(t*Math.PI))*.5;
        const cr=z+38*(1-t)+(Math.sin(a*.079)*3.6+Math.sin(a*.23)*1.4)*(1-t*t);
        pos.push(x,y,cr);
        uv.push(i/n,t);
        const pocket=.5+.29*Math.sin(a*.18+t*12)+.19*Math.sin(a*.39-t*20);
        const snow=Math.max(0,Math.min(1,.31+t*.45+pocket*.6+r()*.17-.35));
        const dark=new T.Color('#607069').lerp(new T.Color('#dde2e3'),snow);
        dark.lerp(new T.Color('#a6b1b8'),haze);
        col.push(dark.r,dark.g,dark.b);
      }
      if(i>0)for(let j=0;j<rows;j++){
        const q=(i-1)*(rows+1)+j;
        idx.push(q,q+rows+1,q+1,q+1,q+rows+1,q+rows+2);
      }
    }
    k.add(mesh(T,pos,col,idx,uv),m,{shadow:false});
  }
}
