import {test} from 'node:test';
import assert from 'node:assert/strict';
import {warrantyExpiry,warrantyStatus,searchMatches} from '../lib/crm.ts';
test('month end and leap year',()=>{assert.equal(warrantyExpiry('2024-01-31',1),'2024-02-29');assert.equal(warrantyExpiry('2026-01-31',1),'2026-02-28');assert.equal(warrantyExpiry('2026-02-30',1),'');});
test('status and missing records',()=>{const o={status:'Completed',completedDate:'2026-01-31',warrantyMonths:1};assert.equal(warrantyStatus(o,'2026-02-28'),'Active');assert.equal(warrantyStatus(o,'2026-03-01'),'Expired');assert.equal(warrantyStatus({status:'Completed'}),'Not documented');assert.equal(warrantyStatus({...o,status:'Scheduled'}),'Pending completion');});
test('formatted search',()=>{assert.ok(searchMatches('7185550123','(718) 555-0123'));assert.ok(searchMatches('abc123','ABC-123'));assert.ok(!searchMatches('xyz','ABC-123'));});
