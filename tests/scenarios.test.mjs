import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { examineProcurement, procurementCsv } from '../dist/index.js'
const load=name=>JSON.parse(readFileSync(new URL(`../sample-data/${name}.json`,import.meta.url))).value
const reqs=load('requisitions'), pos=load('odata'), cutoff='2026-11-30'
test('order lines reconcile exactly with requests and exclude cross-company linkage',()=>{
  const report=examineProcurement(reqs,pos,cutoff)
  assert.deepEqual(report.spend.map(x=>[x.company,x.currency,x.committed]),[['FIC-A','USD','22.86'],['FIC-B','EUR','5.16']])
  assert.deepEqual(report.requested,[{requisition:'FIC-A|REQ-10|1',currency:'USD',requested:'22.50',linked:'22.86',variance:'-0.36',overCommitted:true}])
  assert.deepEqual(report.exceptions,[{order:'FIC-B|PO-10|1',issue:'unmatched-requisition'}])
})
test('cancelled, draft, future orders and unapproved requests are not joined',()=>{
  const list=['Draft','Cancelled'].map((status,i)=>({...pos[0],id:'VOID-'+i,status}))
  assert.deepEqual(examineProcurement(reqs,[...list,{...pos[0],date:'2026-12-10'}],cutoff).spend,[])
  assert.equal(examineProcurement([{...reqs[0],status:'Submitted'}],[pos[0]],cutoff).exceptions[0].issue,'unmatched-requisition')
})
test('stale, mismatched currency or vendor evidence is surfaced',()=>{
  for (const change of [{currency:'EUR'},{vendor:'V-OTHER'},{date:'2026-10-28'},{project:'OTHER'}]) {
    const got=examineProcurement(reqs,[{...pos[0],...change}],cutoff)
    assert.equal(got.exceptions[0].issue,'incompatible-requisition')
    assert.equal(got.requested[0].linked,'0.00')
  }
})
test('canonical duplicate IDs, invalid status and fractional currency fail',()=>{
  assert.throws(()=>examineProcurement(reqs,[pos[0],{...pos[0],company:'fic-a'}],cutoff),/duplicate/)
  assert.throws(()=>examineProcurement(reqs,[{...pos[0],status:'Shipped'}],cutoff),/status/)
  assert.throws(()=>examineProcurement(reqs,[{...pos[0],amount:'1.001'}],cutoff),/precision/)
  assert.throws(()=>examineProcurement(reqs,[{...pos[0],requisitionLine:null}],cutoff),/requisitionLine/)
})
test('CSV encodes unsafe descriptive text',()=>{
  const result=examineProcurement(reqs,[{...pos[0],category:'@HYPERLINK("foo")'}],cutoff)
  assert.match(procurementCsv(result),/"'@HYPERLINK\(""foo""\)"/)
})
