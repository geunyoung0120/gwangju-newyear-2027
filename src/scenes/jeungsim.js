const approach=[[0,32],[0,18],[0,8],[.9,-2],[1.9,-12],[2.1,-20]];
const creek=x=>10+1.8*Math.sin(x*.093);
const clamp=x=>Math.max(0,Math.min(1,x));
const elevation=(x,z)=>{
  const gorge=clamp((3.65-Math.abs(z-creek(x)))/2.4);
  const sides=clamp((Math.abs(x)-13)/40);
  const rear=clamp((-z-42)/59);
  const ridge=Math.max(sides**1.55*(9+2.8*Math.sin(z*.047+x*.071)),rear**1.45*(13+3.6*Math.cos(x*.081)));
  return ridge*(1-clamp((6-Math.abs(z-creek(x)))/3.6))-gorge*1.36;
};

export default {
  meta:{
    id:'jeungsim',name:'증심사 입구 · 무등산',vibe:'중간',lat:35.12884453,lng:126.9700905,
    bounds:[-20,-43,23,42],area:[-108,-123,108,114],spawn:{x:0,z:32,look:[0,5,.015]},fog:1.03,
    crowd:{day:15,dusk:7,night:2,max:60,basis:'추정 · 눈 때문에 등산객은 줄고 낮에 상가와 계곡 입구에 조금 오갈 것으로 봤어.'},
    open:{short:'탐방 통제 확인 필요',status:'광주 관광 안내 기준 삼층석탑 관람은 09:00~17:00. 1월 1일 실제 관람과 탐방로 개방은 확인 필요. 대설주의보 때는 증심교~증심사·의재미술관~약사암만 열리고, 대설경보 때는 탐방로 전체가 통제돼.'},
    decorations:'1월 1일 별도 장식은 확인되지 않았어. 처마 조명과 상가 불빛만 그렸어.',
    tip:'둘이 먼저 통제부터 확인해. 길이 열려 있으면 다리에서 계곡을 보고 절까지만 가볍게 올라가. 닫혔으면 입구에서 따뜻한 거 먹고 돌아와.',
    tour:[[0,32,0,14,1.9],[0,18,.5,2,2.5],[0,7,1,-5,3.6],[.9,-2,2,-14,3.9],[1.8,-13,4,-27,4.9],[2.1,-20,7,-32,4.8]],tourSeconds:36,
    spots:[{x:0,z:28,r:7,title:'증심사 입구 상가',text:'등산 장비 가게와 식당이 있는 입구야. 가게별 영업은 확인 필요.'},{x:0,z:10,r:6,title:'증심교',text:'증심교에서 증심사까지 실제로 약 0.7km야. 눈이 많이 오면 통제 안내를 확인해.'},{x:2.1,z:-20,r:7,title:'증심사',text:'대웅전과 오백전이 있는 산사야. 삼층석탑은 오백전 앞에 있어.'}],
    sources:[{label:'광주관광 · 증심사 사진',url:'https://tour.gwangju.go.kr/cms/board/B0005.cs?act=read&articleId=1446&data01=&m=&pageIndex=3&searchCondition=&searchKeyword='},{label:'광주관광 · 삼층석탑',url:'https://tour.gwangju.go.kr/home/tour/info/culture.cs?act=view&infoId=187'},{label:'겨울 산행 · 증심교와 상가',url:'https://blogger.pe.kr/1188-mudeungsan-winter-hiking/'},{label:'경향신문 · 대설 시 탐방로 통제',url:'https://www.khan.co.kr/article/202612311451011'}]
  },
  build(k,w) {
    const r=k.rng(216),g=k.ground({base:'soil',snow:.91,height:elevation});
    g.road(approach.slice(0,3),{width:5.1,lanes:2,centre:null,edge:false,tracks:.65});
    g.zone('granite',{path:approach.slice(2),width:3.8});g.zone('granite',{poly:[[-11,-19],[15,-19],[18,-37],[-13,-38]]});
    g.tread({path:approach,width:2.55},.66,{wet:.42});
    g.tread({path:[[-8,-25],[11,-25],[13,-37]],width:1.8},.46,{wet:.22});
    const upperTrail=[[10,-20],[16,-23],[19.4,-29],[19,-35],[18,-44]];
    g.zone('soil',{path:upperTrail,width:2.6});
    g.tread({path:upperTrail.slice(0,-1),width:1.7},.42,{wet:.22});
    stream(k,w,r);
    shops(k);
    gate(k,1.2,-6,5.9,2.95,'無等山證心寺',false);
    gate(k,2,-15.4,7.4,3.5,'四天王門',true);
    hall(k,1.5,-29,10.8,6,'大雄殿','paljak',.69);
    hall(k,13.5,-34,7.3,5.2,'五百殿','gable',.95);
    hall(k,-11.2,-32.4,6.15,5,'地藏殿','gable',.56);
    pagoda(k,11.8,-26.1);
    k.hanokWall([[-16,-38],[-16,-27],[-14,-21]],{h:1.16});
    k.hanokWall([[17.8,-35.8],[17.8,-32]],{h:1.14});
    k.sign('증심사 방면',{x:-2.8,y:1.55,z:3,w:1.55,h:.4,style:'wood',bg:'#45372d',fg:'#f9eee0'});
    k.box(.13,1.7,.13,'wood',{pos:[-2.8,0,3]});
    k.at(20.3,-30.5,0,()=>{
      k.sign('대설 시 탐방로 통제',{y:1.23,z:.44,w:3.7,h:.54,style:'box',bg:'#e4b879',fg:'#403127',glow:false});
      k.sign('개방 여부 확인 필요',{y:.67,z:.44,w:3.38,h:.39,style:'box',bg:'#f4ebd6',fg:'#6e2e25',glow:false});
      for(const x of [-1.2,1.2])k.box(.09,1.88,.12,'wood!',{pos:[x,0,.29],color:'#54463b'});
      k.barricade(0,-.35,0,{w:4.1,color:'#615746'});
      k.light(0,2.6,1.8,'#ffdcaa',15,6);
    },elevation(20.3,-30.5));
    for(const [x,z] of [[-3.55,23],[3.35,17],[3.35,1],[-2.7,-9],[5.9,-18],[-4,-23],[10.2,-23],[17,-35]]) k.lamp(x,z,{style:z<2?'hanji':'park',h:z<2?2.63:3.35});
    for(let i=0;i<38;i++){
      const s=i%2?1:-1,x=s*(12+r()*38),z=14-r()*83;
      k.tree('pine',x,z,{h:4.2+r()*5.7,solid:false});
    }
    for(const [x,z,h] of [[-7,2,8],[6,5,7.4],[-5.9,-4.7,8.9],[8.1,-9,8.5],[-7.6,-17,6.4],[19,-32,9.6]])bareTree(k,x,z,h,r);
    for(const [x,z,h] of [[8.8,14,6.3],[13,8,6.7],[17,15,7],[20,7,6.3],[24,16,7.3],[-9,13,7],[-13,7,6.4],[-18,15,8]]){
      bareTree(k,x,z,h,r,2);
    }
    for(let i=0;i<22;i++){
      const x=r()*75-39,z=-43-r()*46;
      k.tree('conifer',x,z,{h:4.2+r()*5.4,solid:false});
    }
    k.backdrop({towers:0,ridge:54,r0:135,r1:235,seed:123});
    k.crowd.path([[0,39],[0,16],[0,6],[1,-5],[2,-13],[2,-23]],{width:1.27,weight:1.25})
      .path([[-6,-23],[0,-23],[7,-23],[13,-22]],{width:.55,weight:.64})
      .stand(-2.8,26,2,{face:[-4,26],r:.55}).stand(8,-22,2,{face:[11,-27],r:.57});
    hikingPoles(k,w);
  }
};

function shops(k) {
  const list=[
    [-7.7,30,1.57,7.2,2,'산길 식당','food','#694337'],
    [8.1,33,-1.57,7.6,2,'등산용품','clothes','#354442'],
    [-7.7,39,1.57,7.2,2,'산골 국밥','food','#5f4a3d'],
    [8.3,24,-1.57,6.8,1,'따뜻한 차','cafe','#5a453a'],
    [-7.8,21,1.57,6.8,1,'김밥 · 어묵','food','#823e30'],
    [8.7,16.4,-1.57,6.2,1,'보리밥 · 파전','food','#58503a'],
    [8.1,41,-1.57,6.9,1,'등산화 · 아이젠','clothes','#364959'],
    [-7.8,47,1.57,6.7,1,'산채 정식','food','#733b36']
  ];
  for(const [x,z,rot,width,floors,name,kind,color] of list){
    k.building({x,z,rot,w:width,d:7.8,floors,wall:'plaster',color:'#d0c5b5',win:'grid',shops:[{name,kind,bg:color,fg:'#f5ead8',awning:color,w:1}],lit:.58});
  }
  k.car(3.4,39,0,{kind:'van',color:'#888e93'});
  k.snowBank([[-3.1,37],[-3.1,32],[-3.05,28]],{h:.22,w:.52,dirt:.37});
}

function stream(k,w,r) {
  const T=k.THREE;
  const p=[],idx=[],colors=[];
  for(let i=0;i<=76;i++){
    const x=i*1.9-72,z=creek(x);
    for(const [o,c] of [[-1.43,.63],[-.72,.41],[0,.37],[.72,.43],[1.45,.69]]){
      p.push(x,-.97,z+o);
      colors.push(c*.49,c*.65,c*.69);
    }
    if(i<76) for(let j=0;j<4;j++){const q=i*5+j;idx.push(q,q+1,q+5,q+1,q+6,q+5);}
  }
  const bed=new T.BufferGeometry();
  bed.setAttribute('position',new T.Float32BufferAttribute(p,3));
  bed.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  bed.setIndex(idx);bed.computeVertexNormals();
  k.add(bed,'paint!',{color:'#637680',shadow:false});
  for(let i=0;i<75;i++){
    const x=(r()-.5)*73,z=creek(x)+(r()-.5)*2.7;
    if(Math.abs(x)<2.9)continue;
    const a=.16+r()*.5;
    k.add(new T.DodecahedronGeometry(1),'granite',{pos:[x,-1.06,z],scale:[a,a*.62,a*.74],rot:r()*6.28,color:'#77796f',shadow:false});
    const stripe=new T.PlaneGeometry(.18+r()*.67,.024+r()*.035).rotateX(-Math.PI/2);
    k.add(stripe,'paint!',{pos:[x+a,-.93,z],rot:.12,color:i%2?'#647980':'#859698',shadow:false,sky:false});
  }
  for(let i=0;i<118;i++){
    const x=r()*107-54, z=creek(x)+(r()-.5)*5.9;
    if(Math.abs(x)<3.1)continue;
    const h=elevation(x,z), a=.16+r()*.49;
    k.add(new T.DodecahedronGeometry(1),'granite',{pos:[x,h-.04,z],scale:[a,a*.61,a*.79],rot:r()*6.28,color:i%3?'#97938b':'#b1afa5',shadow:false});
    if(i%5===0&&Math.abs(z-creek(x))>1.5)k.reeds(x,z,{r:.65,n:7,h:.65});
  }
  k.box(5.1,.55,8.7,'stonewall',{pos:[0,-.46,10],color:'#aaa79f'});
  k.box(4.9,.10,8.8,'granite',{pos:[0,.025,10],color:'#918f86'});
  k.floor(0,10,4.99,8.85,.128);
  for(const s of [-1,1]){
    k.box(.31,.72,8.8,'granite',{pos:[s*2.53,.12,10],color:'#c1bcb1'});
    k.block(s*2.55,10,.36,8.8);
    for(let j=0;j<6;j++) k.box(.44,.17,.36,'granite',{pos:[s*2.53,.78,6+j*1.56],color:'#b1aa9e'});
  }
  w.wall([[-22,10],[-2.68,10]],.43);w.wall([[2.68,10],[25,10]],.43);
  for(const x of [-2.56,2.56])for(const z of [5.64,14.36]){
    k.at(x,z,0,()=>{
      k.box(.77,.18,.77,'granite');
      k.box(.59,1.04,.59,'granite',{pos:[0,.18,0]});
      k.box(.79,.16,.79,'granite',{pos:[0,1.17,0]});
      k.add(new T.TorusGeometry(.213,.087,7,16),'granite',{pos:[0,1.57,0]});
      k.add(new T.CylinderGeometry(.21,.57,.23,4).rotateY(Math.PI/4),'granite',{pos:[0,1.92,0]});
      k.cyl(.083,.117,.13,'granite',{pos:[0,2.03,0],seg:8});
      k.sign('證心橋',{y:.32,z:.337,w:.24,h:.65,style:'paint',bg:'#323632',fg:'#dfded4'});
      k.block(0,0,.76,.76);
    });
  }
}

function gate(k,x,z,width,y,label,three) {
  k.at(x,z,0,()=>{
    const red='#884533',green='#38594d',gold='#b59a64',d=three?2.65:1.26;
    const xs=three?[-width*.44,-1.53,1.53,width*.44]:[-width*.33,width*.33];
    for(const sx of xs) for(const zz of three?[-d*.42,d*.42]:[0]){
      k.cyl(.27,.23,.29,'granite',{pos:[sx,0,zz],seg:10,color:'#bbb6ac'});
      k.cyl(.20,.16,y-.25,'wood!',{pos:[sx,.28,zz],color:red});
      k.blockCircle(sx,zz,.25);
    }
    if(three)for(const s of [-1,1]){
      k.box(1.62,2.67,d,'plaster',{pos:[s*2.45,.19,0],color:'#a67153'});
      k.block(s*2.43,0,1.65,d);
      k.box(1.32,1.88,.08,'wood!',{pos:[s*2.45,.38,d/2+.055],color:'#745541'});
    }
    k.box(width,.26,d+.31,'wood!',{pos:[0,y-.25,0],color:red});
    k.box(width+.3,.2,d+.68,'wood!',{pos:[0,y,0],color:green});
    for(let i=-10;i<=10;i++){
      k.box(.106,.2,d+.76,'wood!',{pos:[i*width/22,y+.09,0],color:i%2?gold:'#497466'});
      k.box(.207,.12,.076,'wood!',{pos:[i*width/22,y-.19,d*.5+.21],color:i%3?green:red});
    }
    k.giwaRoof({x:0,y:y+.22,z:0,w:width+1.25,d:d+2,h:three?1.35:1.26,type:'gable',rib:.44,under:'#5c472e'});
    k.sign(label,{y:y-.25,z:d/2+.38,w:three?1.88:2.5,h:.46,style:'wood',bg:'#272822',fg:'#f3dfb2'});
    k.light(0,2.38,2.1,'#f5ca8c',17,8);
  });
}

function hall(k,x,z,w,d,title,type,base) {
  k.at(x,z,0,()=>{
    const b=base, h=3.24, f=d/2;
    k.box(w+.81,b,d+.9,'stonewall',{color:'#c6bdb0'});
    for(let i=0;i<4;i++)k.box(2.78,b*(4-i)/4,.38,'granite',{pos:[0,0,f+.56+i*.34],color:'#bdb6aa'});
    k.box(w,h,d,'wood!',{pos:[0,b,0],color:'#835b45'});
    for(let i=0;i<4;i++){
      const x=-w/2+w*i/3;
      k.cyl(.21,.17,h,'wood!',{pos:[x,b,f+.08],color:'#8b4b39',seg:10});
      k.cyl(.29,.24,.18,'granite',{pos:[x,b,f+.08],color:'#b6b1a7',seg:9});
    }
    for(let j=0;j<3;j++){
      const x=w*(j-1)/3,width=w/3-.43;
      k.box(width,2.39,.095,'wood!',{pos:[x,b+.18,f+.07],color:'#486255'});
      k.box(width-.24,1.6,.038,'glow:#b89b62',{pos:[x,b+.65,f+.151],color:'#576054',shadow:false});
      for(let n=-6;n<=6;n++)k.box(.035,1.63,.035,'wood!',{pos:[x+n*(width-.26)/13,b+.63,f+.188],color:'#536c54',shadow:false});
      for(const y of [.78,1.13,1.68,2.1])k.box(width,.047,.035,'wood!',{pos:[x,b+y,f+.19],color:'#5c6b51',shadow:false});
    }
    for(let i=-13;i<=13;i++){
      const x=i*w/28;
      k.box(.12,.24,.49,'wood!',{pos:[x,b+2.75,f+.11],color:i%2?'#527869':'#8b5f46'});
      k.box(.18,.11,.09,'wood!',{pos:[x,b+3.02,f+.41],color:'#b79259'});
    }
    for(const y of [b+2.61,b+3.1])k.box(w+.42,.17,d+.47,'wood!',{pos:[0,y,0],color:'#3e655a'});
    k.giwaRoof({y:b+3.26,w:w+2.25,d:d+2.34,h:2.17,type,rib:.43,under:'#645038'});
    k.sign(title,{y:b+2.64,z:f+.515,w:1.82,h:.45,style:'wood',bg:'#222928',fg:'#eddec0'});
    k.block(0,0,w+.8,d+.85);
    k.light(0,b+2.35,f+1.8,'#ffd3a3',25,12);
  });
}

function pagoda(k,x,z) {
  k.at(x,z,.04,()=>{
    let y=0;
    for(const [base,shaft,eave] of [[2.75,.25,2.72],[2.38,.47,2.57],[1.58,.83,2.22],[1.11,.49,1.76],[.78,.36,1.31]]){
      k.box(base,shaft,base,'granite',{pos:[0,y,0],color:'#b3aea4'});
      y+=shaft;
      k.box(eave,.125,eave,'granite',{pos:[0,y,0],color:'#ada89d'});
      const T=k.THREE, tapered=new T.CylinderGeometry(eave*.38,eave*.69,.27,4).rotateY(Math.PI/4).translate(0,.135,0);
      k.add(tapered,'granite',{pos:[0,y+.125,0],color:'#aba69b'});
      y+=.39;
    }
    k.cyl(.21,.12,.28,'granite',{pos:[0,y,0],seg:8});
    k.block(0,0,2.75,2.75);
  });
}

function hikingPoles(k,w) {
  const T=k.THREE,g=k.own(new T.CylinderGeometry(.017,.011,1,6));
  const m=k.own(new T.MeshStandardMaterial({color:'#363b3b',roughness:.55}));
  const gear=new T.InstancedMesh(g,m,6);
  gear.frustumCulled=false;gear.count=0;gear.userData.noSky=true;k.scene.add(gear);
  const pos=new T.Vector3(),scale=new T.Vector3(1,1,1),q=new T.Quaternion(),matrix=new T.Matrix4(),euler=new T.Euler();
  k.onUpdate((dt,t,camera)=>{
    gear.count=0;
    for(let i=0;i<Math.min(12,k.crowd.count);i++){
      const p=k.crowd.people[i];
      if(!p?.path||p.pose===3||p.s<.82||i%3!==0||!Number.isFinite(p.yaw)||camera.position.distanceToSquared(pos.set(p.x,camera.position.y,p.z))>900)continue;
      for(const s of [-1,1]){
        const swing=Math.sin(p.ph+s*Math.PI/2),sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
        const y=w.heightAt(p.x,p.z,2);
        pos.set(p.x+s*.265*cos+.11*sin,y+.47*p.s,p.z-s*.265*sin+.11*cos);
        q.setFromEuler(euler.set(.26*swing,p.yaw,.08*s,'YXZ'));
        scale.y=.96*p.s;
        gear.setMatrixAt(gear.count++,matrix.compose(pos,q,scale));
        if(gear.count===6)break;
      }
      if(gear.count===6)break;
    }
    gear.visible=gear.count>0;gear.instanceMatrix.needsUpdate=true;
  });
}

function bareTree(k,x,z,height,r,detail=3) {
  const T=k.THREE, up=new T.Vector3(0,1,0);
  const branch=(root,dir,length,radius,depth)=>{
    const segments=depth<2?4:2;
    let start=root;
    for(let j=0;j<segments;j++){
      dir=dir.clone().add(new T.Vector3((r()-.5)*.38,.08,(r()-.5)*.38)).normalize();
      const end=start.clone().addScaledVector(dir,length/segments);
      const thick=radius*(1-j/segments*.61);
      const geom=new T.CylinderGeometry(j===segments-1?.001:thick*.8,thick,length/segments+thick*.8,depth===0?8:4);
      geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir));
      k.add(geom,'bark',{pos:start.clone().lerp(end,.5).toArray(),color:'#b3a28d',shadow:depth<2});
      if(depth<detail&&(depth!==0||j>0)){
        const forks=depth===0?3:depth===1?2:1;
        for(let i=0;i<forks;i++){
          const a=r()*Math.PI*2, sweep=depth===0?.93:.79;
          const side=dir.clone().add(new T.Vector3(Math.cos(a)*sweep,.1,Math.sin(a)*sweep)).normalize();
          branch(start.clone().lerp(end,.68+i/forks*.27),side,length*(.46+r()*.19),thick*.49,depth+1);
        }
      }
      start=end;
    }
  };
  branch(new T.Vector3(x,elevation(x,z)-.12,z),up,height*.76,.024*height,0);
  k.blockCircle(x,z,.024*height);
}
