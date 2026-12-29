// Optional local integration for development. The static application never contacts it.
'use strict';
const http = require('node:http');
const assess = require('./risk.js');

function evaluate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Expected a JSON object');
  const c = {rollback:'', ...input};
  if (typeof c.rollback !== 'string' || (c.controls !== undefined && typeof c.controls !== 'string'))
    throw Error('Use plain text for rollback and controls');
  for (const k of ['standard','emergency','tested','verified','notified']) {
    if (c[k] !== undefined && typeof c[k] !== 'boolean') throw Error('Expected boolean for '+k);
  }
  if (c.answers !== undefined && c.answers !== null) {
    const scores = assess.recommend(c.answers);
    if (['impact','likelihood'].some(k=>c[k]!==undefined && c[k]!==scores[k])) throw Error('Conflicting ratings');
    Object.assign(c,scores);
  }
  const r=assess(c);
  if ((c.afterImpact!=null || c.afterLikelihood!=null || c.controls?.trim()) && !r.residual)
    throw Error('Supply both residual ratings and controls');
  const describe=result=>result && ({score:result.score,level:['low','moderate','high','critical'][result.band]});
  return {impact:c.impact,likelihood:c.likelihood,initial:describe(r),residual:describe(r.residual),
    classification:['standard','normal','emergency'][r.type],openChecks:r.gaps,advisory:true};
}
function createServer(){
  return http.createServer(async (req,res)=>{
    const send=(code,obj)=>{
      res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
      res.end(JSON.stringify(obj));
    };
    if (req.headers.origin || !/^127\.0\.0\.1(:\d+)?$/.test(req.headers.host||'')) return send(403,{error:'Local clients only'});
    if (req.url!=='/v2/assess') return send(404,{error:'Unknown path'});
    if (req.method!=='POST') return send(405,{error:'Use POST'});
    if (req.headers['content-type']?.split(';')[0].trim()!=='application/json') return send(415,{error:'Use application/json'});
    try {
      let size=0;
      const chunks=[];
      for await (const part of req){
        size+=part.length;
        if(size>32768)return send(413,{error:'Maximum 32 KiB'});
        chunks.push(part);
      }
      send(200,evaluate(JSON.parse(Buffer.concat(chunks).toString())));
    }catch(error){
      send(400,{error:error instanceof SyntaxError?'Invalid JSON':error.message});
    }
  });
}
module.exports={evaluate,createServer};
if (require.main===module) createServer().listen(8787,'127.0.0.1',()=>console.log('POST http://127.0.0.1:8787/v2/assess'));
