const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const app=require('../app');
test('MVC routes, partials, assets and JSON rendering',async()=>{
 const s=await new Promise(resolve=>{const x=app.listen(0,'127.0.0.1',()=>resolve(x))});
 const base='http://127.0.0.1:'+s.address().port;
 try {
  for(const route of ['/','/travel','/rooms.html','/meals.html','/news.html','/about.html','/contact.html','/css/style.css']) assert.equal((await fetch(base+route)).status,200,route);
  const html=await (await fetch(base+'/travel')).text();
  assert.equal((html.match(/id="header"/g)||[]).length,1);assert.equal((html.match(/id="footer"/g)||[]).length,1);
  assert.ok(!html.includes('{{'));assert.equal((await fetch(base+'/not-found')).status,404);
  const data=path.join(__dirname,'../data/trips.json');
  if(fs.existsSync(data)) {
   const saved=fs.readFileSync(data,'utf8');const trips=JSON.parse(saved);
   for(const trip of trips) {assert.ok(html.includes(trip.name),trip.name);assert.ok(html.includes(trip.description),trip.description);assert.equal((await fetch(base+'/images/'+trip.image)).status,200)}
   try {trips[0].description='JSON_CHANGE_VERIFIED';fs.writeFileSync(data,JSON.stringify(trips)); assert.ok((await (await fetch(base+'/travel')).text()).includes('JSON_CHANGE_VERIFIED'));} finally {fs.writeFileSync(data,saved)}
  }
 }finally{await new Promise(resolve=>s.close(resolve))}
});
