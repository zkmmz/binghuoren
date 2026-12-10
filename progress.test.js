const {GameStore}=require('./progress.js');const assert=require('node:assert/strict');
const memory={value:null,getItem(){return this.value;},setItem(k,v){this.value=v;}};
let store=new GameStore(memory,6);store.data.current=3;store.data.settings.volume=.25;store.data.settings.music=false;store.data.run={index:3,state:{time:12}};assert(store.save());
store=new GameStore(memory,6);assert.equal(store.data.current,3);assert.equal(store.data.settings.volume,.25);assert.equal(store.data.settings.music,false);assert.equal(store.data.run.state.time,12);
assert.equal(store.record(3,90,2,1,2),1);assert.equal(store.record(3,100,0,2,2),3);assert.deepEqual(store.data.records[3],{time:90,deaths:0,gems:2,stars:3});assert.equal(store.data.run,null);
memory.value='{bad JSON';assert.doesNotThrow(()=>new GameStore(memory,6));const denied=new GameStore({getItem(){throw Error('denied');},setItem(){throw Error('denied');}},6);assert.equal(denied.save(),false);
console.log('PASS persisted chapter, settings, independent best records, corrupt and denied storage');
