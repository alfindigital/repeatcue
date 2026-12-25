function csv(text){
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 const head=text.split('\n',1)[0].replace(/"(?:[^"]|"")*"/g,'')
 const sep=[',',';','\t'].sort((a,b)=>head.split(b).length-head.split(a).length)[0]
 let rows=[],row=[],s='',open=false,closed=false
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(open){
   if(c!=='"') s+=c
   else if(text[i+1]==='"'){s+='"';i++}
   else{open=false;closed=true}
  }else if(c===sep||c==='\n'){
   row.push(s.trim());s='';closed=false
   if(row.length>256||rows.length>50000)throw Error()
   if(c==='\n'){if(row.some(Boolean)) rows.push(row);row=[]}
  }else if(closed)throw Error()
  else if(c==='"'&&!s)open=true
  else if(c==='"')throw Error()
  else s+=c
 }
 if(open)throw Error()
 return rows
}
function quote(s){return '"'+String(s).replace(/"/g,'""').replace(/^(?=\s*[=+@-])/,"'")+'"'}
function analyse(rows,fields,email,asof){
 if(new Set(fields).size!==4||fields.some(i=>!Number.isInteger(i)||i<0||i>=rows[0].length))throw Error()
 const orders=new Map(),customers=new Map(),issues=[]
 let total=0
 for(let i=1;i<rows.length;i++){
  let [id,key,date,amount]=fields.map(x=>rows[i][x]||'')
  key=email?key.toLowerCase():key.replace(/[\s().-]/g,'').replace(/^08/,'628').replace(/^\+/,'')
  let sum=Number(amount.replace(/[.,](\d{1,2})$/,(_,x)=>x.padEnd(2,'0')))
  if(!/[.,]/.test(amount))sum*=100
  const valid=rows[i].length===rows[0].length&&id&&(email?/^[^\s@*]+@[^\s@*]+\.[^\s@*]+$/.test(key):/^[1-9]\d{7,14}$/.test(key))&&
   /^\d{4}-\d\d-\d\d$/.test(date)&&date<=asof&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date)&&
   /^\d+([.,]\d{1,2})?$/.test(amount)&&sum>0&&Number.isSafeInteger(sum)
  if(!id){issues.push([i+1,'invalid']);continue}
  if(!orders.has(id))orders.set(id,[])
  orders.get(id).push({key,date,sum,valid,line:i+1})
 }
 for(const group of orders.values()){
  const {key,date,sum}=group[0]
  if(group.some(x=>!x.valid||x.key!==key||x.sum!==sum||x.date!==date)){
   for(const x of group)issues.push([x.line,group.length>1?'conflict':'invalid'])
   continue
  }
  for(const x of group.slice(1))issues.push([x.line,'duplicate'])
  total+=sum;if(!Number.isSafeInteger(total)||total>1e15)throw Error()
  let c=customers.get(key)||{key,count:0,sum:0,last:date}
  c.count++;c.sum+=sum;if(date>c.last)c.last=date
  c.days=(Date.parse(asof)-Date.parse(c.last))/86400000
  customers.set(key,c)
 }
 return {people:[...customers.values()].sort((a,b)=>b.sum-a.sum),issues,total}
}
if(typeof module!=='undefined')module.exports={csv,analyse,quote}
