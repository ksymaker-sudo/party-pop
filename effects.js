let ac,beat=0,track='',clockTimer,beatAt=0
const sound={music:localStorage.music!=='off',fx:localStorage.fx!=='off'}
function audioToggle(k){
 sound[k]=!sound[k];localStorage[k]=sound[k]?'on':'off'
 unlock();paintAudio();if(k==='fx')tone(780,.14,.055)
}
function paintAudio(){
 for(let k in sound){
 let b=document.getElementById(k)
 b.classList.toggle('on',sound[k]);b.setAttribute('aria-pressed',String(sound[k]));b.textContent=(k==='music'?'♫ BGM':'효과음')+(sound[k]?' ON':' OFF')
 }
}
function unlock(){
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();clockTimer=setInterval(musicLoop,65)}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
function tone(hz,len=.13,volume=.035,type='sine',at=0,end=0,bgm=false){
 if(!ac||document.hidden||!sound[bgm?'music':'fx'])return
 let t=ac.currentTime+at,osc=ac.createOscillator(),gain=ac.createGain()
 osc.type=type;osc.frequency.setValueAtTime(hz,t)
 if(end)osc.frequency.exponentialRampToValueAtTime(end,t+len)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+len)
 osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+len+.02)
}
function fx(key){
 if(state?.game==='mafia'&&state.s!=='lobby')return
 if(key==='result')[523,659,784,1047,1318].forEach((h,i)=>tone(h,.45,.06,'triangle',i*.105))
 else if(key==='tap')tone(450+Math.random()*180,.065,.034,'sine',0,980)
 else if(key==='ok'){tone(780,.12,.05);tone(1150,.1,.035,'sine',.07)}
 else if(key==='bad')tone(230,.23,.05,'triangle',0,70)
 else if(key==='start')tone(930,.23,.06,'triangle',0,1400)
 else if(key==='tick')tone(550,.12,.035,'triangle')
 else tone(370,.085,.027,'sine',0,510)
}
function musicLoop(){
 if(state?.game==='mafia'&&state.s!=='lobby')return
 if(document.hidden||!sound.music||ac.state!=='running')return
 let game=state?.game,kind=['liar','mafia'].includes(game)?'mystery':duo.includes(game)?'love':streams.includes(game)||game==='bomb'?'sprint':'pop'
 if(kind!==track){beat=0;track=kind;beatAt=ac.currentTime}
 if(ac.currentTime+.1<beatAt)return
 let [bpm,bass,mel]={
 mystery:[80,[45,41,38,40],[0,7,12,15,14,7,3,2]],
 love:[94,[48,45,41,43],[4,7,11,12,16,14,12,7]],
 sprint:[142,[40,43,45,47],[0,12,7,15,12,7,10,7]],
 pop:[112,[48,43,45,41],[7,12,14,16,19,16,12,9]]
 }[kind]
 const note=n=>440*2**((n-69)/12),i=beat%8,k=(beat>>3)%4,root=bass[k],delay=Math.max(0,beatAt-ac.currentTime),vol=['talk','hint','night','vote'].includes(state?.s)?.28:1
 const playNote=(n,l,v,w='sine',end=0)=>tone(n,l,v*vol,w,delay,end,true)
 if(i%2===0)playNote(note(root+(i===6?7:0)),.32,.032,'triangle')
 if(i%4===0)playNote(110,.15,.05,'sine',44)
 if(i%4===2)playNote(1550,.048,.009,'triangle',400)
 if(![1,5].includes(i))playNote(note(root+12+mel[(i+2*k)%8]),.34,.018,'sine')
 if(i===0)for(let n of [0,7,12])playNote(note(root+12+n),1,.007)
 beat++;beatAt=Math.max(ac.currentTime,beatAt)+30/bpm
}
document.addEventListener('pointerdown',unlock,{passive:true})
document.addEventListener('keydown',unlock)
document.addEventListener('click',e=>{if(state?.s!=='night'&&e.target.closest('button:not(.pad)'))fx('click')})
paintAudio()
function burst(el,count=12){
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let r=el.getBoundingClientRect()
 for(let i=0;i<count;i++){
 let dot=document.createElement('u'),a=Math.random()*Math.PI*2,d=60+Math.random()*(count>15?240:70)
 dot.style.cssText=`position:fixed;z-index:8;pointer-events:none;width:9px;height:15px;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${['#98e540','#ff6d7e','#7853ff','#ffa500','#1fd2bb'][i%5]}`
 document.body.append(dot)
 let ani=dot.animate([{transform:'scale(.4)'},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-60}px) rotate(240deg)`,offset:.6},{transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+30}px) rotate(440deg)`,opacity:0}],{duration:count>15?1200:470,easing:'ease-out'})
 ani.onfinish=()=>dot.remove()
 }
}
let mode='swipe',origin=null,neutral=true,lastMove=0,gesture,trial
function motionText(){
 if(mode==='shake')return '동작 감지 ON · 작게 톡 움직여 보세요'
 if(mode==='tilt')return '기울기 ON · 폰을 원위치로 되돌린 뒤 다시 기울여요'
 if(mode==='rotate')return '화면 회전 ON · 가로와 세로로 번갈아 돌리세요'
 if(mode==='checking')return '중앙 위치를 잡는 중…'
 return window.isSecureContext?'화면을 쓸거나 기울기 센서를 연결하세요':'현재 주소는 터치·화면 회전 지원 · 정밀 기울기는 HTTPS 필요'
}
function modeSet(m){
 mode=m
 if($('#mode'))$('#mode').textContent=motionText()
 if($('#sensor'))$('#sensor').textContent=m==='swipe'?(window.isSecureContext?'기울기 연결':'화면 회전 사용'):'터치만 사용'
}
async function sensor(){
 clearTimeout(trial);origin=null;neutral=true
 if(mode!=='swipe')return modeSet('swipe')
 let shake=state.game==='fizz',Source=shake?window.DeviceMotionEvent:window.DeviceOrientationEvent
 if(!window.isSecureContext||!Source){
 if(!screen.orientation&&!('orientation' in window))return warn('이 기기는 화면을 쓸어 주세요')
 modeSet('rotate');return warn('자동 회전을 켜고 가로·세로로 천천히 돌려요')
 }
 try{
 if(Source.requestPermission&&await Source.requestPermission()!=='granted')throw Error()
 modeSet('checking')
 trial=setTimeout(()=>{if(mode==='checking'){modeSet('swipe');warn('센서 신호가 없어요. 화면을 쓸어 주세요')}},2500)
 }catch{modeSet('swipe');warn('센서 권한이 없어요. 터치로 계속할 수 있어요')}
}
function sense(e){
 if(state?.game==='fizz'||!['checking','tilt'].includes(mode)||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return
 if(!origin){origin=[e.gamma,e.beta];modeSet('tilt');return}
 let x=e.gamma-origin[0],y=e.beta-origin[1]
 if(state.s==='balance'){local.lane=x<-9?0:x>9?2:1;return}
 if(Math.max(Math.abs(x),Math.abs(y))<9)neutral=true
 else if(neutral&&Math.max(Math.abs(x),Math.abs(y))>17){neutral=false;moveDir(Math.abs(x)>Math.abs(y)?(x<0?0:1):(y<0?2:3))}
}
function rotatePhone(){
 if(mode!=='rotate'||!state||state.watch)return
 if(motion.includes(state.s))moveDir(state.d.path[local.index])
 if(state.s==='balance')local.lane=matchMedia('(orientation: landscape)').matches?0:2
 if(state.s==='fizz')pulseSoda()
}
window.addEventListener('deviceorientation',sense)
if(screen.orientation?.addEventListener)screen.orientation.addEventListener('change',rotatePhone)
else window.addEventListener('orientationchange',rotatePhone)
function dragStart(e){gesture=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}
function dragEnd(e){
 if(!gesture)return
 let dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];gesture=null
 if(Math.max(Math.abs(dx),Math.abs(dy))>20)moveDir(Math.abs(dx)>Math.abs(dy)?dx<0?0:1:dy<0?2:3)
}
function shakeEvent(e){
 if(state?.game!=='fizz'||!['checking','shake'].includes(mode))return
 let a=e.acceleration?.x!=null?e.acceleration:e.accelerationIncludingGravity
 if(a?.x==null)return
 let v=[a.x,a.y,a.z]
 if(mode==='checking'){modeSet('shake');shakeEvent.last=v;return}
 let change=Math.hypot(...v.map((x,i)=>x-shakeEvent.last[i]))
 shakeEvent.last=v
 if(change>3.8&&performance.now()-lastMove>420){
 lastMove=performance.now()
 if(state.s==='fizz')pulseSoda()
 else if(state.s==='lobby'){fx('ok');if($('#mode'))$('#mode').textContent='감지 성공! 준비됐어요'}
 }
}
window.addEventListener('devicemotion',shakeEvent)
function sensorStage(){
 return `<div id="sensorPad" class="stage beats" onpointerdown="if(state.s==='fizz')pulseSoda();else{this.setPointerCapture(event.pointerId);steer(event)}" onpointermove="if(event.buttons&&state.s==='balance')steer(event)" oncontextmenu="return false"><h2 id="cue">준비!</h2><div id="lanes"></div><progress id="beatbar" value="0" max="1000"></progress><p id="tip"></p></div>`
}
function steer(e){
 let r=e.currentTarget.getBoundingClientRect()
 local.lane=Math.min(2,Math.max(0,Math.floor(3*(e.clientX-r.left)/r.width)))
}
function pulseSoda(){
 if(!state||state.watch||state.s!=='fizz'||!$('#cue')||modal.open||document.hidden)return
 let i=Math.floor((15000-until+performance.now())/1000)
 if(i<0||i>14||local.arr.length>i)return
 while(local.arr.length<i)local.arr.push(-1)
 local.arr.push(1);saveInput();fx(state.d.track[i]?'ok':'bad');burst($('#cue'),8)
}
function beatFrame(){
 let cue=$('#cue')
 if(!cue)return
 let elapsed=Math.max(0,15000-until+performance.now()),i=Math.min(14,Math.floor(elapsed/1000)),k=state.d.track[i]
 if(local.beat!==i){fx('tick');local.beat=i}
 $('#beatbar').value=elapsed%1000
 if(state.s==='fizz'){
 cue.textContent=local.arr[i]===1?(k?'성공! +2':'앗! −2'):k?'🥤 톡!':'🫧 멈춰!'
 $('#tip').textContent=`${i+1} / 15 · 소다일 때만 가볍게 톡!`
 $('#sensorPad').classList.toggle('stop',!k)
 }else{
 let lane=local.lane??-1
 cue.textContent=['왼쪽','가운데','오른쪽'][k]+'으로!'
 $('#lanes').innerHTML=[0,1,2].map(j=>`<div class="${j===k?'target':''}">${j===lane?'⭐':'·'}</div>`).join('')
 $('#tip').textContent=`${i+1} / 15 · 별을 목표 칸으로 옮겨요`
 if(elapsed%1000>=800&&local.arr.length<=i){
 while(local.arr.length<i)local.arr.push(-1)
 local.arr.push(lane);saveInput();fx(lane===k?'ok':'bad')
 }
 }
}
