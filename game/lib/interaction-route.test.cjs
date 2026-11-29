'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const script=fs.readFileSync(path.join(__dirname,'..','home.js'),'utf8');

test('a tap can use a different interaction point when a resident blocks the nearest approach',()=>{
  // The partition represents touching furniture and resident footprints.
  // Both candidate feet have sight of the object, but only the second one
  // is connected to the player. A single-destination search cannot use it.
  const space={
    safePoint:(room,x,y)=>({x,y}),
    canStand:(room,x,y)=>x>=4&&x<=35&&y>=106&&y<=140&&Math.round(x)!==16,
  };
  const route=vm.runInNewContext(script+'\nfindPath',{
    RoomWalkSpace:space,HearthRules:{},HearthArt:{},HearthFixtures:{},
    ASSETS:{rooms:[]},Image:class{},
  });
  const start={x:12,y:112},cutOff={x:19,y:112},accessible={x:11,y:121};
  assert.equal(route('room',start,cutOff,[]).length,0);
  const points=route('room',start,[cutOff,accessible],[]);
  assert.ok(points.length);assert.equal(points.at(-1).x,accessible.x);assert.equal(points.at(-1).y,accessible.y);
  assert.ok(points.every(p=>space.canStand('room',p.x,p.y)&&p.x<16));
  assert.equal(route('room',start,[],[]).length,0);
});
