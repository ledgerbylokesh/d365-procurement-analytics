import { csv } from './csv.js'
import { choice, code, currency, day, decimal, minor, object, rows, text, unique } from './safety.js'

function line(value: unknown, kind: 'requisition'|'order') {
  const row=object(value,kind)
  const unit=currency(row.currency)
  return { company:code(row.company,'company'), id:code(row.id,'id'), line:code(row.line,'line'),
    project:code(row.project,'project'), vendor:code(row.vendor,'vendor'), category:text(row.category,'category'),
    date:row.date as string, day:day(row.date), unit, amount:minor(row.amount,unit,'amount') }
}
type GenericLine = ReturnType<typeof line>
const identity=(line:GenericLine)=>[line.company,line.id,line.line].join('|')

export function examineProcurement(requisitions: unknown, orders: unknown, asOf: string) {
  const cutoff=day(asOf,'asOf')
  const requests=unique(rows(requisitions,'requisitions').map(value=>{
    const row=object(value,'requisition')
    return {...line(row,'requisition'),status:choice(row.status,['Approved','Submitted','Cancelled'],'status')}
  }),identity).filter(r=>r.day<=cutoff && r.status==='Approved')
  const commitments=unique(rows(orders,'orders').map(value=>{
    const row=object(value,'order')
    const linked=row.requisition===undefined&&row.requisitionLine===undefined?null:
      [code(row.requisition,'requisition'),code(row.requisitionLine,'requisitionLine')].join('|')
    return {...line(row,'order'),linked,status:choice(row.status,['Confirmed','Received','Draft','Cancelled'],'status')}
  }),identity).filter(r=>r.day<=cutoff && (r.status==='Confirmed'||r.status==='Received'))

  const requestIndex=new Map(requests.map(r=>[identity(r),r]))
  const spent=new Map<string,bigint>()
  const exceptions: Array<{order:string; issue:string}> = []
  const totals=new Map<string,{company:string;month:string;unit:GenericLine['unit'];project:string;vendor:string;category:string;amount:bigint}>()
  for (const order of commitments) {
    const key=identity(order)
    const ref=order.linked && order.company+'|'+order.linked
    const request=ref ? requestIndex.get(ref) : undefined
    if (!request) exceptions.push({order:key,issue:'unmatched-requisition'})
    else if (request.unit!==order.unit || request.vendor!==order.vendor || request.project!==order.project || request.day>order.day) {
      exceptions.push({order:key,issue:'incompatible-requisition'})
    } else {
      const linked=identity(request)
      spent.set(linked,(spent.get(linked)??0n)+order.amount)
    }
    const month=order.date.slice(0,7)
    const aggregate=JSON.stringify([order.company,month,order.unit,order.project,order.vendor,order.category])
    const total=totals.get(aggregate)??{company:order.company,month,unit:order.unit,project:order.project,vendor:order.vendor,category:order.category,amount:0n}
    total.amount+=order.amount
    totals.set(aggregate,total)
  }

  return {
    spend:[...totals.values()].map(row=>({company:row.company,month:row.month,currency:row.unit,
      project:row.project,vendor:row.vendor,category:row.category,committed:decimal(row.amount,row.unit)})),
    requested:requests.map(request=>{
      const linked=spent.get(identity(request))??0n
      return {requisition:identity(request),currency:request.unit,requested:decimal(request.amount,request.unit),
        linked:decimal(linked,request.unit),variance:decimal(request.amount-linked,request.unit),overCommitted:linked>request.amount}
    }),
    exceptions,
  }
}

export function procurementCsv(report: ReturnType<typeof examineProcurement>) {
  return csv(['Company','Month','Currency','Project','Vendor','Category','Committed'],
    report.spend.map(r=>[r.company,r.month,r.currency,r.project,r.vendor,r.category,r.committed]))
}
