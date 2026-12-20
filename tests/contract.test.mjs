import test from 'node:test';
import assert from 'node:assert/strict';
import {actors as a,start,hash} from '../web/engine.mjs';
const x=hash('first'),y=hash('next'),zero='0x'+'0'.repeat(64);
const deny=async (vm,error,...args)=>{
 const n=vm.history.length;
 await assert.rejects(vm.send(...args),{message:error});
 assert.equal(vm.history.length,n);
};
test('Invalid configuration',async()=>{
 await assert.rejects(start('ballot',[[a[0],a[0]]]),/BadRoll/);
});
test('Ballot enforces voter list, bounds, single vote and closure',async()=>{
 const v=await start('ballot');
 await deny(v,'Ineligible',4,'vote',0);
 await deny(v,'BadChoice',0,'vote',3);
 await v.send(0,'vote',0);
 await deny(v,'AlreadyVoted',0,'vote',1);
 await v.send(1,'vote',1);await v.send(2,'vote',1);
 await deny(v,'Closed',1,'vote',2);
 assert.equal(await v.read('votes',1),2n);
});
