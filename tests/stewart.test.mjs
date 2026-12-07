import test from 'node:test';
import assert from 'node:assert/strict';
import { legLengths,exampleGeometry } from '../content/posts/stewart-leg-lengths/code/inverse-kinematics.mjs';
test('Stewart length example matches independent ring geometry and rejects malformed inputs',()=>{
 const {base,platform}=exampleGeometry();
 for(const height of [.4,.65,1]){const expected=Math.sqrt(.6**2+.35**2-2*.6*.35*Math.cos(Math.PI/6)+height**2);assert.ok(legLengths(base,platform,{t:[0,0,height]}).every(l=>Math.abs(l-expected)<1e-12));}
 const moved=legLengths(base,platform,{t:[.1,0,.65]});assert.ok(Math.max(...moved)-Math.min(...moved)>.05);
 assert.throws(()=>legLengths(base.slice(0,5),platform),/six/);
});
