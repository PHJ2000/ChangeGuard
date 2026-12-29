const assert = require('node:assert/strict');
const assess = require('./risk.js');
const base = {impact:2, likelihood:2, emergency:false, standard:true, tested:true,
  rollback:'Restore prior config', verified:true, notified:true};
const check = patch => assess({...base, ...patch});
const matrix = ['00001','00112','01122','01223','12233'];
for(let i=1;i<=5;i++) for(let l=1;l<=5;l++) {
  const result = check({impact:i,likelihood:l});
  assert.equal(result.score, i*l);
  assert.equal(result.band, +matrix[i-1][l-1]);
  assert.equal(result.type, i*l<=4?0:1);
  assert.equal(check({impact:i,likelihood:l,emergency:true}).type,2);
}
assert.equal(check({standard:false}).type,1);
assert.deepEqual(check({}).gaps,[]);
assert.deepEqual(check({rollback:'  '}).gaps,['plan','verify']);
assert.deepEqual(check({verified:false,tested:false,notified:false}).gaps,['test','verify','notify']);
for(const impact of [0,6,1.5,NaN,'2']) assert.throws(()=>check({impact}),RangeError);
console.log('All 25 matrix cells, emergency overrides, controls and rating validation passed.');
for (let n=1;n<=5;n++) {
  assert.deepEqual(assess.recommend([1,n,n,1]),{impact:n,likelihood:n});
  assert.deepEqual(assess.recommend([n,1,1,n]),{impact:n,likelihood:n});
}
assert.throws(()=>assess.recommend([1,1,1]));
assert.throws(()=>assess.recommend([1,6,1,1]));
assert.equal(check({}).residual,null);
assert.equal(check({afterImpact:1,afterLikelihood:1,controls:' '}).residual,null);
const treatment = {afterImpact:2,afterLikelihood:1,controls:'Canary rollout'};
assert.deepEqual(check(treatment).residual,{score:2,band:0});
assert.equal(check({...treatment,impact:5,likelihood:4}).type,1);
assert.equal(check({...treatment,afterImpact:5,afterLikelihood:5}).type,1);
console.log('Guided assessment, residual scoring and routing passed.');
