(()=>{
const id=()=>crypto.randomUUID(),rand=(a,b)=>b===undefined?Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*a):a+rand(b-a)
const rooms=new Map(), now=Date.now, pick=a=>a[rand(a.length)], keys=Object.keys
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const words={
음식:'떡볶이 돈가스 김밥 탕후루 순대 파스타 비빔밥 붕어빵 삼겹살 계란찜 짜장면 갈비탕 초밥 마라탕 피자 냉면 호떡 와플 오뎅 귤 팥빙수 샌드위치 닭발 김치찌개',
장소:'놀이공원 찜질방 도서관 공항 우체국 영화관 스키장 노래방 수영장 캠핑장 미용실 지하철 동물원 편의점 헬스장 한강 약국 박물관 카페 볼링장 수족관 강의실 병원 세탁소',
동물:'고슴도치 사자 펭귄 기린 치타 고래 돌고래 판다 다람쥐 하마 문어 토끼 강아지 고양이 낙타 햄스터 악어 앵무새 거북이 미어캣 수달 독수리 너구리 코끼리',
물건:'우산 충전기 베개 냉장고 거울 칫솔 드라이기 리모컨 선글라스 가위 전자레인지 노트북 청소기 이어폰 양말 지우개 목도리 장갑 보조배터리 스피커 머그컵 향수 가습기 텀블러'}
const pairs='평생 여름/평생 겨울,치킨/피자,과거로/미래로,투명인간/순간이동,산/바다,카톡/전화,평생 무료 택시/평생 무료 배달,아침형/야행성,평생 라면 금지/평생 떡볶이 금지,고양이/강아지,찍먹/부먹,노래방/볼링장,눈 오는 날/비 오는 날,매일 한식/매일 양식,집에서 파티/밖에서 파티,추리 영화/코미디 영화,커피/차,여행 계획파/여행 즉흥파,붕어빵 머리부터/꼬리부터,평생 지각/평생 한 시간 일찍,시골 저택/도심 원룸,속마음 읽기/동물과 대화,단맛/짠맛,문자만 가능/통화만 가능,복권 당첨 공개/끝까지 비밀,일주일 폰 금지/한 달 야식 금지,민초 찬성/민초 반대,새해 일출/연말 카운트다운,한강 산책/집에서 영화,일찍 퇴근/늦게 출근'.split(',')
function draw(r,k,a){let b=r.bags[k];if(!b?.length){b=r.bags[k]=shuffle(a);if(b.at(-1)===r.last[k]&&b.length>1)b.unshift(b.pop())}return r.last[k]=b.pop()}
const live=r=>r.ps.filter(p=>!p.dead), gang=r=>live(r).filter(p=>p.role==='마피아')
function check(ok,msg='지금은 할 수 없어요'){if(!ok)throw Error(msg)}
const duo=['taste','shoe','sync'], motion=['slash','tower'],sensorGames=['balance','fizz'],streams=['tap','color',...motion,...sensorGames]
const rounds={taste:5,shoe:5,sync:3,quip:2,mind:3,pick:3}
const prompts={
 taste:'즉흥 1박/계획한 당일치기,새벽 드라이브/늦잠 후 브런치,손편지/영상 편지,축제 앞줄/잔디밭 피크닉,고급 한 끼/시장 먹방,커플템/둘만의 암호,일몰 요트/일출 등산,휴양지/도시 여행,요리해 주기/설거지해 주기,포토 부스/필름 카메라,노래 부르기/춤추기,보드게임/방탈출,매일 짧게 연락/주말에 길게 통화,맛집 줄 서기/바로 옆집 가기,생일 깜짝 파티/원하는 선물 고르기,같이 운동/같이 요리,라면 한 입 주기/국물 나눠 주기,선물은 실용성/선물은 감성,이불 하나/각자 이불,눈썰매/온천,공포 체험/놀이기구,한 달 살기/짧은 여행 네 번,옛날 사진 보기/미래 상상하기,케이크/떡 케이크,화해는 대화로/화해는 맛있는 걸로,리액션 좋은 사람/잘 들어주는 사람,명작 다시 보기/새 영화 도전,바다 앞 펜션/도심 호캉스,밤 산책/아침 산책,같은 취미/다른 취미',
 shoe:'여행 가방을 먼저 싸는 사람,길을 잃어도 당당한 사람,선물 포장을 더 잘하는 사람,알람을 다섯 개 맞추는 사람,먼저 화해를 청하는 사람,둘이 찍은 사진이 더 많은 사람,영화 보다가 먼저 우는 사람,맛집을 더 잘 찾는 사람,주문할 때 메뉴를 바꾸는 사람,재난 영화에서 끝까지 살아남을 사람,더위에 약한 사람,여행 가면 사진부터 찍는 사람,길고양이를 보면 못 지나치는 사람,깜짝 이벤트를 더 잘할 사람,하루 종일 잠만 잘 수 있는 사람,나이가 들어도 춤을 잘 출 사람,휴대폰 배터리가 더 자주 없는 사람,요리 예능에 나갈 사람,비밀을 더 잘 지키는 사람,노래 한 곡을 무한 반복하는 사람,혼자 해외여행에 도전할 사람,외계인을 먼저 믿을 사람,사진 찍을 때 포즈가 더 다양한 사람,인테리어에 진심인 사람,빵 냄새에 더 약한 사람',
 quip:'우리 모임 단톡방에 공지가 떴다. 내일부터 ___ 금지!,산타가 우리 집을 건너뛴 이유는 ___,우리 모임이 아이돌이라면 데뷔곡 제목은 ___,시간 여행을 딱 5분 할 수 있다면 ___,십 년 뒤 오늘을 다룬 다큐 제목은 ___,이 방에 숨은 초능력이 하나 있다. 그건 ___,집에 가려는데 갑자기 누가 ___,최악의 알람 소리는 ___,우리 모임의 숨은 회칙 1조는 ___,냉장고를 열었는데 ___,미래의 내가 문자로 남긴 한마디 ___,올해 최고의 쓸데없는 발명품은 ___,가장 황당한 지각 사유는 ___,갑자기 모두가 조용해진 이유는 ___,우리 집 반려동물이 말문을 열었다. 첫마디는 ___,오늘 밤을 한 줄 기사로 쓰면 ___',
 mind:'편의점 야식,겨울 길거리 음식,지각 핑계,놀이공원 기구,크리스마스 노래,첫 해외여행지,새해 결심,민트색 물건,캠핑 필수품,분식집 메뉴,비 오는 날 음식,노래방 마지막 곡,빨간 과일,해장 메뉴,바다 동물,올해의 유행어,아침에 제일 먼저 하는 일,사라지면 곤란한 가전,편의점 아이스크림,배달 음식,치킨과 어울리는 것,반려견 이름,겨울 스포츠,소풍 도시락,새벽 감성 노래,여행 기념품,일요일 저녁 메뉴,생일 선물,커피 대신 마실 것,영화관 간식',
 pick:'무인도에서 가장 먼저 집을 지을 사람,갑자기 유튜브로 뜰 사람,새벽에 번개 여행을 제안할 사람,최고의 반려동물 집사가 될 사람,공항에 세 시간 먼저 갈 사람,올해의 리액션 장인,좀비를 말로 설득할 사람,맛집 지도를 이미 가지고 있을 사람,첫눈을 제일 먼저 알려 줄 사람,예능 MC로 데뷔할 사람,로또 당첨을 끝까지 숨길 사람,타임머신을 직접 만들 사람,우주여행에 제일 먼저 갈 사람,파티 끝나고 설거지할 사람,동네 단골 가게가 가장 많을 사람,새 취미를 가장 먼저 시작할 사람,내일 단톡에 사진을 몰아 올릴 사람,비 오는 날 우산을 두 개 챙길 사람'
}
function ranked(rows){
 let sorted=rows.sort((a,b)=>b.value-a.value),rank=0
 sorted.forEach((p,i)=>{if(!i||p.value!==sorted[i-1].value)rank=i+1;p.rank=p.out?null:rank})
 return sorted
}
function pairsOf(r){
 let a=r.ps.map(p=>p.id),result=[]
 while(a.length){let x=a.shift(),y=a.includes(r.links[x])?r.links[x]:a[0]
 if(y)a.splice(a.indexOf(y),1)
 result.push([x,y].filter(Boolean))}
 return result
}
function players(r){return [...r.ps,...r.watch]}
function nextQuestion(r){
 let d=r.d,g=r.game
 d.step=(d.step||0)+1;d.total=rounds[g];delete d.cards;delete d.recap
 if(g==='sync'){d.goal=draw(r,'sync',[3,4,5,6,7,8]);return phase(r,'count',3)}
 d.question=draw(r,g,prompts[g].split(','))
 phase(r,g,g==='quip'?45:g==='mind'?25:16)
}
function settle(r){
 let d=r.d,g=r.game,v=r.v,ps=r.ps,lines=[]
 let name=x=>ps.find(p=>p.id===x)?.name||'—'
 if(duo.includes(g)){
 for(let [x,y] of d.teams){
 let a=v[x],b=v[y],pts=0,show=t=>t===undefined?'—':g==='taste'?d.question.split('/')[t]:name(t)
 let detail=show(a)+' / '+show(b)
 if(g==='sync'){
 let ok=Number.isInteger(a)&&Number.isInteger(b)
 pts=ok?Math.max(0,100-Math.round((Math.abs(a-b)+Math.abs(a-d.goal*1000)/2+Math.abs(b-d.goal*1000)/2)/20)):0
 detail=ok?'둘의 차이 '+Math.abs(a-b)+'ms · '+a+' / '+b+'ms':'시간 초과'
 }else if(a!==undefined&&a===b)pts=1
 ps.filter(p=>[x,y].includes(p.id)).forEach(p=>p.score+=pts)
 lines.push(name(x)+' × '+name(y)+'　'+detail+' (+'+pts+')')
 }
 }else if(g==='mind'){
 let norm=t=>t?.toLowerCase().replace(/\s/g,'')
 for(let p of ps){let answer=v[p.id],pts=answer?Object.values(v).filter(x=>norm(x)===norm(answer)).length-1:0
 p.score+=pts;lines.push(p.name+' · '+(answer||'미제출')+' (+'+pts+')')}
 }else if(g==='pick'){
 let top=tally(Object.values(v));lines.push('수상자 · '+(top.map(name).join(', ')||'없음'))
 for(let p of ps)if(top.includes(v[p.id]))p.score++
 }else if(g==='quip'){
 for(let c of d.cards){
 let author=ps.find(p=>p.id===r.authors[c.key])
 let pts=Object.values(v).filter(x=>x===c.key).length
 author.score+=pts;lines.push(author.name+' · '+c.text+' ('+pts+'표)')
 }
 }
 d.recap=lines;r.log.unshift(d.step+'회 · '+(d.question||d.goal+'초'),...lines)
 phase(r,'recap',6)
}
function actionScore(g,d,x){
 if(g==='color')return x.reduce((n,z,i)=>n+(d.quiz[i][d.quiz[i][2]]===z?1:-1),0)
 let index=0,score=0
 for(let z of x){
 if(d.path[index]===z){index++;score+=g==='slash'?2:1+(index%6===0?3:0)}
 else score--
 }
 return score
}
function phase(r,s,t){
 delete r.signals;delete r.locks;delete r.cue;delete r.cueName;delete r.speaking
 r.phase=s;r.seq++;r.end=t?now()+t*1000:0;r.v={}
 if(streams.includes(s))r.cut=r.end
}
function done(r,title,win=[]){
 if(r.phase==='result')return
 phase(r,'result',0);r.finishedAt=now();r.d.title=title
 for(let p of win){p.star++;p.won=true}
 const byScore=!['liar','mafia','minor','bomb'].includes(r.game)
 let rows=r.ps.map(p=>({id:p.id,name:p.name,won:p.won,value:byScore?p.score:Number(p.won),out:p.score===-Infinity,detail:p.role||p.note||(byScore?p.score+'점':p.won?'승리':win.length?'패배':'무승부')}))
 if(duo.includes(r.game))rows=r.d.teams.map(team=>{
 let pair=team.map(x=>rows.find(p=>p.id===x)),row=pair[0]
 return {...row,name:pair.map(p=>p.name).join(' × '),detail:r.game==='sync'?row.detail:row.value+'/5 · '+row.value*20+'%'}
 })
 if(r.game==='liar')r.d.word=r.word
 if(r.game==='memory')r.d.tiles=r.tiles
 for(let k of ['path','track','quiz','cards','recap','order'])delete r.d[k]
 clearInputs(r)
 for(let p of r.ps)p.note=''
 r.d.ranks=ranked(rows)
 r.d.board=ranked(r.ps.map(p=>({name:p.name,value:p.star,detail:'★ '+p.star})))
}
function score(r){
 let high=Math.max(...r.ps.map(p=>p.score)),w=r.ps.filter(p=>p.score===high)
 if(high===-Infinity)return done(r,'전원 실격')
 if(!high&&['tap','vault','memory','quip','mind','pick','taste','shoe','sync'].includes(r.game))return done(r,'득점 없이 무승부')
 if(!high&&sensorGames.includes(r.game))return done(r,'0점 · 다음 판에 도전해요')
 if(!r.ps.some(p=>p.answered)&&['color',...motion,...sensorGames].includes(r.game))return done(r,'참여 기록 없음')
 if(duo.includes(r.game))return done(r,w.length===2?w.map(p=>p.name).join(' × ')+(r.ps.length===2?' · 도전 완료':' 우승'):'공동 우승',w)
 done(r,w.length>1?'공동 1위 · '+w.length+'명':w[0].name+' 승리',w)
}
function clearInputs(r){delete r.moves;delete r.turn;delete r.ballots;delete r.authors;delete r.tiles;delete r.word;r.v={};r.tie=null}
function lobby(r){
 clearInputs(r)
 phase(r,'lobby',0);r.d={};r.log=[];r.tie=null;r.day=0
 for(let p of r.ps)Object.assign(p,{role:'',dead:false,note:'',score:0,answered:0,won:false,bank:false})
}
function start(r){
 let a=shuffle(r.ps),n=a.length
 check(n>=games[r.game][2],'참가자가 더 필요해요')
 check(!duo.includes(r.game)||n%2===0,'짝수 인원이 필요해요')
 lobby(r);let d=r.d
 if(duo.includes(r.game))d.teams=pairsOf(r)
 if(sensorGames.includes(r.game))d.track=r.game==='fizz'?shuffle([0,0,0,0,0,1,1,1,1,1,1,1,1,1,1]):shuffle([0,0,0,0,0,1,1,1,1,1,2,2,2,2,2])
 if(motion.includes(r.game))d.path=Array.from({length:160},()=>rand(r.game==='slash'?4:2))
 r.round++;r.log=[];r.day=0;r.tie=null
 if(r.game==='liar'){
 let cat=r.cat||draw(r,'cat',keys(words));d.cat=cat;r.word=draw(r,cat,words[cat].split(' '))
 a.forEach(p=>p.role='시민');if(a[0].id===r.prev)a.push(a.shift());r.prev=a[0].id;a[0].role='라이어';d.order=shuffle(a.map(p=>p.id));d.turn=0
 }else if(r.game==='mafia'){
 let m=Math.floor((n+1)/4);a.forEach((p,i)=>p.role=i<m?'마피아':i===m?'경찰':i===m+1&&n>=5?'의사':'시민')
 }else{
 if(r.game==='minor')d.pair=draw(r,'pairs',pairs).split('/')
 if(r.game==='clock')d.goal=draw(r,'clock',[3,4,5,6,7,8,9,10,11,12])
 if(r.game==='memory')r.tiles=shuffle([...Array(16).keys()]).slice(0,draw(r,'tiles',[5,6,7,8]))
 if(r.game==='color')d.quiz=Array.from({length:100},()=>[rand(4),rand(4),rand(2)])
 return phase(r,'ready',3)
 }
 phase(r,'role',0);if(r.game==='mafia')announce(r,['role'])
}
function announce(r,lines){
 r.cue=lines;r.speaking=true
 // Keep the nickname stable when someone leaves during the results.
 const seat=lines.find(k=>/^n\d+$/.test(k))
 if(seat)r.cueName=r.ps[Number(seat.slice(1))-1]?.name
}
function numbered(r,p){return 'n'+(r.ps.indexOf(p)+1)}
function night(r,intro=[]){
 r.day++;r.moves={}
 nightTurn(r,'마피아',[...intro,'night','mafia'])
}
function nightTurn(r,role,lines){
 phase(r,'night',0);r.turn=role;r.signals={};r.locks={}
 announce(r,lines)
}
function afterNightTurn(r){
 let role=r.turn,lines=[{마피아:'closeM',의사:'closeD',경찰:'closeP'}[role]]
 Object.assign(r.moves,r.v)
 if(role==='마피아'&&live(r).some(p=>p.role==='의사'))return nightTurn(r,'의사',[...lines,'doctor'])
 if(role!=='경찰'&&live(r).some(p=>p.role==='경찰'))return nightTurn(r,'경찰',[...lines,'cop'])
 const votes=gang(r).map(p=>r.moves[p.id])
 const victimId=pick(tally(votes)),victim=live(r).find(p=>p.id===victimId)
 const safe=live(r).some(p=>p.role==='의사'&&r.moves[p.id]===victimId)
 delete r.moves;delete r.turn
 if(!safe)victim.dead=true
 r.log.unshift(r.day+'일 아침 · '+(safe?'모두 생존':(r.ps.indexOf(victim)+1)+'번 '+victim.name+' 탈락'))
 lines.push('morning',...(safe?['safe']:[numbered(r,victim),'out']))
 if(!verdict(r,lines))debate(r,lines)
}
function nightAction(r,p,b){
 check(!p.dead&&!p.watch&&p.role===r.turn)
 if(b.op==='read'){
  check(p.role==='경찰'&&r.locks[p.id]);return afterNightTurn(r)
 }
 check(!r.locks[p.id],'이미 확정했어요')
 if(b.op==='lock'){
  check(r.v[p.id]&&r.v[p.id]===b.x,'대상을 먼저 확인해 주세요')
  r.locks[p.id]=true
  if(p.role==='경찰'){
   const x=live(r).find(q=>q.id===r.v[p.id])
   p.note=r.day+'일 밤 · '+x.name+(x.role==='마피아'?' / 마피아':' / 시민 팀')
   return
  }
  if(live(r).filter(q=>q.role===r.turn).every(q=>r.locks[q.id]))afterNightTurn(r)
  return
 }
 const q=live(r).find(y=>y.id===b.x)
 check(q&&((p.role==='마피아'&&q.role!=='마피아')||p.role==='의사'||(p.role==='경찰'&&q!==p)))
 if(b.op==='signal'){
  check(p.role==='마피아'&&gang(r).length>1)
  check(r.v[p.id]===q.id,'먼저 대상을 골라 주세요')
  r.signals??={}
  const previous=r.signals[p.id]
  check(!previous||now()-previous.at>=2000,'추천은 2초에 한 번 보낼 수 있어요')
  r.signals[p.id]={target:q.id,at:now()}
  return
 }
 check(b.op==='play')
 // Each player has one replaceable action, resolved after all required confirmations.
 if(r.signals?.[p.id]&&r.v[p.id]!==q.id)r.signals[p.id].target=null
 r.v[p.id]=q.id
}
function privateNight(r,p){
 const data={locked:!!r.locks[p.id],selected:r.v[p.id]||null}
 if(p.role==='마피아'){
  const team=gang(r)
  data.votes=team.map(q=>({from:q.id,target:r.v[q.id]||null,locked:!!r.locks[q.id]}))
  data.pings=team.flatMap(q=>{
   const ping=r.signals?.[q.id]
   if(!ping||ping.target!==r.v[q.id])return []
   return [{from:q.id,target:ping.target,at:ping.at}]
  }).sort((a,b)=>b.at-a.at)
 }
 return data
}
function verdict(r,lines){
 const m=gang(r).length
 if(m&&2*m<live(r).length)return false
 done(r,(m?'마피아':'시민 팀')+' 승리',r.ps.filter(p=>(p.role==='마피아')===!!m))
 announce(r,[...lines,m?'mob':'town'])
 return true
}
function tally(v){let c={};for(let x of v)c[x]=(c[x]||0)+1;return keys(c).filter(k=>c[k]===Math.max(...Object.values(c)))}
function vault(r,i){Object.assign(r.d,{level:i,cash:[100,300,700,1500,3000,10000][i],risk:[5,10,20,35,50,75][i]});phase(r,'vault',10)}
function debate(r,lines=[]){r.defer=false;r.tie=null;phase(r,'talk',0);if(r.game==='mafia')announce(r,[...lines,'talk'])}
function advance(r){
 let d=r.d,v=r.v,find=x=>r.ps.find(p=>p.id===x),liar=r.game==='liar'
 switch(r.phase){
 case 'lobby':case 'result':return
 case 'recap':return d.step<d.total?nextQuestion(r):score(r)
 case 'count':return phase(r,'sync',12)
 case 'quip':{
 r.authors={};d.cards=shuffle(keys(v)).map(x=>{let key=id().slice(0,8);r.authors[key]=x;return {key,text:v[x]}})
 if(d.cards.length<2){r.log.unshift('답변 부족 · 투표 생략');d.recap=['답변이 두 개 미만이라 쉬어 가요'];return phase(r,'recap',4)}
 return phase(r,'judge',20)
 }
 case 'judge':case 'mind':case 'pick':case 'taste':case 'shoe':case 'sync':return settle(r)
 case 'ready':
 if(rounds[r.game])return nextQuestion(r)
 switch(r.game){
 case 'vault':return vault(r,0)
 case 'memory':return phase(r,'show',4)
 case 'bomb':d.holder=pick(r.ps).id;return phase(r,'bomb',rand(12,27))
 case 'react':return phase(r,'wait',rand(1500,5501)/1000)
 default:return phase(r,r.game,{minor:25,clock:17,tap:10,color:15,slash:18,tower:18,fizz:15,balance:15}[r.game])
 }
 case 'show':return phase(r,'memory',15)
 case 'wait':phase(r,'react',5);r.ps.forEach(p=>{if(p.dead)r.v[p.id]=true});return
 case 'role':return liar?phase(r,'hint',0):night(r)
 case 'hint':return ++d.turn<d.order.length?phase(r,'hint',0):debate(r)
 case 'talk':r.tie=null;phase(r,'vote',0);if(!liar)announce(r,['vote']);return
 case 'vote':{
 let top=tally(Object.values(v))
 r.log.unshift('득표 · '+(live(r).map(p=>[p,Object.values(v).filter(x=>x===p.id).length]).filter(x=>x[1]).map(([p,n])=>p.name+' '+n+'표').join(', ')||'투표 없음'))
 if(top.length>1&&!r.tie){r.tie=top;phase(r,'vote',0);if(!liar)announce(r,['tie']);return}
 let x=top.length===1&&find(top[0]);r.tie=null
 if(liar)return x?.role==='라이어'?phase(r,'guess',0):done(r,'라이어가 살아남았어요',r.ps.filter(p=>p.role==='라이어'))
 if(x)x.dead=true
 r.log.unshift(x?(r.ps.indexOf(x)+1)+'번 '+x.name+' 추방':'추방 없음')
 const lines=x?['tally',numbered(r,x),'ban']:['noBan']
 if(!verdict(r,lines))night(r,lines)
 return
 }
 case 'guess':{let yes=Object.values(v)[0]===r.word;return done(r,yes?'정답! 라이어 역전승':'시민 승리',r.ps.filter(p=>(p.role==='라이어')===yes))}
 case 'vault':{
 for(let p of r.ps)if(!p.bank&&v[p.id]!=='go'){p.bank=true;p.score=d.cash}
 if(r.ps.every(p=>p.bank))return score(r)
 if(rand(100)<d.risk){r.log.unshift((d.level+1)+'단계 폭발!');return score(r)}
 if(d.level===5){for(let p of r.ps)if(!p.bank)p.score=20000;return score(r)}
 return vault(r,d.level+1)
 }
 case 'minor':{
 let groups=[0,1].map(i=>r.ps.filter(p=>v[p.id]===i));groups.forEach((a,i)=>r.log.push(d.pair[i]+' · '+(a.map(p=>p.name).join(', ')||'없음')))
 groups.sort((a,b)=>a.length-b.length);return groups[0].length&&groups[0].length!==groups[1].length?done(r,'소수파 승리',groups[0]):done(r,'무승부')
 }
 case 'bomb':return done(r,find(d.holder).name+'에게서 펑!',r.ps.filter(p=>p.id!==d.holder))
 case 'clock':case 'react':
 for(let p of r.ps){let x=v[p.id];p.score=typeof x==='number'?-Math.abs(x-(d.goal||0)*1000):-Infinity;p.note=typeof x==='number'?x+' ms':'실격'}
 return score(r)
 case 'balance':case 'fizz':case 'tap':case 'slash':case 'tower':case 'color':
 return phase(r,'closing',0.5)
 case 'memory':case 'closing':return score(r)
 default:throw Error('unknown phase '+r.phase)
 }
}
function act(r,p,b){
 let s=r.phase,x=b.x,d=r.d,a=live(r),host=r.host===p.id
 if(b.seq!==r.seq&&b.op!=='leave'){
 // Delayed samples may enter only the immediate 500 ms scoring window.
 if(s==='closing'&&b.seq===r.seq-1&&b.op==='play')s=r.game
 else return
 }
 if(b.op==='remove'){check(host&&s==='lobby'&&r.ps.some(q=>q.id===x&&now()-q.seen>=12000));r.ps=r.ps.filter(q=>q.id!==x);return}
 if(b.op==='stop'){check(host);return lobby(r)}
 if(b.op==='leave'){
 if(!p.watch&&!['lobby','result'].includes(s)){
 p.away=true;p.seen=0
 if(host)r.host=r.ps.find(q=>q!==p&&!q.away)?.id||p.id
 return
 }
 r.ps=r.ps.filter(q=>q!==p);r.watch=r.watch.filter(q=>q!==p)
 if(host)r.host=r.ps[0]?.id
 if(!r.ps.length)rooms.delete(r.code);return}
 check(!p.watch)
 if(b.op==='pair'){
 check(host&&s==='lobby'&&duo.includes(r.game)&&Array.isArray(x)&&x.length===2&&x[0]!==x[1]&&x.every(i=>r.ps.some(y=>y.id===i)))
 let [i,j]=x,order=pairsOf(r).flat(),idx=order.indexOf(i),slot=idx^1
 if(slot>=order.length){order.splice(idx,1);order.unshift(i);slot=1}
 let k=order.indexOf(j);[order[k],order[slot]]=[order[slot],order[k]]
 r.ps=order.map(key=>r.ps.find(z=>z.id===key));r.links={}
 return
 }
 if(b.op==='spoken'){check(host&&r.speaking);r.speaking=false;return}
 check(!r.speaking,'사회자 안내가 끝날 때까지 기다려 주세요')
 if(b.op==='start'){check(host&&['result','lobby'].includes(s));return start(r)}
 if(b.op==='set'){check(host&&s==='lobby'&&Object.hasOwn(games,b.game)&&(b.cat===''||Object.hasOwn(words,b.cat)));Object.assign(r,{game:b.game,time:0,cat:b.cat});return}
 if(b.op==='skip'){
 check(host&&['talk','recap'].includes(s))
 
 return advance(r)}
 if(b.op==='defer'){
 check(host&&s==='vote'&&!r.defer)
 r.tie=null;r.defer=true;phase(r,'talk',0);if(r.game==='mafia')announce(r,['defer']);return
 }
 if(s==='night')return nightAction(r,p,b)
 check(b.op==='play')
 check(!p.dead&&!Object.hasOwn(r.v,p.id))
 let q=a.find(y=>y.id===x)
 switch(s){
 case 'role':x=true;break
 case 'taste':check([0,1].includes(x));break
 case 'shoe':check(d.teams.find(t=>t.includes(p.id)).includes(x));break
 case 'sync':check(Number.isInteger(x)&&x>=0&&x<=12000);break
 case 'pick':check(q);break
 case 'quip':case 'mind':check(typeof x==='string'&&x.trim()&&x.length<=(s==='quip'?65:16),'답변을 확인해 주세요');x=x.trim();break
 case 'judge':check(d.cards.some(c=>c.key===x)&&r.authors[x]!==p.id);break
 case 'hint':check(d.order[d.turn]===p.id);return advance(r)
 case 'vote':check(q&&q!==p&&(!r.tie||r.tie.includes(x)));break
 case 'guess':check(p.role==='라이어'&&typeof x==='string');x=x.replace(/\s/g,'');break
 case 'minor':check([0,1].includes(x));break
 case 'vault':check(!p.bank&&['go','save'].includes(x));break
 case 'bomb':check(d.holder===p.id&&q&&q!==p&&x!==d.prev);d.prev=p.id;d.holder=x;r.seq++;return
 case 'memory':check(Array.isArray(x)&&x.length===r.tiles.length);p.score=[...new Set(x)].filter(t=>r.tiles.includes(t)).length;break
 case 'balance':case 'fizz':{
 check(Array.isArray(x)&&x.length<=15&&x.every(z=>Number.isInteger(z)&&z>=-1&&z<=(s==='balance'?2:1)))
 if(x.length>p.answered){
 p.answered=x.length
 p.score=x.reduce((a,z,i)=>a+(s==='balance'?Number(z===d.track[i]):z===1?(d.track[i]?2:-2):0),0)
 }
 return
 }
 case 'color':case 'slash':case 'tower':{
 let max=s==='color'?100:150
 check(Array.isArray(x)&&x.length<=max&&x.every(y=>Number.isInteger(y)&&y>=0&&y<(s==='tower'?2:4)))
 if(x.length>p.answered){p.answered=x.length;p.score=actionScore(s,d,x)}return
 }
 case 'tap':check(Number.isInteger(x)&&x>=0&&x<=500);p.score=Math.max(p.score,x);return
 case 'wait':p.dead=true;return
 case 'clock':case 'react':check(Number.isInteger(x)&&x>=0&&x<=17000);break
 default:check(false)
 }
 r.v[p.id]=x
 if(s!=='night'&&a.filter(y=>!y.bank).every(y=>Object.hasOwn(r.v,y.id)||s==='guess'&&y.role!=='라이어'))advance(r)
}
function view(r,p){
 let s=r.phase,over=s==='result',d={...r.d}
 if(s==='night'){
  d.turnRole=r.turn
  if(!p.watch&&!p.dead&&p.role===r.turn&&!r.speaking)d.night=privateNight(r,p)
 }
 if(r.cue){d.cue=r.cue;d.cueName=r.cueName;d.speaking=!!r.speaking}
 if(s==='role')d.checked=keys(r.v).length
 if(s==='show')d.tiles=r.tiles
 if(s==='memory')d.count=r.tiles.length
 if(!over&&s!=='lobby'&&r.game==='liar'&&p.role==='시민')d.word=r.word
 if(s==='judge')d.cards=d.cards.map(c=>({...c,mine:r.authors[c.key]===p.id}))
 if(s==='lobby'&&duo.includes(r.game))d.teams=pairsOf(r)
 
 if(s==='vote')d.count=keys(r.v).length
 if(s==='vote')d.canDefer=!r.defer
 return {code:r.code,host:r.host,me:p.id,watch:!!p.watch,watchers:r.watch.filter(w=>now()-w.seen<15000).length,
 game:r.game,cat:r.cat,time:r.time,round:r.round,seq:r.seq,s,d,day:r.day,log:r.log,tie:s==='vote'?r.tie:null,
 left:['bomb','wait'].includes(s)||!r.end?null:Math.max(0,r.end-now()),submitted:Object.hasOwn(r.v,p.id),answered:p.answered||0,
 ps:r.ps.map(q=>({id:q.id,name:q.name,star:q.star,dead:q.dead,bank:q.bank,won:q.won,online:now()-q.seen<12000,score:q.score,
 role:over||q===p||p.role==='마피아'&&q.role==='마피아'?q.role:'',note:q===p||over?q.note:''}))}
}
function api(b){
 let r=rooms.get(b.code)
 if(b.op==='create'||b.op==='join'){
 let name=String(b.name||'').trim().slice(0,12);check(name,'닉네임을 입력하세요')
 if(b.op==='create'){
 check(Object.hasOwn(games,b.game));let code;do{code=String(rand(10000,100000))}while(rooms.has(code))
 r={code,ps:[],watch:[],links:{},game:b.game,time:0,cat:'',seq:0,round:0,bags:{},last:{},log:[]};lobby(r);rooms.set(code,r)
 }
 let watch=b.op==='join'&&b.watch===true
 check(r,'방 번호를 확인하세요')
 if(!watch){check(r.phase==='lobby','진행 중이에요. 관전으로 입장할 수 있어요');check(r.ps.length<12,'방이 가득 찼어요');check(!r.ps.some(p=>p.name===name),'이미 사용 중인 이름이에요')}
 else check(r.watch.length<24,'관전 인원이 가득 찼어요')
 let p={id:id().slice(0,8),token:id(),name,watch,star:0,seen:now(),score:0}
 if(watch)r.watch.push(p);else{r.host??=p.id;r.ps.push(p)}
 return {token:p.token,code:r.code}
 }
 let p=r&&players(r).find(p=>p.token===b.token);if(!p)return {expired:true}
 p.seen=now();p.away=false
 if(r.end&&now()>=r.end)advance(r)
 if(b.op!=='get')act(r,p,b)
 return view(r,p)
}
function tick(){for(let r of rooms.values()){
 let online=r.ps.filter(p=>now()-p.seen<30000)
 if(online.length&&!online.some(p=>p.id===r.host))r.host=online[0].id
 r.watch=r.watch.filter(p=>now()-p.seen<300000)
 if(!r.ps.some(p=>now()-p.seen<300000)){rooms.delete(r.code);continue}
 if(r.phase==='result'&&!['mafia','liar'].includes(r.game)&&now()-r.finishedAt>=300000)lobby(r)
 if(r.end&&now()>=r.end){try{advance(r)}catch(e){console.error(r.game,r.phase,e.message);lobby(r)}}
}}

window.partyLink=(()=>{
 let host=null,channel,client,pending,serial=0,owner=false,ended=false
 const rpc=new Map(),service='partypop24-'+Array.from(location.host+location.pathname).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36)+'-'
 let snapshotTime=0
 const freeze=()=>{try{
 let room=rooms.values().next().value
 if(room&&owner){
 if(room.phase==='result')sessionStorage.removeItem('popHost')
 else sessionStorage.popHost=JSON.stringify({...room,signals:undefined})
 }
 }catch{}}
 const message='방 번호나 방장 연결을 확인하세요. 다른 와이파이나 모바일 데이터로도 시도해 보세요.'
 function peerOpen(label){
 return new Promise((resolve,reject)=>{
 let peer=label?new Peer(label,{secure:true}):new Peer({secure:true})
 let t=setTimeout(()=>fail(Error('연결 서버에 닿지 않아요. 인터넷 상태를 확인해 주세요.')),13000)
 function fail(e){clearTimeout(t);peer.destroy();reject(e)}
 peer.once('open',()=>{clearTimeout(t);peer.off('error',fail);peer.on('error',()=>{});resolve(peer)})
 peer.on('error',fail)
 peer.on('disconnected',()=>{if(!peer.destroyed)setTimeout(()=>{try{peer.reconnect()}catch{}},1300)})
 })
 }
 function execute(b){
 let r=api(b)
 if(b.op!=='get'||Date.now()-snapshotTime>1500){freeze();snapshotTime=Date.now()}
 return JSON.parse(JSON.stringify(r))
 }
 async function serveRoom(code){
 host=await peerOpen(service+code)
 owner=true;freeze()
 host.on('connection',c=>{
 c.on('data',raw=>{
 if(typeof raw!=='string'||raw.length>4500)return
 let m
 try{
 m=JSON.parse(raw);let b=m.body
 if(b.code!==code||b.op==='create')return
 c.send(JSON.stringify({n:m.n,data:execute(b)}))
 }catch(e){if(m)c.send(JSON.stringify({n:m.n,error:e.message}))}
 })
 })
 }
 async function connect(code){
 if(!client||client.destroyed)client=await peerOpen()
 let c=client.connect(service+code,{reliable:true,serialization:'json'})
 await new Promise((resolve,reject)=>{
 let t=setTimeout(fail,13000)
 function fail(){clearTimeout(t);c.close();reject(Error(message))}
 c.on('open',()=>{clearTimeout(t);resolve()})
 c.on('error',fail)
 c.on('data',m=>{
 try{let {n,error,data,closed}=JSON.parse(m);if(closed){ended=true;return}rpc.get(n)?.(error,data)}catch{}
 })
 })
 channel=c
 }
 setInterval(()=>{if(owner){tick();if(rooms.values().next().value?.phase==='result'&&sessionStorage.popHost)sessionStorage.removeItem('popHost')}},60)
 window.addEventListener('pagehide',()=>{freeze();host?.destroy();client?.destroy()})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 async function request(b){
 if(ended)return {expired:true}
 if(b.op==='create'){
 const created=api(b)
 try{await serveRoom(created.code);return created}catch(e){rooms.delete(created.code);throw Error('방 생성 실패 · 연결 서버를 확인한 뒤 다시 시도하세요')}
 }
 if(sessionStorage.popHost&&!owner&&b.op!=='join'){
 let saved=JSON.parse(sessionStorage.popHost)
 if(saved.code===b.code&&saved.ps.some(p=>p.token===b.token)){
 rooms.set(b.code,saved);await serveRoom(b.code)
 }
 }
 if(owner){
 if(b.op==='leave'){
 for(let cs of Object.values(host.connections))for(let c of cs)if(c.open)c.send(JSON.stringify({closed:true}))
 rooms.delete(b.code);sessionStorage.removeItem('popHost');owner=false
 await new Promise(resolve=>setTimeout(resolve,120))
 host?.destroy();return {s:'lobby'}
 }
 return execute(b)
 }
 if(!channel?.open||channel.peer!==service+b.code){
 if(!pending)pending=connect(b.code).finally(()=>pending=null)
 await pending
 }
 return new Promise((resolve,reject)=>{
 let n=++serial,t=setTimeout(()=>{channel?.close();rpc.delete(n);reject(Error(message))},6000)
 rpc.set(n,(error,data)=>{clearTimeout(t);rpc.delete(n);if(error)reject(Error(error));else resolve(data)})
 channel.send(JSON.stringify({n,body:b}))
 })
 }
 return {request,isHost:()=>owner}
})()

})()