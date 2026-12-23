const pools=[["阿米娅-众志合一", "歌利亚-坚不可摧", "大帝-加急调派", "卡莱莎-食腐之蝶", "伊奥莱塔·罗素-统御号令", "百炼嘉维尔-意志鼓舞", "天空盒-内部货源", "风丸-纸片替身", "妮芙-溃心领域", "夕-幻画为真", "但书-条文修正", "大嘴莫布-全场聚焦", "杰西卡-集结指示", "华法琳-重点监护", "桑葚-药枚实验", "奥达-全力熔铸", "陈-以己之长", "老鲤-得闲饮茶", "芬-协力共进", "Touch-外勤医疗", "森蚺-暴躁铁皮", "寻宝人-宝藏探机", "缪尔赛思-至纯凝结", "Misery-消解空间", "“变形者集群”-变形同构", "小贾斯汀-私募基金", "铃兰-御守之力", "苏苏洛-强制休整", "昆图斯-不稳定要素", "信仰搅拌机-献身护卫", "“追随者们”-好多委托！", "坎诺特-利滚利", "鸭爵-“神秘顾客”", "琳琅诗怀雅-最佳品味", "巫恋-替身娃娃", "三船光平-东之极道", "雅拉-人才锁定", "渡桥-专享情报", "Mechanist-精巧设计", "布丁-电气化！", "拜松-打包速递", "Pith-优等生", "坚雷-正直教官", "复奏-二重奏", "望-黑白相易", "杜遥夜-广交豪杰", "娜仁图亚-沙洲梦魇", "佩佩-博学多通", "洛洛-自发制造", "哈洛德-人才盲盒", "歌蕾蒂娅-猎人战法", "克莱门莎-崇高牺牲", "焰尾-骑士团长", "玛恩纳-业务指标", "耶拉-不融信念", "休露丝-雪域礼赠", "裁度-量体裁衣", "贾维-团伙行动", "车尔尼-流动乐章", "怒潮凛冬-无惧风雪", "引星棘刺-出航时刻"],'炎 萨尔贡 维多利亚 谢拉格 阿戈尔 叙拉古 卡西米尔 乌萨斯 伊比利亚 莱塔尼亚'.split(' '),'精准 迅捷 灵巧 坚守 助力 突袭 不屈 聚合 奥术 远见'.split(' ')]
function sample(a,n){
 a=a.slice();return Array.from({length:n},()=>a.splice(Math.floor(Math.random()*a.length),1)[0])
}
const reply=o=>Response.json(o,{headers:{'Cache-Control':'no-store'}})
export default {async fetch(req,{DB}){
 if(req.method==='GET')return new Response(html,{headers:{'content-type':'text/html;charset=utf-8'}})
 if(req.headers.get('content-type')!=='application/json')return new Response('',{status:400})
 const {op,key,code,name,round}=await req.json()
 const fail=error=>reply({error})
 if(!/^[a-f0-9-]{36}$/.test(key||''))return fail('身份无效')
 const player=()=>({key,name:String(name||'').trim().slice(0,12)||'博士',draw:[]})
 const show=(room,id,version)=>reply({code:id,version,round:room.round,players:room.players.map(({key:k,...p})=>({...p,me:k===key}))})
 if(op==='create'){
 const room={round:1,players:[player()]}
 await DB.prepare('DELETE FROM rooms WHERE expires < ?').bind(Date.now()).run()
 for(let attempt=0;attempt<32;attempt++){
 const id=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000)
 const inserted=await DB.prepare('INSERT OR IGNORE INTO rooms VALUES(?,?,1,?)').bind(id,JSON.stringify(room),Date.now()+86400000).run()
 if(inserted.meta.changes)return show(room,id,1)
 }
 return fail('暂时没有可用房间码，请稍后再试')
 }
 if(typeof code!=='string'||!/^[1-9][0-9]{3}$/.test(code))return fail('请输入四位数字房间码')
 for(let i=0;i<24;i++){
 const row=await DB.prepare('SELECT * FROM rooms WHERE code=? AND expires>?').bind(code,Date.now()).first()
 if(!row)return fail('房间不存在或已过期')
 const room=JSON.parse(row.data),ps=room.players,p=ps.find(x=>x.key===key)
 if(op==='join'&&!p){
 if(ps.length>=20)return fail('房间已满')
 if(ps.some(x=>x.name===player().name))return fail('昵称已被使用，请换一个')
 ps.push(player())
 }else if(!p)return fail('请重新加入')
 else if(op==='poll'||op==='join')return show(room,code,row.version)
 else if(round!==room.round)return fail('已进入新一局')
 else if(op==='reset'&&ps[0]===p){room.round++;ps.forEach(x=>{x.draw=[]})}
 else if(op==='draw'+p.draw.length&&p.draw.length<3){
 const n=p.draw.length,used=ps.flatMap(x=>x.draw[0]||[])
 p.draw.push(sample(n?pools[n]:pools[0].filter(x=>!used.includes(x)),[3,2,4][n]))
 }else return fail('操作已失效，请查看最新结果')
 const result=await DB.prepare('UPDATE rooms SET data=?,version=version+1 WHERE code=? AND version=?').bind(JSON.stringify(room),code,row.version).run()
 if(result.meta.changes)return show(room,code,row.version+1)
 }
 return fail('房间繁忙，请重试')
}}
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>卫戍协议 · 随机挑战</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f2ed;color:#1d2022;font:15px/1.55 system-ui,"PingFang SC",sans-serif;--red:#fc582d;--line:#d6d6d0}header,nav,.row,.bar,footer{display:flex;align-items:center;justify-content:space-between;gap:12px}header{background:#1c1e20;color:white;padding:16px max(4vw,(100% - 1140px)/2)}strong{font-size:18px}button,input{font:inherit;border:1px solid var(--line);background:transparent;border-radius:6px;padding:10px 16px;color:inherit}button{cursor:pointer;font-weight:650;transition:.2s}button:hover{border-color:var(--red);color:var(--red)}button:disabled{opacity:.55;cursor:default}header button{border-color:#545557;font-size:14px;padding:7px 12px}b.logo{display:inline-block;background:var(--red);clip-path:polygon(50% 0,100% 100%,0 100%);width:30px;height:26px;margin-right:11px;vertical-align:-4px;position:relative}b.logo:after{content:'';position:absolute;background:#1c1e20;inset:10px 7px 0;clip-path:polygon(50% 0,100% 100%,0 100%)}
main{max-width:1180px;margin:auto;padding:32px 20px}h1,h2,h3,p{margin:0}h1{font-size:clamp(29px,4vw,43px);letter-spacing:-1px}small,.mono{font:600 12px ui-monospace,monospace;letter-spacing:1px;color:#696d6b}.orange{color:#d94216}.primary{background:var(--red);color:white;border:0}.primary:hover{background:#dc421a;color:white}.dark{background:#202326;color:white;border:0}.wide{width:100%;padding:15px;font-size:17px}.grid{display:grid;grid-template-columns:1.18fr 1fr;gap:20px;margin:22px 0}section,dialog{border:1px solid var(--line);border-radius:12px;background:#fffefa;padding:24px}section:first-child{background:radial-gradient(#d9dad5 .85px,transparent 1px) 0 0/15px 15px,#eaeae4;position:relative;display:flex;flex-direction:column;justify-content:space-between}nav{gap:4px;background:#dedfd9;padding:4px;border-radius:8px}nav span{flex:1;text-align:center;padding:8px 0;font-weight:bold;color:#747774}nav .active{background:#222527;color:white;border-radius:5px}nav i{font:12px monospace;margin-right:6px;color:#969996}nav .active i{color:#ff805e}
#wheel{width:min(100%,405px);margin:10px auto;position:relative}svg{display:block;width:100%}#disc{transform-origin:220px 220px;transition:transform 1.5s cubic-bezier(.17,.68,.17,1)}.slot{padding:20px 0;border-top:1px solid var(--line)}.slot h3{margin-bottom:10px;font-size:16px}.slot small{margin-right:10px}.chips{display:flex;gap:7px;flex-wrap:wrap}.chip,.empty{padding:9px 14px;background:#efefe9;border-radius:5px;font-weight:650}.empty{text-align:center;color:#969893;flex:1;border:1px dashed #caccc6;background:transparent}.free{padding:15px;background:#f3f4ef;border-radius:6px;font-size:14px;margin-bottom:16px}p{color:#696c68;font-size:14px}dialog{width:min(92%,480px);color:inherit}dialog::backdrop{background:#15171a99}dialog input{width:100%;margin:9px 0 16px}dialog h2,.heading{margin-bottom:18px}.heading{flex-wrap:wrap}dialog button{margin:4px 0}dialog .row{align-items:start}#msg{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:#222;color:white;padding:12px 22px;border-radius:7px;z-index:5}#msg:empty{display:none}footer{flex-wrap:wrap}#team article{border-top:1px solid var(--line);padding:14px 0;overflow-wrap:anywhere}#team{margin-bottom:18px}.bar{flex-wrap:wrap}#check label{display:inline-block;padding:6px 9px;background:#efefe9;margin:3px;border-radius:4px}#check input{width:auto;margin:0 5px 0 0}ol{padding-left:23px}li{margin-bottom:12px}#verdict{margin-top:15px;font-weight:bold}a{color:inherit}
@media(max-width:760px){.grid{grid-template-columns:1fr;gap:12px;margin:15px 0}main{padding:18px 12px}section{padding:15px}#wheel{max-width:315px}header{padding:12px}strong{font-size:16px}.bar button{font-size:13px;padding:9px}.slot{padding:14px 0}header button{padding:6px 9px}.chip{padding:7px 10px}nav span{font-size:14px}}
 .roster:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,174px),1fr));gap:6px;margin-top:8px}.roster>div{padding:7px 8px;background:#f2f2ec;border-radius:4px;font-size:14px}.chips button{max-width:100%}
dialog:has(#guide){width:min(94vw,780px);max-height:94dvh;padding:20px}
#guide input[type=search]{margin:10px 0;font-size:16px;padding:9px 12px}
.tagline{display:grid;grid-template-columns:70px 1fr;align-items:baseline;margin-bottom:5px;font-size:13px}
.tagline button,.tagmini button,.queryTools button{margin:2px;padding:5px 9px;font-size:13px;border-radius:5px}
.tagline button.got{color:#c13b15;border-color:#fd9778;background:#fff1e9}
.tagline button[aria-pressed=true]{background:#252829;color:white;border-color:#252829}
.tagline button.got[aria-pressed=true]{background:#ce4119;border-color:#ce4119}
.queryTools{padding:8px 0;font-size:14px}
#only{width:auto;margin:0 7px 0 0;accent-color:#ce4119}
#summary{background:#f0efe9;border-radius:6px;padding:10px 12px;font-size:14px}
#summary p,#guide>p,#guide>a{font-size:13px}
#cards{max-height:38dvh;overflow:auto;overscroll-behavior:contain}
#cards article{padding:12px 5px;border-bottom:1px solid var(--line)}
#cards .row{flex-wrap:wrap;gap:5px}
.tagmini button{padding:3px 9px;border:0;background:#f0f0eb;color:#626764;margin:6px 5px 0 0}
.tagmini .wanted{background:#252829;color:white}
.yes,.no{font-size:13px;font-weight:600;color:#177153}
.no{color:#757672}
button.chip{border:1px solid #dbdcd4}
@media(max-width:600px){dialog:has(#guide){padding:13px}dialog:has(#guide) h2{margin-bottom:6px}.tagline{grid-template-columns:1fr}.tagline b{font-size:12px;color:#696d6b}.tagline button{padding:5px 7px}#cards{max-height:none;overflow:visible}}
</style>
<header><strong><b class="logo"></b>卫戍协议</strong><div class="row"><button onclick="rules()">玩法规则</button><button onclick="roomMenu()" id="roomBtn">多人房间 ↗</button></div></header>
<main><div class="bar"><div><small class="orange">STRONGHOLD  /  RANDOMIZER</small><h1>随机挑战</h1></div><div class="row"><small id="mode"></small><button id="reset" onclick="resetRound()">↻ 新的一局</button></div></div>
<p id="poolinfo" style="margin-top:8px"></p><div class="grid"><section><nav id="steps"></nav><div id="wheel"></div><button id="spin" class="wide primary"></button></section><section><div class="row heading"><h2>本局结果</h2><div><button onclick="viewResult()" style="padding:8px;border:0">查看文本</button> <button style="padding:8px" onclick="copyResult(this)">复制结果</button></div></div><div id="slots"></div><div class="free"><b>自由抓取</b>　奇迹 · 投资人 · 调和 · 协防 · 独行 · 绝技<p>抽到的盟约被禁用也要继续，不补抽。</p></div><button class="wide dark" onclick="guide()">干员查询 →</button></section></div>
<section id="team" hidden></section><footer><p>非官方同人挑战工具 · 规程</p><button onclick="list()">查看抽取名单 ↗</button></footer></main><dialog id="modal"></dialog><div id="msg" role="status"></div>
<script>const pools=${JSON.stringify(pools)},sample=${sample.toString()};(${client.toString()})();</script></html>`
function client(){
const $=id=>document.getElementById(id), names=['策略','主盟约','副盟约'],free=['奇迹','投资人','调和','协防','独行','绝技'],modal=$('modal')
const key=localStorage.rollKey||=(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(18)),n=>n.toString(16).padStart(2,'0')).join(''))
let solo=JSON.parse(localStorage.rollSoloV3||'{"draw":[]}'),room=null,busy=false,timer,epoch=0
const me=()=>room?room.players.find(x=>x.me):solo
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function toast(s){$('msg').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',2800)}
function popup(title,body){modal.innerHTML='<div class="row"><h2>'+title+'</h2><button onclick="this.closest(\'dialog\').close()">✕</button></div>'+body;modal.showModal()}
async function call(op,params={}){
 const e=epoch
 const res=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key,code:room?.code,round:room?.round,...params}),signal:AbortSignal.timeout(9000)}).catch(()=>{throw Error('无法连接房间服务，请检查网络和运行服务的终端。')})
 const data=await res.json().catch(()=>null)
 if(!data||(!data.error&&!data.players))throw Error('没有收到房间服务的回复（HTTP '+res.status+'）。请从启动器打开的网页进入，检查终端是否仍在运行。')
 if(data.error)throw Error(data.error)
 if(epoch!==e||room&&room.version>data.version)return
 if(room&&room.round!==data.round)modal.close()
 room=data;localStorage.rollRoomV5=data.code
}
function wheel(n,first){
 const labels=sample(pools[n].filter(x=>x!==first),Math.min(n?10:8,pools[n].length)-(first?1:0))
 if(first)labels.unshift(first)
 let a=360/labels.length,r=a*Math.PI/360,x=181*Math.sin(r),y=181*Math.cos(r)
 let parts=labels.map((s,i)=>'<g transform="rotate('+a*i+' 220 220)"><path d="M220 220 L'+(220-x)+' '+(220-y)+' A181 181 0 0 1 '+(220+x)+' '+(220-y)+' Z" fill="'+(i===0?'#fc582d':i%2?'#303436':'#24272a')+'" stroke="#515354"/><text transform="translate(220 98) rotate(-90)" fill="#fff" text-anchor="middle" dominant-baseline="central" font-size="'+(n?17:15)+'" font-weight="650">'+(n?s:'<tspan x="0" y="-10" font-size="13">'+s.split('-')[0]+'-</tspan><tspan x="0" y="10">'+s.split('-')[1]+'</tspan>')+'</text></g>').join('')
 $('wheel').innerHTML='<svg viewBox="0 0 440 440"><circle cx="220" cy="220" r="209" fill="#f9f9f6" stroke="#252729" stroke-width="2"/><circle cx="220" cy="220" r="197" fill="none" stroke="#333" stroke-width="10" stroke-dasharray="1.5 5.376"/><g id="disc">'+parts+'</g><circle cx="220" cy="220" r="66" fill="#191b1d" stroke="#aaa" stroke-width="1"/><circle cx="220" cy="220" r="58" fill="#f7f6f1"/><text x="220" y="220" text-anchor="middle" font-size="28" font-weight="900">'+[3,2,4][n]+' 张</text><text x="220" y="243" text-anchor="middle" font-size="12" font-weight="bold" fill="#e64b23">'+names[n]+'</text><path d="M202 6H238L220 48Z" fill="#fc582d" stroke="#fff" stroke-width="2"/></svg>'
}
function team(){
 $('team').hidden=!room
 if(!room)return
 $('team').innerHTML='<div class="row"><h2>小队结果 · '+room.players.length+'</h2><button onclick="copyCode(this)">复制房间码</button></div>'+room.players.map((p,i)=>'<article><b>'+esc(p.name)+(p.me?'（我）':'')+(i===0?' · 房主':'')+'</b><p>策略　'+(p.draw[0]?.join(' / ')||'待抽取')+'　｜　主盟约　'+(p.draw[1]?.join('、')||'—')+'　｜　副盟约　'+(p.draw[2]?.join('、')||'—')+'</p></article>').join('')
}
function render(){
 const p=me(),n=p.draw.length,k=Math.min(n,2)
 $('poolinfo').textContent='策略 61 项 · 泛用型 44 + 盟约型 17'
 $('mode').textContent=room?'第 '+room.round+' 局':'单人模式'
 $('roomBtn').textContent=room?'房间 '+room.code:'多人房间 ↗'
 $('reset').hidden=!!room&&!room.players[0].me
 $('steps').innerHTML=names.map((s,i)=>'<span class="'+(i===k?'active':'')+'"><i>0'+(i+1)+'</i>'+s+'</span>').join('')
 wheel(k,p.draw[k]?.[0])
 $('slots').innerHTML=names.map((s,i)=>'<div class="slot"><h3><small>0'+(i+1)+'</small>'+s+'　<small>'+['抽取 3 项','抽取 2 项','抽取 4 项'][i]+'</small></h3><div class="chips">'+(p.draw[i]?.map(x=>i?'<button class="chip" onclick="guide(this.textContent)">'+x+'</button>':'<span class="chip">'+x+'</span>').join('')||'<div class="empty">等待抽取</div>')+'</div></div>').join('')
 $('spin').textContent=n===3?'✓ 抽取完成 · 查询可抓干员':'开始抽取'+names[n]+'　↗'
 $('spin').disabled=busy;team()
}
async function action(op,params={}){
 if(busy)return
 busy=true;$('spin').disabled=true
 try{
 const n=me().draw.length
 if(room)await call(op,params)
 else{
 if(op==='reset')solo={draw:[]}
 else solo.draw.push(sample(pools[n],[3,2,4][n]))
 localStorage.rollSoloV3=JSON.stringify(solo)
 }
 if(op.startsWith('draw')&&me().draw[n]){
 wheel(n,me().draw[n][0]);const d=$('disc');d.style.transition='none';d.style.transform='rotate(-1100deg)';d.getBoundingClientRect();d.style.transition='';d.style.transform='rotate(0deg)'
 $('spin').textContent='抽取中…'
 await new Promise(r=>setTimeout(r,1550))
 }
 }catch(e){toast(e.message)}finally{busy=false;render()}
}
$('spin').onclick=()=>{const p=me();if(p.draw.length===3)return guide();action('draw'+p.draw.length)}
window.resetRound=()=>{if(confirm(room?'清空全队结果，开始新一局？':'清空本局抽取结果？'))action('reset')}
window.rules=()=>popup('挑战规则','<ol><li>每人抽三个策略，进游戏后再决定用哪个。同房间所有人的候选策略互不重复。</li><li>抽两个主盟约、四个副盟约。命中任意一个即可抓牌。被禁用也要继续，不能重抽。</li><li>三合一若没有符合条件的牌，卖掉换 1 块钱。</li><li>奇迹、投资人、调和、协防、独行、绝技可自由抓取，不占抽取名额。</li><li>可以用球转成抽到的类型。</li></ol>')
window.list=()=>popup('抽取名单','<input placeholder="搜索发起人、策略或盟约" oninput="filterList(this.value)" aria-label="搜索名单"><div id="poolList">'+[pools[0].slice(0,44),pools[0].slice(44),pools[1],pools[2],free].map((a,i)=>'<h3>'+['泛用型策略','盟约型策略','主盟约','副盟约','自由抓取'][i]+' · '+a.length+'</h3><div class="roster">'+a.map(v=>'<div>'+v+'</div>').join('')+'</div><br>').join('')+'</div><a href="https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/策略报告" target="_blank" rel="noopener">参考 PRTS · 规程策略报告 ↗</a>')
window.filterList=q=>{for(const group of document.querySelectorAll('.roster')){let count=0;for(const el of group.children){el.hidden=!el.textContent.toLowerCase().includes(q.trim().toLowerCase());if(!el.hidden)count++}group.hidden=group.previousElementSibling.hidden=group.nextElementSibling.hidden=!count}
if(!$('noMatch'))$('poolList').insertAdjacentHTML('afterend','<p id="noMatch">没有匹配项，请换个关键词。</p>')
$('noMatch').hidden=!!document.querySelector('.roster:not([hidden])')}
const agents=[["折桠",1,["乌萨斯","不屈"]],["艾丝黛尔",1,["萨尔贡","独行"]],["幽灵鲨",1,["阿戈尔","不屈"]],["野鬃",1,["卡西米尔","助力"]],["慕斯",1,["维多利亚"]],["角峰",1,["谢拉格","坚守"]],["灰喉",1,["精准"]],["深靛",1,["伊比利亚"]],["卡达",1,["奥术","灵巧"]],["摆渡人",1,["坚守","不屈"]],["夏栎",1,["助力"]],["杰克",1,["突袭"]],["霜叶",1,["灵巧"]],["拜松",1,["炎","坚守"]],["褐果",1,["聚合"]],["烈夏",1,["乌萨斯"]],["陨星",1,["迅捷","灵巧"]],["拉普兰德",1,["叙拉古","独行"]],["地灵",1,["莱塔尼亚","独行"]],["镜匠",1,["协防"]],["折光",2,["莱塔尼亚","精准"]],["蓝毒",2,["伊比利亚"]],["泡泡",2,["萨尔贡","坚守"]],["莎草",2,["萨尔贡","聚合"]],["雪猎",2,["谢拉格","精准"]],["砾",2,["卡西米尔","不屈"]],["复奏",2,["莱塔尼亚","叙拉古","奇迹"]],["奥斯塔",2,["叙拉古"]],["Miss.Christine",2,["维多利亚","奥术"]],["哈洛德",2,["维多利亚","谢拉格"]],["云迹",2,["灵巧","奇迹"]],["蛇屠箱",2,["坚守"]],["波登可",2,["聚合","迅捷"]],["承曦格雷伊",2,["精准","灵巧"]],["锡人",2,["投资人"]],["宴",2,["不屈"]],["渡桥",2,["远见"]],["星极",2,["奇迹"]],["瑰盐",2,["伊比利亚","聚合"]],["真理",2,["乌萨斯","奥术"]],["铸铁",2,["突袭"]],["星源",2,["助力","奇迹"]],["安哲拉",2,["阿戈尔","助力"]],["截云",2,["炎","精准"]],["车尔尼",3,["莱塔尼亚","坚守"]],["卡涅利安",3,["莱塔尼亚","萨尔贡","迅捷"]],["乌啾",3,["乌萨斯","聚合"]],["海沫",3,["伊比利亚","灵巧"]],["旅骨",3,["伊比利亚","精准"]],["风絮",3,["炎","聚合"]],["极光",3,["谢拉格"]],["耶拉",3,["谢拉格","奇迹"]],["初雪",3,["谢拉格","协防","迅捷"]],["深巡",3,["阿戈尔","坚守"]],["斯卡蒂",3,["阿戈尔","突袭"]],["瑕光",3,["卡西米尔","突袭"]],["忍冬",3,["叙拉古","迅捷"]],["伺夜",3,["叙拉古","精准"]],["水灯心",3,["维多利亚","独行","灵巧"]],["空弦",3,["精准","远见"]],["吉星",3,["奇迹"]],["伊桑",3,["奥术","突袭"]],["罗比菈塔",3,["坚守","助力"]],["历阵锐枪芬",3,["卡西米尔","远见"]],["凯瑟琳",3,["维多利亚","远见"]],["盟约·辅助干员",3,["调和"]],["风丸",3,["不屈"]],["至简",3,["萨尔贡"]],["奥尔佳",3,["乌萨斯","灵巧"]],["青枳",3,["坚守","迅捷"]],["诗怀雅",3,["炎"]],["黑键",4,["莱塔尼亚"]],["艾雅法拉",4,["莱塔尼亚","奥术"]],["赫拉格",4,["乌萨斯","突袭"]],["维伊",4,["乌萨斯"]],["温蒂",4,["伊比利亚","坚守"]],["流明",4,["伊比利亚","聚合"]],["余",4,["炎"]],["森蚺",4,["萨尔贡","不屈"]],["灵知",4,["谢拉格"]],["归溟幽灵鲨",4,["阿戈尔"]],["水月",4,["阿戈尔","灵巧"]],["远牙",4,["卡西米尔","精准"]],["玛恩纳",4,["卡西米尔"]],["涤火杰西卡",4,["维多利亚","坚守"]],["白铁",4,["维多利亚","助力"]],["斥罪",4,["叙拉古","不屈"]],["W",4,["迅捷"]],["霍尔海雅",4,["奥术","精准"]],["山",4,["投资人"]],["淬羽赫默",4,["助力"]],["赫德雷",4,["突袭"]],["夜莺",4,["聚合","协防"]],["仇白",4,["炎","灵巧"]],["异客",4,["萨尔贡","奥术"]],["安洁莉娜",4,["叙拉古","奇迹"]],["华法琳",4,["灵巧","聚合"]],["寒檀",4,["远见"]],["纯烬艾雅法拉",5,["聚合","莱塔尼亚","远见"]],["怒潮凛冬",5,["乌萨斯","奇迹"]],["艾丽妮",5,["伊比利亚","独行"]],["棘刺",5,["伊比利亚","奥术"]],["黍",5,["炎","远见"]],["佩佩",5,["萨尔贡","灵巧"]],["圣聆初雪",5,["谢拉格","奥术"]],["凛御银灰",5,["谢拉格","灵巧","投资人"]],["歌蕾蒂娅",5,["阿戈尔"]],["乌尔比安",5,["阿戈尔"]],["薇薇安娜",5,["莱塔尼亚","卡西米尔","奥术"]],["铃兰",5,["叙拉古","聚合"]],["贝洛内",5,["叙拉古","突袭"]],["维娜·维多利亚",5,["维多利亚","奇迹"]],["迷迭香",5,["精准","助力"]],["隐德来希",5,["灵巧","不屈"]],["塞雷娅",5,["坚守","协防"]],["溯光星源",5,["奥术","迅捷"]],["老鲤",5,["投资人","炎"]],["Mon3tr",5,["协防"]],["可露希尔",5,["投资人"]],["“暴躁铁皮”",5,["协防"]],["鸿雪",5,["萨尔贡","精准"]],["焰尾",5,["卡西米尔","迅捷"]],["冻河",5,["乌萨斯","迅捷"]],["阿米娅",5,["奇迹"]],["引星棘刺",6,["伊比利亚","迅捷"]],["烛煌",6,["炎","维多利亚","迅捷"]],["浊心斯卡蒂",6,["阿戈尔","聚合"]],["克莱门莎",6,["阿戈尔"]],["耀骑士临光",6,["卡西米尔","突袭"]],["荒芜拉普兰德",6,["叙拉古","奥术"]],["酒神",6,["维多利亚"]],["逻各斯",6,["奥术","远见"]],["真言",6,["萨尔贡"]],["妮芙",6,["迅捷","远见"]],["遥",6,["聚合","奇迹"]],["魔王",6,["调和"]],["史尔特尔",6,["突袭","不屈"]],["锏",6,["卡西米尔","谢拉格","莱塔尼亚"]],["机械师",6,["协防","坚守"]],["塔露拉",6,["乌萨斯","奥术","协防"]],["夕",6,["炎","奥术"]],["蕾缪安",6,["精准","迅捷"]],["缪尔赛思",6,["协防"]],["帕拉斯",6,["灵巧","助力"]]]
const allTags=[...pools[1],...pools[2],...free]
let selected=[]
window.guide=(tag='')=>{
 selected=tag?[tag]:[]
 popup('干员查询','<div id="guide"><p>点一个盟约查成员，多选只看同时拥有这些盟约的干员。</p><input id="findName" type="search" aria-label="搜索干员" placeholder="输入干员名，如波登可" oninput="refreshGuide()"><div id="tagbar"></div><div class="row queryTools"><label><input type="checkbox" id="only" onchange="refreshGuide()">只看本局可抓</label><button onclick="clearGuide()">清空筛选</button></div><div id="summary" aria-live="polite"></div><div id="cards"></div><p style="margin-top:12px">按预设干员原始盟约查询，未计入缺席、自选或用球转换。可抓不代表已激活或必定叠层。</p><a href="https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/干员数据库" target="_blank" rel="noopener">资料来源 · PRTS 规程干员数据库 ↗</a></div>')
 modal.scrollTop=0
 refreshGuide()
}
window.clearGuide=()=>{selected=[];$('only').checked=false;$('findName').value='';refreshGuide()}
window.flipTag=i=>{
 const t=allTags[i]
 selected=selected.includes(t)?selected.filter(x=>x!==t):[...selected,t]
 refreshGuide()
}
window.refreshGuide=()=>{
 const draw=me().draw,got=draw.slice(1).flat(),done=draw.length===3
 const q=$('findName').value.trim().toLowerCase()
 $('tagbar').innerHTML=[pools[1],pools[2],free].map((group,i)=>'<div class="tagline"><b>'+['主盟约','副盟约','自由抓取'][i]+'</b><div>'+group.map(t=>'<button aria-pressed="'+selected.includes(t)+'" class="'+(got.includes(t)?'got':'')+'" onclick="flipTag('+allTags.indexOf(t)+')">'+(got.includes(t)?'✓ ':'')+t+'</button>').join('')+'</div></div>').join('')
 const special=selected.includes('绝技')
 const matches=agents.filter(([name,t,tags])=>name.toLowerCase().includes(q)&&selected.every(s=>s==='绝技'||tags.includes(s))).map(([name,t,tags])=>{
 const hit=tags.filter(x=>got.includes(x)),extra=tags.filter(x=>free.includes(x))
 return {name,t,tags,hit,extra,ok:hit.length+extra.length>0}
 }).sort((a,b)=>Number(b.ok)-Number(a.ok)||a.t-b.t)
 const avail=matches.filter(a=>a.ok)
 const visible=$('only').checked?avail:matches
 $('summary').innerHTML='<b>'+(selected.join(' ＋ ')||'全部干员')+'</b> · '+matches.length+' 人 · <b class="orange">'+avail.length+' 人可抓</b><p>'+(done?'✓ 表示本局已抽到。任一盟约符合即可抓取。':'抽签未完成，暂按已抽到的盟约和自由抓取项判断。')+'</p>'+(special?'<p>绝技按场上精锐人数计算，所有干员精锐后都可计入。此处仍按原盟约判断能否抓取。</p>':'')
 $('cards').innerHTML=visible.map(({name,t,tags,hit,extra,ok})=>'<article><div class="row"><div><small>'+t+' 阶</small>　<b>'+name+'</b></div><span class="'+(ok?'yes':'no')+'">'+(hit.length?'可抓 · '+hit.join('、'):extra.length?'自由抓取 · '+extra.join('、'):done?'本局不可抓':'暂未匹配')+'</span></div><div class="tagmini">'+tags.map(x=>'<button class="'+(selected.includes(x)?'wanted':'')+'" onclick="flipTag('+allTags.indexOf(x)+')">'+x+'</button>').join('')+'</div></article>').join('')||'<p style="padding:24px 0">'+(matches.length?'没有本局可抓的匹配干员，取消「只看本局可抓」可查看全部匹配。':'没有匹配的干员，试试减少筛选条件。')+'</p>'
 $('cards').scrollTop=0
}
function resultText(){
 const p=me()
 return names.map((s,i)=>s+'　'+(p.draw[i]?.join('、')||'待抽取')).join('\n')
}
function showText(value,title){
 popup(title,'<p>电脑按 ⌘C 或 Ctrl+C，手机长按文字选择复制。</p><textarea readonly id="copyArea" aria-label="待复制内容" style="font:inherit;width:100%;margin-top:12px;padding:12px;resize:vertical" rows="'+(title==='房间码'?2:8)+'"></textarea><button class="wide" onclick="document.getElementById(&quot;copyArea&quot;).select()">全选文字</button>')
 const el=$('copyArea');el.value=value;el.focus();el.select();el.setSelectionRange(0,value.length)
}
async function copy(value,title,btn){
 const ok=()=>{if(btn){const old=btn.textContent;btn.textContent='✓ 已复制';btn.disabled=true;setTimeout(()=>{btn.textContent=old;btn.disabled=false},1700)}}
 try{
 if(navigator.clipboard?.writeText){
 await navigator.clipboard.writeText(value)
 ok();return
 }
 }catch{}
 const tmp=document.createElement('textarea')
 tmp.value=value;tmp.readOnly=true;tmp.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px;pointer-events:none'
 let done=false
 try{
 ;(modal.open?modal:document.body).appendChild(tmp)
 tmp.focus();tmp.select();tmp.setSelectionRange(0,value.length)
 done=document.execCommand('copy')
 }catch{}finally{tmp.remove()}
 if(done){ok();return}
 showText(value,title)
}
window.copyCode=btn=>copy(room.code,'房间码',btn)
window.copyResult=btn=>copy(resultText(),'本局结果',btn)
window.viewResult=()=>showText(resultText(),'本局结果')
window.roomMenu=()=>{if(busy)return;if(location.protocol==='file:'||document.querySelector('meta[name=offline]'))return popup('当前是单人版','<p>请在 Mac 上解压多人版，双击「启动多人房间.command」，然后在自动打开的网页中创建房间。朋友用同一 Wi-Fi 打开终端里的局域网地址。</p>');popup('多人房间',room?'<p>房间码　'+room.code+' · 创建后有效 24 小时</p><button class="wide primary" onclick="copyCode(this)">复制房间码</button><button class="wide" onclick="leave()">切回单人模式</button><p>保留席位，用原浏览器和房间码可以返回。</p>':'<p>最多 20 人 · 24 小时有效 · 约每 3 秒同步</p><input id="nick" placeholder="先填昵称" maxlength="12"><p id="err" class="orange" role="alert"></p><button class="wide primary" onclick="enter(0)">创建房间 · 自动生成房间码</button><hr style="margin:22px 0;border:0;border-top:1px solid #ddd"><b>加入朋友的房间</b><input id="code" placeholder="4 位数字房间码" inputmode="numeric" autocomplete="off" pattern="[0-9]{4}" maxlength="4"><button class="wide dark" onclick="enter(1)">加入房间</button>')}
window.leave=()=>{epoch++;room=null;delete localStorage.rollRoomV5;modal.close();render()}
function roomMenuAfterJoin(){
 popup('已进入房间','<p>把下面的房间码告诉朋友，让对方打开同一个服务的局域网地址并加入。</p><h1 style="letter-spacing:8px;text-align:center">'+room.code+'</h1><button class="wide primary" onclick="copyCode(this)">复制房间码</button><button class="wide" onclick="this.closest(&quot;dialog&quot;).close()">开始抽取</button>')
}
window.enter=async join=>{
 if(busy)return
 const name=$('nick').value.trim(),code=$('code').value.trim().normalize('NFKC')
 if(!name||join&&!/^[1-9][0-9]{3}$/.test(code))return $('err').textContent='请输入昵称，加入时请填四位数字房间码'
 busy=true
 try{await call(join?'join':'create',join?{name,code}:{name});modal.close();roomMenuAfterJoin()}catch(e){$('err').textContent=e.message}finally{busy=false;render()}
}
async function poll(){
 if(busy||!room||document.hidden)return
 const before=JSON.stringify(me()),r=room.round
 try{await call('poll');if(!room||busy)return;if(room.round!==r||JSON.stringify(me())!==before)render();else team();$('mode').textContent='第 '+room.round+' 局'}catch{if(room)$('mode').textContent='同步中断 · 重试中'}
}
render()
if(localStorage.rollRoomV5){busy=true;$('spin').disabled=true;call('poll',{code:localStorage.rollRoomV5}).catch(e=>toast(e.message)).finally(()=>{busy=false;render()})}
setInterval(poll,3000)
}
