const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog'),statusEl=$('#status')
let session=JSON.parse(sessionStorage.popRoom||'null'),state,timer,busy=false,local={},filter='전체',choosing=false,epoch=0
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(t,f,c='',disabled=false)=>`<button type="button" class="${c}" onclick="${f}" ${disabled?'disabled':''}>${t}</button>`
function warn(t){let a=modal.open&&$('#err')?$('#err'):$('aside');a.textContent=t;a.hidden=false;clearTimeout(timer);timer=setTimeout(()=>a.hidden=true,3000)}
const baseURL=new URL('./',location.href).href
async function call(data){
 if(window.partyLink)return window.partyLink.request({...session,seq:state?.seq,...data})
 let res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...session,seq:state?.seq,...data}),signal:AbortSignal.timeout(6000)})
 let j=await res.json();if(j.error)throw Error(j.error);return j
}
function art(i){
 let bg=['#d1baff','#96b7ff','#ffad93','#ffdb69','#9ee0cc','#ffbcd6','#acdaff','#cdbeff','#ff947e','#d4ed87','#a5eadb','#ffd695','#ffaccc','#aeabfc','#ffa28f','#c5f68e','#80caff','#ffe47e','#9af1ff','#b5a6ff'][i]
 let icon=[
 '<path fill="#fbf7eb" d="M54 75Q56 33 104 38T152 75L164 122L145 111Q127 139 104 114Q83 138 66 112L44 122Z"/><path fill="#28243d" d="M64 67Q102 74 142 62Q142 99 105 86Q69 104 64 67"/>',
 '<circle cx="104" cy="86" r="46" fill="#39374b"/><path fill="#fff" d="M65 74L96 82Q84 108 65 74M141 74L111 82Q123 108 141 74"/><path fill="#292439" d="M44 63L62 53L79 21L104 29L130 23L144 53L164 63Z"/><path stroke="#fa799b" stroke-width="8" d="M69 49H138"/><path fill="#ff759c" d="M85 120L103 128L123 120V138L103 132L85 138Z"/>',
 '<circle cx="86" cy="61" r="40" fill="#fff"/><circle cx="86" cy="61" r="29" fill="#fa586b"/><path fill="#fff6d9" d="M92 125L63 98Q58 83 76 87L87 93L76 57Q75 42 89 48L104 75Q113 65 121 75Q131 66 140 79Q160 76 155 107L146 130Z"/>',
 '<rect x="51" y="39" width="107" height="91" rx="16" fill="#75baae"/><rect x="62" y="50" width="82" height="68" rx="11" fill="#c1f3d2"/><circle cx="103" cy="84" r="23" fill="#ffc346"/><path d="M103 69V99M88 84H118"/><circle cx="147" cy="40" r="21" fill="#ffdb56"/><path d="M147 30V50"/>',
 '<g fill="#fffbeb"><rect x="57" y="32" width="43" height="43" rx="10"/><rect x="107" y="32" width="43" height="43" rx="10" fill="#ae8afa"/><rect x="57" y="82" width="43" height="43" rx="10" fill="#ffae86"/><rect x="107" y="82" width="43" height="43" rx="10"/></g><path d="M69 53L77 62L91 45" fill="none"/>',
 '<path fill="#fffcdf" d="M48 40H134V100H79L58 117V100H48Z"/><path fill="#967bff" d="M97 65H162V116H151V131L132 116H97Z"/><path d="M69 60V70M85 60V70M113 88H144"/>',
 '<path d="M104 25V50M92 22H116M133 52L145 40" stroke-width="10"/><circle cx="104" cy="86" r="48" fill="#ff887d"/><circle cx="104" cy="86" r="37" fill="#fffde9"/><path d="M104 60V86L124 96"/>',
 '<circle cx="103" cy="61" r="37" fill="#ff7878"/><circle cx="80" cy="96" r="36" fill="#ffdc56"/><circle cx="128" cy="96" r="36" fill="#62bfea"/>',
 '<circle cx="100" cy="89" r="45" fill="#35324a"/><path fill="none" d="M111 45Q115 12 144 34"/><path fill="#ffed6c" d="M134 32L145 28L150 10L157 27L174 30L160 40L160 54L147 43L134 49Z"/>',
 '<path fill="#ffdc45" d="M100 19L55 91H98L87 137L157 59H116L139 19Z"/>'][i]
 if(i>=10)icon='<text x="105" y="109" font-size="82" stroke="none" fill="#252139" text-anchor="middle">'+['🍉','🧱','💞','👟','💓','🎙️','🧠','🏅','🥤','🌠'][i-10]+'</text>'
 return `<div class="art" style="--bg:${bg}"><svg viewBox="0 0 210 150" fill="none" stroke="#201f30" stroke-linejoin="round" stroke-linecap="round" stroke-width="4"><g transform="rotate(${i%2?6:-6} 105 75)"><ellipse cx="104" cy="133" rx="56" ry="5" fill="#201f30" opacity=".13" stroke="none"/>${icon}${[0,7,8].includes(i)?`<path stroke="white" stroke-width="6" d="M90 77v6M114 77v6"/>`:''}<path d="M29 85v16M21 93h16M180 63v10M175 68h10"/><path fill="white" d="M163 101L168 111L178 116L168 120L163 131L159 120L149 116L159 111Z"/></g></svg><small>${Object.values(games)[i][2]}–12명</small></div>`
}
const order=['quip','taste','slash','mafia','fizz','shoe','tower','liar','balance','pick','mind','sync','tap','bomb','color','memory','react','minor','vault','clock']
function home(){
 main.className=''
 main.innerHTML=`${!choosing&&sessionStorage.resumeRoom?btn('이전 게임 복귀','resume()','primary wide'):''}<div class="hero box"><div><h1>${choosing?'다음 게임은?':'오늘 뭐 할까?'}</h1><p>${choosing?'현재 멤버와 함께할 게임을 골라요.':'친구와 한 판, 짝꿍과 한 팀. 20가지 게임을 골라 보세요.'}</p></div>${choosing?btn('대기실 복귀','choosing=false;render()'):`<form id="join"><input name="code" inputmode="numeric" placeholder="방 코드 5자리" pattern="[0-9]{5}" maxlength="5" required><button class="primary">참여·관전 ↗</button></form>`}</div><div class="filters">${['전체','예능','커플·짝꿍','모션','심리전','피지컬','운','두뇌','감각','순발력'].map(t=>btn(t,`filter='${t}';home()`,filter===t?'dark':'')).join('')}</div><div class="grid">${order.map(k=>[k,games[k],Object.keys(games).indexOf(k)]).map(([k,[name,cat,min,desc],i])=>filter==='전체'||cat===filter?`<button class="card" onclick="choose('${k}')">${art(i)}<div class="desc"><small>${cat}</small><div class="row"><b>${name}</b><span>↗</span></div><p>${desc}</p></div></button>`:'').join('')}</div>`
 if(window.partyLink&& !choosing)$('.hero p').textContent='20가지 게임 · 방장 화면을 켜 두세요. 방을 닫으면 기록이 사라져요.'
 if(!choosing)$('#join').onsubmit=e=>{e.preventDefault();enter('',e.target.elements.code.value)}
}
function choose(k){if(!choosing)return enter(k);choosing=false;send('set',null,{game:k,time:state.time,cat:state.cat})}
function enter(game,code){
 modal.innerHTML=`<form><h2>${game?games[game][0]:'방 '+esc(code)}</h2><p>${game?games[game][4]:'친구들에게 보여줄 이름을 정하세요.'}</p><input name="nick" required maxlength="12" placeholder="닉네임" value="${esc('')}">${game?'':'<label class="check"><input type="checkbox" name="watch"> 관전으로 입장 · TV / 친구</label>'}<div id="err"></div><button class="primary">${game?'방 만들기':'참여하기'}</button>${btn('취소','modal.close()')}</form>`
 modal.showModal();modal.querySelector('form').onsubmit=async e=>{
 e.preventDefault();let name=e.target.elements.nick.value;$('#err').textContent='연결 중…';e.target.querySelector('button').disabled=true
 try{session=await call({op:game?'create':'join',game,code,name,watch:!!e.target.elements.watch?.checked});sessionStorage.popRoom=JSON.stringify(session);modal.close();main.innerHTML='<div class="box">방에 연결 중…</div>';armBack();poll()}catch(e){warn(e.message)}finally{modal.querySelector('button').disabled=false}
 }
}
let offline=false,armed=false,fetching=false,serial=0,current=0,exitPending=false,previousBeat,until=0,lastKey
function armBack(){
 if(armed)return
 armed=true
 if(!history.state?.party){history.replaceState(null,'',location.pathname);history.pushState({party:1},'',location.pathname)}
}
function leavePrompt(){
 if(!session)return
 if(modal.open)return modal.close()
 if(choosing){choosing=false;return render()}
 if(offline&&!window.partyLink?.isHost()){modal.innerHTML='<h2>연결이 끊겼어요</h2>'+btn('재연결 기다리기','modal.close()','primary')+btn('메인으로 나가기','reset()');return modal.showModal()}
 let serverHost=window.partyLink?.isHost()
 let active=state&&!['lobby','result'].includes(state.s)&&!state.watch
 let host=state?.host===state?.me
 modal.innerHTML=`<h2>${serverHost?'모두의 방을 닫을까요?':active?'게임에서 나갈까요?':'방에서 나갈까요?'}</h2><p>${serverHost?'방장이 나가면 친구들의 게임도 종료돼요.':active?'다른 친구들은 계속 플레이해요. 이 탭에서 돌아올 수 있어요.':'이 방의 내 참가 기록은 복구되지 않아요.'}</p>${btn('계속하기','modal.close()','primary')}${btn(serverHost?'방 닫기':active?'잠시 나가기':'방 나가기',"exitRoom()")}${active&&host?btn('모두 대기실로 이동',"modal.close();send('stop')",'dark'):''}<div id="err"></div>`
 modal.showModal()
}
function exitRoom(){if(offline&&!window.partyLink?.isHost())return reset();exitPending=true;if(!busy)send('leave')}
window.addEventListener('popstate',()=>{
 if(!session)return
 history.pushState({party:1},'',location.pathname)
 leavePrompt()
})
window.addEventListener('beforeunload',e=>{
 if(session){e.preventDefault();e.returnValue=true}
})
function reset(park=false){
 if(window.partyLink?.isHost())sessionStorage.removeItem('popHost')
 if(park)sessionStorage.resumeRoom=JSON.stringify(session)
 session=null;state=null;epoch++;sessionStorage.removeItem('popRoom');sessionStorage.removeItem('finishedRoom');sessionStorage.removeItem('gameInput');history.replaceState(null,'',location.pathname);location.reload()
}
function resume(){
 session=JSON.parse(sessionStorage.resumeRoom);sessionStorage.removeItem('resumeRoom')
 sessionStorage.popRoom=JSON.stringify(session);armBack();poll()
}
function update(j,idx){
 if(!session||exitPending||idx<current||state&&j.seq<state.seq)return
 current=idx;offline=false
 if(window.partyLink?.isHost()){
 if(j.s==='result')sessionStorage.finishedRoom=j.code
 else sessionStorage.removeItem('finishedRoom')
 }
 if(j.expired)return reset()
 if(state?.game!==j.game){modeSet('swipe');origin=null}
 let changed=!state||j.seq!==state.seq
 if(changed){
 if(['lobby','result','closing'].includes(j.s))sessionStorage.removeItem('gameInput')
 local={n:0,arr:[],begin:performance.now(),draft:'',index:0,points:0}
 if(streams.includes(j.s)){
 let me=j.ps.find(p=>p.id===j.me)
 local.n=me?.score||0
 if(j.s!=='tap'&&!j.watch){
 let saved=JSON.parse(sessionStorage.gameInput||'null')
 if(saved?.key===j.code+'-'+j.seq){
 local.arr=saved.arr
 if(motion.includes(j.s))calcMoves(j)
 }
 }
 }
 if(['result','ready','role','lobby'].includes(j.s)&&modal.open)modal.close()
 }
 until=performance.now()+(j.left||0)
 let key=JSON.stringify({...j,d:j.s==='vote'?{...j.d,count:0}:j.s==='night'?{...j.d,night:j.d.night?.locked??null}:j.d,submitted:j.s==='night'?false:j.submitted,left:0,answered:0,ps:j.ps.map(p=>({...p,score:streams.includes(j.s)?0:p.score}))})
 let repaint=changed||key!==lastKey;lastKey=key
 const revealResult=j.s==='result'&&!j.d.speaking&&(changed||state?.d.speaking)
 if(j.s==='role'&&j.submitted&&!state?.submitted)local.open=false
 state=j
 voiceUpdate()
 statusEl.textContent=(j.watch?'관전 ':'방 ')+j.code+' · '+j.ps.length+'명'
 if(choosing&&j.host!==j.me)choosing=false
 if(!choosing&&repaint)render()
 else if(j.s==='night')drawNight()
 if(j.s==='vote'&&$('#votes'))$('#votes').textContent=j.d.count
 if(streams.includes(j.s)&&!choosing)liveBars()
 ticker()
 if(revealResult){fx('result');burst($('main h2'),42)}
 if(changed){
 window.scrollTo(0,0)

 if(['tap','color','react','clock','sync','slash','tower'].includes(j.s))fx('start')
 else if(j.s==='bomb'&&j.d.holder===j.me)fx('bad')
 }
}
function ticker(){
 if(!state||state.left===null)return

 if(sensorGames.includes(state.s)&&!state.watch)beatFrame()
 let t=Math.ceil(Math.max(0,until-performance.now())/1000),time=$('#time')
 if(time)time.textContent=t+'초'
 let count=$('#count')
 if(count&&count.textContent!==String(t)){count.textContent=String(t);count.animate?.([{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:400})}
 if(t>0&&t<=3&&time&&previousBeat!==state.seq+'-'+t){fx('tick');previousBeat=state.seq+'-'+t}
}
setInterval(ticker,100)
async function poll(){
 if(!session||fetching||exitPending)return
 fetching=true
 let idx=++serial
 try{update(await call({op:'get'}),idx)}
 catch{if(current<idx){offline=true;statusEl.textContent='재연결 중…';if(!state)main.innerHTML=btn('연결 취소 · 홈으로','reset()')}}
 finally{fetching=false;setTimeout(poll,state?.s==='night'?180:['ready','wait','count','react','bomb','show','closing',...streams].includes(state?.s)?105:430)}
}
async function send(op,x,opts={}){
 if(busy||!session)return
 busy=true
 let idx=++serial
 try{
 let j=await call({op,x,...opts})
 if(op==='leave')return reset(!j.watch&&!['lobby','result'].includes(j.s))
 update(j,idx)
 }catch(e){warn(e.message);if(op==='leave'){exitPending=false;offline=true;poll()}}
 finally{
  busy=false
  if(exitPending&&op!=='leave')send('leave')
  else if(state?.s==='night'&&local.pendingTarget){
   const target=local.pendingTarget;delete local.pendingTarget
   if(local.open)chooseAtNight(target)
  }
 }
}
const play=x=>send('play',x)
let uploading=false
async function flush(){
 if(!state||uploading||!streams.includes(state.s)||state.watch||!session)return
 let p=state.ps.find(p=>p.id===state.me),x=state.s==='tap'?local.n:local.arr
 if(typeof x==='number'?x<=p.score:x.length<=state.answered)return
 uploading=true
 let idx=++serial
 try{update(await call({op:'play',x}),idx)}catch{}finally{uploading=false}
}
setInterval(flush,85)
function saveInput(){try{sessionStorage.gameInput=JSON.stringify({key:state.code+'-'+state.seq,arr:local.arr})}catch{}}
function hit(){
 if(state.s!=='tap'||local.n>=500||performance.now()>until)return
 local.n++;$('#hit').textContent=local.n;fx('tap')
 $('#hit').animate?.([{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:110})
 if(local.n%20===0)burst($('#hit'),8)
}
function color(i){
 let q=state.d.quiz[local.arr.length];if(!q||performance.now()>until)return
 fx(q[q[2]]===i?'ok':'bad');local.arr.push(i);saveInput();render()
}
function calcMoves(j){
 local.index=0;local.points=0
 for(let z of local.arr){
 if(j.d.path[local.index]===z){local.index++;local.points+=j.s==='slash'?2:1+(local.index%6===0?3:0)}
 else local.points--
 }
}
function moveDir(i){
 if(!state||state.watch||!motion.includes(state.s)||modal.open||document.hidden||performance.now()-lastMove<115||performance.now()>until||local.arr.length>=150)return
 if(state.s==='tower'&&i>1)return
 lastMove=performance.now()
 let good=state.d.path[local.index]===i
 local.arr.push(i);saveInput();calcMoves(state);fx(good?'ok':'bad')
 let el=$('#stage')
 if(!el)return
 el.innerHTML=motionArt()
 if(good){burst(el,local.index%6?6:15)}
 el.animate?.(good?[{transform:'translateY(-9px)'},{transform:'none'}]:[{transform:'translateX(9px)'},{transform:'translateX(-9px)'},{transform:'none'}],{duration:180})
}
function motionArt(){
 let a=['←','→','↑','↓'],k=local.index,path=state.d.path,tower=state.s==='tower'
 return `<b>${local.points}점 · ${k}개 성공</b>${tower?`<div class="stack">${path.slice(k,k+6-k%6).map((x,i)=>`<div style="--i:${i}">${a[x]}</div>`).join('')}</div>`:`<div class="fruit">${['🍉','🍊','🍏','🍋','🍑','🥝'][k%6]}<b>${a[path[k]]}</b></div>`}<small>다음　${a[path[k+1]]}　${a[path[k+2]]}　${a[path[k+3]]}</small>`
}
function liveBars(){
 let el=$('#bars');if(!el)return
 let ps=[...state.ps].sort((x,y)=>y.score-x.score),max=Math.max(10,ps[0].score)
 if(el.children.length!==ps.length)el.innerHTML=ps.map(p=>`<div id="r${p.id}"><b>${esc(p.name)}</b><span><i></i></span><b></b></div>`).join('')
 ps.forEach((p,i)=>{
 let row=$('#r'+p.id)
 if(!row)return
 row.style.order=i;row.querySelector('i').style.width=Math.max(1,p.score/max*100)+'%';row.lastChild.textContent=p.score
 })
}
function invite(){
 let url=baseURL+'?room='+state.code
 if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>warn('초대 링크를 복사했어요')).catch(()=>prompt('초대 링크',url))
 else prompt('초대 링크를 복사하세요',url)
}
function tiles(shown,selected=[]){return `<div class="tiles">${Array.from({length:16},(_,i)=>btn('',`tile(${i})`,(shown||selected).includes(i)?'on':'',!!shown)).join('')}</div>`}
function tile(i){let a=local.arr;if(a.includes(i))a.splice(a.indexOf(i),1);else if(a.length<state.d.count)a.push(i);render()}
function nightPanel(mine,live){
 const data=state.d.night
 if(!data)return '<h2>☾ '+state.d.turnRole+' 차례</h2><p>눈을 감고 사회자의 안내를 기다려 주세요.</p>'
 if(data.locked&&mine.role==='마피아')return '<h2>지목 확정</h2>동료가 확정할 때까지 기다려 주세요.'
 if(!local.open)return '<h2>☾ '+mine.role+' 차례</h2>'+btn('내 밤 화면 열기','reveal()','primary wide')
 if(data.locked&&mine.role==='경찰')return '<h2>나만 보는 조사 결과</h2><div class="secret">'+esc(mine.note)+'</div>'+btn('결과 확인 · 눈 감기',`send('read')`,'primary wide')

 const team=state.d.night?.votes,crew=team?.length>1,role=mine.role
 const hint=({경찰:'조사할 사람을 골라요. 결과는 나에게만 보여요.',의사:'보호할 사람을 골라요. 본인도 선택할 수 있어요.',마피아:crew?'동료의 표가 바로 보여요. 동률이면 무작위로 정해요.':'오늘 밤 지목할 사람을 고르세요.'})[role]
 const targets=live.filter(p=>role==='의사'||p.id!==mine.id&&!(role==='마피아'&&p.role==='마피아'))
 return `<section class="moon">
 <div class="row"><b>☾ ${state.day}일 밤 · ${role}</b><small>확정 전 변경 가능</small></div>
 <p>${hint}</p>
 ${crew?'<div id="crew"></div>':''}
 <div id="nightStatus" role="status"></div>
 ${crew?'<button type="button" id="recommend" class="primary wide" onclick="recommend()">이 사람 추천!</button>':''}
 <div class="nightGrid">${targets.map(p=>`<button id="pick${p.id}" onclick="chooseAtNight('${p.id}')"><span>${state.ps.indexOf(p)+1}번 ${esc(p.name)}</span><small></small></button>`).join('')}</div>
 <button id="lockTarget" class="primary wide" disabled onclick="send('lock',state.d.night.selected)">선택 확정</button>
 <div class="signal" id="ping" role="status" hidden><span></span><button onclick="followPing()">같이 지목</button><button onclick="hidePing()" aria-label="추천 닫기">×</button></div>
 </section>`
}
function chooseAtNight(target){
 if(state.s!=='night'||!local.open||!state.d.night||state.d.night.locked)return
 if(busy){local.pendingTarget=target;return}
 send('play',target)
}
function recommend(){
 const target=state.d.night?.selected
 if(state.s!=='night'||!local.open||!target||busy)return
 send('signal',target)
}
function hidePing(){
 if(local.ping)local.dismissed=local.ping.at
 drawNight()
}
function followPing(){
 if(state.s==='night'&&local.ping)chooseAtNight(local.ping.target)
}
function drawNight(){
 if(state.s!=='night'||!local.open||!$('#nightStatus'))return
 const data=state.d.night
 if(!data)return
 const mine=state.ps.find(p=>p.id===state.me)
 const name=id=>state.ps.find(p=>p.id===id)?.name||'미정'
 const selected=data.selected
 const label=({경찰:'조사',의사:'보호',마피아:'내 지목'})[mine.role]
 $('#lockTarget').disabled=!selected
 const votes=data.votes||[]
 $('#nightStatus').textContent=label+' · '+(selected?name(selected):'아래에서 선택')
 if($('#crew')){
 const desc=votes.map(v=>`${v.from===state.me?'나':name(v.from)} → ${name(v.target)}${v.locked?" ✓":""}`).join('   /   ')
 if($('#crew').textContent!==desc)$('#crew').textContent=desc
 let own=data.pings.find(v=>v.from===state.me)
 $('#recommend').disabled=!selected
 $('#recommend').textContent=!selected?'대상을 고른 뒤 추천하세요':own?'✓ 추천 보냄 · '+name(selected):name(selected)+' · 이 사람 추천!'
 if(own)$('#recommend').disabled=true
 }
 for(let p of state.ps){
 let el=$('#pick'+p.id);if(!el)continue
 const count=votes.filter(v=>v.target===p.id).length
 el.setAttribute('aria-pressed',String(selected===p.id))
 el.querySelector('small').textContent=(selected===p.id?'✓ ':'')+(count?count+'표':'')
 }
 let ping=data.pings?.find(v=>v.from!==state.me&&v.target!==selected&&v.at>(local.dismissed||0))
 let popup=$('#ping')
 if(ping)popup.querySelector('span').textContent=`${name(ping.from)}의 추천 · ${name(ping.target)}!`
 local.ping=ping
 popup.hidden=!ping||document.hidden
}
function reveal(){local.open=!local.open;render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&local.open)reveal()})
function render(){
 let {s,d,ps,me,game,host,submitted,log,cat,time,day,round,tie}=state,g=games[game],mine=ps.find(p=>p.id===me)||{},admin=host===me,n=ps.length,m=Math.floor((n+1)/4),over=s==='result',lobby=s==='lobby',find=id=>esc(ps.find(p=>p.id===id)?.name||''),live=ps.filter(p=>!p.dead)
 main.className='panel'
 let people=()=>`<div class="wrap">${ps.map(p=>`<div class="chip ${p.dead?'muted':''} ${p.id===me?'on':''}">${p.id===host?'♛ ':''}${game==='mafia'?ps.indexOf(p)+1+'번 ':''}${esc(p.name)}${p.id===me?' (나)':''}${p.dead?' ×':''}${!p.online?' · 오프라인':''}${!p.online&&admin&&lobby?btn('제외',`send('remove','${p.id}')`):''}${p.star?' ★'+p.star:''}${s==='tap'?' · '+p.score:''}</div>`).join('')}</div>`
let settings=(k,arr,val)=>`<select ${admin?'':'disabled'} onchange="send('set',null,{game:state.game,cat:this.value})">${arr.map(a=>`<option value="${a}" ${val===a?'selected':''}>${a||'주제 랜덤'}</option>`).join('')}</select>`
 let social=game==='liar'||game==='mafia'
 let guide=social?'<p>전 단계 시간 제한 없음 · 전원 투표 시 자동 개표</p>':''
 if(game==='mafia')guide+=`<section class="voice"><b>🎙 여성 사회자</b><p>방장 폰 한 대에서만 안내가 나와요. 화면을 켜 두고 미디어 음량을 확인하세요.</p>${admin?btn('여성 사회자 미리 듣기','retryVoice()','dark')+'<div id="nameControls">'+nameControls()+'</div><p id="narratorState" aria-live="polite">'+esc(voiceStatus)+'</p>':''}</section>`
let {watch,watchers}=state,paired=duo.includes(game),odd=paired&&n%2!==0,exit=btn('나가기','leavePrompt()','quiet'),disabled=odd||n<g[2]
 let modeControls=()=>`<p id="mode">${motionText()}</p>${btn(mode==='swipe'?(window.isSecureContext?(game==='fizz'?'움직임 연결':'기울기 연결'):'화면 회전 사용'):'터치만 사용','sensor()','dark','checking'===mode).replace('<button','<button id="sensor"')}<p><small>두 손으로 잡고 작게 움직이세요. 크게 휘두르지 마세요.</small></p>`
 let teams=()=>`<h3>짝꿍 정하기</h3>${d.teams.map(([a,b],i)=>`<div class="team"><b>${i+1}팀　${find(a)}</b> ♥ ${admin?`<select onchange="send('pair',['${a}',this.value])">${!b?'<option>짝 대기</option>':''}${ps.filter(p=>p.id!==a).map(p=>`<option value="${p.id}" ${p.id===b?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`:find(b)||'짝 대기'}</div>`).join('')}`
 if(lobby){
 main.innerHTML=`<div class="box"><div class="row"><b>${watch?'관전 중':'친구에게 방 코드 공유'}</b>${exit}</div><div class="big">${state.code}</div>${btn('초대 링크 복사','invite()')}</div><div class="box"><div class="row"><b>참가 ${n} / 12 · 관전 ${watchers}</b><small>${admin?'내가 방장':find(host)+' 방장'}</small></div>${people()}<hr><h2>${g[0]}</h2><p>${g[4]}</p>${game==='mafia'&&n>=4?`<b>마피아 ${m} · 경찰 1 · 의사 ${n>=5?1:0} · 시민 ${n-m-1-(n>=5?1:0)}</b>`:''}${game==='liar'?settings('cat',['','음식','동물','장소','물건'],cat):''}${guide}${paired?teams():''}${(motion.includes(game)||sensorGames.includes(game))&&!watch?modeControls():''}${admin?btn(n<g[2]?`${g[2]-n}명 더 필요해요`:odd?'짝수 인원으로 맞춰 주세요':'게임 시작',`unlock();send('start')`,'primary wide',disabled)+btn('다른 게임 선택','choosing=true;home()','wide'):`<p>방장이 시작하면 자동으로 넘어가요</p>`}</div>`
 return
 }
if(d.speaking){
 main.innerHTML=`<div class="box"><div class="row"><b>${g[0]} · ${day?day+'일차':'역할 배정'}</b>${exit}</div>${speechPanel()}${over?`<h2>${esc(d.title)}</h2>`:''}${log.slice(0,2).map(l=>`<p>${esc(l)}</p>`).join('')}</div>${people()}`
 return
 }
 if(over){
 let list=arr=>`<div class="rank">${arr.map((p,i)=>`<div class="${p.rank===1?'winner':''}" style="--i:${i}"><b>${p.rank===null?'—':p.rank+'위'}</b><b>${esc(p.name)}</b><span>${esc(p.detail)}</span></div>`).join('')}</div>`
 main.innerHTML=`<div class="box result"><div class="row"><b>ROUND ${round} · ${g[0]}</b>${exit}</div><h2>${esc(d.title)}</h2>${d.word?'제시어 · '+d.word:''}${game==='memory'?tiles(d.tiles):''}${game==='clock'?`목표 ${d.goal}초`:''}</div><div class="box"><h3>${paired?'이번 판 팀 순위':'이번 판 순위'}</h3>${list(d.ranks)}${game==='mafia'?hostControls():''}${admin?btn('한 판 더',`send('start')`,'primary wide',disabled)+btn('대기실 · 게임 변경',`send('stop')`,'wide'):'방장이 다음 판을 준비 중이에요'}<hr><h3>방 누적 순위 · 승리 횟수</h3>${list(d.board)}<small>${social?'':'5분 뒤 대기실로 돌아가요.'} 방을 닫으면 기록이 사라져요.</small>${log.length?'<hr>'+log.map(l=>`<p>${esc(l)}</p>`).join(''):''}</div>`
 return
 }
 let secret=mine.role?btn(local.open?'역할 가리기':'내 역할 보기','reveal()','dark')+(local.open?`<div class="secret"><b>${game==='mafia'?ps.indexOf(mine)+1+'번 · ':''}${mine.role} ${d.word||''}</b><br>${mine.role==='마피아'?'동료 · '+(ps.filter(p=>p.role==='마피아'&&p.id!==me).map(p=>esc(p.name)).join(', ')||'없음'):esc(mine.note||'')}</div>`:''):''
 if(s==='night')secret=local.open?btn('밤 화면 가리기','reveal()','quiet'):''
 let choices=a=>`<div class="choices">${a.map(p=>btn((game==='mafia'?ps.indexOf(p)+1+'번 ':'')+esc(p.name),`play('${p.id}')`)).join('')}</div>`
 let title=t=>`<h2>${t}</h2>`, content=()=>{
 if(s==='recap')return title('이번 결과')+d.recap.map(t=>'<p>'+esc(t)+'</p>').join('')

 if(s==='closing')return title('점수 집계 중…')
 if(watch){
 if(s==='judge')return title(d.question)+d.cards.map(c=>'<p>'+esc(c.text)+'</p>').join('')
 if(s==='bomb')return title(find(d.holder)+' 💣')
 if(s==='hint')return title(find(d.order[d.turn])+'님의 힌트')
 if(s==='ready'||s==='count')return '<div id="count" class="big"></div>'+g[4]
 return title(({role:'역할 확인 중',night:'밤이 되었습니다',talk:'자유 토론',vote:'투표 중',dusk:'해가 지고 있어요',guess:'최종 추측',show:'위치 기억 중'})[s]||d.question||g[0])+(streams.includes(s)?'실시간 순위':'관전 중 · '+(d.count!==undefined&&s!=='vote'?d.count+'명 제출':'진행 중'))
 }
 if(s==='night'&&!mine.dead)return nightPanel(mine,live)
 if(submitted)return title('제출 완료')+'다른 친구들을 기다리고 있어요'
 if(mine.dead)return title('관전 중')+'이번 판에서는 탈락했어요'
 switch(s){
 case 'role':return title('나만 살짝 확인하세요')+btn('확인했어요','play(true)','primary wide',!local.open)
 case 'hint':return title(`${find(d.order[d.turn])}님의 힌트`)+`<p>${d.turn+1} / ${n} · 소리 내어 한마디로 설명하세요</p>`+(me===d.order[d.turn]?btn('설명 끝','play(true)','primary'):'')
 case 'talk':return title('자유 토론')+'누가 수상한가요? 함께 이야기하세요.'
 case 'vote':return title(tie?'동점자 재투표':'의심되는 사람을 골라요')+'동점이 반복되면 아무도 추방되지 않아요.'+choices(live.filter(p=>p.id!==me&&(!tie||tie.includes(p.id))))
 case 'guess':return title('라이어의 마지막 기회')+(mine.role==='라이어'?`<input id="guess" maxlength="24" value="${esc(local.draft)}" oninput="local.draft=this.value" placeholder="제시어 입력">${btn('정답 제출',`play($('#guess').value)`)}`:'제시어를 추측하고 있어요')
 case 'dusk':return title('해가 지고 있어요')
 case 'count':case 'ready':return '<div id="count" class="big"></div>'+(d.goal?title(d.goal+'초에 멈추세요'):g[4])
 case 'bomb':return title(find(d.holder)+' 💣')+(d.holder===me?'빨리 보내세요!'+choices(ps.filter(p=>p.id!==me&&p.id!==d.prev)):'폭탄 이동 중…')
 case 'show':return title('위치를 기억하세요')+tiles(d.tiles)
 case 'memory':return title(`${d.count}개를 골라요`)+tiles(null,local.arr)+btn('제출','play(local.arr)','primary',local.arr.length!==d.count)
 case 'tap':return `<button class="pad primary" onpointerdown="hit()" oncontextmenu="return false">연타! <span id="hit">${local.n}</span></button>`
 case 'clock':case 'react':case 'wait':return btn(s==='wait'?'기다려요…':s==='react'?'지금!':d.goal+'초에 멈추기',s==='wait'?'play(0)':'play(Math.round(performance.now()-local.begin))','pad '+(s==='wait'?'dark':'primary'))
 case 'minor':return title('소수파가 이겨요')+`<div class="choices">${d.pair.map((x,i)=>btn(x,`play(${i})`)).join('')}</div>`
 case 'vault':return mine.bank?title(mine.score+'점 보관 완료'):title(`${d.level+1}단계 · ${d.cash}점`)+`<p>폭발 확률 ${d.risk}% · 시간 초과 시 자동 보관</p>`+btn('보관',`play('save')`)+btn(d.level===5?'2만 점 도전':'더 열기',`play('go')`,'primary')
 case 'color':{
 let colors=['빨강','파랑','초록','보라'],q=d.quiz[local.arr.length]
 if(!q)return '제출 중'
 return title(q[2]?'잉크 색을 골라요':'글자의 뜻을 골라요')+`<div class="big" style="color:${['#df2239','#134feb','#00854d','#981bc3'][q[1]]}">${colors[q[0]]}</div><div class="choices">${colors.map((t,i)=>btn(t,`color(${i})`)).join('')}</div>`
 }
 }}
function extras(){
 let team=d.teams?.find(t=>t.includes(me))
 switch(s){
 case 'balance':case 'fizz':return sensorStage()+modeControls()
 case 'tower':case 'slash':return `<div class="stage" onpointerdown="dragStart(event)" onpointerup="dragEnd(event)" onpointercancel="gesture=null" oncontextmenu="return false"><div id="stage">${motionArt()}</div></div>${modeControls()}`
 case 'sync':return title(`${d.goal}초에 동시에!`)+btn('♥',`play(Math.round(performance.now()-local.begin))`,'pad heart')
 case 'taste':return title('나의 선택은?')+`<div class="choices">${d.question.split('/').map((t,i)=>btn(t,'play('+i+')')).join('')}</div>`
 case 'shoe':return title(d.question+'?')+choices(team.map(id=>ps.find(p=>p.id===id)))
 case 'pick':return title(d.question+'?')+choices(ps)
 case 'judge':return title(d.question)+d.cards.map(c=>btn(esc(c.text)+(c.mine?' · 내 답':''),`play('${c.key}')`,'wide',c.mine)).join('')
 case 'quip':case 'mind':return title(d.question)+`<form onsubmit="event.preventDefault();play(local.draft)"><input placeholder="${s==='quip'?'재치 있는 한 줄':'한 단어'}" required maxlength="${s==='quip'?65:16}" value="${esc(local.draft)}" oninput="local.draft=this.value"><button class="primary wide">제출</button></form>`
 }
 }
 let controls=''
 if(admin){
 if(s==='talk')controls=btn('투표하기',`send('skip')`,'primary')
 if(s==='vote'&&d.canDefer)controls=btn('한 번 더 토론',`send('defer')`)
 if(s==='recap')controls=btn('다음 단계',`send('skip')`)
 }
 let clock=state.left!==null&&!['clock','sync'].includes(s)?'<b id="time">'+Math.ceil(state.left/1000)+'초</b>':s==='talk'?'무제한':''
 main.innerHTML=`<div class="box hud"><div class="row"><b>${g[0]} ${d.cat?'· '+d.cat:''}${d.step?' · '+d.step+'/'+d.total:''}</b>${clock}${exit}</div></div><div class="box arena">${s==='role'?'<p>'+d.checked+' / '+n+'명 확인</p>':''}${secret}${content()??extras()??''}${s==='vote'?`<p><b id="votes">${d.count}</b> / ${live.length}명 투표</p>`:''}${controls?`<div class="wrap">${controls}</div>`:''}</div>${streams.includes(s)?'<div class="box bars" id="bars"></div>':log.slice(0,2).map(l=>`<p>${esc(l)}</p>`).join('')+people()}${game==='mafia'&&s!=='night'?hostControls():''}${admin?btn('판 중단',`if(confirm('이번 판을 중단하고 모두 대기실로 돌아갈까요?'))send('stop')`,'quiet'):''}`
 if(s==='night'&&local.open){drawNight()}
}
const clips={"demo":[0,6.892125,"안녕하세요. 오늘 마피아 게임의 사회자입니다. 제 목소리가 잘 들리시나요?"],"role":[6.892125,12.24425,"지금부터 마피아 게임을 시작하겠습니다. 각자 휴대폰에서 자신의 역할과 번호를 확인해 주세요. 확인이 끝나면, 화면의 확인 버튼을 눌러 주세요."],"night":[19.136375,3.57975,"밤이 되었습니다. 모두 눈을 감아 주세요."],"mafia":[22.716125,7.5636875,"마피아만 눈을 떠 주세요. 오늘 밤 지목할 사람을 고른 뒤, 각자 확정 버튼을 눌러 주세요."],"closeM":[30.2798125,2.0026875,"마피아는 눈을 감아 주세요."],"doctor":[32.2825,7.1756875,"의사만 눈을 떠 주세요. 오늘 밤 보호할 한 사람을 고르고, 확정 버튼을 눌러 주세요."],"closeD":[39.4581875,1.86175,"의사는 눈을 감아 주세요."],"cop":[41.3199375,7.58325,"경찰만 눈을 떠 주세요. 조사할 사람을 고르고 확정한 뒤, 화면에서 결과를 확인해 주세요."],"closeP":[48.9031875,1.93525,"경찰은 눈을 감아 주세요."],"morning":[50.8384375,4.06575,"아침이 밝았습니다. 이제 모두 눈을 떠 주세요."],"safe":[54.9041875,3.0115,"지난밤에는 아무도 탈락하지 않았습니다."],"out":[57.9156875,1.1855625,"탈락했습니다."],"ban":[59.10125,1.2096875,"추방됐습니다."],"talk":[60.3109375,7.0334375,"지금부터 자유롭게 토론해 주세요. 이야기가 끝나면 방장이 투표하기 버튼을 눌러 주세요."],"defer":[67.344375,7.8390625,"투표를 잠시 미루겠습니다. 조금 더 이야기해 보세요. 준비가 되면 다시 투표해 주세요."],"vote":[75.1834375,7.5138125,"마피아 투표 시간입니다. 살아남은 분들은 마피아로 의심되는 사람을 한 명씩 선택해 주세요."],"tie":[82.69725,7.43625,"가장 많은 표를 받은 사람이 두 명 이상입니다. 동점자 중 한 명에게 다시 투표해 주세요."],"noBan":[90.1335,5.42925,"다시 동점입니다. 오늘은 아무도 추방하지 않고 넘어가겠습니다."],"tally":[95.56275,4.0488125,"투표가 끝났습니다. 결과를 발표하겠습니다."],"town":[99.6115625,6.9499375,"마피아를 모두 찾아냈습니다. 시민 팀의 승리입니다! 모두 수고하셨습니다."],"mob":[106.5615,7.1449375,"마피아가 마을을 장악했습니다. 마피아 팀의 승리입니다! 모두 수고하셨습니다."],"n1":[113.7064375,1.3733125,"일 번 참가자가"],"n2":[115.07975,1.37175,"이 번 참가자가"],"n3":[116.4515,1.458875,"삼 번 참가자가"],"n4":[117.910375,1.41375,"사 번 참가자가"],"n5":[119.324125,1.3975625,"오 번 참가자가"],"n6":[120.7216875,1.4488125,"육 번 참가자가"],"n7":[122.1705,1.425125,"칠 번 참가자가"],"n8":[123.595625,1.404875,"팔 번 참가자가"],"n9":[125.0005,1.341,"구 번 참가자가"],"n10":[126.3415,1.4194375,"십 번 참가자가"],"n11":[127.7609375,1.570375,"십일 번 참가자가"],"n12":[129.3313125,1.526375,"십이 번 참가자가"]}
let stopName,preferredVoice=''
function koreanVoices(){
 try{
  const priority=v=>/heami|혜미|yuna|유나|sunhi|선희|female|여성|여자|seoyeon|서연|sora|소라/i.test(v.name)?2:v.default?1:0
  return window.speechSynthesis.getVoices().filter(v=>v.localService===true&&/^ko(?:[-_]|$)/i.test(v.lang))
   .sort((a,b)=>priority(b)-priority(a))
 }catch{return []}
}
function nameControls(){
 const voices=koreanVoices()
 const select=voices.length>1?`<select aria-label="닉네임 발표 목소리" onchange="preferredVoice=this.value">${voices.map(v=>`<option value="${esc(v.voiceURI)}" ${v.voiceURI===preferredVoice?'selected':''}>${esc(v.name)}</option>`).join('')}</select>`:''
 return `${select}${btn('내 닉네임 미리 듣기','previewName()','dark')}<p><small>${voices.length?'탈락·추방은 방장 기기의 한국어 음성으로 닉네임을 읽어요.':'한국어 음성을 찾지 못하면 번호로 안내하고 닉네임은 자막으로 보여요.'}</small></p>`
}
function warmVoices(){
 try{window.speechSynthesis?.addEventListener('voiceschanged',()=>{
  if($('#nameControls'))$('#nameControls').innerHTML=nameControls()
 })}catch{}
}
warmVoices()
function nameLine(name,action){
 if(action==='out')return `${name} 님이 탈락했습니다.`
 if(action==='ban')return `${name} 님이 투표로 추방됐습니다.`
 return `${name} 님, 마피아 게임에 오신 걸 환영합니다.`
}
function isSeat(id){return /^n\d+$/.test(id)}
function announcement(ids,name){
 const words=[]
 for(let i=0;i<ids.length;i++){
  if(name&&isSeat(ids[i])&&['out','ban'].includes(ids[i+1]))words.push(nameLine(name,ids[++i]))
  else words.push(clips[ids[i]][2])
 }
 return words.join(' ')
}
function sayName(name,action,complete){
 const voices=koreanVoices(),voice=voices.find(v=>v.voiceURI===preferredVoice)||voices[0]
 const spoken=name.normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 if(!voice||!spoken||!window.SpeechSynthesisUtterance){complete(false);return}
 const synth=window.speechSynthesis
 let timer,utterance,finished=false
 function finish(ok,abort=false){
  if(finished)return
  finished=true;clearTimeout(timer);stopName=null
  if(utterance)utterance.onend=utterance.onerror=null
  if(abort)try{synth.cancel()}catch{}
  if(ok!==null)complete(ok,voice.name)
 }
 try{
  utterance=new window.SpeechSynthesisUtterance(nameLine(spoken,action))
  utterance.voice=voice;utterance.lang=voice.lang
  utterance.onend=()=>finish(true)
  utterance.onerror=()=>finish(false)
  stopName=()=>finish(null,true)
  // If the platform drops both events, release only the audio queue.
  timer=setTimeout(()=>finish(false,true),14000)
  synth.speak(utterance)
 }catch{finish(false)}
}
function previewName(){
 if(state?.s!=='lobby'||state.game!=='mafia'||state.me!==state.host)return
 silence()
 const name=state.ps.find(p=>p.id===state.me).name
 statusVoice(nameLine(name))
 sayName(name,'demo',(ok,voice)=>statusVoice(ok?`닉네임 안내 가능 · ${voice}`:'읽을 수 없는 닉네임이거나 한국어 음성이 없어 번호로 안내해요.'))
}
let audioPromise,source,voiceRun=0,voiceKey='',voiceStatus=''
function loadHost(){
 if(!ac)return Promise.reject(Error('audio unavailable'))
 if(!audioPromise)audioPromise=fetch(new URL('host.wav?v=1',baseURL)).then(r=>{
  if(!r.ok)throw Error('missing audio')
  return r.arrayBuffer()
 }).then(buf=>ac.decodeAudioData(buf)).catch(e=>{audioPromise=null;throw e})
 return audioPromise
}
function silence(){
 voiceRun++
 stopName?.()
 if(source){source.onended=null;try{source.stop()}catch{}source=null}
 voiceStatus=''
}
function statusVoice(text){
 voiceStatus=text
 if($('#narratorState'))$('#narratorState').textContent=text
}
function retryVoice(){
 unlock()
 if(state?.host!==state?.me)return
 if(state.s==='lobby')playVoice(['demo'],false)
 else if(state.d.cue)playVoice(state.d.cue,!!state.d.speaking)
}
async function playVoice(ids,release){
 silence()
 const generation=voiceRun,seq=state.seq,name=state.d.cueName
 const valid=()=>generation===voiceRun&&state?.seq===seq&&state.host===state.me&&!exitPending
 try{
 statusVoice('음성 준비 중…')
 if(!ac)throw Error()
 if(ac.state!=='running')await ac.resume()
 let buffer=await loadHost()
 if(!valid())return
 if(ac.state!=='running')throw Error()
 let next=0
 function speak(skipName=false){
 if(!valid())return
 if(next===ids.length){
 source=null;statusVoice('안내 완료')
 if(release&&state.d.speaking)send('spoken')
 return
 }
 if(!skipName&&name&&isSeat(ids[next])&&['out','ban'].includes(ids[next+1])){
  statusVoice(nameLine(name,ids[next+1]))
  source=null
  sayName(name,ids[next+1],ok=>{
   if(!valid())return
   if(ok)next+=2
   speak(!ok)
  })
  return
 }
 let key=ids[next++],[offset,duration,text]=clips[key]
 statusVoice(text)
 let item=source=ac.createBufferSource()
 item.buffer=buffer;item.playbackRate.value=1.04
 item.connect(ac.destination)
 item.onended=()=>speak()
 const gap=next===1?0:/^n\d/.test(ids[next-2])?.025:['night','closeM','closeD','closeP'].includes(ids[next-2])?.9:.28
 item.start(ac.currentTime+gap,offset,duration)
 }
 speak()
 }catch{if(valid())statusVoice('재생이 안 되면 아래 버튼으로 다시 듣거나 자막을 읽고 진행해 주세요.')}
}
function voiceUpdate(){
 const j=state,owner=j.host===j.me
 const key=[j.code,j.game,j.seq,j.host].join('/')
 if(voiceKey===key)return
 voiceKey=key
 silence()
 if(!owner||j.game!=='mafia')return
 if(j.s==='lobby'&&ac)loadHost().catch(()=>{})
 if(j.d.speaking)playVoice(j.d.cue,true)
}
function hostControls(){
 if(state.host!==state.me)return ''
 return btn('안내 다시 듣기','retryVoice()','quiet')+(state.d.speaking?btn('자막으로 진행',`if(confirm('음성을 멈추고 이 단계의 입력을 열까요?')){silence();send('spoken')}`,'quiet'):'')
}
function speechPanel(){
 return `<section class="voice"><small>🎙 여성 사회자 · ${state.host===state.me?'이 기기에서 재생':'방장 기기에서 재생'}</small><h3 id="narratorState">${esc(voiceStatus||'사회자 안내 중')}</h3><p>${esc(announcement(state.d.cue,state.d.cueName))}</p><div class="wrap">${hostControls()}</div></section>`
}
if(session&&window.partyLink&&sessionStorage.finishedRoom===session.code&&!sessionStorage.popHost){
 session=null;sessionStorage.removeItem('popRoom');sessionStorage.removeItem('finishedRoom')
}
if(session){armBack();poll()}else{
 home();let code=new URLSearchParams(location.search).get('room');if(/^\d{5}$/.test(code))enter('',code)
}
let lock=null
async function awake(){
 if(!session||document.hidden||lock||!navigator.wakeLock)return
 try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}catch{}
}
document.addEventListener('visibilitychange',awake)
setInterval(awake,10000)
