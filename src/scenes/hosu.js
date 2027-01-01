import { lakescape } from './hosu/lakescape.js';
import { winterGrove } from './hosu/trees.js';

const walk = [[0,20], [0,5], [0,-7], [0,-24]];
export default {
  meta: {
    id:'hosu', name:'광주호 호수생태원', vibe:'시골', lat:35.184, lng:127.001,
    bounds:[-32,-40,23,37], area:[-110,-125,110,125], spawn:{x:0,z:20,look:[-.9,-26,.025]}, fog:.85,
    crowd:{day:1,dusk:0,night:0,max:12,basis:'추정 · 눈 내린 새해 첫날이라 거의 비어 있을 것으로 봤어.'},
    open:{short:'오늘 확인 필요',status:'안내된 운영 시간은 09:00~18:00, 무료야. 2027년 1월 1일 실제 개방 여부는 확인 필요. 눈이 많이 오면 062-613-7891에 전화해 봐.'},
    decorations:'새해 장식 일정이 확인되지 않아 눈 쌓인 평소 산책길로 그렸어.',
    tip:'둘이 왕버들 앞에서 사진 찍고 전망대까지만 천천히 가 봐. 데크 얼었으면 포장길로 돌아와.',
    spots:[{x:0,z:18,r:6,title:'충효동 왕버들군',text:'굵고 낮게 뻗은 가지를 받침대로 지탱하는 왕버들 세 그루야.'},{x:0,z:3,r:6,title:'메타세쿼이아 길',text:'겨울에는 잎이 떨어져 곧게 뻗은 줄기가 더 잘 보여.'},{x:0,z:-23,r:7,title:'호수 전망대',text:'눈 덮인 갈대 너머로 호수와 능선을 바라봐.'}],
    tour:[[0,20,-11,12,5],[0,7,0,-21,2],[0,-6,5,-45,2],[0,-24,20,-95,8]],tourSeconds:34,
    sources:[{label:'한국관광공사 · 호수생태원과 왕버들',url:'https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=d99d33d6-4322-464e-b27e-f57583d28847'},{label:'열린관광 · 산책로 사진과 지도',url:'https://access.visitkorea.or.kr/cos/detail.do?cotId=48c8afb0-0fcb-488a-957f-8ea91c4796ae'}]
  },
  build(k,w) {
    const shore = x => -6 + Math.sin(x*.13)*2.3;
    const height = (x,z) => -1.1*Math.min(1,Math.max(0,(shore(x)-z)/4));
    const g=k.ground({base:'soil',snow:.94,height});
    g.zone('granite',{path:[[0,36],[0,-5]],width:3.1}); g.tread({path:walk,width:1.8},.43,{wet:.42});
    lakescape(k,shore);
    const r=k.rng(109);
    for(let i=0;i<39;i++){
      const x=i*2.5-49, z=shore(x)+r()*4-1;
      if(Math.abs(x)>2.5) k.reeds(x,z,{r:1.18,n:19});
    }
    for(let i=0;i<54;i++){
      const z=-31+i*.48, width=z<-24?5.2:2.6;
      k.box(width,.14,.469,'wood',{pos:[0,-.14,z],color:['#807466','#716455','#877768'][i%3]});
      if(i%3===0) for(const s of [-1,1]) k.box(.12,1.07,.13,'wood',{pos:[s*width/2,0,z],color:'#604e41'});
    }
    for(const s of [-1,1]) {
      for(const [x,z,d] of [[s*1.3,-15.2,19],[s*2.6,-27.5,7]]){
        for(const y of [.52,1]) k.box(.13,.115,d,'wood',{pos:[x,y,z],color:'#725e4e'});
        k.block(x,z,.2,d);
      }
    }
    k.box(5.2,.14,.14,'wood',{pos:[0,1,-31],color:'#725e4e'}); k.block(0,-31,5.3,.23);
    k.floor(0,-15.1,2.65,20,0); k.floor(0,-27.5,5.3,7,0);
    w.wall([[-35,-5],[-1.5,-5]],.3); w.wall([[1.5,-5],[26,-5]],.3);
    w.wall([[-1.4,-24.8],[-2.64,-24.8]],.2); w.wall([[1.4,-24.8],[2.64,-24.8]],.2);
    winterGrove(k,r);
    k.fence([[-27,22],[-6,22],[-6,9]],{h:.85});
    for(const [x,z] of [[-2.45,17],[2.35,1],[-2.3,-8],[-2.15,-27]]) k.lamp(x,z,{style:'park',h:2.9});
    k.sign('광주호 호수생태원',{x:3.1,y:1.4,z:10,w:3,h:.48,style:'wood',bg:'#4d4032',fg:'#f4eedf'});
    for(const x of [1.85,4.35]) k.box(.11,1.5,.11,'wood',{pos:[x,0,10]});
    k.bench(4.9,11,1.57);
    k.crowd.path(walk,{width:1});
  }
};
