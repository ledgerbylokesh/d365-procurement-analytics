import { readFile } from 'node:fs/promises'
import { examineProcurement, mockCollection, procurementCsv } from '../dist/index.js'
const load=name=>readFile(new URL(`../sample-data/${name}.json`,import.meta.url),'utf8').then(JSON.parse)
const read=async name=>mockCollection(await load(name), row=>row)
const report=examineProcurement(await read('requisitions'),await read('odata'),'2026-11-30')
console.log(report)
console.log(procurementCsv(report))
