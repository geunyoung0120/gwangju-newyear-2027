const route=[[1,34],[0,22],[0,9],[1,-1],[6,-8],[10,-11]];
export default {
  meta:{
    id:'chilseok',name:'칠석동 고싸움마을',vibe:'시골',lat:35.07001,lng:126.8364,
    bounds:[-22,-25,40,43],area:[-120,-112,120,112],spawn:{x:1,z:34,look:[-1,-4,.065]},fog:.8,
    crowd:{day:2,dusk:1,night:0,max:14,basis:'추정 · 눈 오는 공휴일에 실내 체험관이 쉬어서 산책객만 드물게 오갈 것으로 봤어.'},
    open:{short:'야외 개방 · 체험 휴관',status:'야외 공원은 상시 개방, 영상·VR 체험관은 1월 1일 휴관이야. 전수교육관 관람 시간은 확인 필요 (062-607-2346~7).'},
    decorations:'새해 장식 일정은 확인되지 않았어. 마당의 볏짚 고는 전통 놀이를 보여 주는 전시 모습이야.',
    tip:'둘이 낮에 가서 논 옆 은행나무부터 보고, 마당까지 걸어 고 머리가 어떻게 꼬였는지 찾아봐.',
    spots:[{x:0,z:27,r:7,title:'눈 덮인 옻돌마을 들녘',text:'논두렁 사이로 겨울 들판이 펼쳐져.'},{x:0,z:13,r:8,title:'칠석동 은행나무',text:'할머니 당산나무야. 정월 대보름에 마을 사람들이 여기서 당산제를 지내.'},{x:8,z:-9,r:8,title:'고싸움놀이 마당',text:'볏짚으로 만든 큰 고를 맞부딪치는 놀이야. 오늘은 영상·VR 체험관이 쉬어.'}],
    tour:[[1,34,-8,12,5],[0,24,-10,13,7],[0,12,13,-12,3],[1,0,16,-12,3.7],[6,-8,17,-13,3.4],[10,-11,18,-16,3.4]],tourSeconds:36,
    sources:[{label:'한국관광공사 · 공원과 체험관 운영',url:'https://access.visitkorea.or.kr/ms/detail.do?cotId=2377d58b-246d-4489-ac8e-332c1562de2c'},{label:'광주관광 · 칠석동 은행나무',url:'https://tour.gwangju.go.kr/home/tour/info/culture.cs?act=view&infoId=111'},{label:'한국민족문화대백과 · 고의 구조',url:'https://encykorea.aks.ac.kr/Article/E0003791'},{label:'오마이뉴스 · 은행나무와 전수관 사진',url:'https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0002726794'},{label:'전남투데이 · 볏짚 고 사진',url:'https://www.jntoday.co.kr/news/article.html?no=291176'}]
  },
  build(k) {
    const r=k.rng(5441);
    const height=(x,z)=>{
      const hill=Math.max(0,1-Math.abs(z+83)/45);
      const curved=.5+.5*Math.cos((x+18)*.029);
      return hill*hill*(6+8*curved)+Math.max(0,(-z-37)*.035);
    };
    const g=k.ground({base:'soil',snow:.93,height});
    g.road([[1,52],[.8,34],[.35,24],[0,11],[1,1]],{width:3.17,lanes:2,centre:null,edge:false,tracks:.76});
    g.tread({path:[[3.6,37],[9.2,35.9],[17.6,37.5],[28.7,38.5]],width:1.1},.47,{wet:.35});
    g.tread({path:[[-3,22],[-6,20],[-9,20]],width:1.14},.53,{wet:.33});
    g.zone('paver',{poly:[[-5,0],[28,-1],[39,-8],[38,-37],[-5,-37]]});
    g.tread({path:route,width:2.15},.68,{wet:.48});
    g.tread({path:[[3,-5],[14,-4],[26,-7],[33,-13],[34,-26]],width:2.4},.46,{wet:.3});
    for(const [x0,x1] of [[-109,-81],[-80,-52],[-51,-21],[-20,-4],[5,28],[29,59],[60,93]]) {
      for(const z of [23,37,54,73,95]){
        const x=(x0+x1)/2;
        g.snow({poly:[[x0+.4,z-5],[x1-.6,z-4],[x1-.55,z+6],[x0+.4,z+5]]},.84);
        bank(k,x0,z-5.6,x1,z-4.5,r);
        bank(k,x0,z-5.6,x0,z+8.1,r);
        if(Math.abs(x)<33&&z<47) for(let row=0;row<7;row++) for(let i=0;i<23;i++){
          const xx=x0+.65+(x1-x0-1.3)*i/23+r()*.25, zz=z-4+row*1.42+r()*.18;
          k.cyl(.022,.008,.06+r()*.17,'wood!',{pos:[xx,-.025,zz],color:i%4?'#a39575':'#69604c',seg:4,shadow:false});
        }
      }
    }
    ginkgo(k,-11,13,r);
    rope(k,18,-16,.36);
    hall(k);
    k.pavilion({x:-14,z:-21,w:7.9,d:6.25,h:2.6,base:.56,n:[4,4],paint:'wood',type:'gable'});
    k.sign('芙蓉亭',{x:-14,y:3,z:-17.7,w:1.35,h:.37,style:'wood',bg:'#44382b',fg:'#f4e8cd'});
    for(const [x,z,rot,w,d,c] of [[-27,-17,.13,8,6,'#6e6761'],[-31,-27,-.2,10,7,'#657582'],[-42,-10,.3,10,7,'#788284'],[-25,-5,0,7,5,'#7c5350'],[-46,-24,-.31,10,8,'#57717c'],[45,-14,.2,9,6,'#71665d'],[49,-24,-.1,11,7,'#637781'],[43,4,0,10,7,'#826a60']]){
      k.at(x,z,rot,()=>{
        k.box(w,2.75,d,'plaster',{color:'#c7bfb2'});
        k.giwaRoof({y:2.8,w:w+.55,d:d+.65,h:1.05,type:'gable',color:c,ridge:c,rafters:false,rib:1.2});
        k.box(w*.55,.43,.13,'wood!',{pos:[0,1.5,d/2],color:'#6c6459'});
        k.window_(0,1.06,d/2+.1,2.1,1.24,{bars:2,lit:r()<.48,far:true});
        k.block(0,0,w,d);
      });
    }
    for(let i=0;i<33;i++){
      const x=(i%11)*13-64+(r()-.5)*9,z=-42-Math.floor(i/11)*15-r()*11;
      k.tree(i%3?'pine':'conifer',x,z,{h:3.3+r()*4.6,solid:false});
    }
    for(const [x,z] of [[-3,30],[3.2,16],[-3.6,1],[11,1],[28,-9],[23,-28]]) k.lamp(x,z,{style:'park',h:3.25});
    k.sign('고싸움놀이 테마파크',{x:4.2,y:1.7,z:3,w:3.2,h:.51,style:'wood',bg:'#44392e',fg:'#faf1df'});
    for(const x of [2.83,5.57]) k.box(.12,1.83,.13,'wood',{pos:[x,0,3]});
    k.bench(6.8,1.5,0);
    k.backdrop({towers:0,ridge:40,r0:120,r1:233,seed:29});
    k.crowd.path(route.slice(1),{width:1}).stand(12,-5,1,{face:[19,-16],pose:2});
  }
};

function bank(k,ax,az,bx,bz,r) {
  const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),n=Math.ceil(L/1.6);
  const T=k.THREE, p=[], colors=[], index=[];
  for(let i=0;i<=n;i++){
    const f=i/n,h=.13+r()*.14, w=.35+r()*.11;
    for(const [o,y] of [[-w,-.035],[-w*.45,h*.71],[w*.05,h],[w*.54,h*.66],[w,-.035]]){
      p.push(ax+dx*f-dz/L*o,y,az+dz*f+dx/L*o);
      const c=y>.1?.88+r()*.1:.58+r()*.19;
      colors.push(c,c*.99,c*.98);
    }
    if(i<n) for(let j=0;j<4;j++){
      const t=i*5+j;
      index.push(t,t+1,t+5,t+1,t+6,t+5);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  k.add(geo,'matte',{shadow:false});
}

function ginkgo(k,x,z,r) {
  const T=k.THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
  k.at(x,z,0,()=>{
    const ring=Array.from({length:17},(_,i)=>[5.15*Math.cos(i*Math.PI/8),4.85*Math.sin(i*Math.PI/8)]);
    k.cyl(5.05,5.05,.4,'stonewall',{seg:20,color:'#d4cec3'});
    k.cyl(4.91,4.91,.09,'plaster',{pos:[0,.4,0],seg:20,color:'#e5e5dd'});
    k.fence(ring,{h:.95,color:'#42382e'});
    k.blockCircle(0,0,4.9);
    const limb=(a,b,lo,hi,bend)=>{
      const delta=b.clone().sub(a);
      const length=delta.length();
      if(!bend){
        const g=new T.CylinderGeometry(hi,lo,length,lo>.23?9:5);
        g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
        const p=a.clone().lerp(b,.5);
        k.add(g,'bark',{pos:[p.x,p.y,p.z],color:'#655d51',shadow:lo>.12});
        return;
      }
      const curve=new T.CatmullRomCurve3([a,a.clone().lerp(b,.46).add(bend),b]);
      const segments=5,sides=lo>.23?10:6,F=curve.computeFrenetFrames(segments),pos=[],uv=[],indices=[];
      for(let i=0;i<=segments;i++){
        const t=i/segments,p=curve.getPointAt(t),radius=T.MathUtils.lerp(lo,hi,t);
        for(let j=0;j<=sides;j++){
          const s=j/sides,angle=s*Math.PI*2;
          const v=p.clone().addScaledVector(F.normals[i],Math.cos(angle)*radius).addScaledVector(F.binormals[i],Math.sin(angle)*radius);
          pos.push(v.x,v.y,v.z);
          uv.push(s*(lo+hi)*Math.PI,t*length);
          if(i<segments&&j<sides){
            const q=i*(sides+1)+j;
            indices.push(q,q+1,q+sides+1,q+1,q+sides+2,q+sides+1);
          }
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);
      g.computeVertexNormals();
      k.add(g,'bark',{color:'#655d51',shadow:lo>.115});
    };
    const fork=(a,b,radius,depth)=>{
      const d=b.clone().sub(a);
      const l=d.length();
      const bend=radius>.055?V((r()-.5)*l*.28,-l*.085,(r()-.5)*l*.28):null;
      limb(a,b,radius,depth?radius*.52:.0024,bend);
      if(!depth)return;
      for(let j=0;j<(depth===1?4:3);j++){
        const v=d.clone().multiplyScalar(.37+r()*.30);
        const a2=r()*Math.PI*2, width=l*(.14+r()*.31);
        v.x+=Math.cos(a2)*width;
        v.z+=Math.sin(a2)*width;
        v.y+=(r()-.3)*l*.27;
        const origin=b.clone().lerp(a,.035+j*.051);
        fork(origin,origin.clone().add(v),Math.max(.0035,radius*(j===0?.48:.26)),depth-1);
      }
    };
    limb(V(0,.37,0),V(-.17,3.6,.19),1.26,.98);
    limb(V(-.17,3.6,.19),V(.32,9.8,-.4),.98,.61);
    fork(V(.32,9.8,-.4),V(.76,16.2,-.95),.61,4);
    for(let i=0;i<10;i++){
      const a=i*2.399,len=3.45+r()*3.85,y=2.9+i*.69;
      fork(V(0,y,0),V(Math.cos(a)*len,y+2+r()*2.55,Math.sin(a)*len),.54-(i*.03),4);
      if(i<7) limb(V(Math.cos(a)*1.83,.41,Math.sin(a)*1.83),V(Math.cos(a)*.72,1.2,Math.sin(a)*.72),.085,.3);
    }
    for(const [a,b] of [[[-4.1,.42,1],[-4.1,6.1,1]],[[3.7,.42,-.9],[3.7,5.9,-.9]]]) k.tube([a,b],.11,'wood',{seg:6,n:1,color:'#7b7266'});
    k.sign('칠석동 은행나무',{x:3.9,y:1.25,z:3.5,rot:.55,w:1.65,h:.4,style:'wood',bg:'#634f3c',fg:'#fff3d7'});
    k.light(6,2.4,5,'#f6d6a4',24,12);
  });
}

function rope(k,x,z,rot) {
  const T=k.THREE;
  k.at(x,z,rot,()=>{
    for(const z of [-2,2.2]){
      k.box(3.05,.28,.26,'wood',{pos:[0,0,z],color:'#716450'});
      for(const s of [-1,1]) k.tube([[s*1.25,.15,z],[s*.54,1.57,z]],.14,'wood',{seg:7,n:1,color:'#7a6851'});
    }
    const vec=p=>new T.Vector3(...p);
    const bundle=(pts,radius,turns,n)=>{
      const c=new T.CatmullRomCurve3(pts.map(vec)), F=c.computeFrenetFrames(n);
      k.tube(pts,radius*.92,'wood',{n,seg:11,color:'#ad9466'});
      for(let j=0;j<6;j++){
        const fiber=[];
        for(let i=0;i<=n;i++){
          const t=i/n,a=6.28318*(turns*t+j/6);
          const p=c.getPointAt(t).addScaledVector(F.normals[i],Math.cos(a)*radius*.73).addScaledVector(F.binormals[i],Math.sin(a)*radius*.73);
          fiber.push([p.x,p.y,p.z]);
        }
        k.tube(fiber,radius*.25,'wood',{n,seg:5,color:['#c8ad77','#b99860','#d2ba89'][j%3],shadow:false});
      }
    };
    bundle([[0,1.13,7.6],[0,1.3,4],[0,1.86,.2],[0,2.32,-2.7],[0,3.18,-4.25]],.57,24,192);
    const eye=[[0,2.15,-2.4],[-.98,2.48,-3.2],[-1.5,3.82,-4.15],[-1.02,5.04,-4.98],[0,5.28,-5.18],[1.12,4.83,-4.92],[1.42,3.65,-4.04],[.88,2.54,-3.19],[0,2.15,-2.4]];
    bundle(eye,.43,22,176);
    for(const s of [-1,1]) bundle([[s*.16,1.15,4.6],[s*.53,.66,7.3],[s*.93,.32,9.55],[s*1.36,.14,10.45]],.15,14,104);
    for(const at of [1.05,2.35,3.7]) {
      const wrap=new T.TorusGeometry(.57,.065,6,20);
      k.add(wrap,'wood',{pos:[0,1.85-at*.13,at],color:'#e0ca9d',shadow:false});
    }
    k.block(0,2,3.1,17.1);
    k.sign('볏짚으로 엮은 고',{x:-3.25,y:1.08,z:2.4,w:1.85,h:.36,rot:-.41,style:'wood',bg:'#4b402f',fg:'#f5ead3'});
    k.box(.14,1.25,.14,'wood',{pos:[-3.25,0,2.4]});
    k.light(-4.3,1.8,.4,'#ffddac',24,11);
    k.light(3.8,3.1,-1.4,'#ffdaa1',29,11);
  });
}

function hall(k) {
  k.at(23,-32,0,()=>{
    k.box(29,5.65,9.7,'plaster',{color:'#b7b4a9'});
    k.box(29.85,.48,10.6,'wood',{pos:[0,3.08,0],color:'#886a51'});
    k.giwaRoof({y:5.62,w:31.4,d:11.7,h:3.05,type:'paljak',rib:.58});
    for(let i=0;i<10;i++){
      const x=i*2.82-12.69;
      k.window_(x,.46,4.96,2.45,2.4,{frame:'#5c5b52',bars:2,lit:false,far:true});
      k.window_(x,3.75,4.96,2.28,1.36,{frame:'#564638',bars:3,lit:false,far:true});
      k.box(.2,2.67,.27,'concrete',{pos:[x-1.38,.38,5.03],color:'#c5c0b2'});
    }
    k.box(29,.27,1.45,'granite',{pos:[0,0,5.2],color:'#aba69c'});
    k.fence([[-14.3,5.31],[14.3,5.31]],{h:.79,y:3.17});
    k.sign('고싸움놀이 전수교육관',{y:3.29,z:5.43,w:6.7,h:.51,style:'wood',bg:'#624d3a',fg:'#f5ead2'});
    k.block(0,0,29,9.9);
  });
}
