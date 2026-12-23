import w from './worker/index.js'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_rooms.sql','utf8'))
let DB={prepare:s=>({bind:(...a)=>({first:()=>db.prepare(s).get(...a),run:()=>({meta:db.prepare(s).run(...a)})})})}
const html=await (await w.fetch({method:'GET'},{})).text()
new Function(html.split('<script>')[1].split('</script>')[0])
let code,keys=Array.from({length:20},()=>crypto.randomUUID())
async function post(i,op,choice){return (await w.fetch(new Request('https://test/',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,code,key:keys[i],name:'P'+i,round:1,choice})}),{DB})).json()}
code=(await post(0,'create')).code
for(let i=1;i<20;i++)await post(i,'join')
for(let i=0;i<20;i+=20)await Promise.all(keys.slice(i,i+20).map((_,j)=>post(i+j,'draw0')))
let a=(await post(0,'poll')).players
assert.equal(new Set(a.flatMap(x=>x.draw[0])).size,60)
assert.ok((await post(1,'reset')).error)
assert.ok((await post(0,'choose',a[0].draw[0][0])).error)
await post(0,'draw1');await post(0,'draw2')
assert.deepEqual((await post(0,'poll')).players[0].draw.map(x=>new Set(x).size),[3,2,4])
assert.equal((await post(0,'reset')).round,2)


const pools=JSON.parse(html.split('const pools=')[1].split(',sample=')[0])
assert.deepEqual(pools.map(x=>x.length),[61,10,10])
assert.ok(!pools[2].some(x=>['独行','绝技'].includes(x)))
assert.ok(html.includes("'协防','独行','绝技'"))

assert.equal(new Set(pools[0]).size,61)
assert.equal(pools[0][44],'望-黑白相易')
assert.ok(pools[0].includes('引星棘刺-出航时刻'))
assert.ok(pools[0].every(v=>/^[^-]+-[^-]+$/.test(v)))
assert.ok(a.flatMap(x=>x.draw[0]).every(v=>pools[0].includes(v)))
assert.ok(!html.includes('排除策略'))
console.log('61 strategies, 20 players passed')
assert.match(code,/^[1-9][0-9]{3}$/)
const original=code
code='12345'
assert.ok((await post(1,'join')).error)
code=original
const random=crypto.getRandomValues.bind(crypto)
let first=true
crypto.getRandomValues=t=>{if(first){first=false;t[0]=Number(code)-1000;return t}return random(t)}
const second=await post(0,'create')
assert.notEqual(second.code,original)
assert.match(second.code,/^[1-9][0-9]{3}$/)
assert.equal((await post(0,'poll')).players.length,20)
crypto.getRandomValues=random
const els={}
global.window=global
global.localStorage={rollSoloV3:JSON.stringify(a[0])}
let written,oldCopy
const el=()=>({style:{},focus(){},select(){},setSelectionRange(){},remove(){},showModal(){this.open=true}})
global.document={getElementById:k=>els[k]??=el(),body:{appendChild(t){oldCopy=t.value}},createElement:el,execCommand:()=>true}
global.setInterval=()=>{}
global.setTimeout=f=>f()
new Function(html.split('<script>')[1].split('</script>')[0])()
await els.spin.onclick()
await Promise.resolve()
navigator.clipboard={writeText:async t=>{written=t}}
await copyResult()
assert.ok(a[0].draw[0].every(x=>written.includes(x)))
navigator.clipboard.writeText=async()=>{throw Error()}
await copyResult()
assert.equal(oldCopy,written)
document.execCommand=()=>false
await copyResult()
assert.equal(els.copyArea.value,written)
console.log('Room collision, invalid code, clipboard and both fallbacks passed')
assert.deepEqual(written.split('\n').map(s=>s.split('　')[0]),['策略','主盟约','副盟约'])
localStorage.rollSoloV3=JSON.stringify({draw:[pools[0].slice(0,3),['炎','萨尔贡'],['聚合','灵巧','精准','坚守']]})
new Function(html.split('<script>')[1].split('</script>')[0])()
els.findName={value:''};els.only={checked:false}
guide()
assert.match(els.summary.innerHTML,/144 人/)
assert.match(els.slots.innerHTML,/guide\(this.textContent\)/)
guide('迅捷')
assert.match(els.summary.innerHTML,/14 人/)
assert.match(els.cards.innerHTML,/波登可/)
els.only.checked=true
refreshGuide()
assert.ok(!els.cards.innerHTML.includes('本局不可抓'))
flipTag(10+pools[2].indexOf('聚合'))
assert.match(els.summary.innerHTML,/· 1 人 ·/)
assert.match(els.cards.innerHTML,/波登可.*可抓 · 聚合/)
clearGuide()
els.findName.value='波登可'
refreshGuide()
assert.match(els.cards.innerHTML,/聚合.*迅捷/)
assert.ok(!html.includes('抓牌检查'))
console.log('144 operators, intersection, search and eligibility passed')
global.fetch=async()=>new Response('')
els.nick={value:'橘子'};els.code={value:'1234'};els.err={};els.modal.close=()=>{}
await enter(0)
assert.match(els.err.textContent,/没有收到房间服务/)
global.fetch=async(url,init)=>w.fetch(new Request('http://localhost:4196'+url,init),{DB})
await enter(0)
assert.match(els.modal.innerHTML,/>[1-9][0-9]{3}</)
assert.match(els.team.innerHTML,/橘子/)
console.log('Create with 橘子 and empty response tests passed')
