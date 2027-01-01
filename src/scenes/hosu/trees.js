export function winterGrove(k,r) {
  const T=k.THREE;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const up=V(0,1,0);
  const material=(willow)=> {
    const rand=k.rng(willow?18:14);
    const canvas=k.canvas(256,256,(ctx)=>{
      const stroke=(x,y,a,len,width,depth)=>{
        const ex=x+Math.cos(a)*len;
        const ey=y+Math.sin(a)*len;
        ctx.lineCap='round';
        ctx.strokeStyle=depth===3?'#655d51':'#796b59';
        ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+ex)/2,(y+ey)/2-5,ex,ey);ctx.stroke();
        if(depth>1&&Math.abs(Math.cos(a))>.4){
          ctx.strokeStyle='#d4d8d8';ctx.lineWidth=width*.39;
          ctx.beginPath();ctx.moveTo(x,y-width*.42);ctx.lineTo(ex,ey-width*.42);ctx.stroke();
        }
        if(!depth)return;
        for(let i=1;i<=4;i++){
          const t=.19*i;
          stroke(x+(ex-x)*t,y+(ey-y)*t,a+(i%2?1:-1)*(.33+rand()*.54),len*(.25+rand()*.25),width*.64,depth-1);
        }
        stroke(ex,ey,a+(willow?.22:-.16),len*.42,width*.57,depth-1);
      };
      if(willow) {
        stroke(26,25,.39,111,5.1,3);
        stroke(70,55,1.08,119,4.4,3);
        stroke(114,71,1.12,99,3.6,3);
      } else {
        stroke(20,215,-.55,149,6,3);
        stroke(77,176,-.88,107,4,3);
      }
    });
    const m=k.own(new T.MeshStandardMaterial({map:canvas,side:T.DoubleSide,alphaTest:.28,roughness:.91}));
    m.userData.snow=0;
    return m;
  };
  const fine=material(false), hanging=material(true);
  const branch=(a,b,lo,hi,color='#746c61')=>{
    const d=b.clone().sub(a);
    const g=new T.CylinderGeometry(hi,lo,d.length(),lo>.17?8:5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
    const p=a.clone().lerp(b,.5);
    k.add(g,'bark',{pos:[p.x,p.y,p.z],color,shadow:lo>.11});
  };
  const card=(p,w,h,a,m,drop)=>{
    const plane=new T.PlaneGeometry(w,h).translate(w*.34,drop?-.33*h:.34*h,0);
    plane.rotateX(drop?-.14:-.22).rotateY(-a);
    k.add(plane,m,{pos:[p.x,p.y,p.z],shadow:false});
  };
  for(const s of [-1,1]) for(let i=0;i<7;i++){
    const x=s*(3.6+r()*.8),z=2+i*3.45+(r()-.5)*.5,h=11.5+r()*4.9;
    k.at(x,z,0,()=>{
      const bend=(r()-.5)*.5, wide=.13+r()*.072;
      branch(V(0,-.08,0),V(0,.65,0),wide*1.55,wide);
      branch(V(0,.61,0),V(bend,h*.53,.09),wide,wide*.64);
      branch(V(bend,h*.52,.09),V(bend*.85,h*.86,.03),wide*.65,wide*.31);
      branch(V(bend*.85,h*.85,.03),V(bend*.72,h,.11),wide*.32,.009);
      for(let j=0;j<35;j++){
        const t=.25+j*.0205,a=j*2.399+r()*.46;
        const length=(1-t)*3.15*(.67+r()*.45)+.16;
        const d=V(Math.cos(a),0,Math.sin(a)), root=V(bend*Math.min(1,t*1.9),t*h,.07);
        const end=root.clone().addScaledVector(d,length);end.y+=length*.39;
        const knee=root.clone().lerp(end,.62);knee.y-=.19;
        branch(root,knee,.04*(1-t),.017*(1-t));branch(knee,end,.017*(1-t),.003);
        card(knee,length*.95,length*.78,a,fine,false);
        card(end.clone().lerp(knee,.62),length*.72,length*.48,a+.84,fine,false);
      }
      k.blockCircle(0,0,wide*1.55);
    });
  }
  for(const [x,z,s] of [[-9,14,1],[-16,10,.91],[-22,15,1.08]]) k.at(x,z,0,()=>{
    const root=V(.19,1.7*s,.11);
    const trunk=new T.CylinderGeometry(.89*s,1.17*s,1.83*s,30,7,true).translate(.12, .84*s,.09);
    const vertices=trunk.attributes.position, u=trunk.attributes.uv;
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i),x=vertices.getX(i)-.12,z=vertices.getZ(i)-.09;
      const a=Math.atan2(z,x), base=1-Math.max(0,Math.min(1,y/(1.76*s)));
      const fold=(.16+.42*Math.pow(.5+.5*Math.cos(a*6+.4),4)+.10*Math.sin(a*11))*base**2;
      vertices.setXYZ(i,x*(1+fold)+.12,y,z*(1+fold)+.09);
      u.setXY(i,u.getX(i)*6,u.getY(i)*1.8);
    }
    trunk.computeVertexNormals();
    k.add(trunk,'bark',{color:'#665c4c'});
    branch(root,V(-.21,3.22*s,.55),.93*s,.61*s,'#685c4b');
    k.blockCircle(0,0,1.49*s);
    for(let j=0;j<7;j++){
      const a=j*2.399, d=V(Math.cos(a),0,Math.sin(a)), l=(4.1+r()*2.4)*s;
      const start=root.clone().addScaledVector(d,.35);start.y+=r()*.9;
      const elbow=d.clone().multiplyScalar(l*.42);elbow.y=(2.3+r()*2.1)*s;
      const tip=d.clone().multiplyScalar(l*.84);tip.y=elbow.y+(.34+r()*1.9)*s;
      const end=d.clone().multiplyScalar(l);end.y=tip.y+(r()-.55)*2*s;
      branch(start,elbow,.64*s,.40*s);branch(elbow,tip,.40*s,.19*s);branch(tip,end,.19*s,.055*s);
      if(j===1||j===4){
        const support=elbow.clone().lerp(tip,.33);support.y-=.18;
        const base=support.clone();base.y=0;
        branch(base,support,.095,.085,'#7b705e');
      }
      for(let t=0;t<8;t++){
        const a2=a+(r()-.5)*2.6, u=t/8;
        const origin=elbow.clone().lerp(end,u), p=origin.clone();
        const len=(.6+r()*1.7)*(1-.28*u);
        p.add(V(Math.cos(a2)*len,.38+r()*1.6,Math.sin(a2)*len));
        const joint=origin.clone().lerp(p,.55);joint.y+=.16;
        branch(origin,joint,.105*(1-.75*u),.056*(1-.65*u));
        branch(joint,p,.056*(1-.65*u),.009);
        for(let m=0;m<3;m++)card(p.clone().lerp(joint,m*.24),1.6+r()*.96,1.9+r()*.96,a2+m*1.18,hanging,true);
      }
      card(end,2.25,2.8,a,hanging,true);
    }
  });
}
