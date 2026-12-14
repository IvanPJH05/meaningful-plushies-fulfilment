import test from 'node:test';
import assert from 'node:assert/strict';
import {createPackingScanQueue,capturePackingKey} from './packing-scan-queue.ts';
test('scanner captures consecutive order and card scans after a button has focus, with Enter and Tab terminators',()=>{
 const field={value:''},queue=createPackingScanQueue();let prevented=0;
 for(const key of [...'MPI-first','Enter',...'NFC-100001','Tab',...'MPI-second','Enter',...'NFC-100002','Enter'])capturePackingKey({key,ctrlKey:false,altKey:false,metaKey:false,repeat:false,preventDefault(){prevented++;}},field,v=>queue.push(v));
 assert.deepEqual(Array.from({length:4},()=>queue.shift()),['MPI-first','NFC-100001','MPI-second','NFC-100002']);assert.equal(field.value,'');assert.ok(prevented>0);
});
test('pending scans preserve duplicates and arrival order, and queue overflow is explicit',()=>{
 const q=createPackingScanQueue(3);q.push('MP-2059');q.push('NFC-100001');q.push('MP-2059');assert.throws(()=>q.push('MP-2060'),/queue is full/);assert.equal(q.size,3);assert.equal(q.peek(),'MP-2059');assert.deepEqual([q.shift(),q.shift(),q.shift()],['MP-2059','NFC-100001','MP-2059']);q.push('MP-2060');q.clear();assert.equal(q.size,0);
});
