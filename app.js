const $=id=>document.getElementById(id),t=(id,en)=>english?en:id
let english=location.search.includes('lang=en'),demo=true,email=true,fields=[0,1,2,3],days=90,mode=0,search='',version=0
const now=new Date(),today=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
const sample=[['order_id','email','date','total','phone']]
;['rani','adit','lina','dimas','ayu','reza','sari','noah'].forEach((name,i)=>{
 for(let j=0;j<[4,3,2,2,1,1,1,1][i];j++)
 sample.push(['R'+sample.length,name+'@example.com',new Date(Date.parse(today)-86400000*([2,6,18,98,120,5,48,104][i]+j*24)).toISOString().slice(0,10),String(75000+((i*7+j*3)%11)*25000),'08120000000'+i])
})
let rows=sample
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='repeatcue.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function reset(){version++;demo=true;email=true;fields=[0,1,2,3];rows=sample;search='';mode=0;render()}
function render(){
 document.documentElement.lang=english?'en':'id'
 $('lang').textContent=t('English','Indonesia')
 $('notice').textContent=''
 $('hero').innerHTML='<div><small>'+t('Analisis pelanggan','Customer analytics')+'</small><h1>'+t('Siapa yang belanja lagi?','Who came back to buy?')+'</h1><p>'+t('CSV diproses di perangkat ini. Tanpa akun atau unggahan.','Your CSV stays on this device. No account or upload.')+'</p></div><nav><button id="example">'+t('Unduh contoh','Sample CSV')+'</button><button class="primary" id="pick">'+t('Impor CSV','Import CSV')+' ↗</button><input hidden type=file id=file accept=".csv,.tsv,text/csv"></nav>'
 $('pick').onclick=()=>$('file').click()
 $('example').onclick=()=>download(sample)
 $('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  const v=++version
  try{
   if(f.size>5000000)throw Error()
   const data=csv(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()))
   if(v!==version)return
   if(data.length<2||data[0].length<4)throw Error()
   rows=data;demo=false;mode=0;search=''
   const find=re=>rows[0].findIndex(s=>re.test(s.toLowerCase().replace(/[_ -]/g,'')))
   const phone=find(/^(hp|nohp|phone|telepon|whatsapp|nomorhp|billingphone|phonenumber)$/)
   email=phone<0
   fields=[find(/^orderid$/)>=0?find(/^orderid$/):find(/^(orderid|idpesanan|invoice|ordernumber)$/),email?find(/email/):phone,find(/^(date|tanggal|createdat|orderdate|tanggalpesanan|paidat)$/),find(/^(total|amount|nominal|grandtotal|ordertotal|totalharga)$/)]
   render()
  }catch{if(v===version)$('notice').textContent=t('Gagal membaca CSV UTF-8. Minimal 4 kolom, maksimal 5 MB dan 50.000 pesanan. Data sebelumnya tetap tampil.','Could not read UTF-8 CSV. Use 4+ columns, up to 5 MB and 50,000 orders. Previous results remain visible.')}
 }
 document.querySelector('footer').textContent=t('Hanya pesanan lunas, satu mata uang. Persentase dihitung dari pelanggan unik dalam berkas. Muat ulang untuk menghapus data dari tampilan.','Use paid orders in one currency. The repeat rate uses unique customers in this file. Reload to clear the view.')
 $('mapping').innerHTML=demo?'':'<div class=row><h2>'+t('Cocokkan kolom','Match columns')+'</h2><button id=reset>'+t('Bersihkan & buka demo','Clear and show demo')+'</button></div><p>'+t('Satu baris per pesanan lunas. Tanggal YYYY-MM-DD. Total tanpa pemisah ribuan, misalnya 12500 atau 12.50.','One row per paid order. Dates YYYY-MM-DD. No thousands separators, e.g. 12500 or 12.50.')+'</p><div class=row>'+[t('ID pesanan','Order ID'),t('Identitas','Identity'),t('Tanggal','Date'),t('Total','Amount')].map((label,i)=>'<label>'+label+'<select id=c'+i+'><option value="-1">—</option>'+rows[0].map((x,j)=>'<option value="'+j+'" '+(fields[i]===j?'selected':'')+'>'+(j+1)+' · '+safe(x)+'</option>').join('')+'</select></label>').join('')+'<label>'+t('Gabung lewat','Group by')+'<select id=identity><option>HP / Phone</option><option>Email</option></select></label></div>'
 if(!demo){
  $('reset').onclick=reset
  fields.forEach((_,i)=>$('c'+i).onchange=e=>{fields[i]=+e.target.value;draw()})
  $('identity').selectedIndex=Number(email)
  $('identity').onchange=e=>{email=!!e.target.selectedIndex;draw()}
 }
 draw()
}
function draw(){
 let result
 const box=$('dashboard')
 try{result=analyse(rows,fields,email,today)}catch{box.textContent=t('Pilih empat kolom berbeda dan periksa batas nominal.','Select four different columns and check amount limits.');return}
 const {people,issues,total}=result,n=people.length,repeat=people.filter(c=>c.count>1).length
 const fmt=x=>(x/100).toLocaleString(english?'en-US':'id-ID',{maximumFractionDigits:2})
 const labels=t(['Semua','Beli ulang','Sekali beli','Tidak aktif'],['All customers','Repeat','One order','Inactive'])
 const reasons=t({invalid:'Tidak valid',duplicate:'Duplikat',conflict:'ID bermasalah'},{invalid:'Invalid',duplicate:'Duplicate',conflict:'Conflicting ID'})
 box.innerHTML='<div class=row><small>'+(demo?t('● Demo · data fiktif','● Demo · fictional data'):t('● Data impor','● Imported data'))+' · '+today+'</small><label>'+t('Tidak aktif sejak','Inactive for')+' <select id=days>'+[30,60,90,180,365].map(d=>'<option value="'+d+'" '+(days===d?'selected':'')+'>'+d+t(' hari',' days')+'</option>').join('')+'</select></label></div><br><div class=grid>'+
 [[t('Pelanggan beli ulang','Repeat customers'),n?+(100*repeat/n).toFixed(1)+'%':'—',repeat+t(' dari ',' of ')+n+t(' pelanggan',' customers')],[t('Pelanggan unik','Unique customers'),n,(n-repeat)+t(' baru di berkas ini, sekali beli',' first-time only in file')],[t('Total penjualan','Total sales'),fmt(total),(rows.length-1-issues.length)+t(' pesanan',' orders')]].map(([a,b,c],i)=>'<article class=stat><div>'+a+'</div><div class=num>'+b+'</div>'+(!i?'<progress value="'+repeat+'" max="'+(n||1)+'"></progress>':'')+'<p>'+c+'</p></article>').join('')+'</div>'+
 (issues.length?'<article><details><summary>'+issues.length+t(' baris dikecualikan',' rows excluded')+'</summary>'+issues.slice(0,100).map(([i,k])=>'#'+i+' '+reasons[k]).join(' · ')+(issues.length>100?' …':'')+'</details></article>':'')+
 '<article><div class=row><h2>'+t('Peringkat pelanggan','Customer ranking')+'</h2><nav><input type=search id=q placeholder="'+t('Cari identitas','Find customer')+'" value="'+safe(search)+'"><select id=segment aria-label="Filter">'+labels.map(l=>'<option>'+l+'</option>').join('')+'</select><button id=export>↓ CSV</button></nav></div><div class=scroll><table><thead><tr>'+[email?'Email':'HP / Phone',t('Pesanan','Orders'),t('Belanja','Spend'),t('Terakhir','Last order'),'Status'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody id=list></tbody></table></div><p id=info></p></article>'
 $('days').onchange=e=>{days=+e.target.value;draw()}
 $('segment').selectedIndex=mode
 $('segment').onchange=e=>{mode=e.target.selectedIndex;show()}
 $('q').oninput=e=>{search=e.target.value;show()}
 function show(){
  const filtered=people.filter(c=>[true,c.count>1,c.count===1,c.days>=days][mode]&&c.key.includes(search.toLowerCase()))
  $('list').innerHTML=filtered.slice(0,200).map(c=>'<tr><td>'+safe(c.key)+'</td><td>'+c.count+'</td><td>'+fmt(c.sum)+'</td><td>'+c.last+'</td><td><mark class="'+(c.days>=days?'old':'')+'">'+labels[c.days>=days?3:c.count>1?1:2]+'</mark></td></tr>').join('')
  $('info').textContent=Math.min(filtered.length,200)+' / '+filtered.length+t(' · CSV memuat semua hasil filter dan identitas pelanggan.',' · CSV includes all matching customer identifiers.')
  $('export').disabled=!filtered.length
  $('export').onclick=()=>download([[email?'email':'phone','orders','total','last_order','inactive'],...filtered.map(c=>[c.key,c.count,(c.sum/100).toFixed(2),c.last,c.days>=days])])
 }
 show()
}
$('lang').onclick=()=>{english=!english;render()}
render()
