const {test}=require('node:test');
const assert=require('node:assert/strict');
const db=require('../app_server/models/db');
const trips=require('../data/trips.json');
const app=require('../app');
test('MVC routes, partials, assets and JSON rendering',async()=>{
 const s=await new Promise(resolve=>{const x=app.listen(0,'127.0.0.1',()=>resolve(x))});
 const base='http://127.0.0.1:'+s.address().port;
 try {
  for(const route of ['/','/travel','/rooms.html','/meals.html','/news.html','/about.html','/contact.html','/css/style.css']) assert.equal((await fetch(base+route)).status,200,route);
  const html=await (await fetch(base+'/travel')).text();
  assert.equal((html.match(/id="header"/g)||[]).length,1);assert.equal((html.match(/id="footer"/g)||[]).length,1);
  assert.ok(!html.includes('{{'));assert.equal((await fetch(base+'/not-found')).status,404);
  for(const trip of trips) {
    assert.ok(html.includes(trip.name),trip.name);
    assert.ok(html.includes(trip.description),trip.description);
    assert.equal((await fetch(base+'/images/'+trip.image)).status,200);
    assert.ok(html.includes('/api/trips/'+trip.code));
  }
 }finally{
  await new Promise(resolve=>s.close(resolve));
  await db.disconnect();
 }
});
