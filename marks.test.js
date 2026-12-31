const test = require('node:test');
const assert = require('node:assert/strict');
const {mark, presets} = require('./marks.js');

test('each recipe makes one group per repetition and stays deterministic', () => {
  for (const p of presets) {
    const s = mark(p);
    assert.equal(s, mark({...p}));
    assert.equal(s.match(/<g transform="rotate/g).length, p.count);
    assert.doesNotMatch(s, /NaN|Infinity|undefined/);
  }
});
test('transparent output omits paper and preserves ink', () => {
  assert.doesNotMatch(mark({transparent:true}), /rect/);
  assert.match(mark({ink:'#abcdef'}), /fill="#abcdef"/);
});
test('input is restricted to known shapes, safe hex colors and bounded numbers', () => {
  const s = mark({style:'<x/>',ink:'"><x/>',count:1e6,twist:Infinity,hole:-1,width:'oops'});
  assert.equal(s.match(/<g transform="rotate/g).length,48);
  assert.doesNotMatch(s, /<x|NaN|Infinity/);
});
test('the cylindrical wrap maps the front center to half the texture width', () => {
  const {project}=require('./marks.js');
  assert.equal(project(0,195,0),0.5);
  assert.equal(project(0,195,1),0);
  assert.equal(project(195,195,0),0.5+Math.PI/4);
  for(let x=-195;x<195;x++)assert.ok(project(x,195,.1)<project(x+1,195,.1));
});
