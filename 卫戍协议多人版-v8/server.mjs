import http from 'node:http'
import os from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import w from './worker/index.js'
const db=new DatabaseSync(process.env.DB_PATH||'rooms.sqlite')
db.exec(fs.readFileSync(new URL('./drizzle/0000_rooms.sql',import.meta.url),'utf8').replace('CREATE TABLE','CREATE TABLE IF NOT EXISTS'))
const DB={prepare:s=>({bind:(...a)=>({first:()=>db.prepare(s).get(...a),run:()=>({meta:db.prepare(s).run(...a)})})})}
const port=Number(process.env.PORT||4196)
http.createServer(async(req,res)=>{
 try{
 req.setEncoding('utf8')
 let body=''
 for await(const chunk of req){body+=chunk.toString();if(body.length>4096)throw Error()}
 const result=await w.fetch(new Request('http://localhost/',{method:req.method,headers:req.headers,body:body||undefined}),{DB})
 res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text())
 }catch{res.writeHead(400);res.end('{"error":"请求失败"}')}
}).listen(port,'0.0.0.0',()=>{
console.log('自己打开 http://localhost:'+port)
if(process.platform==='darwin'&&process.argv.includes('--open'))import('node:child_process').then(({execFile})=>execFile('/usr/bin/open',['http://localhost:'+port]))
console.log('保持这个窗口开启，结束时按 Control+C。')
for(const x of Object.values(os.networkInterfaces()).flat())if(x.family==='IPv4'&&!x.internal)console.log('局域网 http://'+x.address+':'+port)
})
