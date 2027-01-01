const lane = [[-10,37],[-9,24],[-7,14],[-3,7],[0,0],[0,-8]];
export default {
  meta:{
    id:'wolbong',name:'월봉서원 · 너브실마을',vibe:'시골',lat:35.235863,lng:126.7451862,
    bounds:[-36,-10,31,46],area:[-115,-125,115,110],spawn:{x:-10,z:35,look:[-6,11,.02]},fog:.8,
    crowd:{day:1,dusk:0,night:0,max:10,basis:'추정 · 눈이 오고 서원이 쉬어서 골목에 사람이 거의 없을 것으로 봤어.'},
    open:{short:'공휴일 휴관',status:'1월 1일은 공휴일이라 서원이 쉬어. 마을 골목과 망천문 바깥을 둘러봐.'},
    decorations:'별도 새해 장식 일정은 확인되지 않았어. 골목과 기와에 쌓인 눈을 그렸어.',
    tip:'둘이 돌담길 따라 망천문까지 걸어 봐. 돌계단이 얼었으면 아래에서 지붕 너머 솔숲을 바라봐도 좋아.',
    spots:[{x:-9,z:29,r:7,title:'너브실마을',text:'황토와 돌을 섞은 담장 사이로 한옥 지붕이 보여.'},{x:-3,z:7,r:6,title:'광곡길',text:'골목 굽이를 돌면 서원 앞이 넓게 열려.'},{x:0,z:-7,r:6,title:'망천문',text:'월봉서원의 바깥문이야. 공휴일이라 문이 닫혀 있어.'}],
    tour:[[-10,35,-7,14,2],[-9,23,-3,7,1.6],[-7,15,0,-12,2.9],[-3,7,0,-13,3.4],[0,-7,0,-13,3.2]],tourSeconds:34,
    sources:[{label:'월봉서원 · 개방 안내',url:'https://www.wolbong.org/page/hyanggyo_seowon/wolbong'},{label:'한국관광공사 · 마을과 서원',url:'https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=ff76c81c-1685-4c7e-b746-324bd3c4fff6'},{label:'국립아시아문화전당 · 겨울 골목과 외삼문 사진',url:'https://www.acc.go.kr/webzine/index.do?article=659'}]
  },
  build(k) {
    const height=(x,z)=>z>=-25?0:Math.max(0, Math.min(16,(-25-z)*.29))*(.57+.43*Math.exp(-((x-9)**2)/800));
    const g=k.ground({base:'soil',snow:.92,height});
    g.zone('granite',{path:lane,width:3.2}); g.zone('granite',{circle:[.4,-5,8]});
    g.tread({path:lane,width:2.25},.7,{wet:.56}); g.tread({path:[[-12,-6],[14,-6]],width:2},.29,{wet:.35});
    const r=k.rng(846);
    for(const [wall,h] of [
      [[[-12.1,43],[-11.5,26],[-9.3,15],[-6,7],[-7,0],[-12,-6]],1.42],
      [[[-7.5,43],[-7,27],[-4.8,15],[-1,8],[2.4,3],[7.8,1]],1.48],
      [[[7.8,1],[11.5,4],[15,11],[15,21]],1.48],
      [[[-28,14],[-22,11],[-13,10]],1.36]
    ]) earthWall(k,wall,h,r);
    for(const [x,z,rot,bays] of [[-16,29,.1,3],[-2,28,-.18,3],[-15,10,.35,3],[7,11,-.38,3],[14,5,-.2,3],[-21,2,0,4],[-24,33,.5,4],[14,29,.03,4],[23,15,-.32,3]]) {
      if (bays===4) k.at(x,z,rot,()=>{
        k.box(7.2,2.88,4.2,'plaster',{color:'#d1c6b7',shadow:false});
        k.giwaRoof({y:2.82,w:8.7,d:5.4,h:1.35,type:'paljak',rib:.95,rafters:false});
        k.block(0,0,7.2,4.2);
      });
      else k.hanok({x,z,rot,bays,bay:1.95,d:4.1,type:'gable'});
      if(z>3) k.light(x,1.8,z+2.1,'#ffd7a2',9,7);
    }
    earthWall(k,[[-26,-12],[-3.7,-12]],1.32,r);
    earthWall(k,[[3.7,-12],[23,-12],[24,-29]],1.32,r);
    earthWall(k,[[-26,-12],[-26,-28]],1.32,r);
    k.hanok({x:0,z:-26,bays:5,bay:2.45,d:5.8,type:'paljak'});
    k.hanok({x:-12,z:-19,bays:3,bay:2.25,d:4.4,rot:1.2,type:'gable'});
    k.hanok({x:12,z:-19,bays:3,bay:2.25,d:4.4,rot:-1.2,type:'gable'});
    gate(k);
    k.sign('너브실마을',{x:-11.14,y:1,z:24,rot:1.32,w:1.13,h:.31,style:'wood',bg:'#694a39',fg:'#eee5d3'});
    for(const [x,z] of [[-11.8,32],[-4.1,18],[-6,2],[5,-8],[19,-6]]) k.lamp(x,z,{style:'hanji',h:2.65});
    for(const [x,z,h] of [[-9,-8,.57],[7.2,-9,.64],[-6.3,-10,.8],[13,-11,.65],[-13,-9,.75]]) k.tree('shrub',x,z,{h});
    for(let i=0;i<43;i++) {
      const x=r()*128-64,z=-28-r()*65;
      k.tree(i%2?'pine':'conifer',x,z,{h:3.8+r()*7.3});
    }
    for(const [x,z] of [[-13,20],[6,8],[11,20],[-15,-4],[-24,20]]) k.tree('bare',x,z,{h:5+r()*2});
    k.backdrop({towers:0,ridge:44,seed:29});
    k.crowd.path(lane.slice(0,-1),{width:.85});
  }
};

function earthWall(k,points,h,r) {
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[c,d]=points[j], length=Math.hypot(c-a,d-b);
    k.at((a+c)/2,(b+d)/2,-Math.atan2(d-b,c-a),()=>{
      k.box(length+.16,.5,.53,'stonewall',{color:'#d5cbc0'});
      k.box(length+.16,h-.45,.43,'plaster',{pos:[0,.44,0],color:'#b18a6b'});
      for(let x=-length/2;x<length/2;x+=.42+r()*.34){
        for(const s of [-1,1]) {
          const y=.46+r()*(h-.69);
          k.add(new k.THREE.DodecahedronGeometry(1), 'stonewall', {pos:[x,y,s*.21],scale:[.10+r()*.15,.07+r()*.06,.045],rot:(r()-.5)*.18,color:'#c2b6a6',shadow:false});
        }
      }
      for(let x=-length/2;x<length/2;x+=.26) k.cyl(.079,.082,.59,'giwa',{pos:[x,h,0],rot:[1.57,0,0],seg:6,color:'#51534f',shadow:false});
      k.box(length+.19,.12,.46,'giwa',{pos:[0,h-.055,0],color:'#4b4b46'});
      k.block(0,0,length,.54);
    });
  }
}

function gate(k) {
  k.at(0,-12,0,()=>{
    k.box(7.4,.7,3.45,'granite',{color:'#b9b1a5'});
    for(let i=0;i<4;i++) k.box(4.9,.7-i*.17,.49,'granite',{pos:[0,0,1.97+i*.45],color:'#c6c2b7'});
    for(const x of [-3.4,-1.13,1.13,3.4]) for(const z of [-1.2,1.21]) {
      k.cyl(.27,.22,.27,'granite',{pos:[x,.69,z],seg:8});
      k.cyl(.15,.13,2.82,'wood!',{pos:[x,.91,z],color:'#864237',seg:12});
    }
    for(const [x,y,w,h] of [[0,3.49,7.5,.24],[0,3.73,8,.17]]) k.box(w,h,2.87,'wood!',{pos:[x,y,0],color:'#46674f'});
    for(let x=-3.65;x<3.7;x+=.24) k.box(.105,.15,3.35,'wood!',{pos:[x,3.8,0],color:'#466b57'});
    for(const x of [-2.26,0,2.26]){
      k.box(2.06,2.54,.14,'wood!',{pos:[x,.9,1.13],color:'#8c4438'});
      for(let i=-4;i<=4;i++) k.box(.022,2.52,.025,'wood!',{pos:[x+i*.22,.9,1.218],color:'#69362e'});
      k.box(.065,2.54,.033,'wood!',{pos:[x,.9,1.22],color:'#59312c'});
      for(const s of [-1,1]) k.box(.07,.14,.06,'metal!',{pos:[x+s*.14,1.86,1.25],color:'#373432'});
    }
    const T=k.THREE;
    const tex=k.canvas(128,128,(ctx)=>{
      const half=(color,angle)=>{ctx.save();ctx.translate(64,64);ctx.rotate(angle-.35);ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,60,Math.PI,0);ctx.arc(30,0,30,0,Math.PI);ctx.arc(-30,0,30,0,Math.PI,true);ctx.fill();ctx.restore();};
      half('#b04d42',0);half('#486993',Math.PI);
    });
    const face=k.own(new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.35,roughness:.86}));
    face.userData.snow=0;
    k.add(new T.PlaneGeometry(1.34,1.34),face,{pos:[0,2.12,1.265],shadow:false});
    k.giwaRoof({x:0,y:3.93,z:0,w:8.2,d:3.55,h:1.38,type:'gable'});
    k.sign('望川門',{y:3.57,z:1.8,w:1.6,h:.38,style:'wood',bg:'#262823',fg:'#ede6d5'});
    k.block(0,0,7.25,3.54);
    k.light(0,2.15,4.25,'#ffd5a3',22,10);
  });
}
