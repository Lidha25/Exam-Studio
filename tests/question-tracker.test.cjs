const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('site/app.js','utf8');const qs=JSON.parse(fs.readFileSync('site/questions.json','utf8'));
let stored={};
function boot(){const els=new Map();const el=id=>{if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',disabled:false,isConnected:true,value:'',querySelectorAll:()=>[]});return els.get(id)};const ctx=vm.createContext({document:{querySelector:el},localStorage:{getItem:()=>JSON.stringify(stored),setItem:(_k,v)=>{stored=JSON.parse(v)}},sessionStorage:{getItem:()=>null,setItem:()=>{}},fetch:()=>new Promise(()=>{}),location:{hash:'#home'},window:{},setInterval:()=>{},Date,URL,Blob,setTimeout});vm.runInContext(source,ctx);vm.runInContext('questions='+JSON.stringify(qs),ctx);return {ctx,el,run:code=>vm.runInContext(code,ctx)}}
const a=boot();assert.equal(a.run("questionStatus(item('sql-1'))"),'Not started');
a.run("question('sql-1')");assert.equal(a.run("questionStatus(item('sql-1'))"),'Not started');
a.el('#draft').oninput({target:{value:'SELECT COUNT(*) FROM Invoice;'}});assert.equal(a.run("questionStatus(item('sql-1'))"),'In progress');
a.el('#complete-question').onclick();assert.equal(a.run("questionStatus(item('sql-1'))"),'Completed');
const b=boot();assert.equal(b.run("questionStatus(item('sql-1'))"),'Completed');assert.equal(b.run("item('sql-1').draft"),'SELECT COUNT(*) FROM Invoice;');
b.run("question('sql-1')");b.el('#draft').oninput({target:{value:'SELECT COUNT(*) AS n FROM Invoice;'}});assert.equal(b.run("questionStatus(item('sql-1'))"),'In progress');assert.equal(b.run("item('sql-1').reviewed"),false);
assert.equal(b.run("matchesStatus(questions[0],'Unfinished')"),true);assert.equal(b.run("matchesStatus(questions[0],'Not started')"),false);
b.run('progress()');assert(b.el('#progress-results').innerHTML.includes('Continue question'));assert(b.el('#app').innerHTML.includes('Pick up where you left off'));
b.el('#progress-status').onchange({target:{value:'Completed'}});assert(b.el('#progress-results').innerHTML.includes('No questions have this status'));
b.run('home()');b.el('#question-search').oninput({target:{value:'no-such-title-987'}});assert(b.el('#library-results').innerHTML.includes('No questions match'));
assert.equal(b.run("questionStatus({reviewed:true,draft:'old'})"),'Completed');assert.equal(b.run("questionStatus({draft:'old',checks:[]})"),'In progress');
assert.equal(b.run("counts().reduce((sum,x)=>sum+x.count,0)"),15);
console.log('PASS: status transitions, existing-draft migration, save/reload, editing reopens completion, unfinished filters, resume links, search and totals.');
