const {test}=require('node:test');
const assert=require('node:assert/strict');
const {evaluate,createServer}=require('../api.js');
test('Guided and manual assessments share one policy',()=>{
  assert.equal(evaluate({answers:[4,1,3,2]}).initial.score,12);
  assert.equal(evaluate({impact:4,likelihood:3}).residual,null);
  assert.throws(()=>evaluate({impact:3,likelihood:2,emergency:'yes'}));
  assert.throws(()=>evaluate({impact:3,likelihood:2,controls:'Pilot only'}));
});
test('Local API responds with JSON and rejects invalid requests', async t=>{
  const s=createServer();
  await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
  t.after(()=>s.close());
  const post=body=>fetch('http://127.0.0.1:'+s.address().port+'/v2/assess',
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const r=await post({impact:4,likelihood:3,afterImpact:2,afterLikelihood:1,controls:'Pilot',emergency:true});
  assert.equal(r.status,200);
  const result=await r.json();
  assert.equal(result.classification,'emergency');
  assert.equal(result.residual.score,2);
  assert.equal((await post({impact:0,likelihood:4})).status,400);
  assert.equal((await post({rollback:'x'.repeat(40000)})).status,413);
});
